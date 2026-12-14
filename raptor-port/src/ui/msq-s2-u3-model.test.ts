// @vitest-environment jsdom
/* S2 STEP U3, PASS A — THE LISTS (the brief docs/superpowers/briefs/2026-11-28-msq-s2-u3-brief.md §3 R1–R4, R6, R8, §8
   "Pass A"; the orchestrator's decisions 1, 4 and 14 at its head). Pure reads, no screen: what Admin → Users will draw.
   - R1 (D2629, D2652 N13 c, D2635): one folded group for each other squadron, its live men only — on its roster that
     day, never archived, deleted or a placeholder — its count the squadron's live count, the same body as the heading
     of its own page (usersListOf); a squadron with nobody live has no group (decision 4). A Plan holder of the page's
     squadron stays on People AND stands in his home's group too, so a heading's count matches its rows (decision 1 —
     the red team's Opus 3.1, D2652 N4).
   - R2 (D2730 Q1): the groups in the one order — the signed-in person's home first, then by number.
   - R3 (D2654 E8): the Squadron tick is retired; the Filter's count is Seat, CAT and Role; "Showing n of m" counts the
     page's own list, the groups left out.
   - R4 (D2730 Q9): a man who is not of the page's squadron is matched by his callsign only; the page's own men by
     callsign or sign-in, as before.
   - R6 (the security read of U1, finding B): the Archived fold is the page's own squadron's men only.
   - R8 (D2730 Q4): a live man in one of the page's groups has a row there (hasUsersRow).
   - Decision 14 (Astra 7): the CAT choices are built from everyone the filter governs, the groups' men included.
   The cast: Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's member, View of
   149 and of 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin). Each test seen failing
   first on the code before U3. */
import { describe, it, expect } from 'vitest'
import { withThird, third, signInAs, PID, ACCT } from '../test-support/msq-world'
import { usersView, filterCount, NO_FILTER, seatOf, type UsersFilter } from './usersfilter-model'
import { usersListOf, hasUsersRow } from './userslist-model'
import { saveAccess, updateAccount, accountsLoad } from '../state/accounts'
import { unitsLoad, todayIso, unitById, addUnit, placeOfOn } from '../state/units'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { updatePersonField } from '../state/quals-write'
import { rosterOf } from '../engine/roster'
import { PEOPLE } from '../engine/people'

withThird()

const P = (pid: string): any => (PEOPLE as any)[pid]
const num = (u: string) => String(unitById(u)?.num ?? u)
const today = () => todayIso()
const view = (unit: string, q = '', f: UsersFilter = NO_FILTER) => usersView(unit, today(), q, f)
const foldOf = (unit: string, of: string, q = '', f: UsersFilter = NO_FILTER) => view(unit, q, f).folds.find(x => x.unit === of)
const inGroups = (unit: string, pid: string, q = '', f: UsersFilter = NO_FILTER) => view(unit, q, f).groups.some(g => g.rows.includes(pid))
const inFolds = (unit: string, pid: string, q = '', f: UsersFilter = NO_FILTER) => view(unit, q, f).folds.some(x => x.rows.includes(pid))
/* the live men of a squadron, read straight from the roster — the test's own count, never the model's */
const liveOf = (u: string) => rosterOf(u, today()).filter(pid => { const p = P(pid); return p && !p.special && !p.deleted && !p.archived })
const byCs = (x: string, y: string) => String(P(x).cs).localeCompare(String(P(y).cs))

describe('R1 — one folded group for each other squadron, live men only', () => {
  it('Kestrel (149\'s own admin) on 149\'s page: a group for 142 and one for 150, each its live men A to Z with its live count', () => {
    signInAs('kestrel')
    const v = view('u149')
    expect(v.folds.map(x => num(x.unit)), 'the groups').toEqual(['142', '150'])
    for (const x of v.folds) {
      expect(x.count, `${num(x.unit)}'s count is its own page's heading count`).toBe(usersListOf(x.unit, today(), '').count)
      expect(x.rows, `${num(x.unit)}'s men, A to Z`).toEqual([...liveOf(x.unit)].sort(byCs))
      expect(x.rows.length, `${num(x.unit)}'s rows match its count`).toBe(x.count)
      expect(x.matched, 'no search: nothing matched').toBe(false)
    }
    expect(foldOf('u149', 'u142')!.head).toBe(`142 · ${usersListOf('u142', today(), '').count} people`)
  })
  it('the singular: 150\'s one man reads "150 · 1 person"', () => {
    signInAs('kestrel')
    expect(foldOf('u149', third.u150)!.head).toBe('150 · 1 person')
    expect(foldOf('u149', third.u150)!.rows).toEqual([PID.mako])
  })
  /* (RE-POINTED BY NAME AT U5'S PASS B1 — the U5 brief's R3, his D2652 N3 e and N4, V31: a Plan holder leaves 149's People
     for "From other squadrons"; he still stands under 142 too) */
  it('decision 1, as U5 moves it: Hunter (142\'s admin, Plan of 149) stands in 149\'s "From other squadrons", not on People, and under 142 too (re-pointed at U5 B1)', () => {
    signInAs('kestrel')
    expect(inGroups('u149', PID.hunter), 'not on People').toBe(false)
    expect(view('u149').others.rows, 'in the block').toContain(PID.hunter)
    expect(foldOf('u149', 'u142')!.rows, 'under 142').toContain(PID.hunter)
  })
  it('Osprey (149\'s member) archived: in no group seen from 142\'s or 150\'s page, 149\'s count leaves him out, and 142\'s Archived fold never holds him (R6)', () => {
    signInAs('kestrel')
    const before = usersListOf('u149', today(), '').count
    expect(archivePerson(PID.osprey).bad, 'setup: Kestrel archives Osprey').toBeNull()
    unitsLoad(); accountsLoad()
    signInAs('saber')
    for (const page of ['u142', third.u150]) {
      expect(inFolds(page, PID.osprey), `not under 149 on ${num(page)}'s page`).toBe(false)
      expect(inFolds(page, PID.osprey, 'osp'), `nor found there by his callsign on ${num(page)}'s page`).toBe(false)
      expect(foldOf(page, 'u149')!.count, `149's count on ${num(page)}'s page`).toBe(before - 1)
      expect(view(page, 'osp').archived, `not in ${num(page)}'s Archived fold`).not.toContain(PID.osprey)
    }
    expect(view('u149').archived, 'in 149\'s own Archived fold').toContain(PID.osprey)
  })
  it('a deleted man and the placeholders are in no group', () => {
    signInAs('kestrel')
    const merlin = 'mer9'
    expect(foldOf('u142', 'u149')!.rows, 'the premise: Merlin (149) is under 149 on 142\'s page').toContain(merlin)
    expect(deletePerson(merlin), 'setup: Kestrel deletes Merlin').toBeNull()
    unitsLoad(); accountsLoad()
    signInAs('saber')
    for (const page of ['u142', 'u149', third.u150]) {
      const all = view(page).folds.flatMap(x => x.rows)
      expect(all, `no Merlin on ${num(page)}'s page`).not.toContain(merlin)
      expect(all.filter(pid => P(pid)?.special), `no placeholder on ${num(page)}'s page`).toEqual([])
    }
  })
  it('decision 4: a squadron with nobody live has no group', () => {
    signInAs('saber')
    const made = addUnit('151', placeOfOn('u142', today())!.id, ACCT.kestrel)
    expect(made, 'setup: Saber makes 151, Kestrel its first admin').toMatchObject({ ok: true })
    unitsLoad(); accountsLoad()
    expect(usersListOf(String((made as any).id), today(), '').count, 'the premise: nobody lives on 151').toBe(0)
    expect(view('u142').folds.map(x => num(x.unit)), 'no group for 151').toEqual(['149', '150'])
  })
})

describe('R2 — the groups in the one order: his home first, then by number (D2730 Q1)', () => {
  it('Mako (150\'s own admin), given Plan of 149 by Kestrel (149\'s own admin): on 149\'s page 150 before 142', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: Kestrel gives Mako Plan of 149').toBeNull()
    signInAs('mako')
    expect(view('u149').folds.map(x => num(x.unit))).toEqual(['150', '142'])
  })
  it('Hunter (142\'s admin, Plan of 149) on 149\'s page: 142, then 150', () => {
    signInAs('hunter')
    expect(view('u149').folds.map(x => num(x.unit))).toEqual(['142', '150'])
  })
  it('Saber (master admin, home 142) on 150\'s page: 142, then 149', () => {
    signInAs('saber')
    expect(view(third.u150).folds.map(x => num(x.unit))).toEqual(['142', '149'])
  })
})

describe('R4 — a man of another squadron is found by his callsign only (D2730 Q9)', () => {
  /* (re-pointed by name at U5's Pass B2 — D2652 N13 d, the U5 brief's R6: Ranger holds View of 149, so his callsign
     finds him in "From other squadrons"' "View only" alone while the search is typed — 142's group no longer matched on
     him, its count still whole; the sign-in half unchanged) */
  it('Ranger (142\'s member) given the sign-in zebra.quagga@mail: "zebra" on 149\'s page finds him nowhere; "ranger" finds him in "View only" alone (re-pointed at U5 B2 — R6)', () => {
    signInAs('saber')
    expect(updateAccount(ACCT.ranger, { name: 'zebra.quagga@mail' }), 'setup: Saber renames Ranger\'s sign-in').toBeNull()
    accountsLoad()
    signInAs('kestrel')
    expect(inGroups('u149', PID.ranger, 'zebra'), 'not on People').toBe(false)
    expect(inFolds('u149', PID.ranger, 'zebra'), 'in no group').toBe(false)
    expect(view('u149', 'zebra').folds.some(x => x.matched), 'no group matched').toBe(false)
    expect(view('u149', 'ranger').viewOnly.rows, 'his callsign finds him in "View only"').toEqual([PID.ranger])
    expect(foldOf('u149', 'u142', 'ranger')!.rows, 'shown once: not under 142 (R6)').toEqual([])
    expect(foldOf('u149', 'u142', 'ranger')!.matched, '142 not matched (R6)').toBe(false)
    expect(foldOf('u149', third.u150, 'ranger')!.matched, '150 not matched').toBe(false)
    expect(foldOf('u149', 'u142', 'ranger')!.count, 'the count stays whole while searching (D2652 N13)').toBe(usersListOf('u142', today(), '').count)
  })
  it('pin: "osp" and Osprey\'s own sign-in name still find Osprey (149\'s member) on 149\'s page', () => {
    signInAs('kestrel')
    expect(inGroups('u149', PID.osprey, 'osp')).toBe(true)
    expect(inGroups('u149', PID.osprey, 'us9')).toBe(true)
  })
  /* (re-pointed by name at U5's Pass B1 — the U5 brief's R3, R5: his People copy is now his row in "From other squadrons",
     matched by his callsign only, as every man of another squadron is. Re-pointed again at U5's Pass B2 — D2652 N13 d,
     R6: his callsign finds him in the block alone while the search is typed) */
  it('Hunter\'s (142\'s admin, Plan of 149) sign-in "ad2" on 149\'s page finds him neither in the block nor under 142; "hunt", his callsign, finds him in the block alone (re-pointed at U5 B2 — R6)', () => {
    signInAs('kestrel')
    expect(view('u149', 'ad2').others.rows.includes(PID.hunter), 'not in the block by his sign-in').toBe(false)
    expect(inFolds('u149', PID.hunter, 'ad2'), 'nor under 142').toBe(false)
    expect(view('u149', 'hunt').others.rows.includes(PID.hunter), 'in the block by his callsign').toBe(true)
    expect(foldOf('u149', 'u142', 'hunt')!.rows, 'shown once: not under 142 (R6)').not.toContain(PID.hunter)
  })
  it('pin: on his own squadron\'s page a man is still found by his sign-in (Hunter, "ad2", on 142\'s page)', () => {
    signInAs('saber')
    expect(inGroups('u142', PID.hunter, 'ad2')).toBe(true)
  })
})

describe('R3 — the Squadron tick is retired (D2654 E8)', () => {
  it('the filter has Seat, CAT and Role only, and its count is theirs', () => {
    expect(Object.keys(NO_FILTER), 'no Squadron group').toEqual(['seat', 'cat', 'role'])
    expect(filterCount({ seat: ['Pilots'], cat: ['IP'], role: ['member'] })).toBe(3)
    expect(filterCount(NO_FILTER)).toBe(0)
  })
  /* (re-pointed by name at U5's Pass B2 — D2652 N13 d, R6: Ranger, holding View of 149, found by the search stands in
     "View only" alone; the "Showing" half unchanged) */
  it('"Showing n of m" counts the page\'s own list: Kestrel on 149\'s page, "ranger" typed, Pilots ticked — 0 of 0, Ranger in "View only" (re-pointed at U5 B2 — R6)', () => {
    signInAs('kestrel')
    const v = view('u149', 'ranger', { ...NO_FILTER, seat: ['Pilots'] })
    expect([v.shown, v.of, v.line], 'the page\'s own list').toEqual([0, 0, 'Showing 0 of 0'])
    expect([v.viewOnly.rows, v.folds.find(x => x.unit === 'u142')!.rows]).toEqual([[PID.ranger], []])
    expect(v.people, '"People · N" — 149\'s own').toBe(usersListOf('u149', today(), '').count)
  })
  it('the ticks hide rows inside a group as on the list: WSOs ticked, 142\'s group holds its WSOs alone', () => {
    signInAs('kestrel')
    const f: UsersFilter = { ...NO_FILTER, seat: ['WSOs'] }
    const rows = foldOf('u149', 'u142', '', f)!.rows
    expect(rows.length, 'the premise: 142 has WSOs').toBeGreaterThan(0)
    expect(rows.every(pid => seatOf(pid) === 'WSOs')).toBe(true)
    expect(foldOf('u149', 'u142', '', f)!.count, 'the count stays whole while ticking (D2652 N13)').toBe(usersListOf('u142', today(), '').count)
  })
})

describe('decision 14 — the CAT choices come from everyone the filter governs, the groups\' men included', () => {
  it('Kestrel on 149\'s page is offered a CAT only 142 holds, and its tick keeps 142\'s men of it alone', () => {
    signInAs('kestrel')
    const catOf = (pid: string) => (seatOf(pid) === 'Personnel' ? null : (P(pid)?.q ? String(P(pid).q) : null))
    const mine = new Set(usersListOf('u149', today(), '').own.concat(usersListOf('u149', today(), '').planners).map(catOf))
    const only142 = [...new Set(liveOf('u142').map(catOf))].filter((c): c is string => !!c && !mine.has(c))
    expect(only142.length, 'the premise: a CAT 142 holds and 149 does not').toBeGreaterThan(0)
    expect(view('u149').cats, 'offered').toEqual(expect.arrayContaining(only142))
    const f: UsersFilter = { ...NO_FILTER, cat: [only142[0]!] }
    const v = view('u149', '', f)
    expect(v.groups[0]!.rows, 'none of 149\'s own').toEqual([])
    const rows = v.folds.find(x => x.unit === 'u142')!.rows
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every(pid => catOf(pid) === only142[0])).toBe(true)
  })
  /* (fix round 1 — the read of four's Astra 2: the same ticks govern the Archived fold, so its men's CATs are offered —
     the page's own archived men's, never another squadron's: R6) */
  it('a CAT only an archived man holds: offered on his own squadron\'s page, whose Archived fold its tick keeps him in; pin: not on another squadron\'s page', () => {
    signInAs('saber')
    const man = liveOf('u142').find(pid => seatOf(pid) !== 'Personnel' && !([PID.saber, PID.hunter, PID.ranger] as string[]).includes(pid))!
    expect(view('u142').cats.concat(view('u149').cats), 'the premise: nobody holds FI').not.toContain('FI')
    expect(updatePersonField(man, { cat: 'FI' } as any), 'setup: Saber makes him CAT FI').toBeNull()
    expect(archivePerson(man).bad, 'setup: and archives him').toBeNull()
    unitsLoad(); accountsLoad()
    expect(view('u142').cats, 'offered on 142\'s page').toContain('FI')
    expect(view('u142', '', { ...NO_FILTER, cat: ['FI'] }).archived, 'its tick keeps him in 142\'s Archived fold').toEqual([man])
    expect(view('u149').cats, 'pin: not on 149\'s page').not.toContain('FI')
  })
})

describe('R8 — a live man in one of the page\'s groups has a row there (hasUsersRow, D2730 Q4)', () => {
  it('Kestrel gives, then ends, Mako\'s (150\'s own admin) Plan of 149: he still has a row on 149\'s page, under 150', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: given').toBeNull()
    expect(saveAccess(ACCT.mako, { grants: { u149: 'none' } }), 'setup: ended').toBeNull()
    expect(hasUsersRow('u149', today(), PID.mako)).toBe(true)
  })
  it('pin: an archived or a deleted man of another squadron has none (D1691)', () => {
    signInAs('saber')
    expect(archivePerson(PID.ranger).bad, 'setup: Saber archives Ranger').toBeNull()
    expect(deletePerson('mer9'), 'setup: Saber deletes Merlin (149)').toBeNull()
    unitsLoad(); accountsLoad()
    expect(hasUsersRow('u149', today(), PID.ranger), 'archived Ranger').toBe(false)
    expect(hasUsersRow('u142', today(), 'mer9'), 'deleted Merlin').toBe(false)
  })
})
