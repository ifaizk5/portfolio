import type { ReactNode } from 'react'
import { chapter } from '../data/chapters'

type Props = { id: string; title: string; lead?: ReactNode; children: ReactNode; className?: string }

/** A chapter of the page: its index and label, a heading whose characters rise in, and its own hue. */
export function Chapter({ id, title, lead, children, className = '' }: Props) {
  const c = chapter(id)
  return (
    <section id={id} data-hue={c.hue} aria-labelledby={`${id}-title`} className={`chapter ${className}`}>
      <div className="container">
        <header className="chapter__head" data-reveal-group>
          <p className="chapter__label" data-reveal>
            <span className="chapter__index">{c.index}</span>
            <span className="chapter__rule" aria-hidden="true" />
            {c.label}
          </p>
          <h2 id={`${id}-title`} data-split>
            {title}
          </h2>
          {lead && (
            <p className="chapter__lead" data-reveal>
              {lead}
            </p>
          )}
        </header>
        {children}
      </div>
    </section>
  )
}
