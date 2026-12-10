import { useEffect, useRef, useState } from 'react'
import { animate, createScope, createTimeline, stagger, type Scope } from 'animejs'
import { fairVisionResults, openSource, skills } from '../data/content'
import type { Demo } from '../data/gallery'
import { prefersMotion } from '../lib/motion'

type DemoProps = { active: boolean }

// How long a demo keeps running after it stops being active, so it can fade out mid-motion instead of freezing.
const FADE_OUT_MS = 800

/**
 * Runs `build` in an anime.js scope while `active`, and reverts it once the demo has faded out.
 * Skipped under reduced motion, where each demo shows its finished state.
 */
function useScope(active: boolean, build: () => void) {
  const root = useRef<HTMLDivElement>(null)
  const fading = useRef<{ scope: Scope; timer: number } | null>(null)
  useEffect(() => {
    if (!active || !root.current || !prefersMotion()) return
    // Coming back before the last run finished fading: clear that run now, so it cannot reset this one later.
    if (fading.current) {
      window.clearTimeout(fading.current.timer)
      fading.current.scope.revert()
    }
    const scope = createScope({ root: root.current }).add(() => build())
    return () => {
      const timer = window.setTimeout(() => {
        scope.revert()
        fading.current = null
      }, FADE_OUT_MS)
      fading.current = { scope, timer }
    }
    // build is a fresh closure each render; the scope only depends on whether the demo is active.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])
  return root
}

/** FairVision: selection rate per subgroup, bars sweeping in. */
function Bars({ active }: DemoProps) {
  const root = useScope(active, () => {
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
function Flow({ active }: DemoProps) {
  const root = useScope(active, () => {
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
function Grid({ active }: DemoProps) {
  const root = useScope(active, () => {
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
function Scramble({ active }: DemoProps) {
  const [frame, setFrame] = useState(prefersMotion() ? 0 : Number.MAX_SAFE_INTEGER)
  useEffect(() => {
    if (!active || !prefersMotion()) return
    const id = window.setInterval(() => setFrame((f) => (f + 1) % 140), 60)
    return () => window.clearInterval(id)
  }, [active])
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
function Layout({ active }: DemoProps) {
  const root = useScope(active, () => {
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

const DEMOS: Record<Demo, (props: DemoProps) => React.JSX.Element> = { bars: Bars, flow: Flow, grid: Grid, scramble: Scramble, layout: Layout }

export function DemoScreen({ demo, active }: { demo: Demo; active: boolean }) {
  const Component = DEMOS[demo]
  return <Component active={active} />
}
