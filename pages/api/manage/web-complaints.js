/* pages/api/manage/web-complaints.js (added 2026-12-30) — complaints that
   customers sent from the website's /complaints page.
   GET ?status=new|answered|all          → list (latest 300)
   PATCH { id, action: 'answered', note } → mark it answered (who and when
                                            are saved; the note is optional)
   PATCH { id, action: 'reopen' }         → back to "new"
   Managers and the owner; every change is in the activity log.
   (A complaint about a customer service person can still be recorded on
   the same tab with RECORD COMPLAINT, which has fines and vouchers.) */

import { ensureTables, sql } from '../../../lib/db'
import { currentManager, logAction } from '../../../lib/managerAuth'

const clip = (v, n) => String(v === null || v === undefined ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n)
const ID_RE = /^CMP-\d{6}-[A-Z0-9]{4}$/

export default async function handler(req, res) {
  try {
    await ensureTables()
    const who = await currentManager(req)
    if (!who) return res.status(401).json({ error: 'unauthorized' })
    res.setHeader('Cache-Control', 'no-store')

    if (req.method === 'GET') {
      const st = String(req.query.status || 'new')
      const status = ['new', 'answered', 'all'].includes(st) ? st : 'new'
      const { rows } = await sql`SELECT id, name, email, company, order_ref, topic, what, want, lang, status, note, answered_by,
          to_char(created_at AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD HH24:MI') AS created,
          to_char(answered_at AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD HH24:MI') AS answered
        FROM web_complaints
        WHERE (${status} = 'all' OR status = ${status})
        ORDER BY (status = 'new') DESC, created_at DESC LIMIT 300`
      const waiting = await sql`SELECT COUNT(*)::int AS n FROM web_complaints WHERE status = 'new'`
      return res.status(200).json({ complaints: rows, waiting: waiting.rows[0].n })
    }

    if (req.method === 'PATCH') {
      const b = req.body || {}
      const id = String(b.id || '')
      if (!ID_RE.test(id)) return res.status(400).json({ error: 'invalid' })
      if (b.action === 'answered') {
        const note = clip(b.note, 500)
        const { rows } = await sql`UPDATE web_complaints SET status = 'answered', note = ${note},
            answered_by = ${who.name}, answered_at = NOW()
          WHERE id = ${id} RETURNING id`
        if (!rows.length) return res.status(404).json({ error: 'Complaint not found.' })
        await logAction(who, 'website complaint answered', id + (note ? ' — ' + note : ''))
        return res.status(200).json({ ok: true })
      }
      if (b.action === 'reopen') {
        const { rows } = await sql`UPDATE web_complaints SET status = 'new', answered_by = '', answered_at = NULL
          WHERE id = ${id} RETURNING id`
        if (!rows.length) return res.status(404).json({ error: 'Complaint not found.' })
        await logAction(who, 'website complaint reopened', id)
        return res.status(200).json({ ok: true })
      }
      return res.status(400).json({ error: 'invalid action' })
    }

    res.setHeader('Allow', 'GET, PATCH')
    return res.status(405).json({ error: 'method not allowed' })
  } catch (e) {
    console.error('web-complaints:', e && e.message)
    return res.status(500).json({ error: 'server error' })
  }
}
