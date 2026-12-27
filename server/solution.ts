import type { Action } from '../shared/types.ts'
import { solveLights } from './engine.ts'
import type { Step } from './types.ts'

/** The moves that solve a step. */
export function solution(st: Step): Action[] {
  switch (st.t) {
    case 'scene': return st.items.map((_, i) => ({ a: 'look', i }))
    case 'time': { const d = (st.answer - st.start + 720) % 720; return [...Array(Math.floor(d / 60)).fill({ a: 'turn', by: 60 }), ...Array(d % 60 / 5).fill({ a: 'turn', by: 5 }), { a: 'check' }] }
    case 'cipher': return [{ a: 'text', v: st.text.toLowerCase() }]
    case 'riddle': return [{ a: 'text', v: 'the ' + st.accept[0].toLowerCase() }]
    case 'order': return [...st.answer.map((v, i) => ({ a: 'slot', i, v }) as Action), { a: 'check' }]
    case 'grid': return [...Object.values(st.answer).flatMap((v, i) => { const k = `${i}-${st.cols.indexOf(v)}`; return [{ a: 'cell', k }, { a: 'cell', k }] as Action[] }), { a: 'check' }]
    case 'liar': return [{ a: 'choose', v: st.answer }, { a: 'check' }]
    case 'code': return [...[...st.answer].flatMap((d, i) => Array(Number(d)).fill({ a: 'wheel', i, by: 1 })), { a: 'check' }]
    case 'lights': return solveLights(st.start, st.switches)!.map((i) => ({ a: 'switch', i }))
    case 'accuse': return [...st.qs.map((q, i) => ({ a: 'pick', q: i, o: q.a }) as Action), { a: 'check' }]
    default: return []
  }
}
