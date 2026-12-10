import { useEffect, useRef } from 'react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Editor } from './components/Editor'
import { Gallery } from './components/Gallery'
import { Paper } from './components/Paper'
import { Start } from './components/Start'
import { revealOnSight } from './lib/motion'

export default function App() {
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!main.current) return
    document.documentElement.classList.add('reveal-ready')
    return revealOnSight(main.current)
  }, [])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" ref={main}>
        <Hero />
        <Editor />
        <Gallery />
        <Paper />
        <Start />
      </main>
      <footer className="footer">
        <p>© {new Date().getFullYear()} Faiz Khan. Built with React, Vite and anime.js.</p>
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  )
}
