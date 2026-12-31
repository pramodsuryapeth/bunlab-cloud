import type { Reading } from "./rules"
export async function probe(url: string, timeout = 1500): Promise<Reading> {
  const start = performance.now()
  let status = 0
  try {
    const response = await fetch(url, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(timeout) })
    await response.arrayBuffer()
    status = response.status
  } catch {
    status = 0
  }
  return { at: Date.now(), ms: Math.round(performance.now() - start), status }
}
