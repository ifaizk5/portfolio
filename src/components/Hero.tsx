import { useEffect, useRef, useState } from 'react'
import { Check, ChevronsDown, Copy } from 'lucide-react'
import { animate, createScope, stagger } from 'animejs'
import { profile } from '../data/content'
import { prefersMotion } from '../lib/motion'
import { Dial } from './Dial'

const LINES = 34
const DOTS = 28

/** Bell-shaped widths for the waveform: wide in the middle, thin at the ends. */
const width = (i: number) => Math.exp(-(((i - (LINES - 1) / 2) / (LINES / 4.4)) ** 2))

/** The hero screen: a waveform of red lines breathing in a stagger, and a string of dots riding a sine. */
function Signal() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!root.current || !prefersMotion()) return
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
    return () => scope.revert()
  }, [])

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

export function Hero() {
  const [copied, setCopied] = useState(false)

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
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__text">
        <h1 id="hero-title">Full-stack engineer for the web.</h1>
        <p className="hero__lead">
          Secure REST APIs, the databases under them and the React on top. Based in {profile.location}, fixing other people's
          open source for fun.
        </p>
      </div>

      <Dial className="hero__dial">
        <Signal />
      </Dial>

      <div className="hero__foot">
        <div className="hero__actions">
          <button type="button" className="ui-command" onClick={copy} aria-live="polite">
            <span>{copied ? 'copied to clipboard' : profile.email}</span>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          </button>
          <a href="#gallery" className="ui-button ui-button--outline">
            Learn more <ChevronsDown size={14} aria-hidden="true" />
          </a>
        </div>
        <div className="hero__status">
          <p className="ui-label">Currently open to</p>
          <a href="#contact" className="ui-button ui-button--dashed">
            Software roles
          </a>
        </div>
      </div>
    </section>
  )
}
