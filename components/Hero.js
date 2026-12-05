import Link from 'next/link'
import { useLang, pick } from '../lib/i18n'
import styles from './Hero.module.css'

/* 2.1 — Hero: technical delivery narrative; no funding language, no deck links.
   2026-09-24: headline now reads "Infrastructure & technical delivery for
   digital asset projects" (EN) / 為數位資產專案提供基礎設施與技術交付 (繁體),
   matching the page title.
   2026-12-05: hero is now two columns on desktop — text on the left, the
   4-layer delivery stack graphic on the right (stacks below the text on
   tablet / mobile). The graphic is inline SVG so it stays sharp at any size
   and its labels follow the language toggle. */

const T = {
  badge: { en: '// TRY THE LIVE DEMO', zh: '// 體驗線上演示' },
  title0: { en: 'INFRASTRUCTURE &', zh: '為數位資產專案提供' },
  title1: { en: 'TECHNICAL DELIVERY FOR', zh: '基礎設施與技術交付' },
  title2a: { en: 'DIGITAL ASSET', zh: '' },
  title2b: { en: ' PROJECTS', zh: '' },
  subline: {
    en: 'COSMOS LEDGER LABS  |  DIGITAL ASSET TECHNOLOGY SERVICES  |  TORONTO',
    zh: 'COSMOS LEDGER LABS  |  數位資產技術服務  |  多倫多',
  },
  body: {
    en: 'COSMOS builds the websites, dashboards, token infrastructure, claim portals, and integrations that digital asset teams need to launch and operate — engineered with the same discipline we apply to our own on-chain work.',
    zh: 'COSMOS 為數位資產團隊建置啟動與營運所需的網站、儀表板、代幣基礎設施、領取頁面與系統整合——以我們對待自身鏈上工作的同等工程紀律打造。',
  },
  btnServices: { en: 'VIEW SERVICES →', zh: '查看服務 →' },
  btnQuote: { en: 'REQUEST A QUOTE', zh: '索取報價' },
  stackAlt: {
    en: 'COSMOS delivery stack: websites and portals, dashboards and APIs, token infrastructure, built on the Solana ledger',
    zh: 'COSMOS 交付架構：網站與入口、儀表板與 API、代幣基礎設施，建構於 Solana 帳本之上',
  },
}

/* Stack layers, top to bottom */
const LAYERS = [
  { en: 'WEBSITES & PORTALS', zh: '網站與入口' },
  { en: 'DASHBOARDS & APIs', zh: '儀表板與 API' },
  { en: 'TOKEN INFRASTRUCTURE', zh: '代幣基礎設施' },
  { en: 'SOLANA LEDGER', zh: 'SOLANA 帳本' },
]

/* Geometry for the isometric plates */
const CX = 215        // stack centre x
const HW = 200        // half width of a plate
const HH = 62         // half height of a plate
const TOP_Y = 80      // centre y of the top plate
const GAP = 92        // vertical distance between plates
const LABEL_X = 450   // where the label text starts

const plate = (cy) =>
  `M ${CX} ${cy - HH} L ${CX + HW} ${cy} L ${CX} ${cy + HH} L ${CX - HW} ${cy} Z`

function DeliveryStack({ lang, label }) {
  const L = (obj) => { const v = pick(obj, lang); return v == null ? '' : v }
  const ys = LAYERS.map((_, i) => TOP_Y + i * GAP)
  const bottomY = ys[ys.length - 1]

  return (
    <svg
      className={styles.stackSvg}
      viewBox="0 8 700 420"
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="hsTopFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a3c55" stopOpacity=".95" />
          <stop offset="1" stopColor="#04161f" stopOpacity=".95" />
        </linearGradient>
        <linearGradient id="hsMidFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a1e2e" stopOpacity=".94" />
          <stop offset="1" stopColor="#030a12" stopOpacity=".94" />
        </linearGradient>
        <linearGradient id="hsBaseFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b3a44" stopOpacity=".95" />
          <stop offset="1" stopColor="#041a20" stopOpacity=".95" />
        </linearGradient>
        <pattern id="hsGrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(0,232,255,.12)" strokeWidth="1" />
        </pattern>
        <clipPath id="hsBaseClip">
          <path d={plate(bottomY)} />
        </clipPath>
        <filter id="hsGlow" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="hsSoftGlow" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* faint spine through the stack */}
      <line
        x1={CX} y1={TOP_Y} x2={CX} y2={bottomY}
        stroke="rgba(0,232,255,.25)" strokeWidth="1" strokeDasharray="3 5"
      />

      {/* plates drawn bottom → top so upper plates sit over lower ones */}
      {ys.slice().reverse().map((cy, ri) => {
        const i = ys.length - 1 - ri
        const isTop = i === 0
        const isBase = i === ys.length - 1
        return (
          <g key={i} className={isTop ? styles.stackTop : undefined}>
            <path
              d={plate(cy)}
              fill={isTop ? 'url(#hsTopFill)' : isBase ? 'url(#hsBaseFill)' : 'url(#hsMidFill)'}
              stroke={isTop ? '#22eaff' : isBase ? 'rgba(0,230,210,.7)' : 'rgba(0,200,255,.5)'}
              strokeWidth={isTop ? 2.2 : 1.4}
              filter={isTop ? 'url(#hsGlow)' : 'url(#hsSoftGlow)'}
            />
            {isBase && (
              <rect
                x={CX - HW} y={cy - HH} width={HW * 2} height={HH * 2}
                fill="url(#hsGrid)" clipPath="url(#hsBaseClip)"
              />
            )}
            {/* leader line from the plate's right corner to the label */}
            <line
              x1={CX + HW + 6} y1={cy} x2={LABEL_X - 10} y2={cy}
              stroke="rgba(0,200,255,.35)" strokeWidth="1"
            />
            <text
              x={LABEL_X} y={cy}
              dominantBaseline="middle"
              fill="#9fe9f7"
              className={styles.stackLabel}
            >
              {L(LAYERS[i])}
            </text>
          </g>
        )
      })}

      {/* core node on the second plate */}
      <circle
        cx={CX} cy={ys[1]} r="3.5" fill="#eaffff"
        filter="url(#hsSoftGlow)" className={styles.stackDot}
      />
    </svg>
  )
}

export default function Hero() {
  const { lang, isZh } = useLang()
  const L = (obj) => { const v = pick(obj, lang); return v == null ? '' : v }

  return (
    <section className={styles.hero} id="top">
      <div className={styles.inner}>
        <div className={styles.content}>
          {/* Hero badge = link to the live demo page (/flow) */}
          <Link
            href="/flow"
            className={styles.badge}
            style={{ textDecoration: 'none', cursor: 'pointer' }}
          >
            <span className={styles.dot}></span>
            {L(T.badge)}
          </Link>
          <h1 className={styles.title}>
            {isZh ? (
              <>
                <span className={styles.tw}>為<span className={styles.tc}>數位資產</span>專案提供</span>
                <span className={styles.tw}>基礎設施與技術交付</span>
              </>
            ) : (
              <>
                <span className={styles.tw}>{L(T.title0)}</span>
                <span className={styles.tw}>{L(T.title1)}</span>
                <span className={styles.tw}><span className={styles.tc}>{L(T.title2a)}</span>{L(T.title2b)}</span>
              </>
            )}
          </h1>
          <div className={styles.subline}>{L(T.subline)}</div>
          <div className={styles.gl}></div>
          <p className={styles.bodyTxt}>{L(T.body)}</p>
          {/* 2026-11-14: the two buttons are back (their text and styles were
              still here, but nothing displayed them). */}
          <div className={styles.btns}>
            <Link href="/services" className={styles.bp}>{L(T.btnServices)}</Link>
            <Link href="/#contact" className={styles.bs}>{L(T.btnQuote)}</Link>
          </div>
        </div>

        <div className={styles.visual}>
          <DeliveryStack lang={lang} label={L(T.stackAlt)} />
        </div>
      </div>
    </section>
  )
}
