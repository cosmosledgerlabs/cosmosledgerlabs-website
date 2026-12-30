/* components/HeroBoard.js (added 2026-12-12)
   The animated 3D circuit board at the top of the home page (and of
   /services), drawn on a <canvas> with plain JavaScript — no picture file,
   no extra library.

     • a Starvelle processor chip in the middle of a board seen at an angle
     • pulses of light leave the chip and run out along every track; the
       end of a track flashes when a pulse arrives
     • a column of light rises from the chip with turning rings and small
       hexagon "data packets" floating up
     • rings of energy ripple out across the board; smaller chips blink

   On wide screens the board sits on the right, behind the headline; on
   phones it is drawn centred in its own square below the text.
   It runs only while on screen and while the tab is visible. With
   "reduce motion" turned on it draws one still frame. */

import { useEffect, useRef } from 'react'

const RAD = Math.PI / 180

/* the board layout is fixed (same every visit) — a seeded random */
function buildBoard() {
  let seed = 11
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  const CH = 78 // half the chip size
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const traces = []
  for (const [sx, sy] of sides) {
    for (let k = -5; k <= 5; k++) {
      const off = k * 13
      let x = sx ? sx * CH : off
      let y = sy ? sy * CH : off
      const pts = [[x, y]]
      const L1 = 18 + rnd() * 70
      x += sx * L1; y += sy * L1; pts.push([x, y])
      const dir = k === 0 ? 0 : (k > 0 ? 1 : -1)
      const L2 = 20 + rnd() * 90 + Math.abs(k) * 8
      if (dir) { if (sx) { x += sx * L2; y += dir * L2 } else { y += sy * L2; x += dir * L2 } pts.push([x, y]) }
      const L3 = 40 + rnd() * 220
      x += sx * L3; y += sy * L3; pts.push([x, y])
      if (rnd() < 0.45) { const L4 = 20 + rnd() * 60; if (sx) y += (rnd() < 0.5 ? -1 : 1) * L4; else x += (rnd() < 0.5 ? -1 : 1) * L4; pts.push([x, y]) }
      traces.push({ pts, speed: 120 + rnd() * 160, phase: rnd() * 3000, width: k % 3 ? 1.6 : 2.6, end: rnd() < 0.5 ? 'via' : 'pad' })
    }
  }
  const chips = []
  for (let i = 0; i < 9; i++) {
    const a = rnd() * Math.PI * 2
    const r = 260 + rnd() * 170
    chips.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, w: 26 + rnd() * 34, h: 18 + rnd() * 26 })
  }
  const bg = []
  for (let i = 0; i < 120; i++) {
    let x = (rnd() - 0.5) * 1100
    let y = (rnd() - 0.5) * 1100
    if (Math.abs(x) < 200 && Math.abs(y) < 200) continue
    const p = [[x, y]]
    for (let s = 0; s < 3; s++) {
      const d = Math.floor(rnd() * 8) * 45 * RAD
      const L = 30 + rnd() * 90
      x += Math.round(Math.cos(d)) * L; y += Math.round(Math.sin(d)) * L; p.push([x, y])
    }
    bg.push(p)
  }
  traces.forEach((t) => {
    t.seg = []
    t.len = 0
    for (let i = 1; i < t.pts.length; i++) {
      const d = Math.hypot(t.pts[i][0] - t.pts[i - 1][0], t.pts[i][1] - t.pts[i - 1][1])
      t.seg.push(d); t.len += d
    }
  })
  return { CH, sides, traces, chips, bg }
}

export default function HeroBoard({ className }) {
  const ref = useRef(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return undefined
    const cx = cv.getContext('2d')
    if (!cx) return undefined
    const B = buildBoard()
    let W = 0
    let H = 0
    let DPR = 1
    let raf = 0
    let visible = true
    let reduced = false
    try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) {}

    const size = () => {
      DPR = Math.min(2, window.devicePixelRatio || 1)
      const r = cv.getBoundingClientRect()
      W = r.width; H = r.height
      if (!W || !H) return
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR)
      draw(reduced ? 2400 : performance.now())
    }

    const cam = () => {
      const wide = W / H > 1.25
      return {
        cxs: (wide ? W * 0.71 : W * 0.5) * DPR,
        cys: (wide ? H * 0.6 : H * 0.55) * DPR,
        k: wide ? H / 560 : Math.min(W, H) / 620,
        yaw: -32 * RAD, tilt: 54 * RAD, D: 1500,
      }
    }
    const P = (c, x, y, z) => {
      const cs = Math.cos(c.yaw); const sn = Math.sin(c.yaw)
      const x1 = x * cs - y * sn; const y1 = x * sn + y * cs
      const Y = y1 * Math.cos(c.tilt) - z * Math.sin(c.tilt)
      const Z = y1 * Math.sin(c.tilt) + z * Math.cos(c.tilt)
      const s = c.D / (c.D - Z)
      return [c.cxs + x1 * s * c.k * DPR, c.cys + Y * s * c.k * DPR, s]
    }
    const at = (t, d) => {
      let a = 0
      for (let i = 0; i < t.seg.length; i++) {
        if (d <= a + t.seg[i]) { const u = (d - a) / t.seg[i]; const p = t.pts[i]; const q = t.pts[i + 1]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u] }
        a += t.seg[i]
      }
      return t.pts[t.pts.length - 1]
    }
    const poly = (c, pts, z = 0) => {
      cx.beginPath()
      pts.forEach((p, i) => { const s = P(c, p[0], p[1], z); if (i) cx.lineTo(s[0], s[1]); else cx.moveTo(s[0], s[1]) })
    }

    function draw(t) {
      if (!W || !H) return
      const c = cam()
      cx.setTransform(1, 0, 0, 1, 0, 0)
      cx.clearRect(0, 0, cv.width, cv.height)
      let g
      const o = P(c, 0, 0, 0)

      /* glow under the board */
      g = cx.createRadialGradient(o[0], o[1], 0, o[0], o[1], 520 * c.k * DPR)
      g.addColorStop(0, 'rgba(0,120,170,.35)'); g.addColorStop(0.5, 'rgba(0,60,100,.15)'); g.addColorStop(1, 'rgba(0,30,60,0)')
      cx.fillStyle = g; cx.fillRect(0, 0, cv.width, cv.height)

      /* grid on the board */
      cx.strokeStyle = 'rgba(0,200,255,.06)'; cx.lineWidth = DPR
      for (let v = -560; v <= 560; v += 40) { poly(c, [[v, -560], [v, 560]]); cx.stroke(); poly(c, [[-560, v], [560, v]]); cx.stroke() }

      /* faint background tracks */
      cx.strokeStyle = 'rgba(40,150,200,.30)'; cx.lineWidth = 1.3 * DPR
      B.bg.forEach((p) => { poly(c, p); cx.stroke() })
      cx.fillStyle = 'rgba(60,170,220,.35)'
      B.bg.forEach((p) => { const e = P(c, p[3][0], p[3][1], 0); cx.beginPath(); cx.arc(e[0], e[1], 2 * DPR * e[2], 0, 7); cx.fill() })

      /* smaller chips */
      B.chips.forEach((h, i) => {
        const z = 10
        const q = (zz) => [[h.x - h.w, h.y - h.h], [h.x + h.w, h.y - h.h], [h.x + h.w, h.y + h.h], [h.x - h.w, h.y + h.h]].map((p) => P(c, p[0], p[1], zz))
        const b = q(0); const tp = q(z)
        cx.fillStyle = 'rgba(4,30,48,.95)'; cx.strokeStyle = 'rgba(0,200,255,.45)'; cx.lineWidth = DPR
        for (const [a, bb] of [[0, 1], [1, 2], [2, 3], [3, 0]]) {
          cx.beginPath(); cx.moveTo(b[a][0], b[a][1]); cx.lineTo(b[bb][0], b[bb][1]); cx.lineTo(tp[bb][0], tp[bb][1]); cx.lineTo(tp[a][0], tp[a][1]); cx.closePath(); cx.fill(); cx.stroke()
        }
        cx.beginPath(); tp.forEach((p, j) => { if (j) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]) }); cx.closePath()
        cx.fillStyle = 'rgba(8,48,72,1)'; cx.fill(); cx.stroke()
        const m = P(c, h.x, h.y, z)
        const on = Math.sin(t / 400 + i * 1.7) > 0.6
        cx.fillStyle = on ? '#bff8ff' : 'rgba(0,232,255,.4)'; cx.beginPath(); cx.arc(m[0], m[1], 2.2 * DPR, 0, 7); cx.fill()
      })

      /* tracks from the chip, and their ends */
      B.traces.forEach((tr) => { poly(c, tr.pts); cx.strokeStyle = 'rgba(0,170,220,.55)'; cx.lineWidth = tr.width * DPR; cx.stroke() })
      B.traces.forEach((tr) => {
        const e = tr.pts[tr.pts.length - 1]; const s = P(c, e[0], e[1], 0)
        cx.strokeStyle = 'rgba(0,220,255,.7)'; cx.lineWidth = 1.4 * DPR
        cx.beginPath(); cx.arc(s[0], s[1], (tr.end === 'via' ? 4 : 3) * DPR * s[2], 0, 7); cx.stroke()
      })

      /* pulses running out along the tracks */
      cx.globalCompositeOperation = 'lighter'
      B.traces.forEach((tr) => {
        const cyc = tr.len + 260
        const head = ((t / 1000) * tr.speed + tr.phase) % cyc
        if (head > tr.len + 40) return
        const tail = 90
        for (let k = 0; k < 12; k++) {
          const d1 = head - tail * (k / 12); const d0 = head - tail * ((k + 1) / 12)
          if (d1 < 0 || d0 > tr.len) continue
          const a = at(tr, Math.max(0, d0)); const b = at(tr, Math.min(tr.len, d1))
          const A = P(c, a[0], a[1], 0); const Bp = P(c, b[0], b[1], 0)
          cx.strokeStyle = 'rgba(150,245,255,' + (0.85 * (1 - k / 12)) + ')'; cx.lineWidth = (tr.width + 1.2) * DPR
          cx.beginPath(); cx.moveTo(A[0], A[1]); cx.lineTo(Bp[0], Bp[1]); cx.stroke()
        }
        if (head <= tr.len) {
          const h = at(tr, head); const H2 = P(c, h[0], h[1], 0)
          g = cx.createRadialGradient(H2[0], H2[1], 0, H2[0], H2[1], 10 * DPR); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(0,232,255,0)')
          cx.fillStyle = g; cx.beginPath(); cx.arc(H2[0], H2[1], 10 * DPR, 0, 7); cx.fill()
        } else {
          const e = tr.pts[tr.pts.length - 1]; const s = P(c, e[0], e[1], 0); const f = 1 - (head - tr.len) / 40
          g = cx.createRadialGradient(s[0], s[1], 0, s[0], s[1], 16 * DPR); g.addColorStop(0, 'rgba(200,255,255,' + f + ')'); g.addColorStop(1, 'rgba(0,232,255,0)')
          cx.fillStyle = g; cx.beginPath(); cx.arc(s[0], s[1], 16 * DPR, 0, 7); cx.fill()
        }
      })
      cx.globalCompositeOperation = 'source-over'

      /* the main chip: pins, raised body, glowing top */
      const zc = 22
      const CH = B.CH
      const sq = (z, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map((p) => P(c, p[0], p[1], z))
      cx.strokeStyle = 'rgba(150,230,255,.8)'; cx.lineWidth = 2 * DPR
      for (const [sx, sy] of B.sides) {
        for (let k = -5; k <= 5; k++) {
          const off = k * 13
          const a = sx ? [sx * (CH - 6), off] : [off, sy * (CH - 6)]
          const b = sx ? [sx * (CH + 8), off] : [off, sy * (CH + 8)]
          const A = P(c, a[0], a[1], 4); const Bp = P(c, b[0], b[1], 0)
          cx.beginPath(); cx.moveTo(A[0], A[1]); cx.lineTo(Bp[0], Bp[1]); cx.stroke()
        }
      }
      const B0 = sq(0, CH - 6); const T0 = sq(zc, CH - 6)
      cx.fillStyle = '#03182a'; cx.strokeStyle = 'rgba(0,232,255,.8)'; cx.lineWidth = 1.5 * DPR
      for (const [a, bb] of [[0, 1], [1, 2], [2, 3], [3, 0]]) {
        cx.beginPath(); cx.moveTo(B0[a][0], B0[a][1]); cx.lineTo(B0[bb][0], B0[bb][1]); cx.lineTo(T0[bb][0], T0[bb][1]); cx.lineTo(T0[a][0], T0[a][1]); cx.closePath(); cx.fill(); cx.stroke()
      }
      g = cx.createLinearGradient(T0[0][0], T0[0][1], T0[2][0], T0[2][1]); g.addColorStop(0, '#0a4664'); g.addColorStop(1, '#021626')
      cx.beginPath(); T0.forEach((p, j) => { if (j) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]) }); cx.closePath()
      cx.fillStyle = g; cx.fill(); cx.strokeStyle = '#00e8ff'; cx.lineWidth = 2 * DPR; cx.shadowColor = '#00e8ff'; cx.shadowBlur = 18 * DPR; cx.stroke(); cx.shadowBlur = 0
      const D0 = sq(zc + 0.5, 34)
      const pu = 0.55 + 0.45 * Math.sin(t / 500)
      cx.beginPath(); D0.forEach((p, j) => { if (j) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]) }); cx.closePath()
      cx.fillStyle = 'rgba(0,232,255,' + (0.25 + 0.35 * pu) + ')'; cx.fill(); cx.strokeStyle = 'rgba(200,255,255,.9)'; cx.lineWidth = 1.4 * DPR; cx.stroke()
      /* lettering printed on the chip */
      const o0 = P(c, 0, 0, zc); const ox = P(c, 1, 0, zc); const oy = P(c, 0, 1, zc)
      cx.save()
      cx.setTransform(ox[0] - o0[0], ox[1] - o0[1], oy[0] - o0[0], oy[1] - o0[1], o0[0], o0[1])
      cx.fillStyle = '#e9fdff'; cx.font = "700 12px 'Rajdhani', sans-serif"; cx.textAlign = 'center'; cx.fillText('STARVELLE', 0, 5)
      cx.font = "9px 'Share Tech Mono', monospace"; cx.fillStyle = 'rgba(190,248,255,.85)'
      cx.fillText('STV // CORE-01', 0, -46); cx.fillText('TORONTO', 0, 58)
      cx.restore()

      /* column of light, turning rings, rising data packets */
      cx.globalCompositeOperation = 'lighter'
      const top = P(c, 0, 0, 300); const base = P(c, 0, 0, zc)
      g = cx.createLinearGradient(base[0], base[1], top[0], top[1]); g.addColorStop(0, 'rgba(0,232,255,.55)'); g.addColorStop(1, 'rgba(0,232,255,0)')
      cx.fillStyle = g; cx.beginPath()
      const wv = 30 * c.k * DPR
      cx.moveTo(base[0] - wv, base[1]); cx.lineTo(top[0] - wv * 0.2, top[1]); cx.lineTo(top[0] + wv * 0.2, top[1]); cx.lineTo(base[0] + wv, base[1]); cx.closePath(); cx.fill()
      ;[[70, 95, 1], [130, 70, -1], [190, 48, 1]].forEach(([z, r, dir], i) => {
        const rot = (t / 1000) * 0.6 * dir + i
        cx.lineWidth = (i ? 1.4 : 2.2) * DPR
        for (let s = 0; s < 6; s++) {
          const a0 = rot + s * Math.PI / 3; const a1 = a0 + Math.PI / 5
          cx.beginPath()
          for (let a = a0; a <= a1; a += 0.05) { const p = P(c, Math.cos(a) * r, Math.sin(a) * r, z); if (a === a0) cx.moveTo(p[0], p[1]); else cx.lineTo(p[0], p[1]) }
          cx.strokeStyle = 'rgba(120,240,255,' + (0.75 - i * 0.18) + ')'; cx.stroke()
        }
      })
      for (let i = 0; i < 7; i++) {
        const ph = ((t / 1000) * 0.35 + i / 7) % 1
        const a = i * 2.1
        const p = P(c, Math.cos(a) * 24, Math.sin(a) * 24, zc + ph * 280)
        const s = (5 - ph * 3) * DPR
        cx.strokeStyle = 'rgba(190,250,255,' + (1 - ph) + ')'; cx.lineWidth = 1.3 * DPR; cx.beginPath()
        for (let k = 0; k <= 6; k++) { const an = k * Math.PI / 3 + Math.PI / 6; const x = p[0] + Math.cos(an) * s; const y = p[1] + Math.sin(an) * s; if (k) cx.lineTo(x, y); else cx.moveTo(x, y) }
        cx.stroke()
      }
      /* glow of the chip's core */
      const cf = P(c, 0, 0, zc + 2)
      g = cx.createRadialGradient(cf[0], cf[1], 0, cf[0], cf[1], 120 * c.k * DPR * (0.85 + 0.15 * pu))
      g.addColorStop(0, 'rgba(180,250,255,.55)'); g.addColorStop(0.3, 'rgba(0,232,255,.22)'); g.addColorStop(1, 'rgba(0,232,255,0)')
      cx.fillStyle = g; cx.beginPath(); cx.arc(cf[0], cf[1], 120 * c.k * DPR, 0, 7); cx.fill()
      /* ring of energy spreading over the board */
      const rr = ((t / 1000) % 2.6) / 2.6
      cx.strokeStyle = 'rgba(0,232,255,' + (0.6 * (1 - rr)) + ')'; cx.lineWidth = 2 * DPR; cx.beginPath()
      for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.05) { const p = P(c, Math.cos(a) * (100 + rr * 380), Math.sin(a) * (100 + rr * 380), 0); if (a) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]) }
      cx.stroke()

      /* fade the edges of the board into the page */
      cx.globalCompositeOperation = 'destination-in'
      g = cx.createRadialGradient(o[0], o[1], 80 * c.k * DPR, o[0], o[1], Math.max(cv.width, cv.height) * 0.62)
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      cx.fillStyle = g; cx.fillRect(0, 0, cv.width, cv.height)
      cx.globalCompositeOperation = 'source-over'
    }

    const loop = () => {
      raf = 0
      if (!visible || reduced || document.hidden) return
      draw(performance.now())
      raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!raf && visible && !reduced && !document.hidden) raf = requestAnimationFrame(loop) }

    let ro = null
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(size); ro.observe(cv) } else window.addEventListener('resize', size)
    size()
    let io = null
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) start() }, { rootMargin: '80px' })
      io.observe(cv)
    }
    const onVis = () => start()
    document.addEventListener('visibilitychange', onVis)
    /* redraw once the fonts are in, so the lettering on the chip is right */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (reduced) draw(2400) })
    start()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      if (ro) ro.disconnect(); else window.removeEventListener('resize', size)
      if (io) io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
