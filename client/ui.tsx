import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { CaseCard, Look, Palette } from '../shared/types.ts'
import { bust, cover } from './art.ts'

/** Case text uses **bold** and *italic*, and nothing else. */
export function Rich({ children }: { children: string }) {
  return <>{children.split(/(\*\*.+?\*\*|\*.+?\*)/g).map((p, i) => p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('*') && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : p)}</>
}

/** Our own drawings, turned into SVG. `art` is always a string made in art.ts, never player text. */
export function Art({ art, box, label, className, slice }: { art: string; box: string; label?: string; className?: string; slice?: boolean }) {
  const html = useMemo(() => ({ __html: art }), [art])
  return <svg className={className} viewBox={box} preserveAspectRatio={slice ? 'xMidYMid slice' : 'xMidYMid meet'} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} dangerouslySetInnerHTML={html} />
}

/** A poster that only animates while it is on screen. */
export function Poster({ id, className, tag }: { id: string; className?: string; tag?: string }) {
  const ref = useRef<HTMLDivElement>(null), [live, setLive] = useState(false)
  useEffect(() => { const o = new IntersectionObserver((e) => setLive(e[0].isIntersecting), { rootMargin: '60px' }); o.observe(ref.current!); return () => o.disconnect() }, [])
  return <div ref={ref} className={`poster ${className ?? ''} ${live ? '' : 'paused'}`}><Art art={cover(id, tag)} box={tag === 'hero' ? '-150 20 760 316' : tag ? '-140 0 760 360' : '0 0 480 360'} slice /></div>
}
export const Face = ({ look, i }: { look: Look; i: number }) => <Art className="face" art={bust(look, i)} box="0 0 100 110" />

export const tint = (p: Palette): CSSProperties => ({ '--bg': p.bg, '--deep': p.deep, '--accent': p.accent, '--light': p.light }) as CSSProperties
export const LEVEL = ['', 'Easy', 'Medium', 'Hard']
export const Facts = ({ c }: { c: CaseCard }) => <p className="facts">{LEVEL[c.level]}, {c.mins} minutes, {c.chapters} chapters</p>

export function Dialog({ onClose, children, label, style }: { onClose: () => void; children: ReactNode; label: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return <dialog ref={ref} aria-label={label} style={style} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}><div className="dialog">{children}</div></dialog>
}
