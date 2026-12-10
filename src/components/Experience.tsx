import { experience } from '../data/content'
import { BrandMark } from './BrandMark'
import { Chapter } from './Chapter'

/** Roles on a timeline whose spine draws in as the reader scrolls through it. */
export function Experience() {
  return (
    <Chapter id="experience" title="Where I've worked." lead="Three internships and traineeships, backend first, all shipping through code review.">
      <div className="timeline" data-draw-host>
        <svg className="timeline__spine" viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true">
          <path data-draw d="M1 0 V100" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className="timeline__list">
          {experience.map((role) => (
            <li key={role.company} className="role" data-reveal-group>
              <span className="role__node" aria-hidden="true" />
              <div className="role__head" data-reveal>
                <p className="role__period">{role.period}</p>
                <h3>{role.title}</h3>
                <p className="role__company">
                  <BrandMark name={role.company} logo={role.logo} height={22} className="role__logo" />
                  <span>{role.company} · {role.location}</span>
                </p>
              </div>
              <ul className="role__points" data-reveal>
                {role.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {role.link && (
                <a href={role.link.href} target="_blank" rel="noopener" className="role__link" data-reveal>
                  {role.link.label} ↗
                </a>
              )}
            </li>
          ))}
        </ol>
      </div>
    </Chapter>
  )
}
