import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { profile } from '../data/content'
import { Eyebrow, Words } from './Type'

const channels = [
  { label: 'Phone', value: profile.phone, href: profile.phoneHref },
  { label: 'LinkedIn', value: profile.linkedin.label, href: profile.linkedin.href, external: true },
  { label: 'GitHub', value: profile.github.label, href: profile.github.href, external: true },
  { label: 'Résumé', value: 'Download PDF', href: profile.resume, external: true },
]

export function Contact() {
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
      <section id="contact" aria-labelledby="contact-title" className="contact">
        <div className="shell shell--red contact__shell">
          <Eyebrow>CONTACT</Eyebrow>
          <Words id="contact-title" text="Need someone who reads the logs?" />
          <p className="lead" data-reveal>I am open to software engineering roles. An email reaches me directly.</p>

          <div className="contact__email" data-reveal>
            <a href={`mailto:${profile.email}`} className="link contact__address">
              {profile.email}
            </a>
            <button type="button" onClick={copy} className="btn btn--solid" aria-live="polite">
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy email'}
            </button>
          </div>

          <ul className="channels" data-reveal>
            {channels.map((c) => (
              <li key={c.label}>
                <a className="card" href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener' } : {})}>
                  <span className="channels__label">{c.label}</span>
                  <span className="channels__value">{c.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
  )
}

/** The colophon: one line under a 3px rule, after <main>. */
export function Colophon() {
  return (
    <footer className="colophon">
      <div className="container colophon__row">
        <p>© {new Date().getFullYear()} Faiz Khan, Pakistan. Set in Manrope and Geist Mono. Hand-built in React and Vite.</p>
        <a href="#top" className="link">
          Back to top ↑
        </a>
      </div>
    </footer>
  )
}
