import Link from 'next/link'
import { useLang, pick } from '../lib/i18n'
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
   original cyan style (cyan text, thin cyan border, glowing cyan dot). */

const T = {
  title: {
    en: 'Infrastructure & technical delivery for digital asset projects',
    zh: '為數位資產專案提供基礎設施與技術交付',
  },
  subline: {
    en: 'COSMOS LEDGER LABS  |  DIGITAL ASSET TECHNOLOGY SERVICES  |  TORONTO',
    zh: 'COSMOS LEDGER LABS  |  數位資產技術服務  |  多倫多',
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

export default function Hero({ inPage = false }) {
  const { lang } = useLang()
  const L = (obj) => { const v = pick(obj, lang); return v == null ? '' : v }

  return (
    <section className={inPage ? `${styles.hero} ${styles.inPage}` : styles.hero} id="top">
      <h1 className={styles.srOnly}>{L(T.title)}</h1>

      {/* Home page: the COSMOS LEDGER LABS | … | TORONTO line sits at the top */}
      {!inPage ? <div className={`${styles.subline} ${styles.sublineTop}`}>{L(T.subline)}</div> : null}

      <div className={styles.frame}>
        <picture>
          <source srcSet="/hero/hero-home-v2.webp" type="image/webp" />
          <img
            className={styles.art}
            src="/hero/hero-home-v2.jpg"
            width={1280}
            height={720}
            alt=""
            fetchpriority="high"
            decoding="async"
          />
        </picture>

        {/* Clickable areas over the buttons drawn in the picture */}
        <Link href="/flow" className={`${styles.hot} ${styles.hotBadge}`} aria-label={L(T.demo)} />
        <Link href="/flow" className={`${styles.hot} ${styles.hotLaunch}`} aria-label={L(T.launch).replace('→', '').trim()} />
        <Link href="/services" className={`${styles.hot} ${styles.hotServices}`} aria-label={L(T.servicesLink)} />
      </div>

      {inPage ? (
        /* /services — phones: real, tappable buttons under the picture */
        <div className={styles.mobileBtns}>
          <Link href="/flow" className={styles.bp}>{L(T.launch)}</Link>
          <Link href="/services" className={styles.bs}>{L(T.btnServices).replace('→', '').trim()}</Link>
        </div>
      ) : (
        /* Home page — the original write-up, under the picture */
        <div className={styles.intro}>
          <div className={styles.gl}></div>
          <p className={styles.bodyTxt}>{L(T.body)}</p>
          <div className={styles.btns}>
            <Link href="/flow" className={`${styles.bp} ${styles.phoneOnly}`}>{L(T.launch)}</Link>
            <Link href="/services" className={styles.bp}>{L(T.btnServices)}</Link>
            <Link href="/#contact" className={styles.bs}>{L(T.btnQuote)}</Link>
          </div>
        </div>
      )}
    </section>
  )
}
