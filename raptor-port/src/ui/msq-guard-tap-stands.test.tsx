// @vitest-environment jsdom
/* G1'S SEVENTH FIX ROUND — EVERY BELL PRESS THAT CHANGES THE PAGE IS JUDGED AGAIN AFTER ITS CARD (chat 325, 9 Dec 26; the
   coordinator's prompt D:/raptor-work/325/g1-fix7-builder-prompt.md over the four blind reads of fix round 6 —
   reads7/g1g-read-{astra,opus,fable,security}.md — and their proofs, taken in here: the security read's
   sec7-plan-from-help, the fresh Opus's opus7-sameSqnGone and opus7-accessGone, the fresh Fable's fable7-ownline).

   His D3349: Discard closes the form "and the press goes through"; his D3368: a bell line that opens nothing takes him
   nowhere, his open work kept, the line read; his D1691: a man with no row opens nothing, the line the record. Fix round 6
   made the page door judge a press again after "Discard what you typed?" — but only a press that handed its own `still`,
   and only the input's line did. So a Plan or posting line whose man went while the card stood, and the lit bell's access
   request answered meanwhile, still dropped Help's "Report a problem" for a tap that then opened nothing. Since this round
   the bell's own entry builds the press's `still` (and `gone`) once, for every branch, and the page door is loud in every
   test about a bell press that hands none (testing/entry-checker.ts `press`).

   Written FIRST and seen failing on d6b415164, but for the controls (the target still there: Discard opens it, as before).
   The world: three squadrons (withThird) — Hunter (admin of 142, Plan of 149, only views 150); Outlaw, 142's man. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, third, signInAs, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { type Notice } from '../state/notices'
import { CURPAGE, INPMODE } from '../state/view'
import { isUnread } from '../state/noticeseen'
import { unseenRequests, declineRequest } from '../state/accounts'
import { fileReport, markReportsSeen, bugAlert } from '../state/reports'
import { pageUnit } from '../state/perms'
import { setPage as doorSetPage, ownSquadronFirst } from '../state/store'
import { INSTALLED, makeEntryChecker } from '../testing/entry-checker'
import { BUG_CATS } from '../state/reports-model'
import { discardStanding } from './discard'
import { closeBellList } from './topstate'
import { $, tid, app, press, settle, doing, guardTeardown, topPick, openAddForm, typeIn } from '../test-support/msq-guard-testkit'
import { tapLine, line, askAccess, sansReminder } from '../test-support/msq-guard-drops-kit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const OUTLAW = 'casper'
let restore: (() => void) | null = null
let unToast: (() => void) | null = null
afterEach(async () => { restore?.(); restore = null; unToast?.(); unToast = null; await guardTeardown() })

const TYPED = 'KEEP THIS REPORT'
/* (G1-fix8 item 5 — the fresh Opus's O2 of fix round 7's reads: "the line read" after Discard had no premise; the press
   alone, its card standing, reads nothing) */
const UNREAD = 'the premise: the line unread while the card stands'
const tab = (p: string) => $(`#topnav a[data-page="${p}"]`)
const helpKept = () => [CURPAGE, ($('#bugCat') as HTMLSelectElement | null)?.value ?? null, ($('#bugText') as HTMLTextAreaElement | null)?.value ?? null]
const HELP = ['help', BUG_CATS[1], TYPED]
const ringed = (pid: string) => !!$(`.acc-ring[data-person="${pid}"]`)
async function helpTyped() {
  await press(tab('help'), 'the Help tab')
  expect($('#bugFile'), 'the premise: Help\'s form').not.toBeNull()
  await act(async () => { fireEvent.change($('#bugCat')!, { target: { value: BUG_CATS[1] } }) })
  await act(async () => { ($('#bugText') as HTMLElement).focus() })
  await act(async () => { fireEvent.change($('#bugText')!, { target: { value: TYPED } }) })
  await settle()
}
function toasts(): string[] {
  const said: string[] = []
  const was = HOOKS.toast
  HOOKS.toast = (...a: any[]) => { said.push(String(a[0])); return (was as any)?.(...a) }
  unToast = () => { HOOKS.toast = was }
  return said
}
const planLine = (who: string): Notice => line(PID.hunter, 'u142', { k: 'sqplan', who, c: 'given', num: '142' })
const postLine = (who: string): Notice => line(PID.hunter, 'u142', { k: 'po', who, o: 'none' })
const warLine = (): Notice => line(PID.hunter, 'u142', { k: 'lw', c: 'LL', a: '2026-07-20', b: '2026-07-20', d: 'approved' }, { name: 'Your leave', day: '2026-07-20' })
/** the man made to have no row (archived, deleted) while the card stands — an incoming change; put back after the test */
async function manGone(field: 'archived' | 'deleted') {
  const p: any = (PEOPLE as any)[OUTLAW]
  const was = p[field]
  restore = () => { p[field] = was }
  await doing(() => { p[field] = true })
  expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
}
const MEN = [['a Plan line, the man archived', planLine, 'archived'], ['a posting line, the man deleted', postLine, 'deleted']] as const

/* ================= item 1/2 — a Plan or posting line of his own squadron, pressed on Help with a report typed ================= */
describe('G1-fix7 — a 142 Plan or posting line from Help typed, the man gone while the card stands (the same squadron\'s page door)', () => {
  for (const [name, make, field] of MEN) {
    it(`${name}: Discard — Help and both fields kept, the line read, nobody ringed, nothing said`, async () => {
      await app('hunter')
      await helpTyped()
      const n = make(OUTLAW)
      await tapLine(n)
      expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
      expect(isUnread(n), UNREAD).toBe(true)
      expect(helpKept(), 'the premise: Help as typed').toEqual(HELP)
      const said = toasts()
      await manGone(field)
      await press(tid('discard-go'), 'Discard')
      expect(helpKept(), 'Help and both fields kept (the tap opens nothing — his D3368, D1691)').toEqual(HELP)
      expect(isUnread(n), 'the line read, the record (D1691)').toBe(false)
      expect(ringed(OUTLAW), 'nobody ringed').toBe(false)
      expect(said, 'nothing said: only an input\'s line says "That input is gone"').toEqual([])
      expect(discardStanding(), 'no second card').toBeNull()
    })
    it(`(control) ${name.split(',')[0]}, the man still listed: Discard — Admin → Users at his row, the line read`, async () => {
      await app('hunter')
      await helpTyped()
      const n = make(OUTLAW)
      await tapLine(n)
      expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
      expect(isUnread(n), UNREAD).toBe(true)
      await press(tid('discard-go'), 'Discard')
      expect([CURPAGE, ringed(OUTLAW), isUnread(n)]).toEqual(['admin', true, false])
    })
  }
})

/* ================= the same press from a squadron he only views — the kept door's road (ownFirst) ================= */
describe('G1-fix7 — the same lines pressed from 150, which he only views (the page door\'s other road)', () => {
  async function on150() {
    await app('hunter')
    await topPick(third.u150)
    expect(pageUnit('own'), 'the premise: 150 he only views').not.toBe(third.u150)
    await helpTyped()
  }
  for (const [name, make, field] of MEN) {
    it(`${name}: Discard — still 150, Help and both fields kept, the line read, nothing entered`, async () => {
      await on150()
      const n = make(OUTLAW)
      await tapLine(n)
      expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
      expect(isUnread(n), UNREAD).toBe(true)
      await manGone(field)
      await press(tid('discard-go'), 'Discard')
      expect([UNIT, ...helpKept()], 'still 150, Help as typed').toEqual([third.u150, ...HELP])
      expect(isUnread(n), 'the line read').toBe(false)
      expect(discardStanding(), 'no second card').toBeNull()
    })
  }
  it('(control) a Plan line, the man still listed: Discard — 142 entered, Admin → Users at his row', async () => {
    await on150()
    const n = planLine(OUTLAW)
    await tapLine(n)
    expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
    expect(isUnread(n), UNREAD).toBe(true)
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, CURPAGE, ringed(OUTLAW), isUnread(n)]).toEqual(['u142', 'admin', true, false])
  })
  it('the lit bell\'s access request, declined while the card stands: Discard — still 150, Help kept, nothing said', async () => {
    await app('hunter')
    askAccess('u142'); signInAs('hunter'); await doing(() => {})
    await topPick(third.u150)
    await helpTyped()
    const said = toasts()
    await press($('#notifyBell'), 'the lit bell')
    expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
    await doing(() => { for (const r of unseenRequests()) expect(declineRequest(r.id)).toBeNull() })
    expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, ...helpKept(), said.filter(s => /waiting for access/.test(s))]).toEqual([third.u150, ...HELP, []])
  })
})

/* ================= item 2 — the lit bell's access request ================= */
describe('G1-fix7 — the lit bell\'s access request from Help typed, answered while the card stands', () => {
  async function bellOverHelp() {
    await app('hunter')
    askAccess('u142'); signInAs('hunter'); await doing(() => {})
    await helpTyped()
    const said = toasts()
    await press($('#notifyBell'), 'the lit bell')
    expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
    expect(unseenRequests().length, 'the premise: a request waits').toBeGreaterThan(0)
    return said
  }
  it('declined meanwhile: Discard — Help and both fields kept, no "waiting for access" said', async () => {
    const said = await bellOverHelp()
    await doing(() => { for (const r of unseenRequests()) expect(declineRequest(r.id)).toBeNull() })
    expect(unseenRequests().length, 'the premise: none waiting now').toBe(0)
    expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect([...helpKept(), said.filter(s => /waiting for access/.test(s))], 'Help kept, nothing said').toEqual([...HELP, []])
    expect(discardStanding(), 'no second card').toBeNull()
  })
  it('(control) still waiting: Discard — Admin → Users, "1 waiting for access to 142"', async () => {
    const said = await bellOverHelp()
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, said.filter(s => /waiting for access/.test(s))]).toEqual(['admin', ['1 waiting for access to 142']])
  })
})

/* ================= item 2 — the lines whose subject cannot go, but which can leave his bell ================= */
describe('G1-fix7 — a Leave War line and his SANS reminder from Help typed, the line gone from his bell while the card stands', () => {
  const KINDS = [
    ['a Leave War line', () => warLine(), () => CURPAGE === 'leavewar'],
    ['his SANS reminder', () => sansReminder(PID.hunter), () => CURPAGE === 'inputs' && INPMODE === 'sans'],
  ] as const
  for (const [name, make, opened] of KINDS) {
    it(`${name}: Discard — Help and both fields kept, nothing opened`, async () => {
      await app('hunter')
      await helpTyped()
      const n = make()
      await tapLine(n)
      expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
      expect(isUnread(n), UNREAD).toBe(true)
      /* the line leaves his bell (state/notices.ts noticeLive is the list's one body; here its first half — no longer his) */
      const was = n.to
      restore = () => { (n as any).to = was }
      await doing(() => { (n as any).to = PID.saber })
      expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
      await press(tid('discard-go'), 'Discard')
      expect(helpKept(), 'Help and both fields kept for a line no longer in his bell').toEqual(HELP)
      expect(opened(), 'nothing opened').toBe(false)
    })
    it(`${name}: the line gone, then the whole list: the question stays on the page, and Keep editing answers it`, async () => {
      await app('hunter')
      await helpTyped()
      const n = make()
      await tapLine(n)
      expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
      const was = n.to
      restore = () => { (n as any).to = was }
      await doing(() => { (n as any).to = PID.saber })
      await act(async () => { closeBellList() })
      await settle()
      expect([tid('bell-list'), !!discardStanding(), !!tid('discard-card')], 'the list gone, the question in sight').toEqual([null, true, true])
      await press(tid('discard-stay'), 'Keep editing')
      expect([discardStanding(), tid('discard-card'), helpKept(), opened()]).toEqual([null, null, HELP, false])
    })
    it(`(control) ${name} still his: Discard — its page opens, the line read`, async () => {
      await app('hunter')
      await helpTyped()
      const n = make()
      await tapLine(n)
      expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
      expect(isUnread(n), UNREAD).toBe(true)
      await press(tid('discard-go'), 'Discard')
      expect([opened(), isUnread(n)]).toEqual([true, false])
    })
  }
})

/* ================= item 2 — the bell's bug-report tap ================= */
describe('G1-fix7 — the bell\'s bug-report tap over "Add a person" typed, the reports seen elsewhere while the card stands', () => {
  async function bellOverAdd() {
    signInAs('osprey'); expect(fileReport('Quals', 'The quals page froze'), 'the premise: a report filed').not.toBeNull()
    signInAs('saber'); await doing(() => {})
    await app('saber')
    expect(bugAlert(), 'the premise: the report lights his bell').toBe(true)
    await openAddForm()
    await typeIn('#accAddCs', 'Bandit')
    await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
    await typeIn('#accAddIni', 'BK')
    const said = toasts()
    await press($('#notifyBell'), 'the lit bell')
    expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
    return said
  }
  const addForm = () => [CURPAGE, ($('#accAddCs') as HTMLInputElement | null)?.value ?? null, ($('#accAddIni') as HTMLInputElement | null)?.value ?? null]
  it('seen meanwhile (his other device opened Help): Discard — Admin and "Add a person" kept as typed, no "new bug report" said', async () => {
    const said = await bellOverAdd()
    await doing(() => { markReportsSeen() })
    expect(bugAlert(), 'the premise: nothing new now').toBe(false)
    expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect([...addForm(), said.filter(s => /bug report/.test(s))]).toEqual(['admin', 'Bandit', 'BK', []])
  })
  it('(control) still new: Discard — Help, "1 new bug report"', async () => {
    const said = await bellOverAdd()
    await press(tid('discard-go'), 'Discard')
    expect([CURPAGE, said.filter(s => /bug report/.test(s))]).toEqual(['help', ['1 new bug report']])
  })
})

/* ================= item 2 — leaving it out is loud ================= */
describe('G1-fix7 — a bell press that reaches the page door with no `still` fails the test it happens in', () => {
  const LOUD = /reached the page door with no `still`/
  it('the checker: the doors \'line\', \'bell\' and \'card\' owe one; with one they pass; a page tab owes none', () => {
    const c = makeEntryChecker({ openRows: () => [], open: () => null })
    for (const door of ['line', 'bell', 'card']) {
      expect(() => c.hooks.press?.(door, {}), door).toThrow(LOUD)
      expect(() => c.hooks.press?.(door, { still: () => true }), `${door} with its still`).not.toThrow()
    }
    expect(c.failures.length, 'each kept for the end of the test too').toBe(3)
    expect(() => c.hooks.press?.('page', {})).not.toThrow()
    expect(() => c.hooks.press?.(undefined, {})).not.toThrow()
  })
  it('the page door tells it — setPage and ownSquadronFirst, before anything is asked or changed', async () => {
    await app('hunter')
    await helpTyped()
    const told = (f: () => void): string => {
      let msg = ''
      try { f() } catch (e) { msg = String((e as Error).message) }
      const kept = INSTALLED.failures.splice(0).join('\n')
      return `${msg}\n${kept}`
    }
    expect(told(() => { doorSetPage('inputs', { door: 'line' }) }), 'setPage, a line with none').toMatch(LOUD)
    expect(told(() => { ownSquadronFirst({ door: 'bell' }, () => {}) }), 'ownSquadronFirst, the bell with none').toMatch(LOUD)
    expect(helpKept(), 'nothing asked, nothing changed').toEqual(HELP)
    expect(discardStanding()).toBeNull()
    expect(told(() => { ownSquadronFirst({ door: 'line', still: () => true }, () => {}) }), 'with its still: quiet').not.toMatch(LOUD)
  })
})
