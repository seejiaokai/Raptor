// @vitest-environment jsdom
/* G1-FIX2 ITEM 7 — A WAR SWITCH OVER "SELECTED DAYS" WITH TWO BOXES TYPED (chat 325's second fix round — the second reads'
   Opus F2). The panel for a block of picked days ("Selected days", ruled D3442, card 154's reading 15) leaves the grid and
   the page's bar working (D641, D642), and three presses switch the war under it — the panel then went with its boxes,
   nothing asked:
   - a bell line about the other war of his own squadron (leavewar/sync.ts openWarAt): his D3349 names a bell line — it asks;
   - the Period picker, and a clash line of the other war (leavewar/ui/Chrome.tsx): presses on the page that close the
     panel, built to ask too as a press that closes a sheet does (D3364 121 A) — THE COORDINATOR'S READING, put to him.
   Two boxes: "Discard what you typed?" first; Keep editing — the panel as typed, the war unchanged, a bell line left unread;
   Discard — the war switched. One box: switched quietly, as today.
   NOT THIS ROUND — A NEW DRAG ACROSS OTHER DAYS (the second reads' Fable F2): his D642 says a new drag replaces what the
   panel acts on, and whether that asks is his to decide (READING D642). Today's behaviour is pinned at the foot, marked as the open question.

   Through the real Leave War page (the app, Hunter — 142's admin, whose 142 holds two wars: JAN – DEC 26, y2026, on screen,
   and JAN – DEC 27, y2027), never a hand-made grid. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID, ACCT, SIGN } from '../test-support/msq-world'
import { apprMode, setApprMode, subscribeLwNav } from '../leavewar/ui/lwnav'
import { updateAccount, signIn, sessionFor } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { notify } from '../state/store'
import { roleOf } from '../state/perms'
import { PEOPLE } from '../engine/people'
import { homeOn, todayIso } from '../state/units'
import { warSheetCounts } from '../state/guard'
import { getState as lwState } from '../leavewar/state/store'
import { isUnread } from '../state/noticeseen'
import type { Notice } from '../state/notices'
import { discardStanding } from './discard'
import { $, tid, app, press, settle, guardTeardown, goLeaveWar, openAddForm, typeIn, doing } from '../test-support/msq-guard-testkit'
import { CURPAGE, setPage, setInpView, setInpMode } from '../state/view'
import { inputsLookahead } from './InputsPage'
import { line, tapLine } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* the clash list the bar reads, handed in where a test says so (leavewar/clashperiod.test.tsx's way: a real clash in another
   period needs a published weekend in another year's schedule) — the real one otherwise */
const fake = vi.hoisted(() => ({ list: null as any[] | null }))
vi.mock('../leavewar/sync', async orig => {
  const real = await orig<typeof import('../leavewar/sync')>()
  return { ...real, getClashes: () => fake.list ?? real.getClashes() }
})

withThird()
beforeEach(() => { fake.list = null })
afterEach(async () => { fake.list = null; await guardTeardown() })

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const panel = () => tid('select-sheet')
const war = () => lwState().period.id
/** a man of 142's other than Hunter and Ranger, on the grid */
const man = (): string => Object.keys(PEOPLE).find(id => { const p = (PEOPLE as any)[id]; return !p.special && !p.archived && id !== PID.hunter && id !== PID.ranger && homeOn(id, todayIso()) === 'u142' && !!tid(`cell-${id}-2026-07-20`) })!
/** his days `a`–`b` picked by a drag on the grid (the panel opens) */
async function pickDays(pid: string, a = '2026-07-20', b = '2026-07-21') {
  const from = tid(`cell-${pid}-${a}`)!, to = tid(`cell-${pid}-${b}`)!
  ;(document as any).elementFromPoint = () => to
  await act(async () => {
    from.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'mouse', clientX: 5, clientY: 5, button: 0 }))
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 5 }))
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0 }))
    await new Promise(r => setTimeout(r, 2))
  })
  await settle()
  ;(document as any).elementFromPoint = () => null
  expect(panel(), 'the premise: the panel for the picked days').not.toBeNull()
}
const remarks = () => panel()?.querySelector<HTMLTextAreaElement | HTMLInputElement>('[data-testid="sel-remarks"] textarea, [data-testid="sel-remarks"] input, textarea[data-testid="sel-remarks"], input[data-testid="sel-remarks"]') ?? null
/** two boxes: AM, and remarks typed (his days empty, so the words have nowhere to go — they count) */
async function twoBoxes(both = true) {
  if (both) await press(tid('sel-portion-am'), 'AM')
  expect(remarks(), 'the premise: the remarks box').not.toBeNull()
  await act(async () => { fireEvent.change(remarks()!, { target: { value: 'Family trip' } }) })
  await settle()
  if (both) expect(warSheetCounts().some(c => c.boxes >= 2), 'the premise: two boxes').toBe(true)
}
/** Hunter on 142's Leave War, JAN – DEC 26 on screen, "Selected days" open over a man's two days with `both` boxes typed */
async function typedPanel(both = true) {
  await app('hunter')
  await goLeaveWar()
  expect(war(), 'the premise: JAN – DEC 26 on screen').toBe('y2026')
  await pickDays(man())
  await twoBoxes(both)
}
/** a bell line about his own leave in JAN – DEC 27, the other war of his own squadron */
const otherWarLine = (): Notice => line(PID.hunter, 'u142', { k: 'lw', c: 'LL', a: '2027-01-11', b: '2027-01-11', d: 'approved' }, { name: 'Your leave', day: '2027-01-11' })
async function pickPeriod(id: string) {
  const sel = tid('war-picker') as HTMLSelectElement
  await act(async () => { sel.focus(); fireEvent.change(sel, { target: { value: id } }) })
  await settle()
}
function asked(at: Element | null) {
  expect(card(), 'it asks').not.toBeNull()
  expect(cardSub()).toBe('Selected days')
  expect(discardStanding()?.at, 'the card at the control pressed').toBe(at)
  expect(war(), 'the war unchanged while it stands').toBe('y2026')
  expect(remarks()?.value, 'the panel as typed').toBe('Family trip')
}

describe('G1-fix2 item 7 — a bell line about the other war of his own squadron (his D3349: a bell line asks)', () => {
  it('two boxes typed: the card under the line, "Selected days"; still JAN – DEC 26, the panel as typed', async () => {
    await typedPanel()
    const n = otherWarLine()
    await tapLine(n)
    asked(tid(`bell-line-${n.id}`))
    expect(isUnread(n), 'unread while it stands').toBe(true)
  })
  it('Keep editing: the panel as typed, still JAN – DEC 26, the line unread', async () => {
    await typedPanel()
    const n = otherWarLine()
    await tapLine(n)
    await press(tid('discard-stay'), 'Keep editing')
    expect(card()).toBeNull()
    expect([war(), remarks()?.value, isUnread(n)]).toEqual(['y2026', 'Family trip', true])
  })
  it('Discard: the panel gone, JAN – DEC 27 on screen, the line read', async () => {
    await typedPanel()
    const n = otherWarLine()
    await tapLine(n)
    await press(tid('discard-go'), 'Discard')
    expect([card(), panel(), war(), isUnread(n)]).toEqual([null, null, 'y2027', false])
  })
  it('PIN — one box: no card, JAN – DEC 27 on screen as today', async () => {
    await typedPanel(false)
    const n = otherWarLine()
    await tapLine(n)
    expect([card(), war()]).toEqual([null, 'y2027'])
  })
  it('PIN — a line in the war already on screen: no war switch, nothing asked (the panel stays as typed)', async () => {
    await typedPanel()
    const n = line(PID.hunter, 'u142', { k: 'lw', c: 'LL', a: '2026-08-03', b: '2026-08-03', d: 'approved' }, { name: 'Your leave', day: '2026-08-03' })
    await tapLine(n)
    expect([card(), war()]).toEqual([null, 'y2026'])
  })
})

describe('G1-fix2 item 7 — the Period picker (the coordinator\'s reading: a press on the page that closes the panel asks, D3364 121 A)', () => {
  it('two boxes typed, JAN – DEC 27 picked: the card at the picker; still JAN – DEC 26, the picker showing it, the panel as typed', async () => {
    await typedPanel()
    await pickPeriod('y2027')
    asked(tid('war-picker'))
    expect((tid('war-picker') as HTMLSelectElement).value, 'the picker still shows the war on screen').toBe('y2026')
  })
  it('Keep editing: still JAN – DEC 26, the panel as typed', async () => {
    await typedPanel()
    await pickPeriod('y2027')
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), war(), remarks()?.value, (tid('war-picker') as HTMLSelectElement).value]).toEqual([null, 'y2026', 'Family trip', 'y2026'])
  })
  it('Discard: JAN – DEC 27 on screen, the panel gone', async () => {
    await typedPanel()
    await pickPeriod('y2027')
    await press(tid('discard-go'), 'Discard')
    expect([card(), panel(), war()]).toEqual([null, null, 'y2027'])
  })
  it('PIN — one box: JAN – DEC 27 picked quietly', async () => {
    await typedPanel(false)
    await pickPeriod('y2027')
    expect([card(), war()]).toEqual([null, 'y2027'])
  })
})

describe('G1-fix2 item 7 — a clash line of the other war (the coordinator\'s reading, as the Period picker)', () => {
  async function clashPanel(both = true) {
    fake.list = [{ person: PID.hunter, date: '2027-01-11', inputCode: 'FO', bidCode: 'LL', kind: 'duty', wayOut: 'war', war: 'y2027' }]
    await typedPanel(both)
    const go = tid('clash-go-0') ?? tid('clash-row-0')
    expect(go, 'the premise: the clash line drawn').not.toBeNull()
    return go!
  }
  it('two boxes typed, the clash pressed: the card at the clash line; still JAN – DEC 26; Discard — JAN – DEC 27', async () => {
    const go = await clashPanel()
    await press(go, 'the clash line')
    asked(go)
    await press(tid('discard-go'), 'Discard')
    expect([card(), war()]).toEqual([null, 'y2027'])
  })
  it('Keep editing: still JAN – DEC 26, the panel as typed', async () => {
    const go = await clashPanel()
    await press(go, 'the clash line')
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), war(), remarks()?.value]).toEqual([null, 'y2026', 'Family trip'])
  })
})

/* G1-FIX3 ITEM 3 — ONE PRESS, ONE QUESTION AT A WAR SWITCH FROM ANOTHER PAGE (the third reads' Fable F1, Opus F2; his D3436
   "one press, one question", D3413 144 A, D3349): "Selected days" is kept across a page change (D3442 reading 8), so a bell
   line about the other war, tapped from Admin with "Add a person" typed (or from Inputs with "Default window" changed), asked
   twice — the war switch's card for the panel, then the page door's for the page's form — and the first Discard had closed the
   panel before the second card was answered Keep editing. Now one card names both; Keep editing keeps both, the line unread;
   Discard closes both, the other war on screen. Proofs: reads3/fable-scratch/fable-proof-twocards.test.tsx and
   reads3/opus-scratch/proof-warswitch-twocards.test.tsx, taken in. */
describe('G1-fix3 item 3 — a bell line about the other war, tapped from another page: one card for the panel and the page\'s form', () => {
  /** the panel typed on the Leave War, then Admin with "Add a person" at two boxes (no card on the way: reading 8) */
  async function panelAndAddForm() {
    await typedPanel()
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    expect(card(), 'the premise: going to Admin asked nothing (reading 8)').toBeNull()
    expect(CURPAGE, 'the premise: on Admin').toBe('admin')
    expect(remarks()?.value, 'the premise: the panel kept across the page change').toBe('Family trip')
  }
  const addCs = () => ($('#accAddCs') as HTMLInputElement | null)?.value ?? null
  it('from Admin: one card, naming "Selected days" and "Add a person"; nothing closed while it stands', async () => {
    await panelAndAddForm()
    const n = otherWarLine()
    await tapLine(n)
    expect(card(), 'it asks').not.toBeNull()
    expect(cardSub(), 'both forms on the one card, in the order every card names them (ui/guard.ts GUARD_ORDER)').toBe('Selected days · Add a person')
    expect([CURPAGE, war(), remarks()?.value, addCs(), isUnread(n)]).toEqual(['admin', 'y2026', 'Family trip', 'Bandit', true])
  })
  it('from Admin, Keep editing: no second card; still Admin and JAN – DEC 26, both forms as typed, the line unread', async () => {
    await panelAndAddForm()
    const n = otherWarLine()
    await tapLine(n)
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect(card(), 'one press, one question').toBeNull()
    expect([CURPAGE, war(), remarks()?.value, addCs(), isUnread(n)]).toEqual(['admin', 'y2026', 'Family trip', 'Bandit', true])
  })
  it('from Admin, Discard: no second card; the Leave War on JAN – DEC 27, both forms gone, the line read', async () => {
    await panelAndAddForm()
    const n = otherWarLine()
    await tapLine(n)
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect(card(), 'one press, one question').toBeNull()
    expect([CURPAGE, war(), panel(), isUnread(n)]).toEqual(['leavewar', 'y2027', null, false])
    expect(addCs(), '"Add a person" closed').toBeNull()
  })
  it('from Inputs with "Default window" changed: one card naming both; Keep editing keeps both, the line unread', async () => {
    await typedPanel()
    await doing(() => { setPage('inputs'); setInpView('table'); setInpMode('member') })
    expect(CURPAGE).toBe('inputs')
    await press($('#inRangeBtn'), 'the dates button')
    await press($('#inRangeEdit'), '"Default window"')
    const la = inputsLookahead()
    await act(async () => { fireEvent.change($('#inLookWeeks')!, { target: { value: String(la.weeks + 3) } }) })
    await act(async () => { fireEvent.click($('#inLookSun')!) })
    await settle()
    const n = otherWarLine()
    await tapLine(n)
    expect(cardSub(), 'both forms on the one card').toMatch(/Default window/)
    expect(cardSub()).toMatch(/Selected days/)
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect(card(), 'one press, one question').toBeNull()
    expect([CURPAGE, war(), remarks()?.value, !!$('#inLookWeeks'), isUnread(n)]).toEqual(['inputs', 'y2026', 'Family trip', true, true])
  })
  it('PIN — only the page\'s form at two boxes (the panel at one): one card naming "Add a person"; Discard — JAN – DEC 27, the panel gone as one box always went', async () => {
    await typedPanel(false)
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await typeIn('#accAddIni', 'BK')
    const n = otherWarLine()
    await tapLine(n)
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([card(), CURPAGE, war(), panel(), addCs()]).toEqual([null, 'leavewar', 'y2027', null, null])
  })
  it('PIN — a line in the war already on screen, from Admin: the page door asks alone, "Add a person"; Keep editing keeps both', async () => {
    await panelAndAddForm()
    const n = line(PID.hunter, 'u142', { k: 'lw', c: 'LL', a: '2026-08-03', b: '2026-08-03', d: 'approved' }, { name: 'Your leave', day: '2026-08-03' })
    await tapLine(n)
    expect(cardSub()).toBe('Add a person')
    await press(tid('discard-stay'), 'Keep editing')
    await settle()
    expect([card(), CURPAGE, war(), remarks()?.value, addCs()]).toEqual([null, 'admin', 'y2026', 'Family trip', 'Bandit'])
  })
})

/* G1-FIX3 ITEM 2 — A CLASH LINE ANSWERED DISCARD AFTER HE LOST ADMIN (the third reads' security S2): the clash strip is drawn
   for an admin only, but its press now waits on the card, and what ran after Discard checked nothing — an admin made a member
   while the card stood (another admin's change; the same man, the same squadron, so the card is not stale) was put on
   Approvals, a standing guard switching it off one render later. The press is judged again after the wait (Chrome.tsx
   goClashWar), and the Approvals page is drawn for an admin only (LeaveWarPage.tsx). Proof:
   D:/raptor-work/325/reads3/security-scratch/sec-clash-demoted.test.tsx, taken in. */
describe('G1-fix3 item 2 — a clash line answered Discard after he lost admin puts no member on Approvals', () => {
  afterEach(() => { setApprMode('off') })
  function asSaber<T>(body: () => T): T {
    const s0 = SESSION, m0 = ME
    const s = sessionFor(signIn(SIGN.saber[0], SIGN.saber[1]))
    setSession(s); setMe(s.pid)
    try { return body() } finally { setSession(s0); setMe(m0) }
  }
  it('Hunter made a member while the card stands, Discard: Approvals never up, never drawn', async () => {
    fake.list = [{ person: PID.osprey, date: '2027-01-11', inputCode: 'FO', bidCode: 'LL', kind: 'leave', wayOut: 'bid', war: 'y2027' }]
    await typedPanel()
    const go = tid('clash-go-0') ?? tid('clash-row-0')
    expect(go, 'the premise: the clash line drawn').not.toBeNull()
    await press(go, 'the clash line')
    expect(card(), 'the premise: the card stands').not.toBeNull()
    expect(asSaber(() => updateAccount(ACCT.hunter, { role: 'main' })), 'Saber makes Hunter a member').toBeNull()
    await act(async () => { notify() })
    await settle()
    expect(roleOf(), 'the premise: Hunter is now a member').toBe('member')
    expect(lwState().role, 'the premise: the war reads him as a member').toBe('member')
    expect(card(), 'the premise: the card still stands').not.toBeNull()
    const drawn: string[] = []
    const mo = new MutationObserver(() => { if ($('[data-testid="approvals-page"]')) drawn.push('approvals') })
    mo.observe(document.body, { childList: true, subtree: true })
    const modes: string[] = []
    const unsub = subscribeLwNav(() => { modes.push(apprMode()) })
    try {
      await press(tid('discard-go'), 'Discard')
      await settle()
    } finally { unsub(); mo.disconnect() }
    expect(modes, 'Approvals never put up for a member').not.toContain('page')
    expect(drawn, 'Approvals never drawn for a member').toEqual([])
    expect(card()).toBeNull()
  })
  it('(control) still an admin: Discard puts the clash\'s bid up on Approvals, JAN – DEC 27, as before', async () => {
    fake.list = [{ person: PID.osprey, date: '2027-01-11', inputCode: 'FO', bidCode: 'LL', kind: 'leave', wayOut: 'bid', war: 'y2027' }]
    await typedPanel()
    const go = tid('clash-go-0') ?? tid('clash-row-0')
    await press(go, 'the clash line')
    await press(tid('discard-go'), 'Discard')
    expect([card(), war(), apprMode()]).toEqual([null, 'y2027', 'page'])
  })
})

/* THE OPEN QUESTION, PINNED AS TODAY (NOT THIS ROUND — Fable F2; his D642: "a new drag replaces what the panel is acting on").
   What a drag across other days does today to "Selected days" with two boxes typed: no card; the panel is rebuilt for the new
   block, the half-day pick and the remarks gone. Whether this should ask is his to decide (READING D642); when he rules, this pin turns. */
describe('G1-fix2 item 7 — OPEN QUESTION, pinned as today: a new drag across other days over two typed boxes', () => {
  it('today: no card; the panel now for the new days, AM and the remarks gone', async () => {
    await typedPanel()
    const pid = man()
    await pickDays(pid, '2026-07-27', '2026-07-28')
    expect(card(), 'today: nothing asked').toBeNull()
    expect(panel(), 'the panel, for the new block').not.toBeNull()
    expect(remarks()?.value ?? '', 'today: the remarks gone').toBe('')
    expect(tid('sel-portion-am')?.classList.contains('on'), 'today: AM no longer picked').toBe(false)
    expect(war()).toBe('y2026')
  })
})
