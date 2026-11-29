import { concepts, skills } from '../data/content'
import { TechIcon, hasTechIcon } from './TechIcon'
import { Eyebrow, Words } from './Type'

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section--s">
      <div className="container">
        <div className="head head--split">
          <div>
            <Eyebrow>TOOLKIT</Eyebrow>
            <Words id="skills-title" text="What I reach for" />
          </div>
          <p className="lead" data-reveal>Every tool here was used on real work, in a role or a project.</p>
        </div>

        <dl className="toolkit" data-reveal>
          {skills.map((group) => (
            <div key={group.label} className="card">
              <dt>{group.label}</dt>
              <dd>
                <ul className="stack-list">
                  {group.items.map((item) => (
                    <li key={item}>
                      {hasTechIcon(item) && <TechIcon name={item} size={20} />}
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
          <div className="card toolkit__wide">
            <dt>Core concepts</dt>
            <dd>
              <ul className="stack-list">
                {concepts.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
