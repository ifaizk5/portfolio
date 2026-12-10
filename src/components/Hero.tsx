import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { animate, createScope, splitText, stagger, utils } from 'animejs'
import { profile } from '../data/content'
import { prefersMotion } from '../lib/motion'

const COLS = 13
const ROWS = 9
// The dots' resting colour, written out because anime.js cannot tween to a CSS variable.
const DOT_REST = 'rgba(241, 240, 236, 0.2)'
const HUES = ['--hue-red', '--hue-orange', '--hue-yellow', '--hue-lime', '--hue-mint', '--hue-sky', '--hue-indigo', '--hue-lavender', '--hue-pink']

/**
 * The hero: a headline set in mono, and a grid of dots that answers the pointer.
 * Clicking a dot sends a staggered ripple out from it across the grid, the way a request fans out
 * through a system; each ripple takes the next hue of the spectrum.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const ripple = useRef<(from: number) => void>(() => {})
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!root.current || !prefersMotion()) return
    let hue = 0
    const scope = createScope({ root: root.current }).add(() => {
      const { chars } = splitText('.hero__title', { chars: true, accessible: true })
      animate(chars, { y: ['0.5em', '0em'], opacity: [0, 1], duration: 900, ease: 'out(4)', delay: stagger(22, { start: 150 }) })
      animate('.hero__aside > *', { y: [20, 0], opacity: [0, 1], duration: 900, ease: 'out(3)', delay: stagger(110, { start: 700 }) })

      animate('.grid__dot', {
        scale: [0, 1],
        duration: 900,
        ease: 'out(3)',
        delay: stagger(45, { grid: [COLS, ROWS], from: 'center', start: 300 }),
      })

      ripple.current = (from) => {
        const color = getComputedStyle(document.documentElement).getPropertyValue(HUES[hue++ % HUES.length] ?? '--hue-lime')
        animate('.grid__dot', {
          scale: [{ to: 1.9, duration: 260, ease: 'out(2)' }, { to: 1, duration: 700, ease: 'inOut(3)' }],
          backgroundColor: [{ to: color, duration: 260 }, { to: DOT_REST, duration: 1100, delay: 300 }],
          delay: stagger(55, { grid: [COLS, ROWS], from }),
        })
      }
    })

    // An idle ripple from a random dot every few seconds, so the grid reads as alive before anyone clicks.
    const idle = window.setInterval(() => ripple.current(utils.random(0, COLS * ROWS - 1)), 4200)
    const first = window.setTimeout(() => ripple.current(Math.floor((COLS * ROWS) / 2)), 1600)
    return () => {
      window.clearInterval(idle)
      window.clearTimeout(first)
      scope.revert()
    }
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

  return (
    <section id="top" ref={root} className="hero" aria-labelledby="hero-title">
      <div className="container hero__layout">
        <div className="hero__copy">
          <p className="eyebrow">
            <span className="eyebrow__dot" /> open to software engineering roles
          </p>
          <h1 id="hero-title" className="hero__title">
            Software that moves, built end to end.
          </h1>
          <div className="hero__aside">
            <p className="hero__lead">
              I'm Faiz Khan, a full-stack engineer in {profile.location}. I build secure REST APIs with NestJS and
              PostgreSQL, the React interfaces on top, and I fix bugs in other people's open source projects for fun.
            </p>
            <div className="hero__actions">
              <button type="button" className="command" onClick={copy} aria-live="polite">
                <span className="command__prompt">$</span>
                <span>{copied ? 'copied to clipboard' : `mail ${profile.email}`}</span>
                {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              </button>
              <a href="#work" className="button button--ghost">
                see the work ↓
              </a>
            </div>
          </div>
        </div>

        <div className="grid" role="img" aria-label="A grid of dots that ripples outward from wherever it is clicked.">
          {Array.from({ length: COLS * ROWS }, (_, i) => (
            <button key={i} type="button" tabIndex={-1} aria-hidden="true" className="grid__cell" onClick={() => ripple.current(i)}>
              <span className="grid__dot" />
            </button>
          ))}
          <p className="grid__hint" aria-hidden="true">click anywhere on the grid</p>
        </div>
      </div>
    </section>
  )
}
