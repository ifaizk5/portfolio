import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { profile } from '../data/content'

const links = [
  { href: '#gallery', label: 'Work' },
  { href: '#career', label: 'Career' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
]

/** Hidden while reading downwards, back on any upward scroll; see-through only at the very top. */
function useScrollState() {
  const [hidden, setHidden] = useState(false)
  const [atTop, setAtTop] = useState(true)
  const last = useRef(0)
  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        setAtTop(y < 40)
        if (Math.abs(y - last.current) < 8) return
        setHidden(y > last.current && y > 120)
        last.current = y
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  return { hidden, atTop }
}

export function Header() {
  const { hidden, atTop } = useScrollState()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="header" data-hidden={hidden && !open} data-open={open} data-top={atTop}>
      <a href="#top" className="logo" aria-label="Faiz Khan, home">
        <svg viewBox="18 12 62 72" aria-hidden="true" className="logo__mark">
          <rect x="18" y="12" width="22" height="72" rx="5" fill="currentColor" />
          <rect x="18" y="12" width="62" height="22" rx="5" fill="currentColor" />
          <rect x="46" y="40" width="30" height="22" rx="5" fill="var(--hue-red)" />
        </svg>
        <span className="logo__word">
          faiz<b>khan</b>
        </span>
      </a>

      <nav aria-label="Primary" className="header__nav" id="site-menu">
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href={profile.resume} target="_blank" rel="noopener" className="ui-button ui-button--outline ui-button--small">
          Résumé
        </a>
      </nav>

      <button type="button" className="header__toggle" aria-expanded={open} aria-controls="site-menu" aria-label="Toggle site menu" onClick={() => setOpen((o) => !o)}>
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>
    </header>
  )
}
