// @vitest-environment jsdom
/* S2 STEP U3, PASS B — THE PAGE (the brief docs/superpowers/briefs/2026-11-28-msq-s2-u3-brief.md §3 R1, R3–R6, §8
   "Pass B"; the orchestrator's decisions 1–3 at its head). Admin → Users draws each other squadron as one folded heading
   at the page's foot, after the Archived fold — "▸ 142 · 38 people" (his D2629, D2652 N13 c, D2635; drawn
   docs/mock/2026-11-25-msq-pick-guard-q3/drawn/s2-21-*-master-foot, u6-*-folded): a pill in the Archived fold's look, a
   tap opening its live men as short rows with no grey number (D2652 N4), in the one order (D2730 Q1).
   - The search opens a heading whose group holds a match; the others stay as he left them; cleared, each is again as
     he left it (D2647's reading, §19.3 V13).
   - A heading he folds over a row he opened in it closes that row as its Cancel does — nothing written, no note (his
     D2654 E9h).
   - The group holding his open row is drawn open while the row is open, whatever the search does: clearing the search
     drops nothing (decision 3 — the red team's Opus 3.2; R5).
   - A Plan holder of the page's squadron stands on People and under his home's heading; one opened row a page — opening
     him in one place closes him in the other (decision 1 — D2730 Q6's rule).
   - The short row's markup carries no account id (decision 2 — the security read's [MSQ-S2-U1-READS-LEFT] (c)).
   The cast: Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's member, View
   of 149 and of 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin). Each test seen failing
   first on the page before Pass B, except where named "pin:". */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, third, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, saveAccess, accountOfPid, levelIn, requestAccess, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso } from '../state/units'
import { pickSquadron } from '../state/pick'
import { notify } from '../state/store'
import { isAdmin, adminOfUnit } from '../state/perms'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { usersListOf } from './userslist-model'
import { PEOPLE } from '../engine/people'
import { rosterOf } from '../engine/roster'
import { HOOKS } from '../engine/hooks'
import { globalUndo } from '../undo/timeline'
import { workOn } from './guard'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

const reload = () => { unitsLoad(); accountsLoad() }
const P = (pid: string): any => (PEOPLE as any)[pid]
/* (his D2730 Q13 note, "<Callsign>’s row changed while it was open, so nothing was saved. Open it again.", any man's) */
const notes = () => vi.mocked(HOOKS.toast).mock.calls.filter(c => String(c[0]).includes('changed while it was open')).length
const live = (u: string) => usersListOf(u, todayIso(), '').count
const people = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`
const pick = async (u: string) => { await act(async () => { await pickSquadron(u) }) }

function Live() { useVersion(); return <UsersPanel shown /> }
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...page.container.querySelectorAll<HTMLElement>(sel)]
  const heads = () => $$('[data-testid="acc-folds"] [data-fold]').map(b => b.textContent)
  const fold = async (u: string) => { await act(async () => { fireEvent.click($(`[data-testid="acc-folds"] [data-fold="${u}"]`)!) }) }
  const under = (u: string) => $$(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row`).map(r => r.dataset.person!)
  const rowIn = (u: string, pid: string) => $(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person="${pid}"]`)
  const ownRow = (pid: string) => $(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`)
  /* (U5's Pass B1 — the U5 brief's R3: a Plan holder's other copy is his row in "From other squadrons", no longer on
     People; the tests below that read his People copy are re-pointed to this one, each by name) */
  const blockRow = (pid: string) => $(`#accOtherList .acc-row[data-person="${pid}"]`)
  const press = async (el: HTMLElement | null) => { await act(async () => { fireEvent.click(el!) }) }
  const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
  const pickLine = async (unit: string, v: string) => {
    const n = $(`[data-testid="acc-sq"] .acc-sq-n[data-unit="${unit}"]`)!
    await act(async () => { fireEvent.click((n.nextElementSibling as HTMLElement).querySelector(`[data-line="${v}"]`)!) })
  }
  const pressed = (unit: string) => {
    const n = $(`[data-testid="acc-sq"] .acc-sq-n[data-unit="${unit}"]`)
    return n ? [...(n.nextElementSibling as HTMLElement).querySelectorAll('button')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line ?? null : null
  }
  return { $, $$, heads, fold, under, rowIn, ownRow, blockRow, press, find, pickLine, pressed }
}
/* a man on a squadron's roster with no sign-in, not archived */
const noSignIn = (unit: string): string => {
  const pid = rosterOf(unit, todayIso()).find(id => { const x = P(id); return x && !x.special && !x.archived && !x.deleted && !accountOfPid(id) })
  if (!pid) throw new Error(`the world has no ${unit} man without a sign-in`)
  return pid
}

describe('V11 — the other squadrons, one closed heading each, at the page\'s foot after the Archived fold', () => {
  for (const who of ['kestrel', 'hunter', 'saber'] as const) {
    it(`${who} on 149's page: "▸ 142 · n people", then "▸ 150 · n people", after "Archived"`, async () => {
      signInAs('kestrel')
      expect(archivePerson('mer9').bad, 'setup: Kestrel archives Merlin, so 149 has an Archived fold').toBeNull()
      reload()
      signInAs(who)
      if (who !== 'kestrel') await pick('u149')
      const p = panel()
      expect(p.heads()).toEqual([`▸ 142 · ${people(live('u142'))}`, `▸ 150 · ${people(live(third.u150))}`])
      expect(p.$$('[data-testid="acc-folds"] [data-fold]').map(b => b.getAttribute('aria-expanded')), 'each closed').toEqual(['false', 'false'])
      expect(p.under('u142'), 'nothing drawn under a closed heading').toEqual([])
      const arch = p.$('#accArchived'), folds = p.$('[data-testid="acc-folds"]')
      expect(!!arch && !!folds && !!(arch.compareDocumentPosition(folds) & Node.DOCUMENT_POSITION_FOLLOWING), 'after the Archived fold').toBe(true)
    })
  }
  it('Mako (150\'s own admin), Plan of 149 given by Kestrel (149\'s own admin): 150 before 142 on 149\'s page', async () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: Kestrel gives Mako Plan of 149').toBeNull()
    reload()
    signInAs('mako')
    await pick('u149')
    const p = panel()
    expect(p.heads()).toEqual([`▸ 150 · ${people(live(third.u150))}`, `▸ 142 · ${people(live('u142'))}`])
  })
  it('pin: Ranger (142\'s member) is offered no Admin page — never an admin, of 149 or of any squadron (D2635, D2381)', () => {
    signInAs('ranger')
    expect([isAdmin(), adminOfUnit('u149'), adminOfUnit('u142')]).toEqual([false, false, false])
  })
})

describe('V12 — a tap opens the group: its live men, short rows, no grey number, no dots', () => {
  it('Kestrel taps "▸ 142": "▾ 142 · n people", Ranger and Hunter among the rows, each short; a second tap folds it', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    expect(p.heads()[0]).toBe(`▾ 142 · ${people(live('u142'))}`)
    const rows = p.under('u142')
    expect(rows.length).toBe(live('u142'))
    expect(rows).toEqual(expect.arrayContaining([PID.ranger, PID.hunter]))
    const box = p.$('[data-testid="acc-folds"]')!
    expect(box.querySelectorAll('.acc-sqn').length, 'no grey number inside a folded group (D2652 N4)').toBe(0)
    expect(box.querySelectorAll('[data-testid^="dot-"]').length, 'no dots').toBe(0)
    expect(box.querySelectorAll('.ub').length, 'no role badge').toBe(0)
    expect(p.rowIn('u142', PID.ranger)!.querySelector('.acc-sub')!.textContent, 'the short face').toContain('also views 149')
    await p.fold('u142')
    expect([p.heads()[0], p.under('u142')]).toEqual([`▸ 142 · ${people(live('u142'))}`, []])
  })
  it('an archived 142 man, a deleted one and one waiting for access are not under it, its count leaves them out, and no Restore or Delete stands on 149\'s page', async () => {
    const before = live('u142')
    signInAs('saber')
    const archived = noSignIn('u142')
    expect(archivePerson(archived).bad, 'setup: Saber archives a 142 man').toBeNull()
    reload()
    const gone = noSignIn('u142')
    expect(deletePerson(gone), 'setup: Saber deletes another').toBeNull()
    reload()
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u142'), 'setup: Newface asks to join 142').toBeNull()
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    expect(p.heads()[0]).toBe(`▾ 142 · ${people(before - 2)}`)
    const rows = p.under('u142')
    expect(rows).not.toContain(archived)
    expect(rows).not.toContain(gone)
    expect(rows.map(pid => String(P(pid)?.cs))).not.toContain('Newface')
    expect(rows.length).toBe(before - 2)
    await p.find(String(P(archived).cs))
    expect([p.$('#accArRestore'), p.$('#accArDel'), p.$(`[data-person="${archived}"]`)], 'his archived row is nowhere on 149\'s page').toEqual([null, null, null])
  })
})

describe('D2654 E9h — a heading folded over a row he opened in it closes that row as its Cancel does', () => {
  it('Hunter on 149\'s page opens Ranger\'s short row under 142 and picks None; he folds 142: closed, nothing saved, no note, not counted; opened again, his line as stored', async () => {
    signInAs('hunter')
    await pick('u149')
    const p = panel()
    await p.fold('u142')
    await p.press(p.rowIn('u142', PID.ranger)!.querySelector('.acc-tap'))
    expect(p.pressed('u149'), 'the premise: he holds View').toBe('view')
    await p.pickLine('u149', 'none')
    expect(workOn('userrow'), 'the premise: counted').toBe(true)
    vi.mocked(HOOKS.toast).mockClear()
    await p.fold('u142')
    reload()
    expect({ editor: !!p.$('.acc-edit'), view: levelIn(ACCT.ranger, 'u149', todayIso()), notes: notes(), counted: workOn('userrow'), rows: p.under('u142') })
      .toEqual({ editor: false, view: 'view', notes: 0, counted: false, rows: [] })
    await p.fold('u142')
    await p.press(p.rowIn('u142', PID.ranger)!.querySelector('.acc-tap'))
    expect(p.pressed('u149'), 'opened again: as stored').toBe('view')
  })
})

describe('V13 — the search opens a heading whose group holds a match; cleared, each is as he left it', () => {
  /* (re-pointed at U4 — D2647 / D2652 N13, his D2992–D2995: while the search is typed 150, with no match, is not drawn
     at all — "a group with no match hides"; U3 drew it open on nothing. His fold of it is kept underneath, so clearing
     still brings it back open, as he left it) */
  /* (this test and the next re-pointed by name at U5's Pass B2 — D2652 N13 d, the U5 brief's R6: Ranger (142's member)
     holds View of 149, so while the search is typed he stands in "From other squadrons"' "View only" alone, never under
     142; the man a search finds under 142 is now Outlaw — 142's member, no right in 149; "Outlaw" and "Outla" are his
     callsign alone on 149's page, his sign-in never searched there) */
  it('Kestrel opens 150, then types "Outlaw" (re-pointed at U5 B2 — R6): 142 opens on Outlaw, 150 — no match — hidden, his opening of it kept; cleared, 142 closed and 150 still open', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold(third.u150)
    await p.find('Outlaw')
    expect(p.under('u142'), '142 open on its match').toEqual(['casper'])
    expect(p.$(`[data-fold="${third.u150}"]`), '150 has no match: hidden while the search is typed (U4)').toBeNull()
    await p.find('')
    expect(p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), '142 as he left it').toBe('false')
    expect(p.under(third.u150), '150 as he left it').toEqual([PID.mako])
  })
  it('a press on a heading the search opened folds it until the search changes (the Archived fold\'s pattern; "Outlaw" — re-pointed at U5 B2, R6)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('Outlaw')
    await p.fold('u142')
    expect(p.under('u142'), 'folded by his press').toEqual([])
    await p.find('Outla')
    expect(p.under('u142'), 'the search changed: open on its match again').toEqual(['casper'])
  })
  /* (re-pointed at U4 — D2647 / D2652 N13: 142, with no match, is not drawn at all while the search is typed; the page
     says "Nobody matches." alone — still nothing of Hunter's sign-in given back, D2730 Q9) */
  it('a 142 man\'s sign-in typed on 149\'s page shows nothing: Hunter\'s "ad2" (D2730 Q9) — 142 hidden, "Nobody matches."', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('ad2')
    expect({ fold: !!p.$('[data-fold="u142"]'), rows: p.under('u142'), people: !!p.ownRow(PID.hunter), nobody: p.$('#accNoMatch')?.textContent ?? null })
      .toEqual({ fold: false, rows: [], people: false, nobody: 'Nobody matches.' })
  })
})

describe('V14 — the ticks hide rows inside an open group, and "Showing n of m" counts the page\'s own list', () => {
  /* (re-pointed by name at U5's Pass B1 — Pass 0's D8, the U5 brief's R3: "Showing n of m" counts People alone, the page's
     own men — its Plan holders stand in "From other squadrons" now; U3's lead 3, changed) */
  it('Kestrel ticks Pilots: 142\'s open group holds its pilots alone; the line counts 149\'s own men (re-pointed at U5 B1)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    const all = p.under('u142')
    await p.press(p.$('#accFilter'))
    await p.press(p.$('#accFilterPanel [data-ftick="seat:Pilots"]'))
    const pilots = p.under('u142')
    expect(pilots.length).toBeGreaterThan(0)
    expect(pilots.length).toBeLessThan(all.length)
    expect(pilots.every(pid => P(pid).seat === 'FCP' && !P(pid).pers)).toBe(true)
    const own = p.$$('[data-testid="acc-groups"] .acc-row').length
    const of = usersListOf('u149', todayIso(), '').own.length
    expect(p.$('#accShowing')!.textContent).toBe(`Showing ${own} of ${of} · Clear`)
  })
})

describe('V15 — a master admin\'s page: his squadron open, the rest folded; no Squadron tick for anyone (D2654 E8)', () => {
  it('Saber on 142\'s page: 149 and 150 folded; on 150\'s page: 142 and 149 folded; no Squadron group in the Filter', async () => {
    signInAs('saber')
    const p = panel()
    expect(p.heads()).toEqual([`▸ 149 · ${people(live('u149'))}`, `▸ 150 · ${people(live(third.u150))}`])
    await p.press(p.$('#accFilter'))
    expect(p.$('[data-fgroup="sqn"]'), 'no Squadron ticks').toBeNull()
    await pick(third.u150)
    expect(p.heads()).toEqual([`▸ 142 · ${people(live('u142'))}`, `▸ 149 · ${people(live('u149'))}`])
  })
})

/* (renamed at U4 — the orchestrator's decision 3 narrows U3's decision 3, D2647 / D2652 N13: the group holding his open
   row is never FOLDED by the search, and comes back open when it is cleared; while a search with no match in it is
   typed it is hidden, as a row his own search hides — the row held, its pick kept) */
describe('decision 3, as narrowed at U4 — the group holding his open row is never folded by the search; hidden by a search with no match in it, it comes back open', () => {
  /* (re-pointed by name at U5's Pass B2 — D2652 N13 d, R6: a search finding Ranger, who holds View of 149, finds him in
     "View only" alone, so the man found and opened under the 142 the search opened is Outlaw — 142's member, no right in
     149 — and the change picked is View, Outlaw holding nothing of 149. His D3084's own case — a row opened under 142,
     then searched for — is msq-s2-u5-page.test.tsx's "Pass B2 — his D3084") */
  it('Kestrel finds Outlaw (re-pointed at U5 B2 — R6), opens his row under the opened 142 and picks View; he clears the search: 142 stays open on the row, his pick kept, no note', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('Outlaw')
    await p.press(p.rowIn('u142', 'casper')!.querySelector('.acc-tap'))
    await p.pickLine('u149', 'view')
    vi.mocked(HOOKS.toast).mockClear()
    await p.find('')
    expect({ open: p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), row: !!p.rowIn('u142', 'casper')?.querySelector('.acc-edit'), pick: p.pressed('u149'), notes: notes() })
      .toEqual({ open: 'true', row: true, pick: 'view', notes: 0 })
  })
  /* (re-pointed by name at U5's Pass B1 — the U5 brief's R3, R8: Mako's Plan holder's row opens in "From other squadrons",
     no longer on People; the regrouping carries it under 150 as before) */
  it('a regrouping by no act of his: Saber gives Mako Plan of 149 and opens his row in "From other squadrons" (on People until U5 B1), picks View; his own Undo takes the Plan — Mako is under 150, drawn open, View still picked, no note', async () => {
    signInAs('saber')
    await pick('u149')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: Saber gives Mako Plan of 149').toBeNull()
    reload()
    const p = panel()
    await p.press(p.blockRow(PID.mako)!.querySelector('.acc-tap'))
    await p.pickLine('u149', 'view')
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { globalUndo() })
    reload()
    expect({ inBlock: !!p.blockRow(PID.mako), open: p.$(`[data-fold="${third.u150}"]`)!.getAttribute('aria-expanded'), row: !!p.rowIn(third.u150, PID.mako)?.querySelector('.acc-edit'), pick: p.pressed('u149'), notes: notes() })
      .toEqual({ inBlock: false, open: 'true', row: true, pick: 'view', notes: 0 })
  })
})

/* (re-pointed by name at U5's Pass B1 — the U5 brief's R3, R8, D2652 N4: the Plan holder's two places are "From other
   squadrons" and his home's heading; one opened row a page holds across them) */
describe('decision 1 — a Plan holder in "From other squadrons" (on People until U5 B1) and under his home\'s heading; one opened row a page', () => {
  it('Kestrel opens Hunter in the block, then presses his row under 142: the block\'s row closes, the one under 142 opens — one editor on the page (re-pointed at U5 B1)', async () => {
    signInAs('kestrel')
    const p = panel()
    expect(!!p.blockRow(PID.hunter), 'the premise: in the block').toBe(true)
    await p.press(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
    expect(!!p.blockRow(PID.hunter)!.querySelector('.acc-edit')).toBe(true)
    await p.fold('u142')
    expect(p.under('u142'), 'under 142 too').toContain(PID.hunter)
    await p.press(p.rowIn('u142', PID.hunter)!.querySelector('.acc-tap'))
    expect({ block: !!p.blockRow(PID.hunter)!.querySelector('.acc-edit'), fold: !!p.rowIn('u142', PID.hunter)!.querySelector('.acc-edit'), editors: p.$$('.acc-edit').length })
      .toEqual({ block: false, fold: true, editors: 1 })
  })
})

describe('decision 2 — the short row\'s markup carries no account id', () => {
  /* (re-pointed by name at U5's Pass B1 — R3: the Plan holder's short row stands in "From other squadrons", whose every row
     is checked too) */
  it('Kestrel on 149\'s page: no short row and no opened short editor holds a sign-in\'s account id; pin: his own men\'s rows keep it (re-pointed at U5 B1)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    expect(p.$$('[data-testid="acc-folds"] .acc-row[data-acct]').length, 'no short row').toBe(0)
    expect(p.blockRow(PID.hunter)!.hasAttribute('data-acct'), 'nor a Plan holder\'s short row in the block').toBe(false)
    expect(p.$$('[data-testid="acc-others"] .acc-row[data-acct]').length, 'nor any row of the block').toBe(0)
    await p.press(p.rowIn('u142', PID.ranger)!.querySelector('.acc-tap'))
    expect(p.$('.acc-edit')!.getAttribute('data-editing'), 'the opened short row names the man, never his account').toBe(PID.ranger)
    expect(p.ownRow(PID.osprey)!.getAttribute('data-acct'), 'pin: 149\'s own').toBe(ACCT.osprey)
  })
})

/* U3'S FIX ROUND 1 (the brief docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix1-brief.md, faults B–E; fault A's tests
   stand beside msq-s2-rejudge10 §60). Each seen failing first on U3 as built, except where named "pin:". */
describe('fix round 1, C — a search that hides the open row\'s man still keeps his group open, and its fold cancels the row (decision 3, D2654 E9h; Astra 1, the walkers\' F-L1)', () => {
  /* (re-pointed at U4 — the orchestrator's decision 3, D2647 / D2652 N13: "Osprey" matches nobody under 142, so 142 is
     hidden while it is typed — U3 drew it open on nobody; the row is held all the same, its pick kept, no note) */
  /* (re-pointed by name at U5's Pass B2 — D2652 N13 d, R6: a search finding Ranger, who holds View of 149, finds him in
     "View only" alone, never under 142; the man found under 142 is Outlaw — 142's member, no right in 149, "Outlaw" his
     callsign alone on 149's page — and the change picked View, as Outlaw holds nothing of 149) */
  it('Kestrel finds "Outlaw" (re-pointed at U5 B2 — R6), opens his row under 142 and picks View; he types "Osprey": the row is still held, 142 — no match — hidden; cleared, the row back open, his pick in it', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('Outlaw')
    await p.press(p.rowIn('u142', 'casper')!.querySelector('.acc-tap'))
    await p.pickLine('u149', 'view')
    expect(workOn('userrow'), 'the premise: counted').toBe(true)
    vi.mocked(HOOKS.toast).mockClear()
    await p.find('Osprey')
    expect({ held: workOn('userrow'), fold: !!p.$('[data-fold="u142"]'), drawn: !!p.rowIn('u142', 'casper'), notes: notes() })
      .toEqual({ held: true, fold: false, drawn: false, notes: 0 })
    /* cleared, nothing dropped: the row back, open, his pick in it */
    await p.find('')
    expect({ row: !!p.rowIn('u142', 'casper')?.querySelector('.acc-edit'), pick: p.pressed('u149'), notes: notes() }).toEqual({ row: true, pick: 'view', notes: 0 })
  })
  /* (re-pointed at U4 — the orchestrator's decision 3: a search matching no one under 142 now hides it, so its heading
     cannot be pressed; the case — his fold over a row his search has hidden — is reached with a search that matches
     ANOTHER 142 man, "Saber" (142's master admin, on no 149 list), so 142 stays drawn, open on Saber alone, Ranger's row
     held unseen. People and 150, with no match, hidden. Re-pointed by name at U5's Pass B2 — D2652 N13 d, R6: Saber, a
     master admin of another squadron, stands in "From other squadrons" and a search finding him shows him there alone,
     so the other 142 man is now Outlaw — 142's member, no right in 149, "Outlaw" his callsign alone on 149's page) */
  it('Kestrel opens 142, opens Ranger\'s row, picks None, types "Outlaw" — another 142 man (re-pointed at U5 B2 — R6) — and folds 142: the row is cancelled unseen — not counted, nothing saved, no note; cleared, 142 is folded and his row, opened again, shows his line as stored', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    await p.press(p.rowIn('u142', PID.ranger)!.querySelector('.acc-tap'))
    await p.pickLine('u149', 'none')
    await p.find('Outlaw')
    expect({ open: p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), rows: p.under('u142'), people: !!p.$('.od-head'), f150: !!p.$(`[data-fold="${third.u150}"]`) }, 'the premise: 142 drawn open on Outlaw alone; People and 150 hidden (U4)')
      .toEqual({ open: 'true', rows: ['casper'], people: false, f150: false })
    vi.mocked(HOOKS.toast).mockClear()
    await p.fold('u142')
    expect({ held: workOn('userrow'), line: levelIn(ACCT.ranger, 'u149', todayIso()), notes: notes() }).toEqual({ held: false, line: 'view', notes: 0 })
    await p.find('')
    expect(p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), 'his fold over his row is kept when the search changes').toBe('false')
    await p.fold('u142')
    await p.press(p.rowIn('u142', PID.ranger)!.querySelector('.acc-tap'))
    expect(p.pressed('u149')).toBe('view')
  })
  /* (re-pointed at U4 — D2647 / D2652 N13: 142, with no match for "Osprey", is not drawn at all while it is typed; what
     the pin holds — a row opened on People holds no group open — is read once the search is cleared) */
  /* (re-pointed by name at U5's Pass B1 — R3: Hunter's first copy is his row in "From other squadrons"; a row held there
     holds the block, never 142) */
  it('a row opened in "From other squadrons" (on People until U5 B1) and hidden by the search holds no squadron\'s group open — Kestrel opens Hunter there, types "Osprey": 142 hidden; cleared, 142 folded', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
    await p.pickLine('u149', 'view')
    await p.find('Osprey')
    expect({ held: workOn('userrow'), fold: !!p.$('[data-fold="u142"]') }).toEqual({ held: true, fold: false })
    await p.find('')
    expect(p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), 'cleared: 142 as he left it, folded').toBe('false')
  })
})

describe('fix round 1, D — the Filter offers a CAT only an archived man of the page holds (decision 14; Astra 2)', () => {
  it('Kestrel adds Finch (CAT FI) to 149 and archives him: FI is still offered, and its tick keeps him in the Archived fold', async () => {
    signInAs('kestrel')
    const p = panel()
    const type = async (sel: string, value: string) => { await act(async () => { fireEvent.change(p.$(sel)!, { target: { value } }) }) }
    await p.press(p.$('#accFilter'))
    expect(p.$('[data-ftick="cat:FI"]'), 'the premise: nobody holds FI').toBeNull()
    await p.press(p.$('#accFilter'))
    await p.press(p.$('#accAddOpen'))
    await type('#accAddCs', 'Finch'); await type('#accAddIni', 'FN'); await type('#accAddSeat', 'FCP'); await type('#accAddCat', 'FI')
    await p.press(p.$('#accAdd'))
    await p.press(p.$('#accAddCancel'))
    const pid = Object.keys(PEOPLE).find(id => P(id)?.cs === 'Finch')!
    expect(pid, 'Finch was added through the form').toBeTruthy()
    await p.press(p.ownRow(pid)!.querySelector('.acc-tap'))
    await p.press(p.$('#accEdArchive'))
    await p.press(p.$('#accArchToggle'))
    expect(p.$(`#accArchived .acc-row[data-person="${pid}"]`), 'the premise: Finch in 149\'s Archived fold').not.toBeNull()
    await p.press(p.$('#accFilter'))
    expect(p.$('[data-ftick="cat:FI"]'), 'FI still offered').not.toBeNull()
    await p.press(p.$('[data-ftick="cat:FI"]'))
    expect(p.$(`#accArchived .acc-row[data-person="${pid}"]`), 'kept by its tick').not.toBeNull()
  })
})

describe('fix round 1, E — Escape gives the keys back to the copy that was opened (decision 1; Astra 3)', () => {
  /* (both re-pointed by name at U5's Pass B1 — R3: Hunter's other copy is his row in "From other squadrons", no longer on
     People; the rule they hold — the keys back to the copy that was opened — is unchanged) */
  it('Kestrel opens Hunter\'s row under 142, the keys on Cancel, and presses Escape: closed, the keys on his row under 142 — not on his row in "From other squadrons" (on People until U5 B1)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    await p.press(p.rowIn('u142', PID.hunter)!.querySelector('.acc-tap'))
    const cancel = p.rowIn('u142', PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!
    cancel.focus()
    expect(document.activeElement, 'the premise: the keys in the opened row').toBe(cancel)
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect(p.$('.acc-edit')).toBeNull()
    expect(document.activeElement).toBe(p.rowIn('u142', PID.hunter)!.querySelector('.acc-tap'))
    expect(document.activeElement).not.toBe(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
  })
  it('pin: opened in "From other squadrons" (on People until U5 B1) with 142 open too, Escape gives the keys back to his row there', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    await p.press(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
    p.blockRow(PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect(p.$('.acc-edit')).toBeNull()
    expect(document.activeElement).toBe(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
  })
})

/* FIX ROUND 2 (the brief docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix2-brief.md, R2-2 — the read of four on round 1:
   Fable 2 = Astra 2; their proofs kept). A group that stands open ONLY because it holds the open row (decision 3) folds
   back as he left it the moment the row closes (R4), so the row Escape should give the keys to is no longer drawn. As
   round 1 built it the keys went to the man's People copy (Hunter), or nowhere — the page body (Ranger, who has none).
   Now: that exact row where it is still drawn (round 1's E, above), otherwise that group's heading; never his other
   copy; and no heading press is made up to keep the keys — the group stays folded as he left it. Each seen failing
   first on round 1 as built, except the one named "pin:". */
describe('fix round 2, R2-2 — Escape where the group stood open only for the open row: the keys on that group\'s heading', () => {
  const heading = (p: ReturnType<typeof panel>, u: string) => p.$(`[data-testid="acc-folds"] [data-fold="${u}"]`)!
  /* (re-pointed by name at U5's Pass B2 — D2652 N13 d, the U5 brief's R6: a search finding Hunter (Plan of 149) or Ranger
     (View of 149) shows each in "From other squadrons" alone, so it no longer opens "▾ 142" on him and his row cannot be
     pressed there while the search is typed — that road is gone for every man with a right in 149 (what a row of his
     opened under 142 does when he is then searched for is his D3084's, msq-s2-u5-page.test.tsx "Pass B2 — his D3084").
     The man found under 142 is Outlaw — 142's member, no right in 149, "outlaw" his callsign alone on 149's page — for
     both cases this test held; the promise held, the keys on the heading that folded back, is unchanged) */
  it.each([['outlaw', 'casper']] as const)('Kestrel finds %s (the search opens "▾ 142" — re-pointed at U5 B2, R6), opens his row under 142, clears the search, the keys on Cancel, presses Escape: closed, 142 folded as he left it, the keys on the 142 heading', async (who, pid) => {
    signInAs('kestrel')
    const p = panel()
    expect(heading(p, 'u142').getAttribute('aria-expanded'), 'the premise: 142 folded').toBe('false')
    await p.find(who)
    expect(heading(p, 'u142').getAttribute('aria-expanded'), 'the premise: the search opens it').toBe('true')
    await p.press(p.rowIn('u142', pid)!.querySelector('.acc-tap'))
    await p.find('')
    expect(p.rowIn('u142', pid)!.querySelector('.acc-edit'), 'the premise: still open under 142, the search cleared (decision 3)').not.toBeNull()
    const cancel = p.rowIn('u142', pid)!.querySelector<HTMLElement>('#accEdCancel')!
    cancel.focus()
    expect(document.activeElement, 'the premise: the keys in the opened row').toBe(cancel)
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect(p.$('.acc-edit')).toBeNull()
    expect(heading(p, 'u142').getAttribute('aria-expanded'), 'folded back as he left it — no press made up to keep the keys').toBe('false')
    expect(p.rowIn('u142', pid), 'his row under 142 is no longer drawn').toBeNull()
    expect(document.activeElement).toBe(heading(p, 'u142'))
    /* (…and R4 stands after it: a search typed and cleared again leaves 142 folded) */
    await p.find('osprey')
    await p.find('')
    expect(heading(p, 'u142').getAttribute('aria-expanded')).toBe('false')
  })
  /* (re-pointed by name at U5's Pass B1 — R3: opened in "From other squadrons", no longer on People; carried under 142
     as before, so the keys still go to its heading) */
  it('Kestrel opens Hunter in "From other squadrons" (on People until U5 B1); Hunter\'s Plan of 149 is taken, the open row carried under "▾ 142" (R5); Escape: closed, 142 folded, the keys on the 142 heading', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
    await act(async () => { expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } }), 'Hunter\'s Plan of 149 taken').toBeNull(); reload(); notify() })
    expect(p.blockRow(PID.hunter), 'the premise: out of the block').toBeNull()
    const cancel = p.rowIn('u142', PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!
    cancel.focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect(p.$('.acc-edit')).toBeNull()
    expect(heading(p, 'u142').getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(heading(p, 'u142'))
  })
  /* (re-pointed by name at U5's Pass B2 — R6, as above: the man found under 142 is Outlaw) */
  it('pin: 142 opened by his own tap as well — the search ("outlaw" — re-pointed at U5 B2, R6) cleared, Escape leaves 142 open and the keys on that row, not on the heading', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    await p.find('outlaw')
    await p.press(p.rowIn('u142', 'casper')!.querySelector('.acc-tap'))
    await p.find('')
    p.rowIn('u142', 'casper')!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect(p.$('.acc-edit')).toBeNull()
    expect(heading(p, 'u142').getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(p.rowIn('u142', 'casper')!.querySelector('.acc-tap'))
  })
})

/* FIX ROUND 3 (the brief docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix3-brief.md, R3-1 — the read of four on round 2:
   Fable 1; its proof kept). Round 2 gave the keys to a heading only for a row opened under that heading. A row opened
   on People whose man has left People as it closes — his Plan gone with nothing redrawn (a Plan that ends as the day
   rolls, another admin's change not yet drawn) — left the keys on the page body. Now: his row under his home's heading
   where it is drawn, otherwise that heading; and where no row of his and no heading is drawn at all, the Archived
   fold's button for the page's own man now archived, else the search box. Each seen failing first on round 2 as built,
   except the one named "pin:". */
describe('fix round 3, R3-1 — Escape on a row whose man has left the place it was opened in, nothing redrawn: the keys never on nothing', () => {
  const heading = (p: ReturnType<typeof panel>, u: string) => p.$(`[data-testid="acc-folds"] [data-fold="${u}"]`)
  const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }
  /* (both re-pointed by name at U5's Pass B1 — R3: Hunter's row is opened in "From other squadrons", which, unlike People,
     has a heading; Saber (master admin) keeps the block standing, so Escape's step 1 — his place's heading, the keys
     staying where he was working — comes before step 2, his home's heading or his row under it. The keys are never on
     nothing, the promise these hold, as before) */
  it('Kestrel opens Hunter in "From other squadrons" (on People until U5 B1), the keys on Cancel; Hunter\'s Plan of 149 goes with nothing redrawn; Escape: closed, Hunter out of the block, 142 folded, the keys on the block\'s heading (re-pointed at U5 B1 — the 142 heading until then)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
    p.blockRow(PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    /* (no notify: nothing redrawn) */
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); reload()
    expect(p.blockRow(PID.hunter), 'the premise: the screen still shows him in the block').not.toBeNull()
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(p.blockRow(PID.hunter), 'out of the block on the draw that follows').toBeNull()
    expect(heading(p, 'u142')!.getAttribute('aria-expanded'), 'no press made up to keep the keys (R4)').toBe('false')
    expect(document.activeElement).toBe(p.$('[data-testid="acc-others"] [data-group="others"]'))
  })
  it('pin: the same with 142 open by his tap — the keys on the block\'s heading, where he was working (re-pointed at U5 B1 — on Hunter\'s row under 142 until then, People having no heading)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    await p.press(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
    p.blockRow(PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull(); reload()
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(document.activeElement).toBe(p.$('[data-testid="acc-others"] [data-group="others"]'))
  })
  it('the last resort, no row of his and no heading left: Kestrel opens Osprey on People; Osprey is deleted with nothing redrawn; Escape: closed, the keys in the search box', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.ownRow(PID.osprey)!.querySelector('.acc-tap'))
    p.ownRow(PID.osprey)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    expect(archivePerson(PID.osprey).bad, 'Osprey archived').toBeNull(); reload()
    expect(deletePerson(PID.osprey), '…and deleted').toBeNull(); reload()
    expect(p.ownRow(PID.osprey), 'the premise: the screen still shows him on People').not.toBeNull()
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(p.$(`.acc-row[data-person="${PID.osprey}"]`), 'no row of his anywhere on the page').toBeNull()
    expect(document.activeElement).toBe(p.$('#accFind'))
  })
  it('the last resort, the page\'s own man: Kestrel opens Osprey on People; Osprey is archived with nothing redrawn; Escape: closed, the keys on the Archived fold\'s button, which now holds his row', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.ownRow(PID.osprey)!.querySelector('.acc-tap'))
    p.ownRow(PID.osprey)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    expect(archivePerson(PID.osprey).bad, 'Osprey archived').toBeNull(); reload()
    expect(p.ownRow(PID.osprey), 'the premise: the screen still shows him on People').not.toBeNull()
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(p.ownRow(PID.osprey), 'off People on the draw that follows').toBeNull()
    expect(p.$('#accArchToggle')!.getAttribute('aria-expanded'), 'the fold is not opened for him').toBe('false')
    expect(document.activeElement).toBe(p.$('#accArchToggle'))
  })
})

/* FIX ROUND 4 (the brief docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix4-brief.md — the read of four on round 3: Fable 1
   = Opus 1 = Astra 1, and Astra 2; their proofs kept). Round 3's last resorts were not reached by a row opened in the
   Archived fold (R4-1), and its Archived-fold step took a deleted man (R4-2). The function now has one exit: a list of
   candidates in order, the first one drawn, the search box always last. Each seen failing first on round 3 as built. */
describe('fix round 4 — Escape\'s one exit: the Archived fold\'s rows too, and its button only for a man it holds', () => {
  const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }
  const archRow = (p: ReturnType<typeof panel>, pid: string) => p.$(`#accArchList .acc-row[data-person="${pid}"]`)
  /* Kestrel opens an archived man's row in the Archived fold, the keys inside it… */
  const openInFold = async (p: ReturnType<typeof panel>, pid: string) => {
    await p.press(p.$('#accArchToggle'))
    await p.press(archRow(p, pid)!.querySelector('.acc-tap'))
    const cancel = archRow(p, pid)!.querySelector<HTMLElement>('#accArCancel')!
    cancel.focus()
    expect(document.activeElement, 'the premise: the keys in the opened row').toBe(cancel)
  }
  /* …and he is deleted with nothing redrawn (not awaited: a wait here would let the page draw before the Escape) */
  const deletedUnseen = (p: ReturnType<typeof panel>, pid: string) => {
    expect(deletePerson(pid), 'deleted, nothing redrawn').toBeNull(); reload()
    expect(archRow(p, pid), 'the premise: the screen still shows him').not.toBeNull()
  }
  it('R4-1, the fold still standing: Merlin and Osprey archived; Kestrel opens Merlin in the Archived fold; Merlin is deleted with nothing redrawn; Escape: closed, his row gone, the keys on the Archived fold\'s button', async () => {
    signInAs('kestrel')
    expect(archivePerson('mer9').bad).toBeNull(); reload()
    expect(archivePerson(PID.osprey).bad).toBeNull(); reload()
    const p = panel()
    await openInFold(p, 'mer9')
    deletedUnseen(p, 'mer9')
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(p.$('.acc-row[data-person="mer9"]'), 'no row of his anywhere on the page').toBeNull()
    expect(archRow(p, PID.osprey), 'the fold still stands over Osprey, as he left it').not.toBeNull()
    expect(document.activeElement).toBe(p.$('#accArchToggle'))
  })
  it('R4-1, the fold gone with him: Merlin the only archived man, opened there and deleted with nothing redrawn; Escape: closed, no Archived fold left, the keys in the search box', async () => {
    signInAs('kestrel')
    expect(archivePerson('mer9').bad).toBeNull(); reload()
    const p = panel()
    await openInFold(p, 'mer9')
    deletedUnseen(p, 'mer9')
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(p.$('#accArchToggle'), 'no Archived fold left').toBeNull()
    expect(document.activeElement).toBe(p.$('#accFind'))
  })
  it('R4-2: Merlin archived, so the Archived fold stands; Kestrel opens Osprey on People; Osprey is archived and deleted with nothing redrawn; Escape: closed, the keys in the search box — never on the Archived fold, which does not hold him', async () => {
    signInAs('kestrel')
    expect(archivePerson('mer9').bad).toBeNull(); reload()
    const p = panel()
    await p.press(p.ownRow(PID.osprey)!.querySelector('.acc-tap'))
    p.ownRow(PID.osprey)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    expect(archivePerson(PID.osprey).bad, 'Osprey archived').toBeNull(); reload()
    expect(deletePerson(PID.osprey), '…and deleted').toBeNull(); reload()
    expect(p.ownRow(PID.osprey), 'the premise: the screen still shows him on People').not.toBeNull()
    await esc()
    expect(p.$('.acc-edit')).toBeNull()
    expect(p.$(`.acc-row[data-person="${PID.osprey}"]`), 'no row of his anywhere on the page').toBeNull()
    expect(p.$('#accArchToggle')!.getAttribute('aria-expanded'), 'Merlin keeps the fold on the page, folded').toBe('false')
    expect(document.activeElement).toBe(p.$('#accFind'))
  })
})

/* FIX ROUND 5 (the brief docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix5-brief.md — the read of four on round 4: Fable 3
   = Opus 2, their proofs kept). Step 2, "where he stands today", named his home's heading for a man no group holds —
   archived, or archived and deleted, with nothing redrawn — the twin of R4-2 on the other squadrons' side. Each seen
   failing first on round 4 as built. */
describe('fix round 5 — Escape\'s step 2: his home\'s heading only for a man live today', () => {
  const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }
  /* as another person, through the real door, the signed-in session put back — nothing redrawn (msq-s2-rejudge10's own) */
  function as<T>(who: Who, write: () => T): T {
    const ps = SESSION, pm = ME
    const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
    if (!s) throw new Error(`no ${who}`)
    setSession(s); setMe(s.pid)
    try { return write() } finally { setSession(ps); setMe(pm) }
  }
  for (const gone of ['archived', 'archived and deleted'] as const) {
    /* (re-pointed by name at U5's Pass B1 — R3: opened in "From other squadrons", which keeps its heading over Saber
       (master admin); Escape's step 1 gives the keys to that heading, never to the folded 142 heading — the promise
       this holds; the search box until then, People having no heading) */
    it(`Kestrel opens Hunter (142's admin, Plan of 149) in "From other squadrons" (on People until U5 B1), the keys in the row; Saber (master admin) has him ${gone} with nothing redrawn; Escape: closed, no row of his, the keys on the block's heading (the search box until U5 B1) — never on the folded 142 heading, whose group does not hold him`, async () => {
      signInAs('kestrel')
      const p = panel()
      await p.press(p.blockRow(PID.hunter)!.querySelector('.acc-tap'))
      const cancel = p.blockRow(PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!
      cancel.focus()
      expect(document.activeElement, 'the premise: the keys in the opened row').toBe(cancel)
      expect(as('saber', () => archivePerson(PID.hunter)).bad, 'Hunter archived').toBeNull(); reload()
      if (gone !== 'archived') { expect(as('saber', () => deletePerson(PID.hunter)), '…and deleted').toBeNull(); reload() }
      expect(p.blockRow(PID.hunter), 'the premise: the screen still shows him in the block').not.toBeNull()
      await esc()
      expect(p.$('.acc-edit')).toBeNull()
      expect(p.$(`.acc-row[data-person="${PID.hunter}"]`), 'no row of his anywhere on the page').toBeNull()
      expect(usersListOf('u142', todayIso(), '').own, 'the 142 group does not hold him').not.toContain(PID.hunter)
      expect(p.$('[data-fold="u142"]')!.getAttribute('aria-expanded'), 'the 142 heading stands, folded').toBe('false')
      expect(document.activeElement).toBe(p.$('[data-testid="acc-others"] [data-group="others"]'))
      expect(document.activeElement).not.toBe(p.$('[data-fold="u142"]'))
    })
  }
})

/* B — the page's own style sheets put into the test's page (jsdom reads a sheet's plain rules in their order and none
   inside a width rule, so this is the page wider than a phone). The gap itself is the walk's to see. */
describe('fix round 1, B — a short row says his role in words on a desktop too (drawn u6-d-folded-crop, s2-16-d-admin-opened-crop; walker D\'s F1 and L3)', () => {
  const sheet = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8')
  /* (re-pointed by name at U5's Pass B1 — R3: Hunter's second short row stands in "From other squadrons", no longer on
     People) */
  it('Kestrel on 149\'s page, wider than a phone: Hunter\'s "· admin" and Saber\'s "· master admin, full access" show under 142 and in "From other squadrons" (on People until U5 B1); pin: a whole row still leaves its role to the badge beside it', async () => {
    const style = document.createElement('style')
    style.textContent = sheet('./scheduler/15-admin-help.css') + sheet('./postout.css')
    document.head.appendChild(style)
    try {
      signInAs('kestrel')
      const page = render(<div id="page-admin"><Live /></div>)
      const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
      await act(async () => { fireEvent.click($('[data-testid="acc-folds"] [data-fold="u142"]')!) })
      const word = (row: HTMLElement | null) => row!.querySelector<HTMLElement>('.od-rw')!
      const under = (pid: string) => $(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${pid}"]`)
      const own = (pid: string) => $(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`)
      const block = (pid: string) => $(`#accOtherList .acc-row[data-person="${pid}"]`)
      expect([word(under(PID.hunter)).textContent, word(under(PID.saber)).textContent]).toEqual([' · admin', ' · master admin, full access'])
      expect([under(PID.hunter), under(PID.saber), block(PID.hunter)].map(r => getComputedStyle(word(r)).display), 'the short rows\' role words').toEqual(['inline', 'inline', 'inline'])
      expect(getComputedStyle(word(own(PID.osprey))).display, 'pin: Osprey\'s whole row').toBe('none')
      /* one space each side of every dot: no gap between the pieces, each keeping its own leading space */
      const sub = under(PID.hunter)!.querySelector<HTMLElement>('.acc-sub')!
      expect([getComputedStyle(sub).columnGap, getComputedStyle(sub.querySelector<HTMLElement>('.od-plans')!).whiteSpace, getComputedStyle(word(under(PID.hunter))).whiteSpace])
        .toEqual(['0px', 'pre-wrap', 'pre-wrap'])
      expect(sub.textContent).toBe('Pilot · CAT IP · admin · also plans 149')
    } finally { style.remove() }
  })
})
