/* components/ServiceScene.js (added 2026-12-11)
   Animated versions of the eight service pictures on the Services page.
   Each scene redraws the original picture (public/services/*.webp) as SVG
   and brings it to life:

     01 dashboards        — the cube chart builds itself up and down; the
                            holders / volume / tx-per-minute figures tick
     02 websites          — screens float, page content scrolls, a cursor
                            moves, page speed counts up to 98
     03 token deployment  — circuit lines carry pulses, hexagons turn, the
                            deploy bar fills and the status flips to DEPLOYED
     04 claim portals     — the claim ring fills to 1,250.00 of 2,500.00,
                            the wallet link pulses, the button glows
     05 data integration  — live wave lines stream, bars move, hashes scroll
     06 contract front-ends — the wallet address types in, the Sign button is
                            pressed and the transaction confirms
     07 technical advisory — the rings of the dial turn at different speeds
     08 unlimited advisory — the infinity sign draws itself, the 6-month
                            timeline fills

   Figures shown (12,480 holders, 1,250.00 claimable …) are illustrations,
   exactly as in the original pictures — not live data.

   Animation runs only while `active` is true (the picture is on screen).
   With "reduce motion" turned on, every scene is shown still. The left-hand
   text of each picture is real text (it was part of the image before). */

import { useEffect, useRef } from 'react'
import styles from './ServiceScene.module.css'

/* ---------------- shared helpers ---------------- */

const STARS = (() => {
  // fixed pseudo-random stars so the server and browser draw the same thing
  let seed = 7
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
  return Array.from({ length: 46 }, () => [Math.round(rnd() * 1280), Math.round(rnd() * 720), +(0.6 + rnd() * 1.1).toFixed(2), rnd() < 0.35])
})()

const hex = (cx, cy, r, rot = 30) => Array.from({ length: 6 }, (_, k) => {
  const a = ((60 * k + rot) * Math.PI) / 180
  return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)
}).join(' ')

const pts = (arr) => arr.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')

/* calls fn(elapsedMs) about 12 times a second while active */
function useTicker(active, fn) {
  const fnRef = useRef(fn)
  fnRef.current = fn
  useEffect(() => {
    if (!active) return undefined
    let reduced = false
    try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) {}
    if (reduced) return undefined
    const t0 = performance.now()
    fnRef.current(0)
    const id = setInterval(() => fnRef.current(performance.now() - t0), 80)
    return () => clearInterval(id)
  }, [active])
}

const setText = (ref, v) => { if (ref.current && ref.current.textContent !== v) ref.current.textContent = v }

/* the frame every picture shares: background, grid, stars, corner brackets,
   the text on the left and the two footer lines */
function Frame({ id, n, tagName, title, accent, titleSize = 58, desc, rows, hash, children }) {
  return (
    <>
      <defs>
        <radialGradient id={id + '-bg'} cx="0.72" cy="0.45" r="0.75">
          <stop offset="0" stopColor="#06233a" />
          <stop offset="0.55" stopColor="#031020" />
          <stop offset="1" stopColor="#01060d" />
        </radialGradient>
        <pattern id={id + '-grid'} width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="rgba(0,200,255,.05)" strokeWidth="1" />
        </pattern>
        <filter id={id + '-glow'} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id={id + '-soft'} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <rect width="1280" height="720" fill={'url(#' + id + '-bg)'} />
      <rect width="1280" height="720" fill={'url(#' + id + '-grid)'} className={styles.gridDrift} />
      {STARS.map(([x, y, r, tw], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#9fe9ff" opacity=".45" className={tw ? styles.twinkle : undefined} style={tw ? { animationDelay: (i % 7) * 0.6 + 's' } : undefined} />
      ))}
      <g stroke="#00e8ff" strokeWidth="2.5" fill="none" opacity=".85">
        <path d="M24 56V24H56" /><path d="M1224 24H1256V56" /><path d="M24 664V696H56" /><path d="M1224 696H1256V664" />
      </g>

      <foreignObject x="70" y="130" width="560" height="460">
        <div className={styles.left}>
          <div className={styles.ltag}>{'// SERVICE ' + n + ' — ' + tagName}</div>
          <div className={styles.lrule} />
          {title.map((line, i) => (
            <div key={i} className={i === accent ? styles.ltitleC : styles.ltitle} style={{ fontSize: titleSize + 'px' }}>{line}</div>
          ))}
          <p className={styles.ldesc}>{desc}</p>
          <ul className={styles.lrows}>
            {rows.map(([k, v], i) => (
              <li key={k}>
                <span>{'> ' + k}</span><i />
                <b className={i === rows.length - 1 ? styles.lok : undefined}>{v}</b>
              </li>
            ))}
          </ul>
        </div>
      </foreignObject>

      {children}

      <text x="60" y="668" className={styles.foot}>{'BLOCK ' + n + ' // HASH ' + hash}</text>
      <text x="1220" y="668" textAnchor="end" className={styles.foot}>COSMOS LEDGER LABS</text>
    </>
  )
}

/* callout box with a cut corner: label + value */
function Callout({ x, y, w = 150, h = 56, label, valueRef, value, cls }) {
  return (
    <g className={cls}>
      <polygon points={pts([[x, y], [x + w - 14, y], [x + w, y + 14], [x + w, y + h], [x, y + h]])} fill="rgba(2,20,36,.85)" stroke="#00e8ff" strokeWidth="1.6" />
      <text x={x + 12} y={y + 19} className={styles.cLabel}>{label}</text>
      <text ref={valueRef} x={x + 12} y={y + 44} className={styles.cValue}>{value}</text>
    </g>
  )
}

/* ---------------- 01 dashboards ---------------- */

const DASH_H = [[1, 2, 1, 0, 1], [2, 3, 2, 1, 1], [1, 3, 4, 2, 1], [1, 2, 3, 3, 1], [0, 1, 2, 1, 1]]

function Dashboards({ id, active }) {
  const holders = useRef(null)
  const volume = useRef(null)
  const tx = useRef(null)
  useTicker(active, (t) => {
    setText(holders, (12480 + Math.floor(t / 2300)).toLocaleString('en-US'))
    setText(volume, '$' + (1.92 + Math.floor(t / 9000) * 0.01).toFixed(2) + 'M')
    setText(tx, String(318 + Math.round(Math.sin(t / 700) * 9 + Math.sin(t / 310) * 4)))
  })
  const O = [1000, 470]
  const s = 38
  const iso = (x, y, z) => [O[0] + (x - y) * s * 0.866, O[1] + (x + y) * s * 0.5 - z * s]
  const cubes = []
  DASH_H.forEach((row, i) => row.forEach((h, j) => { for (let k = 0; k < h; k++) cubes.push([i - 2.5, j - 2.5, k]) }))
  cubes.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]) || a[2] - b[2])
  const plat = [iso(-3.1, -3.1, 0), iso(3.1, -3.1, 0), iso(3.1, 3.1, 0), iso(-3.1, 3.1, 0)]
  return (
    <>
      <polygon points={pts(plat)} fill="rgba(0,232,255,.05)" stroke="#00e8ff" strokeWidth="2" filter={'url(#' + id + '-glow)'} />
      <g stroke="rgba(0,232,255,.18)" strokeWidth="1">
        {[-2, -1, 0, 1, 2].map((k) => (
          <g key={k}>
            <line x1={iso(k, -3.1, 0)[0]} y1={iso(k, -3.1, 0)[1]} x2={iso(k, 3.1, 0)[0]} y2={iso(k, 3.1, 0)[1]} />
            <line x1={iso(-3.1, k, 0)[0]} y1={iso(-3.1, k, 0)[1]} x2={iso(3.1, k, 0)[0]} y2={iso(3.1, k, 0)[1]} />
          </g>
        ))}
      </g>
      <polygon points={pts(plat)} fill="none" stroke="#bff8ff" strokeWidth="1.5" className={styles.scanUp} />
      {cubes.map(([x, y, z], i) => {
        const d = 0.9
        const top = [iso(x, y, z + d), iso(x + d, y, z + d), iso(x + d, y + d, z + d), iso(x, y + d, z + d)]
        const lf = [iso(x, y + d, z), iso(x + d, y + d, z), iso(x + d, y + d, z + d), iso(x, y + d, z + d)]
        const rt = [iso(x + d, y, z), iso(x + d, y + d, z), iso(x + d, y + d, z + d), iso(x + d, y, z + d)]
        return (
          <g key={i} className={styles.cube} style={{ animationDelay: ((x + y + 5) * 0.09 + z * 0.22).toFixed(2) + 's' }}>
            <polygon points={pts(lf)} fill="rgba(0,190,235,.55)" stroke="rgba(190,250,255,.55)" strokeWidth=".8" />
            <polygon points={pts(rt)} fill="rgba(0,120,175,.6)" stroke="rgba(190,250,255,.55)" strokeWidth=".8" />
            <polygon points={pts(top)} fill="rgba(140,245,255,.85)" stroke="rgba(220,255,255,.8)" strokeWidth=".8" />
          </g>
        )
      })}
      <g stroke="rgba(190,250,255,.6)" strokeWidth="1.2" strokeDasharray="3 4" fill="none">
        <path d="M880 156V300" /><path d="M1060 112V250" /><path d="M1170 230V330" />
      </g>
      <circle cx="880" cy="302" r="4" className={styles.ping} /><circle cx="1060" cy="252" r="4" className={styles.ping} style={{ animationDelay: '.6s' }} /><circle cx="1170" cy="332" r="4" className={styles.ping} style={{ animationDelay: '1.2s' }} />
      <Callout x={800} y={100} label="HOLDERS" value="12,480" valueRef={holders} cls={styles.floatA} />
      <Callout x={985} y={56} label="VOLUME 24H" value="$1.92M" valueRef={volume} cls={styles.floatB} />
      <Callout x={1095} y={174} label="TX / MIN" value="318" valueRef={tx} cls={styles.floatA} />
    </>
  )
}

/* ---------------- 02 websites ---------------- */

function Websites({ id, active }) {
  const speed = useRef(null)
  useTicker(active, (t) => {
    const u = (t % 7000) / 1800
    setText(speed, String(Math.round(98 * Math.min(1, 1 - Math.pow(1 - Math.min(1, u), 3)))).padStart(2, '0') + ' / 100')
  })
  const R = 'matrix(0.866,-0.5,0,1,'
  const L = 'matrix(0.866,0.5,0,1,'
  const floor = [[820, 555], [1040, 430], [1255, 555], [1040, 675]]
  return (
    <>
      <defs>
        <clipPath id={id + '-main'}><rect x="10" y="34" width="260" height="196" /></clipPath>
        <linearGradient id={id + '-scr'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0b5c7c" /><stop offset="1" stopColor="#04263b" /></linearGradient>
      </defs>
      <polygon points={pts(floor)} fill="rgba(0,232,255,.05)" stroke="#00e8ff" strokeWidth="2" filter={'url(#' + id + '-glow)'} />
      <g stroke="rgba(0,232,255,.14)">
        {[0.25, 0.5, 0.75].map((k) => (
          <g key={k}>
            <line x1={820 + 220 * k} y1={555 - 125 * k} x2={1040 + 215 * k} y2={675 - 120 * k} />
            <line x1={820 + 220 * k} y1={555 + 120 * k} x2={1040 + 215 * k} y2={430 + 125 * k} />
          </g>
        ))}
      </g>
      <ellipse cx="1040" cy="555" rx="170" ry="44" fill="rgba(0,232,255,.18)" filter={'url(#' + id + '-soft)'} className={styles.breathe} />

      {/* main screen */}
      <g className={styles.bobA}>
        <g transform={R + '880,330)'}>
          <rect x="0" y="0" width="280" height="240" rx="6" fill={'url(#' + id + '-scr)'} stroke="#00e8ff" strokeWidth="2.4" filter={'url(#' + id + '-glow)'} />
          <rect x="10" y="10" width="260" height="16" rx="2" fill="rgba(0,232,255,.35)" />
          <circle cx="20" cy="18" r="3" fill="#bff8ff" /><circle cx="30" cy="18" r="3" fill="rgba(191,248,255,.5)" />
          <g clipPath={'url(#' + id + '-main)'}>
            <g className={styles.scrollY}>
              <rect x="10" y="34" width="260" height="70" fill="rgba(0,232,255,.28)" />
              <rect x="22" y="50" width="120" height="10" fill="rgba(220,255,255,.85)" className={styles.loadBar} />
              <rect x="22" y="68" width="80" height="7" fill="rgba(220,255,255,.5)" />
              <rect x="22" y="84" width="54" height="12" rx="2" fill="#00e8ff" />
              {[0, 1, 2].map((c) => <rect key={c} x={10 + c * 88} y="112" width="80" height="58" fill="rgba(0,232,255,.18)" stroke="rgba(0,232,255,.5)" />)}
              {[0, 1, 2, 3].map((r) => <rect key={r} x="10" y={180 + r * 14} width={r % 2 ? 180 : 240} height="6" fill="rgba(191,248,255,.35)" />)}
              <rect x="10" y="240" width="260" height="70" fill="rgba(0,232,255,.22)" />
              {[0, 1].map((c) => <rect key={c} x={10 + c * 132} y="318" width="128" height="60" fill="rgba(0,232,255,.16)" stroke="rgba(0,232,255,.45)" />)}
              {[0, 1, 2].map((r) => <rect key={r} x="10" y={388 + r * 14} width={r % 2 ? 150 : 220} height="6" fill="rgba(191,248,255,.3)" />)}
            </g>
          </g>
          <path d="M140 140l0 18 5-5 4 9 4-2-4-9 7 0z" fill="#fff" className={styles.cursor} />
        </g>
        <polygon points="990,600 1060,560 1060,572 990,612" fill="rgba(0,232,255,.35)" />
      </g>

      {/* tablet */}
      <g className={styles.bobB}>
        <g transform={R + '1125,300)'}>
          <rect x="0" y="0" width="120" height="160" rx="6" fill={'url(#' + id + '-scr)'} stroke="#00e8ff" strokeWidth="2" filter={'url(#' + id + '-glow)'} />
          <rect x="10" y="12" width="100" height="40" fill="rgba(0,232,255,.3)" />
          <rect x="10" y="60" width="46" height="40" fill="rgba(0,232,255,.18)" stroke="rgba(0,232,255,.5)" />
          <rect x="64" y="60" width="46" height="40" fill="rgba(0,232,255,.18)" stroke="rgba(0,232,255,.5)" />
          <rect x="10" y="110" width="80" height="6" fill="rgba(191,248,255,.4)" className={styles.loadBar} />
          <rect x="10" y="124" width="60" height="6" fill="rgba(191,248,255,.3)" />
        </g>
      </g>

      {/* phone */}
      <g className={styles.bobC}>
        <g transform={L + '790,400)'}>
          <rect x="0" y="0" width="62" height="118" rx="8" fill={'url(#' + id + '-scr)'} stroke="#00e8ff" strokeWidth="2" filter={'url(#' + id + '-glow)'} />
          <rect x="8" y="14" width="46" height="26" fill="rgba(0,232,255,.3)" />
          {[0, 1, 2, 3].map((r) => <rect key={r} x="8" y={48 + r * 12} width={r % 2 ? 30 : 44} height="5" fill="rgba(191,248,255,.4)" />)}
          <rect x="8" y="98" width="46" height="10" rx="2" fill="#00e8ff" className={styles.breathe} />
        </g>
      </g>

      <g stroke="rgba(190,250,255,.6)" strokeWidth="1.2" fill="none"><path d="M960 118L990 200" /><path d="M1200 108L1180 200" /></g>
      <Callout x={880} y={62} w={170} label="DEVICES" value="ALL SCREENS" cls={styles.floatB} />
      <Callout x={1110} y={52} w={130} label="PAGE SPEED" value="98 / 100" valueRef={speed} cls={styles.floatA} />
    </>
  )
}

/* ---------------- 03 token deployment ---------------- */

function TokenDeployment({ id, active }) {
  const status = useRef(null)
  const pct = useRef(null)
  useTicker(active, (t) => {
    const ph = (t % 6000) / 6000
    const p = Math.min(1, ph / 0.7)
    setText(pct, Math.round(p * 100) + '%')
    setText(status, ph < 0.7 ? 'STATUS // DEPLOYING…' : 'STATUS // DEPLOYED ✓')
  })
  const lines = ['M760 200H850L880 230', 'M780 300H850', 'M890 150V105H1010', 'M1000 270H1180', 'M1020 395L1050 425H1130', 'M960 470V530H900', 'M1150 300L1190 340V420']
  return (
    <>
      <g fill="none" stroke="rgba(0,232,255,.3)" strokeWidth="2">{lines.map((d) => <path key={d} d={d} />)}</g>
      <g fill="none" stroke="#bff8ff" strokeWidth="2.4" className={styles.flowLines}>{lines.map((d, i) => <path key={d} d={d} style={{ animationDelay: i * 0.35 + 's' }} />)}</g>
      <path d="M760 200l14-9v18z" fill="#00e8ff" />
      <g fill="#00e8ff">{[0, 1, 2, 3].map((k) => <circle key={k} cx={800 + k * 16} cy="250" r="3.2" className={styles.seq} style={{ animationDelay: k * 0.2 + 's' }} />)}</g>

      <polygon points={hex(965, 290, 98)} fill="none" stroke="rgba(0,232,255,.35)" strokeWidth="1.5" strokeDasharray="10 8" className={styles.spinSlow} style={{ transformOrigin: '965px 290px' }} />
      <polygon points={hex(965, 290, 80)} fill="rgba(0,60,90,.35)" stroke="#00e8ff" strokeWidth="3" filter={'url(#' + id + '-glow)'} />
      <polygon points={hex(965, 290, 62)} fill="none" stroke="rgba(0,232,255,.6)" strokeWidth="1.5" />
      <polygon points="965,250 1003,318 927,318" fill="#bff8ff" className={styles.pulseFill} />

      <polygon points={hex(1075, 455, 58)} fill="rgba(0,60,90,.35)" stroke="#00e8ff" strokeWidth="2.6" filter={'url(#' + id + '-glow)'} />
      <polygon points="1075,418 1096,448 1054,448" fill="#bff8ff" className={styles.blinkA} />
      <polygon points="1075,492 1096,462 1054,462" fill="#00c8ee" className={styles.blinkB} />

      <polygon points={hex(1090, 175, 34)} fill="#1aa8d0" className={styles.pulseScale} style={{ transformOrigin: '1090px 175px' }} />
      <polygon points={hex(1140, 205, 28)} fill="#bff8ff" opacity=".85" className={styles.pulseScale} style={{ transformOrigin: '1140px 205px', animationDelay: '.7s' }} />
      <polygon points={hex(1092, 230, 22)} fill="none" stroke="#00e8ff" strokeWidth="2.5" />
      <g fill="none" stroke="#00e8ff" strokeWidth="3">{[0, 1, 2].map((k) => <path key={k} d={'M' + (1130 + k * 11) + ' 140l8 7-8 7'} className={styles.seq} style={{ animationDelay: k * 0.18 + 's' }} />)}</g>
      <text x="1095" y="122" className={styles.tiny}>TOKEN // DEPLOY</text>

      <defs><clipPath id={id + '-bar'}><rect x="770" y="360" width="150" height="34" className={styles.fillBar} /></clipPath></defs>
      <polygon points="790,360 935,360 920,394 775,394" fill="none" stroke="rgba(0,232,255,.5)" strokeWidth="1.5" />
      <g clipPath={'url(#' + id + '-bar)'} stroke="#00e8ff" strokeWidth="5">{Array.from({ length: 12 }, (_, k) => <path key={k} d={'M' + (780 + k * 13) + ' 394l14 -34'} />)}</g>
      <text ref={pct} x="945" y="384" className={styles.tiny}>100%</text>

      <g fill="#bff8ff" className={styles.flicker}>{[0, 2, 3, 5, 8, 9, 11, 14, 15, 17, 19, 22, 23, 26, 28, 29].map((k) => <rect key={k} x={900 + k * 4} y="508" width={k % 3 ? 2 : 3} height="22" />)}</g>
      <text x="900" y="552" className={styles.tiny}>SPL // ERC-20 // SUPPLY 1,000,000,000</text>
      <text ref={status} x="1180" y="610" textAnchor="end" className={styles.status}>STATUS // DEPLOYED ✓</text>
      <g fill="#00e8ff" className={styles.seq}>{[0, 1, 2, 3].map((k) => <polygon key={k} points={pts([[1170 + k * 12, 640], [1180 + k * 12, 640], [1172 + k * 12, 652], [1162 + k * 12, 652]])} />)}</g>
    </>
  )
}

/* ---------------- 04 claim portals ---------------- */

function ClaimPortals({ id, active }) {
  const amt = useRef(null)
  useTicker(active, (t) => {
    const ph = (t % 7000) / 7000
    const u = Math.min(1, ph / 0.4)
    const v = 1250 * (1 - Math.pow(1 - u, 3))
    setText(amt, v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
  })
  const C = [1105, 300]
  const r = 98
  const circ = 2 * Math.PI * r
  return (
    <>
      <circle cx={C[0]} cy={C[1]} r="150" fill="rgba(0,232,255,.08)" filter={'url(#' + id + '-soft)'} className={styles.breathe} />
      <g className={styles.spinSlow} style={{ transformOrigin: C[0] + 'px ' + C[1] + 'px' }}>
        <circle cx={C[0]} cy={C[1]} r="132" fill="none" stroke="rgba(0,232,255,.35)" strokeWidth="6" strokeDasharray="40 14" />
      </g>
      <g className={styles.spinRev} style={{ transformOrigin: C[0] + 'px ' + C[1] + 'px' }}>
        <circle cx={C[0]} cy={C[1]} r="118" fill="none" stroke="#00e8ff" strokeWidth="14" strokeDasharray="160 60 90 430" strokeLinecap="round" filter={'url(#' + id + '-glow)'} />
      </g>
      <circle cx={C[0]} cy={C[1]} r={r} fill="rgba(2,24,40,.9)" stroke="rgba(0,232,255,.25)" strokeWidth="8" />
      <circle cx={C[0]} cy={C[1]} r={r} fill="none" stroke="#bff8ff" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={circ} className={styles.claimArc} style={{ '--c': circ, transformOrigin: C[0] + 'px ' + C[1] + 'px' }} />
      <circle cx={C[0]} cy={C[1]} r="74" fill="none" stroke="rgba(0,232,255,.55)" strokeWidth="2" />
      <text x={C[0]} y={C[1] - 22} textAnchor="middle" className={styles.cLabel}>CLAIMABLE</text>
      <text ref={amt} x={C[0]} y={C[1] + 12} textAnchor="middle" className={styles.big}>1,250.00</text>
      <text x={C[0]} y={C[1] + 36} textAnchor="middle" className={styles.tiny}>OF 2,500.00</text>
      {['M00', 'M03', 'M06', 'M09', 'M12'].map((m, i) => {
        const a = (-150 + i * 60) * Math.PI / 180
        return <text key={m} x={C[0] + Math.cos(a) * 160} y={C[1] + Math.sin(a) * 160 + 4} textAnchor="middle" className={styles.tiny}>{m}</text>
      })}

      <path d={'M918 300C960 300 970 ' + (C[1] - 10) + ' ' + (C[0] - r) + ' ' + C[1]} fill="none" stroke="rgba(190,250,255,.5)" strokeWidth="1.5" />
      <path d={'M918 300C960 300 970 ' + (C[1] - 10) + ' ' + (C[0] - r) + ' ' + C[1]} fill="none" stroke="#fff" strokeWidth="3" className={styles.travel} />
      <g className={styles.pulseScale} style={{ transformOrigin: '880px 300px' }}>
        <polygon points="880,262 918,300 880,338 842,300" fill="rgba(0,60,90,.6)" stroke="#00e8ff" strokeWidth="3" filter={'url(#' + id + '-glow)'} />
        <text x="880" y="307" textAnchor="middle" className={styles.wallet}>W</text>
      </g>
      <circle cx="915" cy="268" r="5" fill="#3fdc8a" className={styles.blinkA} />
      <text x="880" y="362" textAnchor="middle" className={styles.tiny}>WALLET</text>
      <text x="880" y="378" textAnchor="middle" className={styles.tiny}>7xKp…9fQa</text>

      <polygon points={hex(905, 478, 20)} fill="none" stroke="#00e8ff" strokeWidth="2.5" />
      <path d="M896 478l7 7 12-13" fill="none" stroke="#3fdc8a" strokeWidth="3" className={styles.drawCheck} />
      <text x="935" y="483" className={styles.tiny}>ELIGIBLE // MERKLE PROOF</text>

      <g className={styles.btnGlow}>
        <rect x="1010" y="520" width="200" height="46" rx="23" fill="rgba(0,40,60,.85)" stroke="#00e8ff" strokeWidth="3" filter={'url(#' + id + '-glow)'} />
        <text x="1110" y="549" textAnchor="middle" className={styles.btn}>CLAIM TOKENS</text>
      </g>
    </>
  )
}

/* ---------------- 05 data integration ---------------- */

const HASHES = ['0x4c1f2810', '0x6b77d01f', '0x91b2cc49', '0x2fe0a136', '0x7ad4e811', '0x13c9b70e', '0x5e8a21f4', '0x88f01c3d', '0x0d4fb96a', '0x3a72ee15', '0xc61b8d02', '0x9f3e47a8']

function wave(amp, len, phase, y0, n = 4) {
  let d = ''
  for (let x = 0; x <= len * n; x += 6) {
    const y = y0 + Math.sin((x / len) * Math.PI * 2 + phase) * amp
    d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1)
  }
  return d
}

function DataIntegration({ id, active }) {
  const rps = useRef(null)
  useTicker(active, (t) => setText(rps, String(128 + Math.round(Math.sin(t / 600) * 11 + Math.sin(t / 230) * 5)) + ' REQ/S'))
  return (
    <>
      <defs>
        <clipPath id={id + '-panel'}><rect x="0" y="0" width="300" height="200" /></clipPath>
        <clipPath id={id + '-hash'}><rect x="680" y="200" width="100" height="330" /></clipPath>
      </defs>
      <g clipPath={'url(#' + id + '-hash)'}>
        <g className={styles.scrollHash}>
          {[...HASHES, ...HASHES].map((h, i) => <text key={i} x="690" y={215 + i * 22} className={i % 4 === 1 ? styles.hashOn : styles.hash}>{h}</text>)}
        </g>
      </g>

      <text x="810" y="148" className={styles.tiny}>LIVE // DATA STREAM</text>
      <text ref={rps} x="1100" y="148" textAnchor="end" className={styles.tiny}>128 REQ/S</text>
      <g transform="matrix(1,-0.13,0,1,800,300)">
        <rect x="0" y="-130" width="300" height="200" fill="rgba(0,40,64,.55)" stroke="#00e8ff" strokeWidth="2.4" filter={'url(#' + id + '-glow)'} />
        <g transform="translate(0,-130)" clipPath={'url(#' + id + '-panel)'}>
          <g className={styles.waveA}><path d={wave(34, 150, 0, 100, 5)} fill="none" stroke="#fff" strokeWidth="2.2" /></g>
          <g className={styles.waveB}><path d={wave(26, 120, 1.4, 104, 6)} fill="none" stroke="#bff8ff" strokeWidth="1.6" opacity=".8" /></g>
          <g className={styles.waveC}><path d={wave(40, 180, 2.6, 96, 5)} fill="none" stroke="#00e8ff" strokeWidth="1.4" opacity=".7" /></g>
          <rect x="0" y="0" width="300" height="200" fill="none" stroke="rgba(0,232,255,.2)" strokeDasharray="2 6" />
        </g>
      </g>

      {[[815, 470], [985, 455]].map(([x, y], p) => (
        <g key={p} transform={'matrix(1,-0.08,0,1,' + x + ',' + y + ')'}>
          <rect x="0" y="0" width="140" height="80" fill="rgba(0,40,64,.5)" stroke="#00e8ff" strokeWidth="1.8" />
          {Array.from({ length: 11 }, (_, k) => (
            <rect key={k} x={8 + k * 12} y="12" width="7" height="62" fill={k % 3 ? '#00c8ee' : '#bff8ff'}
              className={styles.bar} style={{ animationDelay: ((k * 0.17 + p * 0.5) % 1.6).toFixed(2) + 's', animationDuration: (1.6 + (k % 4) * 0.35) + 's' }} />
          ))}
        </g>
      ))}

      <g className={styles.spinSlow} style={{ transformOrigin: '1160px 140px' }}>
        <circle cx="1160" cy="140" r="52" fill="none" stroke="rgba(0,232,255,.5)" strokeWidth="10" strokeDasharray="60 22" />
      </g>
      <g className={styles.spinRev} style={{ transformOrigin: '1160px 140px' }}>
        <circle cx="1160" cy="140" r="34" fill="none" stroke="#00e8ff" strokeWidth="6" strokeDasharray="30 12 70 20" />
      </g>
      <circle cx="1160" cy="140" r="14" fill="#bff8ff" className={styles.pulseFill} />
      <text x="1180" y="600" textAnchor="end" className={styles.tiny}>REST // WEBHOOK // SYNC 1s</text>
      <text x="1200" y="620" textAnchor="end" className={styles.status}>CONNECTED ✓</text>
    </>
  )
}

/* ---------------- 06 contract front-ends ---------------- */

function ContractFrontEnds({ id, active }) {
  const addr = useRef(null)
  const stake = useRef(null)
  const conf = useRef(null)
  const FULL = '7xKp...9fQa'
  useTicker(active, (t) => {
    const ph = (t % 7000) / 1000
    const n = Math.min(FULL.length, Math.max(0, Math.floor(ph * 8)))
    setText(addr, 'WALLET ' + FULL.slice(0, n) + (n < FULL.length ? '_' : ''))
    const s = Math.min(1, Math.max(0, (ph - 1.4) / 1))
    setText(stake, 'STAKE ' + (500 * s).toFixed(2))
    setText(conf, ph > 3.4 ? '✓ TX CONFIRMED // 0x5c…a1F' : ph > 2.6 ? '… SIGNING' : '')
  })
  return (
    <>
      <text x="870" y="128" className={styles.tiny}>USER INTERFACE // WALLET NATIVE</text>
      <g>
        <rect x="870" y="146" width="270" height="56" rx="28" fill="rgba(0,40,60,.85)" stroke="#00e8ff" strokeWidth="2.8" filter={'url(#' + id + '-glow)'} />
        <circle cx="902" cy="174" r="10" fill="none" stroke="#bff8ff" strokeWidth="2.5" /><circle cx="902" cy="174" r="3.5" fill="#bff8ff" />
        <text ref={addr} x="924" y="181" className={styles.pill}>WALLET 7xKp...9fQa</text>
      </g>
      <g>
        <rect x="870" y="216" width="196" height="50" rx="25" fill="rgba(0,40,60,.85)" stroke="#00e8ff" strokeWidth="2.4" />
        <rect x="892" y="232" width="13" height="16" rx="2" fill="none" stroke="#bff8ff" strokeWidth="2" />
        <text ref={stake} x="916" y="247" className={styles.pill}>STAKE 500.00</text>
        <rect x="1076" y="216" width="64" height="50" rx="25" fill="rgba(0,40,60,.85)" stroke="#00e8ff" strokeWidth="2.4" />
        <text x="1108" y="248" textAnchor="middle" className={styles.pill}>★★</text>
      </g>
      <g className={styles.press} style={{ transformOrigin: '1005px 314px' }}>
        <rect x="870" y="282" width="270" height="64" rx="32" fill="#00d8f4" stroke="#bff8ff" strokeWidth="2" filter={'url(#' + id + '-glow)'} />
        <text x="1005" y="321" textAnchor="middle" className={styles.btnDark}>SIGN TRANSACTION</text>
      </g>
      <rect x="870" y="282" width="270" height="64" rx="32" fill="none" stroke="#bff8ff" strokeWidth="2" className={styles.ripple} style={{ transformOrigin: '1005px 314px' }} />
      <text ref={conf} x="880" y="376" className={styles.status}>✓ TX CONFIRMED // 0x5c…a1F</text>

      <g className={styles.logs}>
        {['0x stake()', '0x withdraw()', 'event Staked'].map((l, i) => (
          <text key={l} x="1160" y={180 + i * 66} className={styles.tiny}>{l}</text>
        ))}
      </g>
      <g fill="none" stroke="rgba(0,232,255,.35)" strokeWidth="1.5">
        <path d="M900 400V480H1010" /><path d="M980 400V450H1120V500" /><path d="M1150 360V500" />
      </g>
      <g fill="none" stroke="#bff8ff" strokeWidth="2" className={styles.flowLines}>
        <path d="M900 400V480H1010" /><path d="M980 400V450H1120V500" style={{ animationDelay: '.6s' }} /><path d="M1150 360V500" style={{ animationDelay: '1.2s' }} />
      </g>
      <text x="870" y="560" className={styles.tiny}>SIGN // CONFIRM // TRACK</text>
      <text x="1200" y="560" textAnchor="end" className={styles.status}>STATUS // SECURE ✓</text>
    </>
  )
}

/* ---------------- 07 technical advisory ---------------- */

function TechnicalAdvisory({ id }) {
  const C = [1000, 340]
  const o = C[0] + 'px ' + C[1] + 'px'
  const ring = (r, w, dash, cls, color, extra) => (
    <g className={cls} style={{ transformOrigin: o, ...extra }}>
      <circle cx={C[0]} cy={C[1]} r={r} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} />
    </g>
  )
  return (
    <>
      <circle cx={C[0]} cy={C[1]} r="200" fill="rgba(0,232,255,.07)" filter={'url(#' + id + '-soft)'} className={styles.breathe} />
      <g stroke="rgba(0,232,255,.45)" strokeWidth="1.5">
        {Array.from({ length: 72 }, (_, k) => {
          const a = k * 5 * Math.PI / 180
          const r1 = 205
          const r2 = k % 6 ? 212 : 220
          return <line key={k} x1={C[0] + Math.cos(a) * r1} y1={C[1] + Math.sin(a) * r1} x2={C[0] + Math.cos(a) * r2} y2={C[1] + Math.sin(a) * r2} />
        })}
      </g>
      {ring(192, 3, '120 40 60 200', styles.spinSlow, 'rgba(255,255,255,.75)')}
      {ring(172, 16, '90 30 140 60 40 80', styles.spinRev, '#00c8ee', { filter: 'url(#' + id + '-glow)' })}
      {ring(146, 8, '30 12', styles.spinMed, 'rgba(0,232,255,.5)')}
      {ring(126, 12, '160 50 80 120', styles.spinFast, '#00e8ff')}
      {ring(104, 5, '200 60 60 80', styles.spinRevFast, 'rgba(255,255,255,.85)')}
      {ring(84, 3, '4 8', styles.spinMed, 'rgba(0,232,255,.6)')}
      <circle cx={C[0]} cy={C[1]} r="58" fill="#021a2b" stroke="#fff" strokeWidth="4" filter={'url(#' + id + '-glow)'} />
      <circle cx={C[0]} cy={C[1]} r="42" fill="none" stroke="rgba(0,232,255,.6)" strokeWidth="2" />
      <circle cx={C[0]} cy={C[1]} r="16" fill="#bff8ff" className={styles.core} style={{ transformOrigin: o }} />
      <g className={styles.spinMed} style={{ transformOrigin: o }}>
        <rect x={C[0] + 168} y={C[1] - 6} width="12" height="12" fill="none" stroke="#fff" strokeWidth="2" transform={'rotate(45 ' + (C[0] + 174) + ' ' + C[1] + ')'} />
      </g>
      <text x="800" y="110" className={styles.tiny}>BILLED HOURLY // 2H MIN</text>
      <text x="800" y="128" className={styles.tiny}>ARCH // WEB // DEV</text>
      <text x="1000" y="112" textAnchor="middle" className={styles.tiny}>000</text>
      <text x="1000" y="578" textAnchor="middle" className={styles.tiny}>180</text>
      <text x="800" y="600" className={styles.tiny}>ADVISORY // DIRECT LINE</text>
      <text x="1200" y="600" textAnchor="end" className={styles.status}>STATUS // AVAILABLE ✓</text>
    </>
  )
}

/* ---------------- 08 unlimited advisory ---------------- */

function UnlimitedAdvisory({ id }) {
  const H = [1120, 300]
  return (
    <>
      <g transform="translate(-170 -40) scale(1.15)">
      <text x="1050" y="110" className={styles.tiny}>ONE PROJECT // NO LIMITS</text>
      <path d="M1100 118V170" stroke="rgba(190,250,255,.6)" strokeWidth="1.2" />
      <g transform="translate(1140 150)">
        <polygon points="0,0 96,0 106,10 106,32 0,32" fill="rgba(0,40,60,.85)" stroke="#00e8ff" strokeWidth="2" className={styles.blinkA} />
        <text x="12" y="22" className={styles.tiny}>FIXED PRICE</text>
      </g>
      <path d="M1160 182L1150 225" stroke="rgba(190,250,255,.6)" strokeWidth="1.2" />

      <polygon points={hex(1010, 215, 26)} fill="#1aa8d0" className={styles.pulseScale} style={{ transformOrigin: '1010px 215px' }} />
      <polygon points={hex(1050, 240, 24)} fill="#bff8ff" opacity=".85" className={styles.pulseScale} style={{ transformOrigin: '1050px 240px', animationDelay: '.6s' }} />
      <polygon points={hex(1012, 265, 20)} fill="none" stroke="#00e8ff" strokeWidth="2.5" />
      <g fill="none" stroke="#00e8ff" strokeWidth="3">{[0, 1, 2].map((k) => <path key={k} d={'M' + (975 + k * 10) + ' 196l-8 7 8 7'} className={styles.seq} style={{ animationDelay: k * 0.18 + 's' }} />)}</g>

      <polygon points={hex(H[0], H[1], 88)} fill="none" stroke="rgba(0,232,255,.35)" strokeWidth="1.5" strokeDasharray="10 8" className={styles.spinSlow} style={{ transformOrigin: H[0] + 'px ' + H[1] + 'px' }} />
      <polygon points={hex(H[0], H[1], 72)} fill="rgba(0,60,90,.35)" stroke="#00e8ff" strokeWidth="3" filter={'url(#' + id + '-glow)'} />
      <polygon points={hex(H[0], H[1], 56)} fill="none" stroke="rgba(0,232,255,.6)" strokeWidth="1.5" />
      <path d={'M' + H[0] + ' ' + H[1] + 'c-12-16-38-16-38 0s26 16 38 0 38-16 38 0-26 16-38 0z'} fill="none" stroke="rgba(191,248,255,.25)" strokeWidth="6" />
      <path d={'M' + H[0] + ' ' + H[1] + 'c-12-16-38-16-38 0s26 16 38 0 38-16 38 0-26 16-38 0z'} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" pathLength="100" className={styles.infinity} filter={'url(#' + id + '-glow)'} />

      <g>
        <path d="M900 200H935V470H918V560" fill="none" stroke="rgba(0,232,255,.4)" strokeWidth="2" />
        <path d="M912 200V500" fill="none" stroke="#00e8ff" strokeWidth="5" filter={'url(#' + id + '-glow)'} />
        <path d="M912 200V500" fill="none" stroke="#fff" strokeWidth="3" className={styles.flowLines} />
        <polygon points="896,196 928,196 920,212 904,212" fill="rgba(0,60,90,.6)" stroke="#00e8ff" strokeWidth="2" />
      </g>

      <defs><clipPath id={id + '-tl'}><rect x="960" y="436" width="280" height="10" className={styles.fillBar} /></clipPath></defs>
      <line x1="960" y1="410" x2="1240" y2="410" stroke="rgba(0,232,255,.5)" strokeWidth="1.5" />
      {Array.from({ length: 7 }, (_, k) => (
        <g key={k}>
          <line x1={960 + k * 46.6} y1="404" x2={960 + k * 46.6} y2="416" stroke="rgba(0,232,255,.7)" strokeWidth="1.5" />
          {k ? <text x={960 + k * 46.6} y="398" textAnchor="middle" className={styles.tiny}>{'M' + k}</text> : null}
        </g>
      ))}
      <text x="1240" y="380" textAnchor="end" className={styles.tiny}>6 MONTHS</text>
      <rect x="960" y="436" width="280" height="10" fill="rgba(0,232,255,.2)" />
      <rect x="960" y="436" width="280" height="10" fill="#00e8ff" clipPath={'url(#' + id + '-tl)'} />
      <polygon points="0,0 10,0 5,9" fill="#bff8ff" className={styles.marker} />
      <g fill="#bff8ff" className={styles.flicker}>{[0, 2, 3, 5, 8, 9, 11, 14, 15, 17, 19, 22].map((k) => <rect key={k} x={960 + k * 4} y="470" width={k % 3 ? 2 : 3} height="20" />)}</g>
      <text x="960" y="512" className={styles.tiny}>SINGLE FIXED PRICE // NO HOURLY CAP</text>
      </g>
      <text x="1200" y="600" textAnchor="end" className={styles.status}>STATUS // AVAILABLE ✓</text>
    </>
  )
}

/* ---------------- the eight scenes ---------------- */

const SCENES = {
  '01': {
    C: Dashboards, tagName: 'DASHBOARDS', title: ['DATA', 'DASHBOARDS'], accent: 1, hash: '0x5a0d1',
    desc: 'Real-time views of holders, volume and operations for teams and investors.',
    rows: [['DATA', 'REAL-TIME'], ['ACCESS', 'ROLE BASED'], ['VIEWS', 'CUSTOM KPIs'], ['STATUS', 'LIVE ✓']],
  },
  '02': {
    C: Websites, tagName: 'WEBSITES', title: ['CORPORATE', 'WEBSITES'], accent: 1, hash: '0x14f00',
    desc: 'Fast, secure company sites and project portals, built and deployed as one system.',
    rows: [['STACK', 'NEXT.JS / REACT'], ['HOSTING', 'EDGE DEPLOYED'], ['SSL', 'ENFORCED'], ['STATUS', 'LAUNCH READY ✓']],
  },
  '03': {
    C: TokenDeployment, tagName: 'TOKEN DEPLOYMENT', title: ['TOKEN', 'DEPLOYMENT'], accent: 0, hash: '0x21a4c',
    desc: 'Token creation and configuration on any chain, verified on testnet first.',
    rows: [['CHAINS', 'MULTI-CHAIN'], ['AUTHORITIES', 'SET TO SPEC'], ['TESTNET', 'VERIFIED'], ['STATUS', 'DEPLOYED ✓']],
  },
  '04': {
    C: ClaimPortals, tagName: 'CLAIM PORTALS', title: ['CLAIM', 'PORTALS'], accent: 0, hash: '0x7c31e',
    desc: 'Wallet-connected claim pages for airdrops, vesting and distributions.',
    rows: [['WALLET', 'CONNECTED'], ['ELIGIBILITY', 'ON-CHAIN'], ['VESTING', 'ENFORCED'], ['STATUS', 'OPEN ✓']],
  },
  '05': {
    C: DataIntegration, tagName: 'DATA INTEGRATION', title: ['DATA INTEGRATION', '& APIs'], accent: 0, titleSize: 50, hash: '0x3b9e2',
    desc: 'Connect chains, exchanges and business systems through one clean API layer.',
    rows: [['SOURCES', 'ON + OFF CHAIN'], ['FORMAT', 'REST / WEBHOOK'], ['SYNC', 'AUTOMATED'], ['STATUS', 'CONNECTED ✓']],
  },
  '06': {
    C: ContractFrontEnds, tagName: 'CONTRACT FRONT-ENDS', title: ['SMART CONTRACT', 'FRONT-ENDS'], accent: 1, titleSize: 52, hash: '0x9e6f0',
    desc: 'Clear interfaces that let users sign, confirm and track contract actions.',
    rows: [['SIGNING', 'WALLET NATIVE'], ['ACTIONS', 'TRACKED'], ['ERRORS', 'HANDLED'], ['STATUS', 'SECURE ✓']],
  },
  '07': {
    C: TechnicalAdvisory, tagName: 'TECHNICAL ADVISORY', title: ['TECHNICAL', 'ADVISORY'], accent: 1, hash: '0x4d2a8',
    desc: 'Direct technical consultation on your digital asset project — architecture, technology choices, website and development questions.',
    rows: [['BILLING', 'HOURLY'], ['MINIMUM', '2 HOURS'], ['SCOPE', 'ARCH + DEV'], ['STATUS', 'AVAILABLE ✓']],
  },
  '08': {
    C: UnlimitedAdvisory, tagName: 'UNLIMITED ADVISORY', title: ['UNLIMITED', 'ADVISORY'], accent: 0, hash: '0x8f5b3',
    desc: 'Unlimited technical consultation for one project — six months from purchase, at a single fixed price.',
    rows: [['TERM', '6 MONTHS'], ['PRICE', 'FIXED'], ['LIMIT', 'NO HOURLY CAP'], ['STATUS', 'AVAILABLE ✓']],
  },
}

export function hasScene(n) { return Boolean(SCENES[n]) }

export default function ServiceScene({ n, active, label }) {
  const sc = SCENES[n]
  if (!sc) return null
  const id = 'svc' + n
  const C = sc.C
  return (
    <svg
      viewBox="0 0 1280 720"
      className={styles.scene}
      data-active={active ? '1' : undefined}
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <Frame id={id} n={n} tagName={sc.tagName} title={sc.title} accent={sc.accent} titleSize={sc.titleSize} desc={sc.desc} rows={sc.rows} hash={sc.hash}>
        <C id={id} active={active} />
      </Frame>
    </svg>
  )
}
