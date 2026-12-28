/* the dates in the windows' short voice (ui/bidhelpers.ts says where each is read); here so the store's own sentences can say
   a date the same way without reading a screen file */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function compactSpan(from: string, to: string): string {
  const d = (iso: string) => Number(iso.slice(8, 10))
  const m = (iso: string) => MONTHS[Number(iso.slice(5, 7)) - 1]
  if (from === to) return `${d(from)} ${m(from)}`
  if (from.slice(0, 4) !== to.slice(0, 4)) return `${d(from)} ${m(from)} ${from.slice(2, 4)} – ${d(to)} ${m(to)} ${to.slice(2, 4)}`
  if (from.slice(0, 7) === to.slice(0, 7)) return `${d(from)}–${d(to)} ${m(to)}`
  return `${d(from)} ${m(from)} – ${d(to)} ${m(to)}`
}
