import { openSource } from './content'

// The pinned "instrument" gallery: one chapter per thing worth showing, each with its own hue and screen demo.
export type Hue = 'red' | 'orange' | 'yellow' | 'lime' | 'turquoise' | 'cyan' | 'sky' | 'king' | 'lavender'

// The dial's spectrum ring, clockwise from the top. A chapter lights the arc of its hue.
export const SPECTRUM: Hue[] = ['yellow', 'lime', 'turquoise', 'cyan', 'sky', 'king', 'lavender', 'red', 'orange']

export type Demo = 'bars' | 'flow' | 'grid' | 'scramble' | 'layout'

export type GalleryChapter = {
  id: string
  hue: Hue
  title: string
  lead: string
  points: string[]
  // Facts about the project, set as a code card. Not source code from the project.
  facts: string
  demo: Demo
  link?: { label: string; href: string }
}

export const gallery: GalleryChapter[] = [
  {
    id: 'fairvision',
    hue: 'yellow',
    title: 'Bias, measured',
    lead: 'FairVision audits a dataset for unfair outcomes before a model learns them, then shows what a fix costs.',
    points: ['Four fairness metrics', 'Intersectional chi-square tests', 'PDF governance reports'],
    facts: `fairvision = {
  disparateImpact: [0.765, 0.949],
  parityGap: [0.160, 0.035],
  accuracyCost: '1.7 points',
}`,
    demo: 'bars',
    link: { label: 'fairvision.live', href: 'https://fairvision.live' },
  },
  {
    id: 'safezone',
    hue: 'king',
    title: 'Access, enforced',
    lead: 'SafeZone decides who can file, see and act on each incident report in the API, never in the interface.',
    points: ['NestJS and PostgreSQL', 'JWT and role guards', 'Documented in Swagger'],
    facts: `safezone = {
  auth: ['JWT', 'RBAC'],
  orm: 'Drizzle',
  denied: 403,
}`,
    demo: 'flow',
  },
  {
    id: 'open-source',
    hue: 'turquoise',
    title: 'Merged upstream',
    lead: `${openSource.merged} pull requests merged into ${openSource.repos} projects I don't own, from vtk-js to lefthook and u-root.`,
    points: ['Reproduce it first', "Fix it the project's way", 'See the review through'],
    facts: `openSource = {
  merged: ${openSource.merged},
  projects: ${openSource.repos},
  asOf: '${openSource.asOf}',
}`,
    demo: 'grid',
    link: { label: 'See them on GitHub', href: openSource.profile },
  },
  {
    id: 'stack',
    hue: 'sky',
    title: 'Typed, end to end',
    lead: 'TypeScript from the React screen down to the SQL, and Python wherever the data needs it.',
    points: ['React and Tailwind', 'NestJS, Express, FastAPI', 'PostgreSQL and MongoDB'],
    facts: `stack = {
  client: ['React', 'TypeScript'],
  server: ['NestJS', 'FastAPI'],
  data: ['PostgreSQL', 'MongoDB'],
}`,
    demo: 'scramble',
  },
  {
    id: 'glasstab',
    hue: 'lime',
    title: 'Small and quick',
    lead: 'GlassTab floats any website over a full-screen app, on a hotkey, in about 3 MB.',
    points: ['Rust and WebView2', 'Click-through overlay', 'Under 200 MB of RAM'],
    facts: `glasstab = {
  size: '≈3 MB',
  peakRam: '<200 MB',
  stack: ['Rust', 'WebView2'],
}`,
    demo: 'layout',
    link: { label: 'Source on GitHub', href: 'https://github.com/ifaizk5/GlassTab' },
  },
]

// Career clips for the editor timeline, in months from January 2025.
export type Clip = { label: string; start: number; end: number; tone: 'olive' | 'green' | 'teal' | 'cyan' | 'blue' }

export const TIMELINE_START = { year: 2025, month: 0 }
export const TIMELINE_MONTHS = 24

export const clips: Clip[] = [
  { label: 'SZABIST · BS Software Engineering, since 2022', start: 0, end: 17, tone: 'green' },
  { label: 'Grands Digital', start: 5, end: 8, tone: 'teal' },
  { label: 'FairVision', start: 9, end: 17, tone: 'cyan' },
  { label: '10Pearls', start: 15, end: 18, tone: 'teal' },
  { label: 'ZETSOL', start: 17, end: 19, tone: 'blue' },
  { label: 'SafeZone', start: 17, end: 19, tone: 'cyan' },
  { label: 'OSS', start: 22, end: 24, tone: 'green' },
]
