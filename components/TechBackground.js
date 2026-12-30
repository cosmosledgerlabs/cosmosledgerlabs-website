/* components/TechBackground.js (added 2026-12-12, robotic version and
   AI / Matrix version 2026-12-13)
   The moving technology layer on every page (added once, in pages/_app.js):

     • CODE RAIN (behind everything): thin columns of falling code
       characters in the Matrix style, stronger at the sides of the
       screen and faint behind the text in the middle
     • PARTICLES: small specks of light drifting upward at different
       depths; they shift slightly as you scroll and move the mouse
     • DATA FLOOR: a glowing perspective grid in the lower part of the
       screen, its lines flowing toward you, with a light along the horizon

     • MACHINE GRID (behind everything): a fine grid with small bright
       "bots" that travel along the grid lines and turn at right angles,
       leaving short light trails — like signals on a machine's circuit bus
     • ROBOT VISION (on top, never clickable): a targeting reticle moves
       around the screen by itself with a servo motion, locks onto a
       heading, picture, card or button, draws corner brackets around it,
       sweeps a scan line over it and shows a short readout
       ("TARGET LOCK // H2 · 0x3F1A"), then moves on
     • ROBOT EYE (bottom-left, computers only): a mechanical optic whose
       iris turns to follow the reticle and glows when it locks on
     • a thin glowing bar along the top of the window shows how far down
       the page you have scrolled

   Runs at 30 frames a second, pauses while the tab is hidden. With
   "reduce motion" turned on only the still grid is drawn. */

import { useEffect, useRef } from 'react'

const TARGETS = 'main h1, main h2, main h3, main img, main video, main canvas, main button, main a[class], main table, main form, .steel-card, main [class*="card" i], main [class*="panel" i]'
const hex4 = () => '0x' + Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0')

export default function TechBackground() {
  const gridRef = useRef(null)
  const visRef = useRef(null)
  const barRef = useRef(null)
  const eyeRef = useRef(null)

  useEffect(() => {
    const gcv = gridRef.current
    const vcv = visRef.current
    if (!gcv || !vcv) return undefined
    const g = gcv.getContext('2d')
    const v = vcv.getContext('2d')
    if (!g || !v) return undefined
    let reduced = false
    try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) {}
    let fine = false
    try { fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches } catch (e) {}

    const CELL = 56
    let W = 0
    let H = 0
    let DPR = 1
    let raf = 0
    let last = 0
    let bots = []
    let drops = []
    let parts = []
    let scrollY = 0
    const mouseP = { x: 0.5, y: 0.5 }
    const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789ABCDEF<>{}[]=+*#$%'
    const COLW = 22
    const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
    const newDrop = (top) => {
      const cols = Math.ceil(W / COLW)
      const len = 10 + Math.floor(Math.random() * 16)
      return {
        x: Math.floor(Math.random() * cols) * COLW + 4,
        y: top ? -Math.random() * H : -len * 16,
        speed: 40 + Math.random() * 70,
        len,
        chars: Array.from({ length: len }, glyph),
      }
    }

    /* ---------- machine grid ---------- */
    const newBot = () => {
      const cols = Math.ceil(W / CELL)
      const rows = Math.ceil(H / CELL)
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      const d = dirs[Math.floor(Math.random() * 4)]
      return {
        x: Math.floor(Math.random() * cols) * CELL,
        y: Math.floor(Math.random() * rows) * CELL,
        dx: d[0], dy: d[1],
        speed: 40 + Math.random() * 45,          /* 2026-12-14: slower (was 70–160) */
        trail: [],
        life: 4 + Math.random() * 6,
      }
    }
    const size = () => {
      DPR = Math.min(1.5, window.devicePixelRatio || 1)
      W = window.innerWidth
      H = window.innerHeight
      for (const c of [gcv, vcv]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR) }
      /* 2026-12-14 (later): no moving bots, code rain or drifting specks —
         the background behind the content stays still */
      const n = 0
      bots = Array.from({ length: n }, newBot)
      /* fewer drops and particles on small screens */
      const small = W < 768
      drops = []
      parts = Array.from({ length: 0 }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        z: 0.2 + Math.random() * 0.8, vy: 6 + Math.random() * 16, tw: Math.random() * 6.28,
      }))
      drawGrid(0)
    }
    function drawGrid(dt) {
      g.setTransform(DPR, 0, 0, DPR, 0, 0)
      g.clearRect(0, 0, W, H)
      /* grid lines and joints */
      g.strokeStyle = 'rgba(0,190,240,.055)'
      g.lineWidth = 1
      g.beginPath()
      for (let x = 0; x <= W; x += CELL) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H) }
      for (let y = 0; y <= H; y += CELL) { g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5) }
      g.stroke()
      g.fillStyle = 'rgba(0,210,255,.16)'
      for (let x = 0; x <= W; x += CELL * 2) for (let y = 0; y <= H; y += CELL * 2) g.fillRect(x - 1, y - 1, 2, 2)
      /* data floor: perspective grid flowing toward the viewer */
      {
        const hy = H * 0.64
        const vx = W / 2
        const flow = 0   /* 2026-12-14 (later): the floor lines stay still */
        const hg = g.createLinearGradient(0, hy - 40, 0, hy + 40)
        hg.addColorStop(0, 'rgba(0,200,255,0)'); hg.addColorStop(0.5, 'rgba(0,200,255,.07)'); hg.addColorStop(1, 'rgba(0,200,255,0)')
        g.fillStyle = hg; g.fillRect(0, hy - 40, W, 80)
        g.strokeStyle = 'rgba(0,220,255,.2)'; g.lineWidth = 1
        g.beginPath(); g.moveTo(0, hy + 0.5); g.lineTo(W, hy + 0.5); g.stroke()
        for (let i = -14; i <= 14; i++) {
          const x = vx + i * W * 0.09
          const lg = g.createLinearGradient(0, hy, 0, H)
          lg.addColorStop(0, 'rgba(0,200,255,0)'); lg.addColorStop(1, 'rgba(0,200,255,.13)')
          g.strokeStyle = lg
          g.beginPath(); g.moveTo(vx + i * 6, hy); g.lineTo(vx + (x - vx) * 3, H); g.stroke()
        }
        for (let k = 0; k < 12; k++) {
          const u = ((k + flow) % 12) / 12
          const y = hy + (H - hy) * Math.pow(u, 2.4)
          g.strokeStyle = 'rgba(0,200,255,' + (0.14 * u).toFixed(3) + ')'
          g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke()
        }
      }

      if (reduced) return

      /* code rain: brighter at the sides, faint behind the middle */
      g.font = "14px 'Share Tech Mono', monospace"
      g.textBaseline = 'top'
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i]
        d.y += d.speed * dt
        if (Math.random() < 0.06) d.chars[Math.floor(Math.random() * d.len)] = glyph()
        const cx = d.x / W
        const side = cx < 0.22 || cx > 0.78 ? 1 : 0.35
        for (let k = 0; k < d.len; k++) {
          const yy = d.y - k * 16
          if (yy < -16 || yy > H) continue
          const a = (k === 0 ? 0.9 : 0.42 * (1 - k / d.len)) * side
          g.fillStyle = k === 0 ? 'rgba(220,255,250,' + a.toFixed(3) + ')' : 'rgba(0,230,200,' + a.toFixed(3) + ')'
          g.fillText(d.chars[k], d.x, yy)
        }
        if (d.y - d.len * 16 > H) drops[i] = newDrop(false)
      }

      /* particles with depth: they drift up and shift with scroll and mouse */
      g.globalCompositeOperation = 'lighter'
      for (const p of parts) {
        p.y -= p.vy * p.z * dt
        p.tw += dt * 2
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W }
        const px = p.x + (mouseP.x - 0.5) * 30 * p.z
        const py = ((p.y - scrollY * 0.15 * p.z) % (H + 20) + H + 20) % (H + 20) - 10 + (mouseP.y - 0.5) * 20 * p.z
        const a = (0.25 + 0.35 * Math.sin(p.tw) ** 2) * p.z
        const r = 0.6 + p.z * 1.6
        g.fillStyle = 'rgba(160,245,255,' + a.toFixed(3) + ')'
        g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill()
      }
      g.globalCompositeOperation = 'source-over'

      /* bots running along the lines */
      g.globalCompositeOperation = 'lighter'
      for (let i = 0; i < bots.length; i++) {
        const b = bots[i]
        const step = b.speed * dt
        const before = [b.x, b.y]
        b.x += b.dx * step; b.y += b.dy * step
        /* at a joint, sometimes turn 90 degrees */
        const gx = Math.round(b.x / CELL) * CELL
        const gy = Math.round(b.y / CELL) * CELL
        const crossed = (b.dx && Math.sign(before[0] - gx) !== Math.sign(b.x - gx)) || (b.dy && Math.sign(before[1] - gy) !== Math.sign(b.y - gy))
        if (crossed && Math.random() < 0.35) {
          b.x = gx; b.y = gy
          const turn = Math.random() < 0.5 ? 1 : -1
          const ndx = b.dy ? turn : 0
          const ndy = b.dx ? turn : 0
          b.dx = ndx; b.dy = ndy
          b.trail.push([gx, gy])
        }
        b.trail.push([b.x, b.y])
        if (b.trail.length > 26) b.trail.shift()
        b.life -= dt
        if (b.life <= 0 || b.x < -CELL || b.x > W + CELL || b.y < -CELL || b.y > H + CELL) { bots[i] = newBot(); continue }
        for (let k = 1; k < b.trail.length; k++) {
          const a = b.trail[k - 1]
          const c = b.trail[k]
          g.strokeStyle = 'rgba(0,232,255,' + (0.32 * k / b.trail.length).toFixed(3) + ')'
          g.lineWidth = 1.6
          g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke()
        }
        const fade = Math.min(1, b.life)
        g.fillStyle = 'rgba(220,255,255,' + (0.9 * fade).toFixed(3) + ')'
        g.fillRect(b.x - 2, b.y - 2, 4, 4)
        g.fillStyle = 'rgba(0,232,255,' + (0.25 * fade).toFixed(3) + ')'
        g.fillRect(b.x - 5, b.y - 5, 10, 10)
      }
      g.globalCompositeOperation = 'source-over'
    }

    /* ---------- robot vision ---------- */
    const R = {
      x: 0, y: 0, w: 60, h: 60,          // current box
      fx: 0, fy: 0, fw: 60, fh: 60,      // box it moves from
      tx: 0, ty: 0, tw: 60, th: 60,      // target box
      t0: 0, phase: 'idle', label: '', code: '', el: null, next: 0,
    }
    const ease = (u) => { /* servo: quick move with a small overshoot */
      const c1 = 1.4; const c3 = c1 + 1
      return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2)
    }
    const pickTarget = () => {
      const list = Array.from(document.querySelectorAll(TARGETS)).filter((el) => {
        if (el === R.el) return false
        if (el.closest('header, nav, footer, [data-promo-bar], [data-no-tx]')) return false
        const r = el.getBoundingClientRect()
        return r.width > 40 && r.height > 18 && r.top > 110 && r.bottom < H - 20 && r.left >= 0 && r.right <= W && r.width < W * 0.95 && r.height < H * 0.7
      })
      if (!list.length) return null
      return list[Math.floor(Math.random() * list.length)]
    }
    const labelFor = (el) => {
      const tag = el.tagName
      if (/^H[1-3]$/.test(tag)) return tag
      if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS') return 'VISUAL'
      if (tag === 'BUTTON' || tag === 'A') return 'CONTROL'
      if (tag === 'TABLE') return 'DATA'
      if (tag === 'FORM') return 'INPUT'
      return 'MODULE'
    }

    function drawVision(t) {
      v.setTransform(DPR, 0, 0, DPR, 0, 0)
      v.clearRect(0, 0, W, H)
      if (reduced) return

      /* state machine: move → lock → scan → hold → move … */
      if (R.phase === 'idle' && t > R.next) {
        const el = pickTarget()
        if (el) {
          const r = el.getBoundingClientRect()
          R.el = el
          R.fx = R.x || r.left; R.fy = R.y || r.top; R.fw = R.w; R.fh = R.h
          R.tx = r.left - 8; R.ty = r.top - 8; R.tw = r.width + 16; R.th = r.height + 16
          R.label = labelFor(el); R.code = hex4()
          R.phase = 'move'; R.t0 = t
        } else R.next = t + 1500
      }
      if (R.el && R.phase !== 'idle') {
        /* follow the element if the page scrolls */
        const r = R.el.getBoundingClientRect()
        R.tx = r.left - 8; R.ty = r.top - 8; R.tw = r.width + 16; R.th = r.height + 16
        if (r.bottom < 90 || r.top > H) { R.phase = 'idle'; R.el = null; R.next = t + 600 }
      }
      let lockAmt = 0
      if (R.phase === 'move') {
        const u = Math.min(1, (t - R.t0) / 750)
        const e = ease(u)
        R.x = R.fx + (R.tx - R.fx) * e; R.y = R.fy + (R.ty - R.fy) * e
        R.w = R.fw + (R.tw - R.fw) * e; R.h = R.fh + (R.th - R.fh) * e
        if (u >= 1) { R.phase = 'lock'; R.t0 = t }
      } else if (R.phase === 'lock' || R.phase === 'scan' || R.phase === 'hold') {
        R.x = R.tx; R.y = R.ty; R.w = R.tw; R.h = R.th
        const age = t - R.t0
        lockAmt = Math.min(1, age / 220)
        if (R.phase === 'lock' && age > 260) { R.phase = 'scan'; R.t0 = t }
        else if (R.phase === 'scan' && age > 900) { R.phase = 'hold'; R.t0 = t }
        else if (R.phase === 'hold' && age > 1300) { R.phase = 'idle'; R.next = t + 500 }
      }
      if (!R.el && R.phase === 'idle') { updateEye(t, null, 0); return }

      const x = R.x; const y = R.y; const w = R.w; const h = R.h
      const locked = R.phase !== 'move'
      const col = locked ? 'rgba(0,232,255,.95)' : 'rgba(0,232,255,.6)'

      /* crosshair lines reaching to the edges while moving */
      const cxm = x + w / 2
      const cym = y + h / 2
      if (!locked) {
        v.strokeStyle = 'rgba(0,232,255,.18)'; v.lineWidth = 1; v.setLineDash([4, 6])
        v.beginPath(); v.moveTo(0, cym); v.lineTo(W, cym); v.moveTo(cxm, 0); v.lineTo(cxm, H); v.stroke(); v.setLineDash([])
      }

      /* corner brackets */
      const L = Math.max(10, Math.min(26, Math.min(w, h) * 0.25))
      v.strokeStyle = col; v.lineWidth = 2
      v.shadowColor = '#00e8ff'; v.shadowBlur = locked ? 10 : 4
      v.beginPath()
      v.moveTo(x, y + L); v.lineTo(x, y); v.lineTo(x + L, y)
      v.moveTo(x + w - L, y); v.lineTo(x + w, y); v.lineTo(x + w, y + L)
      v.moveTo(x + w, y + h - L); v.lineTo(x + w, y + h); v.lineTo(x + w - L, y + h)
      v.moveTo(x + L, y + h); v.lineTo(x, y + h); v.lineTo(x, y + h - L)
      v.stroke(); v.shadowBlur = 0

      /* centre reticle */
      v.lineWidth = 1.2; v.strokeStyle = col
      const rr = locked ? 7 : 11
      v.beginPath(); v.arc(cxm, cym, rr, 0, Math.PI * 2); v.stroke()
      v.beginPath(); v.moveTo(cxm - rr - 6, cym); v.lineTo(cxm - rr + 2, cym); v.moveTo(cxm + rr - 2, cym); v.lineTo(cxm + rr + 6, cym)
      v.moveTo(cxm, cym - rr - 6); v.lineTo(cxm, cym - rr + 2); v.moveTo(cxm, cym + rr - 2); v.lineTo(cxm, cym + rr + 6); v.stroke()

      if (locked) {
        /* flash on lock */
        if (R.phase === 'lock') {
          v.fillStyle = 'rgba(0,232,255,' + (0.12 * (1 - lockAmt)).toFixed(3) + ')'
          v.fillRect(x, y, w, h)
        }
        /* scan line sweeping down */
        if (R.phase === 'scan') {
          const u = (t - R.t0) / 900
          const sy = y + h * u
          const lg = v.createLinearGradient(0, sy - 24, 0, sy)
          lg.addColorStop(0, 'rgba(0,232,255,0)'); lg.addColorStop(1, 'rgba(0,232,255,.22)')
          v.fillStyle = lg; v.fillRect(x, sy - 24, w, 24)
          v.strokeStyle = 'rgba(190,250,255,.9)'; v.lineWidth = 1.2
          v.beginPath(); v.moveTo(x, sy); v.lineTo(x + w, sy); v.stroke()
        }
        /* readout tag */
        const typed = Math.min(1, (t - R.t0) / 400 + (R.phase !== 'lock' ? 1 : 0))
        const text = 'TARGET LOCK // ' + R.label + ' · ' + R.code
        const shown = text.slice(0, Math.max(1, Math.floor(text.length * typed)))
        v.font = "10px 'Share Tech Mono', monospace"
        const tw = v.measureText(text).width + 16
        let lx = x
        let ly = y - 22
        if (ly < 100) ly = y + h + 6
        if (lx + tw > W - 6) lx = W - tw - 6
        v.fillStyle = 'rgba(1,10,22,.88)'; v.fillRect(lx, ly, tw, 16)
        v.strokeStyle = 'rgba(0,232,255,.7)'; v.lineWidth = 1; v.strokeRect(lx + 0.5, ly + 0.5, tw - 1, 15)
        v.fillStyle = '#bff8ff'; v.fillText(shown, lx + 8, ly + 11.5)
        /* size readout at the bottom-right corner */
        if (R.phase === 'hold') {
          v.fillStyle = 'rgba(127,212,230,.85)'
          const sz = Math.round(w - 16) + '×' + Math.round(h - 16)
          v.fillText(sz, x + w - v.measureText(sz).width, y + h + 14 > H ? y + h - 4 : y + h + 14)
        }
      }
      updateEye(t, [cxm, cym], locked ? 1 : 0)

      /* thin beam from the robot eye to the target */
      if (fine && eyeRef.current && locked) {
        const ex = 46; const ey = H - 46
        const lg = v.createLinearGradient(ex, ey, cxm, cym)
        lg.addColorStop(0, 'rgba(0,232,255,.35)'); lg.addColorStop(1, 'rgba(0,232,255,0)')
        v.strokeStyle = lg; v.lineWidth = 1; v.setLineDash([2, 5])
        v.beginPath(); v.moveTo(ex, ey); v.lineTo(cxm, cym); v.stroke(); v.setLineDash([])
      }
    }

    function updateEye(t, target, lock) {
      const eye = eyeRef.current
      if (!eye) return
      let ang = 0
      let dist = 0
      if (target) {
        const ex = 46; const ey = H - 46
        ang = Math.atan2(target[1] - ey, target[0] - ex)
        dist = Math.min(1, Math.hypot(target[0] - ex, target[1] - ey) / 600)
      }
      eye.style.setProperty('--px', (Math.cos(ang) * 7 * dist).toFixed(2) + 'px')
      eye.style.setProperty('--py', (Math.sin(ang) * 7 * dist).toFixed(2) + 'px')
      eye.style.setProperty('--spin', ((t / 30) % 360).toFixed(1) + 'deg')
      eye.dataset.lock = lock ? '1' : '0'
    }

    /* ---------- loop ---------- */
    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      if (t - last < 33) return
      const dt = last ? Math.min(0.1, (t - last) / 1000) : 0
      last = t
      drawGrid(dt)
      drawVision(t)
    }
    const start = () => { if (!raf && !reduced && !document.hidden) { last = 0; raf = requestAnimationFrame(loop) } }
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0 }
    const onVis = () => { if (document.hidden) stop(); else start() }

    /* scroll progress bar */
    const bar = barRef.current
    const onScroll = () => {
      scrollY = window.scrollY
      if (!bar) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      const u = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      bar.style.transform = 'scaleX(' + u.toFixed(4) + ')'
    }

    const onPointer = (e) => { mouseP.x = e.clientX / (W || 1); mouseP.y = e.clientY / (H || 1) }
    if (fine) window.addEventListener('pointermove', onPointer, { passive: true })
    size()
    start()
    onScroll()
    window.addEventListener('resize', size)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVis)
    return () => {
      stop()
      window.removeEventListener('resize', size)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVis)
      if (fine) window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <>
      <canvas ref={gridRef} className="tx-bg" aria-hidden="true" />
      <canvas ref={visRef} className="tx-vision" aria-hidden="true" />
      <div ref={eyeRef} className="tx-eye" aria-hidden="true">
        <span className="tx-eye-ring" />
        <span className="tx-eye-blades" />
        <span className="tx-eye-iris"><i /></span>
        <span className="tx-eye-label">STARVELLE // OPTIC</span>
      </div>
      <div className="tx-progress" aria-hidden="true"><i ref={barRef} /></div>
    </>
  )
}
