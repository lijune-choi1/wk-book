import { useEffect, useMemo, useRef, useState } from 'react'
import { useBook } from '../BookContext'
import { isHistorySpread, visiblePages } from '../bookConfig'
import './CosmicBackdrop.css'

type Stage = {
  id: string
  label: string
  at: number
  hue: number
  burst: number
  stars: number
  glow: number
}

const STAGES: Stage[] = [
  { id: 'void', label: 'Nothing', at: 0, hue: 240, burst: 0, stars: 0.05, glow: 0 },
  { id: 'rise', label: 'Something rises', at: 0.08, hue: 45, burst: 0.2, stars: 0.1, glow: 0.35 },
  { id: 'bang', label: 'Expansion', at: 0.18, hue: 25, burst: 1, stars: 0.25, glow: 1 },
  { id: 'matter', label: 'Matter formed', at: 0.34, hue: 210, burst: 0.15, stars: 0.7, glow: 0.45 },
  { id: 'stars', label: 'Stars burned', at: 0.46, hue: 200, burst: 0.05, stars: 1, glow: 0.55 },
  { id: 'planets', label: 'Planets cooled', at: 0.58, hue: 195, burst: 0, stars: 0.85, glow: 0.4 },
  { id: 'human', label: 'Human rise', at: 0.72, hue: 18, burst: 0.1, stars: 0.55, glow: 0.65 },
  { id: 'order', label: 'Civilization', at: 0.86, hue: 265, burst: 0.05, stars: 0.4, glow: 0.5 },
]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function sampleStage(t: number) {
  let i = 0
  while (i < STAGES.length - 1 && STAGES[i + 1].at <= t) i++
  const a = STAGES[i]
  const b = STAGES[Math.min(i + 1, STAGES.length - 1)]
  const span = Math.max(0.0001, b.at - a.at)
  const u = Math.min(1, Math.max(0, (t - a.at) / span))
  const ease = u * u * (3 - 2 * u)
  return {
    label: u < 0.5 ? a.label : b.label,
    hue: lerp(a.hue, b.hue, ease),
    burst: lerp(a.burst, b.burst, ease),
    stars: lerp(a.stars, b.stars, ease),
    glow: lerp(a.glow, b.glow, ease),
    index: i,
  }
}

export function CosmicBackdrop() {
  const { currentLeaf, isOpen } = useBook()
  const pages = useMemo(
    () => visiblePages(currentLeaf, isOpen),
    [currentLeaf, isOpen],
  )
  const active = isHistorySpread(pages)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [label, setLabel] = useState(STAGES[0].label)
  const [progress, setProgress] = useState(0)
  const labelRef = useRef(STAGES[0].label)
  const lastUi = useRef(0)
  const startRef = useRef(0)

  useEffect(() => {
    if (!active) {
      setProgress(0)
      setLabel(STAGES[0].label)
      labelRef.current = STAGES[0].label
      return
    }
    startRef.current = performance.now()
  }, [active])

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random(),
      s: 0.4 + Math.random() * 1.8,
    }))
    const sparks = Array.from({ length: 40 }, () => ({
      a: Math.random() * Math.PI * 2,
      r: Math.random(),
      v: 0.15 + Math.random() * 0.55,
    }))

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = (now: number) => {
      const w = window.innerWidth
      const h = window.innerHeight
      const elapsed = (now - startRef.current) / 1000
      const t = Math.min(1, elapsed / 18)
      const stage = sampleStage(t)

      if (now - lastUi.current > 120) {
        lastUi.current = now
        setProgress(t)
        if (stage.label !== labelRef.current) {
          labelRef.current = stage.label
          setLabel(stage.label)
        }
      }

      const g = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        0,
        w * 0.5,
        h * 0.48,
        Math.max(w, h) * 0.72,
      )
      const hue = stage.hue
      g.addColorStop(0, `hsla(${hue}, 70%, ${8 + stage.glow * 18}%, 1)`)
      g.addColorStop(0.45, `hsla(${hue + 20}, 55%, ${4 + stage.glow * 8}%, 1)`)
      g.addColorStop(1, '#030308')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      if (stage.burst > 0.02) {
        const rings = 5
        for (let i = 0; i < rings; i++) {
          const pulse = (elapsed * (0.35 + i * 0.08) + i * 0.2) % 1
          const radius = pulse * Math.max(w, h) * (0.55 + stage.burst * 0.5)
          ctx.beginPath()
          ctx.arc(w * 0.5, h * 0.48, radius, 0, Math.PI * 2)
          ctx.strokeStyle = `hsla(${hue + 10}, 90%, 70%, ${(1 - pulse) * stage.burst * 0.45})`
          ctx.lineWidth = 2 + (1 - pulse) * 10 * stage.burst
          ctx.stroke()
        }

        for (const sp of sparks) {
          const len =
            sp.v * stage.burst * Math.min(w, h) * (0.2 + (elapsed % 3) * 0.05)
          const x2 = w * 0.5 + Math.cos(sp.a) * len
          const y2 = h * 0.48 + Math.sin(sp.a) * len
          ctx.strokeStyle = `hsla(${hue}, 95%, 80%, ${0.15 + stage.burst * 0.35})`
          ctx.beginPath()
          ctx.moveTo(w * 0.5, h * 0.48)
          ctx.lineTo(x2, y2)
          ctx.stroke()
        }
      }

      for (const st of stars) {
        const twinkle =
          0.35 +
          0.65 * Math.abs(Math.sin(elapsed * (1.2 + st.z * 2) + st.x * 10))
        const alpha = stage.stars * twinkle * (0.25 + st.z * 0.75)
        if (alpha < 0.02) continue
        const x = ((st.x + elapsed * 0.01 * (0.2 + st.z)) % 1) * w
        const y = st.y * h
        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, st.s * (0.4 + stage.stars), 0, Math.PI * 2)
        ctx.fill()
      }

      if (t > 0.55) {
        const p = Math.min(1, (t - 0.55) / 0.2)
        const pg = ctx.createRadialGradient(
          w * 0.62,
          h * 0.58,
          0,
          w * 0.62,
          h * 0.58,
          Math.min(w, h) * 0.28,
        )
        pg.addColorStop(0, `rgba(120, 180, 255, ${0.18 * p})`)
        pg.addColorStop(0.5, `rgba(40, 90, 160, ${0.1 * p})`)
        pg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = pg
        ctx.fillRect(0, 0, w, h)
      }

      if (t > 0.72) {
        const p = Math.min(1, (t - 0.72) / 0.2)
        const nodes = 14
        ctx.strokeStyle = `rgba(255, 196, 120, ${0.12 * p})`
        ctx.lineWidth = 1
        for (let i = 0; i < nodes; i++) {
          const a1 = (i / nodes) * Math.PI * 2 + elapsed * 0.05
          const a2 = ((i + 3) / nodes) * Math.PI * 2 + elapsed * 0.05
          const r = Math.min(w, h) * 0.22
          const x1 = w * 0.5 + Math.cos(a1) * r
          const y1 = h * 0.55 + Math.sin(a1) * r * 0.45
          const x2 = w * 0.5 + Math.cos(a2) * r
          const y2 = h * 0.55 + Math.sin(a2) * r * 0.45
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
          ctx.stroke()
          ctx.fillStyle = `rgba(255, 210, 150, ${0.35 * p})`
          ctx.beginPath()
          ctx.arc(x1, y1, 2.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.2,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.7,
      )
      vig.addColorStop(0, 'rgba(0,0,0,0)')
      vig.addColorStop(1, 'rgba(0,0,0,0.55)')
      ctx.fillStyle = vig
      ctx.fillRect(0, 0, w, h)

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [active])

  return (
    <div
      className={active ? 'cosmic is-active' : 'cosmic'}
      aria-hidden={!active}
    >
      <canvas ref={canvasRef} className="cosmic__canvas" />
      {active && (
        <div className="cosmic__caption">
          <span className="cosmic__epoch">{label}</span>
          <span className="cosmic__bar">
            <span style={{ width: `${Math.round(progress * 100)}%` }} />
          </span>
        </div>
      )}
    </div>
  )
}
