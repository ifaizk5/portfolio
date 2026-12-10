export const prefersMotion = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches

/**
 * Adds `.is-in` to each `[data-reveal]` element under `root` the first time it scrolls into view;
 * the CSS does the rest. Returns a cleanup function.
 */
export function revealOnSight(root: HTMLElement) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('is-in')
        io.unobserve(e.target)
      }),
    { rootMargin: '0px 0px -12% 0px' },
  )
  root.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el))
  return () => io.disconnect()
}
