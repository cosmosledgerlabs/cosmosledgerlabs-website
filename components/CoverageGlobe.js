/* components/CoverageGlobe.js (added 2026-12-11)
   The animated 3D dot globe on the Service Areas page (variant "console")
   and in the link block on the Services page (variant "mini").

   • The world map is a set of dots in public/data/coverage-globe.json
     (Natural Earth 1:50m, public domain). Every country carries its ISO
     code, so the countries listed in lib/serviceAreas.js light up by
     themselves.
   • console: the globe turns to the selected region; that region shows in
     white, with arcs and travelling lights from Toronto to each of its
     countries and a pulsing ring on each country (small islands such as
     Monaco or Bermuda are too small to have dots, so the ring marks them).
   • mini: the globe spins slowly with arcs from Toronto to every region.
   • Drawn on a <canvas> with plain JavaScript — no extra library.
   • Runs only while it is on screen and the browser tab is visible.
   • Visitors who have "reduce motion" turned on get a still globe (it
     still turns to the selected region, without animation).
   • If the data file cannot load, the box simply stays empty — the country
     lists on the page do not depend on it. */

import { useEffect, useRef } from 'react'
import { HQ } from '../lib/serviceAreas'

const DATA_URL = '/data/coverage-globe.json'
const RAD = Math.PI / 180
let dataPromise = null

function loadData() {
  if (!dataPromise) {
    dataPromise = fetch(DATA_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('globe data ' + r.status))))
      .then((j) => {
        const n = j.d.length / 3
        const lon = new Float32Array(n)
        const cosLat = new Float32Array(n)
        const sinLat = new Float32Array(n)
        const code = new Int16Array(n)
        for (let i = 0; i < n; i++) {
          lon[i] = j.d[i * 3] * RAD
          const la = j.d[i * 3 + 1] * RAD
          cosLat[i] = Math.cos(la)
          sinLat[i] = Math.sin(la)
          code[i] = j.d[i * 3 + 2]
        }
        return { n, lon, cosLat, sinLat, code, codes: j.codes, centers: j.c }
      })
      .catch((e) => { dataPromise = null; throw e })
  }
  return dataPromise
}

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3))
const lerpLon = (a, b, u) => a + ((((b - a) % 360) + 540) % 360 - 180) * u

/* point on the great circle from a to b ([lon, lat] in degrees); also returns the angle between them */
function slerp(a, b, u) {
  const A = [Math.cos(a[1] * RAD) * Math.cos(a[0] * RAD), Math.cos(a[1] * RAD) * Math.sin(a[0] * RAD), Math.sin(a[1] * RAD)]
  const B = [Math.cos(b[1] * RAD) * Math.cos(b[0] * RAD), Math.cos(b[1] * RAD) * Math.sin(b[0] * RAD), Math.sin(b[1] * RAD)]
  const d = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) || 1e-6
  const s1 = Math.sin((1 - u) * d) / Math.sin(d)
  const s2 = Math.sin(u * d) / Math.sin(d)
  const v = [A[0] * s1 + B[0] * s2, A[1] * s1 + B[1] * s2, A[2] * s1 + B[2] * s2]
  return [Math.atan2(v[1], v[0]) / RAD, Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD, d]
}

export default function CoverageGlobe({
  areas,
  selected = -1,
  variant = 'console',
  hqLabel = 'TORONTO HQ',
  centreRef,
  rotationRef,
  className,
  ariaLabel,
}) {
  const canvasRef = useRef(null)
  const st = useRef({
    data: null,
    sel: selected,
    selT: 0,
    from: null,
    cur: null,
    visible: true,
    raf: 0,
    size: 0,
    dpr: 1,
    reduced: false,
    regionOf: null,
    t0: 0,
  })
  /* the animation loop always reads the latest props from here */
  st.current.props = { areas, variant, hqLabel, centreRef, rotationRef }

  /* selection changes: start the turn from wherever the globe is now */
  useEffect(() => {
    const s = st.current
    s.sel = selected
    s.selT = performance.now()
    s.from = s.cur ? s.cur.slice() : null
    if (s.reduced || !s.visible) draw()
  }, [selected]) // eslint-disable-line react-hooks/exhaustive-deps

  /* which region each country belongs to (by ISO code) */
  useEffect(() => {
    const m = {}
    areas.forEach((r, i) => r.places.forEach((p) => { m[p.iso] = i }))
    st.current.regionOf = m
    if (st.current.data) mapDots()
    draw()
  }, [areas]) // eslint-disable-line react-hooks/exhaustive-deps

  function mapDots() {
    const s = st.current
    if (!s.regionOf) return
    const d = s.data
    const reg = new Int8Array(d.n)
    for (let i = 0; i < d.n; i++) {
      const c = d.code[i]
      const r = c >= 0 ? s.regionOf[d.codes[c]] : undefined
      reg[i] = r === undefined ? -1 : r
    }
    d.reg = reg
  }

  useEffect(() => {
    const s = st.current
    const cv = canvasRef.current
    if (!cv) return undefined
    s.t0 = performance.now()
    let mq = null
    try {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      s.reduced = mq.matches
    } catch (e) {}

    const resize = () => {
      const w = cv.getBoundingClientRect().width
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (!w) return
      s.size = w
      s.dpr = dpr
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(w * dpr)
      draw()
    }
    let ro = null
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(resize); ro.observe(cv) } else window.addEventListener('resize', resize)
    resize()

    const loop = () => {
      s.raf = 0
      if (!s.visible || s.reduced || document.hidden) return
      draw()
      s.raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!s.raf && s.visible && !s.reduced && !document.hidden) s.raf = requestAnimationFrame(loop) }
    s.start = start

    let io = null
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        s.visible = entries[0].isIntersecting
        if (s.visible) start()
      }, { rootMargin: '100px' })
      io.observe(cv)
    }
    const onVis = () => start()
    document.addEventListener('visibilitychange', onVis)
    const onMq = () => { s.reduced = mq.matches; if (s.reduced) draw(); else start() }
    if (mq && mq.addEventListener) mq.addEventListener('change', onMq)

    let alive = true
    loadData().then((d) => {
      if (!alive) return
      s.data = d
      if (s.regionOf) mapDots()
      draw()
      start()
    }).catch(() => {})

    return () => {
      alive = false
      if (s.raf) cancelAnimationFrame(s.raf)
      s.raf = 0
      if (ro) ro.disconnect(); else window.removeEventListener('resize', resize)
      if (io) io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      if (mq && mq.removeEventListener) mq.removeEventListener('change', onMq)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function draw() {
    const s = st.current
    const { areas, variant, hqLabel, centreRef, rotationRef } = s.props
    const cv = canvasRef.current
    const d = s.data
    if (!cv || !d || !d.reg || !s.size) return
    const cx = cv.getContext('2d')
    if (!cx) return
    const now = performance.now()
    const t = s.reduced ? 0 : now - s.t0
    const DPR = s.dpr
    const S = s.size * DPR
    const R = S * (variant === 'mini' ? 0.38 : 0.36)
    const mini = variant === 'mini'
    const sel = mini ? -1 : s.sel
    const region = sel >= 0 ? areas[sel] : null

    /* where the globe faces */
    let target = region ? region.center : [-40, 25]
    if (!s.cur) s.cur = target.slice()
    if (!s.from) s.from = s.cur.slice()
    if (mini) {
      s.cur = [(-60 + t * 0.006) % 360, 22]
    } else {
      const u = s.reduced ? 1 : ease((now - s.selT) / 1400)
      s.cur = [lerpLon(s.from[0], target[0], u), s.from[1] + (target[1] - s.from[1]) * u]
    }
    const l0 = (s.cur[0] + (mini ? 0 : Math.sin(t / 2600) * 7)) * RAD
    const p0 = (s.cur[1] * (mini ? 1 : 0.75) + (mini ? 0 : Math.cos(t / 3100) * 3)) * RAD
    const sp0 = Math.sin(p0)
    const cp0 = Math.cos(p0)
    const proj = (lon, lat, r) => {
      const l = lon * RAD - l0
      const p = lat * RAD
      const cp = Math.cos(p)
      const z = sp0 * Math.sin(p) + cp0 * cp * Math.cos(l)
      return [cp * Math.sin(l) * r, -(cp0 * Math.sin(p) - sp0 * cp * Math.cos(l)) * r, z]
    }

    if (centreRef && centreRef.current) {
      const la = s.cur[1]
      const lo = ((((s.cur[0] + 180) % 360) + 360) % 360) - 180
      centreRef.current.textContent = Math.abs(la).toFixed(1) + '°' + (la >= 0 ? 'N' : 'S') + ' ' + Math.abs(lo).toFixed(1) + '°' + (lo >= 0 ? 'E' : 'W')
    }
    if (rotationRef && rotationRef.current) {
      rotationRef.current.textContent = (((l0 / RAD) % 360 + 360) % 360).toFixed(1).padStart(5, '0') + '°'
    }

    cx.setTransform(1, 0, 0, 1, 0, 0)
    cx.clearRect(0, 0, S, S)
    cx.translate(S / 2, S / 2)

    /* glow under the globe */
    let g = cx.createRadialGradient(0, 0, 0, 0, 0, R * 1.05)
    g.addColorStop(0, 'rgba(0,232,255,.28)')
    g.addColorStop(1, 'rgba(0,232,255,0)')
    cx.save(); cx.translate(0, R * 1.2); cx.scale(1, 0.15); cx.fillStyle = g
    cx.beginPath(); cx.arc(0, 0, R * 1.05, 0, 7); cx.fill(); cx.restore()

    /* orbit ring — back half */
    const oa = -14 * RAD
    const orx = R * 1.34
    const ory = R * 0.34
    cx.save(); cx.rotate(oa); cx.strokeStyle = 'rgba(0,232,255,.16)'; cx.lineWidth = DPR
    cx.setLineDash([3 * DPR, 6 * DPR]); cx.beginPath(); cx.ellipse(0, 0, orx, ory, 0, Math.PI, 2 * Math.PI); cx.stroke()
    cx.setLineDash([]); cx.restore()

    /* dots: far side first (faint, seen through the globe) */
    const front = { plain: [], served: [], sel: [] }
    const back = []
    for (let i = 0; i < d.n; i++) {
      const l = d.lon[i] - l0
      const cl = Math.cos(l)
      const z = sp0 * d.sinLat[i] + cp0 * d.cosLat[i] * cl
      const x = d.cosLat[i] * Math.sin(l) * R
      const y = -(cp0 * d.sinLat[i] - sp0 * d.cosLat[i] * cl) * R
      const r = d.reg[i]
      if (z > 0) (r === sel && sel >= 0 ? front.sel : r >= 0 ? front.served : front.plain).push(x, y, z)
      else back.push(x, y, r)
    }
    const q = DPR * 0.7
    for (let i = 0; i < back.length; i += 3) {
      cx.fillStyle = back[i + 2] >= 0 ? 'rgba(0,232,255,.16)' : 'rgba(80,150,190,.08)'
      cx.fillRect(back[i] - q, back[i + 1] - q, q * 2, q * 2)
    }

    /* the sphere */
    g = cx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.05, 0, 0, R)
    g.addColorStop(0, 'rgba(14,100,135,.55)')
    g.addColorStop(0.55, 'rgba(3,36,58,.6)')
    g.addColorStop(1, 'rgba(1,8,18,.92)')
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fill()

    /* latitude / longitude lines */
    cx.strokeStyle = 'rgba(0,232,255,.10)'; cx.lineWidth = DPR * 0.8
    const line = (pts) => {
      cx.beginPath(); let on = false
      for (const [lo, la] of pts) { const P = proj(lo, la, R); if (P[2] > 0) { if (on) cx.lineTo(P[0], P[1]); else cx.moveTo(P[0], P[1]); on = true } else on = false }
      cx.stroke()
    }
    for (let la = -60; la <= 60; la += 30) { const pts = []; for (let lo = -180; lo <= 180; lo += 4) pts.push([lo, la]); line(pts) }
    for (let lo = -180; lo < 180; lo += 30) { const pts = []; for (let la = -90; la <= 90; la += 4) pts.push([lo, la]); line(pts) }

    const dots = (arr, color, r) => {
      cx.fillStyle = color; cx.beginPath()
      for (let i = 0; i < arr.length; i += 3) { const s2 = r * (0.6 + 0.4 * arr[i + 2]); cx.moveTo(arr[i] + s2, arr[i + 1]); cx.arc(arr[i], arr[i + 1], s2, 0, 7) }
      cx.fill()
    }
    dots(front.plain, 'rgba(110,170,200,.34)', DPR * 1.35)
    dots(front.served, 'rgba(0,232,255,.25)', DPR * 3.2)
    dots(front.served, '#00e8ff', DPR * 1.6)
    if (front.sel.length) {
      const pu = 0.5 + 0.5 * Math.sin(t / 300)
      dots(front.sel, 'rgba(200,255,255,' + (0.18 + 0.12 * pu) + ')', DPR * 4)
      dots(front.sel, '#effeff', DPR * 1.8)
    }

    /* small served places with no dots of their own (Monaco, Bermuda…) */
    cx.fillStyle = '#00e8ff'
    areas.forEach((r, ri) => {
      if (ri === sel) return
      r.places.forEach((p) => {
        const c = p.at || d.centers[p.iso]
        if (!c) return
        const P = proj(c[0], c[1], R)
        if (P[2] > 0) { cx.beginPath(); cx.arc(P[0], P[1], DPR * 1.8, 0, 7); cx.fill() }
      })
    })

    /* radar sweep */
    if (!s.reduced) {
      cx.save(); cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.clip()
      const ang = (t / 2200) % (2 * Math.PI)
      if (cx.createConicGradient) {
        const cg = cx.createConicGradient(ang, 0, 0)
        cg.addColorStop(0, 'rgba(0,232,255,.22)'); cg.addColorStop(0.08, 'rgba(0,232,255,0)'); cg.addColorStop(1, 'rgba(0,232,255,0)')
        cx.fillStyle = cg; cx.fillRect(-R, -R, 2 * R, 2 * R)
      }
      cx.strokeStyle = 'rgba(0,232,255,.5)'; cx.lineWidth = DPR
      cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(ang) * R, Math.sin(ang) * R); cx.stroke()
      cx.restore()
    }

    /* arcs from Toronto */
    const targets = mini
      ? areas.map((r) => ({ c: r.center, ring: false }))
      : region ? region.places.map((p) => ({ c: p.at || d.centers[p.iso], ring: true })) : []
    const since = s.reduced ? 1e9 : (mini ? t : now - s.selT)
    targets.forEach((tg, k) => {
      const c2 = tg.c
      if (!c2) return
      const dr = s.reduced ? 1 : ease((since - 300 - k * 90) / 900)
      if (dr <= 0) return
      const steps = 36
      const pts = []
      const liftOf = (qq, j) => 1 + Math.min(0.22, qq[2] * 0.35) * Math.sin(Math.PI * j)
      for (let j = 0; j <= steps * dr; j++) { const qq = slerp(HQ, c2, j / steps); pts.push(proj(qq[0], qq[1], R * liftOf(qq, j / steps))) }
      cx.lineWidth = DPR * 1.2; cx.strokeStyle = 'rgba(190,250,255,.55)'
      cx.beginPath()
      let prev = null
      for (const P of pts) {
        if (prev && P[2] > -0.05 && prev[2] > -0.05) { cx.moveTo(prev[0], prev[1]); cx.lineTo(P[0], P[1]) }
        prev = P
      }
      cx.stroke()
      if (dr >= 1 && !s.reduced) {
        const ph = ((t + k * 400) / 1600) % 1
        const qq = slerp(HQ, c2, ph)
        const P = proj(qq[0], qq[1], R * liftOf(qq, ph))
        if (P[2] > 0) {
          cx.fillStyle = 'rgba(0,232,255,.25)'; cx.beginPath(); cx.arc(P[0], P[1], DPR * 6, 0, 7); cx.fill()
          cx.fillStyle = 'rgba(255,255,255,.95)'; cx.beginPath(); cx.arc(P[0], P[1], DPR * 2, 0, 7); cx.fill()
        }
      }
      if (tg.ring && dr > 0.9) {
        const E = proj(c2[0], c2[1], R)
        if (E[2] > 0) {
          const ph = s.reduced ? 0.35 : ((t / 1000) + k * 0.13) % 1
          cx.strokeStyle = 'rgba(255,255,255,' + (1 - ph) + ')'; cx.lineWidth = DPR
          cx.beginPath(); cx.arc(E[0], E[1], DPR * (3 + ph * 12), 0, 7); cx.stroke()
          cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(E[0], E[1], DPR * 1.8, 0, 7); cx.fill()
        }
      }
    })

    /* Toronto beacon */
    const hq = proj(HQ[0], HQ[1], R)
    if (hq[2] > 0) {
      const ph = s.reduced ? 0.3 : (t / 1400) % 1
      cx.strokeStyle = 'rgba(255,255,255,' + (0.9 - ph * 0.9) + ')'; cx.lineWidth = DPR * 1.4
      cx.beginPath(); cx.arc(hq[0], hq[1], DPR * (5 + ph * 20), 0, 7); cx.stroke()
      cx.fillStyle = '#fff'; cx.shadowColor = '#00e8ff'; cx.shadowBlur = 12 * DPR
      cx.beginPath(); cx.arc(hq[0], hq[1], DPR * 4, 0, 7); cx.fill(); cx.shadowBlur = 0
      if (hqLabel) {
        cx.font = (10 * DPR) + "px 'Share Tech Mono', monospace"; cx.fillStyle = 'rgba(255,255,255,.9)'
        cx.fillText(hqLabel, hq[0] + 9 * DPR, hq[1] - 8 * DPR)
      }
    }

    /* atmosphere, rim and shine */
    g = cx.createRadialGradient(0, 0, R * 0.95, 0, 0, R * 1.12)
    g.addColorStop(0, 'rgba(0,232,255,0)'); g.addColorStop(0.35, 'rgba(0,232,255,.28)'); g.addColorStop(1, 'rgba(0,232,255,0)')
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, R * 1.12, 0, 7); cx.fill()
    cx.strokeStyle = 'rgba(0,232,255,.8)'; cx.lineWidth = DPR * 1.3; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.stroke()
    g = cx.createRadialGradient(-R * 0.4, -R * 0.45, 0, -R * 0.4, -R * 0.45, R * 0.6)
    g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)')
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fill()

    /* orbit ring — front half, with a satellite */
    cx.save(); cx.rotate(oa); cx.strokeStyle = 'rgba(0,232,255,.55)'; cx.lineWidth = DPR * 1.2
    cx.beginPath(); cx.ellipse(0, 0, orx, ory, 0, 0, Math.PI); cx.stroke()
    const sa = s.reduced ? 0.6 : (t / 4200) % (2 * Math.PI)
    const sx = Math.cos(sa) * orx
    const sy = Math.sin(sa) * ory
    if (Math.sin(sa) > 0 || Math.hypot(sx, sy) > R) {
      cx.fillStyle = '#fff'; cx.shadowColor = '#00e8ff'; cx.shadowBlur = 10 * DPR
      cx.beginPath(); cx.arc(sx, sy, DPR * 3, 0, 7); cx.fill(); cx.shadowBlur = 0
    }
    cx.restore()

    /* outer tick ring */
    if (!mini) {
      cx.save(); cx.rotate(-t / 9000); cx.strokeStyle = 'rgba(0,232,255,.35)'; cx.lineWidth = DPR
      cx.beginPath()
      for (let k = 0; k < 72; k++) {
        const a = k * 5 * RAD
        const r1 = R * 1.2
        const r2 = R * (k % 6 ? 1.225 : 1.25)
        cx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); cx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2)
      }
      cx.stroke()
      cx.setLineDash([R * 0.4, R * 0.25]); cx.beginPath(); cx.arc(0, 0, R * 1.29, 0, 7); cx.stroke(); cx.setLineDash([])
      cx.restore()
    }
  }

  return <canvas ref={canvasRef} className={className} role="img" aria-label={ariaLabel} />
}
