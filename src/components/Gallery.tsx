import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { animate, splitText, stagger } from 'animejs'
import { gallery } from '../data/gallery'
import { prefersMotion } from '../lib/motion'
import { DemoScreen } from './Demos'
import { Dial } from './Dial'

const SCRUBBER_TICKS = 72

/** Scroll progress through the pinned section, 0 to 1. One rAF-throttled passive listener. */
function useProgress(section: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    let frame = 0
    const measure = () => {
      const el = section.current
      if (!el) return
      const range = el.offsetHeight - window.innerHeight
      const p = range > 0 ? -el.getBoundingClientRect().top / range : 0
      setProgress(Math.min(1, Math.max(0, p)))
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [section])
  return progress
}

/**
 * The instrument gallery: the section is as tall as its chapters, its stage stays pinned while the reader scrolls,
 * and each chapter lights its arc of the dial, swaps the screen demo and recolours the title.
 */
export function Gallery() {
  const section = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const progress = useProgress(section)
  const index = Math.min(gallery.length - 1, Math.floor(progress * gallery.length))
  const chapter = gallery[index] ?? gallery[0]!

  useEffect(() => {
    if (!title.current || !prefersMotion()) return
    const { chars } = splitText(title.current, { chars: true, accessible: true })
    const intro = animate(chars, { y: ['0.4em', '0em'], opacity: [0, 1], duration: 600, ease: 'out(3)', delay: stagger(18) })
    return () => {
      intro.revert()
    }
  }, [index])

  const jump = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = section.current
    if (!el) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ratio * (el.offsetHeight - window.innerHeight) + 1, behavior: prefersMotion() ? 'smooth' : 'auto' })
  }

  return (
    <section ref={section} id="gallery" className="gallery" style={{ height: `${gallery.length * 100 + 60}vh` }} aria-label="Selected work">
      {/* The stage shows one chapter at a time; this list carries all of them for screen readers and search engines. */}
      <ul className="visually-hidden">
        {gallery.map((c) => (
          <li key={c.id}>
            {c.title}. {c.lead} {c.points.join('. ')}.
          </li>
        ))}
      </ul>
      <div className="gallery__stage" data-hue={chapter.hue}>
        <div className="gallery__text" key={chapter.id}>
          <h2 ref={title} className="gallery__title">
            {chapter.title}
          </h2>
          <p className="gallery__lead">{chapter.lead}</p>
          <ul className="gallery__points">
            {chapter.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {chapter.link && (
            <a href={chapter.link.href} target="_blank" rel="noopener" className="gallery__link">
              {chapter.link.label} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>

        <Dial active={chapter.hue} className="gallery__dial">
          <DemoScreen key={chapter.id} demo={chapter.demo} />
        </Dial>

        <div className="gallery__side">
          <pre className="code-card" key={chapter.id}>
            <code>{chapter.facts}</code>
          </pre>
          <div className="scrubber" onClick={jump} role="presentation">
            {Array.from({ length: SCRUBBER_TICKS }, (_, i) => (
              <span key={i} className="scrubber__tick" data-major={i % 8 === 0} />
            ))}
            <span className="scrubber__head" style={{ left: `${progress * 100}%` }} />
          </div>
        </div>

        <ol className="gallery__index">
          {gallery.map((c, i) => (
            <li key={c.id} data-hue={c.hue} aria-current={i === index ? 'step' : undefined}>
              {c.title}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
