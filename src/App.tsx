import { useEffect, useRef } from 'react'
import { Header } from './components/Header'
import { Instrument } from './components/Instrument'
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
        <Instrument />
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
