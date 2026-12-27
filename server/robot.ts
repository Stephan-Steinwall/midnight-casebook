// Robot detectives that play through the real network connection. For testing only.
//   npm run test:online            two robots play every case on http://localhost:3000
//   npm run robot -- ROOMCODE      a robot joins your room; type "go 5" in the chat and it plays up to chapter 5
import { randomBytes } from 'node:crypto'
import { io } from 'socket.io-client'
import type { Action, RoomView } from '../shared/types.ts'
import { CASES } from './cases/index.ts'
import { solution } from './solution.ts'

const urls = (process.env.URL ?? 'http://localhost:3000').split(',') // several servers: the robots spread out over them
let turn = 0
type Reply = { ok: boolean; code?: string; error?: string }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function robot(name: string) {
  const id = randomBytes(16).toString('hex'), s = io(urls[turn++ % urls.length], { forceNew: true, path: '/api/socket.io', transports: ['websocket'] })
  let v = null as RoomView | null
  s.on('room', (r: RoomView) => { v = r })
  const me = {
    s, get v() { return v! },
    send: (ev: string, d: object): Promise<Reply> => s.timeout(5000).emitWithAck(ev, { ...d, id, name }),
    async until(ok: (v: RoomView) => boolean, what: string) { for (let i = 0; i < 300; i++) { if (v && ok(v)) return; await wait(20) } throw new Error(`${name} waited too long for: ${what}`) },
    act: (x: Action) => { s.emit('act', { step: v!.step, x }) },
  }
  return me
}
type Robot = ReturnType<typeof robot>

/** Everyone tries each move; the server only accepts it from whoever is allowed to make it. */
async function solve(team: Robot[]) {
  const c = CASES.find((x) => x.id === team[0].v.case.id)!, at = team[0].v.step
  for (const r of team) await r.until((v) => v.step === at, `chapter ${at + 1} to reach everyone`)
  for (const x of solution(c.steps[at])) { for (const r of x.a === 'switch' ? team : [team[0]]) if (x.a !== 'switch' || (r.v.body?.t === 'lights' && r.v.body.switches[x.i].mine)) r.act(x); await wait(90) }
  await team[0].until((v) => v.solved, `chapter ${at + 1} to be solved`)
}

const code = process.argv[2]
if (code) {
  const r = robot('Robot'), a = await r.send('join', { code })
  if (!a.ok) { console.error(a.error); process.exit(1) }
  console.log('In the room. Type "go 5" in the chat.')
  let seen = 0
  for (;;) {
    await wait(200)
    const last = r.v?.chat.at(-1); if (!last || last.id === seen) continue
    seen = last.id
    const to = Number(last.text.match(/^go (\d+)$/)?.[1]); if (!to) continue
    try { while (r.v.phase === 'play' && r.v.step + 1 < to) { if (!r.v.solved) await solve([r]); const n = r.v.step; r.act({ a: 'next' }); await r.until((v) => v.step !== n || v.phase === 'end', 'the next chapter') } } catch (e) { console.log(String(e)) }
  }
}

let failed = 0
await Promise.all(CASES.map(async (c, n) => {
  await wait(n * 60)
  const a = robot('Ada'), b = robot('Grace'), late = robot('Late')
  try {
    const made = await a.send('create', { caseId: c.id, mode: 'team' }); if (!made.ok) throw new Error(made.error)
    const j = await b.send('join', { code: made.code }); if (!j.ok) throw new Error(j.error)
    await a.until((v) => v.players.length === 2, 'the second player'); a.s.emit('start', {})
    for (const r of [a, b]) await r.until((v) => v.phase === 'play', 'the start')
    while (a.v.phase === 'play') {
      const at = a.v.step
      if (at === 2) { b.s.disconnect(); await a.until((v) => !v.players[1].online, 'the dropped player to show as away'); b.s.connect(); await wait(150); const back = await b.send('join', { code: made.code, peek: true }); if (!back.ok) throw new Error('could not come back: ' + back.error) }
      if (at === 3) { const l = await late.send('join', { code: made.code }); if (!l.ok) throw new Error('latecomer refused: ' + l.error); late.s.emit('chat', { text: 'Sorry I am late' }); await a.until((v) => v.chat.length > 0, 'the chat message') }
      if (!a.v.solved) await solve(at >= 3 ? [a, b, late] : [a, b])
      await b.until((v) => v.step === at && v.solved, 'the partner to see it'); a.act({ a: 'next' })
      await a.until((v) => v.step !== at || v.phase === 'end', 'the next chapter')
    }
    await b.until((v) => v.phase === 'end' && !!v.end, 'the ending')
    console.log('ok   ' + c.title)
  } catch (e) { failed++; console.log(`FAIL ${c.title}: ${e instanceof Error ? e.message : e}`) }
  ;[a, b, late].forEach((r) => r.s.disconnect())
}))
console.log(failed ? `\n${failed} failed` : '\nEvery case was finished online, with a dropped connection and a latecomer.')
process.exit(failed ? 1 : 0)
