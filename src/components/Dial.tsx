import { useEffect, useRef, type ReactNode } from 'react'
import { animate, createScope, stagger, svg } from 'animejs'
import { SPECTRUM, type Hue } from '../data/gallery'
import { prefersMotion } from '../lib/motion'

const R_SPECTRUM = 176
const ARC_GAP = 3 // degrees between spectrum arcs

/** Point on a circle, angle in degrees clockwise from twelve o'clock. */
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

const SPAN = 360 / SPECTRUM.length
const ARCS = SPECTRUM.map((hue, i) => ({ hue, d: arc(R_SPECTRUM, i * SPAN + ARC_GAP / 2, (i + 1) * SPAN - ARC_GAP / 2) }))
const FINE_TICKS = ticks(180, 150, 155, 5, 160)
const OUTER_TICKS = ticks(72, 190, 194, 6, 198)

type Props = {
  /** The lit arc's hue, or every arc when omitted. */
  active?: Hue
  children?: ReactNode
  className?: string
}

/**
 * An instrument dial: a spectrum ring that draws in, two tick rings turning in opposite directions,
 * and a round screen in the middle for whatever demo the page is showing.
 */
export function Dial({ active, children, className = '' }: Props) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!root.current || !prefersMotion()) return
    const scope = createScope({ root: root.current }).add(() => {
      animate(svg.createDrawable('.dial__arc'), { draw: ['0 0', '0 1'], duration: 1400, ease: 'inOut(3)', delay: stagger(90, { start: 200 }) })
      animate('.dial__fine', { rotate: 360, duration: 120000, ease: 'linear', loop: true })
      animate('.dial__outer', { rotate: -360, duration: 200000, ease: 'linear', loop: true })
      animate('.dial__decor', { opacity: [0, 1], duration: 1200, delay: stagger(150, { start: 600 }) })
    })
    return () => scope.revert()
  }, [])

  return (
    <div ref={root} className={`dial ${className}`} data-active={active ? 'one' : 'all'}>
      <svg viewBox="-200 -200 400 400" aria-hidden="true" className="dial__svg">
        <circle r="199" className="dial__line" />
        <g className="dial__outer">
          <path d={OUTER_TICKS} className="dial__tick" />
        </g>
        <circle r="184" className="dial__dots" />
        {ARCS.map((a) => (
          <path key={a.hue} d={a.d} className="dial__arc" data-on={!active || a.hue === active} style={{ stroke: `var(--hue-${a.hue})` }} />
        ))}
        <circle r="166" className="dial__line" />
        <g className="dial__fine">
          <path d={FINE_TICKS} className="dial__tick" />
        </g>
        <circle r="144" className="dial__disc" />
        <path d={arc(134, 205, 268)} className="dial__decor dial__decor--slab" />
        <path d={arc(138, 28, 82)} className="dial__decor dial__decor--fine" />
        <path d={arc(132, 30, 80)} className="dial__decor dial__decor--fine" />
        <path d={arc(126, 33, 78)} className="dial__decor dial__decor--fine" />
        <path d={arc(120, 36, 76)} className="dial__decor dial__decor--fine" />
      </svg>
      <div className="dial__screen">{children}</div>
    </div>
  )
}
