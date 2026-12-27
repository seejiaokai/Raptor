// @vitest-environment jsdom
/* A TITLE TYPED OVER A WAVE'S TITLE ON EDIT SCHEDULE TURNS THE WAVE (owner D4459, 23 Dec 26): exactly SC, AVALON or BB, in
   capitals or not, makes it that standby wave, a flying title (WAVE 1, NIGHT WAVE) turns it back, and any other title is only
   its name. Its In-time lines are hidden meanwhile and kept (D4425, D4461). Through the real page and the real board. What
   each title does, here; the caret after a turn and a published day: titleturn-day.test.tsx; a save and a reload:
   titleturn-reload.test.ts. */
import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { ELOG, elogRows, weekDates } from '../engine/editlog'
import { CURWEEK, dayCount } from '../engine/waves'
import { DAYS } from '../engine/data'
import { dayPendingItems } from '../engine/publish'
import { validate, workingWarn, dayEvents } from '../engine/validate'
import { setUnitsV2ForTest } from '../engine/unitswitch'
import { notify, writeText } from '../state/store'
import { linesFor } from './changesmodel'
import { pendItemWords } from './pendlist'
import { $, BOARD, L, W, WEEK, board, click, focus, key, lines, publish, schedPage, tick } from './schedpage-testkit'

schedPage()
const TITLE: Record<string, string> = { sc: 'SC', avalon: 'AVALON', bb: 'BB' }
/* the words typed over the title, the caret still in it */
const box = (g = 0) => $(`${WEEK} [data-txt="wl:0.${g}"]`)
const over = async (v: string, g = 0) => {
  const el = box(g); await focus(el)
  await act(async () => { el.textContent = v; el.dispatchEvent(new Event('input', { bubbles: true })) })
  return el
}
const type = async (v: string, g = 0) => { const el = await over(v, g); await act(async () => { el.blur() }); await tick() }
const pick = async (v: string, g = 0) => {
  const s = $(`${BOARD} [data-wsel="0.${g}"]`) as HTMLSelectElement
  await act(async () => { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })) }); await tick()
}
/* what the wave is, its name, its night, its exemption from the checks */
const kind = (g = 0) => { const w = W(g); return [w.standalone ? w.kind : 'flies', w.label, !!w.night, !!w.noconf] }

describe('D4459 what each title does', () => {
  it.each([
    ['sc', ['sc', 'SC', false, false]], ['SC', ['sc', 'SC', false, false]], ['Avalon', ['avalon', 'AVALON', true, true]], ['bb', ['bb', 'BB', true, true]],
    ['SC 1', ['flies', 'SC 1', false, false]], ['', ['flies', '', false, false]], ['BFM 4-SHIP', ['flies', 'BFM 4-SHIP', false, false]],
    ['WAVE 9', ['flies', 'WAVE 9', false, false]], ['FIRST WAVE', ['flies', 'FIRST WAVE', false, false]], ['NIGHT WAVE', ['flies', 'NIGHT WAVE', false, false]],
  ])('"%s" over a flying wave', async (v, want) => {
    const rest = () => JSON.stringify([W().formations, W().traffic, W().intimes]), was = rest()
    await type(v)
    expect(kind()).toEqual(want)
    expect(box().textContent, 'the box shows what was saved').toBe(want[1])
    expect(rest(), 'crew, times, Traffic and In-time lines are as they were').toBe(was)
    expect(lines(), 'a standby wave draws none of them').toEqual(want[0] === 'flies' ? L : [])
  })

  for (const from of ['sc', 'avalon', 'bb']) describe(`over ${TITLE[from]}`, () => {
    const all = from !== 'sc', named = (v: string) => [from, v, all, all]
    it.each<[string, any[]]>([
      ['sc', ['sc', 'SC', false, false]], ['Avalon', ['avalon', 'AVALON', true, true]], ['bb', ['bb', 'BB', true, true]],
      ['SC 1', named('SC 1')], ['', named('')], ['BFM 4-SHIP', named('BFM 4-SHIP')], ['SC WAVE', named('SC WAVE')],
      ['WAVE 1', ['flies', 'WAVE 1', false, false]], ['first wave', ['flies', 'first wave', false, false]],
      ['1ST WAVE', ['flies', '1ST WAVE', false, false]], ['NIGHT WAVE', ['flies', 'NIGHT WAVE', true, false]],
    ])('"%s"', async (v, want) => {
      await type(TITLE[from]!); expect(kind()).toEqual(named(TITLE[from]!))
      await type(v)
      expect(kind()).toEqual(want); expect(box().textContent).toBe(want[1])
      expect(W().intimes).toEqual(L); expect(lines()).toEqual(want[0] === 'flies' ? L : [])
    })
  })

  it('a visit that types nothing turns nothing and writes nothing, a wave only NAMED SC among them', async () => {
    W().label = 'SC'; await act(async () => { notify() })
    const now = () => [JSON.stringify(DAYS[0]), elogRows().length, box().textContent], was = now()
    await focus(box()); await key(box(), 'Tab'); await focus(box()); await act(async () => { box().blur() }); await tick()
    expect(now()).toEqual(was)
    await type('sc'); expect(kind(), 'typed again, it is turned').toEqual(['sc', 'SC', false, false])
    const sc = now()
    await type('sc'); await focus(box()); await act(async () => { box().blur() }); await tick()
    expect(now(), 'sc typed over an SC wave').toEqual(sc)
  })

  /* the name is the same before and after: the line says the tag that comes beside it on the page */
  it.each([['SC', 'sc'], ['AVALON', 'avalon'], ['BB', 'bb']])('a flying wave already named %s, turned by "%s", has its history line too', async (label, v) => {
    W().label = label; await act(async () => { notify() }); const n = elogRows().length
    await type(v)
    expect([kind()[0], box().textContent]).toEqual([v, label]); expect($(`${WEEK} .satag`).textContent).toMatch(/^standalone/)
    expect(elogRows().length - n).toBe(1); const r = elogRows()[0]!; expect([r.from, r.to]).toEqual([label, `${label} · standalone`])
    await click($('#undoBtn')); expect(kind()[0]).toBe('flies')
  })

  /* "To go out" read "SC → SC" for it, a line that says nothing changed (the last code read, 24 Dec 26) */
  it.each([['SC', 'sc'], ['AVALON', 'avalon'], ['BB', 'bb']])('a published flying wave already named %s, turned by "%s": "To go out" says standalone, and nothing once undone', async (label, v) => {
    W().label = label; await act(async () => { validate(); notify() }); await publish(); expect(dayPendingItems(0)).toEqual([])
    await type(v); const items = dayPendingItems(0); expect(items.length).toBe(1)
    const said = pendItemWords(0, items[0]!); expect(said.from).toBe(label); expect(said.to).toMatch(new RegExp(`^${label}( · night)? · standalone$`))
    await click($('#undoBtn')); expect(dayPendingItems(0)).toEqual([])
  })
  /* …and the way back, which no test held (the read of the mends, seat 2) */
  it.each([['SC', 'sc'], ['AVALON', 'avalon'], ['BB', 'bb']])('a published %s wave of a name of his own, flying again under that name: standalone stands before the arrow alone', async (_, v) => {
    await type(v); await type('ALERT'); await publish(); expect(dayPendingItems(0)).toEqual([])
    await type('WAVE 1'); await type('ALERT'); expect(W().standalone).toBeFalsy()
    const items = dayPendingItems(0); expect(items.length).toBe(1)
    const said = pendItemWords(0, items[0]!); expect(said.from).toMatch(/^ALERT( · night)? · standalone$/); expect(said.to).toBe('ALERT')
    await click($('#undoBtn')); await click($('#undoBtn')); expect(dayPendingItems(0)).toEqual([])
  })
  /* the twins with the new count on ([DRAFT-COUNT-HANDOVER] step 2; it ships off): the line of a unit says the tag too, where it read "changed" */
  it.each([['SC', 'sc'], ['AVALON', 'avalon'], ['BB', 'bb']])('with the new count ON, a wave already named %s turned by "%s", too: the line says the tag, and nothing is left once undone', async (label, v) => {
    setUnitsV2ForTest(true)
    try {
      W().label = label; await act(async () => { validate(); notify() }); await publish(); await type(v)
      const items = dayPendingItems(0); expect(items.length).toBe(1); expect(items[0]!.unit, 'counted in the new unit').toBeTruthy()
      const said = pendItemWords(0, items[0]!); expect(said.from).toBe(label); expect(said.to).toMatch(new RegExp(`^${label}( · night)? · standalone$`))
      await click($('#undoBtn')); expect(dayPendingItems(0)).toEqual([])
    } finally { setUnitsV2ForTest(null) }
  })
  /* a turn and its way back typed are a line each in the history, and the wave is as it was after the two (D3461, D3501; "N new",
     which this held for someone else, is out: his D4585) */
  it.each([['WAVE 1', 'sc'], ['SC', 'sc'], ['WAVE 1', 'SC 1']])('the history of a turn: %s, typed "%s", is one line of the day, typed back another, and the wave is as it was', async (label, v) => {
    /* named through the app's own write, so Undo knows the name */
    if (W().label !== label) { await act(async () => { expect(writeText('wl:0.0', label)).toBe(true) }); await tick() }
    ELOG.rows.length = 0; await act(async () => { notify() })
    const said = () => linesFor([weekDates(CURWEEK)[0]!]), was = JSON.stringify(W())
    expect(said()).toEqual([])
    await type(v); expect(said().map(l => [l.who, l.from])).toEqual([['Ranger', label]]); expect(JSON.stringify(W())).not.toBe(was)
    /* a wave only NAMED SC cannot be typed back, for SC typed over a flying wave turns it: Undo */
    if (label === 'SC') await click($('#undoBtn')); else await type(label)
    expect([W().label, !!W().standalone]).toEqual([label, false]); expect(JSON.stringify(W()), 'as it was').toBe(was)
    /* this page's kit wires no history to its Undo, whose own line is changes-kept.test.tsx's: the turn's line stays */
    expect(said().map(l => l.from).at(-1), 'the turn is still told').toBe(label); expect(said()).toHaveLength(label === 'SC' ? 1 : 2)
  })
  it('a wave turned by another name says the two names, as before', async () => {
    await publish(); await type('sc'); const said = pendItemWords(0, dayPendingItems(0)[0]!); expect([said.from, said.to]).toEqual(['WAVE 1', 'SC'])
  })

  it('one history line, by the labels, and one Undo; Undo and Redo give the wave back whole', async () => {
    const was = JSON.stringify(W()), n = elogRows().length
    await type('sc')
    expect(elogRows().length - n).toBe(1)
    expect(elogRows().filter((r: any) => r.from === 'WAVE 1' && r.to === 'SC').length).toBe(1)
    const now = JSON.stringify(W())
    await click($('#undoBtn')); expect(JSON.stringify(W())).toBe(was); expect(lines()).toEqual(L)
    await click($('#redoBtn')); expect(JSON.stringify(W())).toBe(now); expect(lines()).toEqual([])
    await click($('#undoBtn')); expect(JSON.stringify(W())).toBe(was)
  })

  it('it leaves the day\'s flying count and comes back to it; a formation with a B typed still flies, so it stays in', async () => {
    expect(dayCount(DAYS[0])).toBe('4 X 4')
    await type('SC'); expect(dayCount(DAYS[0])).toBe('4 / 2'); expect($(`${WEEK} .badge`).textContent).toBe('4 / 2')
    W().formations[0].br = '10:20'; expect(dayCount(DAYS[0])).toBe('4 X 2 / 2'); W().formations[0].br = ''
    await type('WAVE 1'); expect(dayCount(DAYS[0])).toBe('4 X 4')
  })

  it('its crew are checked as SC\'s, as from the board', async () => {
    const said = () => { validate(); return JSON.stringify((workingWarn() as any).byDay[0].warns) }
    const reports = () => dayEvents(0, 'bane').map((e: any) => e.report)
    const flying = said(); expect(reports(), 'the premise: in at 09:40').toContain(580)
    await type('sc'); const typed = said(); expect(typed).not.toBe(flying)
    expect(reports(), 'measured to START, never to the hidden line').not.toContain(580)
    await click($('#undoBtn')); expect(said()).toBe(flying)
    await board(); await pick('SC'); expect(said(), 'the very warnings the board\'s list gives').toBe(typed)
  })
})
