// @vitest-environment jsdom
/* S2 STEP U4, PASS A — THE PAGE'S ONE ORDERED LIST OF GROUPS (the brief
   docs/superpowers/briefs/2026-11-30-msq-s2-u4-brief.md §3 R1–R5, R7, §5 "Pass A", §7 "Pass A"; the orchestrator's
   answers to Pass 0, 30 Nov 26). Pure reads, no screen: what Admin → Users will draw, in its order, and what U6's jumps
   will read.
   - THE ONE SEARCH (his D2647, D2652 N13 j): while a search is typed, a group with no matching row is not shown; a
     group that shows keeps its whole count. By his answers of 30 Nov 26 the search's collapse holds whatever else is on
     the page — requests waiting (D2992: Waiting is never filtered, every request in full), an archived man (D2993: the
     Archived fold shows only when an archived man matches, open on him), a Filter tick (D2994: People's heading, line
     and "Nobody matches." go with People), the Add form open (D2995: the page under it as with the form shut). So the
     brief's five-condition "drawn case" is simply "a search is typed" (the orchestrator's answer 1).
   - "Nobody matches." alone: a search typed and no searched group with a matching row; Waiting never counts (A2, F3).
   - A group that matches but that he has folded still shows (F4); a fold holding his open row is never folded by the
     search, and with no match it is hidden all the same (the orchestrator's decision 3, narrowing U3's decision 3).
   - One matcher (R5, D2730 Q9): "shows" reads the group's own matching rows — never a sign-in another squadron's row
     hides.
   - The Archived fold keeps his choice across a search (R3a, A5) — its rule here; its state is the page's (Pass B).
   - Exactly two rules of the page's own (R1, F9; the orchestrator's answer 3): A under Waiting, B above the folds only
     where a fold shows and People or the Archived fold (or one of U5's groups) shows above it — never two in a row.
   - The Archived fold's place on the page and its count stay today's: drawn while an archived man passes the ticks
     (the orchestrator's answer 2).
   The cast: Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's member, View
   of 149 and of 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin); Merlin, a 149 pilot with
   no sign-in. Every search string was checked against every callsign, sign-in and request on 142, 149 and 150 first
   (F11): "ranger", "hunter", "osprey", "merlin", "zzqq", "zebra" each match one man or none; "ad2" is Hunter's sign-in
   alone; "outlaw" (U5 B2) is Outlaw's callsign alone on 149's page (142's member, no right in 149 — his sign-in "outlaw"
   matched only on 142's page). Each test seen failing first on the model before U4. */
import { describe, it, expect } from 'vitest'
import { withThird, third, signInAs, ACCT, PID } from '../test-support/msq-world'
import { usersView, NO_FILTER, type UsersFilter, type UsersPage, type UsersView } from './usersfilter-model'
import { saveAccess, updateAccount, accountsLoad, requestAccess, waitingHere } from '../state/accounts'
import { unitsLoad, todayIso } from '../state/units'
import { archivePerson } from '../leavewar/sync'
import { usersListOf } from './userslist-model'

withThird()

const reload = () => { unitsLoad(); accountsLoad() }
const today = () => todayIso()
/* (the page's own inputs, the fifth argument — Pass A's: the requests waiting, his folds, the open row's place) */
const view = (unit: string, q = '', f: UsersFilter = NO_FILTER, pg: UsersPage = {}): UsersView => usersView(unit, today(), q, f, pg)
const grp = (v: UsersView, key: string) => v.order.find(x => x.key === key)!
const keys = (v: UsersView) => v.order.map(x => x.key)
const shown = (v: UsersView) => v.order.filter(x => x.shows).map(x => x.key)
const PILOTS: UsersFilter = { seat: ['Pilots'], cat: [], role: [] }
const PERSONNEL: UsersFilter = { seat: ['Personnel'], cat: [], role: [] }
const WSOS: UsersFilter = { seat: ['WSOs'], cat: [], role: [] }
/* two strangers ask to join 149 through the app's own "Request access" (as s2-10 drew it) */
const twoAsk = () => {
  signInAs('newface@mail', 'x')
  expect(requestAccess({ cs: 'Newface', ini: 'NF', seat: 'FCP', cat: 'C' }, 'u149'), 'setup: Newface asks to join 149').toBeNull()
  signInAs('blaze@mail', 'x')
  expect(requestAccess({ cs: 'Blaze', ini: 'BZ', seat: 'RCP', cat: 'OCU' }, 'u149'), 'setup: Blaze asks to join 149').toBeNull()
  signInAs('kestrel')
  expect(waitingHere().length, 'setup: two waiting on 149').toBe(2)
  return waitingHere().length
}
/* Kestrel (149's own admin) archives Merlin through the row's own door */
const merlinArchived = () => {
  signInAs('kestrel')
  expect(archivePerson('mer9').bad, 'setup: Kestrel archives Merlin').toBeNull()
  reload()
  signInAs('kestrel')
}

describe('the order (R1; D2650, D2652 N13, D2730 Q1)', () => {
  /* (RE-POINTED BY NAME AT U5'S PASS B1 — the orchestrator's answer D1 to U5's Pass 0: "From other squadrons" and its
     "View only" enter the order in the pass that draws them, after Incoming (the U5 brief's R1); Outgoing and Incoming
     stay empty, never on the page, until Pass C) */
  it('Kestrel (149\'s own admin), no search: Waiting, People, Archived, U5\'s places — Outgoing, Incoming, "From other squadrons", "View only" — then 142 and 150; Outgoing, Incoming and an empty Archived not on the page (re-pointed at U5 B1)', () => {
    signInAs('kestrel')
    const v = view('u149')
    expect(keys(v)).toEqual(['waiting', 'people', 'archived', 'outgoing', 'incoming', 'others', 'viewonly', 'sqn:u142', `sqn:${third.u150}`])
    expect(v.order.map(x => [x.key, x.onPage])).toEqual([
      ['waiting', true], ['people', true], ['archived', false], ['outgoing', false], ['incoming', false], ['others', true], ['viewonly', true],
      ['sqn:u142', true], [`sqn:${third.u150}`, true],
    ])
    expect(['outgoing', 'incoming'].map(k => [grp(v, k).shows, grp(v, k).rows, grp(v, k).count]), 'Outgoing and Incoming: empty until U5\'s Pass C')
      .toEqual([[false, [], 0], [false, [], 0]])
    expect(['others', 'viewonly'].map(k => [grp(v, k).shows, grp(v, k).rows, grp(v, k).count]), 'the block and its "View only" (U5 B1)')
      .toEqual([[true, [PID.hunter, PID.saber], 3], [true, [PID.ranger], 1]])
  })
  it('Mako (150\'s own admin), given Plan of 149 by Kestrel: 150 before 142 on 149\'s page', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: Kestrel gives Mako Plan of 149').toBeNull()
    reload()
    signInAs('mako')
    expect(keys(view('u149')).slice(-2)).toEqual([`sqn:${third.u150}`, 'sqn:u142'])
  })
  it('the order never changes with a search, a tick or what shows', () => {
    signInAs('kestrel')
    const k = keys(view('u149'))
    for (const q of ['ranger', 'zzqq', 'osprey']) for (const f of [NO_FILTER, PILOTS]) expect(keys(view('u149', q, f))).toEqual(k)
  })
})

describe('on the page, shown, counts (A6, F6; D2647, D2652 N13 j)', () => {
  /* (re-pointed by name at U5's Pass B2 — D2652 N13 d, the U5 brief's R6: Ranger (142's member) holds View of 149, so a
     search finding him shows him in "View only" alone, never under 142; the man found under "▸ 142" is now Outlaw (142's
     member, no right in 149 — "outlaw" is his callsign alone on 149's page, his sign-in never searched there); the
     fold's own rule unchanged) */
  it('Outlaw\'s callsign on 149\'s page as Kestrel (re-pointed at U5 B2 — R6): People on the page but not shown, its count whole; 142 shows Outlaw, count whole; 150 on the page, not shown; Waiting not shown', () => {
    signInAs('kestrel')
    const v = view('u149', 'outlaw')
    const whole149 = usersListOf('u149', today(), '').count
    expect([grp(v, 'people').onPage, grp(v, 'people').shows, grp(v, 'people').count, grp(v, 'people').rows]).toEqual([true, false, whole149, []])
    expect([grp(v, 'sqn:u142').shows, grp(v, 'sqn:u142').rows, grp(v, 'sqn:u142').count]).toEqual([true, ['casper'], usersListOf('u142', today(), '').count])
    expect([grp(v, `sqn:${third.u150}`).onPage, grp(v, `sqn:${third.u150}`).shows]).toEqual([true, false])
    expect([grp(v, 'waiting').onPage, grp(v, 'waiting').shows]).toEqual([true, false])
    expect(v.nobody).toBe(false)
  })
  /* (re-pointed by name at U5's Pass B1 — Pass 0's D1: the block and "View only" on the page, so shown) */
  it('no search: every group on the page shows, Waiting with nobody waiting included — the block and its "View only" too (re-pointed at U5 B1)', () => {
    signInAs('kestrel')
    expect(shown(view('u149'))).toEqual(['waiting', 'people', 'others', 'viewonly', 'sqn:u142', `sqn:${third.u150}`])
  })
  it('every group\'s count is the same with and without a search, shown or hidden', () => {
    merlinArchived()
    const counts = (q: string) => view('u149', q).order.map(x => [x.key, x.count])
    const none = counts('')
    for (const q of ['ranger', 'zzqq', 'osprey', 'merlin']) expect(counts(q), q).toEqual(none)
  })
})

describe('a folded match still shows (F4) — and the open row\'s group (the orchestrator\'s decision 3)', () => {
  /* (this test and the next re-pointed by name at U5's Pass B2 — R6, as above: the match under "▸ 142" is Outlaw's) */
  it('Outlaw\'s callsign (re-pointed at U5 B2 — R6), 142 folded by his press during this search: shown, not open, and "Nobody matches." not said', () => {
    signInAs('kestrel')
    const v = view('u149', 'outlaw', NO_FILTER, { folds: { tap: {}, q: { u142: false } } })
    expect([grp(v, 'sqn:u142').shows, grp(v, 'sqn:u142').open, v.nobody]).toEqual([true, false, false])
  })
  it('a search opens the fold that holds a match ("outlaw" — re-pointed at U5 B2, R6), leaves his no-search taps as they were; cleared, his taps decide', () => {
    signInAs('kestrel')
    const folds = { tap: { [third.u150]: true }, q: {} }
    const s = view('u149', 'outlaw', NO_FILTER, { folds })
    expect([grp(s, 'sqn:u142').open, grp(s, `sqn:${third.u150}`).shows]).toEqual([true, false])
    const c = view('u149', '', NO_FILTER, { folds })
    expect([grp(c, 'sqn:u142').open, grp(c, `sqn:${third.u150}`).open]).toEqual([false, true])
  })
  it('the group holding his open row is never folded by the search — and with no match it is hidden all the same; cleared, back open', () => {
    signInAs('kestrel')
    const held = { held: 'u142', folds: { tap: {}, q: {} } }
    const s = view('u149', 'osprey', NO_FILTER, held)
    expect([grp(s, 'sqn:u142').shows, grp(s, 'sqn:u142').open]).toEqual([false, true])
    const c = view('u149', '', NO_FILTER, held)
    expect([grp(c, 'sqn:u142').shows, grp(c, 'sqn:u142').open]).toEqual([true, true])
  })
})

describe('"Nobody matches." (R4; D2652\'s owed list, s2-07) and Waiting (his D2992)', () => {
  it('"zzqq": nobody, and no searched group shown', () => {
    signInAs('kestrel')
    const v = view('u149', 'zzqq')
    expect([v.nobody, shown(v)]).toEqual([true, []])
  })
  it('two requests waiting and "zzqq": Waiting shown whole, rule A under it, nobody — People not shown (D2992)', () => {
    const n = twoAsk()
    const v = view('u149', 'zzqq', NO_FILTER, { waiting: n })
    expect([v.nobody, shown(v), grp(v, 'waiting').count, v.rules]).toEqual([true, ['waiting'], 2, { a: true, b: false }])
  })
  it('two requests waiting and Osprey\'s callsign: the requests, rule A, People with Osprey (D2992)', () => {
    const n = twoAsk()
    const v = view('u149', 'osprey', NO_FILTER, { waiting: n })
    expect([v.nobody, shown(v), grp(v, 'people').rows]).toEqual([false, ['waiting', 'people'], [PID.osprey]])
  })
  it('no search, a Seat tick that empties People: no "Nobody matches." for the page — People shown with no rows, as today (D2994)', () => {
    signInAs('kestrel')
    const v = view('u149', '', PERSONNEL)
    expect([v.nobody, grp(v, 'people').shows, grp(v, 'people').rows]).toEqual([false, true, []])
  })
})

describe('the Archived fold while a search is typed (his D2993) — and its place on the page as today (the orchestrator\'s answer 2)', () => {
  it('Merlin archived: "zzqq" — no Archived, nobody; Osprey\'s callsign — People, no Archived; Merlin\'s — Archived alone, open on him', () => {
    merlinArchived()
    const z = view('u149', 'zzqq')
    expect([grp(z, 'archived').onPage, grp(z, 'archived').shows, z.nobody]).toEqual([true, false, true])
    expect(shown(view('u149', 'osprey'))).toEqual(['people'])
    const m = view('u149', 'merlin')
    expect([shown(m), grp(m, 'archived').rows, grp(m, 'archived').open, m.nobody]).toEqual([['archived'], ['mer9'], true, false])
  })
  it('his choice across a search (R3a): opened by hand, a search that does not match it, cleared — still open; closed, a matching search opens it, cleared — closed', () => {
    merlinArchived()
    const opened = { folds: { tap: { archived: true }, q: {} } }
    expect(grp(view('u149', 'osprey', NO_FILTER, opened), 'archived').shows).toBe(false)
    expect(grp(view('u149', '', NO_FILTER, opened), 'archived').open).toBe(true)
    const closed = { folds: { tap: { archived: false }, q: {} } }
    expect(grp(view('u149', 'merlin', NO_FILTER, closed), 'archived').open).toBe(true)
    expect(grp(view('u149', '', NO_FILTER, closed), 'archived').open).toBe(false)
  })
  it('his press during a matching search folds it, and it stays drawn (the Fable R7 pin\'s rule, F4)', () => {
    merlinArchived()
    const v = view('u149', 'merlin', NO_FILTER, { folds: { tap: {}, q: { archived: false } } })
    expect([grp(v, 'archived').shows, grp(v, 'archived').open, v.nobody]).toEqual([true, false, false])
  })
  it('a tick that hides every archived man takes the Archived fold off the page, as today — and its count is the ticks\' (archivedAll)', () => {
    merlinArchived()
    expect([grp(view('u149', '', WSOS), 'archived').onPage, grp(view('u149'), 'archived').count]).toEqual([false, 1])
  })
})

describe('a Filter tick with a search (his D2994)', () => {
  /* (re-pointed by name at U5's Pass B1 — the U5 brief's R2: Ranger, a pilot holding View of 149, stands in "View only"
     as well as under 142, so the block and "View only" show on his match too. Re-pointed again at U5's Pass B2 — D2652
     N13 d, R6: while a search is typed he leaves 142's rows, so 142 is not shown) */
  it('Pilots ticked and Ranger\'s callsign: People not shown, the block\'s "View only" shows Ranger, 142 not (re-pointed at U5 B2 — R6), Waiting and 150 not shown', () => {
    signInAs('kestrel')
    const v = view('u149', 'ranger', PILOTS)
    expect([shown(v), grp(v, 'viewonly').rows, grp(v, 'sqn:u142').rows, v.nobody]).toEqual([['others', 'viewonly'], [PID.ranger], [], false])
  })
})

describe('one matcher (R5; D2730 Q9, NQ3) — with a positive control', () => {
  it('Ranger\'s sign-in set to zebra.quagga@mail by Saber: on 142\'s page "zebra" finds him; on 149\'s page as Kestrel nothing shows and every group answers as for "zzqq"', () => {
    signInAs('saber')
    expect(updateAccount(ACCT.ranger, { name: 'zebra.quagga@mail' }), 'setup: Saber renames Ranger\'s sign-in').toBeNull()
    accountsLoad()
    expect(grp(view('u142', 'zebra'), 'people').rows, 'the control: his own squadron\'s page finds him by it').toEqual([PID.ranger])
    signInAs('kestrel')
    const z = view('u149', 'zebra'), q = view('u149', 'zzqq')
    expect([grp(z, 'sqn:u142').shows, z.nobody]).toEqual([false, true])
    expect(z.order).toEqual(q.order)
  })
  /* (re-pointed by name at U5's Pass B1 — the U5 brief's R3, D2652 N3 e: his callsign finds him in "From other squadrons"
     and under 142, never on People. Re-pointed again at U5's Pass B2 — D2652 N13 d, R6: in the block alone) */
  it('Hunter\'s sign-in "ad2" on 149\'s page as Kestrel: People and 142 not shown, the page as for "zzqq" — with no tick and with Pilots ticked; his callsign finds him in the block alone (re-pointed at U5 B2 — R6)', () => {
    signInAs('kestrel')
    for (const f of [NO_FILTER, PILOTS]) {
      const a = view('u149', 'ad2', f), z = view('u149', 'zzqq', f)
      expect([grp(a, 'people').shows, grp(a, 'sqn:u142').shows, a.nobody]).toEqual([false, false, true])
      expect([a.order, a.line, a.shown, a.of]).toEqual([z.order, z.line, z.shown, z.of])
    }
    const h = view('u149', 'hunter')
    expect([grp(h, 'people').rows, grp(h, 'others').rows, grp(h, 'sqn:u142').rows]).toEqual([[], [PID.hunter], []])
  })
})

describe('Pass B — the page lays its own state over a view it already holds (withPage), the same answer as asking with it', () => {
  it('for a search, a tick, his folds, the open row\'s place and requests waiting, withPage gives exactly what usersView gives', async () => {
    const { withPage } = await import('./usersfilter-model') as any
    merlinArchived()
    const pages: UsersPage[] = [{}, { waiting: 2 }, { held: 'u142', folds: { tap: { archived: true }, q: { u142: false } } }]
    for (const q of ['', 'ranger', 'merlin', 'zzqq']) for (const f of [NO_FILTER, PILOTS]) for (const pg of pages)
      expect(withPage(usersView('u149', today(), q, f), q, pg), `${q} ${JSON.stringify(pg)}`).toEqual(usersView('u149', today(), q, f, pg))
  })
})

describe('the two rules (R1, F9; the orchestrator\'s answer 3)', () => {
  /* (re-pointed by name at U5's Pass B1 — the U5 brief's R1, R2: Hunter's and Ranger's callsigns now match in "From other
     squadrons" as well as under 142, so B stands between the block and 142; a fold matching alone is Mako's callsign —
     150's own admin, holding nothing of 149, under 150 alone. "mako" is his callsign and his sign-in, no one else's.
     Re-pointed again at U5's Pass B2 — D2652 N13 d, R6: Hunter's and Ranger's callsigns find them in the block alone, so
     no fold shows and no B stands) */
  it('no search: A and B; Hunter\'s callsign (the block alone — U5 B2, R6): none; Ranger\'s ("View only" alone): none; Mako\'s (a fold only): none; Osprey\'s (People only): none; "zzqq": none (re-pointed at U5 B2)', () => {
    signInAs('kestrel')
    expect(view('u149').rules).toEqual({ a: true, b: true })
    expect(view('u149', 'hunter').rules).toEqual({ a: false, b: false })
    expect(view('u149', 'ranger').rules).toEqual({ a: false, b: false })
    expect(view('u149', 'mako').rules).toEqual({ a: false, b: false })
    expect(view('u149', 'osprey').rules).toEqual({ a: false, b: false })
    expect(view('u149', 'zzqq').rules).toEqual({ a: false, b: false })
  })
  /* (re-pointed by name at U5's Pass B1 — as above: Ranger now matches in the block too, so a fold matching alone is Mako's) */
  it('requests waiting and a fold alone matching (Mako\'s callsign): rule A only — never A and B in a row (re-pointed at U5 B1)', () => {
    const n = twoAsk()
    expect(view('u149', 'mako', NO_FILTER, { waiting: n }).rules).toEqual({ a: true, b: false })
  })
  it('Merlin archived, his callsign typed: the Archived fold alone shows and no fold does — no B; no search: B', () => {
    merlinArchived()
    expect(view('u149', 'merlin').rules).toEqual({ a: false, b: false })
    expect(view('u149').rules).toEqual({ a: true, b: true })
  })
})
