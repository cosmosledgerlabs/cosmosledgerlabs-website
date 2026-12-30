import Head from 'next/head'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import { useLang, t, isRtl } from '../lib/i18n'
import { lastUpdated } from '../lib/lastUpdated'
import styles from '../styles/Legal.module.css'

/* Backup date only. The date shown on the page is filled in automatically
   from GitHub (see lib/lastUpdated.js); this one is used only if GitHub
   cannot be reached when the site is built. */
const UPDATED = '2026-09-25'

const SECTIONS = [
  {
    h: { en: 'GENERAL', zh: '一般聲明' },
    body: [
      {
        en: 'The content of this website is provided for general information only. While we keep it as accurate as we can, we make no representation or warranty that it is complete, current or error-free, and it may change without notice.',
        zh: '本網站內容僅供一般資訊參考。我們盡力維持內容正確，但不保證其完整、最新或無誤，且內容可能隨時變更，恕不另行通知。',
      },
    ],
  },
  {
    h: { en: 'NO ADVICE', zh: '不構成建議' },
    body: [
      {
        en: 'Nothing on this website is investment, legal, tax or accounting advice, and it should not be relied on as such. Obtain your own professional advice before making any decision.',
        zh: '本網站的任何內容均不構成投資、法律、稅務或會計建議，亦不應作為此類建議加以依賴。做出任何決定前，請自行諮詢專業人士。',
      },
    ],
  },
  {
    h: { en: 'SCOPE OF SERVICES', zh: '服務範圍' },
    body: [
      {
        en: 'Starvelle Labs (COSMOS Ledger Labs Inc.) is a software company providing technical delivery services. Other than fees for our own services, we do not receive, hold or custody funds or digital assets for clients or investors. Tools we deliver, including claim pages and token deployment, are operated by the client; we do not sell, distribute or market digital assets on a client\'s behalf, raise capital or introduce investors, provide market-making or liquidity services, or arrange, promise or facilitate exchange listings.',
        zh: 'Starvelle Labs (COSMOS Ledger Labs Inc.) 是一家提供技術交付服務的軟體公司。除收取我們自身服務的費用外，我們不代客戶或投資人收取、持有或保管任何資金或數位資產。我們交付的工具（包括領取頁面與代幣部署）由客戶自行操作；我們不代客戶銷售、分發或行銷數位資產，不為客戶募集資金或引介投資人，不提供造市或流動性服務，亦不安排、承諾或促成交易所上架。',
      },
    ],
  },
  {
    h: { en: 'DEMONSTRATIONS', zh: '演示說明' },
    body: [
      {
        en: 'All demonstrations on this website run on the Solana devnet test network. Devnet tokens have no monetary value. Demonstrations exist to show how our software works; they are not a promise of production performance or of any particular result.',
        zh: '本網站所有演示均在 Solana devnet 測試網上執行。測試網代幣不具任何金錢價值。演示僅用於展示我們軟體的運作方式，不構成對正式環境效能或任何特定結果的承諾。',
      },
    ],
  },
  {
    h: { en: 'THIRD PARTIES', zh: '第三方聲明' },
    body: [
      {
        en: 'Except where expressly identified as a partner, third-party tools and networks mentioned on this site are technologies we use; mention does not imply any partnership or endorsement. External links are provided for convenience only, and we are not responsible for the content of external sites.',
        zh: '除本網站明確標示為合作夥伴者外，本網站提及的第三方工具與網路為我們使用的技術，提及不代表任何合作或背書關係。外部連結僅為方便而提供，我們對外部網站的內容不承擔任何責任。',
      },
    ],
  },
  {
    h: { en: 'LIMITATION OF LIABILITY', zh: '責任限制' },
    body: [
      {
        en: 'To the maximum extent permitted by law, Starvelle Labs (COSMOS Ledger Labs Inc.) is not liable for any loss or damage arising from the use of, or reliance on, this website or its content. Services we provide to clients are governed by the written agreement for those services, not by this website.',
        zh: '在法律允許的最大範圍內，Starvelle Labs (COSMOS Ledger Labs Inc.) 對因使用或依賴本網站及其內容而產生的任何損失或損害不承擔責任。我們向客戶提供的服務以該服務的書面協議為準，而非本網站。',
      },
    ],
  },
  {
    h: { en: 'GOVERNING JURISDICTION', zh: '管轄聲明' },
    body: [
      {
        en: 'Starvelle Labs (COSMOS Ledger Labs Inc.) is incorporated in Ontario, Canada. This website is operated from Ontario, Canada. This site and this disclaimer are governed by the laws of the Province of Ontario and the federal laws of Canada applicable therein.',
        zh: 'Starvelle Labs (COSMOS Ledger Labs Inc.) 於加拿大安大略省註冊成立。本網站自加拿大安大略省營運。本網站及本聲明受安大略省法律及其適用之加拿大聯邦法律管轄。',
      },
    ],
  },
]

export async function getStaticProps() {
  return { props: { updated: await lastUpdated('pages/disclaimer.js', UPDATED) } }
}

export default function Disclaimer({ updated }) {
  const { lang: siteLang, choice, isZh } = useLang()
  /* Legal page: kept in English for every language except Chinese
     (2026-10-28, Osler requirement). */
  const lang = isZh ? 'zh' : 'en'
  const L = (obj) => (obj && (obj[lang] || obj.en)) || ''

  return (
    <>
      <Head>
        <title>{isZh ? '免責聲明 — Starvelle Labs' : 'Disclaimer — Starvelle Labs'}</title>
        <meta name="description" content={isZh
          ? 'Starvelle Labs 網站免責聲明：不構成建議、服務範圍與演示條款。'
          : 'Disclaimer for the Starvelle Labs website: no advice, scope of services, and demonstration terms.'} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#000005" />
        <link rel="canonical" href="https://starvellelabs.com/disclaimer" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta property="og:title" content={isZh ? '免責聲明 — Starvelle Labs' : 'Disclaimer — Starvelle Labs'} />
        <meta property="og:description" content={isZh ? 'Starvelle Labs 網站免責聲明。' : 'Disclaimer for the Starvelle Labs website.'} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://starvellelabs.com/disclaimer" />
        <meta property="og:site_name" content="Starvelle Labs" />
        <meta property="og:locale" content={isZh ? 'zh_TW' : 'en_CA'} />
      </Head>

      <Nav />

      <main className={styles.page} dir="ltr" lang={isZh ? (choice === 'zhs' ? 'zh-Hans' : 'zh-Hant') : 'en'}>
        <div className={styles.main}>

          <h1 className={styles.title}>{isZh ? '免責聲明' : 'DISCLAIMER'}</h1>
          <div className={styles.updated}>{t('legal', 'updated', lang)} {updated || UPDATED}</div>

          {isZh && <p className={styles.prevail}>{t('legal', 'prevail', lang)}</p>}
          {siteLang !== 'en' && !isZh && <p className={styles.prevail} style={{ whiteSpace: 'normal' }} dir={isRtl(siteLang) ? 'rtl' : 'ltr'}>{t('legal', 'englishOnly', siteLang)}</p>}

          {SECTIONS.map((s) => (
            <section key={s.h.en} className={styles.section}>
              <h2 className={styles.h2}>{L(s.h)}</h2>
              {s.body.map((p) => (
                <p key={p.en} className={styles.body}>{L(p)}</p>
              ))}
            </section>
          ))}

        </div>
      </main>

      <Footer />
    </>
  )
}
