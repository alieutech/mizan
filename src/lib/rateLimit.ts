const WINDOW_MS = 10 * 60 * 1000
const MAX_IN_WINDOW = 10
const MAX_VISITORS = 10_000

const visits = new Map<string, number[]>()

/**
 * Ten searches in ten minutes for each address. Every server instance counts for itself, so this
 * slows someone down but is no hard limit: that is the spending limit in the Claude Console.
 */
export function isAllowed(address: string, now = Date.now()): boolean {
  const recent = (visits.get(address) ?? []).filter(time => now - time < WINDOW_MS)
  if (recent.length >= MAX_IN_WINDOW) return false
  if (visits.size >= MAX_VISITORS) visits.clear()
  visits.set(address, [...recent, now])
  return true
}
