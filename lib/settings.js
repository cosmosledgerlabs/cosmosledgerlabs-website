/* lib/settings.js
   ONE place to edit the pay RULES that apply to every staff member.

   2026-11-01: the staff list itself (names, PINs, hourly rates, full-time
   or part-time) is no longer in this file — it is managed on the admin
   page (/admin → STAFF) and stored in the database.

   Amounts marked EXAMPLE are placeholders — set your real numbers.
   All money is in CAD. USD orders are converted to CAD with the monthly
   rate entered on the admin page. */

export const SETTINGS = {
  commissionRate: 0.01,         // 1% of each PAID order credited to a staff member
  holidayBonusPerDay: 5,        // per Ontario statutory holiday worked, full-time staff only
  attendanceAwardPerMonth: 50,  // EXAMPLE — attendance award, full-time staff only
  attendanceRequiredDays: 22,   // EXAMPLE — days worked in the month needed for the award
  internetSubsidyPerMonth: 20,  // EXAMPLE — paid to every staff member who worked that month
  minHoursForDay: 1,            // a day counts as "worked" from this many hours
  maxShiftHours: 16,            // a shift open longer than this is flagged "forgot to clock out"
  defaultUsdCad: 1.37,          // EXAMPLE — used only if no rate is entered for the month
  extraHolidays: [],            // extra paid holidays, e.g. ['2026-08-03'] (Civic Holiday)

  /* REST TIME (2026-11-02) — breaks are taken with START BREAK / END BREAK
     on /team and checked automatically (/manage → REST).
     Minimums are from Ontario's Employment Standards Act. */
  breaksPaid: true,             // breaks are PAID: break time stays in the hours worked
  breakMinutes: 30,             // the break is 30 minutes; a longer break is flagged
  eatingBreakAfterHours: 5,     // ESA: a 30-min eating break after no more than 5 h in a row
  breakReminderMinutes: 30,     // remind staff this many minutes before the break is due (at 4 h 30)
  breakGraceMinutes: 1,         // tolerance for tapping the buttons (a 29-min break still counts)
  minHoursBetweenShifts: 8,     // ESA: at least 8 h off between shifts
  shortShiftsExemptHours: 13,   // ESA s.18(3): no 8-h gap needed when the two shifts total 13 h or less
  minDailyRestHours: 11,        // ESA: 11 h in a row off work in each day
  minWeeklyRestHours: 24,       // ESA: 24 h in a row off each week (or 48 h in every 2 weeks)

  /* LATE ARRIVALS (2026-12-05) — one start time for everyone.
     The FIRST clock-in of a work day is late when it is more than
     lateGraceMinutes after workStartTime (Toronto time). Example with
     09:00 and 10 min: 09:10 is on time, 09:11 is late (11 min).
     Late arrivals are listed on /manage → LATE and an email alert is sent
     to lateAlertEmails when the person clocks in. (The Vercel environment
     variable LATE_ALERT_EMAILS, comma-separated, replaces this list.) */
  workStartTime: '09:00',       // HH:MM, 24-hour clock, Toronto time
  workDays: [1, 2, 3, 4, 5],    // 1 = Monday … 7 = Sunday (Mon–Fri)
  lateGraceMinutes: 10,         // minutes after the start time that still count as on time
  lateAlertEmails: ['info@cosmosledgerlabs.com'],
}
