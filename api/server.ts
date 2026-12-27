// The same game server, as a Vercel Function. The website itself is served from dist by Vercel.
import { Redis } from 'ioredis'
import { createApp } from '../server/app.ts'
import { RedisStore } from '../server/redis-store.ts'
import { MemoryStore } from '../server/store.ts'

const url = process.env.REDIS_URL ?? process.env.KV_URL
if (!url) console.warn('REDIS_URL is not set. Rooms are kept in memory, so players who land on different servers will not find each other.')
const connect = () => new Redis(url!, { maxRetriesPerRequest: 4 })
export default createApp(url ? new RedisStore(connect(), connect()) : new MemoryStore())
