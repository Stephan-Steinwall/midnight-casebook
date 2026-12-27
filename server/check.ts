// Proves that every case is fair: each logic puzzle has exactly one answer, everything can be reached,
// no answer is sent to the browser early, and the case can be finished by 1, 2, 3 or 4 players.
import { SIZE } from '../shared/props.ts'
import type { Action } from '../shared/types.ts'
import { CASES } from './cases/index.ts'
import { act, deal, enter, hintList, solveLights, view, type Room } from './engine.ts'
import { solution } from './solution.ts'
import type { Case, Step } from './types.ts'

const errors: string[] = []
const perms = <T,>(a: T[]): T[][] => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r]))

function puzzle(c: Case, st: Step): string | null {
  if (st.t === 'order') {
    const all = perms(st.answer).filter((o) => { const p = Object.fromEntries(o.map((x, i) => [x, i + 1])); return st.clues.every((q) => q[1](p)) })
    if (all.length !== 1) return `${all.length} possible orders: ${all.slice(0, 4).map((x) => x.join('/')).join(' | ')}`
    if (all[0].join() !== st.answer.join()) return `clues give ${all[0].join(', ')}`
  }
  if (st.t === 'grid') {
    const rows = Object.keys(st.answer)
    if (rows.length !== st.cols.length) return 'rows and columns differ'
    const all = perms(st.cols).map((o) => Object.fromEntries(rows.map((r, i) => [r, o[i]]))).filter((p) => st.clues.every((q) => q[1](p)))
    if (all.length !== 1) return `${all.length} possible answers: ${all.slice(0, 3).map((x) => JSON.stringify(x)).join(' | ')}`
    if (rows.some((r) => all[0][r] !== st.answer[r])) return `clues give ${JSON.stringify(all[0])}`
  }
  if (st.t === 'liar') {
    const ok = st.statements.map((s) => s[0]).filter((who) => st.statements.filter((s) => s[2](who)).length === st.truths)
    if (ok.join() !== st.answer) return `culprits that fit: ${ok.join(', ') || 'none'}`
  }
  if (st.t === 'lights') { const s = solveLights(st.start, st.switches); if (!s) return 'cannot be lit'; if (s.length < 2) return 'too easy' }
  if (st.t === 'cipher') {
    const L = st.text.replace(/ /g, '')
    if (!/^[A-Z ]+$/.test(st.text)) return 'letters only'
    if (st.mode === 'pigpen' && (new Set(st.key).size !== 26 || st.key.length !== 26)) return 'bad key'
    if (st.mode === 'square' && (new Set(st.key).size !== 25 || L.includes('J'))) return `bad square (${st.key.length})`
    if (st.mode === 'notes' && !/^[A-G]+$/.test(L)) return 'notes only go from A to G'
  }
  if (st.t === 'time' && (st.answer === st.start || st.answer % 5 || st.answer < 0 || st.answer >= 720)) return 'bad time'
  if (st.t === 'code' && !/^\d+$/.test(st.answer)) return 'bad code'
  if (st.t === 'accuse') for (const q of st.qs) if (!q.opts[q.a]) return `no such answer: ${q.q}`
  if (st.t === 'scene') {
    const box = st.items.map(([p, x, y, s]) => { const z = SIZE[p]; if (!z) throw new Error(`${c.id}: no drawing called ${p}`); return [x, y, x + z[0] * s, y + z[1] * s] })
    for (const [p] of st.decor ?? []) if (!SIZE[p]) return `no drawing called ${p}`
    for (let i = 0; i < box.length; i++) {
      const a = box[i]
      if (a[0] < 0 || a[1] < 0 || a[2] > 966 || a[3] > 606) return `${st.items[i][4]} is off the edge (${a.map(Math.round)})`
      for (let j = i + 1; j < box.length; j++) {
        const b = box[j], w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1])
        const small = Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))
        if (w > 0 && h > 0 && w * h > small * 0.35) return `${st.items[i][4]} and ${st.items[j][4]} overlap`
      }
    }
  }
  return null
}

function secrets(st: Step): string[] {
  if (st.t === 'cipher') return [st.text]
  if (st.t === 'riddle') return [st.accept[0]]
  if (st.t === 'scene') return st.items.map((x) => x[5])
  if (st.t === 'accuse') return st.qs.map((q) => q.why)
  return 'done' in st && st.done[1] ? [st.done[1]] : []
}

for (const c of CASES) {
  const bad = (st: Step, m: string) => errors.push(`${c.id} / ${st.title}: ${m}`)
  for (const st of c.steps) {
    const e = puzzle(c, st); if (e) bad(st, e)
    if (st.t !== 'story' && st.t !== 'talk' && hintList(st).length < 2) bad(st, 'needs more hints')
    for (let n = 1; n <= 4; n++) { // every clue must be in somebody's hand
      const all = JSON.stringify(deal(st, n))
      if (st.t === 'order' || st.t === 'grid') for (const [t] of st.clues) if (!all.includes(JSON.stringify(t).slice(1, -1))) bad(st, `clue lost with ${n} players`)
    }
  }
  for (let n = 1; n <= 4; n++) {
    const r: Room = { code: 'TESTS', caseId: c.id, mode: n > 1 ? 'team' : 'solo', phase: 'play', players: Array.from({ length: n }, (_, i) => ({ id: `player-${i}`, name: `P${i}`, online: true, seen: Date.now() })), step: 0, s: {}, solved: false, msg: '', good: false, hints: [], wrong: 0, ms: 0, notes: [], talked: false, chat: [], touched: 0, rev: 1 }
    enter(c, r, 0)
    for (let g = 0; r.phase === 'play' && g < 40; g++) {
      const st = c.steps[r.step]
      const seen = JSON.stringify(r.players.map((_, i) => view(c, r, i, 0)))
      if (!r.solved) for (const s of secrets(st)) if (seen.includes(JSON.stringify(s).slice(1, -1))) bad(st, 'an answer reached the browser')
      act(c, r, 0, { a: 'check' }) // a wrong or empty try must never break anything
      for (const x of solution(st)) for (let p = 0; p < n; p++) if (act(c, r, p, x)) break
      if (!r.solved) { bad(st, `cannot be finished by ${n}`); break }
      act(c, r, 0, { a: 'next' })
    }
    if (r.phase !== 'end') errors.push(`${c.id}: never reached the end with ${n} players`)
    else if (!view(c, r, 0, 0).end?.why.length) errors.push(`${c.id}: no explanation at the end`)
  }
  console.log(`${errors.some((e) => e.startsWith(c.id)) ? 'FAIL' : 'ok  '} ${c.title} (${c.steps.length} chapters)`)
}
if (errors.length) { console.error('\n' + errors.join('\n')); process.exit(1) }
console.log(`\nAll ${CASES.length} cases are fair and can be finished by 1 to 4 players.`)
