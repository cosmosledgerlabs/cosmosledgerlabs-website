import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import { useLang, pick, ogLocale, t } from '../lib/i18n'
import { MailLink, linkMail } from '../lib/mail'
import styles from '../styles/Pay.module.css'

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const SERVICES = [
  { id: 'dashboards', name: { en: 'Dashboards & Interfaces', zh: '儀表板與介面' }, amount: 8000 },
  { id: 'websites', name: { en: 'Websites & Landing Pages', zh: '網站與登陸頁' }, amount: 3800 },
  { id: 'token', name: { en: 'Token Deployment', zh: '代幣部署' }, amount: 3800 },
  { id: 'claim', name: { en: 'Claim Portals', zh: '領取頁面' }, amount: 3000 },
  { id: 'data', name: { en: 'Data Integration & APIs', zh: '資料整合與 API' }, amount: 8000 },
  { id: 'frontends', name: { en: 'Contract Front-ends', zh: '合約前端介面' }, amount: 6000 },
  { id: 'advisory', name: { en: 'Technical Advisory — 2 hours (US$380/hr)', zh: '技術顧問諮詢——2 小時（每小時 US$380）' }, amount: 760 },
  { id: 'advisory-unlimited', name: { en: 'Unlimited Advisory Package — per project', zh: '無限諮詢套餐——每個專案' }, amount: 2000 },
  { id: 'custom', name: { en: 'Other / As quoted', zh: '其他／依報價' }, amount: 0 },
]

const METHODS = [
  { id: 'wire', name: { en: 'Bank Wire', zh: '銀行電匯' } },
  { id: 'emt', name: { en: 'Interac e-Transfer', zh: 'Interac e-Transfer' } },
  { id: 'usdt', name: { en: 'USDT', zh: 'USDT' } },
]

const PLANS = [
  { id: 'full', pct: 100, name: { en: 'Full amount', zh: '全額付款' } },
  { id: 'deposit', pct: 50, name: { en: '50% deposit', zh: '50% 訂金' } },
]

/* 2026-11-13: the bank wire details are no longer in this file — the
   server sends them with a saved wire order (lib/payDetails.js). If the
   order could not be saved, the page asks the client to email us for them. */

const T2 = {
  metaTitle: { en: 'Pay — COSMOS Ledger Labs', zh: '付款下單 — COSMOS Ledger Labs' },
  title: { en: 'PAY', zh: '付款下單' },
  intro: {
    en: 'Generate a payment order in three steps: choose the service and amount, choose how you want to pay, and get the exact payment details with your order number.',
    zh: '三步產生付款訂單：選擇服務與金額、選擇付款方式，即可取得附訂單編號的完整付款資料。',
  },
  s1: { en: '01 — SERVICE & AMOUNT', zh: '01 — 服務與金額' },
  service: { en: 'Service', zh: '服務項目' },
  amount: { en: 'Project amount', zh: '專案金額' },
  currency: { en: 'Currency', zh: '幣別' },
  plan: { en: 'Payment', zh: '付款方案' },
  planHint: {
    en: 'Deposit and milestone percentages are set in your written agreement — use the split that matches your quote.',
    zh: '訂金與里程碑比例以您的書面協議為準——請依您的報價選擇對應的付款比例。',
  },
  /* 2026-11-01: customer service must be chosen from the staff list
     (required) so every order is credited to the right person */
  cs: { en: 'Customer service (required)', zh: '客服人員（必選）' },
  csHint: {
    en: 'Choose the customer service person who is helping you with this order.',
    zh: '請選擇正在協助您處理此訂單的客服人員。',
  },
  csPick: { en: '— Choose your customer service —', zh: '— 請選擇您的客服人員 —' },
  needCs: { en: 'Choose your customer service person first.', zh: '請先選擇您的客服人員。' },
  payNow: { en: 'AMOUNT PAYABLE NOW', zh: '本次應付金額' },
  ofTotal: {
    en: (pct, total) => pct + '% of project amount ' + total,
    zh: (pct, total) => '為專案金額 ' + total + ' 的 ' + pct + '%',
  },
  s2: { en: '02 — PAYMENT METHOD', zh: '02 — 付款方式' },
  emtCadOnly: {
    en: 'Interac e-Transfer is available in CAD only. Switch the currency to CAD to use it.',
    zh: 'Interac e-Transfer 僅支援加幣（CAD）。請將幣別切換為 CAD 後使用。',
  },
  s3: { en: '03 — GENERATE ORDER', zh: '03 — 產生訂單' },
  btnGenerate: { en: 'GENERATE ORDER →', zh: '產生訂單 →' },
  needAmount: { en: 'Enter an amount above zero and choose a payment method first.', zh: '請先輸入大於零的金額並選擇付款方式。' },
  /* 2026-10-28: agreement to the Terms of Service before ordering */
  termsPre: { en: 'By generating an order, you agree to our ', zh: '產生訂單即表示您同意我們的' },
  termsLink: { en: 'Terms of Service', zh: '服務條款' },
  termsPost: { en: '.', zh: '。' },
  orderHead: { en: 'PAYMENT ORDER', zh: '付款訂單' },
  orderNo: { en: 'Order number', zh: '訂單編號' },
  orderService: { en: 'Service', zh: '服務項目' },
  orderPlan: { en: 'Payment', zh: '付款方案' },
  orderAmount: { en: 'Amount payable', zh: '應付金額' },
  orderMethod: { en: 'Method', zh: '付款方式' },
  orderCs: { en: 'Customer service', zh: '客服人員' },
  /* 2026-11-02: customer vouchers (issued by management) */
  vLabel: { en: 'Voucher code (optional)', zh: '優惠券代碼（選填）' },
  vApply: { en: 'APPLY', zh: '使用' },
  vRemove: { en: 'REMOVE', zh: '移除' },
  vApplied: { en: 'Voucher applied', zh: '已使用優惠券' },
  vInvalid: { en: 'This voucher code is not valid, already used or expired.', zh: '此優惠券代碼無效、已使用或已過期。' },
  vCurrency: { en: 'This voucher is in a different currency — switch the currency to use it.', zh: '此優惠券為另一種幣別——請切換幣別後使用。' },
  vTooBig: { en: 'The payment must be larger than the voucher amount.', zh: '付款金額必須大於優惠券金額。' },
  vNotNow: { en: 'The voucher does not apply to this amount or currency.', zh: '優惠券不適用於此金額或幣別。' },
  vFail: { en: 'Your voucher could not be used. Please check the code and try again.', zh: '您的優惠券無法使用，請檢查代碼後重試。' },
  vCheckFail: { en: 'Could not check the voucher — check your connection and try again.', zh: '無法核對優惠券——請檢查網路連線後重試。' },
  wireAsk: {
    en: 'Email us this order and we will reply with our bank wire details.',
    zh: '請以電子郵件將此訂單寄給我們，我們會回覆銀行電匯資料。',
  },
  genFail: { en: 'Could not create the order — check your connection and try again.', zh: '無法產生訂單——請檢查網路連線後重試。' },
  regionBlocked: { en: 'Payments and orders are not available in your country or region.', zh: '您所在的國家或地區無法使用付款及下單服務。' },
  orderVoucher: { en: 'Voucher', zh: '優惠券' },
  /* 2026-11-13: referral codes (lib/referral.js, rules on /referral). The
     hint tells the client the referrer is paid — required by the rules. */
  refLabel: { en: 'Referral code (optional)', zh: '推薦碼（選填）' },
  refHint: {
    en: 'If someone referred you to us, enter their code. They receive a commission from COSMOS if you become our client — your price does not change.',
    zh: '若有人向您推薦我們，請輸入其推薦碼。若您成為我們的客戶，對方將獲得 COSMOS 支付的佣金——您的價格不會因此改變。',
  },
  refOk: { en: 'Referral code accepted ✓', zh: '推薦碼已確認 ✓' },
  refBad: { en: 'This referral code is not valid.', zh: '此推薦碼無效。' },
  refCheckFail: { en: 'Could not check the referral code — check your connection and try again.', zh: '無法核對推薦碼——請檢查網路連線後重試。' },
  orderRef: { en: 'Referral code', zh: '推薦碼' },
  wireHead: { en: 'PAY BY BANK WIRE', zh: '以銀行電匯付款' },
  wireNote: {
    en: 'Send the wire from your bank using the details below, and quote the order number in the wire reference / payment details field. Incoming international wires can take 1–5 business days.',
    zh: '請於您的銀行依下列資料辦理電匯，並在匯款附言／參考欄位註明訂單編號。國際電匯入帳可能需要 1–5 個工作天。',
  },
  wireRef: { en: 'Wire reference', zh: '匯款附言' },
  emtHead: { en: 'PAY BY INTERAC E-TRANSFER', zh: '以 Interac e-Transfer 付款' },
  emtNote: {
    en: 'In your Canadian online banking, send an Interac e-Transfer for the order amount to the email below, and put the order number in the transfer message. Autodeposit is enabled — no security question is needed and the payment is deposited automatically.',
    zh: '請在您的加拿大網路銀行中，將訂單金額以 Interac e-Transfer 傳送至下方電子郵件，並在轉帳留言中註明訂單編號。我們已啟用自動存入（Autodeposit）——無需設定安全問題，款項將自動入帳。',
  },
  emtTo: { en: 'Send to', zh: '收款電郵' },
  emtMsg: { en: 'Transfer message', zh: '轉帳留言' },
  usdtHead: { en: 'PAY IN USDT', zh: '以 USDT 付款' },
  usdtNote: {
    en: 'For your security, USDT deposit addresses are issued per order by email — never published on this website. Click the button below to request the address; we reply with the address and network. Verify the address by email before sending: cryptocurrency transfers cannot be reversed.',
    zh: '為了您的安全，USDT 收款地址依訂單以電子郵件提供——絕不公佈於本網站。請點擊下方按鈕索取地址，我們將回覆收款地址與鏈別。傳送前請以電子郵件核對地址：加密貨幣轉帳無法撤銷。',
  },
  amountLbl: { en: 'Amount', zh: '金額' },
  btnNotify: { en: '✉ EMAIL US THIS ORDER', zh: '✉ 以電子郵件通知我們此訂單' },
  btnUsdt: { en: '✉ REQUEST USDT ADDRESS', zh: '✉ 索取 USDT 收款地址' },
  btnCopy: { en: 'COPY', zh: '複製' },
  emtSwitched: {
    en: 'Interac e-Transfer works in Canadian dollars only, so the currency has been switched to CAD. Please enter the amount in CAD.',
    zh: 'Interac e-Transfer 僅支援加幣，幣別已自動切換為 CAD。請以加幣輸入金額。',
  },
  sendTo: { en: 'No email app? Send the order details to', zh: '沒有郵件程式？請將訂單資料寄至' },
  bankHead: { en: 'PAY NOW IN YOUR BANK', zh: '立即在您的銀行付款' },
  bankStep1: { en: '1. Your order number has been copied.', zh: '1. 您的訂單編號已複製。' },
  bankStep2: { en: '2. Open your bank below and sign in.', zh: '2. 在下方開啟您的銀行並登入。' },
  bankStep3: {
    en: '3. Choose Interac e-Transfer → Send money. Recipient: info@cosmosledgerlabs.com. Amount: the order amount. Message: paste the order number.',
    zh: '3. 選擇 Interac e-Transfer →「傳送款項」。收款人：info@cosmosledgerlabs.com；金額：訂單金額；留言：貼上訂單編號。',
  },
  bankCopyAgain: { en: 'COPY ORDER NUMBER AGAIN', zh: '再次複製訂單編號' },
  bankOther: { en: 'Other bank or credit union: open your own online banking or banking app.', zh: '其他銀行或信用合作社：請開啟您自己的網路銀行或銀行 App。' },
  waiting: {
    en: 'Waiting for your e-Transfer. This page updates on its own once the payment is received — you can also close it; your order is saved.',
    zh: '正在等候您的 e-Transfer。收到款項後本頁會自動更新——您也可以直接關閉，訂單已保存。',
  },
  received: { en: 'PAYMENT RECEIVED ✓ — thank you. A receipt will follow by email.', zh: '已收到款項 ✓——謝謝。收據將以電子郵件寄出。' },
  btnCopyDetails: { en: 'COPY ORDER DETAILS', zh: '複製訂單資料' },
  copied: { en: 'COPIED ✓', zh: '已複製 ✓' },
  btnCopyOrder: { en: 'COPY ORDER NUMBER', zh: '複製訂單編號' },
  btnReset: { en: 'START A NEW ORDER', zh: '建立新訂單' },
  help: {
    en: 'Questions about your order or payment? Email us and we reply directly:',
    zh: '對訂單或付款有任何疑問？歡迎來信，我們將直接回覆：',
  },
  legal: {
    en: 'An order number is a payment reference only — it is not an invoice or a contract. Work is performed under a written agreement, and final pricing is confirmed by written quote. If you do not yet have a quote, contact info@cosmosledgerlabs.com first.',
    zh: '訂單編號僅作為付款參考——不構成發票或合約。所有工作均依書面協議執行，最終價格以書面報價為準。若您尚未取得報價，請先聯絡 info@cosmosledgerlabs.com。',
  },
  prevail: {
    en: '',
    zh: '本頁為英文版之中文翻譯，僅供參考；如有歧異，以英文版為準。',
  },
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function makeOrderId() {
  const d = new Date()
  const ymd =
    String(d.getFullYear()).slice(2) +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0')
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  let tail = ''
  for (let i = 0; i < 4; i++) tail += chars[Math.floor(Math.random() * chars.length)]
  return 'CLL-' + ymd + '-' + tail
}

function fmtAmount(amount, currency) {
  const n = Number(amount) || 0
  const opts = Number.isInteger(n)
    ? { maximumFractionDigits: 0 }
    : { minimumFractionDigits: 2, maximumFractionDigits: 2 }
  return currency + ' $' + n.toLocaleString('en-CA', opts)
}

/* Round to cents so 50% of odd amounts settles cleanly. */
function payable(amount, pct) {
  return Math.round((Number(amount) || 0) * pct) / 100
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (e) { /* fall through */ }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch (e) {
    return false
  }
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/* Canadian banks for the "pay now in your bank" step. Each opens the bank's
   own website (on phones, the bank's app opens if it is installed and linked).
   No bank lets a website pre-fill an e-Transfer, so the order number is
   copied for the client to paste. 2026-09-24 */
const BANKS = [
  { name: 'RBC', url: 'https://www.rbcroyalbank.com' },
  { name: 'TD', url: 'https://www.td.com/ca/en/personal-banking' },
  { name: 'BMO', url: 'https://www.bmo.com' },
  { name: 'Scotiabank', url: 'https://www.scotiabank.com' },
  { name: 'CIBC', url: 'https://www.cibc.com' },
  { name: 'National Bank', url: 'https://www.nbc.ca' },
  { name: 'Desjardins', url: 'https://www.desjardins.com' },
  { name: 'Tangerine', url: 'https://www.tangerine.ca' },
  { name: 'Simplii', url: 'https://www.simplii.com' },
  { name: 'EQ Bank', url: 'https://www.eqbank.ca' },
  { name: 'ATB', url: 'https://www.atb.com' },
]

export default function Pay() {
  const { lang, isZh } = useLang()
  const L = (obj) => { const v = pick(obj, lang); return v == null ? '' : v }

  const [serviceId, setServiceId] = useState('custom')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('CAD')
  const [planId, setPlanId] = useState('full')
  const [method, setMethod] = useState('')
  const [repId, setRepId] = useState('')
  const [staffList, setStaffList] = useState([])
  const [staffLoaded, setStaffLoaded] = useState(false)
  const [order, setOrder] = useState(null)
  const [copiedKey, setCopiedKey] = useState('')
  const [emtNote, setEmtNote] = useState(false)
  const [paid, setPaid] = useState(false)
  const [voucherInput, setVoucherInput] = useState('')
  const [voucher, setVoucher] = useState(null)      // { code, amount, currency } once checked
  const [voucherMsg, setVoucherMsg] = useState('')
  const [voucherBusy, setVoucherBusy] = useState(false)
  const [refInput, setRefInput] = useState('')
  const [refCode, setRefCode] = useState('')        // checked, active referral code
  const [refMsg, setRefMsg] = useState('')
  const [refBusy, setRefBusy] = useState(false)
  const [genBusy, setGenBusy] = useState(false)
  const [genMsg, setGenMsg] = useState('')

  /* After an order is generated, check its status every 30 s; when the
     e-Transfer is matched in the back office the page shows "received". */
  useEffect(() => {
    if (!order || paid) return
    let stop = false
    const check = async () => {
      try {
        const r = await fetch('/api/orders?status=' + encodeURIComponent(order.id), { cache: 'no-store' })
        if (!r.ok) return
        const j = await r.json()
        if (!stop && j.status === 'PAID') setPaid(true)
      } catch (e) { /* ignore */ }
    }
    const t = setInterval(check, 30000)
    return () => { stop = true; clearInterval(t) }
  }, [order, paid])

  /* Staff list for the customer-service dropdown (2026-11-01). A link like
     /pay?rep=Lily still pre-selects that person if the name matches. */
  useEffect(() => {
    let stop = false
    fetch('/api/staff?public=1', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { staff: [] }))
      .then((j) => {
        if (stop) return
        const list = Array.isArray(j.staff) ? j.staff : []
        setStaffList(list)
        setStaffLoaded(true)
        try {
          const q = (new URLSearchParams(window.location.search).get('rep') || '').trim().toLowerCase()
          const hit = q && list.find((s) => String(s.name).toLowerCase() === q)
          if (hit) setRepId(String(hit.id))
        } catch (e) { /* ignore */ }
      })
      .catch(() => { if (!stop) setStaffLoaded(true) })
    return () => { stop = true }
  }, [])

  const service = SERVICES.find((s) => s.id === serviceId) || SERVICES[SERVICES.length - 1]
  const plan = PLANS.find((p) => p.id === planId) || PLANS[0]
  const payNow = payable(amount, plan.pct)

  const pickService = (id) => {
    setServiceId(id)
    const s = SERVICES.find((x) => x.id === id)
    if (s && s.amount > 0) {
      setAmount(String(s.amount))
      setCurrency('USD')
      if (method === 'emt') setMethod('')
    }
  }

  const pickCurrency = (c) => {
    setCurrency(c)
    setEmtNote(false)
    if (c === 'USD' && method === 'emt') setMethod('')
  }

  /* Interac e-Transfer is CAD only. Instead of a greyed-out button that
     ignores taps, tapping it while USD is selected switches to CAD, selects
     e-Transfer and asks for the amount in CAD (a US$ preset price is cleared
     so a US$ figure is never sent as C$). 2026-09-24 */
  const pickMethod = (id) => {
    if (id === 'emt' && currency === 'USD') {
      setCurrency('CAD')
      if (serviceId !== 'custom') setAmount('')
      setEmtNote(true)
    } else if (id !== 'emt') {
      setEmtNote(false)
    }
    setMethod(id)
  }

  /* Customer service is required. If the staff list could not be loaded
     (or no staff are set up yet) the client is never blocked from paying. */
  const csRequired = staffList.length > 0
  const csChosen = staffList.some((s) => String(s.id) === repId)
  const csOk = !csRequired || csChosen
  /* Voucher (2026-11-02): applies only in its own currency and to a payment
     larger than the voucher. The amount to pay is shown after the voucher. */
  const voucherOk = !!voucher && voucher.currency === currency && payNow > voucher.amount
  const due = voucherOk ? Math.round((payNow - voucher.amount) * 100) / 100 : payNow

  const applyVoucher = async () => {
    const code = voucherInput.trim()
    if (!code) return
    setVoucherMsg(''); setVoucherBusy(true)
    try {
      const q = '?code=' + encodeURIComponent(code) + '&currency=' + currency + (payNow > 0 ? '&amount=' + payNow : '')
      const r = await fetch('/api/voucher-check' + q, { cache: 'no-store' })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { setVoucherMsg(L(T2.vCheckFail)); return }
      if (j.ok) {
        setVoucher({ code: j.code, amount: Number(j.amount), currency: j.currency })
        setVoucherInput(j.code)
      } else {
        setVoucher(null)
        setVoucherMsg(L(j.reason === 'currency' ? T2.vCurrency : j.reason === 'too-big' ? T2.vTooBig : T2.vInvalid))
      }
    } catch (e) {
      setVoucherMsg(L(T2.vCheckFail))
    } finally { setVoucherBusy(false) }
  }
  const removeVoucher = () => { setVoucher(null); setVoucherInput(''); setVoucherMsg('') }

  /* Referral code (2026-11-13): checked like a voucher; a wrong code never
     blocks the order. */
  const applyRef = async (given) => {
    const code = String(given === undefined ? refInput : given).trim()
    if (!code) return
    setRefMsg(''); setRefBusy(true)
    try {
      const r = await fetch('/api/referral-check?code=' + encodeURIComponent(code), { cache: 'no-store' })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { setRefMsg(L(T2.refCheckFail)); return }
      if (j.ok) { setRefCode(j.code); setRefInput(j.code) } else { setRefCode(''); setRefMsg(L(T2.refBad)) }
    } catch (e) {
      setRefMsg(L(T2.refCheckFail))
    } finally { setRefBusy(false) }
  }
  const removeRef = () => { setRefCode(''); setRefInput(''); setRefMsg('') }

  /* A referrer's link — /pay?ref=CLR-XXXXXX — fills in and checks the code. */
  useEffect(() => {
    try {
      const q = (new URLSearchParams(window.location.search).get('ref') || '').trim()
      if (q) { setRefInput(q.toUpperCase()); applyRef(q) }
    } catch (e) { /* ignore */ }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const canGenerate = payNow > 0 && !!method && staffLoaded && csOk && !genBusy

  /* 2026-11-13: every order is saved before its details are shown, and the
     answer is checked:
       • order number already used (409 duplicate) → a new number is made and
         saving is tried again (up to 3 times);
       • voucher could not be used (409) → the voucher message is shown;
       • region not served (451) → a message, no payment details;
       • no connection / server error → WITHOUT a voucher the client still
         gets their payment details (never blocked from paying); WITH a
         voucher an error is shown, because the discount must not be shown
         unless it was really given. */
  const generate = async () => {
    if (!canGenerate) return
    setCopiedKey(''); setGenMsg('')
    const chosen = staffList.find((s) => String(s.id) === repId)
    const csName = chosen ? chosen.name : ''
    const gross = payable(amount, plan.pct)
    let id = makeOrderId()
    /* e-Transfer: copy the order number right away, ready to paste into the
       transfer message (the GENERATE click allows clipboard access). */
    if (method === 'emt') {
      copyText(id).then((ok) => { if (ok) setCopiedKey('autoEmt') })
    }

    let finalAmount = gross
    let usedVoucher = null
    let wire = null
    let referral = null
    setGenBusy(true)
    try {
      let saved = false
      for (let attempt = 0; attempt < 3 && !saved; attempt++) {
        if (attempt > 0) {
          id = makeOrderId()
          if (method === 'emt') copyText(id).then((ok) => setCopiedKey(ok ? 'autoEmt' : ''))
        }
        const body = JSON.stringify({
          id,
          service: service.name.en,
          amount: gross,
          currency,
          method,
          repId: chosen ? chosen.id : null,
          voucherCode: voucherOk ? voucher.code : undefined,
          referralCode: refCode || undefined,
        })
        let r
        let j = {}
        try {
          r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
          j = await r.json().catch(() => ({}))
        } catch (e) {
          r = null
        }
        if (r && r.ok) {
          saved = true
          finalAmount = Number(j.amount) > 0 ? Number(j.amount) : gross
          usedVoucher = j.voucher || null
          wire = Array.isArray(j.wire) ? j.wire : null
          referral = j.referral || null
          break
        }
        if (r && r.status === 409 && j.error === 'duplicate order') continue
        if (r && r.status === 409) { setVoucher(null); setVoucherMsg(L(T2.vFail)); return }
        if (r && r.status === 451) { setGenMsg(L(T2.regionBlocked)); return }
        // No connection or a server error.
        if (voucherOk) { setGenMsg(L(T2.genFail)); return }
        break
      }
      if (!saved && voucherOk) { setGenMsg(L(T2.genFail)); return }
    } finally {
      setGenBusy(false)
    }

    setOrder({
      id,
      serviceId,
      serviceName: service.name,
      baseAmount: Number(amount),
      planId: plan.id,
      planPct: plan.pct,
      planName: plan.name,
      amount: finalAmount,
      currency,
      method,
      rep: csName,
      voucherCode: usedVoucher ? usedVoucher.code : '',
      voucherAmount: usedVoucher ? usedVoucher.amount : 0,
      wire,
      referral,
    })
    if (usedVoucher) removeVoucher()
    setPaid(false)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reset = () => {
    setOrder(null)
    setCopiedKey('')
    setMethod('')
    setEmtNote(false)
    setPaid(false)
  }

  const copy = async (key, text) => {
    const ok = await copyText(text)
    setCopiedKey(ok ? key : '')
    if (ok) setTimeout(() => setCopiedKey(''), 1800)
  }

  const CopyBtn = ({ id, text }) => (
    <button type="button" className={styles.btnCopyMini} onClick={() => copy(id, text)}>
      {copiedKey === id ? L(T2.copied) : L(T2.btnCopy)}
    </button>
  )

  const orderText = (subjectPrefix) => {
    if (!order) return ''
    const methodName = (METHODS.find((m) => m.id === order.method) || {}).name
    return [
      subjectPrefix + ' ' + order.id,
      'Order number: ' + order.id,
      'Service: ' + (order.serviceName ? order.serviceName.en : ''),
      'Amount payable: ' + fmtAmount(order.amount, order.currency),
      'Payment method: ' + (methodName ? methodName.en : order.method),
      order.rep ? 'Customer service: ' + order.rep : '',
      order.voucherCode ? 'Voucher: ' + order.voucherCode + ' (−' + fmtAmount(order.voucherAmount, order.currency) + ')' : '',
      order.referral ? 'Referral code: ' + order.referral : '',
      'Sent from cosmosledgerlabs.com/pay',
    ].filter(Boolean).join('\n')
  }

  /* Shown under every "email us" button: works on phones and computers with
     no email app (webmail users), where a mailto link does nothing. */
  const NoMailApp = ({ id, subjectPrefix }) => (
    <div className={styles.hint} style={{ marginTop: 10 }}>
      {L(T2.sendTo)} <MailLink />{' '}
      <button type="button" className={styles.btnCopyMini} onClick={() => copy(id, orderText(subjectPrefix))}>
        {copiedKey === id ? L(T2.copied) : L(T2.btnCopyDetails)}
      </button>
    </div>
  )

  const mailto = (subjectPrefix) => {
    if (!order) return '#'
    const methodName = (METHODS.find((m) => m.id === order.method) || {}).name
    const subject = subjectPrefix + ' ' + order.id + ' — ' + fmtAmount(order.amount, order.currency)
    const body = [
      'Order number: ' + order.id,
      'Service: ' + (order.serviceName ? order.serviceName.en : ''),
      'Payment: ' + (order.planName ? order.planName.en : '') + ' (' + order.planPct + '% of ' + fmtAmount(order.baseAmount, order.currency) + ')',
      'Amount payable: ' + fmtAmount(order.amount, order.currency),
      'Payment method: ' + (methodName ? methodName.en : order.method),
      order.rep ? 'Customer service: ' + order.rep : '',
      order.voucherCode ? 'Voucher: ' + order.voucherCode + ' (−' + fmtAmount(order.voucherAmount, order.currency) + ')' : '',
      order.referral ? 'Referral code: ' + order.referral : '',
      '',
      'Sent from cosmosledgerlabs.com/pay',
    ].filter((line, i, all) => line !== '' || i === all.length - 2).join('\n') // keep the blank line before "Sent from"
    return (
      'mailto:info@cosmosledgerlabs.com?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body)
    )
  }

  return (
    <>
      <Head>
        <title>{L(T2.metaTitle)}</title>
        <meta name="description" content={L({ en: 'Generate a payment order and pay COSMOS Ledger Labs Inc. by bank wire, Interac e-Transfer or USDT.', zh: '產生付款訂單，以銀行電匯、Interac e-Transfer 或 USDT 支付 COSMOS Ledger Labs Inc.。' })} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="index, follow" />
        <meta name="theme-color" content="#000005" />
        <link rel="canonical" href="https://cosmosledgerlabs.com/pay" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta property="og:title" content={L({ en: 'Pay — COSMOS Ledger Labs', zh: '付款下單 — COSMOS Ledger Labs' })} />
        <meta property="og:description" content={L({ en: 'Generate a payment order and pay by bank wire, Interac e-Transfer or USDT.', zh: '產生付款訂單，以銀行電匯、Interac e-Transfer 或 USDT 付款。' })} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://cosmosledgerlabs.com/pay" />
        <meta property="og:site_name" content="COSMOS Ledger Labs" />
        <meta property="og:locale" content={ogLocale(lang)} />
      </Head>

      <Nav />

      <main className={styles.page}>
        <div className={styles.main}>

          <h1 className={styles.title}>{L(T2.title)}</h1>
          {isZh && <p className={styles.prevail}>{L(T2.prevail)}</p>}
          {lang !== 'en' && !isZh && <p className={styles.prevail} style={{ whiteSpace: 'normal' }}>{t('legal', 'translated', lang)}</p>}
          <p className={styles.intro}>{L(T2.intro)}</p>

          {!order ? (
            <>
              {/* ---------- step 1: service, amount & plan ---------- */}
              <section className={styles.section}>
                <div className={styles.stepTag}>{L(T2.s1)}</div>

                <div className={styles.label} id="pay-service-label">{L(T2.service)}</div>
                <div className={styles.serviceGrid} role="group" aria-labelledby="pay-service-label">
                  {SERVICES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={serviceId === s.id ? styles.chipOn : styles.chip}
                      onClick={() => pickService(s.id)}
                    >
                      {L(s.name)}
                      {s.amount > 0 ? <span className={styles.chipPrice}>US${s.amount.toLocaleString('en-CA')}</span> : null}
                    </button>
                  ))}
                </div>

                <div className={styles.row} style={{ alignItems: 'flex-start' }}>
                  <div className={styles.field}>
                    <label className={styles.label} htmlFor="pay-amount">{L(T2.amount)}</label>
                    <div className={styles.amountWrap}>
                      <span className={styles.amountPrefix}>{currency === 'USD' ? 'US$' : 'C$'}</span>
                      <input
                        id="pay-amount"
                        name="amount"
                        className={styles.input}
                        type="number"
                        min="1"
                        step="1"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className={styles.field}>
                    <div className={styles.label} id="pay-currency-label">{L(T2.currency)}</div>
                    <div className={styles.segmented} role="group" aria-labelledby="pay-currency-label">
                      {['CAD', 'USD'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={currency === c ? styles.segOn : styles.seg}
                          onClick={() => pickCurrency(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={styles.field}>
                    <div className={styles.label} id="pay-plan-label">{L(T2.plan)}</div>
                    <div className={styles.segmented} role="group" aria-labelledby="pay-plan-label">
                      {PLANS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className={planId === p.id ? styles.segOn : styles.seg}
                          onClick={() => setPlanId(p.id)}
                        >
                          {L(p.name)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <label className={styles.label} htmlFor="pay-cs" style={{ marginTop: 14 }}>{L(T2.cs)}</label>
                <select
                  id="pay-cs"
                  name="customer-service"
                  className={styles.input}
                  value={repId}
                  onChange={(e) => setRepId(e.target.value)}
                  aria-label={L(T2.cs)}
                  required
                  aria-required="true"
                  style={csRequired && !csChosen ? { borderColor: 'var(--cyan)' } : undefined}
                >
                  <option value="" disabled>{L(T2.csPick)}</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={String(s.id)}>{s.name}</option>
                  ))}
                </select>
                <div className={styles.hint}>{L(T2.csHint)}</div>

                <label className={styles.label} htmlFor="pay-voucher" style={{ marginTop: 14 }}>{L(T2.vLabel)}</label>
                <div className={styles.row} style={{ alignItems: 'center' }}>
                  <input
                    className={styles.input}
                    style={{ flex: '1 1 180px', textTransform: 'uppercase' }}
                    id="pay-voucher"
                    name="voucher"
                    value={voucherInput}
                    placeholder="CLV-XXXX-XXXX"
                    maxLength={20}
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={!!voucher}
                    aria-label={L(T2.vLabel)}
                    onChange={(e) => { setVoucherInput(e.target.value); setVoucherMsg('') }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyVoucher() } }}
                  />
                  {voucher ? (
                    <button type="button" className={styles.btnApply} onClick={removeVoucher}>{L(T2.vRemove)}</button>
                  ) : (
                    <button type="button" className={styles.btnApply} disabled={voucherBusy || !voucherInput.trim()} onClick={applyVoucher}>
                      {voucherBusy ? '…' : L(T2.vApply)}
                    </button>
                  )}
                </div>
                {voucher ? (
                  <div className={styles.hint} style={{ color: voucherOk ? '#3dffa8' : 'var(--cyan)' }}>
                    {voucherOk
                      ? '✓ ' + L(T2.vApplied) + ': ' + voucher.code + ' (−' + fmtAmount(voucher.amount, voucher.currency) + ')'
                      : voucher.currency !== currency ? L(T2.vCurrency) : payNow > 0 ? L(T2.vTooBig) : L(T2.vNotNow)}
                  </div>
                ) : null}
                {voucherMsg ? <div className={styles.hint} role="alert" style={{ color: 'var(--cyan)' }}>{voucherMsg}</div> : null}

                <label className={styles.label} htmlFor="pay-referral" style={{ marginTop: 14 }}>{L(T2.refLabel)}</label>
                <div className={styles.row} style={{ alignItems: 'center' }}>
                  <input
                    className={styles.input}
                    style={{ flex: '1 1 180px', textTransform: 'uppercase' }}
                    id="pay-referral"
                    name="referral"
                    value={refInput}
                    placeholder="CLR-XXXXXX"
                    maxLength={16}
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={!!refCode}
                    aria-label={L(T2.refLabel)}
                    onChange={(e) => { setRefInput(e.target.value); setRefMsg('') }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyRef() } }}
                  />
                  {refCode ? (
                    <button type="button" className={styles.btnApply} onClick={removeRef}>{L(T2.vRemove)}</button>
                  ) : (
                    <button type="button" className={styles.btnApply} disabled={refBusy || !refInput.trim()} onClick={() => applyRef()}>
                      {refBusy ? '…' : L(T2.vApply)}
                    </button>
                  )}
                </div>
                {refCode ? <div className={styles.hint} style={{ color: '#3dffa8' }}>{L(T2.refOk)}</div> : null}
                {refMsg ? <div className={styles.hint} role="alert" style={{ color: 'var(--cyan)' }}>{refMsg}</div> : null}
                <div className={styles.hint}>{L(T2.refHint)}</div>

                <div className={styles.totalCard}>
                  <span className={styles.totalLabel}>{L(T2.payNow)}</span>
                  <span className={styles.totalValue}>{payNow > 0 ? fmtAmount(due, currency) : '—'}</span>
                  {payNow > 0 && plan.pct < 100 ? (
                    <span className={styles.totalSub}>
                      {pick(T2.ofTotal, lang)(plan.pct, fmtAmount(amount, currency))}
                    </span>
                  ) : null}
                  {voucherOk ? (
                    <span className={styles.totalSub}>
                      {fmtAmount(payNow, currency)} − {L(T2.orderVoucher)} {fmtAmount(voucher.amount, currency)}
                    </span>
                  ) : null}
                </div>
                {plan.pct < 100 ? <div className={styles.hint}>{L(T2.planHint)}</div> : null}
              </section>

              {/* ---------- step 2: method ---------- */}
              <section className={styles.section}>
                <div className={styles.stepTag}>{L(T2.s2)}</div>
                <div className={styles.methodGrid}>
                  {METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={method === m.id ? styles.methodOn : styles.method}
                      onClick={() => pickMethod(m.id)}
                    >
                      {L(m.name)}
                    </button>
                  ))}
                </div>
                {emtNote ? <div className={styles.hint} style={{ color: 'var(--cyan)' }}>{L(T2.emtSwitched)}</div>
                  : currency === 'USD' ? <div className={styles.hint}>{L(T2.emtCadOnly)}</div> : null}
              </section>

              {/* ---------- step 3: generate ---------- */}
              <section className={styles.section}>
                <div className={styles.stepTag}>{L(T2.s3)}</div>
                <button type="button" className={styles.btnBig} disabled={!canGenerate} onClick={generate}>
                  {L(T2.btnGenerate)}
                </button>
                {!(payNow > 0 && !!method) ? <div className={styles.hint}>{L(T2.needAmount)}</div> : null}
                {!csOk ? <div className={styles.hint} style={{ color: 'var(--cyan)' }}>{L(T2.needCs)}</div> : null}
                {genMsg ? <div className={styles.hint} role="alert" style={{ color: 'var(--cyan)' }}>{genMsg}</div> : null}
                <div className={styles.hint}>
                  {L(T2.termsPre)}<Link href="/terms" style={{ color: 'var(--cyan)' }}>{L(T2.termsLink)}</Link>{L(T2.termsPost)}
                </div>
              </section>
            </>
          ) : (
            <>
              {/* ---------- order summary ---------- */}
              <section className={styles.section}>
                <div className={styles.orderCard}>
                  <div className={styles.orderHead}>{L(T2.orderHead)}</div>
                  <div className={styles.kvRow}>
                    <span className={styles.kvKey}>{L(T2.orderNo)}</span>
                    <span className={styles.kvVal + ' ' + styles.kvStrong}>
                      {order.id}
                      <CopyBtn id="orderNo" text={order.id} />
                    </span>
                  </div>
                  <div className={styles.kvRow}>
                    <span className={styles.kvKey}>{L(T2.orderService)}</span>
                    <span className={styles.kvVal}>{L(order.serviceName)}</span>
                  </div>
                  <div className={styles.kvRow}>
                    <span className={styles.kvKey}>{L(T2.orderPlan)}</span>
                    <span className={styles.kvVal}>
                      {L(order.planName)}
                      {order.planPct < 100 ? ' · ' + order.planPct + '% × ' + fmtAmount(order.baseAmount, order.currency) : ''}
                    </span>
                  </div>
                  {order.voucherCode ? (
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.orderVoucher)}</span>
                      <span className={styles.kvVal}>{order.voucherCode} (−{fmtAmount(order.voucherAmount, order.currency)})</span>
                    </div>
                  ) : null}
                  {order.referral ? (
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.orderRef)}</span>
                      <span className={styles.kvVal}>{order.referral}</span>
                    </div>
                  ) : null}
                  <div className={styles.kvRow}>
                    <span className={styles.kvKey}>{L(T2.orderAmount)}</span>
                    <span className={styles.kvVal + ' ' + styles.kvStrong}>{fmtAmount(order.amount, order.currency)}</span>
                  </div>
                  <div className={styles.kvRow}>
                    <span className={styles.kvKey}>{L(T2.orderMethod)}</span>
                    <span className={styles.kvVal}>{L((METHODS.find((m) => m.id === order.method) || {}).name)}</span>
                  </div>
                  {order.rep ? (
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.orderCs)}</span>
                      <span className={styles.kvVal}>{order.rep}</span>
                    </div>
                  ) : null}
                </div>
              </section>

              {/* ---------- payment view ---------- */}
              {order.method === 'wire' ? (
                <section className={styles.section}>
                  <h2 className={styles.h2}>{L(T2.wireHead)}</h2>
                  <p className={styles.body}>{L(order.wire ? T2.wireNote : T2.wireAsk)}</p>
                  <div className={styles.detailCard}>
                    {(order.wire || []).map((r) => (
                      <div key={r.k.en} className={styles.kvRow}>
                        <span className={styles.kvKey}>{L(r.k)}</span>
                        <span className={styles.kvVal}>
                          {r.v}
                          {r.copy ? <CopyBtn id={'wire-' + r.k.en} text={r.v} /> : null}
                        </span>
                      </div>
                    ))}
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.wireRef)}</span>
                      <span className={styles.kvVal + ' ' + styles.kvStrong}>
                        {order.id}
                        <CopyBtn id="wireRef" text={order.id} />
                      </span>
                    </div>
                  </div>
                  <a className={styles.btnBig} href={mailto('Wire payment order')}>{L(T2.btnNotify)}</a>
                  <NoMailApp id="copyWire" subjectPrefix="Wire payment order" />
                </section>
              ) : null}

              {order.method === 'emt' ? (
                <section className={styles.section}>
                  <h2 className={styles.h2}>{L(T2.emtHead)}</h2>
                  <p className={styles.body}>{L(T2.emtNote)}</p>
                  <div className={styles.detailCard}>
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.emtTo)}</span>
                      <span className={styles.kvVal}>
                        <MailLink />
                        <CopyBtn id="emtTo" text="info@cosmosledgerlabs.com" />
                      </span>
                    </div>
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.amountLbl)}</span>
                      <span className={styles.kvVal}>{fmtAmount(order.amount, order.currency)}</span>
                    </div>
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.emtMsg)}</span>
                      <span className={styles.kvVal + ' ' + styles.kvStrong}>
                        {order.id}
                        <CopyBtn id="emtMsg" text={order.id} />
                      </span>
                    </div>
                  </div>
                  {paid ? (
                    <div className={styles.detailCard} style={{ borderColor: 'rgba(61,255,168,.7)', marginTop: 14 }}>
                      <p className={styles.body} style={{ color: '#3dffa8', margin: 0 }}>{L(T2.received)}</p>
                    </div>
                  ) : (
                    <div className={styles.detailCard} style={{ marginTop: 14 }}>
                      <div className={styles.orderHead}>{L(T2.bankHead)}</div>
                      <p className={styles.body}>
                        {L(T2.bankStep1)}{' '}
                        <button type="button" className={styles.btnCopyMini} onClick={() => copy('bankCopy', order.id)}>
                          {copiedKey === 'bankCopy' || copiedKey === 'autoEmt' ? L(T2.copied) : L(T2.bankCopyAgain)}
                        </button>
                      </p>
                      <p className={styles.body}>{L(T2.bankStep2)}</p>
                      <div className={styles.methodGrid} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
                        {BANKS.map((bk) => (
                          <button
                            key={bk.name}
                            type="button"
                            className={styles.method}
                            onClick={() => {
                              copyText(order.id)
                              window.open(bk.url, '_blank', 'noopener,noreferrer')
                            }}
                          >
                            {bk.name} ↗
                          </button>
                        ))}
                      </div>
                      <p className={styles.body} style={{ marginTop: 12 }}>{L(T2.bankStep3)}</p>
                      <div className={styles.hint}>{L(T2.bankOther)}</div>
                      <div className={styles.hint} style={{ color: 'var(--cyan)' }}>{L(T2.waiting)}</div>
                    </div>
                  )}
                  <a className={styles.btnBig} href={mailto('e-Transfer payment order')}>{L(T2.btnNotify)}</a>
                  <NoMailApp id="copyEmt" subjectPrefix="e-Transfer payment order" />
                </section>
              ) : null}

              {order.method === 'usdt' ? (
                <section className={styles.section}>
                  <h2 className={styles.h2}>{L(T2.usdtHead)}</h2>
                  <p className={styles.body}>{L(T2.usdtNote)}</p>
                  <div className={styles.detailCard}>
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.amountLbl)}</span>
                      <span className={styles.kvVal}>{fmtAmount(order.amount, order.currency)}</span>
                    </div>
                    <div className={styles.kvRow}>
                      <span className={styles.kvKey}>{L(T2.orderNo)}</span>
                      <span className={styles.kvVal + ' ' + styles.kvStrong}>
                        {order.id}
                        <CopyBtn id="usdtNo" text={order.id} />
                      </span>
                    </div>
                  </div>
                  <a className={styles.btnBig} href={mailto('USDT address request — order')}>{L(T2.btnUsdt)}</a>
                  <NoMailApp id="copyUsdt" subjectPrefix="USDT address request — order" />
                </section>
              ) : null}

              <section className={styles.section}>
                <button type="button" className={styles.btnGhost} onClick={reset}>{L(T2.btnReset)}</button>
              </section>
            </>
          )}

          <p className={styles.help}>
            {L(T2.help)}{' '}
            <a href="mailto:info@cosmosledgerlabs.com">info@cosmosledgerlabs.com</a>
          </p>
          <p className={styles.legal}>{linkMail(L(T2.legal))}</p>

        </div>
      </main>

      <Footer />
    </>
  )
}
