import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { profile } from '../data/content'
import { TechIcon } from './TechIcon'

const links = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

/** Section currently crossing the middle of the viewport, via one IntersectionObserver (no scroll math). */
function useActiveSection() {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const visible = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)))
        setActive(links.find((l) => visible.has(l.id))?.id ?? null)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    links.forEach((l) => {
      const el = document.getElementById(l.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return active
}

/** Hide while reading downwards, return on any upward scroll. rAF-throttled, passive listener. */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)
  // While the page is scrolling because a nav link was used, keep the nav in view.
  const pausedUntil = useRef(0)
  const pause = () => {
    pausedUntil.current = performance.now() + 1500
    setHidden(false)
  }
  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        if (Math.abs(y - last) > 8) {
          if (performance.now() > pausedUntil.current) setHidden(y > last && y > 160)
          last = y
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  return [hidden, setHidden, pause] as const
}

export function Nav() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden, pauseHiding] = useHideOnScroll()
  const active = useActiveSection()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header data-hidden={hidden && !open} onFocusCapture={() => setHidden(false)} className="pill-nav">
        <nav aria-label="Primary" className="pill-nav__bar">
          <a href="#top" className="wordmark">
            <BrandMark />
            <span className="wordmark__name">Faiz Khan</span>
          </a>

          <ul className="pill-nav__links">
            {links.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} aria-current={active === l.id ? 'true' : undefined} onClick={pauseHiding}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="pill-nav__end">
            <a href={profile.github.href} target="_blank" rel="noopener" className="icon-link" aria-label="GitHub">
              <TechIcon name="GitHub" size={20} />
            </a>
            <a href={profile.resume} target="_blank" rel="noopener" className="btn btn--solid btn--sm pill-nav__resume">
              Résumé
            </a>
            <button
              type="button"
              className="btn btn--ghost btn--sm pill-nav__menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              Menu
            </button>
          </div>
        </nav>
      </header>

      <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden={!open} className="menu">
        <div className="container menu__bar">
          <span className="wordmark">
            <BrandMark />
            <span className="wordmark__name">Faiz Khan</span>
          </span>
          <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)} autoFocus>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <ul className="container menu__list">
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <a href={profile.resume} target="_blank" rel="noopener" className="btn btn--solid">
              Download résumé
            </a>
          </li>
        </ul>
      </div>
    </>
  )
}

/** The F mark from brand/ (small variant): the stem and top arm in white, the server arm in red. */
function BrandMark() {
  return (
    <svg className="wordmark__mark" viewBox="18 12 62 72" aria-hidden="true">
      <rect x="18" y="12" width="22" height="72" rx="5" fill="currentColor" />
      <rect x="18" y="12" width="62" height="22" rx="5" fill="currentColor" />
      <rect x="46" y="40" width="30" height="22" rx="5" fill="var(--color-accent)" />
    </svg>
  )
}
