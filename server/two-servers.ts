// Two separate copies of the server sharing one (pretend) Redis, as happens on Vercel. For testing only.
import RedisMock from 'ioredis-mock'
import { createApp } from './app.ts'
import { RedisStore } from './redis-store.ts'
for (const port of [3101, 3102]) createApp(new RedisStore(new RedisMock() as never, new RedisMock() as never)).listen(port, () => console.log('copy on ' + port))
