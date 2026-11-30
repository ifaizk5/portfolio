import { certifications, education } from '../data/content'
import { BrandMark } from './BrandMark'
import { Eyebrow, Words } from './Type'

export function Education() {
  return (
    <section id="education" aria-labelledby="edu-title" className="section">
      <div className="container">
        <div className="head head--split">
          <div>
            <Eyebrow>EDUCATION</Eyebrow>
            <Words id="edu-title" text="Four years of the fundamentals" />
          </div>
          <p className="lead" data-reveal>Object-oriented design, data structures, databases. The parts that never go out of date.</p>
        </div>

        <div className="edu" data-reveal>
          <article className="card edu__degree">
            <BrandMark name={education.school} logo={education.logo} height={48} />
            <h3>{education.degree}</h3>
          </article>

          <dl className="card edu__gpa">
            <dt>CGPA</dt>
            <dd className="edu__figure num">{education.cgpa}</dd>
          </dl>

          <dl className="card edu__when">
            <div>
              <dt>Studied</dt>
              <dd className="edu__fact">{education.period}</dd>
            </div>
            <div style={{ marginTop: 'var(--space-lg)' }}>
              <dt>Location</dt>
              <dd className="edu__fact">{education.location}</dd>
            </div>
          </dl>

          <dl className="card edu__certs">
            <dt>Certifications and leadership</dt>
            {certifications.map((c) => (
              <dd key={c.name} className="edu__fact">
                {c.name} <span className="edu__by">· {c.by}</span>
              </dd>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
