import Link from 'next/link'
import { useLang, pick } from '../lib/i18n'
import { useEffect, useRef } from 'react'
import HeroFX from './HeroFX'
import styles from './Hero.module.css'

/* 2.1 — Hero: technical delivery narrative; no funding language, no deck links.
   2026-09-24: headline now reads "Infrastructure & technical delivery for
   digital asset projects" (EN) / 為數位資產專案提供基礎設施與技術交付 (繁體),
   matching the page title.
   2026-12-05: the hero is now the designed artwork (public/hero/hero-home.webp,
   JPG fallback for older in-app browsers). The headline, badge and buttons
   are part of the picture, so:
     • the headline is also on the page as real text that is visually
       hidden (srOnly) — search engines and screen readers read it, and it
       follows the language toggle;
     • invisible links sit exactly over "TRY THE LIVE DEMO" and
       "LAUNCH DEMO" (→ /flow) and over the service list (→ /services).
   2026-12-05: also used at the top of /services. <Hero inPage /> drops the
   hero's own top spacing there, because that page already leaves room for
   the navigation bar.
   2026-12-06: home page — the original write-up is back under the picture:
   the COSMOS LEDGER LABS | … | TORONTO line, the intro paragraph and the
   VIEW SERVICES / REQUEST A QUOTE buttons (same wording as before, so the
   existing translations apply). On phones a LAUNCH DEMO button is added
   there too, because the one inside the picture is too small to tap.
   /services keeps its own intro sentence instead (<Hero inPage />).
   2026-12-06: the COSMOS LEDGER LABS | … | TORONTO line moved to the top of
   the page, above the picture.
   2026-12-06: picture v2 (public/hero/hero-home-v2.*) — "TECHNICAL DELIVERY"
   filled solid white and the "// TRY THE LIVE DEMO" badge redrawn in the
   original cyan style (cyan text, thin cyan border, glowing cyan dot).
   2026-12-12: the picture is replaced by a live, animated scene:
     • the board is drawn and animated in components/HeroBoard.js (3D
       circuit board, COSMOS chip, pulses along the tracks, light column)
     • the badge, headline, LAUNCH DEMO and the service list are now real
       text and real links on top of it (so the hidden headline and the
       invisible click areas are no longer needed). The headline types
       itself in once, line by line, when the page opens.
     • phones get their own layout: text and LAUNCH DEMO on top, the board
       in a square below (so the extra phone-only LAUNCH DEMO buttons under
       the hero are gone).
   The old picture files in public/hero/ are no longer used.
   2026-12-14: back to the designed picture, now animated. The new artwork
   (public/hero/hero-home-v3.webp, JPG fallback; the words removed from it)
   is the background, and components/HeroFX.js draws the live effects on
   it: the core breathing and a scanning beam lighting up the
   tracks, pulses racing along them, data packets on the neon lines at the
   top left and pulses climbing the lines at the bottom left. The badge,
   headline (solid / outline / cyan / solid, like the artwork), LAUNCH DEMO
   and the service list are real text and links on top, and type / light
   themselves in once when the page opens. The picture also drifts a few
   pixels with the mouse. components/HeroBoard.js is no longer used.
   2026-12-21: Matrix-style headline — it decodes from code into its
   words when the page opens, re-decoding a line now and then. (A falling
   code rain was tried and removed.)
   2026-12-14 (final): this is the only hero design — the v3 artwork
   above. The light column and round light waves were taken out. */

const T = {
  title: {
    en: 'Infrastructure & technical delivery for digital asset projects',
    zh: '為數位資產專案提供基礎設施與技術交付',
  },
  subline: {
    en: 'COSMOS LEDGER LABS  |  DIGITAL ASSET TECHNOLOGY SERVICES  |  TORONTO',
    zh: 'COSMOS LEDGER LABS  |  數位資產技術服務  |  多倫多',
  },
  body: {
    en: 'COSMOS builds the websites, dashboards, token infrastructure, claim portals, and integrations that digital asset teams need to launch and operate — engineered with the same discipline we apply to our own on-chain work.',
    zh: 'COSMOS 為數位資產團隊建置啟動與營運所需的網站、儀表板、代幣基礎設施、領取頁面與系統整合——以我們對待自身鏈上工作的同等工程紀律打造。',
  },
  demo: { en: 'Try the live demo', zh: '體驗線上演示' },
  launch: { en: 'LAUNCH DEMO →', zh: '啟動演示 →' },
  btnServices: { en: 'VIEW SERVICES →', zh: '查看服務 →' },
  btnQuote: { en: 'REQUEST A QUOTE', zh: '索取報價' },
  servicesLink: { en: 'Services: website, dashboard, token, claim, API', zh: '服務：網站、儀表板、代幣、領取、API' },
}

/* the headline, one entry per line: `o` = outline letters, `c` = glowing cyan */
const LINES = {
  en: [{ t: 'INFRASTRUCTURE &' }, { t: 'TECHNICAL DELIVERY', o: true }, { t: 'FOR DIGITAL ASSET', c: true }, { t: 'PROJECTS' }],
  zh: [{ t: '為數位資產專案' }, { t: '提供基礎設施', o: true }, { t: '與技術交付', c: true }],
}

/* the service list under LAUNCH DEMO (the same short words as before) */
const SERVICES = ['WEBSITE', 'DASHBOARD', 'TOKEN', 'CLAIM', 'API']

export default function Hero({ inPage = false }) {
  const { lang } = useLang()
  const L = (obj) => { const v = pick(obj, lang); return v == null ? '' : v }
  const stageRef = useRef(null)
  const heroRef = useRef(null)

  /* while the hero is on screen, the site-wide tech overlays (frame,
     readouts, log, robot eye, target lock) step aside — the hero shows
     only its own design (styles/globals.css: html.hero-on) */
  useEffect(() => {
    const el = heroRef.current
    const root = document.documentElement
    if (!el || inPage || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(([e]) => root.classList.toggle('hero-on', e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6, 1] })
    io.observe(el)
    return () => { io.disconnect(); root.classList.remove('hero-on') }
  }, [inPage])

  /* 2026-12-21: Matrix-style headline — each line decodes from random
     code into its words when the page opens, and now and then a line
     briefly scrambles and decodes again. (Replaces the typing effect.) */
  const h1Ref = useRef(null)
  useEffect(() => {
    const h1 = h1Ref.current
    if (!h1) return undefined
    let reduce = false
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) {}
    if (reduce) return undefined
    const ems = Array.from(h1.querySelectorAll('span > em'))
    const finals = ems.map((e) => e.textContent)
    const SET = /[\u3400-\u9fff]/.test(finals.join('')) ? 'ｱｲｳｴｵｶｷｸｹｺ01ABCDEF#$%' : 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*<>/'
    const rnd = () => SET[Math.floor(Math.random() * SET.length)]
    h1.classList.add(styles.decode)
    const jobs = finals.map((f, i) => ({ i, s: 0.45 + i * 0.5, dur: 0.95 }))
    let t0 = performance.now()
    let raf = 0
    let timer = 0
    const render = (job, t) => {
      const f = finals[job.i]
      const u = (t - job.s) / job.dur
      if (u < 0) { ems[job.i].textContent = '\u00a0'; return false }
      if (u >= 1) { ems[job.i].textContent = f; return true }
      let out = ''
      for (let p = 0; p < f.length; p++) {
        const ch = f[p]
        if (ch === ' ') { out += ' '; continue }
        const at = p / Math.max(1, f.length)
        if (u > at * 0.8 + 0.18) out += ch
        else if (u > at * 0.4) out += rnd()
        else out += '\u00a0'
      }
      ems[job.i].textContent = out
      return false
    }
    const tick = () => {
      const t = (performance.now() - t0) / 1000
      let done = true
      jobs.forEach((j) => { if (!render(j, t)) done = false })
      if (!done) raf = requestAnimationFrame(tick)
      else timer = setTimeout(again, 6000 + Math.random() * 4000)
    }
    /* now and then one line scrambles briefly and decodes again */
    const again = () => {
      if (document.hidden) { timer = setTimeout(again, 4000); return }
      const i = Math.floor(Math.random() * finals.length)
      jobs.forEach((j) => { j.s = -10 })
      jobs[i].s = 0
      jobs[i].dur = 0.6
      t0 = performance.now()
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      ems.forEach((e, i) => { e.textContent = finals[i] })
      h1.classList.remove(styles.decode)
    }
  }, [lang])

  /* English and Chinese have hand-set lines; other languages show their
     translated headline as one block that wraps naturally */
  let lines = LINES[lang === 'zh' ? 'zh' : 'en']
  const title = L(T.title)
  if (lang !== 'en' && lang !== 'zh' && title && title !== T.title.en) lines = [{ t: title.toUpperCase(), block: true }]
  const launch = L(T.launch).replace(/\s*→\s*$/, '')

  /* the picture drifts a few pixels with the mouse (computers only) */
  const onMove = (e) => {
    const el = stageRef.current
    if (!el || e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  const onLeave = () => {
    const el = stageRef.current
    if (!el) return
    el.style.setProperty('--mx', '0')
    el.style.setProperty('--my', '0')
  }

  return (
    <section className={inPage ? `${styles.hero} ${styles.inPage}` : styles.hero} id="top" data-no-tx ref={heroRef}>
      {/* data-no-tx: the site-wide tech / interactive layers leave the hero alone, so it shows only its own design */}
      {/* Home page: the COSMOS LEDGER LABS | … | TORONTO line sits at the top */}
      {!inPage ? <div className={`${styles.subline} ${styles.sublineTop}`}>{L(T.subline)}</div> : null}

      <div className={styles.frame} onPointerMove={onMove} onPointerLeave={onLeave}>
        <div className={styles.stage} ref={stageRef}>
          <div className={styles.drift}>
            <picture>
              <source srcSet="/hero/hero-home-v3.webp" type="image/webp" />
              <img className={styles.bg} src="/hero/hero-home-v3.jpg" width="1280" height="720" alt="" fetchpriority="high" decoding="async" />
            </picture>
            <HeroFX className={styles.fx} />
          </div>
        </div>

        <div className={styles.txt}>
          <Link href="/flow" className={styles.badge}>
            <i aria-hidden="true" />{L(T.demo).toUpperCase()}
          </Link>
          <h1 ref={h1Ref} className={lines[0].block ? `${styles.h1} ${styles.h1Block}` : styles.h1} aria-label={title}>
            <i className={styles.bar} aria-hidden="true" />
            {lines.map((ln, i) => (
              <span
                key={lang + '-' + i /* new elements per language, so the decode effect never leaves old words behind */}
                aria-hidden="true"
                className={ln.c ? styles.lc : ln.o ? styles.lo : styles.ls}
                style={{ '--n': Math.max(6, ln.t.length), '--d': (0.5 + i * 0.55) + 's' }}
              >
                <em>{ln.t}</em>
                {i === lines.length - 1 ? <i className={styles.cur} /> : null}
              </span>
            ))}
          </h1>
        </div>

        <div className={styles.row}>
          <Link href="/flow" className={styles.launch}>
            <span>{launch}</span>
            <svg aria-hidden="true" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 6h17M13 1l5 5-5 5" /></svg>
          </Link>
          <nav className={styles.svcs} aria-label={L(T.servicesLink)}>
            {SERVICES.map((s, i) => (
              <span key={s}>
                {i ? <b aria-hidden="true" /> : null}
                <Link href="/services" style={{ animationDelay: (3.4 + i * 0.9) + 's' }}>{s}</Link>
              </span>
            ))}
          </nav>
        </div>
        <div className={styles.ft} aria-hidden="true">COSMOS LEDGER LABS</div>
      </div>

      {inPage ? null : (
        /* Home page — the original write-up, under the hero */
        <div className={styles.intro}>
          <div className={styles.gl}></div>
          <p className={styles.bodyTxt}>{L(T.body)}</p>
          <div className={styles.btns}>
            <Link href="/services" className={styles.bp}>{L(T.btnServices)}</Link>
            <Link href="/#contact" className={styles.bs}>{L(T.btnQuote)}</Link>
          </div>
        </div>
      )}
    </section>
  )
}
