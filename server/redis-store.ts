import type { Redis } from 'ioredis'
import type { Room } from './engine.ts'
import { DAY, type Lens, type Store } from './store.ts'

const KEY = 'mc:room:', LENS = 'mc:lens:', TTL = String(DAY / 1000)
// One step inside Redis: if the room is still at the revision we read, replace it and tell the other servers.
const SAVE = `if redis.call('HGET', KEYS[1], 'rev') ~= ARGV[1] then return 0 end
redis.call('HSET', KEYS[1], 'rev', ARGV[2], 'json', ARGV[3])
redis.call('EXPIRE', KEYS[1], ARGV[4])
redis.call('PUBLISH', KEYS[1], ARGV[3])
return 1`
const ADD = `if redis.call('EXISTS', KEYS[1]) == 1 then return 0 end
redis.call('HSET', KEYS[1], 'rev', ARGV[1], 'json', ARGV[2])
redis.call('EXPIRE', KEYS[1], ARGV[3])
return 1`

/** Shared by every server, so players in one room can be connected to different ones. */
export class RedisStore implements Store {
  kind = 'redis' as const
  onRoom?: (r: Room) => void
  onLens?: (code: string, lens: Lens) => void
  private cached: { at: number; n: Record<string, number> } | null = null
  constructor(private db: Redis, private ears: Redis) {
    for (const c of [db, ears]) c.on('error', (e: Error) => console.error('redis:', e.message))
    ears.on('message', (ch: string, text: string) => {
      if (ch.startsWith(KEY)) this.onRoom?.(JSON.parse(text))
      else if (ch.startsWith(LENS)) this.onLens?.(ch.slice(LENS.length), JSON.parse(text))
    })
  }
  async add(r: Room) { return await this.db.eval(ADD, 1, KEY + r.code, String(r.rev), JSON.stringify(r), TTL) === 1 }
  async get(code: string) { const t = await this.db.hget(KEY + code, 'json'); return t ? JSON.parse(t) as Room : null }
  async save(r: Room, was: number) { return await this.db.eval(SAVE, 1, KEY + r.code, String(was), String(r.rev), JSON.stringify(r), TTL) === 1 }
  async watch(code: string) { await this.ears.subscribe(KEY + code, LENS + code) }
  unwatch(code: string) { this.ears.unsubscribe(KEY + code, LENS + code).catch(() => {}) }
  tell(code: string, lens: Lens) { this.db.publish(LENS + code, JSON.stringify(lens)).catch(() => {}) }
  async counts() {
    if (!this.cached || Date.now() - this.cached.at > 60_000) { const h = await this.db.hgetall('mc:solved'); this.cached = { at: Date.now(), n: Object.fromEntries(Object.entries(h).map(([k, v]) => [k, Number(v)])) } }
    return this.cached.n
  }
  async solved(id: string) { await this.db.hincrby('mc:solved', id, 1); this.cached = null }
}
