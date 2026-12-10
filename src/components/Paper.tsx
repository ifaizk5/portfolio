import { ArrowUpRight } from 'lucide-react'
import { certifications, concepts, education, experience, openSource, skills } from '../data/content'
import { TechIcon } from './TechIcon'

// One hue per skill group, in spectrum order, for the stacked bar and its legend.
const GROUP_HUES = ['red', 'orange', 'yellow', 'lime', 'turquoise', 'sky']

const TOTAL_TOOLS = skills.reduce((n, s) => n + s.items.length, 0)

/** A line drawing for the paper scene: concentric rings and ticks, drawn in pencil grey. */
function Sketch() {
  const ticks = Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2
    const r1 = i % 8 === 0 ? 150 : 156
    return `M${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)}L${(Math.cos(a) * 162).toFixed(1)} ${(Math.sin(a) * 162).toFixed(1)}`
  }).join('')
  return (
    <svg viewBox="-200 -200 400 400" className="paper__sketch" aria-hidden="true">
      {[190, 176, 140, 118, 80, 46].map((r) => (
        <circle key={r} r={r} />
      ))}
      <path d={ticks} />
      <path d="M-190 0 H-260 M190 0 H260 M0 -190 V-260" />
    </svg>
  )
}

/** The light scene: what the engineer is made of, set as small dark panels on paper. */
export function Paper() {
  return (
    <section id="experience" className="paper" aria-labelledby="paper-title">
      <Sketch />
      <div className="paper__grid">
        <header className="paper__head" data-reveal>
          <h2 id="paper-title">Built from modular parts.</h2>
          <p>Three roles, one degree, and a toolbox picked for the job. Every part shipped through code review.</p>
        </header>

        <article className="panel panel--tools" data-reveal aria-labelledby="tools-title">
          <div className="panel__head">
            <h3 id="tools-title">Toolbox</h3>
            <span className="panel__value">{TOTAL_TOOLS} tools</span>
          </div>
          <div className="stackbar" aria-hidden="true">
            {skills.map((s, i) => (
              <span key={s.label} style={{ flexGrow: s.items.length, background: `var(--hue-${GROUP_HUES[i]})` }} />
            ))}
          </div>
          <dl className="legend">
            {skills.map((s, i) => (
              <div key={s.label}>
                <dt>
                  <i style={{ background: `var(--hue-${GROUP_HUES[i]})` }} /> {s.label}
                </dt>
                <dd>
                  {s.items.map((item) => (
                    <span key={item}>
                      <TechIcon name={item} size={11} />
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <p className="panel__note">Also: {concepts.join(' · ')}.</p>
        </article>

        <article className="panel panel--roles" data-reveal aria-labelledby="roles-title">
          <div className="panel__head">
            <h3 id="roles-title">Experience</h3>
            <span className="panel__value">{experience.length} roles</span>
          </div>
          <ol className="roles">
            {experience.map((r) => (
              <li key={r.company}>
                <p className="roles__when">{r.period}</p>
                <h4>{r.title}</h4>
                <p className="roles__where">
                  {r.company} · {r.location}
                </p>
                <ul>
                  {r.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {r.link && (
                  <a href={r.link.href} target="_blank" rel="noopener">
                    {r.link.label} <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ol>
        </article>

        <article className="panel panel--school" data-reveal aria-labelledby="school-title">
          <div className="panel__head">
            <h3 id="school-title">Education</h3>
            <span className="panel__value">CGPA {education.cgpa}</span>
          </div>
          <h4>{education.degree}</h4>
          <p className="roles__where">
            {education.school} · {education.period}
          </p>
          <ul className="certs">
            {certifications.map((c) => (
              <li key={c.name}>
                <span>{c.name}</span> {c.by}
              </li>
            ))}
            <li>
              <span>Thesis</span> FairVision: bias detection and audit intelligence
            </li>
          </ul>
        </article>

        <article className="panel panel--merges" data-reveal aria-labelledby="merges-title">
          <div className="panel__head">
            <h3 id="merges-title">Recently merged</h3>
            <span className="panel__value">{openSource.merged} total</span>
          </div>
          <ul className="merges">
            {openSource.latest.map((p) => (
              <li key={p.href}>
                <a href={p.href} target="_blank" rel="noopener">
                  <span>
                    {p.repo} #{p.number}
                  </span>
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  )
}
