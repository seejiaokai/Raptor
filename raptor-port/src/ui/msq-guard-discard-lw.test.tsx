// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6a, PART (1) — "DISCARD WHAT YOU TYPED?" AT A LEAVE WAR WINDOW'S ✕, A TAP OUTSIDE AND ESCAPE (chat
   325, 8–9 Dec 26; the brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-6-brief.md, Revision 3 over Revision 2 over the
   body, and its two Fable checks …-g1-6-brief-fable-check.md and …-g1-6b-brief-fable-check.md).

   His D3413 140 A: "✕ and Escape ask on every window as a tap outside does (D3613's 121), Cancel never"; D3613 121 A: a tap
   outside a sheet that closes on it asks too; D3349: two or more boxes filled or changed. Discard closes the window as its
   ✕ does today, Keep editing leaves it open as it stood (143 A), the caret back in his box (142 A). Fewer boxes, Cancel and
   Save close as today. The card hangs from the ✕ pressed; at Escape from the window's own ✕ (told to him on card 154 part 1);
   a tap outside from the control the tap landed on (round three's 121 picture 2, the squadron button), else from the ✕
   (121 picture 4).

   And the survey's finding 1 (the builder's choice, put to him in the G1-6a report): at the head ✕ and a tap outside the box holding
   the keys is left first, so what it saves when left is saved — on his iPhone a tap moves no focus; never at Escape (the
   first check's F1: a half-typed "OIL lasts" figure must never be saved by Escape).

   jsdom lays nothing out: here the card's control, its words and what each answer does; the browser file proves where the
   card stands and that the middle of Keep editing is that button. */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { DiscardCard } from './DiscardCard'
import { discardStanding, askDiscard } from './discard'
import { setRole, getState, liveGrades, setDayAward, placeApproved, awardsOnDay, grantTo, editAward, clearRecordById, changeAbsenceById, setCell, recordsAt } from '../leavewar/state/store'
import { Matrix } from '../leavewar/ui/Matrix'
import { elevenCounters } from '../leavewar/testkit'
import { ManningSheet } from '../leavewar/ui/ManningSheet'
import { CounterForm } from '../leavewar/ui/CounterForm'
import { GradesSheet } from '../leavewar/ui/GradesSheet'
import { OilTracker } from '../leavewar/ui/OilTracker'
import { EventSheet } from '../leavewar/ui/EventSheet'
import { setBands } from '../state/typing-hold'
import { pickBand } from '../state/typing-hold'
import { withThird, PID, signInAs } from '../test-support/msq-world'
import { placeOn } from '../test-support/pressplace'
import { app, doing, goLeaveWar, guardTeardown, press } from '../test-support/msq-guard-testkit'
import { canBidOn, closeDates, setBidState } from '../leavewar/state/store'
import { setPage } from '../state/store'
import { notify as raptorNotify, writeInputs } from '../state/store'
import { INPUTS } from '../engine/inputs'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* three squadrons, as every guard file sets up (his D2630) — the Leave War store below is set afresh for each test */
withThird()

/* the war of 142 as the three-squadron world left it, its roster Raptor's own — never a store of its own, which the
   first notify would re-project under the test */
beforeEach(() => { elevenCounters(); setRole('admin'); raptorNotify() })
afterEach(async () => {
  await act(async () => { discardStanding()?.answer(false) })
  /* a press off a card eats the rest of that press until the next one begins (ui/AskCard.tsx swallowRest, rule 3): one
     begun here, so no test's clicks are eaten by the one before */
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 99, pointerType: 'mouse', isPrimary: true }))
  setBands(null, null)
  cleanup()
  delete (window as any).matchMedia
  document.querySelectorAll('[data-test-outside]').forEach(n => n.remove())
})

const tid = (t: string) => document.querySelector<HTMLElement>(`[data-testid="${t}"]`)
const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const settle = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve() }) }
const stored = () => JSON.stringify(getState())
async function click(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { fireEvent.click(el!, { detail: 1 }) })
  await settle()
}
async function type(t: string, value: string) {
  const el = tid(t)
  expect(el, `${t} is drawn`).not.toBeNull()
  await act(async () => { el!.focus(); fireEvent.change(el!, { target: { value } }) })
}
async function escape() {
  await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
  await settle()
}
/* a press off the card, as a browser sends it (a primary pointer: AskCard takes a non-primary one for a second finger) */
async function pointerPress(el: Element, what: string) {
  expect(el, what).not.toBeNull()
  await act(async () => {
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'mouse', isPrimary: true, ...placeOn(el) }))
    fireEvent.mouseDown(el); fireEvent.mouseUp(el); fireEvent.click(el, { detail: 1 })
  })
  await settle()
}
/* HIS iPHONE: a touch screen — the sheet's page-wide shield takes a tap outside (Sheet.tsx useGridPan); the Leave War's own
   phone width left alone (a desktop's layout, so only the pointer changes) */
function touchScreen() {
  ;(window as any).matchMedia = (q: string) => ({ matches: q.includes('pointer: coarse'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })
}
/* a control outside the sheet — the top bar's squadron button of round three's 121 picture 2 */
function outsideButton(): { el: HTMLButtonElement; pressed: () => number } {
  let n = 0
  const el = document.createElement('button')
  el.textContent = '149'
  el.setAttribute('data-test-outside', '')
  el.addEventListener('click', () => { n++ })
  document.body.appendChild(el)
  return { el, pressed: () => n }
}
async function tapOutside(el: Element) {
  await act(async () => {
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 3, pointerType: 'touch', isPrimary: true, ...placeOn(el) }))
    el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 3, pointerType: 'touch', isPrimary: true, ...placeOn(el) }))
    fireEvent.click(el, { detail: 1 })
  })
  await settle()
}

/* A Manning row's two numbers — the window with two boxes changed */
function manningTwo(onClose: () => void = () => {}) {
  render(<><ManningSheet ruleId="sets" onClose={onClose} onEdit={() => {}} /><DiscardCard /></>)
}
async function twoBoxes() {
  await type('thresh-amber', '6')
  await type('thresh-red', '3')
}

describe('G1-6a (1) — the roll-call: every Leave War window\'s head ✕ is the window\'s own guarded close (the second check\'s part 1d, F6)', () => {
  const DIR = join(__dirname, '..', 'leavewar', 'ui')
  const files = readdirSync(DIR).filter(f => f.endsWith('.tsx') && !f.includes('.test.'))
  /* (re-pointed at G1-fix2 item 8 — the coordinator's reading, "‹" is the standalone presets window's ✕, D3413 140 A: there
     "‹" is now the window's own guarded close, a SheetX; the one bare "‹" left is the event's own presets view, which goes
     back to the event, not out of the window, and asks for the add row's own count itself) */
  it('no head ✕ is a bare button any more — "‹" in the event\'s own presets view (`types-back`), by name', () => {
    const bare: string[] = []
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8')
      for (const m of src.matchAll(/<button\b[^>]*className="x"[^>]*>/g)) {
        /* (SheetX's own button, in the frame, is the guarded close itself) */
        if (!m[0].includes('data-testid="types-back"') && !m[0].includes('data-sheet-x')) bare.push(`${f}: ${m[0].slice(0, 80)}`)
      }
    }
    expect(bare).toEqual([])
  })
  /* (the check's part 1d names its twelve and ten more — twenty-two, in seventeen files; its "twenty-one" is a slip of the sum:
     every one of them but "Back" is a ✕, and every one is counted here) */
  /* (twenty-three since G1-fix2 item 8: the standalone presets window's "‹", in EventSheet.tsx, a file already counted) */
  it('twenty-three head ✕ use it, in the seventeen files the check counted, each inside a window frame', () => {
    let n = 0
    const by: string[] = []
    for (const f of files) {
      const src = readFileSync(join(DIR, f), 'utf8')
      const k = [...src.matchAll(/<SheetX\b/g)].length
      if (k) { n += k; by.push(f); expect(src, `${f} draws a <Sheet>`).toMatch(/<Sheet\b/) }
    }
    expect(n).toBe(23)
    expect(by.length).toBe(17)
  })
})

describe('G1-6a (1) — a Leave War window\'s ✕ asks at two boxes (his D3413 140 A)', () => {
  it('its ✕: the card hangs from that ✕, inside the window, the window named by its head; the window still open', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    const x = tid('manning-info-close')
    await click(x, 'the window\'s ✕')
    expect(card(), 'the card').not.toBeNull()
    expect(discardStanding()?.at, 'hung from the ✕ pressed (his D1626, D3613)').toBe(x)
    expect(card()?.closest('.bidsheet'), 'drawn inside the window').toBe(tid('manning-sheet'))
    expect(cardSub(), 'the window named by its head (ui/discard-names.ts)').toMatch(/:/)
    expect(closed, 'not closed').toBe(0)
  })
  it('Keep editing — the window open as typed, the caret back in his box, nothing stored', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    const before = stored()
    await twoBoxes()
    await click(tid('manning-info-close'), 'the ✕')
    await click(tid('discard-stay'), 'Keep editing')
    expect(card(), 'the card gone').toBeNull()
    expect(closed, 'still open').toBe(0)
    expect((tid('thresh-red') as HTMLInputElement).value, 'as typed').toBe('3')
    expect(document.activeElement, 'the caret back in his box (142 A)').toBe(tid('thresh-red'))
    expect(stored(), 'nothing stored').toBe(before)
  })
  it('Discard — closed by the window\'s own close, once; nothing stored', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    const before = stored()
    await twoBoxes()
    await click(tid('manning-info-close'), 'the ✕')
    await click(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(closed, 'closed once').toBe(1)
    expect(stored(), 'nothing stored').toBe(before)
  })
  it('the ✕ pressed again by a pointer while the card stands: Keep editing, nothing closes (a press off the card — D3225)', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    await click(tid('manning-info-close'), 'the ✕')
    await pointerPress(tid('manning-info-close')!, 'the ✕ again')
    expect(card(), 'the card gone').toBeNull()
    expect(closed, 'nothing closed').toBe(0)
  })
  it('the window gone by another road while the card stands: no card left on screen', async () => {
    const r = render(<><ManningSheet ruleId="sets" onClose={() => {}} onEdit={() => {}} /><DiscardCard /></>)
    await twoBoxes()
    await click(tid('manning-info-close'), 'the ✕')
    expect(card()).not.toBeNull()
    await act(async () => { r.rerender(<><DiscardCard /></>) })
    await settle()
    expect(card(), 'no card for a window no longer there').toBeNull()
  })
  it('a second ask while the card stands (a door by the keys): one card, never two', async () => {
    manningTwo()
    await twoBoxes()
    await click(tid('manning-info-close'), 'the ✕')
    await act(async () => { void askDiscard({ forms: [{ name: 'Another', open: () => true, el: () => null }], at: null }) })
    await settle()
    expect(document.querySelectorAll('[data-testid="discard-card"]').length).toBe(1)
    expect(cardSub()).toBe('Another')
  })
  it('PIN — one box: the ✕ closes quietly, no card', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await type('thresh-amber', '6')
    await click(tid('manning-info-close'), 'the ✕')
    expect(card()).toBeNull()
    expect(closed).toBe(1)
  })
  it('PIN — Cancel never asks (140 A): a counter\'s Cancel with two boxes changed closes, no card', async () => {
    let closed = 0
    render(<><CounterForm ruleId="sets" onClose={() => { closed++ }} /><DiscardCard /></>)
    await type('cform-name', 'NVG PILOTS')
    await click(tid('cform-mode-team'), 'Teams')
    await click(tid('cform-cancel'), 'Cancel')
    expect(card()).toBeNull()
    expect(closed).toBe(1)
  })
  it('PIN — Save with two boxes changed: saved and closed, no card', async () => {
    let closed = 0
    render(<><CounterForm ruleId="sets" onClose={() => { closed++ }} /><DiscardCard /></>)
    await type('cform-name', 'NVG PILOTS')
    await click(tid('cform-mode-team'), 'Teams')
    await click(tid('cform-save'), 'Save')
    expect(card()).toBeNull()
    expect(closed).toBe(1)
    expect(stored()).toContain('NVG PILOTS')
  })
})

describe('G1-6a (1) — Escape asks, the card from the window\'s own ✕; nothing blurred (his D3413 140 A; the first check\'s F1)', () => {
  it('Escape at two boxes: the card from the ✕ (card 154 part 1 — told), the window open', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    await escape()
    expect(card(), 'the card').not.toBeNull()
    expect(discardStanding()?.at, 'from the window\'s ✕').toBe(tid('manning-info-close'))
    expect(closed).toBe(0)
  })
  it('Escape on the card: Keep editing — the window still open', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    await escape()
    await escape()
    expect(card()).toBeNull()
    expect(closed).toBe(0)
  })
  it('PIN — Escape at one box closes quietly', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await type('thresh-amber', '6')
    await escape()
    expect(card()).toBeNull()
    expect(closed).toBe(1)
  })
})

describe('G1-6a (1) — a tap outside asks (his D3613 121 A)', () => {
  it('a desktop\'s click beside the window (the scrim): the card from the window\'s ✕ (121 picture 4)', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    await click(tid('sheet-scrim'), 'the page beside the window')
    expect(card(), 'the card').not.toBeNull()
    expect(discardStanding()?.at).toBe(tid('manning-info-close'))
    expect(closed).toBe(0)
  })
  it('his iPhone, a tap on the squadron button: the card from that button (121 picture 2); the button not pressed', async () => {
    touchScreen()
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    const b = outsideButton()
    await tapOutside(b.el)
    expect(card(), 'the card').not.toBeNull()
    expect(discardStanding()?.at, 'from the control tapped').toBe(b.el)
    expect(closed).toBe(0)
    expect(b.pressed(), 'the shield took the tap — the button did nothing').toBe(0)
  })
  it('his iPhone: Keep editing on a card outside the window is pressable — the shield spares it (F10); the window open', async () => {
    touchScreen()
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    const b = outsideButton()
    await tapOutside(b.el)
    await tapOutside(tid('discard-stay')!)
    expect(card(), 'answered').toBeNull()
    expect(closed, 'the window still open').toBe(0)
    expect((tid('thresh-red') as HTMLInputElement).value).toBe('3')
  })
  it('his iPhone: Discard — closed once; the tap did nothing more (the button not pressed)', async () => {
    touchScreen()
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    const b = outsideButton()
    await tapOutside(b.el)
    await tapOutside(tid('discard-go')!)
    expect(closed).toBe(1)
    expect(b.pressed()).toBe(0)
  })
  it('his iPhone, a tap on bare page: the card from the window\'s ✕', async () => {
    touchScreen()
    manningTwo()
    await twoBoxes()
    const bare = document.createElement('div')
    bare.setAttribute('data-test-outside', '')
    document.body.appendChild(bare)
    await tapOutside(bare)
    expect(discardStanding()?.at).toBe(tid('manning-info-close'))
  })
  it('a card outside the window: Escape is the card\'s — Keep editing, the window still open (F10)', async () => {
    touchScreen()
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    await tapOutside(outsideButton().el)
    expect(card()).not.toBeNull()
    await escape()
    expect(card()).toBeNull()
    expect(closed).toBe(0)
  })
  it('a card outside the window: Tab stays in the card — the window\'s Tab hold lets it be (F10, 121\'s finding 1)', async () => {
    touchScreen()
    manningTwo()
    await twoBoxes()
    await tapOutside(outsideButton().el)
    expect(document.activeElement, 'Keep editing holds the keys').toBe(tid('discard-stay'))
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Tab' }) })
    expect(card()?.contains(document.activeElement), 'the keys still in the card').toBe(true)
  })
  it('PIN — one box: a tap outside closes quietly', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await type('thresh-amber', '6')
    await click(tid('sheet-scrim'), 'the page beside the window')
    expect(card()).toBeNull()
    expect(closed).toBe(1)
  })
})

describe('G1-6a (1) — under the read-only strip (his squadron changed under the window — the second check\'s F8; his D3442 reading 17)', () => {
  it('the ✕ asks, and the card\'s answers are live; the strip\'s Close asks nothing', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    await twoBoxes()
    await act(async () => { setBands(pickBand('142', '149'), null) })
    await settle()
    await click(tid('manning-info-close'), 'the ✕')
    expect(card()).not.toBeNull()
    expect(card()!.closest('[inert]'), 'the card is not locked with the window').toBeNull()
    await click(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect(closed).toBe(0)
    await click(tid('manning-info-close'), 'the ✕ again')
    await click(tid('discard-go'), 'Discard')
    expect(closed).toBe(1)
  })
  it('PIN — the strip\'s Close: closed, no card, nothing saved (his D3442 reading 17, D2243 Q7)', async () => {
    let closed = 0
    manningTwo(() => { closed++ })
    const before = stored()
    await twoBoxes()
    await act(async () => { setBands(pickBand('142', '149'), null) })
    await settle()
    const close = document.querySelector<HTMLElement>('[data-testid="move-band"] button')
    await click(close, 'the strip\'s Close')
    expect(card()).toBeNull()
    expect(closed).toBe(1)
    expect(stored()).toBe(before)
  })
})

describe('G1-6a (1) — the box holding the keys is left first, at a press, never at Escape (the survey\'s finding 1; the first check\'s F1, F6)', () => {
  const gradeId = () => liveGrades()[0]!.id
  const gradeName = () => liveGrades().find(g => g.id === gradeId())!.name
  async function gradesTyped() {
    render(<><GradesSheet anchor={null} onClose={() => {}} /><DiscardCard /></>)
    const box = tid(`grade-name-${gradeId()}`)!
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: 'Senior pilot A' } }) })
    expect(document.activeElement).toBe(box)
  }
  it('Grades\' name box, still focused (his iPhone — a tap moves no focus): its ✕ saves the name, no card (never counted)', async () => {
    await gradesTyped()
    await click(tid('grades-close'), 'the ✕')
    expect(card()).toBeNull()
    expect(gradeName()).toBe('Senior pilot A')
  })
  it('PIN — Grades\' name box: Escape saves nothing (Escape abandons)', async () => {
    await gradesTyped()
    const was = liveGrades().find(g => g.id === gradeId())!.name
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    await settle()
    cleanup()
    expect(gradeName()).toBe(was)
  })
  async function oilLasts() {
    render(<><OilTracker person={null} onClose={() => {}} /><DiscardCard /></>)
    await click(tid('oil-settings'), 'the ⚙')
    await click(tid('oil-exp-days'), 'Days')
    const box = tid('oil-exp-n')!
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: '9' } }) })
  }
  const expiry = () => JSON.stringify(getState().oilPolicy.expiry)
  it('the OIL tracker\'s settings, "OIL lasts" changed and still focused: its ✕ saves it, once, no card', async () => {
    await oilLasts()
    await click(tid('oil-close'), 'the ✕')
    expect(card()).toBeNull()
    expect(expiry()).toBe(JSON.stringify({ n: 9, unit: 'days' }))
  })
  it('the same, a tap outside on his iPhone: saved, no card', async () => {
    touchScreen()
    await oilLasts()
    const bare = document.createElement('div')
    bare.setAttribute('data-test-outside', '')
    document.body.appendChild(bare)
    await tapOutside(bare)
    expect(card()).toBeNull()
    expect(expiry()).toBe(JSON.stringify({ n: 9, unit: 'days' }))
  })
  it('PIN — "OIL lasts" changed and focused: Escape saves nothing, no balance moved (the first check\'s F1)', async () => {
    await oilLasts()
    const was = expiry()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    await settle()
    cleanup()
    expect(expiry()).toBe(was)
  })
  it('the event\'s presets opened from an event with two boxes changed; a preset\'s name retyped to one taken, still focused; a tap outside: the box puts its name back, the reason is shown, the card stands (F9); Keep editing keeps the window and the reason', async () => {
    touchScreen()
    let closed = 0
    render(<><EventSheet line={0} date="2026-03-02" fresh onClose={() => { closed++ }} /><DiscardCard /></>)
    /* the event's two boxes: a name, and its grid short form */
    const quick = document.querySelector<HTMLElement>('[data-testid="event-quickpicks"] button')
    await click(quick, 'a preset')
    await type('event-text', 'Exercise')
    await click(tid('event-edit-types'), 'Edit presets')
    const names = [...document.querySelectorAll<HTMLInputElement>('[data-testid^="evtype-name-"]')]
    const taken = names[0]!.value
    const box = names[1]!
    const was = box.value
    await act(async () => { box.focus(); fireEvent.change(box, { target: { value: taken } }) })
    const bare = document.createElement('div')
    bare.setAttribute('data-test-outside', '')
    document.body.appendChild(bare)
    await tapOutside(bare)
    await settle()
    expect(box.value, 'its old name back, as a desktop click outside does today').toBe(was)
    expect(tid('event-problem')?.textContent ?? '', 'the reason shown').not.toBe('')
    expect(card(), 'the card for the event\'s own boxes').not.toBeNull()
    expect(closed).toBe(0)
    await tapOutside(tid('discard-stay')!)
    expect(card()).toBeNull()
    expect(tid('event-types-sheet'), 'the presets as they stood').not.toBeNull()
    expect(tid('event-problem')?.textContent ?? '', 'the reason still readable').not.toBe('')
  })
})

/* G1-FIX2 ITEM 8 — THE PRESETS WINDOW'S "‹" (the second reads' Fable F4, Opus F7; Fable's proof
   g1b-fable-proof-presets.test.tsx taken in): opened by itself (Events → "Edit presets"), "‹" is the only control in its
   head and closes the window — THE COORDINATOR'S READING: "‹" is that window's ✕, so it asks as the ✕ does (his D3413
   140 A: ✕ asks on every window). Opened from an event, "‹" goes back to the event, the event's draft kept: it asks only for
   the add row's own count. "Done" stays quiet (a Cancel, never asked — D3413 140 A). */
describe('G1-fix2 item 8 — the presets window\'s "‹" (the coordinator\'s reading: "‹" is that window\'s ✕)', () => {
  let shut = 0
  async function presetsAlone() {
    shut = 0
    render(<><EventSheet line={0} date="2026-01-05" presets onClose={() => { shut++ }} /><DiscardCard /></>)
    expect(tid('event-types-sheet'), 'the presets window, by itself').not.toBeNull()
    await type('evtype-add-name', 'Stand-down')
    await type('evtype-add-short', 'SD')
    await act(async () => { (document.activeElement as HTMLElement | null)?.blur() })
  }
  it('opened by itself, the add row at two boxes, "‹": the card at "‹", the presets window named; not closed', async () => {
    await presetsAlone()
    const before = stored()
    await click(tid('types-back'), '‹')
    expect(card(), 'it asks').not.toBeNull()
    expect(discardStanding()?.at).toBe(tid('types-back'))
    expect(shut, 'not closed').toBe(0)
    expect((tid('evtype-add-name') as HTMLInputElement).value).toBe('Stand-down')
    expect(stored()).toBe(before)
  })
  it('…Keep editing: the add row as typed; Discard: the window closed, once, no preset added', async () => {
    await presetsAlone()
    const before = stored()
    await click(tid('types-back'), '‹')
    await click(tid('discard-stay'), 'Keep editing')
    expect([shut, (tid('evtype-add-short') as HTMLInputElement).value]).toEqual([0, 'SD'])
    await click(tid('types-back'), '‹')
    await click(tid('discard-go'), 'Discard')
    expect(shut).toBe(1)
    expect(stored()).toBe(before)
  })
  it('PIN — one box: "‹" closes it quietly, as today', async () => {
    shut = 0
    render(<><EventSheet line={0} date="2026-01-05" presets onClose={() => { shut++ }} /><DiscardCard /></>)
    await type('evtype-add-name', 'Stand-down')
    await act(async () => { (document.activeElement as HTMLElement | null)?.blur() })
    await click(tid('types-back'), '‹')
    expect([card(), shut]).toEqual([null, 1])
  })
  it('PIN — "Done" stays quiet at two boxes (a Cancel): the window closed, no card', async () => {
    await presetsAlone()
    await click(tid('types-done'), 'Done')
    expect([card(), shut]).toEqual([null, 1])
  })
  it('opened from an event, the add row at two boxes, "‹": the card at "‹"; Keep editing — still the presets; Discard — back to the event, its draft kept', async () => {
    shut = 0
    render(<><EventSheet line={0} date="2026-01-05" onClose={() => { shut++ }} /><DiscardCard /></>)
    await type('event-text', 'CO visit')
    await click(tid('event-edit-types'), 'Edit presets')
    await type('evtype-add-name', 'Stand-down')
    await type('evtype-add-short', 'SD')
    await act(async () => { (document.activeElement as HTMLElement | null)?.blur() })
    await click(tid('types-back'), '‹')
    expect(card(), 'it asks for the add row').not.toBeNull()
    await click(tid('discard-stay'), 'Keep editing')
    expect(tid('evtype-add-name'), 'still the presets').not.toBeNull()
    await click(tid('types-back'), '‹')
    await click(tid('discard-go'), 'Discard')
    expect(tid('evtype-add-name'), 'back to the event').toBeNull()
    expect((tid('event-text') as HTMLInputElement | null)?.value, 'the event\'s draft kept').toBe('CO visit')
    expect(shut).toBe(0)
  })
  it('PIN — opened from an event, only the event\'s draft typed (the add row empty), "‹": back to the event, no card', async () => {
    render(<><EventSheet line={0} date="2026-01-05" onClose={() => {}} /><DiscardCard /></>)
    await type('event-text', 'CO visit')
    await type('event-text', 'CO visit, 2')
    await click(tid('event-edit-types'), 'Edit presets')
    await click(tid('types-back'), '‹')
    expect(card()).toBeNull()
    expect((tid('event-text') as HTMLInputElement | null)?.value).toBe('CO visit, 2')
  })
})

/* G1-FIX3 ITEM 8 — THE DAY LIST'S "EDIT…" PRESSED AGAIN ON THE AWARD ALREADY OPEN (the second walk's R1 — the frozen build
   of 557d43164, desktop, s06-4): the award editor folded and dropped two typed boxes, nothing asked, against his D3349. Built
   to ask at two boxes, the card under that "Edit…": THE COORDINATOR'S READING, by analogy with an Admin row's own name pressed
   again (D3492 160 A), as the OIL credit bar's last man's own name asks since fix round 2's item 2. Keep editing — the editor
   as typed; Discard — it folds, nothing saved; one box — it folds quietly, as before. Through the real grid: a day holding an
   award and approved leave, as the walk's, opens the day list (leavewar/ui/DayList.tsx) */
describe('G1-fix3 item 8 — the day list\'s "Edit…" pressed again on the award open (the coordinator\'s reading, as D3492 160 A)', () => {
  const SAT = '2026-01-03'
  async function openEditor() {
    const P = getState().people[0]!.id
    expect(setDayAward(P, SAT, 3, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award set').toBeNull()
    expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside it (the walk\'s day)').toBe(1)
    const award = awardsOnDay(P, SAT)[0]!
    render(<><Matrix /><DiscardCard /></>)
    await click(tid(`cell-${P}-${SAT}`), 'the day')
    expect(tid('daylist-sheet'), 'the premise: the day list').not.toBeNull()
    await click(tid(`dl-oil-edit-${award.id}`), 'Edit…')
    expect(tid(`oil-edit-why-${award.id}`), 'the premise: the editor open').not.toBeNull()
    return award.id
  }
  const why = (id: string) => (tid(`oil-edit-why-${id}`) as HTMLInputElement | null)?.value ?? null
  it('two boxes typed, "Edit…" again: the card under that "Edit…", the day list named; the editor as typed, nothing saved', async () => {
    const id = await openEditor()
    const before = stored()
    await type(`oil-edit-why-${id}`, 'Recovery')
    await type(`oil-edit-given-${id}`, 'CO')
    await click(tid(`dl-oil-edit-${id}`), 'Edit… again')
    expect(card(), 'it asks').not.toBeNull()
    expect(discardStanding()?.at, 'the card under that "Edit…"').toBe(tid(`dl-oil-edit-${id}`))
    expect(cardSub(), 'the day list named as a door names it (his D3442 reading 16: "Cinch, Sun 13 Dec")').toMatch(/^\S+, Sat 3 Jan$/)
    expect(why(id), 'the editor as typed while it stands').toBe('Recovery')
    expect(stored()).toBe(before)
  })
  it('…Keep editing: the editor as typed; Discard: it folds, nothing saved', async () => {
    const id = await openEditor()
    const before = stored()
    await type(`oil-edit-why-${id}`, 'Recovery')
    await type(`oil-edit-given-${id}`, 'CO')
    await click(tid(`dl-oil-edit-${id}`), 'Edit… again')
    await click(tid('discard-stay'), 'Keep editing')
    expect([card(), why(id), (tid(`oil-edit-given-${id}`) as HTMLInputElement | null)?.value]).toEqual([null, 'Recovery', 'CO'])
    await click(tid(`dl-oil-edit-${id}`), 'Edit… again')
    await click(tid('discard-go'), 'Discard')
    expect([card(), why(id)]).toEqual([null, null])
    expect(tid('daylist-sheet'), 'the day list itself stays').not.toBeNull()
    expect(stored()).toBe(before)
  })
  it('PIN — one box: "Edit…" again folds it quietly, as before', async () => {
    const id = await openEditor()
    await type(`oil-edit-why-${id}`, 'Recovery')
    await click(tid(`dl-oil-edit-${id}`), 'Edit… again')
    expect([card(), why(id)]).toEqual([null, null])
  })
})

/* G1-FIX4 ITEMS 5 AND 6 — THE DAY LIST'S OTHER PRESSES OVER THE AWARD EDITOR'S TWO TYPED BOXES (the fourth reads' Fable F2 and
   F3, Opus F2 and F3, the security read's aside C; fix round 3's found-not-fixed). One helper in DayList.tsx asks about the
   award editor, then does the press — the same award's "Edit…" (fix round 3's item 8), ANOTHER award's "Edit…" (item 5) and
   "Move" on another line (item 6):
   - item 5: a day holding two awards (awards add up — grantTo beside setDayAward), the first's editor at two boxes, "Edit…"
     on the second — THE COORDINATOR'S READING, by analogy with D3492 160 A (another row opened over a half-typed one asks,
     as D3413 139 A): the card under that "Edit…"; Keep editing — the first editor as typed; Discard — the second's opens
     on its own values, nothing saved; one box — it switches quietly;
   - item 6: "Move" on the leave of the same day — THE COORDINATOR'S READING: Move is a door (another line's button that
     closes the window), not this editor's Cancel (D3413 140 A spares Cancel only): the card under Move; Keep editing — the
     list and the editor as typed, nothing picked up; Discard — the list closed and the leave picked up, as Move does
     today; one box — as today.
   Proofs taken in: D:/raptor-work/325/reads4/fable-scratch/fable4-daylist-other-award.test.tsx, fable4-daylist-move
   .test.tsx; opus-scratch/proof-daylist-other-award.test.tsx, proof-daylist-move.test.tsx. */
describe('G1-fix4 item 5 — the day list: another award\'s "Edit…" over the first\'s two typed boxes (the coordinator\'s reading, as D3492 160 A)', () => {
  const SAT = '2026-01-03'
  const why = (id: string) => (tid(`oil-edit-why-${id}`) as HTMLInputElement | null)?.value ?? null
  async function twoAwards() {
    const P = getState().people[0]!.id
    expect(setDayAward(P, SAT, 1, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the first award').toBeNull()
    expect(grantTo([P], 'oil', 1, SAT, 'Standby', 'CO'), 'the premise: a second award on the same day (awards add up)').toBeNull()
    const [a, b] = awardsOnDay(P, SAT)
    expect(awardsOnDay(P, SAT).length, 'the premise: two awards on the day').toBe(2)
    render(<><Matrix /><DiscardCard /></>)
    await click(tid(`cell-${P}-${SAT}`), 'the day')
    expect(tid('daylist-sheet'), 'the premise: the day list').not.toBeNull()
    await click(tid(`dl-oil-edit-${a!.id}`), 'Edit… on the first')
    expect(why(a!.id), 'the premise: the first award\'s editor open').not.toBeNull()
    return { a: a!.id, b: b!.id }
  }
  async function typed(id: string, both = true) {
    await type(`oil-edit-why-${id}`, 'Recovery, typed')
    if (both) await type(`oil-edit-given-${id}`, 'Typed giver')
  }
  it('two boxes typed in the first, "Edit…" on the second: the card under that "Edit…", the day list named; the first as typed, the second not opened, nothing saved', async () => {
    const { a, b } = await twoAwards()
    const before = stored()
    await typed(a)
    await click(tid(`dl-oil-edit-${b}`), 'Edit… on the second')
    expect(card(), 'it asks').not.toBeNull()
    expect(discardStanding()?.at, 'the card under the "Edit…" pressed').toBe(tid(`dl-oil-edit-${b}`))
    expect(cardSub(), 'the day list named as a door names it').toMatch(/^\S+, Sat 3 Jan$/)
    expect([why(a), why(b)]).toEqual(['Recovery, typed', null])
    expect(stored()).toBe(before)
  })
  it('Keep editing: the first editor as typed, the second not opened', async () => {
    const { a, b } = await twoAwards()
    await typed(a)
    await click(tid(`dl-oil-edit-${b}`), 'Edit… on the second')
    await click(tid('discard-stay'), 'Keep editing')
    expect([card(), why(a), (tid(`oil-edit-given-${a}`) as HTMLInputElement | null)?.value, why(b)]).toEqual([null, 'Recovery, typed', 'Typed giver', null])
  })
  it('Discard: the second\'s editor opens on its own values, the first gone, nothing saved', async () => {
    const { a, b } = await twoAwards()
    const before = stored()
    await typed(a)
    await click(tid(`dl-oil-edit-${b}`), 'Edit… on the second')
    await click(tid('discard-go'), 'Discard')
    expect([card(), why(a), why(b)]).toEqual([null, null, 'Standby'])
    expect(stored()).toBe(before)
  })
  it('PIN — one box: "Edit…" on the second switches quietly, as before', async () => {
    const { a, b } = await twoAwards()
    await typed(a, false)
    await click(tid(`dl-oil-edit-${b}`), 'Edit… on the second')
    expect([card(), why(a), why(b)]).toEqual([null, null, 'Standby'])
  })
  /* G1-FIX5 ITEM 1 — THE AWARD READ AGAIN WHEN ITS EDITOR OPENS (the fifth reads' Opus F1, proof opus5-daylist-stale): the
     second award's editor opened on the values it held at the PRESS, so another admin's change made while the card stood
     was undone by his Save — a wrong OIL figure written silently */
  it('G1-fix5 item 1 (RC5-AWARD-REFRESH) — the second award changed while the card stands: Discard opens it as it now stands; Save keeps the other admin\'s days', async () => {
    const { a, b } = await twoAwards()
    await typed(a)
    await click(tid(`dl-oil-edit-${b}`), 'Edit… on the second')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    /* another admin's change to the second award while the card stands */
    expect(editAward(b, { note: 'Standby (changed meanwhile)', days: 2 }), 'the premise: the award changed').toBeNull()
    await act(async () => { raptorNotify() })
    await settle()
    expect(card(), 'the premise: the card still stands').not.toBeNull()
    expect(tid(`oil-detail-why-${b}`)?.textContent, 'the premise: the list shows the change').toBe('Standby (changed meanwhile)')
    await click(tid('discard-go'), 'Discard')
    expect([why(b), (tid(`oil-edit-days-${b}`) as HTMLInputElement | null)?.value], 'the editor on the award as it stands').toEqual(['Standby (changed meanwhile)', '2'])
    await type(`oil-edit-given-${b}`, 'Ops desk')
    await click(tid(`oil-edit-save-${b}`), 'Save')
    const now = awardsOnDay(getState().people[0]!.id, SAT).find(r => r.id === b)
    expect([now?.amount, now?.givenBy], 'the other admin\'s 2 days kept, only the giver typed changed').toEqual([2, 'Ops desk'])
  })
})

describe('G1-fix4 item 6 — the day list: "Move" on another line over the award editor\'s two typed boxes (the coordinator\'s reading: Move is a door, not Cancel)', () => {
  const SAT = '2026-01-03'
  const why = (id: string) => (tid(`oil-edit-why-${id}`) as HTMLInputElement | null)?.value ?? null
  async function editorBesideLeave(both = true) {
    const P = getState().people[0]!.id
    expect(setDayAward(P, SAT, 3, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award set').toBeNull()
    expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside it').toBe(1)
    const id = awardsOnDay(P, SAT)[0]!.id
    render(<><Matrix /><DiscardCard /></>)
    await click(tid(`cell-${P}-${SAT}`), 'the day')
    expect(tid('daylist-sheet'), 'the premise: the day list').not.toBeNull()
    await click(tid(`dl-oil-edit-${id}`), 'Edit…')
    await type(`oil-edit-why-${id}`, 'Recovery, typed')
    if (both) await type(`oil-edit-given-${id}`, 'Typed giver')
    const move = document.querySelector<HTMLElement>('[data-testid^="dl-move-"]')
    expect(move, 'the premise: a Move on the leave of the same day').not.toBeNull()
    return { id, move: move! }
  }
  it('two boxes: the card under Move, the day list named; the list and the editor as typed, nothing picked up', async () => {
    const { id, move } = await editorBesideLeave()
    const before = stored()
    await click(move, 'Move')
    expect(card(), 'it asks').not.toBeNull()
    expect(discardStanding()?.at, 'the card under Move').toBe(move)
    expect(cardSub()).toMatch(/^\S+, Sat 3 Jan$/)
    expect([!!tid('daylist-sheet'), why(id)]).toEqual([true, 'Recovery, typed'])
    expect(stored()).toBe(before)
  })
  it('Keep editing: the list and the editor as typed', async () => {
    const { id, move } = await editorBesideLeave()
    await click(move, 'Move')
    await click(tid('discard-stay'), 'Keep editing')
    expect([card(), !!tid('daylist-sheet'), why(id), (tid(`oil-edit-given-${id}`) as HTMLInputElement | null)?.value]).toEqual([null, true, 'Recovery, typed', 'Typed giver'])
  })
  it('Discard: the list closed, the leave picked up as Move does, nothing saved', async () => {
    const { move } = await editorBesideLeave()
    const before = stored()
    await click(move, 'Move')
    await click(tid('discard-go'), 'Discard')
    expect([card(), tid('daylist-sheet')]).toEqual([null, null])
    expect(stored(), 'nothing written: the award as it was, the leave only picked up').toBe(before)
  })
  /* (Astra's read of fix round 4, finding 2 step 5: the test above proved the list gone, never that Move picked the leave
     up — now its pickup and its landing, the exact record) */
  /* (the landing itself is held by leavewar/ui/movestandard.test.tsx, "Move closes the list and picks up THAT record";
     driven here after the card, the grid's move machine did not take jsdom's tap — left to the browser walk) */
  it('G1-fix5 — Discard: that very leave picked up into the move mode, one entry, the award named as staying', async () => {
    const { id, move } = await editorBesideLeave()
    const P = getState().people[0]!.id
    await click(move, 'Move')
    await click(tid('discard-go'), 'Discard')
    expect(tid('move-banner')?.textContent ?? '', 'the move mode carries the one leave, the award staying').toMatch(/move 1 entry · 1 OIL award stays/)
    expect(awardsOnDay(P, SAT).map(a => a.id), 'the award on its day').toEqual([id])
  })
  it('PIN — one box: Move closes the list at once, nothing asked, as today', async () => {
    const { move } = await editorBesideLeave(false)
    await click(move, 'Move')
    expect([card(), tid('daylist-sheet')]).toEqual([null, null])
  })
})

/* G1-FIX5 ITEM 2 — THE DAY LIST'S HELPER JUDGES THE PRESS AGAIN AFTER THE CARD (the fifth reads' Opus F2, Fable F2 — proof
   fable5-daylist-move-gone, its cases one and two): `askEditorThen` took no `still`, so a Discard dropped the award editor's
   typing for a press that could no longer go through — the leave deleted or his admin taken while the card stood. Now each
   press hands its own `still`, judged before the card and again after his answer, before anything closes: false — nothing
   closed, nothing done, the editor as typed (as the war's door helpers, G1-fix4 item 1). The presses that DO still go
   through are held by the item 5, 6 and fix3 item 8 tests above. */
describe('G1-fix5 item 2 — the day list: a press that will not go through after the card closes nothing', () => {
  const SAT = '2026-01-03'
  const why = (id: string) => (tid(`oil-edit-why-${id}`) as HTMLInputElement | null)?.value ?? null
  const given = (id: string) => (tid(`oil-edit-given-${id}`) as HTMLInputElement | null)?.value ?? null
  /* a day of two awards and approved leave, so the list stays a list whatever one press takes away */
  async function editorOpen(withLeave: boolean, third = false) {
    const P = getState().people[0]!.id
    expect(setDayAward(P, SAT, 1, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the first award').toBeNull()
    expect(grantTo([P], 'oil', 1, SAT, 'Standby', 'CO'), 'the premise: a second award').toBeNull()
    if (third) expect(grantTo([P], 'oil', 1, SAT, 'Third', 'CO'), 'the premise: a third award').toBeNull()
    if (withLeave) expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside them').toBe(1)
    const [a, b] = awardsOnDay(P, SAT)
    render(<><Matrix /><DiscardCard /></>)
    await click(tid(`cell-${P}-${SAT}`), 'the day')
    expect(tid('daylist-sheet'), 'the premise: the day list').not.toBeNull()
    await click(tid(`dl-oil-edit-${a!.id}`), 'Edit… on the first')
    await type(`oil-edit-why-${a!.id}`, 'Recovery, typed')
    await type(`oil-edit-given-${a!.id}`, 'Typed giver')
    return { P, a: a!.id, b: b!.id }
  }
  async function meanwhile(what: string, body: () => unknown) {
    expect(card(), 'the premise: the card stands').not.toBeNull()
    await act(async () => { body(); raptorNotify() })
    await settle()
    expect(card(), `the premise: the card still stands after ${what}`).not.toBeNull()
  }
  const keptAsTyped = (a: string) => {
    expect(card(), 'the card answered').toBeNull()
    expect([!!tid('daylist-sheet'), why(a), given(a)], 'the list kept, the editor as typed').toEqual([true, 'Recovery, typed', 'Typed giver'])
  }
  it('another award\'s "Edit…": he is made a member while the card stands — Discard opens nothing, the first editor as typed', async () => {
    const { a, b } = await editorOpen(false)
    await click(tid(`dl-oil-edit-${b}`), 'Edit… on the second')
    await meanwhile('he is made a member', () => setRole('member'))
    await click(tid('discard-go'), 'Discard')
    keptAsTyped(a)
    expect(why(b), 'the second never opened').toBeNull()
  })
  it('another award\'s "Edit…": that award deleted while the card stands — Discard opens nothing, the first editor as typed', async () => {
    const { P, a, b } = await editorOpen(false, true)
    await click(tid(`dl-oil-edit-${b}`), 'Edit… on the second')
    await meanwhile('the second award deleted', () => { expect(clearRecordById(P, SAT, b), 'the premise: deleted').toBe(true) })
    await click(tid('discard-go'), 'Discard')
    keptAsTyped(a)
  })
  it('"Edit…" again on the award open: he is made a member while the card stands — Discard folds nothing, the editor as typed', async () => {
    const { a } = await editorOpen(false)
    await click(tid(`dl-oil-edit-${a}`), 'Edit… again on the first')
    await meanwhile('he is made a member', () => setRole('member'))
    await click(tid('discard-go'), 'Discard')
    keptAsTyped(a)
  })
  it('Move: the leave deleted while the card stands — Discard closes nothing, nothing picked up, the editor as typed', async () => {
    const { P, a } = await editorOpen(true)
    const move = document.querySelector<HTMLElement>('[data-testid^="dl-move-"]')
    expect(move, 'the premise: a Move on the leave').not.toBeNull()
    const leaveId = move!.getAttribute('data-testid')!.slice('dl-move-'.length)
    await click(move, 'Move')
    await meanwhile('the leave deleted', () => { expect(changeAbsenceById(P, SAT, leaveId, 'removed'), 'the premise: removed').toBeNull() })
    await click(tid('discard-go'), 'Discard')
    keptAsTyped(a)
  })
  it('Move (RC5-MOVE-REVOKED): he is made a member while the card stands — Discard closes nothing, the editor as typed', async () => {
    const { a } = await editorOpen(true)
    const move = document.querySelector<HTMLElement>('[data-testid^="dl-move-"]')
    expect(move, 'the premise: a Move on the leave').not.toBeNull()
    await click(move, 'Move')
    await meanwhile('he is made a member', () => setRole('member'))
    await click(tid('discard-go'), 'Discard')
    keptAsTyped(a)
  })
})

/* G1-FIX5 ITEM 3 — THE DAY LIST KEPT WHILE ITS AWARD EDITOR IS DRAWN (the fifth reads' Opus F3, Fable F1 — proofs
   opus5-daylist-delete and fable5-daylist-move-gone case three): Delete on the leave's line, a bid's Delete and "OK, seen" on
   a replaced-bid notice — another line's button — left the day with one entry, so the grid swapped the list for that one
   entry's window (Matrix.tsx `listOpen` reads the day's corner mark) and the award editor's typing went with it, nothing
   asked (his D3349: two boxes are never lost silently). Now the list stays up while its award editor is drawn, until the
   list itself is closed: the press goes through, the editor stays as typed, nothing is asked. A day still holding two
   entries after the press kept its list already and asks nothing (the pin). */
describe('G1-fix5 item 3 — the day list: another line\'s Delete or "OK, seen" keeps the list and the award editor as typed', () => {
  const SAT = '2026-01-03'
  const why = (id: string) => (tid(`oil-edit-why-${id}`) as HTMLInputElement | null)?.value ?? null
  const given = (id: string) => (tid(`oil-edit-given-${id}`) as HTMLInputElement | null)?.value ?? null
  /* Drifter: not the signed-in person, so an input filed over his bid leaves him a "your bid was replaced" notice */
  const who = () => getState().people[2]!.id
  async function editorOpen(id: string, P: string) {
    render(<><Matrix /><DiscardCard /></>)
    await click(tid(`cell-${P}-${SAT}`), 'the day')
    expect(tid('daylist-sheet'), 'the premise: the day list').not.toBeNull()
    await click(tid(`dl-oil-edit-${id}`), 'Edit…')
    await type(`oil-edit-why-${id}`, 'Recovery, typed')
    await type(`oil-edit-given-${id}`, 'Typed giver')
  }
  const keptAsTyped = (id: string) => {
    expect(card(), 'nothing asked').toBeNull()
    expect([!!tid('daylist-sheet'), why(id), given(id)], 'the list kept, the editor as typed').toEqual([true, 'Recovery, typed', 'Typed giver'])
  }
  it('Delete on the approved leave beside the award: the leave deleted, the list and the editor as typed, nothing asked', async () => {
    const P = who()
    expect(setDayAward(P, SAT, 3, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award').toBeNull()
    expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside it').toBe(1)
    const id = awardsOnDay(P, SAT)[0]!.id
    await editorOpen(id, P)
    await click(document.querySelector('[data-testid^="dl-remove-"]'), 'Delete on the leave')
    keptAsTyped(id)
    expect(document.querySelector('[data-testid^="dl-remove-"]'), 'the leave deleted: its line gone from the list').toBeNull()
  })
  it('Delete on a pending bid beside the award: the bid deleted, the list and the editor as typed, nothing asked', async () => {
    const P = who()
    expect(setDayAward(P, SAT, 1, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award').toBeNull()
    expect(setCell(P, SAT, 'LL'), 'the premise: a bid beside it').toBe(true)
    const bid = recordsAt(P, SAT).find(r => r.kind === 'request')!
    const id = awardsOnDay(P, SAT)[0]!.id
    await editorOpen(id, P)
    await click(tid(`dl-clear-${bid.id}`), 'Delete on the bid')
    expect(recordsAt(P, SAT).some(r => r.kind === 'request'), 'the bid deleted').toBe(false)
    keptAsTyped(id)
  })
  it('"OK, seen" on a replaced-bid notice beside the award: the notice seen, the list and the editor as typed, nothing asked', async () => {
    const P = who()
    expect(setDayAward(P, SAT, 1, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award').toBeNull()
    expect(setCell(P, SAT, 'LL'), 'the premise: his bid').toBe(true)
    /* a medical filed over his bid replaces it and leaves him the notice; the medical then taken off, the notice stays */
    expect(writeInputs(() => { INPUTS.unshift({ iid: 'g1f5n', person: P, type: 'ATT C', date: 'Jan 03', yr: 2026, allday: true, remarks: '', mod: '2026-01-01' } as never) }), 'the premise: the medical filed').toBe(true)
    expect(writeInputs(() => { INPUTS.splice(INPUTS.findIndex(r => (r as { iid?: unknown }).iid === 'g1f5n'), 1) }), 'the premise: the medical taken off').toBe(true)
    raptorNotify()
    const notice = recordsAt(P, SAT).find(r => r.kind === 'notice')
    expect(notice, 'the premise: the notice on the day, beside the award').toBeTruthy()
    const id = awardsOnDay(P, SAT)[0]!.id
    await editorOpen(id, P)
    await click(tid(`dl-seen-${notice!.id}`), '"OK, seen"')
    expect(recordsAt(P, SAT).some(r => r.kind === 'notice'), 'the notice seen').toBe(false)
    keptAsTyped(id)
  })
  it('PIN — a day still holding two entries after the Delete: the list kept, nothing asked, as before', async () => {
    const P = who()
    expect(setDayAward(P, SAT, 1, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the first award').toBeNull()
    expect(grantTo([P], 'oil', 1, SAT, 'Standby', 'CO'), 'the premise: a second award').toBeNull()
    expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside them').toBe(1)
    const id = awardsOnDay(P, SAT)[0]!.id
    await editorOpen(id, P)
    await click(document.querySelector('[data-testid^="dl-remove-"]'), 'Delete on the leave')
    keptAsTyped(id)
  })
  it('once the list is closed by its ✕ (the editor saved first), the day opens as any day of one entry does', async () => {
    const P = who()
    expect(setDayAward(P, SAT, 3, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award').toBeNull()
    expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside it').toBe(1)
    const id = awardsOnDay(P, SAT)[0]!.id
    await editorOpen(id, P)
    await click(document.querySelector('[data-testid^="dl-remove-"]'), 'Delete on the leave')
    await click(tid(`oil-edit-save-${id}`), 'Save')
    expect(awardsOnDay(P, SAT)[0]!.reason, 'saved').toBe('Recovery, typed')
    await click(tid('daylist-close'), 'the list\'s ✕')
    expect(tid('daylist-sheet'), 'the list closed').toBeNull()
    await click(tid(`cell-${P}-${SAT}`), 'the day again')
    expect(tid('daylist-sheet'), 'a day of one entry opens its own window, never the list').toBeNull()
  })
  /* G1-fix6 item 1 — THE HOLD GOES WITH THE LIST (the sixth reads' Fable F1, Opus F2): the day emptied, the list left the
     screen but the grid kept its hold by cell, so the first entry to arrive swapped the day's own window for the list, its
     typing gone. The list now says when it leaves the screen, and the hold goes with it */
  const emptiedThenOneArrives = async (P: string) => {
    expect(recordsAt(P, SAT).length + awardsOnDay(P, SAT).length, 'the premise: the day emptied').toBe(0)
    expect(tid('daylist-sheet'), 'the premise: the list gone with the emptied day').toBeNull()
    expect(document.querySelector('.bidsheet'), 'the premise: the day\'s own window up').not.toBeNull()
    /* one entry arrives on the day (another admin's leave, or his own placed from the window now up) */
    await act(async () => { expect(placeApproved([{ personId: P, date: SAT }], 'LL').written).toBe(1); raptorNotify() })
    await settle()
  }
  it('G1-fix6 item 1 (Fable F1) — the editor drawn once and saved, the day emptied, one entry arrives: the day\'s own window stays, never the list', async () => {
    const P = who()
    expect(setDayAward(P, SAT, 1, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award').toBeNull()
    expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside it').toBe(1)
    const id = awardsOnDay(P, SAT)[0]!.id
    await editorOpen(id, P)
    await click(tid(`oil-edit-save-${id}`), 'Save')
    await click(document.querySelector('[data-testid^="dl-remove-"]'), 'Delete on the leave')
    expect(tid('daylist-sheet'), 'the premise: held — the list still up').not.toBeNull()
    await click(tid(`dl-clear-${id}`), 'Delete on the award')
    await emptiedThenOneArrives(P)
    expect(tid('daylist-sheet'), 'a day of one entry never opens the list').toBeNull()
  })
  it('G1-fix6 item 1 (Opus F2) — the editor typed, the leave deleted, the award deleted, a leave lands: the day\'s own window, never the list', async () => {
    const P = who()
    expect(setDayAward(P, SAT, 3, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award').toBeNull()
    expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside it').toBe(1)
    const id = awardsOnDay(P, SAT)[0]!.id
    await editorOpen(id, P)
    await click(document.querySelector('[data-testid^="dl-remove-"]'), 'Delete on the leave')
    keptAsTyped(id)
    await click(tid(`dl-clear-${id}`), 'Delete on the award')
    await emptiedThenOneArrives(P)
    expect(tid('daylist-sheet'), 'a day of one entry never opens the list').toBeNull()
    expect(document.querySelector('.bidsheet'), 'the day\'s own window still up').not.toBeNull()
  })
  it('PIN (G1-fix6 item 1) — a mere re-draw does not let the hold go: held at one entry, the store changes elsewhere — the list and the editor as typed', async () => {
    const P = who()
    expect(setDayAward(P, SAT, 3, { note: 'Exercise recovery', givenBy: 'OC Ops' }), 'the premise: the award').toBeNull()
    expect(placeApproved([{ personId: P, date: SAT }], 'LL').written, 'the premise: approved leave beside it').toBe(1)
    const id = awardsOnDay(P, SAT)[0]!.id
    await editorOpen(id, P)
    await click(document.querySelector('[data-testid^="dl-remove-"]'), 'Delete on the leave')
    keptAsTyped(id)
    /* another man's day changes, and the store says so again: the grid and the list draw again, the list stays mounted */
    const other = getState().people[3]!.id
    await act(async () => { expect(placeApproved([{ personId: other, date: SAT }], 'LL').written).toBe(1); raptorNotify() })
    await settle()
    await act(async () => { raptorNotify() })
    await settle()
    keptAsTyped(id)
  })
})

it('D3349 D3613 a member closing a refused bid on closed days is asked before losing the remark and till', async () => {
  const pid = PID.ranger, monday = '2026-07-20', tuesday = '2026-07-21'
  const original = document.elementFromPoint
  try {
    await app('hunter')
    await goLeaveWar()
    await doing(() => {
      expect(setCell(pid, monday, 'LL', { remarks: 'Trip' })).toBe(true)
      setBidState(pid, monday, 'refused')
      closeDates(monday, tuesday)
    })
    await doing(() => signInAs('ranger'))
    await doing(() => setPage('leavewar'))
    expect(getState().role).toBe('member')
    expect(canBidOn(pid, monday)).toBe(false)
    const saved = () => recordsAt(pid, monday)
    expect(saved()).toMatchObject([{ state: 'refused', remarks: 'Trip' }])
    const before = structuredClone(saved())
    const start = tid('cell-' + pid + '-' + monday)!
    document.elementFromPoint = () => tid('cell-' + pid + '-' + tuesday)
    await act(async () => {
      const p = { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }
      start.dispatchEvent(new PointerEvent('pointerdown', p))
      window.dispatchEvent(new PointerEvent('pointermove', { ...p, clientX: 40 }))
      window.dispatchEvent(new PointerEvent('pointerup', p))
    })
    await settle()
    document.elementFromPoint = original
    await type('sel-remarks', 'Private')
    await press(tid('sel-till'), 'till')
    await press(tid('sel-cancel'), '✕')
    expect(card()).not.toBeNull()
    expect(tid('select-sheet')).not.toBeNull()
    await press(tid('discard-stay'), 'Keep editing')
    expect(tid('sel-remarks')).toHaveProperty('value', 'Private')
    expect(tid('sel-till')).toHaveProperty('checked', false)
    await press(tid('sel-cancel'), '✕')
    await press(tid('discard-go'), 'Discard')
    expect(tid('select-sheet')).toBeNull()
    expect(saved()).toEqual(before)
  } finally {
    document.elementFromPoint = original
    await guardTeardown()
  }
})
