import type { CipherMode, Palette, Suspect } from '../shared/types.ts'

/** A clue is its wording plus the same rule in code, so the checker can prove the puzzle has one answer. */
export type Clue<T> = [text: string, rule: (p: T) => boolean]
type Pos = Record<string, number>
type Place = Record<string, string>

type Base = { title: string; lead?: string; tip?: string; done: [string, ...string[]]; note?: string }
/** prop, x, y, scale, name, what you learn */
export type Find = [string, number, number, number, string, string]
export type Decor = [string, number, number, number]

export type Step =
  | (Omit<Base, 'done'> & { t: 'story'; lines: string[] })
  | (Omit<Base, 'done'> & { t: 'talk'; extra?: string })
  | (Base & { t: 'scene'; back: string; items: Find[]; decor?: Decor[] })
  | (Base & { t: 'time'; start: number; answer: number; cards: string[][]; near?: [(m: number) => boolean, string][] })
  | (Base & { t: 'cipher'; mode: CipherMode; text: string; key: string })
  | (Base & { t: 'order'; unit: string; answer: string[]; clues: Clue<Pos>[]; extra?: string[] })
  | (Base & { t: 'grid'; answer: Record<string, string>; cols: string[]; clues: Clue<Place>[]; plan?: string })
  | (Base & { t: 'liar'; ask: string; truths: number; answer: string; statements: [who: string, says: string, rule: (culprit: string) => boolean][] })
  | (Base & { t: 'code'; answer: string; cards: string[][] })
  | (Base & { t: 'riddle'; verse: string[]; label: string; accept: string[]; near?: [RegExp, string][] })
  | (Base & { t: 'lights'; start: boolean[]; switches: number[][] })
  | (Base & { t: 'accuse'; qs: { q: string; opts: string[]; a: number; why: string }[] })

export type Case = {
  id: string; title: string; place: string; year: number; crime: string; level: 1 | 2 | 3; mins: string
  blurb: string; pal: Palette; suspects: Suspect[]; steps: Step[]; ending: string[]
}
