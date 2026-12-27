import { useEffect, useSyncExternalStore } from 'react'
import { io } from 'socket.io-client'
import type { Action, RoomView } from '../shared/types.ts'

/* ---------- small things remembered in this browser ---------- */
export const keep = {
  get: (k: string) => { try { return localStorage.getItem('mc-' + k) } catch { return null } },
  set: (k: string, v: string) => { try { localStorage.setItem('mc-' + k, v) } catch { /* private window */ } },
}
let fallback = ''
const me = () => {
  let id = keep.get('id') || fallback
  if (!id) { id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''); fallback = id; keep.set('id', id) }
  return id
}
export const solvedCases = (): string[] => (keep.get('solved') ?? '').split(',').filter(Boolean)
export const markSolved = (id: string) => { const s = solvedCases(); if (!s.includes(id)) keep.set('solved', [...s, id].join(',')) }

/* ---------- pages ---------- */
const subs = new Set<() => void>()
const ping = () => subs.forEach((f) => f())
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const go = (path: string) => { history.pushState(null, '', path); scrollTo(0, 0); ping() }
addEventListener('popstate', ping)
export const usePath = () => useSyncExternalStore(sub, () => location.pathname)

/* ---------- the live room ---------- */
type State = { room: RoomView | null; online: boolean }
let state: State = { room: null, online: true }
const set = (s: Partial<State>) => { state = { ...state, ...s }; ping() }
export const useLive = () => useSyncExternalStore(sub, () => state)

// Plain WebSocket only: hosts such as Vercel need it. They also end every connection after a few minutes, so coming back must be quick and quiet.
export const socket = io({ autoConnect: false, path: '/api/socket.io', transports: ['websocket'], reconnectionDelay: 250, reconnectionDelayMax: 4000 })
let waiting: (() => void)[] = [] // clicks made while the connection was away
socket.on('room', (room: RoomView) => set({ room }))
socket.on('disconnect', () => set({ online: false }))
socket.on('connect', async () => { // take the same chair again, then send what was clicked meanwhile
  if (state.room) { const r = await joinRoom(state.room.code); if (!r.ok) { waiting = []; location.reload(); return } }
  set({ online: true }); const all = waiting; waiting = []; all.forEach((f) => f())
})

type Reply = { ok: boolean; error?: string; code?: string }
const ask = (ev: string, d: object): Promise<Reply> => new Promise((done) => {
  if (!socket.connected) socket.connect()
  socket.timeout(8000).emit(ev, { ...d, id: me() }, (err: unknown, r: Reply) => done(err ? { ok: false, error: 'The server did not answer. Try again in a moment.' } : r))
})
export const createRoom = (caseId: string, name: string, mode: 'solo' | 'team') => { set({ room: null }); return ask('create', { caseId, name, mode }) }
export const joinRoom = (code: string, name?: string) => ask('join', { code, name: name ?? '', peek: name === undefined })
export const startGame = () => post('start', {})
const post = (ev: string, d: object) => { if (state.online && socket.connected) socket.emit(ev, d); else if (waiting.length < 30) waiting.push(() => socket.emit(ev, d)) }
export const act = (x: Action) => { if (state.room) post('act', { step: state.room.step, x }) }
export const say = (text: string) => post('chat', { text })
export const leaveRoom = () => { socket.emit('leave', {}); set({ room: null }) }

export function useSocketEvent<T>(ev: string, f: (d: T) => void) {
  useEffect(() => { socket.on(ev, f); return () => { socket.off(ev, f) } }, [ev, f])
}
