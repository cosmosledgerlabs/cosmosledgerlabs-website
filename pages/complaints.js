import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import { useLang, t, isRtl } from '../lib/i18n'
import { lastUpdated } from '../lib/lastUpdated'
import styles from '../styles/Legal.module.css'
import cs from '../styles/Complaints.module.css'

/* pages/complaints.js — Complaints page (added 2026-12-29).
   How to make a complaint, what happens next, how to ask for a review,
   and how to report someone pretending to be COSMOS.
   The form at the top only writes an email for the visitor: nothing is
   sent to our server. It opens their email app with everything filled in,
   and offers COPY TEXT for apps that block email links (e.g. WeChat).
   Complaints that arrive by email are entered by a manager on the
   Complaints tab of /manage, as before (pages/api/manage/complaints.js).
   Legal-style page: kept in English for every language except Chinese,
   like the Terms and Privacy pages. */

/* Backup date only — the page shows the date of the last GitHub change to
   this file (lib/lastUpdated.js); this one is used if GitHub can't be reached. */
const UPDATED = '2026-12-29'

const MAIL = 'info@cosmosledgerlabs.com'

const TOPICS = [
  { v: 'service', en: 'Our services or a project', zh: '我們的服務或專案' },
  { v: 'invoice', en: 'An invoice or payment', zh: '發票或付款' },
  { v: 'privacy', en: 'Privacy or personal data', zh: '隱私或個人資料' },
  { v: 'conduct', en: 'How we communicated with you', zh: '我們與您溝通的方式' },
  { v: 'other', en: 'Something else', zh: '其他' },
]

const SECTIONS = [
  {
    h: { en: 'HOW TO MAKE A COMPLAINT', zh: '如何提出投訴' },
    body: [
      {
        en: 'Use the form above, or email us directly at info@cosmosledgerlabs.com with the word "Complaint" in the subject line. Please include:',
        zh: '請使用上方表格，或直接寄電子郵件至 info@cosmosledgerlabs.com，並在主旨中註明「投訴」。請提供：',
      },
    ],
    list: [
      { en: 'your name and, if any, your company;', zh: '您的姓名，以及（如有）您的公司名稱；' },
      { en: 'your payment order number or invoice number, if the complaint is about one;', zh: '如投訴涉及付款訂單或發票，請提供其編號；' },
      { en: 'what happened, and when;', zh: '事情經過及發生時間；' },
      { en: 'what you would like us to do to put it right;', zh: '您希望我們如何處理或補救；' },
      { en: 'copies of any emails or documents that help explain it.', zh: '有助說明情況的電子郵件或文件副本。' },
    ],
  },
  {
    h: { en: 'WHAT HAPPENS NEXT', zh: '後續處理' },
    body: [
      {
        en: 'We confirm that we have received your complaint within 2 business days.',
        zh: '我們會在 2 個工作天內確認已收到您的投訴。',
      },
      {
        en: 'Someone who was not involved in the matter reviews it, and we send you a full written answer within 15 business days of receiving it. If we need more time, we tell you why and when you will hear from us.',
        zh: '投訴將由未參與該事項的人員審查，我們會在收到投訴後 15 個工作天內以書面完整回覆。如需更多時間，我們會告知原因及預計回覆日期。',
      },
      {
        en: 'Making a complaint is free.',
        zh: '提出投訴不收取任何費用。',
      },
    ],
  },
  {
    h: { en: 'IF YOU ARE NOT SATISFIED', zh: '如您對處理結果不滿意' },
    body: [
      {
        en: 'Reply to our answer and ask for a review. A director of COSMOS Ledger Labs Inc. will look at the complaint again and send you a final written decision within 10 business days.',
        zh: '請回覆我們的答覆並要求覆核。COSMOS Ledger Labs Inc. 的一位董事將重新審視投訴，並在 10 個工作天內以書面告知最終決定。',
      },
      {
        en: 'This process does not limit any rights you have under the law.',
        zh: '本程序不限制您依法享有的任何權利。',
      },
    ],
  },
  {
    h: { en: 'SOMEONE IS PRETENDING TO BE COSMOS', zh: '有人冒充 COSMOS' },
    body: [
      {
        en: 'If someone contacts you in our name and asks for payment through chat, social media or an unexpected email, do not pay. Forward the message to info@cosmosledgerlabs.com and we will tell you whether it came from us.',
        zh: '如有人以我們的名義聯絡您，並透過聊天、社群媒體或未經預期的電子郵件要求付款，請勿付款。請將訊息轉寄至 info@cosmosledgerlabs.com，我們會告知您是否由我們發出。',
      },
      {
        en: 'In Canada you can also report it to the Canadian Anti-Fraud Centre: online, or toll-free at 1-888-495-8501.',
        zh: '在加拿大，您亦可向加拿大反詐騙中心（Canadian Anti-Fraud Centre）舉報：可在網上舉報，或撥打免費電話 1-888-495-8501。',
        cafc: true,
      },
    ],
  },
  {
    h: { en: 'YOUR INFORMATION', zh: '您的資料' },
    body: [
      {
        en: 'We use what you send us only to look into and answer your complaint, and keep it as described in our Privacy Policy.',
        zh: '您提供的資料僅用於調查及回覆您的投訴，並依我們的隱私政策保存。',
        privacy: true,
      },
    ],
  },
]

const F = {
  formHead: { en: 'WRITE YOUR COMPLAINT', zh: '填寫投訴' },
  formNote: {
    en: 'This form writes the email for you. Nothing is sent until you press Send in your own email app.',
    zh: '此表格會為您擬好電子郵件。在您於自己的郵件程式中按下「傳送」之前，不會傳送任何內容。',
  },
  name: { en: 'YOUR NAME', zh: '您的姓名' },
  company: { en: 'COMPANY (OPTIONAL)', zh: '公司（選填）' },
  ref: { en: 'ORDER OR INVOICE NUMBER (OPTIONAL)', zh: '訂單或發票編號（選填）' },
  topic: { en: 'WHAT IS IT ABOUT?', zh: '投訴內容類別' },
  what: { en: 'WHAT HAPPENED?', zh: '事情經過' },
  want: { en: 'WHAT WOULD YOU LIKE US TO DO?', zh: '您希望我們如何處理？' },
  open: { en: 'OPEN IN EMAIL →', zh: '以電子郵件開啟 →' },
  copy: { en: 'COPY TEXT', zh: '複製內容' },
  copied: { en: 'COPIED — PASTE IT INTO AN EMAIL TO ', zh: '已複製 — 請貼到電子郵件並寄至 ' },
  need: { en: 'Please fill in your name and what happened.', zh: '請填寫您的姓名及事情經過。' },
}

/* Plain labels used inside the email itself */
const E = {
  name: { en: 'Name', zh: '姓名' },
  company: { en: 'Company', zh: '公司' },
  ref: { en: 'Order / invoice number', zh: '訂單／發票編號' },
  topic: { en: 'Topic', zh: '類別' },
  what: { en: 'What happened', zh: '事情經過' },
  want: { en: 'What I would like you to do', zh: '希望的處理方式' },
}

export async function getStaticProps() {
  return { props: { updated: await lastUpdated('pages/complaints.js', UPDATED) } }
}

export default function Complaints({ updated }) {
  const { lang: siteLang, choice, isZh } = useLang()
  const lang = isZh ? 'zh' : 'en'
  const L = (obj) => (obj && (obj[lang] || obj.en)) || ''

  const [form, setForm] = useState({ name: '', company: '', ref: '', topic: 'service', what: '', want: '' })
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setMsg('') }

  /* The email uses the labels in the language the visitor sees (English or
     Chinese). */
  const subject = () => `${isZh ? '投訴' : 'Complaint'}${form.ref.trim() ? ' — ' + form.ref.trim() : ''}`
  const bodyText = () => {
    const topic = TOPICS.find((x) => x.v === form.topic)
    const lines = [`${L(E.name)}: ${form.name.trim()}`]
    if (form.company.trim()) lines.push(`${L(E.company)}: ${form.company.trim()}`)
    if (form.ref.trim()) lines.push(`${L(E.ref)}: ${form.ref.trim()}`)
    lines.push(`${L(E.topic)}: ${L(topic)}`, '', `${L(E.what)}:`, form.what.trim())
    if (form.want.trim()) lines.push('', `${L(E.want)}:`, form.want.trim())
    return lines.join('\n')
  }
  const ready = () => {
    if (!form.name.trim() || !form.what.trim()) { setMsg(L(F.need)); return false }
    return true
  }
  const openMail = () => {
    if (!ready()) return
    window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(bodyText())}`
  }
  const copy = async () => {
    if (!ready()) return
    const text = `${subject()}\n\n${bodyText()}`
    try { await navigator.clipboard.writeText(text) } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select()
      try { document.execCommand('copy') } catch (e2) { /* ignore */ }
      ta.remove()
    }
    setMsg(L(F.copied) + MAIL)
  }

  const withLinks = (p) => {
    const text = L(p)
    const parts = text.split(MAIL)
    const out = []
    parts.forEach((part, i) => {
      if (i > 0) out.push(<a key={'m' + i} href={`mailto:${MAIL}`} className={cs.inlineLink}>{MAIL}</a>)
      if (p.cafc) {
        const word = isZh ? '網上舉報' : 'online'
        const j = part.indexOf(word)
        if (j >= 0) {
          out.push(part.slice(0, j))
          out.push(<a key={'c' + i} href="https://antifraudcentre-centreantifraude.ca/report-signalez-eng.htm" target="_blank" rel="noopener noreferrer" className={cs.inlineLink}>{word}</a>)
          out.push(part.slice(j + word.length))
          return
        }
      }
      if (p.privacy) {
        const word = isZh ? '隱私政策' : 'Privacy Policy'
        const j = part.indexOf(word)
        if (j >= 0) {
          out.push(part.slice(0, j))
          out.push(<Link key={'p' + i} href="/privacy" className={cs.inlineLink}>{word}</Link>)
          out.push(part.slice(j + word.length))
          return
        }
      }
      out.push(part)
    })
    return out
  }

  const title = isZh ? '投訴 — COSMOS Ledger Labs' : 'Complaints — COSMOS Ledger Labs'
  const desc = isZh
    ? '如何向 COSMOS Ledger Labs Inc. 提出投訴、處理時間，以及如何舉報冒充我們的人。'
    : 'How to make a complaint to COSMOS Ledger Labs Inc., how long we take to answer, and how to report someone pretending to be us.'

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#000005" />
        <link rel="canonical" href="https://cosmosledgerlabs.com/complaints" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://cosmosledgerlabs.com/complaints" />
        <meta property="og:site_name" content="COSMOS Ledger Labs" />
        <meta property="og:locale" content={isZh ? 'zh_TW' : 'en_CA'} />
      </Head>

      <Nav />

      <main className={styles.page} dir="ltr" lang={isZh ? (choice === 'zhs' ? 'zh-Hans' : 'zh-Hant') : 'en'}>
        <div className={styles.main}>

          <h1 className={styles.title}>{isZh ? '投訴' : 'COMPLAINTS'}</h1>
          <div className={styles.updated}>{t('legal', 'updated', lang)} {updated || UPDATED}</div>

          {isZh && <p className={styles.prevail}>{t('legal', 'prevail', lang)}</p>}
          {siteLang !== 'en' && !isZh && <p className={styles.prevail} style={{ whiteSpace: 'normal' }} dir={isRtl(siteLang) ? 'rtl' : 'ltr'}>{t('legal', 'englishOnly', siteLang)}</p>}

          <p className={styles.body}>
            {isZh
              ? '如您對我們的服務、發票、付款或我們處理您請求的方式不滿意，請告訴我們。我們會公平審查每一宗投訴，並以書面回覆。'
              : 'If you are unhappy with our services, an invoice, a payment, or how we handled a request, please tell us. We look into every complaint fairly and answer in writing.'}
          </p>

          {/* ---- the email-writing form ---- */}
          <section className={styles.section}>
            <div className={`${styles.card} ${cs.formCard}`}>
              <h2 className={`${styles.h2} ${cs.formHead}`}>{L(F.formHead)}</h2>
              <p className={cs.note}>{L(F.formNote)}</p>

              <div className={cs.row}>
                <label className={cs.field}>
                  <span className={cs.label}>{L(F.name)}</span>
                  <input className={cs.input} id="complaint-name" name="name" value={form.name} onChange={set('name')} autoComplete="name" maxLength={120} />
                </label>
                <label className={cs.field}>
                  <span className={cs.label}>{L(F.company)}</span>
                  <input className={cs.input} id="complaint-company" name="company" value={form.company} onChange={set('company')} autoComplete="organization" maxLength={160} />
                </label>
              </div>

              <div className={cs.row}>
                <label className={cs.field}>
                  <span className={cs.label}>{L(F.ref)}</span>
                  <input className={cs.input} id="complaint-order-number" name="order-number" value={form.ref} onChange={set('ref')} maxLength={60} placeholder="CLL-000000-XXXX" />
                </label>
                <label className={cs.field}>
                  <span className={cs.label}>{L(F.topic)}</span>
                  <select className={`${cs.input} ${cs.select}`} id="complaint-topic" name="topic" value={form.topic} onChange={set('topic')}>
                    {TOPICS.map((x) => <option key={x.v} value={x.v}>{L(x)}</option>)}
                  </select>
                </label>
              </div>

              <label className={cs.field}>
                <span className={cs.label}>{L(F.what)}</span>
                <textarea className={`${cs.input} ${cs.area}`} id="complaint-what-happened" name="what-happened" value={form.what} onChange={set('what')} rows={5} maxLength={4000} />
              </label>

              <label className={cs.field}>
                <span className={cs.label}>{L(F.want)}</span>
                <textarea className={`${cs.input} ${cs.area}`} id="complaint-what-you-want" name="what-you-want" value={form.want} onChange={set('want')} rows={3} maxLength={2000} />
              </label>

              <div className={cs.btns}>
                <button type="button" className={cs.primary} onClick={openMail}>{L(F.open)}</button>
                <button type="button" className={cs.secondary} onClick={copy}>{L(F.copy)}</button>
              </div>
              {msg && <p className={cs.msg} role="status">{msg}</p>}
            </div>
          </section>

          {SECTIONS.map((s) => (
            <section key={s.h.en} className={styles.section}>
              <h2 className={styles.h2}>{L(s.h)}</h2>
              {s.body.map((p) => (
                <p key={p.en} className={styles.body}>{withLinks(p)}</p>
              ))}
              {s.list && (
                <ul className={cs.list}>
                  {s.list.map((li) => <li key={li.en} className={styles.body}>{L(li)}</li>)}
                </ul>
              )}
            </section>
          ))}

        </div>
      </main>

      <Footer />
    </>
  )
}
