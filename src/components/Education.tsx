import { certifications, education, profile } from '../data/content'
import { BrandMark } from './BrandMark'
import { Chapter } from './Chapter'

export function Education() {
  return (
    <Chapter id="education" title="School and the paperwork.">
      <div className="study" data-reveal-group>
        <article className="study__degree" data-reveal>
          <BrandMark name={education.school} logo={education.logo} height={30} className="study__logo" />
          <h3>{education.degree}</h3>
          <p>
            {education.school} · {education.location} · {education.period}
          </p>
          <p className="study__cgpa">
            CGPA <span className="num">{education.cgpa}</span>
          </p>
        </article>
        <ul className="study__certs" data-reveal>
          {certifications.map((c) => (
            <li key={c.name}>
              <h3>{c.name}</h3>
              <p>{c.by}</p>
            </li>
          ))}
          <li>
            <h3>Thesis</h3>
            <p>FairVision: bias detection and audit intelligence, SZABIST 2026.</p>
          </li>
        </ul>
        <a href={profile.resume} target="_blank" rel="noopener" className="button study__resume" data-reveal>
          download the full résumé (PDF)
        </a>
      </div>
    </Chapter>
  )
}
