import type { CSSProperties } from 'react'
import { stackLayers } from '../data/content'
import { TechIcon, hasTechIcon } from './TechIcon'
import { Eyebrow, Words } from './Type'

/** What I build: the request's path through the stack as three grainy cards, the server card lit red. */
export function Intro() {
  return (
    <section aria-labelledby="layers-title" className="section">
      <div className="container">
        <div className="head head--split">
          <div>
            <Eyebrow>WHAT I BUILD</Eyebrow>
            <Words id="layers-title" text="Every click makes three stops" />
          </div>
          <p className="lead" data-reveal>
            It starts in React, crosses an API, and lands in a table. I have written all three, and I like the
            middle one best.
          </p>
        </div>

        <ol className="layers">
          {stackLayers.map((layer, i) => (
            <li
              key={layer.path}
              className={`card layer${layer.emphasis ? ' layer--lead' : ''}`}
              data-reveal
              style={{ '--i': i } as CSSProperties}
            >
              <p className="layer__path">{layer.path}</p>
              <p className="layer__word">{layer.word.replace('.', '')}</p>
              <ul className="layer__tools" aria-label="Tools">
                {layer.tools.map((t) => (
                  <li key={t}>
                    {hasTechIcon(t) && <TechIcon name={t} size={14} />}
                    {t}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
