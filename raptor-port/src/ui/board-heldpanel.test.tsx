// @vitest-environment jsdom
/* THE BOARD'S OTHER ROWS KEEP UP WHILE HE TYPES ON IT ([UI-SLEEK-PASS] round 4's leftovers (4) — walker c's lead, walker
   d's reproduction, 24 Nov 26; the same on `main`). With the Scheduler Board open, an accepted input's start changed in
   its in-place box under Personal Inputs (0900, Tab) saved — the input, the week and that row read 09:00 — but the
   Board's own Ground Programme row for it still read 08:00, and after a second change read the first. The cause: the
   whole day of the Board is ONE panel, and while the caret is anywhere in it (Tab puts it in the next box of the same
   row) the panel was not written at all; the paint after the caret left wrote it. The week writes every block that does
   not hold the caret (W15 — ui/dayswap.ts swapDayAround); the Board now does the same at the grain of its sections, so
   only the section the caret is in waits. */
import { beforeAll, beforeEach, afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, notify, setSession } from '../state/store'
import { histInit } from '../state/history'
import { DAYS } from '../engine/data'
import { INPUTS, inpId } from '../engine/inputs'
import { SCHED } from '../engine/publish'
import { DPREV, setPage, setBoardDay, PIOPEN } from '../state/view'
import { openScheduler, closeScheduler } from './board'
import { editingText } from './textedit'
import { commitNewInput, draftOf, setInpField } from './inputedit'
import type { PanelKids } from './dayswap'
import { HOOKS } from '../engine/hooks'
import { ensureRowIds } from '../engine/rowids'
import { dayIso } from '../engine/verid'
import { CURWEEK } from '../engine/waves'
import { availableFor } from '../leavewar/sync'
import { settleWorld } from '../test-support/world'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
let root: Root, host: HTMLDivElement, seed: any
const editableDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
const tick = () => act(async () => { await new Promise(r => setTimeout(r, 15)) })
const focus = (el: HTMLElement) => act(async () => { el.focus() })
const tab = async (el: HTMLElement) => {
  const e = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
  await act(async () => { el.dispatchEvent(e) })
  return e
}
beforeAll(() => {
  // jsdom does not implement this browser property (as schedule-tab.test.tsx supplies it)
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    let el: HTMLElement | null = this
    while (el) { if (el.hasAttribute('contenteditable')) return el.getAttribute('contenteditable') !== 'false'; el = el.parentElement }
    return false
  } })
  initStore()
  seed = structuredClone({ d: DAYS, i: INPUTS, s: SCHED })
})
afterAll(() => {
  if (editableDescriptor) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editableDescriptor)
  else delete (HTMLElement.prototype as any).isContentEditable
})
beforeEach(async () => {
  DAYS.splice(0, DAYS.length, ...structuredClone(seed.d))
  INPUTS.splice(0, INPUTS.length, ...structuredClone(seed.i))
  Object.keys(SCHED).forEach(k => delete (SCHED as any)[k])
  Object.assign(SCHED, structuredClone(seed.s))
  DPREV.clear(); PIOPEN.clear(); setBoardDay(null)
  setSession({ user: 'a', role: 'admin' }); setPage('viewsched'); histInit()
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setPage('editsched'); notify() })
})
afterEach(async () => {
  await act(async () => { (document.activeElement as HTMLElement)?.blur(); await new Promise(r => setTimeout(r, 20)); closeScheduler(); notify(); root.unmount() })
  host.remove(); vi.restoreAllMocks()
})

/* a Training for one man, 08:00–10:00 on day 0 — on the Ground Programme the moment it is filed — and the Board open */
async function filed() {
  const n = INPUTS.length
  await act(async () => { expect(commitNewInput(draftOf({ person: 'bane', type: 'Training', title: 'Range brief', date: DAYS[0].dt, yr: 2026, allday: false, s: 480, e: 600, remarks: '' }))).toBe(true); notify() })
  expect(INPUTS.length, 'the input was filed').toBe(n + 1)
  const inp: any = INPUTS.find((r: any) => r.title === 'Range brief')
  await act(async () => { PIOPEN.add(0); openScheduler(0); notify() }); await tick()
  const ri = (DAYS[0].ground || []).findIndex((r: any) => r.src === inpId(inp))
  expect(ri, 'the input stands on the Ground Programme').toBeGreaterThanOrEqual(0)
  const ground = (f: string) => host.querySelector(`#sbBoard [data-bfld="gr:0.${ri}.${f}"]`) as HTMLInputElement
  const mine = (f: string) => host.querySelector(`#sbBoard [data-ifld^="${inpId(inp)}"][data-ifld$=".${f}"]`) as HTMLInputElement
  expect(ground('str'), 'the Board draws the Ground Programme row (or this test proves nothing)').toBeTruthy()
  expect(mine('str'), 'and the input’s own row under Personal Inputs').toBeTruthy()
  expect(ground('str').closest('.sb-sec'), 'two different sections of the Board').not.toBe(mine('str').closest('.sb-sec'))
  return { inp, ground, mine }
}
/* what he does: tap the start box, type, Tab — the caret goes on to the End box of the same row */
async function typeStart(box: HTMLInputElement, v: string) {
  await focus(box); box.value = v
  await act(async () => { box.dispatchEvent(new Event('change', { bubbles: true })) })
  await tab(box); await tick()
}

describe('the Board, an input’s start changed in its own box: its Ground Programme row follows at once', () => {
  it('0900 then 0800, each with Tab — the Ground Programme row reads what was saved each time, the caret still in the row', async () => {
    const { inp, ground, mine } = await filed()
    expect(ground('str').value).toBe('08:00')
    await typeStart(mine('str'), '0900')
    expect(inp.s, 'saved').toBe(540)
    expect(editingText(), 'the caret is still in a box of the Board').toBe(true)
    expect(ground('str').value, 'the Ground Programme row of the Board reads the saved time').toBe('09:00')
    await typeStart(mine('str'), '0800')
    expect(inp.s).toBe(480)
    expect(ground('str').value, 'and follows the second change too, not one behind').toBe('08:00')
  })
  it('the row the caret is in is not redrawn under it — the same box, the caret where it was', async () => {
    const { mine } = await filed()
    const end = mine('end')
    await typeStart(mine('str'), '0900')
    expect(document.activeElement, 'Tab took the caret to the End box of the same row').toBe(end)
    expect(end.isConnected && mine('end') === end, 'that box is the same node: the section the caret is in waits').toBe(true)
  })
  /* the held section is remembered as OWED (the D994 batch's lesson, ui/dayswap.ts): the input put back to what that
     section last showed, by another write while the caret is still in the row, still reaches its own row once the caret
     leaves */
  it('the input put back under the caret: the Ground Programme row follows at once, its own row once the caret leaves', async () => {
    const { inp, ground, mine } = await filed()
    await typeStart(mine('str'), '0900')
    expect(ground('str').value).toBe('09:00')
    await act(async () => { expect(setInpField(inp, 'str', '0800')).toBe(true); notify() }); await tick()
    expect(inp.s, 'put back').toBe(480)
    expect(editingText(), 'the caret is still in the row').toBe(true)
    expect(ground('str').value, 'and its Ground Programme row with it, the caret still in the row').toBe('08:00')
    await act(async () => { (document.activeElement as HTMLElement).blur() }); await tick()
    expect(editingText()).toBe(false)
    expect(mine('str').value, 'once the caret has left, its own row shows what is stored').toBe('08:00')
    expect(ground('str').value).toBe('08:00')
  })
  /* the section left behind is OWED, never "what it showed": once the caret is in another section, the next paint writes
     it, even though its markup has not changed since the paint that held it */
  /* Fable's scenario design, B3: the caret clicked into another section with nothing typed — the section it left was
     owed, and nothing painted it until the next save or the caret leaving every box */
  it('the caret clicked into another section with nothing typed: the section it left is written at once', async () => {
    const { ground, mine } = await filed()
    await typeStart(mine('str'), '0900')
    const held = mine('str')
    const to = ground('rmks')
    await act(async () => { (document.activeElement as HTMLElement).blur(); to.focus() }); await tick()
    expect(document.activeElement, 'the caret is in the Ground Programme row now').toBe(to)
    expect(mine('str') !== held, 'the Personal Inputs section it left is written, with nothing new saved').toBe(true)
    expect(ground('rmks'), 'and the box he is in now is the same box').toBe(to)
  })
  it('the caret moved on to another section: the section it left is written by the next paint', async () => {
    const { ground, mine } = await filed()
    await typeStart(mine('str'), '0900')
    const held = mine('str')
    await focus(ground('rmks'))
    expect(editingText(), 'the caret is in the Ground Programme row now').toBe(true)
    await act(async () => { notify() }); await tick()   // the next paint, with nothing new saved
    expect(mine('str') !== held, 'the Personal Inputs section, left owed, is written again').toBe(true)
    expect(mine('str').value).toBe('09:00')
  })
})

/* THE COUNT BESIDE AN ALL AVAIL OR ALL FOLLOWS ITS ITEM'S TIME, THE CARET STILL IN THE ITEM ([BOARD-COUNT-HELD], the
   standby-free walk of 23 Dec 26): on a Saturday an item moved from 10:00 to 20:00 kept its 45, through Tab, until a press
   elsewhere made it 46. The item's own section is the one held for the caret, its count with it; the count (and the
   puck's green edge, the same answer) is corrected in place now — html.ts refreshPlaceholderCounts — and nothing else in
   the section is. Who is free is the app's real answer here (leavewar/sync.ts availableFor), which this file does not
   otherwise load. */
describe('the Board, an ALL AVAIL item’s time changed: its count follows at once, the caret still in the item', () => {
  const SAT = 5, was = { day: HOOKS.oilEarningDay, iso: HOOKS.oilDayISO, sent: HOOKS.oilSentinel }
  beforeEach(() => {
    HOOKS.oilDayISO = (di: number) => dayIso(String(CURWEEK), di)
    HOOKS.oilSentinel = (iso: string, win: [number, number], day: any) => availableFor(iso, win, day)
  })
  afterEach(() => { HOOKS.oilEarningDay = was.day; HOOKS.oilDayISO = was.iso; HOOKS.oilSentinel = was.sent })
  /* Saturday with the placeholder on a Common Programme item at 10:00, one man busy at that hour and free at 20:00 */
  async function saturday(who: string) {
    ;(DAYS[SAT] as any).dutywaves = []   // the demo's SDO (08:00 to 18:00) is a second man busy at 10:00 and free at 20:00: only the one below may change the count
    ;(DAYS[SAT] as any).allhands = [{ prog: 'OPS BRIEF', str: '10:00', end: '11:00', who: [who] }]
    ;(DAYS[SAT] as any).ground = [{ prog: 'RANGE', str: '10:00', end: '11:00', who: 'bane' }]
    ensureRowIds(DAYS)
    settleWorld()   // the day above was written outside every command: settled, or the first typed time is refused with it
    await act(async () => { openScheduler(SAT); notify() }); await tick()
  }
  const box = (f: string) => host.querySelector(`#sbBoard [data-bfld="ap:${SAT}.0.${f}"]`) as HTMLInputElement
  const chip = () => host.querySelector('#sbBoard .sb-panel.prog .oilcount') as HTMLElement
  const edge = () => { const p = chip().parentElement!.querySelector('.puck.allavail') as HTMLElement; return `${[...p.classList].filter(c => c.startsWith('oilbar')).join(' ')} | ${p.title}` }
  const shows = () => `${chip().className} | ${chip().textContent} | ${chip().title} | ${edge()}`
  const leave = async () => { await act(async () => { (document.activeElement as HTMLElement).blur() }); await tick() }

  for (const who of ['allavail', 'all']) it(`${who === 'all' ? 'ALL' : 'ALL AVAIL'}: 10:00 to 20:00 by Tab counts the man now free, in place`, async () => {
    await saturday(who)
    const n = Number(chip().textContent), count = chip(), end = box('end')
    expect(n, 'a real crowd is counted (or this test proves nothing)').toBeGreaterThan(5)
    await typeStart(box('str'), '2000')
    expect(DAYS[SAT].allhands[0].str, 'saved').toBe('20:00')
    expect(document.activeElement, 'the caret is in the End box of the same item, never redrawn').toBe(end)
    expect(chip().textContent, 'the count is right while he is still in the item').toBe(String(n + 1))
    expect(chip().title, 'its words with it').toContain(`${n + 1} with nothing else on`)
    expect(chip(), 'corrected in place, not drawn again').toBe(count)
    const at = shows()
    await leave()
    expect(chip(), 'the section is drawn whole once the caret has left').not.toBe(count)
    expect(shows(), 'and says what it said a moment ago').toBe(at)
  })

  it('what he is part-way through typing, and where his caret stands in it, are left alone', async () => {
    await saturday('allavail')
    const n = Number(chip().textContent), rmks = box('rmks')
    await focus(rmks)
    rmks.value = 'bring the char'; rmks.setSelectionRange(5, 9)
    /* another write reaches the day while he types: the man busy at 10:00 is taken off his item */
    await act(async () => { DAYS[SAT].ground = []; notify() }); await tick()
    expect(chip().textContent, 'the count follows').toBe(String(n + 1))
    expect(document.activeElement).toBe(rmks)
    expect(box('rmks'), 'the same box').toBe(rmks)
    expect(rmks.value, 'his unsaved words stand').toBe('bring the char')
    expect([rmks.selectionStart, rmks.selectionEnd], 'and his caret').toEqual([5, 9])
    expect(DAYS[SAT].allhands[0].rmks || '', 'nothing was saved for him').toBe('')
  })

  it('a day that earns OIL: the count’s words and the puck’s green edge change together, never one without the other', async () => {
    HOOKS.oilEarningDay = (di: number) => di === SAT
    HOOKS.oilSentinel = () => ['bane', 'stiff']
    await saturday('allavail')
    ;(DAYS[SAT] as any).ground = []
    await act(async () => { DAYS[SAT].allhands[0].str = '08:00'; DAYS[SAT].allhands[0].end = '18:00'; settleWorld(); notify() }); await tick()
    expect(edge(), 'a full day').toContain('oilbar-fo')
    const end = box('end')
    await focus(end); end.value = '0900'
    await act(async () => { end.dispatchEvent(new Event('change', { bubbles: true })) })
    await tab(end); await tick()
    expect(editingText(), 'the caret is still in the item').toBe(true)
    expect(chip().title).toContain('half a day')
    expect(edge()).toContain('oilbar-ho')
    expect(edge()).not.toContain('oilbar-fo')
    const at = shows()
    await leave()
    expect(shows()).toBe(at)
  })

  it('its START cleared: the count turns to "?" at once, and back to a number when a time is typed', async () => {
    await saturday('allavail')
    const n = chip().textContent
    await typeStart(box('str'), '')
    expect(DAYS[SAT].allhands[0].str || '', 'cleared').toBe('')
    expect(editingText()).toBe(true)
    expect(chip().textContent).toBe('?')
    expect(chip().classList.contains('nostart')).toBe(true)
    await typeStart(box('str'), '1000')
    expect(chip().textContent).toBe(n)
    expect(chip().classList.contains('nostart')).toBe(false)
  })

  it('the week stepped under the caret: the count of the week still drawn is not touched', async () => {
    ;(DAYS[0] as any).allhands = [{ prog: 'OPS BRIEF', str: '10:00', end: '11:00', who: ['allavail'] }]
    ensureRowIds(DAYS)
    await act(async () => { openScheduler(0); notify() }); await tick()
    const line = host.querySelector('#sbBoard [data-itline]') as HTMLElement
    await focus(line)
    const at = shows()
    const { boardWeekStep } = await import('./board')
    const week = String(CURWEEK)
    await act(async () => { boardWeekStep(1) }); await tick()
    const waves = await import('../engine/waves')
    expect(String(waves.CURWEEK), 'the week moved').not.toBe(week)
    expect(editingText(), 'the caret is still in the line').toBe(true)
    expect(shows()).toBe(at)
    await leave()
    await act(async () => { boardWeekStep(-1) }); await tick()   // the week is the module's own: put back for the tests after this one
    expect(String(waves.CURWEEK)).toBe(week)
  })
})

/* THE SECTIONS ARE MATCHED BY WHICH SECTION THEY ARE, NOT ONLY BY THEIR PLACE (Fable's scenario design, 25 Nov 26 — B1, B2,
   B4): a change that leaves the day with as many sections but in another order or another day — a section dragged (or
   its drag undone), the day arrow pressed with the caret in a box the arrow does not first let go, OIL Earn on a day
   whose sections then number the same — must write nothing while the caret is on the Board, as before this change; a
   write by place alone would draw one section twice and lose another until the caret left. */
describe('the Board under the caret: a change of order or of day writes nothing until the caret leaves', () => {
  const secs = () => [...host.querySelectorAll('#sbBoard > .sb-sec')].map(s => (s as HTMLElement).dataset.secmove)
  it('a section dragged to another place while the caret is in a box: each section once, in one order', async () => {
    const { mine } = await filed()
    await focus(mine('str'))
    expect(editingText(), 'the caret is in the box').toBe(true)
    const before = secs()
    const { moveSectionTo } = await import('../state/store')
    await act(async () => { expect(moveSectionTo(0, 'inputs', 'ground')).toBe(true) }); await tick()
    const now = secs()
    expect(new Set(now).size, `no section drawn twice: ${now.join(' ')}`).toBe(now.length)
    expect(now.slice().sort(), 'none lost').toEqual(before.slice().sort())
    await act(async () => { (document.activeElement as HTMLElement).blur() }); await tick()
    const after = secs()
    expect(after.indexOf('0.inputs'), 'once the caret has left, the new order').toBeLessThan(after.indexOf('0.ground'))
  })
  it('the day changed under a caret in an In-time line: no section of one day drawn beside another day’s', async () => {
    await filed()
    const line = host.querySelector('#sbBoard [data-itline]') as HTMLElement
    expect(line, 'the day draws an In-time line (or this test proves nothing)').toBeTruthy()
    await focus(line)
    expect(editingText()).toBe(true)
    const { boardTab } = await import('./board')
    await act(async () => { boardTab(1) }); await tick()
    const days = new Set(secs().map(k => String(k).split('.')[0]))
    expect([...days], `the sections are of one day: ${secs().join(' ')}`).toHaveLength(1)
  })
  /* the fresh Opus read's finding 1 (25 Nov 26): the WEEK stepped with the same weekday kept — every section's day and
     name are the same as before, so only the week tells them apart; the caret's section would stay last week's Monday
     beside this week's other sections */
  it('the week changed under a caret in an In-time line, the same weekday kept: nothing written until the caret leaves', async () => {
    await filed()
    const line = host.querySelector('#sbBoard [data-itline]') as HTMLElement
    await focus(line)
    expect(editingText()).toBe(true)
    const notes = host.querySelector('#sbBoard > .sb-sec[data-secmove="0.notes"]')
    expect(notes, 'the notes section is drawn (or this test proves nothing)').toBeTruthy()
    const { boardWeekStep } = await import('./board')
    const waves = await import('../engine/waves')
    const week = String(waves.CURWEEK)
    await act(async () => { boardWeekStep(1) }); await tick()
    expect(String(waves.CURWEEK), 'the week moved').not.toBe(week)
    expect(editingText(), 'the caret is still in the line').toBe(true)
    expect(host.querySelector('#sbBoard > .sb-sec[data-secmove="0.notes"]'), 'no section of the new week drawn beside the old week’s').toBe(notes)
    await act(async () => { (document.activeElement as HTMLElement).blur() }); await tick()
    expect(host.querySelector('#sbBoard > .sb-sec[data-secmove="0.notes"]'), 'once the caret has left, the new week is drawn').not.toBe(notes)
  })
})

/* the swap itself, by the panel's children: what is written, what waits, and the fallbacks that write nothing */
describe('dayswap swapKidsAround — the board panel, section by section', () => {
  const panel = (html: string) => { const el = document.createElement('div'); el.innerHTML = html; document.body.append(el); return el }
  it('writes each changed section but the caret’s, which is owed; an unchanged one keeps its node', async () => {
    const { swapKidsAround, kidsOfHTML } = await import('./dayswap')
    const was = '<div class="a">A1</div><div class="b"><input id="k"></div><div class="c">C1</div>'
    const el = panel(was), keep = el.querySelector('#k')!, b = el.children[1], c = el.children[2]
    const r = swapKidsAround(el, '<div class="a">A2</div><div class="b"><input id="k">B2</div><div class="c">C1</div>', kidsOfHTML(was), keep)
    expect(el.children[0]!.textContent, 'a changed section without the caret is written').toBe('A2')
    expect(el.children[1], 'the caret’s section is left standing').toBe(b)
    expect(el.children[2], 'an unchanged one keeps its node').toBe(c)
    expect(r.held, 'something is still owed').toBe(true)
    expect(r.kids!.html[0]).toBe('<div class="a">A2</div>')
    expect(r.kids!.html[1], 'owed, never what it last showed').not.toBe(kidsOfHTML(was).html[1])
    el.remove()
  })
  it('a section added or removed, a word outside any element, nothing known before, or the same number of sections but not the same ones in each place: nothing is written', async () => {
    const { swapKidsAround, kidsOfHTML } = await import('./dayswap')
    const was = '<div class="sb-sec" data-secmove="0.a">A1</div><div class="sb-sec" data-secmove="0.b"><input id="k"></div>'
    const cases: Array<[string, PanelKids | null]> = [
      [was.replace('A1', 'A2') + '<div class="sb-sec" data-secmove="0.c">new</div>', kidsOfHTML(was)],
      /* the last section taken away, the others in their places */
      [was.replace('A1', 'A2'), kidsOfHTML(was + '<div class="sb-sec" data-secmove="0.c">gone</div>')],
      [was.replace('A1', 'A2').replace('</div><div', '</div>loose<div'), kidsOfHTML(was)],
      [was.replace('A1', 'A2'), null],
      /* the two sections swapped places (a section dragged, or its drag undone) */
      ['<div class="sb-sec" data-secmove="0.b"><input id="k"></div><div class="sb-sec" data-secmove="0.a">A2</div>', kidsOfHTML(was)],
      /* another day's sections (the day arrow) */
      [was.replace(/"0\./g, '"1.').replace('A1', 'A2'), kidsOfHTML(was)],
      /* the same section, unwrapped (OIL Earn, a read-only board) */
      ['<div class="sb-panel">A2</div><div class="sb-sec" data-secmove="0.b"><input id="k"></div>', kidsOfHTML(was)],
    ]
    for (const [next, prev] of cases) {
      const el = panel(was), first = el.children[0]
      const r = swapKidsAround(el, next, prev, el.querySelector('#k')!)
      expect(r.held).toBe(true)
      expect(el.children[0], `nothing written for ${next}`).toBe(first)
      el.remove()
    }
  })
})
