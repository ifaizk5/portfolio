import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { builds, fairVisionResults, projects, type Project } from '../data/content'
import { Chapter } from './Chapter'
import { TechIcon } from './TechIcon'

export function Work() {
  const [fairVision, safeZone] = projects
  return (
    <Chapter id="work" title="Things I've built." lead="Two projects in depth, then the smaller ones. Each figure plays as you scroll to it.">
      <div className="projects">
        {fairVision && (
          <ProjectCard project={fairVision}>
            <SubgroupChart />
          </ProjectCard>
        )}
        {safeZone && (
          <ProjectCard project={safeZone}>
            <RequestFlow />
          </ProjectCard>
        )}
      </div>

      <ul className="builds" data-reveal-group>
        {builds.map((b) => (
          <li key={b.name} data-reveal>
            <a href={b.href} target="_blank" rel="noopener" className="build">
              <span className="build__kind">{b.kind}</span>
              <span className="build__name">
                {b.name} <ArrowUpRight size={16} aria-hidden="true" />
              </span>
              <span className="build__summary">{b.summary}</span>
              <span className="build__stack">{b.stack.join(' · ')}</span>
            </a>
          </li>
        ))}
      </ul>
    </Chapter>
  )
}

function ProjectCard({ project, children }: { project: Project; children: ReactNode }) {
  return (
    <article className="project" aria-labelledby={`project-${project.index}`} data-reveal-group>
      <div className="project__copy">
        <p className="project__meta" data-reveal>
          <span>{project.index}</span> {project.kind} · {project.period}
        </p>
        <h3 id={`project-${project.index}`} data-reveal>
          {project.name}
        </h3>
        <p className="project__tagline" data-reveal>
          {project.tagline}
        </p>
        <p className="project__problem" data-reveal>
          {project.problem}
        </p>
        <ul className="project__points" data-reveal>
          {project.contributions.slice(0, 3).map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <ul className="stack" aria-label="Stack" data-reveal>
          {project.stack.map((s) => (
            <li key={s}>
              <TechIcon name={s} size={14} />
              {s}
            </li>
          ))}
        </ul>
        {project.live && (
          <a href={project.live.href} target="_blank" rel="noopener" className="button button--small project__live" data-reveal>
            {project.live.label} <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="project__demo" data-reveal>
        {children}
      </div>
    </article>
  )
}

/** FairVision's thesis result: selection rate per gender and age subgroup. Bars grow in on scroll. */
function SubgroupChart() {
  const { subgroups, mitigation } = fairVisionResults
  return (
    <figure className="demo">
      <figcaption className="demo__caption">
        <span>selection rate, gender × age</span>
        <span className="demo__key">
          <i aria-hidden="true" /> significant, p &lt; 0.05
        </span>
      </figcaption>
      <table className="bars" data-bars>
        <tbody>
          {subgroups.map((g) => (
            <tr key={g.label}>
              <th scope="row">
                {g.label} <span>({g.count})</span>
              </th>
              <td aria-hidden="true">
                <span className="bars__track">
                  <span className="bars__bar" data-significant={g.significant} style={{ width: `${g.rate * 100}%` }} />
                </span>
              </td>
              <td className="num">{g.rate.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="demo__facts">
        {mitigation.map((m) => (
          <div key={m.metric}>
            <dt>{m.metric}</dt>
            <dd className="num">
              <s>{m.before}</s> → {m.after}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}

const FLOW_NODES = [
  { x: 40, label: 'client', sub: 'POST /incidents' },
  { x: 200, label: 'guard', sub: 'JWT + role' },
  { x: 360, label: 'service', sub: 'NestJS' },
  { x: 520, label: 'store', sub: 'PostgreSQL' },
]

/** SafeZone: a request travels client → guard → service → store. Lines draw with the scroll; a packet loops along them. */
function RequestFlow() {
  return (
    <figure className="demo" data-draw-host>
      <figcaption className="demo__caption">
        <span>one request, four checkpoints</span>
        <span>illustration</span>
      </figcaption>
      <svg
        viewBox="0 0 600 210"
        className="flow"
        role="img"
        aria-label="A request moves from the client through an auth guard and the NestJS service to PostgreSQL; a 403 returns early when the role is wrong."
      >
        <path data-draw data-flow-path className="flow__line" d="M70 90 H550" />
        <path data-draw className="flow__line flow__line--deny" d="M230 120 C230 180 70 180 70 120" />
        <text x="150" y="196" textAnchor="middle" className="flow__deny">
          403 when the role is wrong
        </text>
        {FLOW_NODES.map((n) => (
          <g key={n.label} className="flow__node" transform={`translate(${n.x} 60)`}>
            <rect width="60" height="60" rx="12" />
            <text x="30" y="35" textAnchor="middle" className="flow__label">
              {n.label}
            </text>
            <text x="30" y="-12" textAnchor="middle" className="flow__sub">
              {n.sub}
            </text>
          </g>
        ))}
        <circle r="6" className="flow__packet" data-flow-packet />
      </svg>
    </figure>
  )
}
