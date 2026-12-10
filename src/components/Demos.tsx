import { useEffect, useRef, useState } from 'react'
import { animate, createScope, createTimeline, stagger } from 'animejs'
import { fairVisionResults, openSource, skills } from '../data/content'
import type { Demo } from '../data/gallery'
import { prefersMotion } from '../lib/motion'

/** Runs `build` in an anime.js scope on the element, and reverts it on unmount. Skipped under reduced motion. */
function useScope(build: () => void) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!root.current || !prefersMotion()) return
    const scope = createScope({ root: root.current }).add(() => build())
    return () => scope.revert()
    // Each demo builds once per mount; the gallery remounts it when the chapter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return root
}

/** FairVision: selection rate per subgroup, bars sweeping in. */
function Bars() {
  const root = useScope(() => {
    animate('.demo-bars__bar', { scaleX: [0, 1], duration: 1200, ease: 'out(4)', delay: stagger(110) })
    animate('.demo-bars__bar[data-sig="true"]', { opacity: [1, 0.55, 1], duration: 1600, ease: 'inOut(2)', loop: true, delay: stagger(140, { start: 1400 }) })
  })
  return (
    <div ref={root} className="demo-bars">
      {fairVisionResults.subgroups.map((g) => (
        <div key={g.label} className="demo-bars__row">
          <span className="demo-bars__label">{g.label}</span>
          <span className="demo-bars__track">
            <span className="demo-bars__bar" data-sig={g.significant} style={{ width: `${g.rate * 100}%` }} />
          </span>
        </div>
      ))}
    </div>
  )
}

const [CLIENT_X, GUARD_X, , DB_X] = [30, 90, 150, 210] as const
const FLOW_X = [CLIENT_X, GUARD_X, 150, DB_X]
const FLOW_LABELS = ['client', 'guard', 'api', 'db']

/** SafeZone: one request passes every checkpoint; the next is turned back at the guard. */
function Flow() {
  const root = useScope(() => {
    createTimeline({ loop: true, defaults: { ease: 'inOut(2)' } })
      .add('.demo-flow__packet', { cx: [CLIENT_X, DB_X], duration: 1800 })
      .add('.demo-flow__node[data-i="3"]', { scale: [1, 1.25, 1], duration: 500 }, '-=150')
      .add('.demo-flow__packet', { opacity: [1, 0], duration: 200 })
      .set('.demo-flow__packet', { cx: CLIENT_X, opacity: 1 })
      .set('.demo-flow__packet', { fill: 'var(--hue-red)' })
      .add('.demo-flow__packet', { cx: [CLIENT_X, GUARD_X], duration: 700 })
      .add('.demo-flow__node[data-i="1"]', { scale: [1, 1.25, 1], duration: 400 })
      .add('.demo-flow__denied', { opacity: [0, 1, 1, 0], duration: 1200 }, '<<')
      .add('.demo-flow__packet', { cx: [GUARD_X, CLIENT_X], duration: 700 }, '<<+=200')
      .set('.demo-flow__packet', { fill: 'var(--ink)' })
  })
  return (
    <div ref={root} className="demo-flow">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <line x1={CLIENT_X} x2={DB_X} y1="120" y2="120" className="demo-flow__wire" />
        {FLOW_X.map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="120" r="11" className="demo-flow__node" data-i={i} style={{ transformOrigin: `${x}px 120px` }} />
            <text x={x} y="148" textAnchor="middle" className="demo-flow__label">
              {FLOW_LABELS[i]}
            </text>
          </g>
        ))}
        <text x={GUARD_X} y="96" textAnchor="middle" className="demo-flow__denied">
          403
        </text>
        <circle cx={CLIENT_X} cy="120" r="5" className="demo-flow__packet" />
      </svg>
    </div>
  )
}

const GRID = 7

/** Open source: one dot per merged pull request, pulsing outward from the centre. */
function Grid() {
  const root = useScope(() => {
    animate('.demo-grid__dot', {
      scale: [{ to: 1.7, duration: 380, ease: 'out(2)' }, { to: 1, duration: 900, ease: 'inOut(3)' }],
      delay: stagger(70, { grid: [GRID, GRID], from: 'center' }),
      loop: true,
      loopDelay: 700,
    })
  })
  return (
    <div ref={root} className="demo-grid">
      <div className="demo-grid__dots">
        {Array.from({ length: GRID * GRID }, (_, i) => (
          <span key={i} className="demo-grid__dot" data-on={i < openSource.merged} />
        ))}
      </div>
      <p className="demo-grid__caption">{openSource.merged} merged</p>
    </div>
  )
}

const GLYPHS = '<>/{}[]#*=+_01'
const SCRAMBLE_LINES = skills.filter((s) => ['Languages', 'Backend', 'Frontend', 'Databases'].includes(s.label)).flatMap((s) => s.items).slice(0, 14)

/** The stack: tool names resolve out of noise, one row at a time, then start over. */
function Scramble() {
  const [frame, setFrame] = useState(prefersMotion() ? 0 : Number.MAX_SAFE_INTEGER)
  useEffect(() => {
    if (!prefersMotion()) return
    const id = window.setInterval(() => setFrame((f) => (f + 1) % 140), 60)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className="demo-scramble" aria-hidden="true">
      {SCRAMBLE_LINES.map((line, row) => {
        const resolved = Math.max(0, frame - row * 4)
        return (
          <p key={line}>
            {[...line].map((ch, i) => (i < resolved || ch === ' ' ? ch : GLYPHS[(i * 7 + row * 3 + frame) % GLYPHS.length]))}
          </p>
        )
      })}
    </div>
  )
}

/** GlassTab: a small overlay window floating over a full-screen app, hopping between corners. */
function Layout() {
  const root = useScope(() => {
    animate('.demo-layout__overlay', {
      keyframes: [
        { left: '52%', top: '12%', width: '38%', height: '30%' },
        { left: '52%', top: '58%', width: '38%', height: '30%' },
        { left: '10%', top: '58%', width: '30%', height: '30%' },
        { left: '10%', top: '12%', width: '44%', height: '38%' },
      ],
      duration: 6000,
      ease: 'inOut(3)',
      loop: true,
    })
  })
  return (
    <div ref={root} className="demo-layout">
      <div className="demo-layout__screen">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="demo-layout__line" style={{ width: `${80 - i * 12}%` }} />
        ))}
        <div className="demo-layout__overlay">
          <span className="demo-layout__bar" />
        </div>
      </div>
    </div>
  )
}

const DEMOS: Record<Demo, () => React.JSX.Element> = { bars: Bars, flow: Flow, grid: Grid, scramble: Scramble, layout: Layout }

export function DemoScreen({ demo }: { demo: Demo }) {
  const Component = DEMOS[demo]
  return <Component />
}
