/* pages/api/manage/late.js (added 2026-12-05) — LATE ARRIVALS (managers / owner)
   GET ?month=YYYY-MM  → every late first clock-in of the month (lib/late.js),
                         a count per staff member, the rules (start time,
                         work days, grace minutes) and who gets the email alerts.
   POST { action: 'test-email' } → sends a test alert email, so a manager
                         can check the email set-up works. */

import { ensureTables } from '../../../lib/db'
import { currentManager, logAction } from '../../../lib/managerAuth'
import { MONTH_RE } from '../../../lib/payrollData'
import { loadLate, alertEmails } from '../../../lib/late'
import { sendMail } from '../../../lib/smtp'

export default async function handler(req, res) {
  try {
    await ensureTables()
    const who = await currentManager(req)
    if (!who) return res.status(401).json({ error: 'unauthorized' })
    res.setHeader('Cache-Control', 'no-store')

    if (req.method === 'GET') {
      const month = String(req.query.month || '')
      if (!MONTH_RE.test(month)) return res.status(400).json({ error: 'invalid month' })
      return res.status(200).json(await loadLate(month))
    }

    if (req.method === 'POST' && (req.body || {}).action === 'test-email') {
      const to = alertEmails()
      if (!to.length) return res.status(400).json({ error: 'No alert email address is set (SETTINGS.lateAlertEmails or LATE_ALERT_EMAILS).' })
      try {
        await sendMail({
          to,
          subject: 'Test: late-arrival alerts are working',
          text: 'This is a test email from the COSMOS Ledger Labs attendance system, sent by ' +
            (who.role === 'owner' ? 'the owner' : who.name) + ' from /manage → LATE.\n\n' +
            'If you received it, late-arrival alerts will reach this address.',
        })
      } catch (e) {
        await logAction(who, 'late alert test', 'FAILED: ' + String((e && e.message) || e).slice(0, 200))
        return res.status(502).json({ error: 'The test email could not be sent: ' + String((e && e.message) || e).slice(0, 200) })
      }
      await logAction(who, 'late alert test', 'sent to ' + to.join(', '))
      return res.status(200).json({ ok: true, to })
    }

    return res.status(405).json({ error: 'method not allowed' })
  } catch (e) {
    return res.status(500).json({ error: 'database error' })
  }
}
