// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6b, PART (2) — "DISCARD WHAT YOU TYPED?" AT THE TRACKER'S THREE WINDOWS (chat 323, the night of
   8 Dec 26; the brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-6-brief.md, Revision 3, and the second Fable check
   …-g1-6b-brief-fable-check.md — F1's Tracker side, F2, F7).

   His D3413 140 A: "✕ and Escape ask on every window as a tap outside does (D3613's 121), Cancel never" — and his D3613
   121 A, a tap outside a sheet that closes on it asks too. With two or more boxes changed (his D3349; one control one box,
   D3613 Q-B), the Tracker's "Edit details", "Edit poke-ball" (the event editor of Edit chart layout) and the flex settings
   ask "Discard what you typed?" at each of their ways out but Cancel: a tap on the dark surround (the flex settings' scrim),
   Escape, and the flex settings' ✕. Discard closes the window as that way does today; Keep editing leaves it as typed.

   WHERE THE CARD STANDS: "Edit details" and "Edit poke-ball" have no ✕ — his D3436 (152 A): the card "at the window's top
   right corner, where a ✕ would be"; the flex settings' card hangs from its ✕ (his D1626). Every card for a Tracker form is
   drawn on the page's body, never inside the Tracker's own page, whose stylesheet would dress its buttons as the Tracker's
   (F2): the control it hangs from is a stand-in on the body (F1) — at the window's corner, or laid over the flex ✕ — gone
   once the card is answered. jsdom lays nothing out: here where it is drawn, what it hangs from and what each answer does;
   the browser file measures the place and the button look (the check's part 5, browser case 8).

   F7: while the card stands, the Tracker's Delete and Ctrl+Z act on nothing behind it, and the flex settings' own Escape
   leaves the key to the card, whichever of the two hears it first. */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { discardStanding } from './discard'
import { escCloses } from './sheetfocus'
import { closeOpen } from '../state/guard'
import {
  $, tid, app, press, settle, typeIn, escape, doing, guardTeardown, goTracker, trkDo, ev0, C, TRK_OPENERS, chartEdit,
} from '../test-support/msq-guard-testkit'
import { topPickByKeys, keyPress } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const DEF = [7, 14, 21, 31, 60, 120]
/* the words typed, fresh in each test: the Tracker's store outlives a test, so a Save pin's words are what the next test's
   boxes open with — typing the same again would change nothing */
let n = 0
const T = { hrs: '', crew: '', text: '', ecrew: '' }
beforeEach(() => { n++; Object.assign(T, { hrs: `${n}.5 Hrs`, crew: `UP/UW ${n}`, text: `Renamed ${n}`, ecrew: `IP / UW ${n}` }) })
afterEach(async () => {
  if (C.ready && JSON.stringify(C.flexSetting()) !== JSON.stringify({ on: true, from: DEF })) await act(async () => { await C.setFlexSetting({ on: true, from: DEF }) })
  await guardTeardown()
})

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const standIns = () => document.querySelectorAll('[data-trk-askat]').length
const val = (sel: string) => ($(sel) as HTMLInputElement | null)?.value ?? null
/* a key as the browser sends it, on what holds the keys */
async function key(k: string, more: KeyboardEventInit = {}) {
  const at = (document.activeElement as HTMLElement | null) || document.body
  await act(async () => { fireEvent.keyDown(at, { key: k, ...more }) })
  await settle()
}

/* ---- the three windows, each opened by what its own control calls, two of its boxes changed ---- */
async function infoTwo() {
  await app('hunter'); await goTracker()
  await TRK_OPENERS.infoId!()
  expect($('#infoModal'), 'the premise: "Edit details" is up').not.toBeNull()
  await typeIn('#ifHrs', T.hrs)
  await typeIn('#ifCrew', T.crew)
}
async function editTwo() {
  await app('hunter'); await goTracker()
  await trkDo(() => C.openEdit(ev0()))
  expect($('#editModal'), 'the premise: "Edit poke-ball" is up').not.toBeNull()
  await typeIn('#edText', T.text)
  await typeIn('#edCrew', T.ecrew)
}
async function flexTwo() {
  await app('hunter'); await goTracker()
  await press($('#flexBtn'), 'the flex settings gear')
  expect(tid('trk-flex'), 'the premise: the flex settings are up').not.toBeNull()
  await press(tid('trk-flex-on'), 'Track flex')
  await typeIn('[data-testid="trk-flex-from-1"]', '8')
}

describe('G1-6b (2) — "Edit details" (no ✕): its surround and Escape ask at two boxes (his D3413 140 A, D3613 121 A, D3436 152 A)', () => {
  it('a tap on its dark surround — the card, the window named, hung from a stand-in on the page\'s body (F1), the card drawn on the body (F2); the window still open', async () => {
    await infoTwo()
    await press($('#infoOverlay'), 'the surround')
    expect(card(), 'the card').not.toBeNull()
    expect(cardSub(), 'the window named by its heading, its dash dropped (ruled D3442, reading 16: "ST-02 details")').toBe(`${ev0()} details`)
    const at = discardStanding()?.at
    expect(at?.parentElement, 'the stand-in on the body').toBe(document.body)
    expect(at?.getAttribute('data-trk-askat')).toBe('infoId')
    expect(card()?.parentElement, 'the card on the body, never inside #page-tracker').toBe(document.body)
    expect($('#infoModal'), 'the window still open').not.toBeNull()
  })
  it('Keep editing — the window as typed, the caret back in his box, nothing saved, the stand-in gone', async () => {
    await infoTwo()
    const before = JSON.stringify(C.infoFor(ev0()))
    await press($('#infoOverlay'), 'the surround')
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect($('#infoModal')).not.toBeNull()
    expect([val('#ifHrs'), val('#ifCrew')]).toEqual([T.hrs, T.crew])
    expect(document.activeElement, 'the caret back in Crew').toBe($('#ifCrew'))
    expect(JSON.stringify(C.infoFor(ev0())), 'nothing saved').toBe(before)
    expect(standIns(), 'the stand-in gone').toBe(0)
  })
  it('Discard — closed as the surround closes it today, nothing saved, the stand-in gone', async () => {
    await infoTwo()
    const before = JSON.stringify(C.infoFor(ev0()))
    await press($('#infoOverlay'), 'the surround')
    await press(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(C.infoId, 'closed').toBeNull()
    expect($('#infoModal')).toBeNull()
    expect(JSON.stringify(C.infoFor(ev0())), 'nothing saved').toBe(before)
    expect(standIns()).toBe(0)
  })
  it('Escape — the card at the window\'s corner (the stand-in); Keep editing keeps it; Escape again asks again; Discard closes it', async () => {
    await infoTwo()
    await escape()
    expect(card(), 'the card').not.toBeNull()
    expect(discardStanding()?.at?.getAttribute('data-trk-askat')).toBe('infoId')
    await press(tid('discard-stay'), 'Keep editing')
    expect($('#infoModal')).not.toBeNull()
    await escape()
    expect(card(), 'asked again').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(C.infoId).toBeNull()
  })
  it('Escape on the card is Keep editing — the Tracker\'s own Escape never reaches the window under it (the check\'s part 1d)', async () => {
    await infoTwo()
    await press($('#infoOverlay'), 'the surround')
    await escape()
    expect(card(), 'the card gone').toBeNull()
    expect($('#infoModal'), 'the window still open').not.toBeNull()
  })
  it('pin: Cancel with two boxes changed — closed, no card (140 A: "Cancel never")', async () => {
    await infoTwo()
    await press($('#ifCancel'), 'Cancel')
    expect(card()).toBeNull()
    expect(C.infoId).toBeNull()
  })
  it('pin: Save with two boxes changed — saved and closed, no card', async () => {
    await infoTwo()
    await press($('#ifSave'), 'Save')
    await settle()
    expect(card()).toBeNull()
    expect(C.infoId).toBeNull()
    expect(C.infoFor(ev0()).hrs, 'saved').toBe(T.hrs)
  })
  it('pin: one box changed — the surround closes it quietly, no card, nothing left on the body', async () => {
    await app('hunter'); await goTracker()
    await TRK_OPENERS.infoId!()
    await typeIn('#ifHrs', T.hrs)
    await press($('#infoOverlay'), 'the surround')
    expect(card()).toBeNull()
    expect(C.infoId).toBeNull()
    expect(standIns()).toBe(0)
  })
  it('the window closed by another road while the card stands (a door\'s closing step, the doors\' own closer) — the card dropped, the stand-in gone', async () => {
    await infoTwo()
    await press($('#infoOverlay'), 'the surround')
    expect(card()).not.toBeNull()
    await doing(() => { closeOpen([], { discard: ['trk'] }) })
    expect(C.infoId, 'the premise: closed by the doors\' closer').toBeNull()
    expect(card(), 'dropped with its form').toBeNull()
    expect(standIns()).toBe(0)
  })
  it('a door by the keys while the card stands — one card, the door\'s, naming the window; Discard goes through and closes it', async () => {
    await infoTwo()
    await press($('#infoOverlay'), 'the surround')
    await topPickByKeys('u149')
    expect(document.querySelectorAll('[data-testid="discard-card"]').length, 'one card').toBe(1)
    expect(card()?.closest('.sqm-wrap'), 'the pick\'s card').not.toBeNull()
    expect(cardSub()).toBe(`${ev0()} details`)
    expect(standIns(), 'the stand-in gone with the first card').toBe(0)
    await press(tid('discard-go'), 'Discard')
    expect(UNIT).toBe('u149')
    expect(C.infoId).toBeNull()
  })
})

describe('G1-6b (2) — "Edit poke-ball" (no ✕): its surround and Escape ask at two boxes', () => {
  it('the surround — the card "Edit poke-ball" from the stand-in; Keep editing keeps it as typed', async () => {
    await editTwo()
    await press($('#overlay'), 'the surround')
    expect(cardSub()).toBe('Edit poke-ball')
    expect(discardStanding()?.at?.getAttribute('data-trk-askat')).toBe('editId')
    expect(card()?.parentElement).toBe(document.body)
    await press(tid('discard-stay'), 'Keep editing')
    expect(C.editId).toBe(ev0())
    expect([val('#edText'), val('#edCrew')]).toEqual([T.text, T.ecrew])
  })
  it('the surround with the syllabus editor open under it — Discard runs both its closes, as today (the first check\'s F10)', async () => {
    await app('hunter'); await goTracker()
    await trkDo(() => C.openModal())
    await trkDo(() => C.openEdit(ev0()))
    await typeIn('#edText', T.text)
    await typeIn('#edCrew', T.ecrew)
    const label = C.byid[ev0()].label
    await press($('#overlay'), 'the surround')
    expect(card()).not.toBeNull()
    expect(C.sylModalOpen, 'nothing closed while it stands').toBe(true)
    await press(tid('discard-go'), 'Discard')
    expect([C.editId, C.sylModalOpen], 'both closed').toEqual([null, false])
    expect(C.byid[ev0()].label, 'nothing saved').toBe(label)
  })
  it('Escape — the card; Discard closes the editor', async () => {
    await editTwo()
    await escape()
    expect(cardSub()).toBe('Edit poke-ball')
    await press(tid('discard-go'), 'Discard')
    expect(C.editId).toBeNull()
  })
  it('pin: the syllabus editor alone — its surround closes it quietly (no poke-ball editor, nothing asks)', async () => {
    await app('hunter'); await goTracker()
    await trkDo(() => C.openModal())
    await press($('#overlay'), 'the surround')
    expect(card()).toBeNull()
    expect(C.sylModalOpen).toBe(false)
  })
  it('pin: Cancel with two boxes changed — closed, no card', async () => {
    await editTwo()
    await press($('#edCancel'), 'Cancel')
    expect(card()).toBeNull()
    expect(C.editId).toBeNull()
  })
  it('pin: Save with two boxes changed — saved and closed, no card', async () => {
    await editTwo()
    await press($('#edSave'), 'Save')
    await settle()
    expect(card()).toBeNull()
    expect(C.editId).toBeNull()
    expect(C.byid[ev0()].label, 'saved').toBe(T.text)
  })
})

describe('G1-6b (2) — the flex settings: ✕, scrim and Escape ask at two boxes', () => {
  it('its ✕ — the card hangs from a stand-in laid over that ✕, on the body (F2), named "Flex settings"; Discard closes it, nothing saved', async () => {
    await flexTwo()
    await press(tid('trk-flex-x'), 'the flex settings\' ✕')
    expect(cardSub()).toBe('Flex settings')
    const at = discardStanding()?.at
    expect(at, 'a stand-in, never the ✕ inside the Tracker\'s page').not.toBe(tid('trk-flex-x'))
    expect(at?.getAttribute('data-trk-askat')).toBe('flexWinOpen')
    expect(at?.parentElement).toBe(document.body)
    expect(card()?.parentElement).toBe(document.body)
    expect(tid('trk-flex'), 'the window still open').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(tid('trk-flex')).toBeNull()
    expect(C.flexSetting(), 'nothing saved').toEqual({ on: true, from: DEF })
    expect(standIns()).toBe(0)
  })
  it('its scrim — the card; Keep editing leaves it as typed', async () => {
    await flexTwo()
    await press(tid('trk-flex-scrim'), 'the scrim')
    expect(card()).not.toBeNull()
    expect(discardStanding()?.at?.getAttribute('data-trk-askat')).toBe('flexWinOpen')
    await press(tid('discard-stay'), 'Keep editing')
    expect(tid('trk-flex')).not.toBeNull()
    expect(val('[data-testid="trk-flex-from-1"]')).toBe('8')
  })
  it('Escape — the card; Escape on the card is Keep editing, the window under it still open (F7)', async () => {
    await flexTwo()
    await escape()
    expect(card(), 'the card').not.toBeNull()
    await escape()
    expect(card(), 'the card gone').toBeNull()
    expect(tid('trk-flex'), 'the window still open').not.toBeNull()
  })
  it('F7, the other order: an Escape-list entry open before the window, so the card\'s Escape is heard first — the window still open', async () => {
    await app('hunter'); await goTracker()
    const other = document.createElement('div'); document.body.appendChild(other)
    const off = escCloses(() => other, () => {})
    try {
      await press($('#flexBtn'), 'the flex settings gear')
      await press(tid('trk-flex-on'), 'Track flex')
      await typeIn('[data-testid="trk-flex-from-1"]', '8')
      await press(tid('trk-flex-x'), 'the ✕')
      expect(card()).not.toBeNull()
      await escape()
      expect(card(), 'the card gone').toBeNull()
      expect(tid('trk-flex'), 'the window still open').not.toBeNull()
    } finally { off(); other.remove() }
  })
  it('pin: Cancel with two boxes changed — closed, no card', async () => {
    await flexTwo()
    await press(tid('trk-flex-cancel'), 'Cancel')
    expect(card()).toBeNull()
    expect(tid('trk-flex')).toBeNull()
  })
  it('pin: Save with two boxes changed — saved and closed, no card', async () => {
    await flexTwo()
    await press(tid('trk-flex-save'), 'Save')
    await settle()
    expect(card()).toBeNull()
    expect(tid('trk-flex')).toBeNull()
    expect(C.flexSetting(), 'saved').toEqual({ on: false, from: [8, 14, 21, 31, 60, 120] })
  })
  it('pin: a member\'s window is read only, holding no box — its ✕ closes it quietly', async () => {
    await app('ranger'); await goTracker()
    await press($('#flexBtn'), 'the flex settings gear')
    await press(tid('trk-flex-x'), 'the ✕')
    expect(card()).toBeNull()
    expect(tid('trk-flex')).toBeNull()
  })
})

describe('G1-6b (2) — F7: under the card the Tracker\'s Delete and Ctrl+Z act on nothing behind it', () => {
  it('Edit chart layout, every ball selected, the flex settings\' card up — Delete raises no "Delete these … events?" behind it, nothing deleted', async () => {
    await app('hunter'); await goTracker()
    await trkDo(() => { if (!C.arrangeMode) C.toggleArrange() })
    await trkDo(() => C.selectAllClick())
    const n = C.SYL.length
    await press($('#flexBtn'), 'the flex settings gear')
    await press(tid('trk-flex-on'), 'Track flex')
    await typeIn('[data-testid="trk-flex-from-1"]', '8')
    await press(tid('trk-flex-x'), 'the ✕')
    expect(card()).not.toBeNull()
    expect(document.activeElement, 'the keys on Keep editing').toBe(tid('discard-stay'))
    await key('Delete')
    expect(C.dlg, 'no question behind the card').toBeFalsy()
    expect(C.SYL.length, 'nothing deleted').toBe(n)
    expect(card(), 'the card still up').not.toBeNull()
  })
  it('a chart step made, then "Edit poke-ball" with two boxes and its card up — Ctrl+Z undoes nothing behind it', async () => {
    await app('hunter'); await goTracker()
    await chartEdit()
    const n = C.SYL.length
    expect(C.canUndo(), 'the premise: a step to undo').toBe(true)
    await trkDo(() => C.openEdit(ev0()))
    await typeIn('#edText', T.text)
    await typeIn('#edCrew', T.ecrew)
    await escape()
    expect(card()).not.toBeNull()
    await key('z', { ctrlKey: true })
    await settle()
    expect(C.SYL.length, 'no step undone').toBe(n)
    expect(C.canUndo()).toBe(true)
    await press(tid('discard-go'), 'Discard')
  })
})

/* THE FIX ROUND'S ITEM 1 (chat 325 — Astra's finding 1, P1): the Tracker's Ctrl+Z and Delete stood aside only under a card
   the Tracker itself asked (core.js `discardAsking`), so under a DOOR's card — a squadron picked, Logout — the keys reached
   the chart behind the question: a chart step undone, a "Delete these … events?" raised behind it. Now both stand aside
   under any "Discard what you typed?" card, whichever press asked it (the app tells the Tracker across its bridge, role.js),
   and work as before once it is answered. */
describe('G1-fix item 1 — under a DOOR\'s card the Tracker\'s Ctrl+Z and Delete act on nothing behind it', () => {
  async function pokeTwoAfterEdit() {
    await app('hunter'); await goTracker()
    await chartEdit()
    expect(C.canUndo(), 'the premise: a step to undo').toBe(true)
    const n = C.SYL.length
    await trkDo(() => C.openEdit(ev0()))
    await typeIn('#edText', T.text)
    await typeIn('#edCrew', T.ecrew)
    return n
  }
  it('a chart step made, "Edit poke-ball" at two boxes, 149 picked by the keys: Ctrl+Z undoes nothing behind the card', async () => {
    const n = await pokeTwoAfterEdit()
    await topPickByKeys('u149')
    expect(card(), 'the door\'s card').not.toBeNull()
    expect(document.activeElement, 'the keys on Keep editing').toBe(tid('discard-stay'))
    await key('z', { ctrlKey: true })
    expect(C.SYL.length, 'no step undone').toBe(n)
    expect(C.canUndo()).toBe(true)
    expect(card(), 'the card still up').not.toBeNull()
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
  })
  it('the same at Logout\'s card', async () => {
    const n = await pokeTwoAfterEdit()
    await keyPress($('#logout'), 'Logout, by the keys')
    expect(card(), 'Logout\'s card').not.toBeNull()
    await key('z', { ctrlKey: true })
    expect(C.SYL.length, 'no step undone').toBe(n)
    expect(C.canUndo()).toBe(true)
    await press(tid('discard-stay'), 'Keep editing')
  })
  it('Edit chart layout, every ball selected, the flex settings at two boxes, 149 picked by the keys: Delete raises nothing behind the card, nothing deleted', async () => {
    await app('hunter'); await goTracker()
    await trkDo(() => { if (!C.arrangeMode) C.toggleArrange() })
    await trkDo(() => C.selectAllClick())
    const n = C.SYL.length
    await press($('#flexBtn'), 'the flex settings gear')
    await press(tid('trk-flex-on'), 'Track flex')
    await typeIn('[data-testid="trk-flex-from-1"]', '8')
    await topPickByKeys('u149')
    expect(card(), 'the door\'s card').not.toBeNull()
    await key('Delete')
    expect(C.dlg, 'no question behind the card').toBeFalsy()
    expect(C.SYL.length, 'nothing deleted').toBe(n)
    expect(card(), 'the card still up').not.toBeNull()
  })
  it('(pin) once the door\'s card is answered Keep editing and the editor closed, Ctrl+Z on the chart works as before', async () => {
    const n = await pokeTwoAfterEdit()
    await topPickByKeys('u149')
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    await trkDo(() => C.closeEdit())
    await act(async () => { fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true }) })
    await settle()
    expect(C.SYL.length, 'the step undone: the event added is gone').toBe(n - 1)
  })
})

/* THE FIX ROUND'S ITEM 5 (chat 325 — Astra's first-run claim): the Tracker's Export window — "Charts", "Students & courses"
   and the syllabi ticked (one control however many ticks it holds, his D3613 Q-B) — was never counted, so a pick closed it
   with both choices changed and nothing asked (his D3349: two boxes changed are never lost silently; D3613: every window
   with boxes he fills). Now it counts as the Tracker's other three forms do, across the same bridge. */
describe('G1-fix item 5 — the Tracker\'s Export window at a door (his D3349, D3613)', () => {
  async function exportTwo() {
    await app('hunter'); await goTracker()
    await act(async () => { await C.openCopy() })
    await settle()
    expect($('#copyModal'), 'the premise: Export is up').not.toBeNull()
    await press($('#copyCharts'), 'Charts')
    await press($('#copyStudents'), 'Students & courses')
    expect([C.copyOpts.charts, C.copyOpts.students], 'the premise: both changed').toEqual([false, true])
  }
  it('"Charts" and "Students & courses" both changed, 149 picked: the card names "Export"; still 142, both as ticked', async () => {
    await exportTwo()
    await topPickByKeys('u149')
    expect(cardSub()).toBe('Export')
    expect(UNIT).toBe('u142')
    expect([C.copyOpen, C.copyOpts.charts, C.copyOpts.students]).toEqual([true, false, true])
  })
  it('Keep editing: Export still up, as ticked; Discard: 149 entered, Export closed', async () => {
    await exportTwo()
    await topPickByKeys('u149')
    await press(tid('discard-stay'), 'Keep editing')
    expect([UNIT, C.copyOpen, C.copyOpts.students]).toEqual(['u142', true, true])
    await topPickByKeys('u149')
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([UNIT, C.copyOpen]).toEqual(['u149', false])
  })
  it('(pin) one box changed (Students & courses alone): the pick goes on quietly, Export closed', async () => {
    await app('hunter'); await goTracker()
    await act(async () => { await C.openCopy() })
    await settle()
    await press($('#copyStudents'), 'Students & courses')
    await topPickByKeys('u149')
    expect(card()).toBeNull()
    expect([UNIT, C.copyOpen]).toEqual(['u149', false])
  })
})

/* EVERY WAY OUT OF A FORM BUT ITS OWN CANCEL AND SAVE ASKS (his D3349, D3613, D3413 140 A; the read of 23 Dec 26, F1 and F2): Export's Escape
   and shade closed it unasked, and the row edited in Show All, which no question knew of, was thrown away by every way out */
describe('the ways out of Export and of a row edited in Show All', () => {
  const exportTwo = async () => {
    await app('hunter'); await goTracker(); await TRK_OPENERS.copyOpen!()
    await press($('#copyStudents')); await press($('#copyCharts'))
    expect(['#copyCharts', '#copyStudents'].map(s => ($(s) as HTMLInputElement).checked), 'the premise').toEqual([false, true])
  }
  const boxes = () => [...document.querySelectorAll<HTMLInputElement>('.saedit input')]
  const rowTwo = async () => {
    await app('hunter'); await goTracker(); await TRK_OPENERS.showAllOpen!()
    await press($('.sarow .sedit'), 'Edit')
    for (const i of [0, 1]) await act(async () => { boxes()[i]!.focus(); fireEvent.input(boxes()[i]!, { target: { value: T.hrs + i } }) })
    await settle()
  }
  const typed = () => boxes().slice(0, 2).map(b => b.value)
  const answer = (t: string) => press([...card()!.querySelectorAll('button')].find(b => b.textContent === t)!, t)
  it.each([['Escape', escape], ['its shade', () => press($('#copyOverlay'))]] as const)('Export, two boxes changed, %s: asked; Keep editing keeps them, Discard closes it', async (_n, out) => {
    await exportTwo(); await out()
    expect([!!card(), cardSub()?.includes('Export'), !!$('#copyModal')]).toEqual([true, true, true])
    await answer('Keep editing')
    expect([!!card(), ($('#copyStudents') as HTMLInputElement).checked]).toEqual([false, true])
    await out(); await answer('Discard')
    expect([!!card(), !!$('#copyModal'), standIns()]).toEqual([false, false, 0])
  })
  it.each([['one of the two put back, Escape', async () => { await press($('#copyCharts')); await escape() }], ['its own Cancel', () => press($('#copyCancel'))]] as const)('Export, %s: closed unasked', async (_n, out) => {
    await exportTwo(); await out()
    expect([!!card(), !!$('#copyModal')]).toEqual([false, false])
  })
  const another = () => press([...document.querySelectorAll('.sarow .sedit')][1]!, 'another row\'s Edit')
  /* [the way out, what it leaves once he says Discard: the list, a row being edited] */
  it.each<[string, () => Promise<unknown>, boolean, boolean]>([
    ['Escape', escape, true, false], ['Close', () => press($('#saClose')), false, false],
    ['the shade', () => press($('#saOverlay')), false, false], ['another row\'s Edit', another, true, true],
  ])('a row edited in Show All, two boxes changed, %s: asked, the event named; Keep editing keeps the words, Discard goes on', async (_n, out, list, row) => {
    await rowTwo(); await out()
    expect([!!card(), / details/.test(cardSub() ?? ''), typed()]).toEqual([true, true, [T.hrs + 0, T.hrs + 1]])
    await answer('Keep editing')
    expect([!!card(), typed()]).toEqual([false, [T.hrs + 0, T.hrs + 1]])
    await out(); await answer('Discard')
    expect([!!card(), !!$('#showAllPanel'), !!boxes().length, typed().includes(T.hrs + 0)]).toEqual([false, list, row, false])
  })
  it('its own Cancel never asks, nor does Save; one box changed closes unasked; closed with a row open, the list opens with none', async () => {
    const act1 = (t: string) => press([...document.querySelectorAll('.saedit-btns button')].find(b => b.textContent === t)!, t)
    await rowTwo(); await act1('Cancel')
    expect([!!card(), boxes().length]).toEqual([false, 0])
    await press($('.sarow .sedit'), 'Edit'); await act(async () => { fireEvent.input(boxes()[0]!, { target: { value: T.text } }) }); await settle()
    await press($('#saClose'))
    expect([!!card(), !!$('#showAllPanel')]).toEqual([false, false])
    await TRK_OPENERS.showAllOpen!()
    expect(boxes().length).toBe(0)
  })
  it('a squadron picked with the row half edited: asked, as for every form', async () => {
    await rowTwo(); await topPickByKeys('u149')
    expect([!!card(), / details/.test(cardSub() ?? ''), UNIT]).toEqual([true, true, 'u142'])
  })
})
