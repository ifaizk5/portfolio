// The page's chapters, in order. Each owns one hue from the spectrum in tokens.css.
export type Hue = 'red' | 'orange' | 'yellow' | 'lime' | 'mint' | 'sky' | 'indigo' | 'lavender' | 'pink'

export type Chapter = { id: string; index: string; label: string; hue: Hue }

export const chapters: Chapter[] = [
  { id: 'work', index: '01', label: 'work', hue: 'lime' },
  { id: 'open-source', index: '02', label: 'open source', hue: 'mint' },
  { id: 'experience', index: '03', label: 'experience', hue: 'sky' },
  { id: 'skills', index: '04', label: 'skills', hue: 'orange' },
  { id: 'education', index: '05', label: 'education', hue: 'lavender' },
  { id: 'contact', index: '06', label: 'contact', hue: 'pink' },
]

export const chapter = (id: string): Chapter => {
  const found = chapters.find((c) => c.id === id)
  if (!found) throw new Error(`No chapter named ${id}`)
  return found
}
