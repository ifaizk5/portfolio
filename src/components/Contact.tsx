import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { profile } from '../data/content'
import { Chapter } from './Chapter'

const channels = [
  { label: 'linkedin', value: profile.linkedin.label, href: profile.linkedin.href, external: true },
  { label: 'github', value: profile.github.label, href: profile.github.href, external: true },
  { label: 'phone', value: profile.phone, href: profile.phoneHref, external: false },
  { label: 'résumé', value: 'PDF, one page', href: profile.resume, external: true },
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
    <Chapter
      id="contact"
      title="Hiring? Let's talk."
      lead="I'm open to software engineering roles, remote or on site. Email is fastest, and I answer it myself."
      className="contact"
    >
      <div className="contact__body" data-reveal-group>
        <div className="contact__email" data-reveal>
          <a href={`mailto:${profile.email}`} className="contact__address">
            {profile.email}
          </a>
          <button type="button" onClick={copy} className="button" aria-live="polite">
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copied ? 'copied' : 'copy email'}
          </button>
        </div>
        <ul className="channels" data-reveal>
          {channels.map((c) => (
            <li key={c.label}>
              <a href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener' } : {})}>
                <span>{c.label}</span>
                {c.value}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Chapter>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__row">
        <p>© {new Date().getFullYear()} Faiz Khan. Built with React, Vite and anime.js.</p>
        <a href="#top">back to top ↑</a>
      </div>
    </footer>
  )
}
