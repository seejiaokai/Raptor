// @vitest-environment jsdom
/* THE NAMES ON "DISCARD WHAT YOU TYPED?"'S SECOND LINE, AS A FRESH FABLE ADJUSTED THEM (chat 321, 8 Dec 26 — his D2441: the
   app's words drafted by the builder, then reviewed and adjusted by a fresh Fable; the review
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-2a-names-fable.md, its table, its joining and wrapping rules and its
   "Back to the builder").

   Pinned here, each read through the guard's own naming (ui/guard.ts discardName) or the card itself:
   - a person's row and an archived person's row: his callsign alone (D3413's reading, told and drawn — round two's 01, 03);
   - a squadron's place row: "149's place" (a new name, shown to him as new);
   - the Input window: its title, its own middle dot a comma (the dot joins forms, so it never sits inside a name);
   - the Leave War's sheets: each named from the head a person sees, never its screen-reader label;
   - the Tracker: the window whose count asks, never the first of its windows on the page;
   - the joining: " · " between forms; the wrapping: wrap, never cut, a break between names first. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { createElement } from 'react'
import { withThird } from '../test-support/msq-world'
import { PEOPLE } from '../engine/people'
import { setWarSheetsProbe, warSheetCounts } from '../state/guard'
import { discardName, formsAtRisk, guardRow } from './guard'
import { DISCARD_NAMES, asGiven, discardLine } from './discard-names'
import { setPage } from '../state/view'
import {
  $, tid, app, doing, press, settle, typeIn, guardTeardown, openUserRow, openArchRow, openAddForm, openHolImport, OPEN,
  goTracker, trkDo, ev0, C, goLeaveWar,
} from '../test-support/msq-guard-testkit'
import { pickDate } from './datecal-testkit'
import { EventSheet } from '../leavewar/ui/EventSheet'
import { CounterForm } from '../leavewar/ui/CounterForm'
import { ManningSheet } from '../leavewar/ui/ManningSheet'
import { ReqPanel } from '../leavewar/ui/ReqPanel'
import { ReqNameForm } from '../leavewar/ui/ReqNameForm'
import { WarSheet } from '../leavewar/ui/WarSheet'
import { AVAIL_P } from '../leavewar/engine/availrows'
import { reqName } from '../leavewar/ui/flyeditparts'
import { dayLabel } from '../leavewar/ui/dates'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const names = () => formsAtRisk().map(f => discardName(f))
async function pick(sel: string, value: string) {
  await act(async () => { fireEvent.change($(sel)!, { target: { value } }) })
  await settle()
}
const otherOption = (sel: string): string => {
  const s = $(sel) as HTMLSelectElement
  return [...s.options].find(x => x.value !== s.value && !x.disabled)!.value
}
const cs = (pid: string) => String((PEOPLE as any)[pid]?.cs)

describe('the Admin rows (the review\'s point 1 and its new "149\'s place")', () => {
  it('a person\'s row at risk is named by his callsign alone, never "Users: …"', async () => {
    await app('hunter'); await openUserRow()
    const pid = $('[data-editing]')!.closest('[data-person]')!.getAttribute('data-person')!
    await typeIn('#accEdName, #accGiveName', 'someone.else@mail')
    const role = $('#accEdRole') ? '#accEdRole' : '#accGiveRole'
    await pick(role, otherOption(role))
    expect(names()).toEqual([cs(pid)])
  })
  it('an archived person\'s row: his callsign alone', async () => {
    await app('hunter'); await openArchRow()
    const pid = $('[data-restoring]')!.closest('[data-person]')!.getAttribute('data-person')!
    const was = cs(pid)
    await typeIn('#accArCs', 'Zed')
    pickDate($('#accArPostIn')!, '2026-07-20'); await settle()
    expect(names()).toEqual([was])
  })
  it('a squadron\'s place row: "149\'s place" (the words of the row\'s own hover, "Change 149\'s place")', () => {
    expect(DISCARD_NAMES.sqnmove({ rec: '149' })).toBe('149\'s place')
  })
})

describe('the Input window: its title, its own dot a comma (point 3 and the joining rule)', () => {
  it('named by its title with the dot between who and when turned to a comma', async () => {
    await app('hunter'); await OPEN.inputedit!.open()
    const title = String(tid('win-inputedit')?.querySelector('.win-ttl')?.textContent ?? '')
    expect(title, 'the premise: the title carries its dot').toContain(' · ')
    await typeIn('#inpEditRmk', 'Dental check')
    const [name] = names()
    expect(name).toBe(title.replace(' · ', ', '))
    expect(name, 'no middle dot inside a name').not.toContain('·')
  })
  it('the line: " · " between forms, a name\'s own dot a comma, alone or joined', () => {
    expect(discardLine(['Ranger · Mon 9 Mar'])).toBe('Ranger, Mon 9 Mar')
    expect(discardLine(['Ranger · Mon 9 Mar', 'Add a holiday'])).toBe('Ranger, Mon 9 Mar · Add a holiday')
  })
})

/* ---- the Leave War: a sheet planted with the exact head and label each draws, named through the guard ---- */
function nameOfPlanted(html: string): string {
  const host = document.createElement('div')
  host.innerHTML = html
  document.body.appendChild(host)
  const panel = host.firstElementChild as HTMLElement
  const count = { boxes: 2 }
  const was = setWarSheetsProbe(() => [{ showOnly: false, close: () => {}, key: panel, count: () => count }])
  try { return discardName({ row: guardRow('lwsheet')!, count }) } finally { setWarSheetsProbe(was); host.remove() }
}
const sheet = (testid: string, label: string, head: string) =>
  `<div class="bidsheet" data-stand-in data-testid="${testid}" role="dialog" aria-label="${label}"><div class="bidsheet-hd">${head}<button class="x" aria-label="Close">✕</button></div></div>`
/** the newest of the war's open sheets, named through the guard */
const lastSheetName = (): string => {
  const c = warSheetCounts()
  expect(c.length, 'the premise: a sheet of the war open').toBeGreaterThan(0)
  return discardName({ row: guardRow('lwsheet')!, count: c[c.length - 1]! })
}

describe('the Leave War\'s sheets: named from the head a person sees, never its screen-reader label (Back to the builder 1)', () => {
  it('a day\'s leave sheet: "Ace, Mon 9 Mar" — the person and the day, never "Place a bid"', () => {
    expect(nameOfPlanted(sheet('bid-picker', 'Place a bid', '<span class="who">Ace</span><span class="dt when">Mon 9 Mar</span>'))).toBe('Ace, Mon 9 Mar')
  })
  it('the same, a posting open: "Post out: Ace" / "Post in: Ace"', () => {
    expect(nameOfPlanted(sheet('bid-picker', 'Post out', '<span class="who">Ace</span><span class="dt when po-act">Post out</span>'))).toBe('Post out: Ace')
    expect(nameOfPlanted(sheet('bid-picker', 'Post in', '<span class="who">Ace</span><span class="dt when po-act">Post in</span>'))).toBe('Post in: Ace')
  })
  it('several days picked: "Selected days" (kept, flagged)', () => {
    expect(nameOfPlanted(sheet('select-sheet', 'Selected days', '<span class="who">Ace, Bolt</span><span class="dt when">9–12 Mar · 4 days</span>'))).toBe('Selected days')
  })
  it('a day\'s OIL line: "Ace, Mon 9 Mar" — the dash gone (D834)', () => {
    expect(nameOfPlanted(sheet('daylist-sheet', 'Ace — Mon 9 Mar', '<span class="who">Ace</span><span class="dt when">Mon 9 Mar</span>'))).toBe('Ace, Mon 9 Mar')
  })
  it('the OIL tracker and its settings: "OIL tracker", "OIL tracker settings"', () => {
    expect(nameOfPlanted(sheet('oil-sheet', 'OIL tracker', '<span class="who">OIL TRACKER</span><span class="dt">one row per person</span>'))).toBe('OIL tracker')
    expect(nameOfPlanted(sheet('oil-sheet', 'OIL tracker settings', '<span class="who">OIL TRACKER</span><span class="dt">settings · squadron-wide</span>'))).toBe('OIL tracker settings')
  })
  it('a sheet with no head read: "Leave War window"', () => {
    expect(nameOfPlanted('<div class="bidsheet" data-testid="something-new" role="dialog" aria-label="A label"></div>')).toBe('Leave War window')
  })

  /* the real sheets, drawn */
  it('a new event: "New event"; an existing line: "Event 1" — never "Edit event"; from another page, in full', async () => {
    await app('hunter')
    let r: ReturnType<typeof render> | null = null
    await act(async () => { r = render(createElement(EventSheet, { line: 0, date: '2026-07-15', onClose: () => {} })) })
    expect(lastSheetName(), 'the schedule is the page shown').toBe(asGiven('New Leave War event, 15 Jul'))
    await doing(() => { setPage('leavewar') })
    expect(lastSheetName()).toBe(tid('event-sheet')!.querySelector('.who')!.textContent === 'NEW EVENT' ? 'New event' : 'Event 1')
    expect(lastSheetName()).not.toBe('Edit event')
    act(() => { r?.unmount() })
  })
  it('the event\'s presets: "Event presets"; from another page, in full', async () => {
    await app('hunter')
    let r: ReturnType<typeof render> | null = null
    await act(async () => { r = render(createElement(EventSheet, { line: 0, date: '2026-07-15', presets: true, onClose: () => {} } as any)) })
    expect(tid('event-types-sheet'), 'the premise: the presets drawn').not.toBeNull()
    expect(lastSheetName(), 'the schedule is the page shown').toBe(asGiven('Leave War event presets'))
    await doing(() => { setPage('leavewar') })
    expect(lastSheetName()).toBe('Event presets')
    act(() => { r?.unmount() })
  })
  it('a new counter: "New counter"; an existing one: "Counter: <its name>", never "Edit …"', async () => {
    await app('hunter')
    let r: ReturnType<typeof render> | null = null
    await act(async () => { r = render(createElement(CounterForm, { ruleId: null, onClose: () => {} })) })
    expect(lastSheetName()).toBe('New counter')
    act(() => { r?.unmount() })
    await act(async () => { r = render(createElement(CounterForm, { ruleId: AVAIL_P, onClose: () => {} })) })
    const label = String(tid('counter-form')!.querySelector('.who')!.textContent)
    expect(lastSheetName()).toBe(`Counter: ${label}`)
    act(() => { r?.unmount() })
  })
  it('a manning row\'s sheet: "<row>: what this row counts" — a colon, never a dash', async () => {
    await app('hunter')
    let r: ReturnType<typeof render> | null = null
    await act(async () => { r = render(createElement(ManningSheet, { ruleId: AVAIL_P, onClose: () => {}, onEdit: () => {} })) })
    const label = String(tid('manning-sheet')!.querySelector('.who')!.textContent)
    expect(lastSheetName()).toBe(`${label}: what this row counts`)
    act(() => { r?.unmount() })
  })
  it('the Required figures: the head\'s own title, never "Required figures for the picked days"', async () => {
    await app('hunter')
    let r: ReturnType<typeof render> | null = null
    await act(async () => {
      r = render(createElement(ReqPanel, { pick: { rows: ['p', 'w'], from: '2026-07-13', to: '2026-07-14', dates: ['2026-07-13', '2026-07-14'] }, include: false, onInclude: () => {}, onClose: () => {} } as any))
    })
    const title = String(tid('req-panel-title')!.textContent)
    expect(lastSheetName()).toBe(title)
    expect(title, 'the premise: a title of its own').not.toBe('')
    act(() => { r?.unmount() })
  })
  it('a Required row\'s name: "Rename <its name>" (kept); a new leave war: "New leave war" (kept)', async () => {
    await app('hunter')
    let r: ReturnType<typeof render> | null = null
    await act(async () => { r = render(createElement(ReqNameForm, { seat: 'p', onClose: () => {} })) })
    expect(lastSheetName()).toBe(`Rename ${reqName('req-p')}`)
    act(() => { r?.unmount() })
    await act(async () => { r = render(createElement(WarSheet, { onClose: () => {}, initial: { from: '2031-04-01', to: '2031-12-31' } } as any)) })
    expect(lastSheetName()).toBe('New leave war')
    act(() => { r?.unmount() })
  })
  it('a day tapped on the grid (the bid window): the person\'s callsign and the day', async () => {
    await app('hunter'); await goLeaveWar()
    const cell = document.querySelector<HTMLElement>('[data-testid^="cell-"]')!
    const m = /^cell-(.+)-(\d{4}-\d{2}-\d{2})$/.exec(cell.getAttribute('data-testid')!)!
    await press(cell, 'a day on the grid')
    expect(tid('bid-picker'), 'the premise: the bid window up').not.toBeNull()
    expect(lastSheetName()).toBe(`${cs(m[1]!)}, ${dayLabel(m[2]!)}`)
  })
})

describe('the Tracker: the window whose count asks (Back to the builder 2)', () => {
  it('Show All open first, then "Edit details" with two boxes typed: named "<event> details", never Show All\'s heading', async () => {
    await app('hunter'); await goTracker()
    await press($('#showAllTab'), 'Show All')
    await trkDo(() => C.openInfo(ev0()))
    await typeIn('#ifName', 'A new name')
    await typeIn('#ifHrs', '9.9 Hrs')
    expect(names()).toEqual([`${ev0()} details`])
  })
})

describe('the line on the card: joined, and wrapped between names first, never cut (the review\'s wrapping rule)', () => {
  it('each name its own piece, the " ·" kept at the end of the name before it; the words read as one line', async () => {
    await app('hunter')
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
    await typeIn('#accAddIni', 'BK')
    await openHolImport()
    await act(async () => { ($('#sqnMenuBtn') as HTMLElement).focus() })
    await press($('#sqnMenuBtn'), 'the top bar\'s squadron button')
    await press($('#sqnMenu .sqm-row[data-unit="u149"]'), 'the row of 149')
    const sub = tid('discard-card')!.querySelector('.askcard-sub')!
    expect(sub.textContent).toBe(`${DISCARD_NAMES.holimport()} · ${DISCARD_NAMES.addperson()}`)
    const parts = [...sub.querySelectorAll('.dn')]
    expect(parts.map(p => p.textContent)).toEqual([`${DISCARD_NAMES.holimport()} ·`, DISCARD_NAMES.addperson()])
    expect(parts[0]!.querySelector('.dn-sep')?.textContent, 'the dot held to the name before it').toBe(' ·')
  })
  it('the stylesheet: a name holds together where it fits, breaks at its spaces where it does not, a long word anywhere; never cut', () => {
    const css = readFileSync(join(__dirname, 'scheduler', '27-ask-card.css'), 'utf8')
    const rule = (sel: string) => new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{([^}]*)\\}').exec(css)?.[1] ?? ''
    expect(rule('.askcard-sub .dn')).toMatch(/display:inline-block/)
    expect(rule('.askcard-sub .dn')).toMatch(/max-width:100%/)
    expect(rule('.askcard-sub .dn')).toMatch(/overflow-wrap:anywhere/)
    expect(rule('.askcard-sub .dn-sep')).toMatch(/white-space:nowrap/)
    for (const sel of ['.askcard-sub', '.askcard.ac-panel .askcard-sub']) expect(rule(sel), `${sel}: never cut`).not.toMatch(/text-overflow|white-space:nowrap|overflow:hidden/)
    expect(css, 'no ellipsis anywhere on the line').not.toMatch(/askcard-sub[^{]*\{[^}]*text-overflow/)
  })
})
