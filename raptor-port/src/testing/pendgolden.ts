/* WHAT TODAY'S COUNT SAID, WRITTEN DOWN ([DRAFT-COUNT-HANDOVER] step 2, 24 Dec 26). `golden()` reads the made-up days and the
   worked cases through the app's own functions; testing/pendbefore.ts is what it gave on the code before "pending"
   could read the unit function. engine/unitswitch.test.ts holds the two equal. Used by tests alone.
   A long text is kept as a fingerprint: 64 bits of it, so that two texts cannot pass for each other by chance. */
import { DAYS } from '../engine/data'
import { alIssue, currentBind, dayDelta, dayDiscardCount, dayPendingItems, itemCounts, SCHED, unpublishDay } from '../engine/publish'
import { pendListHTML } from '../ui/pendlist'
import { CASES, runCase } from './pendcases'
import { randomDay, resetPendWorld, signAll, WED } from './pendworld'

export const DAYS_MADE = 1200
export function mark(text: string): string {
  let a = 0x811c9dc5, b = 0x9e3779b9
  for (let i = 0; i < text.length; i++) { a = Math.imul(a ^ text.charCodeAt(i), 0x01000193); b = Math.imul(b ^ text.charCodeAt(i), 0x85ebca6b) ^ (b >>> 13) }
  return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36)
}
/* what is stored, what a signature binds to, and what the published day itself holds */
const kept = () => [dayDelta(WED), (currentBind(WED) as any).pd]
const items = () => mark(JSON.stringify(dayPendingItems(WED)))

/* the amendment as it is stored, then as an Unpublish keeps it */
export function issued(): { al: any, retired: any } {
  signAll()
  alIssue(WED)
  // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the record as it is saved: a structuredClone would keep a key left undefined, which a saved one does not have
  const al = JSON.parse(JSON.stringify((SCHED.als as any[])[0]))
  unpublishDay(WED)
  // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the record as it is saved: a structuredClone would keep a key left undefined, which a saved one does not have
  return { al, retired: JSON.parse(JSON.stringify(Object.values(SCHED.retired as any)[0])) }
}
export function goldenCase(name: string) {
  runCase(name)
  const list = dayPendingItems(WED), n = list.length, split = itemCounts(list)
  const out: any = { n, split: mark(JSON.stringify(split)), items: items(), html: mark(pendListHTML(WED)), discard: dayDiscardCount(WED), kept: mark(JSON.stringify(kept())) }
  if (n) { const { al, retired } = issued(); out.al = mark(JSON.stringify(al)); out.retired = mark(JSON.stringify(retired)) }
  return out
}
export function goldenDay(seed: number): string {
  randomDay(seed)
  return [dayPendingItems(WED).length, dayDiscardCount(WED), items(), mark(pendListHTML(WED)), mark(JSON.stringify(kept()))].join(' ')
}
export function golden() {
  const cases: Record<string, any> = {}, days: string[] = []
  for (const [name] of CASES) cases[name] = goldenCase(name)
  for (let i = 0; i < DAYS_MADE; i++) days.push(goldenDay(i))
  resetPendWorld()
  void DAYS
  return { cases, days }
}
