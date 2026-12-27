import { randomInt, randomUUID } from 'node:crypto'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { Server, type Socket } from 'socket.io'
import type { Action } from '../shared/types.ts'
import { CASES } from './cases/index.ts'
import { act, cardOf, enter, MAX_PLAYERS, view, type Player, type Room } from './engine.ts'
import type { Store } from './store.ts'

const cases = new Map(CASES.map((c) => [c.id, c]))
const BEAT = 15_000 // how often each server says "these players are still here"
const LOST = 40_000 // a player nobody has vouched for in this long has gone

/** The whole game server. `pages` answers anything that is not part of the game's own address, /api. */
export function createApp(store: Store, pages?: (req: IncomingMessage, res: ServerResponse) => void) {
  const http = createServer((req, res) => {
    const path = straighten(req)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (path === '/api/health') { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ ok: true, storage: store.kind })); return }
    if (path === '/api/cases') {
      store.counts().catch(() => ({} as Record<string, number>)).then((n) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(CASES.map((c) => cardOf(c, n[c.id] ?? 0)))) })
      return
    }
    if (pages && !path.startsWith('/api/')) return pages(req, res)
    res.statusCode = 404; res.end()
  })
  http.prependListener('upgrade', straighten)
  const io = new Server(http, { path: '/api/socket.io', transports: ['websocket'], maxHttpBufferSize: 10_000 })

  type Seat = { code?: string; id?: string; tokens: number; at: number; lens: number }
  const me = randomUUID(), seats = new Map<string, Seat>(), live = new Map<string, Room>(), queues = new Map<string, Promise<unknown>>()
  const here = (code: string) => [...seats].filter(([, s]) => s.code === code)

  async function show(r: Room) {
    const n = (await store.counts().catch(() => ({} as Record<string, number>)))[r.caseId] ?? 0, c = cases.get(r.caseId)!
    if ((live.get(r.code)?.rev ?? r.rev) > r.rev) return // something newer has already gone out
    for (const [sid, s] of here(r.code)) { const seat = r.players.findIndex((p) => p.id === s.id); if (seat >= 0) io.to(sid).emit('room', view(c, r, seat, n)) }
  }
  /** Takes in a version of a room. Another server's newer one may overtake the answer to our own save, so older ones are dropped. */
  function learn(r: Room) {
    const cur = live.get(r.code)
    if ((cur && cur.rev >= r.rev) || !here(r.code).length) return
    live.set(r.code, r); void show(r)
  }
  store.onRoom = learn
  store.onLens = (code, l) => { if (l.from !== me) for (const [sid] of here(code)) io.to(sid).volatile.emit('lens', { seat: l.seat, x: l.x, y: l.y }) }

  /** Changes a room safely: one at a time here, and retried if another server got there first. `f` returns false for "leave it as it was". */
  function change(code: string, f: (r: Room) => void | boolean): Promise<Room | null> {
    const run = async () => {
      for (let i = 0; i < 12; i++) {
        const cur = (i === 0 && live.get(code)) || await store.get(code)
        if (!cur || !cases.has(cur.caseId)) return null
        const r = structuredClone(cur), now = Date.now()
        if (f(r) === false) return cur
        if (cur.phase === 'play') r.ms += Math.min(now - cur.touched, BEAT + 5000) // time nobody was here is not counted
        r.touched = now; r.rev = cur.rev + 1
        if (await store.save(r, cur.rev)) { learn(r); return r }
        await new Promise((ok) => setTimeout(ok, 10 + randomInt(30) * i))
      }
      throw new Error('room too busy: ' + code)
    }
    const next = (queues.get(code) ?? Promise.resolve()).then(run, run)
    queues.set(code, next)
    void next.catch(() => {}).then(() => { if (queues.get(code) === next) queues.delete(code) })
    return next
  }

  setInterval(() => {
    const now = Date.now()
    for (const code of new Set([...seats.values()].map((s) => s.code))) if (code) {
      const mine = new Map(here(code).map(([sid, s]) => [s.id!, sid]))
      change(code, (r) => {
        for (const p of r.players) {
          const sid = mine.get(p.id)
          if (sid) { if (!p.online) p.conn = sid; p.online = true; p.seen = now }
          else if (p.online && now - p.seen > LOST) p.online = false
        }
        if (r.phase === 'lobby') r.players = r.players.filter((p) => p.online || now - p.seen < LOST)
      }).catch((e) => console.error('beat', e.message))
    }
  }, BEAT).unref()

  /** Gives a connection its chair, making one if needed. */
  async function sit(sock: Socket, code: string, id: string, name: string | null): Promise<string | null> {
    const s = seats.get(sock.id); if (!s) return 'Connection lost.'
    if (s.code && s.code !== code) await leave(sock.id, true)
    let error: string | null = null
    s.code = code; s.id = id
    await store.watch(code)
    const r = await change(code, (r) => {
      error = null
      let p = r.players.find((x) => x.id === id)
      if (!p) {
        error = name === null ? 'name' : r.mode === 'solo' ? 'That is a solo game.' : r.players.length >= MAX_PLAYERS ? 'That room is full. Four detectives is the limit.' : r.phase === 'end' ? 'That case is already closed.' : null
        if (error) return false
        let n = name!, k = 2
        while (r.players.some((x) => x.name === n)) n = `${name!.slice(0, 15)} ${k++}`
        p = { id, name: n, online: true, seen: 0 }; r.players.push(p)
      }
      p.online = true; p.seen = Date.now(); p.conn = sock.id
    })
    if (!r) error = 'No room has that code. Check it with whoever invited you.'
    if (error) { s.code = undefined; forget(code) }
    return error
  }
  const forget = (code: string) => { if (!here(code).length) { live.delete(code); store.unwatch(code) } }

  async function leave(sid: string, onPurpose: boolean) {
    const s = seats.get(sid), code = s?.code, id = s?.id
    if (!s || !code) return
    s.code = undefined
    await change(code, (r) => {
      const p = r.players.find((x) => x.id === id)
      if (!p || p.conn !== sid) return false // already back on a newer connection
      if (onPurpose && r.phase === 'lobby' && r.players.length > 1) r.players = r.players.filter((x) => x !== p)
      else { p.online = false; p.seen = Date.now() }
    })
    forget(code)
  }

  type Reply = (x: { ok: boolean; error?: string; code?: string }) => void
  io.on('connection', (sock) => {
    const s: Seat = { tokens: 40, at: Date.now(), lens: 0 }
    seats.set(sock.id, s)
    /** Small allowance per connection, refilled over time. */
    const allowed = (cost: number) => { const now = Date.now(); s.tokens = Math.min(40, s.tokens + (now - s.at) / 80); s.at = now; if (s.tokens < cost) return false; s.tokens -= cost; return true }
    const on = (ev: string, cost: number, f: (d: any, reply: Reply) => unknown) => sock.on(ev, async (d: unknown, cb?: unknown) => {
      const reply: Reply = typeof cb === 'function' ? (cb as Reply) : () => {}
      if (!allowed(cost)) return reply({ ok: false, error: 'Slow down a moment.' })
      try { await f(d && typeof d === 'object' ? d : {}, reply) } catch (e) { console.error(ev, e); reply({ ok: false, error: 'Something went wrong. Try again.' }) }
    })
    /** Changes my room, if I have a chair in it. */
    const mine = async (f: (r: Room, seat: number, me: Player) => void | boolean) => s.code ? change(s.code, (r) => { const i = r.players.findIndex((p) => p.id === s.id); return i < 0 ? false : f(r, i, r.players[i]) }) : null

    on('create', 10, async (d, reply) => {
      const c = cases.get(d.caseId)
      if (!c || !okId(d.id)) return reply({ ok: false, error: 'That case is not in the files.' })
      const r: Room = { code: '', caseId: c.id, mode: d.mode === 'solo' ? 'solo' : 'team', phase: 'lobby', players: [{ id: d.id, name: cleanName(d.name), online: true, seen: Date.now() }], step: 0, s: {}, solved: false, msg: '', good: false, hints: [], wrong: 0, ms: 0, notes: [], talked: false, chat: [], touched: Date.now(), rev: 1 }
      if (r.mode === 'solo') { r.phase = 'play'; enter(c, r, 0) }
      let made = false
      for (let i = 0; i < 6 && !made; i++) { r.code = newCode(); made = await store.add(r) }
      if (!made) return reply({ ok: false, error: 'Every room is busy. Try again in a few minutes.' })
      const error = await sit(sock, r.code, d.id, null)
      reply(error ? { ok: false, error } : { ok: true, code: r.code })
    })
    on('join', 4, async (d, reply) => {
      const code = String(d.code ?? '').toUpperCase()
      if (!/^[A-Z]{5}$/.test(code) || !okId(d.id)) return reply({ ok: false, error: 'No room has that code. Check it with whoever invited you.' })
      const error = await sit(sock, code, d.id, d.peek ? null : cleanName(d.name))
      reply(error ? { ok: false, error } : { ok: true, code })
    })
    on('start', 1, () => mine((r, seat) => { if (seat !== 0 || r.phase !== 'lobby') return false; r.phase = 'play'; enter(cases.get(r.caseId)!, r, 0) }))
    on('act', 1, async (d) => {
      let closed = false
      const r = await mine((r, seat) => {
        if (d.step !== r.step || !d.x) return false // a click meant for the last chapter
        const was = r.phase
        const ok = act(cases.get(r.caseId)!, r, seat, d.x as Action)
        closed = ok && was === 'play' && r.phase === 'end'
        return ok
      })
      if (r && closed) await store.solved(r.caseId)
    })
    on('chat', 3, (d) => mine((r, seat, p) => {
      const text = String(d.text ?? '').replace(/\p{C}/gu, ' ').trim().slice(0, 300)
      if (!text) return false
      r.chat.push({ seat, name: p.name, text, id: (r.chat.at(-1)?.id ?? 0) + 1 })
      if (r.chat.length > 80) r.chat.shift()
    }))
    on('lens', 0.4, (d) => { // where each partner is looking in a scene
      const r = s.code && live.get(s.code), seat = r ? r.players.findIndex((p) => p.id === s.id) : -1
      if (!r || seat < 0 || typeof d.x !== 'number' || typeof d.y !== 'number') return
      const near = here(r.code)
      for (const [sid] of near) if (sid !== sock.id) io.to(sid).volatile.emit('lens', { seat, x: d.x, y: d.y })
      const far = r.players.some((p) => p.online && !near.some(([, x]) => x.id === p.id))
      if (far && Date.now() - s.lens > 350) { s.lens = Date.now(); store.tell(r.code, { seat, x: d.x, y: d.y, from: me }) }
    })
    on('leave', 1, () => leave(sock.id, true))
    sock.on('disconnect', () => { leave(sock.id, false).catch((e) => console.error('leave', e.message)).finally(() => seats.delete(sock.id)) })
  })
  return http
}

/** A host may hand over the address it was asked for, or the one it was routed to (vercel.json adds ?route=). Both end up the same here. */
function straighten(req: IncomingMessage) {
  const u = new URL(req.url ?? '/', 'http://x'), route = u.searchParams.get('route')
  if (u.searchParams.has('EIO')) req.url = '/api/socket.io/' + u.search
  else if (route !== null && u.pathname.startsWith('/api/')) return '/api/' + route
  return u.pathname
}

const ABC = 'BCDFGHJKLMNPQRSTVWXZ' // no vowels, so codes never spell anything
const newCode = () => Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join('')
const cleanName = (n: unknown) => String(n ?? '').replace(/[\p{C}<>]/gu, '').trim().slice(0, 18) || 'Detective'
const okId = (id: unknown): id is string => typeof id === 'string' && /^[\w-]{16,64}$/.test(id)
