// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6a, PART (2) — "DISCARD WHAT YOU TYPED?" IN THE OIL TRACKER: THE AWARD EDITOR AND THE CREDIT BAR
   (chat 325; the G1-6 brief's Revision 3; its second Fable check F1, F4, F5, F6). OIL is earned leave — time off banked,
   never pay or money (his D25): every test here also proves the OIL record holds exactly what it held before — by the card,
   by Keep editing and by Discard.

   His D2176, narrowed by D3364 121 A: a click outside the award editor closes it as Cancel does, but with two of its boxes
   changed asks first; D3442 reading 7: on the credit bar the person picked counts as one box ("picked with a reason typed
   asks, picked alone closes quietly"); reading 13: the bar, with no ✕, shows the question over its right end, named
   "OIL credits · Cinch"; reading 16: the editor's card reads "OIL tracker"; D3436 152 A: a form with no ✕ asks at its top
   right corner, where a ✕ would be. Card 154 part 1: "After Discard the tap does what it would have done: that award opens".
   ONE LISTENER, ONE QUESTION (the check's F5) for whatever that click would close; a click that closes the whole tracker
   (its ✕, the scrim, the shield) is the window's to ask, once, for its whole count. The bar now folds on the let-go, not the
   touch, so a slide of the list folds nothing (his D2175's rule, now the bar's too — the builder's change, named). */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { DiscardCard } from './DiscardCard'
import { discardStanding } from './discard'
import { setRole, getState, grantTo } from '../leavewar/state/store'
import { elevenCounters } from '../leavewar/testkit'
import { OilTracker } from '../leavewar/ui/OilTracker'
import { warSheetCounts, askDiscardAt } from '../state/guard'
import './guard'
import { EventSheet } from '../leavewar/ui/EventSheet'
import { withThird } from '../test-support/msq-world'
import { notify as raptorNotify } from '../state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* three squadrons, as every guard file sets up (his D2630) — the Leave War store below is set afresh for each test */
withThird()

/* the war of 142 as the three-squadron world left it, its roster Raptor's own — never a store of its own, which the
   first notify would re-project under the test */
beforeEach(() => { elevenCounters(); setRole('admin'); raptorNotify() })
afterEach(async () => {
  await act(async () => { discardStanding()?.answer(false) })
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 99, pointerType: 'mouse', isPrimary: true }))
  cleanup()
})

const tid = (t: string) => document.querySelector<HTMLElement>(`[data-testid="${t}"]`)
const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const settle = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve() }) }
/* THE OIL RECORD — the war's whole saved state (the ledger of awards and corrections, the OIL policy, every figure) */
const oilRecord = () => JSON.stringify(getState())
async function click(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => {
    el!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'mouse', isPrimary: true }))
    el!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'mouse', isPrimary: true }))
    fireEvent.click(el!, { detail: 1 })
  })
  await settle()
}
async function type(t: string, value: string) {
  const el = tid(t)
  expect(el, `${t} is drawn`).not.toBeNull()
  await act(async () => { el!.focus(); fireEvent.change(el!, { target: { value } }) })
}

/* two awards of one man's, given by hand: his 3 Jan and his 14 Mar (picture 12a — Drifter's) */
let a3 = '', a14 = ''
let closed = 0
async function tracker() {
  expect(grantTo(['slipway'], 'oil', 1, '2026-01-03', 'Weekend recovery', '')).toBeNull()
  a3 = getState().ledger.at(-1)!.id
  expect(grantTo(['slipway'], 'oil', 2, '2026-03-14', 'Exercise recovery', 'OC Ops')).toBeNull()
  a14 = getState().ledger.at(-1)!.id
  closed = 0
  render(<><OilTracker person={null} onClose={() => { closed++ }} /><DiscardCard /></>)
  await click(tid('oil-range-first'), 'From first entry')
}
const award = (id: string) => tid(`oil-entry-${id}`)
/* the 3 Jan award's editor, its reason and given by changed — two boxes */
async function editorTwo() {
  await click(award(a3), 'the 3 Jan award')
  await type('oil-edit-reason', 'Weekend recovery (CNY)')
  await type('oil-edit-given', 'OC Ops')
}
/* BOTH OPEN AT ONCE (the check's F5: "nothing prevents it"): with an award's editor open, a man picked by the keys — Enter on
   his name, which presses nothing a click-away hears */
async function pickByKeys() {
  await act(async () => { fireEvent.keyDown(tid('oil-name-slipway')!, { key: 'Enter' }) })
  await settle()
}
/* the bar: one man picked, a reason typed — two boxes (D3442 reading 7) */
async function barTwo() {
  await click(tid('oil-name-slipway'), 'his name')
  await type('oil-reason', 'Det recovery')
}

describe('G1-6a (2) — the award editor, a click outside it (his D2176 as narrowed by D3364 121 A)', () => {
  it('two boxes, a click on another award: the card hangs from that award (12a), "OIL tracker"; the editor as typed; that award not opened', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await click(award(a14)?.querySelector('.l2') ?? null, 'the 14 Mar award')
    expect(card(), 'the card').not.toBeNull()
    expect(discardStanding()?.at, 'from the award clicked').toBe(award(a14))
    expect(cardSub()).toBe('OIL tracker')
    expect((tid('oil-edit-reason') as HTMLInputElement).value, 'the editor as typed').toBe('Weekend recovery (CNY)')
    expect(award(a3)?.classList.contains('editing'), 'still the 3 Jan editor').toBe(true)
    expect(oilRecord(), 'the OIL record as it was').toBe(before)
  })
  it('Keep editing: nothing closes, nothing opens, the caret back; the OIL record as it was', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await click(award(a14), 'the 14 Mar award')
    await click(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect(award(a3)?.classList.contains('editing')).toBe(true)
    expect(award(a14)?.classList.contains('editing')).toBe(false)
    expect(document.activeElement).toBe(tid('oil-edit-given'))
    expect(oilRecord()).toBe(before)
  })
  it('Discard: the change dropped, then the 14 Mar award opens — the click does what it does today (card 154 part 1); the OIL record as it was', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await click(award(a14), 'the 14 Mar award')
    await click(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(award(a14)?.classList.contains('editing'), 'that award opens').toBe(true)
    expect((tid('oil-edit-reason') as HTMLInputElement).value, 'on its own words').toBe('Exercise recovery')
    expect(oilRecord(), 'nothing written').toBe(before)
  })
  it('a click on bare page: the card at the editor\'s top right corner (12b) — a stand-in inside the editor, gone once answered', async () => {
    await tracker()
    await editorTwo()
    await click(document.querySelector('.oil-row td.lane'), 'bare page in the list')
    expect(card()).not.toBeNull()
    const at = discardStanding()?.at
    expect(at?.classList.contains('discard-standin'), 'a stand-in for the ✕ the editor has not').toBe(true)
    expect(at?.closest('.oil-e.editing'), 'inside the editor').toBe(award(a3))
    await click(tid('discard-stay'), 'Keep editing')
    expect(document.querySelector('.discard-standin'), 'gone once answered').toBeNull()
  })
  it('PIN — one box: a click on another award closes it and opens that one, no card (D2176)', async () => {
    await tracker()
    await click(award(a3), 'the 3 Jan award')
    await type('oil-edit-reason', 'Weekend recovery (CNY)')
    await click(award(a14), 'the 14 Mar award')
    expect(card()).toBeNull()
    expect(award(a14)?.classList.contains('editing')).toBe(true)
  })
  it('PIN — its Cancel never asks (140 A)', async () => {
    await tracker()
    await editorTwo()
    await click(tid('oil-edit-cancel'), 'Cancel')
    expect(card()).toBeNull()
    expect(award(a3)?.classList.contains('editing')).toBe(false)
  })
})

describe('G1-6a (2) — the tracker\'s own ✕ and Escape: the window\'s to ask, once, for its whole count (the first check\'s F4)', () => {
  it('the editor at two boxes, the tracker\'s ✕: one card, from the ✕, "OIL tracker"; Keep editing keeps the editor as typed', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await click(tid('oil-close'), 'the tracker\'s ✕')
    expect(document.querySelectorAll('[data-testid="discard-card"]').length).toBe(1)
    expect(discardStanding()?.at).toBe(tid('oil-close'))
    expect(cardSub()).toBe('OIL tracker')
    await click(tid('discard-stay'), 'Keep editing')
    expect(closed).toBe(0)
    expect((tid('oil-edit-reason') as HTMLInputElement).value).toBe('Weekend recovery (CNY)')
    expect(oilRecord()).toBe(before)
  })
  it('…Discard closes the tracker, once; the OIL record as it was', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await click(tid('oil-close'), 'the tracker\'s ✕')
    await click(tid('discard-go'), 'Discard')
    expect(closed).toBe(1)
    expect(oilRecord()).toBe(before)
  })
  it('Escape: the card from the ✕; the OIL record as it was', async () => {
    await tracker()
    const before = oilRecord()
    await barTwo()
    await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
    await settle()
    expect(discardStanding()?.at).toBe(tid('oil-close'))
    expect(closed).toBe(0)
    expect(oilRecord()).toBe(before)
  })
})

describe('G1-6a (2) — the credit bar (his D3442 readings 7 and 13)', () => {
  it('picked and a reason typed, a click on an award: the card from that award (11a), named in his words exactly — "OIL credits · …", the dot kept (F6)', async () => {
    await tracker()
    const before = oilRecord()
    await barTwo()
    const who = tid('oil-credit-who')!.textContent
    await click(award(a14), 'an award')
    expect(card()).not.toBeNull()
    expect(discardStanding()?.at).toBe(award(a14))
    expect(cardSub(), 'the bar\'s own words').toBe(who)
    expect(cardSub()).toMatch(/^OIL credits · /)
    expect(tid('oil-credit-panel'), 'the bar as typed').not.toBeNull()
    expect(award(a14)?.classList.contains('editing'), 'the award not opened').toBe(false)
    expect(oilRecord()).toBe(before)
  })
  it('Discard: the bar folds, then that award opens; nothing credited', async () => {
    await tracker()
    const before = oilRecord()
    await barTwo()
    await click(award(a14), 'an award')
    await click(tid('discard-go'), 'Discard')
    expect(tid('oil-credit-panel')).toBeNull()
    expect(award(a14)?.classList.contains('editing')).toBe(true)
    expect(oilRecord()).toBe(before)
  })
  it('Keep editing: the bar as typed, nothing credited', async () => {
    await tracker()
    const before = oilRecord()
    await barTwo()
    await click(award(a14), 'an award')
    await click(tid('discard-stay'), 'Keep editing')
    expect((tid('oil-reason') as HTMLInputElement).value).toBe('Det recovery')
    expect(oilRecord()).toBe(before)
  })
  it('a click on bare page: the card over the bar\'s right end (11b) — a stand-in inside the bar', async () => {
    await tracker()
    await barTwo()
    await click(document.querySelector('.oil-row td.lane'), 'bare page')
    const at = discardStanding()?.at
    expect(at?.classList.contains('discard-standin')).toBe(true)
    expect(at?.closest('[data-testid="oil-credit-panel"]')).toBe(tid('oil-credit-panel'))
  })
  it('several men picked: the bar\'s own words, "OIL credits · A, B +2"', async () => {
    await tracker()
    const names = [...document.querySelectorAll<HTMLElement>('[data-oilpick]')].slice(0, 4)
    for (const n of names) await click(n, 'a name')
    await type('oil-reason', 'Det recovery')
    const who = tid('oil-credit-who')!.textContent!
    expect(who).toMatch(/^OIL credits · .+, .+ \+2$/)
    await click(award(a14), 'an award')
    expect(cardSub()).toBe(who)
  })
  it('PIN — picked alone (one box): a click elsewhere folds it quietly (reading 7)', async () => {
    await tracker()
    await click(tid('oil-name-slipway'), 'his name')
    await click(document.querySelector('.oil-row td.lane'), 'bare page')
    expect(card()).toBeNull()
    expect(tid('oil-credit-panel')).toBeNull()
  })
  it('a slide of the list (a press, no click) folds nothing — the bar folds on the let-go now (D2175\'s rule)', async () => {
    await tracker()
    await click(tid('oil-name-slipway'), 'his name')
    const lane = document.querySelector('.oil-row td.lane')!
    await act(async () => {
      lane.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 6, pointerType: 'touch', isPrimary: true }))
      lane.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, cancelable: true, pointerId: 6, pointerType: 'touch', isPrimary: true }))
    })
    await settle()
    expect(tid('oil-credit-panel'), 'still up').not.toBeNull()
  })
  it('the ⚙ with the bar half typed asks too (a click outside the bar) — Discard folds it and opens the settings', async () => {
    await tracker()
    await barTwo()
    await click(tid('oil-settings'), 'the ⚙')
    expect(card()).not.toBeNull()
    await click(tid('discard-go'), 'Discard')
    expect(tid('oil-exp-forever'), 'the settings open').not.toBeNull()
  })
})

/* READER FINDING: COUNTS ADDED UP (his D3413 144 A — "each form is counted on its own, never added up"; the coordinator's
   relay of a blind read, 9 Dec 26). The award editor is one form; the person picked and the bar's own boxes another (his D3442
   reading 7). One box in each is two forms of one box: closed quietly, at a door as at the tracker's ✕. */
describe('G1-6a (2) — the editor and the bar counted one by one (reader finding, D3413 144 A)', () => {
  it('the editor one box, the bar one (a man picked): the tracker\'s count does not ask — a door\'s count is one', async () => {
    await tracker()
    await click(award(a3), 'the 3 Jan award')
    await type('oil-edit-reason', 'Weekend recovery (CNY)')
    await pickByKeys()
    expect(tid('oil-credit-panel')).not.toBeNull()
    /* (re-pointed at the fix round's item 6 — his D3413 144 A, each form counted on its own: a door reads the two forms
       apart, one box each, so neither asks; it read the window's one count, [1], before) */
    expect(warSheetCounts().map(c => c.boxes), 'what a door reads: two forms, neither asks').toEqual([1, 1])
    await click(tid('oil-close'), 'the tracker\'s ✕')
    expect(card(), 'closed quietly').toBeNull()
    expect(closed).toBe(1)
  })
  it('the event\'s presets opened from an event: the event\'s draft one box, the add row one — two forms of one box, closed quietly at Escape', async () => {
    let shut = 0
    render(<><EventSheet line={0} date="2026-01-05" onClose={() => { shut++ }} /><DiscardCard /></>)
    await type('event-text', 'CO visit')
    await click(tid('event-edit-types'), 'Edit presets')
    await type('evtype-add-name', 'Stand-down')
    expect(warSheetCounts().map(c => c.boxes), 'what a door reads: neither form asks').toEqual([1])
    await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
    await settle()
    expect(card(), 'closed quietly').toBeNull()
    expect(shut).toBe(1)
  })
  it('…the add row two boxes: it asks on its own', async () => {
    render(<><EventSheet line={0} date="2026-01-05" onClose={() => {}} /><DiscardCard /></>)
    await type('event-text', 'CO visit')
    await click(tid('event-edit-types'), 'Edit presets')
    await type('evtype-add-name', 'Stand-down')
    await type('evtype-add-short', 'SD')
    expect(warSheetCounts().map(c => c.boxes)).toEqual([2])
  })
  it('the editor two boxes, the bar one: the editor alone asks', async () => {
    await tracker()
    await editorTwo()
    await pickByKeys()
    /* (re-pointed at the fix round's item 6 — his D3413 144 A: the two forms apart, the editor's two and the bar's one; the
       window's one count, [2], before) */
    expect(warSheetCounts().map(c => c.boxes)).toEqual([2, 1])
  })
})

describe('G1-6a (2) — one click, one question (the second check\'s F5)', () => {
  it('the editor at two boxes and the bar half typed, a click on another award: ONE card naming both, the editor first', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await pickByKeys()
    await type('oil-reason', 'Det recovery')
    const who = tid('oil-credit-who')!.textContent
    await click(award(a14), 'the 14 Mar award')
    expect(document.querySelectorAll('[data-testid="discard-card"]').length).toBe(1)
    expect(cardSub()).toBe(`OIL tracker · ${who}`)
    await click(tid('discard-go'), 'Discard')
    expect(tid('oil-credit-panel'), 'the bar folded').toBeNull()
    expect(award(a14)?.classList.contains('editing'), 'that award opens').toBe(true)
    expect(oilRecord()).toBe(before)
  })
})

/* ================= G1-fix item 6 (chat 325's fix round): a DOOR's card names the tracker's two forms apart =================
   G1-6a's stop: at a door (a pick, the view switch, the bell, an Undo, Logout) the whole tracker was one count, named once
   "OIL tracker" — never the bar in its own words, "OIL credits · Cinch" (his D3442 reading 13), nor the two forms apart (his
   D3413 144 A: each form counted on its own). Now the window hands a door one count a form, the bar's carrying its own
   words, printed as given (the editor's still "OIL tracker", D3442 reading 16). The door's card is raised here through
   the seam every door asks by (state/guard.ts askDiscardAt — 'all', a door's forms). */
describe('G1-fix item 6 — the OIL tracker at a door: its two forms named apart (his D3442 readings 13, 16; D3413 144 A)', () => {
  const door = async () => { await act(async () => { void askDiscardAt({}, 'all', document.body)?.go }); await settle() }
  it('the bar picked and a reason typed: the door\'s card names it in its own words, "OIL credits · …", never "OIL tracker"', async () => {
    await tracker()
    const before = oilRecord()
    await barTwo()
    const who = tid('oil-credit-who')!.textContent
    await door()
    expect(cardSub(), 'the bar\'s own words').toBe(who)
    expect(cardSub()).toMatch(/^OIL credits · /)
    expect(oilRecord()).toBe(before)
  })
  it('the editor at two and the bar at two: ONE card naming both apart, the editor first — "OIL tracker · OIL credits · …"', async () => {
    await tracker()
    await editorTwo()
    await pickByKeys()
    await type('oil-reason', 'Det recovery')
    const who = tid('oil-credit-who')!.textContent
    await door()
    expect(cardSub()).toBe(`OIL tracker · ${who}`)
  })
  it('the editor at two, the bar at one: the door names the editor alone, "OIL tracker"', async () => {
    await tracker()
    await editorTwo()
    await pickByKeys()
    await door()
    expect(cardSub()).toBe('OIL tracker')
  })
  it('(pin) the editor at one, the bar at one: no card at the door', async () => {
    await tracker()
    await click(award(a3), 'the 3 Jan award')
    await type('oil-edit-reason', 'Weekend recovery (CNY)')
    await pickByKeys()
    await door()
    expect(card()).toBeNull()
  })
})
