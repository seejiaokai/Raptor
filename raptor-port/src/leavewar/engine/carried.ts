import { addDays } from './period'

/* D1545 — a date held before and after can be a landing. The posting guard tries the first missing
   day's possible landings in the order given, taking the first shift that explains all missing days. */
export function carriedShift(before: ReadonlySet<string>, after: ReadonlySet<string>): Map<string, string> {
  if (before.size !== after.size) return new Map()
  const gone = [...before].filter(day => !after.has(day)).sort()
  if (!gone.length) return new Map()
  const first = Date.parse(gone[0]!)
  for (const target of after) {
    const shift = (Date.parse(target) - first) / 86_400_000
    const moved = new Set(gone), landings = new Map<string, string>()
    // Set iteration visits each displaced day added here, following the whole chain.
    for (const day of moved) {
      const to = addDays(day, shift)
      if (!after.has(to)) break
      landings.set(day, to)
      if (before.has(to)) moved.add(to)
    }
    // Every other day stayed, and no landing overlaps it. Equal counts then account for all of after.
    if (landings.size === moved.size) return landings
  }
  return new Map()
}
