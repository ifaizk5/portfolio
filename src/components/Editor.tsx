import { useEffect, useRef } from 'react'
import { ArrowRight, ChevronsDown, Download, Magnet, Pause, Play, Repeat, RotateCcw, SkipBack, X } from 'lucide-react'
import { animate, createScope, onScroll, stagger, svg } from 'animejs'
import { profile } from '../data/content'
import { TIMELINE_MONTHS, TIMELINE_START, clips } from '../data/gallery'
import { prefersMotion } from '../lib/motion'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function monthLabel(offset: number) {
  const total = TIMELINE_START.month + Math.floor(offset)
  return `${MONTHS[total % 12]} ${TIMELINE_START.year + Math.floor(total / 12)}`
}

const pct = (month: number) => `${(month / TIMELINE_MONTHS) * 100}%`

type Layer = { y: number; name: string; tools: string[] }

const LAYERS: Layer[] = [
  { y: 70, name: 'client', tools: ['React', 'TypeScript', 'Tailwind'] },
  { y: 160, name: 'server', tools: ['NestJS', 'Express', 'FastAPI'] },
  { y: 250, name: 'data', tools: ['PostgreSQL', 'MongoDB', 'Drizzle'] },
]

/** One isometric slab, centred on (cx, cy): its top face and the two visible sides. */
function slab(cx: number, cy: number) {
  const w = 120
  const h = 46
  const d = 22
  const top = `M${cx - w} ${cy} L${cx} ${cy - h} L${cx + w} ${cy} L${cx} ${cy + h} Z`
  const sides = `M${cx - w} ${cy} V${cy + d} L${cx} ${cy + h + d} L${cx + w} ${cy + d} V${cy} M${cx} ${cy + h} V${cy + h + d}`
  const inset = `M${cx - w * 0.62} ${cy} L${cx} ${cy - h * 0.62} L${cx + w * 0.62} ${cy} L${cx} ${cy + h * 0.62} Z`
  return [top, sides, inset]
}

/** The editor preview: the stack drawn as an exploded line diagram, labels on leader lines. */
function Blueprint() {
  return (
    <svg viewBox="0 0 640 340" className="blueprint" aria-label="The stack as three layers: React, TypeScript and Tailwind on the client; NestJS, Express and FastAPI on the server; PostgreSQL, MongoDB and Drizzle for data.">
      {LAYERS.map((layer, i) => (
        <g key={layer.name}>
          {slab(300, layer.y).map((d) => (
            <path key={d} d={d} data-draw className="blueprint__line" />
          ))}
          <path d={`M420 ${layer.y} H470 L490 ${30 + i * 26} H620`} data-draw className="blueprint__leader" />
          <text x="620" y={24 + i * 26} textAnchor="end" className="blueprint__tag">
            {layer.tools.join(' · ')}
          </text>
          <path d={`M180 ${layer.y} H140 L120 ${270 + i * 20} H20`} data-draw className="blueprint__leader" />
          <text x="20" y={264 + i * 20} className="blueprint__tag">
            {layer.name}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function Editor() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!root.current) return
    const counter = root.current.querySelector<HTMLElement>('.timeline__counter')
    const head = root.current.querySelector<HTMLElement>('.timeline__head')
    if (!prefersMotion()) return
    const scope = createScope({ root: root.current }).add(() => {
      animate(svg.createDrawable('[data-draw]'), {
        draw: ['0 0', '0 1'],
        ease: 'linear',
        delay: stagger(40),
        autoplay: onScroll({ target: '.blueprint', enter: 'bottom top', leave: 'center center', sync: 0.4 }),
      })
      const play = { m: 0 }
      animate(play, {
        m: TIMELINE_MONTHS,
        duration: 9000,
        ease: 'linear',
        loop: true,
        onUpdate: () => {
          if (head) head.style.left = pct(play.m)
          if (counter) counter.textContent = monthLabel(Math.min(play.m, TIMELINE_MONTHS - 1))
        },
      })
    })
    return () => scope.revert()
  }, [])

  return (
    <section ref={root} id="career" className="editor-section" aria-labelledby="career-title">
      <header className="section-head" data-reveal>
        <h2 id="career-title">The whole engineer, on one timeline.</h2>
        <p>Design the API, build the screen on top, and keep every release in sync with what came before.</p>
      </header>

      <div className="window" data-reveal>
        <div className="window__bar">
          <span className="window__lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="window__url">faizkhan.tech/career</span>
        </div>
        <div className="window__screen">
          <Blueprint />
        </div>

        <div className="timeline">
          <div className="timeline__toolbar" aria-hidden="true">
            <X size={14} />
            <Download size={14} />
            <span className="timeline__group">
              <SkipBack size={14} />
              <Play size={14} />
              <Pause size={14} />
              <RotateCcw size={14} />
            </span>
            <span className="timeline__counter">{monthLabel(0)}</span>
            <span className="timeline__loop">
              <Repeat size={14} />
            </span>
            <span className="timeline__magnet">
              <Magnet size={14} />
            </span>
          </div>

          <div className="timeline__body">
            <div className="timeline__ruler" aria-hidden="true">
              {Array.from({ length: TIMELINE_MONTHS + 1 }, (_, m) => (
                <span key={m} className="timeline__tick" data-year={m % 12 === 0} style={{ left: pct(m) }}>
                  {m % 12 === 0 && m < TIMELINE_MONTHS ? TIMELINE_START.year + m / 12 : ''}
                </span>
              ))}
            </div>
            <ol className="timeline__tracks">
              <li className="timeline__track">
                <span className="timeline__clip timeline__clip--group" style={{ left: 0, width: '100%' }}>
                  Career, 2025 to now
                </span>
              </li>
              {clips.map((c) => (
                <li key={c.label} className="timeline__track">
                  <span className={`timeline__clip timeline__clip--${c.tone}`} style={{ left: pct(c.start), width: pct(c.end - c.start) }} title={c.label}>
                    <Play size={11} aria-hidden="true" /> {c.label}
                  </span>
                </li>
              ))}
            </ol>
            <span className="timeline__head" aria-hidden="true" />
          </div>

          <div className="window__cta">
            <a href="#gallery" className="ui-button ui-button--light">
              The work <ChevronsDown size={15} aria-hidden="true" />
            </a>
            <a href={profile.resume} target="_blank" rel="noopener" className="ui-button ui-button--yellow">
              The résumé <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
