import type { Action, Card, CaseCard, Glyph, RoomView, StepBody } from '../shared/types.ts'
import { clockText } from '../shared/types.ts'
import type { Case, Step } from './types.ts'

export type Player = { id: string; name: string; online: boolean; seen: number; conn?: string }
export type Room = {
  code: string; caseId: string; mode: 'solo' | 'team'; phase: 'lobby' | 'play' | 'end'
  players: Player[]; step: number; s: any; solved: boolean; msg: string; good: boolean
  hints: number[]; wrong: number; ms: number; notes: string[]; talked: boolean
  chat: { seat: number; name: string; text: string; id: number }[]; touched: number; rev: number
}

export const MAX_PLAYERS = 4
const GRACE = 30_000 // a dropped player keeps their papers this long before the others inherit them

const letters = (t: string) => t.toUpperCase().replace(/[^A-Z]/g, '')
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export const stepOf = (c: Case, r: Room): Step => c.steps[r.step]

function freshState(st: Step): any {
  switch (st.t) {
    case 'scene': return { found: [], look: -1 }
    case 'time': return { value: st.start }
    case 'order': return { value: st.answer.map(() => '') }
    case 'grid': return { value: {} }
    case 'liar': return { value: '' }
    case 'code': return { value: [...st.answer].map(() => 0) }
    case 'lights': return { lamps: [...st.start] }
    case 'accuse': return { value: st.qs.map(() => -1) }
    default: return {}
  }
}

export function enter(c: Case, r: Room, step: number) {
  r.step = step
  const st = stepOf(c, r)
  r.s = freshState(st)
  r.solved = st.t === 'story' || st.t === 'talk'
  r.msg = ''
  r.good = false
  if (st.t === 'talk') { r.talked = true; for (const s of c.suspects) note(r, `**${s.name}:** ${s.note}`); if (st.extra) note(r, st.extra) }
}
const note = (r: Room, n: string) => { if (!r.notes.includes(n)) r.notes.push(n) }

/* ---------- sealed papers ---------- */

const MORSE: Record<string, string> = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' }

export function encode(mode: string, key: string, ch: string): Glyph {
  if (mode === 'pigpen') return key.indexOf(ch)
  if (mode === 'shift') return String.fromCharCode(65 + (ch.charCodeAt(0) - 65 + Number(key) + 26) % 26)
  if (mode === 'square') { const i = key.indexOf(ch === 'J' ? 'I' : ch); return `${Math.floor(i / 5) + 1}${i % 5 + 1}` }
  if (mode === 'morse') return MORSE[ch]
  return 'CDEFGAB'.indexOf(ch) // notes on a stave
}

/** Every paper in this step, dealt round the table. Solo players simply hold them all. */
export function deal(st: Step, n: number): Card[][] {
  const hands: Card[][] = Array.from({ length: n }, () => [])
  const text = (lists: string[][]) => lists.forEach((lines, i) => hands[i % n].push({ kind: 'text', lines }))
  if (st.t === 'order' || st.t === 'grid') {
    const per: string[][] = Array.from({ length: n }, () => [])
    st.clues.forEach((c, i) => per[i % n].push(c[0]))
    per.forEach((lines, i) => { if (lines.length) hands[i].push({ kind: 'text', lines }) })
    if (st.t === 'order' && st.extra) hands[n - 1].push({ kind: 'text', lines: st.extra })
  } else if (st.t === 'time' || st.t === 'code') text(st.cards)
  else if (st.t === 'cipher') {
    const words = st.text.split(' ').map((w) => [...w].map((ch) => encode(st.mode, st.key, ch)))
    const readers = Math.max(1, Math.min(n - 1, words.length))
    const size = Math.ceil(words.length / readers)
    for (let i = 0; i < readers; i++) {
      const part = words.slice(i * size, (i + 1) * size)
      if (part.length) hands[i].push({ kind: 'cipher', mode: st.mode, words: part, from: i * size + 1 })
    }
    hands[n - 1].push({ kind: 'key', mode: st.mode, key: st.mode === 'morse' || st.mode === 'notes' ? '' : st.key })
  }
  return hands
}

const present = (r: Room) => {
  const now = Date.now()
  const live = r.players.map((p, i) => i).filter((i) => r.players[i].online || now - r.players[i].seen < GRACE)
  return live.length ? live : r.players.map((_, i) => i)
}

/* ---------- hints: most are worked out from the answer, so every case has three ---------- */

export function hintList(st: Step): string[] {
  const tip = 'tip' in st && st.tip ? [st.tip] : []
  switch (st.t) {
    case 'story': case 'talk': return []
    case 'scene': return [st.tip ?? 'Check high on the walls, low on the floor and behind the obvious things.', `There are ${st.items.length} things to find. One of them is: ${st.items[st.items.length - 1][4].toLowerCase()}.`, 'Everything you have missed is now circled.']
    case 'time': return [...tip, `The hour hand should point ${st.answer % 60 === 0 ? 'exactly at' : 'just past'} ${Math.floor(st.answer / 60) || 12}.`, `Set the clock to ${clockText(st.answer)}.`]
    case 'cipher': {
      const how = { pigpen: 'Each symbol is the walls around one letter in the key. A dot means a dotted grid.', shift: 'Count along the alphabet for every letter, always the same distance and direction.', square: 'The first digit is the row and the second is the column.', morse: 'Say the dots and dashes out loud, one letter at a time.', notes: 'Every note on the stave has a letter name, from A to G.' }[st.mode]
      const w = st.text.split(' ')
      return [st.tip ?? how, w.length > 1 ? `The first word is ${w[0]}.` : `It starts with ${w[0].slice(0, 2)}.`, `The message reads: ${st.text}.`]
    }
    case 'order': { const m = Math.floor(st.answer.length / 2); return [st.tip ?? 'Look for the clue with the fewest possible places, then test each one.', `${st.unit} ${m + 1} is ${st.answer[m]}.`, `In order: ${st.answer.join(', ')}.`] }
    case 'grid': { const e = Object.entries(st.answer); return [st.tip ?? 'Cross out everything that is impossible first. The ticks look after themselves.', `${e[0][0]}: ${e[0][1]}.`, e.map(([k, v]) => `${k}: ${v}`).join('. ') + '.'] }
    case 'liar': { const no = st.statements.map((s) => s[0]).find((w) => w !== st.answer); return [st.tip ?? 'Suppose each person did it, one at a time, and count how many statements would then be true.', `It was not ${no}.`, `It was ${st.answer}.`] }
    case 'code': return [st.tip ?? 'One paper tells you the numbers, the other tells you their order.', `The first wheel is ${st.answer[0]} and the last is ${st.answer.at(-1)}.`, `The wheels read ${[...st.answer].join(', ')}.`]
    case 'riddle': return [...tip, `It has ${st.accept[0].length} letters and begins with ${st.accept[0][0]}.`, `The answer is ${st.accept[0].toLowerCase()}.`]
    case 'lights': { const s = solveLights(st.start, st.switches)!; return [`You need ${s.length} switches, and the order does not matter.`, `Switch ${s[0] + 1} is one of them.`, `From the way it began, use switches ${s.map((x) => x + 1).join(', ')}.`] }
    case 'accuse': return [st.tip ?? 'Open the casebook and read every note again, starting with the ones about people.', st.qs[st.qs.length - 1].why, st.qs.map((q) => q.opts[q.a]).join('. ') + '.']
  }
}

export function solveLights(start: boolean[], sw: number[][]): number[] | null {
  let best: number[] | null = null
  for (let m = 0; m < 1 << sw.length; m++) {
    const l = [...start], use: number[] = []
    for (let i = 0; i < sw.length; i++) if (m >> i & 1) { use.push(i); for (const k of sw[i]) l[k] = !l[k] }
    if (l.every(Boolean) && (!best || use.length < best.length)) best = use
  }
  return best
}

/* ---------- playing ---------- */

export function act(c: Case, r: Room, seat: number, x: Action): boolean {
  if (r.phase !== 'play') return false
  const st = stepOf(c, r)
  if (x.a === 'next') {
    if (!r.solved) return false
    if (r.step + 1 < c.steps.length) enter(c, r, r.step + 1)
    else { r.phase = 'end'; r.msg = '' }
    return true
  }
  if (r.solved) return false
  if (x.a === 'hint') { if ((r.hints[r.step] ?? 0) >= hintList(st).length) return false; r.hints[r.step] = (r.hints[r.step] ?? 0) + 1; return true }

  const s = r.s
  const win = () => { r.solved = true; r.good = true; r.msg = ''; if ('note' in st && st.note) note(r, st.note); return true }
  const no = (m: string) => { r.wrong++; r.good = false; r.msg = m; return true }
  const ask = (m: string) => { r.good = false; r.msg = m; return true }

  switch (st.t) {
    case 'scene':
      if (x.a !== 'look' || !st.items[x.i] || s.found.includes(x.i)) return false
      s.look = x.i; s.found.push(x.i); note(r, `**${st.items[x.i][4]}:** ${st.items[x.i][5]}`)
      return s.found.length === st.items.length ? win() : true
    case 'time':
      if (x.a === 'turn' && [60, -60, 5, -5].includes(x.by)) { s.value = (s.value + x.by + 720) % 720; r.msg = ''; return true }
      if (x.a !== 'check') return false
      if (s.value === st.answer) return win()
      return no(st.near?.find(([f]) => f(s.value))?.[1] ?? 'That does not fit what your papers say. Do the sum together, out loud.')
    case 'cipher': {
      if (x.a !== 'text') return false
      const t = letters(x.v), want = letters(st.text)
      if (!t) return ask('Type what you think the message says.')
      if (t === want) return win()
      return no(t.length === want.length ? 'The right length, but some letters are wrong. Check them one at a time.' : `That is ${t.length} letters. The message has ${want.length}.`)
    }
    case 'order':
      if (x.a === 'slot') { if (!(x.i in s.value) || (x.v && !st.answer.includes(x.v))) return false; s.value[x.i] = x.v; r.msg = ''; return true }
      if (x.a !== 'check') return false
      if (s.value.some((v: string) => !v)) return ask('Fill in every place first.')
      if (new Set(s.value).size < s.value.length) return ask('You have used one name twice.')
      return same(s.value, st.answer) ? win() : no('That breaks at least one of your clues. Read them to each other again.')
    case 'grid': {
      const rows = Object.keys(st.answer)
      if (x.a === 'cell') {
        const [i, j] = x.k.split('-').map(Number)
        if (!rows[i] || !st.cols[j]) return false
        s.value[`${i}-${j}`] = ((s.value[`${i}-${j}`] ?? 0) + 1) % 3; r.msg = ''; return true
      }
      if (x.a !== 'check') return false
      const ticks = rows.map((_, i) => st.cols.filter((_, j) => s.value[`${i}-${j}`] === 2))
      if (ticks.some((t) => t.length !== 1)) return ask('Tick exactly one place for each person first.')
      return ticks.every((t, i) => t[0] === st.answer[rows[i]]) ? win() : no('Those cannot all be true. Go back over your papers.')
    }
    case 'liar':
      if (x.a === 'choose') { if (!st.statements.some((q) => q[0] === x.v)) return false; s.value = x.v; r.msg = ''; return true }
      if (x.a !== 'check') return false
      if (!s.value) return ask('Choose a name first.')
      if (s.value === st.answer) return win()
      { const n = st.statements.filter((q) => q[2](s.value)).length; return no(`If it were ${s.value}, ${n === 1 ? 'one statement' : `${n} statements`} would be true. That is not what we know.`) }
    case 'code':
      if (x.a === 'wheel') { if (!(x.i in s.value) || Math.abs(x.by) !== 1) return false; s.value[x.i] = (s.value[x.i] + x.by + 10) % 10; r.msg = ''; return true }
      if (x.a !== 'check') return false
      if (s.value.join('') === st.answer) return win()
      return no([...s.value].sort().join('') === [...st.answer].sort().join('') ? 'Something clicks. Right numbers, wrong order.' : 'The lock does not move.')
    case 'riddle': {
      if (x.a !== 'text') return false
      const t = letters(x.v).replace(/^(THE|AN|A)(?=.{4})/, ''), full = letters(x.v)
      if (!full) return ask('Type your answer first.')
      if (st.accept.includes(t) || st.accept.includes(full)) return win()
      return no(st.near?.find(([re]) => re.test(full))?.[1] ?? 'You look, and find nothing. Read it again.')
    }
    case 'lights': {
      if (x.a !== 'switch' || !st.switches[x.i]) return false
      const who = present(r)
      if (who[x.i % who.length] !== seat) return false
      for (const k of st.switches[x.i]) s.lamps[k] = !s.lamps[k]
      return s.lamps.every(Boolean) ? win() : true
    }
    case 'accuse': {
      if (x.a === 'pick') { if (!st.qs[x.q]?.opts[x.o]) return false; s.value[x.q] = x.o; r.msg = ''; return true }
      if (x.a !== 'check') return false
      if (s.value.includes(-1)) return ask('Answer every question first.')
      const n = st.qs.filter((q, i) => q.a === s.value[i]).length
      if (n === st.qs.length) return win()
      return no(`A murmur goes round the room. ${n || 'None'} of your ${st.qs.length} answers ${n === 1 ? 'holds' : 'hold'} up. Confer, and try again.`)
    }
  }
  return false
}

/* ---------- what one player sees ---------- */

export const cardOf = (c: Case, solved: number): CaseCard => ({ id: c.id, title: c.title, place: c.place, year: c.year, crime: c.crime, level: c.level, mins: c.mins, blurb: c.blurb, pal: c.pal, chapters: c.steps.length, solved })

function body(c: Case, r: Room, st: Step, seat: number): StepBody {
  const s = r.s
  switch (st.t) {
    case 'story': return { t: 'story', lines: st.lines }
    case 'talk': return { t: 'talk', suspects: c.suspects, extra: st.extra }
    case 'scene': return { t: 'scene', back: st.back, decor: st.decor ?? [], look: s.look, glow: (r.hints[r.step] ?? 0) > 2, items: st.items.map(([p, x, y, k, name, text], i) => s.found.includes(i) ? { i, p, x, y, s: k, found: true, name, text } : { i, p, x, y, s: k, found: false }) }
    case 'time': return { t: 'time', value: s.value }
    case 'cipher': return { t: 'cipher', letters: letters(st.text).length }
    case 'order': return { t: 'order', unit: st.unit, items: [...st.answer].sort(), value: s.value }
    case 'grid': return { t: 'grid', rows: Object.keys(st.answer), cols: st.cols, value: s.value, plan: st.plan }
    case 'liar': return { t: 'liar', ask: st.ask, rule: `Exactly ${['none', 'one', 'two', 'three', 'four', 'five'][st.truths]} of these ${st.statements.length} statements ${st.truths === 1 ? 'is' : 'are'} true.`, statements: st.statements.map(([who, says]) => ({ who, says })), options: st.statements.map((q) => q[0]), value: s.value }
    case 'code': return { t: 'code', value: s.value }
    case 'riddle': return { t: 'riddle', verse: st.verse, label: st.label }
    case 'lights': { const who = present(r); return { t: 'lights', lamps: s.lamps, switches: st.switches.map((links, i) => ({ links, owner: r.players[who[i % who.length]].name, mine: who[i % who.length] === seat })) } }
    case 'accuse': return { t: 'accuse', qs: st.qs.map(({ q, opts }) => ({ q, opts })), value: s.value }
  }
}

export function rank(hints: number, wrong: number): [string, string] {
  const p = hints * 2 + wrong
  return p < 1 ? ['Sleepless Minds of the Yard', 'No help, and not one false step. The great detectives would ask to borrow your notes.']
    : p < 7 ? ['Consulting Detectives, First Rank', 'The Chief Inspector will be knocking on your door by breakfast.']
    : p < 16 ? ['Trusted Investigators', 'A tangled case, properly untangled. Somebody put the kettle on.']
    : ['Promising Apprentices', 'You got there in the end, and nobody got away with it.']
}

export function view(c: Case, r: Room, seat: number, teams: number): RoomView {
  const playing = r.phase === 'play', st = playing ? stepOf(c, r) : null
  const live = present(r), hands = st && !r.solved ? deal(st, live.length) : []
  const papers = (i: number) => hands[live.indexOf(i)] ?? []
  const used = st ? r.hints[r.step] ?? 0 : 0, all = st ? hintList(st) : []
  const total = r.hints.reduce((a, b) => a + (b ?? 0), 0)
  const last = c.steps.find((x) => x.t === 'accuse')
  const [rk, rt] = rank(total, r.wrong)
  return {
    code: r.code, mode: r.mode, phase: r.phase, case: cardOf(c, teams), you: seat,
    players: r.players.map((p, i) => ({ seat: i, name: p.name, online: p.online, host: i === 0, you: i === seat, papers: papers(i).length })),
    step: r.step, steps: c.steps.length, title: st?.title ?? '', lead: st?.lead ?? '',
    body: st ? body(c, r, st, seat) : null, cards: papers(seat),
    solved: r.solved, done: st && r.solved && 'done' in st ? [st.done[0], st.done.slice(1)] : null, msg: r.msg, good: r.good,
    hints: all.slice(0, used), hintsLeft: r.solved ? 0 : all.length - used,
    notes: r.notes, suspects: r.talked ? c.suspects : [], chat: r.chat,
    end: r.phase !== 'end' ? null : {
      story: c.ending, mins: Math.max(1, Math.round(r.ms / 60000)), hints: total, wrong: r.wrong, rank: rk, rankText: rt, teams,
      why: last?.t === 'accuse' ? last.qs.map((q) => ({ q: q.q, a: q.opts[q.a], why: q.why })) : [],
    },
  }
}
