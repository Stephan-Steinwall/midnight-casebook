import type { Room } from './engine.ts'

/** Where rooms live. The game runs the same on one computer (memory + a file) or on many small servers (Redis). */
export interface Store {
  kind: 'memory' | 'file' | 'redis'
  /** False if that code is taken. */
  add(r: Room): Promise<boolean>
  get(code: string): Promise<Room | null>
  /** Saves only if nobody changed the room since revision `was`. */
  save(r: Room, was: number): Promise<boolean>
  /** Start or stop hearing about a room that players on other servers may change. */
  watch(code: string): Promise<void>
  unwatch(code: string): void
  tell(code: string, lens: Lens): void
  onRoom?: (r: Room) => void
  onLens?: (code: string, lens: Lens) => void
  counts(): Promise<Record<string, number>>
  solved(caseId: string): Promise<void>
}
export type Lens = { seat: number; x: number; y: number; from: string }
export const DAY = 86_400_000

export class MemoryStore implements Store {
  kind: Store['kind'] = 'memory'
  protected rooms = new Map<string, Room>()
  protected tally: Record<string, number> = {}
  async add(r: Room) {
    if (this.rooms.size > 2000) for (const [k, x] of this.rooms) if (x.touched < Date.now() - DAY) this.rooms.delete(k)
    if (this.rooms.has(r.code) || this.rooms.size > 5000) return false
    this.rooms.set(r.code, r); return true
  }
  async get(code: string) { return this.rooms.get(code) ?? null }
  async save(r: Room, was: number) { if (this.rooms.get(r.code)?.rev !== was) return false; this.rooms.set(r.code, r); return true }
  async watch() {}
  unwatch() {}
  tell() {}
  async counts() { return { ...this.tally } }
  async solved(id: string) { this.tally[id] = (this.tally[id] ?? 0) + 1 }
}
