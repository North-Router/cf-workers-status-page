// Uptime percentage for a monitor over the histogram window, derived from
// this deployment's own KV check history. The denominator is the number of
// calendar days (UTC) from the later of the window start and firstCheck
// through today, so monitors whose KV state only records failing days (the
// collectResponseTimes: false mode) still get a correct percentage.
// nowMs pins "today" to the server's last-update time so the server render
// and client hydration always agree.
export function computeUptime(kvMonitor, days, nowMs) {
  if (!kvMonitor || !kvMonitor.firstCheck) return null

  const now = nowMs ? new Date(nowMs) : new Date()
  const todayDay = now.toISOString().split('T')[0]

  const windowStart = new Date(now)
  windowStart.setUTCDate(windowStart.getUTCDate() - days + 1)
  const windowStartDay = windowStart.toISOString().split('T')[0]

  const startDay =
    kvMonitor.firstCheck > windowStartDay
      ? kvMonitor.firstCheck
      : windowStartDay
  if (startDay > todayDay) return null

  // calendar days from startDay through today, inclusive
  const total =
    Math.round(
      (Date.parse(todayDay + 'T00:00:00Z') -
        Date.parse(startDay + 'T00:00:00Z')) /
        86400000,
    ) + 1

  let failed = 0
  for (const [day, check] of Object.entries(kvMonitor.checks || {})) {
    if (day < startDay || day > todayDay) continue
    if (check.fails > 0) failed++
  }

  const pct = ((total - failed) / total) * 100
  if (pct === 100) return '100'
  return pct.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')
}
