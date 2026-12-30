// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED] A NET FOR EVERY WINDOW OF THE TRACKER, in the whole app (31 Dec 26; the plan
   docs/superpowers/plans/2026-12-31-trk-three-mends-plan.md (d)): a window that cannot be drawn is shut, and the bar, the
   Students card and the next window are there. The list is the app's own (core.js TRK_WINDOWS), so a window added later
   without a net fails here. */
import { expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { $, app, settle, goTracker, C } from '../test-support/msq-guard-testkit'
import { keepClean, loose, page, spoiltFile } from '../test-support/trk-spoilt-kit'
import { answered } from '../test-support/trk-put-events'

/* each window calls this first, by its own box's id (components/useTrkWindow.js) */
const trap = vi.hoisted(() => ({ box: '', met: 0 }))
vi.mock('./components/useTrkWindow.js', async real => { const r: any = await real(); return { ...r, useTrkWindow: (id: string) => { if (trap.box === id) { trap.met++; throw new Error('a reason nobody thought of') } r.useTrkWindow(id) } } })
/* the flex settings are drawn on Raptor's own sheet, which has a call of its own */
vi.mock('../ui/sheetfocus', async real => { const r: any = await real(); return { ...r, useStands: (box: any, up: any, ...more: any[]) => { if (trap.box === 'flex' && up && C.flexWinOpen) { trap.met++; throw new Error('a reason nobody thought of') } return r.useStands(box, up, ...more) } } })
withThird()
spoiltFile()

const id = () => C.SYL[0].id, who = () => C.roster[0].id
const OPEN: Record<string, { box: string, go: () => any }> = {
  dlg: { box: 'dlgModal', go: () => { asked = C.uiConfirm('A question?') } },
  pop: { box: 'pop', go: () => C.openPop(id(), { clientX: 1, clientY: 1 }) },
  infoId: { box: 'infoModal', go: () => C.openInfo(id()) },
  editId: { box: 'editModal', go: () => C.openEdit(id()) },
  ordMode: { box: 'ordModal', go: () => C.openOrdCourse() },
  copyOpen: { box: 'copyModal', go: () => C.openCopy() },
  flexWinOpen: { box: 'flex', go: () => C.openFlexWin() },
  showAllOpen: { box: 'showAllPanel', go: () => C.openShowAll() },
  downLog: { box: 'downLog', go: async () => {
    if (!C.pidOf(C.active)) await answered(C, () => C.addStudent(), () => { const l = C.dlg.listFn ? C.dlg.listFn() : C.dlg.list; return { pick: l[0].key } })
    await C.setCourseStart(C.active, '2026-01-05'); C.openDownLog(C.active)
  } },
  failLog: { box: 'failLog', go: () => C.openFailLog(who()) },
  lullPick: { box: 'lullCal', go: () => C.openLullPicker(who(), null) },
  lullCopy: { box: 'lullCopy', go: () => C.openLullCopy(who()) },
}
let asked: Promise<any> | null = null
/* the bubble is no part of React's page (core.js draws it on the body), and a mode is no window */
const WINDOWS = (C.TRK_WINDOWS as any[]).filter(w => w.counts !== 'no' && w.id !== 'bubble').map(w => w.id as string)

it('every window of the app\'s own list is tried here', () => { expect(Object.keys(OPEN).sort()).toEqual([...WINDOWS].sort()) })

it.each(WINDOWS)('%s cannot be drawn: it is shut, the page is there, and the next window opens and closes by Escape', async w => {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; trap.box = ''; trap.met = 0
  await app('hunter'); await goTracker(); keepClean()
  const whole = page(), open = () => C.TRK_WINDOWS.find((x: any) => x.id === w).open()
  expect(whole.panel).toBe(true)
  trap.box = OPEN[w]!.box; await act(async () => { await OPEN[w]!.go() }); await settle()
  expect(trap.met, 'the premise: it was asked to draw').toBeGreaterThan(0)
  expect(open(), 'shut, not left open and unseen').toBe(false); expect(page()).toEqual(whole); expect($('#studentsCard, #page-tracker .sidecol .card')).toBeTruthy()
  if (w === 'dlg') expect(await asked, 'the question is answered as cancelled').toBe(false)
  trap.box = ''; await act(async () => { C.notify() }); await settle(); expect(page()).toEqual(whole)
  const next = w === 'showAllOpen' ? 'ordMode' : 'showAllOpen'
  await act(async () => { await OPEN[next]!.go() }); await settle(); expect(document.getElementById(OPEN[next]!.box), 'the next window').toBeTruthy()
  await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) }); await settle()
  expect(document.getElementById(OPEN[next]!.box), 'Escape closes it').toBeNull()
  await act(async () => { await OPEN[w]!.go() }); await settle(); expect(open(), 'and this one opens, once it can be drawn').toBe(true)
  expect(loose).toEqual([])
  await act(async () => { while (C.dlg) C.dlgClose(false); C.closeOrd(); C.closeCopy(); C.closeFlexWin(); C.closeShowAll(); C.closeEdit(); C.closeInfo(); C.closePop(); C.closeFailLog(); C.closeDownLog(); C.closeLullPicker(); C.closeLullCopy() })
}, 60_000)
