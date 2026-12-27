// What the browser is allowed to know. Answers never appear in these types.

export type Palette = { bg: string; deep: string; wall: string; wall2: string; floor: string; accent: string; light: string }
export type Look = { skin: string; hair: string; coat: string; cut: string; extra?: string[] }
export type Suspect = { name: string; role: string; look: Look; says: string; note: string }

export type CaseCard = {
  id: string; title: string; place: string; year: number; crime: string
  level: 1 | 2 | 3; mins: string; blurb: string; pal: Palette; chapters: number; solved: number
}

export type CipherMode = 'pigpen' | 'shift' | 'square' | 'morse' | 'notes'
export type Glyph = string | number

/** A sealed paper. The server sends each player only their own. */
export type Card =
  | { kind: 'text'; lines: string[] }
  | { kind: 'cipher'; mode: CipherMode; words: Glyph[][]; from: number }
  | { kind: 'key'; mode: CipherMode; key: string }

export type SceneItem = { i: number; p: string; x: number; y: number; s: number; found: boolean; name?: string; text?: string }

export type StepBody =
  | { t: 'story'; lines: string[] }
  | { t: 'scene'; back: string; decor: [string, number, number, number][]; items: SceneItem[]; look: number; glow: boolean }
  | { t: 'talk'; suspects: Suspect[]; extra?: string }
  | { t: 'time'; value: number }
  | { t: 'cipher'; letters: number }
  | { t: 'order'; unit: string; items: string[]; value: string[] }
  | { t: 'grid'; rows: string[]; cols: string[]; value: Record<string, number>; plan?: string }
  | { t: 'liar'; rule: string; ask: string; statements: { who: string; says: string }[]; options: string[]; value: string }
  | { t: 'code'; value: number[] }
  | { t: 'riddle'; verse: string[]; label: string }
  | { t: 'lights'; lamps: boolean[]; switches: { links: number[]; owner: string; mine: boolean }[] }
  | { t: 'accuse'; qs: { q: string; opts: string[] }[]; value: number[] }

export type PlayerView = { seat: number; name: string; online: boolean; host: boolean; you: boolean; papers: number }

export type RoomView = {
  code: string; mode: 'solo' | 'team'; phase: 'lobby' | 'play' | 'end'
  case: CaseCard; players: PlayerView[]; you: number
  step: number; steps: number; title: string; lead: string
  body: StepBody | null; cards: Card[]
  solved: boolean; done: [string, string[]] | null; msg: string; good: boolean
  hints: string[]; hintsLeft: number
  notes: string[]; suspects: Suspect[]
  chat: { seat: number; name: string; text: string; id: number }[]
  end: null | { story: string[]; why: { q: string; a: string; why: string }[]; mins: number; hints: number; wrong: number; rank: string; rankText: string; teams: number }
}

export type Action =
  | { a: 'next' } | { a: 'hint' }
  | { a: 'look'; i: number }
  | { a: 'turn'; by: number } | { a: 'wheel'; i: number; by: number }
  | { a: 'slot'; i: number; v: string } | { a: 'cell'; k: string }
  | { a: 'choose'; v: string } | { a: 'pick'; q: number; o: number }
  | { a: 'switch'; i: number } | { a: 'text'; v: string } | { a: 'check' }

export const clockText = (m: number) => `${Math.floor(m / 60) || 12}:${String(m % 60).padStart(2, '0')}`
