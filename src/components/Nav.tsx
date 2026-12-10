import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { profile } from '../data/content'
import { chapters } from '../data/chapters'

/** The chapter whose section crosses the middle of the viewport. */
function useActiveChapter() {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-48% 0px -48% 0px' },
    )
    chapters.forEach((c) => {
      const el = document.getElementById(c.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return chapters.find((c) => c.id === active) ?? null
}

export function Nav() {
  const [open, setOpen] = useState(false)
  const active = useActiveChapter()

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
      <header className="nav" data-hue={active?.hue}>
        <nav aria-label="Primary" className="nav__bar container">
          <a href="#top" className="nav__mark">
            <Mark />
            <span>faiz khan</span>
          </a>

          <p className="nav__chapter" aria-hidden="true">
            <span className="nav__chapter-dot" />
            <span>{active ? `${active.index} / ${active.label}` : '00 / intro'}</span>
          </p>

          <ul className="nav__links">
            {chapters.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} data-hue={c.hue} aria-current={active?.id === c.id ? 'true' : undefined}>
                  {c.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav__end">
            <a href={profile.resume} target="_blank" rel="noopener" className="button button--small">
              résumé
            </a>
            <button type="button" className="button button--small button--ghost nav__menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(true)}>
              menu
            </button>
          </div>
        </nav>
      </header>

      <div id="menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden={!open} className="menu">
        <div className="container menu__bar">
          <span className="nav__mark">
            <Mark />
            <span>faiz khan</span>
          </span>
          <button type="button" className="icon-button" aria-label="Close menu" onClick={() => setOpen(false)} autoFocus>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <ul className="container menu__list">
          {chapters.map((c) => (
            <li key={c.id} data-hue={c.hue}>
              <a href={`#${c.id}`} onClick={() => setOpen(false)}>
                <span className="menu__index">{c.index}</span> {c.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/** The F mark: stem and top arm in ink, the middle arm in the current chapter's hue. */
function Mark() {
  return (
    <svg className="nav__glyph" viewBox="18 12 62 72" aria-hidden="true">
      <rect x="18" y="12" width="22" height="72" rx="5" fill="currentColor" />
      <rect x="18" y="12" width="62" height="22" rx="5" fill="currentColor" />
      <rect x="46" y="40" width="30" height="22" rx="5" fill="var(--hue)" />
    </svg>
  )
}
