import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, ChevronsDown, Copy } from 'lucide-react'
import { animate, createScope, stagger, svg } from 'animejs'
import { profile } from '../data/content'
import { SPECTRUM, career, gallery } from '../data/gallery'
import { prefersMotion } from '../lib/motion'
import { DemoScreen } from './Demos'

/*
 * One pinned scene that never cuts. A single dial carries the page from the hero, through the five work chapters,
 * to a dismantled view where it comes apart into one layer per career milestone. Scroll position becomes a few
 * smoothed numbers written as CSS variables; every movement is a transform or opacity computed from them in CSS.
 *
 * Scroll length, in screens:
 *   0    to 0.3  hero holds
 *   0.3  to 1.2  hero hands over to the gallery (--t1)
 *   1.2  to 6.2  one screen per gallery chapter (--g)
 *   6.2  to 7.2  the dial lights up fully, shrinks and tilts back (--t2)
 *   7.2  to 8.6  the layers separate and each milestone is labelled (--t3)
 */
const SCREENS = 9.2
const HERO_HOLD = 0.3
const GALLERY_START = 1.2
const GALLERY_END = GALLERY_START + gallery.length
const TILT_END = GALLERY_END + 1
const EXPLODE_END = TILT_END + 1.4
// Fraction of the remaining distance covered per frame: lower is softer. Makes notched mouse wheels glide.
const SMOOTHING = 0.14

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const smoothstep = (n: number) => n * n * (3 - 2 * n)
const span = (s: number, from: number, to: number) => smoothstep(clamp01((s - from) / (to - from)))

// ───────── Dial geometry ─────────

function polar(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: +(r * Math.cos(rad)).toFixed(2), y: +(r * Math.sin(rad)).toFixed(2) }
}

function arc(r: number, from: number, to: number) {
  const a = polar(r, from)
  const b = polar(r, to)
  return `M${a.x} ${a.y} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x} ${b.y}`
}

function ticks(count: number, inner: number, outer: number, longEvery: number, longOuter: number) {
  return Array.from({ length: count }, (_, i) => {
    const deg = (360 / count) * i
    const a = polar(inner, deg)
    const b = polar(i % longEvery === 0 ? longOuter : outer, deg)
    return `M${a.x} ${a.y}L${b.x} ${b.y}`
  }).join('')
}

const ARC_SPAN = 360 / SPECTRUM.length
const ARCS = SPECTRUM.map((hue, i) => ({ hue, d: arc(176, i * ARC_SPAN + 1.5, (i + 1) * ARC_SPAN - 1.5) }))
const OUTER_TICKS = ticks(72, 190, 194, 6, 198)
const FINE_TICKS = ticks(180, 150, 155, 5, 160)

/** Each layer's offset along the dial's axis when fully apart, as a fraction of the dial's size. Foundation first. */
const LAYER_Z = [-0.34, -0.2, -0.06, 0.08, 0.22, 0.36]

function Layer({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div className="inst__layer" style={{ '--z': LAYER_Z[index] } as React.CSSProperties}>
      {children}
    </div>
  )
}

const VIEWBOX = '-200 -200 400 400'

// ───────── Hero screen ─────────

const LINES = 34
const DOTS = 28
const width = (i: number) => Math.exp(-(((i - (LINES - 1) / 2) / (LINES / 4.4)) ** 2))

/** The hero's screen: a waveform of red lines breathing in a stagger, and a string of dots riding a sine. */
function Signal({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!active || !root.current || !prefersMotion()) return
    const scope = createScope({ root: root.current }).add(() => {
      animate('.signal__line', {
        scaleX: [{ to: (_target?: unknown, i = 0) => 0.35 + width(i) * 0.65, duration: 900 }, { to: 1, duration: 900 }],
        ease: 'inOut(2)',
        delay: stagger(40, { from: 'center' }),
        loop: true,
      })
      animate('.signal__dot', {
        translateY: [{ to: -22, duration: 900 }, { to: 22, duration: 1800 }, { to: 0, duration: 900 }],
        ease: 'inOut(2)',
        delay: stagger(60),
        loop: true,
      })
    })
    return () => {
      window.setTimeout(() => scope.revert(), 800)
    }
  }, [active])

  return (
    <div ref={root} className="signal" aria-hidden="true">
      <div className="signal__wave">
        {Array.from({ length: LINES }, (_, i) => (
          <span key={i} className="signal__line" style={{ width: `${18 + width(i) * 72}%` }} />
        ))}
      </div>
      <div className="signal__dots">
        {Array.from({ length: DOTS }, (_, i) => (
          <span key={i} className="signal__dot" style={{ left: `${(i / (DOTS - 1)) * 100}%`, top: `${50 - Math.sin((i / (DOTS - 1)) * Math.PI * 1.6) * 18}%` }} />
        ))}
      </div>
    </div>
  )
}

/** The core revealed once the dial is taken apart: the F mark, drawn in lines. */
function Core() {
  return (
    <svg viewBox="18 12 62 72" className="core" aria-hidden="true">
      <rect x="18" y="12" width="22" height="72" rx="5" />
      <rect x="18" y="12" width="62" height="22" rx="5" />
      <rect x="46" y="40" width="30" height="22" rx="5" className="core__arm" />
    </svg>
  )
}

// ───────── Scroll driver ─────────

type Phase = 'hero' | 'gallery' | 'dismantle'

/**
 * Turns scroll position into smoothed scene values. Writes them straight to CSS variables on the stage (no React
 * render per frame) and only reports the chapter index and phase, which React skips when unchanged.
 */
function useScene(section: React.RefObject<HTMLElement | null>, stage: React.RefObject<HTMLElement | null>) {
  const [chapter, setChapter] = useState(0)
  const [phase, setPhase] = useState<Phase>('hero')

  useEffect(() => {
    const el = section.current
    const st = stage.current
    if (!el || !st) return
    const smooth = prefersMotion()
    let target = 0
    let current = 0
    let frame = 0

    const measure = () => {
      target = Math.max(0, -el.getBoundingClientRect().top) / window.innerHeight
      const dial = st.querySelector<HTMLElement>('.inst__dial')
      if (dial) st.style.setProperty('--D', `${dial.offsetWidth}px`)
    }

    const write = (s: number) => {
      st.style.setProperty('--t1', String(span(s, HERO_HOLD, GALLERY_START)))
      st.style.setProperty('--g', String(clamp01((s - GALLERY_START) / gallery.length)))
      st.style.setProperty('--t2', String(span(s, GALLERY_END, TILT_END)))
      st.style.setProperty('--t3', String(span(s, TILT_END, EXPLODE_END)))
      setChapter(Math.min(gallery.length - 1, Math.max(0, Math.floor(s - GALLERY_START))))
      setPhase(s < (HERO_HOLD + GALLERY_START) / 2 ? 'hero' : s < GALLERY_END + 0.5 ? 'gallery' : 'dismantle')
    }

    const tick = () => {
      current += (target - current) * SMOOTHING
      if (Math.abs(target - current) < 0.0005) current = target
      write(current)
      frame = current === target ? 0 : requestAnimationFrame(tick)
    }

    const onScroll = () => {
      measure()
      if (!smooth) return write(target)
      if (!frame) frame = requestAnimationFrame(tick)
    }

    measure()
    current = target
    write(current)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [section, stage])

  return { chapter, phase }
}

// ───────── The scene ─────────

export function Instrument() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const { chapter, phase } = useScene(section, stage)
  const [copied, setCopied] = useState(false)
  const active = gallery[chapter] ?? gallery[0]!

  // The dial draws itself in once, and its two tick rings turn slowly in opposite directions.
  useEffect(() => {
    if (!stage.current || !prefersMotion()) return
    const scope = createScope({ root: stage.current }).add(() => {
      animate(svg.createDrawable('.dial__arc'), { draw: ['0 0', '0 1'], duration: 1400, ease: 'inOut(3)', delay: stagger(90, { start: 200 }) })
      animate('.dial__fine', { rotate: 360, duration: 120000, ease: 'linear', loop: true })
      animate('.dial__outer', { rotate: -360, duration: 200000, ease: 'linear', loop: true })
    })
    return () => scope.revert()
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const jump = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = section.current
    if (!el) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = clamp01((e.clientX - rect.left) / rect.width)
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (GALLERY_START + ratio * gallery.length * 0.999) * window.innerHeight, behavior: 'smooth' })
  }

  const lit = phase === 'gallery' ? active.hue : undefined

  return (
    <section
      ref={section}
      id="top"
      className="inst"
      data-phase={phase}
      style={{ height: `${(SCREENS + 1) * 100}svh` }}
      aria-labelledby="hero-title"
    >
      {/* Anchors for the header links, placed where each part of the scene is fully in view. */}
      <span id="work" className="inst__anchor" style={{ top: `${(GALLERY_START + 0.05) * 100}svh` }} />
      <span id="career" className="inst__anchor" style={{ top: `${(EXPLODE_END + 0.1) * 100}svh` }} />

      {/* Everything the stage shows one part at a time, in reading order, for screen readers and search engines. */}
      <div className="visually-hidden">
        <h2>Selected work</h2>
        <ul>
          {gallery.map((c) => (
            <li key={c.id}>
              {c.title}. {c.lead} {c.points.join('. ')}.
            </li>
          ))}
        </ul>
        <h2>Career, piece by piece</h2>
        <ol>
          {[...career].reverse().map((m) => (
            <li key={m.title}>
              {m.title}, {m.when}: {m.detail}.
            </li>
          ))}
        </ol>
      </div>

      <div ref={stage} className="inst__stage">
        {/* Hero copy */}
        <div className="inst__hero">
          <h1 id="hero-title">Full-stack engineer for the web.</h1>
          <p className="inst__lead">
            Secure REST APIs, the databases under them and the React on top. Based in {profile.location}, fixing other
            people's open source for fun.
          </p>
        </div>
        <div className="inst__hero-foot">
          <div className="inst__actions">
            <button type="button" className="ui-command" onClick={copy} aria-live="polite">
              <span>{copied ? 'copied to clipboard' : profile.email}</span>
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            </button>
            <a href="#work" className="ui-button ui-button--outline">
              Learn more <ChevronsDown size={14} aria-hidden="true" />
            </a>
          </div>
          <div className="inst__status">
            <p className="ui-label">Currently open to</p>
            <a href="#contact" className="ui-button ui-button--dashed">
              Software roles
            </a>
          </div>
        </div>

        {/* Gallery copy: every chapter is present, and the active one crossfades in. */}
        <div className="inst__gallery" aria-hidden={phase !== 'gallery'}>
          <ol className="inst__index">
            {gallery.map((c, i) => (
              <li key={c.id} data-hue={c.hue} aria-current={i === chapter ? 'step' : undefined}>
                {c.title}
              </li>
            ))}
          </ol>
          <div className="inst__chapters">
            {gallery.map((c, i) => (
              <div key={c.id} className="chapter" data-hue={c.hue} data-state={i < chapter ? 'before' : i > chapter ? 'after' : 'active'}>
                <h2 className="chapter__title">{c.title}</h2>
                <p className="chapter__lead">{c.lead}</p>
                <ul className="chapter__points">
                  {c.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {c.link && (
                  <a href={c.link.href} target="_blank" rel="noopener" className="chapter__link">
                    {c.link.label} <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
          <div className="inst__side">
            <div className="inst__cards">
              {gallery.map((c, i) => (
                <pre key={c.id} className="code-card" data-hue={c.hue} data-state={i < chapter ? 'before' : i > chapter ? 'after' : 'active'}>
                  <code>{c.facts}</code>
                </pre>
              ))}
            </div>
            <div className="scrubber" onClick={jump} role="presentation">
              {Array.from({ length: 72 }, (_, i) => (
                <span key={i} className="scrubber__tick" data-major={i % 8 === 0} />
              ))}
              <span className="scrubber__head" />
            </div>
          </div>
        </div>

        {/* Dismantled view: a caption, and one label per layer */}
        <div className="inst__apart" aria-hidden={phase !== 'dismantle'}>
          <div className="inst__caption">
            <h2>Taken apart, piece by piece.</h2>
            <p>Every role and project that built the engineer, from the first lecture to the latest merge.</p>
          </div>
          <ol className="parts">
            {career.map((m, i) => (
              <li key={m.title} className="part" data-hue={m.hue} style={{ '--z': LAYER_Z[i], '--i': career.length - 1 - i } as React.CSSProperties}>
                <span className="part__when">{m.when}</span>
                <span className="part__title">{m.title}</span>
                <span className="part__detail">{m.detail}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* The dial, built as stacked layers so it can come apart */}
        <div className="inst__dial" data-lit={lit ?? 'all'}>
          <div className="inst__tilt">
            <Layer index={0}>
              <svg viewBox={VIEWBOX} aria-hidden="true">
                <circle r="199" className="dial__line" />
                <g className="dial__outer">
                  <path d={OUTER_TICKS} className="dial__tick" />
                </g>
              </svg>
            </Layer>
            <Layer index={1}>
              <svg viewBox={VIEWBOX} aria-hidden="true">
                <circle r="184" className="dial__dots" />
                <circle r="166" className="dial__line" />
              </svg>
            </Layer>
            <Layer index={2}>
              <svg viewBox={VIEWBOX} aria-hidden="true">
                {ARCS.map((a) => (
                  <path key={a.hue} d={a.d} className="dial__arc" data-on={!lit || a.hue === lit} style={{ stroke: `var(--hue-${a.hue})` }} />
                ))}
              </svg>
            </Layer>
            <Layer index={3}>
              <svg viewBox={VIEWBOX} aria-hidden="true">
                <g className="dial__fine">
                  <path d={FINE_TICKS} className="dial__tick" />
                </g>
              </svg>
            </Layer>
            <Layer index={4}>
              <svg viewBox={VIEWBOX} aria-hidden="true">
                <circle r="144" className="dial__disc" />
                <path d={arc(134, 205, 268)} className="dial__slab" />
                {[138, 132, 126, 120].map((r, i) => (
                  <path key={r} d={arc(r, 28 + i * 3, 82 - i * 2)} className="dial__fine-arc" />
                ))}
              </svg>
            </Layer>
            <Layer index={5}>
              <div className="dial__screen">
                <div className="screen" data-state={phase === 'hero' ? 'active' : 'after'}>
                  <Signal active={phase === 'hero'} />
                </div>
                {gallery.map((c, i) => (
                  <div key={c.id} className="screen" data-state={phase === 'gallery' && i === chapter ? 'active' : phase === 'hero' || i > chapter ? 'after' : 'before'}>
                    <DemoScreen demo={c.demo} active={phase === 'gallery' && i === chapter} />
                  </div>
                ))}
                <div className="screen" data-state={phase === 'dismantle' ? 'active' : 'after'}>
                  <Core />
                </div>
              </div>
            </Layer>
          </div>
        </div>
      </div>
    </section>
  )
}
