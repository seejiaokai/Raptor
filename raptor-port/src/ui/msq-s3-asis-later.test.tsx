// @vitest-environment jsdom
/* THE BELL SECTION'S LATER STEPS — TODAY, PINNED BEFORE THEY CHANGE IT (step BL0 of the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §21.3; the step-0 read
   docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md; his D2731). Every test here is a PIN: written on
   today's code and seen GREEN on it. BL0 and BL1 change none of these. A later step that changes one REPLACES that pin by
   name, with its ruling, in the step that builds it — each such pin says which step and which answer of his:
     - Help's bug reports — the list, what lights the bell and what puts it out (BL4 — §19.6; D2731 Q5: each admin's own
       look; D2623: each report wearing its squadron's number, kept past Logout);
     - the name badge's words in each view, and the ☰ menu's switch (BL3 — §19.7; D2628 C7, D2655: plain "View only"
       words and no switch where he can only look);
     - the sign-off boxes' list and the closed box's name (BL3 — §19.8; D2628 C8: "Hunter · 142");
     - the Signed line a published day prints (BL3, the published record — D2731 Q7, drawn for him first).
   The bell's own pins are ui/msq-s3-asis.test.tsx.
   The world: three squadrons (test-support/msq-world.ts withThird — his D2630): Saber the master admin, home 142; Hunter
   142's admin with Plan of 149 and View of 150; Ranger 142's member with View of 149 and of 150; Kestrel 149's admin;
   Osprey 149's member; Mako 150's own admin. Wed 15 Jul 26, 09:00. The app is drawn whole (ui/App.tsx). */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, act, fireEvent, cleanup } from '@testing-library/react'
import { withThird, third, signInAs, signOut, PID, on } from '../test-support/msq-world'
import { App } from './App'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { signPeople, dayApproved, dayCurVer } from '../engine/publish'
import { notify } from '../state/store'
import { isAdmin } from '../state/perms'
import { pickSquadron } from '../state/pick'
import { CURPAGE, setPage } from '../state/view'
import { setDrawer } from './pops'
import { bellOn } from './topstate'
import { signedLineHTML } from './html'
import { REPORTS, fileReport, unseenReports, bugAlert } from '../state/reports'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

beforeEach(() => { REPORTS.length = 0 })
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
async function app(who: 'hunter' | 'saber' | 'ranger' | 'kestrel' | 'osprey') {
  signInAs(who)
  page = render(<App />)
  await settle()
}
async function go(p: string) { await act(async () => { setPage(p as any); notify() }); await settle() }
async function pick(u: string) { await act(async () => { await pickSquadron(u); notify() }); await settle() }
async function press(el: Element | null, what = 'the control') {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { fireEvent.pointerDown(el!); fireEvent.mouseDown(el!); fireEvent.mouseUp(el!); fireEvent.click(el!) })
  await settle()
}

describe('pin — Help\'s bug reports (BL4 changes whose look puts a bell out, and adds the squadron\'s number)', () => {
  /* Osprey, a 149 member, sends one */
  const sendOne = () => { signInAs('osprey'); const r = fileReport('Quals', 'The CAT column is cut off'); expect(r, 'filed').not.toBeNull(); signOut(); return r! }
  it('pin: a new report lights every admin\'s bell, whatever his squadron or his Show buttons, and no member\'s', () => {
    sendOne()
    for (const who of ['kestrel', 'saber', 'hunter', 'mako'] as const) {
      signInAs(who)
      expect(bugAlert(), `${who}: an admin`).toBe(true)
      expect(bellOn(), `${who}: lit`).toBe(true)
    }
    for (const who of ['osprey', 'ranger'] as const) {
      signInAs(who)
      expect(bugAlert(), `${who}: a member`).toBe(false)
    }
  })
  it('pin: the admins\' list — newest first, each row its category, when and who; NO squadron number on a row today', async () => {
    sendOne()
    on(15, 9, 5)   // five minutes later, a second
    signInAs('ranger'); fileReport('Leave War', 'A second one'); signOut()
    await app('kestrel')
    await go('help')
    const rows = $$('#bugList .bugrow')
    expect(rows.length).toBe(2)
    expect($('#bugAdmin h3')!.textContent).toBe('Bug reports')
    expect($('#bugAdmin .help-lead')!.textContent).toBe('2 reports, newest first.')
    expect(rows.map(r => r.querySelector('.bugcat')!.textContent)).toEqual(['Leave War', 'Quals'])
    expect(rows[1]!.querySelector('.bugwhen')!.textContent!.endsWith(' · Osprey')).toBe(true)
    expect(rows[1]!.querySelector('.bugtext')!.textContent).toBe('The CAT column is cut off')
    expect($$('#bugList .bl-sqn, #bugList .acc-sqn').length, 'no squadron number on any row today').toBe(0)
    expect($$('#bugList .bugnew').length, 'both badged NEW on this first look').toBe(2)
  })
  it('pin (today — BL4 replaces it, D2731 Q5): ONE admin opening Help puts the bell out for EVERY admin', async () => {
    sendOne()
    signInAs('saber')
    expect(bugAlert(), 'the premise: Saber\'s bell is lit by it').toBe(true)
    signOut()
    await app('kestrel')
    await go('help')
    expect(unseenReports(), 'Kestrel\'s look marked it seen').toBe(0)
    expect(bugAlert()).toBe(false)
    page!.unmount(); page = null
    signInAs('saber')
    expect(bugAlert(), 'today Saber\'s bell is out too, though he never looked').toBe(false)
  })
  it('pin: a member sees only "Your reports", his own, with no number; a report outlives a sign-out', async () => {
    sendOne()
    expect(REPORTS.length, 'kept past his sign-out (in this tab\'s memory today)').toBe(1)
    await app('osprey')
    await go('help')
    expect($('#bugAdmin'), 'no admins\' list for a member').toBeNull()
    expect($('#bugMine h4')!.textContent).toBe('Your reports')
    expect($$('#bugMine .bugrow').length).toBe(1)
    expect($$('#bugMine .bl-sqn, #bugMine .acc-sqn').length).toBe(0)
    expect(unseenReports(), 'a member\'s look marks nothing seen').toBe(1)
  })
})

describe('pin — the name badge and the ☰ menu\'s switch, in each view (BL3 changes them where he can only look)', () => {
  const badge = () => { const b = $('#roleBadge'); return b ? `${b.tagName === 'BUTTON' ? 'button' : 'words'}: ${b.textContent}` : null }
  const drawerLine = () => $('#drawerAcct')?.textContent ?? null
  const drawerSwitch = () => $('#drawerRole')?.textContent ?? null
  async function menu() { await act(async () => { setDrawer(true); notify() }); await settle() }
  it('pin: Hunter on his own 142 — a button "Hunter · Admin"; the menu "Signed in as Hunter · Admin" with "Switch to the member view"', async () => {
    await app('hunter')
    expect(UNIT).toBe('u142')
    expect(badge()).toBe('button: Hunter · Admin')
    expect($('#roleBadge')!.getAttribute('title')).toBe('Switch to the member view')
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · Admin')
    expect(drawerSwitch()).toBe('Switch to the member view')
  })
  it('pin: Hunter on 149, which he plans — the same button, "Hunter · Admin"', async () => {
    await app('hunter')
    await pick('u149')
    expect(UNIT).toBe('u149')
    expect(isAdmin()).toBe(true)
    expect(badge()).toBe('button: Hunter · Admin')
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · Admin')
    expect(drawerSwitch()).toBe('Switch to the member view')
  })
  it('pin (today — BL3 replaces it, D2628 C7, D2655): Hunter on 150, which he only views — still a button, and the menu still offers the switch', async () => {
    await app('hunter')
    await pick(third.u150)
    expect(UNIT).toBe(third.u150)
    expect(badge()).toBe('button: Hunter · Admin')
    expect($('#roleBadge')!.getAttribute('title')).toBe('Switch to the member view')
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · Admin')
    expect(drawerSwitch()).toBe('Switch to the member view')
  })
  it('pin: the member view — "Hunter · Member", a button back; Ranger, a member, plain words with no switch', async () => {
    await app('hunter')
    await press($('#roleBadge'), 'the badge')
    expect(badge()).toBe('button: Hunter · Member')
    expect($('#roleBadge')!.getAttribute('title')).toBe('Back to the admin view')
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · Member')
    expect(drawerSwitch()).toBe('Back to the admin view')
    page!.unmount(); page = null; setDrawer(false)
    await app('ranger')
    expect(badge()).toBe('words: Ranger · Member')
    await menu()
    expect(drawerLine()).toBe('Signed in as Ranger · Member')
    expect(drawerSwitch(), 'no switch for a member').toBeNull()
  })
})

describe('pin — the sign-off boxes and the Signed line (BL3 adds "· 142" to another squadron\'s name)', () => {
  /* Hunter carries the Scheduler tick, so 149's scheduler boxes offer him while his Plan holds (D2245) */
  const tick = () => { (PEOPLE as any)[PID.hunter].quals = { ...((PEOPLE as any)[PID.hunter].quals || {}), sched: true } }
  const box = (di: number, k: string) => $(`#eWeek .day[data-day="${di}"] select[data-sign="${k}"]`) as HTMLSelectElement | null
  const shown = (di: number, k: string) => box(di, k)!.closest('.sgn')!.querySelector('.v')!.textContent
  it('pin (today — BL3 replaces the name\'s words, D2628 C8): on 149\'s day PLANNED BY offers Hunter by his callsign alone, and the closed box reads "Hunter"', async () => {
    tick()
    await app('hunter')
    await pick('u149')
    await go('editsched')
    expect(CURPAGE).toBe('editsched')
    const di = 2
    const plan = box(di, 'plan')
    expect(plan, 'the PLANNED BY box of Wed 15 Jul').not.toBeNull()
    expect(signPeople(true, undefined, di), 'the premise: he is offered (Plan of 149, the Scheduler tick)').toContain(PID.hunter)
    const opt = [...plan!.options].find(o => o.value === PID.hunter)!
    expect(opt.textContent, 'the option: his callsign, no number').toBe('Hunter')
    /* 149's own man beside him: the same, a callsign alone */
    const own = [...plan!.options].find(o => o.value === PID.kestrel)
    if (own) expect(own.textContent).toBe('Kestrel')
    /* the list is the browser's own (D2646): a plain select, no app-drawn drop-down */
    expect(plan!.tagName).toBe('SELECT')
    await act(async () => { plan!.value = PID.hunter; plan!.dispatchEvent(new Event('change', { bubbles: true })) })
    await settle()
    expect(shown(di, 'plan'), 'the closed box').toBe('Hunter')
    /* CUR CK stays the day's own people: never Hunter */
    expect([...box(di, 'cur')!.options].some(o => o.value === PID.hunter)).toBe(false)
  })
  it('pin (today — BL3 replaces it, D2731 Q7): a published 149 day signed by Hunter prints "Hunter" alone in its Signed line', async () => {
    tick()
    await app('hunter')
    await pick('u149')
    await go('editsched')
    const di = 2
    for (const k of ['cur', 'sked', 'plan', 'appr'] as const) {
      const sel = box(di, k)!
      const want = k === 'cur' ? [...sel.options].find(o => o.value)!.value : PID.hunter
      await act(async () => { sel.value = want; sel.dispatchEvent(new Event('change', { bubbles: true })) })
      await settle()
    }
    const beak = $(`#eWeek button.dbeak[data-beak="${di}"]`) as HTMLButtonElement | null
    expect(beak, 'the day\'s publish button').not.toBeNull()
    expect(beak!.disabled, 'signed: it can be published').toBe(false)
    await press(beak, 'Publish')
    expect(dayApproved(di), 'published').toBe(true)
    const html = signedLineHTML(di, dayCurVer(di))
    const host = document.createElement('div'); host.innerHTML = html
    const names = [...host.querySelectorAll('.sl-n')].map(n => n.textContent)
    expect(names.length).toBe(4)
    expect(names.slice(1), 'SKED CK, PLANNED and APPROVED: his callsign, no number').toEqual(['SKED CKHunter', 'PLANNEDHunter', 'APPROVEDHunter'])
    expect(host.querySelector('.sl-h')!.textContent).toBe('Signed')
    /* and it is on the page */
    expect($(`#eWeek .day[data-day="${di}"] .signedln`)?.textContent).toContain('PLANNEDHunter')
  })
})
