/* lib/late.js (added 2026-12-05) — LATE ARRIVALS

   One start time for everyone (SETTINGS.workStartTime, Toronto time) on
   the work days in SETTINGS.workDays. Only the FIRST clock-in of a person
   on a work day is judged: it is late when it is more than
   SETTINGS.lateGraceMinutes after the start time. "Minutes late" are
   counted from the start time (09:24 with a 09:00 start = 24 min late).

   Late arrivals are worked out from the shifts themselves, so when a
   manager or the owner corrects a clock-in time, the LATE list follows.
   The email alert is sent once, when the person clocks in (see
   pages/api/attendance.js). */

import { sql } from './db'
import { SETTINGS } from './settings'
import { torontoDate, torontoTime } from './rest'
import { sendMail, validEmail } from './smtp'

const MIN = 60000
const HHMM_RE = /^([01]\d|2[0-3]):([0-5]\d)$/
const DAY_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function lateRules(s = SETTINGS) {
  const start = HHMM_RE.test(String(s.workStartTime)) ? String(s.workStartTime) : '09:00'
  const days = Array.isArray(s.workDays) ? s.workDays.map(Number).filter((d) => d >= 1 && d <= 7) : [1, 2, 3, 4, 5]
  const grace = Number.isFinite(Number(s.lateGraceMinutes)) ? Math.max(0, Number(s.lateGraceMinutes)) : 10
  return { start, days, grace }
}

/* Who receives the alert: LATE_ALERT_EMAILS (comma-separated) or SETTINGS. */
export function alertEmails(s = SETTINGS) {
  const env = String(process.env.LATE_ALERT_EMAILS || '').trim()
  const list = env ? env.split(/[,;\s]+/) : (Array.isArray(s.lateAlertEmails) ? s.lateAlertEmails : [])
  return Array.from(new Set(list.map((x) => String(x).trim()).filter(validEmail)))
}

/* 'YYYY-MM-DD' → 1 (Monday) … 7 (Sunday) */
export function isoWeekday(ymd) {
  const [y, m, d] = String(ymd).split('-').map(Number)
  const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return w === 0 ? 7 : w
}

function tzOffset(ms) {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Toronto', hourCycle: 'h23', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(ms))
  const g = (t) => Number(p.find((x) => x.type === t).value)
  return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - Math.floor(ms / 1000) * 1000
}

/* Toronto day + 'HH:MM' → epoch ms (correct on daylight-saving days too) */
export function torontoLocalMs(ymd, hhmm) {
  const [y, m, d] = String(ymd).split('-').map(Number)
  const [hh, mm] = String(hhmm).split(':').map(Number)
  const guess = Date.UTC(y, m - 1, d, hh, mm)
  let t = guess - tzOffset(guess)
  t = guess - tzOffset(t)
  return t
}

/* Is a clock-in at inMs late? (Only call it for the first clock-in of
   that person's Toronto day.) → null or { date, weekday, start, clockIn, minutes } */
export function lateInfo(inMs, rules = lateRules()) {
  const date = torontoDate(inMs)
  const wd = isoWeekday(date)
  if (!rules.days.includes(wd)) return null
  const startMs = torontoLocalMs(date, rules.start)
  const minutes = Math.floor((inMs - startMs) / MIN)
  if (minutes <= rules.grace) return null
  return { date, weekday: DAY_NAMES[wd], start: rules.start, clockIn: torontoTime(inMs).slice(11), minutes }
}

/* shifts: [{ staffId, name, inMs }] → late arrivals (first clock-in per person per day) */
export function findLate(shifts, rules = lateRules()) {
  const first = new Map()
  shifts.forEach((s) => {
    const key = s.staffId + '|' + torontoDate(s.inMs)
    const cur = first.get(key)
    if (!cur || s.inMs < cur.inMs) first.set(key, s)
  })
  const out = []
  first.forEach((s) => {
    const l = lateInfo(s.inMs, rules)
    if (l) out.push({ staffId: s.staffId, name: s.name, shiftId: s.id, ...l })
  })
  return out.sort((a, b) => (a.date === b.date ? a.clockIn.localeCompare(b.clockIn) : b.date.localeCompare(a.date)))
}

/* The month's late arrivals, plus a count per person. month = 'YYYY-MM' */
export async function loadLate(month) {
  const rules = lateRules()
  const { rows } = await sql`SELECT s.id, s.staff_id, st.name, (EXTRACT(EPOCH FROM s.clock_in) * 1000)::bigint AS in_ms
    FROM shifts s JOIN staff st ON st.id = s.staff_id
    WHERE to_char(s.clock_in AT TIME ZONE 'America/Toronto', 'YYYY-MM') = ${month}`
  const late = findLate(rows.map((r) => ({ id: r.id, staffId: r.staff_id, name: r.name, inMs: Number(r.in_ms) })), rules)
  const per = new Map()
  late.forEach((l) => {
    const p = per.get(l.staffId) || { staffId: l.staffId, name: l.name, count: 0, minutes: 0, worst: 0 }
    p.count += 1; p.minutes += l.minutes; p.worst = Math.max(p.worst, l.minutes)
    per.set(l.staffId, p)
  })
  const byStaff = Array.from(per.values()).sort((a, b) => b.count - a.count || b.minutes - a.minutes)
  return { month, rules, alertEmails: alertEmails(), late, byStaff }
}

export function lateEmail(name, l) {
  const subject = 'Late arrival: ' + name + ' — ' + l.clockIn + ' (' + l.minutes + ' min late)'
  const text = [
    name + ' clocked in late today.',
    '',
    'Date:         ' + l.weekday + ' ' + l.date,
    'Start time:   ' + l.start + ' (' + lateRules().grace + ' min grace)',
    'Clocked in:   ' + l.clockIn + ' (Toronto time)',
    'Minutes late: ' + l.minutes,
    '',
    'All late arrivals: https://cosmosledgerlabs.com/manage → LATE',
    '',
    '— COSMOS Ledger Labs attendance system (automatic email, please do not reply)',
  ].join('\n')
  return { subject, text }
}

/* Called right after a clock-in. Never throws: returns what happened. */
export async function checkLateOnClockIn(staff, shiftId) {
  try {
    const { rows } = await sql`SELECT (EXTRACT(EPOCH FROM clock_in) * 1000)::bigint AS in_ms,
        (SELECT COUNT(*)::int FROM shifts o WHERE o.staff_id = s.staff_id AND o.id <> s.id
           AND o.clock_in < s.clock_in
           AND to_char(o.clock_in AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD') = to_char(s.clock_in AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD')) AS earlier
      FROM shifts s WHERE s.id = ${shiftId}`
    if (!rows.length || rows[0].earlier > 0) return null      // not the first clock-in today
    const l = lateInfo(Number(rows[0].in_ms))
    if (!l) return null
    const to = alertEmails()
    let emailed = false
    let emailError = ''
    if (to.length) {
      try {
        const { subject, text } = lateEmail(staff.name, l)
        await sendMail({ to, subject, text })
        emailed = true
      } catch (e) {
        emailError = String((e && e.message) || e).slice(0, 160)
      }
    } else emailError = 'no alert email address set'
    return { ...l, emailed, emailError, to }
  } catch (e) {
    return null
  }
}
