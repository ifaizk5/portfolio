import { education, experience, profile } from '../data/content'

const stats = [
  { label: 'Roles held', value: String(experience.length) },
  { label: 'Main stack', value: 'NestJS / PostgreSQL' },
  { label: 'CGPA', value: education.cgpa },
]

/** A lit shell: red light pooling under a centred headline, the facts set in mono at its foot. */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="hero">
      <div className="hero__shell">
        <div className="hero__col">
          <p className="hero__kicker">
            <span className="hero__dot" aria-hidden="true" /> Open to software engineering roles
          </p>
          <h1 id="hero-title">I build the part you don’t see</h1>
          <p className="lead hero__lead">
            Faiz Khan - backend-leaning software engineer in {profile.location}. Secure REST APIs with NestJS and
            PostgreSQL, and the React on top.
          </p>
          <div className="actions hero__actions">
            <a href="#work" className="btn btn--solid">
              See the work
            </a>
            <a href={`mailto:${profile.email}`} className="btn btn--ghost">
              Email me
            </a>
          </div>
        </div>

        <dl className="hero__stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd className="num">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
