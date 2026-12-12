import Link from 'next/link'
import { useLang, pick } from '../lib/i18n'
import HeroBoard from './HeroBoard'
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
   The old picture files in public/hero/ are no longer used. */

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

/* the headline, one entry per line; `c` marks the glowing cyan line */
const LINES = {
  en: [{ t: 'INFRASTRUCTURE &' }, { t: 'TECHNICAL DELIVERY' }, { t: 'FOR DIGITAL ASSET', c: true }, { t: 'PROJECTS' }],
  zh: [{ t: '為數位資產專案', c: true }, { t: '提供基礎設施' }, { t: '與技術交付' }],
}

/* the service list under LAUNCH DEMO (the same short words as before) */
const SERVICES = ['WEBSITE', 'DASHBOARD', 'TOKEN', 'CLAIM', 'API']

export default function Hero({ inPage = false }) {
  const { lang } = useLang()
  const L = (obj) => { const v = pick(obj, lang); return v == null ? '' : v }

  /* English and Chinese have hand-set lines; other languages show their
     translated headline as one block that wraps naturally */
  let lines = LINES[lang === 'zh' ? 'zh' : 'en']
  const title = L(T.title)
  if (lang !== 'en' && lang !== 'zh' && title && title !== T.title.en) lines = [{ t: title.toUpperCase(), block: true }]

  return (
    <section className={inPage ? `${styles.hero} ${styles.inPage}` : styles.hero} id="top">
      {/* Home page: the COSMOS LEDGER LABS | … | TORONTO line sits at the top */}
      {!inPage ? <div className={`${styles.subline} ${styles.sublineTop}`}>{L(T.subline)}</div> : null}

      <div className={styles.frame}>
        <HeroBoard className={styles.board} />
        <i className={`${styles.brk} ${styles.b1}`} aria-hidden="true" />
        <i className={`${styles.brk} ${styles.b2}`} aria-hidden="true" />
        <i className={`${styles.brk} ${styles.b3}`} aria-hidden="true" />
        <i className={`${styles.brk} ${styles.b4}`} aria-hidden="true" />

        <div className={styles.txt}>
          <Link href="/flow" className={styles.badge}>
            <i aria-hidden="true" />{'// ' + L(T.demo).toUpperCase()}
          </Link>
          <h1 className={lines[0].block ? `${styles.h1} ${styles.h1Block}` : styles.h1} aria-label={title}>
            {lines.map((ln, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={ln.c ? styles.lc : undefined}
                style={{ '--n': Math.max(6, ln.t.length), animationDelay: (0.45 + i * 0.6) + 's' }}
              >
                {ln.t}
                {i === lines.length - 1 ? <i className={styles.cur} /> : null}
              </span>
            ))}
          </h1>
        </div>

        <div className={styles.row}>
          <Link href="/flow" className={styles.launch}>{L(T.launch)}</Link>
          <nav className={styles.svcs} aria-label={L(T.servicesLink)}>
            {SERVICES.map((s, i) => (
              <span key={s}>
                {i ? <b aria-hidden="true">·</b> : null}
                <Link href="/services" style={{ animationDelay: (i * 1.2) + 's' }}>{s}</Link>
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
