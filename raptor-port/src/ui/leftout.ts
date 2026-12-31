/* THE BOX "LEFT OUT" (his drawing's "Yes" of 1 Jan 27, Question 8): loading a published version puts no filed input back (engine/drafts.ts
   loadVersionToWorkingCopy), so each one that version had on its programme and that is now off is named on the loaded day of the live copy, with its people
   and why: on Edit Schedule above the sign-off, on the Scheduler Board first in the checks panel. Never on View-only Sched, never under a look at a
   version, never printed.

   IT IS HIS WHO LOADED, IN MEMORY, NEVER SAVED: a reload or a sign-out ends it. It goes at ✕ (no Undo step), when the day is published or unpublished, and
   at another load or plan pick of that day. All of these, the load itself among them, are STEPS, so nothing has to be taken down: the newest step on the
   day that is not undone says what stands (`MARKS`), and an Undo or a Redo of any of them needs no word here. A line goes once its input is on the day
   again, for good but for the Undo of what put it on; with its last line the box goes. */
import { commandStream, type CommitEnvelope } from '../command'
import { DAYS } from '../engine/data'
import { inputStands, versionInputs, type VersionInput } from '../engine/drafts'
import { INPUTS, inputAtIso, inputCoversDate, placeOf } from '../engine/inputs'
import { standsOn } from '../engine/overlay'
import { UNIT } from '../engine/unitview'
import { dayIso, verIso } from '../engine/verid'
import { CURWEEK } from '../engine/waves'
import { isoDayWords, rowElsewhere } from '../engine/weekstash'
import { esc, VIEW_RESET } from '../state/view'
import { unitOf } from '../storage/unitid'
import { stepUndone } from '../undo/timeline'
import { countNotWhollyInView } from './morebelow'

/* `onAt`: the step that put its input back on the day, `undone`: by its Undo (of a Reject, say), not by itself. While that holds the line is gone */
type Line = VersionInput & { onAt?: { step: number, undone: boolean } | undefined }
/* `after`: the last command before the step; `seq`: the step's own. A load that found the day as the version has it is no step: it goes with the step
   that made the day so, the load or the pick before it (an Undo takes that one back), and has none where there was no such step */
type Mark = { after: number, seq: number | null, box: { at: string, lines: Line[], shut?: boolean } | null }
const MARKS = new Map<string, Mark[]>()
VIEW_RESET.push({ name: 'LEFTOUT', scopes: ['session'], reset: () => MARKS.clear() })

const dayKey = (di: number) => `${UNIT}|${dayIso(String(CURWEEK), di)}`
const lastEnv = (): CommitEnvelope | undefined => commandStream().at(-1)
const stepOf = (e: CommitEnvelope | undefined): number => (e ? (e.origin === 'user' ? e.seq : e.causedBy ?? e.seq) : -1)

/** the newest step on the day that is not undone */
const standing = (key: string): Mark | undefined => [...(MARKS.get(key) ?? [])].reverse().find(x => x.seq == null || !stepUndone(x.seq))

/** Asked before a load or a plan pick of a day, and told once it is made: `at` and `day`, the version's name and its day; nothing for a plan. Hands
 *  back what is left out. */
export function leftOutWatch(di: number): (at?: string, day?: unknown) => LeftOut['lines'] {
  const after = lastEnv()?.seq ?? -1
  return (at, day) => {
    const seq = commandStream().find(e => e.seq > after && e.origin === 'user')?.seq ?? null
    const lines = at ? versionInputs(day).filter(x => !inputStands(di, x.id)) : [], key = dayKey(di)
    MARKS.set(key, [...(MARKS.get(key) ?? []), { after, seq: seq ?? standing(key)?.seq ?? null, box: at && lines.length ? { at, lines } : null }])
    return leftOut(di)?.lines ?? []
  }
}

const FULL: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }
/** why an input the version had is not on this day, as it now is */
function whyOff(di: number, id: string): string {
  const r = INPUTS.find(x => String(x.iid ?? '') === id)
  if (!r) return 'Deleted'
  const place = placeOf(r)
  if (place === 'r') return 'Rejected'
  if (place === 'u') return 'Under Unavailable'
  const on = DAYS.find((d, dj) => dj !== di && d && standsOn(d, id, r)), far = on ? null : rowElsewhere(id, r, DAYS[di]?.dt)
  if (on) return `Now on ${FULL[String(on.dow).slice(0, 3)] ?? on.dow}`
  if (far && far !== 'unreadable') return `Now on ${isoDayWords(far.iso)}`
  /* …a week no day of which is saved with it: the day it starts, where its line comes */
  const first = place === 'g' && far == null && !inputCoversDate(r, DAYS[di]?.dt) ? inputAtIso(r.date, r.yr) : undefined
  return first ? `Now on ${isoDayWords(first)}` : 'Off the programme'
}

export type LeftOut = { at: string, lines: Array<{ id: string, name: string, who: string, why: string }> }
/** the box as it stands on this day of the live copy, or null */
export function leftOut(di: number): LeftOut | null {
  const m = standing(dayKey(di))
  if (!m?.box || m.box.shut) return null
  const iso = dayIso(String(CURWEEK), di)
  const over = (e: CommitEnvelope) => e.seq > m.after && e.origin === 'user' && !!e.boundary && e.scope.module === 'sched' && unitOf(e.scope.weekId) === UNIT
    && e.boundary.ids.some(id => verIso(id) === iso) && !stepUndone(e.seq)
  if (commandStream().some(over)) return null
  const lines = m.box.lines.filter(x => {
    if (inputStands(di, x.id)) { const step = stepOf(lastEnv()); x.onAt ??= { step, undone: stepUndone(step) }; return false }
    if (x.onAt && stepUndone(x.onAt.step) === x.onAt.undone) return false
    x.onAt = undefined
    return true
  }).map(x => ({ ...x, why: whyOff(di, x.id) }))
  const reads = (x: (typeof lines)[number]) => [x.name, x.who, x.why].join('|')
  const twice = (x: (typeof lines)[number]) => !!x.str && lines.some(y => y !== x && reads(y) === reads(x))
  return lines.length ? { at: m.box.at, lines: lines.map(x => ({ id: x.id, name: twice(x) ? `${x.name} ${x.str}` : x.name, who: x.who, why: x.why })) } : null
}
/** ✕: closed on both pages; it saves nothing and is no Undo step */
export function shutLeftOut(di: number): void {
  for (const m of MARKS.get(dayKey(di)) ?? []) if (m.box && !(m.seq != null && stepUndone(m.seq))) m.box.shut = true
}

/** …named for History, whose line for the load is the only thing kept of them */
export const leftOutNamed = (lines: LeftOut['lines']): string =>
  lines.length ? ` Left out: ${lines.map(x => `${x.name}${x.who ? ` (${x.who})` : ''}, ${x.why[0]!.toLowerCase()}${x.why.slice(1)}`).join('; ')}.` : ''

export function leftOutHTML(di: number): string {
  const b = leftOut(di)
  if (!b) return ''
  return `<div class="leftout"><div class="lo-h"><span><b>Left out</b> when ${esc(b.at)} was loaded</span><button type="button" class="lo-x" data-leftoutx="${di}" title="Close">✕</button></div>`
    + `<div class="lo-g">${b.lines.map(x => `<span class="lo-n">${esc(x.name)}</span><span class="lo-w">${esc(x.who)}</span><span class="lo-s">${esc(x.why)}</span>`).join('')}</div><div class="lo-more" hidden></div></div>`
}
/** "↓ N more" at the foot of a box longer than its room (D1788, as the bell's list), counted once the page is drawn */
export function countLeftOut(root: ParentNode | null | undefined): void {
  root?.querySelectorAll<HTMLElement>('.leftout').forEach(box => {
    const list = box.querySelector<HTMLElement>('.lo-g'), foot = box.querySelector<HTMLElement>('.lo-more')
    if (!list || !foot) return
    const count = () => { const n = countNotWhollyInView(list, '.lo-n'); foot.hidden = !n; foot.textContent = n ? `↓ ${n} more` : '' }
    count(); list.onscroll = count
  })
}
if (typeof window !== 'undefined') window.addEventListener('resize', () => countLeftOut(document))
