import { keep } from './net.ts'
// Every sound is generated, so there is nothing to download.
let ac: AudioContext | null = null, bus: GainNode | null = null, stopAmb: (() => void) | null = null, current = ''
export let soundOn = keep.get('sound') !== 'off'

function noise(ctx: AudioContext) {
  const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0)
  let l = 0
  for (let i = 0; i < n; i++) { l = (l + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = l * 2 + (Math.random() * 2 - 1) * 0.05 }
  const s = ctx.createBufferSource(); s.buffer = b; s.loop = true
  return s
}
function start(kind: string) {
  if (!ac || !bus) return
  const ctx = ac, out = ctx.createGain(), src = noise(ctx), f = ctx.createBiquadFilter(), timers: number[] = [], nodes: AudioScheduledSourceNode[] = [src]
  f.type = 'lowpass'
  const [freq, vol] = ({ rain: [1800, 0.3], waves: [700, 0.42], wind: [520, 0.36], train: [420, 0.45], hush: [260, 0.18], ticks: [260, 0.1], drips: [300, 0.14], buzz: [260, 0.1] } as Record<string, [number, number]>)[kind] ?? [300, 0.15]
  f.frequency.value = freq; out.gain.value = 0; out.gain.setTargetAtTime(vol, ctx.currentTime, 0.8)
  src.connect(f).connect(out).connect(bus); src.start()
  if (kind === 'waves' || kind === 'wind') {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = kind === 'waves' ? 0.12 : 0.08; g.gain.value = freq * 0.6
    o.connect(g).connect(f.frequency); o.start(); nodes.push(o)
  }
  const blip = (hz: number, t: number, len: number, v: number, type: OscillatorType = 'sine') => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = hz
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len)
  }
  const every = (ms: number, fn: () => void) => { timers.push(window.setInterval(() => { if (!document.hidden) fn() }, ms)) }
  if (kind === 'train') every(1400, () => { const t = ctx.currentTime; blip(70, t, 0.12, 0.5); blip(62, t + 0.17, 0.14, 0.45) })
  if (kind === 'ticks') { let k = 0; every(1000, () => blip(k++ % 2 ? 1500 : 1900, ctx.currentTime, 0.04, 0.5, 'square')) }
  if (kind === 'drips') every(2300, () => blip(900 + Math.random() * 700, ctx.currentTime + Math.random(), 0.16, 0.35))
  stopAmb = () => { timers.forEach(clearInterval); out.gain.setTargetAtTime(0, ctx.currentTime, 0.3); nodes.forEach((n) => n.stop(ctx.currentTime + 1.5)) }
}
/** Browsers only allow sound after a click, so this is called from one. */
export function wake() {
  if (!soundOn) return
  try {
    if (!ac) { ac = new AudioContext(); bus = ac.createGain(); bus.connect(ac.destination) }
    void ac.resume()
    if (current && !stopAmb) start(current)
  } catch { /* no audio here */ }
}
export function ambience(kind: string) { if (kind === current) return; stopAmb?.(); stopAmb = null; current = kind; if (kind && soundOn && ac) start(kind) }
export function toggleSound() { soundOn = !soundOn; keep.set('sound', soundOn ? 'on' : 'off'); if (soundOn) wake(); else { stopAmb?.(); stopAmb = null } return soundOn }
export function chime(hz: number[]) {
  if (!soundOn || !ac || !bus) return
  hz.forEach((f, i) => { const o = ac!.createOscillator(), g = ac!.createGain(), t = ac!.currentTime + i * 0.12; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.11, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(g).connect(bus!); o.start(t); o.stop(t + 0.65) })
}
