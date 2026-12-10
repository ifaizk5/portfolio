// Single source of truth for page copy. Everything here is taken from the resume
// (Faiz Khan - Software Engineer.pdf) or the public GitHub profile it links to.

export const profile = {
  name: 'Faiz Khan',
  role: 'Software Engineer',
  location: 'Pakistan',
  email: 'faizedu3@gmail.com',
  phone: '+92 318 8199421',
  phoneHref: 'tel:+923188199421',
  linkedin: { label: 'linkedin.com/in/faizk5', href: 'https://www.linkedin.com/in/faizk5' },
  github: { label: 'github.com/ifaizk5', href: 'https://github.com/ifaizk5' },
  resume: '/Faiz-Khan-Resume.pdf',
} as const

export type StackLayer = {
  path: string
  word: string
  tools: string[]
  emphasis?: boolean
}

// The hero reads top-to-bottom like a request travelling through a system.
export const stackLayers: StackLayer[] = [
  { path: '/client', word: 'Interfaces.', tools: ['React', 'TypeScript', 'Tailwind CSS'] },
  { path: '/server', word: 'APIs.', tools: ['NestJS', 'Express', 'JWT', 'RBAC'], emphasis: true },
  { path: '/store', word: 'Data.', tools: ['PostgreSQL', 'Drizzle ORM', 'MongoDB'] },
]

// Official logos, converted to WebP at 96px tall (sharp, q90) from the companies' own PNG/SVG files.
// `scale` evens out optical size between marks drawn with very different proportions.
export type BrandLogo = { src: string; width: number; height: number; scale?: number }

export type Project = {
  index: string
  name: string
  tagline: string
  kind: string
  period: string
  problem: string
  contributions: string[]
  stack: string[]
  team?: string
  live?: { label: string; href: string }
}

// FairVision facts come from the FYP thesis: "FairVision: Bias Detection and Audit Intelligence System"
// (SZABIST Hyderabad, 2026, supervised by Ms. Laviza Asif), chapters 3 to 5.
export const projects: Project[] = [
  {
    index: '01',
    name: 'FairVision',
    tagline: 'A bias audit for datasets, from CSV upload to a PDF governance report.',
    kind: 'Final Year Project',
    period: 'Oct 2025 to May 2026',
    team: 'Areeb Ahmed Shaikh',
    live: { label: 'fairvision.live', href: 'https://fairvision.live' },
    problem:
      'A model learns whatever imbalance its data already carries. FairVision audits the data first: it measures fairness across groups and where they intersect, explains each gap in plain language, and shows what a fix would cost.',
    contributions: [
      'A FastAPI and MongoDB backend with six routers: auth, datasets, analysis, mitigation, audit intelligence and reports.',
      'Four fairness metrics (statistical parity, disparate impact, equalized odds, false positive rate gap) across every value of several sensitive attributes, on a scikit-learn logistic regression.',
      'Intersectional analysis with chi-square tests and 250-sample bootstrap confidence intervals; subgroups under 30 records are flagged, never ranked.',
      'Threshold-optimisation mitigation, a weighted compliance score with three risk levels, and ReportLab PDF reports with Matplotlib charts.',
      'JWT sign-in, bcrypt hashing, email verification, and per-user dataset ownership that answers anyone else with a 404.',
    ],
    stack: ['React', 'TypeScript', 'FastAPI', 'Python', 'MongoDB', 'Pandas', 'scikit-learn', 'SciPy'],
  },
  {
    index: '02',
    name: 'SafeZone',
    tagline: 'Incident reporting where the server decides who sees what.',
    kind: 'Backend System',
    period: 'Jun to Jul 2026',
    problem:
      'Incident reports carry sensitive details. Who can file, view and act on one is enforced in the API, never left to the interface.',
    contributions: [
      'Designed and developed secure REST APIs with NestJS and PostgreSQL, following clean-code and OOP principles.',
      'Implemented JWT authentication, role-based access control, incident reporting and user management modules.',
      'Debugged backend issues, optimised SQL queries, documented the API with Swagger and collaborated through Git.',
    ],
    stack: ['NestJS', 'PostgreSQL', 'Drizzle ORM', 'Swagger'],
  },
]

export type Build = { name: string; kind: string; summary: string; stack: string[]; href: string }

// Smaller builds, listed under the two opened-up projects (resume, Projects section).
export const builds: Build[] = [
  {
    name: 'E-Portfolio Generator',
    kind: 'Web app',
    summary: 'A React app that turns a profile, projects, experience and skills into a portfolio you can export as HTML.',
    stack: ['React', 'Vite'],
    href: 'https://github.com/ifaizk5/E-portfolio-generator-dev-',
  },
  {
    name: 'GlassTab',
    kind: 'Open source · Windows',
    summary: 'A hotkey-controlled, click-through overlay that floats any website over full-screen apps: about 3 MB, under 200 MB of RAM at peak.',
    stack: ['Rust', 'WebView2'],
    href: 'https://github.com/ifaizk5/GlassTab',
  },
]

// FairVision evaluation on a representative hiring dataset (thesis, tables 5.3 and 5.5).
export const fairVisionResults = {
  // Gender x age group: selection rate per subgroup; "significant" is chi-square p < 0.05.
  subgroups: [
    { label: "Male, 25 to 40", count: 312, rate: 0.71, significant: false },
    { label: "Male, 40 to 55", count: 248, rate: 0.66, significant: false },
    { label: "Male, 55+", count: 187, rate: 0.59, significant: true },
    { label: "Female, 25 to 40", count: 278, rate: 0.58, significant: true },
    { label: "Female, 40 to 55", count: 210, rate: 0.46, significant: true },
    { label: "Female, 55+", count: 143, rate: 0.38, significant: true },
  ],
  mitigation: [
    { metric: "Disparate impact ratio", before: "0.765", after: "0.949", note: "The four-fifths rule asks for 0.80" },
    { metric: "Statistical parity gap", before: "0.160", after: "0.035", note: "The target is 0.10 or less" },
    { metric: "Overall accuracy", before: "81.0%", after: "79.3%", note: "The price: 1.7 points" },
  ],
}

export type Role = {
  company: string
  logo?: BrandLogo
  title: string
  period: string
  start: string
  location: string
  points: string[]
  link?: { label: string; href: string }
}

export const experience: Role[] = [
  {
    company: 'ZETSOL Technologies',
    logo: { src: '/logos/zetsol.webp', width: 309, height: 96, scale: 1.3 },
    title: 'Software Engineer Trainee (Backend)',
    period: 'Jun 2026 to Jul 2026',
    start: '2026',
    location: 'Hyderabad, Pakistan',
    points: [
      'Built 15+ secure REST API endpoints in NestJS, PostgreSQL and Drizzle ORM, with JWT authentication and RBAC.',
      'Optimised PostgreSQL access with type-safe Drizzle queries and documented the APIs in Swagger.',
      'Tested endpoints with Postman and shipped through Git pull requests and code review in a 2-person backend team.',
    ],
  },
  {
    company: '10Pearls',
    logo: { src: '/logos/10pearls.webp', width: 296, height: 90 },
    title: 'MERN Stack Developer Intern',
    period: 'Apr 2026 to Jun 2026',
    start: '2026',
    location: 'Remote, Pakistan',
    points: [
      'Shipped 8+ features in Noteify, a full-stack MERN notes app, with 83% automated test coverage.',
      'Built REST APIs and wired them into React components to deliver production-ready features.',
      'Debugged frontend and backend issues with mentors, working in Git branches.',
    ],
    link: {
      label: 'Internship repository',
      href: 'https://github.com/ifaizk5/faiz-khan-mern-10pshine',
    },
  },
  {
    company: 'Grands Digital',
    logo: { src: '/logos/grands-digital.webp', width: 185, height: 94, scale: 1.2 },
    title: 'Web Development Intern',
    period: 'Jun 2025 to Aug 2025',
    start: '2025',
    location: 'Hyderabad, Pakistan',
    points: [
      'Built 6+ responsive pages with HTML, CSS, JavaScript, Bootstrap and the Google Books REST API.',
      'Added search and filtering, and improved layouts across desktop and mobile.',
      'Fixed frontend bugs and delivered maintainable UI features with the team.',
    ],
  },
]

export type SkillGroup = { label: string; items: string[] }

export const skills: SkillGroup[] = [
  { label: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'SQL', 'Rust'] },
  { label: 'Backend', items: ['Node.js', 'Express.js', 'NestJS', 'FastAPI', 'REST APIs', 'JWT', 'RBAC', 'Swagger / OpenAPI'] },
  { label: 'Frontend', items: ['React', 'HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'Vite'] },
  { label: 'Data and ML', items: ['Pandas', 'NumPy', 'scikit-learn', 'PyTorch', 'SciPy', 'Matplotlib', 'ReportLab'] },
  { label: 'Databases', items: ['PostgreSQL', 'MongoDB', 'Drizzle ORM'] },
  { label: 'Tools', items: ['Git', 'GitHub', 'GitHub Actions', 'Docker', 'Vercel', 'Postman', 'VS Code', 'GitHub Copilot'] },
]

export const concepts = [
  'Object-Oriented Programming',
  'Data Structures & Algorithms',
  'RESTful API Design',
  'Database Design',
  'Clean Code',
  'Debugging',
  'Software Engineering Principles',
  'Agile Development',
]

export const education = {
  school: 'SZABIST University',
  logo: { src: '/logos/szabist.webp', width: 282, height: 82 },
  degree: 'Bachelor of Science in Software Engineering',
  period: 'Aug 2022 to May 2026',
  location: 'Hyderabad, Pakistan',
  cgpa: '3.51 / 4.00',
}

export const certifications = [
  { name: 'Freelancer Certification', by: 'Pakistan Software Export Board (PSEB)' },
  { name: 'IT Officer', by: 'IEEE SZABIST Student Branch' },
]

export type Contribution = { repo: string; number: number; title: string; href: string }

// Upstream pull requests merged into other people's projects (GitHub search, Dec 2026).
export const openSource = {
  merged: 44,
  repos: 16,
  asOf: 'December 2026',
  profile: 'https://github.com/pulls?q=is%3Apr+author%3Aifaizk5+is%3Amerged',
  picks: [
    { repo: 'Kitware/vtk-js', number: 3790, title: 'Cut along z in BoundingBox.cutWithPlane', href: 'https://github.com/Kitware/vtk-js/pull/3790' },
    { repo: 'evilmartians/lefthook', number: 1700, title: 'Report the time a group ran, not the sum of its jobs', href: 'https://github.com/evilmartians/lefthook/pull/1700' },
    { repo: 'u-root/u-root', number: 3855, title: 'netstat: list no UDP-Lite sockets when the kernel has none', href: 'https://github.com/u-root/u-root/pull/3855' },
    { repo: 'Cloudinvoke/libunftp', number: 636, title: 'Match allowed IP ranges for IPv4-mapped client addresses', href: 'https://github.com/Cloudinvoke/libunftp/pull/636' },
    { repo: 'tslearn-team/tslearn', number: 849, title: 'Warn that from_pickle can run code from the file', href: 'https://github.com/tslearn-team/tslearn/pull/849' },
    { repo: 'version-fox/vfox', number: 910, title: 'Find plugins added with capital letters', href: 'https://github.com/version-fox/vfox/pull/910' },
  ] satisfies Contribution[],
}
