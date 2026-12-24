// Uptime percentage for a monitor over the histogram window, derived from
// this deployment's own KV state: a day counts against uptime when it has at
// least one recorded failure. Returns null when there is no data in the window.
export function computeUptime(kvMonitor, days) {
  if (!kvMonitor || !kvMonitor.checks) return null

  const windowStart = new Date()
  windowStart.setDate(windowStart.getDate() - days + 1)
  const windowStartDay = windowStart.toISOString().split('T')[0]

  let total = 0
  let failed = 0
  for (const [day, check] of Object.entries(kvMonitor.checks)) {
    if (day < windowStartDay) continue
    if (kvMonitor.firstCheck && day < kvMonitor.firstCheck) continue
    total++
    if (check.fails > 0) failed++
  }
  if (total === 0) return null

  const pct = ((total - failed) / total) * 100
  if (pct === 100) return '100'
  return pct.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')
}
