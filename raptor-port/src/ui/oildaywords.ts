/* THE DAYS AN OIL QUESTION IS ABOUT, IN WORDS (owner D4357, 22 Dec 26 — the words as he was shown them) — the ONE body for
   the input's window ("Not answered yet: 16 and 17 Jul"), the question's heading ("This asks about Thu 16 and Fri 17
   Jul") and the "OIL?" button's note, so the three name the same days alike.
   One day, two or three by name; three or more IN A ROW as a run, "16 to 19 Jul" — in a row by the calendar, so with
   Saturday answered, Friday and Sunday read "17 and 19 Jul"; more than three that are not are counted, "5 of 7
   non-working days". Each is the app's one label for an OIL day (ui/inputedit.tsx oilDayLabel: its year only where that is
   not the year in hand), its month left to the next day named where they share it. */
import { oilDayLabel } from './inputedit'

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
/* the day's own numbers in UTC, so it never shifts with the zone the browser is in */
const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))
/** a day with its weekday before it — "Sat 18 Jul" (the wording of record, D837) */
export const dowLabel = (iso: string): string => `${DOW[new Date(utc(iso)).getUTCDay()]} ${oilDayLabel(iso)}`

/** `days`, in order, of the `total` non-working days the input covers; `dow`: each with its weekday */
export function oilDayWords(days: readonly string[], total: number, dow = false): string {
  const n = days.length
  const run = n > 2 && days.every((d, i) => !i || utc(d) - utc(days[i - 1]!) === 864e5)
  if (n > 3 && !run) return n === total ? `all ${n} non-working days` : `${n} of ${total} non-working days`
  const named = run ? [days[0]!, days[n - 1]!] : days
  const say = named.map((d, i) => {
    const s = dow ? dowLabel(d) : oilDayLabel(d), next = named[i + 1]
    return next && next.slice(0, 7) === d.slice(0, 7) ? s.slice(0, s.indexOf(' ', dow ? 4 : 0)) : s
  })
  if (say.length < 2) return say.join('')
  return `${say.slice(0, -1).join(', ')} ${run ? 'to' : 'and'} ${say.at(-1)}`
}
