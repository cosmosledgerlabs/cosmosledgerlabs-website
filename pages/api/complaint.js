/* pages/api/complaint.js (added 2026-12-30) — complaints sent from the
   website's /complaints page.

   POST { name, email, company?, ref?, topic, what, want?, lang, website }
     → { ok: true, id: 'CMP-261230-AB12' }

   What happens:
     1. The complaint is checked and saved in the web_complaints table.
        Managers see it on /manage → COMPLAINTS → FROM THE WEBSITE.
     2. An email with the full complaint is sent to the COSMOS mailbox
        info@cosmosledgerlabs.com (always), so it is seen even when nobody
        is logged in to /manage. Extra addresses can be added with
        COMPLAINT_ALERT_EMAILS (comma-separated, Vercel environment
        variable). Pressing Reply in the email app answers the customer.
     If saving fails but the email goes out (or the other way round), the
     visitor still gets their reference number. Only when both fail are
     they asked to email us instead.

   Abuse protection (no captcha, no tracking):
     • "website" is a hidden field people never see. Programs that fill in
       every field fill it in too; those requests are answered as if they
       worked, and nothing is saved or sent.
     • One visitor can send at most 3 complaints an hour, and the whole
       site at most 40 an hour. A visitor is recognised by a one-way code
       made from their internet address; the address itself is never stored.
     • Every field has a length limit. */

import crypto from 'crypto'
import { ensureTables, sql } from '../../lib/db'
import { sendMail, validEmail } from '../../lib/smtp'

export const TOPICS = ['service', 'invoice', 'privacy', 'conduct', 'other']
const TOPIC_NAMES = {
  service: 'Our services or a project',
  invoice: 'An invoice or payment',
  privacy: 'Privacy or personal data',
  conduct: 'How we communicated with them',
  other: 'Something else',
}
const PER_VISITOR = 3
const SITE_WIDE = 40

/* one line, trimmed, at most n characters */
const line = (v, n) => String(v === null || v === undefined ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n)
/* several lines allowed (no more than two blank lines in a row) */
const text = (v, n) => String(v === null || v === undefined ? '' : v)
  .replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n)

function visitorCode(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  const ip = fwd || String(req.headers['x-real-ip'] || '') || ((req.socket && req.socket.remoteAddress) || 'unknown')
  const salt = process.env.STAFF_SECRET || process.env.ADMIN_PASSCODE || 'complaints'
  return crypto.createHash('sha256').update('complaint|' + salt + '|' + ip).digest('hex').slice(0, 32)
}

/* CMP-YYMMDD-XXXX, the date in Toronto time */
function makeId() {
  const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: '2-digit', month: '2-digit', day: '2-digit' })
    .format(new Date()).replace(/-/g, '')
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let r = ''
  for (const b of crypto.randomBytes(4)) r += A[b % A.length]
  return 'CMP-' + d + '-' + r
}

const COMPANY_INBOX = 'info@cosmosledgerlabs.com'

function alertRecipients() {
  const extra = String(process.env.COMPLAINT_ALERT_EMAILS || '').split(',').map((x) => x.trim()).filter(validEmail)
  const all = [COMPANY_INBOX, ...extra]
  return all.filter((x, i) => all.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i)
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'method not allowed' })
  }
  const b = req.body && typeof req.body === 'object' ? req.body : {}
  const zh = b.lang === 'zh'
  const say = (en, zhText) => (zh ? zhText : en)

  // Hidden field filled in → a program, not a person. Pretend it worked.
  if (line(b.website, 200)) return res.status(200).json({ ok: true, id: makeId() })

  const c = {
    name: line(b.name, 120),
    email: line(b.email, 160),
    company: line(b.company, 160),
    ref: line(b.ref, 60).toUpperCase(),
    topic: TOPICS.includes(b.topic) ? b.topic : 'other',
    what: text(b.what, 4000),
    want: text(b.want, 2000),
    lang: zh ? 'zh' : 'en',
  }
  if (!c.name) return res.status(400).json({ error: say('Please enter your name.', '請填寫您的姓名。') })
  if (!validEmail(c.email)) return res.status(400).json({ error: say('Please enter an email address we can reply to.', '請填寫可供我們回覆的電子郵件地址。') })
  if (c.what.length < 10) return res.status(400).json({ error: say('Please tell us what happened (at least a sentence).', '請說明事情經過（至少一句話）。') })

  const visitor = visitorCode(req)
  let id = ''
  let saved = false

  try {
    await ensureTables()
    const mine = await sql`SELECT COUNT(*)::int AS n FROM web_complaints
      WHERE visitor = ${visitor} AND created_at > NOW() - INTERVAL '1 hour'`
    if (mine.rows[0].n >= PER_VISITOR)
      return res.status(429).json({ error: say('You have sent several complaints in the last hour. Please wait a while, or email info@cosmosledgerlabs.com.', '您在過去一小時內已提交多宗投訴。請稍後再試，或寄電子郵件至 info@cosmosledgerlabs.com。') })
    const all = await sql`SELECT COUNT(*)::int AS n FROM web_complaints WHERE created_at > NOW() - INTERVAL '1 hour'`
    if (all.rows[0].n >= SITE_WIDE)
      return res.status(429).json({ error: say('We are receiving a lot of messages right now. Please try again later, or email info@cosmosledgerlabs.com.', '我們目前收到大量訊息。請稍後再試，或寄電子郵件至 info@cosmosledgerlabs.com。') })

    for (let i = 0; i < 5 && !saved; i++) {
      const tryId = makeId()
      const ins = await sql`INSERT INTO web_complaints (id, name, email, company, order_ref, topic, what, want, lang, visitor)
        VALUES (${tryId}, ${c.name}, ${c.email}, ${c.company}, ${c.ref}, ${c.topic}, ${c.what}, ${c.want}, ${c.lang}, ${visitor})
        ON CONFLICT (id) DO NOTHING RETURNING id`
      if (ins.rows.length) { id = tryId; saved = true }
    }
  } catch (e) {
    console.error('complaint save failed:', e && e.message)
  }
  if (!id) id = makeId()

  let mailed = false
  const to = alertRecipients()
  {
    try {
      await sendMail({
        to,
        replyTo: c.email,
        subject: 'New complaint ' + id + ' — ' + c.name + (c.ref ? ' — ' + c.ref : ''),
        text: [
          'A complaint was sent from cosmosledgerlabs.com/complaints.',
          'Reply to the customer at: ' + c.email + ' (pressing Reply in your email app goes to them)',
          '',
          'Reference: ' + id,
          'Name: ' + c.name,
          c.company ? 'Company: ' + c.company : null,
          'Email: ' + c.email,
          c.ref ? 'Order / invoice: ' + c.ref : null,
          'Topic: ' + TOPIC_NAMES[c.topic],
          'Language: ' + (c.lang === 'zh' ? 'Chinese' : 'English'),
          '',
          'What happened:',
          c.what,
          c.want ? '\nWhat they would like us to do:\n' + c.want : null,
          '',
          '—',
          saved
            ? 'Also saved on /manage → COMPLAINTS → FROM THE WEBSITE. Please confirm receipt to the customer within 2 business days.'
            : 'WARNING: this complaint could NOT be saved in the database — this email is the only copy. Please confirm receipt to the customer within 2 business days.',
        ].filter((x) => x !== null).join('\n'),
      })
      mailed = true
    } catch (e) {
      console.error('complaint email failed:', e && e.message)
    }
  }

  if (!saved && !mailed) {
    return res.status(500).json({ error: say('Sorry — your complaint could not be sent. Please email it to info@cosmosledgerlabs.com.', '抱歉，您的投訴未能送出。請寄電子郵件至 info@cosmosledgerlabs.com。') })
  }
  return res.status(200).json({ ok: true, id })
}
