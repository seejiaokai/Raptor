import { addDays } from './period'

/* D4069, D1545 — a date held before and after can be a landing. Try each possible landing of the first
   missing day. Every other missing day must move by the same distance. */
export function carriedShift(before: ReadonlySet<string>, after: ReadonlySet<string>, opts?: { nearestFirst?: boolean }): Map<string, string> {
  if (before.size !== after.size) return new Map()
  const gone = [...before].filter(day => !after.has(day)).sort()
  if (!gone.length) return new Map()
  const first = Date.parse(gone[0]!)
  /* D1142 — for the bell, try the shortest shift first so 21–22 to 20–21 reads as both days moving back one.
     Equal distances keep their order. The posting guard always tries the dates in the order it received them. */
  const targets = opts?.nearestFirst
    ? [...after].sort((a, b) => Math.abs(Date.parse(a) - first) - Math.abs(Date.parse(b) - first))
    : after
  for (const target of targets) {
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
