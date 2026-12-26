// @vitest-environment jsdom
/* BUG REPORTS, SAVED — FOR MASTER ADMINS ONLY (step BL4 of the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.6, §21.3, as the step-0 read's F10, F11 and his later
   rulings state it — docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md; the build brief
   docs/superpowers/briefs/2026-12-05-msq-s3-bl3-bl4-build-brief.md).
   His rulings: D3329 (bug reports are for master admins only, everywhere: only a master admin sees Help's list, and only a
   master admin's bell rings for a new report — always, even for a squadron he has switched off under Show; each report
   still wears its squadron's grey number; it narrows D2628), D2731 Q5 (each master admin's own look puts out only his
   own bell), Q6 (the numbers stay grey), D2623 (kept past Logout), D3338 (built now, red first).
   V23–V26 as D3329 narrows them. Each written first and seen failing on the code before the step (the build report says
   how): reports were a list in the page's memory with no squadron, every admin read them, every admin's bell rang, and
   one admin's look put every bell out.
   The world: three squadrons (test-support/msq-world.ts withThird — his D2630): Saber the master admin, home 142; Hunter
   142's admin with Plan of 149 and View of 150; Ranger 142's member with View of 149 and of 150; Kestrel 149's admin;
   Osprey 149's member; Mako 150's own admin. Wed 15 Jul 26, 09:00. */
import { describe, it, expect, afterEach } from 'vitest'
import { render, act, cleanup } from '@testing-library/react'
import { withThird, third, signInAs, signOut, PID, ACCT, on, mem } from '../test-support/msq-world'
import { App } from './App'
import { UNIT } from '../engine/unitview'
import { INPUTS } from '../engine/inputs'
import { store } from '../engine/hooks'
import { notify } from '../state/store'
import { setSession, SESSION } from '../state/auth'
import { ownershipViolation, cmdAuthorize, mayReadAllReports } from '../state/perms'
import { deriveActor } from '../command'
import { pickSquadron } from '../state/pick'
import { setPage } from '../state/view'
import { setDrawer } from './pops'
import { bellOn } from './topstate'
import { bellShows, setBellSquadron } from '../state/bellsqn'
import { setMaster } from '../state/accounts'
import { globalUndo } from '../undo'
import { commitNewInput } from './inputedit'
import { fileReport, reportRows, unseenReports, markReportsSeen, bugAlert } from '../state/reports'
import { BUG_CATS, BUG_TEXT_MAX, BUGREPORT_PFX, BUGSEEN_PFX, REPORT_TYPES } from '../state/reports-model'
import { SETTINGS_ROW_PREFIXES, settingsStore } from '../state/people-settings-commit'
import { commitAs } from '../command/commit'
import { ownerOf } from '../storage/keyowner'
import { tableOf } from '../storage/tables'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let page: ReturnType<typeof render> | null = null
afterEach(() => {
  if (page) { page.unmount(); page = null }
  cleanup()
  setDrawer(false)
})

const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
const settle = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve() }) }
type Man = 'hunter' | 'saber' | 'ranger' | 'kestrel' | 'osprey' | 'mako'
async function app(who: Man) {
  signInAs(who)
  page = render(<App />)
  await settle()
}
async function leave() { if (page) { page.unmount(); page = null } cleanup(); signOut() }
async function go(p: string) { await act(async () => { setPage(p as any); notify() }); await settle() }
async function pick(u: string) { await act(async () => { await pickSquadron(u); notify() }); await settle() }

/* Osprey, a 149 member, sends one and logs out */
const ospreySends = (text = 'The CAT column is cut off') => {
  signInAs('osprey')
  const r = fileReport('Quals', text)
  expect(r, 'filed').not.toBeNull()
  signOut()
  return r!
}
/* a second master admin, made by the real door (Admin → Users' master mark, a master admin's alone) */
const makoMadeMaster = () => {
  signInAs('saber')
  expect(setMaster(ACCT.mako, true), 'the premise: Saber makes Mako a master admin').toMatchObject({ ok: true })
  signOut()
}
const stored = (pfx: string) => store.keys(pfx)
const leave1 = (person: string, day: string) => commitNewInput({ allday: true, half: '', sTime: '', eTime: '', remarks: '', sans: null, docIds: [], person, type: 'LL', start: day, end: day } as any)

describe('V23 — a report is saved, kept past Logout, and is a master admin\'s alone (D3329, D2623)', () => {
  it('Osprey files and logs out: the report is a saved record of its own, stamped with his squadron and his person, no name stored', () => {
    const r = ospreySends()
    const keys = stored(BUGREPORT_PFX)
    expect(keys, 'one saved row').toEqual([BUGREPORT_PFX + r.id])
    expect(store.get(keys[0], null)).toEqual({ id: r.id, t: r.t, pid: PID.osprey, cat: 'Quals', text: 'The CAT column is cut off', u: 'u149' })
    expect(Object.keys(mem).some(k => k.includes(BUGREPORT_PFX + r.id)), 'in the store itself, not the page\'s memory').toBe(true)
  })
  it('Saber (master admin) signs in: his bell is lit, Help lists it wearing "149" in grey', async () => {
    ospreySends()
    await app('saber')
    expect(bugAlert(), 'a new report').toBe(true)
    expect(bellOn(), 'lit').toBe(true)
    expect($('#notifyBell')!.classList.contains('on')).toBe(true)
    await go('help')
    const rows = $$('#bugList .bugrow')
    expect(rows.length).toBe(1)
    expect(rows[0]!.querySelector('.bugtext')!.textContent).toBe('The CAT column is cut off')
    const num = rows[0]!.querySelector('.bughead .bl-sqn')
    expect(num, 'its squadron\'s number on its title line').not.toBeNull()
    expect(num!.textContent).toBe('149')
    expect(rows[0]!.querySelector('.bughead')!.firstElementChild, 'first on the title line (the approved drawing e7-d)').toBe(num)
    expect(num!.classList.contains('sqc'), 'grey, never his squadron colours (D2731 Q6)').toBe(false)
    expect(rows[0]!.querySelector('.bugwhen')!.textContent!.endsWith(' · Osprey')).toBe(true)
  })
  it('…and lit with 149 switched OFF under Show — the default for a master admin, and after he switches it off himself (D3329: always)', () => {
    ospreySends()
    signInAs('saber')
    expect(bellShows(PID.saber, 'u149'), 'the premise: 149 is off on his bell by default (D2198)').toBe(false)
    expect(bugAlert()).toBe(true)
    expect(bellOn()).toBe(true)
    expect(setBellSquadron('u149', true)).toBe(true)
    expect(setBellSquadron('u149', false), 'switched off by his own press').toBe(true)
    expect(bugAlert(), 'still rung').toBe(true)
    expect(bellOn()).toBe(true)
  })
  it('Kestrel (149\'s own admin): NOT listed, NOT rung — and no admin who is not a master is (Hunter with Plan of 149, Mako)', async () => {
    ospreySends()
    for (const who of ['kestrel', 'hunter', 'mako'] as const) {
      signInAs(who)
      expect(mayReadAllReports(), `${who}: not a master admin`).toBe(false)
      expect(bugAlert(), `${who}: not rung`).toBe(false)
      expect(unseenReports(), `${who}: counts none`).toBe(0)
      expect(reportRows(), `${who}: reads none of another man's`).toEqual([])
      signOut()
    }
    await app('kestrel')
    /* (his bell itself may be lit by the set-up's own Plan line — "Given Plan of 149" told to 149's admins: the report
       adds nothing to it, and a tap on it opens his list, never Help) */
    expect(bugAlert(), 'drawn whole: still not rung by the report').toBe(false)
    await go('help')
    expect($('#bugAdmin'), 'no bug-report list for him').toBeNull()
    expect($('#bugFile'), 'the form stays').not.toBeNull()
  })
  it('no member is listed or rung; Osprey reads only his own, under "Your reports", with no number', async () => {
    ospreySends()
    signInAs('ranger')
    expect(bugAlert()).toBe(false)
    expect(reportRows(), 'another member\'s report is not his to read').toEqual([])
    signOut()
    await app('osprey')
    expect(bugAlert()).toBe(false)
    await go('help')
    expect($('#bugAdmin')).toBeNull()
    expect($('#bugMine h4')!.textContent).toBe('Your reports')
    expect($$('#bugMine .bugrow').length).toBe(1)
    expect($$('#bugMine .bl-sqn, #bugMine .acc-sqn').length, 'no number on his own').toBe(0)
    expect(stored(BUGSEEN_PFX), 'a member\'s look writes nothing').toEqual([])
  })
  /* the security read of BL4 (chat A288, O2): signed out, me() falls back to the app's default person (state/auth.ts
     DEFAULT_ME, Ranger's), so the list answered with HIS reports to nobody. No screen draws Help signed out — a guard. */
  it('signed out, nobody\'s reports are listed — not even the default person\'s', () => {
    signInAs('ranger')
    expect(fileReport('Quals', 'from Ranger'), 'the premise: filed').not.toBeNull()
    expect(reportRows().length).toBe(1)
    signOut()
    expect(PID.ranger, 'the premise: Ranger is the default person').toBe('bane')
    expect(reportRows(), 'nobody signed in reads nothing').toEqual([])
  })
  it('a master admin in the member view is shown no list and is not rung (the role in force)', async () => {
    ospreySends()
    signInAs('saber')
    setSession({ ...SESSION, role: 'main' })
    expect(mayReadAllReports()).toBe(false)
    expect(bugAlert()).toBe(false)
  })
})

describe('V24 — each master admin\'s own look puts out only his own bell, and is no Undo step (D2731 Q5)', () => {
  it('Saber opens Help: his bell out, a second master admin\'s still lit; the report is NEW on his first look only', async () => {
    makoMadeMaster()
    const r = ospreySends()
    await app('saber')
    expect(bugAlert(), 'the premise: lit').toBe(true)
    await go('help')
    expect($$('#bugList .bugnew').length, 'badged NEW on this first look').toBe(1)
    expect(unseenReports()).toBe(0)
    expect(bugAlert(), 'his bell out').toBe(false)
    expect($('#notifyBell')!.classList.contains('on')).toBe(false)
    expect(stored(BUGSEEN_PFX), 'one "seen" record: this report, this master admin').toEqual([`${BUGSEEN_PFX}${PID.saber}:${r.id}`])
    expect(store.get(BUGREPORT_PFX + r.id, null), 'the report itself is not written to').toEqual(r)
    await leave()
    signInAs('mako')
    expect(mayReadAllReports(), 'the premise: Mako is a master admin now').toBe(true)
    expect(bugAlert(), 'Mako never looked: still lit').toBe(true)
    expect(unseenReports()).toBe(1)
    signOut()
    await app('saber')
    expect(bugAlert(), 'Saber\'s stays out on his next sign-in').toBe(false)
    await go('help')
    expect($$('#bugList .bugrow').length, 'still listed').toBe(1)
    expect($$('#bugList .bugnew').length, 'no longer NEW to him').toBe(0)
  })
  /* The code reads of BL4 (chat A288, 5 Dec 26 — Astra 2, the fresh Opus F1, the fresh Fable 1): Help marked reports seen
     only when the page first opened, and his own report counted as news to him — so a master admin sending one from Help,
     or one arriving while Help stood open, lit his bell with the report already on his screen, and a press of the bell
     (whose one act is to open Help) could never put it out until he left Help and came back. */
  it('a master admin on Help sends one himself: his bell does not light for his own report', async () => {
    await app('saber')
    await go('help')
    expect(bugAlert(), 'the premise: nothing waiting').toBe(false)
    await act(async () => {
      ($('#bugText') as HTMLTextAreaElement).value = 'The bell stays lit'
      $('#bugSend')!.click()
    })
    await settle()
    expect($$('#bugList .bugrow').length, 'his report is listed').toBe(1)
    expect(bugAlert(), 'his own report is never news to him').toBe(false)
    expect($('#notifyBell')!.classList.contains('on')).toBe(false)
  })
  it('a report arriving while Help is open is his look at once: badged NEW, his bell out; a second master admin\'s still lit', async () => {
    makoMadeMaster()
    await app('saber')
    await go('help')
    /* Osprey's report arrives from his own device while Saber's Help stands open — as the store hands it in */
    const r = { id: 'barrives1', t: Date.now(), pid: PID.osprey, cat: 'Quals', text: 'Sent from his phone', u: 'u149' }
    await act(async () => {
      const res: any = commitAs({
        type: 'bug.file', scope: { module: 'settings' }, meta: { owner: r.pid },
        apply(txn: any) { txn.enlist(settingsStore); store.set(BUGREPORT_PFX + r.id, r) },
      } as any, { actor: { id: ACCT.osprey, role: 'member', personId: PID.osprey, session: null }, origin: 'remote' })
      expect(res && res.ok !== false, 'the premise: it arrives').toBe(true)
      notify()
    })
    await settle()
    expect($$('#bugList .bugrow').length, 'listed').toBe(1)
    expect($$('#bugList .bugnew').length, 'NEW on this look').toBe(1)
    expect(bugAlert(), 'his bell out: the report is on his screen').toBe(false)
    expect($('#notifyBell')!.classList.contains('on')).toBe(false)
    await leave()
    signInAs('mako')
    expect(bugAlert(), 'Mako never looked: still lit').toBe(true)
    signOut()
  })
  it('his next Undo undoes his last change before the look, and his bell stays out', () => {
    ospreySends()
    signInAs('saber')
    const before = INPUTS.length
    expect(leave1(PID.saber, '2026-07-27'), 'the premise: his own leave filed').toBe(true)
    expect(INPUTS.length).toBe(before + 1)
    expect(markReportsSeen().length, 'his look').toBe(1)
    expect(bugAlert()).toBe(false)
    expect(globalUndo().ok, 'Undo').toBe(true)
    expect(INPUTS.length, 'the leave is undone').toBe(before)
    expect(bugAlert(), 'his bell stays out').toBe(false)
    expect(stored(BUGSEEN_PFX).length, 'his "seen" kept').toBe(1)
  })
})

describe('V25 — the squadron in view stamps it', () => {
  it('Saber sends one while looking at 150: it is 150\'s, and wears "150"', async () => {
    await app('saber')
    await pick(third.u150)
    expect(UNIT).toBe(third.u150)
    let r: any
    await act(async () => { r = fileReport('Schedule board', 'The week did not load'); notify() })
    expect(r, 'filed').not.toBeNull()
    expect(r.u).toBe(third.u150)
    await go('help')
    expect($$('#bugList .bugrow .bughead .bl-sqn').map(n => n.textContent)).toEqual(['150'])
  })
  it('Ranger (142\'s member, View of 149) sends one on each: each its squadron\'s; his own list wears no number', async () => {
    await app('ranger')
    const a = fileReport('Schedule board', 'On 142')
    await pick('u149')
    const b = fileReport('Inputs & calendar', 'On 149')
    expect([a?.u, b?.u]).toEqual(['u142', 'u149'])
    await go('help')
    expect($$('#bugMine .bugrow').length).toBe(2)
    expect($$('#bugMine .bl-sqn').length).toBe(0)
  })
})

describe('V26 — the gate: every refusal by name', () => {
  const env = (changes: any[], type: string): any => ({ seq: 1, at: '', origin: 'local', scope: { module: 'settings' }, type, actor: deriveActor(), changes })
  const put = (id: string, after: any, before: any = null) => ({ op: 'put', collection: 'settings', id, before, after })
  const del = (id: string, before: any) => ({ op: 'delete', collection: 'settings', id, before, after: null })
  const rep = (over: any = {}) => ({ id: 'bx1', t: Date.now(), pid: PID.osprey, cat: 'Quals', text: 'A thing', u: 'u149', ...over })
  const file = (r: any, type = 'bug.file') => ownershipViolation(env([put(BUGREPORT_PFX + r.id, r)], type))

  it('Osprey\'s own, as the form files it, passes', () => {
    signInAs('osprey')
    expect(file(rep())).toBeNull()
  })
  it('filed as another person; with no person; carrying a name', () => {
    signInAs('osprey')
    expect(file(rep({ pid: PID.kestrel }))).toMatch(/a bug report filed as another person/)
    const { pid: _p, ...noPid } = rep()
    expect(file(noPid)).toMatch(/a bug report with no person/)
    expect(file(rep({ pid: null }))).toMatch(/a bug report with no person/)
    expect(file({ ...noPid, who: 'Saber' })).toMatch(/a bug report with no person/)
    expect(file(rep({ who: 'Saber' })), 'a stored name is never kept, his own person beside it or not').toMatch(/a bug report carrying a name/)
  })
  it('stamped with a squadron the filer can neither view nor plan; a squadron not in the store; his home and a squadron he views pass', () => {
    signInAs('osprey')
    expect(file(rep({ u: 'u142' }))).toMatch(/a bug report stamped with a squadron its filer can neither view nor plan/)
    expect(file(rep({ u: 'u999' }))).toMatch(/a bug report stamped with a squadron/)
    signInAs('ranger')
    expect(file(rep({ pid: PID.ranger, u: 'u142' })), 'his home').toBeNull()
    expect(file(rep({ pid: PID.ranger, u: 'u149' })), 'View of 149').toBeNull()
    signInAs('kestrel')
    expect(file(rep({ pid: PID.kestrel, u: third.u150 })), '149\'s admin holds nothing of 150').toMatch(/can neither view nor plan/)
    signInAs('hunter')
    expect(file(rep({ pid: PID.hunter, u: 'u149' })), 'Plan of 149').toBeNull()
    signInAs('saber')
    expect(file(rep({ pid: PID.saber, u: third.u150 })), 'any squadron for a master admin').toBeNull()
  })
  it('an unknown category; an over-long, empty or untrimmed text; a moment that is not now; an id that is not its row\'s', () => {
    signInAs('osprey')
    expect(file(rep({ cat: 'Not a category' }))).toMatch(/a bug report of an unknown category/)
    expect(file(rep({ text: 'x'.repeat(BUG_TEXT_MAX + 1) }))).toMatch(/a bug report's text over its limit/)
    expect(file(rep({ text: 'x'.repeat(BUG_TEXT_MAX) })), 'the form\'s own limit passes').toBeNull()
    expect(file(rep({ text: '   ' }))).toMatch(/a bug report with no text/)
    expect(file(rep({ text: 7 }))).toMatch(/a bug report with no text/)
    expect(file(rep({ t: Date.now() - 86400000 }))).toMatch(/a bug report not filed now/)
    expect(ownershipViolation(env([put(BUGREPORT_PFX + 'other', rep())], 'bug.file'))).toMatch(/a bug report that will not read/)
    expect(file(rep({ extra: 1 }))).toMatch(/a bug report that will not read/)
    expect(BUG_CATS.includes('Quals')).toBe(true)
  })
  it('under another command; by the app itself', () => {
    signInAs('osprey')
    expect(file(rep(), 'inputs.write')).toMatch(/a bug report written by another command/)
    signOut()
    expect(file(rep()), 'nobody signed in: the app files none').toMatch(/a bug report/)
  })
  it('a report edited, a report deleted — by its filer, by a master admin, by anyone', () => {
    const r = ospreySends()
    for (const who of ['osprey', 'saber', 'kestrel'] as const) {
      signInAs(who)
      expect(ownershipViolation(env([put(BUGREPORT_PFX + r.id, { ...r, text: 'Changed' }, r)], 'bug.file')), `${who}: edited`).toMatch(/a bug report changed/)
      expect(ownershipViolation(env([del(BUGREPORT_PFX + r.id, r)], 'bug.file')), `${who}: deleted`).toMatch(/a bug report deleted/)
    }
  })
  it('"seen": only a master admin\'s, only his own, only of a report that is there, never changed or removed', () => {
    const r = ospreySends()
    const seen = (pid: string, rid = r.id) => put(`${BUGSEEN_PFX}${pid}:${rid}`, { at: Date.now() })
    signInAs('saber')
    expect(ownershipViolation(env([seen(PID.saber)], 'bug.seen')), 'his own').toBeNull()
    expect(ownershipViolation(env([seen(PID.mako)], 'bug.seen'))).toMatch(/another person's seen record of a bug report/)
    expect(ownershipViolation(env([seen(PID.saber, 'nosuch')], 'bug.seen'))).toMatch(/a seen record of no bug report/)
    expect(ownershipViolation(env([seen(PID.saber)], 'bell.squadrons'))).toMatch(/a bug report's seen record written by another command/)
    expect(ownershipViolation(env([put(`${BUGSEEN_PFX}${PID.saber}:${r.id}`, { at: Date.now() - 86400000 })], 'bug.seen'))).toMatch(/a seen record that will not read/)
    expect(ownershipViolation(env([del(`${BUGSEEN_PFX}${PID.saber}:${r.id}`, { at: 1 })], 'bug.seen'))).toMatch(/a bug report's seen record changed/)
    for (const who of ['kestrel', 'hunter', 'osprey'] as const) {
      signInAs(who)
      expect(ownershipViolation(env([seen((PID as any)[who])], 'bug.seen')), `${who}: not a master admin`).toMatch(/a bug report's seen record by one who is not a master admin/)
      expect(cmdAuthorize('bug.seen', deriveActor(), { owner: (PID as any)[who] }), `${who}: the command itself is refused`).toBe(false)
    }
  })
  it('through the real doors: a non-master\'s look writes nothing; a forged row is not kept', () => {
    const r = ospreySends()
    signInAs('kestrel')
    expect(markReportsSeen()).toEqual([])
    expect(stored(BUGSEEN_PFX)).toEqual([])
    /* a bare write outside every command is refused by the store's own guard */
    expect(() => store.set(BUGREPORT_PFX + r.id, { ...r, text: 'Forged' })).toThrow()
    expect(() => store.set(`${BUGSEEN_PFX}${PID.saber}:${r.id}`, { at: Date.now() })).toThrow()
    expect(store.get(BUGREPORT_PFX + r.id, null)).toEqual(r)
  })
  it('Osprey files a report and presses Undo: the step before is undone, the report still filed', () => {
    signInAs('osprey')
    const before = INPUTS.length
    expect(leave1(PID.osprey, '2026-07-27'), 'the premise: his own leave filed').toBe(true)
    const r = fileReport('Quals', 'Filed after my leave')
    expect(r).not.toBeNull()
    expect(globalUndo().ok, 'Undo').toBe(true)
    expect(INPUTS.length, 'his leave is undone').toBe(before)
    expect(store.get(BUGREPORT_PFX + r!.id, null), 'the report still filed').toEqual(r)
    expect(globalUndo().ok, 'nothing more to undo: the report is no step').toBe(false)
  })
  it('the door\'s own honesty guards: a blank text, an unknown category, an over-long text file nothing', () => {
    signInAs('osprey')
    expect(fileReport('Quals', '   ')).toBeNull()
    expect(fileReport('Not a category', 'real text')).toBeNull()
    expect(fileReport('Quals', 'x'.repeat(BUG_TEXT_MAX + 1))).toBeNull()
    expect(fileReport('Quals', '  trimmed  ')!.text).toBe('trimmed')
    expect(stored(BUGREPORT_PFX).length).toBe(1)
  })
  it('pin: a waiting person files nothing, and nobody signed in files nothing', () => {
    signInAs('kite@mail')
    expect(fileReport('Quals', 'From someone waiting')).toBeNull()
    signOut()
    expect(fileReport('Quals', 'From nobody')).toBeNull()
    expect(stored(BUGREPORT_PFX)).toEqual([])
  })
  it('the two rows are guarded settings rows, everyone\'s (never one squadron\'s), with a table each and no Undo step', () => {
    expect(SETTINGS_ROW_PREFIXES).toContain(BUGREPORT_PFX)
    expect(SETTINGS_ROW_PREFIXES).toContain(BUGSEEN_PFX)
    expect(ownerOf('settings', BUGREPORT_PFX + 'bx1')).toBe('community')
    expect(ownerOf('settings', `${BUGSEEN_PFX}${PID.saber}:bx1`)).toBe('community')
    expect(tableOf('settings', BUGREPORT_PFX + 'bx1')).toBe('BugReport')
    expect(tableOf('settings', `${BUGSEEN_PFX}${PID.saber}:bx1`)).toBe('BugReportSeen')
    expect([...REPORT_TYPES]).toEqual(['bug.file', 'bug.seen'])
  })
  it('newest first, whatever order they are read in', () => {
    ospreySends('first')
    on(15, 9, 10); ospreySends('third')
    on(15, 9, 5); ospreySends('second')
    signInAs('saber')
    expect(reportRows().map(x => x.text)).toEqual(['third', 'second', 'first'])
  })
})
