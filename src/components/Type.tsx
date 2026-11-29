import { Fragment, type CSSProperties, type ElementType, type ReactNode } from 'react'

/** Mono section label set in braces with a blinking cursor: `{ WORK _` */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow" aria-hidden="true">
      {'{ '}
      {children}
      <span className="eyebrow__cursor">_</span>
    </p>
  )
}

type WordsProps = { as?: ElementType; text: string; id?: string; className?: string }

/** A heading whose words clear from blur one after another when it scrolls in (driven by [data-reveal]). */
export function Words({ as: Tag = 'h2', text, id, className = '' }: WordsProps) {
  return (
    <Tag id={id} className={`words ${className}`} data-reveal>
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>
          <span className="words__w" style={{ '--w': i } as CSSProperties}>
            {word}
          </span>{' '}
        </Fragment>
      ))}
    </Tag>
  )
}
