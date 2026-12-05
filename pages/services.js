import Head from 'next/head'
import { useEffect, useRef } from 'react'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import { useLang, t, pick, ogLocale } from '../lib/i18n'
import styles from '../styles/Services.module.css'

/* 2026-10-28: countries and regions where website-building services are
   offered. To add or remove one, edit this list; the count shown on the
   page updates automatically. */
const SERVICE_AREAS = [
  {
    region: { en: 'NORTH AMERICA', zh: '北美洲' },
    places: [
      { en: 'United States', zh: '美國' },
      { en: 'Canada', zh: '加拿大' },
      { en: 'Mexico', zh: '墨西哥' },
      { en: 'Puerto Rico', zh: '波多黎各' },
      { en: 'Bahamas', zh: '巴哈馬' },
      { en: 'Barbados', zh: '巴巴多斯' },
      { en: 'Bermuda', zh: '百慕大' },
      { en: 'Cayman Islands', zh: '開曼群島' },
      { en: 'British Virgin Islands', zh: '英屬維爾京群島' },
      { en: 'Turks and Caicos Islands', zh: '特克斯和凱科斯群島' },
      { en: 'Antigua and Barbuda', zh: '安提瓜和巴布達' },
      { en: 'Saint Kitts and Nevis', zh: '聖基茨和尼維斯' },
      { en: 'Dominican Republic', zh: '多米尼加共和國' },
      { en: 'Aruba', zh: '阿魯巴' },
    ],
  },
  {
    region: { en: 'SOUTH AMERICA', zh: '南美洲' },
    places: [
      { en: 'Brazil', zh: '巴西' },
      { en: 'Argentina', zh: '阿根廷' },
      { en: 'Chile', zh: '智利' },
      { en: 'Uruguay', zh: '烏拉圭' },
    ],
  },
  {
    region: { en: 'CENTRAL AMERICA', zh: '中美洲' },
    places: [
      { en: 'Panama', zh: '巴拿馬' },
      { en: 'Costa Rica', zh: '哥斯達黎加' },
    ],
  },
  {
    region: { en: 'WESTERN EUROPE', zh: '西歐' },
    places: [
      { en: 'United Kingdom', zh: '英國' },
      { en: 'Ireland', zh: '愛爾蘭' },
      { en: 'France', zh: '法國' },
      { en: 'Germany', zh: '德國' },
      { en: 'Netherlands', zh: '荷蘭' },
      { en: 'Belgium', zh: '比利時' },
      { en: 'Luxembourg', zh: '盧森堡' },
      { en: 'Switzerland', zh: '瑞士' },
      { en: 'Austria', zh: '奧地利' },
      { en: 'Monaco', zh: '摩納哥' },
      { en: 'Liechtenstein', zh: '列支敦士登' },
      { en: 'Andorra', zh: '安道爾' },
    ],
  },
  {
    region: { en: 'SOUTHERN EUROPE', zh: '南歐' },
    places: [
      { en: 'Italy', zh: '意大利' },
      { en: 'Spain', zh: '西班牙' },
      { en: 'Portugal', zh: '葡萄牙' },
      { en: 'Greece', zh: '希臘' },
      { en: 'Malta', zh: '馬耳他' },
      { en: 'Cyprus', zh: '塞浦路斯' },
      { en: 'San Marino', zh: '聖馬力諾' },
      { en: 'Gibraltar', zh: '直布羅陀' },
    ],
  },
  {
    region: { en: 'NORTHERN EUROPE', zh: '北歐' },
    places: [
      { en: 'Sweden', zh: '瑞典' },
      { en: 'Denmark', zh: '丹麥' },
      { en: 'Norway', zh: '挪威' },
      { en: 'Finland', zh: '芬蘭' },
      { en: 'Iceland', zh: '冰島' },
    ],
  },
  {
    region: { en: 'EASTERN EUROPE', zh: '東歐' },
    places: [
      { en: 'Poland', zh: '波蘭' },
      { en: 'Czech Republic', zh: '捷克' },
      { en: 'Slovakia', zh: '斯洛伐克' },
      { en: 'Slovenia', zh: '斯洛文尼亞' },
      { en: 'Croatia', zh: '克羅地亞' },
      { en: 'Hungary', zh: '匈牙利' },
      { en: 'Romania', zh: '羅馬尼亞' },
      { en: 'Bulgaria', zh: '保加利亞' },
      { en: 'Estonia', zh: '愛沙尼亞' },
      { en: 'Latvia', zh: '拉脫維亞' },
      { en: 'Lithuania', zh: '立陶宛' },
    ],
  },
  {
    region: { en: 'BRITISH CROWN DEPENDENCIES', zh: '英倫附屬' },
    places: [
      { en: 'Jersey', zh: '澤西島' },
      { en: 'Isle of Man', zh: '馬恩島' },
    ],
  },
  {
    region: { en: 'EAST & SOUTHEAST ASIA', zh: '東亞／東南亞' },
    places: [
      { en: 'Japan', zh: '日本' },
      { en: 'South Korea', zh: '韓國' },
      { en: 'Hong Kong', zh: '香港' },
      { en: 'Macau', zh: '澳門' },
      { en: 'Taiwan', zh: '台灣' },
      { en: 'Singapore', zh: '新加坡' },
      { en: 'Malaysia', zh: '馬來西亞' },
      { en: 'Brunei', zh: '文萊' },
      { en: 'Thailand', zh: '泰國' },
    ],
  },
  {
    region: { en: 'OCEANIA', zh: '大洋洲' },
    places: [
      { en: 'Australia', zh: '澳大利亞' },
      { en: 'New Zealand', zh: '新西蘭' },
    ],
  },
  {
    region: { en: 'MIDDLE EAST', zh: '中東' },
    places: [
      { en: 'United Arab Emirates', zh: '阿聯酋' },
      { en: 'Saudi Arabia', zh: '沙特阿拉伯' },
      { en: 'Qatar', zh: '卡塔爾' },
      { en: 'Kuwait', zh: '科威特' },
      { en: 'Bahrain', zh: '巴林' },
      { en: 'Oman', zh: '阿曼' },
      { en: 'Israel', zh: '以色列' },
      { en: 'Mauritius', zh: '毛里求斯' },
      { en: 'Seychelles', zh: '塞舌爾' },
      { en: 'Maldives', zh: '馬爾代夫' },
    ],
  },
]
const AREA_COUNT = SERVICE_AREAS.reduce((n, r) => n + r.places.length, 0)

const SERVICES = [
  {
    n: '01',
    name: { en: 'DASHBOARDS & INTERFACES', zh: '儀表板與介面' },
    lead: {
      en: 'Custom dashboards that bring scattered on-chain and off-chain data into one view.',
      zh: '客製化儀表板，將分散的鏈上與鏈下資料整合到單一畫面。',
    },
    items: [
      { en: 'Holder counts and address distribution', zh: '持有人數量與地址分佈' },
      { en: 'Vesting and unlock progress', zh: '歸屬與解鎖進度' },
      { en: 'Treasury balances and transaction flow', zh: '金庫餘額與交易流向' },
      { en: 'Activity logs and audit trails', zh: '活動紀錄與稽核軌跡' },
      { en: 'Role-based permissions and approvals', zh: '角色權限與審批流程' },
      { en: 'Exportable reports', zh: '可匯出報表' },
    ],
    price: 'US$8,000',
    time: { en: '4–6 WEEKS', zh: '4–6 週' },
    /* 2026-12-05: big two-line title + picture (hero-style layout) */
    title2: { en: 'DASHBOARDS &\nINTERFACES', zh: '儀表板\n與介面' },
    img: {
      src: '/services/service-dashboards.webp',
      w: 1280,
      h: 720,
      alt: {
        en: 'Data dashboards: a 3D block chart of live data with callouts for 12,480 holders, US$1.92M 24-hour volume and 318 transactions per minute',
        zh: '數據儀表板：以立體方塊圖呈現即時資料，標示持有人數 12,480、24 小時交易量 US$1.92M、每分鐘 318 筆交易',
      },
    },
  },
  {
    n: '02',
    name: { en: 'WEBSITES & LANDING PAGES', zh: '網站與登陸頁' },
    lead: {
      en: 'Marketing sites, documentation and landing pages, built to be handed over to your team.',
      zh: '行銷網站、技術文件與登陸頁，建置後完整移交給您的團隊。',
    },
    items: [
      { en: 'Design and front-end build', zh: '設計與前端建置' },
      { en: 'Content structure and layout', zh: '內容架構與版面配置' },
      { en: 'Documentation and whitepaper pages', zh: '技術文件與白皮書頁面' },
      { en: 'Deployment and full source code handover', zh: '部署與完整原始碼移交' },
    ],
    price: 'US$3,800',
    time: { en: '4–6 WEEKS', zh: '4–6 週' },
    /* 2026-12-05: big two-line title + picture (hero-style layout) */
    title2: { en: 'WEBSITES &\nLANDING PAGES', zh: '網站與\n登陸頁' },
    img: {
      src: '/services/service-websites.webp',
      w: 1280,
      h: 720,
      alt: {
        en: 'Corporate websites: a website shown on desktop, tablet and phone screens, labelled all screens and 98 / 100 page speed',
        zh: '企業網站：同一網站呈現在桌機、平板與手機畫面上，標示「全螢幕適用」與網頁速度 98／100',
      },
    },
  },
  {
    n: '03',
    name: { en: 'TOKEN DEPLOYMENT', zh: '代幣部署' },
    lead: {
      en: 'Technical execution and configuration using established, audited tooling. We configure — we do not sell, distribute or market your token.',
      zh: '使用成熟且已稽核的工具進行技術執行與設定。我們負責設定——不銷售、不分發、不行銷您的代幣。',
    },
    items: [
      { en: 'Token deployment (SPL / ERC-20)', zh: '代幣部署（SPL / ERC-20）' },
      { en: 'Metadata and on-chain identity', zh: '中繼資料與鏈上識別' },
      { en: 'Vesting and lock configuration', zh: '歸屬與鎖倉設定' },
      { en: 'Written parameter documentation', zh: '參數設定書面文件' },
      { en: 'Testnet rehearsal, then mainnet execution', zh: '測試網演練後再執行主網' },
    ],
    price: 'US$3,800',
    time: { en: '4–6 WEEKS', zh: '4–6 週' },
    /* 2026-12-05: big two-line title + picture (hero-style layout) */
    title2: { en: 'TOKEN\nDEPLOYMENT', zh: '代幣\n部署' },
    img: {
      src: '/services/service-token-deployment.webp',
      w: 1280,
      h: 720,
      alt: {
        en: 'Token deployment: hexagonal deploy diagram for SPL and ERC-20 tokens across multiple chains, with deployment status confirmed',
        zh: '代幣部署：以六角形圖示呈現 SPL 與 ERC-20 代幣的多鏈部署流程，並顯示部署完成狀態',
      },
    },
  },
  {
    n: '04',
    name: { en: 'CLAIM PORTALS', zh: '領取頁面' },
    lead: {
      en: 'A branded claim interface that you operate; recipients connect a wallet to claim their allocation.',
      zh: '品牌化的領取介面，由您自行營運；領取者連接錢包即可領取其配額。',
    },
    items: [
      { en: 'White-label UI under your own domain', zh: '白牌介面，架設於您自己的網域' },
      { en: 'Wallet connection and claim flow', zh: '錢包連接與領取流程' },
      { en: 'Recipient list handling', zh: '領取名單處理' },
      { en: 'Testnet rehearsal before launch', zh: '上線前測試網演練' },
    ],
    price: 'US$3,000',
    time: { en: '4–6 WEEKS', zh: '4–6 週' },
    /* 2026-12-05: big two-line title + picture (hero-style layout) */
    title2: { en: 'CLAIM\nPORTALS', zh: '領取\n頁面' },
    img: {
      src: '/services/service-claim-portals.webp',
      w: 1280,
      h: 720,
      alt: {
        en: 'Claim portals: a connected wallet linked to a claim dial showing 1,250.00 of 2,500.00 tokens claimable on a vesting schedule, with an eligibility check and a Claim Tokens button',
        zh: '領取頁面：已連接的錢包連到領取儀表，依歸屬時程顯示 2,500.00 中可領取 1,250.00 枚代幣，並附資格驗證與「領取代幣」按鈕',
      },
    },
  },
  {
    n: '05',
    name: { en: 'DATA INTEGRATION & APIs', zh: '資料整合與 API' },
    lead: {
      en: 'Connect on-chain data to the systems your business already runs on.',
      zh: '將鏈上資料串接到您現有的營運系統。',
    },
    items: [
      { en: 'Indexing and data pipelines', zh: '索引與資料管線' },
      { en: 'APIs and webhooks', zh: 'API 與 webhook' },
      { en: 'Reporting and internal tooling', zh: '報表與內部工具' },
      { en: 'Monitoring setup', zh: '監控設定' },
    ],
    price: 'US$8,000',
    time: { en: '4–6 WEEKS', zh: '4–6 週' },
    /* 2026-12-05: big two-line title + picture (hero-style layout) */
    title2: { en: 'DATA INTEGRATION\n& APIs', zh: '資料整合\n與 API' },
    img: {
      src: '/services/service-data-integration-v2.webp',
      w: 1280,
      h: 720,
      alt: {
        en: 'Data integration and APIs: a live data-stream screen with flowing wave lines and on-chain addresses, two bar-chart panels below, connected over REST and webhooks',
        zh: '資料整合與 API：即時資料串流畫面，呈現流動的波形線與鏈上地址，下方兩個長條圖面板，透過 REST 與 Webhook 連接',
      },
    },
  },
  {
    n: '06',
    name: { en: 'CONTRACT FRONT-ENDS', zh: '合約前端介面' },
    lead: {
      en: 'Human-usable interfaces for the smart contracts you already have.',
      zh: '為您既有的智能合約打造一般人也能操作的介面。',
    },
    items: [
      { en: 'Interface design and build', zh: '介面設計與建置' },
      { en: 'Contract interaction layer', zh: '合約互動層' },
      { en: 'Transaction handling and error states', zh: '交易處理與錯誤狀態' },
    ],
    price: 'US$6,000',
    time: { en: '4–6 WEEKS', zh: '4–6 週' },
    /* 2026-12-05: big two-line title + picture (hero-style layout) */
    title2: { en: 'CONTRACT\nFRONT-ENDS', zh: '合約\n前端介面' },
    img: {
      src: '/services/service-contract-front-ends.webp',
      w: 1280,
      h: 720,
      alt: {
        en: 'Smart contract front-ends: a phone screen confirming a stake of 500 tokens with network, fee and contract details and a Sign button, connected to a smart contract with stake, withdraw and event functions',
        zh: '智能合約前端介面：手機畫面確認質押 500 枚代幣，顯示網路、手續費與合約資訊及「簽署」按鈕，並連接到具有質押、提領與事件功能的智能合約',
      },
    },
  },
  {
    n: '07',
    name: { en: 'TECHNICAL ADVISORY', zh: '技術顧問諮詢' },
    lead: {
      en: 'Direct technical consultation on your digital asset project, including website and development questions. Billed hourly.',
      zh: '針對您的數位資產專案提供直接技術諮詢，包括網站與開發相關問題。按小時計費。',
    },
    items: [
      { en: 'Architecture and technology choices', zh: '架構與技術選型' },
      { en: 'Website and development planning', zh: '網站與開發規劃' },
      { en: 'Review of existing builds and vendor work', zh: '既有成果與外包工作審閱' },
      { en: '2-hour minimum', zh: '最少 2 小時' },
    ],
    price: 'US$380',
    fixed: true,
    time: { en: 'PER HOUR', zh: '每小時' },
    /* 2026-12-05: big two-line title + picture (hero-style layout) */
    title2: { en: 'TECHNICAL\nADVISORY', zh: '技術\n顧問諮詢' },
    img: {
      src: '/services/service-technical-advisory.webp',
      w: 1280,
      h: 720,
      alt: {
        en: 'Technical advisory: a direct line between your question and our answer, billed hourly with a one-hour minimum, covering architecture, website and development',
        zh: '技術顧問諮詢：您的問題與我們的解答之間的直接聯繫，按小時計費、最少一小時，涵蓋架構、網站與開發',
      },
    },
  },
  {
    n: '08',
    name: { en: 'UNLIMITED ADVISORY PACKAGE', zh: '無限諮詢套餐' },
    lead: {
      en: 'Unlimited technical consultation for one project, for 6 months from purchase, at a single fixed price.',
      zh: '單一專案不限次數技術諮詢，自購買日起 6 個月內有效，一次固定價格。',
    },
    items: [
      { en: 'No hourly limit for the covered project', zh: '所涵蓋專案不限時數' },
      { en: 'Website and development questions included', zh: '包含網站與開發相關問題' },
      { en: 'One project per package', zh: '每個套餐限一個專案' },
    ],
    price: 'US$2,000',
    fixed: true,
    time: { en: 'PER PROJECT', zh: '每個專案' },
    /* 2026-12-05: big two-line title + picture (hero-style layout) */
    title2: { en: 'UNLIMITED\nADVISORY', zh: '無限\n諮詢套餐' },
    img: {
      src: '/services/service-unlimited-advisory.webp',
      w: 1280,
      h: 720,
      alt: {
        en: 'Unlimited advisory: one project, no hourly limits, a single fixed price, shown with an infinity symbol and a six-month timeline',
        zh: '無限諮詢：單一專案、不限時數、一次固定價格，以無限符號與六個月時間軸呈現',
      },
    },
  },
]

const PROCESS = [
  {
    n: '01',
    title: { en: 'SCOPE CALL', zh: '需求會議' },
    d: {
      en: 'Thirty minutes. We define exactly what is delivered and what is not.',
      zh: '三十分鐘。明確界定交付範圍與不包含的項目。',
    },
  },
  {
    n: '02',
    title: { en: 'FIXED QUOTE', zh: '固定報價' },
    d: {
      en: 'Written scope, fixed price, fixed timeline. Build work is never billed hourly, and scope does not creep.',
      zh: '書面範圍、固定價格、固定時程。建置工作不按小時計費，不擴張範圍。',
    },
  },
  {
    n: '03',
    title: { en: 'BUILD', zh: '建置' },
    d: {
      en: 'Weekly written updates. You see progress, not promises.',
      zh: '每週書面進度更新。您看到的是實際進度，而不只是口頭承諾。',
    },
  },
  {
    n: '04',
    title: { en: 'HANDOVER', zh: '交付' },
    d: {
      en: 'Source code in a repository you own. All credentials transferred. No vendor lock-in.',
      zh: '原始碼存放於您擁有的程式碼庫。所有憑證移交。不綁定供應商。',
    },
  },
]

const EXCLUSIONS = [
  { en: 'Sell, distribute or market digital assets on behalf of clients', zh: '代客戶銷售、分發或行銷數位資產' },
  { en: 'Receive, hold or custody funds or digital assets for clients or investors (other than fees for our own services)', zh: '代客戶或投資人收取、持有或保管資金或數位資產（我們自身服務的費用除外）' },
  { en: 'Raise capital for clients or introduce investors', zh: '為客戶募集資金或引介投資人' },
  { en: 'Provide market making or liquidity services', zh: '提供造市或流動性服務' },
  { en: 'Arrange, promise or facilitate exchange listings', zh: '安排、承諾或促成交易所上架' },
  { en: 'Provide investment, legal, tax or accounting advice', zh: '提供投資、法律、稅務或會計建議' },
]

/* Straight right edge for the two short notes on this page (the fee box and
   the multi-chain note), English on phones only. Each line keeps its whole
   words; the leftover space at the end of a line is shared as a tiny amount
   between the letters and the rest between the words, so no gap gets large.
   Nothing else on the site is affected. */
function fitLines(el) {
  if (!el) return
  // If React has replaced the text (e.g. after a language switch), the plain
  // text is the new original; otherwise use the text saved before splitting.
  const fitted = el.dataset.fitText !== undefined && el.querySelector('span')
  const original = fitted ? el.dataset.fitText : el.textContent
  el.textContent = original
  delete el.dataset.fitText
  if (window.innerWidth > 480) return
  const cs = getComputedStyle(el)
  const fs = parseFloat(cs.fontSize)
  const words = original.replace(/\s+/g, ' ').trim().split(' ')
  el.dataset.fitText = original
  el.textContent = ''
  const spans = words.map((w, i) => {
    const s = document.createElement('span')
    s.textContent = w
    s.style.whiteSpace = 'nowrap' // keep words like "EVM-compatible" whole
    el.appendChild(s)
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '))
    return s
  })
  const lines = []
  let cur = []
  let top = null
  spans.forEach((s) => {
    const t = s.offsetTop
    if (top === null || Math.abs(t - top) < 3) cur.push(s.textContent)
    else { lines.push(cur); cur = [s.textContent] }
    top = t
  })
  lines.push(cur)
  const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
  const baseLs = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) || 0
  el.textContent = ''
  lines.forEach((ln, i) => {
    const line = document.createElement('span')
    line.textContent = ln.join(' ')
    line.style.display = 'block'
    el.appendChild(line)
    if (i === lines.length - 1 || ln.length < 2) return
    line.style.display = 'inline-block'
    line.style.whiteSpace = 'nowrap'
    const natural = line.getBoundingClientRect().width
    const chars = line.textContent.length
    const ls = Math.max(0, Math.min(((avail - natural) * 0.65) / chars, 0.07 * fs))
    line.style.display = 'block'
    line.style.letterSpacing = (baseLs + ls).toFixed(3) + 'px'
    line.style.textAlign = 'justify'
    line.style.textAlignLast = 'justify'
  })
}

/* 2026-09-24: multi-chain note — English, phones only.
   Shown on exactly TWO lines with both edges straight: the note is split at
   the word boundary that gives the two most even lines, the text size is set
   so the longer line exactly fills the width, and the shorter line is spread
   to the same width (a little between the letters, the rest between the
   words). Words are never split. If the text would have to go below 9px,
   the note is simply shown as normal left-aligned text instead. */
function fitTwoLines(el) {
  if (!el) return
  if (el.dataset.fitText === undefined) el.dataset.fitText = el.textContent
  const original = el.dataset.fitText
  el.textContent = original
  el.style.fontSize = ''
  el.style.letterSpacing = ''
  el.style.wordSpacing = ''
  if (window.innerWidth > 480) return
  const words = original.replace(/\s+/g, ' ').trim().split(' ')
  if (words.length < 4) return
  const avail = el.clientWidth
  const probe = document.createElement('span')
  probe.style.whiteSpace = 'nowrap'
  el.textContent = ''
  el.appendChild(probe)
  const width = (str) => { probe.textContent = str; return probe.getBoundingClientRect().width }
  let best = null
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(' ')
    const b = words.slice(k).join(' ')
    const m = Math.max(width(a), width(b))
    if (!best || m < best.m) best = { a, b, m }
  }
  const fs0 = parseFloat(getComputedStyle(el).fontSize)
  const fs = Math.floor(fs0 * Math.min(1, (avail / best.m) * 0.985) * 10) / 10
  if (fs < 9) { el.textContent = original; return }
  el.style.fontSize = fs + 'px'
  el.textContent = ''
  ;[best.a, best.b].forEach((txt) => {
    const line = document.createElement('span')
    line.textContent = txt
    line.style.display = 'inline-block'
    line.style.whiteSpace = 'nowrap'
    el.appendChild(line)
    const natural = line.getBoundingClientRect().width
    const ls = Math.max(0, ((avail - natural) * 0.6) / txt.length)
    line.style.display = 'block'
    line.style.letterSpacing = ls.toFixed(3) + 'px'
    line.style.textAlign = 'justify'
    line.style.textAlignLast = 'justify'
  })
}

export default function Services() {
  const { lang, isZh } = useLang()
  const noteRef = useRef(null)
  const feeRef = useRef(null)

  useEffect(() => {
    const fit = () => {
      /* 2026-09-24: the multi-chain note (noteRef) is no longer stretched to
         the right edge on phones — it keeps normal word spacing. Only the
         fee note is still fitted. */
      /* 2026-10-28: line fitting is tuned for English only; every other
         language is shown with normal spacing, as Chinese already was. */
      if (lang === 'en') { try { fitTwoLines(noteRef.current) } catch (e) {} }
      ;[feeRef.current].forEach((el) => {
        if (!el) return
        if (lang !== 'en') {
          if (el.dataset.fitText !== undefined && el.querySelector('span')) el.textContent = el.dataset.fitText
          delete el.dataset.fitText
          return
        }
        try { fitLines(el) } catch (e) {}
      })
    }
    fit()
    let timer
    const onResize = () => { clearTimeout(timer); timer = setTimeout(fit, 150) }
    window.addEventListener('resize', onResize)
    /* Phones and in-app browsers (WeChat, Huawei) often draw the page first
       with a stand-in font and swap in the real one a moment later. Re-fit
       once the note's own font has actually loaded, and again whenever any
       font finishes loading, so the lines always match the font on screen. */
    const fonts = document.fonts
    if (fonts) {
      if (fonts.ready) fonts.ready.then(fit)
      if (fonts.load) fonts.load("400 12.5px 'Share Tech Mono'").then(fit).catch(() => {})
      if (fonts.addEventListener) fonts.addEventListener('loadingdone', onResize)
    }
    return () => {
      window.removeEventListener('resize', onResize)
      clearTimeout(timer)
      if (fonts && fonts.removeEventListener) fonts.removeEventListener('loadingdone', onResize)
    }
  }, [lang, isZh])
  const L = (obj) => { const v = pick(obj, lang); return v == null ? '' : v }

  return (
    <>
      <Head>
        <title>{t('services', 'metaTitle', lang)}</title>
        <meta name="description" content={L({ en: 'Software development for digital asset projects: dashboards, websites, deployment execution and data integration. Fixed timelines, fixed prices, full IP handover. Toronto, Canada.', zh: '數位資產專案軟體開發：儀表板、網站、部署執行與資料整合。固定時程、固定價格、完整智慧財產權移交。加拿大多倫多。' })} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#000005" />
        <link rel="canonical" href="https://cosmosledgerlabs.com/services" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

        <meta property="og:title" content={L({ en: 'Digital Asset Technology Services — COSMOS Ledger Labs', zh: '數位資產技術服務 — COSMOS Ledger Labs' })} />
        <meta property="og:description" content={L({ en: 'Dashboards, websites, deployment execution and data integration for digital asset projects. Fixed timelines, fixed prices, full IP handover.', zh: '為數位資產專案提供儀表板、網站、部署執行與資料整合。固定時程、固定價格、完整智慧財產權移交。' })} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://cosmosledgerlabs.com/services" />
        <meta property="og:site_name" content="COSMOS Ledger Labs" />
        <meta property="og:locale" content={ogLocale(lang)} />
        <meta property="og:image" content="https://cosmosledgerlabs.com/og-image.png" />
      </Head>

      <Nav />

      <main className={styles.page}>
        <div className={styles.wrap}>

          <header className={styles.hero}>
            <div className={styles.badge}>
              <span className={styles.dot}></span>
              {t('services', 'badge', lang)}
            </div>
            <h1 className={styles.title}>
              {isZh ? (
                <>
                  <span className={styles.tw}>為<span className={styles.tc}>數位資產</span>專案提供</span>
                  <span className={styles.tw}>基礎設施與技術交付</span>
                </>
              ) : (
                <>
                  <span className={styles.tw}>{t('services', 'title0', lang)}</span>
                  <span className={styles.tw}>{t('services', 'title1', lang)}</span>
                  <span className={styles.tw}>
                    <span className={styles.tc}>{t('services', 'title2a', lang)}</span>
                    {' '}
                    {t('services', 'title2b', lang)}
                  </span>
                </>
              )}
            </h1>
            <div className={styles.subline}>{t('services', 'subline', lang)}</div>
            <div className={styles.gl}></div>
            <p className={styles.lede}>{t('services', 'lede', lang)}</p>
          </header>

          <hr className="divider" />

          <section className={styles.section} id="services">
            <div className="sec-tag">{t('services', 'tagServices', lang)} <div className="sec-tag-line" /></div>
            <h2 className={styles.secTitle}>{t('services', 'headServices', lang)}</h2>

            <div className={styles.ledger}>
              {SERVICES.map((s) => s.img ? (
                /* 2026-12-05: service with a picture — laid out like the home
                   page hero: big two-tone title, divider, text and price on
                   the left; the picture on the right. */
                <div key={s.n} className={styles.feature}>
                  <div className={styles.featText}>
                    <div className={styles.featTag}>
                      <span className={styles.dot}></span>
                      {'// ' + (isZh ? '服務 ' : 'SERVICE ') + s.n}
                    </div>
                    <h3 className={styles.featTitle}>
                      {L(s.title2 || s.name).split('\n').map((line, i) => (
                        <span key={i} className={i === 1 ? styles.tc : undefined}>{line}</span>
                      ))}
                    </h3>
                    <div className={styles.featLine}></div>
                    <p className={styles.featLead}>{L(s.lead)}</p>
                    <ul className={styles.featList}>
                      {s.items.map((it) => <li key={it.en}>{L(it)}</li>)}
                    </ul>
                    <div className={styles.featMeta}>
                      <span className={styles.featPrice}>
                        {s.fixed ? '' : t('services', 'priceFrom', lang) + ' '}{s.price}
                      </span>
                      <span className={styles.featTime}>{L(s.time)}</span>
                    </div>
                  </div>
                  <figure className={styles.featFig}>
                    <img
                      src={s.img.src}
                      width={s.img.w}
                      height={s.img.h}
                      alt={L(s.img.alt)}
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                </div>
              ) : (
                <div key={s.n} className={styles.row}>
                  <div className={styles.rowHead}>
                    <span className={styles.rowNum}>{s.n}</span>
                    <span className={styles.rowName}>{L(s.name)}</span>
                  </div>
                  <div className={styles.rowText}>
                    {L(s.lead)} {s.items.map((it) => L(it)).join(' // ')}
                  </div>
                  <div className={styles.rowMeta}>
                    <span className={styles.price}>
                      {s.fixed ? '' : t('services', 'priceFrom', lang) + ' '}{s.price}
                    </span>
                    <span className={styles.time}>{L(s.time)}</span>
                  </div>
                </div>
              ))}
            </div>

            <p key={lang} ref={noteRef} className={styles.note} style={isZh ? undefined : { textAlign: 'start', textAlignLast: 'start' }}>{t('services', 'note', lang)}</p>
          </section>

          <hr className="divider" />

          <section className={styles.section} id="process">
            <div className="sec-tag">{t('services', 'tagProcess', lang)} <div className="sec-tag-line" /></div>
            <h2 className={styles.secTitle}>{t('services', 'headProcess', lang)}</h2>
            <div className={styles.processGrid}>
              {PROCESS.map((p) => (
                <div key={p.n} className={styles.processCard}>
                  <div className={styles.processNum}>{p.n}</div>
                  <div className={styles.processTitle}>{L(p.title)}</div>
                  <div className={styles.processText}>{L(p.d)}</div>
                </div>
              ))}
            </div>
            <div className={styles.steelCard}>
              <p className={styles.plainText}>{t('services', 'partnerNote', lang)}</p>
            </div>
          </section>

          <hr className="divider" />

          <section className={styles.section} id="scope">
            <div className="sec-tag">{t('services', 'tagScope', lang)} <div className="sec-tag-line" /></div>
            <h2 className={styles.secTitle}>{t('services', 'headScope', lang)}</h2>
            <p className={styles.secBody}>{t('services', 'scopeIntro', lang)}</p>
            <div className={styles.exclusionGrid}>
              {EXCLUSIONS.map((e) => (
                <div key={e.en} className={styles.exclusion}>
                  <span className={styles.ex}>×</span>
                  <span>{L(e)}</span>
                </div>
              ))}
            </div>
            <div className={styles.steelCard}>
              <p ref={feeRef} className={styles.plainStrong}>{t('services', 'feeNote', lang)}</p>
            </div>
          </section>

          <hr className="divider" />

          <section className={styles.section} id="security">
            <div className="sec-tag">{t('services', 'tagSecurity', lang)} <div className="sec-tag-line" /></div>
            <h2 className={styles.secTitle}>{t('services', 'headSecurity', lang)}</h2>
            <div className={styles.steelCard}>
              <p className={styles.plainText}>{t('services', 'securityText', lang)}</p>
            </div>
          </section>

          <hr className="divider" />

          <section className={styles.section} id="areas">
            <div className="sec-tag">{t('services', 'tagAreas', lang)} <div className="sec-tag-line" /></div>
            <h2 className={styles.secTitle}>{t('services', 'headAreas', lang)}</h2>
            <p className={styles.secBody}>{t('services', 'areasIntro', lang).replace('{n}', AREA_COUNT)}</p>
            <div className={styles.areaGrid}>
              {SERVICE_AREAS.map((r) => (
                <div key={r.region.en} className={styles.areaCard}>
                  <div className={styles.areaHead}>
                    <span>{L(r.region)}</span>
                    <span className={styles.areaCount}>{r.places.length}</span>
                  </div>
                  <ul className={styles.areaList}>
                    {r.places.map((p) => (
                      <li key={p.en}>{L(p)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <hr className="divider" />

          <section className={styles.section} id="enquiry">
            <div className="sec-tag">{t('services', 'tagContact', lang)} <div className="sec-tag-line" /></div>
            <h2 className={styles.secTitle}>{t('services', 'headContact', lang)}</h2>
            <div className={styles.steelCard}>
              <p className={styles.plainText}>{t('services', 'contactText', lang)}</p>
              <div className={styles.contactEmail}>
                <a href={isZh ? 'mailto:info@cosmosledgerlabs.com?subject=%E6%9C%8D%E5%8B%99%E6%B4%BD%E8%A9%A2' : 'mailto:info@cosmosledgerlabs.com?subject=Service%20Enquiry'} style={{ color: 'inherit', textDecoration: 'none' }}>
                  ✉ info@cosmosledgerlabs.com
                </a>
              </div>
              <div className={styles.contactLocation}>{t('services', 'contactLocation', lang)}</div>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </>
  )
}
