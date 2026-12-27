// @vitest-environment jsdom
/* S2 STEP U3, PASS C — "EDIT ON 142 →" (the brief docs/superpowers/briefs/2026-11-28-msq-s2-u3-brief.md §3 R7, §5
   "Pass C", §8 V11b; the orchestrator's decisions 5, 6, 12 and 13 at its head). On another squadron's man's opened short
   row, for whoever may act as an admin of his home squadron that day — its own admins, a Plan holder of it, a master
   admin — a link, right of Save · Cancel: "Edit on 142 →" (his D2652 N5, D2654 E8; drawn
   docs/mock/2026-11-25-msq-pick-guard-q3/drawn/u6-*-edit, pressed e8j2-d-after).
   - Its press is judged first, as the row's Save is: a row that changed while it was open picks nothing, closes, and says
     his D2730 Q13 note.
   - Then the pick's own door (state/pick.ts pickSquadron — K4): a refusal there changes nothing, its "Blocked:" note
     where the door puts it. Today's refusal over an unsaved pick is pinned "— changes at KR (D2825)"; "Not saved" stays.
   - The destination is judged again at the press, and again once the pick has landed after any Tracker question or save
     wait (decision 13 — Astra 6): he must still be an admin of the man's home squadron and the man still its own; if not,
     nothing is picked (or, after the wait, no whole row is opened). No new words (decision 13; D1625).
   - Landed: Admin → Users on 142, his row opened WHOLE and ringed (decision 6), through the app's one landing road; the
     landing clears the Filter's ticks and the search, so a tick or the search cannot hide it (decision 12); since his D3315
     every pick clears them as well (msq-users-switch-clears).
   The cast: Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's member, View
   of 149 and of 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin). Every test seen failing
   first before the link was built, except where named "pin:". */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, third, signInAs, PID, ACCT, moveMan } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { CURPAGE } from '../state/view'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { saveAccess, accountOfPid, ACCOUNTS_LIST } from '../state/accounts'
import { homeOn, todayIso } from '../state/units'
import { openAdminUsers } from './adminopen'
import { changedWhileOpenWords } from './useraccess-model'
import {
  $, C, app, doing, press, settle, topPick, guardTeardown, note, OPEN, saver, answeringSaver, goTracker, chartEdit,
} from '../test-support/msq-guard-testkit'
import { setPage } from '../state/view'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => {
  saver.status = 'idle'
  await guardTeardown()
  document.getElementById('toastEl')?.remove()
})

const P = (pid: string): any => (PEOPLE as any)[pid]
type Who = 'hunter' | 'saber' | 'kestrel'
/* (the testkit's app() names three of the world's sign-ins; Kestrel's is the world's own too) */
const open = (who: Who) => app(who as Parameters<typeof app>[0])
/* his D2730 Q13 note about this man, said by the page (HOOKS.toast — the world's stand-in) */
const q13 = (pid: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => String(c[0]) === changedWhileOpenWords(P(pid).cs)).length
/* 149's Admin → Users, as `who` reaches it: the squadron picked by the top bar (Kestrel is on his own already) */
async function on149(who: Who) {
  await open(who)
  if (UNIT !== 'u149') await topPick('u149')
  await doing(() => { openAdminUsers({}) })
  expect([UNIT, CURPAGE], 'the premise: 149\'s Admin → Users').toEqual(['u149', 'admin'])
}
/* a man's row under a folded heading, the heading opened by his tap if it is closed, then the row pressed open */
async function openIn(u: string, pid: string) {
  const head = $(`#page-admin [data-testid="acc-folds"] [data-fold="${u}"]`)
  expect(head, `the premise: "▸ ${u}" drawn`).not.toBeNull()
  if (head!.getAttribute('aria-expanded') !== 'true') await press(head, `"▸ ${u}"`)
  await press($(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person="${pid}"] .acc-tap`), 'his row')
  expect($(`#page-admin [data-editing="${pid}"][data-short="1"]`), 'the premise: his short row opened').not.toBeNull()
}
const link = () => $('#page-admin #accEdEditOn')
/* where the landing put him: on 142's Admin → Users, his WHOLE row open (the sign-in box, the Role box, Archive) and
   ringed, no short row left */
const landedWhole = (pid: string) => {
  const r = $(`#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"]`)
  return {
    unit: UNIT, page: CURPAGE, open: !!r?.classList.contains('od-row-on'), ringed: !!r?.classList.contains('acc-ring'),
    whole: !!$('#accEdRole') && !!$('#accEdArchive') && !$('[data-short="1"]'),
  }
}
const LANDED = { unit: 'u142', page: 'admin', open: true, ringed: true, whole: true }

describe('V11b — where "Edit on 142 →" is drawn (R7; his D2652 N5)', () => {
  for (const who of ['hunter', 'saber'] as const) {
    it(`${who === 'hunter' ? 'Hunter (142\'s admin, Plan of 149)' : 'Saber (master admin)'} on 149's page opens Ranger's (142's member) short row: "Edit on 142 →", after Save · Cancel`, async () => {
      await on149(who)
      await openIn('u142', PID.ranger)
      expect(link()?.textContent).toBe('Edit on 142 →')
      const acts = [...link()!.parentElement!.querySelectorAll('button')].map(b => b.textContent)
      expect(acts, 'right of Save · Cancel, in the one row').toEqual(['Save', 'Cancel', 'Edit on 142 →'])
    })
  }
  it('pin: Kestrel (149\'s own admin), no admin of 142: not drawn', async () => {
    await on149('kestrel')
    await openIn('u142', PID.ranger)
    expect(link()).toBeNull()
  })
  it('a 142 man with no sign-in, as Hunter (142\'s admin): drawn beside Cancel, under the no-sign-in words (decision 5)', async () => {
    await on149('hunter')
    const none = Object.keys(PEOPLE).find(id => !P(id).special && !P(id).archived && homeOn(id, todayIso()) === 'u142' && !accountOfPid(id))
    expect(none, 'the premise: a 142 man with no sign-in').toBeTruthy()
    await openIn('u142', none!)
    expect($('#accEdNoSignIn'), 'the premise: the no-sign-in words').not.toBeNull()
    expect([...link()!.parentElement!.querySelectorAll('button')].map(b => b.textContent)).toEqual(['Cancel', 'Edit on 142 →'])
  })
})

describe('V11b — the press (R7; decisions 6 and 12)', () => {
  it('Hunter presses it, nothing typed: 142 picked, Admin → Users on 142, Ranger\'s whole row open and ringed; the short row gone, no note', async () => {
    await on149('hunter')
    await openIn('u142', PID.ranger)
    await press(link(), '"Edit on 142 →"')
    expect(landedWhole(PID.ranger)).toEqual(LANDED)
    expect({ note: note(), q13: q13(PID.ranger) }).toEqual({ note: '', q13: 0 })
  })
  it('decision 12 — Saber, "Plans 149" ticked, opens Hunter\'s short row and presses it: on 142 the tick, which would hide Hunter there, is taken off and his whole row shows, open and ringed', async () => {
    await on149('saber')
    await press($('#accFilter'), 'Filter')
    await press($('#accFilterPanel [data-ftick="role:plans"]'), '"Plans 149"')
    await openIn('u142', PID.hunter)
    await press(link(), '"Edit on 142 →"')
    expect(landedWhole(PID.hunter)).toEqual(LANDED)
    expect($('#accFilter')!.textContent, 'no tick left').toBe('Filter')
  })
  /* (re-pointed by name at U5's Pass B2 — D2652 N13 d, the U5 brief's R6: Ranger (142's member) holds View of 149, so
     "rang" shows him in "From other squadrons"' "View only" alone, open on him — no longer under 142; his short row is
     opened there, where the search shows him. "Edit on 142 →" is on it as on every short row of a 142 man for 142's
     admin (R2), and the landing lets go of the tick and the search as before) */
  it('decision 12 — Hunter, a CAT ticked and "rang" typed, opens Ranger\'s short row in "View only" (re-pointed at U5 B2 — R6) and presses it: on 142 the tick and the search are both let go', async () => {
    await on149('hunter')
    await press($('#accFilter'), 'Filter')
    const cat = `cat:${P(PID.ranger).q}`
    expect($(`#accFilterPanel [data-ftick="${cat}"]`), `the premise: Ranger's CAT is a tick (${cat})`).not.toBeNull()
    await press($(`#accFilterPanel [data-ftick="${cat}"]`), 'his CAT')
    await act(async () => { fireEvent.change($('#accFind')!, { target: { value: 'rang' } }) })
    await settle()
    expect($(`#page-admin [data-testid="acc-folds"] .acc-row[data-person="${PID.ranger}"]`), 'the premise: not under 142 while searching (R6)').toBeNull()
    await press($(`#page-admin #accViewList .acc-row[data-person="${PID.ranger}"] .acc-tap`), 'his row in "View only"')
    expect($(`#page-admin [data-editing="${PID.ranger}"][data-short="1"]`), 'the premise: his short row opened').not.toBeNull()
    await press(link(), '"Edit on 142 →"')
    expect(landedWhole(PID.ranger)).toEqual(LANDED)
    expect({ filter: $('#accFilter')!.textContent, search: ($('#accFind') as HTMLInputElement).value }).toEqual({ filter: 'Filter', search: '' })
  })
  it('pressed after Ranger (142\'s member) moved to 150 with nothing redrawn: nothing picked, the row closes, his D2730 Q13 note', async () => {
    await on149('hunter')
    await openIn('u142', PID.ranger)
    /* (as Hunter, the one signed in: a sign-in of another person would put the squadron in view back to his home) */
    expect(moveMan(PID.ranger, third.u150), 'setup: Hunter (142\'s admin) moves Ranger to 150 from tomorrow').toMatchObject({ ok: true })
    /* (past midnight with nothing redrawn: the clock moved on, no focus event — the world's pastMidnight would wake the
       app and redraw it) */
    const d = new Date()
    vi.setSystemTime(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1))
    expect(homeOn(PID.ranger, todayIso()), 'the premise: Ranger is 150\'s now').toBe(third.u150)
    expect(link(), 'the premise: the link still drawn, nothing redrawn').not.toBeNull()
    let atPress = ''
    expect(UNIT, 'the premise: still 149 before the press').toBe('u149')
    act(() => { fireEvent.click(link()!); atPress = UNIT })
    expect(atPress, 'at the press: nothing picked').toBe('u149')
    await settle()
    expect({ unit: UNIT, open: !!$('[data-editing]'), q13: q13(PID.ranger) }).toEqual({ unit: 'u149', open: false, q13: 1 })
  })
})

describe('V11b — the pick\'s door: through for open work, refused for "Not saved" (K4; KR-3)', () => {
  /* (the brief's "View picked": Ranger holds View of 149 already, so the change not saved here is None picked) */
  it('pressed with a line picked and not saved (None, from his View of 149): through — the unsaved pick dropped, no note, 142 in view, his whole row opened (D2825; KR-3, the brief\'s F1: "Edit on 142 →" is the pick\'s third press)', async () => {
    await on149('hunter')
    await openIn('u142', PID.ranger)
    const grant = () => (ACCOUNTS_LIST.find((a: any) => a.id === ACCT.ranger) as any)?.grants?.u149 ?? null
    const was = grant()
    await press($('#page-admin [data-editing] [data-line="none"]'), 'None')
    expect($('[data-editing][data-unsaved="true"]'), 'the premise: a pick not saved').not.toBeNull()
    await press(link(), '"Edit on 142 →"')
    await act(async () => { await new Promise(r => setTimeout(r, 30)) })
    await settle()
    expect(landedWhole(PID.ranger), 'through: 142, his whole row open').toEqual(LANDED)
    expect(note(), 'no note').toBe('')
    expect(grant(), 'the unsaved None dropped: his View of 149 as it was').toBe(was)
  })
  it('"Not saved" (a failed save waiting): refused with the Retry note; the row as it was', async () => {
    await on149('hunter')
    await openIn('u142', PID.ranger)
    await OPEN.unsaved!.open()
    await press(link(), '"Edit on 142 →"')
    expect({ unit: UNIT, retry: /Retry/.test(note()), open: !!$(`[data-editing="${PID.ranger}"]`) }).toEqual({ unit: 'u149', retry: true, open: true })
  })
})

describe('decision 13 — the destination judged again (Astra 6)', () => {
  /* Kestrel (149's own admin) given Plan of 142 by Hunter (142's admin): an admin of 142 that day, so the link is his */
  async function kestrelWithPlan142() {
    signInAs('hunter')
    expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } }), 'setup: Hunter gives Kestrel Plan of 142').toBeNull()
    await on149('kestrel')
    await openIn('u142', PID.ranger)
    expect(link(), 'the premise: the link is his').not.toBeNull()
  }
  const lowered = () => {
    signInAs('hunter')
    expect(saveAccess(ACCT.kestrel, { grants: { u142: 'view' } }), 'Hunter lowers Kestrel\'s Plan of 142 to View').toBeNull()
    signInAs('kestrel')
  }
  it('his right lowered before the press, nothing redrawn: nothing picked, no row opened, no note; the link gone on the next draw', async () => {
    await kestrelWithPlan142()
    lowered()
    expect(link(), 'the premise: the link still drawn, nothing redrawn').not.toBeNull()
    let atPress = ''
    act(() => { fireEvent.click(link()!); atPress = UNIT })
    expect(atPress, 'at the press: nothing picked').toBe('u149')
    /* (and nothing picked later: a pick of a squadron he only views asks the Tracker first, so it would land a turn on) */
    await act(async () => { await new Promise(r => setTimeout(r, 30)) })
    await settle()
    /* (the short row itself is not asked after: the test's sign-in swap to make Hunter's change, itself a sign-in, puts it
       away silently on the next draw) */
    expect({ unit: UNIT, whole: !!$('#accEdRole'), note: note(), q13: q13(PID.ranger), link: !!link() })
      .toEqual({ unit: 'u149', whole: false, note: '', q13: 0, link: false })
  })
  /* (re-pointed at G1-fix8 item 1 — Astra's read of fix round 7, finding 2: was "the pick lands, no whole row is opened" —
     142 picked for an edit he may no longer make. The press's own `still` is judged by the pick after the wait, before
     anything closes: no longer an admin of the man's squadron, nothing is picked — he stays on 149. No whole row opens, as
     before) */
  it('his right lowered while the pick waited for a save: nothing is picked, no whole row is opened', async () => {
    await kestrelWithPlan142()
    const s = answeringSaver()
    s.change()
    await press(link(), '"Edit on 142 →"')
    expect(UNIT, 'the premise: the pick waits for the save').toBe('u149')
    lowered()
    await s.answer(true)
    await act(async () => { await new Promise(r => setTimeout(r, 30)) })
    await settle()
    expect({ unit: UNIT, whole: !!$('#accEdRole'), open: !!$(`.acc-row.od-row-on[data-person="${PID.ranger}"]`) }).toEqual({ unit: 'u149', whole: false, open: false })
  })
  it('pin: the save landed and his right unchanged — the whole row opens after the wait', async () => {
    await kestrelWithPlan142()
    const s = answeringSaver()
    s.change()
    await press(link(), '"Edit on 142 →"')
    await s.answer(true)
    await act(async () => { await new Promise(r => setTimeout(r, 30)) })
    await settle()
    expect(landedWhole(PID.ranger)).toEqual(LANDED)
  })
  it('the Tracker\'s question answered Stay: nothing picked, still 149, the short row as it was', async () => {
    await open('hunter')
    await topPick('u149')
    await goTracker()
    await chartEdit()
    await doing(() => { setPage('admin'); openAdminUsers({}) })
    await openIn('u142', PID.ranger)
    await act(async () => { fireEvent.click(link()!) })
    await vi.waitFor(() => expect(C.dlg?.msg, 'the premise: the question').toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    await press($('#dlgCancel'), 'Stay')
    await settle()
    expect({ unit: UNIT, short: !!$(`[data-editing="${PID.ranger}"][data-short="1"]`), whole: !!$('#accEdRole') }).toEqual({ unit: 'u149', short: true, whole: false })
  })
})
