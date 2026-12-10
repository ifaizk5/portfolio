import { animate, createScope, onScroll, splitText, stagger, svg, utils, type JSAnimation } from 'animejs'

export const prefersMotion = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches

/**
 * Plays each animation once, the first time its target's top reaches 90% of the viewport height, and lets it
 * finish even if the target scrolls away. A native IntersectionObserver, because anime's onScroll pauses an
 * animation when its target leaves, and an unlinked onScroll waits for an engine tick that never comes
 * while every animation on the page is paused.
 */
function createOnSight() {
  const pending = new Map<Element, JSAnimation>()
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        pending.get(e.target)?.play()
        pending.delete(e.target)
        io.unobserve(e.target)
      }),
    { rootMargin: '0px 0px -10% 0px' },
  )
  return {
    play: (target: Element, animation: JSAnimation) => {
      pending.set(target, animation)
      io.observe(target)
    },
    disconnect: () => io.disconnect(),
  }
}

/**
 * Page-wide scroll motion, all in one anime.js scope so a single revert() undoes it:
 *  - `[data-split]`        headings: characters rise in a stagger
 *  - `[data-reveal-group]` its own `[data-reveal]` children fade and lift, one after another
 *  - `[data-draw]`         SVG strokes draw in step with the scroll (synced, so they rewind too)
 *  - `[data-bars]`         bar charts grow from zero, staggered
 *  - `[data-count]`        numbers count up to their value
 *  - `[data-flow-packet]`  a dot loops along the `[data-flow-path]` in the same SVG
 * With reduced motion requested nothing is touched, so the content is simply there.
 */
export function startPageMotion(root: HTMLElement): (() => void) | undefined {
  if (!prefersMotion()) return
  const onSight = createOnSight()
  const scope = createScope({ root }).add(() => {
    root.querySelectorAll<HTMLElement>('[data-split]').forEach((heading) => {
      const { chars } = splitText(heading, { chars: true, accessible: true })
      onSight.play(heading, animate(chars, { y: ['0.6em', '0em'], opacity: [0, 1], duration: 700, ease: 'out(4)', delay: stagger(16), autoplay: false }))
    })

    root.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
      const items = [...group.querySelectorAll<HTMLElement>('[data-reveal]')].filter((el) => el.closest('[data-reveal-group]') === group)
      onSight.play(group, animate(items, { y: [28, 0], opacity: [0, 1], duration: 800, ease: 'out(3)', delay: stagger(80), autoplay: false }))
    })

    root.querySelectorAll<SVGGeometryElement>('[data-draw]').forEach((path) => {
      const host = path.closest('[data-draw-host]') ?? path
      animate(svg.createDrawable(path), {
        draw: ['0 0', '0 1'],
        ease: 'linear',
        autoplay: onScroll({ target: host, enter: 'bottom top+=15%', leave: 'center center', sync: 0.35 }),
      })
    })

    root.querySelectorAll<HTMLElement>('[data-bars]').forEach((chart) => {
      const bars = chart.querySelectorAll('.bars__bar')
      onSight.play(chart, animate(bars, { scaleX: [0, 1], duration: 1100, ease: 'out(4)', delay: stagger(90, { start: 200 }), autoplay: false }))
    })

    root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const value = { n: 0 }
      el.textContent = '0'
      const count = animate(value, {
        n: Number(el.dataset.count),
        duration: 1600,
        ease: 'out(3)',
        modifier: utils.round(0),
        onUpdate: () => {
          el.textContent = String(value.n)
        },
        autoplay: false,
      })
      onSight.play(el, count)
    })

    root.querySelectorAll<SVGCircleElement>('[data-flow-packet]').forEach((packet) => {
      const path = packet.ownerSVGElement?.querySelector('[data-flow-path]')
      if (!path) return
      animate(packet, { ...svg.createMotionPath(path), duration: 2600, ease: 'inOut(2)', loop: true, loopDelay: 500 })
    })
  })
  return () => {
    onSight.disconnect()
    scope.revert()
  }
}
