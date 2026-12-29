/* pages/service-areas.js (added 2026-12-11)
   Service Countries page (called "Service Areas" until 2026-12-23; the web
   address stays /service-areas so existing links keep working) — the countries and regions where COSMOS offers
   its services (all of them — 2026-12-14). Moved here from the Services page, which now
   has a link block to this page instead of the full list.

   Layout ("control console"):
     • left   — the regions (buttons). The page tours them by itself every
                6 seconds; clicking one stops the tour and keeps that region.
                The tour also pauses while the mouse is over the console.
     • centre — the animated globe (components/CoverageGlobe.js)
     • right  — the selected region's countries with their ISO codes
     • below  — every country A–Z with a search box

   The list itself lives in lib/serviceAreas.js. Visitors with "reduce
   motion" turned on get no tour and no animation. */

import Head from 'next/head'
import { useEffect, useMemo, useRef, useState } from 'react'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import CoverageGlobe from '../components/CoverageGlobe'
import { useLang, t, ogLocale } from '../lib/i18n'
import { SERVICE_AREAS, AREA_COUNT, regionSlug } from '../lib/serviceAreas'
import styles from '../styles/ServiceAreas.module.css'

const CYCLE_MS = 6000

const TX = {
  metaTitle: { en: 'Service Countries — COSMOS Ledger Labs', zh: '服務國家 — COSMOS Ledger Labs' },
  metaDesc: {
    en: 'The countries and regions where COSMOS Ledger Labs offers its services, from its head office in Toronto, Canada.',
    zh: 'COSMOS Ledger Labs 提供服務的國家及地區，總部位於加拿大多倫多。',
  },
  tag: { en: '// SERVICE COUNTRIES', zh: '// 服務國家' },
  select: { en: 'Select a region to see its coverage.', zh: '選擇地區即可查看覆蓋範圍。' },
  kCountries: { en: 'COUNTRIES & REGIONS', zh: '國家及地區' },
  kRegions: { en: 'REGIONS', zh: '地區' },
  kHq: { en: 'TORONTO · CANADA', zh: '加拿大 · 多倫多' },
  coverage: { en: 'COVERAGE MAP', zh: '覆蓋地圖' },
  regions: { en: '// REGIONS', zh: '// 地區' },
  target: { en: 'TARGET', zh: '目標' },
  centre: { en: 'CENTRE', zh: '中心' },
  projection: { en: 'PROJECTION', zh: '投影' },
  ortho: { en: 'ORTHO', zh: '正射' },
  rotation: { en: 'ROTATION', zh: '旋轉' },
  hq: { en: 'HQ', zh: '總部' },
  toronto: { en: 'TORONTO', zh: '多倫多' },
  hqLabel: { en: 'TORONTO HQ', zh: '多倫多總部' },
  selected: { en: 'SELECTED', zh: '已選' },
  served: { en: 'SERVED', zh: '服務中' },
  notListed: { en: 'NOT LISTED', zh: '未列出' },
  detail: { en: '// REGION DETAIL', zh: '// 地區詳情' },
  svcAvail: { en: 'SERVICE AVAILABLE', zh: '提供服務' },
  avail: { en: 'AVAILABLE', zh: '可提供' },
  network: { en: 'COSMOS // NETWORK', zh: 'COSMOS // 網絡' },
  allHead: { en: 'ALL COUNTRIES & REGIONS · A–Z', zh: '全部國家及地區' },
  search: { en: 'Search a country…', zh: '搜尋國家或地區…' },
  searchLabel: { en: 'Search countries and regions', zh: '搜尋國家及地區' },
  none: { en: 'No country or region matches your search.', zh: '沒有符合搜尋的國家或地區。' },
  globe: { en: 'Globe showing the countries and regions COSMOS serves', zh: '顯示 COSMOS 服務國家及地區的地球' },
}

/* Last word in cyan: "WHERE WE SERVE" → WHERE WE + SERVE */
function TwoTone({ text }) {
  const s = String(text || '')
  const i = s.lastIndexOf(' ')
  if (i < 1) return <span className={styles.tc}>{s}</span>
  return <>{s.slice(0, i + 1)}<span className={styles.tc}>{s.slice(i + 1)}</span></>
}

export default function ServiceAreas() {
  const { lang, isZh, L } = useLang()
  const [sel, setSel] = useState(0)
  const [auto, setAuto] = useState(true)
  const [hover, setHover] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [query, setQuery] = useState('')
  const [counts, setCounts] = useState([AREA_COUNT, SERVICE_AREAS.length])
  const listRef = useRef(null)
  const centreRef = useRef(null)
  const rotationRef = useRef(null)

  useEffect(() => {
    try { setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches) } catch (e) {}
  }, [])

  /* the numbers at the top count up once */
  useEffect(() => {
    let red = false
    try { red = window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) {}
    if (red) return undefined
    let raf = 0
    const t0 = performance.now()
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / 1600)
      const e = 1 - Math.pow(1 - u, 3)
      setCounts([Math.round(AREA_COUNT * e), Math.round(SERVICE_AREAS.length * e)])
      if (u < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  /* region tour */
  useEffect(() => {
    if (!auto || hover || reduced) return undefined
    const id = setTimeout(() => setSel((s) => (s + 1) % SERVICE_AREAS.length), CYCLE_MS)
    return () => clearTimeout(id)
  }, [sel, auto, hover, reduced])

  /* phones: keep the selected region button in view in the sideways list */
  useEffect(() => {
    const ul = listRef.current
    if (!ul || ul.scrollWidth <= ul.clientWidth + 2) return
    const li = ul.children[sel]
    if (li) {
      try { ul.scrollTo({ left: li.offsetLeft - ul.offsetLeft - 14, behavior: 'smooth' }) } catch (e) { ul.scrollLeft = li.offsetLeft - ul.offsetLeft - 14 }
    }
  }, [sel])

  const choose = (i) => { setAuto(false); setSel(i) }
  const region = SERVICE_AREAS[sel]
  const path = 'cosmos://service-network/regions/' + regionSlug(region.region.en)

  const everyPlace = useMemo(() => {
    const all = []
    SERVICE_AREAS.forEach((r) => r.places.forEach((p) => all.push({ ...p, region: r.region })))
    return all
  }, [])

  const directory = useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = everyPlace.map((p) => ({ ...p, name: L(p), regionName: L(p.region) }))
    const out = q
      ? rows.filter((p) => [p.name, p.en, p.iso, p.regionName, p.region.en].some((s) => String(s).toLowerCase().includes(q)))
      : rows
    let cmp
    try { const c = new Intl.Collator(lang); cmp = (a, b) => c.compare(a.name, b.name) } catch (e) { cmp = (a, b) => a.name.localeCompare(b.name) }
    return out.sort(cmp)
  }, [everyPlace, query, L, lang])

  /* the strip scrolls one copy of the names after another, so it loops without a jump */
  const tickerCopy = (copy) => everyPlace.map((p) => (
    <span key={copy + p.iso}><b>{p.iso}</b> {L(p).toUpperCase()} <i>●</i></span>
  ))

  return (
    <>
      <Head>
        <title>{L(TX.metaTitle)}</title>
        <meta name="description" content={L(TX.metaDesc)} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#000005" />
        <link rel="canonical" href="https://cosmosledgerlabs.com/service-areas" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preload" href="/data/coverage-globe.json" as="fetch" crossOrigin="anonymous" />
        <meta property="og:title" content={L(TX.metaTitle)} />
        <meta property="og:description" content={L(TX.metaDesc)} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://cosmosledgerlabs.com/service-areas" />
        <meta property="og:site_name" content="COSMOS Ledger Labs" />
        <meta property="og:locale" content={ogLocale(lang)} />
        <meta property="og:image" content="https://cosmosledgerlabs.com/og-image.png" />
      </Head>

      <Nav />

      <main className={styles.page}>
        <div className={styles.wrap}>

          <header className={styles.hd}>
            <div>
              <div className={styles.tag}><span className={styles.dot} />{L(TX.tag)}</div>
              <h1 className={styles.h1}><TwoTone text={t('services', 'headAreas', lang)} /></h1>
              <p className={styles.lead}>
                {t('services', 'areasIntro', lang).replace('{n}', AREA_COUNT).replace(/[:：]\s*$/, isZh ? '。' : '.')}{' '}
                {L(TX.select)}
              </p>
            </div>
            <div className={styles.kpi}>
              <div><b>{String(counts[0]).padStart(2, '0')}</b><span>{L(TX.kCountries)}</span></div>
              <div><b>{String(counts[1]).padStart(2, '0')}</b><span>{L(TX.kRegions)}</span></div>
              <div><b>HQ</b><span>{L(TX.kHq)}</span></div>
            </div>
          </header>

          <section
            className={styles.con}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            aria-label={L(TX.coverage)}
          >
            <div className={styles.cbar}>
              <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
              <span className={styles.path} aria-hidden="true">
                <span key={path} className={styles.typed} style={{ '--n': path.length }}>{path}</span>
              </span>
              <span className={styles.ok}>● {L(TX.coverage)}</span>
            </div>

            <div className={styles.cbody}>
              <aside className={styles.side}>
                <div className={styles.lab}>{L(TX.regions)}</div>
                <ul ref={listRef}>
                  {SERVICE_AREAS.map((r, i) => (
                    <li key={r.region.en}>
                      <button
                        type="button"
                        className={i === sel ? styles.on : undefined}
                        aria-pressed={i === sel}
                        onClick={() => choose(i)}
                      >
                        <i aria-hidden="true" />
                        <span>{L(r.region)}</span>
                        <b aria-hidden="true">▸</b>
                        {i === sel && auto && !reduced ? (
                          <u key={sel} className={hover ? styles.paused : undefined} style={{ animationDuration: CYCLE_MS + 'ms' }} aria-hidden="true" />
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>

              <div className={styles.view}>
                <div className={styles.xh} aria-hidden="true">
                  <i className={styles.ca} /><i className={styles.cb} /><i className={styles.cd} /><i className={styles.ce} />
                  <div className={`${styles.ro} ${styles.rtl}`}>
                    {L(TX.target)} <b>{L(region.region)}</b><br />
                    {L(TX.centre)} <span ref={centreRef}>—</span>
                  </div>
                  <div className={`${styles.ro} ${styles.rtr}`}>
                    {L(TX.projection)} <b>{L(TX.ortho)}</b><br />
                    {L(TX.rotation)} <b ref={rotationRef}>—</b>
                  </div>
                  <div className={`${styles.ro} ${styles.rbl}`}>{L(TX.hq)} <b>{L(TX.toronto)}</b> · 43.65°N 79.38°W</div>
                  <div className={`${styles.ro} ${styles.rbr}`}>● {L(TX.selected)} &nbsp; ● {L(TX.served)} &nbsp; ○ {L(TX.notListed)}</div>
                </div>
                <CoverageGlobe
                  areas={SERVICE_AREAS}
                  selected={sel}
                  variant="console"
                  hqLabel={L(TX.hqLabel)}
                  centreRef={centreRef}
                  rotationRef={rotationRef}
                  className={styles.globe}
                  ariaLabel={L(TX.globe)}
                />
              </div>

              <div className={styles.det} aria-live="polite">
                <div className={styles.dh}>
                  <div className={styles.k}>{L(TX.detail)}</div>
                  <h2 key={'h' + sel} className={styles.dname}>{L(region.region)}</h2>
                  <span className={styles.st}><i />{L(TX.svcAvail)}</span>
                </div>
                <ul key={'r' + sel} className={styles.rows}>
                  {region.places.map((p, k) => (
                    <li key={p.iso} style={{ animationDelay: k * 45 + 'ms' }}>
                      <code>{p.iso}</code>
                      <span>{L(p)}</span>
                      <em>{L(TX.avail)}</em>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className={styles.cfoot}>
              <span className={styles.ft}>{L(TX.network)}</span>
              <div className={styles.tick} aria-hidden="true"><div className={styles.tk}>{tickerCopy('a')}{tickerCopy('b')}</div></div>
              <span className={styles.ft}>2026-12</span>
            </div>
          </section>

          <section className={styles.dir}>
            <div className={styles.dirh}>
              <h2>{L(TX.allHead)}</h2>
              <label className={styles.search}>
                <b aria-hidden="true">⌕</b>
                <input
                  type="search"
                  id="country-search"
                  name="country-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={L(TX.search)}
                  aria-label={L(TX.searchLabel)}
                  autoComplete="off"
                />
              </label>
            </div>
            {directory.length ? (
              <ul className={styles.idx}>
                {directory.map((p) => (
                  <li key={p.iso}>
                    <code>{p.iso}</code>
                    <span>{p.name}</span>
                    <small>{p.regionName}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.none}>{L(TX.none)}</p>
            )}
          </section>

        </div>
      </main>

      <Footer />
    </>
  )
}
