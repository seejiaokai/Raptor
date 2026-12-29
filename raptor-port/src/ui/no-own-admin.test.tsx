// @vitest-environment jsdom
/* A SQUADRON WITH NO ADMIN OF ITS OWN KEEPS SAYING SO, in the two places a master admin looks: its row on Admin →
   Squadrons, with "Make an admin on 150 →" beside it, and the line at the top of its Admin → Users (a Plan holder reads his
   own there). True from what is saved now, at every draw, never from an event.
   Every test here holds his D4720 (28 Dec 26) — his ruling — ask him before changing. The words and the look: "Version 2" of
   docs/superpowers/briefs/2026-12-28-plan-not-last-admin-drawing.md; docs/mock/2026-12-28-no-admin-v2/img, 2, 3, 4 and 8.
   The world: Wed 15 Jul 26; Saber — master admin, home 142; Hunter — 142's admin; Kestrel — 149's admin; Osprey — 149's
   member; 150 made by Saber, Hunter holding Plan of it; Magpie its one man, a member. Through the app and its own controls. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { useMsqWorld, signInAs, PID, ACCT } from '../test-support/msq-world'
import { act as actAs } from '../test-support/by-whom'
import { rawRole } from '../test-support/raw-entry'
import { $, C, answeringSaver, app, chartEdit, doing, goAdmin, goTracker, guardTeardown, press, saver, settle, tid, topPick, typeIn } from '../test-support/msq-guard-testkit'
import { accountByName, accountsLoad, addPersonAndAccount, saveAccess, setMaster, updateAccount } from '../state/accounts'
import { addUnit, removeGrant, setGrant, unitsLoad } from '../state/units'
import { switchRoleView } from '../state/store'
import { CURPAGE, setPage } from '../state/view'
import { HOOKS } from '../engine/hooks'
import { UNIT } from '../engine/unitview'
import { globalRedo, globalUndo } from '../undo/timeline'
import { noAdminLine } from './squadrons-model'
import { openAdminUsers } from './adminopen'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

useMsqWorld()
const ok = (r: any) => { expect(r === null || r?.ok === true, 'SET-UP ' + JSON.stringify(r)).toBe(true); unitsLoad(); accountsLoad(); return r }
let u150 = '', magpie = ''
let scrolled: unknown[][] = []
const realScroll = window.scrollTo
beforeEach(() => {
  signInAs('saber')
  u150 = ok(addUnit('150', 'p1', ACCT.hunter)).id
  ok(addPersonAndAccount('magpie', { cs: 'Magpie', ini: 'MP', seat: 'FCP', cat: 'A' }, 'main', undefined, u150))
  magpie = String(accountByName('magpie')!.pid)
  scrolled = []
  window.scrollTo = ((...x: unknown[]) => { scrolled.push(x) }) as typeof window.scrollTo
})
afterEach(async () => {
  saver.status = 'idle'
  window.scrollTo = realScroll
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true })
  await guardTeardown()
  document.getElementById('toastEl')?.remove()
})

const row = (u: string) => $(`#sqList .acc-row[data-unit="${u}"]`)
const subs = (u: string) => [...row(u)!.querySelectorAll('.acc-sub')].map(e => e.textContent)
const link = (u = u150) => row(u)?.querySelector<HTMLButtonElement>('.acc-acts .acc-jump') ?? null
const line = () => $('#accNoAdmin')
/* the words are his (D4784, 29 Dec 26: "A") — ask him before changing */
const MASTER = '150 has no admin of its own. Post someone out to 150 or add a person if needed. Tap their name below and set Role to Admin.'
const PLAN = 'You plan 150, but it has no admin of its own. Ask a master admin to make one.'
const card = () => tid('discard-card')

describe('its row on Admin → Squadrons', () => {
  it('a master admin: the second line and the button, beside the row\'s own button and never inside it; 142 and 149 have neither', async () => {
    await app('saber'); await goAdmin('Squadrons')
    expect(subs(u150)).toEqual(['Home base · 1 person', 'No admin of its own.'])
    expect(link()!.textContent).toBe('Make an admin on 150 →')
    expect(row(u150)!.querySelector('.acc-tap')!.contains(link())).toBe(false)
    expect([subs('u142').length, subs('u149').length, link('u142'), link('u149')]).toEqual([1, 1, null, null])
  })
  it('no Plan holder who can sign in either: "Only a master admin can plan it.", whether his Plan went or his sign-in is suspended', async () => {
    await app('saber'); await goAdmin('Squadrons')
    await doing(() => { ok(updateAccount(ACCT.hunter, { on: false })) })
    expect(subs(u150)[1]).toBe('No admin of its own. Only a master admin can plan it.')
    await doing(() => { ok(updateAccount(ACCT.hunter, { on: true })) })
    expect(subs(u150)[1]).toBe('No admin of its own.')
    await doing(() => { ok(removeGrant(ACCT.hunter, u150)) })
    expect(subs(u150)[1]).toBe('No admin of its own. Only a master admin can plan it.')
    expect(link()).not.toBeNull()
  })
  it('nobody else: Hunter, who plans it, and Kestrel see 150\'s row as any row', async () => {
    await app('hunter'); await goAdmin('Squadrons')
    expect([subs(u150).length, link()]).toEqual([1, null])
    await guardTeardown()
    signInAs('kestrel')
    await app('kestrel' as any); await goAdmin('Squadrons')
    expect([subs(u150).length, link()]).toEqual([1, null])
  })
  it('gone once Magpie is made its admin, whether or not he can sign in', async () => {
    await app('saber'); await goAdmin('Squadrons')
    await doing(() => { ok(saveAccess(accountByName('magpie')!.id, { role: 'admin' })) })
    expect([subs(u150).length, link()]).toEqual([1, null])
  })
})

describe('the line at the top of its Admin → Users', () => {
  it('Saber with 150 in view: above the page\'s own marker, 16px under it, the section\'s first thing still its top row; only while Users is the page open', async () => {
    await app('saber'); await topPick(u150); await goAdmin()
    expect(line()!.textContent).toBe(MASTER)
    expect(line()!.className).toBe('adm-note')
    expect(line()!.style.margin).toMatch(/^0(px)? 0(px)? 16px$/)
    expect(line()!.nextElementSibling).toBe($('#accStuckMark'))
    expect($('#admUsers')!.contains(line())).toBe(false)
    await goAdmin('Squadrons')
    expect(line()).toBeNull()
  })
  it('not on 142\'s Users, nor on 149\'s', async () => {
    await app('saber'); await goAdmin()
    expect(line()).toBeNull()
    await topPick('u149')
    expect([CURPAGE, line()]).toEqual(['admin', null])
  })
  it('Hunter, who plans 150: whom to ask', async () => {
    await app('hunter'); await topPick(u150); await goAdmin()
    expect(line()!.textContent).toBe(PLAN)
  })
  it('nobody else: a plain admin; one who holds only View of 150 and has it picked — the page is still 142\'s; the member view', async () => {
    /* (by pressed controls a control only: opening Admin brings his own squadron back into view, so the words are asked of
       their own function too, with 150 in view. It holds what he reads, not which squadron it was asked of: a View of
       150 lets him neither give its Plan nor plan it, so either squadron leaves him without a line) */
    ok(setGrant(ACCT.hunter, u150, 'view', PID.hunter))
    await app('hunter'); await topPick(u150)
    expect([UNIT, noAdminLine()]).toEqual([u150, null])
    await goAdmin()
    expect(line()).toBeNull()
    await guardTeardown()
    signInAs('kestrel')
    expect(noAdminLine()).toBeNull()
    await app('saber'); await topPick(u150); await goAdmin()
    expect(line(), 'control').not.toBeNull()
    await doing(() => { void switchRoleView() })
    expect(line()).toBeNull()
  })
  it('gone at once when Magpie\'s Role is set to Admin and saved; his page of 150 as it was', async () => {
    await app('saber'); await topPick(u150); await goAdmin()
    await press($(`[data-testid="acc-groups"] .acc-row[data-person="${magpie}"] .acc-tap`), 'Magpie\'s row')
    await typeIn('#accEdRole', 'admin')
    expect(line(), 'nothing saved yet').not.toBeNull()
    await press($('#accEdSave'), 'Save')
    expect([UNIT, line()]).toEqual([u150, null])
  })
  it('a suspended man made its admin ends it, and the Undo of that brings it back', async () => {
    await app('saber'); await topPick(u150)
    await doing(() => { ok(updateAccount(accountByName('magpie')!.id, { on: false })) })
    await goAdmin()
    expect(line()).not.toBeNull()
    await press($(`[data-testid="acc-groups"] .acc-row[data-person="${magpie}"] .acc-tap`), 'Magpie\'s row')
    await typeIn('#accEdRole', 'admin')
    await press($('#accEdSave'), 'Save')
    expect(line()).toBeNull()
    await doing(() => { expect(globalUndo().ok).toBe(true) })
    expect(line()!.textContent).toBe(MASTER)
  })
})

/* Users left narrowed on the squadron in view: a tick, a search, the page scrolled */
async function narrowed() {
  await goAdmin()
  await press($('#accFilter'), 'Filter')
  await press($('#accFilterPanel [data-ftick="seat:WSOs"]'), 'the WSOs tick')
  await press($('#accFilter'), 'Filter')
  await typeIn('#accFind', 'zz')
  expect([$('#accFilter')!.textContent!.trim(), ($('#accFind') as HTMLInputElement).value], 'SET-UP narrowed').toEqual(['Filter · 1', 'zz'])
}
const at = (y: number) => { Object.defineProperty(window, 'scrollY', { value: y, configurable: true, writable: true }); scrolled = [] }
/* 150's Users, whole, on his screen, the page put at its top */
const landed = () => ({
  unit: UNIT === u150, page: CURPAGE, users: $('#admUsers')!.classList.contains('on'), filter: $('#accFilter')!.textContent!.trim(),
  find: ($('#accFind') as HTMLInputElement).value, magpie: !!$(`[data-testid="acc-groups"] .acc-row[data-person="${magpie}"]`), line: line()?.textContent ?? null, top: scrolled.length > 0,
})
const WHOLE = { unit: true, page: 'admin', users: true, filter: 'Filter', find: '', magpie: true, line: MASTER, top: true }

describe('"Make an admin on 150 →": 150\'s Admin → Users, whole and at its top, by every road', () => {
  it('at once, from 142', async () => {
    await app('saber'); await narrowed(); await goAdmin('Squadrons'); at(900)
    await press(link(), 'the button')
    expect(landed()).toEqual(WHOLE)
  })
  it('with 150 already in view: nothing asked, a half-typed "+ New squadron" as it stands, a search and a tick let go all the same', async () => {
    await app('saber'); await topPick(u150); await narrowed(); await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '151'); await typeIn('#sqNewAdmin', ACCT.kestrel)
    at(900)
    await press(link(), 'the button')
    expect(card(), 'nothing asked').toBeNull()
    expect(landed()).toEqual(WHOLE)
    await goAdmin('Squadrons')
    expect([($('#sqNewNum') as HTMLInputElement).value, ($('#sqNewAdmin') as HTMLSelectElement).value]).toEqual(['151', ACCT.kestrel])
  })
  it('pressed again after a second search on 150: whole again', async () => {
    await app('saber'); await goAdmin('Squadrons'); await press(link(), 'the button')
    await narrowed(); await goAdmin('Squadrons'); at(900)
    await press(link(), 'the button')
    expect(landed()).toEqual(WHOLE)
  })
  it('after "Discard what you typed?": Keep editing leaves everything; Discard goes on', async () => {
    await app('saber'); await narrowed(); await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '151'); await typeIn('#sqNewAdmin', ACCT.kestrel)
    await press(link(), 'the button')
    expect([UNIT, !!card()]).toEqual(['u142', true])
    await press(tid('discard-stay'), 'Keep editing')
    expect([UNIT, ($('#sqNewNum') as HTMLInputElement).value, $('#admUsers')!.classList.contains('on')]).toEqual(['u142', '151', false])
    await press(link(), 'the button'); at(900)
    await press(tid('discard-go'), 'Discard'); await settle()
    expect(landed()).toEqual(WHOLE)
  })
  it('after a save it waited for', async () => {
    await app('saber'); await narrowed(); await goAdmin('Squadrons')
    const s = answeringSaver(); s.change()
    await press(link(), 'the button')
    expect(UNIT, 'it waits').toBe('u142')
    at(900)
    await s.answer(true); await act(async () => { await new Promise(r => setTimeout(r, 30)) }); await settle()
    expect(landed()).toEqual(WHOLE)
  })
  it('after the Tracker\'s question: Stay leaves everything; Discard them goes on', async () => {
    await app('saber'); await goTracker(); await chartEdit(); await narrowed(); await goAdmin('Squadrons')
    const ask = async () => {
      await act(async () => { fireEvent.click(link()!) })
      await vi.waitFor(() => expect(C.dlg?.msg, 'the question').toContain('Save them before switching'), { timeout: 5000, interval: 10 })
    }
    await ask(); await press($('#dlgCancel'), 'Stay'); await act(async () => { await new Promise(r => setTimeout(r, 30)) }); await settle()
    expect([UNIT, $('#admSquadrons')!.classList.contains('on')]).toEqual(['u142', true])
    await ask(); at(900)
    await press($('#dlgAlt'), 'Discard them')
    await act(async () => { await new Promise(r => setTimeout(r, 30)) }); await settle()
    expect(landed()).toEqual(WHOLE)
  }, 30000)

  /* THE SECOND TAP OF A DOUBLE TAP PRESSES NOTHING ON WHAT ARRIVES (his design lesson 51; the walk of 28 Dec 26, two walkers:
     on a phone "+ Add a person" comes up just where the button stood, and the second tap opened its form). As a browser
     sends a tap: down, up, then the click with its count */
  const tap = async (el: Element, x: number, kind = 'touch') => {
    await act(async () => {
      const at = { bubbles: true, cancelable: true, clientX: x, clientY: 240, button: 0 }
      const p = { ...at, pointerId: 1, pointerType: kind, isPrimary: true }
      el.dispatchEvent(new PointerEvent('pointerdown', p))
      el.dispatchEvent(new PointerEvent('pointerup', p))
      el.dispatchEvent(new MouseEvent('click', { ...at, detail: 1 }))
    })
    await settle()
  }
  const adding = () => !!$('#accAddCs')
  for (const from of ['142', '150'] as const) it(`tapped twice, ${from} in view: 150's Users whole, and nothing on it pressed; a tap elsewhere, or later, is his own`, async () => {
    await app('saber'); if (from === '150') await topPick(u150)
    await goAdmin('Squadrons'); at(900)
    await tap(link()!, 290)
    expect(landed(), 'the first tap').toEqual(WHOLE)
    await tap($('#accAddOpen')!, 292)
    expect(adding(), 'the second tap').toBe(false)
    await new Promise(r => setTimeout(r, 650))
    await tap($('#accAddOpen')!, 292)
    expect(adding(), 'a later tap at that very place').toBe(true)
  })
  it('…and a quick press on another place of the page that came is his own', async () => {
    await app('saber'); await goAdmin('Squadrons')
    await tap(link()!, 290)
    await tap($('#accAddOpen')!, 90)
    expect(adding()).toBe(true)
  })

  /* THE PRESS JUDGED: at the press, by the pick after every wait, and as it lands. Kestrel, made a master admin too, takes
     Saber's mark off with nothing redrawn, and leaves him View of 150: he may still pick it, so only the button's own
     judgement stops him */
  const unmark = (left: 'view' | 'admin' = 'view') => {
    ok(setMaster(ACCT.kestrel, true))
    actAs('by another admin', () => { ok(setMaster(ACCT.saber, false)); ok(setGrant(ACCT.saber, u150, left, PID.saber)) }, 'kestrel')
  }
  /* the button as it still stands on the screen, pressed before anything is drawn again */
  const stale = async (b: HTMLElement) => {
    expect(b.isConnected, 'SET-UP nothing redrawn').toBe(true)
    await act(async () => { fireEvent.click(b) }); await waited()
  }
  const usersOpen = () => $('#admUsers')?.classList.contains('on') ?? false
  const waited = async () => { await act(async () => { await new Promise(r => setTimeout(r, 30)) }); await settle() }
  it('he is a master admin no longer, nothing redrawn: nothing picked, the button gone', async () => {
    await app('saber'); await goAdmin('Squadrons')
    const b = link()!
    unmark()
    await stale(b)
    expect([UNIT, usersOpen(), link()]).toEqual(['u142', false, null])
  })
  it('…with 150 in view, where the pick returns at once, he left Plan of it, so its Admin page is still his: Users is not opened, and the button goes', async () => {
    await app('saber'); await topPick(u150); await goAdmin('Squadrons')
    const b = link()!
    unmark('admin')
    await stale(b)
    expect([usersOpen(), link()]).toEqual([false, null])
  })
  it('…while the pick waited for a save: nothing picked, nothing opened', async () => {
    await app('saber'); await goAdmin('Squadrons')
    const s = answeringSaver(); s.change()
    await press(link(), 'the button')
    unmark()
    await s.answer(true); await waited()
    expect([UNIT, usersOpen()]).toEqual(['u142', false])
  })
  it('the member view switched on while the pick waited: nothing picked', async () => {
    await app('saber'); await goAdmin('Squadrons')
    const s = answeringSaver(); s.change()
    await press(link(), 'the button')
    rawRole('main')
    await s.answer(true); await waited()
    expect([UNIT, usersOpen()]).toEqual(['u142', false])
  })
  it('the squadron taken back by an Undo while the pick waited: nothing picked, nothing opened', async () => {
    await app('saber'); await goAdmin('Squadrons')
    let u151 = ''
    await doing(() => { u151 = ok(addUnit('151', 'p1', ACCT.hunter)).id })
    const s = answeringSaver(); s.change()
    await press(link(u151), 'the button')
    ok(globalUndo())
    await s.answer(true); await waited()
    expect([UNIT, row(u151), usersOpen()]).toEqual(['u142', null, false])
  })
})

describe('"+ New squadron", the admin picked for "Give Plan to" no longer one the list offers', () => {
  const pick = () => ($('#sqNewAdmin') as HTMLSelectElement).value
  const says = () => $('#sqNewNote')!.textContent
  /* the walk of 28 Dec 26 (its D2): Osprey made an admin, picked, and that step undone with the form open. The box went back
     to "Pick an admin…" while the sentence still gave him the Plan, and Save said "This change could not be saved."
     (an undone value never returns by itself: his D4360, 22 Dec 26) */
  it('the box, the sentence and Save all say nobody is picked, after a Redo too; another pick saves', async () => {
    const osprey = ACCT.osprey
    await app('saber')
    await doing(() => { ok(saveAccess(osprey, { role: 'admin' })) })
    await goAdmin('Squadrons'); await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '151'); await typeIn('#sqNewAdmin', osprey)
    expect([pick(), says()], 'SET-UP').toEqual([osprey, "Osprey gets Plan of 151, full access to it, but cannot make its admins. Once saved, make one on 151's Admin → Users."])
    await doing(() => { ok(globalUndo()) })
    await goAdmin('Squadrons')
    expect([pick(), says()]).toEqual(['', "The admin you pick gets Plan of 151, full access to it, but cannot make its admins. Once saved, make one on 151's Admin → Users."])
    await press($('#sqNewSave'), 'Save')
    expect(vi.mocked(HOOKS.toast).mock.calls.at(-1)).toEqual(['Pick an admin to give Plan to.', 'warn'])
    await doing(() => { ok(globalRedo()) })
    await goAdmin('Squadrons')
    expect([pick(), says()!.startsWith('The admin you pick gets Plan of 151')]).toEqual(['', true])
    await typeIn('#sqNewAdmin', ACCT.kestrel); await press($('#sqNewSave'), 'Save')
    expect([...document.querySelectorAll('#sqList .acc-name')].map(e => e.textContent)).toContain('151')
  })
})

describe('every other way into Users keeps what it kept', () => {
  it('Users opened with nobody named, 150 in view: his search and tick stay, the page not moved', async () => {
    await app('saber'); await goAdmin('Squadrons'); await press(link(), 'the button')
    await narrowed(); await goAdmin('Squadrons'); at(900)
    await doing(() => { openAdminUsers({}) })
    expect({ on: $('#admUsers')!.classList.contains('on'), filter: $('#accFilter')!.textContent!.trim(), find: ($('#accFind') as HTMLInputElement).value, moved: scrolled.length })
      .toEqual({ on: true, filter: 'Filter · 1', find: 'zz', moved: 0 })
  })
  it('an old press is spent: into the member view on Admin and back, the page is not put at its top again', async () => {
    await app('saber'); await goAdmin('Squadrons'); await press(link(), 'the button')
    const view = async () => { await doing(() => { void switchRoleView(); setPage('admin') }); await settle() }
    await view()
    expect($('#admDeny'), 'SET-UP the member view').not.toBeNull()
    at(900)
    await view()
    expect([$('#admUsers')!.classList.contains('on'), scrolled.length]).toEqual([true, 0])
  })
})
