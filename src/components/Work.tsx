import { builds, profile, projects, type Project } from '../data/content'
import { TechIcon, hasTechIcon } from './TechIcon'
import { FairVisionVisual, SafeZoneVisual } from './ProjectVisuals'
import { Eyebrow, Words } from './Type'

export function Work() {
  const [fairVision, safeZone] = projects as [Project, Project]

  return (
    <section id="work" aria-labelledby="work-title" className="work">
      <div className="container section--s">
        <Eyebrow>SELECTED WORK</Eyebrow>
        <Words id="work-title" text="Two projects, opened up" />
      </div>

      {/* FairVision: a grey-lit shell, the chart leads */}
      <article aria-labelledby="p-fair" className="project shell shell--grey">
        <div className="shell__inner">
          <ProjectHeader project={fairVision} id="p-fair" />
          <div className="project__figure" data-reveal>
            <FairVisionVisual />
          </div>
        </div>
        <div className="shell__foot project__body" data-reveal>
          <p className="project__problem">{fairVision.problem}</p>
          <ProjectBody project={fairVision} />
        </div>
      </article>

      <div className="container">
        <p className="statement">A hidden button is not access control.</p>
      </div>

      {/* SafeZone: the red-lit shell */}
      <article aria-labelledby="p-safe" className="project shell shell--red">
        <div className="shell__inner">
          <ProjectHeader project={safeZone} id="p-safe" />
          <div className="project__figure" data-reveal>
            <SafeZoneVisual />
          </div>
        </div>
        <div className="shell__foot project__body" data-reveal>
          <p className="project__problem">{safeZone.problem}</p>
          <ProjectBody project={safeZone} />
        </div>
      </article>

      <div className="container builds">
        <Eyebrow>MORE BUILDS</Eyebrow>
        <ul className="builds__grid">
          {builds.map((b) => (
            <li key={b.name} className="card build" data-reveal>
              <p className="project__kind">{b.kind}</p>
              <h3 className="build__name">
                <a href={b.href} target="_blank" rel="noopener" className="link">
                  {b.name} ↗
                </a>
              </h3>
              <p className="build__summary">{b.summary}</p>
              <ul aria-label="Stack" className="stack-list">
                {b.stack.map((s) => (
                  <li key={s}>
                    {hasTechIcon(s) && <TechIcon name={s} size={16} />}
                    {s}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div className="container more-code">
        <a href={profile.github.href} target="_blank" rel="noopener" className="btn btn--ghost">
          <TechIcon name="GitHub" size={16} />
          The rest of the code lives on GitHub
        </a>
      </div>
    </section>
  )
}

function ProjectHeader({ project, id }: { project: Project; id: string }) {
  return (
    <header className="project__header" data-reveal>
      <p className="project__kind">{project.index} / {project.kind}</p>
      <h3 id={id} className="project__name">
        {project.name}
      </h3>
      <p className="lead">{project.tagline}</p>
      <dl className="project__meta">
        <div>
          <dt>Period</dt>
          <dd>{project.period}</dd>
        </div>
        {project.team && (
          <div>
            <dt>Built with</dt>
            <dd>{project.team}</dd>
          </div>
        )}
        {project.live && (
          <div>
            <dt>Live at</dt>
            <dd>
              <a href={project.live.href} target="_blank" rel="noopener" className="link">
                {project.live.label} ↗
              </a>
            </dd>
          </div>
        )}
      </dl>
    </header>
  )
}

function ProjectBody({ project }: { project: Project }) {
  return (
    <div>
      <ul className="points">
        {project.contributions.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <StackList project={project} />
    </div>
  )
}

function StackList({ project }: { project: Project }) {
  return (
    <ul aria-label="Stack" className="stack-list">
      {project.stack.map((s) => (
        <li key={s}>
          <TechIcon name={s} size={16} />
          {s}
        </li>
      ))}
    </ul>
  )
}
