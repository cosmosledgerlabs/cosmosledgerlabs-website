/* lib/smtp.js (added 2026-12-05) — sends plain-text emails.

   Used for the LATE ARRIVAL alerts. It sends through the company mailbox
   with Node's built-in tls module, so no extra package is needed.

   Vercel environment variables (Settings → Environment Variables). By
   default it uses the same mailbox the e-Transfer check already reads:
     SMTP_USER   default: EMT_IMAP_USER  (e.g. info@cosmosledgerlabs.com)
     SMTP_PASS   default: EMT_IMAP_PASS
     SMTP_HOST   default: mail.privateemail.com (Namecheap Private Email)
     SMTP_PORT   default: 465 (SSL). 587 also works (STARTTLS).
     SMTP_FROM   default: SMTP_USER
   Nothing to add if EMT_IMAP_USER / EMT_IMAP_PASS are already set. */

import tls from 'tls'
import net from 'net'
import crypto from 'crypto'

export function mailConfig() {
  const user = process.env.SMTP_USER || process.env.EMT_IMAP_USER || ''
  return {
    host: process.env.SMTP_HOST || 'mail.privateemail.com',
    port: Number(process.env.SMTP_PORT || 465),
    user,
    pass: process.env.SMTP_PASS || process.env.EMT_IMAP_PASS || '',
    from: process.env.SMTP_FROM || user,
  }
}

const EMAIL_RE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/
export const validEmail = (e) => EMAIL_RE.test(String(e || ''))

const oneLine = (s) => String(s || '').replace(/[\r\n]+/g, ' ').trim()

/* Subject with non-English characters → RFC 2047 encoded word. */
function encodeHeader(s) {
  const t = oneLine(s)
  // eslint-disable-next-line no-control-regex
  return /^[\x20-\x7e]*$/.test(t) ? t : '=?UTF-8?B?' + Buffer.from(t, 'utf8').toString('base64') + '?='
}

/* replyTo (optional, added 2026-12-30): where Reply in the email app goes —
   used by website complaints so pressing Reply answers the customer. */
export function buildMessage({ from, to, subject, text, now, replyTo }) {
  const domain = String(from).split('@')[1] || 'localhost'
  const body = Buffer.from(String(text || '').replace(/\r?\n/g, '\r\n'), 'utf8').toString('base64').replace(/.{1,76}/g, '$&\r\n')
  return [
    'From: COSMOS Ledger Labs <' + from + '>',
    'To: ' + to.join(', '),
    ...(validEmail(replyTo) ? ['Reply-To: ' + oneLine(replyTo)] : []),
    'Subject: ' + encodeHeader(subject),
    'Date: ' + (now || new Date()).toUTCString().replace('GMT', '+0000'),
    'Message-ID: <' + crypto.randomBytes(12).toString('hex') + '@' + domain + '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    'Auto-Submitted: auto-generated',
    '',
    body,
  ].join('\r\n')
}

/* A tiny SMTP conversation: reads one (possibly multi-line) reply at a time. */
function session(socket) {
  let buf = ''
  let waiting = null
  let failed = null
  const lines = []
  const pump = () => {
    if (!waiting) return
    if (failed) { const w = waiting; waiting = null; w.reject(failed); return }
    // A reply ends with a line "NNN text" (a space after the code, not "-").
    const idx = lines.findIndex((l) => /^\d{3}(?: |$)/.test(l))
    if (idx === -1) return
    const reply = lines.splice(0, idx + 1)
    const w = waiting; waiting = null
    w.resolve({ code: Number(reply[reply.length - 1].slice(0, 3)), text: reply.join('\n') })
  }
  const onData = (d) => {
    buf += d.toString('utf8')
    let i
    while ((i = buf.indexOf('\n')) !== -1) { lines.push(buf.slice(0, i).replace(/\r$/, '')); buf = buf.slice(i + 1) }
    pump()
  }
  const onErr = (e) => { failed = e; pump() }
  const onEnd = () => { failed = failed || new Error('connection closed'); pump() }
  const attach = (s) => { s.on('data', onData); s.on('error', onErr); s.on('end', onEnd) }
  const detach = (s) => { s.removeListener('data', onData); s.removeListener('error', onErr); s.removeListener('end', onEnd) }
  attach(socket)
  return {
    socket,
    read: () => new Promise((resolve, reject) => { waiting = { resolve, reject }; pump() }),
    async cmd(line, expect, label) {
      this.socket.write(line + '\r\n')
      const r = await this.read()
      if (!expect.includes(r.code)) throw new Error((label || line.split(' ')[0]) + ' refused: ' + r.text.slice(0, 200))
      return r
    },
    swap(next) { detach(this.socket); this.socket = next; buf = ''; lines.length = 0; attach(next) },
  }
}

/* sendMail({ to: ['a@b.com'], subject, text, replyTo? }) → { ok: true } or throws.
   opts (tests only): { host, port, secure, user, pass, from, timeoutMs, allowPlain } */
export async function sendMail({ to, subject, text, replyTo }, opts = {}) {
  const cfg = { ...mailConfig(), ...opts }
  const list = (Array.isArray(to) ? to : [to]).map((x) => String(x).trim()).filter(validEmail)
  if (!list.length) throw new Error('no valid recipient')
  if (!cfg.user || !cfg.pass) throw new Error('email not set up (SMTP_USER / SMTP_PASS or EMT_IMAP_USER / EMT_IMAP_PASS)')
  if (!validEmail(cfg.from)) throw new Error('invalid sender address')
  const secure = opts.secure !== undefined ? opts.secure : cfg.port === 465
  const timeoutMs = cfg.timeoutMs || 10000

  const socket = await new Promise((resolve, reject) => {
    const s = secure
      ? tls.connect({ host: cfg.host, port: cfg.port, servername: cfg.host }, () => resolve(s))
      : net.connect({ host: cfg.host, port: cfg.port }, () => resolve(s))
    s.once('error', reject)
  })
  socket.setTimeout(timeoutMs, () => socket.destroy(new Error('email server timed out')))

  const s = session(socket)
  try {
    let r = await s.read()
    if (r.code !== 220) throw new Error('email server not ready: ' + r.text.slice(0, 200))
    r = await s.cmd('EHLO cosmosledgerlabs.com', [250])

    if (!secure && /STARTTLS/i.test(r.text)) {
      await s.cmd('STARTTLS', [220])
      const up = await new Promise((resolve, reject) => {
        const t = tls.connect({ socket: s.socket, servername: cfg.host }, () => resolve(t))
        t.once('error', reject)
      })
      up.setTimeout(timeoutMs, () => up.destroy(new Error('email server timed out')))
      s.swap(up)
      r = await s.cmd('EHLO cosmosledgerlabs.com', [250])
    } else if (!secure && !opts.allowPlain) {
      throw new Error('email server offers no encryption — refusing to send the password')
    }

    const auth = (r.text.match(/AUTH[ =]([^\n]*)/i) || [])[1] || ''
    if (/\bPLAIN\b/i.test(auth) || !/\bLOGIN\b/i.test(auth)) {
      await s.cmd('AUTH PLAIN ' + Buffer.from('\0' + cfg.user + '\0' + cfg.pass, 'utf8').toString('base64'), [235], 'login')
    } else {
      await s.cmd('AUTH LOGIN', [334], 'login')
      await s.cmd(Buffer.from(cfg.user, 'utf8').toString('base64'), [334], 'login')
      await s.cmd(Buffer.from(cfg.pass, 'utf8').toString('base64'), [235], 'login')
    }

    await s.cmd('MAIL FROM:<' + cfg.from + '>', [250])
    for (const addr of list) await s.cmd('RCPT TO:<' + addr + '>', [250, 251], 'recipient ' + addr)
    await s.cmd('DATA', [354])
    const msg = buildMessage({ from: cfg.from, to: list, subject, text, replyTo })
    // Dot-stuffing: a line starting with "." gets an extra "."
    await s.cmd(msg.replace(/\r\n\./g, '\r\n..') + '\r\n.', [250], 'message')
    try { s.socket.write('QUIT\r\n') } catch (e) { /* ignore */ }
    return { ok: true, to: list }
  } finally {
    setTimeout(() => { try { s.socket.destroy() } catch (e) { /* ignore */ } }, 200)
  }
}
