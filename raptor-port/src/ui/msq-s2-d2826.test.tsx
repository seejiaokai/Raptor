// @vitest-environment jsdom
/* "ADD A PERSON" HALF TYPED WHEN HIS OWN MOVE TO ANOTHER SQUADRON LANDS AT MIDNIGHT (his D2826, 27 Nov 26; with no callsign
   typed his D2902, 28 Nov 26). The brief: docs/superpowers/briefs/2026-11-28-msq-s2-d2826-u2l-brief.md, Brief 1, with the
   orchestrator's decisions (a)–(j) at its head; the plan's §8 (docs/superpowers/plans/2026-11-27-msq-s2-open-work-judge.md).
   The add form is the third entry of the page's one record of open work, judged by the one judge with the row and Give
   access: closed by his own move with the note "You are 150’s from today, so Bandit was not added to 142." — for a
   master admin who keeps the Admin page and an admin who loses it alike; closed silently by anything else (a reading,
   (d)); nothing typed closes silently ((c)). Every press judges it first: a press after his move sends nothing. The Post
   in box he never set shows today, worked out in its own draw, and Add sends the day drawn.
   The real note display — the app's own toast and its one batch, as main.tsx installs them — is used wherever a note is
   checked, so "once" and "in one line, in order" are what reaches the screen.
   The world: three squadrons (withThird — his D2630), Wed 15 Jul 26, 09:00. Saber — master admin, home 142; Hunter —
   142's admin, Plan of 149, View of 150; Kestrel — 149's admin; Ranger — 142's member; Mako — 150's own admin. Bandit is a
   callsign nobody holds (a premise of every test that types it). */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { StrictMode, useState } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { discardStanding } from './discard'
import { withThird, third, signInAs, PID, ACCT, SIGN, moveMan, on, pastMidnight } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { App } from './App'
import { useVersion } from './useStore'
import { changedWhileOpenWords, notAddedWords, memberNotAddedWords } from './useraccess-model'
import { accountsLoad, requestAccess, requestByName, saveAccess, sessionFor, signIn, updateAccount, addPersonAndAccount, ACCOUNTS_LIST } from '../state/accounts'
import { updatePersonField } from '../state/quals-write'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso, homeOn } from '../state/units'
import { pickSquadron } from '../state/pick'
import { pageUnit } from '../state/perms'
import { PEOPLE, nameToId } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { notify } from '../state/store'
import { CURPAGE, setPage } from '../state/view'
import { effectiveToday, deletePerson } from '../state/person-delete'
import { archivePerson } from '../leavewar/sync'
import { toast as realToast, toastBatch } from './toast'
import { workOn } from './guard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

/* A SPY ON THE ADD DOOR (as msq-s2-rejudge8.test.tsx spies its doors): every call recorded and passed to the real door.
   The post-in date is the call's 4th argument, the squadron named the 5th. */
const spy = vi.hoisted(() => ({
  calls: [] as unknown[][],
  on(real: Record<string, unknown>, names: string[], into: unknown[][]): Record<string, unknown> {
    const door = (name: string) => (...a: unknown[]) => { into.push([name, ...a]); return (real[name] as (...x: unknown[]) => unknown)(...a) }
    const doors: Record<string, unknown> = Object.fromEntries(names.map(n => [n, door(n)]))
    const live: Record<string, unknown> = {}
    for (const k of Object.keys(real)) Object.defineProperty(live, k, { enumerable: true, get: () => (k in doors ? doors[k] : real[k]) })
    return live
  },
}))
vi.mock('../state/accounts', async importOriginal => spy.on(await importOriginal<Record<string, unknown>>(), ['addPersonAndAccount'], spy.calls))
const adds = () => spy.calls.filter(c => c[0] === 'addPersonAndAccount')

withThird()
let appPage: ReturnType<typeof render> | null = null
let realBatch: typeof HOOKS.toastBatch | null = null
beforeEach(() => {
  /* (the world's own set-up adds Mako through the same door — not this test's) */
  spy.calls.length = 0
  document.getElementById('toastEl')?.remove()
})
afterEach(() => {
  if (appPage) { appPage.unmount(); appPage = null }
  cleanup()
  if (realBatch) { HOOKS.toastBatch = realBatch; realBatch = null }
  spy.calls.length = 0
})

/* the real note display, from this point of the test on */
function realNotes(): void {
  realBatch = HOOKS.toastBatch
  vi.mocked(HOOKS.toast).mockClear()
  vi.mocked(HOOKS.toast).mockImplementation(((m: any, k: any, pt: any) => realToast(m, k, pt)) as any)
  HOOKS.toastBatch = toastBatch as any
}
const shownNote = () => String(document.getElementById('toastEl')?.textContent ?? '')
const timesShown = (s: string) => shownNote().split(s).length - 1
const timesSaid = (s: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === s).length
const said = () => vi.mocked(HOOKS.toast).mock.calls.map(c => String(c[0]))
const reload = () => { unitsLoad(); accountsLoad() }
const isOnAnyRoster = (cs: string) => Object.values(PEOPLE).some((p: any) => p && !p.deleted && String(p.cs).toLowerCase() === cs.toLowerCase())
const NOT_ADDED_142 = 'You are 150’s from today, so Bandit was not added to 142.'
/* his D2962 (29 Nov 26) and his D2961 (29 Nov 26) — the words exactly */
const NEW_DAY = 'It is a new day, so Post in now shows today. Check it, then press Add person again.'
const MEMBER_149 = 'You are a member of 149 from today, so Bandit was not added.'
const MEMBER_149_NO_ONE = 'You are a member of 149 from today, so no one was added.'
/* another admin's change, landing under the signed-in person (as msq-s2-rejudge8.test.tsx asOther) */
function asOther<T>(who: keyof typeof SIGN, fn: () => T): T {
  const s0 = SESSION, me0 = ME
  const s1 = sessionFor(signIn(SIGN[who][0], SIGN[who][1]) as any)
  setSession(s1); setMe(s1.pid)
  try { return fn() } finally { setSession(s0); setMe(me0) }
}
/* Saber's move to 150, from tomorrow (Thu 16 Jul): only a master admin moves a master admin (D2249), so Kestrel is made
   one first, by Saber */
function saberMovesTomorrow(): void {
  signInAs('saber')
  expect(saveAccess(ACCT.kestrel, { master: true }), 'setup: Kestrel made a master admin').toBeNull()
  signInAs('kestrel')
  expect(moveMan(PID.saber, third.u150), 'setup: Saber moved to 150').toMatchObject({ ok: true })
}
function hunterMovesTomorrow(): void {
  signInAs('saber')
  expect(moveMan(PID.hunter, third.u150), 'setup: Hunter moved to 150').toMatchObject({ ok: true })
}
/* Hunter (142's admin, Plan of 149) moved TO 149 from tomorrow, by Saber — where his move makes him a member (K3) */
function hunterMovesTo149Tomorrow(): void {
  signInAs('saber')
  expect(moveMan(PID.hunter, 'u149'), 'setup: Hunter moved to 149').toMatchObject({ ok: true })
}

/* ---- the list drawn alone (it redraws on the store's version, as the Admin page does around it) ---- */
let setShown: (v: boolean) => void = () => {}
let setOpenNew: (n: number) => void = () => {}
function Live() {
  useVersion()
  const [s, set] = useState(true); setShown = set
  const [n, setN] = useState(0); setOpenNew = setN
  return <UsersPanel shown={s} openNew={n} />
}
function panel(o: { strict?: boolean } = {}) {
  const page = render(o.strict ? <StrictMode><Live /></StrictMode> : <Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const press = async (sel: string) => { const el = $(sel); expect(el, `the control ${sel}`).not.toBeNull(); await act(async () => { fireEvent.click(el!) }) }
  const type = async (sel: string, v: string) => { await act(async () => { fireEvent.change($(sel)!, { target: { value: v } }) }) }
  const open = async (pid: string) => { await act(async () => { fireEvent.click($(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`)!) }) }
  return { $, press, type, open }
}
type Panel = ReturnType<typeof panel>
/* the form opened by its own button and Bandit typed, with his seat and CAT */
async function typeBandit(p: Panel, o: { cs?: boolean } = {}) {
  expect(nameToId('Bandit'), 'premise: nobody holds the callsign Bandit').toBeUndefined()
  if (!p.$('#accAddBlock')) await p.press('#accAddOpen')
  if (o.cs !== false) await p.type('#accAddCs', 'Bandit')
  await p.type('#accAddSeat', 'FCP')
  await p.type('#accAddCat', 'B')
  expect(workOn('addperson'), 'premise: the form counted').toBe(true)
}
const redraw = async () => { await act(async () => { notify() }) }
/* a day pressed in the real calendar of a date box — never the value set by hand */
async function pickIn(box: string, iso: string) {
  await act(async () => { fireEvent.click(document.querySelector(box)!) })
  const day = document.querySelector<HTMLElement>(`.dcal-layer [data-iso="${iso}"]`)
  expect(day, `the calendar's day ${iso}`).not.toBeNull()
  await act(async () => { fireEvent.click(day!) })
}
const boxDay = (box: string) => document.querySelector(box)?.getAttribute('data-value') ?? null

/* ---- the whole app ---- */
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const settle = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve() }) }
async function appOnAdmin(who: keyof typeof SIGN, o: { strict?: boolean; pick?: string } = {}) {
  signInAs(who)
  vi.spyOn(HOOKS, 'isPhone').mockReturnValue(false)
  appPage = render(o.strict ? <StrictMode><App /></StrictMode> : <App />)
  await settle()
  if (o.pick) await act(async () => { await pickSquadron(o.pick!) })
  await act(async () => { setPage('admin'); notify() })
  await settle()
  expect(CURPAGE, 'premise: the app is on the Admin page').toBe('admin')
}
const appPress = async (sel: string) => { const el = $(sel); expect(el, `the control ${sel}`).not.toBeNull(); await act(async () => { fireEvent.click(el!) }) }
const appType = async (sel: string, v: string) => { await act(async () => { fireEvent.change($(sel)!, { target: { value: v } }) }) }
async function appTypeBandit() {
  expect(nameToId('Bandit'), 'premise: nobody holds the callsign Bandit').toBeUndefined()
  if (!$('#accAddBlock')) await appPress('#accAddOpen')
  await appType('#accAddCs', 'Bandit')
  await appType('#accAddSeat', 'FCP')
  await appType('#accAddCat', 'B')
  expect(workOn('addperson'), 'premise: the form counted').toBe(true)
}

describe('the words (his D2826, D2902)', () => {
  it('a callsign typed: his D2826 words; none typed: his D2902 words — the curly apostrophe', () => {
    expect(notAddedWords('150', 'Bandit', '142')).toBe('You are 150’s from today, so Bandit was not added to 142.')
    expect(notAddedWords('150', '', '142')).toBe('You are 150’s from today, so no one was added to 142.')
  })
})

describe('his own move lands at midnight with "Add a person" half typed', () => {
  it('1. Saber (master admin), the list alone, strict mode: the page is 150\'s, the form closed and the opener back, the note once, nothing counted, Bandit added nowhere, the door never called', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    const p = panel({ strict: true })
    await typeBandit(p)
    realNotes()
    await act(async () => { pastMidnight() })
    expect(pageUnit('own'), 'premise: the app took his page to 150').toBe(third.u150)
    expect({
      form: !!p.$('#accAddBlock'), opener: !!p.$('#accAddOpen'), shown: timesShown(NOT_ADDED_142), said: timesSaid(NOT_ADDED_142),
      counted: workOn('addperson'), bandit: isOnAnyRoster('Bandit'), sent: adds().length,
    }).toEqual({ form: false, opener: true, shown: 1, said: 1, counted: false, bandit: false, sent: 0 })
    await redraw()
    expect(timesSaid(NOT_ADDED_142), 'not again on a later draw').toBe(1)
  })
  it('2. Hunter (142\'s admin), the whole app, strict mode: the Admin page goes, he is on 150\'s View-only Sched, the same note once, nothing added', async () => {
    hunterMovesTomorrow()
    await appOnAdmin('hunter', { strict: true })
    await appTypeBandit()
    realNotes()
    await act(async () => { pastMidnight() })
    await settle()
    expect({
      page: CURPAGE, adminPage: !!$('#page-admin.on'), form: !!$('#accAddBlock'), shown: timesShown(NOT_ADDED_142),
      said: timesSaid(NOT_ADDED_142), bandit: isOnAnyRoster('Bandit'), sent: adds().length,
    }).toEqual({ page: 'viewsched', adminPage: false, form: false, shown: 1, said: 1, bandit: false, sent: 0 })
  })
  it('3. Hunter on 149 by his Plan, 149 picked, Bandit typed on 149\'s page; his move to 150: "…so Bandit was not added to 149."', async () => {
    hunterMovesTomorrow()
    await appOnAdmin('hunter', { pick: 'u149' })
    expect(pageUnit('own'), 'premise: 149\'s page by his Plan').toBe('u149')
    await appTypeBandit()
    realNotes()
    await act(async () => { pastMidnight() })
    await settle()
    const words = 'You are 150’s from today, so Bandit was not added to 149.'
    expect({ said: timesSaid(words), shown: timesShown(words), sent: adds().length, bandit: isOnAnyRoster('Bandit') })
      .toEqual({ said: 1, shown: 1, sent: 0, bandit: false })
  })
  it('(e) Saber (master admin) working 149 by a pick when his home moves 142 → 150: the pick stays on 149, the form closes, "…so Bandit was not added to 149."', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    await act(async () => { await pickSquadron('u149') })
    const p = panel()
    expect(pageUnit('own'), 'premise: 149\'s page by his pick').toBe('u149')
    await typeBandit(p)
    realNotes()
    await act(async () => { pastMidnight() })
    expect(pageUnit('own'), 'premise: the pick stays on 149').toBe('u149')
    expect(homeOn(PID.saber, todayIso()), 'premise: his home is 150 from today').toBe(third.u150)
    const words = 'You are 150’s from today, so Bandit was not added to 149.'
    expect({ form: !!p.$('#accAddBlock'), said: timesSaid(words), shown: timesShown(words), sent: adds().length })
      .toEqual({ form: false, said: 1, shown: 1, sent: 0 })
  })
  it('4. the press with nothing redrawn: midnight passed with his move and the app\'s wake not yet fired; Add pressed: nothing sent, the form closes, the note once', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    const p = panel()
    await typeBandit(p)
    realNotes()
    on(16, 0, 1); reload()
    expect(p.$('#accAddBlock'), 'premise: nothing redrawn — the form still up').not.toBeNull()
    expect(homeOn(PID.saber, todayIso()), 'premise: his home is 150 from today').toBe(third.u150)
    await p.press('#accAdd')
    expect({ sent: adds().length, form: !!p.$('#accAddBlock'), said: timesSaid(NOT_ADDED_142), shown: timesShown(NOT_ADDED_142), bandit: isOnAnyRoster('Bandit') })
      .toEqual({ sent: 0, form: false, said: 1, shown: 1, bandit: false })
    await redraw()
    expect(timesSaid(NOT_ADDED_142), 'not again on the draw after').toBe(1)
  })
  it('5. three at once, strict mode: Ranger\'s row changed, Give access changed (Newface) and Bandit typed, all on screen; his move: one note holding the three sentences in order — the row, Give access, the add — once each', async () => {
    saberMovesTomorrow()
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142'), 'setup: Newface asks to join 142').toBeNull()
    signInAs('saber')
    const p = panel({ strict: true })
    await p.press('[data-approve]')
    await p.type('#apvRole', 'admin')
    await p.open(PID.ranger)
    await p.type('#accEdName', 'typed@mail')
    await typeBandit(p)
    expect({ row: workOn('userrow'), give: workOn('giveaccess'), add: workOn('addperson') }, 'premise: all three counted').toEqual({ row: true, give: true, add: true })
    realNotes()
    await act(async () => { pastMidnight() })
    const s = [changedWhileOpenWords('Ranger'), changedWhileOpenWords('Newface'), NOT_ADDED_142]
    expect(s.map(timesShown), 'each once, on screen').toEqual([1, 1, 1])
    expect(s.map(timesSaid), 'each said once').toEqual([1, 1, 1])
    const at = s.map(x => shownNote().indexOf(x))
    expect(at[0]! < at[1]! && at[1]! < at[2]!, `in order — the row, Give access, the add: ${shownNote()}`).toBe(true)
    expect({ row: workOn('userrow'), give: workOn('giveaccess'), add: workOn('addperson'), sent: adds().length })
      .toEqual({ row: false, give: false, add: false, sent: 0 })
  })
  it('6. no callsign typed (the seat and CAT only): his D2902 words, once', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    const p = panel()
    await typeBandit(p, { cs: false })
    realNotes()
    await act(async () => { pastMidnight() })
    const words = 'You are 150’s from today, so no one was added to 142.'
    expect({ form: !!p.$('#accAddBlock'), said: timesSaid(words), shown: timesShown(words) }).toEqual({ form: false, said: 1, shown: 1 })
  })
  it('7. (c) nothing typed: the form open and untouched; his move lands: the form closes, nothing said', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    const p = panel()
    await p.press('#accAddOpen')
    expect(workOn('addperson'), 'premise: untouched, not counted').toBe(false)
    realNotes()
    await act(async () => { pastMidnight() })
    expect({ form: !!p.$('#accAddBlock'), opener: !!p.$('#accAddOpen'), said: said() }).toEqual({ form: false, opener: true, said: [] })
  })
  it('(g) the form out of sight (another Admin card shown) when his move lands: the form is gone and the note is said', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    const p = panel()
    await typeBandit(p)
    await act(async () => { setShown(false) })
    realNotes()
    await act(async () => { pastMidnight() })
    await act(async () => { setShown(true) })
    expect({ form: !!p.$('#accAddBlock'), said: timesSaid(NOT_ADDED_142), counted: workOn('addperson') }).toEqual({ form: false, said: 1, counted: false })
  })
  it('10. Quals\' "+ Add person" opens the form too (its route through the Admin page): Bandit typed, his move, the note', async () => {
    saberMovesTomorrow()
    await appOnAdmin('saber')
    await act(async () => { setPage('quals'); notify() })
    await appPress('#qAddToggle')
    expect({ page: CURPAGE, form: !!$('#accAddBlock') }, 'premise: on Admin, the form open').toEqual({ page: 'admin', form: true })
    await appTypeBandit()
    realNotes()
    await act(async () => { pastMidnight() })
    await settle()
    expect({ form: !!$('#accAddBlock'), said: timesSaid(NOT_ADDED_142), sent: adds().length }).toEqual({ form: false, said: 1, sent: 0 })
  })
  it('11. after an add that succeeds the form stays open, empty, its entry taken again; his move then closes it silently', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    const p = panel()
    await typeBandit(p)
    await p.press('#accAdd')
    expect({ bandit: isOnAnyRoster('Bandit'), sent: adds().length, form: !!p.$('#accAddBlock'), cs: (p.$('#accAddCs') as HTMLInputElement).value, counted: workOn('addperson') })
      .toEqual({ bandit: true, sent: 1, form: true, cs: '', counted: false })
    realNotes()
    await act(async () => { pastMidnight() })
    expect({ form: !!p.$('#accAddBlock'), said: said() }).toEqual({ form: false, said: [] })
  })
})

describe('the date (the plan\'s §8, §1.3): a box he never set shows today, worked out in its own draw; Add sends the day drawn', () => {
  it('8. opened 15 Jul, Bandit typed, the date untouched; 16 Jul and a draw: the box reads 16 Jul, and Add posts him in on 16 Jul', async () => {
    signInAs('saber')
    const p = panel()
    await typeBandit(p)
    expect(boxDay('#accAddPostIn'), 'premise: it opened on today').toBe('2026-07-15')
    on(16); reload()
    await redraw()
    expect(boxDay('#accAddPostIn'), 'the box he never set shows today').toBe('2026-07-16')
    await p.press('#accAdd')
    expect(adds().map(c => c[4]), 'sent the day the box showed').toEqual(['2026-07-16'])
  })
  it('9. the day shown (15 Jul) pressed in the real calendar: it counts with nothing else typed, is kept across midnight and is sent as 15 Jul', async () => {
    signInAs('saber')
    const p = panel()
    await p.press('#accAddOpen')
    expect(workOn('addperson'), 'premise: untouched').toBe(false)
    await pickIn('#accAddPostIn', '2026-07-15')
    expect(workOn('addperson'), 'a date he picked counts, the day already shown too').toBe(true)
    await typeBandit(p)
    on(16); reload()
    await redraw()
    expect(boxDay('#accAddPostIn'), 'kept across midnight').toBe('2026-07-15')
    await p.press('#accAdd')
    expect(adds().map(c => c[4]), 'sent as picked').toEqual(['2026-07-15'])
  })
  /* RE-POINTED BY HIS D2962 (29 Nov 26): this test pinned the builder's own choice (f) — the form closed with D2730 Q13's
     "Bandit’s row changed while it was open, so nothing was saved. Open it again." His ruling keeps the form as typed,
     redraws the box on today and says "It is a new day, so Post in now shows today. Check it, then press Add person
     again." (Q13's words stay for an open row.) */
  it('(f) re-pointed by his D2962: a plain midnight, no move, the box never set, nothing redrawn; Add pressed: nothing sent, the form KEPT as typed, the box on today, his D2962 note once', async () => {
    signInAs('saber')
    const p = panel()
    await typeBandit(p)
    realNotes()
    on(16); reload()
    expect(boxDay('#accAddPostIn'), 'premise: nothing redrawn — the box still shows yesterday').toBe('2026-07-15')
    await p.press('#accAdd')
    expect({
      sent: adds().length, form: !!p.$('#accAddBlock'), cs: (p.$('#accAddCs') as HTMLInputElement | null)?.value ?? null,
      day: boxDay('#accAddPostIn'), said: timesSaid(NEW_DAY), shown: timesShown(NEW_DAY), all: said().length,
      rowWords: timesSaid(changedWhileOpenWords('Bandit')),
    }).toEqual({ sent: 0, form: true, cs: 'Bandit', day: '2026-07-16', said: 1, shown: 1, all: 1, rowWords: 0 })
  })
})

describe('(i) every press judges a changed add form beside it, its note said with the press\'s own in one line', () => {
  /* Saber's move landed past midnight with the app's wake not yet fired — nothing redrawn */
  const moveLandsUnseen = () => { on(16, 0, 1); reload() }
  it('a row\'s Save (the row itself still as it was opened, so it saves): its receipt, then the add form\'s note, in one line; nothing added', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    const p = panel()
    await p.open(PID.ranger)
    await p.type('#accEdName', 'typed@mail')
    await typeBandit(p)
    realNotes()
    moveLandsUnseen()
    await p.press('#accEdSave')
    const receipt = said()[0]!
    expect(receipt, 'the press\'s own words first').toBe('Saved')
    expect(timesShown(NOT_ADDED_142), shownNote()).toBe(1)
    expect(shownNote().indexOf(receipt) < shownNote().indexOf(NOT_ADDED_142), `the receipt first: ${shownNote()}`).toBe(true)
    expect({ form: !!p.$('#accAddBlock'), sent: adds().length }).toEqual({ form: false, sent: 0 })
  })
  it('a Give access press (its Post in box, never set, showing a day gone by): Give access\'s own note, then the add form\'s, in one line', async () => {
    saberMovesTomorrow()
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    signInAs('saber')
    const p = panel()
    await p.press('[data-approve]')
    await p.type('#apvRole', 'admin')
    await typeBandit(p)
    realNotes()
    moveLandsUnseen()
    await p.press('#apvGo')
    const s = [changedWhileOpenWords('Newface'), NOT_ADDED_142]
    expect(s.map(timesShown), shownNote()).toEqual([1, 1])
    expect(shownNote().indexOf(s[0]!) < shownNote().indexOf(s[1]!), 'the pressed one first').toBe(true)
    expect({ form: !!p.$('#accAddBlock'), request: !!requestByName('newface@mail'), sent: adds().length }).toEqual({ form: false, request: true, sent: 0 })
  })
  it('three at once (the walk\'s F-S19): Ranger\'s row (Role changed), Give access (CAT changed) and Bandit typed; his move lands with nothing redrawn; Give access pressed: ONE batch — Give access, the row, the add — each once; nothing said at the app\'s wake', async () => {
    saberMovesTomorrow()
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    signInAs('saber')
    const p = panel()
    await p.open(PID.ranger)
    const role = p.$('#accEdRole') as HTMLSelectElement
    await p.type('#accEdRole', role.value === 'admin' ? 'main' : 'admin')
    await p.press('[data-approve]')
    await p.type('#apvCat', 'D')
    await typeBandit(p)
    expect({ row: workOn('userrow'), give: workOn('giveaccess'), add: workOn('addperson') }, 'premise: all three counted').toEqual({ row: true, give: true, add: true })
    realNotes()
    moveLandsUnseen()
    expect(homeOn(PID.saber, todayIso()), 'premise: his home is 150 from today').toBe(third.u150)
    await p.press('#apvGo')
    const s = [changedWhileOpenWords('Newface'), changedWhileOpenWords('Ranger'), NOT_ADDED_142]
    expect(s.map(timesSaid), `each said once, at the press: ${JSON.stringify(said())}`).toEqual([1, 1, 1])
    expect(s.map(timesShown), `each once, on screen: ${shownNote()}`).toEqual([1, 1, 1])
    const at = s.map(x => shownNote().indexOf(x))
    expect(at[0]! < at[1]! && at[1]! < at[2]!, `in order — the pressed one, the row, the add: ${shownNote()}`).toBe(true)
    const atPress = said().length
    /* the app's wake: the posting clock sees the new day and redraws (pastMidnight's second half) */
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await redraw()
    expect(said().slice(atPress), 'nothing said at the wake or the draw after').toEqual([])
    expect(s.map(timesShown), `still the one batch on screen: ${shownNote()}`).toEqual([1, 1, 1])
    expect({ row: workOn('userrow'), give: workOn('giveaccess'), add: workOn('addperson'), sent: adds().length })
      .toEqual({ row: false, give: false, add: false, sent: 0 })
  })
  it('Waiting\'s Refuse (a write outside the three forms): its receipt, then the add form\'s note, in one line', async () => {
    saberMovesTomorrow()
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    signInAs('saber')
    const p = panel()
    await typeBandit(p)
    realNotes()
    moveLandsUnseen()
    await p.press('[data-decline]')
    expect(timesShown(NOT_ADDED_142), shownNote()).toBe(1)
    const receipt = said()[0]!
    expect(receipt, 'the press\'s own words first').not.toBe(NOT_ADDED_142)
    expect(shownNote().indexOf(receipt) < shownNote().indexOf(NOT_ADDED_142), `the receipt first: ${shownNote()}`).toBe(true)
    expect({ form: !!p.$('#accAddBlock'), sent: adds().length }).toEqual({ form: false, sent: 0 })
  })
})

describe('(d) other changes under the form, not his move', () => {
  it('Hunter on 149 by his Plan, Bandit typed; Kestrel lowers his Plan of 149 to View with nothing redrawn; Add pressed: the add goes to the door for 149, which refuses in its own words; nothing added, nothing added to 142 either', async () => {
    signInAs('hunter')
    await act(async () => { await pickSquadron('u149') })
    const p = panel()
    expect(pageUnit('own'), 'premise: 149\'s page by his Plan').toBe('u149')
    await typeBandit(p)
    realNotes()
    expect(asOther('kestrel', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } })), 'setup: Kestrel lowers Hunter\'s Plan of 149').toBeNull()
    reload()
    await p.press('#accAdd')
    expect(adds().map(c => c[5]), 'sent once, for the squadron the form was opened on').toEqual(['u149'])
    expect({ bandit: isOnAnyRoster('Bandit'), notes: said().length }).toEqual({ bandit: false, notes: 1 })
    expect(said()[0], 'the door\'s own refusal').toMatch(/^Only an admin can add/)
  })
  /* his session no longer his, with nothing redrawn (the readers' A1 — Fable F2, Opus F1 of the D2826 read): an open row
     and Give access already refuse such a press (the fifth round's 1a); Add did not — the door does not refuse a
     suspended session, and Bandit was added with his receipt. Now the press sends nothing and says nothing; the app
     repaints, which ends his session (openWork's way) */
  it.each([
    ['suspends', () => updateAccount(ACCT.hunter, { on: false })],
    ['archives', () => archivePerson(PID.hunter).bad],
    ['deletes', () => deletePerson(PID.hunter)],
  ] as const)('A1. Hunter (142\'s admin), Bandit typed; Saber %s Hunter with nothing redrawn; Add pressed: nothing sent, nothing said, Bandit added nowhere', async (_what, act0) => {
    signInAs('hunter')
    const p = panel()
    await typeBandit(p)
    realNotes()
    expect(asOther('saber', act0), 'setup: Saber acts on Hunter').toBeNull()
    reload()
    await p.press('#accAdd')
    expect({ sent: adds().length, said: said(), bandit: isOnAnyRoster('Bandit') }).toEqual({ sent: 0, said: [], bandit: false })
  })
  it('pin: another admin makes Hunter a member with the form typed, no move: the form is gone, nothing said', async () => {
    await appOnAdmin('hunter')
    await appTypeBandit()
    realNotes()
    await act(async () => {
      expect(asOther('saber', () => saveAccess(ACCT.hunter, { role: 'main' }))).toBeNull()
      reload(); notify()
    })
    await settle()
    expect({ form: !!$('#accAddBlock'), counted: workOn('addperson'), said: said(), sent: adds().length }).toEqual({ form: false, counted: false, said: [], sent: 0 })
  })
})

describe('(j) Quals\' "+ Add person" with the form already open and typed', () => {
  it('the request to open it again keeps the form as it is: Bandit still typed, still counted', async () => {
    signInAs('saber')
    const p = panel()
    await typeBandit(p)
    await act(async () => { setOpenNew(1) })
    expect({ form: !!p.$('#accAddBlock'), cs: (p.$('#accAddCs') as HTMLInputElement).value, counted: workOn('addperson') })
      .toEqual({ form: true, cs: 'Bandit', counted: true })
  })
})

describe('fix round 2 — his D2960, D2961, D2962 (29 Nov 26)', () => {
  it('D2961 the words: a callsign typed, and none typed', () => {
    expect(memberNotAddedWords('149', 'Bandit')).toBe(MEMBER_149)
    expect(memberNotAddedWords('149', '')).toBe(MEMBER_149_NO_ONE)
  })
  /* his D2960: his own move TO the squadron the form is on, where he may still add there (the readers' B1 = Fable F1) */
  it('D2960. Saber (master admin, home 142) working 150 by a pick, Bandit typed on 150\'s page; his move 142 → 150 lands: the form kept as typed, nothing said; Add makes Bandit 150\'s', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    await act(async () => { await pickSquadron(third.u150) })
    const p = panel({ strict: true })
    expect(pageUnit('own'), 'premise: 150\'s page by his pick').toBe(third.u150)
    await typeBandit(p)
    realNotes()
    await act(async () => { pastMidnight() })
    expect(pageUnit('own'), 'premise: the page is still 150\'s').toBe(third.u150)
    expect(homeOn(PID.saber, todayIso()), 'premise: his home is 150 from today').toBe(third.u150)
    expect({ form: !!p.$('#accAddBlock'), cs: (p.$('#accAddCs') as HTMLInputElement | null)?.value ?? null, counted: workOn('addperson'), said: said() })
      .toEqual({ form: true, cs: 'Bandit', counted: true, said: [] })
    await p.press('#accAdd')
    expect(adds().map(c => c[5]), 'sent once, for 150').toEqual([third.u150])
    expect(adds().map(c => c[4]), 'posted in on the day the box shows').toEqual([todayIso()])
    expect(isOnAnyRoster('Bandit')).toBe(true)
    expect(homeOn(nameToId('Bandit')!, todayIso()), 'Bandit is 150\'s').toBe(third.u150)
  })
  /* his D2961: his own move TO the form's squadron that makes him a MEMBER there */
  it('D2961. Hunter (142\'s admin, Plan of 149) on 149\'s page, Bandit typed; his move to 149 lands: the form closes, "You are a member of 149 from today, so Bandit was not added." once, nothing added', async () => {
    hunterMovesTo149Tomorrow()
    signInAs('hunter')
    await act(async () => { await pickSquadron('u149') })
    const p = panel({ strict: true })
    expect(pageUnit('own'), 'premise: 149\'s page by his Plan').toBe('u149')
    await typeBandit(p)
    realNotes()
    await act(async () => { pastMidnight() })
    expect(homeOn(PID.hunter, todayIso()), 'premise: his home is 149 from today').toBe('u149')
    expect({ form: !!p.$('#accAddBlock'), said: timesSaid(MEMBER_149), shown: timesShown(MEMBER_149), all: said(), sent: adds().length, bandit: isOnAnyRoster('Bandit') })
      .toEqual({ form: false, said: 1, shown: 1, all: [MEMBER_149], sent: 0, bandit: false })
    await redraw()
    expect(timesSaid(MEMBER_149), 'not again on a later draw').toBe(1)
  })
  it('D2961, no callsign typed (the seat and CAT only): "You are a member of 149 from today, so no one was added." once', async () => {
    hunterMovesTo149Tomorrow()
    signInAs('hunter')
    await act(async () => { await pickSquadron('u149') })
    const p = panel()
    await typeBandit(p, { cs: false })
    realNotes()
    await act(async () => { pastMidnight() })
    expect({ form: !!p.$('#accAddBlock'), said: timesSaid(MEMBER_149_NO_ONE), shown: timesShown(MEMBER_149_NO_ONE), all: said().length })
      .toEqual({ form: false, said: 1, shown: 1, all: 1 })
  })
  it('D2961 at a press with nothing redrawn: his move to 149 landed, the app\'s wake not yet fired; Add pressed: nothing sent, the form closes, the note once', async () => {
    hunterMovesTo149Tomorrow()
    signInAs('hunter')
    await act(async () => { await pickSquadron('u149') })
    const p = panel()
    await typeBandit(p)
    realNotes()
    on(16, 0, 1); reload()
    expect(p.$('#accAddBlock'), 'premise: nothing redrawn — the form still up').not.toBeNull()
    await p.press('#accAdd')
    expect({ sent: adds().length, form: !!p.$('#accAddBlock'), said: timesSaid(MEMBER_149), shown: timesShown(MEMBER_149), bandit: isOnAnyRoster('Bandit') })
      .toEqual({ sent: 0, form: false, said: 1, shown: 1, bandit: false })
    await redraw()
    expect(timesSaid(MEMBER_149), 'not again on the draw after').toBe(1)
  })
  it('D2961, the whole app, strict mode: Hunter lands on 149\'s View-only Sched, no Admin page, the note once, nothing added', async () => {
    hunterMovesTo149Tomorrow()
    await appOnAdmin('hunter', { strict: true, pick: 'u149' })
    expect(pageUnit('own'), 'premise: 149\'s page by his Plan').toBe('u149')
    await appTypeBandit()
    realNotes()
    await act(async () => { pastMidnight() })
    await settle()
    expect({
      page: CURPAGE, view: pageUnit('schedule'), adminPage: !!$('#page-admin.on'), form: !!$('#accAddBlock'),
      said: timesSaid(MEMBER_149), shown: timesShown(MEMBER_149), bandit: isOnAnyRoster('Bandit'), sent: adds().length,
    }).toEqual({ page: 'viewsched', view: 'u149', adminPage: false, form: false, said: 1, shown: 1, bandit: false, sent: 0 })
  })
  /* his D2962: no move, a plain midnight just passed, the box never set, nothing redrawn */
  it('D2962, no callsign typed: Add pressed just past midnight: nothing sent, the form kept as typed, the box on today, the note once', async () => {
    signInAs('saber')
    const p = panel()
    await typeBandit(p, { cs: false })
    realNotes()
    on(16, 0, 1); reload()
    expect(boxDay('#accAddPostIn'), 'premise: nothing redrawn').toBe('2026-07-15')
    await p.press('#accAdd')
    expect({
      sent: adds().length, form: !!p.$('#accAddBlock'), seat: (p.$('#accAddSeat') as HTMLInputElement | null)?.value ?? null,
      day: boxDay('#accAddPostIn'), said: timesSaid(NEW_DAY), shown: timesShown(NEW_DAY), all: said().length, counted: workOn('addperson'),
    }).toEqual({ sent: 0, form: true, seat: 'FCP', day: '2026-07-16', said: 1, shown: 1, all: 1, counted: true })
  })
  it('D2962, a second Add press after it adds the man, posted in on the new day', async () => {
    signInAs('saber')
    const p = panel({ strict: true })
    await typeBandit(p)
    realNotes()
    on(16, 0, 1); reload()
    await p.press('#accAdd')
    expect({ sent: adds().length, said: timesSaid(NEW_DAY) }, 'premise: the first press sent nothing, said the note').toEqual({ sent: 0, said: 1 })
    await p.press('#accAdd')
    expect(adds().map(c => c[4]), 'posted in on the new day').toEqual(['2026-07-16'])
    expect({ bandit: isOnAnyRoster('Bandit'), newDayAgain: timesSaid(NEW_DAY) }).toEqual({ bandit: true, newDayAgain: 1 })
  })
})

describe('pins', () => {
  it('pin (proof 2, case 1): Hunter\'s changed Give access says its note once across his move, the Admin page going', async () => {
    hunterMovesTomorrow()
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    await appOnAdmin('hunter')
    await appPress('[data-approve]')
    await appType('#apvRole', 'admin')
    realNotes()
    await act(async () => { pastMidnight() })
    await settle()
    expect({ page: CURPAGE, said: timesSaid(changedWhileOpenWords('Newface')) }).toEqual({ page: 'viewsched', said: 1 })
  })
  it('K2b, the date re-pointed (the plan\'s §8): an untouched form across a plain midnight is not counted, and stays open, its box on today', async () => {
    signInAs('saber')
    const p = panel()
    await p.press('#accAddOpen')
    await act(async () => { pastMidnight() })
    expect({ form: !!p.$('#accAddBlock'), counted: workOn('addperson'), day: boxDay('#accAddPostIn') }).toEqual({ form: true, counted: false, day: '2026-07-16' })
  })
  /* (re-pointed at G1-5 part (g) — his D3492, card 159 A: Escape over two or more boxes changed asks "Discard what you typed?"
     first; answered Discard, it empties and folds the form exactly as these pins hold. Cancel never asks, his D3413 140 A) */
  async function discardAtEscape() {
    const asked = discardStanding()
    expect(asked, 'two boxes at Escape: the question stands').not.toBeNull()
    await act(async () => { asked!.answer(true); await Promise.resolve(); await Promise.resolve() })
  }
  it('pin: Cancel and Escape empty and fold the form, the keys back on "+ Add a person"', async () => {
    signInAs('saber')
    const p = panel()
    for (const out of ['Cancel', 'Escape'] as const) {
      await typeBandit(p)
      if (out === 'Cancel') await p.press('#accAddCancel')
      else {
        ;(p.$('#accAddCs') as HTMLInputElement).focus()
        await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
        await discardAtEscape()
      }
      expect({ form: !!p.$('#accAddBlock'), counted: workOn('addperson'), keys: document.activeElement?.id ?? null }, out)
        .toEqual({ form: false, counted: false, keys: 'accAddOpen' })
      await p.press('#accAddOpen')
      expect((p.$('#accAddCs') as HTMLInputElement).value, `${out}: opened again empty`).toBe('')
    }
  })
  it('pin (the section chat S1\'s ask): the three closers called bare — the add form\'s Cancel and Escape, an open row\'s Cancel, Give access\'s Cancel — are silent and write nothing, and leave the other open work as it is', async () => {
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142')).toBeNull()
    signInAs('saber')
    const p = panel()
    await p.press('[data-approve]')
    await p.type('#apvRole', 'admin')
    await p.open(PID.ranger)
    await p.type('#accEdName', 'typed@mail')
    await typeBandit(p)
    const stored = () => JSON.stringify({ accounts: ACCOUNTS_LIST, people: Object.keys(PEOPLE).length, request: !!requestByName('newface@mail') })
    const before = stored()
    vi.mocked(HOOKS.toast).mockClear()
    const open = () => ({ row: workOn('userrow'), give: workOn('giveaccess'), add: workOn('addperson') })
    await p.press('#accAddCancel')
    expect(open(), 'the add form\'s Cancel').toEqual({ row: true, give: true, add: false })
    await typeBandit(p)
    ;(p.$('#accAddCs') as HTMLInputElement).focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    await discardAtEscape()
    expect(open(), 'the add form\'s Escape').toEqual({ row: true, give: true, add: false })
    await p.press('#accEdCancel')
    expect(open(), 'the row\'s Cancel').toEqual({ row: false, give: true, add: false })
    await p.press('#apvCancel')
    expect(open(), 'Give access\'s Cancel').toEqual({ row: false, give: false, add: false })
    expect({ said: said(), stored: stored() === before, sent: adds().length }).toEqual({ said: [], stored: true, sent: 0 })
  })
})

describe('fix round 3 — the read of rounds 1–2 (29 Nov 26)', () => {
  /* FAULT 1 (all four readers: Astra F1, Opus proof 2 A, the security reader's S1, Fable's W2 beside it): his D2962 keeps
     the form because a second press could add — here his right there went at the same moment, so "press Add person
     again" told him to press a button the next draw takes away, on a squadron where he can no longer add. Decision (d):
     the add goes to the door, whose own refusal is said; D2962's note is never said. The door asks his right before the
     date (state/roster-add.ts newHomeProblem before postInProblem), so yesterday's date is never written. */
  it('F1. Hunter on 149 by his Plan, Bandit typed, Post in never set; Kestrel lowers his Plan of 149 to View AND an ordinary midnight passes, nothing redrawn; Add pressed: the door\'s refusal once, never his D2962 note, nothing on any roster, one door call for 149', async () => {
    signInAs('hunter')
    await act(async () => { await pickSquadron('u149') })
    const p = panel()
    expect(pageUnit('own'), 'premise: 149\'s page by his Plan').toBe('u149')
    await typeBandit(p)
    realNotes()
    expect(asOther('kestrel', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } })), 'setup: Kestrel lowers Hunter\'s Plan of 149').toBeNull()
    on(16, 0, 1); reload()
    expect(boxDay('#accAddPostIn'), 'premise: nothing redrawn').toBe('2026-07-15')
    await p.press('#accAdd')
    await redraw()
    expect({
      sent: adds().map(c => c[5]), refusals: said().filter(s => /^Only an admin can add/.test(s)).length, all: said().length,
      newDay: timesSaid(NEW_DAY), bandit: isOnAnyRoster('Bandit'),
    }).toEqual({ sent: ['u149'], refusals: 1, all: 1, newDay: 0, bandit: false })
  })
  /* FAULT 2 (Astra F2, Fable F1, the security reader's S2/S3): the form his D2960 kept still held his OLD home, so every
     later judging read "his home moved" again. Now the draw that keeps it takes his home afresh: a later change that is
     not his move is judged as any other ((d)), and his next move is a move (D2826). */
  it('F2 (a) on a draw. Kept by D2960 (Saber, master admin, working 150 by a pick, moved 142 → 150); then Kestrel takes his master mark: the form goes silently, never his D2961 words', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    await act(async () => { await pickSquadron(third.u150) })
    const p = panel({ strict: true })
    await typeBandit(p)
    realNotes()
    await act(async () => { pastMidnight() })
    expect({ form: !!p.$('#accAddBlock'), said: said() }, 'premise: his D2960 — kept, nothing said').toEqual({ form: true, said: [] })
    expect(asOther('kestrel', () => saveAccess(ACCT.saber, { master: false } as any)), 'setup: Kestrel takes the master mark').toBeNull()
    reload()
    await redraw()
    expect(homeOn(PID.saber, todayIso()), 'premise: no further move').toBe(third.u150)
    expect({ form: !!p.$('#accAddBlock'), said: said(), sent: adds().length, bandit: isOnAnyRoster('Bandit') })
      .toEqual({ form: false, said: [], sent: 0, bandit: false })
  })
  it('F2 (a) at a press. Kept by D2960; Kestrel takes his master mark with nothing redrawn; Add pressed: the door\'s own refusal once, never his D2961 words, nothing added', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    await act(async () => { await pickSquadron(third.u150) })
    const p = panel()
    await typeBandit(p)
    realNotes()
    await act(async () => { pastMidnight() })
    expect({ form: !!p.$('#accAddBlock'), said: said() }, 'premise: his D2960 — kept, nothing said').toEqual({ form: true, said: [] })
    expect(asOther('kestrel', () => saveAccess(ACCT.saber, { master: false } as any)), 'setup: Kestrel takes the master mark').toBeNull()
    reload()
    await p.press('#accAdd')
    await redraw()
    /* (`sent` was [150] until fix round 4: the master mark taken leaves his account a member's at his new home, so his
       session is one the app makes again and his account no admin of 150 — the press itself now says the door's words
       and the door is not called; the words, their count and nothing added are as round 3 pinned them) */
    expect({
      sent: adds().map(c => c[5]), refusals: said().filter(s => /^Only an admin can add/.test(s)).length, all: said().length,
      member: said().some(s => s.startsWith('You are a member of')), bandit: isOnAnyRoster('Bandit'),
    }).toEqual({ sent: [], refusals: 1, all: 1, member: false, bandit: false })
  })
  it('F2 (b). Kept by D2960; Kestrel moves him back to 142 from tomorrow, the form still open; at the next midnight: his D2826 note "You are 142’s from today, so Bandit was not added to 150." once', async () => {
    saberMovesTomorrow()
    signInAs('saber')
    await act(async () => { await pickSquadron(third.u150) })
    const p = panel({ strict: true })
    await typeBandit(p)
    realNotes()
    await act(async () => { pastMidnight() })
    expect({ form: !!p.$('#accAddBlock'), said: said(), page: pageUnit('own') }, 'premise: his D2960 — kept, nothing said').toEqual({ form: true, said: [], page: third.u150 })
    expect(asOther('kestrel', () => moveMan(PID.saber, 'u142')), 'setup: Kestrel moves Saber back to 142 from tomorrow').toMatchObject({ ok: true })
    reload()
    await redraw()
    expect({ form: !!p.$('#accAddBlock'), cs: (p.$('#accAddCs') as HTMLInputElement | null)?.value ?? null, said: said() }, 'premise: still open and typed the day before the second move').toEqual({ form: true, cs: 'Bandit', said: [] })
    await act(async () => { pastMidnight() })
    expect(homeOn(PID.saber, todayIso()), 'premise: his home is 142 from today').toBe('u142')
    const words = notAddedWords('142', 'Bandit', '150')
    expect(words).toBe('You are 142’s from today, so Bandit was not added to 150.')
    expect({ form: !!p.$('#accAddBlock'), said: timesSaid(words), shown: timesShown(words), all: said().length, sent: adds().length })
      .toEqual({ form: false, said: 1, shown: 1, all: 1, sent: 0 })
    await redraw()
    expect(timesSaid(words), 'not again on a later draw').toBe(1)
  })
})

describe('fix round 4 — the read of fix round 3 (29 Nov 26)', () => {
  /* R3-1 (Fable F1 = the fresh Opus's finding 2 = the security reader's observation): another admin makes him a member
     under his typed form, nothing redrawn. The door's own check of his right passed (it reads the session's role, still
     admin until the app makes the session again), so only the save gate refused and he read "That did not save" — or,
     with Role on Admin, the make-an-admin sentence; past an ordinary midnight the door was handed yesterday's date. Now
     the press itself asks his account: nothing is sent, and the door's own words are said once (decision (d)). */
  const NO_ONE = 'Only an admin can add someone', NO_PERSON = 'Only an admin can add a person'
  const madeMember = () => {
    expect(asOther('saber', () => saveAccess(ACCT.hunter, { role: 'main' })), 'setup: Saber makes Hunter a member').toBeNull()
  }
  const state = (p: Panel) => ({ sent: adds().map(c => [c[4], c[5]]), said: said(), bandit: isOnAnyRoster('Bandit'), form: !!p.$('#accAddBlock') })
  it('the words are the door\'s own: what a member is told by the door itself, with a sign-in and with none', () => {
    signInAs('ranger')
    const np = { cs: 'Bandit', ini: 'BD', seat: 'FCP', cat: 'B' }
    expect([addPersonAndAccount('', np, 'main', '2026-07-15', 'u142'), addPersonAndAccount('bandit@mail', np, 'main', '2026-07-15', 'u142')]).toEqual([NO_ONE, NO_PERSON])
  })
  it('R3-1 (A). Hunter (142\'s admin) on 142, Bandit typed; Saber makes him a member, nothing redrawn; Add pressed: the door\'s own refusal once, nothing sent, nothing added', async () => {
    signInAs('hunter')
    const p = panel()
    expect(pageUnit('own'), 'premise: 142\'s page, his own').toBe('u142')
    await typeBandit(p)
    realNotes()
    madeMember()
    reload()
    expect(!!p.$('#accAddBlock'), 'premise: nothing redrawn, the form still up').toBe(true)
    expect(homeOn(PID.hunter, todayIso()), 'premise: no move').toBe('u142')
    await p.press('#accAdd')
    await redraw()
    expect(state(p)).toEqual({ sent: [], said: [NO_ONE], bandit: false, form: false })
  })
  it('R3-1 (B). The same AND an ordinary midnight passes, Post in never set, nothing redrawn; Add pressed: the door\'s own refusal once, never his D2962 note, yesterday\'s date handed to nothing', async () => {
    signInAs('hunter')
    const p = panel()
    await typeBandit(p)
    realNotes()
    madeMember()
    on(16, 0, 1); reload()
    expect(boxDay('#accAddPostIn'), 'premise: nothing redrawn').toBe('2026-07-15')
    expect(todayIso(), 'premise: it is the 16th').toBe('2026-07-16')
    await p.press('#accAdd')
    await redraw()
    expect(state(p)).toEqual({ sent: [], said: [NO_ONE], bandit: false, form: false })
  })
  it.each([
    ['Member', 'main', false], ['Admin', 'admin', false], ['Admin', 'admin', true],
  ] as const)('R3-1, a sign-in typed and Role on %s (%s; past midnight: %s): "Only an admin can add a person" once — never "That did not save", never the make-an-admin sentence; nothing sent', async (_l, role, midnight) => {
    signInAs('hunter')
    const p = panel()
    await typeBandit(p)
    await p.type('#accAddName', 'bandit@mail')
    await p.type('#accAddRole', role)
    expect((p.$('#accAddRole') as HTMLSelectElement).value, 'premise: the Role box').toBe(role)
    realNotes()
    madeMember()
    if (midnight) on(16, 0, 1)
    reload()
    await p.press('#accAdd')
    await redraw()
    expect(state(p)).toEqual({ sent: [], said: [NO_PERSON], bandit: false, form: false })
  })
  it('R3-1 in the whole app, strict mode: the refusal is said and shown once, and the repaint it asks for ends his admin session — the Admin page goes', async () => {
    await appOnAdmin('hunter', { strict: true })
    await appTypeBandit()
    realNotes()
    madeMember()
    reload()
    expect(!!$('#accAddBlock'), 'premise: nothing redrawn, the form still up').toBe(true)
    await appPress('#accAdd')
    await settle()
    expect({ said: said(), shown: timesShown(NO_ONE), sent: adds().length, bandit: isOnAnyRoster('Bandit'), form: !!$('#accAddBlock'), admin: CURPAGE === 'admin' })
      .toEqual({ said: [NO_ONE], shown: 1, sent: 0, bandit: false, form: false, admin: false })
  })
  /* AN HONEST ADD IS NEVER REFUSED: another admin's change that leaves him an admin of the form's squadron — whether or
     not the app makes his session again for it (state/accounts.ts sessionNow) — adds as before */
  it.each([
    ['makes him a master admin', () => saveAccess(ACCT.hunter, { master: true })],
    ['lowers his Plan of 149 to View (another squadron\'s grant)', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } })],
    ['ends his View of 150 (another squadron\'s grant)', () => saveAccess(ACCT.hunter, { grants: { [third.u150]: null } } as any)],
    ['changes his sign-in name', () => updateAccount(ACCT.hunter, { name: 'hunter2@mail' })],
  ] as const)('an honest add. Hunter on 142, Bandit typed; Saber %s, nothing redrawn; Add pressed: Bandit is 142\'s, one door call, the receipt alone', async (_what, change) => {
    signInAs('hunter')
    const p = panel()
    await typeBandit(p)
    realNotes()
    expect(asOther('saber', change as () => string | null), 'setup: Saber\'s change').toBeNull()
    reload()
    await p.press('#accAdd')
    await redraw()
    const id = nameToId('Bandit')
    expect({ sent: adds().map(c => [c[4], c[5]]), said: said(), home: id ? homeOn(id, todayIso()) : null })
      .toEqual({ sent: [['2026-07-15', 'u142']], said: ['Bandit added to the roster — set flight and quals on the Quals page'], home: 'u142' })
  })
  it('an honest add, his own callsign changed by Saber (a rename of his person), nothing redrawn: Bandit is 142\'s', async () => {
    signInAs('hunter')
    const p = panel()
    await typeBandit(p)
    realNotes()
    expect(asOther('saber', () => updatePersonField(PID.hunter, { callsign: 'Huntsman' })), 'setup: Saber renames Hunter').toBeNull()
    reload()
    expect(String((PEOPLE as any)[PID.hunter].cs), 'premise: renamed').toBe('Huntsman')
    await p.press('#accAdd')
    await redraw()
    const id = nameToId('Bandit')
    expect({ sent: adds().length, home: id ? homeOn(id, todayIso()) : null }).toEqual({ sent: 1, home: 'u142' })
  })
  it('an honest add past midnight, made a master admin meanwhile, nothing redrawn: his D2962 note and the form kept; the second press adds on the new day', async () => {
    signInAs('hunter')
    const p = panel()
    await typeBandit(p)
    realNotes()
    expect(asOther('saber', () => saveAccess(ACCT.hunter, { master: true })), 'setup: Saber makes Hunter a master admin').toBeNull()
    on(16, 0, 1); reload()
    await p.press('#accAdd')
    await redraw()
    expect({ sent: adds().length, said: said(), form: !!p.$('#accAddBlock') }).toEqual({ sent: 0, said: [NEW_DAY], form: true })
    await p.press('#accAdd')
    const id = nameToId('Bandit')
    expect({ sent: adds().map(c => [c[4], c[5]]), home: id ? homeOn(id, todayIso()) : null }).toEqual({ sent: [['2026-07-16', 'u142']], home: 'u142' })
  })
  /* A MAN SUSPENDED, ARCHIVED OR DELETED STAYS STOPPED SILENTLY, PAST MIDNIGHT TOO (the (d) block's A1 pins it with no
     midnight): never the door's words, never his D2962 note */
  it.each([
    ['suspends', () => updateAccount(ACCT.hunter, { on: false })],
    ['archives', () => archivePerson(PID.hunter).bad],
    ['deletes', () => deletePerson(PID.hunter)],
  ] as const)('pin. Saber %s Hunter AND an ordinary midnight passes, nothing redrawn; Add pressed: nothing sent, nothing said', async (_what, act0) => {
    signInAs('hunter')
    const p = panel()
    await typeBandit(p)
    realNotes()
    expect(asOther('saber', act0), 'setup: Saber acts on Hunter').toBeNull()
    on(16, 0, 1); reload()
    await p.press('#accAdd')
    expect({ sent: adds().length, said: said(), bandit: isOnAnyRoster('Bandit') }).toEqual({ sent: 0, said: [], bandit: false })
  })
  /* A PLAN LOWERED GETS THE SAME WORDS AS BEFORE, BY THE SAME ROAD — the door, called once for the form's squadron (the
     (d) block's test and fix round 3's F1 hold the rest) */
  it('pin. Hunter on 149 by his Plan, a sign-in typed; Kestrel lowers his Plan of 149 to View, nothing redrawn; Add pressed: the door is called for 149 and says "Only an admin can add a person"', async () => {
    signInAs('hunter')
    await act(async () => { await pickSquadron('u149') })
    const p = panel()
    await typeBandit(p)
    await p.type('#accAddName', 'bandit@mail')
    realNotes()
    expect(asOther('kestrel', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } })), 'setup: Kestrel lowers Hunter\'s Plan of 149').toBeNull()
    reload()
    await p.press('#accAdd')
    expect({ sent: adds().map(c => c[5]), said: said(), bandit: isOnAnyRoster('Bandit') }).toEqual({ sent: ['u149'], said: [NO_PERSON], bandit: false })
  })
})
