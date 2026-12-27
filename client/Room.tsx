import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { RoomView } from '../shared/types.ts'
import { FX, particles } from './art.ts'
import { act, createRoom, go, joinRoom, keep, leaveRoom, markSolved, say, startGame, useLive } from './net.ts'
import { ambience, chime, soundOn, toggleSound, wake } from './sound.ts'
import { Papers, Step } from './Steps.tsx'
import { Art, Facts, Poster, Rich, tint } from './ui.tsx'

export function Room({ code }: { code: string }) {
  const { room, online } = useLive(), [need, setNeed] = useState(''), v = room?.code === code ? room : null
  useEffect(() => { let on = true; void joinRoom(code).then((r) => { if (on && !r.ok) setNeed(r.error ?? 'name') }); return () => { on = false } }, [code])
  useEffect(() => () => { leaveRoom(); ambience('') }, [code])
  useEffect(() => { if (v) { document.title = `${v.case.title} | Midnight Casebook`; if (v.phase === 'play') ambience(FX[v.case.id].sound); if (v.phase === 'end') markSolved(v.case.id) } }, [v?.case.id, v?.phase])
  if (!v) return <Door code={code} need={need} onIn={() => setNeed('')} />
  return <div className="room" style={tint(v.case.pal)} onPointerDown={wake}>
    <Art className="weather" art={particles(FX[v.case.id].kind, 1200, 800, FX[v.case.id].n)} box="0 0 1200 800" slice />
    {!online && <p className="offline" role="alert">Connection lost. Getting you back in…</p>}
    <header className="top"><a className="brand" href="/" onClick={(e) => { e.preventDefault(); go('/') }}>Midnight Casebook</a>
      {v.phase === 'play' && <div className="progress" role="img" aria-label={`Chapter ${v.step + 1} of ${v.steps}`}>{Array.from({ length: v.steps }, (_, i) => <i key={i} className={i < v.step || (i === v.step && v.solved) ? 'done' : i === v.step ? 'here' : ''} />)}</div>}
      <Sound /></header>
    {v.phase === 'lobby' ? <Lobby v={v} /> : v.phase === 'end' ? <End v={v} /> : <Game v={v} />}
  </div>
}

function Sound() { const [on, setOn] = useState(soundOn); return <button className="quiet" onClick={() => setOn(toggleSound())}>Sound {on ? 'on' : 'off'}</button> }

function Door({ code, need, onIn }: { code: string; need: string; onIn: () => void }) {
  const [name, setName] = useState(keep.get('name') ?? ''), [error, setError] = useState('')
  const enter = async (e: FormEvent) => { e.preventDefault(); wake(); keep.set('name', name.trim()); const r = await joinRoom(code, name); if (r.ok) onIn(); else setError(r.error ?? 'That did not work.') }
  return <><header className="top"><a className="brand" href="/">Midnight Casebook</a></header><main className="door">
    {!need ? <p>Knocking on the door…</p> : need !== 'name' ? <><h1>Nobody is in there</h1><p>{need}</p><p><a className="button" href="/">See all the cases</a></p></>
      : <><h1>You’ve been called in on a case</h1><p>Room <b>{code}</b> is waiting for you.</p><form onSubmit={enter}><label htmlFor="name">Your detective name</label><input id="name" autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={18} autoComplete="nickname" placeholder="Detective" /><p className="go"><button>Join the case</button></p><p role="alert" className="msg">{error}</p></form></>}
  </main></>
}

function Invite({ code }: { code: string }) {
  const [said, setSaid] = useState(''), link = `${location.origin}/r/${code}`
  const copy = async () => { try { await navigator.clipboard.writeText(link); setSaid('Copied. Send it to your friends.') } catch { setSaid('Copy the link above by hand.') } }
  return <div className="invite paper"><p>Room code</p><p className="code">{code}</p><p className="link">{link}</p><button onClick={copy}>Copy the invite link</button><p role="status">{said}</p></div>
}

function Lobby({ v }: { v: RoomView }) {
  const host = v.players.find((p) => p.host)!, count = v.players.length
  return <main className="lobby"><Poster id={v.case.id} tag="lobby" /><div className="lobby-text"><h1>{v.case.title}</h1><p>{v.case.blurb}</p><Facts c={v.case} /></div>
    <Invite code={v.code} />
    <section><h2>Detectives on the case</h2><ul className="seats">{[0, 1, 2, 3].map((i) => { const p = v.players[i]; return <li key={i} className={p ? 'in' : ''}>{p ? <><b>{p.name}</b>{p.you ? 'You' : p.host ? 'Host' : p.online ? 'Ready' : 'Away'}</> : 'Empty chair'}</li> })}</ul>
      {host.you ? <p><button className="large" onClick={() => { wake(); startGame() }}>{count > 1 ? `Begin with ${count} detectives` : 'Begin alone for now'}</button></p> : <p>Waiting for {host.name} to begin.</p>}
      <p className="facts">Friends can still join after you begin.</p></section></main>
}

function Game({ v }: { v: RoomView }) {
  const [panel, setPanel] = useState<'' | 'book' | 'chat'>(''), [read, setRead] = useState(v.chat.at(-1)?.id ?? 0)
  const h = useRef<HTMLHeadingElement>(null), was = useRef({ step: v.step, solved: v.solved, msg: v.msg }), next = useRef<HTMLElement>(null)
  const latest = v.chat.at(-1)?.id ?? 0, team = v.mode === 'team', unread = v.chat.filter((c) => c.id > read && c.seat !== v.you).length
  useEffect(() => {
    const w = was.current; was.current = { step: v.step, solved: v.solved, msg: v.msg }
    if (w.step !== v.step) { scrollTo(0, 0); h.current?.focus({ preventScroll: true }); chime([294, 370]) }
    else if (!w.solved && v.solved) { chime([392, 494, 587, 784]); next.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }
    else if (v.msg && v.msg !== w.msg) chime([196, 165])
  }, [v.step, v.solved, v.msg])
  useEffect(() => { if (panel === 'chat') setRead(latest) }, [panel, latest])
  const b = v.body!, talk = b.t === 'story' || b.t === 'talk', showStep = !v.solved || talk || b.t === 'scene'
  return <div className="game">
    <main key={v.step} className="chapter">{b.t === 'story' && <Poster id={v.case.id} tag="story" />}<h1 ref={h} tabIndex={-1}>{v.title}</h1>{v.lead && <p className="lead"><Rich>{v.lead}</Rich></p>}
      <Papers v={v} />
      {showStep && <Step v={v} />}
      {!v.solved && <p className={`msg${v.msg ? ' shake' : ''}`} role="status" key={v.msg}>{v.msg}</p>}
      {v.solved && <section className={`won${talk ? ' calm' : ''}`} ref={next} role="status">{v.done && <><Burst /><h2>{v.done[0]}</h2>{v.done[1].map((l) => <p key={l}><Rich>{l}</Rich></p>)}</>}<button className="large" onClick={() => act({ a: 'next' })}>{v.step + 1 === v.steps ? 'Close the case' : b.t === 'story' ? 'Begin the investigation' : 'Next chapter'}</button></section>}
      {(v.hints.length > 0 || v.hintsLeft > 0) && !v.solved && <section className="hints">{v.hints.length > 0 && <div className="paper"><h3>From your informant</h3><ol>{v.hints.map((x) => <li key={x}>{x}</li>)}</ol></div>}{v.hintsLeft > 0 && <button className="quiet" onClick={() => act({ a: 'hint' })}>Ask for a hint ({v.hintsLeft} left)</button>}</section>}
    </main>
    <nav className="tabs" aria-label="Side panels"><button className="quiet" aria-expanded={panel === 'book'} onClick={() => setPanel(panel === 'book' ? '' : 'book')}>Casebook ({v.notes.length})</button>{team && <button className={unread ? '' : 'quiet'} aria-expanded={panel === 'chat'} onClick={() => setPanel(panel === 'chat' ? '' : 'chat')}>Chat{unread ? ` (${unread} new)` : ''}</button>}</nav>
    <aside className={panel ? 'shown ' + panel : ''}>
      <button className="plain close" onClick={() => setPanel('')}>Close</button>
      {team && <section className="people"><ul>{v.players.map((p) => <li key={p.seat} className={p.online ? '' : 'away'}><b>{p.name}</b> {p.you ? '(you)' : p.online ? '' : 'is away'}</li>)}</ul>{v.players.length < 4 && <p className="facts">Room code {v.code}</p>}</section>}
      {team && <Chat v={v} />}
      <section className="book"><h2>Casebook</h2>{v.notes.length ? <ul>{v.notes.map((n) => <li key={n}><Rich>{n}</Rich></li>)}</ul> : <p>Everything you find will be written down here.</p>}</section>
    </aside>
  </div>
}
const Burst = () => <svg className="burst" viewBox="-100 -100 200 200" aria-hidden>{Array.from({ length: 14 }, (_, i) => <path key={i} d="M0-34V-62" stroke="currentColor" strokeWidth="5" strokeLinecap="round" style={{ transform: `rotate(${i * 360 / 14}deg)` }} />)}</svg>

function Chat({ v }: { v: RoomView }) {
  const [t, setT] = useState(''), end = useRef<HTMLDivElement>(null)
  useEffect(() => { const el = end.current; if (el) el.scrollTop = el.scrollHeight }, [v.chat.length])
  return <section className="chat"><h2>Chat</h2><div className="log" ref={end} role="log">{v.chat.length ? v.chat.map((c) => <p key={c.id} className={c.seat === v.you ? 'me' : ''}><b>{c.name}</b> {c.text}</p>) : <p className="facts">Describe your papers here if you’re not on a call.</p>}</div>
    <form onSubmit={(e) => { e.preventDefault(); if (t.trim()) { say(t); setT('') } }}><label className="sr" htmlFor="chat">Message</label><input id="chat" value={t} onChange={(e) => setT(e.target.value)} maxLength={300} autoComplete="off" placeholder="Say something" /><button>Send</button></form></section>
}

function End({ v }: { v: RoomView }) {
  const e = v.end!, names = v.players.map((p) => p.name), who = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
  const again = async () => { const r = await createRoom(v.case.id, names[v.you], v.mode); if (r.ok) go('/r/' + r.code) }
  useEffect(() => { chime([392, 494, 587, 784, 988]) }, [])
  return <main className="end"><div className="end-top"><Poster id={v.case.id} tag="end" /><span className="stamp big">Case closed</span></div>
    <h1>{e.rank}</h1><p className="lead">{who}. {e.rankText}</p>
    <div className="stats"><p><b>{e.mins} min</b>on the case</p><p><b>{e.hints}</b>{e.hints === 1 ? 'hint' : 'hints'} used</p><p><b>{e.wrong}</b>false {e.wrong === 1 ? 'step' : 'steps'}</p></div>
    <div className="paper story">{e.story.map((l, i) => <p key={l} style={{ animationDelay: `${i * 0.7}s` }}><Rich>{l}</Rich></p>)}</div>
    <h2>How the clues fitted together</h2><dl className="why">{e.why.map((w) => <div key={w.q}><dt>{w.q}</dt><dd><b>{w.a}.</b> <Rich>{w.why}</Rich></dd></div>)}</dl>
    <div className="row"><button className="large" onClick={() => go('/')}>Choose another case</button><button className="quiet" onClick={again}>Play this one again</button></div></main>
}
