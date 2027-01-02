// @vitest-environment jsdom
/* THE BOX "LEFT OUT" (ui/leftout.ts; his drawing's "Yes" of 1 Jan 27, Question 8): what it names, where it stands, when a line and when the box goes, what the
   note and History say, and what the button counts. By the app's own controls. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, redBox, useFriday } from '../test-support/waiting-doors'
import { route } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { ELOG } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { loadWeek } from '../state/store'
import { setDayPreview, setPage, VWORK } from '../state/view'
import * as K from '../test-support/ground-load-kit'
import { dayHTML, dayPreviewHTML, viewDayHTML } from './html'
import { countLeftOut, leftOut, leftOutHTML } from './leftout'
const { THU, FRI, SAT, file, card, line, pub, amend, unpub, ver, go, load, pend, span, del, undo, redo, inp } = K
useMsqWorld(); useFriday()

let said: string[] = [], was: any
const wipe = async () => { for (const n of [-3, FRI, 7]) { await go(n); for (const d of DAYS as any[]) d.ground = []; await K.settle() } await go(FRI) }
beforeEach(async () => { plainDay(); as('saber', 7); (INPUTS as any[]).splice(0); await wipe(); said = []; was = HOOKS.toast; HOOKS.toast = ((m: string) => { said.push(m) }) as any })
afterEach(async () => { HOOKS.toast = was; await go(FRI) })

const el = (html: string) => { const x = document.createElement('div'); x.innerHTML = html; return x }
/** the box as it reads: its heading, then a line an input */
const box = (n = FRI) => { const b = leftOut(K.ix(n)); return b ? [b.at, ...b.lines.map(x => `${x.name} | ${x.who} | ${x.why}`)] : null }
const note = () => said.at(-1), shut = () => route({ leftoutx: String(FRI) })
/** Friday out with REVIEW (Nomad, `pike`) and DET PREP (four people); REVIEW rejected, DET PREP deleted: his drawing */
const drawn = async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await file(['anvil', 'basher', 'badger'], FRI, FRI, 'Det prep', 10); await pub(FRI)
  await card('x', FRI); await del('Det prep')
}
const BOTH = ['the Original', 'REVIEW | Nomad | Rejected', 'DET PREP | Anvil, Basher, Pixel | Deleted']

it('his drawing: the Original loaded with only a Reject and a Delete waiting; the box, the note, History, the count', async () => {
  await drawn(); const r = await load(FRI, ver(FRI)); expect([r.discard, r.after]).toEqual([0, 2]); expect(box()).toEqual(BOTH)
  expect(note()).toBe('Friday is back to the Original, but 2 inputs are left out. Viewers still see the Original.')
  expect(JSON.stringify(ELOG.rows)).toContain('but 2 inputs are left out. Viewers still see the Original. Left out: REVIEW (Nomad), rejected; DET PREP (Anvil, Basher, Pixel), deleted.')
  const x = el(leftOutHTML(FRI)); expect(x.querySelector('.lo-h')!.textContent).toBe('Left out when the Original was loaded✕'); expect([...x.querySelectorAll('.lo-g > span')].map(s => s.textContent)).toEqual(['REVIEW', 'Nomad', 'Rejected', 'DET PREP', 'Anvil, Basher, Pixel', 'Deleted'])
})
it('one input: "1 input is left out"; an amendment is named', async () => {
  await line(FRI, 'BASE', '11:00'); await pub(FRI); await file(['pike'], FRI); await amend(FRI); await card('x', FRI); await load(FRI, ver(FRI)); expect(box()).toEqual(['AL1', 'REVIEW | Nomad | Rejected'])
  expect(note()).toBe('Friday is back to AL1, but 1 input is left out. Viewers still see AL1.')
})
it('nothing left out: no box, today\'s note', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); await line(FRI, 'NEW', '13:00'); await load(FRI, ver(FRI)); expect(box()).toBe(null); expect(note()).toBe('Friday is back to the Original. Viewers still see the Original.')
  await load(FRI, ver(FRI)); expect([box(), note()]).toEqual([null, 'Friday is already at the Original.'])
})
it('the other two reasons: under Unavailable, and now on another day, of this week or another', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, FRI, 'A', 9, { type: 'Other' }); await file(['anvil'], FRI, FRI, 'B', 10); await file(['basher'], FRI, FRI, 'C', 12); await pub(FRI)
  await card('x', FRI, 'A'); await card('u', FRI, 'A'); await span(THU, THU, 'B'); await span(11, 11, 'C'); await load(FRI, ver(FRI))
  expect(box()).toEqual(['the Original', 'A | Nomad | Under Unavailable', 'B | Anvil | Now on Thursday', 'C | Basher | Now on Fri 24 Jul']); expect(note()).toBe('Friday is back to the Original, but 3 inputs are left out. Viewers still see the Original.')
})
it('an ALL AVAIL input reads ALL AVAIL, first, as it stood on the Common Programme; two that read the same tell their start', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI, FRI, 'Brief', 9); await file(['pike'], FRI, FRI, 'Brief', 14); await file(['allavail'], FRI, FRI, 'Safety', 15); await pub(FRI)
  for (const r of [...(INPUTS as any[])]) { r.title = r.iid; await card('x', FRI, r.iid) }
  await load(FRI, ver(FRI)); expect(box()).toEqual(['the Original', 'SAFETY | ALL AVAIL | Rejected', 'BRIEF 09:00 | Nomad | Rejected', 'BRIEF 14:00 | Nomad | Rejected'])
})
it('an older version: what it had and is off now, though the version out went without it; one accepted since stays on and is told', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); const o = ver(FRI); await card('x', FRI); await file(['anvil'], FRI, FRI, 'Newer', 12); expect(await amend(FRI)).toBe(true); expect(pend(FRI)).toBe(0)
  await load(FRI, o); expect(box()).toEqual(['the Original', 'REVIEW | Nomad | Rejected'])
  expect(note()).toBe('Friday is back to the Original, but 1 input is left out. Viewers still see AL1. 1 input accepted or filed since the Original stays on the programme.')
})
it('the version that is out keeps today\'s sentences: one filed since, one changed since', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); await K.txt(`gr:${FRI}.0.end`, '10:30'); await file(['anvil'], FRI, FRI, 'Newer', 12); await line(FRI, 'NEW', '13:00'); await load(FRI, ver(FRI))
  expect(note()).toBe("Friday is back to the Original. Viewers still see the Original. 1 change to a member's input stays pending. A load never puts back a member's own input. 1 input filed since publishing stays on the programme, pending.")
})
it('one of several days is named on the day loaded alone; one off that version already is not named', async () => {
  for (const n of [THU, FRI, SAT]) await line(n, 'BASE', '11:00')
  await file(['pike'], THU, SAT); for (const n of [THU, FRI, SAT]) await pub(n)
  await card('x', THU); for (const n of [FRI, SAT]) { await line(n, 'NEW', '13:00'); await load(n, ver(n)); expect(box(n)).toBe(null) }
  await load(THU, ver(THU)); expect([box(THU), box(FRI), box(SAT)]).toEqual([['the Original', 'REVIEW | Nomad | Rejected'], null, null])
})

/* ---- when it goes ---- */
const loaded = async () => { await drawn(); await load(FRI, ver(FRI)); expect(box()).toEqual(BOTH) }
it('✕ closes it on both pages, is no Undo step and stays closed', async () => {
  await drawn(); await line(FRI, 'NEW', '13:00'); await load(FRI, ver(FRI)); expect(box()).toEqual(BOTH); shut(); expect([box(), leftOutHTML(FRI)]).toEqual([null, ''])
  await undo(); expect(K.names(DAYS[FRI])).toBe('BASE. NEW.'); await redo(); expect(box()).toBe(null)
})
it('Undo of the load takes it, Redo brings it back', async () => {
  await drawn(); await line(FRI, 'NEW', '13:00'); await load(FRI, ver(FRI)); expect(box()).toEqual(BOTH); await undo(); expect(box()).toBe(null); await redo(); expect(box()).toEqual(BOTH)
})
it.each(['the version out', 'an older version'])('%s loaded twice, the second time with nothing to bring back: one Undo takes the box with the load, Redo brings it back', async which => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); const o = ver(FRI), one = ['the Original', 'REVIEW | Nomad | Rejected']; await card('x', FRI)
  if (which === 'an older version') expect(await amend(FRI)).toBe(true)
  await line(FRI, 'NEW', '13:00'); await load(FRI, o); expect(box()).toEqual(one); shut(); expect(box()).toBe(null); await load(FRI, o); expect(box(), 'closed, then asked for again').toEqual(one)
  await undo(); expect([K.names(DAYS[FRI]), box()]).toEqual(['BASE. NEW.', null]); await redo(); expect([K.names(DAYS[FRI]), box()]).toEqual(['BASE.', one]); shut(); expect(box()).toBe(null)
})
it('a plan picked, then a load with nothing to bring back; the Undo of the pick takes that load\'s box and shows the one before', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); const a = await K.copyPlan(FRI), b = K.plans(FRI).find(x => x !== a)!, one = ['the Original', 'REVIEW | Nomad | Rejected']; await card('x', FRI)
  await K.plan(FRI, b); expect(box()).toBe(null); await load(FRI, ver(FRI)); expect(box()).toEqual(one); await undo(); await undo(); expect(box()).toBe(null)
})
it.each([['rejected', 'Rejected', () => card('x', FRI)], ['deleted', 'Deleted', () => del()], ['moved to Thursday', 'Now on Thursday', () => span(THU)]] as Array<[string, string, () => Promise<unknown>]>)('%s after a load, loaded again and named: the Undo of that takes the line, its Redo brings it back, as often as pressed', async (_how, why, off) => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); await line(FRI, 'NEW', '13:00'); await load(FRI, ver(FRI)); expect(box()).toBe(null); await off(); await load(FRI, ver(FRI)); const one = ['the Original', `REVIEW | Nomad | ${why}`]; expect(box()).toEqual(one)
  for (let i = 0; i < 2; i++) { for (let k = 0; k < 2 && !K.names(DAYS[FRI]).includes('REVIEW'); k++) await undo(); expect([K.names(DAYS[FRI]), box()]).toEqual(['REVIEW BASE.', null]); for (let k = 0; k < 2 && K.names(DAYS[FRI]).includes('REVIEW'); k++) await redo(); expect([K.names(DAYS[FRI]), box()]).toEqual(['BASE.', one]) }
})
it('a second one rejected after a load that named the first: at the Undo and the Redo of that both lines are right', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await file(['anvil'], FRI, FRI, 'Prep', 12); await pub(FRI); await card('x', FRI); await line(FRI, 'NEW', '13:00'); await load(FRI, ver(FRI)); await card('x', FRI, 'Prep'); await load(FRI, ver(FRI))
  const two = ['the Original', 'REVIEW | Nomad | Rejected', 'PREP | Anvil | Rejected']; expect(box()).toEqual(two)
  for (let k = 0; k < 2 && !K.names(DAYS[FRI]).includes('PREP'); k++) await undo(); expect(box()).toEqual(two.slice(0, 2)); for (let k = 0; k < 2 && K.names(DAYS[FRI]).includes('PREP'); k++) await redo(); expect(box()).toEqual(two)
})
it('the version that is out loaded after an older one, nothing to bring back: the older one\'s box goes, and is back at no Undo of nothing', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); const o = ver(FRI); await card('x', FRI); expect(await amend(FRI)).toBe(true); await load(FRI, o); expect(box()).toEqual(['the Original', 'REVIEW | Nomad | Rejected'])
  await load(FRI, ver(FRI)); expect(note()).toBe('Friday is already at AL1.'); expect([box(), leftOutHTML(FRI)]).toEqual([null, '']); await load(FRI, o); expect(box()).toEqual(['the Original', 'REVIEW | Nomad | Rejected'])
})
it('✕ closes the box that shows, not the one of the load before it', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); const o = ver(FRI); await file(['anvil'], FRI, FRI, 'Kit', 12); await line(FRI, 'NEW', '13:00'); expect(await amend(FRI)).toBe(true)
  await card('x', FRI); await card('x', FRI, 'Kit'); await load(FRI, o); const first = ['the Original', 'REVIEW | Nomad | Rejected']; expect(box()).toEqual(first); await load(FRI, ver(FRI)); expect(box()?.length).toBe(3); shut(); expect(box()).toBe(null)
  await undo(); expect(box()).toEqual(first); await redo(); expect(box()).toBe(null); await undo(); shut(); expect(box()).toBe(null)
})
it.each([[false, 'Friday is already at the Original.'], [true, 'Friday is back to the Original. Viewers still see the Original.']])('a red box on a member\'s input stays and is told, a line typed beside it %s', async (typed, says) => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); await redBox(); expect(pend(FRI)).toBe(1); if (typed) await line(FRI, 'X', '13:00')
  await load(FRI, ver(FRI)); expect(pend(FRI)).toBe(1); expect(note()).toBe(`${says} 1 change to a member's input stays pending. A load never puts back a member's own input.`)
})
it('a line goes when its input is accepted again, and is back at the Undo of that; rejected afresh it is not; with the last line the box goes', async () => {
  await loaded(); await card('g', FRI); expect(box()).toEqual([BOTH[0], BOTH[2]]); await undo(); expect(box()).toEqual(BOTH); await redo(); expect(box()).toEqual([BOTH[0], BOTH[2]]); await card('x', FRI); expect(box()).toEqual([BOTH[0], BOTH[2]])
  await file(['anvil'], FRI, FRI, 'Det prep', 10); expect(box(), 'one filed afresh is a new input').toEqual([BOTH[0], BOTH[2]])
})
it('…and by its date given back; a deleted one by the Undo of its delete', async () => {
  await line(FRI, 'BASE', '11:00'); await file(['pike'], FRI); await pub(FRI); await span(THU); await load(FRI, ver(FRI)); expect(box()).toEqual(['the Original', 'REVIEW | Nomad | Now on Thursday']); await span(FRI); expect(box()).toBe(null)
  await card('x', FRI); expect(box()).toBe(null)
  await card('g', FRI); await del(); await load(FRI, ver(FRI)); expect(box()).toEqual(['the Original', 'REVIEW | Nomad | Deleted']); await undo(); expect([inp()?.title, box()]).toEqual(['Review', null])
})
it('its reason follows the input: rejected, then deleted', async () => {
  await loaded(); await del(); expect(box()).toEqual([BOTH[0], 'REVIEW | Nomad | Deleted', BOTH[2]])
})
it('an amendment put out takes it; unpublishing takes it', async () => {
  await loaded(); expect(await amend(FRI)).toBe(true); expect(box()).toBe(null)
  await load(FRI, `${K.iso(FRI)}#0`); expect(box()).toEqual(BOTH); expect(await unpub(FRI)).toBe(true); expect(box()).toBe(null)
})
it('another day put out does not take it, nor a line typed, nor another week or page looked at', async () => {
  await loaded(); await line(THU, 'KIT', '11:00'); await pub(THU); expect(box()).toEqual(BOTH); await line(FRI, 'NEW', '13:00'); expect(box()).toEqual(BOTH)
  loadWeek(K.W(7)); await K.settle(); expect(leftOut(FRI)).toBe(null); setPage('inputs'); await go(FRI); expect(box()).toEqual(BOTH)
})
it('another load of the day writes it afresh; a plan picked takes it; a copy of the day keeps it', async () => {
  await loaded(); await card('g', FRI); await line(FRI, 'NEW', '13:00'); await load(FRI, ver(FRI)); expect(box()).toEqual([BOTH[0], BOTH[2]])
  const a = await K.copyPlan(FRI); expect(box()).toEqual([BOTH[0], BOTH[2]]); await K.plan(FRI, K.plans(FRI).find(x => x !== a)!); expect(box()).toBe(null)
})
it('signed out and in: it is gone', async () => { await loaded(); as('hunter', 8); expect(box()).toBe(null); as('saber', 8); expect(box()).toBe(null) })

/* ---- where it stands ---- */
it('Edit Schedule: above the sign-off; never under a look at a version, never on View-only Sched', async () => {
  await loaded(); const week = el(dayHTML(FRI, true, true)), b = week.querySelector('.leftout')!; expect((b.nextElementSibling as HTMLElement).className).toBe('signoff day-sign'); expect(week.querySelectorAll('.leftout').length).toBe(1)
  setDayPreview(FRI, ver(FRI)); expect(dayPreviewHTML(FRI, ver(FRI), true)).not.toContain('leftout'); setDayPreview(FRI, null)
  setPage('viewsched'); expect(viewDayHTML(FRI)).not.toContain('leftout'); VWORK.add(FRI); expect(viewDayHTML(FRI)).not.toContain('leftout'); VWORK.delete(FRI); setPage('editsched')
})
it('"↓ N more" at its foot counts the lines not wholly in view, and goes at the end', () => {
  const x = el(`<div class="leftout"><div class="lo-g">${'<span class="lo-n">A</span>'.repeat(7)}</div><div class="lo-more" hidden></div></div>`), g = x.querySelector<HTMLElement>('.lo-g')!, foot = x.querySelector<HTMLElement>('.lo-more')!
  const at = (top: number) => { g.getBoundingClientRect = () => ({ bottom: 100 }) as DOMRect; x.querySelectorAll<HTMLElement>('.lo-n').forEach((s, i) => { s.getBoundingClientRect = () => ({ bottom: (i + 1) * 20 - top }) as DOMRect }) }
  at(0); countLeftOut(x); expect([foot.hidden, foot.textContent]).toEqual([false, '↓ 2 more']); at(40); g.dispatchEvent(new Event('scroll')); expect(foot.hidden).toBe(true)
})
