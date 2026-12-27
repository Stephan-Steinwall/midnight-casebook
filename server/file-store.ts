import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import type { Room } from './engine.ts'
import { DAY, MemoryStore } from './store.ts'

/** Memory, copied to one SQLite file so that games survive a restart. */
export class FileStore extends MemoryStore {
  override kind = 'file' as const
  private db: DatabaseSync
  private dirty = new Set<string>()
  constructor(dir: string) {
    super()
    mkdirSync(dir, { recursive: true })
    this.db = new DatabaseSync(`${dir}/casebook.db`)
    this.db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS live(code TEXT PRIMARY KEY, json TEXT NOT NULL, touched INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS solved(case_id TEXT PRIMARY KEY, n INTEGER NOT NULL)')
    this.sweep()
    for (const x of this.db.prepare('SELECT json FROM live').all()) { const r: Room = JSON.parse(x.json as string); this.rooms.set(r.code, r) }
    for (const x of this.db.prepare('SELECT * FROM solved').all()) this.tally[x.case_id as string] = x.n as number
    setInterval(() => this.flush(), 2000).unref()
    setInterval(() => this.sweep(), 600_000).unref()
  }
  private sweep() { const old = Date.now() - DAY; this.db.prepare('DELETE FROM live WHERE touched<?').run(old); for (const [k, r] of this.rooms) if (r.touched < old) this.rooms.delete(k) }
  flush() {
    const put = this.db.prepare('INSERT INTO live VALUES(?,?,?) ON CONFLICT(code) DO UPDATE SET json=excluded.json, touched=excluded.touched')
    for (const k of this.dirty) { const r = this.rooms.get(k); if (r) put.run(k, JSON.stringify(r), r.touched) }
    this.dirty.clear()
  }
  override async add(r: Room) { const ok = await super.add(r); if (ok) this.dirty.add(r.code); return ok }
  override async save(r: Room, was: number) { const ok = await super.save(r, was); if (ok) this.dirty.add(r.code); return ok }
  override async solved(id: string) { await super.solved(id); this.db.prepare('INSERT INTO solved VALUES(?,1) ON CONFLICT(case_id) DO UPDATE SET n=n+1').run(id) }
}
