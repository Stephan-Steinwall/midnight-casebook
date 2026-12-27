// Do two players on different servers always end up seeing the same thing? For testing only: start two-servers first.
import { randomBytes } from 'node:crypto'
import { io } from 'socket.io-client'
import type { RoomView } from '../shared/types.ts'
const urls = (process.env.URL ?? 'http://localhost:3101,http://localhost:3102').split(',')
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const player = (n: number) => { const p = { id: randomBytes(16).toString('hex'), v: null as RoomView | null, back: 0, s: io(urls[n % urls.length], { path: '/api/socket.io', transports: ['websocket'], forceNew: true }) }; p.s.on('room', (v: RoomView) => { if ((v.chat.at(-1)?.id ?? 0) < (p.v?.chat.at(-1)?.id ?? 0)) p.back++; p.v = v }); return p }
let stuck = 0, back = 0
const ROOMS = 20, ROUNDS = 8
await Promise.all(Array.from({ length: ROOMS }, async () => {
  const a = player(0), b = player(1)
  const { code } = await a.s.timeout(8000).emitWithAck('create', { caseId: 'night-mail', mode: 'team', name: 'A', id: a.id })
  await b.s.timeout(8000).emitWithAck('join', { code, name: 'B', id: b.id }); a.s.emit('start', {})
  for (let i = 0; i < ROUNDS; i++) {
    a.s.emit('chat', { text: 'a' + i }); await wait(Math.random() * 40); b.s.emit('chat', { text: 'b' + i })
    await wait(1200)
    if (a.v?.chat.at(-1)?.id !== b.v?.chat.at(-1)?.id || a.v?.chat.at(-1)?.id !== 2 * (i + 1)) stuck++
  }
  back += a.back + b.back; a.s.disconnect(); b.s.disconnect()
}))
console.log(`${ROOMS * ROUNDS} rounds: ${stuck} where the players saw different things, ${back} times a screen went backwards`)
process.exit(stuck || back ? 1 : 0)
