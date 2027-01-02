/* A PUBLISHED FRIDAY AND THE APP'S OWN DOORS ONTO IT ([ASTRA-LOOK-BACK-FAULTS], D4780): the plans menu, a meeting filed, re-timed, moved,
   rejected and put back, its red box, a seat, the Traffic window, the In-time boxes, a version loaded, an amendment put out and taken
   back. Friday, because the clock stands on Wednesday: a tick or a posting dated today or later reaches it. Used by
   ui/whodid-shelves*.test.tsx. Never part of the app. */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect } from 'vitest'
import { signInAs, signOut, on, PID } from './msq-world'
import { settleWorld } from './world'
import { press, route } from './waiting-kit'
import { DAYS } from '../engine/data'
import { elogClear, weekDates } from '../engine/editlog'
import { curDraftId, dayDrafts } from '../engine/drafts'
import { store } from '../engine/hooks'
import { INPUTS, idsOf, inpId } from '../engine/inputs'
import { dayCurVer, SCHED } from '../engine/publish'
import { UNIT } from '../engine/unitview'
import { CURWEEK } from '../engine/waves'
import { stashClear } from '../engine/weekstash'
import { pickSquadron } from '../state/pick'
import { DPREV, restArmed, setBoardDay, setPage, VWORK } from '../state/view'
import { commitPublishALDay, commitSetDayApproved, commitUnpublish } from '../state/sched-commit'
import { writeSlot, writeText } from '../state/store'
import { planMenu } from '../ui/board'
import { accCtl } from '../ui/html'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { AirPop } from '../ui/Modals'
import { writeSign } from '../ui/oilsign'
import { pendListHTML } from '../ui/pendlist'
import { setAirKey } from '../ui/pops'
import { routeFocusOut } from '../ui/textedit'

export const FRI = 4
export const friday = () => DAYS[FRI] as any
let WEEK0 = ''
export const clearWeek = () => {
  WEEK0 ||= JSON.stringify(DAYS)
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  Object.assign(SCHED, { dayOK: {}, orig: {}, cur: {}, sign: {}, signBind: {}, als: [], pending: {}, changes: {}, added: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  VWORK.clear(); DPREV.clear(); stashClear()
}
/** the week and the history as new, in the middle of a test */
export const startOver = () => { signOut(); clearWeek(); (INPUTS as any[]).splice(0); for (const k of store.keys('elog:')) store.set(k, null); elogClear(); settleWorld() }
export const useFriday = () => { beforeEach(clearWeek); afterEach(clearWeek) }

export const settle = async () => { settleWorld(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve() }
/** signed in, on Edit Schedule, at an hour of a day of July 2026 (Wednesday is the 15th) */
export const as = (who: 'saber' | 'hunter' | 'kestrel', hour: number, m = 0, day = 15) => {
  on(day, hour, m); signInAs(who)
  if (UNIT !== 'u142') pickSquadron('u142')
  setPage('editsched'); setBoardDay(FRI); on(day, hour, m)
}
const signs = () => { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber) }
export const publish = async () => { await settle(); signs(); expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok).toBe(true); await settle() }
export const amend = async () => { signs(); const ok = !!(commitPublishALDay(FRI) as any).ok; await settle(); return ok }
export const withdraw = async () => { const ok = !!(commitUnpublish(FRI) as any).ok; await settle(); return ok }
export const version = () => String(dayCurVer(FRI))
export const load = async (ver: string) => { route({ restore: String(FRI), rver: ver }); if (restArmed(FRI, ver)) route({ restore: String(FRI), rver: ver }); await settle() }

/* ---- plans, by the plans menu ---- */
const menu = async (sel: string) => {
  const a = document.createElement('button'); document.body.append(a); planMenu(a, FRI)
  const b = document.querySelector<HTMLElement>('.wavemenu ' + sel); expect(b, sel).toBeTruthy(); b!.click()
  a.remove(); document.querySelector('.wavemenu')?.remove(); await settle()
}
export const plans = () => dayDrafts(FRI).map((x: any) => String(x.id))
export const live = () => String(curDraftId(FRI))
/** "+ Alt Plan": the copy is the live day after it. Its id */
export const copyPlan = async () => { await menu('[data-plandup]'); return live() }
/** Plan A as the day stood, Plan B its copy, stood on */
export const two = async () => { const b = await copyPlan(); return { a: plans().find(x => x !== b)!, b } }
export const plan = (id: string) => menu(`[data-plansel="${id}"]`)

/* ---- a meeting ---- */
export const meeting = (title = 'Review') => (INPUTS as any[]).find(r => r.title === title)
const iso = (i: number) => weekDates(CURWEEK)[i]!
export const file = async (who: string[], title = 'Review', till = FRI) => {
  const draft = draftOf({ person: who[0], type: 'Meeting', title, date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitInput(null, { ...draft, start: iso(FRI), end: iso(till) } as any, who)).toBe(true); await settle()
}
export const save = async (patch: object, title = 'Review', who?: string[]) => { const r = meeting(title); expect(commitInput(r, { ...draftOf(r), ...patch } as any, who ?? idsOf(r).map(String))).toBe(true); await settle() }
export const moveTo = (day: number, title = 'Review') => save({ start: iso(day), end: iso(day) }, title)
export const remove = async (title = 'Review') => { removeInput(meeting(title)); await settle() }
/** the meeting's own buttons: Accept onto the programme (g), Unavailable (u), Reject (x) */
export const accept = async (dest: 'g' | 'u' | 'x', title = 'Review') => {
  const box = document.createElement('div'); box.innerHTML = accCtl(FRI, meeting(title))
  const b = box.querySelector(`[data-acc="${dest}"]`)
  if (!b) return false
  document.body.append(box)
  try { route({ ...(b as HTMLElement).dataset } as Record<string, string>) } finally { box.remove() }
  await settle(); return true
}
/** the row of a meeting on the day, its red box pressed */
export const redBox = async (title = 'Review') => { const id = String(inpId(meeting(title))), at = friday().ground.findIndex((g: any) => g.src && !g.kept && String(g.src) === id); if (at < 0) return false; press({ grflag: `${FRI}.${at}` }); await settle(); return true }

/* ---- the day's own boxes and lines ---- */
export const seat = async (k: string, v: string) => { writeSlot(k, v); await settle() }
export const type = async (k: string, v: string) => { writeText(k, v); await settle() }
/** the Traffic window: line `i` typed over ('' empties it); one past the last presses "Add row" first */
export const traffic = async (i: number, text: string | null) => {
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  setAirKey(`${FRI}|0`); const host = document.createElement('div'); document.body.append(host); const root = createRoot(host)
  try {
    await act(async () => { root.render(createElement(AirPop)) })
    if (text == null) { await act(async () => { host.querySelector<HTMLElement>(`[data-airdel="${i}"]`)!.click() }); return }
    if (!host.querySelector(`[data-airi="${i}"]`)) await act(async () => { host.querySelector<HTMLElement>('#airAdd')!.click() })
    const b = host.querySelector<HTMLInputElement>(`[data-airi="${i}"]`)!
    await act(async () => { b.focus(); b.value = text; b.dispatchEvent(new Event('input', { bubbles: true })) }); await act(async () => { b.blur() })
  } finally { await act(async () => { root.unmount() }); host.remove(); setAirKey(null); await settle() }
}
/** an In-time box: typed over; one past the last presses "+ In-time" first; null presses its ✕ */
export const intime = async (i: number, text: string | null) => {
  if (text == null) { route({ itdel: `${FRI}|0|${i}` }); await settle(); return }
  if ((friday().waves[0].intimes || []).length <= i) route({ itadd: `${FRI}|0` })
  const box = document.createElement('span'); box.setAttribute('contenteditable', 'true'); box.dataset.itline = `${FRI}|0|${i}`; box.textContent = text
  document.body.append(box); try { routeFocusOut({ target: box } as any) } finally { box.remove() }
  await settle()
}
export const note = async (i: number, text: string | null) => {
  if (text == null) { press({ ndel: `${FRI}.${i}` }); await settle(); return }
  if ((friday().notes || []).length <= i) press({ nadd: String(FRI) })
  await type(`dn:${FRI}.${i}`, text)
}
/** a flying line with Hex in its front seat, MASS BRIEF with Ranger on it, and two talks at one time with one person on both: a warning */
export const plainDay = () => {
  const d = friday()
  d.waves = [{ rid: 'w1', label: 'WAVE 1', night: false, intimes: [], traffic: [], formations: [{ rid: 'f1', cs: 'VL', msn: 'BFM', to: '09:00', ld: '10:00', br: '07:30', rl: '', aircraft: [{ rid: 'j1', p: 'rocky', w: '', rmks: '', area: null, atime: null, opts: {} }] }] }]
  d.allhands = [{ rid: 'mb', prog: 'MASS BRIEF', str: '06:00', end: '06:30', who: [PID.ranger] }, { rid: 'sb', prog: 'SODB', str: '07:00', end: '07:30', who: [] },
    { rid: 'x1', prog: 'ALPHA TALK', str: '10:00', end: '11:00', who: ['split'] }, { rid: 'x2', prog: 'BRAVO TALK', str: '10:30', end: '11:30', who: ['split'] }]
  d.notes = []; d.ground = d.ground.filter((g: any) => !g.src)
}
export const FRONT = `${FRI}.0.0.0.p`

/** each line of "To go out" as a person reads it: the place, what changed, who, when. `cut`: the words stand struck through, with nothing after */
export type Said = { where: string; what: string; who: string; when: string; cut?: true }
export const said = (): Said[] => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(FRI)
  return [...d.querySelectorAll('.pl-item')].map(r => {
    const who = r.querySelector('.pl-who'), at = [...(who?.childNodes ?? [])].filter(n => n.nodeType === 3).map(n => n.textContent || '')
    return { where: r.querySelector('.pl-where')?.textContent || '', what: [...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), who: at[0] ?? '', when: at[1] ?? '',
      ...(r.querySelector('.pl-chg s') && !r.querySelector('.pl-chg b') && { cut: true as const }) }
  })
}
/** who the lines name that hold these words */
export const whoFor = (words: RegExp) => said().filter(l => words.test(`${l.where} ${l.what}`)).map(l => l.who)
