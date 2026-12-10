import { useState } from 'react'
import { ArrowRight, Check, Copy } from 'lucide-react'
import { profile } from '../data/content'
import { SPECTRUM } from '../data/gallery'

// The faint backdrop of little demo tiles around the contact card.
const TILES = ['ring', 'grid', 'bars', 'ring', 'wave', 'dots', 'bars', 'ring', 'grid', 'wave', 'dots', 'ring'] as const

function Tile({ kind }: { kind: (typeof TILES)[number] }) {
  switch (kind) {
    case 'ring':
      return <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="22" /><circle cx="30" cy="30" r="12" /></svg>
    case 'grid':
      return <svg viewBox="0 0 60 60">{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={12 + (i % 4) * 12} cy={12 + Math.floor(i / 4) * 12} r="2" />)}</svg>
    case 'bars':
      return <svg viewBox="0 0 60 60">{[38, 26, 44, 18].map((w, i) => <rect key={i} x="8" y={10 + i * 11} width={w} height="5" rx="2" />)}</svg>
    case 'wave':
      return <svg viewBox="0 0 60 60"><path d="M4 30 C14 10 22 10 30 30 S46 50 56 30" /></svg>
    case 'dots':
      return <svg viewBox="0 0 60 60">{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={8 + i * 5.5} cy={30 + Math.sin(i / 1.4) * 14} r="2" />)}</svg>
  }
}

export function Start() {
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
    <section id="contact" className="start" aria-labelledby="start-title">
      <div className="start__tiles" aria-hidden="true">
        {TILES.map((t, i) => (
          <span key={i} className="start__tile">
            <Tile kind={t} />
          </span>
        ))}
      </div>

      <div className="start__card" data-reveal>
        <div className="start__top">
          <h2 id="start-title">Start a conversation.</h2>
          <span className="start__spectrum" aria-hidden="true">
            {SPECTRUM.map((h) => (
              <i key={h} style={{ background: `var(--hue-${h})` }} />
            ))}
          </span>
        </div>

        <p className="ui-label">Getting in touch</p>
        <p>I'm open to software engineering roles, remote or on site. Email reaches me directly.</p>
        <button type="button" className="ui-command ui-command--wide" onClick={copy} aria-live="polite">
          <span>{copied ? 'copied to clipboard' : profile.email}</span>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
        </button>

        <p>Or look through the code, connect on LinkedIn, or take the one-page résumé with you.</p>
        <div className="start__actions">
          <a href={profile.github.href} target="_blank" rel="noopener" className="ui-button ui-button--outline">
            GitHub
          </a>
          <a href={profile.linkedin.href} target="_blank" rel="noopener" className="ui-button ui-button--outline">
            LinkedIn
          </a>
          <a href={profile.resume} target="_blank" rel="noopener" className="ui-button ui-button--yellow">
            Download résumé <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
