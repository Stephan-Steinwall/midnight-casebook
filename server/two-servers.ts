// Two separate copies of the server sharing one (pretend) Redis, as happens on Vercel. For testing only.
// Saves are answered late, as over a real network, so news from the other copy can overtake them.
import RedisMock from 'ioredis-mock'
import { createApp } from './app.ts'
import type { Room } from './engine.ts'
import { RedisStore } from './redis-store.ts'
class SlowStore extends RedisStore {
  override async save(r: Room, was: number) { const ok = await super.save(r, was); await new Promise((f) => setTimeout(f, Math.random() * 60)); return ok }
}
for (const port of [3101, 3102]) createApp(new SlowStore(new RedisMock() as never, new RedisMock() as never)).listen(port, () => console.log('copy on ' + port))
