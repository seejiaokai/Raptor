// @vitest-environment jsdom
/* S2 STEP U5, PASS A — THE MODEL, ADDITIVE (the brief docs/superpowers/briefs/2026-12-01-msq-s2-u5-brief.md §3 R1–R7,
   §5 "Pass A", §7 "Pass A", with the orchestrator's changes C1–C8 and his answers to Pass 0, D1–D9, which win). Pure
   reads, no screen: what Admin → Users will draw in Passes B1 and C, held on fields of their own on the page's view
   (Pass 0's D1) — the page's output (`order`, `nobody`, `rules`, People's rows) unchanged by this pass.
   - "From other squadrons" (D2641; D2652 N3 b–e, N4; R2): its named rows — every live man of another squadron holding
     Plan of the page's squadron, and every master admin whose home is another squadron (read from his account's mark: a
     master admin holds no grant row — Pass 0 item 9) — A to Z; "View only" — every such man holding View — A to Z, a
     fold of its own inside the block, closed at first; the block's count all of them. A suspended holder stays (D2311);
     a Plan holder whose home the app cannot read is not in it (Pass 0's D6). Matched by callsign only (D2730 Q9, R5).
   - Outgoing and Incoming (D2643; D2730 Q5; his D3081, D3083): the squadron's own men only (C5) — a posting out whose
     date is ahead, a post-in ahead — read through the one posting reader the tag is worded from (decision 2); by date,
     soonest first, A to Z within a date (D3083).
   - Counts whole — no search, no tick (D2652 N13 j); rows — the search and the ticks applied.
   - The folds (decision 5; his D3086): one rule, with a default per fold — Outgoing, Incoming and "From other
     squadrons" open (D2650), "View only" closed; a folded one opens on a match while a search is typed and folds back
     on clearing; a row held in "View only" holds the block too.
   - People's own pieces, not yet read by the page (C1, Pass 0's D7, D8): the squadron's own with the Plan holders out
     (Pass B1's People), and with the men in Outgoing and Incoming out too (Pass C's — his D3081), each with its count
     and "Showing n of m" over People alone.
   The cast (withThird): Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's
   member, View of 149 and of 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin); 149's
   Merlin, Harrier, Condor (pilots), Falcon, Heron, Raven, Shrike, Gannet (WSOs) — none with a sign-in. The clock: Wed 15
   Jul 26, 09:00. Every search string was checked against every callsign and sign-in on 142, 149 and 150 first (no
   requests are made here): "hun" is Hunter alone, "rang" Ranger alone, "rav" Raven alone, "mer" Merlin alone, "sab"
   Saber alone, "ad2" Hunter's sign-in alone, "us9" Osprey's sign-in alone, "zzqq" nobody; "us" is Ranger's and Osprey's
   sign-ins. Each test seen failing first on the model before U5's Pass A. */
import { afterEach, describe, it, expect } from 'vitest'
import { withThird, third, signInAs, pastMidnight, moveMan, ACCT, PID } from '../test-support/msq-world'
import {
  usersView, withPage, NO_FILTER, OUTGOING, INCOMING, OTHERS, VIEW_ONLY,
  type UsersFilter, type UsersPage, type UsersView,
} from './usersfilter-model'
import { saveAccess, updateAccount, accountsLoad, accountById } from '../state/accounts'
import { unitsLoad, todayIso, homeOn, setUnitSeeds } from '../state/units'
import { archivePerson, restoreArchivedPerson, postOut, postingPendingTag, postingAheadOf } from '../leavewar/sync'
import { addRosterPerson } from '../state/roster-add'
import { deletePerson } from '../state/person-delete'
import { PEOPLE } from '../engine/people'
import { notify as raptorNotify } from '../state/store'
import { setPostOut } from '../leavewar/state/store'
import { squadronRows } from './squadrons-model'

withThird()

const reload = () => { unitsLoad(); accountsLoad() }
const today = () => todayIso()
const view = (unit: string, q = '', f: UsersFilter = NO_FILTER, pg: UsersPage = {}): UsersView => usersView(unit, today(), q, f, pg)
const cs = (pids: string[]) => pids.map(p => String((PEOPLE as any)[p]?.cs))
const PILOTS: UsersFilter = { seat: ['Pilots'], cat: [], role: [] }
const WSOS: UsersFilter = { seat: ['WSOs'], cat: [], role: [] }
const PERSONNEL: UsersFilter = { seat: ['Personnel'], cat: [], role: [] }
const shut = (tap: Record<string, boolean>): UsersPage => ({ folds: { tap, q: {} } })

/* (the far dates of the drawing s2-23 and his question 57's card: Raven overseas 4 Jan, Shrike SANS 11 Jan, Merlin
   Delete 18 Jan; Harrier overseas 20 Jul — "no outcome" until his D3164 (3 Dec 26) refused a posting with none; nothing
   here reaches 20 Jul, so it runs nothing, as none did; Heron restored with a post-in of 14 Dec — Kestrel, through the
   doors) */
const fivePostings = () => {
  signInAs('kestrel')
  expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Kestrel posts Raven out overseas from 4 Jan').toBe(true)
  expect(postOut('shr9', '2027-01-11', 'sans'), 'setup: Shrike out to SANS from 11 Jan').toBe(true)
  expect(postOut('mer9', '2027-01-18', 'delete'), 'setup: Merlin out, Delete, from 18 Jan').toBe(true)
  expect(postOut('har9', '2026-07-20', 'overseas'), 'setup: Harrier out overseas from 20 Jul').toBe(true)
  expect(archivePerson('her9').bad, 'setup: Kestrel archives Heron').toBeNull()
  expect(restoreArchivedPerson('her9', '2026-12-14'), 'setup: Heron restored with a post-in of 14 Dec').toBe(true)
  reload(); signInAs('kestrel'); raptorNotify()
}

describe('"From other squadrons" — who stands in it (D2641; D2652 N3 b–e; R2)', () => {
  it('Kestrel (149\'s admin) on 149: named Hunter (Plan) and Saber (master admin), A to Z; "View only" Ranger; the count all three — D2641, D2652 N3 b, c', () => {
    signInAs('kestrel')
    const v = view('u149')
    expect({ named: cs(v.others.rows), view: cs(v.viewOnly.rows), count: v.others.count, viewCount: v.viewOnly.count })
      .toEqual({ named: ['Hunter', 'Saber'], view: ['Ranger'], count: 3, viewCount: 1 })
    expect([v.others.key, v.others.onPage, v.others.shows, v.viewOnly.key, v.viewOnly.onPage, v.viewOnly.shows, v.viewOnly.parent])
      .toEqual(['others', true, true, 'viewonly', true, true, 'others'])
  })
  it('Mako (150\'s own admin) on 150: named Saber; "View only" Hunter and Ranger, A to Z; the count three — D2641, D2652 N3 b, c', () => {
    signInAs('mako')
    const v = view(third.u150)
    expect({ named: cs(v.others.rows), view: cs(v.viewOnly.rows), count: v.others.count, viewCount: v.viewOnly.count })
      .toEqual({ named: ['Saber'], view: ['Hunter', 'Ranger'], count: 3, viewCount: 2 })
  })
  it('Saber (master admin) on his own 142: nobody — the block still on the page, its count 0; no "View only" — D2652 N13 e', () => {
    signInAs('saber')
    const v = view('u142')
    expect({ named: v.others.rows, view: v.viewOnly.rows, count: v.others.count, onPage: v.others.onPage, shows: v.others.shows })
      .toEqual({ named: [], view: [], count: 0, onPage: true, shows: true })
    expect([v.viewOnly.onPage, v.viewOnly.shows, v.viewOnly.count]).toEqual([false, false, 0])
  })
  it('Kestrel gives Mako Plan of 149: named Hunter, Mako, Saber, A to Z — D2641, D2652 N3 b (F12)', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: Kestrel gives Mako Plan of 149').toBeNull()
    reload(); signInAs('kestrel')
    expect(cs(view('u149').others.rows)).toEqual(['Hunter', 'Mako', 'Saber'])
  })
  it('Ranger\'s View of 149 ended: "View only" gone from the page, the block\'s count 2 — D2641', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.ranger, { grants: { u149: 'none' } }), 'setup: Kestrel ends Ranger\'s View of 149').toBeNull()
    reload(); signInAs('kestrel')
    const v = view('u149')
    expect({ view: v.viewOnly.rows, onPage: v.viewOnly.onPage, count: v.others.count }).toEqual({ view: [], onPage: false, count: 2 })
  })
  it('a View holder archived is not in the block — his rights end (D2311, R2 "Not here")', () => {
    signInAs('saber')
    expect(archivePerson(PID.ranger).bad, 'setup: Saber archives Ranger').toBeNull()
    reload(); signInAs('kestrel')
    expect(cs(view('u149').viewOnly.rows)).toEqual([])
  })
  it('a View holder deleted is not in the block (R2 "Not here")', () => {
    signInAs('saber')
    expect(deletePerson(PID.ranger), 'setup: Saber deletes Ranger').toBeNull()
    reload(); signInAs('kestrel')
    expect(cs(view('u149').viewOnly.rows)).toEqual([])
  })
  it('a View holder moved to 149 (from tomorrow) is 149\'s own that day — in its own men, not in the block (R2 "Not here")', () => {
    const tomorrow = '2026-07-16'
    signInAs('saber')
    /* (his move through the door, counting from tomorrow — test-support/msq-world.ts moveMan) */
    const mv = moveMan(PID.ranger, 'u149')
    expect(mv, 'setup: Ranger moved to 149 from tomorrow').toMatchObject({ ok: true })
    reload(); signInAs('kestrel')
    const v = usersView('u149', tomorrow, '', NO_FILTER)
    expect({ view: cs(v.viewOnly.rows), named: cs(v.others.rows), own: cs(v.own.rows).includes('Ranger') })
      .toEqual({ view: [], named: ['Hunter', 'Saber'], own: true })
  })
  it('a View holder whose sign-in is suspended stays in "View only" — D2641 "holds", D2311', () => {
    signInAs('saber')
    expect(updateAccount(ACCT.ranger, { on: false }), 'setup: Saber suspends Ranger\'s sign-in').toBeNull()
    reload(); signInAs('kestrel')
    expect(accountById(ACCT.ranger)!.on, 'premise: suspended').toBe(false)
    expect(cs(view('u149').viewOnly.rows)).toEqual(['Ranger'])
  })
  describe('a Plan holder whose home the app cannot read (Pass 0\'s D6, [MSQ-S2-NO-HOME-ROW])', () => {
    afterEach(() => { setUnitSeeds(true); unitsLoad() })
    it('is not in 150\'s block; he stays on its People as built (D6)', () => {
      signInAs('saber')
      expect(saveAccess(ACCT.hunter, { grants: { [third.u150]: 'plan' } }), 'setup: Saber gives Hunter Plan of 150').toBeNull()
      setUnitSeeds(false); unitsLoad(); accountsLoad()
      signInAs('mako')
      expect(homeOn(PID.hunter, today()), 'premise: the app cannot read Hunter\'s home').toBeNull()
      const v = view(third.u150)
      expect([...v.others.rows, ...v.viewOnly.rows], 'not in the block').not.toContain(PID.hunter)
      expect(v.groups[0]!.rows, 'on People as built').toContain(PID.hunter)
      expect(v.own.rows, 'on People\'s own pieces too').toContain(PID.hunter)
      expect(v.alone.rows).toContain(PID.hunter)
    })
  })
})

describe('"From other squadrons" — the one matcher (D2730 Q9, R5)', () => {
  it('"hun" finds Hunter in the block; "ad2", his sign-in, finds nobody there; "rang" finds Ranger in "View only" — callsign only', () => {
    signInAs('kestrel')
    expect([cs(view('u149', 'hun').others.rows), cs(view('u149', 'hun').viewOnly.rows)]).toEqual([['Hunter'], []])
    expect([view('u149', 'ad2').others.rows, view('u149', 'ad2').viewOnly.rows, view('u149', 'ad2').others.shows]).toEqual([[], [], false])
    const r = view('u149', 'rang')
    expect([r.others.rows, cs(r.viewOnly.rows), r.others.shows, r.viewOnly.shows]).toEqual([[], ['Ranger'], true, true])
  })
  it('"us" (Ranger\'s and Osprey\'s sign-ins) finds nobody in the block — a sign-in his short row hides is never searched', () => {
    signInAs('kestrel')
    const v = view('u149', 'us')
    expect([v.others.rows, v.viewOnly.rows, v.others.shows, v.viewOnly.shows]).toEqual([[], [], false, false])
  })
  it('"zzqq": the block and "View only" not shown, their counts whole', () => {
    signInAs('kestrel')
    const v = view('u149', 'zzqq')
    expect([v.others.shows, v.viewOnly.shows, v.others.count, v.viewOnly.count]).toEqual([false, false, 3, 1])
  })
})

describe('the one posting reader (decision 2) — the tag worded from it, its words unchanged', () => {
  /* (Harrier's posting is Overseas Sqn since his D3164; the no-choice reading is kept on Gannet, a posting STORED with no
     choice — no door makes one now; one already stored is practice data, D56, which the reader still words as before) */
  it('each posting still to come: its direction, date and outcome; the tag the same words as before (D2730 Q5)', () => {
    fivePostings()
    expect(setPostOut('gan9', '2026-07-20', 'none'), 'setup: Gannet\'s posting stored with no choice (practice data)').toBe(true)
    expect(['rav9', 'shr9', 'mer9', 'har9', 'gan9', 'her9', 'con9'].map(postingAheadOf)).toEqual([
      { dir: 'out', date: '2027-01-04', outcome: 'overseas' },
      { dir: 'out', date: '2027-01-11', outcome: 'sans' },
      { dir: 'out', date: '2027-01-18', outcome: 'delete' },
      { dir: 'out', date: '2026-07-20', outcome: 'overseas' },
      { dir: 'out', date: '2026-07-20', outcome: null },
      { dir: 'in', date: '2026-12-14', outcome: null },
      null,
    ])
    expect(['rav9', 'shr9', 'mer9', 'har9', 'gan9', 'her9', 'con9'].map(postingPendingTag)).toEqual([
      'posting out 4 Jan · Overseas Sqn', 'posting out 11 Jan · SANS', 'posting out 18 Jan · auto delete',
      'posting out 20 Jul · Overseas Sqn', 'posting out 20 Jul', 'posting in 14 Dec', null,
    ])
  })
})

describe('Outgoing and Incoming (D2643; D2730 Q5; his D3081, D3083; C5)', () => {
  it('Outgoing by date, soonest first: Harrier, Raven, Shrike, Merlin; Incoming Heron; counts 4 and 1 — D3083', () => {
    fivePostings()
    const v = view('u149')
    expect({ out: cs(v.outgoing.rows), in: cs(v.incoming.rows), counts: [v.outgoing.count, v.incoming.count] })
      .toEqual({ out: ['Harrier', 'Raven', 'Shrike', 'Merlin'], in: ['Heron'], counts: [4, 1] })
    expect([v.outgoing.key, v.outgoing.onPage, v.outgoing.shows, v.incoming.key, v.incoming.onPage, v.incoming.shows])
      .toEqual(['outgoing', true, true, 'incoming', true, true])
  })
  it('two on one date: A to Z within it — Falcon before Raven on 4 Jan (D3083)', () => {
    signInAs('kestrel')
    expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven out 4 Jan').toBe(true)
    expect(postOut('fal9', '2027-01-04', 'sans'), 'setup: Falcon out 4 Jan').toBe(true)
    expect(postOut('con9', '2026-07-20', 'overseas'), 'setup: Condor out 20 Jul').toBe(true)   // (was no outcome — refused since D3164)
    reload(); signInAs('kestrel')
    expect(cs(view('u149').outgoing.rows)).toEqual(['Condor', 'Falcon', 'Raven'])
  })
  it('a man added through "+ Add a person" with a post-in ahead stands in Incoming (O9; D3081)', () => {
    signInAs('kestrel')
    expect(addRosterPerson({ cs: 'Nova', ini: 'NV', seat: 'RCP', cat: 'C' }, '2026-08-01'), 'setup: Kestrel adds Nova, post-in 1 Aug').toBeNull()
    reload(); signInAs('kestrel'); raptorNotify()
    const nova = Object.keys(PEOPLE).find(k => (PEOPLE as any)[k].cs === 'Nova')!
    expect(postingPendingTag(nova), 'premise: his tag').toBe('posting in 1 Aug')
    const v = view('u149')
    expect([cs(v.incoming.rows), v.incoming.count, v.incoming.onPage]).toEqual([['Nova'], 1, true])
  })
  it('nobody posting: neither group on the page, counts 0 (D2652 N13 e)', () => {
    signInAs('kestrel')
    const v = view('u149')
    expect([v.outgoing.onPage, v.outgoing.shows, v.outgoing.count, v.incoming.onPage, v.incoming.shows, v.incoming.count])
      .toEqual([false, false, 0, false, false, 0])
  })
  it('only the squadron\'s own men (C5): Hunter (Plan of 149) posting out of 142 is in 142\'s Outgoing, never 149\'s', () => {
    signInAs('saber')
    expect(postOut(PID.hunter, '2026-07-20', 'overseas'), 'setup: Saber posts Hunter out of 142 from 20 Jul').toBe(true)   // (was no outcome — refused since D3164)
    reload(); signInAs('kestrel')
    expect(view('u149').outgoing.rows, '149\'s Outgoing').toEqual([])
    signInAs('saber')
    expect(cs(view('u142').outgoing.rows), '142\'s Outgoing').toEqual(['Hunter'])
  })
  it('the last admin posted out from tomorrow, held on his date past midnight (D306): no longer in Outgoing, still 149\'s own', () => {
    signInAs('kestrel')
    expect(postOut(PID.kestrel, '2026-07-16', 'overseas'), 'setup: Kestrel posts himself out overseas from tomorrow').toBe(true)
    reload(); signInAs('kestrel'); raptorNotify()
    expect(cs(view('u149').outgoing.rows), 'today: in Outgoing').toEqual(['Kestrel'])
    pastMidnight(); reload(); signInAs('kestrel'); raptorNotify()
    const v = view('u149')
    expect({ out: v.outgoing.rows, onPage: v.outgoing.onPage, own: v.own.rows.includes(PID.kestrel) }).toEqual({ out: [], onPage: false, own: true })
  })
  it('a search: the page\'s own men matched by callsign or sign-in — "rav" Raven alone; Osprey posted out, "us9" (his sign-in) finds him there (R5)', () => {
    signInAs('kestrel')
    expect(postOut(PID.osprey, '2027-01-11', 'sans'), 'setup: Osprey out to SANS 11 Jan').toBe(true)
    reload(); fivePostings()
    expect([cs(view('u149', 'rav').outgoing.rows), view('u149', 'rav').incoming.rows, view('u149', 'rav').incoming.shows]).toEqual([['Raven'], [], false])
    expect(cs(view('u149', 'us9').outgoing.rows)).toEqual(['Osprey'])
  })
  it('a tick: rows narrowed, counts whole, the group still on the page with no search even when the tick empties it (D3085)', () => {
    fivePostings()
    const p = view('u149', '', PILOTS)
    expect([cs(p.outgoing.rows), p.outgoing.count, cs(p.incoming.rows), p.incoming.count, p.incoming.shows]).toEqual([['Harrier', 'Merlin'], 4, [], 1, true])
    const n = view('u149', '', PERSONNEL)
    expect([n.outgoing.rows, n.outgoing.shows, n.outgoing.count]).toEqual([[], true, 4])
  })
})

describe('the day passing (O10 — from tomorrow, 16 Jul 26; A5, O9)', () => {
  it('a man posted out from tomorrow with each outcome is in Outgoing today, and out of it past midnight; Heron coming tomorrow leaves Incoming, its last man, so it leaves the page', () => {
    signInAs('kestrel')
    /* (Harrier's is a posting STORED with no choice: no door makes one since his D3164; one already stored is practice
       data, D56, still read as before — past its date he stays on People — so it is written with the store) */
    expect(setPostOut('har9', '2026-07-16', 'none'), 'setup: Harrier\'s posting from tomorrow stored with no choice (practice data)').toBe(true)
    expect(postOut('rav9', '2026-07-16', 'overseas'), 'setup: Raven out overseas from tomorrow').toBe(true)
    expect(postOut('mer9', '2026-07-16', 'delete'), 'setup: Merlin out, Delete, from tomorrow').toBe(true)
    expect(postOut('shr9', '2026-07-16', 'sans'), 'setup: Shrike out to SANS from tomorrow').toBe(true)
    expect(archivePerson('her9').bad, 'setup: Kestrel archives Heron').toBeNull()
    expect(restoreArchivedPerson('her9', '2026-07-16'), 'setup: Heron restored, post-in tomorrow').toBe(true)
    reload(); signInAs('kestrel'); raptorNotify()
    const before = view('u149')
    expect([cs(before.outgoing.rows), cs(before.incoming.rows)]).toEqual([['Harrier', 'Merlin', 'Raven', 'Shrike'], ['Heron']])
    pastMidnight(); reload(); signInAs('kestrel'); raptorNotify()
    const after = view('u149')
    expect({ out: after.outgoing.rows, outOn: after.outgoing.onPage, in: after.incoming.rows, inOn: after.incoming.onPage, inShows: after.incoming.shows })
      .toEqual({ out: [], outOn: false, in: [], inOn: false, inShows: false })
    expect(['Harrier', 'Shrike', 'Heron'].every(c => cs(after.alone.rows).includes(c)), 'the no-outcome and SANS men and Heron are People\'s').toBe(true)
  })
})

describe('the folds (decision 5; D2650; his D3086)', () => {
  it('no choice: Outgoing, Incoming and "From other squadrons" open; "View only" closed (D2650, D2652 N3 c)', () => {
    fivePostings()
    const v = view('u149')
    expect([v.outgoing.open, v.incoming.open, v.others.open, v.viewOnly.open]).toEqual([true, true, true, false])
  })
  it('folded by his tap: closed, its count kept; kept folded across a search that does not match it', () => {
    fivePostings()
    const pg = shut({ [OUTGOING]: false, [INCOMING]: false, [OTHERS]: false })
    const v = view('u149', '', NO_FILTER, pg)
    expect([v.outgoing.open, v.incoming.open, v.others.open, v.outgoing.count, v.others.count]).toEqual([false, false, false, 4, 3])
    const s = view('u149', 'hun', NO_FILTER, pg)
    expect([s.outgoing.open, s.outgoing.shows, s.incoming.open]).toEqual([false, false, false])
  })
  it('a heading he folded opens on a match while a search is typed, and folds back on clearing — D3086', () => {
    fivePostings()
    const pg = shut({ [OUTGOING]: false, [OTHERS]: false })
    expect([view('u149', 'rav', NO_FILTER, pg).outgoing.open, view('u149', 'hun', NO_FILTER, pg).others.open]).toEqual([true, true])
    expect([view('u149', '', NO_FILTER, pg).outgoing.open, view('u149', '', NO_FILTER, pg).others.open]).toEqual([false, false])
  })
  it('a match inside "View only" opens it — and the block, folded by his tap, with it; cleared, both as he left them (D2647\'s reading, D3086)', () => {
    signInAs('kestrel')
    const pg = shut({ [OTHERS]: false })
    const s = view('u149', 'rang', NO_FILTER, pg)
    expect([s.others.open, s.viewOnly.open]).toEqual([true, true])
    const c = view('u149', '', NO_FILTER, pg)
    expect([c.others.open, c.viewOnly.open]).toEqual([false, false])
  })
  it('his press during a search wins over the match, let go when the search changes (U3\'s two layers)', () => {
    fivePostings()
    const pg: UsersPage = { folds: { tap: {}, q: { [OUTGOING]: false } } }
    expect(view('u149', 'rav', NO_FILTER, pg).outgoing.open).toBe(false)
  })
  it('the fold holding his open row is never folded — by his tap or by the search (decision 3 of U4, R7)', () => {
    fivePostings()
    const pg: UsersPage = { folds: { tap: { [OUTGOING]: false }, q: { [OUTGOING]: false } }, held: OUTGOING }
    expect([view('u149', '', NO_FILTER, pg).outgoing.open, view('u149', 'rav', NO_FILTER, pg).outgoing.open]).toEqual([true, true])
  })
  it('a row held in "View only" holds the block too: both folded by his taps, both open (A4, O4; decision 5)', () => {
    signInAs('kestrel')
    const pg: UsersPage = { folds: { tap: { [OTHERS]: false, [VIEW_ONLY]: false }, q: {} }, held: VIEW_ONLY }
    const v = view('u149', '', NO_FILTER, pg)
    expect([v.others.open, v.viewOnly.open]).toEqual([true, true])
  })
  it('withPage lays the page\'s own state over a view read once — the new groups\' folds included (U4\'s Pass B road)', () => {
    fivePostings()
    const v = withPage(view('u149'), '', shut({ [OUTGOING]: false, [VIEW_ONLY]: true }))
    expect([v.outgoing.open, v.incoming.open, v.others.open, v.viewOnly.open]).toEqual([false, true, true, true])
    expect([cs(v.outgoing.rows), v.outgoing.count, v.others.count, cs(v.viewOnly.rows)]).toEqual([['Harrier', 'Raven', 'Shrike', 'Merlin'], 4, 3, ['Ranger']])
  })
})

describe('counts whole (D2652 N13 j)', () => {
  it('with and without a search, with and without a tick, for every new group', () => {
    fivePostings()
    const counts = (v: UsersView) => [v.outgoing.count, v.incoming.count, v.others.count, v.viewOnly.count]
    for (const [q, f] of [['', NO_FILTER], ['rav', NO_FILTER], ['', WSOS], ['rang', PILOTS], ['zzqq', PERSONNEL]] as const)
      expect(counts(view('u149', q, f)), `"${q}" with ${JSON.stringify(f.seat)}`).toEqual([4, 1, 3, 1])
  })
})

describe('People\'s own pieces, not yet drawn (C1; Pass 0\'s D7, D8)', () => {
  it('Pass B1\'s People: the squadron\'s own with the Plan holders out — count and "Showing n of m" over People alone', () => {
    fivePostings()
    const v = view('u149')
    expect({ hunter: v.own.rows.includes(PID.hunter), n: v.own.rows.length, count: v.own.count, line: v.own.line }).toEqual({ hunter: false, n: 10, count: 10, line: null })
    const p = view('u149', '', PILOTS)
    expect([cs(p.own.rows), p.own.line]).toEqual([['Condor', 'Harrier', 'Kestrel', 'Merlin', 'Osprey'], 'Showing 5 of 10'])
  })
  it('Pass C\'s People (his D3081): the men in Outgoing and Incoming out too — People · 5; "Showing 3 of 5" under Pilots', () => {
    fivePostings()
    const v = view('u149')
    expect({ rows: cs(v.alone.rows), count: v.alone.count }).toEqual({ rows: ['Condor', 'Falcon', 'Gannet', 'Kestrel', 'Osprey'], count: 5 })
    const p = view('u149', '', PILOTS)
    expect([cs(p.alone.rows), p.alone.shown, p.alone.of, p.alone.line]).toEqual([['Condor', 'Kestrel', 'Osprey'], 3, 5, 'Showing 3 of 5'])
    const s = view('u149', 'rav', PILOTS)
    expect([s.alone.rows, s.alone.of, s.alone.line], '"of" search-narrowed (D8)').toEqual([[], 0, 'Showing 0 of 0'])
  })
})

/* RE-POINTED BY NAME IN PASS B1 (the orchestrator's answers D1, D2, D8 to Pass 0; the brief's R3 — D2652 N3 e, V31): Pass
   A pinned the page's output unchanged; Pass B1 switches it — People is the squadron's own (Hunter out of 149's People,
   so "Showing n of m" counts the page's own men alone), and the block and "View only" enter `order` (so `nobody` and
   `rules` read them). Outgoing and Incoming stay out of `order` until Pass C, the movers still on People (C1). Re-pointed
   again in Pass B2 (U5 — D2652 N13 d, the brief's R6): while a search is typed the home folds leave out the block's men,
   so "hun" finds Hunter in the block alone — 142 no longer shown, and with only the block shown no rule B. Re-pointed
   again in Pass C (U5 — his D3081, one place; the orchestrator's C1, Pass 0's D7, D8): the men in Outgoing and Incoming
   leave People — its rows, its count ("People · 5") and "Showing n of m" — and the two groups enter `order`. */
describe('pin, re-pointed in Pass B1: the page\'s output with the block on it (decision 3; Pass 0\'s D1, D2, D8; R3)', () => {
  it('Kestrel on 149, five postings set, with and without "hun": People\'s rows the squadron\'s own less the men in Outgoing and Incoming (re-pointed at U5 C — D3081), the folds deduplicated while searching (re-pointed at U5 B2 — R6), the block, "View only", Outgoing and Incoming in `order` (re-pointed at U5 C)', () => {
    fivePostings()
    const v = view('u149')
    expect(cs(v.groups[0]!.rows)).toEqual(['Condor', 'Falcon', 'Gannet', 'Kestrel', 'Osprey'])
    expect([v.people, v.shown, v.of, v.line]).toEqual([5, 5, 5, null])
    expect(v.order.filter(g => ['outgoing', 'incoming'].includes(g.key)).map(g => [g.key, g.onPage, cs(g.rows), g.shows, g.open, g.count]))
      .toEqual([['outgoing', true, ['Harrier', 'Raven', 'Shrike', 'Merlin'], true, true, 4], ['incoming', true, ['Heron'], true, true, 1]])
    expect(v.order.map(g => g.key)).toEqual(['waiting', 'people', 'archived', 'outgoing', 'incoming', 'others', 'viewonly', 'sqn:u142', `sqn:${third.u150}`])
    expect([v.nobody, v.rules]).toEqual([false, { a: true, b: true }])
    const h = view('u149', 'hun')
    expect([cs(h.groups[0]!.rows), cs(h.others.rows), cs(h.folds.find(f => f.unit === 'u142')!.rows)], 'Hunter in the block alone (R6, re-pointed at U5 B2), not on People')
      .toEqual([[], ['Hunter'], []])
    expect([h.nobody, h.rules, h.order.filter(g => g.shows).map(g => g.key)]).toEqual([false, { a: false, b: false }, ['others']])
  })
})

/* S2'S STEP U5, PASS B1 — THE MODEL'S SWITCH (the brief's §3 R1–R3, R7; §7 "Pass B"; Pass 0's D1, D2, D8): "From other
   squadrons" and its "View only" join the page's one ordered list after Incoming (R1), so "Nobody matches." and the two
   rules read them; People is the squadron's own (R3). Each seen failing first on the model as Pass A left it. */
describe('Pass B1 — the block in the page\'s order; People the squadron\'s own (R1, R3; D2652 N3 e, N13; V31)', () => {
  it('Kestrel on 149, no search: the order holds "others" then "viewonly" after Incoming; shown — Waiting, People, the block, "View only", 142, 150; "View only" closed, the block open (D2650, D2652 N3 c)', () => {
    signInAs('kestrel')
    const v = view('u149')
    expect(v.order.map(g => g.key)).toEqual(['waiting', 'people', 'archived', 'outgoing', 'incoming', 'others', 'viewonly', 'sqn:u142', `sqn:${third.u150}`])
    expect(v.order.filter(g => g.shows).map(g => g.key)).toEqual(['waiting', 'people', 'others', 'viewonly', 'sqn:u142', `sqn:${third.u150}`])
    const o = v.order.find(g => g.key === 'others')!, vo = v.order.find(g => g.key === 'viewonly')!
    expect([o.open, o.count, cs(o.rows), vo.open, vo.count, cs(vo.rows), vo.parent]).toEqual([true, 3, ['Hunter', 'Saber'], false, 1, ['Ranger'], 'others'])
  })
  it('People\'s rows: no man of another squadron — Hunter (142\'s admin, Plan of 149) not on them; "People · 10" unchanged (R3, V31)', () => {
    signInAs('kestrel')
    const v = view('u149')
    expect([v.groups[0]!.rows.includes(PID.hunter), v.groups[0]!.rows.includes(PID.saber), v.people]).toEqual([false, false, 10])
  })
  it('"Showing n of m" counts the page\'s own men alone — Pilots: "Showing 5 of 10", not U3\'s "6 of 11" (D8; [MSQ-S2-U3-LEADS] lead 3 changed)', () => {
    signInAs('kestrel')
    const v = view('u149', '', PILOTS)
    expect([v.shown, v.of, v.line]).toEqual([5, 10, 'Showing 5 of 10'])
  })
  it('"Plans 149" alone: People empty — "Showing 0 of 10"; the block keeps its Plan holder, Hunter (R3; D2306, D2400)', () => {
    signInAs('kestrel')
    const v = view('u149', '', { seat: [], cat: [], role: ['plans'] })
    expect([v.groups[0]!.rows, v.line, cs(v.others.rows), v.order.find(g => g.key === 'people')!.shows]).toEqual([[], 'Showing 0 of 10', ['Hunter'], true])
  })
  /* (re-pointed at U5 B2 — D2652 N13 d, R6: Ranger found by "rang" stands in "View only" alone, so 142 is not shown and
     no rule B stands; the "nobody" half unchanged) */
  it('"Nobody matches." reads the block: "zzqq" — nobody; "rang" (Ranger only in "View only") — not nobody, the block and "View only" shown, 142 not (R6, re-pointed at U5 B2), so no rule B', () => {
    signInAs('kestrel')
    expect(view('u149', 'zzqq').nobody).toBe(true)
    const r = view('u149', 'rang')
    expect([r.nobody, r.order.filter(g => g.shows).map(g => g.key), r.rules]).toEqual([false, ['others', 'viewonly'], { a: false, b: false }])
  })
  it('rule B: the block hidden and nothing else but a fold shown — none ("mako" on 149: Mako, 150\'s own admin, holds nothing of 149)', () => {
    signInAs('kestrel')
    const m = view('u149', 'mako')
    expect([m.order.filter(g => g.shows).map(g => g.key), m.rules]).toEqual([[`sqn:${third.u150}`], { a: false, b: false }])
  })
  it('Saber on his own 142: the empty block on the page with no search, shown, count 0; "View only" not on the page (D2652 N13 e)', () => {
    signInAs('saber')
    const v = view('u142')
    const o = v.order.find(g => g.key === 'others')!, vo = v.order.find(g => g.key === 'viewonly')!
    expect([o.onPage, o.shows, o.count, vo.onPage, vo.shows]).toEqual([true, true, 0, false, false])
  })
  it('withPage carries the block into `order` with the page\'s own state — folded by his tap, and held open on a row in "View only" (decision 5)', () => {
    signInAs('kestrel')
    const v0 = view('u149')
    const shutBlock = withPage(v0, '', shut({ [OTHERS]: false }))
    expect([shutBlock.order.find(g => g.key === 'others')!.open, shutBlock.order.find(g => g.key === 'viewonly')!.open]).toEqual([false, false])
    const held = withPage(v0, '', { folds: { tap: { [OTHERS]: false }, q: {} }, held: VIEW_ONLY })
    expect([held.order.find(g => g.key === 'others')!.open, held.order.find(g => g.key === 'viewonly')!.open]).toEqual([true, true])
  })
})

/* S2'S STEP U5, PASS B2 — SHOWN ONCE WHILE SEARCHING (his D2652 N13 d; the brief's R6, R5; the orchestrator's answer D2 to
   Pass 0): with no search a man of another squadron holding a right in the page's squadron stands in "From other
   squadrons" AND in his home's fold (N4); while a search is typed, one the search finds stands in the block alone — his
   home fold's matching rows leave him out, so that fold hides when he was its only match (D2647: a group with no match
   hides), its count whole (N13 j). The one matcher (R5): the block's rows are the very rows taken out. Search strings
   checked against every callsign, sign-in and request on 142, 149 and 150 (no request is made): "nt" is Hunter (142's
   admin), Trident and Saint (142's own) alone; "ger" is Ranger (142's member) and Ledger (142's own) alone; "sab" is
   Saber (master admin) alone; "mako" is Mako (150's own admin) alone. Each seen failing first on the model as Pass B1 left
   it, except where named "pin:". */
describe('Pass B2 — shown once while searching (D2652 N13 d; R6)', () => {
  const sqn = (v: UsersView, u: string) => v.order.find(g => g.key === `sqn:${u}`)!
  it('"hun" on 149 as Kestrel (149\'s admin): Hunter (142\'s admin, Plan of 149) in the block alone — not in 142\'s rows; 142 not shown, its count whole; not "Nobody matches."', () => {
    signInAs('kestrel')
    const whole = sqn(view('u149'), 'u142').count
    const v = view('u149', 'hun')
    expect([cs(v.others.rows), v.folds.find(f => f.unit === 'u142')!.rows, v.folds.find(f => f.unit === 'u142')!.matched]).toEqual([['Hunter'], [], false])
    const g = sqn(v, 'u142')
    expect([g.rows, g.shows, g.count, v.nobody]).toEqual([[], false, whole, false])
  })
  it('"nt": Hunter in the block; 142 shown on its own men alone, Saint and Trident, A to Z — he is not among them', () => {
    signInAs('kestrel')
    const v = view('u149', 'nt')
    expect([cs(v.others.rows), cs(sqn(v, 'u142').rows), sqn(v, 'u142').shows, sqn(v, 'u142').open]).toEqual([['Hunter'], ['Saint', 'Trident'], true, true])
  })
  it('"rang": Ranger (142\'s member, View of 149) in "View only" alone, shown and open, the block with it; 142 and 150 not shown', () => {
    signInAs('kestrel')
    const v = view('u149', 'rang')
    expect([cs(v.viewOnly.rows), v.viewOnly.shows, v.viewOnly.open, v.others.shows, v.others.open]).toEqual([['Ranger'], true, true, true, true])
    expect([sqn(v, 'u142').shows, sqn(v, third.u150).shows, sqn(v, 'u142').rows]).toEqual([false, false, []])
  })
  it('"ger": Ranger in "View only"; 142 shown on Ledger alone', () => {
    signInAs('kestrel')
    const v = view('u149', 'ger')
    expect([cs(v.viewOnly.rows), cs(sqn(v, 'u142').rows)]).toEqual([['Ranger'], ['Ledger']])
  })
  it('"sab": Saber (master admin, home 142) in the block alone; 142 not shown', () => {
    signInAs('kestrel')
    const v = view('u149', 'sab')
    expect([cs(v.others.rows), sqn(v, 'u142').shows]).toEqual([['Saber'], false])
  })
  it('Mako\'s case (F12): Kestrel gives Mako (150\'s own admin) Plan of 149; "mako" — in the block, 150 hidden', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: Kestrel gives Mako Plan of 149').toBeNull()
    reload(); signInAs('kestrel')
    const v = view('u149', 'mako')
    expect([cs(v.others.rows), sqn(v, third.u150).shows, sqn(v, third.u150).rows]).toEqual([['Mako'], false, []])
  })
  it('Mako (150\'s own admin) on 150: "hun" — Hunter (View of 150) in "View only" alone, 142 not shown', () => {
    signInAs('mako')
    const v = view(third.u150, 'hun')
    expect([cs(v.viewOnly.rows), sqn(v, 'u142').shows]).toEqual([['Hunter'], false])
  })
  it('the rules and "Nobody matches." follow: "hun" — only the block shows, so no rule B; "nt" — the block over 142, rule B', () => {
    signInAs('kestrel')
    const h = view('u149', 'hun'), n = view('u149', 'nt')
    expect([h.order.filter(g => g.shows).map(g => g.key), h.rules, h.nobody]).toEqual([['others'], { a: false, b: false }, false])
    expect([n.order.filter(g => g.shows).map(g => g.key), n.rules]).toEqual([['others', 'sqn:u142'], { a: false, b: true }])
  })
  it('pin: a man the search finds is taken out only where he stands in the block: "hun" on Saber\'s own 142 — Hunter is 142\'s own, on People (his page)', () => {
    signInAs('saber')
    const v = view('u142', 'hun')
    expect([cs(v.groups[0]!.rows), v.others.rows]).toEqual([['Hunter'], []])
  })
  it('pin: no search — Hunter in the block AND under 142 (D2652 N4)', () => {
    signInAs('kestrel')
    const v = view('u149')
    expect([v.others.rows.includes(PID.hunter), sqn(v, 'u142').rows.includes(PID.hunter), v.viewOnly.rows.includes(PID.ranger), sqn(v, 'u142').rows.includes(PID.ranger)]).toEqual([true, true, true, true])
  })
  it('pin: a tick with no search is not a search — Pilots ticked, Hunter in the block and under 142 (R6: "while a search is typed")', () => {
    signInAs('kestrel')
    const v = view('u149', '', PILOTS)
    expect([v.others.rows.includes(PID.hunter), sqn(v, 'u142').rows.includes(PID.hunter)]).toEqual([true, true])
  })
  it('pin: the block\'s own rows are the same with the folds deduplicated — what R8a\'s block fact reads ("hun", "rang", "nt")', () => {
    signInAs('kestrel')
    expect(['hun', 'rang', 'nt'].map(q => [cs(view('u149', q).others.rows), cs(view('u149', q).viewOnly.rows)]))
      .toEqual([[['Hunter'], []], [[], ['Ranger']], [['Hunter'], []]])
  })
  it('withPage over the searched view keeps the fold\'s rows as the view gave them — the block man out of 142 (U4\'s Pass B road)', () => {
    signInAs('kestrel')
    const v = withPage(view('u149', 'hun'), 'hun', { held: 'u142' })
    expect([sqn(v, 'u142').rows, sqn(v, 'u142').shows]).toEqual([[], false])
  })
})

/* S2'S STEP U5, PASS C — THE MODEL'S SWITCH FOR OUTGOING AND INCOMING (his D3081, one place — on card 58, 1 Dec 26; the
   orchestrator's C1; Pass 0's D7, D8; the brief's R1, R4): a man with a posting out still to come stands only under
   Outgoing until his date, a man with a post-in still to come only under Incoming — never on People as well, never in
   neither. So People's rows, its count ("People · n") and "Showing n of m" leave him out; Outgoing and Incoming count him;
   the two groups join the page's one ordered list after the Archived fold and before "From other squadrons" (Outgoing
   first — D2650), so "Nobody matches." and the two rules read them. The other squadrons' folds keep their whole counts
   (D7 — listOf's count and foldsOf untouched: on 142's page a 149 man posting out is still one of 149's live men). Search
   strings checked against every callsign, sign-in and request on 142, 149 and 150 (no request is made): "rav" is Raven
   alone, "heron" Heron alone, "us9" Osprey's sign-in alone, "zzqq" nobody. Each seen failing first on the model as Pass
   B2 left it, except where named "pin:". */
describe('Pass C — Outgoing and Incoming in the page\'s order; People without them (his D3081; C1; D7, D8)', () => {
  const grp = (v: UsersView, k: string) => v.order.find(g => g.key === k)!
  it('Kestrel on 149, five postings: `order` carries Outgoing (Harrier, Raven, Shrike, Merlin · 4) and Incoming (Heron · 1) as the view answers them, both shown and open; People Condor, Falcon, Gannet, Kestrel, Osprey · 5 (D3081, D3083)', () => {
    fivePostings()
    const v = view('u149')
    expect([cs(grp(v, 'outgoing').rows), grp(v, 'outgoing').count, grp(v, 'outgoing').shows, grp(v, 'outgoing').open]).toEqual([['Harrier', 'Raven', 'Shrike', 'Merlin'], 4, true, true])
    expect([cs(grp(v, 'incoming').rows), grp(v, 'incoming').count, grp(v, 'incoming').shows, grp(v, 'incoming').open]).toEqual([['Heron'], 1, true, true])
    expect([cs(grp(v, 'people').rows), grp(v, 'people').count, v.people]).toEqual([['Condor', 'Falcon', 'Gannet', 'Kestrel', 'Osprey'], 5, 5])
    expect(v.order.filter(g => g.shows).map(g => g.key)).toEqual(['waiting', 'people', 'outgoing', 'incoming', 'others', 'viewonly', 'sqn:u142', `sqn:${third.u150}`])
  })
  it('"Showing n of m" counts People alone — Pilots: "Showing 3 of 5" (Condor, Kestrel, Osprey), the leaving pilots Harrier and Merlin under Outgoing (D8; his D3085\'s drawing q60-rec1)', () => {
    fivePostings()
    const v = view('u149', '', PILOTS)
    expect([cs(v.groups[0]!.rows), v.shown, v.of, v.line, cs(grp(v, 'outgoing').rows)]).toEqual([['Condor', 'Kestrel', 'Osprey'], 3, 5, 'Showing 3 of 5', ['Harrier', 'Merlin']])
  })
  it('a search finds him once, under his group: "rav" — Raven under Outgoing alone, People not shown (D3081 — D2730 Q7 set aside); "heron" — Heron under Incoming alone', () => {
    fivePostings()
    const r = view('u149', 'rav')
    expect([cs(grp(r, 'outgoing').rows), r.groups[0]!.rows, r.order.filter(g => g.shows).map(g => g.key), r.nobody, r.rules]).toEqual([['Raven'], [], ['outgoing'], false, { a: false, b: false }])
    const h = view('u149', 'heron')
    expect([cs(grp(h, 'incoming').rows), h.groups[0]!.rows, h.order.filter(g => g.shows).map(g => g.key)]).toEqual([['Heron'], [], ['incoming']])
  })
  it('his sign-in finds a leaving man of the page\'s own there too: Osprey (149\'s member) posted out, "us9" — under Outgoing alone (R5)', () => {
    signInAs('kestrel')
    expect(postOut(PID.osprey, '2027-01-11', 'sans'), 'setup: Kestrel posts Osprey out to SANS from 11 Jan').toBe(true)
    reload(); signInAs('kestrel'); raptorNotify()
    const v = view('u149', 'us9')
    expect([cs(grp(v, 'outgoing').rows), v.groups[0]!.rows, v.order.filter(g => g.shows).map(g => g.key)]).toEqual([['Osprey'], [], ['outgoing']])
  })
  it('"zzqq" with both groups on the page: neither shown, "Nobody matches." (the groups join `nobody`)', () => {
    fivePostings()
    const v = view('u149', 'zzqq')
    expect([grp(v, 'outgoing').shows, grp(v, 'incoming').shows, v.nobody, grp(v, 'outgoing').count]).toEqual([false, false, true, 4])
  })
  it('rule B reads them: a search matching only Raven — Outgoing alone, no rule (R1, F9); with no search Outgoing stands above the folds as People does', () => {
    signInAs('kestrel')
    expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven out overseas from 4 Jan').toBe(true)
    reload(); signInAs('kestrel'); raptorNotify()
    expect(view('u149', 'rav').rules).toEqual({ a: false, b: false })
    const v = view('u149')
    expect([grp(v, 'outgoing').shows, v.rules.b]).toEqual([true, true])
  })
  it('withPage carries Outgoing and Incoming into `order` with the page\'s own state — folded by his tap; held open on his open row there (decision 5)', () => {
    fivePostings()
    const v0 = view('u149')
    const shutOut = withPage(v0, '', shut({ [OUTGOING]: false }))
    expect([grp(shutOut, 'outgoing').open, grp(shutOut, 'incoming').open, grp(shutOut, 'outgoing').count]).toEqual([false, true, 4])
    const held = withPage(v0, '', { folds: { tap: { [INCOMING]: false }, q: {} }, held: INCOMING })
    expect(grp(held, 'incoming').open).toBe(true)
  })
  /* THE MIDNIGHT TEST OWED ([MSQ-S2-U4-LEADS] lead 8 — U47; the brief's §7 Pass C): callsign-only search turning over at
     midnight for a man moved from tomorrow (a posting to another squadron cannot be made yet — the Transfer step's — so
     the move is made through its own door, msq-world's moveMan). "ad2" is Hunter's sign-in alone, "hun" his callsign
     alone. */
  it('pin (the midnight test owed): Hunter (142\'s admin) moved to 150 from tomorrow: today on 142\'s page his sign-in "ad2" finds him on People; past midnight it finds nobody there — 150\'s man now, matched by his callsign only, "hun" finding him once, off People (D2730 Q9; R5, R6)', () => {
    signInAs('saber')
    expect(moveMan(PID.hunter, third.u150), 'setup: Saber moves Hunter to 150 from tomorrow').toMatchObject({ ok: true })
    reload(); signInAs('saber'); raptorNotify()
    expect(cs(view('u142', 'ad2').groups[0]!.rows), 'today: 142\'s own, found by his sign-in').toEqual(['Hunter'])
    pastMidnight(); reload(); signInAs('saber'); raptorNotify()
    expect(homeOn(PID.hunter, today()), 'the premise: 150\'s from today').toBe(third.u150)
    const s = view('u142', 'ad2')
    expect([s.groups[0]!.rows, s.others.rows, s.viewOnly.rows, s.folds.flatMap(f => f.rows), s.nobody]).toEqual([[], [], [], [], true])
    const h = view('u142', 'hun')
    const found = [...h.groups[0]!.rows.map(() => 'people'), ...h.others.rows.map(() => 'block'), ...h.viewOnly.rows.map(() => 'viewonly'),
      ...h.folds.flatMap(f => f.rows.map(() => `sqn:${f.unit}`))]
    expect([found.length, found.includes('people'), cs([...h.others.rows, ...h.viewOnly.rows, ...h.folds.flatMap(f => f.rows)])]).toEqual([1, false, ['Hunter']])
  })
  /* (changes at his D3128, 3 Dec 26 — U6 Pass E: another squadron's folded heading counts as of today, as Admin →
     Squadrons does (D3100), so Heron, whose post-in to 149 is 14 Dec, is not counted yet; the four men leaving count
     until their dates. It read "149 · 10 people" — D7's whole count. The fold still lists every name: below.) */
  it('the other squadrons\' folds count as of today — changes at his D3128: Saber (master admin) on 142: "149 · 9 people" with five of 149\'s men posting, Heron arriving 14 Dec; the fold still lists all ten', () => {
    fivePostings()
    signInAs('saber')
    const f = view('u142').folds.find(f => f.unit === 'u149')!
    expect([f.head, f.count, f.rows.length, cs(f.rows).includes('Heron')]).toEqual(['149 · 9 people', 9, 10, true])
  })
})

/* U5 FULL CHECK — THE READ OF FOUR'S OPUS 1, PINNED (its proof zz-opus-proof-1 turned around; a pin, green as built):
   a man LEAVING counts on Admin → Squadrons and on the other squadrons' headings until his date, as ALL AVAIL does
   (D3081) — "149 · 10 people" with Raven posting out — while Admin → Users' "People · N" leaves out the men under
   Outgoing and Incoming. This pin STANDS under his D3100 (2 Dec 26: Admin → Squadrons counts as of today, a man leaving
   until his posting-out date) and D3128 (the other squadrons' headings the same way): what D3100 and D3128 change is a man
   ARRIVING — counted only from his post-in date — tested in the next block (U6 Pass E; Pass 0 §1 item 7). */
describe('pin: Admin → Squadrons counts the squadron whole, People leaves the men coming or going out (D3081; U5 fix round 2)', () => {
  it('pin: Kestrel posts Raven out from 4 Jan — Admin → Squadrons reads "Home base · 10 people" for 149, Admin → Users "People · 9", 142\'s heading "149 · 10 people"', () => {
    signInAs('kestrel')
    expect(postOut('rav9', '2027-01-04', 'overseas'), 'setup: Raven out overseas from 4 Jan').toBe(true)
    unitsLoad(); accountsLoad(); signInAs('kestrel'); raptorNotify()
    const people = view('u149').people
    const sq = squadronRows(today()).find(r => r.id === 'u149')!.sub
    signInAs('saber')
    const head = view('u142').folds.find(f => f.unit === 'u149')!.head
    expect({ people, sq, head }).toEqual({ people: 9, sq: 'Home base · 10 people', head: '149 · 10 people' })
  })
})

/* U6 PASS E — A MAN ARRIVING IS COUNTED FROM HIS POST-IN DATE (his D3100, 2 Dec 26, and D3128, 3 Dec 26; D2328's rule —
   "only their actual status on the day itself"): Admin → Squadrons and another squadron's folded heading on Admin → Users
   count a squadron's people as of today, through the app's one posting reader (leavewar/sync.ts postingAheadOf); the fold
   still lists him. Seen failing first on the count as U5 built it (10 on both). */
describe('Admin → Squadrons and the other squadrons\' headings count a man arriving only from his post-in date (D3100, D3128)', () => {
  it('Heron restored to 149 with a post-in of 14 Dec: Squadrons reads "Home base · 9 people" for 149, 142\'s heading "149 · 9 people", its fold all ten names, Heron among them', () => {
    signInAs('kestrel')
    expect(archivePerson('her9').bad, 'setup: Kestrel archives Heron').toBeNull()
    expect(restoreArchivedPerson('her9', '2026-12-14'), 'setup: Heron restored with a post-in of 14 Dec').toBe(true)
    reload(); signInAs('kestrel'); raptorNotify()
    const sq = squadronRows(today()).find(r => r.id === 'u149')!.sub
    signInAs('saber')
    const f = view('u142').folds.find(f => f.unit === 'u149')!
    expect({ sq, head: f.head, rows: f.rows.length, heron: cs(f.rows).includes('Heron') })
      .toEqual({ sq: 'Home base · 9 people', head: '149 · 9 people', rows: 10, heron: true })
  })
  it('his post-in tomorrow: 9 today on both; past midnight, his day come, 10 on both', () => {
    signInAs('kestrel')
    expect(archivePerson('her9').bad, 'setup: Kestrel archives Heron').toBeNull()
    expect(restoreArchivedPerson('her9', '2026-07-16'), 'setup: Heron restored, post-in tomorrow').toBe(true)
    reload(); signInAs('kestrel'); raptorNotify()
    const counts = () => {
      signInAs('kestrel')
      const sq = squadronRows(today()).find(r => r.id === 'u149')!.sub
      signInAs('saber')
      return [sq, view('u142').folds.find(f => f.unit === 'u149')!.head]
    }
    expect(counts()).toEqual(['Home base · 9 people', '149 · 9 people'])
    pastMidnight(); reload(); raptorNotify()
    expect(counts()).toEqual(['Home base · 10 people', '149 · 10 people'])
  })
})
