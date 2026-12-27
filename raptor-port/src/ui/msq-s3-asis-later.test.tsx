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
import { describe, it, expect, afterEach } from 'vitest'
import { render, act, fireEvent, cleanup } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import { App } from './App'
import { UNIT } from '../engine/unitview'
import { notify } from '../state/store'
import { isAdmin } from '../state/perms'
import { pickSquadron } from '../state/pick'
import { CURPAGE, setPage } from '../state/view'
import { setDrawer } from './pops'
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

/* HELP'S BUG REPORTS — THE FOUR PINS THAT STOOD HERE WERE REPLACED BY STEP BL4 (5 Dec 26), each by name, with its ruling:
   - "a new report lights every admin's bell, whatever his squadron or his Show buttons, and no member's" — replaced by his
     D3329 ("Bug reports are for master admins only everywhere"): only a master admin is rung, always;
   - "the admins' list … NO squadron number on a row today" — replaced by D3329 (the list is a master admin's alone) and
     D2623, D2628 C5 (each report wears its squadron's grey number, first on its title line);
   - "ONE admin opening Help puts the bell out for EVERY admin" — replaced by D2731 Q5 (each master admin's own look);
   - "a member sees only 'Your reports' … a report outlives a sign-out" — kept true, and now a saved record (D2623).
   The tests that hold the new rules: ui/msq-s3-reports.test.tsx (V23–V26). */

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
  /* (the pin "Hunter on 150, which he only views — still a button, and the menu still offers the switch" was REPLACED by
     step BL3, 5 Dec 26 — his D2628 C7 as narrowed by D2655 D10: there the badge reads "Hunter · View only", plain
     words, and the ☰ menu has no switch line. Held by ui/msq-s3-badge-sign.test.tsx, V27.) */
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

/* THE SIGN-OFF BOXES AND THE SIGNED LINE — THE TWO PINS THAT STOOD HERE WERE REPLACED BY STEP BL3 (5 Dec 26), each by name:
   - "on 149's day PLANNED BY offers Hunter by his callsign alone, and the closed box reads 'Hunter'" — replaced by his
     D2628 C8, D2655 D12: a man whose home that day is not the day's squadron reads "Hunter · 142" in the list and in
     the closed box, the browser's own list kept (D2646);
   - "a published 149 day signed by Hunter prints 'Hunter' alone in its Signed line" — replaced by his D3337 (answering
     D2731 Q7): the published day keeps "Hunter · 142", the number his squadron then, a later move never changing it.
   The tests that hold the new rules: ui/msq-s3-badge-sign.test.tsx (V28). */
