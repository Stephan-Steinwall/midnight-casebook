import { useEffect, useState, type FormEvent } from 'react'
import type { CaseCard } from '../shared/types.ts'
import { createRoom, go, keep, solvedCases } from './net.ts'
import { wake } from './sound.ts'
import { Dialog, Facts, LEVEL, Poster, tint } from './ui.tsx'

export function Home() {
  const [cases, setCases] = useState<CaseCard[] | null>(null), [failed, setFailed] = useState(false)
  const [level, setLevel] = useState(0), [open, setOpen] = useState<CaseCard | null>(null)
  const done = solvedCases()
  const load = () => { setFailed(false); fetch('/api/cases').then((r) => r.ok ? r.json() : Promise.reject()).then(setCases, () => setFailed(true)) }
  useEffect(load, [])
  useEffect(() => { document.title = 'Midnight Casebook' }, [])
  const list = cases?.filter((c) => !level || c.level === level)
  return <>
    <header className="top"><a className="brand" href="/">Midnight Casebook</a><nav><a href="#cases">Cases</a><a href="#how">How it works</a></nav><JoinBox id="top" /></header>
    <section className="hero">
      <Poster id="midnight-star" tag="hero" />
      <div className="hero-text"><h1>Somebody in this room is lying</h1><p>Twelve illustrated mysteries to solve on your own, or online with up to three friends. Each of you holds clues the others can’t see.</p><a className="button" href="#cases">Choose a case</a></div>
    </section>
    <main>
      <section id="cases" aria-labelledby="ch">
        <div className="bar"><h2 id="ch">The case files</h2><div className="pick" role="group" aria-label="Difficulty">{[0, 1, 2, 3].map((l) => <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>{l ? LEVEL[l] : 'All'}</button>)}</div></div>
        {failed && <p role="alert">The case files didn’t load. <button onClick={load}>Try again</button></p>}
        {!cases && !failed && <p>Opening the files…</p>}
        <ul className="files">{list?.map((c) => <li key={c.id}><button className="file" style={tint(c.pal)} onClick={() => setOpen(c)}>
          <Poster id={c.id} />{done.includes(c.id) && <span className="stamp">Solved</span>}
          <span className="file-text"><span className="file-title">{c.title}</span><span>{c.place}, {c.year}. {c.crime}.</span><span className="facts">{LEVEL[c.level]}, {c.mins} min</span></span>
        </button></li>)}</ul>
      </section>
      <section id="how" className="how" aria-labelledby="hh">
        <h2 id="hh">How it works</h2>
        <ol><li><h3>Open a room</h3><p>Pick a case and send your friends the link. They type a name and they’re in. There’s nothing to install and no account to make.</p></li>
          <li><h3>Break the seals</h3><p>Every puzzle deals out sealed papers. Yours are different from everyone else’s, so talk on a call, use the chat, or sit on the same sofa with a phone each.</p></li>
          <li><h3>Name the culprit</h3><p>Search the scene, crack the cipher, test the alibis, then agree on one accusation. If you’re stuck, a hint is always waiting.</p></li></ol>
      </section>
    </main>
    <footer><p>Midnight Casebook is a demo. Rooms and their chat are deleted after a day without play. We count how often each case is solved, but not who solved it.</p></footer>
    {open && <Open c={open} onClose={() => setOpen(null)} />}
  </>
}

function JoinBox({ id }: { id: string }) {
  const [code, setCode] = useState('')
  const join = (e: FormEvent) => { e.preventDefault(); const c = code.trim().toUpperCase(); if (c) go('/r/' + encodeURIComponent(c)) }
  return <form className="join" onSubmit={join}><label className="sr" htmlFor={`code-${id}`}>Room code</label><input id={`code-${id}`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Room code" maxLength={5} autoComplete="off" autoCapitalize="characters" /><button className="quiet">Join</button></form>
}

function Open({ c, onClose }: { c: CaseCard; onClose: () => void }) {
  const [name, setName] = useState(keep.get('name') ?? ''), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const begin = async (mode: 'solo' | 'team') => {
    wake(); setBusy(true); setError(''); keep.set('name', name.trim())
    const r = await createRoom(c.id, name, mode)
    if (r.ok) go('/r/' + r.code); else { setBusy(false); setError(r.error ?? 'That did not work.') }
  }
  return <Dialog label={c.title} onClose={onClose} style={tint(c.pal)}>
    <Poster id={c.id} tag="open" />
    <div className="dialog-text"><h2>{c.title}</h2><p>{c.place}, {c.year}</p><p>{c.blurb}</p><Facts c={c} />
      {c.solved > 0 && <p className="facts">Solved {c.solved === 1 ? 'once' : `${c.solved} times`} so far</p>}
      <form onSubmit={(e) => { e.preventDefault(); void begin('team') }}><label htmlFor="name">Your detective name</label><input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={18} autoComplete="nickname" placeholder="Detective" />
        <div className="row"><button disabled={busy}>Play with friends</button><button type="button" className="quiet" disabled={busy} onClick={() => begin('solo')}>Play alone</button><button type="button" className="plain" onClick={onClose}>Close</button></div>
        <p role="alert" className="msg">{error}</p></form></div>
  </Dialog>
}
