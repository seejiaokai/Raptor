// @vitest-environment jsdom
/* A CONTROL PRESSED WHILE TWO LINES (OR NONE) ARE TYPED IN AN IN-TIME BOX, THE CARET STILL IN IT (D4318; chat 534, 22 Dec
   26). Leaving the box adds or takes away lines, so every line below moves; the control pressed still means the line it
   stood beside. Seen first on the built app (scripts/handpass/its-press.mjs, a real press held 100 ms): a neighbour's ✕
   was lost, a neighbour's grip carried the wrong line, and a cleared line's own ✕ took the line below it too (that one in
   the app before this job). Since 23 Dec 26 every device has one order (ui/textedit.ts): the press leaves the caret in the
   box, the click leaves the box and then the control acts, on the page as it was pressed. A press here is the browser's own:
   down, the caret gone only if the app let it go, the redraw that would bring, up, and a click only on a button still
   there. An iPhone's tap is the click alone. That a real browser redraws nothing in between: e2e/schedule-tab.spec.ts. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { ensureRowIds } from '../engine/rowids'
import { SCHED, signOf, dayApproved, dayCurVer, daySnapOf } from '../engine/publish'
import { initStore, wireStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { commitSetDayApproved } from '../state/sched-commit'
import { setPage, SBDAY, WARNOFF, DWOPEN } from '../state/view'
import { HOOKS } from '../engine/hooks'
import { validate } from '../engine/validate'
import { dayDrafts, curDraftId } from '../engine/drafts'
import { CURWEEK } from '../engine/waves'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { openScheduler, closeScheduler, boardTab } from './board'
import { pressNow, pressOf, refuse, type Press } from './presses'
import { eatAnswerTwin } from './AskCard'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const DSNAP = JSON.stringify(DAYS)
const editable = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
let host: HTMLDivElement, root: Root
const WEEK = '#eWeek', BOARD = '#sbBoard'
const $ = (sel: string) => { const el = document.querySelector(sel) as HTMLElement | null; expect(el, sel).toBeTruthy(); return el! }
const wait = (ms = 15) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
const lines = (di = 0) => [...((DAYS[di].waves[0] as any).intimes || [])]
const drawn = (r: string) => [...document.querySelectorAll(`${r} [data-itline^="0|0|"]`)].map(x => x.textContent)
const X = (r: string, i: number) => $(`${r} [data-itdel="0|0|${i}"]`)
/* what the week and the board draw with a click of its own that is no button: a fold's heading (avtog, daywarn, pitog,
   sbwtog); a puck or a seat, whose tap picks or arms (person, slot, fill, inpseat); the checks
   panel's grip (wsplit). None of them names its thing by a number a saved box can move. */
const LOOSE = 'data-avtog data-daywarn data-fill data-inpseat data-person data-pitog data-sbwtog data-slot data-wsplit'
const TWO = 'VL IN TIME 0900<br>RU IN TIME 1000', VL = 'VL IN TIME 09:00', RU = 'RU IN TIME 10:00'

/* words put in a line's box, the caret left in it */
const type = async (r: string, i: number, html: string) => {
  const el = $(`${r} [data-itline="0|0|${i}"]`)
  await act(async () => { el.focus() })
  await act(async () => { el.innerHTML = html; el.dispatchEvent(new Event('input', { bubbles: true })) })
  return el
}
const point = (el: Element, name: string, y = 0, button = 0) => el.dispatchEvent(new MouseEvent(name, { bubbles: true, cancelable: true, button, clientX: 0, clientY: y }))
/* the press alone: the caret leaves the box unless the app kept it there; whether it did */
const down = async (el: HTMLElement, button = 0) => {
  let kept = false
  await act(async () => { point(el, 'pointerdown', 0, button); kept = !point(el, 'mousedown', 0, button); if (!kept) (document.activeElement as HTMLElement).blur() }); await wait()
  return kept
}
/* the lift: on what stands there now, with the browser's click only where that is still the button pressed */
const up = async (el: HTMLElement, under: Element | null = el) => {
  const at = under && under.isConnected ? under : document.body
  await act(async () => { point(at, 'pointerup'); point(at, 'mouseup'); if (at === el) el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: 7, clientY: 9 })) }); await wait(30)
}
const pressMouse = async (el: HTMLElement) => { await down(el); await up(el) }
const put = async (r: string, i: number, html: string) => { const el = await type(r, i, html); await act(async () => { el.blur() }); await wait() }
const start = async (r: string, now: string[]) => {
  await act(async () => { (DAYS[0].waves[0] as any).intimes = [...now]; if (r === BOARD) openScheduler(0); notify() }); await wait()
  expect(drawn(r)).toEqual(now)
}

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    const at = (this as HTMLElement).closest('[contenteditable]')
    return !!at && at.getAttribute('contenteditable') !== 'false'
  } })
  /* no layout here: nothing stands under a grip's lift */
  document.elementFromPoint = () => null
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
beforeEach(async () => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(DSNAP)); ensureRowIds(DAYS as any)
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, drafts: {}, curDraft: {} })
  initStore(); wireStore(); setSession({ user: 'ad', role: 'admin' } as any); setPage('editsched')
  await act(async () => { root.render(<App />) }); await wait()
})
afterEach(async () => { await act(async () => { root.render(null) }) })
afterAll(() => {
  act(() => root.unmount()); host.remove(); delete (document as any).elementFromPoint
  if (editable) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editable); else delete (HTMLElement.prototype as any).isContentEditable
  DAYS.splice(0, DAYS.length, ...JSON.parse(DSNAP))
})

const A = '07:00 IN TIME', Z = '11:30 WX', N = '12:00 NOTAMS'
for (const [where, r] of [['Edit Schedule', WEEK], ['the Scheduler Board', BOARD]] as const) describe(`${where}: a ✕ pressed with the caret in an In-time box`, () => {
  it('two lines typed, the ✕ of the line below: that line goes, both typed lines stay', async () => {
    await start(r, [A, Z]); await type(r, 0, TWO); await pressMouse(X(r, 1))
    expect(lines()).toEqual([VL, RU]); expect(drawn(r)).toEqual([VL, RU])
  })
  it('two lines typed, the ✕ of the line above: that line goes', async () => {
    await start(r, [A, Z]); await type(r, 1, TWO); await pressMouse(X(r, 0))
    expect(lines()).toEqual([VL, RU])
  })
  it('a line cleared, then its own ✕: it goes, and the line below stays', async () => {
    await start(r, [A, Z, N]); await type(r, 0, ''); await pressMouse(X(r, 0))
    expect(lines()).toEqual([Z, N])
  })
  it('a line cleared, then the ✕ of the line below: both go, the third stays', async () => {
    await start(r, [A, Z, N]); await type(r, 0, ''); await pressMouse(X(r, 1))
    expect(lines()).toEqual([N])
  })
  it('an iPhone tap, the caret still in the box: the line pressed goes, the typed lines are saved', async () => {
    await start(r, [A, Z]); await type(r, 0, TWO)
    await act(async () => { X(r, 1).click() }); await wait()
    expect(lines(), 'the ✕ below').toEqual([VL, RU]); expect(drawn(r)).toEqual([VL, RU])
    await start(r, [A, Z]); await type(r, 1, TWO)
    await act(async () => { X(r, 0).click() }); await wait()
    expect(lines(), 'the ✕ above').toEqual([VL, RU]); expect(drawn(r)).toEqual([VL, RU])
    await start(r, [A, Z]); await type(r, 0, '')
    await act(async () => { X(r, 0).click() }); await wait()
    expect(lines(), 'a cleared line, its own ✕').toEqual([Z])
  })
  it('an iPhone tap on "+ In-time", the caret still in the box: the typed lines are saved and the new one is filled from them', async () => {
    await start(r, [A, Z]); await type(r, 0, TWO)
    await act(async () => { $(`${r} [data-itadd="0|0"]`).click() }); await wait()
    expect(lines().slice(0, 3)).toEqual([VL, RU, Z]); expect(lines()[3]).toMatch(/^09:00H: /); expect(lines()).toHaveLength(4)
  })
})

/* walker 1's find (22 Dec 26, W7): the time typed puts "(prev day)" in the wave's heading, the heading's buttons move along
   and another stands under the lift; one line retyped does it too */
describe('a button of the wave\'s heading that moves along as the box is left', () => {
  it('the Scheduler Board: Auto sort sorts at the first press', async () => {
    await start(BOARD, [A]); await type(BOARD, 0, 'RU IN TIME 0700<br>VL IN TIME 2330')
    await pressMouse($(`${BOARD} [data-sortsec="w.0.0"]`))
    expect(lines()).toEqual(['VL IN TIME 23:30', 'RU IN TIME 07:00'])
  })
  it('Edit Schedule: "+ In-time" adds its line at the first press, one line retyped', async () => {
    await start(WEEK, [A]); await type(WEEK, 0, 'IN TIME 2330')
    await pressMouse($(`${WEEK} [data-itadd="0|0"]`))
    expect(lines()).toHaveLength(2)
  })
  it('a press dragged off the button before the lift does nothing', async () => {
    await start(BOARD, [A]); await type(BOARD, 0, 'RU IN TIME 0700<br>VL IN TIME 2330')
    const b = $(`${BOARD} [data-sortsec="w.0.0"]`), box = document.activeElement
    await down(b); await up(b, null)
    expect([lines(), document.activeElement], 'he is still typing: nothing sorted, nothing saved').toEqual([[A], box])
    await act(async () => { (document.activeElement as HTMLElement).blur() }); await wait()
    expect(lines()).toEqual(['RU IN TIME 07:00', 'VL IN TIME 23:30'])
  })
})

describe('the Scheduler Board', () => {
  const grip = (i: number) => $(`${BOARD} [data-move="mv:it.0.0.${i}"] .sb-grip`)
  /* mid-page, away from the edges where a held row scrolls the page (and, with no layout here, loses its place) */
  const MID = 384
  const drag = async (from: number, to: number) => {
    await act(async () => { point(grip(from), 'pointerdown', MID) }); await wait()
    await act(async () => { point($(`${BOARD} [data-move="mv:it.0.0.${to}"]`), 'pointermove', MID) }); await wait(60)
    await act(async () => { point(document.body, 'pointerup', MID) }); await wait()
  }
  it('two lines typed, then the grip of the line below: the line pressed is the line that moves', async () => {
    await start(BOARD, [A, Z]); await type(BOARD, 0, TWO); await drag(1, 0)
    expect(lines()).toEqual([Z, VL, RU])
  })
  it('two lines typed, then the grip of the line above, and of the line typed in', async () => {
    await start(BOARD, [A, Z]); await type(BOARD, 1, TWO); await drag(0, 2)
    expect(lines(), 'the line above').toEqual([VL, RU, A])
    await start(BOARD, [A, Z]); await type(BOARD, 0, TWO); await drag(0, 2)
    expect(lines(), 'the box typed in: its first line').toEqual([RU, Z, VL])
  })
  it('a line cleared, then its own grip: it goes, and no other line is carried in its place', async () => {
    await start(BOARD, [A, Z, N]); await type(BOARD, 0, ''); await drag(0, 1)
    expect(lines()).toEqual([Z, N])
  })
  it('the day changed with the caret still in the box (an iPhone): once it leaves, both lines are saved on the day left', async () => {
    await start(BOARD, [A, Z]); const next = lines(1); await type(BOARD, 0, TWO)
    await act(async () => { boardTab(1) }); await wait()
    await act(async () => { (document.activeElement as HTMLElement).blur() }); await wait()
    expect(SBDAY).toBe(1); expect(lines(0)).toEqual([VL, RU, Z]); expect(lines(1)).toEqual(next)
  })
})

/* the first code reads' finds (23 Dec 26): the app used to click for him, on a button it guessed; a finger's own click came
   after that; and a tap that left the caret in the box acted before the words were saved */
for (const [where, r] of [['Edit Schedule', WEEK], ['the Scheduler Board', BOARD]] as const) describe(`${where}: a control pressed with the caret in a box`, () => {
  it('the press leaves the caret in the box and nothing is saved until the click; then the control hears it once, as a real press', async () => {
    await start(r, [A, Z]); const box = await type(r, 0, TWO), x = X(r, 1), heard: any[] = []
    const hear = (e: MouseEvent) => { if (e.target === x) heard.push([e.detail, e.clientX, e.clientY, x.isConnected, lines().length]) }
    document.addEventListener('click', hear, true)
    try {
      expect(await down(x), 'the press is kept from moving the caret').toBe(true)
      expect([document.activeElement, lines()]).toEqual([box, [A, Z]])
      await up(x)
    } finally { document.removeEventListener('click', hear, true) }
    expect(heard, 'once, its place and count kept, the page as pressed, the box saved').toEqual([[1, 7, 9, true, 3]])
    expect(lines()).toEqual([VL, RU])
  })
  it('the click is sent again once, to the very thing pressed: a listener ahead of every other hears it once, and the first does nothing of its own', async () => {
    await start(r, [A, Z]); const box = await type(r, 0, TWO), x = X(r, 1), mark = x.appendChild(document.createElement('i')), heard: any[] = []; let left = 0
    const hear = (e: MouseEvent) => { heard.push([e.target, left]) }
    /* …and a box that takes the caret back as it is left does not send the click round again */
    box.addEventListener('focusout', () => { if (++left < 5) box.focus() })
    window.addEventListener('click', hear, true)
    let own = true
    try { await act(async () => { own = mark.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })) }) } finally { window.removeEventListener('click', hear, true) }
    expect(heard).toEqual([[mark, 1]]); expect(own, 'the browser does nothing for the first').toBe(false)
  })
  it('the right button moves nothing and takes nothing away', async () => {
    await start(r, [A, Z, N]); await type(r, 0, TWO)
    expect(await down(X(r, 1), 2)).toBe(false); await up(X(r, 1), null)
    expect(lines()).toEqual([VL, RU, Z, N])
  })
  it('a jet\'s lit store pressed straight after its Config box was changed: the words are saved and the store comes off at the first press', async () => {
    await start(r, [A]); const jet = () => (DAYS[0].waves[0] as any).formations[0].aircraft[0].opts
    const chip = $(`${r} [data-store^="0.0.0.0."]`), k = chip.dataset.store!.split('.')[4]!, box = $(`${r} [data-bombs="0.0.0.0"]`)
    expect(jet()[k]).toBeTruthy()
    await act(async () => { box.focus() }); await act(async () => { box.textContent = '2 X TEST' })
    await pressMouse(chip)
    expect([jet().bombs, !!jet()[k], document.querySelector(`${r} [data-store="0.0.0.0.${k}"]`)]).toEqual(['2 X TEST', false, null])
  })
  it('two quick taps on two ✕s, the caret in a box: the two lines pressed go', async () => {
    await start(r, [A, Z, N, '12:30 QFI']); await type(r, 0, TWO)
    await act(async () => { X(r, 1).click() }); await act(async () => { [...document.querySelectorAll<HTMLElement>(`${r} [data-itdel^="0|0|"]`)].find(b => b.previousElementSibling!.textContent === N)!.click() }); await wait()
    expect(lines()).toEqual([VL, RU, '12:30 QFI'])
  })
  if (r === BOARD) it('a tap on "✕ Wave" with the caret in a line of the wave below, or in its own: every word stays in its own wave', async () => {
    const gone = `${r} [data-gdel="0.0"]`
    await start(r, [A]); const w1 = DAYS[0].waves[1] as any
    await act(async () => { w1.intimes = ['10:30 IN TIME']; DAYS[0].waves.push({ ...structuredClone(w1), rid: undefined, intimes: ['12:30 IN TIME'] }); ensureRowIds(DAYS as any); notify() }); await wait()
    const el = $(`${r} [data-itline="0|1|0"]`); await act(async () => { el.focus(); el.innerHTML = TWO }); await act(async () => { $(gone).click() }); await wait()
    await act(async () => { (document.activeElement as HTMLElement).blur() }); await wait()
    expect(DAYS[0].waves.map((w: any) => w.intimes)).toEqual([[VL, RU], ['12:30 IN TIME']])
    const own = $(`${r} [data-itline="0|0|0"]`); await act(async () => { own.focus(); own.innerHTML = 'VL IN TIME 0800' }); await act(async () => { $(gone).click() }); await wait()
    await act(async () => { own.blur() }); await wait()
    expect(DAYS[0].waves.map((w: any) => w.intimes)).toEqual([['12:30 IN TIME']])
  })
  it('a session that may no longer edit: the box and the ✕ write nothing', async () => {
    await start(r, [A, Z]); await type(r, 0, TWO); const x = X(r, 1)
    await down(x); await act(async () => { setSession({ user: 'us', role: 'main' } as any) }); await up(x)
    expect(lines()).toEqual([A, Z])
  })
  it('[INTIME-CARET-PUBLISH] all four signed, a line half typed, one tap on Publish: the line is never left out of what goes out', async () => {
    const sign = async () => act(async () => { Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); notify() })
    const out = () => (daySnapOf(0, dayCurVer(0)) as any).d.waves[0].intimes
    await start(r, [A]); await sign(); await wait()
    await type(r, 0, 'VL IN TIME 0900'); await act(async () => { $(`${r === BOARD ? '#schedBoard' : WEEK} [data-beak="0"]`).click() }); await wait()
    expect(lines()).toEqual([VL])
    if (!dayApproved(0)) { await sign(); await act(async () => { commitSetDayApproved(0, true); notify() }) }
    await wait(); expect(out()).toEqual([VL])
    /* …and on the day published, an amendment waiting and signed */
    await act(async () => { (DAYS[0].waves[0] as any).formations[0].msn = 'BVR'; notify() }); await put(r, 0, 'VL IN TIME 0910'); await sign(); await wait()
    const alp = `${r === BOARD ? '#schedBoard' : WEEK} [data-alpub="0"]`, was = dayCurVer(0)
    await type(r, 0, 'VL IN TIME 0930'); await act(async () => { $(alp).click() }); await wait()
    expect(lines()).toEqual(['VL IN TIME 09:30'])
    expect(dayCurVer(0) === was || out()[0] === 'VL IN TIME 09:30', 'refused, or out with the line in it').toBe(true)
  })
})

for (const [where, r] of [['Edit Schedule', WEEK], ['the Scheduler Board', BOARD]] as const) it(`[INTIME-CARET-PUBLISH] ${where}: a line half typed, then the plans button and "+ Alt Plan": the words are in the plan they were typed in, and in its copy`, async () => {
  await start(r, [A]); await type(r, 0, 'VL IN TIME 0900')
  await act(async () => { $(`${r === BOARD ? '#schedBoard' : WEEK} [data-planmenu="0"]`).click() }); await wait()
  await act(async () => { $('.wavemenu [data-plandup]').click() }); await wait()
  await act(async () => { (document.activeElement as HTMLElement | null)?.blur() }); await wait()
  const parked = dayDrafts(0).filter(t => t.id !== curDraftId(0))
  expect(parked).toHaveLength(1); expect(JSON.stringify(parked[0])).toContain(VL)
  expect(lines()).toEqual([VL])
})

describe('[INTIME-WEEK-STEP-CARET] the board\'s day and week changed by a tap with a line half typed', () => {
  it.each([['the next week\'s chip', '[data-sbweek="1"]', '[data-sbweek="-1"]'], ['Tuesday\'s chip', '[data-sbtab="1"]', '[data-sbtab="0"]'],
    ['the ‹ arrow, past Monday', '#sbPrevDay', '#sbNextDay']])('%s: the line is saved on its own day, and nothing is written on the day come to', async (_n, on, back) => {
    await start(BOARD, [A]); const home = String(CURWEEK), theirs = JSON.stringify(DAYS[1].waves.map((w: any) => w.intimes))
    await type(BOARD, 0, 'VL IN TIME 0900')
    await act(async () => { $(`#schedBoard ${on}`).click() }); await wait()
    await act(async () => { (document.activeElement as HTMLElement | null)?.blur() }); await wait()
    if (String(CURWEEK) !== home) expect(JSON.stringify(DAYS.map((d: any) => d.waves.map((w: any) => w.intimes))), 'the other week').not.toContain(VL)
    else expect(JSON.stringify(DAYS[1].waves.map((w: any) => w.intimes))).toBe(theirs)
    await act(async () => { $(`#schedBoard ${back}`).click() }); await wait()
    expect([String(CURWEEK), lines()]).toEqual([home, [VL]])
  })
})

/* the rule reaches a button, a role="button", a role="menuitem" and a jet's lit store. Anything else drawn on these pages with a click of its
   own lets the press take the caret, as before; each is named here, so a new one is a choice made on purpose */
it('every place the week and the board draw with a click of its own is a control the rule reaches, or is on this list', async () => {
  await start(BOARD, [A, Z])
  const src = ['./interactions.ts', './board.ts'].map(f => readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8')).join('\n')
  const names = new Set([...src.matchAll(/closest\('([^']*)'\)/g)].flatMap(m => [...m[1]!.matchAll(/\[(data-[a-z]+)/g)].map(x => x[1]!)))
  expect(names.has('data-itdel') && names.has('data-beak'), 'the click addresses are found (or this proves nothing)').toBe(true)
  const loose = new Set<string>()
  for (const n of names) for (const e of document.querySelectorAll(`${WEEK} [${n}], #schedBoard [${n}]`))
    if (!e.closest('button,[role="button"],[role="menuitem"],[data-store],input,textarea,select') && !e.querySelector('button')) loose.add(n)
  expect([...loose].sort().join(' ')).toBe(LOOSE)
})

describe('the Scheduler Board closed, or another page\'s control', () => {
  it.each([['a line\'s ✕', '[data-itdel="0|0|1"]'], ['✕ Wave', '[data-gdel="0.0"]'], ['+ In-time', '[data-itadd="0|0"]']])('Escape while %s is held: the old words are back, the board stays, and only the press he then finishes acts', async (_n, sel) => {
    await start(BOARD, [A, Z]); await type(BOARD, 0, TWO); const b = $(`${BOARD} ${sel}`), waves = DAYS[0].waves.length
    const esc = () => act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'Escape' })) })
    await down(b); await esc(); await wait()
    expect(lines(), 'the first puts the old words back').toEqual([A, Z]); expect($('#schedBoard').hidden).toBe(false)
    await esc(); await wait(); expect($('#schedBoard').hidden, 'the second closes the board').toBe(true)
    await up(b, $(WEEK)); await wait(450)
    expect([lines(), DAYS[0].waves.length], 'the lift lands on nothing').toEqual([[A, Z], waves])
  })
  it('an ordinary box changed, ✕ Wave held, the board closed: the wave stays', async () => {
    await start(BOARD, [A, Z]); const inp = $(`${BOARD} [data-bfld="ff:0.0.0.msn"]`) as HTMLInputElement, n = DAYS[0].waves.length, b = $(`${BOARD} [data-gdel="0.0"]`)
    await act(async () => { inp.focus(); inp.value = 'BVR' }); expect(await down(b)).toBe(true)
    await act(async () => { closeScheduler(); notify() }); await wait(); await up(b, $(WEEK)); await wait(450)
    expect(DAYS[0].waves.length).toBe(n)
  })
  it('a box of another page, and a button standing in the box itself, are pressed as ever', async () => {
    await start(WEEK, [A]); const other = document.body.appendChild(document.createElement('div')); other.innerHTML = '<div contenteditable="true">words</div><button>b</button>'
    try {
      await act(async () => { (other.firstChild as HTMLElement).focus() }); expect(document.activeElement).toBe(other.firstChild)
      expect(await down(other.lastChild as HTMLElement), 'another page\'s box').toBe(false)
      const el = await type(WEEK, 0, 'VL <button>b</button>')
      await act(async () => { el.querySelector('button')!.click() }); expect(document.activeElement, 'its own button').toBe(el)
    } finally { other.remove() }
  })
  it('the top bar\'s page tab leaves the box first; Undo and Redo leave it their own way; a text box is no control', async () => {
    await start(WEEK, [A, Z]); await type(WEEK, 0, TWO)
    expect(await down($('#undoBtn')), 'Undo takes the caret as ever').toBe(false)
    await type(WEEK, 0, 'VL IN TIME 09:00'); expect(await down($('#redoBtn')), 'and Redo').toBe(false)
    expect(lines()).toEqual([VL, RU, Z])
    const at = await type(WEEK, 0, 'VL IN TIME 0915'); let kept = true
    await act(async () => { kept = !point($(`${WEEK} [data-itline="0|0|1"]`), 'mousedown') }); expect(kept).toBe(false)
    expect(document.activeElement).toBe(at)
    await act(async () => { $('.nav a[data-page="viewsched"]').click() }); await wait()
    expect(lines()).toEqual(['VL IN TIME 09:15', RU, Z])
  })
})

/* the click leaves the box, the menu opens, and only then is the page drawn again: the button the menu hangs off is another one
   by then, and may stand elsewhere. No layout here, so where the button stands is told to it: 100 across as it is pressed, 300 after */
it.each([['+ Wave', '#sbBoard [data-wvadd="0"]'], ['+ Block', '#sbBoard [data-dwadd="0"]'], ['a jet\'s C', '#sbBoard [data-stcfg="0.0.0.0"]']])('%s pressed with a line half typed: its menu stands by the button drawn in its place', async (_n, sel) => {
  await start(BOARD, [A, Z]); await type(BOARD, 0, TWO); const b = $(sel), real = HTMLElement.prototype.getBoundingClientRect; let x = 100
  HTMLElement.prototype.getBoundingClientRect = function () { return this.isConnected && this.matches(sel) ? { x, y: 40, left: x, top: 40, right: x + 20, bottom: 60, width: 20, height: 20 } as DOMRect : real.call(this) }
  try {
    await act(async () => { b.click(); x = 300 }); await wait(); expect(lines()).toEqual([VL, RU, Z])
    expect(b.isConnected, 'the button pressed was drawn again').toBe(false)
    expect($('.wavemenu').style.left).toBe('300px')
  } finally { HTMLElement.prototype.getBoundingClientRect = real; document.querySelectorAll('.wavemenu').forEach(m => m.remove()) }
})

/* Opus's find on the first code reads (23 Dec 26, P2): the ✕ carried only a place in the list, and the box's save writes the
   list again, so another warning was hidden for everyone */
describe('a warning\'s ✕ pressed as a box is left hides the warning pressed, never the one that took its place', () => {
  const list = () => [...document.querySelectorAll('#schedBoard .wln[data-wdi="0"]')].map(x => ({ t: x.querySelector('.wln-t')!.textContent!, hid: x.classList.contains('hid') }))
  const hid = () => list().filter(x => x.hid).map(x => x.t)
  /* the box left, then the click on the ✕ as it was drawn before: an iPhone's order */
  const leaveThenClick = async (x: HTMLElement) => { await act(async () => { (document.activeElement as HTMLElement).blur(); x.click() }); await wait() }
  it('two lines typed: a warning that still stands, further up the list now, is hidden itself; one no longer raised hides nothing', async () => {
    const TYPED = '1230 VL IN TIME<br>1230 RU IN TIME'
    await start(BOARD, [A]); const was = list().map(x => x.t)
    await type(BOARD, 0, TYPED); await act(async () => { (document.activeElement as HTMLElement).blur() }); await wait()
    const now = list().map(x => x.t), moved = was.findIndex((t, i) => now.includes(t) && now[i] !== t), gone = was.findIndex(t => !now.includes(t))
    expect(moved, 'the times typed moved one').toBeGreaterThanOrEqual(0); expect(gone, 'and took one away').toBeGreaterThanOrEqual(0)
    for (const i of [moved, gone]) {
      await start(BOARD, [A]); expect(list().map(x => x.t)).toEqual(was)
      await type(BOARD, 0, TYPED); await leaveThenClick($(`#schedBoard .wln-mute[data-woff="0.${i}"]`))
      expect(hid(), `pressed: ${was[i]}`).toEqual(i === moved ? [was[i]] : [])
      await act(async () => { WARNOFF.clear(); validate(); notify() })
    }
  })
  it('D469 Edit Schedule\'s own list: a ✕ hides the warning it stands by, and the arrow in its place brings that one back', async () => {
    const week = () => [...document.querySelectorAll<HTMLElement>(`${WEEK} .witem[data-wdi="0"]`)], struck = () => week().flatMap((x, i) => x.classList.contains('hid') ? [i] : [])
    await start(WEEK, [A]); if (!week().length) await act(async () => { DWOPEN.add(0); notify() })
    expect(week().length).toBeGreaterThan(1); expect(struck()).toEqual([])
    try {
      await act(async () => { week()[1]!.querySelector<HTMLElement>('.witem-mute')!.click() }); await wait(); expect(struck()).toEqual([1])
      await act(async () => { week()[1]!.querySelector<HTMLElement>('.witem-mute')!.click() }); await wait(); expect(struck()).toEqual([])
    } finally { await act(async () => { WARNOFF.clear(); DWOPEN.clear(); validate(); notify() }) }
  })
  it('D469 a warning whose words the save changed is a new one: it is not hidden, and he is told', async () => {
    await start(BOARD, ['05:00 IN TIME']); const was = list(), i = was.findIndex(x => /05:00/.test(x.t))
    expect(i, was.map(x => x.t).join(' / ')).toBeGreaterThanOrEqual(0)
    const toast = vi.spyOn(HOOKS, 'toast')
    await type(BOARD, 0, '0510 IN TIME'); await leaveThenClick($(`#schedBoard .wln-mute[data-woff="0.${i}"]`))
    expect(list().some(x => /05:10/.test(x.t)), 'its near twin stands').toBe(true)
    expect(hid()).toEqual([]); expect(toast.mock.calls.map(c => c[0])).toContain('That warning is no longer raised on this day')
    toast.mockRestore()
  })
})

/* the second reads' find of 29 Dec 26 (chat 648): the copy was no press's, so what the control did went by none, and the guard on a double tap's
   second tap was off for every control pressed with the caret in a box */
describe('the click sent again is the same press\'s (ui/presses.ts)', () => {
  let go: HTMLButtonElement, under: HTMLButtonElement
  beforeEach(() => { [go, under] = [0, 1].map(() => document.body.appendChild(document.createElement('button'))) as [HTMLButtonElement, HTMLButtonElement] })
  afterEach(() => { go.remove(); under.remove() })
  /* a mouse's whole press, made at `made` by the browser's own stamp, however long the page takes over it */
  const mouse = async (el: Element, made: number, before?: (d: PointerEvent) => void) => {
    const o = { bubbles: true, cancelable: true, isPrimary: true, button: 0, clientX: 100, clientY: 100, pointerId: 1, pointerType: 'mouse' }
    const ev = (type: string, detail = 0) => Object.defineProperty(new PointerEvent(type, { ...o, detail }), 'timeStamp', { value: made })
    const d = ev('pointerdown')
    await act(async () => { el.dispatchEvent(d) }); before?.(d)
    await act(async () => { el.dispatchEvent(ev('pointerup')); el.dispatchEvent(ev('click', 1)) })
  }
  it('the control still knows the press that pressed it, and the second half of a double click presses nothing on what was under it', async () => {
    await start(WEEK, [A, Z]); await type(WEEK, 0, TWO)
    let who: Press | null = null, n = 0, pressed = 0
    go.addEventListener('click', () => { n++; who = pressNow(); eatAnswerTwin(); go.remove() })
    under.addEventListener('click', () => { pressed++ })
    const at = performance.now()
    await mouse(go, at - 200)
    expect([n, (who as Press | null)?.kind, lines()], 'the premise: pressed once, the box left').toEqual([1, 'mouse', [VL, RU, Z]])
    await mouse(under, at - 50)
    expect(pressed).toBe(0)
  })
  it('a click the app has refused is not sent again, and the box is not left for it', async () => {
    await start(WEEK, [A, Z]); const box = await type(WEEK, 0, TWO)
    let n = 0
    go.addEventListener('click', () => { n++ })
    await mouse(go, performance.now() - 50, d => refuse(pressOf(d)!))
    expect([n, document.activeElement === box, lines()]).toEqual([0, true, [A, Z]])
  })
})

describe('two rows joined into one before leaving are one line', () => {
  it.each([
    ['pasted, then joined with Backspace', 'VL IN TIME 0900<span style="letter-spacing: -0.005em;">RU IN TIME 1000</span>'],
    ['coloured words, then joined', '<span style="color:red">VL IN TIME 0900</span><span style="color:red">RU IN TIME 1000</span>'],
  ])('%s', async (_n, html) => {
    await start(WEEK, [A, Z]); const el = await type(WEEK, 0, html)
    await act(async () => { el.blur() }); await wait()
    expect(lines()).toHaveLength(2)
    expect(lines(), 'the words as they stand on screen').toEqual(['VL IN TIME 0900RU IN TIME 10:00', Z])
  })
})
