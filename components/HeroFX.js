import { useEffect, useRef } from 'react'

/* 2026-12-14: the live effects drawn over the home page hero picture
   (public/hero/hero-home-v3.*). Everything is drawn in the picture's own
   1280 × 720 coordinates, then mapped onto the screen the same way the
   picture is fitted (object-fit: cover + its object-position), so the
   effects stay on the right tracks at every screen size, phones included.

   What moves:
     • the glowing core breathes — only on the circuit tracks, so the
       light keeps the picture's own shape (masked with
       public/hero/hero-home-v3-traces.webp; no round light waves)
     • a scanning beam sweeps across the board every few seconds,
       lighting up the tracks it crosses
     • light pulses race along the lit tracks; small lights twinkle
     • data packets run down the neon lines at the top left
     • pulses climb the four vertical lines at the bottom left and ping
       their end rings
     • fine dust drifts over the board

   Light on the page: at most 30 frames a second, paused when the hero is
   off screen or the tab is hidden; with "reduce motion" one still frame
   is drawn and nothing moves. */

const W = 1280
const H = 720
const CORE = [975, 340]

/* lit tracks on the board: [x0, y0, x1, y1] */
const LINES = [[847, 473, 982, 583], [878, 494, 983, 579], [850, 474, 942, 549], [926, 524, 1007, 587], [1054, 588, 1131, 634], [1173, 396, 1259, 397], [1033, 586, 1099, 634], [1106, 590, 1174, 633], [1134, 359, 1198, 311], [869, 553, 921, 610], [842, 478, 899, 528], [920, 515, 981, 560], [902, 497, 963, 538], [1091, 578, 1153, 614], [1196, 409, 1267, 411], [1028, 567, 1088, 601], [1082, 607, 1135, 640], [931, 581, 975, 624], [1173, 366, 1217, 325], [898, 569, 935, 609], [1070, 574, 1113, 606], [1185, 588, 1227, 613], [987, 517, 1028, 541]]
/* small lights */
const LEDS = [[1061, 107], [1107, 117], [1216, 181], [966, 189], [1218, 223], [1251, 251], [878, 254], [933, 289], [1040, 294], [1183, 306], [990, 310], [961, 318], [981, 342], [960, 344], [1000, 348], [872, 350], [934, 353], [1140, 356], [956, 361], [1029, 365], [1078, 365], [979, 368], [1010, 375], [935, 391], [1196, 397], [927, 416], [856, 421], [1002, 429], [871, 431], [1224, 449], [981, 480], [881, 489], [957, 493], [1052, 499], [930, 518], [1004, 523], [945, 530], [939, 546], [968, 570], [983, 571], [889, 580], [1002, 584], [1039, 587], [937, 589], [1139, 592], [1220, 592], [1123, 597], [1100, 598], [919, 606], [1064, 606], [1164, 609], [962, 612], [1149, 616]]
/* neon lines, top left: down the diagonal from the top edge, then right */
const NEON = [23.5, 34.5, 45.5, 56.5, 67.5, 78.5, 89.5, 100.5].map((y, i) => {
  const ex = 470 - i * 8
  return [[ex - y, 0], [ex, y], [720, y]]
})
/* vertical lines, bottom left: [x, y of the ring at the top] */
const RISERS = [[16, 559], [27, 532], [38, 504], [49, 476]]

function rand(seed) {
  let s = seed
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

function polyLen(p) {
  let l = 0
  for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
  return l
}
function polyAt(p, d) {
  for (let i = 1; i < p.length; i++) {
    const sl = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
    if (d <= sl) { const u = d / sl; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u] }
    d -= sl
  }
  return p[p.length - 1]
}

export default function HeroFX({ className, maskSrc = '/hero/hero-home-v3-traces.webp' }) {
  const ref = useRef(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return undefined
    const cx = cv.getContext('2d')
    if (!cx) return undefined
    const img = cv.parentElement && cv.parentElement.querySelector('img')
    const off = document.createElement('canvas')
    const ox = off.getContext('2d')
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    /* 2026-12-20: lighter inside WeChat's built-in browser (sharp enough, smoother) */
    const wx = /MicroMessenger/i.test(navigator.userAgent || '')

    const R = rand(7)
    const comets = LINES.map((l) => ({ l, len: Math.hypot(l[2] - l[0], l[3] - l[1]), sp: 130 + R() * 170, ph: R() * 4000 }))
    const neon = NEON.map((p, i) => ({ p, len: polyLen(p), sp: 150 + R() * 90, ph: i * 0.37 + R() * 2 }))
    const dust = Array.from({ length: 46 }, () => ({ x: 480 + R() * 800, y: R() * H, r: 0.6 + R() * 1.4, vx: -4 - R() * 10, vy: -3 + R() * 6, ph: R() * 7 }))

    let mask = null
    const mi = new Image()
    mi.decoding = 'async'
    mi.onload = () => { mask = mi; if (reduce) draw(performance.now()) }
    mi.src = maskSrc

    /* picture → screen mapping (same as object-fit: cover) */
    let k = 1, tx = 0, ty = 0, DPR = 1
    function size() {
      const r = cv.getBoundingClientRect()
      if (!r.width || !r.height) return
      DPR = Math.min(wx ? 1.25 : 1.75, window.devicePixelRatio || 1)
      cv.width = Math.round(r.width * DPR)
      cv.height = Math.round(r.height * DPR)
      off.width = cv.width
      off.height = cv.height
      const s = Math.max(r.width / W, r.height / H)
      let px = 0.5, py = 0.5
      if (img) {
        const pos = (getComputedStyle(img).objectPosition || '50% 50%').split(' ')
        const pc = (v) => (v && v.endsWith('%') ? parseFloat(v) / 100 : 0.5)
        px = pc(pos[0]); py = pc(pos[1])
      }
      k = s * DPR
      tx = (r.width - W * s) * px * DPR
      ty = (r.height - H * s) * py * DPR
      if (reduce) draw(performance.now())
    }

    function glow(x, y, r, a, inner = 'rgba(255,255,255,') {
      const g = cx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, inner + a + ')')
      g.addColorStop(1, 'rgba(0,232,255,0)')
      cx.fillStyle = g
      cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill()
    }

    function streak(x0, y0, x1, y1, w, a) {
      const lg = cx.createLinearGradient(x0, y0, x1, y1)
      lg.addColorStop(0, 'rgba(0,232,255,0)')
      lg.addColorStop(1, 'rgba(225,255,255,' + a + ')')
      cx.strokeStyle = lg; cx.lineWidth = w; cx.lineCap = 'round'
      cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke()
    }

    function draw(now) {
      const t = now / 1000
      cx.setTransform(1, 0, 0, 1, 0, 0)
      cx.clearRect(0, 0, cv.width, cv.height)
      cx.setTransform(k, 0, 0, k, tx, ty)
      cx.globalCompositeOperation = 'lighter'

      /* 2026-12-14: no round rings or round glow — the core's light pulses
         only on the circuit tracks themselves (masked), so it keeps the
         picture's own shape */
      const pu = 0.5 + 0.5 * Math.sin(t * 1.9)
      let sp = 1
      if (mask) {
        ox.setTransform(1, 0, 0, 1, 0, 0)
        ox.globalCompositeOperation = 'source-over'
        ox.clearRect(0, 0, off.width, off.height)
        ox.setTransform(k, 0, 0, k, tx, ty)
        const g = ox.createRadialGradient(CORE[0], CORE[1], 0, CORE[0], CORE[1], 230)
        g.addColorStop(0, 'rgba(200,252,255,' + (0.25 + 0.35 * pu).toFixed(3) + ')')
        g.addColorStop(0.45, 'rgba(0,232,255,' + (0.08 + 0.14 * pu).toFixed(3) + ')')
        g.addColorStop(1, 'rgba(0,232,255,0)')
        ox.fillStyle = g
        ox.fillRect(CORE[0] - 230, CORE[1] - 230, 460, 460)
        sp = (t % 7.5) / 7.5
        if (sp < 0.55) {
          const sx = 430 + (sp / 0.55) * 920
          const lg = ox.createLinearGradient(sx - 90, 0, sx + 20, 0)
          lg.addColorStop(0, 'rgba(0,232,255,0)')
          lg.addColorStop(0.85, 'rgba(160,250,255,.9)')
          lg.addColorStop(1, 'rgba(255,255,255,0)')
          ox.fillStyle = lg
          ox.fillRect(sx - 90, 0, 110, H)
        }
        ox.globalCompositeOperation = 'destination-in'
        ox.drawImage(mask, 0, 0, W, H)
        cx.setTransform(1, 0, 0, 1, 0, 0)
        cx.drawImage(off, 0, 0)
        cx.setTransform(k, 0, 0, k, tx, ty)
        /* the beam's thin leading edge */
        if (sp < 0.55) {
          const sx = 430 + (sp / 0.55) * 920
          const eg = cx.createLinearGradient(0, 0, 0, H)
          eg.addColorStop(0, 'rgba(0,232,255,0)')
          eg.addColorStop(0.5, 'rgba(120,245,255,.35)')
          eg.addColorStop(1, 'rgba(0,232,255,0)')
          cx.fillStyle = eg
          cx.fillRect(sx + 18, 0, 1.5, H)
        }
      }

      /* pulses along the lit tracks */
      comets.forEach((c) => {
        const cyc = c.len + 240
        const h = (t * c.sp + c.ph) % cyc
        if (h > c.len + 20) return
        const [x0, y0, x1, y1] = c.l
        const ux = (x1 - x0) / c.len, uy = (y1 - y0) / c.len
        const hd = Math.min(h, c.len), tl = Math.max(0, h - 70)
        const hx = x0 + ux * hd, hy = y0 + uy * hd
        streak(x0 + ux * tl, y0 + uy * tl, hx, hy, 3.5, 0.95)
        glow(hx, hy, 11, 0.9)
      })

      /* twinkling lights */
      LEDS.forEach(([x, y], i) => {
        const a = 0.5 + 0.5 * Math.sin(t * (2.6 - (i % 5) * 0.3) + i * 1.9)
        if (a < 0.55) return
        glow(x, y, 5 + a * 6, (a - 0.4).toFixed(3))
      })

      /* data packets on the neon lines, top left */
      neon.forEach((n) => {
        const cyc = n.len + 260
        const d = ((t + n.ph) * n.sp) % cyc
        if (d > n.len) return
        const head = polyAt(n.p, d)
        const tail = polyAt(n.p, Math.max(0, d - 55))
        const fade = d > n.len - 120 ? (n.len - d) / 120 : 1
        streak(tail[0], tail[1], head[0], head[1], 2.4, (0.95 * fade).toFixed(3))
        glow(head[0], head[1], 8, (0.85 * fade).toFixed(3))
      })

      /* pulses climbing the vertical lines, bottom left */
      RISERS.forEach(([x, top], i) => {
        const cyc = 2.6 + i * 0.35
        const ph = ((t + i * 0.8) % cyc) / cyc
        if (ph < 0.7) {
          const u = ph / 0.7
          const y = H + 10 - u * (H + 10 - top)
          streak(x, y + 60, x, y, 2.2, 0.9)
          glow(x, y, 7, 0.8)
        } else {
          const u = (ph - 0.7) / 0.3
          cx.strokeStyle = 'rgba(140,245,255,' + (0.9 * (1 - u)).toFixed(3) + ')'
          cx.lineWidth = 1.4
          cx.beginPath(); cx.arc(x, top, 4 + u * 12, 0, 7); cx.stroke()
          glow(x, top, 7, (0.9 * (1 - u)).toFixed(3))
        }
      })

      /* drifting dust */
      dust.forEach((p) => {
        let x = p.x + t * p.vx, y = p.y + t * p.vy
        x = 480 + ((((x - 480) % 800) + 800) % 800)
        y = ((y % H) + H) % H
        const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + p.ph))
        cx.fillStyle = 'rgba(170,240,255,' + a.toFixed(3) + ')'
        cx.beginPath(); cx.arc(x, y, p.r, 0, 7); cx.fill()
      })

      cx.globalCompositeOperation = 'source-over'
    }

    size()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(size) : null
    if (ro) ro.observe(cv)
    else window.addEventListener('resize', size)

    if (reduce) {
      draw(performance.now())
      return () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', size) }
    }

    let raf = 0, last = 0, visible = true
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop) })
      : null
    if (io) io.observe(cv)
    function loop(now) {
      raf = 0
      if (!visible || document.hidden) return
      if (now - last >= (wx ? 42 : 32)) { last = now; draw(now) }
      raf = requestAnimationFrame(loop)
    }
    const onVis = () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(loop) }
    document.addEventListener('visibilitychange', onVis)
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      if (io) io.disconnect()
      if (ro) ro.disconnect(); else window.removeEventListener('resize', size)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [maskSrc])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
