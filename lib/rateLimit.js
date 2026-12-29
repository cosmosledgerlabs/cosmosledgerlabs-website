/* lib/rateLimit.js (added 2026-12-28) — per-visitor rate limiting.

   Stops two abuses found in the 2026-12-28 security review:
     • flooding /api/orders with fake orders from a script;
     • locking staff out of /team by deliberately typing wrong PINs
       (staff ids are public, so anyone could trigger the 5-wrong lock).

   How it works: every counted attempt writes one row to rate_hits with a
   key for this visitor. tooMany() answers whether that visitor has gone
   over the allowed number in the last N minutes. The visitor is identified
   by a one-way hash of their IP address — the address itself is never
   stored, which keeps the privacy page true ("we collect nothing").

   If the database check itself fails, the request is allowed: rate
   limiting protects the site, it must never take the site down. Old rows
   are cleaned up now and then (roughly every 50th call). */

import crypto from 'crypto'
import { sql } from './db'

let tableReady = false

async function ensureRateTable() {
  if (tableReady) return
  await sql`CREATE TABLE IF NOT EXISTS rate_hits (
    k TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`
  await sql`CREATE INDEX IF NOT EXISTS rate_hits_k_at ON rate_hits (k, at)`
  tableReady = true
}

/* The visitor, as a one-way hash (the IP address itself is never stored).
   On Vercel, x-forwarded-for is set by the platform and holds the real
   client address. */
export function visitorKey(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  const ip = fwd || String(req.headers['x-real-ip'] || '') ||
    ((req.socket && req.socket.remoteAddress) || 'unknown')
  const salt = process.env.STAFF_SECRET || process.env.ADMIN_PASSCODE || 'cosmos'
  return crypto.createHash('sha256').update(salt + '|' + ip).digest('hex').slice(0, 32)
}

/* Records one attempt under `key` and returns true when this visitor has
   made more than `limit` attempts in the last `minutes`. */
export async function tooMany(key, limit, minutes) {
  try {
    await ensureRateTable()
    await sql`INSERT INTO rate_hits (k) VALUES (${key})`
    const { rows } = await sql`SELECT COUNT(*)::int AS n FROM rate_hits
      WHERE k = ${key} AND at > NOW() - make_interval(mins => ${minutes}::int)`
    if (Math.random() < 0.02) {
      await sql`DELETE FROM rate_hits WHERE at < NOW() - INTERVAL '1 day'`
    }
    return rows[0].n > limit
  } catch (e) {
    return false
  }
}
