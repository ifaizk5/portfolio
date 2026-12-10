// Copies the open source numbers from the GitHub profile README's repository into src/data/openSource.json, so this
// site and the profile always show the same counts and latest merges. The profile's own workflow computes them from
// live GitHub data; this only fetches and checks the result. Exits non-zero, writing nothing, if the data looks wrong.
//
//   node scripts/sync-open-source.mjs
import fs from 'node:fs'

const SOURCE = 'https://raw.githubusercontent.com/ifaizk5/ifaizk5/main/assets/oss.json'
const TARGET = new URL('../src/data/openSource.json', import.meta.url)

const res = await fetch(SOURCE)
if (!res.ok) throw new Error(`${SOURCE} answered ${res.status}`)
const data = await res.json()

const isCount = (n) => Number.isInteger(n) && n >= 0
const isMerge = (m) => typeof m?.repo === 'string' && isCount(m.number) && typeof m.title === 'string' && typeof m.href === 'string' && typeof m.mergedAt === 'string'
if (!/^\d{4}-\d{2}-\d{2}$/.test(data.updated) || !isCount(data.merged) || !isCount(data.projects) || !Array.isArray(data.latest) || !data.latest.every(isMerge)) {
  throw new Error(`Unexpected shape in ${SOURCE}`)
}

const { updated, merged, projects, latest } = data
fs.writeFileSync(TARGET, JSON.stringify({ updated, merged, projects, latest }, null, 2) + '\n')
console.log(`openSource.json: ${merged} merged into ${projects} projects, updated ${updated}`)
