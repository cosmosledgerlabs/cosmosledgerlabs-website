import Head from 'next/head'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import { useLang, t, isRtl } from '../lib/i18n'
import { lastUpdated } from '../lib/lastUpdated'
import { linkMail } from '../lib/mail'
import styles from '../styles/Legal.module.css'

/* A long email address cannot be split, so in a justified paragraph the
   line before it was stretched with big gaps. The address (with its closing
   punctuation) is placed on its own line instead, so no line is stretched. */
const MAIL_RE = /(info@cosmosledgerlabs\.com[.。，,]?)/
function withMail(text, inline) {
  if (typeof text !== 'string' || !MAIL_RE.test(text)) return text
  const parts = text.split(MAIL_RE)
  return parts.map((part, i) => {
    if (!MAIL_RE.test(part)) {
      /* Marked paragraphs: the word before the email is held on the same
         line as the email, so the email is never left on a line by itself. */
      if (inline && i + 1 < parts.length && MAIL_RE.test(parts[i + 1])) {
        const trimmed = part.replace(/\s+$/, '')
        const cut = Math.max(trimmed.lastIndexOf(' '), trimmed.lastIndexOf('，'))
        return <span key={i}>{trimmed.slice(0, cut + 1)}<span className={styles.mailKeep}>{trimmed.slice(cut + 1)} <span className={styles.mailSmall}>{linkMail(parts[i + 1])}</span></span></span>
      }
      return part
    }
    if (inline) return null
    return <span key={i} className={styles.mailLine}>{linkMail(part)}</span>
  })
}

/* Backup date only. The date shown on the page is filled in automatically
   from GitHub (see lib/lastUpdated.js); this one is used only if GitHub
   cannot be reached when the site is built. */
const UPDATED = '2026-12-30'

const SECTIONS = [
  {
    h: { en: 'WHO WE ARE', zh: '我們是誰' },
    body: [
      {
        en: 'This website is operated by COSMOS Ledger Labs Inc., a digital asset technology company based in Toronto, Ontario, Canada. For anything in this policy, contact us at:',
        zh: '本網站由 COSMOS Ledger Labs Inc. 營運，是一家位於加拿大安大略省多倫多的數位資產技術公司。與本政策相關的任何事項，請聯絡：',
      },
    ],
    contact: true,
  },
  {
    /* 2026-10-28: PIPEDA (Canada's federal private-sector privacy law) */
    h: { en: 'CANADIAN PRIVACY LAW (PIPEDA)', zh: '加拿大隱私法（PIPEDA）' },
    body: [
      {
        en: 'We handle personal information in accordance with the Personal Information Protection and Electronic Documents Act (PIPEDA). We collect personal information only for the purposes described in this policy, with your knowledge and consent, and we use and keep it only as long as those purposes require or the law obliges us to. We protect it with safeguards appropriate to its sensitivity.',
        zh: '我們依照《個人資料保護及電子文件法》（PIPEDA）處理個人資料。我們僅在您知情並同意的情況下，為本政策所述目的收集個人資料，並僅在該等目的所需或法律要求的期間內使用及保存。我們會依資料的敏感程度採取適當的保護措施。',
      },
      {
        en: 'Some of our service providers store information outside Canada (our order database in the United States and our live chat in the European Union, as described below). Information stored in another country is subject to that country\'s laws and may be accessible to its courts and authorities.',
        zh: '我們部分服務供應商將資料儲存於加拿大境外（如下所述，訂單資料庫位於美國，在線聊天位於歐盟）。儲存於其他國家的資料受該國法律管轄，並可能被該國法院及主管機關取用。',
      },
      {
        en: 'Our Privacy Officer is responsible for our compliance with this policy and can be reached at info@cosmosledgerlabs.com.',
        zh: '我們的隱私事務負責人負責本政策的遵循事宜，聯絡方式：info@cosmosledgerlabs.com。',
        mailInline: ['en', 'zh'],
      },
    ],
  },
  {
    h: { en: 'WHAT THIS SITE COLLECTS', zh: '本網站收集什麼' },
    body: [
      {
        en: 'Very little. This website has no user accounts, no analytics, and no advertising trackers. Apart from the live chat described below, it sets no cookies. We do not build profiles of visitors and we do not sell or share visitor data.',
        zh: '幾乎不收集。本網站沒有使用者帳號、沒有分析工具，也沒有廣告追蹤器。除下述在線聊天外，不設置任何 Cookie。我們不會建立訪客檔案，亦不會出售或分享訪客資料。',
      },
    ],
  },
  {
    h: { en: 'LANGUAGE PREFERENCE', zh: '語言偏好設定' },
    body: [
      {
        en: 'When you choose a language for this site, your choice is stored in a single browser localStorage entry (cll_lang) so the site remembers your language. This value stays in your browser and is never transmitted to us. You can remove it at any time by clearing your browser data for this site.',
        zh: '當您選擇本網站的語言時，您的選擇會儲存在瀏覽器的一筆 localStorage 記錄（cll_lang）中，以便網站記住您的語言。此數值僅保留在您的瀏覽器內，絕不會傳送給我們。您隨時可透過清除本網站的瀏覽器資料將其移除。',
      },
    ],
  },
  {
    h: { en: 'HOSTING LOGS', zh: '主機日誌' },
    body: [
      {
        en: 'This website is served from Vercel Inc. infrastructure. As with virtually all web hosting, standard technical logs (such as IP address, browser type and pages requested) may be processed by the hosting provider for security and operation of the service.',
        zh: '本網站由 Vercel Inc. 的基礎設施提供服務。與幾乎所有網站託管相同，主機服務商可能為安全與營運目的處理標準技術日誌（例如 IP 位址、瀏覽器類型與所請求的頁面）。',
      },
    ],
  },
  {
    h: { en: 'PAYMENT ORDERS', zh: '付款訂單' },
    body: [
      {
        en: 'When you generate an order on /pay, the order details (order number, selected service, amount, currency, payment method, the customer-service person you choose and any voucher or referral code you use) are sent to and stored in our order database, used only to match payments and handle the engagement. The database is provided by Neon through Vercel, on servers in the United States. We do not collect your bank account or wallet keys through this site.',
        zh: '當您在 /pay 頁面產生訂單時，訂單資料（訂單編號、所選服務、金額、幣別、付款方式、您選擇的客服人員及您使用的任何優惠券代碼或推薦碼）會傳送並儲存於我們的訂單資料庫，僅用於核對款項與處理委託事宜。該資料庫由 Neon 經 Vercel 提供，伺服器位於美國。我們不會透過本網站收集您的銀行帳戶或錢包金鑰。',
      },
      {
        en: 'If you pay by Interac e-Transfer, our system reads the Interac notification email we receive for your payment to match it to your order automatically. We keep the sender email address shown in that notification, the amount, the order number and the date, in the same database.',
        zh: '若您以 Interac e-Transfer 付款，我們的系統會讀取就您的款項收到的 Interac 通知電郵，以自動將其與您的訂單核對。我們會在同一資料庫中保存該通知所示的寄件人電郵地址、金額、訂單編號及日期。',
      },
    ],
  },
  {
    h: { en: 'REFERRAL PROGRAM', zh: '推薦計劃' },
    body: [
      {
        en: 'If you take part in our referral program, we keep your name and contact details, the clients you introduce, and the commission paid to you. Before the first payment we also ask for the identity, payment and tax details needed to pay you and to meet our record-keeping and tax-reporting obligations. We use these details only to run the program.',
        zh: '若您參加我們的推薦計劃，我們會保存您的姓名與聯絡方式、您介紹的客戶，以及支付予您的佣金。首次付款前，我們亦會索取支付佣金及履行紀錄保存與稅務申報義務所需的身分、付款及稅務資料。這些資料僅用於運作本計劃。',
      },
    ],
  },
  {
    /* 2026-12-30: the /complaints form now sends complaints directly */
    h: { en: 'COMPLAINTS', zh: '投訴' },
    body: [
      {
        en: 'If you send a complaint with the form on /complaints, what you enter (your name, email address, company, order or invoice number and message) is stored in our order database and emailed to our company inbox. To stop the form being flooded, we also keep a one-way code made from your internet address; the address itself is never stored. We use this information only to look into and answer your complaint, and to keep a record of how it was handled.',
        zh: '若您透過 /complaints 頁面的表格提交投訴，您填寫的內容（姓名、電子郵件地址、公司、訂單或發票編號及訊息）會儲存在我們的訂單資料庫，並寄送至公司信箱。為防止表格被大量濫用，我們亦會保存一個由您的網路位址產生的單向代碼，但絕不儲存位址本身。這些資料僅用於調查及回覆您的投訴，並記錄處理過程。',
      },
    ],
  },
  {
    h: { en: 'EMAIL, PHONE AND WHATSAPP', zh: '電子郵件、電話與 WhatsApp' },
    body: [
      {
        en: 'If you contact us by email, phone or WhatsApp, we receive your contact details and whatever you choose to send. We use it only to respond to you and to manage any resulting engagement. We do not add you to marketing lists and we do not share your correspondence for marketing purposes.',
        zh: '若您透過電子郵件、電話或 WhatsApp 與我們聯絡，我們會收到您的聯絡資料及您選擇傳送的內容。我們僅將其用於回覆您以及處理後續的委託事宜。我們不會將您加入行銷名單，亦不會為行銷目的分享您的通信內容。',
      },
    ],
  },
  {
    /* 2026-10-28: CASL (Canada's Anti-Spam Legislation) — consent and unsubscribe */
    h: { en: 'MARKETING EMAILS AND UNSUBSCRIBING (CASL)', zh: '行銷電子郵件與取消訂閱（CASL）' },
    body: [
      {
        en: 'We comply with Canada\'s Anti-Spam Legislation (CASL). We send commercial electronic messages (such as news about our services) only to people who have given us their consent, or where CASL otherwise permits it. Every such message identifies COSMOS Ledger Labs Inc., includes our contact information, and contains a simple way to unsubscribe.',
        zh: '我們遵守加拿大《反垃圾郵件法》（CASL）。我們僅向已同意接收的人士，或在 CASL 另行允許的情況下，傳送商業電子訊息（例如我們服務的相關消息）。每一則此類訊息均會表明 COSMOS Ledger Labs Inc. 的身分、附上我們的聯絡資料，並提供簡便的取消訂閱方式。',
      },
      {
        en: 'You can unsubscribe at any time, free of charge, by using the unsubscribe link in the message, by replying with the word "unsubscribe", or by writing to info@cosmosledgerlabs.com. We act on every unsubscribe request within 10 business days.',
        zh: '您可隨時免費取消訂閱：點擊訊息中的取消訂閱連結、回覆「取消訂閱」，或寫信至 info@cosmosledgerlabs.com。我們會在 10 個工作天內處理每一項取消訂閱請求。',
        mailInline: ['en', 'zh'],
      },
      {
        en: 'Messages about an order or engagement you have with us (such as order confirmations, payment receipts and project updates) are not marketing and will still be sent.',
        zh: '與您的訂單或委託相關的訊息（例如訂單確認、付款收據與專案進度通知）不屬於行銷訊息，仍會照常寄送。',
      },
    ],
  },
  {
    h: { en: 'LIVE CHAT', zh: '在線聊天' },
    body: [
      {
        en: 'The chat widget on this website is provided by Crisp IM SARL, a company based in France. When the chat window loads, Crisp sets cookies to maintain your session and may process standard technical information (such as IP address and browser type); when you send a message, Crisp processes the information you provide (such as email address and message content) on its EU servers under its own privacy policy. We use this information only to respond to you and to manage any resulting engagement. If you prefer not to use the chat, you can contact us by email instead.',
        zh: '本網站的聊天視窗由位於法國的 Crisp IM SARL 提供。聊天視窗載入時，Crisp 即會設置 Cookie 以維持對話階段，並可能處理標準技術資訊（如 IP 位址與瀏覽器類型）；當您傳送訊息時，Crisp 會依其自身隱私政策，在其位於歐盟的伺服器上處理您提供的資訊（例如電子郵件地址與訊息內容）。我們僅將該資訊用於回覆您及處理後續的委託事宜。若您不希望使用聊天功能，歡迎改以電子郵件與我們聯絡。',
      },
    ],
  },
  {
    h: { en: 'THE ON-CHAIN DEMO', zh: '鏈上演示' },
    body: [
      {
        en: 'The demo at /flow connects to a browser wallet that you control. Everything runs client-side in your browser: we operate no server that receives or stores your wallet address or keys. Transactions in the demo occur on the public Solana devnet and, like all blockchain transactions, are publicly visible by design.',
        zh: '/flow 頁面的演示會連接您自行控管的瀏覽器錢包。所有操作均在您的瀏覽器內以客戶端方式執行：我們不營運任何接收或儲存您錢包地址或金鑰的伺服器。演示中的交易在公開的 Solana devnet 測試網上進行，與所有區塊鏈交易相同，其設計即為公開可見。',
      },
    ],
  },
  {
    h: { en: 'YOUR CHOICES', zh: '您的選擇' },
    body: [
      {
        en: 'If you have contacted us or generated a payment order and would like to know what information we hold, or would like it deleted where we have no legal or contractual reason to keep it, contact info@cosmosledgerlabs.com.',
        zh: '若您曾與我們聯絡或產生付款訂單，並希望了解我們保存了哪些資料，或在我們無法律或合約上保存理由的情況下希望刪除該資料，請聯絡 info@cosmosledgerlabs.com。',
        mailInline: ['zh'],
      },
      {
        en: 'Under PIPEDA you may also ask us to correct inaccurate information, or withdraw your consent, subject to legal or contractual restrictions. We respond to written requests within 30 days. If you are not satisfied with our response, you may complain to the Office of the Privacy Commissioner of Canada (priv.gc.ca).',
        zh: '依 PIPEDA，您亦可要求我們更正不正確的資料，或撤回您的同意（受法律或合約限制）。我們會在 30 天內回覆書面請求。若您對我們的回覆不滿意，可向加拿大隱私專員辦公室（priv.gc.ca）提出申訴。',
      },
    ],
  },
  {
    h: { en: 'CHANGES', zh: '政策變更' },
    body: [
      {
        en: 'If we change how this website handles data, we will update this page and the date shown above.',
        zh: '若本網站處理資料的方式有所變更，我們將更新本頁面及上方所示日期。',
      },
    ],
  },
]

export async function getStaticProps() {
  return { props: { updated: await lastUpdated('pages/privacy.js', UPDATED) } }
}

export default function Privacy({ updated }) {
  const { lang: siteLang, choice, isZh } = useLang()
  /* Legal page: kept in English for every language except Chinese
     (2026-10-28, Osler requirement). */
  const lang = isZh ? 'zh' : 'en'
  const L = (obj) => (obj && (obj[lang] || obj.en)) || ''

  return (
    <>
      <Head>
        <title>{isZh ? '隱私政策 — COSMOS Ledger Labs' : 'Privacy — COSMOS Ledger Labs'}</title>
        <meta name="description" content={isZh
          ? 'COSMOS Ledger Labs Inc. 網站隱私政策：無帳號、無分析工具、無廣告追蹤器。說明我們處理哪些資料及其處理方，以及我們如何遵守 PIPEDA 與 CASL。'
          : 'Privacy policy for the COSMOS Ledger Labs Inc. website: no accounts, no analytics, no advertising trackers. What is processed, by whom, and how we comply with PIPEDA and CASL.'} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#000005" />
        <link rel="canonical" href="https://cosmosledgerlabs.com/privacy" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta property="og:title" content={isZh ? '隱私政策 — COSMOS Ledger Labs' : 'Privacy — COSMOS Ledger Labs'} />
        <meta property="og:description" content={isZh ? 'COSMOS Ledger Labs Inc. 網站隱私政策。' : 'Privacy policy for the COSMOS Ledger Labs Inc. website.'} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://cosmosledgerlabs.com/privacy" />
        <meta property="og:site_name" content="COSMOS Ledger Labs" />
        <meta property="og:locale" content={isZh ? 'zh_TW' : 'en_CA'} />
      </Head>

      <Nav />

      <main className={styles.page} dir="ltr" lang={isZh ? (choice === 'zhs' ? 'zh-Hans' : 'zh-Hant') : 'en'}>
        <div className={styles.main}>

          <h1 className={styles.title}>{isZh ? '隱私政策' : 'PRIVACY'}</h1>
          <div className={styles.updated}>{t('legal', 'updated', lang)} {updated || UPDATED}</div>

          {isZh && <p className={styles.prevail}>{t('legal', 'prevail', lang)}</p>}
          {siteLang !== 'en' && !isZh && <p className={styles.prevail} style={{ whiteSpace: 'normal' }} dir={isRtl(siteLang) ? 'rtl' : 'ltr'}>{t('legal', 'englishOnly', siteLang)}</p>}

          {SECTIONS.map((s) => (
            <section key={s.h.en} className={styles.section}>
              <h2 className={styles.h2}>{L(s.h)}</h2>
              {s.body.map((p) => (
                <p key={p.en} className={styles.body}>{withMail(L(p), (p.mailInline || []).includes(isZh ? 'zh' : 'en'))}</p>
              ))}
              {s.contact && (
                <a className={styles.contactLine} href="mailto:info@cosmosledgerlabs.com">✉ info@cosmosledgerlabs.com</a>
              )}
            </section>
          ))}

        </div>
      </main>

      <Footer />
    </>
  )
}
