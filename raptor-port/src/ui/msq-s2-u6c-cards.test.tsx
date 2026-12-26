// @vitest-environment jsdom
/* S2 STEP U6 — THE CARD ANSWERS OF 3 DEC 26 (chat 242; filed as [MSQ-S2-U6-CARDS]): his D3166 (card 84 — another
   squadron's list at the foot of Admin → Users, opened, laid out as its own page is: People, Outgoing, Incoming), D3169
   (card 82 — on the other Admin pages the four jumps under Users can always be pressed, a press opening Users at that
   group with the search cleared) and D3222 (cards 75 and 81, the builder's calls: after a squadron pick the lit jump
   follows what is in view, the picked squadron's Users opening at its top; a row opened half under the pinned search row
   slides just enough that his name shows). Each seen failing first on the page as U6's fix round 3 left it.
   The world (withThird, as msq-s2-u6-page.test.tsx): Kestrel, 149's admin, posts Raven out of 149 (4 Jan, Overseas Sqn)
   and brings Heron back to 149 from 14 Dec; Hunter, 142's admin, holds Plan of 149 and View of 150; 150 has Mako alone.
   jsdom draws no layout: where a test needs places it stubs boxes by id and the window's scroll, as the U6 page test
   does; the real browser's measures are e2e/msq-s2-u6-band.spec.ts's. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { AdminPage } from './AdminPage'
import { useVersion } from './useStore'
import { HOOKS } from '../engine/hooks'
import { accountsLoad } from '../state/accounts'
import { unitsLoad, todayIso } from '../state/units'
import { notify } from '../state/store'
import { archivePerson, restoreArchivedPerson, postOut } from '../leavewar/sync'
import { pickSquadron } from '../state/pick'
import { clearAdminOpen } from '../state/view'
import { openAdminUsers } from './adminopen'
import { usersView, NO_FILTER, ticksHideGroup } from './usersfilter-model'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const realRect = Element.prototype.getBoundingClientRect
const phone0 = HOOKS.isPhone
const realScrollTo = window.scrollTo
const realScrollBy = window.scrollBy
afterEach(async () => {
  Element.prototype.getBoundingClientRect = realRect
  delete (HTMLElement.prototype as any).scrollIntoView
  window.scrollTo = realScrollTo
  window.scrollBy = realScrollBy
  HOOKS.isPhone = phone0
  document.documentElement.style.removeProperty('--topbar-h')
  clearAdminOpen()
  await K.guardTeardown()
  cleanup()
})

const reload = () => { unitsLoad(); accountsLoad() }
/* Kestrel on 149: Raven leaving (4 Jan, Overseas Sqn), Heron arriving (14 Dec) */
function moving149() {
  signInAs('kestrel')
  expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven posts out').toBe(true)
  expect(archivePerson('her9').bad, 'setup: Heron archived').toBeNull()
  expect(restoreArchivedPerson('her9', '2026-12-14'), 'setup: Heron back from 14 Dec').toBe(true)
  reload(); signInAs('kestrel'); notify()
}

/* the page's places, stubbed by id (the U6 page test's `layout`): #accTop 36 tall, so the pinned foot is the bar + 61 */
type Box = { top: number; height?: number }
function layout(b: Record<string, Box>, s: { y?: number; doc?: number; vh?: number; bar?: number } = {}, row?: (el: HTMLElement) => Box | null) {
  const BOX: Record<string, Box> = { accTop: { top: 0, height: 36 }, ...b }
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const el = this as HTMLElement
    const x = row?.(el) ?? BOX[el.id]
    const top = x?.top ?? 0, height = x ? x.height ?? 20 : 0
    return { top, bottom: top + height, height, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() { return {} } } as DOMRect
  }
  Object.defineProperty(window, 'innerHeight', { value: s.vh ?? 730, configurable: true })
  Object.defineProperty(window, 'scrollY', { value: s.y ?? 0, configurable: true, writable: true })
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: s.doc ?? 3000, configurable: true })
  document.documentElement.style.setProperty('--topbar-h', `${s.bar ?? 57}px`)
}
const PEOPLE_PLACE = { accPeopleHead: { top: 60 }, accOutHead: { top: 300 }, accInHead: { top: 500 }, accOtherHead: { top: 700 } }

function Admin() { useVersion(); return <div id="page-admin"><AdminPage /></div> }
function admin() {
  render(<Admin />)
  const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)]
  const press = async (el: Element | null) => {
    expect(el, 'the control is drawn').not.toBeNull()
    await act(async () => { fireEvent.pointerDown(el!); fireEvent.mouseDown(el!); fireEvent.mouseUp(el!); fireEvent.click(el!) })
  }
  const cat = (label: string) => $$('.adm-cat').find(b => b.querySelector('.adm-cat-l')?.firstChild?.textContent === label) ?? null
  const jump = (k: string) => $(`.adm-jumps [data-jump="${k}"]`)
  const lit = () => $$('.adm-jumps [data-jump][aria-current]').map(b => b.dataset.jump!)
  /* one squadron's fold at the page's foot: its box, the headings inside it, and the men under each */
  const fold = (u: string) => $(`[data-testid="acc-folds"] [data-fold="${u}"]`)?.closest('.od-arch') as HTMLElement | null
  const heads = (u: string) => [...(fold(u)?.querySelectorAll('h4') ?? [])].map(h => h.textContent)
  const names = (box: Element | null) => [...(box?.querySelectorAll('.acc-row[data-person]') ?? [])].map(r => r.getAttribute('data-person'))
  return { $, $$, press, cat, jump, lit, fold, heads, names }
}

/* HIS D3166 (card 84's A): opened, another squadron's fold is laid out as that squadron's own page is — "People · n",
   then "Outgoing · n" over the men leaving (each wearing the very tag that squadron's own page draws for him), then
   "Incoming · n" over the men joining (keeping his "posting in" tag); each heading counting its rows; one list, no small
   headings, where nobody is leaving or joining. The fold's own heading still counts as of today (D3128). */
describe('D3166 — another squadron\'s list, opened, laid out as its own page', () => {
  it('the model: 149\'s fold seen from 142 split by the own page\'s rule — People, Outgoing (Raven), Incoming (Heron), each with its count', () => {
    moving149()
    signInAs('hunter')
    const f = usersView('u142', todayIso(), '', NO_FILTER).folds.find(x => x.unit === 'u149')!
    const own = usersView('u149', todayIso(), '', NO_FILTER)
    expect(f.parts, 'split: someone is leaving or joining').toBeTruthy()
    expect({ out: f.parts!.outgoing, inn: f.parts!.incoming }).toEqual({
      out: { rows: own.outgoing.rows, count: own.outgoing.count }, inn: { rows: own.incoming.rows, count: own.incoming.count },
    })
    expect(f.parts!.outgoing.rows).toEqual(['rav9'])
    expect(f.parts!.incoming.rows).toEqual(['her9'])
    expect(f.parts!.people.rows, 'People: the own page\'s People').toEqual(own.groups[0]!.rows)
    expect(f.parts!.people.count).toBe(own.people)
    expect(f.head, 'the fold\'s own heading unchanged — as of today (D3128)').toBe('149 · 9 people')
    expect(f.rows.length, 'every name still on the fold').toBe(10)
  })
  /* by date, soonest first — never A to Z (his D3083, D3166: "laid out as its own page is"; chat 244's break test 7 found
     nothing pinned the fold's order): two more of 149 leave, the one first by name on the later date */
  it('the fold\'s Outgoing lists by date, soonest first, as 149\'s own page does — not A to Z', () => {
    moving149()
    const rest = usersView('u149', todayIso(), '', NO_FILTER).groups[0]!.rows.filter(pid => !['kes9', 'rav9', 'her9'].includes(pid))
    const [a, b] = rest
    expect(a && b, 'two more men of 149').toBeTruthy()
    expect(postOut(a!, '2027-03-01', 'overseas'), 'setup: the first by name leaves later').toBe(true)
    expect(postOut(b!, '2027-02-01', 'overseas'), 'setup: the second by name leaves sooner').toBe(true)
    reload(); signInAs('hunter')
    const f = usersView('u142', todayIso(), '', NO_FILTER).folds.find(x => x.unit === 'u149')!
    expect(f.parts!.outgoing.rows).toEqual(['rav9', b, a])
    expect(f.parts!.outgoing.rows, 'the same order as 149\'s own page').toEqual(usersView('u149', todayIso(), '', NO_FILTER).outgoing.rows)
  })
  it('the page: Hunter on 142 opens 149 — "People · 8", "▾ Outgoing · 1" over Raven, "▾ Incoming · 1" over Heron, each tagged as 149\'s own page tags him', async () => {
    moving149()
    const own = admin()
    const outTag = own.$('#accOutList [data-person="rav9"] .od-po')?.outerHTML
    const inTag = own.$('#accInList [data-person="her9"] .od-po')?.outerHTML
    expect([outTag, inTag], 'setup: 149\'s own page tags them').toEqual([
      '<span class="od-po" data-testid="po-tag-rav9">posting out 4 Jan · Overseas Sqn</span>',
      '<span class="od-po" data-testid="po-tag-her9">posting in 14 Dec</span>'])
    cleanup()
    signInAs('hunter')
    const a = admin()
    await a.press(a.$('[data-testid="acc-folds"] [data-fold="u149"]'))
    expect(a.$('[data-testid="acc-folds"] [data-fold="u149"]')!.textContent).toBe('▾ 149 · 9 people')
    expect(a.heads('u149')).toEqual(['People · 8', '▾ Outgoing · 1', '▾ Incoming · 1'])
    const box = a.fold('u149')!
    const parts = [...box.querySelectorAll('.acc-list[data-unit="u149"]')]
    expect(parts.length, 'three lists, each the fold\'s own').toBe(3)
    expect(a.names(parts[0]!), 'People: the eight staying, A to Z').toHaveLength(8)
    expect(a.names(parts[0]!)).not.toContain('rav9')
    expect(a.names(parts[0]!)).not.toContain('her9')
    expect([a.names(parts[1]!), a.names(parts[2]!)]).toEqual([['rav9'], ['her9']])
    expect(parts[1]!.querySelector('.od-po')?.outerHTML, 'Raven\'s tag: the one 149\'s own page draws').toBe(outTag)
    expect(parts[2]!.querySelector('.od-po')?.outerHTML, 'Heron\'s tag kept').toBe(inTag)
    expect(parts[0]!.querySelectorAll('.od-po').length, 'nobody in People tagged').toBe(0)
  })
  it('a squadron with nobody leaving or joining stays one list, no small headings (150, Mako alone)', async () => {
    moving149()
    signInAs('hunter')
    const a = admin()
    const u150 = a.$$('[data-testid="acc-folds"] [data-fold]').map(b => b.dataset.fold!).find(u => u !== 'u149')!
    await a.press(a.$(`[data-testid="acc-folds"] [data-fold="${u150}"]`))
    expect(a.heads(u150)).toEqual([])
    expect(a.fold(u150)!.querySelectorAll('.acc-list').length).toBe(1)
    expect(a.names(a.fold(u150)!)).toHaveLength(1)
  })
  it('the fold\'s Outgoing heading folds and opens again, as the own page\'s does; open at first', async () => {
    moving149()
    signInAs('hunter')
    const a = admin()
    await a.press(a.$('[data-testid="acc-folds"] [data-fold="u149"]'))
    const outBtn = () => [...a.fold('u149')!.querySelectorAll<HTMLElement>('h4 button')].find(b => /Outgoing/.test(b.textContent!))!
    expect(outBtn().getAttribute('aria-expanded')).toBe('true')
    await a.press(outBtn())
    expect([outBtn().getAttribute('aria-expanded'), outBtn().textContent]).toEqual(['false', '▸ Outgoing · 1'])
    expect(a.names(a.fold('u149')), 'Raven not drawn while folded').not.toContain('rav9')
    await a.press(outBtn())
    expect(a.names(a.fold('u149'))).toContain('rav9')
  })
  /* THE WALK'S E-1 (chat 246) — a false positive against his D2654 (E9h): "a heading he folds over a row he opened in it
     closes that row as its Cancel does — nothing written, no note". The fold's own Outgoing heading is such a heading: an
     unsaved pick on Osprey's short row under it goes with the row, nothing saved, and opened again he reads as he was. */
  it('his D2654 on the fold\'s parts: Outgoing folded over Osprey\'s open short row with View picked — the row closes as Cancel does, nothing written', async () => {
    signInAs('kestrel')
    expect(postOut('osp9', '2027-01-04', 'overseas'), 'setup: Osprey posts out').toBe(true)
    reload(); signInAs('hunter'); notify()
    const a = admin()
    await a.press(a.$('[data-testid="acc-folds"] [data-fold="u149"]'))
    const outBtn = () => [...a.fold('u149')!.querySelectorAll<HTMLElement>('h4 button')].find(b => /Outgoing/.test(b.textContent!))!
    await a.press(a.fold('u149')!.querySelector('.acc-row[data-person="osp9"] .acc-tap'))
    const ed = () => a.fold('u149')?.querySelector<HTMLElement>('.acc-edit[data-short="1"]') ?? null
    expect(ed(), 'premise: his short row open under Outgoing').not.toBeNull()
    await a.press(ed()!.querySelector('[data-line="view"]'))
    expect(ed()!.getAttribute('data-unsaved'), 'premise: View picked, not saved').toBe('true')
    await a.press(outBtn())
    expect(ed(), 'folded: the row is closed').toBeNull()
    await a.press(outBtn())
    await a.press(a.fold('u149')!.querySelector('.acc-row[data-person="osp9"] .acc-tap'))
    expect(ed()!.getAttribute('data-unsaved'), 'opened again: nothing kept, nothing written').not.toBe('true')
  })
  it('a search finding Raven alone: 149\'s fold shows Outgoing alone, with him', async () => {
    moving149()
    signInAs('hunter')
    const a = admin()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'raven' } }) })
    expect(a.heads('u149')).toEqual(['▾ Outgoing · 1'])
    expect(a.names(a.fold('u149'))).toEqual(['rav9'])
  })
})

/* HIS D3169 (card 82's A): on the other Admin pages the four jumps under Users can always be pressed — a search left typed
   in Users never greys them; a press opens Users at that group with the search cleared. */
describe('D3169 — the jumps on another Admin page always pressable; a press clears the search', () => {
  it('Kestrel types "rav" in Users (Incoming greys there), opens Squadrons: all four live; Incoming pressed — Users opens at Incoming, the search empty', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    const runs: string[] = []
    ;(HTMLElement.prototype as any).scrollIntoView = function (this: HTMLElement) { runs.push(this.id) }
    const a = admin()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'rav' } }) })
    expect(a.jump('incoming')!.getAttribute('aria-disabled'), 'premise: grey on Users').toBe('true')
    await a.press(a.cat('Squadrons'))
    expect(['people', 'outgoing', 'incoming', 'others'].map(k => [k, a.jump(k)!.getAttribute('aria-disabled'), a.jump(k)!.classList.contains('off')]))
      .toEqual([['people', null, false], ['outgoing', null, false], ['incoming', null, false], ['others', null, false]])
    await a.press(a.jump('incoming'))
    expect(a.$('#admUsers')!.classList.contains('on'), 'Users open').toBe(true)
    expect((a.$('#accFind') as HTMLInputElement).value, 'the search cleared').toBe('')
    expect(runs.filter(r => r === 'accInHead')).toEqual(['accInHead'])
    expect(a.lit()).toEqual(['incoming'])
  })
  it('a live jump pressed from Squadrons clears the search too (Outgoing, "rav" left typed)', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const a = admin()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'rav' } }) })
    await a.press(a.cat('Squadrons'))
    await a.press(a.jump('outgoing'))
    expect([(a.$('#accFind') as HTMLInputElement).value, a.lit()]).toEqual(['', ['outgoing']])
  })
  it('pin: on Users itself a grey jump still does nothing (R9 — unchanged)', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const a = admin()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'rav' } }) })
    await a.press(a.jump('incoming'))
    expect([(a.$('#accFind') as HTMLInputElement).value, a.lit()]).toEqual(['rav', ['outgoing']])
  })
})

/* HIS D3222 (cards 75 and 81, the builder's calls) */
describe('D3222 — after a squadron pick; a row opened under the pinned search row', () => {
  it('a jump pressed on 142, then 149 picked: the lit jump is the place\'s, not the press\'s; the picked squadron\'s Users opened at its top', async () => {
    moving149()
    signInAs('saber')
    expect(postOut('bane', '2027-01-04', 'overseas'), 'setup: Ranger posts out of 142').toBe(true)
    reload(); signInAs('saber'); notify()
    layout(PEOPLE_PLACE, { y: 900 })
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const to: unknown[][] = []
    /* (the page goes where it is sent, as a browser's does — chat 248's F-2 fix asks the top again on the next frames
       wherever the page is not there) */
    window.scrollTo = ((...x: unknown[]) => { to.push(x); (window as any).scrollY = 0 }) as typeof window.scrollTo
    const a = admin()
    await a.press(a.jump('outgoing'))
    expect(a.lit(), 'premise: lit by the press').toEqual(['outgoing'])
    to.length = 0
    await act(async () => { await pickSquadron('u149'); notify() })
    expect(a.$('#accOutHead'), 'premise: 149 has its own Outgoing').not.toBeNull()
    expect(a.lit(), 'the place decides (People\'s heading above the line)').toEqual(['people'])
    expect(to, 'opened at its top').toEqual([[0, 0]])
  })
  it('a pick while another Admin page is open asks no scroll', async () => {
    moving149()
    signInAs('saber')
    layout(PEOPLE_PLACE, { y: 900 })
    const to: unknown[][] = []
    window.scrollTo = ((...x: unknown[]) => { to.push(x) }) as typeof window.scrollTo
    const a = admin()
    await a.press(a.cat('Squadrons'))
    to.length = 0
    await act(async () => { await pickSquadron('u149'); notify() })
    expect(to).toEqual([])
  })
  for (const phone of [false, true]) {
    it(`a row pressed while its top half is under the pinned rows: the page slides just enough that his name shows — ${phone ? 'a phone' : 'a desktop'}`, async () => {
      signInAs('kestrel')
      if (phone) HOOKS.isPhone = () => true
      /* the bar 57; a desktop's band #accTop 36 + 25 = 61 (foot 118); a phone's wrapper 72 + 21 = 93 (foot 150) */
      const foot = phone ? 57 + 72 + 21 : 57 + 61
      const by: unknown[][] = []
      window.scrollBy = ((...x: unknown[]) => { by.push(x) }) as typeof window.scrollBy
      const a = admin()
      if (phone) await a.press(a.cat('Users'))
      const pid = a.$$('[data-testid="acc-groups"] .acc-row[data-person]')[3]!.dataset.person!
      /* his row's name 20 above the pinned foot; every other box where the stub puts it */
      layout({ ...(phone ? {} : {}) }, {}, el => {
        if (phone && el.matches('#accTop > .od-topwrap')) return { top: 67, height: 72 }
        const r = el.closest(`[data-person="${pid}"]`)
        return r && el.matches('.acc-name') ? { top: foot - 20, height: 18 } : null
      })
      await a.press(a.$(`[data-testid="acc-groups"] [data-person="${pid}"] .acc-tap`))
      expect(a.$(`.acc-row.od-row-on[data-person="${pid}"]`), 'premise: opened').not.toBeNull()
      await act(async () => { await new Promise(r => setTimeout(r, 40)) })
      expect(by).toEqual([[0, -20]])
    })
  }
  it('a row pressed whose name is already in sight: nothing moves', async () => {
    signInAs('kestrel')
    const by: unknown[][] = []
    window.scrollBy = ((...x: unknown[]) => { by.push(x) }) as typeof window.scrollBy
    const a = admin()
    const pid = a.$$('[data-testid="acc-groups"] .acc-row[data-person]')[3]!.dataset.person!
    layout({}, {}, el => (el.closest(`[data-person="${pid}"]`) && el.matches('.acc-name') ? { top: 400, height: 18 } : null))
    await a.press(a.$(`[data-testid="acc-groups"] [data-person="${pid}"] .acc-tap`))
    await act(async () => { await new Promise(r => setTimeout(r, 40)) })
    expect(by).toEqual([])
  })
})

/* THE WALK'S P-F1 (chat 246 — walker P, his iPhone's size): on a phone the squadron is picked from the ☰ menu, and the
   menu, on closing, put back the scroll it had taken when it opened — "the same page", so his place on 142's long list
   was laid on 149's shorter one (its end), "Others" lit, against the builder's call (D3222) that a picked squadron opens at
   its top. The menu puts its place back only when the page AND the squadron in view are the ones it opened on. */
describe('P-F1 — the ☰ menu closed after a squadron pick does not put the old squadron\'s place back', () => {
  async function menu(pick: boolean): Promise<number> {
    const { Drawer } = await import('./Drawer')
    const { setDrawer } = await import('./pops')
    const { setPage } = await import('../state/store')
    signInAs('saber')
    act(() => { setPage('admin'); notify() })
    const el = (document.scrollingElement || document.documentElement) as HTMLElement
    const v = render(<Drawer />)
    el.scrollTop = 900
    act(() => { setDrawer(true); notify() })
    v.rerender(<Drawer />)
    if (pick) await act(async () => { await pickSquadron('u149'); notify() })
    el.scrollTop = 0                         // where the pick put the page (UsersPanel's own scroll to the top)
    act(() => { setDrawer(false); notify() })
    v.rerender(<Drawer />)
    return el.scrollTop
  }
  it('opened on 142\'s Users 900 down, 149 picked, the menu closed: the page is not put back at 900', async () => {
    expect(await menu(true), 'the menu left the picked squadron where its pick put it').toBe(0)
  })
  it('pin: the menu closed on the same page and squadron puts his place back, as before', async () => {
    expect(await menu(false)).toBe(900)
  })
})

/* THE FULL CHECK'S FIXES (chat 248 — the walk's F-1 and F-2, the four readers' F1, Fable's F2 = Astra's 1). Each seen
   failing first on the page as chat 246 left it. */
describe('F-1 (a, b) — a jump pressed on another Admin page, with a search typed and a row open: Users stays at the group pressed', () => {
  /* every scroll asked: a heading by its id, a man's row as "row:<pid>" */
  function allRuns() {
    const runs: string[] = []
    ;(HTMLElement.prototype as any).scrollIntoView = function (this: HTMLElement) {
      runs.push(this.id || `row:${this.closest('[data-person]')?.getAttribute('data-person') ?? '?'}`)
    }
    return runs
  }
  const frame = async () => { await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) }) }
  it('Kestrel opens Raven\'s row, types "rav", goes to Squadrons, presses "From other squadrons": the one scroll asked is the jump\'s — never the open row\'s after it (his D3169 over D3098)', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    const runs = allRuns()
    const a = admin()
    await a.press(a.$('[data-person="rav9"] .acc-tap'))
    expect(a.$('.acc-row.od-row-on[data-person="rav9"]'), 'premise: his row open').not.toBeNull()
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'rav' } }) })
    await a.press(a.cat('Squadrons'))
    runs.length = 0
    await a.press(a.jump('others'))
    await frame(); await frame()
    expect((a.$('#accFind') as HTMLInputElement).value, 'premise: the search cleared').toBe('')
    expect(a.$('.acc-row.od-row-on[data-person="rav9"]'), 'premise: his row still open').not.toBeNull()
    expect(runs).toEqual(['accOtherHead'])
    expect(a.lit()).toEqual(['others'])
  })
  it('pin (D3098 unchanged): a jump pressed from Squadrons with NO search typed, then on Users the box typed and emptied by hand with the row open — the row is asked into view', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    const runs = allRuns()
    const a = admin()
    await a.press(a.$('[data-person="rav9"] .acc-tap'))
    await a.press(a.cat('Squadrons'))
    await a.press(a.jump('others'))
    await frame()
    runs.length = 0
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'rav' } }) })
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: '' } }) })
    await frame()
    expect(runs).toEqual(['row:rav9'])
  })
})

describe('F-1 (c) — a row pressed open under the pinned rows, a jump pressed the same moment: the slide\'s own late scroll is not the jump\'s', () => {
  afterEach(() => { vi.useRealTimers() })
  it('Kestrel opens a row half under the band (the page slides 20), presses "Incoming" at once; the slide\'s scroll and scrollend arrive after the press, then the glide: "Incoming" stays lit', async () => {
    moving149()
    signInAs('kestrel')
    const foot = 57 + 61
    const a = admin()
    const pid = a.$$('[data-testid="acc-groups"] .acc-row[data-person]')[3]!.dataset.person!
    const PLACES: Record<string, Box> = { accTop: { top: 0, height: 36 }, ...PEOPLE_PLACE }
    layout(PEOPLE_PLACE, { y: 400 }, el => (el.closest(`[data-person="${pid}"]`) && el.matches('.acc-name') ? { top: foot - 20, height: 18 } : PLACES[el.id] ?? null))
    window.scrollBy = ((_x: number, y: number) => { (window as any).scrollY += y }) as typeof window.scrollBy
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'], now: Date.now() })
    await a.press(a.$(`[data-testid="acc-groups"] [data-person="${pid}"] .acc-tap`))
    expect([a.$(`.acc-row.od-row-on[data-person="${pid}"]`) !== null, window.scrollY], 'premise: opened, and slid 20').toEqual([true, 380])
    await a.press(a.jump('incoming'))
    expect(a.lit(), 'premise: lit by the press').toEqual(['incoming'])
    /* the slide's own scroll and its end, landing after the press (the browser's next frame) */
    await act(async () => { window.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('scrollend')) })
    /* the jump's glide: the page moves, frame by frame */
    for (const y of [384, 400, 440, 520]) {
      await act(async () => { (window as any).scrollY = y; window.dispatchEvent(new Event('scroll')); vi.advanceTimersByTime(16) })
    }
    expect(a.lit()).toEqual(['incoming'])
  })
  /* THE NARROW READ'S O-1 (the fresh Opus reader, chat 248): the first fix told the slide's late events apart by a 100 ms
     clock and by the order they came in — a slow draw, or the glide's first step told before the slide's scrollend, and
     the fault was back. A pressed run now comes to rest on a scrollend only once its heading has arrived. */
  async function slidThenJump() {
    moving149()
    signInAs('kestrel')
    const foot = 57 + 61
    const a = admin()
    const pid = a.$$('[data-testid="acc-groups"] .acc-row[data-person]')[3]!.dataset.person!
    const PLACES: Record<string, Box> = { accTop: { top: 0, height: 36 }, ...PEOPLE_PLACE }
    layout(PEOPLE_PLACE, { y: 400 }, el => (el.closest(`[data-person="${pid}"]`) && el.matches('.acc-name') ? { top: foot - 20, height: 18 } : PLACES[el.id] ?? null))
    window.scrollBy = ((_x: number, y: number) => { (window as any).scrollY += y }) as typeof window.scrollBy
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'], now: Date.now() })
    await a.press(a.$(`[data-testid="acc-groups"] [data-person="${pid}"] .acc-tap`))
    expect([a.$(`.acc-row.od-row-on[data-person="${pid}"]`) !== null, window.scrollY], 'premise: opened, and slid 20').toEqual([true, 380])
    await a.press(a.jump('incoming'))
    expect(a.lit(), 'premise: lit by the press').toEqual(['incoming'])
    return a
  }
  const glide = async (ys: number[]) => {
    for (const y of ys) await act(async () => { (window as any).scrollY = y; window.dispatchEvent(new Event('scroll')); vi.advanceTimersByTime(16) })
  }
  it('O-1 A: the slide\'s late scroll and scrollend come 150 ms after the slide (a slow draw): "Incoming" stays lit', async () => {
    const a = await slidThenJump()
    vi.setSystemTime(Date.now() + 150)
    await act(async () => { window.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('scrollend')) })
    await glide([384, 400, 440, 520])
    expect(a.lit()).toEqual(['incoming'])
  })
  it('O-1 B: the glide\'s first step told before the slide\'s scrollend: "Incoming" stays lit', async () => {
    const a = await slidThenJump()
    await act(async () => { window.dispatchEvent(new Event('scroll')) })
    await glide([384])
    await act(async () => { window.dispatchEvent(new Event('scrollend')) })
    await glide([400, 440, 520])
    expect(a.lit()).toEqual(['incoming'])
  })
})

/* THE NARROW READ'S ASTRA 2 (chat 248): the box emptied by hand with a row open asks the row into view on the next frame
   (D3098); a jump pressed before that frame must still win — the row's scroll never comes after the jump's. */
describe('Astra 2 — a jump pressed in the frame after the search was emptied by hand: the jump wins', () => {
  it('Kestrel, Raven\'s row open, "rav" typed then emptied, "From other squadrons" pressed at once: the one scroll asked is the jump\'s', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    const runs: string[] = []
    ;(HTMLElement.prototype as any).scrollIntoView = function (this: HTMLElement) {
      runs.push(this.id || `row:${this.closest('[data-person]')?.getAttribute('data-person') ?? '?'}`)
    }
    const a = admin()
    await a.press(a.$('[data-person="rav9"] .acc-tap'))
    await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: 'rav' } }) })
    runs.length = 0
    await act(async () => {
      fireEvent.change(a.$('#accFind')!, { target: { value: '' } })
      const j = a.jump('others')!
      fireEvent.pointerDown(j); fireEvent.mouseDown(j); fireEvent.mouseUp(j); fireEvent.click(j)
    })
    await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) })
    await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) })
    expect(runs).toEqual(['accOtherHead'])
  })
})

describe('F-2 — a squadron picked while a jump\'s glide still runs opens at its top', () => {
  it('Saber presses "Outgoing" on 142, picks 149 mid-glide: the glide leaves the page at 212 after the pick\'s scroll to the top — the top is asked again on the next frame', async () => {
    moving149()
    signInAs('saber')
    expect(postOut('bane', '2027-01-04', 'overseas'), 'setup: Ranger posts out of 142').toBe(true)
    reload(); signInAs('saber'); notify()
    layout(PEOPLE_PLACE, { y: 900 })
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const to: unknown[][] = []
    window.scrollTo = ((...x: unknown[]) => { to.push(x); (window as any).scrollY = 0 }) as typeof window.scrollTo
    const a = admin()
    await a.press(a.jump('outgoing'))
    to.length = 0
    await act(async () => { await pickSquadron('u149'); notify() })
    expect(to, 'premise: the pick asks the top').toEqual([[0, 0]])
    ;(window as any).scrollY = 212                       // the glide, still running, carried the page on
    await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) })
    await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) })
    expect([to.length > 1, window.scrollY], 'the top asked again, and the page there').toEqual([true, 0])
  })
  /* THE NARROW READ'S ASTRA 1 (chat 248): the top asked again belongs to the pick — his own wheel, finger or key, or a
     jump pressed, inside those two frames, is newer and wins */
  for (const by of ['wheel', 'jump'] as const) {
    it(`Astra 1: 149 picked, then ${by === 'wheel' ? 'his wheel moves the page' : 'a jump is pressed'} before the second frame — the page is left where that put it`, async () => {
      moving149()
      signInAs('saber')
      layout(PEOPLE_PLACE, { y: 900 })
      ;(HTMLElement.prototype as any).scrollIntoView = () => {}
      const to: unknown[][] = []
      window.scrollTo = ((...x: unknown[]) => { to.push(x); (window as any).scrollY = 0 }) as typeof window.scrollTo
      const a = admin()
      await act(async () => { await pickSquadron('u149'); notify() })
      expect(to, 'premise: the pick asks the top').toEqual([[0, 0]])
      if (by === 'wheel') await act(async () => { window.dispatchEvent(new Event('wheel')) })
      else await a.press(a.jump('incoming'))
      ;(window as any).scrollY = by === 'wheel' ? 240 : 500
      await act(async () => { await new Promise(r => setTimeout(r, 60)) })
      expect([window.scrollY, to.length]).toEqual([by === 'wheel' ? 240 : 500, 1])
    })
  }
  /* the second round's narrow read (Astra 1, fresh Opus): only his own scroll gives way — a letter typed (or Shift) in
     the search box right after the pick is no scroll, and the glide left over is still put back to the top */
  it('round 2: 149 picked mid-glide, a letter typed in the search box before the second frame — the top is still asked again', async () => {
    moving149()
    signInAs('saber')
    layout(PEOPLE_PLACE, { y: 900 })
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const to: unknown[][] = []
    window.scrollTo = ((...x: unknown[]) => { to.push(x); (window as any).scrollY = 0 }) as typeof window.scrollTo
    const a = admin()
    await act(async () => { await pickSquadron('u149'); notify() })
    await act(async () => { fireEvent.keyDown(a.$('#accFind')!, { key: 'r' }) })
    ;(window as any).scrollY = 212
    /* the pick's own two frames, waited for as frames (as the first case above does), never as 60 ms: a busy GitHub
       machine draws them later than that (red twice on 26 Dec 26, the code the same) */
    await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) })
    await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) })
    expect([to.length > 1, window.scrollY]).toEqual([true, 0])
  })
  it('pin: a pick with no glide running asks the top once and nothing more', async () => {
    moving149()
    signInAs('saber')
    layout(PEOPLE_PLACE, { y: 900 })
    const to: unknown[][] = []
    window.scrollTo = ((...x: unknown[]) => { to.push(x); (window as any).scrollY = 0 }) as typeof window.scrollTo
    admin()
    await act(async () => { await pickSquadron('u149'); notify() })
    await act(async () => { await new Promise(r => setTimeout(r, 60)) })
    expect(to).toEqual([[0, 0]])
  })
})

describe('Fable\'s F2 (Astra\'s 1) — "Outgoing" inside another squadron\'s fold, folded over an open row the search hides', () => {
  async function setup() {
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    signInAs('kestrel')
    expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven posts out').toBe(true)
    expect(postOut('osp9', '2027-01-11', 'overseas'), 'setup: Osprey posts out').toBe(true)
    reload(); signInAs('hunter'); notify()
    const a = admin()
    const outBtn = () => [...(a.fold('u149')?.querySelectorAll<HTMLElement>('h4 button') ?? [])].find(b => /Outgoing/.test(b.textContent!)) ?? null
    const openRow = () => a.$('.acc-row.od-row-on')?.getAttribute('data-person') ?? null
    const type = async (v: string) => { await act(async () => { fireEvent.change(a.$('#accFind')!, { target: { value: v } }) }) }
    await a.press(a.$('[data-testid="acc-folds"] [data-fold="u149"]'))
    expect(outBtn()!.textContent, 'premise: two men under Outgoing').toBe('▾ Outgoing · 2')
    await a.press(a.fold('u149')!.querySelector('.acc-row[data-person="rav9"] .acc-tap'))
    expect(openRow(), 'premise: Raven\'s row open under 149\'s Outgoing').toBe('rav9')
    await type('osprey')
    expect(a.fold('u149')!.querySelector('.acc-row[data-person="rav9"]'), 'premise: the search hides Raven').toBeNull()
    expect(outBtn()!.getAttribute('aria-expanded'), 'premise: Outgoing open on Osprey').toBe('true')
    return { a, outBtn, openRow, type }
  }
  it('pin (the squadron\'s own heading, as built): folded over the hidden open row, the row is closed', async () => {
    const { a, openRow, type } = await setup()
    await a.press(a.$('[data-testid="acc-folds"] [data-fold="u149"]'))
    await type('')
    expect(openRow()).toBeNull()
  })
  it('the part\'s heading the same (his D2654 E9h): the row closes, and the part stays folded once the search is cleared', async () => {
    const { a, outBtn, openRow, type } = await setup()
    await a.press(outBtn())
    expect(outBtn()!.getAttribute('aria-expanded'), 'folded during the search').toBe('false')
    await type('')
    expect([openRow(), outBtn()?.getAttribute('aria-expanded')], 'the row closed, his fold kept').toEqual([null, 'false'])
  })
})

/* FABLE'S N2 (the read of 4 Dec 26, chat 248): the pick's scroll to the top was skipped whenever a bell landing's ring was
   on — and the ring stays on six seconds, so a squadron picked BY HAND within them stood where the last list was scrolled
   (and when the ring ended, the effect ran again with the squadron unchanged and never scrolled). Only the landing that
   comes WITH the pick ("Edit on 142 →" — its ring brings his row to the screen's middle) keeps the page from the top. */
describe('Fable N2 — a squadron picked by hand while a landing\'s ring is still on opens at its top', () => {
  it('a landing rings Ranger on 142; within its six seconds 149 is picked by hand: the top is asked', async () => {
    moving149()
    signInAs('saber')
    layout(PEOPLE_PLACE, { y: 900 })
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const to: unknown[][] = []
    window.scrollTo = ((...x: unknown[]) => { to.push(x); (window as any).scrollY = 0 }) as typeof window.scrollTo
    const a = admin()
    await act(async () => { openAdminUsers({ person: 'bane' }) })
    expect(a.$('.acc-row.acc-ring[data-person="bane"]'), 'premise: Ranger ringed').not.toBeNull()
    ;(window as any).scrollY = 900
    to.length = 0
    await act(async () => { await pickSquadron('u149'); notify() })
    expect(to, 'opened at its top').toEqual([[0, 0]])
  })
  it('pin: "Edit on 142 →" — a landing that comes WITH the pick — asks no scroll to the top', async () => {
    signInAs('saber')
    await act(async () => { await pickSquadron('u149'); notify() })
    layout(PEOPLE_PLACE, { y: 900 })
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const to: unknown[][] = []
    window.scrollTo = ((...x: unknown[]) => { to.push(x); (window as any).scrollY = 0 }) as typeof window.scrollTo
    const a = admin()
    await a.press(a.$('#accOtherList .acc-row[data-person="prowler"] .acc-tap'))
    const link = a.$('#accOtherList .acc-edit #accEdEditOn')
    expect(link?.textContent, 'premise: Hunter\'s row open on 149').toBe('Edit on 142 →')
    ;(window as any).scrollY = 900
    to.length = 0
    await a.press(link)
    expect(a.$('.acc-row.acc-ring[data-person="prowler"]'), 'premise: 142 picked, Hunter ringed').not.toBeNull()
    await act(async () => { await new Promise(r => setTimeout(r, 60)) })
    expect(to).toEqual([])
  })
})

/* THE READ OF FABLE'S N2 — Astra's finding 1 (chat 248's night): the old ring ending inside the pick's two frames must not cancel its top asked again (his proof, adopted whole) */
describe('N2 - ring expiry must preserve a manual pick’s top correction', () => {
  for (const expires of [false, true]) {
    it(`old ring ${expires ? 'expires' : 'remains on'} before the next frame`,
      async () => {
        moving149()
        signInAs('saber')
        expect(postOut('bane', '2027-01-04', 'overseas')).toBe(true)
        reload()
        signInAs('saber')
        notify()

        const clockAt = Date.now()
        vi.useRealTimers()
        vi.useFakeTimers({
          toFake: ['Date', 'setTimeout', 'clearTimeout'],
          now: clockAt,
        })

        // Control frame delivery separately from the ring’s timer.
        const frames = new Map<number, FrameRequestCallback>()
        let nextId = 0
        vi.stubGlobal('requestAnimationFrame',
          (callback: FrameRequestCallback) => {
            const id = ++nextId
            frames.set(id, callback)
            return id
          })
        vi.stubGlobal('cancelAnimationFrame', (id: number) => {
          frames.delete(id)
        })

        const frame = async () => {
          await act(async () => {
            const ready = [...frames.keys()]
            for (const id of ready) {
              const callback = frames.get(id)
              if (!callback) continue
              frames.delete(id)
              callback(performance.now())
            }
          })
        }

        try {
          HOOKS.isPhone = () => false
          layout(PEOPLE_PLACE, { y: 900 }, el =>
            el.matches('.acc-row')
              ? { top: 400, height: 40 }
              : null
          )

          const centres: string[] = []
          const jumps: string[] = []
          ;(HTMLElement.prototype as any).scrollIntoView =
            function (this: HTMLElement, options?: ScrollIntoViewOptions) {
              if (options?.block === 'center') {
                centres.push(this.dataset.person!)
              } else {
                jumps.push(this.id)
              }
            }

          const to: unknown[][] = []
          window.scrollTo = ((...args: unknown[]) => {
            to.push(args)
            ;(window as any).scrollY = 0
          }) as typeof window.scrollTo

          const a = admin()
          await act(async () => {
            openAdminUsers({ person: 'prowler' })
          })
          expect(centres).toEqual(['prowler'])
          expect(
            a.$('.acc-row.acc-ring[data-person="prowler"]')
          ).not.toBeNull()

          await frame()
          await frame()
          await act(async () => {
            vi.advanceTimersByTime(5999)
          })

          await a.press(a.jump('outgoing'))
          expect(jumps).toContain('accOutHead')

          ;(window as any).scrollY = 900
          to.length = 0
          await act(async () => {
            await pickSquadron('u149')
            notify()
          })
          expect(to, 'the manual pick initially asks for the top')
            .toEqual([[0, 0]])
          expect(
            a.$('.acc-row.acc-ring[data-person="prowler"]')
          ).not.toBeNull()

          // Model the remaining browser glide, as the existing F-2 test does.
          // No wheel, touch, key, new jump or new landing follows the pick.
          ;(window as any).scrollY = 212

          if (expires) {
            await act(async () => {
              vi.advanceTimersByTime(1)
            })
            expect(
              a.$('.acc-row.acc-ring[data-person="prowler"]')
            ).toBeNull()
          }

          await frame()
          await frame()

          expect(centres, 'no new landing superseded the manual pick')
            .toEqual(['prowler'])
          expect(
            [to.length > 1, window.scrollY],
            'the manual pick still corrects the remaining glide'
          ).toEqual([true, 0])
        } finally {
          cleanup()
          vi.unstubAllGlobals()
          vi.useRealTimers()
          vi.useFakeTimers({ toFake: ['Date'], now: clockAt })
        }
      })
  }
})

/* HIS D3305 (5 Dec 26 — card 86's B; chat 253): pressing a jump under Users from another Admin page, Filter ticks that hide
   everyone in the group pressed go, as a bell tap lets go of ticks that hide the man it lands on (D3007); ticks that hide
   nobody there stay (and, ruled D3289, 4 Dec 26 — question R2's A: ticks hiding only some of it stay too, and a jump on Users itself never touches them). Seen failing first on the
   page as chat 248 left it: the ticks stayed, and Outgoing opened on "Nobody matches.". The world: Kestrel on 149, Raven
   leaving (Outgoing alone), Heron arriving (Incoming alone). */
describe('D3305 — a jump pressed from another Admin page lets go of ticks that hide its whole group', () => {
  /* the Seat tick that hides Raven (a seat he is not) and the one that keeps him (his own) */
  const seatTicks = () => {
    const keeps = (t: 'Pilots' | 'WSOs') => usersView('u149', todayIso(), '', { ...NO_FILTER, seat: [t] }).outgoing.rows.includes('rav9')
    const own = keeps('Pilots') ? 'Pilots' : 'WSOs'
    return { hides: own === 'Pilots' ? 'WSOs' : 'Pilots', own } as const
  }
  const tick = async (a: ReturnType<typeof admin>, t: string) => {
    await a.press(a.$('#accFilter'))
    await a.press(a.$(`[data-ftick="seat:${t}"]`))
    await a.press(a.$('#accFilter'))
  }
  const filterOn = (a: ReturnType<typeof admin>) => a.$('#accFilter')!.classList.contains('on')
  it('the model: a tick hiding Raven hides all of Outgoing; his own seat hides none of it; People is not all hidden by it', () => {
    moving149()
    const { hides, own } = seatTicks()
    const v = (t: string) => usersView('u149', todayIso(), '', { ...NO_FILTER, seat: [t as 'Pilots'] })
    expect(ticksHideGroup(v(hides), 'outgoing'), 'Outgoing, its one man hidden').toBe(true)
    expect(ticksHideGroup(v(own), 'outgoing'), 'Outgoing, its man kept').toBe(false)
    expect(ticksHideGroup(v(hides), 'people'), 'People, only some hidden').toBe(false)
    expect(ticksHideGroup(usersView('u149', todayIso(), '', NO_FILTER), 'outgoing'), 'no tick, nothing hidden').toBe(false)
  })
  it('a tick hiding Raven, Squadrons opened, Outgoing pressed: the ticks go — Users opens at Outgoing over Raven, Filter not lit', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const { hides } = seatTicks()
    const a = admin()
    await tick(a, hides)
    expect([filterOn(a), a.names(a.$('#accOutList'))], 'premise: lit, Outgoing emptied').toEqual([true, []])
    await a.press(a.cat('Squadrons'))
    await a.press(a.jump('outgoing'))
    expect(a.$('#admUsers')!.classList.contains('on'), 'Users open').toBe(true)
    expect(filterOn(a), 'the ticks let go').toBe(false)
    expect(a.names(a.$('#accOutList'))).toEqual(['rav9'])
    expect(a.lit()).toEqual(['outgoing'])
  })
  it('his own seat ticked (it hides nobody in Outgoing): Outgoing pressed from Squadrons keeps the tick', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const { own } = seatTicks()
    const a = admin()
    await tick(a, own)
    await a.press(a.cat('Squadrons'))
    await a.press(a.jump('outgoing'))
    expect([filterOn(a), a.names(a.$('#accOutList'))]).toEqual([true, ['rav9']])
  })
  it('a tick hiding Raven, People pressed from Squadrons: the tick stays (People is not all hidden by it)', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const { hides } = seatTicks()
    const a = admin()
    await tick(a, hides)
    await a.press(a.cat('Squadrons'))
    await a.press(a.jump('people'))
    expect(filterOn(a), 'kept').toBe(true)
  })
  it('pin: on Users itself a jump pressed never touches the ticks (the rule is for a press from another Admin page)', async () => {
    moving149()
    layout(PEOPLE_PLACE)
    ;(HTMLElement.prototype as any).scrollIntoView = () => {}
    const { hides } = seatTicks()
    const a = admin()
    await tick(a, hides)
    await a.press(a.jump('people'))
    expect(filterOn(a)).toBe(true)
  })
})
