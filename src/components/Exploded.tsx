import { useEffect, useRef } from 'react'
import type * as Three from 'three'
import { SPECTRUM, career } from '../data/gallery'
import { prefersMotion } from '../lib/motion'

/*
 * The dial as a real 3D object, for the dismantled view. Three.js is loaded on demand, the first time the visitor
 * scrolls past the hero. The model is sized and placed to sit exactly where the flat SVG dial is on screen, so the
 * two crossfade without a jump; then scroll tilts it back (--t2) and slides its parts apart along their axis (--t3).
 * Each part's label is pinned to the part's right rim, and follows it with a leader line.
 *
 * Model units: the dial's radius is 1. Parts, bottom to top, match `career` (foundation first).
 */

type Props = {
  stage: React.RefObject<HTMLDivElement | null>
  dial: React.RefObject<HTMLDivElement | null>
  /** Render every frame only while the dismantled view can be on screen. */
  running: boolean
  onReady: () => void
}

const HEX = { red: 0xff4b4b, orange: 0xff8f42, yellow: 0xffc730, lime: 0xa4ff4f, turquoise: 0x18ff74, cyan: 0x05ffc6, sky: 0x37c4ff, king: 0x4f8dff, lavender: 0xb07dff }
const PEACH = 0xffb48a
const METAL = 0x34312e
const METAL_LIGHT = 0x55524e
const FOV = 22
// Model tilt once the dial is turned to its side, measured from facing the camera.
const TILT = (58 * Math.PI) / 180
// Seated height of each part, and the gap between neighbours once apart (scaled by --spread).
const SEAT = [0, 0.05, 0.075, 0.1, 0.13, 0.175]
const GAP = 0.42
// Radius where each part's label line meets it.
const RIM = [1, 0.92, 0.9, 0.8, 0.72, 0.6]
// Below this distance between neighbouring labels, in pixels, each label drops its detail line to stay clear.
const ROOMY_LABELS = 74

const read = (el: HTMLElement, name: string) => Number.parseFloat(el.style.getPropertyValue(name)) || 0

/** Builds the six parts. Returns them bottom to top, plus the two that keep turning. */
function buildParts(T: typeof Three) {
  const metal = (color = METAL) => new T.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.42 })
  const glow = (color: number, intensity = 1.4) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 })
  const dummy = new T.Object3D()

  /** Places `count` copies of `geometry` around a circle of `radius`; `size(i)` scales each one. */
  const ring = (geometry: Three.BufferGeometry, material: Three.Material, count: number, radius: number, y: number, size: (i: number) => number = () => 1) => {
    const mesh = new T.InstancedMesh(geometry, material, count)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      dummy.position.set(Math.sin(a) * radius, y, -Math.cos(a) * radius)
      dummy.rotation.set(0, -a, 0)
      dummy.scale.set(1, 1, size(i))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    return mesh
  }

  /** A flat arc lying in the dial's plane, from `from` to `to` degrees clockwise from the top. */
  const arc = (radius: number, tube: number, from: number, to: number, material: Three.Material, y: number) => {
    const geometry = new T.TorusGeometry(radius, tube, 8, 64, ((to - from) * Math.PI) / 180)
    geometry.rotateZ(((90 - to) * Math.PI) / 180)
    geometry.rotateX(-Math.PI / 2)
    const mesh = new T.Mesh(geometry, material)
    mesh.position.y = y
    return mesh
  }

  /** A flat annulus with some thickness. */
  const plate = (outer: number, inner: number, depth: number, material: Three.Material) => {
    const shape = new T.Shape().absarc(0, 0, outer, 0, Math.PI * 2, false)
    shape.holes.push(new T.Path().absarc(0, 0, inner, 0, Math.PI * 2, true))
    const geometry = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 96 })
    geometry.rotateX(-Math.PI / 2)
    return new T.Mesh(geometry, material)
  }

  /** A rounded rectangle from the F mark's SVG coordinates, as an extruded slab lying flat. */
  const slab = (x: number, y: number, w: number, h: number, material: Three.Material) => {
    const s = 0.4 / 36 // the mark is 72 SVG units tall; make it 0.8 model units, inside the 0.6-radius screen
    const [l, t, r, b] = [(x - 49) * s, -(y - 48) * s, (x + w - 49) * s, -(y + h - 48) * s]
    const k = 5 * s
    const shape = new T.Shape()
      .moveTo(l + k, t).lineTo(r - k, t).quadraticCurveTo(r, t, r, t - k).lineTo(r, b + k).quadraticCurveTo(r, b, r - k, b)
      .lineTo(l + k, b).quadraticCurveTo(l, b, l, b + k).lineTo(l, t - k).quadraticCurveTo(l, t, l + k, t)
    const geometry = new T.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 })
    geometry.rotateX(-Math.PI / 2)
    return new T.Mesh(geometry, material)
  }

  const tick = new T.BoxGeometry(0.008, 0.014, 0.04)
  const tickMaterial = metal(METAL_LIGHT)

  // 0 · Base plate with the outer tick ring
  const base = new T.Group()
  base.add(new T.Mesh(new T.CylinderGeometry(1, 1, 0.06, 128), metal()))
  const outer = ring(tick, tickMaterial, 72, 0.965, 0.037, (i) => (i % 6 === 0 ? 1.8 : 1))
  base.add(outer)

  // 1 · Dotted ring
  const dots = new T.Group()
  dots.add(ring(new T.CylinderGeometry(0.009, 0.009, 0.016, 8), tickMaterial, 120, 0.92, 0))
  dots.add(plate(0.835, 0.825, 0.012, metal(METAL_LIGHT)))

  // 2 · Spectrum ring, one arc per hue
  const spectrum = new T.Group()
  const span = 360 / SPECTRUM.length
  SPECTRUM.forEach((hue, i) => spectrum.add(arc(0.88, 0.02, i * span + 1.5, (i + 1) * span - 1.5, glow(HEX[hue]), 0)))
  spectrum.add(plate(0.9, 0.86, 0.01, metal()))

  // 3 · Fine tick ring on its own carrier plate; turns slowly
  const fine = new T.Group()
  fine.add(plate(0.8, 0.7, 0.03, metal()))
  fine.add(ring(tick, tickMaterial, 180, 0.765, 0.036, (i) => (i % 5 === 0 ? 1.6 : 0.8)))

  // 4 · Casing: the disc under the screen, with the grey slab and the peach fine arcs
  const casing = new T.Group()
  casing.add(new T.Mesh(new T.CylinderGeometry(0.72, 0.7, 0.09, 128), metal(0x1d1c1b)))
  casing.add(arc(0.67, 0.035, 205, 268, metal(METAL_LIGHT), 0.05))
  ;[0.69, 0.66, 0.63, 0.6].forEach((r, i) => casing.add(arc(r, 0.005, 28 + i * 3, 82 - i * 2, glow(PEACH, 0.9), 0.05)))

  // 5 · Core: a glass screen with the F mark standing on it
  const core = new T.Group()
  core.add(new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.025, 96), new T.MeshStandardMaterial({ color: 0x151514, metalness: 0.2, roughness: 0.15 })))
  const mark = metal(0x6d6965)
  core.add(slab(18, 12, 22, 72, mark), slab(18, 12, 62, 22, mark), slab(46, 40, 30, 22, glow(HEX.red, 1.1)))

  return { parts: [base, dots, spectrum, fine, casing, core], spinning: { fine, outer } }
}

export function Exploded({ stage, dial, running, onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const lines = useRef<SVGSVGElement>(null)
  const labels = useRef<HTMLOListElement>(null)
  // The render function, once three.js has loaded and the model is built.
  const draw = useRef<((time: number) => void) | null>(null)

  // Load three.js and build the scene once.
  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    import('three').then((T) => {
      if (disposed || !canvas.current) return
      const renderer = new T.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true, powerPreference: 'low-power' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      const scene = new T.Scene()
      const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 100)

      scene.add(new T.HemisphereLight(0xfff4ea, 0x2a2826, 1.4))
      const key = new T.DirectionalLight(0xffffff, 2.2)
      key.position.set(2, 4, 5)
      const rim = new T.DirectionalLight(PEACH, 3.5)
      rim.position.set(-4, 2, -3)
      scene.add(key, rim)

      // tilt turns the dial from facing the camera onto its side; spin turns it about its own axis.
      const tilt = new T.Group()
      const spin = new T.Group()
      tilt.add(spin)
      scene.add(tilt)
      const { parts, spinning } = buildParts(T)
      parts.forEach((p) => spin.add(p))

      const anchor = new T.Vector3()
      let width = 0
      let height = 0

      draw.current = (time: number) => {
        const st = stage.current
        const d = dial.current
        if (!st || !d) return
        const t2 = read(st, '--t2')
        const t3 = read(st, '--t3')
        const spread = Number.parseFloat(getComputedStyle(st).getPropertyValue('--spread')) || 1

        if (st.clientWidth !== width || st.clientHeight !== height) {
          width = st.clientWidth
          height = st.clientHeight
          renderer.setSize(width, height, false)
        }

        // Match the flat dial's on-screen size and centre exactly.
        const box = d.getBoundingClientRect()
        const host = st.getBoundingClientRect()
        const diameter = box.width
        camera.aspect = width / height
        camera.position.set(0, 0, height / (diameter * Math.tan((FOV * Math.PI) / 360)))
        camera.setViewOffset(width, height, width / 2 - (box.left - host.left + diameter / 2), height / 2 - (box.top - host.top + diameter / 2), width, height)
        camera.updateProjectionMatrix()

        tilt.rotation.x = Math.PI / 2 - TILT * t2
        spin.rotation.y = t3 * 0.45
        parts.forEach((p, i) => {
          p.position.y = SEAT[i]! + (i - (parts.length - 1) / 2) * GAP * spread * t3
          p.rotation.y = (i - 2.5) * 0.1 * t3
        })
        spinning.fine.rotation.y = time * 0.00005
        spinning.outer.rotation.y = -time * 0.00003
        renderer.render(scene, camera)

        // Pin each label to the screen-right point of its part's rim (the tilt keeps model +x pointing right).
        const list = labels.current
        const segments = lines.current?.children
        if (!list || !segments) return
        const items = list.children
        const column = box.right - host.left + (width < 1024 ? 14 : 48)
        // Vertical distance between neighbouring parts once fully apart: gap × pixels per unit × the tilt's lift.
        const spacing = GAP * spread * (diameter / 2) * Math.sin(TILT)
        list.dataset.tight = String(spacing < ROOMY_LABELS)
        // Each label may use the width left between its column and the screen edge.
        list.style.setProperty('--label-room', `${Math.max(0, width - column - 12)}px`)
        parts.forEach((p, i) => {
          anchor.set(RIM[i]!, p.position.y, 0)
          tilt.localToWorld(anchor).project(camera)
          const x = ((anchor.x + 1) / 2) * width
          const y = ((1 - anchor.y) / 2) * height
          ;(items[i] as HTMLElement).style.transform = `translate(${column}px, ${y}px) translateY(-50%)`
          const line = segments[i] as SVGLineElement
          line.setAttribute('x1', String(x + 6))
          line.setAttribute('x2', String(column - 2))
          line.setAttribute('y1', String(y))
          line.setAttribute('y2', String(y))
        })
      }

      draw.current(0)
      onReady()
      cleanup = () => {
        draw.current = null
        scene.traverse((o) => {
          if (o instanceof T.Mesh || o instanceof T.InstancedMesh) {
            o.geometry.dispose()
            ;(Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose())
          }
        })
        renderer.dispose()
      }
    })
    return () => {
      disposed = true
      cleanup()
    }
    // Built once; stage, dial and onReady are stable for the life of the scene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Render every frame while the dismantled view can be seen. The rings only turn when motion is welcome.
  useEffect(() => {
    if (!running) return
    const animated = prefersMotion()
    let frame = 0
    const loop = (time: number) => {
      draw.current?.(animated ? time : 0)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [running])

  return (
    <div className="exploded" aria-hidden="true">
      <canvas ref={canvas} className="exploded__canvas" />
      <svg ref={lines} className="exploded__lines">
        {career.map((m) => (
          <line key={m.title} style={{ stroke: `var(--hue-${m.hue})` }} />
        ))}
      </svg>
      <ol ref={labels} className="parts">
        {career.map((m, i) => (
          <li key={m.title} className="part" data-hue={m.hue} style={{ '--i': career.length - 1 - i } as React.CSSProperties}>
            <span className="part__when">{m.when}</span>
            <span className="part__title">{m.title}</span>
            <span className="part__detail">{m.detail}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
