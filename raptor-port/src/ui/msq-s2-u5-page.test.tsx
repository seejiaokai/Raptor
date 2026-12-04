// @vitest-environment jsdom
/* S2 STEP U5, PASS B1 — "FROM OTHER SQUADRONS" DRAWN ON THE PAGE; PLAN HOLDERS LEAVE PEOPLE (the brief
   docs/superpowers/briefs/2026-12-01-msq-s2-u5-brief.md §3 R1–R3, R7–R9, §5 "Pass B", §7 "Pass B", with the
   orchestrator's C1–C8 and his answers to Pass 0, D1–D9 — Pass B split: R6, "shown once while searching", is Pass B2's).
   - PEOPLE IS THE SQUADRON'S OWN (R3; D2652 N3 e; V31): no man of another squadron on People's rows; "Showing n of m"
     counts the page's own men (Pass 0's D8; [MSQ-S2-U3-LEADS] lead 3 changed); "Plans 149" alone empties People and
     keeps the block's Plan holders.
   - THE BLOCK (R2, R7; D2641, D2652 N3 b–e, N4, N13 e; drawn s2-08, s2-13, s2-14, s2-37 and chat 230's q59-rec-*): its
     own container (`acc-others` — Pass 0's D3), its heading in the page's own heading look with the fold mark before it,
     a button; its named rows wearing the grey squadron number; "▸ View only · n" a fold in the squadron folds' look,
     closed at first; the empty line; the four new folds carry `data-group`, never `data-fold` (D4).
   - E9h (D2654) for the block and "View only": a press folding a heading over his changed row closes it as its Cancel
     does; the block folded over a changed "View only" row too.
   - ONE OPENED ROW A PAGE (R8; §11 risk 36): the block and "View only" are places of the open row; a regrouping by no
     act of his takes the row to where he now stands.
   - THE GUARD'S BLOCK FACT (R8a; A1, O2): his standing in the block — named, "View only" or none — held at the press and
     compared at Save and on the row's return, whichever of his two rows was pressed (the block's, or his home fold's).
   - THE LANDING (R9; D2730 Q4; s2-34): a man of another squadron who stands in the block is ringed in it — "View only"
     and the block opened for him.
   The cast (withThird — his D2630): Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger
   (142's member, View of 149 and of 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin). The
   clock: Wed 15 Jul 26, 09:00. Every search string checked first against every callsign, sign-in and request on 142,
   149 and 150 (no request is made here): "hun" is Hunter alone, "rang" Ranger alone, "zzqq" nobody. Each test seen
   failing first on the page as Pass A left it (the R8a pair "under ▾ 142" seen failing first on R3 built without R8a),
   except where named "pin:". */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, third, signInAs, pastMidnight, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountsLoad, accountOfPid, levelIn, requestAccess, saveAccess, sessionFor, signIn } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso } from '../state/units'
import { pickSquadron } from '../state/pick'
import { notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { workOn } from './guard'
import { changedWhileOpenWords } from './useraccess-model'
import { NOTICES } from '../state/notices'
import { UNIT } from '../engine/unitview'
import * as K from '../test-support/msq-guard-testkit'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { archivePerson, postOut, restoreArchivedPerson, undoPostOut } from '../leavewar/sync'
import { setPostIn, setPostOut } from '../leavewar/state/store'
import { PEOPLE } from '../engine/people'
import { addRosterPerson } from '../state/roster-add'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())

const reload = () => { unitsLoad(); accountsLoad() }
const pick = async (u: string) => { await act(async () => { await pickSquadron(u) }) }
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length
/* as another person, through the real door, the signed-in session put back — nothing redrawn (msq-s2-rejudge10's) */
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}

type RingIn = { seq: number; pid: string; on: boolean }
function Live(p: { ring?: RingIn }) { useVersion(); return <UsersPanel shown ring={p.ring} /> }
const BLOCK = '[data-testid="acc-others"]'
function panel() {
  const page = render(<Live />)
  const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
  const $$ = (sel: string) => [...page.container.querySelectorAll<HTMLElement>(sel)]
  const press = async (el: Element | null) => { await act(async () => { fireEvent.click(el!) }) }
  const find = async (q: string) => { await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) }) }
  const head = () => $(`${BLOCK} [data-group="others"]`)
  const viewBtn = () => $(`${BLOCK} [data-group="viewonly"]`)
  const named = () => $$('#accOtherList .acc-row').map(r => r.dataset.person!)
  const viewRows = () => $$('#accViewList .acc-row').map(r => r.dataset.person!)
  const inBlock = (pid: string) => $(`#accOtherList .acc-row[data-person="${pid}"]`)
  const inView = (pid: string) => $(`#accViewList .acc-row[data-person="${pid}"]`)
  const people = () => $$('[data-testid="acc-groups"] .acc-row').map(r => r.dataset.person!)
  const fold = async (u: string) => press($(`[data-testid="acc-folds"] [data-fold="${u}"]`))
  const rowIn = (u: string, pid: string) => $(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person="${pid}"]`)
  const tick = async (k: string) => { await press($('#accFilter')); await press($(`#accFilterPanel [data-ftick="${k}"]`)); await press($('#accFilter')) }
  const ring = async (pid: string, seq = 1) => { await act(async () => { page.rerender(<Live ring={{ seq, pid, on: true }} />) }) }
  const ringed = () => $$('.acc-row.acc-ring').map(r => `${r.closest('#accOtherList') ? 'block' : r.closest('#accViewList') ? 'viewonly' : r.closest('[data-testid="acc-folds"]') ? 'fold' : 'people'}:${r.dataset.person}`)
  const picked = () => $('.acc-edit[data-short="1"] [aria-pressed="true"]')?.getAttribute('data-line') ?? null
  const sub = (row: HTMLElement | null) => row?.querySelector('.acc-sub')?.textContent ?? null
  const num = (row: HTMLElement | null) => row?.querySelector('.acc-sqn')?.textContent ?? null
  return { $, $$, press, find, head, viewBtn, named, viewRows, inBlock, inView, people, fold, rowIn, tick, ring, ringed, picked, sub, num }
}

describe('People is the squadron\'s own (R3; D2652 N3 e; V31)', () => {
  it('Kestrel (149\'s admin) on 149: no man of another squadron on People — Hunter (142\'s admin, Plan of 149) and Saber (master admin) stand in "From other squadrons"; "People · 10"', async () => {
    signInAs('kestrel')
    const p = panel()
    expect(p.people().filter(pid => pid === PID.hunter || pid === PID.saber)).toEqual([])
    expect(p.$('.od-head .adm-sub')!.textContent).toBe('People · 10')
    expect(p.named()).toEqual([PID.hunter, PID.saber])
  })
  it('Pilots ticked: "Showing 5 of 10" — "of" the page\'s own men, Hunter not counted (Pass 0\'s D8; [MSQ-S2-U3-LEADS] lead 3 changed)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.tick('seat:Pilots')
    expect(p.$('#accShowing')!.textContent).toContain('Showing 5 of 10')
  })
  it('"Plans 149" alone: People\'s heading, "Showing 0 of 10 · Clear" and its own "Nobody matches."; the block keeps Hunter (R3; D2306, D2400; D3094 (b))', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.tick('role:plans')
    expect([p.$('.od-head .adm-sub')?.textContent, p.$('#accShowing')?.textContent?.includes('Showing 0 of 10'), p.$('#accList #accNoMatch')?.textContent])
      .toEqual(['People · 10', true, 'Nobody matches.'])
    expect(p.named()).toEqual([PID.hunter])
  })
})

describe('the block drawn (R2, R7; V33; D2641, D2652 N3 b–e, N4; s2-08, s2-13, s2-14, s2-37)', () => {
  it('Kestrel on 149: a container of its own, outside People\'s and the folds\'; its heading "▾ From other squadrons · 3" in the page\'s heading look, a button, open, `data-group`, never `data-fold` (D3, D4)', async () => {
    signInAs('kestrel')
    const p = panel()
    const b = p.$(BLOCK)!
    expect([!!b, !!b.closest('[data-testid="acc-groups"]'), !!b.closest('[data-testid="acc-folds"]')]).toEqual([true, false, false])
    const h = p.head()!
    expect([h.tagName, h.closest('h4')?.classList.contains('adm-sub'), h.textContent, h.getAttribute('aria-expanded'), h.hasAttribute('data-fold')])
      .toEqual(['BUTTON', true, '▾ From other squadrons · 3', 'true', false])
    expect(b.querySelectorAll('[data-fold]').length).toBe(0)
  })
  it('its named rows A to Z, each with his grey "142" (N4 — he stands outside his heading): Hunter "Pilot · CAT IP · admin · also plans 149"; Saber "Pilot · CAT IP · master admin, full access"', async () => {
    signInAs('kestrel')
    const p = panel()
    expect([p.num(p.inBlock(PID.hunter)), p.sub(p.inBlock(PID.hunter))]).toEqual(['142', 'Pilot · CAT IP · admin · also plans 149'])
    expect([p.num(p.inBlock(PID.saber)), p.sub(p.inBlock(PID.saber))]).toEqual(['142', 'Pilot · CAT IP · master admin, full access'])
  })
  it('"▸ View only · 1 person": the squadron folds\' pill, closed at first, `data-group`; pressed — Ranger "Pilot · CAT IP · also views 149" with his "142" (s2-13)', async () => {
    signInAs('kestrel')
    const v = panel()
    const b = v.viewBtn()!
    expect([b.textContent, b.getAttribute('aria-expanded'), b.closest('.od-arch') !== null, b.hasAttribute('data-fold'), v.viewRows()])
      .toEqual(['▸ View only · 1 person', 'false', true, false, []])
    await v.press(b)
    expect([v.viewBtn()!.textContent, v.viewBtn()!.getAttribute('aria-expanded'), v.viewRows()]).toEqual(['▾ View only · 1 person', 'true', [PID.ranger]])
    expect([v.num(v.inView(PID.ranger)), v.sub(v.inView(PID.ranger))]).toEqual(['142', 'Pilot · CAT IP · also views 149'])
  })
  it('Saber (master admin) on his own 142: the heading with no count and "Nobody from another squadron plans or views 142." under it; no "View only" (s2-08; D2652 N13 e)', async () => {
    signInAs('saber')
    const p = panel()
    expect([p.head()!.textContent, p.$(`${BLOCK} .adm-note`)!.textContent, p.viewBtn()]).toEqual(['▾ From other squadrons', 'Nobody from another squadron plans or views 142.', null])
  })
  it('Mako (150\'s own admin) on 150: Saber named; "▸ View only · 2 people" — Hunter and Ranger, A to Z', async () => {
    signInAs('mako')
    const p = panel()
    expect([p.named(), p.viewBtn()!.textContent, p.head()!.textContent]).toEqual([[PID.saber], '▸ View only · 2 people', '▾ From other squadrons · 3'])
    await p.press(p.viewBtn())
    expect(p.viewRows()).toEqual([PID.hunter, PID.ranger])
  })
  it('Hunter on 149 (picked): his own row in the block wears "you" and is never opened (s2-37; the People & accounts line)', async () => {
    signInAs('hunter')
    await pick('u149')
    const p = panel()
    const tap = p.inBlock(PID.hunter)!.querySelector<HTMLButtonElement>('.acc-tap')!
    expect([!!p.inBlock(PID.hunter)!.querySelector('.acc-tag.you'), tap.disabled]).toEqual([true, true])
    await p.press(tap)
    expect(p.$('.acc-edit')).toBeNull()
  })
  it('Kestrel opens Hunter\'s row in the block: None · View · Plan, Save and Cancel, no "Edit on 142 →" (s2-14); Saber opens it — "Edit on 142 →" (U3\'s)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    const ed = p.$('#accOtherList .acc-edit[data-short="1"]')!
    expect([[...ed.querySelectorAll('[data-line]')].map(b => b.getAttribute('data-line')), !!ed.querySelector('#accEdSave'), !!ed.querySelector('#accEdCancel'), !!ed.querySelector('#accEdEditOn')])
      .toEqual([['none', 'view', 'plan'], true, true, false])
    cleanup()
    signInAs('saber')
    await pick('u149')
    const s = panel()
    await s.press(s.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    expect(s.$('#accOtherList .acc-edit #accEdEditOn')?.textContent).toBe('Edit on 142 →')
  })
  it('Kestrel opens Saber\'s row in the block: "149 Full access", nothing he can pick (lead 7 of [MSQ-S2-U3-LEADS] — the Save with nothing to save — named for his look, not fixed here)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.saber)!.querySelector('.acc-tap'))
    const ed = p.$('#accOtherList .acc-edit[data-short="1"]')!
    expect([ed.querySelector('.acc-sq-n')?.textContent, ed.querySelector('.acc-sq-home')?.textContent, ed.querySelectorAll('[data-line]').length]).toEqual(['149', 'Full access', 0])
  })
  it('his D3085 for the block: a tick that hides everyone in it, no search — the heading with its whole count, "Nobody matches." under it in a class of its own (never a second #accNoMatch), "▸ View only · 1 person" staying, opening to nothing', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.tick('seat:WSOs')
    expect([p.head()!.textContent, p.$(`${BLOCK} .od-gnomatch`)?.textContent, p.$$('#accNoMatch').filter(e => !!e.closest(BLOCK)).length, p.viewBtn()?.textContent])
      .toEqual(['▾ From other squadrons · 3', 'Nobody matches.', 0, '▸ View only · 1 person'])
    await p.press(p.viewBtn())
    expect([p.viewBtn()!.getAttribute('aria-expanded'), p.viewRows()]).toEqual(['true', []])
  })
})

describe('V31 — the order with the block (R1; D2650, D2652 N13)', () => {
  const parts = (p: ReturnType<typeof panel>) => p.$$('#accTop, #accWaitHead, hr.adm-sep, .od-head, #accArchived, [data-group], [data-fold], #accNoMatch')
    .map(e => e.id === 'accTop' ? 'top' : e.id === 'accWaitHead' ? 'waiting' : e.matches('hr') ? 'rule' : e.matches('.od-head') ? 'people'
      : e.id === 'accArchived' ? 'archived' : e.id === 'accNoMatch' ? 'nobody' : e.dataset.group ? `group:${e.dataset.group}` : `fold:${e.dataset.fold}`)
  it('Saber (master admin) on 150: the top row, Waiting, rule A, People, the block and its "View only", rule B, 142, 149', async () => {
    signInAs('saber')
    await pick(third.u150)
    const p = panel()
    expect(parts(p)).toEqual(['top', 'waiting', 'rule', 'people', 'group:others', 'group:viewonly', 'rule', 'fold:u142', 'fold:u149'])
  })
})

describe('the folds (R7, V32; D2650; D2654 E9h)', () => {
  it('"From other squadrons" open at first; pressed — "▸ From other squadrons · 3", its count kept, nothing under it; pressed again — back', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.head())
    expect([p.head()!.textContent, p.head()!.getAttribute('aria-expanded'), p.named(), p.viewBtn()]).toEqual(['▸ From other squadrons · 3', 'false', [], null])
    await p.press(p.head())
    expect([p.head()!.getAttribute('aria-expanded'), p.named()]).toEqual(['true', [PID.hunter, PID.saber]])
  })
  it('every new heading a button with aria-expanded, in the keys\' reach (not disabled, no tabindex -1)', async () => {
    signInAs('kestrel')
    const p = panel()
    for (const b of [p.head()!, p.viewBtn()!]) expect([b.tagName, b.hasAttribute('aria-expanded'), (b as HTMLButtonElement).disabled, b.getAttribute('tabindex')]).toEqual(['BUTTON', true, false, null])
  })
  it('E9h: Hunter\'s row opened in the block, None picked, the heading pressed — the row closes as its Cancel does: nothing saved, no note, not counted', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="none"]'))
    expect(workOn('userrow'), 'the premise: counted').toBe(true)
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.head())
    reload()
    expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter'), counted: workOn('userrow'), folded: p.head()!.getAttribute('aria-expanded') })
      .toEqual({ open: false, held: 'admin', note: 0, counted: false, folded: 'false' })
  })
  it('E9h: Ranger\'s row opened in "View only", None picked, "View only" pressed — closed as its Cancel does', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.viewBtn())
    await p.press(p.inView(PID.ranger)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="none"]'))
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.viewBtn())
    reload()
    expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.ranger, 'u149', todayIso()), note: notes('Ranger'), counted: workOn('userrow') })
      .toEqual({ open: false, held: 'view', note: 0, counted: false })
  })
  it('E9h, the pair: Ranger\'s changed row in "View only", the BLOCK folded over it — cancelled once: nothing saved, no note; reopened, his row closed, "View only" as he left it', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.viewBtn())
    await p.press(p.inView(PID.ranger)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="none"]'))
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.head())
    reload()
    expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.ranger, 'u149', todayIso()), note: notes('Ranger'), counted: workOn('userrow'), folded: p.head()!.getAttribute('aria-expanded') })
      .toEqual({ open: false, held: 'view', note: 0, counted: false, folded: 'false' })
    await p.press(p.head())
    expect([p.$('.acc-edit'), p.viewBtn()!.getAttribute('aria-expanded'), p.viewRows()]).toEqual([null, 'true', [PID.ranger]])
  })
  it('one opened row a page: Hunter opened in the block, then pressed under "▾ 142" — the block\'s closes, 142\'s opens; pressed in the block again — 142\'s closes (R8; D2730 Q6)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.fold('u142')
    expect(p.$$('.acc-edit').length, 'the premise: one row open, in the block').toBe(1)
    await p.press(p.rowIn('u142', PID.hunter)!.querySelector('.acc-tap'))
    expect([p.$$('.acc-edit').length, !!p.rowIn('u142', PID.hunter)!.querySelector('.acc-edit'), !!p.inBlock(PID.hunter)!.querySelector('.acc-edit')]).toEqual([1, true, false])
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    expect([p.$$('.acc-edit').length, !!p.inBlock(PID.hunter)!.querySelector('.acc-edit')]).toEqual([1, true])
  })
})

describe('a regrouping by no act of his takes the open row where he now stands (R8; U3\'s R5)', () => {
  it('Hunter\'s row open in the block, None picked; Saber lowers his Plan of 149 to View; the page redrawn — the row open in "View only" (held open, the block too), None still picked', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="none"]'))
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } }))).toBeNull(); reload(); notify() })
    expect({ inView: !!p.inView(PID.hunter)?.querySelector('.acc-edit'), viewOpen: p.viewBtn()?.getAttribute('aria-expanded'), blockOpen: p.head()!.getAttribute('aria-expanded'), picked: p.picked(), note: notes('Hunter') })
      .toEqual({ inView: true, viewOpen: 'true', blockOpen: 'true', picked: 'none', note: 0 })
  })
  it('Hunter\'s row open in the block, View picked; Saber ends his Plan of 149; the page redrawn — the row open under "▾ 142", View still picked', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
    await act(async () => { expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull(); reload(); notify() })
    expect({ under142: !!p.rowIn('u142', PID.hunter)?.querySelector('.acc-edit'), inBlock: !!p.inBlock(PID.hunter), picked: p.picked() })
      .toEqual({ under142: true, inBlock: false, picked: 'view' })
  })
})

/* R8a — THE GUARD'S BLOCK FACT, each case twice: Hunter's (or Mako's) row pressed in the block and pressed under his home's
   fold. Before U5 his People row carried the Plan fact (PageAt's `people`); with Plan holders off People it is false for
   every man of another squadron on every draw, so the fold copy's Save would go through after his standing changed
   unseen (Astra A1, the fresh Opus O2). */
describe('R8a — a Save after his standing in the block changed unseen is refused, from either copy', () => {
  async function openHunter(where: 'block' | 'fold', line: 'none' | 'view' | 'plan') {
    signInAs('kestrel')
    const p = panel()
    if (where === 'fold') await p.fold('u142')
    await p.press((where === 'fold' ? p.rowIn('u142', PID.hunter) : p.inBlock(PID.hunter))!.querySelector('.acc-tap'))
    await p.press(p.$(`.acc-edit[data-short="1"] [data-line="${line}"]`))
    expect(p.$('.acc-edit[data-short="1"]')?.getAttribute('data-unsaved'), 'the premise: picked, not saved').toBe('true')
    return p
  }
  for (const where of ['block', 'fold'] as const) {
    it(`his Plan taken unseen, pressed ${where === 'block' ? 'in the block' : 'under "▾ 142"'}: Save — refused, nothing written, the note`, async () => {
      const p = await openHunter(where, 'view')
      expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull(); reload()
      vi.mocked(HOOKS.toast).mockClear()
      await p.press(p.$('#accEdSave'))
      reload()
      expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }).toEqual({ open: false, held: null, note: 1 })
    })
    it(`his Plan lowered to View unseen, pressed ${where === 'block' ? 'in the block' : 'under "▾ 142"'}: Save — refused, nothing written, the note`, async () => {
      const p = await openHunter(where, 'none')
      expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } }))).toBeNull(); reload()
      vi.mocked(HOOKS.toast).mockClear()
      await p.press(p.$('#accEdSave'))
      reload()
      expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }).toEqual({ open: false, held: 'view', note: 1 })
    })
    it(`put away by his search, his Plan taken, the search cleared (pressed ${where === 'block' ? 'in the block' : 'under "▾ 142"'}): brought back closed, nothing given, no note`, async () => {
      const p = await openHunter(where, 'view')
      await p.find('zzqq')
      expect(p.$('.acc-edit'), 'the premise: put away').toBeNull()
      await act(async () => { expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull(); reload(); notify() })
      vi.mocked(HOOKS.toast).mockClear()
      await p.find('')
      if (!p.rowIn('u142', PID.hunter)) await p.fold('u142')
      const reopened = !!p.$('.acc-edit')
      if (p.$('#accEdSave')) await p.press(p.$('#accEdSave'))
      reload()
      expect({ reopened, held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }).toEqual({ reopened: false, held: null, note: 0 })
    })
  }
  /* Mako (150's own admin), holding View of 149 — so he stands in "View only" and under "▸ 150" */
  async function openMako(where: 'block' | 'fold') {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'view' } }), 'setup: Kestrel gives Mako View of 149').toBeNull(); reload()
    const p = panel()
    if (where === 'fold') await p.fold(third.u150)
    else await p.press(p.viewBtn())
    await p.press((where === 'fold' ? p.rowIn(third.u150, PID.mako) : p.inView(PID.mako))!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="none"]'))
    expect(p.$('.acc-edit[data-short="1"]')?.getAttribute('data-unsaved'), 'the premise: None picked, not saved').toBe('true')
    return p
  }
  for (const where of ['block', 'fold'] as const) {
    it(`Mako, holding View, given Plan unseen, pressed ${where === 'block' ? 'in "View only"' : 'under "▸ 150"'}: Save — refused, his Plan stands, the note`, async () => {
      const p = await openMako(where)
      expect(as('saber', () => saveAccess(ACCT.mako, { grants: { u149: 'plan' } }))).toBeNull(); reload()
      vi.mocked(HOOKS.toast).mockClear()
      await p.press(p.$('#accEdSave'))
      reload()
      expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.mako, 'u149', todayIso()), note: notes('Mako') }).toEqual({ open: false, held: 'admin', note: 1 })
    })
  }
  it('Mako, holding nothing of 149, his row under "▸ 150", Plan picked; Saber gives him View unseen: Save — refused, his View stands, the note', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.fold(third.u150)
    await p.press(p.rowIn(third.u150, PID.mako)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="plan"]'))
    expect(as('saber', () => saveAccess(ACCT.mako, { grants: { u149: 'view' } }))).toBeNull(); reload()
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$('#accEdSave'))
    reload()
    expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.mako, 'u149', todayIso()), note: notes('Mako') }).toEqual({ open: false, held: 'view', note: 1 })
  })
  /* A LINE PRESS REFUSED THE SAME WAY (the orchestrator's read of B1, 1 Dec 26 — answer D5's one rule: a press the page
     refuses because his standing changed unseen is refused with the note, nothing written; B1's first build sent a
     line press past R8a's check to the redraw's judge, which carried the row open in silence) */
  for (const where of ['block', 'fold'] as const) {
    it(`his Plan taken unseen, nothing picked, pressed ${where === 'block' ? 'in the block' : 'under "▾ 142"'}: a line pressed — refused, the row closes, nothing written, the note`, async () => {
      signInAs('kestrel')
      const p = panel()
      if (where === 'fold') await p.fold('u142')
      await p.press((where === 'fold' ? p.rowIn('u142', PID.hunter) : p.inBlock(PID.hunter))!.querySelector('.acc-tap'))
      expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull(); reload()
      vi.mocked(HOOKS.toast).mockClear()
      await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
      reload()
      expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }).toEqual({ open: false, held: null, note: 1 })
    })
  }
})

describe('Escape (R8) — the keys back where he was working', () => {
  const esc = async () => { await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) }) }
  it('a block row closed by Escape: the keys on Hunter\'s row in the block', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    p.$('#accEdCancel')!.focus()
    await esc()
    expect([p.$('.acc-edit'), document.activeElement]).toEqual([null, p.inBlock(PID.hunter)!.querySelector('.acc-tap')])
  })
  it('a "View only" row closed by Escape: the keys on Ranger\'s row there', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.viewBtn())
    await p.press(p.inView(PID.ranger)!.querySelector('.acc-tap'))
    p.$('#accEdCancel')!.focus()
    await esc()
    expect([p.$('.acc-edit'), document.activeElement]).toEqual([null, p.inView(PID.ranger)!.querySelector('.acc-tap')])
  })
  it('where his row is gone — "View only" open only because it held the row (Hunter regrouped into it) — the keys on "▸ View only"', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="none"]'))
    await act(async () => { expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'view' } }))).toBeNull(); reload(); notify() })
    expect(p.inView(PID.hunter)?.querySelector('.acc-edit'), 'the premise: carried into "View only"').not.toBeNull()
    p.$('#accEdCancel')!.focus()
    await esc()
    expect([p.$('.acc-edit'), p.viewBtn()!.getAttribute('aria-expanded'), document.activeElement]).toEqual([null, 'false', p.viewBtn()])
  })
})

/* THE PLAN LINE'S LANDING ON THE REAL CONTROLS (his D2730 Q4; s2-34): the bell, then its line — the line written by the
   real door, as msq-s2-u2-tap.test.tsx drives it */
describe('the Plan line\'s landing, through the bell (D2730 Q4; s2-34)', () => {
  afterEach(async () => { await K.guardTeardown() })
  it('Kestrel gives Mako (150\'s own admin) Plan of 149; Hunter (142\'s admin, Plan of 149) taps that line on his bell — 149\'s Admin → Users, Mako ringed in "From other squadrons"', async () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: Kestrel gives Mako Plan of 149').toBeNull()
    const n = NOTICES.find(x => String(x.to) === PID.hunter && (x.what?.[0] as any)?.k === 'sqplan' && (x.what?.[0] as any)?.who === PID.mako)
    expect(n, 'the premise: the squadron\'s line on Hunter\'s bell').toBeTruthy()
    await K.app('hunter')
    await K.press(K.$('#notifyBell'), 'the bell')
    await K.press(K.tid(`bell-line-${n!.id}`), 'the line')
    const ringed = [...document.querySelectorAll<HTMLElement>('#page-admin .acc-row.acc-ring')]
    expect([UNIT, ringed.map(r => r.dataset.person), ringed.map(r => !!r.closest('[data-testid="acc-others"]'))]).toEqual(['u149', [PID.mako], [true]])
  })
})

describe('the landing (R9; D2730 Q4; s2-34; D3005, D3007)', () => {
  it('a landing on Hunter (Plan of 149) rings him in the block', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.ring(PID.hunter)
    expect(p.ringed()).toEqual([`block:${PID.hunter}`])
  })
  it('a landing on Ranger (View of 149) opens "View only" and rings him there', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.ring(PID.ranger)
    expect([p.ringed(), p.viewBtn()!.getAttribute('aria-expanded')]).toEqual([[`viewonly:${PID.ranger}`], 'true'])
  })
  it('the block and "View only" both folded by his taps first: both opened, Ranger ringed in sight; cleared of the ring, they stay open — written to his no-search choices (A4, O4)', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.viewBtn()); await p.press(p.viewBtn())
    await p.press(p.head())
    expect(p.head()!.getAttribute('aria-expanded'), 'the premise: the block folded').toBe('false')
    await p.ring(PID.ranger)
    expect([p.ringed(), p.head()!.getAttribute('aria-expanded'), p.viewBtn()!.getAttribute('aria-expanded')]).toEqual([[`viewonly:${PID.ranger}`], 'true', 'true'])
  })
  it('with a search and a "Plans 149" tick hiding him: both let go (D3005, D3007), Ranger ringed in "View only"', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('zzqq')
    await p.tick('role:plans')
    await p.ring(PID.ranger)
    expect([p.ringed(), (p.$('#accFind') as HTMLInputElement).value, p.$('#accFilter')!.textContent!.trim()]).toEqual([[`viewonly:${PID.ranger}`], '', 'Filter'])
  })
})

/* S2'S STEP U5, PASS B2 — SHOWN ONCE WHILE SEARCHING (his D2652 N13 d; the brief's R6) AND HIS D3084 (his question 59,
   answer A): while a search is typed, a man of another squadron holding a right in the page's squadron stands in "From
   other squadrons" alone — his home fold's matching rows leave him out, so that fold hides where he was its only match;
   and a row of his opened under his squadron's fold follows him into the block while the search is typed, what he picked
   and has not saved still there, and is open again under his squadron's fold once it is cleared. The search is his own
   act: no note, nothing closed, the pick kept, the row counted by the guard throughout. Search strings checked against
   every callsign, sign-in and request on 142, 149 and 150 (no request is made): "hun" is Hunter (142's admin) alone; "nt"
   Hunter, Trident and Saint (142's own) alone; "rang" Ranger (142's member) alone. Drawn: q59-rec-*, q59-rec2-* (the
   opened row in "From other squadrons", wearing the grey squadron number). Each seen failing first on the page as Pass
   B1 left it, except where named "pin:". */
describe('Pass B2 — shown once while searching (D2652 N13 d; R6)', () => {
  it('Kestrel (149\'s admin) types "hun": Hunter (142\'s admin, Plan of 149) in the block alone — no "▸ 142" on the page, no row of his under any fold', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('hun')
    expect([p.named(), p.$('[data-testid="acc-folds"] [data-fold="u142"]'), p.$$('[data-testid="acc-folds"] .acc-row').map(r => r.dataset.person)])
      .toEqual([[PID.hunter], null, []])
  })
  it('"nt": "▾ 142" drawn open on Saint and Trident (142\'s own) alone; Hunter in the block alone', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('nt')
    const under = p.$$('[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row').map(r => r.dataset.person)
    expect([p.named(), under.includes(PID.hunter), under.length]).toEqual([[PID.hunter], false, 2])
  })
  it('"rang": "View only" open on Ranger (142\'s member) alone, no "▸ 142"; cleared — "View only" closed again and "▸ 142" folded, as he left them', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.find('rang')
    expect([p.viewRows(), p.viewBtn()!.getAttribute('aria-expanded'), p.$('[data-testid="acc-folds"] [data-fold="u142"]')]).toEqual([[PID.ranger], 'true', null])
    await p.find('')
    expect([p.viewBtn()!.getAttribute('aria-expanded'), p.$('[data-testid="acc-folds"] [data-fold="u142"]')!.getAttribute('aria-expanded')]).toEqual(['false', 'false'])
  })
})

describe('Pass B2 — his D3084: a row opened under his squadron\'s fold follows him into "From other squadrons" while searching', () => {
  /* Kestrel opens "▸ 142", presses Hunter's row there and picks a line he does not save (the premise checked) */
  async function openUnder142(who: 'hunter' | 'ranger', line: 'none' | 'view' | 'plan') {
    signInAs('kestrel')
    const p = panel()
    await p.fold('u142')
    await p.press(p.rowIn('u142', PID[who])!.querySelector('.acc-tap'))
    await p.press(p.$(`.acc-edit[data-short="1"] [data-line="${line}"]`))
    expect([p.$('.acc-edit[data-short="1"]')?.getAttribute('data-unsaved'), !!p.rowIn('u142', PID[who])?.querySelector('.acc-edit')], 'the premise: open under 142, picked, not saved').toEqual(['true', true])
    vi.mocked(HOOKS.toast).mockClear()
    return p
  }
  it('Hunter (142\'s admin, Plan of 149) opened under "▾ 142", View picked; "hun" typed — his row open in the block with his grey "142", View still picked, counted, no note; cleared — open again under "▾ 142", View still picked, his block row closed', async () => {
    const p = await openUnder142('hunter', 'view')
    await p.find('hun')
    expect({ inBlock: !!p.inBlock(PID.hunter)?.querySelector('.acc-edit'), num: p.num(p.inBlock(PID.hunter)), edits: p.$$('.acc-edit').length, fold142: p.$('[data-testid="acc-folds"] [data-fold="u142"]'), picked: p.picked(), counted: workOn('userrow'), note: notes('Hunter') })
      .toEqual({ inBlock: true, num: '142', edits: 1, fold142: null, picked: 'view', counted: true, note: 0 })
    await p.find('')
    expect({ under142: !!p.rowIn('u142', PID.hunter)?.querySelector('.acc-edit'), inBlock: !!p.inBlock(PID.hunter)?.querySelector('.acc-edit'), edits: p.$$('.acc-edit').length, picked: p.picked(), counted: workOn('userrow'), note: notes('Hunter'), held: levelIn(ACCT.hunter, 'u149', todayIso()) })
      .toEqual({ under142: true, inBlock: false, edits: 1, picked: 'view', counted: true, note: 0, held: 'admin' })
  })
  it('the same with "nt" — "▾ 142" still drawn on Saint and Trident: his open row in the block, not under 142', async () => {
    const p = await openUnder142('hunter', 'view')
    await p.find('nt')
    expect([!!p.inBlock(PID.hunter)?.querySelector('.acc-edit'), !!p.rowIn('u142', PID.hunter), p.$$('[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row').length, p.picked()])
      .toEqual([true, false, 2, 'view'])
  })
  it('Ranger (142\'s member, View of 149) opened under "▾ 142", None picked; "rang" typed — his row open in "View only", the block and "View only" open on it, None kept; cleared — open again under "▾ 142", "View only" closed as he left it', async () => {
    const p = await openUnder142('ranger', 'none')
    await p.find('rang')
    expect({ inView: !!p.inView(PID.ranger)?.querySelector('.acc-edit'), num: p.num(p.inView(PID.ranger)), view: p.viewBtn()!.getAttribute('aria-expanded'), block: p.head()!.getAttribute('aria-expanded'), picked: p.picked(), counted: workOn('userrow'), note: notes('Ranger') })
      .toEqual({ inView: true, num: '142', view: 'true', block: 'true', picked: 'none', counted: true, note: 0 })
    await p.find('')
    expect({ under142: !!p.rowIn('u142', PID.ranger)?.querySelector('.acc-edit'), view: p.viewBtn()!.getAttribute('aria-expanded'), picked: p.picked(), note: notes('Ranger') })
      .toEqual({ under142: true, view: 'false', picked: 'none', note: 0 })
  })
  it('followed into the block, his Save there gives what he picked — the search was his own act, not a change under him: View written, no note', async () => {
    const p = await openUnder142('hunter', 'view')
    await p.find('hun')
    expect(p.inBlock(PID.hunter)?.querySelector('#accEdSave'), 'the premise: his Save is in the block').toBeTruthy()
    await p.press(p.$('#accEdSave'))
    reload()
    expect({ held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }).toEqual({ held: 'view', note: 0 })
  })
  it('followed into the block, his Plan taken unseen by Saber (master admin): Save — refused, nothing written, the note (R8a holds on the followed row)', async () => {
    const p = await openUnder142('hunter', 'view')
    await p.find('hun')
    expect(p.inBlock(PID.hunter)?.querySelector('#accEdSave'), 'the premise: his Save is in the block').toBeTruthy()
    expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } }))).toBeNull(); reload()
    await p.press(p.$('#accEdSave'))
    reload()
    expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') }).toEqual({ open: false, held: null, note: 1 })
  })
  it('followed into the block, the block\'s heading pressed over it — closed as its Cancel does (E9h): nothing saved, no note, not counted; cleared — not back under 142', async () => {
    const p = await openUnder142('hunter', 'view')
    await p.find('hun')
    await p.press(p.head())
    reload()
    expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter'), counted: workOn('userrow') }).toEqual({ open: false, held: 'admin', note: 0, counted: false })
    await p.find('')
    expect(p.$('.acc-edit')).toBeNull()
  })
  it('followed into the block, the keys on Cancel, Escape: closed as its Cancel does, the keys on his row in the block where he was working, nothing saved, no note; cleared — no row open, "▾ 142" open as his tap left it', async () => {
    const p = await openUnder142('hunter', 'view')
    await p.find('hun')
    p.inBlock(PID.hunter)!.querySelector<HTMLElement>('#accEdCancel')!.focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    reload()
    expect({ open: !!p.$('.acc-edit'), keys: document.activeElement === p.inBlock(PID.hunter)!.querySelector('.acc-tap'), held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter'), counted: workOn('userrow') })
      .toEqual({ open: false, keys: true, held: 'admin', note: 0, counted: false })
    await p.find('')
    expect([p.$('.acc-edit'), p.$('[data-testid="acc-folds"] [data-fold="u142"]')!.getAttribute('aria-expanded')]).toEqual([null, 'true'])
  })
  it('pin: opened in the block itself, "hun" typed — the row stays open in the block, the pick kept; cleared — still in the block', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
    await p.find('hun')
    expect([!!p.inBlock(PID.hunter)?.querySelector('.acc-edit'), p.picked()]).toEqual([true, 'view'])
    await p.find('')
    expect([!!p.inBlock(PID.hunter)?.querySelector('.acc-edit'), p.picked()]).toEqual([true, 'view'])
  })
})

/* ONE GAP FOR THE PAGE'S FIRST LINE, WHICHEVER LINE IT IS (his D3004, D3006; the brief's R7, O6; Pass 0's item 28; the
   orchestrator's read of B1, 1 Dec 26, for the Archived fold): the page's own style sheets put into the test's page, as
   msq-s2-u3-page's round 1 B does — jsdom reads each rule's margin, never the drawn gap (the margins meet: 18 takes the
   top row's own 12 into it). The drawn gap is e2e/users-fit.spec.ts's, desktop and phone. Each search string is checked
   by the test's own premise — the rows the page draws are exactly the man meant. People first, the block first: seen
   failing first on the page as Pass A left it; the Archived fold first: seen failing first on B1's first build. */
describe('the first line under the top row — 18, whichever it is (D3004, D3006)', () => {
  const sheet = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8')
  async function first(setup: () => void, q: string) {
    const style = document.createElement('style')
    style.textContent = sheet('./scheduler/15-admin-help.css') + sheet('./postout.css')
    document.head.appendChild(style)
    signInAs('kestrel')
    setup()
    const page = render(<div id="page-admin"><Live /></div>)
    const $ = (sel: string) => page.container.querySelector(sel) as HTMLElement | null
    if (q) await act(async () => { fireEvent.change($('#accFind')!, { target: { value: q } }) })
    const rows = [...page.container.querySelectorAll<HTMLElement>('.acc-row')].map(r => r.dataset.person)
    const under = $('.od-top')!.nextElementSibling as HTMLElement
    return { $, rows, under, margin: (el: HTMLElement | null) => getComputedStyle(el!).marginTop, done: () => style.remove() }
  }
  it('Kestrel types "osprey": "People · 10" first, 18 above it', async () => {
    const f = await first(() => {}, 'osprey')
    try {
      expect(f.rows, 'the premise: Osprey (149\'s member) alone').toEqual([PID.osprey])
      expect(f.under.className).toBe('od-head')
      expect(f.margin(f.under)).toBe('18px')
    } finally { f.done() }
  })
  it('Kestrel types "hun": "From other squadrons" first — People\'s list empty, drawn as nothing — 18 above it', async () => {
    const f = await first(() => {}, 'hun')
    try {
      expect([...new Set(f.rows)], 'the premise: Hunter (142\'s admin, Plan of 149) alone, in the block (shown once while searching since U5 B2 — R6)').toEqual([PID.hunter])
      expect([f.under.getAttribute('data-testid'), f.under.childElementCount]).toEqual(['acc-groups', 0])
      expect(f.under.nextElementSibling!.id).toBe('accOthers')
      expect(f.margin(f.$('#accOthers'))).toBe('18px')
    } finally { f.done() }
  })
  it('Osprey archived; Kestrel types "osprey": "▾ Archived · 1" first — People\'s list empty, drawn as nothing — 18 above it', async () => {
    const f = await first(() => { expect(archivePerson(PID.osprey).bad, 'Osprey archived').toBeNull(); reload() }, 'osprey')
    try {
      expect(f.rows, 'the premise: Osprey alone, in the Archived fold').toEqual([PID.osprey])
      expect(!!f.$(`#accArchList .acc-row[data-person="${PID.osprey}"]`)).toBe(true)
      expect([f.under.getAttribute('data-testid'), f.under.childElementCount]).toEqual(['acc-groups', 0])
      expect(f.under.nextElementSibling!.id).toBe('accArchived')
      expect(f.margin(f.$('#accArchived'))).toBe('18px')
    } finally { f.done() }
  })
  /* (U5's Pass C — the two groups: Raven (149's WSO) posted out overseas from 4 Jan, "rav" his alone; Heron (149's WSO)
     archived and restored with a post-in of 14 Dec, "heron" his alone — seen failing first on the page as Pass B2 left it,
     neither group drawn) */
  it('Raven posted out; Kestrel types "rav": "▾ Outgoing · 1" first — People\'s list empty, drawn as nothing — 18 above it (U5 C)', async () => {
    const f = await first(() => { expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven out from 4 Jan').toBe(true); reload() }, 'rav')
    try {
      expect(f.rows, 'the premise: Raven alone, under Outgoing').toEqual(['rav9'])
      expect([f.under.getAttribute('data-testid'), f.under.childElementCount]).toEqual(['acc-groups', 0])
      expect(f.under.nextElementSibling!.getAttribute('data-testid')).toBe('acc-outgoing')
      expect(f.margin(f.$('[data-testid="acc-outgoing"]'))).toBe('18px')
    } finally { f.done() }
  })
  it('Heron restored with a post-in ahead; Kestrel types "heron": "▾ Incoming · 1" first — 18 above it (U5 C)', async () => {
    const f = await first(() => {
      expect(archivePerson('her9').bad, 'setup: Heron archived').toBeNull()
      expect(restoreArchivedPerson('her9', '2026-12-14'), 'setup: Heron restored, post-in 14 Dec').toBe(true); reload()
    }, 'heron')
    try {
      expect(f.rows, 'the premise: Heron alone, under Incoming').toEqual(['her9'])
      expect(f.under.nextElementSibling!.getAttribute('data-testid')).toBe('acc-incoming')
      expect(f.margin(f.$('[data-testid="acc-incoming"]'))).toBe('18px')
    } finally { f.done() }
  })
  /* (U5 fix round 1 — walkers E and P: a search matching only another squadron's man who holds nothing of 149 puts his
     squadron's heading first; it stood at the fold's own 12. Seen failing first: 12px) */
  it('Kestrel types "outlaw": "▾ 142" first — People\'s list empty, drawn as nothing, no block, no rule — 18 above it (U5 fix round 1)', async () => {
    const f = await first(() => {}, 'outlaw')
    try {
      expect(f.rows.length, 'the premise: a match').toBeGreaterThan(0)
      expect(f.rows.every(pid => !!f.$(`[data-testid="acc-folds"] .acc-list[data-unit="u142"] .acc-row[data-person="${pid}"]`)), 'the premise: every match under "▾ 142" alone').toBe(true)
      expect([f.under.getAttribute('data-testid'), f.under.childElementCount]).toEqual(['acc-groups', 0])
      expect(f.under.nextElementSibling!.getAttribute('data-testid')).toBe('acc-folds')
      const fold = f.$('[data-testid="acc-folds"] > .od-arch')
      expect(fold!.querySelector('[data-fold]')!.getAttribute('data-fold')).toBe('u142')
      expect(f.margin(fold)).toBe('18px')
    } finally { f.done() }
  })
  it('pin: no search — the squadron headings under rule B keep their own 12', async () => {
    const f = await first(() => {}, '')
    try {
      expect(f.$('[data-testid="acc-folds"]')!.previousElementSibling!.tagName).toBe('HR')
      expect(f.margin(f.$('[data-testid="acc-folds"] > .od-arch'))).toBe('12px')
    } finally { f.done() }
  })
  it('pin: Osprey archived, no search — "Waiting for access" and People above it, the Archived fold under People\'s list keeps its own 12', async () => {
    const f = await first(() => { expect(archivePerson(PID.osprey).bad, 'Osprey archived').toBeNull(); reload() }, '')
    try {
      expect(f.under.id).toBe('accWaitHead')
      expect(f.$('[data-testid="acc-groups"]')!.childElementCount).toBeGreaterThan(0)
      expect(f.margin(f.$('#accArchived'))).toBe('12px')
    } finally { f.done() }
  })
})

/* S2'S STEP U5, PASS C — OUTGOING AND INCOMING ON THE PAGE, AND HIS D3081 (one place — 1 Dec 26, on card 58): a man of the
   squadron's own with a posting out still to come stands ONLY under "Outgoing" until his date, a man with a post-in still
   to come ONLY under "Incoming" — never on People as well, never in neither; his row there is his full People row (sign-in
   or "no sign-in", both dots, the role badge, the amber tag, "you") and opens as People's opens, every control kept (the
   orchestrator's C2; D2730 Q6 for Outgoing, his D3082 for Incoming); his own row opens nowhere. People's count leaves him
   out, the groups count him; "Showing n of m" counts People alone (D8; drawn q60-rec1). By date, soonest first, A to Z
   within a date (D3083; Pass A's model). Each group a container of its own (`acc-outgoing`, `acc-incoming` — Pass 0's
   D3), its heading the block's own piece (`data-group`, never `data-fold` — D4), open at first (D2650); a tick that
   empties one, no search: its heading, its whole count and "Nobody matches." in a class of its own (D3085, q60-rec1); a
   heading he folded opens on a match while searching and folds again on clearing (D3086, q61-rec1). The day a posting
   lands (R4, R8): past midnight the posting pass runs on the store's next notify, and at the page's next draw the man
   leaves his group — back to People (none, SANS, a post-in come), to Archived (overseas), gone (Delete); the heading goes
   with its last man; his open row follows him to People, or closes with the note where his judgement changed (archived);
   a press on a screen still showing the old place, nothing redrawn, is refused with the note — the one rule.
   Postings through the app's own doors (leavewar/sync.ts postOut; Archive, then Restore with a later post-in), as Kestrel
   (149's admin). The far dates are the drawings' (q57-rec1: Raven overseas 4 Jan, Shrike SANS 11 Jan, Merlin Delete 18
   Jan, Heron restored 14 Dec); a test that passes a day posts from tomorrow, 16 Jul 26 (pastMidnight moves one day only).
   Search strings checked against every callsign, sign-in and request on 142, 149 and 150 (no request is made): "rav" is
   Raven alone, "heron" Heron alone, "us9" Osprey's sign-in alone, "zzqq" nobody. Each seen failing first on the page as
   Pass B2 left it, except where named "pin:". */
const OUT = '[data-testid="acc-outgoing"]', INC = '[data-testid="acc-incoming"]'
const csOf = (pid: string) => String((PEOPLE as any)[pid]?.cs)
/* the drawing q57-rec1's three going and one coming, through the doors, as Kestrel */
function q57() {
  signInAs('kestrel')
  expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven (149\'s WSO) out overseas from 4 Jan').toBe(true)
  expect(postOut('shr9', '2027-01-11', 'sans'), 'setup: Shrike out to SANS from 11 Jan').toBe(true)
  expect(postOut('mer9', '2027-01-18', 'delete'), 'setup: Merlin out, Delete, from 18 Jan').toBe(true)
  expect(archivePerson('her9').bad, 'setup: Heron archived').toBeNull()
  expect(restoreArchivedPerson('her9', '2026-12-14'), 'setup: Heron restored with a post-in of 14 Dec').toBe(true)
  reload(); signInAs('kestrel'); notify()
}
/* Osprey (149's member, sign-in us9) posted out — a man with a sign-in under Outgoing. By default SANS: it keeps him on
   People past its date, as "no outcome" did until his D3164 (3 Dec 26) refused a posting with none */
function ospreyOut(from: string, outcome: 'overseas' | 'sans' | 'delete' = 'sans') {
  signInAs('kestrel')
  expect(postOut(PID.osprey, from, outcome), `setup: Kestrel posts Osprey (149's member) out from ${from}`).toBe(true)
  reload(); signInAs('kestrel'); notify()
}
function groups(p: ReturnType<typeof panel>) {
  const head = (g: string) => p.$(`[data-group="${g}"]`)
  const rows = (sel: string) => p.$$(`${sel} .acc-row`).map(r => r.dataset.person!)
  const rowIn = (sel: string, pid: string) => p.$(`${sel} .acc-row[data-person="${pid}"]`)
  const tap = async (sel: string, pid: string) => p.press(rowIn(sel, pid)!.querySelector('.acc-tap'))
  const peopleHead = () => p.$('.od-head .adm-sub')?.textContent ?? null
  return { head, rows, rowIn, tap, peopleHead }
}

describe('Pass C — his D3081: one place (q57-rec1; C1, C2; D3083)', () => {
  it('Kestrel (149\'s admin) on 149: "People · 6" — Condor, Falcon, Gannet, Harrier, Kestrel, Osprey; "▾ Outgoing · 3" — Raven, Shrike, Merlin, by date; "▾ Incoming · 1" — Heron; none of the four on People', async () => {
    q57()
    const p = panel(), g = groups(p)
    expect([g.peopleHead(), p.people().map(csOf)]).toEqual(['People · 6', ['Condor', 'Falcon', 'Gannet', 'Harrier', 'Kestrel', 'Osprey']])
    expect([g.head('outgoing')!.textContent, g.rows(OUT).map(csOf)]).toEqual(['▾ Outgoing · 3', ['Raven', 'Shrike', 'Merlin']])
    expect([g.head('incoming')!.textContent, g.rows(INC).map(csOf)]).toEqual(['▾ Incoming · 1', ['Heron']])
  })
  it('each group a container of its own, outside People\'s, the block\'s and the folds\'; its heading a button in the page\'s heading look, open, `data-group`, never `data-fold`; no column heads inside (D3, D4; s2-23)', async () => {
    q57()
    const p = panel(), g = groups(p)
    for (const [sel, key] of [[OUT, 'outgoing'], [INC, 'incoming']] as const) {
      const box = p.$(sel)!
      expect([!!box, !!box.closest('[data-testid="acc-groups"]'), !!box.closest('[data-testid="acc-folds"]'), !!box.closest(BLOCK)]).toEqual([true, false, false, false])
      const h = g.head(key)!
      expect([h.tagName, h.closest('h4')?.classList.contains('adm-sub'), h.getAttribute('aria-expanded'), h.hasAttribute('data-fold'), !!h.closest(sel)]).toEqual(['BUTTON', true, 'true', false, true])
      expect([box.querySelectorAll('[data-fold]').length, box.querySelectorAll('.od-cols').length]).toEqual([0, 0])
    }
  })
  it('his row there is his full People row (C2): Raven — "no sign-in", both dots, his amber tag "posting out 4 Jan · Overseas Sqn", no grey squadron number; Heron — "posting in 14 Dec"', async () => {
    q57()
    const p = panel(), g = groups(p)
    const raven = g.rowIn(OUT, 'rav9')!
    expect([raven.querySelector('.acc-sub b'), raven.querySelector('.acc-sub')!.textContent!.startsWith('no sign-in'), raven.querySelectorAll('.od-c').length, raven.querySelector('.od-po')?.textContent, raven.querySelector('.acc-sqn')])
      .toEqual([null, true, 2, 'posting out 4 Jan · Overseas Sqn', null])
    expect(g.rowIn(INC, 'her9')!.querySelector('.od-po')?.textContent).toBe('posting in 14 Dec')
  })
  it('a man with a sign-in: Osprey (149\'s member) posted out — his sign-in "us9", both dots, his "Member" badge and his tag, under Outgoing alone (C2)', async () => {
    ospreyOut('2027-01-11', 'sans')
    const p = panel(), g = groups(p)
    const o = g.rowIn(OUT, PID.osprey)!
    expect([o.querySelector('.acc-sub b')?.textContent, o.querySelectorAll('.od-c').length, o.querySelector('.od-rc .ub')?.textContent, o.querySelector('.od-po')?.textContent, p.people().includes(PID.osprey)])
      .toEqual(['us9', 2, 'Member', 'posting out 11 Jan · SANS', false])
  })
  it('a man added through "+ Add a person" with a post-in ahead (Nova, 1 Aug) stands under "▾ Incoming · 1" alone, wearing "posting in 1 Aug" (V34; O9)', async () => {
    signInAs('kestrel')
    expect(addRosterPerson({ cs: 'Nova', ini: 'NV', seat: 'RCP', cat: 'C' }, '2026-08-01'), 'setup: Kestrel adds Nova, post-in 1 Aug').toBeNull()
    reload(); signInAs('kestrel'); notify()
    const nova = Object.keys(PEOPLE).find(k => (PEOPLE as any)[k].cs === 'Nova')!
    const p = panel(), g = groups(p)
    expect([g.head('incoming')!.textContent, g.rows(INC), g.rowIn(INC, nova)!.querySelector('.od-po')?.textContent, p.people().includes(nova)])
      .toEqual(['▾ Incoming · 1', [nova], 'posting in 1 Aug', false])
  })
  it('Kestrel posting himself out: his own row under Outgoing wears "you", its button disabled, and a press opens nothing (the People & accounts line — D322, D310, D2634)', async () => {
    signInAs('kestrel')
    expect(postOut(PID.kestrel, '2027-01-18', 'overseas'), 'setup: Kestrel posts himself out from 18 Jan').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    const k = g.rowIn(OUT, PID.kestrel)!
    expect([!!k.querySelector('.acc-tag.you'), k.querySelector<HTMLButtonElement>('.acc-tap')!.disabled, p.people().includes(PID.kestrel)]).toEqual([true, true, false])
    await g.tap(OUT, PID.kestrel)
    expect(p.$('.acc-edit')).toBeNull()
  })
})

describe('Pass C — V31: the order with the two groups (R1; D2650)', () => {
  it('Kestrel on 149, Gannet archived: the top row, Waiting, rule A, People, Archived, Outgoing, Incoming, the block and its "View only", rule B, 142, 150', async () => {
    q57()
    expect(archivePerson('gan9').bad, 'setup: Gannet archived').toBeNull(); reload(); notify()
    const p = panel()
    const parts = p.$$('#accTop, #accWaitHead, hr.adm-sep, .od-head, #accArchived, [data-group], [data-fold], #accNoMatch')
      .map(e => e.id === 'accTop' ? 'top' : e.id === 'accWaitHead' ? 'waiting' : e.matches('hr') ? 'rule' : e.matches('.od-head') ? 'people'
        : e.id === 'accArchived' ? 'archived' : e.id === 'accNoMatch' ? 'nobody' : e.dataset.group ? `group:${e.dataset.group}` : `fold:${e.dataset.fold}`)
    expect(parts).toEqual(['top', 'waiting', 'rule', 'people', 'archived', 'group:outgoing', 'group:incoming', 'group:others', 'group:viewonly', 'rule', 'fold:u142', `fold:${third.u150}`])
  })
  it('pin: an empty group is not on the page, heading and all (D2652 N13 e; s2-09): nobody posting — no Outgoing, no Incoming', async () => {
    signInAs('kestrel')
    const p = panel()
    expect([p.$(OUT), p.$(INC), p.$('[data-group="outgoing"]'), p.$('[data-group="incoming"]')]).toEqual([null, null, null, null])
  })
})

describe('Pass C — the folds (R7, V32; D2650; his D3086; D2654 E9h)', () => {
  for (const [sel, key, words, who] of [[OUT, 'outgoing', 'Outgoing · 3', 'rav9'], [INC, 'incoming', 'Incoming · 1', 'her9']] as const) {
    it(`"${words}" open at first; pressed — "▸ ${words}", its count kept, nothing under it; pressed again — back`, async () => {
      q57()
      const p = panel(), g = groups(p)
      await p.press(g.head(key))
      expect([g.head(key)!.textContent, g.head(key)!.getAttribute('aria-expanded'), g.rows(sel)]).toEqual([`▸ ${words}`, 'false', []])
      await p.press(g.head(key))
      expect([g.head(key)!.getAttribute('aria-expanded'), g.rows(sel).includes(who)]).toEqual(['true', true])
    })
  }
  it('his D3086 (q61-rec1): "▾ Outgoing" folded by his press, then "rav" — open on Raven, the first and only thing under the top row; cleared — folded again, as he left it', async () => {
    q57()
    const p = panel(), g = groups(p)
    await p.press(g.head('outgoing'))
    await p.find('rav')
    const shown = p.$$('#accTop ~ *').filter(e => e.childElementCount > 0 || e.textContent).map(e => e.getAttribute('data-testid') ?? e.id ?? e.className)
    expect([g.head('outgoing')!.textContent, g.rows(OUT), shown]).toEqual(['▾ Outgoing · 3', ['rav9'], ['acc-outgoing']])
    await p.find('')
    expect([g.head('outgoing')!.getAttribute('aria-expanded'), g.rows(OUT)]).toEqual(['false', []])
  })
  it('his D3085 (q60-rec1): Raven and Shrike (WSOs) posted out, Pilots ticked — "People · 8", "Showing 5 of 8"; "▾ Outgoing · 2" with "Nobody matches." under it in a class of its own, never a second #accNoMatch', async () => {
    signInAs('kestrel')
    expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven out from 4 Jan').toBe(true)
    expect(postOut('shr9', '2027-01-11', 'sans'), 'setup: Shrike out from 11 Jan').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    await p.tick('seat:Pilots')
    expect([p.$('#accFilter')!.textContent!.trim(), g.peopleHead(), p.$('#accShowing')?.textContent?.includes('Showing 5 of 8'), p.people().map(csOf)])
      .toEqual(['Filter · 1', 'People · 8', true, ['Condor', 'Harrier', 'Kestrel', 'Merlin', 'Osprey']])
    expect([g.head('outgoing')!.textContent, p.$(`${OUT} .od-gnomatch`)?.textContent, p.$$(`${OUT} #accNoMatch`).length, g.rows(OUT), p.$(INC)])
      .toEqual(['▾ Outgoing · 2', 'Nobody matches.', 0, [], null])
  })
  it('E9h: Osprey\'s row opened under Outgoing, his sign-in changed, the heading pressed — the row closes as its Cancel does: nothing saved, no note, not counted', async () => {
    ospreyOut('2027-01-11', 'sans')
    const p = panel(), g = groups(p)
    await g.tap(OUT, PID.osprey)
    await act(async () => { fireEvent.change(p.$(`${OUT} #accEdName`)!, { target: { value: 'osp9x' } }) })
    expect(workOn('userrow'), 'the premise: counted').toBe(true)
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(g.head('outgoing'))
    reload()
    expect({ open: !!p.$('.acc-edit'), name: accountOfPid(PID.osprey)?.name, note: notes('Osprey'), counted: workOn('userrow'), folded: g.head('outgoing')!.getAttribute('aria-expanded') })
      .toEqual({ open: false, name: 'us9', note: 0, counted: false, folded: 'false' })
  })
  it('E9h under Incoming: Osprey archived and restored with a post-in ahead, his row opened there, his sign-in changed, the heading pressed — closed as its Cancel does', async () => {
    signInAs('kestrel')
    expect(archivePerson(PID.osprey).bad, 'setup: Osprey archived').toBeNull()
    expect(restoreArchivedPerson(PID.osprey, '2026-12-14'), 'setup: Osprey restored, post-in 14 Dec').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    await g.tap(INC, PID.osprey)
    await act(async () => { fireEvent.change(p.$(`${INC} #accEdName`)!, { target: { value: 'osp9x' } }) })
    expect(workOn('userrow'), 'the premise: counted').toBe(true)
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(g.head('incoming'))
    reload()
    expect({ open: !!p.$('.acc-edit'), name: accountOfPid(PID.osprey)?.name, note: notes('Osprey'), counted: workOn('userrow') })
      .toEqual({ open: false, name: 'us9', note: 0, counted: false })
  })
})

describe('Pass C — a press opens his full row there (D2730 Q6; his D3082; C2; R8)', () => {
  /* the buttons and boxes of an opened whole row, by what a person reads on them */
  const controls = (ed: HTMLElement | null) => ed ? [...ed.querySelectorAll<HTMLElement>('button, input, select')].map(e => e.id || e.textContent?.trim() || e.tagName) : null
  it('Raven\'s row under Outgoing pressed: his whole row opens there — the controls a People row\'s opening shows for a man with no sign-in (Gannet\'s, opened on People)', async () => {
    q57()
    const p = panel(), g = groups(p)
    await g.tap('[data-testid="acc-groups"]', 'gan9')
    const onPeople = controls(p.$('.acc-edit'))
    await g.tap(OUT, 'rav9')
    const ed = g.rowIn(OUT, 'rav9')!.querySelector<HTMLElement>('.acc-edit')
    expect([!!ed, ed?.getAttribute('data-short'), p.$$('.acc-edit').length]).toEqual([true, null, 1])
    expect(controls(ed)).toEqual(onPeople)
  })
  it('Heron\'s row under Incoming pressed: his whole row opens there (his D3082)', async () => {
    q57()
    const p = panel(), g = groups(p)
    await g.tap(INC, 'her9')
    const ed = g.rowIn(INC, 'her9')!.querySelector<HTMLElement>('.acc-edit')
    expect([!!ed, ed?.getAttribute('data-short'), p.$$('.acc-edit').length]).toEqual([true, null, 1])
  })
  it('one opened row a page: Gannet open on People, then Raven pressed under Outgoing — People\'s closes; Heron pressed under Incoming — Outgoing\'s closes; pressed again — closed', async () => {
    q57()
    const p = panel(), g = groups(p)
    await g.tap('[data-testid="acc-groups"]', 'gan9')
    await g.tap(OUT, 'rav9')
    expect([p.$$('.acc-edit').length, !!g.rowIn(OUT, 'rav9')!.querySelector('.acc-edit')]).toEqual([1, true])
    await g.tap(INC, 'her9')
    expect([p.$$('.acc-edit').length, !!g.rowIn(INC, 'her9')!.querySelector('.acc-edit')]).toEqual([1, true])
    await g.tap(INC, 'her9')
    expect(p.$('.acc-edit')).toBeNull()
  })
  it('a regrouping by no act on this page: Gannet\'s row open on People, a posting out set for him (the Leave War\'s door), the page redrawn — his row open under Outgoing, People without him, no note (R8)', async () => {
    signInAs('kestrel')
    const p = panel(), g = groups(p)
    await g.tap('[data-testid="acc-groups"]', 'gan9')
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { expect(postOut('gan9', '2027-01-04', 'sans'), 'Gannet posted out from 4 Jan').toBe(true); reload(); notify() })
    expect({ out: !!g.rowIn(OUT, 'gan9')?.querySelector('.acc-edit'), people: p.people().includes('gan9'), edits: p.$$('.acc-edit').length, note: notes('Gannet') })
      .toEqual({ out: true, people: false, edits: 1, note: 0 })
  })
  it('Escape: Raven\'s row under Outgoing closed by Escape — the keys back on his row there', async () => {
    q57()
    const p = panel(), g = groups(p)
    await g.tap(OUT, 'rav9')
    p.$('#accEdCancel')!.focus()
    await act(async () => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }) })
    expect([p.$('.acc-edit'), document.activeElement]).toEqual([null, g.rowIn(OUT, 'rav9')!.querySelector('.acc-tap')])
  })
})

describe('Pass C — searching: a search finds him once, under his group (D3081 — D2730 Q7 set aside; R5)', () => {
  it('"rav": Raven under Outgoing alone — no People heading, no row of his on People; "heron": Heron under Incoming alone', async () => {
    q57()
    const p = panel(), g = groups(p)
    await p.find('rav')
    expect([g.rows(OUT), g.peopleHead(), p.people(), p.$(INC)]).toEqual([['rav9'], null, [], null])
    await p.find('heron')
    expect([g.rows(INC), g.peopleHead(), p.$(OUT)]).toEqual([['her9'], null, null])
  })
  it('his sign-in finds a leaving man of the page\'s own: Osprey posted out, "us9" — under Outgoing alone (R5)', async () => {
    ospreyOut('2027-01-11', 'sans')
    const p = panel(), g = groups(p)
    await p.find('us9')
    expect([g.rows(OUT), p.people()]).toEqual([[PID.osprey], []])
  })
  it('pin: "zzqq" — neither group, "Nobody matches." alone (the groups join `nobody`)', async () => {
    q57()
    const p = panel()
    await p.find('zzqq')
    expect([p.$(OUT), p.$(INC), p.$('#accNoMatch')?.textContent]).toEqual([null, null, 'Nobody matches.'])
  })
})

describe('Pass C — the ring and the landing find him there (R9; D2730 Q4)', () => {
  it('a landing on Raven rings him under Outgoing; with Outgoing folded by his tap first — opened for him, ringed in sight, and left open', async () => {
    q57()
    const p = panel(), g = groups(p)
    await p.press(g.head('outgoing'))
    await p.ring('rav9')
    expect([p.$$('.acc-row.acc-ring').map(r => `${r.closest(OUT) ? 'out' : 'elsewhere'}:${r.dataset.person}`), g.head('outgoing')!.getAttribute('aria-expanded')]).toEqual([['out:rav9'], 'true'])
  })
})

/* THE DAY A POSTING LANDS (R4, R8; V34; O9, O10, A5): each man posted from tomorrow, 16 Jul 26 — pastMidnight moves one
   day; the page left open (useVersion redraws it on the store's notify, as the app's own does) */
describe('Pass C — the day a posting lands, on a page already open (R4, R8; V34)', () => {
  const tomorrow = '2026-07-16'
  it('Harrier (none, stored — practice data), Raven (overseas), Merlin (Delete), Shrike (SANS) out from tomorrow, Heron coming tomorrow — past midnight: no Outgoing, no Incoming, heading and all; Harrier, Shrike and Heron on People, Heron\'s "posting in" gone; Raven archived; Merlin gone', async () => {
    signInAs('kestrel')
    /* (Harrier's is a posting STORED with no choice: no door makes one since his D3164; one already stored is practice
       data, D56, still read as before — past its date he stays on People — so it is written with the store) */
    expect(setPostOut('har9', tomorrow, 'none'), 'setup: Harrier\'s posting from tomorrow stored with no choice (practice data)').toBe(true)
    expect(postOut('rav9', tomorrow, 'overseas'), 'setup: Raven out overseas from tomorrow').toBe(true)
    expect(postOut('mer9', tomorrow, 'delete'), 'setup: Merlin out, Delete, from tomorrow').toBe(true)
    expect(postOut('shr9', tomorrow, 'sans'), 'setup: Shrike out to SANS from tomorrow').toBe(true)
    expect(archivePerson('her9').bad, 'setup: Heron archived').toBeNull()
    expect(restoreArchivedPerson('her9', tomorrow), 'setup: Heron restored, post-in tomorrow').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    expect([g.rows(OUT).map(csOf), g.rows(INC).map(csOf)], 'the premise: today').toEqual([['Harrier', 'Merlin', 'Raven', 'Shrike'], ['Heron']])
    await act(async () => { pastMidnight() })
    expect([p.$(OUT), p.$(INC), g.head('outgoing'), g.head('incoming')]).toEqual([null, null, null, null])
    const people = p.people().map(csOf)
    expect([['Harrier', 'Shrike', 'Heron'].every(c => people.includes(c)), people.includes('Raven'), people.includes('Merlin')]).toEqual([true, false, false])
    expect([g.rowIn('[data-testid="acc-groups"]', 'her9')!.querySelector('.od-po'), p.$('#accArchToggle')?.textContent]).toEqual([null, '▸ Archived · 1'])
  })
  it('Osprey (149\'s member) out from tomorrow, SANS (no outcome until D3164); his row open under Outgoing, his sign-in changed — past midnight his row is open on People, what was typed kept, counted, no note (R8)', async () => {
    ospreyOut(tomorrow)
    const p = panel(), g = groups(p)
    await g.tap(OUT, PID.osprey)
    await act(async () => { fireEvent.change(p.$(`${OUT} #accEdName`)!, { target: { value: 'osp9x' } }) })
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { pastMidnight() })
    const row = g.rowIn('[data-testid="acc-groups"]', PID.osprey)
    expect({ onPeople: !!row?.querySelector('.acc-edit'), typed: (p.$('#accEdName') as HTMLInputElement | null)?.value, out: p.$(OUT), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ onPeople: true, typed: 'osp9x', out: null, counted: true, note: 0 })
  })
  it('Raven out overseas from tomorrow, his row open under Outgoing — past midnight he is archived: the row closes with the note (s2-36), nothing written', async () => {
    signInAs('kestrel')
    expect(postOut('rav9', tomorrow, 'overseas'), 'setup: Raven out overseas from tomorrow').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    await g.tap(OUT, 'rav9')
    expect(g.rowIn(OUT, 'rav9')!.querySelector('.acc-edit'), 'the premise: open under Outgoing').not.toBeNull()
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { pastMidnight() })
    expect({ open: !!p.$('.acc-edit'), archived: !!(PEOPLE as any).rav9?.archived, note: notes('Raven') }).toEqual({ open: false, archived: true, note: 1 })
  })
  it('Merlin out from tomorrow, Delete, his row open under Outgoing — past midnight he is deleted: the row closes without a word (the judge\'s "gone" — the note\'s "Open it again." is untrue of a man who is gone)', async () => {
    signInAs('kestrel')
    expect(postOut('mer9', tomorrow, 'delete'), 'setup: Merlin out, Delete, from tomorrow').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    await g.tap(OUT, 'mer9')
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { pastMidnight() })
    expect({ open: !!p.$('.acc-edit'), deleted: !!(PEOPLE as any).mer9?.deleted, note: notes('Merlin'), counted: workOn('userrow') }).toEqual({ open: false, deleted: true, note: 0, counted: false })
  })
  it('Heron coming tomorrow, his row open under Incoming — past midnight his row is open on People, the heading gone with him, no note', async () => {
    signInAs('kestrel')
    expect(archivePerson('her9').bad, 'setup: Heron archived').toBeNull()
    expect(restoreArchivedPerson('her9', tomorrow), 'setup: Heron restored, post-in tomorrow').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    await g.tap(INC, 'her9')
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { pastMidnight() })
    expect({ onPeople: !!g.rowIn('[data-testid="acc-groups"]', 'her9')?.querySelector('.acc-edit'), inc: p.$(INC), note: notes('Heron') }).toEqual({ onPeople: true, inc: null, note: 0 })
  })
  it('a press on the screen still showing him under Outgoing, the day passed and nothing redrawn: Osprey\'s Save refused — nothing written, the note (R8; the one rule of a refused press)', async () => {
    ospreyOut(tomorrow)
    const p = panel(), g = groups(p)
    await g.tap(OUT, PID.osprey)
    await act(async () => { fireEvent.change(p.$(`${OUT} #accEdName`)!, { target: { value: 'osp9x' } }) })
    vi.mocked(HOOKS.toast).mockClear()
    /* (the day passes with no draw: the clock alone moved — the page has not heard the store, as before its next notify) */
    const d = new Date(); vi.setSystemTime(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1))
    await p.press(p.$('#accEdSave'))
    reload()
    expect({ open: !!p.$('.acc-edit'), name: accountOfPid(PID.osprey)?.name, note: notes('Osprey') }).toEqual({ open: false, name: 'us9', note: 1 })
  })
})

/* U5 FIX ROUND 1 — FAULT 2 (walker E's U31-7, reproduced by the host on both roads): a posting landing at midnight on a man
   of ANOTHER squadron whose row is open in "From other squadrons". Saber (master admin) posts Hunter (142's admin, Plan of
   149) out of 142 from tomorrow, Overseas Sqn; Kestrel (149's admin), on 149's page, opens Hunter's row in the block and
   picks View, unsaved; past midnight Hunter is archived (his Plan of 149 ended with him): the row closes with his D2730
   Q13 note — "Hunter’s row changed while it was open, so nothing was saved. Open it again." — as it does for the page's
   own man archived the same way (Raven, above). The page's `gone` is a delete only. A PIN, not a fix: it passed on the
   code as built — the walk's "no note" was its note reader's own fault (it watched a note box not yet made); the host
   re-ran the walk's scripts with a reader that polls, on the frozen build, and the note shows on both roads. */
describe('U5 fix round 1 — pin: a posting landing at midnight on another squadron\'s man with his row open (the contract\'s "The day a posting lands")', () => {
  const tomorrow = '2026-07-16'
  it('Hunter (142\'s admin, Plan of 149) out overseas from tomorrow, his row open in the block, View picked — past midnight he is archived: the row closes with the note, nothing written', async () => {
    signInAs('saber')
    expect(postOut(PID.hunter, tomorrow, 'overseas'), 'setup: Saber posts Hunter out overseas from tomorrow').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
    expect(p.picked(), 'the premise: View picked in the block').toBe('view')
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { pastMidnight() })
    expect({ open: !!p.$('.acc-edit'), archived: !!(PEOPLE as any)[PID.hunter]?.archived, viewGiven: levelIn(ACCT.hunter, 'u149', todayIso()) === 'view', note: notes('Hunter'), counted: workOn('userrow') })
      .toEqual({ open: false, archived: true, viewGiven: false, note: 1, counted: false })
  })
  /* the twin roads (pins: each judged by the same one rule — `changed` and on his screen says the note, `gone` is silent) */
  it('pin: Ranger (142\'s member, View of 149) out overseas from tomorrow, his row open in "View only", None picked — past midnight: closed with the note, nothing written', async () => {
    signInAs('saber')
    expect(postOut(PID.ranger, tomorrow, 'overseas'), 'setup: Saber posts Ranger out overseas from tomorrow').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel()
    await p.press(p.viewBtn())
    await p.press(p.inView(PID.ranger)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="none"]'))
    expect(p.picked(), 'the premise: None picked in "View only"').toBe('none')
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { pastMidnight() })
    expect({ open: !!p.$('.acc-edit'), archived: !!(PEOPLE as any)[PID.ranger]?.archived, note: notes('Ranger'), counted: workOn('userrow') })
      .toEqual({ open: false, archived: true, note: 1, counted: false })
  })
  it('pin: Hunter out from tomorrow, Delete, his row open in the block, View picked — past midnight he is deleted: closed without a word (the judge\'s "gone")', async () => {
    signInAs('saber')
    expect(postOut(PID.hunter, tomorrow, 'delete'), 'setup: Saber posts Hunter out, Delete, from tomorrow').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { pastMidnight() })
    expect({ open: !!p.$('.acc-edit'), deleted: !!(PEOPLE as any)[PID.hunter]?.deleted, note: notes('Hunter'), counted: workOn('userrow') })
      .toEqual({ open: false, deleted: true, note: 0, counted: false })
  })
  it('pin: Hunter\'s row open in the block, View picked; Saber archives him from 142\'s page; the page redrawn — closed with the note, nothing written', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { expect(as('saber', () => archivePerson(PID.hunter).bad), 'Saber archives Hunter').toBeNull(); reload(); notify() })
    expect({ open: !!p.$('.acc-edit'), viewGiven: levelIn(ACCT.hunter, 'u149', todayIso()) === 'view', note: notes('Hunter'), counted: workOn('userrow') })
      .toEqual({ open: false, viewGiven: false, note: 1, counted: false })
  })
  it('pin: Hunter\'s row open in the block, View picked; Saber makes him a master admin; the page redrawn — closed with the note, nothing written', async () => {
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
    vi.mocked(HOOKS.toast).mockClear()
    await act(async () => { expect(as('saber', () => saveAccess(ACCT.hunter, { master: true })), 'Saber makes Hunter a master admin').toBeNull(); reload(); notify() })
    expect({ open: !!p.$('.acc-edit'), note: notes('Hunter'), counted: workOn('userrow') })
      .toEqual({ open: false, note: 1, counted: false })
  })
})

/* U5 FIX ROUND 2 — FIX A (the read of four's Fable 1, MEDIUM-LOW; its proof zz-fable-proof-1 taken whole, the second
   title corrected — it uses Osprey): a row he put out of sight with his own search, whose man — the page's OWN — then
   moves among People, Outgoing and Incoming by no act of his, was dropped silently (stillListed asked the place and the
   People standing to be unchanged; since Pass C both flip for an own man moving). The same row ON the page follows him,
   typing kept, no note (R8: "past midnight his row is open on People", above). Now People, Outgoing and Incoming are one
   standing for the page's own man; the block fact stays exact. The first two seen failing on the code before the fix
   (2 failed), then passing. The twins: Incoming → People (the post-in landing), People → Incoming (a post-in set through
   the Leave War's door), Outgoing → People by the posting sheet's own Undo, and — closed as before, silently, nothing
   written — an archive on the day and a delete on the day. A Plan holder in the block put away and his Plan taken stays
   closed: R8a's "put away by his search, his Plan taken, the search cleared", above (both copies). */
describe('U5 fix round 2 — Fix A: a row he put away by his search, its man (the page\'s own) then changing place by no act of his', () => {
  const tomorrow = '2026-07-16'
  const PEOPLE_BOX = '[data-testid="acc-groups"]'
  const typed = (p: ReturnType<typeof panel>) => (p.$('#accEdName') as HTMLInputElement | null)?.value
  async function openTyped(p: ReturnType<typeof panel>, sel: string, pid: string) {
    const g = groups(p)
    await g.tap(sel, pid)
    await act(async () => { fireEvent.change(p.$(`${sel} #accEdName`)!, { target: { value: 'osp9x' } }) })
    await p.find('zzqq')
    expect([p.$('.acc-edit'), workOn('userrow')], 'the premise: put away, still counted').toEqual([null, true])
    vi.mocked(HOOKS.toast).mockClear()
  }
  it('Osprey out from tomorrow, his row open under Outgoing, sign-in typed; "zzqq" typed; past midnight; cleared — open on People, typing kept', async () => {
    ospreyOut(tomorrow)
    const p = panel(), g = groups(p)
    await openTyped(p, OUT, PID.osprey)
    await act(async () => { pastMidnight() })
    expect(workOn('userrow'), 'still held while out of sight').toBe(true)
    await p.find('')
    expect({ open: !!g.rowIn(PEOPLE_BOX, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('Osprey\'s row open on People, his sign-in typed; "zzqq" typed; a posting out set for him (the Leave War\'s door); cleared — open under Outgoing, typing kept', async () => {
    signInAs('kestrel')
    const p = panel(), g = groups(p)
    await openTyped(p, PEOPLE_BOX, PID.osprey)
    await act(async () => { expect(postOut(PID.osprey, '2027-01-04', 'sans')).toBe(true); reload(); notify() })
    await p.find('')
    expect({ open: !!g.rowIn(OUT, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('twin, Incoming → People: Osprey restored with a post-in tomorrow, his row open under Incoming, typed; "zzqq"; past midnight; cleared — open on People, typing kept', async () => {
    signInAs('kestrel')
    expect(archivePerson(PID.osprey).bad, 'setup: Osprey archived').toBeNull()
    expect(restoreArchivedPerson(PID.osprey, tomorrow), 'setup: Osprey restored, post-in tomorrow').toBe(true)
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    await openTyped(p, INC, PID.osprey)
    await act(async () => { pastMidnight() })
    expect(workOn('userrow'), 'still held while out of sight').toBe(true)
    await p.find('')
    expect({ open: !!g.rowIn(PEOPLE_BOX, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('twin, People → Incoming: Osprey\'s row open on People, typed; "zzqq"; a post-in of 1 Aug set for him (the Leave War\'s door); cleared — open under Incoming, typing kept', async () => {
    signInAs('kestrel')
    const p = panel(), g = groups(p)
    await openTyped(p, PEOPLE_BOX, PID.osprey)
    await act(async () => { expect(setPostIn(PID.osprey, '2026-08-01'), 'a post-in of 1 Aug set').toBe(true); reload(); notify() })
    await p.find('')
    expect({ open: !!g.rowIn(INC, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('twin, Outgoing → People by the posting sheet\'s own Undo: Osprey out from 4 Jan, his row open under Outgoing, typed; "zzqq"; his posting undone; cleared — open on People, typing kept', async () => {
    ospreyOut('2027-01-04')
    const p = panel(), g = groups(p)
    await openTyped(p, OUT, PID.osprey)
    await act(async () => { expect(undoPostOut(PID.osprey), 'his posting undone').toBe(true); reload(); notify() })
    await p.find('')
    expect({ open: !!g.rowIn(PEOPLE_BOX, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('twin, an archive on the day: Osprey out overseas from tomorrow, his row open under Outgoing, typed; "zzqq"; past midnight he is archived; cleared — closed, silently, nothing written (as since U3)', async () => {
    ospreyOut(tomorrow, 'overseas')
    const p = panel()
    await openTyped(p, OUT, PID.osprey)
    await act(async () => { pastMidnight() })
    await p.find('')
    reload()
    expect({ open: !!p.$('.acc-edit'), archived: !!(PEOPLE as any)[PID.osprey]?.archived, name: accountOfPid(PID.osprey)?.name, counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: false, archived: true, name: 'us9', counted: false, note: 0 })
  })
  it('twin, a delete on the day: Osprey out from tomorrow, Delete, his row open under Outgoing, typed; "zzqq"; past midnight he is deleted; cleared — closed, silently', async () => {
    ospreyOut(tomorrow, 'delete')
    const p = panel()
    await openTyped(p, OUT, PID.osprey)
    await act(async () => { pastMidnight() })
    await p.find('')
    expect({ open: !!p.$('.acc-edit'), deleted: !!(PEOPLE as any)[PID.osprey]?.deleted, counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: false, deleted: true, counted: false, note: 0 })
  })
})

/* U5 FIX ROUND 2 — FIX B (the read of four's Fable 2, LOW; its proof zz-fable-proof-2 taken whole): past midnight with
   nothing redrawn, a press on ANOTHER control — Refuse on a waiting request — closed the carried row of an own man the
   day moved, with the note, his typing lost, where a plain draw carries it to People, typing kept, no note. The file's own
   rule for the other piece of open work at a press: "judged as the draw judges it, all of it" (otherAtPress, now asking
   `carried` — People, Outgoing and Incoming one standing for the page's own man; the block fact exact). The control
   passed before the fix and the case failed (1 failed, 1 passed); both pass now. The twins: Incoming → People, People →
   Outgoing and Outgoing → People by the posting sheet's own Undo, each unseen, carried; and, as before, an archive on the
   day (closed, the note), a delete on the day (closed, silently), a Plan holder in the block whose Plan was taken unseen
   (closed, the note — R8a unchanged). The pressed row's OWN press on a screen still showing him under Outgoing stays
   refused with the note: "a press on the screen still showing him under Outgoing", above. */
describe('U5 fix round 2 — Fix B: Refuse on the waiting list beside an open row whose man (the page\'s own) the day moved, nothing redrawn', () => {
  const tomorrow = '2026-07-16'
  const PEOPLE_BOX = '[data-testid="acc-groups"]'
  const typed = (p: ReturnType<typeof panel>) => (p.$('#accEdName') as HTMLInputElement | null)?.value
  const nextDay = () => { const d = new Date(); vi.setSystemTime(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1)) }
  /* Newface asks to join 149; then `before` as Kestrel (the postings); then Kestrel's page, `pid`'s row opened where `sel`
     draws it and his sign-in typed */
  async function setup(before: () => void, sel: string, pid = PID.osprey) {
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u149'), 'setup: Newface asks to join 149').toBeNull()
    signInAs('kestrel')
    before()
    reload(); signInAs('kestrel'); notify()
    const p = panel(), g = groups(p)
    await g.tap(sel, pid)
    await act(async () => { fireEvent.change(p.$(`${sel} #accEdName`)!, { target: { value: 'osp9x' } }) })
    expect([!!p.$('[data-decline]'), workOn('userrow')], 'the premise: a request waiting, the row counted').toEqual([true, true])
    vi.mocked(HOOKS.toast).mockClear()
    return { p, g }
  }
  const out = () => expect(postOut(PID.osprey, tomorrow, 'sans'), 'setup: Osprey out from tomorrow, SANS (no outcome until D3164)').toBe(true)
  it('control — the same day: the row stays open under Outgoing, typing kept, no note', async () => {
    const { p, g } = await setup(out, OUT)
    await p.press(p.$('[data-decline]'))
    expect({ open: !!g.rowIn(OUT, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', note: 0 })
  })
  it('the day passed with nothing redrawn: the row is open on People as the draw carries it, typing kept, no note', async () => {
    const { p, g } = await setup(out, OUT)
    nextDay()
    await p.press(p.$('[data-decline]'))
    expect({ open: !!g.rowIn(PEOPLE_BOX, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('twin, Incoming → People: Osprey restored with a post-in tomorrow, his row open under Incoming; the day passed unseen; Refuse — open on People, typing kept, no note', async () => {
    const { p, g } = await setup(() => {
      expect(archivePerson(PID.osprey).bad, 'setup: Osprey archived').toBeNull()
      expect(restoreArchivedPerson(PID.osprey, tomorrow), 'setup: Osprey restored, post-in tomorrow').toBe(true)
    }, INC)
    nextDay()
    await p.press(p.$('[data-decline]'))
    expect({ open: !!g.rowIn(PEOPLE_BOX, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('twin, People → Outgoing: Osprey\'s row open on People; a posting out set for him unseen (the Leave War\'s door); Refuse — open under Outgoing, typing kept, no note', async () => {
    const { p, g } = await setup(() => {}, PEOPLE_BOX)
    expect(postOut(PID.osprey, '2027-01-04', 'sans'), 'Osprey posted out from 4 Jan, unseen').toBe(true); reload()
    await p.press(p.$('[data-decline]'))
    expect({ open: !!g.rowIn(OUT, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('twin, Outgoing → People by the posting sheet\'s own Undo: Osprey out from 4 Jan, his row open under Outgoing; his posting undone unseen; Refuse — open on People, typing kept, no note', async () => {
    const { p, g } = await setup(() => expect(postOut(PID.osprey, '2027-01-04', 'sans')).toBe(true), OUT)   // (was no outcome — refused since D3164)
    expect(undoPostOut(PID.osprey), 'his posting undone, unseen').toBe(true); reload()
    await p.press(p.$('[data-decline]'))
    expect({ open: !!g.rowIn(PEOPLE_BOX, PID.osprey)?.querySelector('.acc-edit'), typed: typed(p), counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: true, typed: 'osp9x', counted: true, note: 0 })
  })
  it('pin, an archive on the day: Osprey out overseas from tomorrow, his row open under Outgoing; the day passed unseen; Refuse — the row closes with the note, nothing written', async () => {
    const { p } = await setup(() => expect(postOut(PID.osprey, tomorrow, 'overseas')).toBe(true), OUT)
    nextDay()
    await p.press(p.$('[data-decline]'))
    reload()
    expect({ open: !!p.$('.acc-edit'), archived: !!(PEOPLE as any)[PID.osprey]?.archived, name: accountOfPid(PID.osprey)?.name, counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: false, archived: true, name: 'us9', counted: false, note: 1 })
  })
  it('pin, a delete on the day: Osprey out from tomorrow, Delete, his row open under Outgoing; the day passed unseen; Refuse — the row closes without a word', async () => {
    const { p } = await setup(() => expect(postOut(PID.osprey, tomorrow, 'delete')).toBe(true), OUT)
    nextDay()
    await p.press(p.$('[data-decline]'))
    expect({ open: !!p.$('.acc-edit'), deleted: !!(PEOPLE as any)[PID.osprey]?.deleted, counted: workOn('userrow'), note: notes('Osprey') })
      .toEqual({ open: false, deleted: true, counted: false, note: 0 })
  })
  it('pin, a Plan holder in the block (R8a unchanged): Hunter\'s row open in the block, View picked; his Plan taken unseen by Saber; Refuse — the row closes with the note, nothing given', async () => {
    signInAs('newface@mail', 'x')
    expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u149'), 'setup: Newface asks to join 149').toBeNull()
    signInAs('kestrel')
    const p = panel()
    await p.press(p.inBlock(PID.hunter)!.querySelector('.acc-tap'))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
    expect(p.picked(), 'the premise: View picked in the block').toBe('view')
    expect(as('saber', () => saveAccess(ACCT.hunter, { grants: { u149: 'none' } })), 'Saber takes Hunter\'s Plan, unseen').toBeNull(); reload()
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$('[data-decline]'))
    reload()
    expect({ open: !!p.$('.acc-edit'), held: levelIn(ACCT.hunter, 'u149', todayIso()), note: notes('Hunter') })
      .toEqual({ open: false, held: null, note: 1 })
  })
})

/* U5 FULL CHECK — THE READ OF FOUR'S OPUS 2, HIS QUESTION (its proof zz-opus-proof-2 turned around): a squadron whose every
   man is coming or going (Mako, 150's only man, posting himself out) drew "People · 0", its column heads and "Nobody
   matches." with no search and no tick. ANSWERED — changes at his D3099 (2 Dec 26, card 63: no line under "People · 0",
   its heading says it) and D3303 (3 Dec 26, card 71's A: its two column heads stay, with no space under them) — U6 Pass E.
   A search or a tick that empties People keeps "Nobody matches." as built (D3094). */
describe('People empty with no search and no tick — changes at his D3099 and D3303', () => {
  const mako0 = async () => {
    signInAs('mako')
    expect(postOut(PID.mako, '2027-01-04', 'sans'), 'setup: Mako out from 4 Jan, SANS (no outcome until D3164)').toBe(true)
    reload(); signInAs('mako'); notify()
    const p = panel()
    expect([p.$('.od-head .adm-sub')?.textContent, p.$('[data-group="outgoing"]')?.textContent, (p.$('#accFind') as HTMLInputElement).value, p.$('#accFilter')?.textContent])
      .toEqual(['People · 0', '▾ Outgoing · 1', '', 'Filter'])
    return p
  }
  it('— changes at his D3099: Mako (150\'s only man, its admin) posts himself out from 4 Jan, no search, no tick — no line under "People · 0"; its two column heads, SIGN-IN and ROSTER, stand with nothing under them (D3303)', async () => {
    const p = await mako0()
    expect(p.$('#accNoMatch'), 'no "Nobody matches." anywhere').toBeNull()
    const list = p.$('#accList')!
    expect([...list.children].map(c => c.className), 'the list holds the two heads and nothing else').toEqual(['od-cols'])
    expect([...list.querySelectorAll('.od-cols .od-c')].map(c => c.textContent)).toEqual(['Sign-in', 'Roster'])
  })
  it('pin: a tick that empties People keeps "Nobody matches." under its heads, as built (D3094)', async () => {
    const p = await mako0()
    await p.tick('seat:WSOs')
    expect([p.$('.od-head .adm-sub')?.textContent, [...p.$('#accList')!.children].map(c => c.className || c.id), p.$('#accList #accNoMatch')?.textContent])
      .toEqual(['People · 0', ['od-cols', 'adm-note'], 'Nobody matches.'])
  })
  it('pin: nothing under the heads takes any space: no rule of the list\'s gives it a height, a padding or a foot margin (card 71\'s A — the list ends at the heads\' own rule)', () => {
    const strip = (f: string) => readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    const css = strip('./' + ['postout', 'css'].join('.')) + strip('./scheduler/' + ['15-admin-help', 'css'].join('.'))
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => /(\.acc-list|\.od-list|#accList)\s*$/.test(m[1]!.trim()))
    expect(rules.length, 'the list\'s rules found').toBeGreaterThan(0)
    expect(rules.filter(m => /(^|;)\s*(height|min-height|padding|padding-bottom|margin-bottom)\s*:/.test(m[2]!)).map(m => m[1]!.trim())).toEqual([])
  })
})
