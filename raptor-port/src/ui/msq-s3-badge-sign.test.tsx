// @vitest-environment jsdom
/* THE NAME BADGE WHERE HE CAN ONLY LOOK, AND ANOTHER SQUADRON'S NAME IN THE SIGN-OFF BOXES AND THE SIGNED LINE (step BL3
   of the plan docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.7, §19.8, §21.3, as the step-0 read's F9 and
   F12 replace them — docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md; the build brief
   docs/superpowers/briefs/2026-12-05-msq-s3-bl3-bl4-build-brief.md).
   His rulings: D2628 C7 as narrowed by D2655 D10 (on a squadron he only views the badge reads "Hunter · View only" —
   "Ranger · View only" for a member — plain words, not a switch, and the ☰ menu's line the same with no switch line; where
   he holds Plan, "Admin", switching as today); D2655 D12, D2646, D2638 (in a sign-off box's list and in the closed box a
   man whose home that day is not the day's squadron reads "Hunter · 142" — plain letters and the app's dot, the
   browser's own list kept, no colour); D3337, answering D2731 Q7 (a published day signed by another squadron's man
   keeps "Saber · 142" in its Signed line — the original and every amendment — the number his squadron then, kept with
   the published day, so a later move never changes an old day; a man of the day's own squadron stays plain; versions
   published before keep what they froze).
   The approved drawings: docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e8-d-badge-r-crop.png, e8b-d-badge-149-crop.png,
   e8-p-menu-r-crop.png, e11b-d-chosen-crop.png, m6-p-plannedby-chosen-crop.png; docs/mock/2026-12-05-s3-signed-line/.
   V27, V28 with F9's additions. Each written first and seen failing on the code before the step (the build report says
   how), but for the tests marked pins. These replace the BL3 pins of ui/msq-s3-asis-later.test.tsx by name.
   The world: three squadrons (test-support/msq-world.ts withThird — his D2630): Saber the master admin, home 142; Hunter
   142's admin with Plan of 149 and View of 150; Ranger 142's member with View of 149 and of 150; Kestrel 149's admin;
   Osprey 149's member; Mako 150's own admin. Wed 15 Jul 26, 09:00. The app is drawn whole (ui/App.tsx). */
import { describe, it, expect, afterEach } from 'vitest'
import { render, act, fireEvent, cleanup } from '@testing-library/react'
import { withThird, third, signInAs, signOut, moveMan, pastMidnight, PID } from '../test-support/msq-world'
import { App } from './App'
import { UNIT } from '../engine/unitview'
import { PEOPLE } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { txtSet } from '../engine/slots'
import { SCHED, signPeople, signNames, dayApproved, dayCurVer, dayPendCount, verSigners } from '../engine/publish'
import { verSeq } from '../engine/verid'
import { notify } from '../state/store'
import { schedWrite } from '../state/sched-commit'
import { isAdmin, mayViewAsMember, maySwitchViewHere } from '../state/perms'
import { pickSquadron } from '../state/pick'
import { CURPAGE, setPage } from '../state/view'
import { homeOn, todayIso } from '../state/units'
import { setDrawer } from './pops'
import { signedLineHTML } from './html'
import { holdSaid } from './oilsign'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let page: ReturnType<typeof render> | null = null
afterEach(() => {
  if (page) { page.unmount(); page = null }
  cleanup()
  setDrawer(false)
})

const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const settle = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve() }) }
type Man = 'hunter' | 'saber' | 'ranger' | 'kestrel' | 'osprey'
async function app(who: Man) {
  signInAs(who)
  page = render(<App />)
  await settle()
}
async function leave() { if (page) { page.unmount(); page = null } cleanup(); setDrawer(false); signOut() }
async function go(p: string) { await act(async () => { setPage(p as any); notify() }); await settle() }
async function pick(u: string) { await act(async () => { await pickSquadron(u); notify() }); await settle() }
async function press(el: Element | null, what = 'the control') {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { fireEvent.pointerDown(el!); fireEvent.mouseDown(el!); fireEvent.mouseUp(el!); fireEvent.click(el!) })
  await settle()
}

/* ---------------------------------------------------------------- V27 ---------------------------------------------------------------- */
describe('V27 — the name badge and the ☰ menu where he can only look (D2628 C7, D2655 D10)', () => {
  const badge = () => { const b = $('#roleBadge'); return b ? `${b.tagName === 'BUTTON' ? 'button' : 'words'}: ${b.textContent}` : null }
  const drawerLine = () => $('#drawerAcct')?.textContent ?? null
  const drawerSwitch = () => $('#drawerRole')?.textContent ?? null
  async function menu() { await act(async () => { setDrawer(true); notify() }); await settle() }
  async function shut() { await act(async () => { setDrawer(false); notify() }); await settle() }

  it('Hunter on 150, which he only views: "Hunter · View only" — plain words, no press, the keys skip it; the ☰ menu the same, with no switch line', async () => {
    await app('hunter')
    await pick(third.u150)
    expect(UNIT).toBe(third.u150)
    expect(badge()).toBe('words: Hunter · View only')
    const b = $('#roleBadge')!
    expect(b.tagName, 'not a button').toBe('SPAN')
    expect(b.hasAttribute('tabindex'), 'the keys skip it').toBe(false)
    expect(b.getAttribute('role')).toBeNull()
    expect(b.classList.contains('tgl'), 'no pointer, no hover').toBe(false)
    expect(b.classList.contains('admin'), 'no cyan: the drawing\'s plain grey words').toBe(false)
    expect(b.getAttribute('title')).toBe('Signed in as Hunter')
    /* a press does nothing: the role in force is unchanged */
    expect(isAdmin(), 'the premise: the admin view').toBe(true)
    await press(b, 'the badge')
    expect(isAdmin(), 'still the admin view').toBe(true)
    expect(badge()).toBe('words: Hunter · View only')
    expect(UNIT).toBe(third.u150)
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · View only')
    expect(drawerSwitch(), 'no "Switch to the member view" line there').toBeNull()
    expect(maySwitchViewHere(), 'the one question the badge and the menu ask').toBe(false)
    expect(mayViewAsMember(), 'his account may still switch — on his own squadron').toBe(true)
  })
  it('Hunter on 149, which he plans, and on his own 142: a button "Hunter · Admin", switching as today', async () => {
    await app('hunter')
    expect(UNIT).toBe('u142')
    expect(badge()).toBe('button: Hunter · Admin')
    expect($('#roleBadge')!.getAttribute('title')).toBe('Switch to the member view')
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · Admin')
    expect(drawerSwitch()).toBe('Switch to the member view')
    await shut()
    await pick('u149')
    expect(UNIT).toBe('u149')
    expect(badge()).toBe('button: Hunter · Admin')
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · Admin')
    expect(drawerSwitch()).toBe('Switch to the member view')
    await shut()
    /* …and on 142 it switches, and back */
    await pick('u142')
    await press($('#roleBadge'), 'the badge')
    expect(isAdmin()).toBe(false)
    expect(badge(), 'the member view on his own squadron: "· Member", as today').toBe('button: Hunter · Member')
    expect($('#roleBadge')!.getAttribute('title')).toBe('Back to the admin view')
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · Member')
    expect(drawerSwitch()).toBe('Back to the admin view')
    await shut()
    await press($('#roleBadge'), 'the badge')
    expect(isAdmin()).toBe(true)
    expect(badge()).toBe('button: Hunter · Admin')
  })
  it('Ranger, a member: "Ranger · View only" on 149, "Ranger · Member" on his own 142 — plain words both, no switch', async () => {
    await app('ranger')
    expect(badge()).toBe('words: Ranger · Member')
    await pick('u149')
    expect(UNIT).toBe('u149')
    expect(badge()).toBe('words: Ranger · View only')
    await menu()
    expect(drawerLine()).toBe('Signed in as Ranger · View only')
    expect(drawerSwitch()).toBeNull()
    await shut()
    await pick('u142')
    expect(badge()).toBe('words: Ranger · Member')
    await menu()
    expect(drawerLine()).toBe('Signed in as Ranger · Member')
  })
  it('in the member view on 150 the words are the same, and the ☰ menu drops "Back to the admin view" too (step 0, F12); back on 142 the switch is there', async () => {
    await app('hunter')
    await press($('#roleBadge'), 'the badge')
    expect(isAdmin(), 'the premise: the member view, taken on his own squadron').toBe(false)
    await pick(third.u150)
    expect(UNIT).toBe(third.u150)
    expect(badge()).toBe('words: Hunter · View only')
    await press($('#roleBadge'), 'the badge')
    expect(isAdmin(), 'a press does nothing').toBe(false)
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · View only')
    expect(drawerSwitch(), 'no switch line either way').toBeNull()
    await shut()
    await pick('u142')
    expect(badge(), 'he picks his own squadron first').toBe('button: Hunter · Member')
    await press($('#roleBadge'), 'the badge')
    expect(isAdmin()).toBe(true)
  })
  it('the builder\'s reading, put to the host: in the member view on 149, which he plans, the words read "View only" and the way back stays a press', async () => {
    await app('hunter')
    await pick('u149')
    await press($('#roleBadge'), 'the badge')
    expect(isAdmin(), 'the member view, taken on 149 as today').toBe(false)
    expect(UNIT).toBe('u149')
    expect(badge(), 'he can only look there now (D2253), so the words say so (D2628 C7)').toBe('button: Hunter · View only')
    expect($('#roleBadge')!.getAttribute('title')).toBe('Back to the admin view')
    await menu()
    expect(drawerLine()).toBe('Signed in as Hunter · View only')
    expect(drawerSwitch(), 'the way back the app already offers there (D2389, D2400, D2627)').toBe('Back to the admin view')
    await shut()
    await press($('#roleBadge'), 'the badge')
    expect(isAdmin(), 'back in the admin view, on 149').toBe(true)
    expect(badge()).toBe('button: Hunter · Admin')
  })
  it('a master admin on another squadron holds full access: "Saber · Admin", a button', async () => {
    await app('saber')
    await pick('u149')
    expect(badge()).toBe('button: Saber · Admin')
  })
})

/* ---------------------------------------------------------------- V28 ---------------------------------------------------------------- */
describe('V28 — another squadron\'s name wears its number in the sign-off boxes and the Signed line (D2655 D12, D2646, D3337)', () => {
  /* Hunter carries the Scheduler tick, so 149's scheduler boxes offer him while his Plan holds (D2245) */
  const tick = () => { (PEOPLE as any)[PID.hunter].quals = { ...((PEOPLE as any)[PID.hunter].quals || {}), sched: true } }
  /* the day each test signs: Wed 15 Jul, but for the two that say otherwise — a day published by one test stays published
     for the next (the week in memory outlives the world's fresh store), so each publishing test takes a day of its own */
  let DI = 2
  afterEach(() => { DI = 2 })
  const box = (k: string, host = '#eWeek') => $(`${host} .day[data-day="${DI}"] select[data-sign="${k}"]`) as HTMLSelectElement | null
  const shown = (k: string) => box(k)!.closest('.sgn')!.querySelector('.v')!.textContent
  const opts = (k: string) => [...box(k)!.options].filter(o => o.value).map(o => o.textContent)
  const optOf = (k: string, pid: string) => [...box(k)!.options].find(o => o.value === pid)
  async function choose(k: string, pid: string) {
    const sel = box(k)!
    await act(async () => { sel.value = pid; sel.dispatchEvent(new Event('change', { bubbles: true })) })
    await settle()
  }
  async function signAll(by: string) {
    for (const k of ['cur', 'sked', 'plan', 'appr'] as const) {
      const sel = box(k)!
      await choose(k, k === 'cur' ? [...sel.options].find(o => o.value)!.value : by)
    }
  }
  const lineNames = (ver: any) => {
    const host = document.createElement('div'); host.innerHTML = signedLineHTML(DI, ver)
    return [...host.querySelectorAll('.sl-n')].map(n => n.textContent)
  }
  async function hunterOn149() {
    tick()
    await app('hunter')
    await pick('u149')
    await go('editsched')
    expect(CURPAGE).toBe('editsched')
    expect(UNIT).toBe('u149')
  }

  it('149\'s PLANNED BY on a day Hunter\'s Plan covers: 149\'s own plain, then "Hunter · 142" and "Saber · 142"; the closed box reads "Hunter · 142"; the browser\'s own list', async () => {
    await hunterOn149()
    const ids = signPeople(true, undefined, DI)
    expect(ids, 'the premise: he is offered (Plan of 149, the Scheduler tick)').toContain(PID.hunter)
    expect(ids, 'the premise: a master admin is offered').toContain(PID.saber)
    expect(optOf('plan', PID.hunter)!.textContent, 'plain letters and the app\'s dot').toBe('Hunter · 142')
    expect(optOf('plan', PID.saber)!.textContent).toBe('Saber · 142')
    /* 149's own, plain — every one of the day's own people */
    for (const id of ids) if (homeOn(id, '2026-07-15') === 'u149') expect(optOf('plan', id)!.textContent, `${id}: the day's own`).toBe((PEOPLE as any)[id].cs)
    const own = optOf('plan', PID.kestrel)
    if (own) expect(own.textContent).toBe('Kestrel')
    /* the same in SKED CK and APPROVED BY */
    expect(optOf('sked', PID.hunter)!.textContent).toBe('Hunter · 142')
    expect(optOf('appr', PID.saber)!.textContent).toBe('Saber · 142')
    /* the list is the browser's own (D2646): a plain select of plain options, no colour, no mark-up inside */
    expect(box('plan')!.tagName).toBe('SELECT')
    expect(optOf('plan', PID.hunter)!.children.length, 'plain letters: nothing drawn inside the option').toBe(0)
    expect(optOf('plan', PID.hunter)!.getAttribute('style')).toBeNull()
    await choose('plan', PID.hunter)
    expect(shown('plan'), 'the closed box (the drawing e11b)').toBe('Hunter · 142')
    expect(box('plan')!.closest('.sgn')!.querySelector('.v')!.children.length, 'plain letters there too').toBe(0)
    /* who is offered does not change (engine/publish.ts signPeople untouched) */
    expect([...signPeople(true, PID.hunter, DI)].sort(), 'the same people offered, his name chosen or not').toEqual([...ids].sort())
  })
  /* Astra's code read of BL3 (chat A288, 5 Dec 26, finding 1): the OIL question raised by a pick repeats the pressed box
     (his D2297) and its foot says "Later: Hunter signs…" — read through ui/oilsign.ts holdSaid, which took the bare
     callsign, so the held box read "Hunter" while the box itself, after Later, read "Hunter · 142". */
  it('the OIL question\'s held box and its "Later:" words read the box\'s own words: "Hunter · 142" on 149, a 149 man plain', async () => {
    await hunterOn149()
    expect(holdSaid({ di: DI, role: 'plan', who: PID.hunter }).cs, 'as the closed box reads him').toBe('Hunter · 142')
    expect(holdSaid({ di: DI, role: 'appr', who: PID.saber }).cs).toBe('Saber · 142')
    expect(holdSaid({ di: DI, role: 'plan', who: PID.kestrel }).cs, 'the day\'s own man stays plain').toBe('Kestrel')
  })

  it('CUR CK: 149\'s own only, no numbers', async () => {
    await hunterOn149()
    expect([...box('cur')!.options].some(o => o.value === PID.hunter)).toBe(false)
    expect(opts('cur').length, 'the premise: someone to offer').toBeGreaterThan(0)
    expect(opts('cur').filter(t => /·/.test(t || '')), 'no number on any').toEqual([])
  })
  it('on his own squadron\'s day nobody wears a number — 142\'s boxes read as today', async () => {
    tick()
    await app('hunter')
    await go('editsched')
    expect(UNIT).toBe('u142')
    for (const k of ['cur', 'sked', 'plan', 'appr']) expect(opts(k).filter(t => /·/.test(t || '')), k).toEqual([])
    await choose('plan', PID.hunter)
    expect(shown('plan')).toBe('Hunter')
    expect(signNames(DI).plan, 'and what a publish would keep').toBe('Hunter')
  })
  it('publishing 149\'s day signed by Hunter keeps "Hunter · 142" with the published day; a 149 man stays plain; Hunter moved to 149 since, the old day still reads "Hunter · 142" — on Edit Schedule and on View-only Sched', async () => {
    await hunterOn149()
    await signAll(PID.hunter)
    const cur = box('cur')!.value
    expect(homeOn(cur, '2026-07-15'), 'the premise: CUR CK is one of 149\'s own').toBe('u149')
    const beak = $(`#eWeek button.dbeak[data-beak="${DI}"]`) as HTMLButtonElement | null
    expect(beak, 'the day\'s publish button').not.toBeNull()
    expect(beak!.disabled, 'signed: it can be published').toBe(false)
    await press(beak, 'Publish')
    expect(dayApproved(DI), 'published').toBe(true)
    const ver = dayCurVer(DI)
    expect(verSeq(ver)).toBe(0)
    /* kept on the published record itself, as words */
    expect(verSigners(DI, ver)).toEqual({ cur: (PEOPLE as any)[cur].cs, sked: 'Hunter · 142', plan: 'Hunter · 142', appr: 'Hunter · 142' })
    expect(lineNames(ver)).toEqual([`CUR CK${(PEOPLE as any)[cur].cs}`, 'SKED CKHunter · 142', 'PLANNEDHunter · 142', 'APPROVEDHunter · 142'])
    /* and it is on the page */
    expect($(`#eWeek .day[data-day="${DI}"] .signedln`)?.textContent).toContain('PLANNEDHunter · 142')
    await leave()
    /* Saber moves him to 149, counting from tomorrow; the day turns */
    signInAs('saber')
    expect(moveMan(PID.hunter, 'u149'), 'the premise: the move saved').toMatchObject({ ok: true })
    signOut()
    pastMidnight()
    expect(homeOn(PID.hunter, todayIso()), 'the premise: he is 149\'s now').toBe('u149')
    await app('kestrel')
    expect(UNIT).toBe('u149')
    await go('editsched')
    expect(dayCurVer(DI)).toBe(ver)
    expect(lineNames(ver).slice(1), 'the number as it was that day, kept with the published day').toEqual(['SKED CKHunter · 142', 'PLANNEDHunter · 142', 'APPROVEDHunter · 142'])
    expect($(`#eWeek .day[data-day="${DI}"] .signedln`)?.textContent).toContain('PLANNEDHunter · 142')
    await go('viewsched')
    expect($(`#vWeek .day[data-day="${DI}"] .signedln`)?.textContent, 'View-only Sched prints the same').toContain('PLANNEDHunter · 142')
  })
  it('an amendment the same: AL1 signed by Saber keeps "Saber · 142", the Original keeping what it froze', async () => {
    DI = 3   // Thu 16 Jul
    await hunterOn149()
    await signAll(PID.hunter)
    await press($(`#eWeek button.dbeak[data-beak="${DI}"]`), 'Publish')
    const orig = dayCurVer(DI)
    await leave()
    /* Saber, the master admin, amends 149's day and signs the amendment himself */
    await app('saber')
    await pick('u149')
    await go('editsched')
    await act(async () => { schedWrite('sched.text', () => { expect(txtSet(`pn:${DI}`, 'Amended'), 'the premise: the note typed').not.toBe(false); HOOKS.histPush() }); notify() })
    await settle()
    expect(dayPendCount(DI), 'the premise: a change waits on the published day').toBeGreaterThan(0)
    await signAll(PID.saber)
    expect(shown('appr')).toBe('Saber · 142')
    const al = $(`#eWeek button[data-alpub="${DI}"]`) as HTMLButtonElement | null
    expect(al, 'Publish AL1').not.toBeNull()
    await press(al, 'Publish AL1')
    const ver = dayCurVer(DI)
    expect(verSeq(ver), 'AL1 is out').toBe(1)
    expect(lineNames(ver).slice(1)).toEqual(['SKED CKSaber · 142', 'PLANNEDSaber · 142', 'APPROVEDSaber · 142'])
    expect(lineNames(orig).slice(1), 'the Original still names who signed it').toEqual(['SKED CKHunter · 142', 'PLANNEDHunter · 142', 'APPROVEDHunter · 142'])
  })
  it('pin: a version published before keeps what it froze — a name frozen alone prints alone', async () => {
    DI = 4   // Fri 17 Jul
    await hunterOn149()
    await signAll(PID.hunter)
    await press($(`#eWeek button.dbeak[data-beak="${DI}"]`), 'Publish')
    const ver = dayCurVer(DI)
    /* a record as an older build froze it: the callsign alone */
    ;(SCHED as any).orig[DI].sign[DI] = { ...(SCHED as any).orig[DI].sign[DI], plan: 'Hunter' }
    expect(lineNames(ver)[2]).toBe('PLANNEDHunter')
  })
})
