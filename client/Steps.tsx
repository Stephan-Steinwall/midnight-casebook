import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent, type RefObject } from 'react'
import { SIZE } from '../shared/props.ts'
import { clockText, type Card, type CipherMode, type Glyph, type RoomView, type StepBody } from '../shared/types.ts'
import { backdrop, FX, particles, prop } from './art.ts'
import { act, socket, useSocketEvent } from './net.ts'
import { chime } from './sound.ts'
import { Art, Face, Rich } from './ui.tsx'

type Of<T extends StepBody['t']> = { b: Extract<StepBody, { t: T }>; v: RoomView }

export function Step({ v }: { v: RoomView }) {
  const b = v.body!
  switch (b.t) {
    case 'story': return <div className="paper story">{b.lines.map((l, i) => <p key={i} style={{ animationDelay: `${i * 0.7}s` }}><Rich>{l}</Rich></p>)}</div>
    case 'scene': return <Scene b={b} v={v} />
    case 'talk': return <><div className="who">{b.suspects.map((s, i) => <section className="paper person" key={s.name} style={{ animationDelay: `${i * 0.12}s` }}><Face look={s.look} i={i} /><div><h3>{s.name}</h3><p className="role">{s.role}</p></div><blockquote>“<Rich>{s.says}</Rich>”</blockquote><p className="note"><Rich>{s.note}</Rich></p></section>)}</div>{b.extra && <div className="paper"><p><Rich>{b.extra}</Rich></p></div>}</>
    case 'time': return <Clock b={b} v={v} />
    case 'cipher': return <TextAnswer label="The message reads" button="Read it aloud" />
    case 'riddle': return <><blockquote className="paper verse">{b.verse.map((l) => <span key={l}>{l}</span>)}</blockquote><TextAnswer label={b.label} button="Look there" /></>
    case 'order': return <div><ol className="slots">{b.value.map((x, i) => <li key={i} className={x ? 'full' : ''}><label htmlFor={`slot${i}`}>{b.unit} <b>{i + 1}</b></label><select id={`slot${i}`} value={x} onChange={(e) => act({ a: 'slot', i, v: e.target.value })}><option value="">Who or what?</option>{b.items.map((o) => <option key={o} disabled={o !== x && b.value.includes(o)}>{o}</option>)}</select></li>)}</ol><Check>Check the order</Check></div>
    case 'grid': return <><p>Tap a square once to cross it out, and again to tick it.</p>{b.plan && <Plan />}<table><thead><tr><td></td>{b.cols.map((c) => <th scope="col" key={c}><span>{c}</span></th>)}</tr></thead><tbody>{b.rows.map((r, i) => <tr key={r}><th scope="row">{r}</th>{b.cols.map((c, j) => { const k = `${i}-${j}`, n = b.value[k] ?? 0; return <td key={c}><button className={`cell n${n}`} aria-label={`${r}, ${c}: ${['blank', 'no', 'yes'][n]}`} onClick={() => act({ a: 'cell', k })}><span key={n}>{['', '✗', '✓'][n]}</span></button></td> })}</tr>)}</tbody></table><Check>Check the alibis</Check></>
    case 'liar': return <><div className="says">{b.statements.map((s) => { const p = v.suspects.findIndex((x) => x.name === s.who); return <div className="say" key={s.who}>{p >= 0 && <Face look={v.suspects[p].look} i={p} />}<p className="paper"><b>{s.who}:</b> “{s.says}”</p></div> })}</div><p className="rule">{b.rule}</p><fieldset><legend>{b.ask}</legend><div className="pick">{b.options.map((o) => <button key={o} aria-pressed={b.value === o} onClick={() => act({ a: 'choose', v: o })}>{o}</button>)}</div></fieldset><Check>That is who it was</Check></>
    case 'code': return <div className="safe"><div className="wheels">{b.value.map((d, i) => <div className="wheel" key={i}><button className="quiet" aria-label={`Wheel ${i + 1} up`} onClick={() => act({ a: 'wheel', i, by: 1 })}>▲</button><output aria-label={`Wheel ${i + 1}`}><span key={d}>{d}</span></output><button className="quiet" aria-label={`Wheel ${i + 1} down`} onClick={() => act({ a: 'wheel', i, by: -1 })}>▼</button></div>)}</div><Check>Try the handle</Check></div>
    case 'lights': return <div className="lights"><div className="lamps" role="img" aria-label={`${b.lamps.filter(Boolean).length} of ${b.lamps.length} lamps are lit`}>{b.lamps.map((on, i) => <svg key={i} viewBox="0 0 60 84" className={on ? 'on' : ''}><circle className="halo" cx="30" cy="34" r="30" /><path className="bulb" d="M30 8a24 24 0 0 0-12 44v8h24v-8A24 24 0 0 0 30 8z" /><path className="base" d="M20 62h20v6H20zM22 70h16v6H22z" /></svg>)}</div>
      <div className="switches">{b.switches.map((s, i) => <button key={i} className={s.mine ? '' : 'quiet'} disabled={!s.mine} onClick={() => act({ a: 'switch', i })}>Switch {i + 1}<small>{s.mine ? v.players.length > 1 ? 'Yours' : `Lamps ${s.links.map((x) => x + 1).join(', ')}` : s.owner}</small>{v.players.length > 1 && <small>Lamps {s.links.map((x) => x + 1).join(', ')}</small>}</button>)}</div></div>
    case 'accuse': return <>{b.qs.map((q, i) => <fieldset key={i}><legend>{q.q}</legend><div className="pick">{q.opts.map((o, k) => <button key={o} aria-pressed={b.value[i] === k} onClick={() => act({ a: 'pick', q: i, o: k })}>{o}</button>)}</div></fieldset>)}<Check>Make the accusation</Check></>
  }
}

const Check = ({ children }: { children: string }) => <p className="go"><button onClick={() => act({ a: 'check' })}>{children}</button></p>

function TextAnswer({ label, button }: { label: string; button: string }) {
  const [t, setT] = useState('')
  return <form className="row answer" onSubmit={(e: FormEvent) => { e.preventDefault(); act({ a: 'text', v: t }) }}><div><label htmlFor="answer">{label}</label><input id="answer" value={t} onChange={(e) => setT(e.target.value)} maxLength={60} autoComplete="off" spellCheck={false} /></div><button>{button}</button></form>
}

function Clock({ b }: Of<'time'>) {
  return <div className="clock"><svg viewBox="0 0 200 200" role="img" aria-label={`The clock shows ${clockText(b.value)}`}><circle cx="100" cy="100" r="98" fill="#e0a955" /><circle cx="100" cy="100" r="89" fill="#fbeee0" />
    {['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((t, i) => <text key={t} x={100 + 72 * Math.sin(i * Math.PI / 6)} y={107 - 72 * Math.cos(i * Math.PI / 6)} textAnchor="middle">{t}</text>)}
    <Hand turn={b.value / 2} len={42} w={8} /><Hand turn={b.value * 6} len={66} w={4.5} /><circle cx="100" cy="100" r="7" fill="var(--accent)" /></svg>
    <div><div className="dials">{([[-60, 'Back 1 hour'], [60, 'On 1 hour'], [-5, 'Back 5 min'], [5, 'On 5 min']] as const).map(([by, t]) => <button key={by} className="quiet" onClick={() => act({ a: 'turn', by })}>{t}</button>)}</div><Check>{`It was ${clockText(b.value)}`}</Check></div></div>
}
/** Turns the short way round, even past twelve. */
function Hand({ turn, len, w }: { turn: number; len: number; w: number }) {
  const at = useRef(turn)
  at.current += ((turn - at.current) % 360 + 540) % 360 - 180
  return <path d={`M100 100V${100 - len}`} stroke="#2a0b14" strokeWidth={w} strokeLinecap="round" className="hand" style={{ transform: `rotate(${at.current}deg)` }} />
}

const LENS = ['#9dbdff', '#ffd257', '#7ce0a3', '#ff9ab0']
function Scene({ b, v }: Of<'scene'>) {
  const [look, setLook] = useState(b.look), [miss, setMiss] = useState(false), seen = useRef(b.look)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (b.look !== seen.current) { seen.current = b.look; setLook(b.look); setMiss(false); chime([523, 659]) } }, [b.look])
  const found = b.items.filter((x) => x.found).length, it = b.items.find((x) => x.i === look && x.found), fx = v.case.id, pal = v.case.pal
  return <>
    <p><b>{found} of {b.items.length}</b> clues found. {v.players.length > 1 ? 'Search together: whatever one of you finds, everyone sees.' : 'Tap anything that looks suspicious.'}<span className="slide"> Slide the picture sideways to see the whole room.</span></p>
    <div className="scroller"><div className={`scene ${v.case.id}`} ref={box} onClick={() => { setMiss(true); setLook(-1) }}>
      <Art art={backdrop(b.back, pal.wall, pal.wall2, pal.floor, pal.accent, fx) + b.decor.map(([p, x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${prop(p, fx, s)}</g>`).join('')} box="0 0 960 600" label="The scene of the crime" />
      {b.items.map((x) => <ItemArt key={x.i} p={x.p} x={x.x} y={x.y} s={x.s} fx={fx} hit={x.found} />)}
      <Art className="air" art={particles(FX[fx].kind === 'rain' ? 'dust' : FX[fx].kind, 960, 560, Math.ceil(FX[fx].n / 2))} box="0 0 960 600" />
      {b.items.map((x) => { const [w, h] = SIZE[x.p]; return <button key={x.i} className={`spot${x.found ? ' got' : b.glow ? ' glow' : ''}${x.i === look ? ' now' : ''}`} aria-label={x.found ? x.name : 'Something in the room'} style={{ left: `${(x.x + w * x.s / 2) / 9.6}%`, top: `${(x.y + h * x.s / 2) / 6}%`, width: `${w * x.s / 9.6}%`, height: `${h * x.s / 6}%` }} onClick={(e) => { e.stopPropagation(); setMiss(false); setLook(x.i); if (!x.found) act({ a: 'look', i: x.i }) }} /> })}
      <Lenses v={v} box={box} />
    </div></div>
    <div className="paper clue" role="status" key={it ? it.i : miss ? 'miss' : 'none'}>{it ? <><h3>{it.name}</h3><p><Rich>{it.text!}</Rich></p></> : <p>{miss ? 'Nothing out of the ordinary there.' : 'Everything is exactly as it was found.'}</p>}</div>
  </>
}
function ItemArt({ p, x, y, s, fx, hit }: { p: string; x: number; y: number; s: number; fx: string; hit: boolean }) {
  const [w, h] = SIZE[p]
  return <svg className={`item${hit ? ' hit' : ''}`} viewBox={`0 0 ${w} ${h}`} aria-hidden style={{ left: `${x / 9.6}%`, top: `${y / 6}%`, width: `${w * s / 9.6}%` }} dangerouslySetInnerHTML={{ __html: prop(p, fx, s) }} />
}

/** Magnifying glasses that show where each partner is looking. */
function Lenses({ v, box }: { v: RoomView; box: RefObject<HTMLDivElement | null> }) {
  const [at, setAt] = useState<Record<number, { x: number; y: number; t: number }>>({}), last = useRef(0)
  useSocketEvent<{ seat: number; x: number; y: number }>('lens', useCallback((d) => setAt((a) => ({ ...a, [d.seat]: { x: d.x, y: d.y, t: Date.now() } })), []))
  useEffect(() => {
    if (v.players.length < 2) return
    const el = box.current!, move = (e: globalThis.PointerEvent | PointerEvent) => {
      if (Date.now() - last.current < 90) return
      last.current = Date.now(); const r = el.getBoundingClientRect()
      socket.volatile.emit('lens', { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 })
    }
    el.addEventListener('pointermove', move); return () => el.removeEventListener('pointermove', move)
  }, [v.players.length, box])
  return <>{v.players.filter((p) => !p.you && p.online && at[p.seat]).map((p) => <span key={p.seat} className="lens" style={{ left: `${Math.min(100, Math.max(0, at[p.seat].x))}%`, top: `${Math.min(100, Math.max(0, at[p.seat].y))}%`, color: LENS[p.seat] }}><svg viewBox="0 0 40 40" aria-hidden><circle cx="16" cy="16" r="12" fill="#fff3" stroke="currentColor" strokeWidth="4" /><path d="M25 25l11 11" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /></svg>{p.name}</span>)}</>
}

/* ---------- sealed papers ---------- */
export function Papers({ v }: { v: RoomView }) {
  const [open, setOpen] = useState(false)
  if (!v.cards.length) return null
  const others = v.players.filter((p) => !p.you && p.papers)
  return <section className={`envelope${open ? ' open' : ''}`} aria-label="Your sealed papers">
    {!open ? <button className="seal" onClick={() => { setOpen(true); chime([330, 262]) }}><svg viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden><path className="flap" d="M0 0h300L150 92z" /><path className="fold" d="M0 150L110 66M300 150L190 66" /></svg><span className="wax">{v.players[v.you].name[0]?.toUpperCase()}</span><b>For {v.players[v.you].name}’s eyes only</b><span>Break the seal</span></button>
      : <div className="paper">{v.players.length > 1 && <p className="role">Only you can see this. Tell the others what it says.</p>}{v.cards.map((c, i) => <PaperCard key={i} c={c} />)}</div>}
    {others.length > 0 && <p className="facts">{others.map((p) => p.name).join(' and ')} {others.length > 1 ? 'have papers' : 'has a paper'} of their own. Ask what it says.</p>}
  </section>
}
function PaperCard({ c }: { c: Card }) {
  if (c.kind === 'text') return <ul>{c.lines.map((l) => <li key={l}><Rich>{l}</Rich></li>)}</ul>
  if (c.kind === 'cipher') return <><p>{c.from > 1 ? `Your part of the message starts at word ${c.from}.` : 'The message, one word to a group.'}</p>{c.mode === 'notes' ? <Stave notes={c.words.flat() as number[]} /> : <div className={`glyphs ${c.mode}`}>{c.words.map((w, i) => <span key={i}>{w.map((g, k) => <GlyphMark key={k} g={g} mode={c.mode} />)}</span>)}</div>}</>
  return <KeyCard mode={c.mode} k={c.key} />
}
function pig(i: number): [string, [number, number] | null] {
  if (i < 18) { const g = i % 9, r = Math.floor(g / 3), k = g % 3; return [(k < 2 ? 'M34 6V34' : '') + (k > 0 ? 'M6 6V34' : '') + (r < 2 ? 'M6 34H34' : '') + (r > 0 ? 'M6 6H34' : ''), i > 8 ? [20, 20] : null] }
  const x = i - 18, q = x % 4
  return [['M6 8L20 32L34 8', 'M8 6L32 20L8 34', 'M32 6L8 20L32 34', 'M6 32L20 8L34 32'][q], x > 3 ? ([[20, 13], [14, 20], [26, 20], [20, 27]] as [number, number][])[q] : null]
}
function GlyphMark({ g, mode }: { g: Glyph; mode: CipherMode }) {
  if (mode === 'pigpen') { const [d, dot] = pig(g as number); return <svg width="40" height="40" viewBox="0 0 40 40" role="img" aria-label={`symbol ${dot ? 'with' : 'without'} a dot`}><path d={d} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="square" />{dot && <circle cx={dot[0]} cy={dot[1]} r="4" />}</svg> }
  if (mode === 'morse') return <span className="morse" role="img" aria-label={[...(g as string)].map((x) => x === '.' ? 'dot' : 'dash').join(' ')}>{[...(g as string)].map((x, i) => <i key={i} className={x === '.' ? 'dot' : 'dash'} />)}</span>
  return <span className="tile">{g}</span>
}
function Stave({ notes, names }: { notes: number[]; names?: string }) {
  const w = 40 + notes.length * 44 // the bottom line of the stave is E; C sits one line below it
  return <svg className="stave" viewBox={`0 0 ${w} 110`} role="img" aria-label={names ? 'Each note with its name' : `${notes.length} notes on a stave`}><path d={[24, 38, 52, 66, 80].map((y) => `M4 ${y}H${w - 4}`).join('')} stroke="currentColor" strokeWidth="1.6" />
    {notes.map((n, i) => { const x = 34 + i * 44, y = 94 - n * 7; return <g key={i}>{n === 0 && <path d={`M${x - 15} ${y}h30`} stroke="currentColor" strokeWidth="1.6" />}<ellipse cx={x} cy={y} rx="9" ry="6.4" transform={`rotate(-18 ${x} ${y})`} /><path d={`M${x + 8} ${y - 2}V${y - 40}`} stroke="currentColor" strokeWidth="2.4" />{names && <text x={x} y="109" textAnchor="middle" fontSize="13" fontWeight="600">{names[i]}</text>}</g> })}</svg>
}
const MORSE = 'A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--..'.split(' ')
function KeyCard({ mode, k }: { mode: CipherMode; k: string }) {
  if (mode === 'shift') return <><p>The key to the message:</p><p className="big">Every letter has been moved <b>{k}</b> {k === '1' ? 'place' : 'places'} forward in the alphabet.</p><p>So count back {k} to read it. The alphabet runs in a circle.</p><p className="abc">A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</p></>
  if (mode === 'square') return <><p>The first digit is the <b>row</b>, the second is the <b>column</b>. I and J share a square.</p><div className="square"><span />{[1, 2, 3, 4, 5].map((n) => <b key={n}>{n}</b>)}{[0, 1, 2, 3, 4].flatMap((r) => [<b key={r}>{r + 1}</b>, ...[...k.slice(r * 5, r * 5 + 5)].map((x) => <span key={x}>{x}</span>)])}</div></>
  if (mode === 'morse') return <><p>The key. A short mark is a dot, a long one is a dash.</p><ul className="codes">{MORSE.map((m) => <li key={m}><b>{m[0]}</b><GlyphMark g={m.slice(1)} mode="morse" /></li>)}</ul></>
  if (mode === 'notes') return <><p>Every note has a letter for a name.</p><Stave notes={[0, 1, 2, 3, 4, 5, 6]} names="CDEFGAB" /></>
  return <><p>Each letter is drawn as the walls around it, plus its dot if it has one.</p><div className="pens">{[0, 9, 18, 22].map((s) => <svg key={s} viewBox="0 0 150 150" role="img" aria-label={`Letters ${k.slice(s, s + (s < 18 ? 9 : 4))}`}>
    <path d={s < 18 ? 'M50 5V145M100 5V145M5 50H145M5 100H145' : 'M10 10L140 140M140 10L10 140'} stroke="currentColor" strokeWidth="3" />
    {[...k.slice(s, s + (s < 18 ? 9 : 4))].map((ch, i) => { const dot = s === 9 || s === 22, [x, y] = s < 18 ? [25 + i % 3 * 50, 25 + Math.floor(i / 3) * 50] : [[75, 24], [28, 76], [122, 76], [75, 128]][i], [dx, dy] = s < 18 ? [x, y + 14] : [[75, 48], [50, 75], [100, 75], [75, 104]][i]; return <g key={ch}><text x={x} y={y + (dot && s < 18 ? 2 : 7)} textAnchor="middle" fontSize="20" fontWeight="600">{ch}</text>{dot && <circle cx={dx} cy={dy} r="3.6" />}</g> })}</svg>)}</div></>
}

function Plan() {
  const r = (x: number, y: number, w: number, h: number, t: string, c = '#f8e4df') => <g key={t}><path d={`M${x} ${y}h${w}v${h}h-${w}z`} fill={c} stroke="#2a0b14" strokeWidth="4" /><text x={x + w / 2} y={y + h / 2 + 6} textAnchor="middle">{t}</text></g>
  return <svg className="plan" viewBox="0 0 440 310" role="img" aria-label="Floor plan. Upstairs: library, study and music room. A balcony joins the study and the music room only. Downstairs: drawing room, billiard room, orangery."><text x="4" y="18" className="floor">Upstairs</text>{r(4, 28, 140, 84, 'Library')}{r(144, 28, 140, 84, 'Study', '#e9a7a0')}{r(284, 28, 150, 84, 'Music room')}{r(146, 112, 288, 30, 'Balcony', '#9dbdff')}<text x="4" y="190" className="floor">Downstairs</text>{r(4, 200, 140, 84, 'Drawing room')}{r(144, 200, 140, 84, 'Billiard room')}{r(284, 200, 150, 84, 'Orangery')}</svg>
}
