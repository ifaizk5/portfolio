import { useRef, useState } from 'react'
import { animate, stagger } from 'animejs'
import { concepts, skills } from '../data/content'
import { prefersMotion } from '../lib/motion'
import { Chapter } from './Chapter'
import { TechIcon } from './TechIcon'

const ALL = 'everything'

/** The toolbox: pick a group and its tools light up, rippling out from the first one. */
export function Skills() {
  const [group, setGroup] = useState(ALL)
  const board = useRef<HTMLUListElement>(null)

  const select = (label: string) => {
    setGroup(label)
    if (!board.current || !prefersMotion()) return
    const lit = board.current.querySelectorAll(label === ALL ? '.tool' : `.tool[data-group="${CSS.escape(label)}"]`)
    animate(lit, { scale: [0.85, 1], duration: 600, ease: 'out(3)', delay: stagger(30) })
  }

  return (
    <Chapter id="skills" title="The toolbox." lead="What I reach for, grouped the way I use it. Pick a group to light it up.">
      <div className="toolbox" data-reveal-group>
        <div className="toolbox__filters" role="group" aria-label="Filter tools by group" data-reveal>
          {[ALL, ...skills.map((s) => s.label)].map((label) => (
            <button key={label} type="button" className="filter" aria-pressed={group === label} onClick={() => select(label)}>
              {label.toLowerCase()}
            </button>
          ))}
        </div>
        <ul ref={board} className="toolbox__board" data-reveal>
          {skills.flatMap((s) =>
            s.items.map((item) => (
              <li key={`${s.label}-${item}`} className="tool" data-group={s.label} data-dim={group !== ALL && group !== s.label}>
                <TechIcon name={item} size={16} />
                {item}
              </li>
            )),
          )}
        </ul>
        <p className="toolbox__concepts" data-reveal>
          Also fluent in: {concepts.join(' · ')}.
        </p>
      </div>
    </Chapter>
  )
}
