import { useEffect, useRef } from 'react'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { Work } from './components/Work'
import { OpenSource } from './components/OpenSource'
import { Experience } from './components/Experience'
import { Skills } from './components/Skills'
import { Education } from './components/Education'
import { Contact, Footer } from './components/Contact'
import { startPageMotion } from './lib/motion'

export default function App() {
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!main.current) return
    return startPageMotion(main.current)
  }, [])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main" ref={main}>
        <Hero />
        <Work />
        <OpenSource />
        <Experience />
        <Skills />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
