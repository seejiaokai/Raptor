// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6b, PART (1) — "DISCARD WHAT YOU TYPED?" AT A FLOATING WINDOW'S ✕ AND ESCAPE (chat 323, the night
   of 8 Dec 26; the brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-6-brief.md, Revision 3 over Revision 2 over the body,
   and its two Fable checks, …-g1-6-brief-fable-check.md and …-g1-6b-brief-fable-check.md).

   His D3413 140 A: "✕ and Escape ask on every window as a tap outside does … Cancel never" — with two or more boxes filled or
   changed (his D3349, D3613), the window's own ✕ and Escape ask "Discard what you typed?" first: Discard closes it as its ✕
   does today, Keep editing leaves it open as it stood (143 A), the caret back in his box (142 A). Fewer boxes, Cancel and
   Save close as today. The floating windows leave the page working (his D641), so they have no tap outside to ask at.

   THE FIVE COUNTED WINDOWS (the second check's part 5 item 8): Inputs calendar settings, SANS calendar settings, a holiday,
   Every Monday, and the Calendar — whose ✕ also closes the holiday, Every-Monday and read-in sheet forms drawn with it. The
   card hangs from the ✕ pressed; at Escape from the window's own ✕, as the Input window's own question does at its ✕ and
   Escape, which every similar question follows (his D1626). The Input window keeps its own question (his D1622,
   D3413 141 A) — never doubled; the four windows that only show things never ask.

   jsdom lays nothing out: here the card's control, its words and what each answer does; the browser file proves where the
   card stands and that the middle of Keep editing is that button (the check's part 5, browser case 7). */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { withThird } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { commandStream } from '../command'
import { getCut } from '../state/cutoff'
import { membersFileOf } from '../state/memberfile'
import { setInpSet, setSansSet, setDaysWin, setInpEdit, INPSET, DAYSWIN } from './pops'
import { discardStanding } from './discard'
import {
  $, tid, app, press, settle, typeIn, doing, escape, guardTeardown, goInputsCal, ownInput, readSheet,
} from '../test-support/msq-guard-testkit'
import { storedAnywhere, topPickByKeys } from '../test-support/msq-guard-drops-kit'
import { frontWin } from './floatwin'
import { setPage, setInpView } from '../state/view'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(guardTeardown)

const card = () => tid('discard-card')
const cards = () => document.querySelectorAll('[data-testid="discard-card"]').length
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const steps = () => commandStream().length
const val = (sel: string) => ($(sel) as HTMLInputElement | null)?.value ?? null
/* a pointer's whole press as a browser sends it — the primary pointer's down (jsdom's own pointer event is not a primary
   one, which AskCard takes for a second finger of a press already begun), then the mouse's and the click with its count */
async function pointerPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => {
    el!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'mouse', isPrimary: true }))
    fireEvent.mouseDown(el!); fireEvent.mouseUp(el!); fireEvent.click(el!, { detail: 1 })
  })
  await settle()
}

/* ---- the five counted windows, each opened by the app's own door and two of its boxes changed ---- */
async function insetTwo() {
  await app('hunter')
  await goInputsCal('member')
  await doing(() => setInpSet(true))
  await press(tid('iset-memberfile'), 'Members may file duties for others')
  await typeIn('[data-testid="iset-lead"]', '10')
}
async function sansTwo() {
  await app('hunter')
  await goInputsCal('sans')
  await doing(() => setSansSet(true))
  await typeIn('[data-testid="sset-yellow"]', '2')
  await typeIn('[data-testid="sset-amber"]', '5')
}
async function holidayTwo() {
  await app('hunter')
  await doing(() => setDaysWin('2026-07-01'))
  await press(tid('hol-add'), 'Add a holiday')
  await typeIn('[data-testid="hol-name"]', 'Founders')
  /* (a short form of its own: the empty box already shows the name's suggestion, "FOU", so typing that changes nothing) */
  await typeIn('[data-testid="hol-short"]', 'FDY')
}
async function everyTwo() {
  await app('hunter')
  await doing(() => setDaysWin('2026-07-01'))
  await press(tid('days-wd-0'), 'Every Monday…')
  await press(tid('every-cls-day'), 'Day')
  await press(tid('every-until-date'), 'A date')
}

describe('G1-6b (1) — a floating window\'s ✕ asks at two boxes (his D3413 140 A)', () => {
  const CASES: Array<{ win: string; name: string; open: () => Promise<void>; box: string; typed: string }> = [
    { win: 'inputsset', name: 'Inputs calendar settings', open: insetTwo, box: '[data-testid="iset-lead"]', typed: '10' },
    { win: 'sansset', name: 'SANS calendar settings', open: sansTwo, box: '[data-testid="sset-amber"]', typed: '5' },
    { win: 'holiday', name: 'Add a holiday', open: holidayTwo, box: '[data-testid="hol-short"]', typed: 'FDY' },
    { win: 'every', name: 'Every Monday', open: everyTwo, box: '', typed: '' },
  ]
  for (const c of CASES) {
    it(`${c.name}: its ✕ — the card hangs from that ✕, inside the window, the form named; the window still open`, async () => {
      await c.open()
      const x = tid(`win-${c.win}-x`)
      await press(x, 'the window\'s ✕')
      expect(card(), 'the card').not.toBeNull()
      expect(cardSub(), 'the form named on the second line').toBe(c.name)
      expect(discardStanding()?.at, 'hung from the ✕ pressed (his D1626, D3613)').toBe(x)
      expect(card()?.closest('.floatwin'), 'drawn inside the window').toBe(tid(`win-${c.win}`))
      expect(tid(`win-${c.win}`), 'the window still open').not.toBeNull()
    })
    it(`${c.name}: Keep editing — the window open as typed, the caret back in his box, nothing stored`, async () => {
      await c.open()
      const before = steps()
      await press(tid(`win-${c.win}-x`), 'the window\'s ✕')
      await press(tid('discard-stay'), 'Keep editing')
      expect(card(), 'the card gone').toBeNull()
      expect(tid(`win-${c.win}`), 'the window open').not.toBeNull()
      if (c.box) {
        expect(val(c.box), 'as typed').toBe(c.typed)
        expect(document.activeElement, 'the caret back in his box (142 A)').toBe($(c.box))
      } else {
        expect(tid('every-cls-day')?.getAttribute('aria-pressed'), 'as picked').toBe('true')
        expect(tid('every-until-date')?.getAttribute('aria-pressed'), 'as picked').toBe('true')
      }
      expect(steps(), 'nothing stored').toBe(before)
    })
    it(`${c.name}: Discard — closed as its ✕ closes it today, nothing stored`, async () => {
      await c.open()
      const before = steps()
      await press(tid(`win-${c.win}-x`), 'the window\'s ✕')
      await press(tid('discard-go'), 'Discard')
      expect(card(), 'the card gone').toBeNull()
      expect(tid(`win-${c.win}`), 'the window closed').toBeNull()
      expect(steps(), 'nothing stored').toBe(before)
    })
    it(`${c.name}: Escape — the card hangs from the window's own ✕ (his D1626); Keep editing leaves it open; Discard closes it`, async () => {
      await c.open()
      await escape()
      expect(card(), 'the card').not.toBeNull()
      expect(discardStanding()?.at, 'hung from the window\'s ✕').toBe(tid(`win-${c.win}-x`))
      await press(tid('discard-stay'), 'Keep editing')
      expect(tid(`win-${c.win}`), 'Keep editing: open').not.toBeNull()
      await escape()
      expect(card(), 'asked again').not.toBeNull()
      await press(tid('discard-go'), 'Discard')
      expect(tid(`win-${c.win}`), 'Discard: closed').toBeNull()
    })
  }
  it('Escape on the card itself is Keep editing — the window under it stays open (the card\'s Escape marks the key used; FloatWindow stands aside)', async () => {
    await insetTwo()
    await press(tid('win-inputsset-x'), 'the window\'s ✕')
    expect(card()).not.toBeNull()
    await escape()
    expect(card(), 'the card gone').toBeNull()
    expect(tid('win-inputsset'), 'the window still open').not.toBeNull()
    expect(val('[data-testid="iset-lead"]')).toBe('10')
  })
  it('the ✕ pressed again while the card stands is a press beside it: nothing happens, the card stays (his D4942)', async () => {
    await insetTwo()
    await press(tid('win-inputsset-x'), 'the window\'s ✕')
    expect(card()).not.toBeNull()
    await pointerPress(tid('win-inputsset-x'), 'the ✕ again')
    expect(card(), 'the card stays').not.toBeNull()
    expect(tid('win-inputsset'), 'the window still open').not.toBeNull()
  })
  it('the window closed by another road while the card stands: the card dropped, nothing left on screen', async () => {
    await insetTwo()
    await press(tid('win-inputsset-x'), 'the window\'s ✕')
    expect(card()).not.toBeNull()
    await doing(() => setInpSet(false))
    expect(card(), 'dropped with its form').toBeNull()
    expect(discardStanding()).toBeNull()
  })
  it('a door by the keys while the card stands: one card, the door\'s; Discard goes through the door and closes the window', async () => {
    await insetTwo()
    await press(tid('win-inputsset-x'), 'the window\'s ✕')
    expect(card()).not.toBeNull()
    await topPickByKeys('u149')
    expect(cards(), 'one card').toBe(1)
    expect(card()?.closest('.sqm-wrap'), 'the pick\'s card').not.toBeNull()
    expect(cardSub()).toBe('Inputs calendar settings')
    await press(tid('discard-go'), 'Discard')
    expect(UNIT).toBe('u149')
    expect(INPSET, 'the window closed by the door').toBe(false)
  })
})

describe('G1-6b (1) — the pins: fewer boxes, Cancel and Save close as today (his D3413 140 A: "Cancel never")', () => {
  it('pin: one box changed — its ✕ closes quietly, no card', async () => {
    await app('hunter')
    await goInputsCal('member')
    await doing(() => setInpSet(true))
    await press(tid('iset-memberfile'), 'Members may file duties for others')
    await press(tid('win-inputsset-x'), 'the window\'s ✕')
    expect(card()).toBeNull()
    expect(tid('win-inputsset')).toBeNull()
  })
  it('pin: one box changed — Escape closes quietly, no card', async () => {
    await app('hunter')
    await doing(() => setDaysWin('2026-07-01'))
    await press(tid('hol-add'), 'Add a holiday')
    await typeIn('[data-testid="hol-name"]', 'Founders')
    await escape()
    expect(card()).toBeNull()
    expect(tid('win-holiday')).toBeNull()
  })
  it('pin: Cancel with two boxes changed — closed, no card, whatever was typed', async () => {
    await insetTwo()
    await press(tid('iset-cancel'), 'Cancel')
    expect(card()).toBeNull()
    expect(tid('win-inputsset')).toBeNull()
  })
  it('pin: the holiday\'s Cancel with two boxes changed — closed, no card', async () => {
    await holidayTwo()
    await press(tid('hol-cancel'), 'Cancel')
    expect(card()).toBeNull()
    expect(tid('win-holiday')).toBeNull()
    expect(storedAnywhere('Founders'), 'nothing stored').toEqual([])
  })
  it('pin: Save with two boxes changed — saved and closed, no card', async () => {
    await insetTwo()
    const was = membersFileOf(UNIT)
    await press(tid('iset-save'), 'Save')
    expect(card()).toBeNull()
    expect(tid('win-inputsset')).toBeNull()
    expect(membersFileOf(UNIT), 'saved').toBe(!was)
    expect(getCut('inputs', UNIT).lead, 'saved').toBe(10)
  })
  it('pin: the holiday\'s Save with two boxes changed — saved and closed, no card', async () => {
    await holidayTwo()
    await press(tid('holcal-day-2026-07-21'), 'a day on its calendar')
    await press(tid('holcal-day-2026-07-21'), 'the same day again')
    await press(tid('hol-save'), 'Save')
    expect(card()).toBeNull()
    expect(tid('win-holiday')).toBeNull()
    expect(storedAnywhere('Founders').length, 'saved').toBeGreaterThan(0)
  })
})

describe('G1-6b (1) — the Calendar\'s ✕ closes its forms with it, so it asks for them', () => {
  it('a holiday half typed: the Calendar\'s ✕ — the card from that ✕, naming the holiday; Keep editing keeps both; Discard closes both', async () => {
    await holidayTwo()
    const x = tid('win-days-x')
    await press(x, 'the Calendar\'s ✕')
    expect(cardSub()).toBe('Add a holiday')
    expect(discardStanding()?.at).toBe(x)
    await press(tid('discard-stay'), 'Keep editing')
    expect(tid('win-days')).not.toBeNull()
    expect(val('[data-testid="hol-name"]')).toBe('Founders')
    await press(tid('win-days-x'), 'the Calendar\'s ✕')
    await press(tid('discard-go'), 'Discard')
    expect(DAYSWIN, 'the Calendar closed').toBeNull()
    expect(tid('win-holiday'), 'the holiday form with it').toBeNull()
    expect(storedAnywhere('Founders')).toEqual([])
  })
  it('Every Monday half picked: the Calendar\'s ✕ names it', async () => {
    await everyTwo()
    await press(tid('win-days-x'), 'the Calendar\'s ✕')
    expect(cardSub()).toBe('Every Monday')
  })
  it('a holiday sheet read in and nothing else: the Calendar\'s ✕ asks (a sheet read in always asks — his D3613 Q-B2)', async () => {
    await app('hunter')
    await doing(() => setDaysWin('2026-05-01'))
    await readSheet()
    await press(tid('win-days-x'), 'the Calendar\'s ✕')
    expect(card()).not.toBeNull()
    expect(cardSub()).toBe('Holiday sheet')
    await press(tid('discard-go'), 'Discard')
    expect(DAYSWIN).toBeNull()
    expect(storedAnywhere('Sheet day A'), 'nothing of the sheet stored').toEqual([])
  })
  it('pin: the Calendar with nothing half typed — its ✕ closes quietly', async () => {
    await app('hunter')
    await doing(() => setDaysWin('2026-07-01'))
    await press(tid('win-days-x'), 'the Calendar\'s ✕')
    expect(card()).toBeNull()
    expect(DAYSWIN).toBeNull()
  })
  /* (re-pointed by his D3446, 8 Dec 26 — card 157 A: "Another form of the Calendar taking the place of a half-typed 'Add a
     holiday' asks 'Discard what you typed?' first … Keep editing keeps the holiday form, Discard opens the new one"; until
     then this pinned today's quiet drop, card 157 unanswered. Its full set: ui/msq-guard-discard-calswap.test.tsx) */
  it('card 157 (his D3446): the holiday half typed, then a weekday\'s heading — asked first, naming "Add a holiday"; Discard — the holiday form gone, Every Monday open, nothing stored', async () => {
    await holidayTwo()
    await press(tid('days-wd-0'), 'Every Monday…')
    expect(card(), 'asked first').not.toBeNull()
    expect(cardSub()).toBe('Add a holiday')
    expect(tid('win-holiday'), 'the holiday form still up under the card').not.toBeNull()
    expect(tid('win-every'), 'Every Monday not opened under the card').toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(tid('win-holiday'), 'the holiday form gone, its typing dropped').toBeNull()
    expect(tid('win-every'), 'Every Monday open').not.toBeNull()
    expect(storedAnywhere('Founders')).toEqual([])
  })
})

describe('G1-6b (1) — the Input window keeps its own question; never G1\'s beside it (his D1622, D3413 141 A)', () => {
  it('pin: the Input window\'s ✕ with a change — its own "Close it and lose them?" only, no "Discard what you typed?"', async () => {
    await app('hunter')
    await doing(() => { setPage('inputs'); setInpView('table'); setInpEdit(ownInput()) })
    await typeIn('#inpEditRmk', 'one change')
    await press(tid('win-inputedit-x'), 'the Input window\'s ✕')
    expect(card(), 'never G1\'s card').toBeNull()
    expect($('.inped-xask'), 'its own question').not.toBeNull()
  })
})

describe('G1-6b (1) — the roll-call over every <FloatWin (the check\'s part 5 item 8)', () => {
  const SRC = join(__dirname)
  const files = ['InputsSettings.tsx', 'SansSettings.tsx', 'HolidaysPanel.tsx', 'EveryWeekday.tsx', 'DaysWindow.tsx', 'InputWindow.tsx', 'InputsCal.tsx', 'SansDay.tsx', 'OilDayList.tsx', '../leavewar/ui/DayPanel.tsx']
  const tagOf = (file: string): string => {
    const s = readFileSync(join(SRC, file), 'utf8')
    const i = s.indexOf('<FloatWin ')
    expect(i, `${file} draws a FloatWin`).toBeGreaterThan(-1)
    return s.slice(i, s.indexOf('>', s.indexOf('onClose', i)) + 1)
  }
  it('the five counted forms pass `asks`, naming the rows their ✕ loses; the Input window and the four show-only windows do not', () => {
    const want: Record<string, string[] | null> = {
      'InputsSettings.tsx': ['inputsset'], 'SansSettings.tsx': ['sansset'], 'HolidaysPanel.tsx': ['holiday'], 'EveryWeekday.tsx': ['everywd'],
      'DaysWindow.tsx': ['holiday', 'everywd', 'holimport'],
      'InputWindow.tsx': null, 'InputsCal.tsx': null, 'SansDay.tsx': null, 'OilDayList.tsx': null, '../leavewar/ui/DayPanel.tsx': null,
    }
    for (const f of files) {
      const tag = tagOf(f)
      const m = /asks=\{([^}]*)\}/.exec(tag)
      const got = m ? [...m[1]!.matchAll(/'([a-z]+)'/g)].map(x => x[1]) : null
      expect(got, `${f}'s FloatWin`).toEqual(want[f])
    }
  })
  it('every FloatWin in the app is one of the ten above (a new one is added here, counted or not)', () => {
    const all = (dir: string): string[] => {
      return readdirSync(dir).flatMap((n: string) => {
        const p = join(dir, n)
        if (statSync(p).isDirectory()) return all(p)
        return /\.tsx$/.test(n) && !/\.test\.tsx$/.test(n) && readFileSync(p, 'utf8').includes('<FloatWin ') ? [p] : []
      })
    }
    const root = join(SRC, '..')
    const found = all(root).map(p => p.slice(root.length + 1).replace(/\\/g, '/')).sort()
    expect(found).toEqual(files.map(f => (f.startsWith('../') ? f.slice(3) : 'ui/' + f)).sort())
  })
})

/* THE FIX ROUND'S ITEM 2 (chat 325 — Astra's finding 3): Keep editing gave the keys back to a box in a floating window but
   left another floating window — the Calendar, opened by the settings window's own "Calendar…" — in front of it; on a phone
   the Calendar fills the screen, so the box holding the keys lay hidden under it (his D3413 142 A: Keep editing brings the
   form back into view, the caret in its box). Now the form's own window is brought forward (winorder.ts bringForward, the
   order a press on a window uses) before the box is measured and given the keys. Neither draft is touched, the Calendar
   not closed. jsdom lays nothing out: the window in front is read from the order; the browser case reads the screen. */
describe('G1-fix item 2 — Keep editing brings the form\'s own floating window in front of the Calendar (his D3413 142 A)', () => {
  for (const c of [
    { win: 'inputsset', name: 'Inputs calendar settings', open: insetTwo, days: 'iset-days', box: '[data-testid="iset-lead"]' },
    { win: 'sansset', name: 'SANS calendar settings', open: sansTwo, days: 'sset-days', box: '[data-testid="sset-amber"]' },
  ]) {
    it(`${c.name} at two boxes, its "Calendar…" pressed (the Calendar in front), 149 picked, Keep editing: the settings window in front, the keys in its box`, async () => {
      await c.open()
      await press(tid(c.days), '"Calendar…"')
      expect(frontWin(), 'the premise: the Calendar in front').toBe('days')
      await topPickByKeys('u149')
      expect(cardSub()).toBe(c.name)
      await press(tid('discard-stay'), 'Keep editing')
      expect(card()).toBeNull()
      expect(UNIT).toBe('u142')
      expect(frontWin(), 'the form\'s own window in front').toBe(c.win)
      expect(tid(`win-${c.win}`)?.classList.contains('front'), 'drawn in front').toBe(true)
      expect(tid('win-days'), 'the Calendar still open').not.toBeNull()
      expect(document.activeElement, 'the keys in the box typed last').toBe($(c.box))
    })
  }
  it('(pin) with the settings window already in front, Keep editing leaves the order as it was', async () => {
    await insetTwo()
    await topPickByKeys('u149')
    await press(tid('discard-stay'), 'Keep editing')
    expect(frontWin()).toBe('inputsset')
  })
})
