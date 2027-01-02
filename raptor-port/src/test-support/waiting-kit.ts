/* A PUBLISHED MONDAY AND WHAT WAITS ON IT, read off the "To go out" list as a person reads it ([ASTRA-LOOK-BACK-FAULTS], D4597).
   Used by ui/whodid*.test.tsx. Never part of the app. */
import { expect } from 'vitest'
import { signInAs, on } from './msq-world'
import { settleWorld } from './world'
import { dayApproved, dayPendingItems, SCHED } from '../engine/publish'
import { DAYS } from '../engine/data'
import { curDraftId, dayDrafts, draftDup } from '../engine/drafts'
import { elogClear } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { ensureRowIds } from '../engine/rowids'
import { stashClear } from '../engine/weekstash'
import { commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { setPage, setBoardDay } from '../state/view'
import { writeSign } from '../ui/oilsign'
import { boardMbtn, switchDraft } from '../ui/board'
import { hideHistBub } from '../ui/histbubble'
import { routeClick } from '../ui/interactions'
import { pendListHTML } from '../ui/pendlist'

export const di = 0
let SNAP = ''
/** the seed week, nothing published, no input */
export function freshDay() {
  SNAP ||= JSON.stringify(DAYS)
  const seed: any[] = JSON.parse(SNAP)
  DAYS.length = 0; DAYS.push(...seed); ensureRowIds(DAYS as any)
  ;(INPUTS as any[]).splice(0)
  DAYS[di].ground = DAYS[di].ground.filter((g: any) => !g.src)
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld(); hideHistBub()
}
/** …and an empty history, for a test that starts over in one go */
export const cleanDay = () => { freshDay(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
export const day = () => DAYS[di] as any
export const as = (who: any, hour: number, m = 0) => { signInAs(who); setPage('editsched'); setBoardDay(di); on(15, hour, m) }
/** a button of the board */
export const press = (data: Record<string, string>) => {
  const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data)
  boardMbtn({ target: b } as unknown as MouseEvent)
}
/** any other control */
export const route = (data: Record<string, string>) => {
  const b = document.createElement('button'); Object.assign(b.dataset, data); document.body.append(b)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {}, detail: 1 } as any) } finally { b.remove() }
}
/** a row put after the next */
export const arrow = (from: string, to: string) => {
  const list = document.createElement('div')
  list.innerHTML = `<div data-move="${from}"><button class="mbtn" data-mvdn></button></div><div data-move="${to}"></div>`
  boardMbtn({ target: list.querySelector('button') } as unknown as MouseEvent)
}
export const signAll = () => { writeSign(di, 'cur', 'ignite'); writeSign(di, 'sked', 'bane'); writeSign(di, 'plan', 'stiff'); writeSign(di, 'appr', 'pump') }
export const out = () => {
  settleWorld(); signAll(); commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true); expect(dayPendingItems(di)).toHaveLength(0)
}
/** each line of "To go out": the place, what changed, who */
export const waits = (at = di) => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(at)
  return [...d.querySelectorAll('.pl-item')].map(r => [r.querySelector('.pl-where')?.textContent || '', [...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), r.querySelector('.pl-who')?.firstChild?.textContent || ''] as [string, string, string])
}
export const names = () => [...new Set(waits().map(l => l[2]))]
/** who the lines that say "order changed" name */
export const orderBy = () => waits().filter(l => /order changed/i.test(l.join(' '))).map(l => l[2])
/** Plan B copied from the day and stood on; both ids */
export const twoPlans = () => {
  commitSchedVoid('sched.slot', () => { draftDup(di) }); settleWorld()
  const b = String(curDraftId(di)), a = dayDrafts(di).map((x: any) => String(x.id)).find(x => x !== b)!
  return { a, b }
}
export const plan = (id: string) => { commitSchedVoid('sched.slot', () => { switchDraft(di, id) }); settleWorld() }
