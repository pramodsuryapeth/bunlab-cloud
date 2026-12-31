export type Reading = { at: number, ms: number, status: number }
export const limit = 200
export function classify(r: Reading) {
  if (!Number.isFinite(r.ms) || r.ms < 0) throw Error("Invalid duration")
  if (r.status < 200 || r.status >= 300) return "down"
  return r.ms >= limit ? "slow" : "ok"
}
export function summarize(rows: Reading[]) {
  const good = rows.filter(r => classify(r) !== "down")
  const times = good.map(r => r.ms).sort((a,b) => a-b)
  const index = Math.ceil(times.length * 0.95) - 1
  return { total: rows.length, failed: rows.length - good.length, p95: times[index] ?? null }
}
