// @vitest-environment jsdom
/* [TRK-EXPORT-NOT-FULL] (his D4670, 28 Dec 26, "ok tick them all") — THE EXPORT WINDOW: "STUDENTS & COURSES" TICKS EVERY
   SYLLABUS TOO, each still his to untick; unticked, the list goes back as it was before that tick, unless he changed the
   list in between; the window opens as before. Its words say "Tick both for a full backup", and until this one syllabus of
   four went into the file.
   THE CLOSING QUESTION COUNTS WHAT HE CHANGED, never what the tick filled in for him (his D3349, D3613: one control one
   box, counted while it differs from how the window opened): the plan's two first readers each found one side of it
   (Astra's 10; the Opus reader's U4). */
import { describe, it, expect, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { $, tid, app, press, settle, escape, guardTeardown, goTracker, C, TRK_OPENERS } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })

const asked = () => !!tid('discard-card')
const boxes = () => [...document.querySelectorAll('#copySylList input')] as HTMLInputElement[]
const ticked = () => boxes().map(b => b.checked)
const one = (i: number) => press(boxes()[i]!, `syllabus ${i + 1}`)
const students = () => press($('#copyStudents'), 'Students & courses')
const openOn = () => { const here = C.orderedSylIds().indexOf(C.curSylId()); return boxes().map((_, i) => i === here) }
const every = () => boxes().map(() => true)
async function open() {
  await app('hunter'); await goTracker(); await TRK_OPENERS.copyOpen!()
  expect(boxes().length, 'the premise: more than one syllabus').toBeGreaterThan(2)
  expect([($('#copyCharts') as HTMLInputElement).checked, ($('#copyStudents') as HTMLInputElement).checked, ticked()], 'it opens as before').toEqual([true, false, openOn()])
}
const others = () => openOn().flatMap((on, i) => on ? [] : [i])

describe('D4670 — one tick, a full backup', () => {
  it('"Students & courses" ticked: every syllabus is; unticked: the list as it was before', async () => {
    await open(); await students()
    expect(ticked()).toEqual(every())
    await students()
    expect(ticked()).toEqual(openOn())
  })
  it('a list he had set himself before the tick comes back as he had set it', async () => {
    await open(); await one(others()[0]!)
    const his = ticked()
    await students(); expect(ticked()).toEqual(every())
    await students(); expect(ticked()).toEqual(his)
  })
  it('a syllabus unticked by hand after the tick: the list stays as he left it when "Students & courses" goes', async () => {
    await open(); await students(); await one(others()[0]!)
    const his = ticked()
    expect(his).toEqual(every().map((_, i) => i !== others()[0]))
    await students()
    expect(ticked()).toEqual(his)
  })
  it('the file it writes is the whole Tracker, and the app says so', async () => {
    await open(); await students()
    const wrote: string[] = []
    ;(window as any).__pickSaveForTests = async (name: string) => ({ name, createWritable: async () => ({ write: async (s: string) => { wrote.push(s) }, close: async () => {} }) })
    try {
      let done = false
      await act(async () => { void C.saveCopyClick().then(() => { done = true }); for (let i = 0; i < 400 && !C.dlg && !done; i++) await new Promise(r => setTimeout(r, 0)) })
      expect(C.dlg?.msg).toContain('every chart — a full backup')
      await act(async () => { C.dlgClose(true) }); await settle()
    } finally { delete (window as any).__pickSaveForTests }
    expect(Object.keys(JSON.parse(wrote.join('')).charts.syllabi).sort()).toEqual([...C.orderedSylIds()].sort())
  })
})

describe('D3613 — what counts as changed in the Export window', () => {
  it('one tick, then Escape: closed unasked, though the list was filled in', async () => {
    await open(); await students(); await escape()
    expect([asked(), !!$('#copyModal')]).toEqual([false, false])
  })
  it('the tick, then the list put back by hand to how it opened, then Escape: closed unasked (Astra\'s 10)', async () => {
    await open(); await students(); for (const i of others()) await one(i)
    expect(ticked(), 'the premise: as it opened').toEqual(openOn())
    await escape()
    expect([asked(), !!$('#copyModal')]).toEqual([false, false])
  })
  it('a syllabus ticked by hand, then "Students & courses", then Escape: two boxes are his, so it asks (U4)', async () => {
    await open(); await one(others()[0]!); await students(); await escape()
    expect([asked(), !!$('#copyModal')]).toEqual([true, true])
  })
  it('All pressed by hand, then "Students & courses", then Escape: it asks', async () => {
    await open(); await press($('#copyTickAll'), 'All'); await students(); await escape()
    expect([asked(), !!$('#copyModal')]).toEqual([true, true])
  })
  it('the tick, one syllabus unticked by hand and ticked again, then Escape: closed unasked — put back as it was does not count', async () => {
    await open(); await students(); await one(others()[0]!); await one(others()[0]!)
    expect(ticked(), 'the premise: as the tick made it').toEqual(every())
    await escape(); expect([asked(), !!$('#copyModal')]).toEqual([false, false])
  })
  it('the tick, then All, which leaves the list as the tick made it, then Escape: closed unasked', async () => {
    await open(); await students(); await press($('#copyTickAll'), 'All'); await escape()
    expect([asked(), !!$('#copyModal')]).toEqual([false, false])
  })
  it('the tick, then one syllabus unticked by hand, then Escape: it asks', async () => {
    await open(); await students(); await one(others()[0]!); await escape()
    expect([asked(), !!$('#copyModal')]).toEqual([true, true])
  })
})

/* the plan's other cases (2026-12-28-tracker-line-link-plan.md §4, item 20). The list is changed by hand in between when a
   press alters a tick: a box unticked and ticked again was; All with every box ticked already was not (29 Dec 26). */
describe('D4670 — the presses round the tick', () => {
  it('None after the tick: nothing is ticked, and it stays so when "Students & courses" goes; with it still ticked, Escape asks', async () => {
    await open(); await students(); expect(ticked()).toEqual(every())
    await press($('#copyTickNone'), 'None')
    const none = every().map(() => false)
    expect(ticked()).toEqual(none)
    await students(); expect(ticked()).toEqual(none)
    await students(); expect(ticked(), 'ticked again, it fills the list again').toEqual(every())
    await escape(); expect([asked(), !!$('#copyModal')], 'his None and the tick: two boxes').toEqual([true, true])
  })
  it('All pressed after the tick, every one already ticked: no tick changed, so his list comes back when "Students & courses" goes', async () => {
    await open(); await one(others()[0]!); const his = ticked()
    await students(); await press($('#copyTickAll'), 'All')
    expect(ticked()).toEqual(every())
    await students(); expect(ticked()).toEqual(his)
  })
  it('one unticked after the tick, then ticked again by its box or by All: changed by hand, so the list stays when "Students & courses" goes', async () => {
    await open()
    for (const back of [() => one(others()[0]!), () => press($('#copyTickAll'), 'All')]) {
      await students(); await one(others()[0]!); await back(); expect(ticked()).toEqual(every())
      await students(); expect(ticked()).toEqual(every())
      await press($('#copyTickNone'), 'None')
    }
  })
  it('"Students & courses" ticked twice: each time every one, each time back to the list he had', async () => {
    await open(); await one(others()[0]!); const his = ticked()
    for (const time of ['first', 'second']) {
      await students(); expect(ticked(), `the ${time} tick`).toEqual(every())
      await students(); expect(ticked(), `the ${time} untick`).toEqual(his)
    }
  })
  it('Cancel with the list filled, then Export opened again: as it always opens, and the tick starts afresh', async () => {
    await open(); await one(others()[0]!); await students(); await press($('#copyCancel'), 'Cancel')
    expect($('#copyModal')).toBeNull()
    await TRK_OPENERS.copyOpen!()
    expect([($('#copyCharts') as HTMLInputElement).checked, ($('#copyStudents') as HTMLInputElement).checked, ticked()]).toEqual([true, false, openOn()])
    await students(); expect(ticked()).toEqual(every())
    await students(); expect(ticked(), 'this visit’s list, not the one before').toEqual(openOn())
    await escape(); expect([asked(), !!$('#copyModal')]).toEqual([false, false])
  })
  it('a filled list put back by hand to how the window opened: it stays as he left it when "Students & courses" goes', async () => {
    await open(); await students(); for (const i of others()) await one(i)
    expect(ticked()).toEqual(openOn())
    await students(); expect(ticked()).toEqual(openOn())
    await escape(); expect([asked(), !!$('#copyModal')], 'nothing is changed').toEqual([false, false])
  })
})
