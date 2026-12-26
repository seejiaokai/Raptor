// @vitest-environment jsdom
/* G1'S EIGHTH FIX ROUND — THE PRESSES THAT ARE NOT THE BELL'S LINES JUDGE AGAIN WHETHER THEY STILL STAND (chat 332, 9 Dec 26;
   the coordinator's prompt D:/raptor-work/332/g1-fix8-builder-prompt.md over the three blind reads of fix round 7 —
   docs/superpowers/briefs/2026-12-09-msq-guard-g1h-read-{astra,opus,security}.md; filed as [G1-FIX8]).

   His D3349: Discard closes the form "and the press goes through". Fix round 7 made "does this tap still stand" the default
   for every bell line; its reads found the same family one step out — a press whose target can go while "Discard what you
   typed?" stands, and which found that out only after the form was dropped:
   1. "Edit on 142 →" — the man moved to another squadron meanwhile: Discard closed "Add a person" and picked 142, where the
      landing then opened nothing (Astra 2 — `edit-on-target-moves-during-question`);
   2. the lit bell's access request — answered meanwhile, another request still waiting: Discard ran the bell again, which
      took the OTHER request under the same answer (Astra 3 — `access-request-does-not-retarget-after-discard`); the bell's
      OIL tap restarted the whole tap the same way;
   3. the Calendar's "Add a period for …" and "Add a leave period for …" — a period made over those dates meanwhile: Discard
      dropped the page's form and asked for a new period whose Create then refuses (Astra 4, Opus L1 —
      `calendar-gap-covered-during-question`, through both buttons);
   4. the bell's bug-report tap named no door, so the test set-ups' check could not see it (Opus L2).

   Written FIRST and seen failing on 9ca9240e6, but for the controls (the target still there: Discard goes through, as
   before). The world: three squadrons (withThird) — Hunter (admin of 142, Plan of 149, only views 150); Ranger, 142's
   member. Tests press as a person does. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, third, signInAs, PID, moveMan, at } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { CURPAGE } from '../state/view'
import { homeOn, todayIso } from '../state/units'
import { requestAccess, declineRequest, unseenRequests } from '../state/accounts'
import { bellRequests, newestBellRequest } from '../state/belltap'
import { fileReport, bugAlert } from '../state/reports'
import { BUG_CATS } from '../state/reports-model'
import { createWar } from '../leavewar/state/store'
import { oilPendingFor, openNewPeriod } from '../leavewar/sync'
import { pageUnit } from '../state/perms'
import { peekNewWarAsk } from '../leavewar/ui/warask'
import { INSTALLED } from '../testing/entry-checker'
import { INPEDIT, OILASK, setDaysWin } from './pops'
import { commitNewInput } from './inputedit'
import { discardStanding } from './discard'
import { openAdminUsers } from './adminopen'
import { $, tid, app, press, settle, doing, guardTeardown, topPick, openAddForm, typeIn, goAdmin, goTracker, chartEdit, C, saver, answeringSaver } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let unToast: (() => void) | null = null
let unPress: (() => void) | null = null
afterEach(async () => { unToast?.(); unToast = null; unPress?.(); unPress = null; await guardTeardown() })

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
const addForm = () => ($('#accAddBlock') ? { cs: ($('#accAddCs') as HTMLInputElement)?.value, ini: ($('#accAddIni') as HTMLInputElement)?.value } : null)
const TWO = { cs: 'Bandit', ini: 'BK' }
const bandit = () => Object.values(PEOPLE).some((p: any) => p && p.cs === 'Bandit')
async function addPersonTwo() {
  await openAddForm()
  await typeIn('#accAddCs', 'Bandit')
  await act(async () => { ($('#accAddIni') as HTMLElement).focus() })
  await typeIn('#accAddIni', 'BK')
}
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
function toasts(): string[] {
  const said: string[] = []
  const was = HOOKS.toast
  HOOKS.toast = (...a: any[]) => { said.push(String(a[0])); return (was as any)?.(...a) }
  unToast = () => { HOOKS.toast = was }
  return said
}
const TYPED = 'KEEP THIS REPORT'
const helpKept = () => [CURPAGE, ($('#bugCat') as HTMLSelectElement | null)?.value ?? null, ($('#bugText') as HTMLTextAreaElement | null)?.value ?? null]
const HELP = ['help', BUG_CATS[1], TYPED]
async function helpTyped() {
  await press($('#topnav a[data-page="help"]'), 'the Help tab')
  expect($('#bugFile'), 'the premise: Help\'s form').not.toBeNull()
  await act(async () => { fireEvent.change($('#bugCat')!, { target: { value: BUG_CATS[1] } }) })
  await act(async () => { ($('#bugText') as HTMLElement).focus() })
  await act(async () => { fireEvent.change($('#bugText')!, { target: { value: TYPED } }) })
  await settle()
}
/** the clock past midnight with nothing redrawn (ui/msq-s2-u3-edit.test.tsx's: no focus event, so the app is not woken) */
function midnightQuietly() {
  const d = new Date()
  vi.setSystemTime(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1))
}

/* ================= item 1 — "Edit on 142 →" ================= */
describe('G1-fix8 item 1 — "Edit on 142 →", the man moved to another squadron while the card stands (Astra 2)', () => {
  const link = () => $('#page-admin #accEdEditOn')
  /** Hunter on 149's Admin → Users */
  async function on149() {
    await app('hunter')
    await topPick('u149')
    await doing(() => { openAdminUsers({}) })
    expect([UNIT, CURPAGE], 'the premise: 149\'s Admin → Users').toEqual(['u149', 'admin'])
  }
  /** Ranger's (142's member) short row open under "▸ 142", its link drawn */
  async function openRanger() {
    const head = $('#page-admin [data-testid="acc-folds"] [data-fold="u142"]')
    expect(head, 'the premise: "▸ 142" drawn').not.toBeNull()
    if (head!.getAttribute('aria-expanded') !== 'true') await press(head, '"▸ 142"')
    await press($(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.ranger}"] .acc-tap`), 'his row')
    expect(link(), 'the premise: "Edit on 142 →"').not.toBeNull()
  }
  const rangerOpenWhole = () => !!$(`#page-admin .acc-row[data-person="${PID.ranger}"]`)?.classList.contains('od-row-on')

  it('"Add a person" typed, the link pressed, his move to 150 landing while the card stands: Discard — still 149, "Add a person" as typed, nothing picked', async () => {
    await on149()
    expect(moveMan(PID.ranger, third.u150), 'the premise: Ranger moves to 150 from tomorrow').toMatchObject({ ok: true })
    await addPersonTwo()
    await openRanger()
    expect(addForm(), 'the premise: "Add a person" kept beside his row').toEqual(TWO)
    await deskPress(link(), '"Edit on 142 →"')
    expect(cardSub(), 'the premise: the card, naming "Add a person"').toBe('Add a person')
    midnightQuietly()
    expect(homeOn(PID.ranger, todayIso()), 'the premise: Ranger is 150\'s now').toBe(third.u150)
    expect([UNIT, !!discardStanding()], 'the premise: still 149, the card still standing').toEqual(['u149', true])
    await press(tid('discard-go'), 'Discard')
    expect(UNIT, 'nothing picked: 142\'s page has no whole row of his to open').toBe('u149')
    expect(CURPAGE).toBe('admin')
    expect(addForm(), '"Add a person" as typed').toEqual(TWO)
    expect(bandit(), 'nothing added').toBe(false)
    expect(discardStanding(), 'no second card').toBeNull()
  })
  it('(control) he is still 142\'s: Discard — 142, his whole row open, the form gone', async () => {
    await on149()
    await addPersonTwo()
    await openRanger()
    await deskPress(link(), '"Edit on 142 →"')
    expect(cardSub(), 'the premise: the card').toBe('Add a person')
    expect(homeOn(PID.ranger, todayIso()), 'the premise: Ranger still 142\'s').toBe('u142')
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, CURPAGE, rangerOpenWhole()]).toEqual(['u142', 'admin', true])
    expect(addForm(), 'the form gone').toBeNull()
  })
  it('unsaved chart edits instead, his move landing while the Tracker\'s question stands: "Discard them" — a Stay: the chart edits kept, still 149', async () => {
    await app('hunter')
    await topPick('u149')
    await goTracker()
    await chartEdit()
    await doing(() => { openAdminUsers({}) })
    expect([UNIT, CURPAGE], 'the premise: 149\'s Admin → Users').toEqual(['u149', 'admin'])
    expect(moveMan(PID.ranger, third.u150), 'the premise: Ranger moves to 150 from tomorrow').toMatchObject({ ok: true })
    await openRanger()
    await deskPress(link(), '"Edit on 142 →"')
    await vi.waitFor(() => expect(C.dlg?.msg, 'the premise: the Tracker\'s question').toContain('Save them before switching to 142?'), { timeout: 5000, interval: 10 })
    midnightQuietly()
    expect(homeOn(PID.ranger, todayIso()), 'the premise: Ranger is 150\'s now').toBe(third.u150)
    await press($('#dlgAlt'), 'Discard them')
    await settle()
    expect([UNIT, C.sylDirty], 'a Stay: 149, the chart edits kept').toEqual(['u149', true])
  })
})

/* ================= item 2 — the lit bell's access request ================= */
describe('G1-fix8 item 2 — the lit bell\'s access request is the one pressed, never another after Discard (Astra 3)', () => {
  function ask(mail: string, cs: string, ini: string, unit: string, h: number, m: number) {
    at('2026-07-15', h, m)
    signInAs(mail)
    expect(requestAccess({ cs, ini, seat: 'FCP', cat: 'C' }, unit), `the premise: ${cs}'s request made`).toBeNull()
  }
  /** two unseen requests — the older for 142, the newest for 149 — Hunter on 142's Help with a report typed, the bell pressed */
  async function bellOverHelp() {
    await app('hunter')
    ask('old142@mail', 'Old142', 'O1', 'u142', 9, 0)
    ask('new149@mail', 'New149', 'N1', 'u149', 9, 1)
    signInAs('hunter'); await doing(() => {})
    expect(bellRequests().map(r => r.unit).sort(), 'the premise: both light his bell').toEqual(['u142', 'u149'])
    expect(newestBellRequest()?.unit, 'the premise: the newest is 149\'s').toBe('u149')
    expect(UNIT, 'the premise: 142 in view').toBe('u142')
    await helpTyped()
    const said = toasts()
    await press($('#notifyBell'), 'the lit bell')
    expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
    expect(helpKept(), 'the premise: Help as typed').toEqual(HELP)
    return said
  }
  const waitingSaid = (said: string[]) => said.filter(s => /waiting for access/.test(s))
  it('the 149 request answered while the card stands, 142\'s still waiting: Discard — Help and both fields kept, 142, no "waiting for access" said', async () => {
    const said = await bellOverHelp()
    const rq149 = unseenRequests().find(r => r.unit === 'u149')!
    await doing(() => { expect(declineRequest(rq149.id), 'the premise: the 149 request answered').toBeNull() })
    expect(bellRequests().map(r => r.unit), 'the premise: only 142\'s waits now').toEqual(['u142'])
    expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, ...helpKept()], 'Help kept: the request pressed is gone, and no other is taken under his answer').toEqual(['u142', ...HELP])
    expect(waitingSaid(said), 'nothing said').toEqual([])
    expect(discardStanding(), 'no second card').toBeNull()
    expect(bellRequests().length, '142\'s request still unseen, the bell still lit').toBe(1)
  })
  it('(control) both still waiting: Discard — 149, Admin → Users, "1 waiting for access to 149"', async () => {
    const said = await bellOverHelp()
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, CURPAGE, waitingSaid(said)]).toEqual(['u149', 'admin', ['1 waiting for access to 149']])
  })
})

/* ================= item 2 — the bell's OIL tap, which ran the whole bell again ================= */
describe('G1-fix8 item 2 — the bell\'s OIL tap is the question pressed, never another after Discard', () => {
  function file(start: string): any {
    const before = new Set(INPUTS.map((r: any) => r.iid))
    expect(commitNewInput({ allday: true, half: '', sTime: '', eTime: '', remarks: '', sans: null, docIds: [], person: PID.hunter, type: 'Duty', start, end: start, title: 'Weekend duty' } as any), `filed: ${start}`).toBe(true)
    return INPUTS.find((r: any) => !before.has(r.iid))
  }
  /** Hunter with two 142 weekend duties unanswered, on 149's Help with a report typed, the bell pressed */
  async function bellOverHelp() {
    await app('hunter')
    file('2026-07-18'); file('2026-07-19')
    await doing(() => {})
    const pending = oilPendingFor(PID.hunter).map(h => String(h.iid))
    expect(pending.length, 'the premise: two OIL questions wait').toBe(2)
    await topPick('u149')
    await helpTyped()
    await press($('#notifyBell'), 'the bell')
    expect(discardStanding(), 'the premise: the card stands (the tap brings 142 into view and leaves Help)').not.toBeNull()
    expect([UNIT, ...helpKept()], 'the premise: 149, Help as typed').toEqual(['u149', ...HELP])
    return pending
  }
  it('the question pressed gone while the card stands (its input deleted), another still waiting: Discard — 149, Help and both fields kept, no window, no OIL question', async () => {
    const pending = await bellOverHelp()
    await doing(() => { INPUTS.splice(INPUTS.findIndex((r: any) => String(r.iid) === pending[0]), 1) })
    expect(oilPendingFor(PID.hunter).map(h => String(h.iid)), 'the premise: only the other waits now').toEqual([pending[1]])
    expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, ...helpKept()], 'Help kept: the question pressed is gone, and no other is taken under his answer').toEqual(['u149', ...HELP])
    expect([INPEDIT, OILASK], 'no window, no OIL question').toEqual([null, null])
  })
  it('(control) both still waiting: Discard — 142, Inputs, the window of the question pressed', async () => {
    const pending = await bellOverHelp()
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, CURPAGE, String(INPEDIT?.iid)]).toEqual(['u142', 'inputs', pending[0]])
  })
})

/* ================= item 3 — the Calendar's leave-period buttons ================= */
describe('G1-fix8 item 3 — the Calendar\'s leave-period buttons, a period made over those dates while the card stands (Astra 4, Opus L1)', () => {
  const Y = 2031
  const asked = () => !!peekNewWarAsk() || !!tid('war-sheet')
  async function ready() {
    await app('hunter')
    await doing(() => { expect(createWar('Q1', `${Y}-01-01`, `${Y}-03-31`), 'the premise: Q1 made').toBe('created') })
    await goAdmin('Users')
    await addPersonTwo()
    await doing(() => setDaysWin(`${Y}-03-01`))
    expect(tid('win-days'), 'the premise: the Calendar up').not.toBeNull()
  }
  /** a holiday on a date no period covers, Save pressed: kept waiting, its "Add a leave period for …" offered */
  async function holidayWaiting() {
    await press(tid('hol-add'), '+ Add')
    await typeIn('[data-testid="hol-name"]', 'National Day')
    const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
    const calAt = () => { const [m, y] = tid('holcal-title')!.querySelector('.dcal-my')!.textContent!.trim().split(/\s+/); return +y! * 12 + MONTHS.indexOf(m!.toLowerCase()) }
    for (let d = Y * 12 + 7 - calAt(); d !== 0; d += d > 0 ? -1 : 1) await press(tid(d > 0 ? 'holcal-next' : 'holcal-prev'), 'the calendar\'s arrow')
    await press(tid(`holcal-day-${Y}-08-09`), 'a day on its calendar')
    await press(tid(`holcal-day-${Y}-08-09`), 'the same day again')
    await press(tid('hol-save'), 'Save')
    expect(tid('hol-wait-period'), 'the premise: "Add a leave period for …" offered').not.toBeNull()
  }
  const BUTTONS: Array<{ what: string; ready: () => Promise<void>; at: () => HTMLElement | null }> = [
    { what: '"Add a period for …" on the year\'s list', ready: async () => {}, at: () => tid(`hol-new-period-${Y}-04-01`) },
    { what: '"Add a leave period for …" in the waiting holiday form', ready: holidayWaiting, at: () => tid('hol-wait-period') },
  ]
  for (const b of BUTTONS) {
    it(`${b.what}: the rest of the year covered while the card stands: Discard — still Admin, "Add a person" as typed, no new period asked for`, async () => {
      await ready()
      await b.ready()
      await press(b.at(), b.what)
      expect(cardSub(), 'the premise: the card, naming "Add a person"').toBe('Add a person')
      await doing(() => { expect(createWar(`Rest of ${Y}`, `${Y}-04-01`, `${Y}-12-31`), 'the premise: the covering period made').toBe('created') })
      expect(discardStanding(), 'the premise: the card still stands').not.toBeNull()
      expect(addForm(), 'the premise: "Add a person" as typed').toEqual(TWO)
      await press(tid('discard-go'), 'Discard')
      expect(CURPAGE, 'still Admin: a new period over those dates would be refused').toBe('admin')
      expect(addForm(), '"Add a person" as typed').toEqual(TWO)
      expect(asked(), 'no new period asked for').toBe(false)
      expect(discardStanding(), 'no second card').toBeNull()
    })
    it(`(control) ${b.what}, the dates still uncovered: Discard — the Leave War, its new period asked for, the form gone`, async () => {
      await ready()
      await b.ready()
      await press(b.at(), b.what)
      expect(cardSub(), 'the premise: the card').toBe('Add a person')
      await press(tid('discard-go'), 'Discard')
      expect([CURPAGE, asked(), addForm(), bandit()]).toEqual(['leavewar', true, null, false])
    })
  }
})

/* ================= item 4 — the bell's bug-report tap names its door ================= */
describe('G1-fix8 item 4 — the bell\'s bug-report tap reaches the page door as the bell\'s press (Opus L2)', () => {
  it('the page door is told door \'bell\', with its `still` — so the test set-ups\' check sees it like every other bell press', async () => {
    signInAs('osprey'); expect(fileReport('Quals', 'The quals page froze'), 'the premise: a report filed').not.toBeNull()
    signInAs('saber'); await doing(() => {})
    await app('saber')
    expect(bugAlert(), 'the premise: the report lights his bell').toBe(true)
    const seen: Array<[string | undefined, boolean]> = []
    const was = INSTALLED.hooks.press
    INSTALLED.hooks.press = (door, opts) => { seen.push([door, typeof opts.still === 'function']); was?.(door, opts) }
    unPress = () => { INSTALLED.hooks.press = was }
    await press($('#notifyBell'), 'the lit bell')
    expect(CURPAGE, 'the premise: Help opened').toBe('help')
    expect(seen, 'one press at the page door: the bell\'s, with its still').toEqual([['bell', true]])
  })
})

/* ================= G1'S NINTH FIX ROUND (chat 332, 9 Dec 26 — the coordinator's prompt D:/raptor-work/332/g1-fix9-builder-prompt.md
   over the three blind reads of fix round 8; his D2233) =================
   item 1 — "Edit on 142 →", the man DELETED while the card stands (Astra's read of fix round 8, finding 1): a deleted man
   keeps his home history, so the press's `still` (an admin of his home, the man still its own) answered true — Discard
   dropped "Add a person" and went to 142, where he has no row; "Discard them" dropped the chart edits the same way. The
   host's proof, taken in, with the save-wait case Astra asks for. Seen failing first on bacebeaf4. */
describe('G1-fix9 item 1 — "Edit on 142 →", the man deleted while the card stands (Astra 1)', () => {
  const link = () => $('#page-admin #accEdEditOn')
  async function on149() {
    await app('hunter')
    await topPick('u149')
    await doing(() => { openAdminUsers({}) })
    expect([UNIT, CURPAGE], 'the premise: 149\'s Admin → Users').toEqual(['u149', 'admin'])
  }
  async function openRanger() {
    const head = $('#page-admin [data-testid="acc-folds"] [data-fold="u142"]')
    expect(head, 'the premise: "▸ 142" drawn').not.toBeNull()
    if (head!.getAttribute('aria-expanded') !== 'true') await press(head, '"▸ 142"')
    await press($(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${PID.ranger}"] .acc-tap`), 'his row')
    expect(link(), 'the premise: "Edit on 142 →"').not.toBeNull()
  }
  /** a deletion coming in from another admin: the man marked deleted and archived, his home history as it was */
  const deleteRanger = async () => {
    await doing(() => {
      Object.assign((PEOPLE as any)[PID.ranger], { deleted: true, deletedFrom: todayIso(), archived: true, archivedBy: 'del' })
    })
    expect((PEOPLE as any)[PID.ranger].deleted, 'the premise: Ranger deleted').toBe(true)
    expect(homeOn(PID.ranger, todayIso()), 'the premise: his home history unchanged').toBe('u142')
  }
  const rangerOpenWhole = () => !!$(`#page-admin .acc-row[data-person="${PID.ranger}"]`)?.classList.contains('od-row-on')

  it('"Add a person" typed, the link pressed, Ranger deleted while the card stands: Discard — still 149, the form as typed, nothing picked', async () => {
    await on149()
    await addPersonTwo()
    await openRanger()
    await deskPress(link(), '"Edit on 142 →"')
    expect(cardSub(), 'the premise: the card, naming "Add a person"').toBe('Add a person')
    await deleteRanger()
    expect(!!discardStanding(), 'the premise: the card still standing').toBe(true)
    await press(tid('discard-go'), 'Discard')
    expect([UNIT, CURPAGE], 'still 149\'s Admin: 142\'s page has no row of his to open').toEqual(['u149', 'admin'])
    expect(addForm(), '"Add a person" as typed').toEqual(TWO)
    expect(bandit(), 'nothing added').toBe(false)
    expect(rangerOpenWhole(), 'no row of his opened').toBe(false)
    expect(discardStanding(), 'no second card').toBeNull()
  })
  it('unsaved chart edits, Ranger deleted while the Tracker\'s question stands: "Discard them" — a Stay: the chart edits kept, still 149', async () => {
    await app('hunter')
    await topPick('u149')
    await goTracker()
    await chartEdit()
    await doing(() => { openAdminUsers({}) })
    await openRanger()
    await deskPress(link(), '"Edit on 142 →"')
    await vi.waitFor(() => expect(C.dlg?.msg, 'the premise: the Tracker\'s question').toContain('Save them before switching to 142?'), { timeout: 5000, interval: 10 })
    await deleteRanger()
    await press($('#dlgAlt'), 'Discard them')
    await settle()
    expect([UNIT, C.sylDirty], 'a Stay: 149, the chart edits kept').toEqual(['u149', true])
  })
  it('the pick waiting for a save, Ranger deleted meanwhile, the save landed: nothing is picked, no row of his opened', async () => {
    await on149()
    await openRanger()
    const s = answeringSaver()
    try {
      s.change()
      await press(link(), '"Edit on 142 →"')
      expect(UNIT, 'the premise: the pick waits for the save').toBe('u149')
      await deleteRanger()
      await s.answer(true)
      await act(async () => { await new Promise(r => setTimeout(r, 30)) })
      await settle()
      expect({ unit: UNIT, open: rangerOpenWhole() }).toEqual({ unit: 'u149', open: false })
    } finally { saver.status = 'idle' }
  })
  it('(control) the save landed, Ranger still 142\'s: 142, his whole row open', async () => {
    await on149()
    await openRanger()
    const s = answeringSaver()
    try {
      s.change()
      await press(link(), '"Edit on 142 →"')
      expect(UNIT, 'the premise: the pick waits for the save').toBe('u149')
      await s.answer(true)
      await act(async () => { await new Promise(r => setTimeout(r, 30)) })
      await settle()
      expect({ unit: UNIT, open: rangerOpenWhole() }).toEqual({ unit: 'u142', open: true })
    } finally { saver.status = 'idle' }
  })
})

/* item 2 — openNewPeriod's built-in `still`, on the road that brings his own squadron back first (the security read of fix
   round 8, S9-1): its first statement asks the page door with no door named, which keeps `{ door: 'page', opts: {} }` for
   the turn; its page change, naming no door either, was then handed that kept door — without its `still`. So a period made
   over the dates while the card stood, Discard dropped Help's report and went to the Leave War, with no new period asked
   for. A DIRECT CALL NO BUTTON MAKES TODAY: both callers are the Calendar's buttons, and the Calendar is never up on a
   squadron he only views. The reader's proof, taken in, with its control. Seen failing first on fc2fef389. */
describe('G1-fix9 item 2 — openNewPeriod called from a squadron he only views: a direct call, no button reaches it today (security S9-1)', () => {
  const FROM = '2031-08-01', TO = '2031-08-31'
  async function called() {
    await app('hunter')
    await topPick(third.u150)
    expect([UNIT, pageUnit('own')], 'the premise: 150 in view, his own pages 142\'s').toEqual([third.u150, 'u142'])
    await helpTyped()
    await act(async () => { openNewPeriod(FROM, TO) })
    await settle()
    expect(discardStanding(), 'the premise: the card stands').not.toBeNull()
    expect(helpKept(), 'the premise: Help as typed').toEqual(HELP)
  }
  it('a period made over the dates while the card stands: Discard — Help as typed, still 150, no new period asked for', async () => {
    await called()
    await doing(() => { expect(createWar('Cover', '2031-01-01', '2031-12-31'), 'the premise: the covering period made').toBe('created') })
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect(helpKept(), 'Help kept as typed').toEqual(HELP)
    expect(UNIT, 'still 150').toBe(third.u150)
    expect(!!peekNewWarAsk(), 'no new period asked for').toBe(false)
    expect(discardStanding(), 'no second card').toBeNull()
  })
  it('(control) the dates still free: Discard — 142\'s Leave War, its new period asked for', async () => {
    await called()
    await press(tid('discard-go'), 'Discard')
    await settle()
    expect([UNIT, CURPAGE], '142\'s Leave War').toEqual(['u142', 'leavewar'])
    expect(!!peekNewWarAsk() || !!tid('war-sheet'), 'the new period asked for').toBe(true)
  })
})
