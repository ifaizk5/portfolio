import { ArrowUpRight } from 'lucide-react'
import { openSource } from '../data/content'
import { Chapter } from './Chapter'

export function OpenSource() {
  const { merged, repos, asOf, picks, profile } = openSource
  return (
    <Chapter
      id="open-source"
      title="Fixes in other people's code."
      lead="I find real bugs in projects I don't own, reproduce them, fix them the way each project wants, and see the review through."
    >
      <div className="oss">
        <dl className="oss__stats" data-reveal-group>
          <div data-reveal>
            <dt>pull requests merged</dt>
            <dd className="num" data-count={merged}>
              {merged}
            </dd>
          </div>
          <div data-reveal>
            <dt>projects</dt>
            <dd className="num" data-count={repos}>
              {repos}
            </dd>
          </div>
          <p className="oss__note" data-reveal>
            As of {asOf}.{' '}
            <a href={profile} target="_blank" rel="noopener">
              See all on GitHub
            </a>
          </p>
        </dl>

        <ul className="oss__list" data-reveal-group>
          {picks.map((p) => (
            <li key={p.href} data-reveal>
              <a href={p.href} target="_blank" rel="noopener" className="pr">
                <span className="pr__repo">
                  {p.repo} <span>#{p.number}</span>
                </span>
                <span className="pr__title">{p.title}</span>
                <ArrowUpRight size={16} aria-hidden="true" className="pr__arrow" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Chapter>
  )
}
