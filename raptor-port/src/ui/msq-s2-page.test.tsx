// @vitest-environment jsdom
/* S2 STEP U4, PASS B — THE PAGE (the brief docs/superpowers/briefs/2026-11-30-msq-s2-u4-brief.md §3 R1–R5, R3a, R7, §5
   "Pass B", §7 "Pass B"; the orchestrator's answers to Pass 0 and Pass A, 30 Nov 26). Admin → Users drawn from the
   model's one ordered list of groups (ui/usersfilter-model.ts `order`):
   - THE ONE SEARCH (his D2647, D2652 N13 j; drawn s2-06, s2-07): while a search is typed a group with no matching row is
     not drawn — heading, rows, column heads and rule — and when nothing matches the page under the top row says
     "Nobody matches." alone. By his answers of 30 Nov 26 that holds whatever else stands on the page: requests waiting
     (D2992 — Waiting never filtered, "Nobody matches." under its rule; drawn q1-rec-*), an archived man (D2993 — the
     Archived fold shows only when an archived man matches, open on him; q2-recA-*), a Filter tick (D2994 — People's
     heading, line and "Nobody matches." go with People, "Filter · 1" lit; q3-rec-*), the Add form open (D2995 — the form
     untouched, the page under it as with the form shut; q4-rec-*).
   - THE ORDER AND ITS TWO RULES (R1, F9; j6-*): the top row, Waiting, rule A, "People · n", the Archived fold, rule B,
     the other squadrons' folds; rule B only where a fold shows and People or the Archived fold shows above it.
   - "PEOPLE" DOES NOT FOLD (N13 k).
   - THE ARCHIVED FOLD KEEPS HIS CHOICE ACROSS A SEARCH (R3a, A5).
   - THE OPEN ROW (R7; the orchestrator's decision 3): a group his own search hides is held as a row his search hides —
     no note, still counted, back as it was on clearing.
   The cast: Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's member, View
   of 149 and of 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin); Merlin, a 149 pilot with
   no sign-in. Every search string checked first against every callsign, sign-in and request on 142, 149 and 150 (F11).
   Each test seen failing first on the page before Pass B (as at 09547812c), except where named "pin:". */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, third, signInAs, PID, ACCT } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, updateAccount, levelIn, requestAccess, waitingHere } from '../state/accounts'
import { unitsLoad, todayIso } from '../state/units'
import { pickSquadron } from '../state/pick'
import { archivePerson } from '../leavewar/sync'
import { usersListOf } from './userslist-model'
import { HOOKS } from '../engine/hooks'
import { workOn } from './guard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

const reload = () => { unitsLoad(); accountsLoad() }
const live = (u: string) => usersListOf(u, todayIso(), '').count
const people = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`
const pick = async (u: string) => { await act(async () => { await pickSquadron(u) }) }
/* (his D2730 Q13 note — any man's — and every passing note at all) */
const notes = () => vi.mocked(HOOKS.toast).mock.calls.filter(c => String(c[0]).includes('changed while it was open')).length

/* (`away` — another Admin card shown: Users not on his screen, the list kept mounted — the Admin page's `shown`) */
function Live(p: { away?: boolean }) { useVersion(); return <UsersPanel shown={!p.away} /> }
function panel() {
  const page = render(<Live />)
  const away = async (b: boolean) => { await act(async () => { page.rerender(<Live away={b} />) }) }
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...page.container.querySelectorAll<HTMLElement>(sel)]
  const fold = async (u: string) => { await act(async () => { fireEvent.click($(`[data-testid="acc-folds"] [data-fold="${u}"]`)!) }) }
  const under = (u: string) => $$(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row`).map(r => r.dataset.person!)
  const rowIn = (u: string, pid: string) => $(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person="${pid}"]`)
  const ownRow = (pid: string) => $(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`)
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
  const typeIn = async (sel: string, v: string) => { await act(async () => { fireEvent.change($(sel)!, { target: { value: v } }) }) }
  const pickLine = async (unit: string, v: string) => {
    const n = $(`[data-testid="acc-sq"] .acc-sq-n[data-unit="${unit}"]`)!
    await act(async () => { fireEvent.click((n.nextElementSibling as HTMLElement).querySelector(`[data-line="${v}"]`)!) })
  }
  const pressed = (unit: string) => {
    const n = $(`[data-testid="acc-sq"] .acc-sq-n[data-unit="${unit}"]`)
    return n ? [...(n.nextElementSibling as HTMLElement).querySelectorAll('button')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line ?? null : null
  }
  /* everything the page draws under its top row (and the Add form, with its own rule, where it is open), as markup —
     the top row itself holds what he typed in the search, so two searches are compared on what lies under it */
  const under0 = () => [...page.container.children].filter(c => c.id !== 'accTop' && c.id !== 'accAddBlock').map(c => c.outerHTML).join('')
  /* what the page draws, top to bottom, by the parts named in R1: the top row, Waiting, a rule, People, Archived, a fold,
     "Nobody matches." — read from the markup in document order. (U5's Pass B1 adds the new folds by their `data-group`
     — "group:others" for "From other squadrons", "group:viewonly" for its "View only" — whose heading is an h4 holding
     that button, so the h4 itself is not read twice: a helper widened, no expectation changed by it) */
  const parts = () => [...page.container.querySelectorAll<HTMLElement>('#accTop, #accWaitHead, h4.adm-sub, hr.adm-sep, #accArchived, [data-fold], [data-group], #accNoMatch, #accAddBlock')]
    .filter(e => !(e.matches('h4.adm-sub') && (e.closest('#accAddBlock') || e.querySelector('[data-group]'))))
    .map(e => e.id === 'accTop' ? 'top' : e.id === 'accAddBlock' ? 'add' : e.id === 'accWaitHead' ? 'waiting'
      : e.matches('hr') ? 'rule' : e.id === 'accArchived' ? 'archived' : e.id === 'accNoMatch' ? 'nobody'
        : e.matches('[data-fold]') ? `fold:${e.dataset.fold}` : e.matches('[data-group]') ? `group:${e.dataset.group}`
          : e.textContent!.startsWith('People') ? 'people' : `h4:${e.textContent}`)
  return { $, $$, fold, under, rowIn, ownRow, press, find, typeIn, pickLine, pressed, under0, parts, away }
}
const merlinArchived = () => {
  signInAs('kestrel')
  expect(archivePerson('mer9').bad, 'setup: Kestrel archives Merlin').toBeNull()
  reload()
  signInAs('kestrel')
}
const twoAsk = () => {
  signInAs('newface@mail', 'x')
  expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u149'), 'setup: Newface asks to join 149').toBeNull()
  signInAs('blaze@mail', 'x')
  expect(requestAccess({ cs: 'Blaze', ini: 'BZ', seat: 'RCP', cat: 'OCU' }, 'u149'), 'setup: Blaze asks to join 149').toBeNull()
  signInAs('kestrel')
  expect(waitingHere().length, 'setup: two waiting on 149').toBe(2)
}
const tick = async (p: ReturnType<typeof panel>, k: string) => {
  await p.press(p.$('#accFilter'))
  await p.press(p.$(`#accFilterPanel [data-ftick="${k}"]`))
  await p.press(p.$('#accFilter'))
}

/* (RE-POINTED BY NAME AT U5'S PASS B1 — the U5 brief's R1, V31 and its §7 "Re-point U4's V31": "From other squadrons" and
   its "View only" stand after the Archived fold, so rule B follows the block; on 142 the block stands empty, "Nobody from
   another squadron plans or views 142.", N13 e. Outgoing and Incoming come between in Pass C) */
describe('V31 — the order, top to bottom, and its two rules (R1; D2650, D2652 N13; j6-*)', () => {
  for (const who of ['kestrel', 'hunter'] as const) {
    it(`${who} on 149's page, an archived man there: the top row, Waiting, rule A, People, Archived, "From other squadrons" and its "View only", rule B, 142, 150 (re-pointed at U5 B1)`, async () => {
      merlinArchived()
      signInAs(who)
      if (who !== 'kestrel') await pick('u149')
      const p = panel()
      expect(p.parts()).toEqual(['top', 'waiting', 'rule', 'people', 'archived', 'group:others', 'group:viewonly', 'rule', 'fold:u142', `fold:${third.u150}`])
    })
  }
  it('Saber (master admin) on his own 142: the top row, Waiting, rule A, People, the empty "From other squadrons", rule B, 149, 150 — never a rule between People and the folds\' rule (re-pointed at U5 B1)', async () => {
    signInAs('saber')
    const p = panel()
    expect(p.parts()).toEqual(['top', 'waiting', 'rule', 'people', 'group:others', 'rule', 'fold:u149', `fold:${third.u150}`])
  })
})

describe('the two rules, each combination (F9; the orchestrator\'s answer 3)', () => {
  /* (re-pointed by name at U5's Pass B1 — the U5 brief's R1–R3: Hunter's callsign finds him in "From other squadrons" (no
     longer on People) and under 142, B between them; Ranger's in "View only" (the block open on it) and under 142, B
     between them; a fold alone matching is Mako's callsign, under 150 — 150's own admin, holding nothing of 149; R6,
     a block man leaving his home fold's rows while a search is typed, is Pass B2's. Re-pointed again at U5's Pass B2 —
     D2652 N13 d, R6: Hunter's and Ranger's callsigns find them in the block alone, so no fold and no B; the block over a
     fold, B between them, is now "nt" — Hunter in the block, Trident and Saint (142's own) under 142 — "nt" checked
     against every callsign, sign-in and request on 142, 149 and 150: those three alone) */
  it('Kestrel: Hunter\'s callsign (the block alone — U5 B2, R6) — none; Ranger\'s ("View only" alone) — none; "nt" (the block and 142) — B only; Mako\'s (a fold only) — none, the fold first under the top row; Osprey\'s (People only) — none; "zzqq" — none (re-pointed at U5 B2)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('hunter')
    expect(p.parts()).toEqual(['top', 'group:others'])
    await p.find('ranger')
    expect(p.parts()).toEqual(['top', 'group:others', 'group:viewonly'])
    await p.find('nt')
    expect(p.parts()).toEqual(['top', 'group:others', 'rule', 'fold:u142'])
    await p.find('mako')
    expect(p.parts()).toEqual(['top', `fold:${third.u150}`])
    await p.find('osprey')
    expect(p.parts()).toEqual(['top', 'people'])
    await p.find('zzqq')
    expect(p.parts()).toEqual(['top', 'nobody'])
  })
  /* (re-pointed by name at U5's Pass B1 — as above: a fold alone matching is Mako's callsign now that Ranger matches in the
     block too) */
  it('two requests waiting and Mako\'s callsign (a fold only): Waiting, rule A, then 150 — never two rules in a row (re-pointed at U5 B1)', async () => {
    twoAsk()
    const p = panel()
    await p.find('mako')
    expect(p.parts()).toEqual(['top', 'waiting', 'rule', `fold:${third.u150}`])
  })
})

describe('"People" does not fold (N13 k)', () => {
  it('pin: a plain heading — no button, no aria-expanded; a press changes nothing', async () => {
    signInAs('kestrel')
    const p = panel()
    const head = p.$('.od-head')!
    expect([head.querySelector('button'), head.querySelector('[aria-expanded]')]).toEqual([null, null])
    const rows = p.$$('[data-testid="acc-groups"] .acc-row').length
    await p.press(head.querySelector('h4'))
    expect(p.$$('[data-testid="acc-groups"] .acc-row').length).toBe(rows)
  })
})

describe('V35 — a search typed (D2647, D2652 N13 j; s2-06, s2-07)', () => {
  /* (this test and the next re-pointed by name at U5's Pass B2 — D2652 N13 d, the U5 brief's R6: Ranger (142's member)
     holds View of 149, so the search shows him in "View only" alone, never under 142; the man found under "▾ 142" is now
     Outlaw (142's member, no right in 149 — "outlaw" his callsign alone on 149's page, his sign-in never searched there)) */
  it('Outlaw\'s callsign on 149\'s page as Kestrel (re-pointed at U5 B2 — R6): no People heading, no column heads, no Waiting; "▾ 142" open on Outlaw alone with its whole count; no 150', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('outlaw')
    expect({ people: p.$('.od-head'), cols: p.$$('.od-cols').length, waiting: p.$('#accWaitHead'), none: p.$('#admNoWaiting'), f150: p.$(`[data-fold="${third.u150}"]`) })
      .toEqual({ people: null, cols: 0, waiting: null, none: null, f150: null })
    expect([p.$('[data-fold="u142"]')!.textContent, p.under('u142')]).toEqual([`▾ 142 · ${people(live('u142'))}`, ['casper']])
  })
  it('he presses "▾ 142" during the search ("outlaw" — re-pointed at U5 B2, R6): folded and still drawn; cleared — People back, 150 he opened before still open, 142 as he left it', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold(third.u150)
    await p.find('outlaw')
    await p.fold('u142')
    expect([p.$('[data-fold="u142"]')?.textContent ?? null, p.under('u142'), p.$('#accNoMatch')]).toEqual([`▸ 142 · ${people(live('u142'))}`, [], null])
    await p.find('')
    expect({ people: !!p.$('.od-head'), f150: p.under(third.u150), f142: p.$('[data-fold="u142"]')!.getAttribute('aria-expanded') })
      .toEqual({ people: true, f150: [PID.mako], f142: 'false' })
  })
  it('"zzqq": under the top row only "Nobody matches." — no heading, no column heads, no Archived, no fold, no rule', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('zzqq')
    expect({ nobody: p.$$('#accNoMatch').map(e => e.textContent), heads: p.$$('h4.adm-sub').length, cols: p.$$('.od-cols').length, arch: p.$('#accArchived'), folds: p.$$('[data-fold]').length, rules: p.$$('hr.adm-sep').length })
      .toEqual({ nobody: ['Nobody matches.'], heads: 0, cols: 0, arch: null, folds: 0, rules: 0 })
  })
  it('one matcher (R5): Ranger\'s sign-in set by Saber is found on 142\'s page; on 149\'s page it shows exactly what "zzqq" shows', async () => {
    signInAs('saber')
    expect(updateAccount(ACCT.ranger, { name: 'zebra.quagga@mail' }), 'setup: Saber renames Ranger\'s sign-in').toBeNull()
    accountsLoad()
    const s = panel()
    await s.find('zebra')
    expect(s.ownRow(PID.ranger), 'the control: his own squadron\'s page finds him by it').not.toBeNull()
    cleanup()
    signInAs('kestrel')
    const p = panel()
    await p.find('zzqq')
    const z = p.under0()
    await p.find('zebra')
    expect([p.$('[data-fold="u142"]'), p.under0()]).toEqual([null, z])
  })
  it('one matcher on People (A7): Hunter\'s sign-in "ad2" on 149\'s page shows exactly what "zzqq" shows — with no tick, and with Pilots ticked', async () => {
    signInAs('kestrel')
    const p = panel()
    for (const ticked of [false, true]) {
      if (ticked) await tick(p, 'seat:Pilots')
      await p.find('zzqq')
      const z = p.under0()
      await p.find('ad2')
      expect(p.under0(), ticked ? 'Pilots ticked' : 'no tick').toBe(z)
      expect(p.$('.od-head')).toBeNull()
    }
  })
  it('Saber (master admin) on 150\'s page: a 149 man\'s callsign — "▾ 149" open on him, no 142, no People; a 142 man\'s sign-in — "Nobody matches."', async () => {
    signInAs('saber')
    await pick(third.u150)
    const p = panel()
    await p.find('osprey')
    expect({ f149: p.under('u149'), f142: p.$('[data-fold="u142"]'), people: p.$('.od-head') }).toEqual({ f149: [PID.osprey], f142: null, people: null })
    await p.find('ad2')
    expect(p.parts()).toEqual(['top', 'nobody'])
  })
})

describe('his answers of 30 Nov 26 (D2992–D2995) — built, no longer held', () => {
  it('D2992: two requests and "zzqq" — Waiting and both requests whole, rule A, "Nobody matches."; Osprey\'s callsign — the requests, rule A, People with Osprey', async () => {
    twoAsk()
    const p = panel()
    await p.find('zzqq')
    expect({ parts: p.parts(), reqs: p.$$('[data-req]').length, give: p.$$('[data-approve]').length }).toEqual({ parts: ['top', 'waiting', 'rule', 'nobody'], reqs: 2, give: 2 })
    await p.find('osprey')
    expect([p.parts(), p.$$('[data-testid="acc-groups"] .acc-row').map(r => r.dataset.person)]).toEqual([['top', 'waiting', 'rule', 'people'], [PID.osprey]])
  })
  it('nobody waiting and a search typed: no Waiting heading, no "Nobody is waiting for access."', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('osprey')
    expect([p.$('#accWaitHead'), p.$('#admNoWaiting')]).toEqual([null, null])
  })
  it('D2993: Merlin archived — "zzqq": "Nobody matches." alone, no Archived; Osprey\'s callsign: People, no Archived; Merlin\'s: the Archived fold alone, open on him', async () => {
    merlinArchived()
    const p = panel()
    await p.find('zzqq')
    expect(p.parts()).toEqual(['top', 'nobody'])
    await p.find('osprey')
    expect(p.parts()).toEqual(['top', 'people'])
    await p.find('merlin')
    expect([p.parts(), p.$$('#accArchList .acc-row').map(r => r.dataset.person), p.$('#accArchToggle')!.getAttribute('aria-expanded')]).toEqual([['top', 'archived'], ['mer9'], 'true'])
  })
  /* (re-pointed by name at U5's Pass B1 — the U5 brief's R2: Ranger, a pilot holding View of 149, also stands in "From
     other squadrons"' "View only", which his match opens, the block with it; rule B then stands over 142. Re-pointed again
     at U5's Pass B2 — D2652 N13 d, R6: while the search is typed he stands in "View only" alone, so no 142 and no rule) */
  it('D2994 (a): Pilots ticked and Ranger\'s callsign — no People heading, no Showing line, no "Nobody matches.", "Filter · 1" lit, the block\'s "View only" open on Ranger, no 142 (re-pointed at U5 B2 — R6), no Waiting, no 150', async () => {
    signInAs('kestrel')
    const p = panel()
    await tick(p, 'seat:Pilots')
    await p.find('ranger')
    expect({ parts: p.parts(), line: p.$('#accShowing'), nobody: p.$('#accNoMatch'), filter: p.$('#accFilter')!.textContent, f142: p.under('u142') })
      .toEqual({ parts: ['top', 'group:others', 'group:viewonly'], line: null, nobody: null, filter: 'Filter · 1', f142: [] })
  })
  it('pin: D2994 (b): Personnel ticked, no search — "People · n", its Showing line and its own "Nobody matches." under its column heads, as today', async () => {
    signInAs('kestrel')
    const p = panel()
    await tick(p, 'seat:Personnel')
    expect({ head: !!p.$('.od-head'), line: !!p.$('#accShowing'), inList: p.$('#accList #accNoMatch')?.textContent ?? null, cols: !!p.$('#accList .od-cols'), all: p.$$('#accNoMatch').length })
      .toEqual({ head: true, line: true, inList: 'Nobody matches.', cols: true, all: 1 })
  })
  it('D2995: "+ Add a person" open, its callsign typed, "zzqq": the form untouched, "Nobody matches." alone under it; cleared, the page back, the typing kept', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.$('#accAddOpen'))
    await p.typeIn('#accAddCs', 'Viper')
    await p.find('zzqq')
    expect({ parts: p.parts(), cs: (p.$('#accAddCs') as HTMLInputElement).value }).toEqual({ parts: ['top', 'add', 'rule', 'nobody'], cs: 'Viper' })
    await p.find('')
    expect({ people: !!p.$('.od-head'), cs: (p.$('#accAddCs') as HTMLInputElement).value }).toEqual({ people: true, cs: 'Viper' })
  })
})

describe('R3a — the Archived fold keeps his choice across a search (A5)', () => {
  it('opened by hand; a search that does not match it — hidden; cleared — still open', async () => {
    merlinArchived()
    const p = panel()
    await p.press(p.$('#accArchToggle'))
    expect(p.$('#accArchList'), 'the premise: open').not.toBeNull()
    await p.find('osprey')
    expect(p.$('#accArchived')).toBeNull()
    await p.find('')
    expect(p.$$('#accArchList .acc-row').map(r => r.dataset.person)).toEqual(['mer9'])
  })
  it('pin: closed; a matching search opens it; cleared — closed again', async () => {
    merlinArchived()
    const p = panel()
    await p.find('merlin')
    expect(p.$('#accArchList')).not.toBeNull()
    await p.find('')
    expect([p.$('#accArchToggle')!.getAttribute('aria-expanded'), p.$('#accArchList')]).toEqual(['false', null])
  })
  it('pin: his open archived row, folded away by his press on "▾ Archived" during a search that matches him — held, still counted, no note; opened again, his typing there', async () => {
    merlinArchived()
    const p = panel()
    await p.find('merlin')
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    await p.typeIn('#accArCs', 'Wizard')
    expect(workOn('archrow'), 'the premise: counted').toBe(true)
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$('#accArchToggle'))
    expect({ list: p.$('#accArchList'), counted: workOn('archrow'), notes: notes(), any: vi.mocked(HOOKS.toast).mock.calls.length }).toEqual({ list: null, counted: true, notes: 0, any: 0 })
    await p.press(p.$('#accArchToggle'))
    expect((p.$('#accArCs') as HTMLInputElement | null)?.value).toBe('Wizard')
  })
  /* FIX ROUND 1 OF U4 (the fresh Opus reader's finding 1, the fresh Fable reader's finding 2 — their proofs, made tests):
     "a group holding his open row is never folded by the search" (the orchestrator's decision 3) holds for the Archived
     fold as for the squadron folds — clearing the search that opened it on his open row leaves it open on that row */
  it('his open archived row in the fold the search "merlin" opened, a callsign typed; the search cleared — the fold still open on his row, his typing in it, counted, no note', async () => {
    merlinArchived()
    const p = panel()
    await p.find('merlin')
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    await p.typeIn('#accArCs', 'Wizard')
    expect(workOn('archrow'), 'the premise: counted').toBe(true)
    vi.mocked(HOOKS.toast).mockClear()
    await p.find('')
    expect({
      open: p.$('#accArchToggle')!.getAttribute('aria-expanded'), typed: (p.$('#accArCs') as HTMLInputElement | null)?.value ?? null,
      counted: workOn('archrow'), notes: notes(),
    }).toEqual({ open: 'true', typed: 'Wizard', counted: true, notes: 0 })
  })
  /* (re-pointed by name at U5's Pass B2 — D2652 N13 d, R6: Ranger, holding View of 149, is found in "View only" alone, so
     the man the search finds under 142 is Outlaw — 142's member, no right in 149, "outlaw" his callsign alone on 149's
     page; the same for the control for A and A2 below) */
  it('control: a squadron fold the search opened on his open row (Outlaw under 142 on 149\'s page — re-pointed at U5 B2, R6) — cleared, still open on his row', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('outlaw')
    await p.press(p.rowIn('u142', 'casper')!.querySelector('.acc-tap'))
    expect(p.$('.acc-edit'), 'the premise: his row open').not.toBeNull()
    await p.find('')
    expect({ open: p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), row: !!p.rowIn('u142', 'casper')?.querySelector('.acc-edit') })
      .toEqual({ open: 'true', row: true })
  })
  it('pin: no lasting change — his archived row opened in the fold the search opened, then closed; the search cleared — the fold shut again, as he left it before the search', async () => {
    merlinArchived()
    const p = panel()
    await p.find('merlin')
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    expect(p.$('#accArCs'), 'the premise: his row open').not.toBeNull()
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    expect(p.$('#accArCs'), 'the premise: his row closed').toBeNull()
    await p.find('')
    expect([p.$('#accArchToggle')!.getAttribute('aria-expanded'), p.$('#accArchList')]).toEqual(['false', null])
  })
  it('pin: his own press on "▾ Archived" during the search folds it over his open row; the search cleared — still folded, held, counted, no note; opened again, his typing there', async () => {
    merlinArchived()
    const p = panel()
    await p.find('merlin')
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    await p.typeIn('#accArCs', 'Wizard')
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$('#accArchToggle'))
    await p.find('')
    expect({ list: p.$('#accArchList'), counted: workOn('archrow'), notes: notes() }).toEqual({ list: null, counted: true, notes: 0 })
    await p.press(p.$('#accArchToggle'))
    expect((p.$('#accArCs') as HTMLInputElement | null)?.value).toBe('Wizard')
  })
  /* FIX ROUND 2 OF U4 (the narrow read of round 1 — the fresh Opus reader's findings A and B, its proofs made tests):
     the Archived fold is HELD open on his open archived row, as a squadron's fold is on its open row — nothing written
     to his own choice. So (A) once the row is closed the fold is back as he left it before the search, however the
     search changed while the row was open; and (B) the hold follows the row through every path that hides it, the
     row's own Save name out of the search among them */
  const openMerlin = async (p: ReturnType<typeof panel>) => {
    await p.find('merlin')
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    expect(p.$('#accArCs'), 'the premise: his row open in the fold the search opened').not.toBeNull()
  }
  const archFold = (p: ReturnType<typeof panel>) => [p.$('#accArchToggle')?.getAttribute('aria-expanded') ?? null, !!p.$('#accArchList')]
  /* (Outlaw since U5's Pass B2 — R6, above: a man the search finds under 142 alone) */
  const openOutlaw = async (p: ReturnType<typeof panel>) => {
    await p.find('outlaw')
    await p.press(p.rowIn('u142', 'casper')!.querySelector('.acc-tap'))
    expect(p.rowIn('u142', 'casper')?.querySelector('.acc-edit'), 'the premise: his row open under 142').not.toBeNull()
  }
  const pickArDate = async (p: ReturnType<typeof panel>, iso: string) => {
    await p.press(p.$('#accArPostIn'))
    const day = document.querySelector<HTMLElement>(`.dcal-layer [data-iso="${iso}"]`)
    expect(day, `the calendar's day ${iso}`).not.toBeNull()
    await act(async () => { fireEvent.click(day!) })
  }
  it('A: his archived row open in the fold "merlin" opened; the search narrowed to "merli"; Cancel; the search cleared — the fold shut, as he left it before the search', async () => {
    merlinArchived()
    const p = panel()
    await openMerlin(p)
    await p.find('merli')
    expect(p.$('#accArCs'), 'the premise: still open on his row').not.toBeNull()
    await p.press(p.$('#accArCancel'))
    await p.find('')
    expect(archFold(p)).toEqual(['false', false])
  })
  it('A2: his archived row open in the fold "merlin" opened; the search cleared — open on his row; Cancel — the fold shut, as he left it before the search', async () => {
    merlinArchived()
    const p = panel()
    await openMerlin(p)
    await p.find('')
    expect(p.$('#accArCs'), 'the premise: kept open on his row').not.toBeNull()
    await p.press(p.$('#accArCancel'))
    expect(archFold(p)).toEqual(['false', false])
  })
  it('control for A and A2: the same under a squadron\'s fold (Outlaw under 142 on 149\'s page — re-pointed at U5 B2, R6; "outla" his alone too) — his row closed, 142 folds back', async () => {
    signInAs('kestrel')
    const p = panel()
    await openOutlaw(p)
    await p.find('outla')
    await p.press(p.rowIn('u142', 'casper')!.querySelector('.acc-tap'))
    await p.find('')
    expect(p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), 'A: narrowed, closed, cleared').toBe('false')
    await openOutlaw(p)
    await p.find('')
    expect(p.rowIn('u142', 'casper')?.querySelector('.acc-edit'), 'the premise: kept open on his row').not.toBeNull()
    await p.press(p.rowIn('u142', 'casper')!.querySelector('.acc-tap'))
    expect(p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), 'A2: cleared, closed').toBe('false')
  })
  it('B: his archived row in the fold "merlin" opened, "Wizard" typed, Save name — the search no longer finds him, the fold hidden; cleared — the fold open on his row; Cancel — shut again', async () => {
    merlinArchived()
    const p = panel()
    await openMerlin(p)
    await p.typeIn('#accArCs', 'Wizard')
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$('#accArSave'))
    expect({ fold: p.$('#accArchived'), nobody: !!p.$('#accNoMatch') }, 'the premise: renamed out of his search').toEqual({ fold: null, nobody: true })
    await p.find('')
    expect({ fold: archFold(p), box: (p.$('#accArCs') as HTMLInputElement | null)?.value ?? null, notes: notes() })
      .toEqual({ fold: ['true', true], box: 'Wizard', notes: 0 })
    await p.press(p.$('#accArCancel'))
    expect(archFold(p), 'nothing left behind once the row is closed').toEqual(['false', false])
  })
  it('B2: the same with a post-in date picked — cleared, the fold open on his row, the date there, still counted, no note', async () => {
    merlinArchived()
    const p = panel()
    await openMerlin(p)
    await p.typeIn('#accArCs', 'Wizard')
    await pickArDate(p, '2026-07-16')
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$('#accArSave'))
    expect({ fold: p.$('#accArchived'), counted: workOn('archrow') }, 'the premise: hidden, the date still counted').toEqual({ fold: null, counted: true })
    await p.find('')
    expect({ open: archFold(p)[0], date: p.$('#accArPostIn')?.getAttribute('data-value') ?? null, counted: workOn('archrow'), notes: notes() })
      .toEqual({ open: 'true', date: '2026-07-16', counted: true, notes: 0 })
  })
  it('control for B: Save name with no search typed, the fold opened by hand — still open on his row', async () => {
    merlinArchived()
    const p = panel()
    await p.press(p.$('#accArchToggle'))
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    await p.typeIn('#accArCs', 'Wizard')
    await p.press(p.$('#accArSave'))
    expect({ fold: archFold(p), box: (p.$('#accArCs') as HTMLInputElement | null)?.value ?? null }).toEqual({ fold: ['true', true], box: 'Wizard' })
  })
  it('pin: with no search, his press on "▾ Archived" over his open archived row folds it — held, counted, no note; a search for him opens it on his row again, and stays open on it cleared', async () => {
    merlinArchived()
    const p = panel()
    await p.press(p.$('#accArchToggle'))
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    await p.typeIn('#accArCs', 'Wizard')
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$('#accArchToggle'))
    expect({ fold: archFold(p), counted: workOn('archrow'), notes: notes() }).toEqual({ fold: ['false', false], counted: true, notes: 0 })
    await p.find('merlin')
    expect((p.$('#accArCs') as HTMLInputElement | null)?.value ?? null).toBe('Wizard')
    await p.find('')
    expect({ fold: archFold(p), box: (p.$('#accArCs') as HTMLInputElement | null)?.value ?? null }).toEqual({ fold: ['true', true], box: 'Wizard' })
  })
  it('Restore pressed in his open archived row, the fold held open on it with the search cleared: the row closes and the fold, Osprey still in it, is shut as he left it', async () => {
    merlinArchived()
    expect(archivePerson(PID.osprey).bad, 'setup: Kestrel archives Osprey too').toBeNull()
    reload()
    signInAs('kestrel')
    const p = panel()
    await openMerlin(p)
    await p.find('')
    expect(p.$('#accArCs'), 'the premise: kept open on his row').not.toBeNull()
    await p.press(p.$('#accArRestore'))
    expect({ live: !!p.ownRow('mer9'), fold: archFold(p), editor: p.$('.acc-edit') }).toEqual({ live: true, fold: ['false', false], editor: null })
  })
  it('pin: Archive pressed in Osprey\'s open row on People, found by a search: the row closes; cleared — the Archived fold shut, as he left it', async () => {
    merlinArchived()
    const p = panel()
    await p.find('osprey')
    await p.press(p.ownRow(PID.osprey)!.querySelector('.acc-tap'))
    await p.press(p.$('#accEdArchive'))
    expect({ row: p.ownRow(PID.osprey), editor: p.$('.acc-edit') }, 'the premise: archived, his row closed').toEqual({ row: null, editor: null })
    await p.find('')
    expect(archFold(p)).toEqual(['false', false])
    await p.press(p.$('#accArchToggle'))
    expect(p.$$('#accArchList .acc-row').map(r => r.dataset.person).sort()).toEqual(['mer9', PID.osprey].sort())
  })
  /* FIX ROUND 3 OF U4 (the narrow read of round 2 — the fresh Opus reader's findings 1 and 2, its proofs P2–P4 made
     tests): a row the fold is open on only by the hold is still on the list as it stood — so whatever then puts it out
     of sight (a search, his own press on "▾ Archived", another Admin card, a tick) holds it, his typing kept, counted;
     and a press on another archived man's row in the held fold passes the hold to him. The shared opening: Kestrel types
     "merlin", opens Merlin's row, types "Wizard", clears the search — the fold open on his row by the hold alone. */
  const heldOnMerlin = async (p: ReturnType<typeof panel>) => {
    await openMerlin(p)
    await p.typeIn('#accArCs', 'Wizard')
    await p.find('')
    expect({ fold: archFold(p), box: (p.$('#accArCs') as HTMLInputElement | null)?.value ?? null }, 'the premise: the fold held open on his row')
      .toEqual({ fold: ['true', true], box: 'Wizard' })
    vi.mocked(HOOKS.toast).mockClear()
  }
  const box = (p: ReturnType<typeof panel>) => (p.$('#accArCs') as HTMLInputElement | null)?.value ?? null
  it('P2: the fold held open on his row; "zzqq" — held, counted, no note; cleared — open on his row, "Wizard" there', async () => {
    merlinArchived()
    const p = panel()
    await heldOnMerlin(p)
    await p.find('zzqq')
    expect({ counted: workOn('archrow'), notes: notes() }, 'hidden by his search').toEqual({ counted: true, notes: 0 })
    await p.find('')
    expect({ fold: archFold(p), box: box(p), counted: workOn('archrow'), notes: notes() })
      .toEqual({ fold: ['true', true], box: 'Wizard', counted: true, notes: 0 })
  })
  it('P2 (a tick): the fold held open on his row; Personnel ticked hides him — held, counted, no note; unticked — open on his row, "Wizard" there', async () => {
    merlinArchived()
    const p = panel()
    await heldOnMerlin(p)
    await tick(p, 'seat:Personnel')
    expect({ row: !!p.$('#accArchList .acc-row[data-person="mer9"]'), counted: workOn('archrow'), notes: notes() }, 'hidden by his tick')
      .toEqual({ row: false, counted: true, notes: 0 })
    await tick(p, 'seat:Personnel')
    expect({ fold: archFold(p), box: box(p), counted: workOn('archrow'), notes: notes() })
      .toEqual({ fold: ['true', true], box: 'Wizard', counted: true, notes: 0 })
  })
  it('P3 (R3a\'s pin): the fold held open on his row; his press on "▾ Archived" folds it over the row — held, counted, no note; opened again, "Wizard" there', async () => {
    merlinArchived()
    const p = panel()
    await heldOnMerlin(p)
    await p.press(p.$('#accArchToggle'))
    expect({ fold: archFold(p), counted: workOn('archrow'), notes: notes() }).toEqual({ fold: ['false', false], counted: true, notes: 0 })
    await p.press(p.$('#accArchToggle'))
    expect({ fold: archFold(p), box: box(p) }).toEqual({ fold: ['true', true], box: 'Wizard' })
  })
  it('P4: the fold held open on his row; another Admin card and back — open on his row, "Wizard" there, counted, no note', async () => {
    merlinArchived()
    const p = panel()
    await heldOnMerlin(p)
    await p.away(true)
    expect({ counted: workOn('archrow'), notes: notes() }, 'away: still counted').toEqual({ counted: true, notes: 0 })
    await p.away(false)
    expect({ fold: archFold(p), box: box(p), counted: workOn('archrow'), notes: notes() })
      .toEqual({ fold: ['true', true], box: 'Wizard', counted: true, notes: 0 })
  })
  it('control for P2: the fold opened by his own tap, his row open, "Wizard" typed; "zzqq", cleared — open on his row, "Wizard" there', async () => {
    merlinArchived()
    const p = panel()
    await p.press(p.$('#accArchToggle'))
    await p.press(p.$('#accArchList .acc-row[data-person="mer9"] .acc-tap'))
    await p.typeIn('#accArCs', 'Wizard')
    vi.mocked(HOOKS.toast).mockClear()
    await p.find('zzqq')
    await p.find('')
    expect({ fold: archFold(p), box: box(p), counted: workOn('archrow'), notes: notes() })
      .toEqual({ fold: ['true', true], box: 'Wizard', counted: true, notes: 0 })
  })
  it('finding 2: Merlin and Osprey archived; the fold held open on Merlin\'s row; Osprey\'s row pressed — open, the fold still open, no note; Cancel — the fold shut, as he left it', async () => {
    merlinArchived()
    expect(archivePerson(PID.osprey).bad, 'setup: Kestrel archives Osprey too').toBeNull()
    reload()
    signInAs('kestrel')
    const p = panel()
    await openMerlin(p)
    await p.find('')
    expect(p.$('.acc-edit[data-restoring="mer9"]'), 'the premise: the fold held open on Merlin\'s row').not.toBeNull()
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$(`#accArchList .acc-row[data-person="${PID.osprey}"] .acc-tap`))
    expect({ fold: archFold(p), notes: notes(), ospreyOpen: !!p.$(`.acc-edit[data-restoring="${PID.osprey}"]`) })
      .toEqual({ fold: ['true', true], notes: 0, ospreyOpen: true })
    await p.press(p.$('#accArCancel'))
    expect(archFold(p), 'nothing left behind once the row is closed').toEqual(['false', false])
  })
})

describe('R7 — the open row when his own search hides its group (the orchestrator\'s decision 3)', () => {
  it('Hunter (142\'s admin, Plan of 149) opens Ranger\'s short row under 142 on 149\'s page and picks None; "zzqq" hides 142 — no note, still counted; cleared — open, None picked, stored View; Cancel lets it go', async () => {
    signInAs('hunter')
    await pick('u149')
    const p = panel()
    await p.fold('u142')
    await p.press(p.rowIn('u142', PID.ranger)!.querySelector('.acc-tap'))
    await p.pickLine('u149', 'none')
    vi.mocked(HOOKS.toast).mockClear()
    await p.find('zzqq')
    expect({ fold: p.$('[data-fold="u142"]'), nobody: p.$('#accNoMatch')?.textContent ?? null, counted: workOn('userrow'), notes: notes() })
      .toEqual({ fold: null, nobody: 'Nobody matches.', counted: true, notes: 0 })
    await p.find('')
    expect({ row: !!p.rowIn('u142', PID.ranger)?.querySelector('.acc-edit'), pick: p.pressed('u149'), stored: levelIn(ACCT.ranger, 'u149', todayIso()), notes: notes() })
      .toEqual({ row: true, pick: 'none', stored: 'view', notes: 0 })
    await p.press(p.$('#accEdCancel'))
    expect([workOn('userrow'), levelIn(ACCT.ranger, 'u149', todayIso())]).toEqual([false, 'view'])
  })
  it('the same on People: Kestrel opens Osprey\'s whole row and types a sign-in; Ranger\'s callsign hides People — held, no note; cleared, the typing kept', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.ownRow(PID.osprey)!.querySelector('.acc-tap'))
    await p.typeIn('#accEdName', 'typed@mail')
    vi.mocked(HOOKS.toast).mockClear()
    await p.find('ranger')
    expect({ people: p.$('.od-head'), editor: p.$('#accEdName'), counted: workOn('userrow'), notes: notes() }).toEqual({ people: null, editor: null, counted: true, notes: 0 })
    await p.find('')
    expect((p.$('#accEdName') as HTMLInputElement | null)?.value).toBe('typed@mail')
  })
  it.skip('after KR has landed only: the same edit, its group hidden by "zzqq", a pick of 142 and back, cleared — the edit gone, nothing saved, no refusal, no note (D2825, F15) — KR (section 1) has not landed on this branch', () => {})
})
