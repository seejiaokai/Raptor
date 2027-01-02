// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6a, PART (2) — "DISCARD WHAT YOU TYPED?" IN THE OIL TRACKER: THE AWARD EDITOR AND THE CREDIT BAR
   (chat 325; the G1-6 brief's Revision 3; its second Fable check F1, F4, F5, F6). OIL is earned leave — time off banked,
   never pay or money (his D25): every test here also proves the OIL record holds exactly what it held before — by the card,
   by Keep editing and by Discard.

   His D2176, narrowed by D3613 121 A: a click outside the award editor closes it as Cancel does, but with two of its boxes
   changed asks first; D3442 reading 7: on the credit bar the person picked counts as one box ("picked with a reason typed
   asks, picked alone closes quietly"); reading 13: the bar, with no ✕, shows the question over its right end, named
   "OIL credits · Cinch"; reading 16: the editor's card reads "OIL tracker"; D3436 152 A: a form with no ✕ asks at its top
   right corner, where a ✕ would be. Card 154 part 1: "After Discard the tap does what it would have done: that award opens".
   ONE LISTENER, ONE QUESTION (the check's F5) for whatever that click would close; a click that closes the whole tracker
   (its ✕, the scrim, the shield) is the window's to ask, once, for its whole count. The bar now folds on the let-go, not the
   touch, so a slide of the list folds nothing (his D2176's rule, of the award editor, carried to the bar — the builder's
   change and the builder's reading, named, not his words — READING D2176). */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { DiscardCard } from './DiscardCard'
import { discardStanding } from './discard'
import { resetAnswerTwin } from './AskCard'
import { setRole, getState, grantTo, removeLedgerEntry } from '../leavewar/state/store'
import { elevenCounters } from '../leavewar/testkit'
import { OilTracker } from '../leavewar/ui/OilTracker'
import { warSheetCounts, askDiscardAt } from '../state/guard'
import './guard'
import { EventSheet } from '../leavewar/ui/EventSheet'
import { withThird } from '../test-support/msq-world'
import { placeOn } from '../test-support/pressplace'
import { notify as raptorNotify } from '../state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* three squadrons, as every guard file sets up (his D2630) — the Leave War store below is set afresh for each test */
withThird()

/* the war of 142 as the three-squadron world left it, its roster Raptor's own — never a store of its own, which the
   first notify would re-project under the test */
beforeEach(() => { elevenCounters(); setRole('admin'); raptorNotify() })
afterEach(async () => {
  await act(async () => { discardStanding()?.answer(false) })
  /* (an answer's eater ended, so no test's first press is eaten by the answer the test before ended on — G1-fix3 item 5) */
  resetAnswerTwin()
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
    el!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'mouse', isPrimary: true, ...placeOn(el!) }))
    el!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'mouse', isPrimary: true, ...placeOn(el!) }))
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

describe('G1-6a (2) — the award editor, a click outside it (his D2176 as narrowed by D3613 121 A)', () => {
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
  it('a slide of the list (a press, no click) folds nothing — the bar folds on the let-go now (D2176\'s rule carried to the bar — the builder\'s reading)', async () => {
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
  it('the event\'s presets opened from an event: the event\'s draft one box, the add row one: Escape asks for the event alone (his D4992; it closed quietly before)', async () => {
    let shut = 0
    render(<><EventSheet line={0} date="2026-01-05" onClose={() => { shut++ }} /><DiscardCard /></>)
    await type('event-text', 'CO visit')
    await click(tid('event-edit-types'), 'Edit presets')
    await type('evtype-add-name', 'Stand-down')
    expect(warSheetCounts().map(c => [!!c.always, c.boxes]), 'what a door reads: the event asks, the add row\'s one box does not').toEqual([[true, 0], [false, 1]])
    await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) })
    await settle()
    expect(card()?.querySelector('.askcard-sub')?.textContent, 'the event alone').toBe('New Leave War event, 5 Jan')
    expect(shut).toBe(0)
  })
  it('…the add row two boxes: it asks on its own', async () => {
    render(<><EventSheet line={0} date="2026-01-05" onClose={() => {}} /><DiscardCard /></>)
    await type('event-text', 'CO visit')
    await click(tid('event-edit-types'), 'Edit presets')
    await type('evtype-add-name', 'Stand-down')
    await type('evtype-add-short', 'SD')
    /* (the two forms read apart since D4992: the event, a yes or no, then the add row's own count; one number for both before) */
    expect(warSheetCounts().map(c => [!!c.always, c.boxes]), 'the event asks; the add row asks by its two').toEqual([[true, 0], [false, 2]])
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

/* ================= G1-fix2 (chat 325's second fix round) — the second blind reads' OIL findings =================
   A man's name pressed, by the mouse, the keys or a drag: the names of the OIL tracker are ITS LIST, never a way out of the
   credit bar. Adding or removing a man keeps everything typed in the bar (Fable F1, Astra 1 — the bar was rebuilt for each
   pick, its amount, date, reason and given-by gone with nothing asked). */
const nameOf = (id: string) => tid(`oil-name-${id}`)
const otherName = () => [...document.querySelectorAll<HTMLElement>('[data-oilpick]')].find(n => n.getAttribute('data-testid') !== 'oil-name-slipway')!
/** the bar's whole draft as typed: amount, sign, date, reason, given by */
const barDraft = () => ['oil-amt', 'oil-reason', 'oil-given'].map(t => (tid(t) as HTMLInputElement | null)?.value ?? null)
  .concat([tid('oil-sign')?.getAttribute('aria-pressed') ?? null, tid('oil-date')?.textContent ?? null])
/** the bar typed in full — a man picked, the amount 2, subtracting, a reason and a given-by */
async function barTyped() {
  await click(nameOf('slipway'), 'his name')
  await type('oil-amt', '2')
  await click(tid('oil-sign'), '+ / −')
  await type('oil-reason', 'Det recovery')
  await type('oil-given', 'OC Ops')
}
/** a mouse drag down the names, from one row to another — the grid's own gesture (select.ts wireRowSelect), its hit-test
 *  scripted (jsdom has no layout), then the trailing click the release leaves on the name, which the drag swallows */
async function dragNames(from: string, to: string) {
  const rowOf = (id: string) => document.querySelector<HTMLElement>(`[data-oilrow="${id}"]`)!
  const origEFP = document.elementFromPoint
  let over: Element = rowOf(from)
  document.elementFromPoint = () => over
  const ptr = (type: string, target: EventTarget, init: PointerEventInit) =>
    act(async () => { target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, ...init })) })
  try {
    await ptr('pointerdown', nameOf(from)!, { pointerType: 'mouse', button: 0, clientX: 10, clientY: 10, pointerId: 1, isPrimary: true })
    over = rowOf(to)
    await ptr('pointermove', window, { pointerType: 'mouse', clientX: 10, clientY: 90, pointerId: 1, isPrimary: true })
    /* the let-go and its click in one go, as a browser sends them — the drag's swallow lasts until the next turn */
    await act(async () => {
      window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerType: 'mouse', clientX: 10, clientY: 90, pointerId: 1, button: 0, isPrimary: true }))
      fireEvent.click(nameOf(to)!, { detail: 1 })
    })
  } finally { document.elementFromPoint = origEFP }
  await settle()
  /* (the drag's one-shot swallow is retired by a zero-delay timer: drained, so it never eats the next click) */
  await act(async () => { await new Promise(r => setTimeout(r, 0)) })
}

describe('G1-fix2 item 2 (a) — another man added or removed keeps the bar as typed (Fable F1, Astra 1)', () => {
  it('a second man\'s name clicked: no card, the amount, sign, date, reason and given-by kept; the bar names both; nothing credited', async () => {
    await tracker()
    const before = oilRecord()
    await barTyped()
    const draft = barDraft()
    expect(draft.slice(0, 3), 'the premise: typed').toEqual(['2', 'Det recovery', 'OC Ops'])
    const other = otherName()
    await click(other, 'another man\'s name')
    expect(card(), 'nothing is asked — nothing is lost').toBeNull()
    expect(barDraft(), 'the draft kept').toEqual(draft)
    expect(tid('oil-credit-who')!.textContent!.split(',')).toHaveLength(2)
    expect(oilRecord()).toBe(before)
  })
  it('…and that man taken off again (his name clicked again): the draft still kept, the bar back to one', async () => {
    await tracker()
    await barTyped()
    const draft = barDraft()
    const other = otherName()
    await click(other, 'another man\'s name')
    await click(other, 'his name again, taken off')
    expect(card()).toBeNull()
    expect(barDraft()).toEqual(draft)
    expect(tid('oil-credit-who')!.textContent!.split(',')).toHaveLength(1)
  })
  it('by the keys — Enter on another man\'s name: the draft kept', async () => {
    await tracker()
    await barTyped()
    const draft = barDraft()
    await act(async () => { otherName().focus(); fireEvent.keyDown(otherName(), { key: 'Enter' }) })
    await settle()
    expect(card()).toBeNull()
    expect(barDraft()).toEqual(draft)
    expect(tid('oil-credit-who')!.textContent!.split(',')).toHaveLength(2)
  })
  it('by a drag down the names: the draft kept, the men dragged over added', async () => {
    await tracker()
    await barTyped()
    const draft = barDraft()
    const ids = [...document.querySelectorAll<HTMLElement>('[data-oilrow]')].map(r => r.getAttribute('data-oilrow')!).filter(id => id !== 'slipway')
    await dragNames(ids[0]!, ids[2]!)
    expect(card()).toBeNull()
    expect(barDraft()).toEqual(draft)
    expect(tid('oil-credit-who')!.textContent).toMatch(/\+2$|, .+, /)
  })
})

/* (b) THE LAST MAN'S OWN NAME PRESSED AGAIN FOLDS THE BAR — so with two boxes it asks, the card under the name, as an Admin
   row's own name pressed again does (his D3492 card 160 A). THE COORDINATOR'S READING, by analogy with D3492 — to be put to
   him: no ruling names the credit bar's name. Picked alone, nothing typed: one box, folds quietly (D3442 reading 7). */
describe('G1-fix2 item 2 (b) — the last picked man\'s own name pressed again (the coordinator\'s reading, by analogy with D3492 160 A)', () => {
  it('picked and a reason typed (two boxes), his own name clicked again: the card under his name, the bar as typed', async () => {
    await tracker()
    const before = oilRecord()
    await barTwo()
    await click(nameOf('slipway'), 'his own name again')
    expect(card(), 'it asks').not.toBeNull()
    expect(discardStanding()?.at, 'under his name').toBe(nameOf('slipway'))
    expect(cardSub()).toMatch(/^OIL credits · /)
    expect((tid('oil-reason') as HTMLInputElement).value, 'the bar as typed').toBe('Det recovery')
    expect(nameOf('slipway')!.getAttribute('aria-pressed'), 'still picked').toBe('true')
    expect(oilRecord()).toBe(before)
  })
  it('Keep editing: still picked, the bar as typed', async () => {
    await tracker()
    await barTwo()
    await click(nameOf('slipway'), 'his own name again')
    await click(tid('discard-stay'), 'Keep editing')
    expect(nameOf('slipway')!.getAttribute('aria-pressed')).toBe('true')
    expect((tid('oil-reason') as HTMLInputElement).value).toBe('Det recovery')
  })
  it('Discard: the bar folds — he is not picked again; nothing credited', async () => {
    await tracker()
    const before = oilRecord()
    await barTwo()
    await click(nameOf('slipway'), 'his own name again')
    await click(tid('discard-go'), 'Discard')
    expect(tid('oil-credit-panel'), 'folded').toBeNull()
    expect(nameOf('slipway')!.getAttribute('aria-pressed'), 'not picked').toBe('false')
    expect(oilRecord()).toBe(before)
  })
  it('by the keys — Enter on his own name: the same card under his name', async () => {
    await tracker()
    await barTwo()
    await act(async () => { nameOf('slipway')!.focus(); fireEvent.keyDown(nameOf('slipway')!, { key: 'Enter' }) })
    await settle()
    expect(card()).not.toBeNull()
    expect(discardStanding()?.at).toBe(nameOf('slipway'))
    expect(tid('oil-credit-panel')).not.toBeNull()
  })
  it('PIN — picked alone, nothing typed (one box): his name again folds it quietly', async () => {
    await tracker()
    await click(nameOf('slipway'), 'his name')
    await click(nameOf('slipway'), 'his name again')
    expect(card()).toBeNull()
    expect(tid('oil-credit-panel')).toBeNull()
    expect(nameOf('slipway')!.getAttribute('aria-pressed')).toBe('false')
  })
  it('two men picked and a reason typed, one taken off: no card, the bar stays for the other, as typed (the other man\'s own name, one of two)', async () => {
    await tracker()
    await barTwo()
    await click(otherName(), 'another man\'s name')
    await click(nameOf('slipway'), 'his own name again, one of two')
    expect(card()).toBeNull()
    expect((tid('oil-reason') as HTMLInputElement).value).toBe('Det recovery')
  })
})

/* ITEM 3 — ENTER ON ANOTHER AWARD OR CORRECTION (Astra 2): the award and correction entries' keys opened the entry pressed
   by calling its opening straight, never a click the click-away hears — so an edited award was replaced with nothing asked.
   One guarded opening path for the mouse and the keys: Enter presses the entry as a click does. Keep editing keeps the
   editor as typed; Discard opens the entry pressed, once, only if it still exists; the ledger unchanged either way. */
const enter = async (el: HTMLElement | null, what: string) => {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { el!.focus(); fireEvent.keyDown(el!, { key: 'Enter' }) })
  await settle()
}
let corr = ''
async function withCorrection() {
  expect(grantTo(['slipway'], 'oil', -0.5, '2026-02-01', 'Double entry', '')).toBeNull()
  corr = getState().ledger.at(-1)!.id
}
describe('G1-fix2 item 3 — Enter on another award or correction asks as a click does (Astra 2)', () => {
  it('the 3 Jan editor at two boxes, Enter on the 14 Mar award: the card from that award; the editor as typed; the ledger as it was', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    expect(warSheetCounts().map(c => c.boxes)).toContain(2)
    await enter(award(a14), 'the 14 Mar award')
    expect(card(), 'it asks').not.toBeNull()
    expect(discardStanding()?.at).toBe(award(a14))
    expect(award(a3)?.classList.contains('editing'), 'still the 3 Jan editor').toBe(true)
    expect((tid('oil-edit-reason') as HTMLInputElement).value).toBe('Weekend recovery (CNY)')
    expect(oilRecord()).toBe(before)
  })
  it('Keep editing: the editor as typed, the 14 Mar award not opened', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await enter(award(a14), 'the 14 Mar award')
    await click(tid('discard-stay'), 'Keep editing')
    expect(award(a3)?.classList.contains('editing')).toBe(true)
    expect((tid('oil-edit-given') as HTMLInputElement).value).toBe('OC Ops')
    expect(award(a14)?.classList.contains('editing')).toBe(false)
    expect(oilRecord()).toBe(before)
  })
  it('Discard: the 14 Mar award opens, once; the ledger as it was', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await enter(award(a14), 'the 14 Mar award')
    await click(tid('discard-go'), 'Discard')
    expect(card()).toBeNull()
    expect(award(a14)?.classList.contains('editing'), 'that award opens').toBe(true)
    expect(document.querySelectorAll('.oil-e.editing').length, 'one editor').toBe(1)
    expect(oilRecord()).toBe(before)
  })
  it('Discard, the award pressed gone meanwhile: nothing opens, nothing thrown', async () => {
    await tracker()
    await editorTwo()
    await enter(award(a14), 'the 14 Mar award')
    expect(card()).not.toBeNull()
    await act(async () => { expect(removeLedgerEntry(a14), 'the premise: the award deleted meanwhile').toBe(true) })
    await settle()
    const before = oilRecord()
    await click(tid('discard-go'), 'Discard')
    expect(document.querySelectorAll('.oil-e.editing').length, 'nothing open').toBe(0)
    expect(oilRecord()).toBe(before)
  })
  it('Enter on a correction, the award editor at two: the card; Discard opens the correction', async () => {
    await withCorrection()
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await enter(award(corr), 'the correction')
    expect(card(), 'it asks').not.toBeNull()
    expect(award(a3)?.classList.contains('editing')).toBe(true)
    await click(tid('discard-go'), 'Discard')
    expect(award(corr)?.classList.contains('editing'), 'the correction opens').toBe(true)
    expect(oilRecord()).toBe(before)
  })
  it('the correction\'s editor at two, Enter on an award: the card; the correction as typed', async () => {
    await withCorrection()
    await tracker()
    const before = oilRecord()
    await click(award(corr), 'the correction')
    await type('oil-edit-amt', '1')
    await type('oil-edit-reason', 'Double entry, fixed')
    await enter(award(a14), 'the 14 Mar award')
    expect(card(), 'it asks').not.toBeNull()
    expect((tid('oil-edit-reason') as HTMLInputElement).value).toBe('Double entry, fixed')
    expect(oilRecord()).toBe(before)
  })
  it('PIN — one box: Enter on another award closes the editor and opens that one, no card', async () => {
    await tracker()
    await click(award(a3), 'the 3 Jan award')
    await type('oil-edit-reason', 'Weekend recovery (CNY)')
    await enter(award(a14), 'the 14 Mar award')
    expect(card()).toBeNull()
    expect(award(a14)?.classList.contains('editing')).toBe(true)
    expect(award(a3)?.classList.contains('editing')).toBe(false)
  })
  it('PIN — nothing open: Enter on an award opens it', async () => {
    await tracker()
    await enter(award(a14), 'the 14 Mar award')
    expect(award(a14)?.classList.contains('editing')).toBe(true)
  })
})

/* ITEM 4 — AFTER DISCARD THE HELD CLICK ON AN ICON (Opus F1 — its proof, proof-oil-svg.test.tsx, taken in): a mouse's click
   on the gear lands on its drawn icon (an <svg>), which has no click() of its own — the press again after Discard threw, the
   settings never opened. Card 154 part 1: "After Discard the tap does what it would have done". */
describe('G1-fix2 item 4 — after Discard the held click on an icon does what it would have done (Opus F1)', () => {
  const settingsOpen = () => /settings/.test(document.querySelector('[data-testid="oil-sheet"] .bidsheet-hd .dt')?.textContent ?? '')
  it('the editor at two, a click on the gear\'s drawn icon, Discard: the settings open, nothing thrown; the ledger as it was', async () => {
    const errors: unknown[] = []
    const onRej = (e: unknown) => { errors.push(e) }
    process.on('unhandledRejection', onRej)
    try {
      await tracker()
      const before = oilRecord()
      await editorTwo()
      const svg = tid('oil-settings')?.querySelector('svg') ?? null
      expect(svg, 'the premise: the gear draws an icon').not.toBeNull()
      await click(svg, 'the gear\'s icon')
      expect(card(), 'the premise: it asks').not.toBeNull()
      await click(tid('discard-go'), 'Discard')
      await settle()
      expect(errors.map(String), 'nothing thrown by the press again').toEqual([])
      expect(settingsOpen(), 'the settings opened').toBe(true)
      expect(oilRecord()).toBe(before)
    } finally { process.off('unhandledRejection', onRej) }
  })
  it('the bar at two, a click on the Range button\'s drawn calendar, Discard: the bar folds, the range picker opens', async () => {
    await tracker()
    await barTwo()
    const svg = tid('oil-range-pick')?.querySelector('svg') ?? null
    expect(svg, 'the premise: the Range button draws an icon').not.toBeNull()
    await click(svg, 'the calendar icon')
    expect(card()).not.toBeNull()
    await click(tid('discard-go'), 'Discard')
    expect(tid('oil-credit-panel')).toBeNull()
    expect(document.querySelector('.oil-pickrow'), 'the range picker open').not.toBeNull()
  })
  it('PIN — the click on the gear button itself: the settings open after Discard, as before', async () => {
    await tracker()
    await editorTwo()
    await click(tid('oil-settings'), 'the gear')
    await click(tid('discard-go'), 'Discard')
    expect(settingsOpen()).toBe(true)
  })
})

/* ITEM 5 — A DRAG'S TRAILING CLICK (Fable F3 — its proof's swallow, now the real drag): a drag across the names leaves a
   click on the name it ends on, which the drag swallows on the document. The tracker's click-away was on the document too,
   added first, so it heard that click before the drag's swallow: it asked, and Discard then pressed the name again — taking
   off the man the drag had just picked. The click-away now listens on its own window: the drag's swallow, on the document,
   is heard first. (Its press and let-go stay on the document — they only note where a press began.) */
describe('G1-fix2 item 5 — a drag\'s trailing click is the drag\'s, never asked about (Fable F3)', () => {
  it('the editor at two, a drag down the names: no card, the men picked stay picked, the editor as typed; the ledger as it was', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    const ids = [...document.querySelectorAll<HTMLElement>('[data-oilrow]')].map(r => r.getAttribute('data-oilrow')!).filter(id => id !== 'slipway')
    await dragNames(ids[0]!, ids[2]!)
    expect(card(), 'the drag\'s own click asks nothing').toBeNull()
    for (const id of ids.slice(0, 3)) expect(nameOf(id)!.getAttribute('aria-pressed'), `${id} picked`).toBe('true')
    expect((tid('oil-edit-reason') as HTMLInputElement | null)?.value, 'the editor as typed').toBe('Weekend recovery (CNY)')
    expect(oilRecord()).toBe(before)
  })
  it('PIN — a plain click on a name, the editor at two: it still asks (the click-away on its own window hears it)', async () => {
    await tracker()
    await editorTwo()
    await click(otherName(), 'a name')
    expect(card()).not.toBeNull()
    expect(discardStanding()?.at).toBe(otherName())
  })
  it('PIN — a click in the date calendar (drawn on the page, outside the window) folds nothing and asks nothing', async () => {
    await tracker()
    await barTwo()
    await click(tid('oil-date'), 'the date')
    const day = document.querySelector<HTMLElement>('.dcal-layer button')
    expect(day, 'the premise: the calendar is up').not.toBeNull()
    await click(day, 'a day in the calendar')
    expect(card()).toBeNull()
    expect(tid('oil-credit-panel'), 'the bar stays').not.toBeNull()
  })
})

/* ITEM 6 — THE TRACKER'S OWN ✕, ESCAPE AND A TAP OUTSIDE NAME ITS FORMS AS A DOOR DOES (Fable F5, Astra 5, Opus F3 — Opus's
   proof, proof-oil-name.test.tsx, taken in): the window's own card named the whole window by its head, "OIL tracker" — the
   award editor's name (D3442 reading 16) — even where only the credit bar was at risk, "OIL credits · Cinch" (reading 13),
   and named one form where both were (D3413 144 A). One name rule for both ways of asking (discard-names.ts sheetFormName). */
describe('G1-fix2 item 6 — the tracker\'s own ways out name each form that asks, as a door does (D3442 13, 16; D3413 144 A)', () => {
  const door = async () => { await act(async () => { void askDiscardAt({}, 'all', document.body)?.go }); await settle() }
  const escape = async () => { await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' }) }); await settle() }
  const scrim = async () => click(tid('sheet-scrim'), 'the dark surround')
  for (const [how, out] of [['✕', async () => click(tid('oil-close'), 'the tracker\'s ✕')], ['Escape', escape], ['a tap outside', scrim]] as const) {
    it(`the bar alone at risk, ${how}: "OIL credits · …", as a door names it; the OIL record as it was`, async () => {
      await tracker()
      const before = oilRecord()
      await barTwo()
      await door()
      const doorName = cardSub()
      /* (answered Keep editing as the card's own answer, not a pointer press: a pointer's answer eats the next press at the
         same spot for a moment — item 13 — and jsdom puts every press at one spot) */
      await act(async () => { discardStanding()?.answer(false) })
      await settle()
      expect(doorName, 'the premise: a door names the bar in its own words').toMatch(/^OIL credits · /)
      await out()
      expect(card(), 'it asks').not.toBeNull()
      expect(cardSub(), 'named as the door names it').toBe(doorName)
      await click(tid('discard-stay'), 'Keep editing')
      expect(oilRecord()).toBe(before)
    })
    it(`both forms at risk, ${how}: "OIL tracker · OIL credits · …", the editor first`, async () => {
      await tracker()
      await editorTwo()
      await pickByKeys()
      await type('oil-reason', 'Det recovery')
      const who = tid('oil-credit-who')!.textContent
      await out()
      expect(cardSub()).toBe(`OIL tracker · ${who}`)
    })
  }
  it('PIN — the editor alone at risk, the ✕: "OIL tracker"', async () => {
    await tracker()
    await editorTwo()
    await click(tid('oil-close'), 'the tracker\'s ✕')
    expect(cardSub()).toBe('OIL tracker')
  })
  it('Keep editing at the ✕ with only the bar at risk: the keys go back into the bar', async () => {
    await tracker()
    await barTwo()
    await click(tid('oil-close'), 'the tracker\'s ✕')
    await click(tid('discard-stay'), 'Keep editing')
    expect(tid('oil-credit-panel')!.contains(document.activeElement), 'the keys in the bar').toBe(true)
  })
  it('Discard at the ✕ with both at risk closes the whole tracker, once; the OIL record as it was', async () => {
    await tracker()
    const before = oilRecord()
    await editorTwo()
    await pickByKeys()
    await type('oil-reason', 'Det recovery')
    await click(tid('oil-close'), 'the tracker\'s ✕')
    await click(tid('discard-go'), 'Discard')
    expect(closed).toBe(1)
    expect(oilRecord()).toBe(before)
  })
})
