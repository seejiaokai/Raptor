/* WHAT THE NOTE OF AN ENDED CHANGE IS MADE FROM (his D4590, D4611), read as the note is said: each thing his change changed, before it, after it and today; what became of the
   man it was about; what the later change was. The sentences are in undo/notes.ts. Compared by what he reads on screen, never by a record's id: a right given again has a
   new row, a squadron added again a new id. */
import type { Change } from '../command'
import type { EndedNote, NoteThing, Way } from '../undo/notes'
import type { UndoEntry } from '../undo/types'
import { PEOPLE, callsignTakenBy } from '../engine/people'
import { ACCOUNT_PFX, accountById, accountOfPid, addAccount, masterChangeProblem, otherSquadronPersonProblem, roleBoxWords, saveAccess, updateAccount, type AccountRole } from './accounts'
import { addUnit, moveUnit, placeById, setPlace, todayIso, unitById, unitRows, units } from './units'
import { PLACE_PFX, cityOf, moveFrom, placeIdOn } from './units-model'
import { accessFacts, standsNow, type Fact, type FactKind } from './access-change'
import { mayEditQualsOf, mayRenameCallsign } from './perms'

const USERS = 'Admin → Users', SQUADRONS = 'Admin → Squadrons'
const MAN: ReadonlySet<FactKind> = new Set<FactKind>(['signin', 'name', 'role', 'master', 'on', 'right'])
const said = (v: unknown): string | null => (v == null ? null : String(v))
/* a record as the change left it, or found it */
const image = (e: UndoEntry, id: string): any => { const l = e.forward.filter(c => c.collection === 'settings' && String(c.id) === id); return l.at(-1)?.after ?? l[0]?.before ?? null }

/* the kind of the later change, the first that fits: a squadron added (that Save gives its first admin a right too), a place, the roster (a callsign; a man added, archived,
   posted out, restored or deleted, as his own record says), else access */
const rosterRow = (c: Change): boolean => {
  const b: any = c.before, a: any = c.op === 'delete' ? null : c.after
  return c.collection === 'lw.postouts' || c.collection === 'lwx.profile' || (c.collection === 'people' && (!b || !a || !!b.archived !== !!a.archived || !!b.deleted !== !!a.deleted))
}
function laterOf(by: UndoEntry): EndedNote['later'] {
  const kinds = new Set(accessFacts(by.forward).map(f => f.kind)), has = (...k: FactKind[]) => k.some(x => kinds.has(x))
  return has('squadron') ? 'squadron' : has('at', 'place', 'placeName', 'placeTz') ? 'place' : has('callsign') || by.forward.some(rosterRow) ? 'roster' : 'access'
}

/* a place by its name on screen; one no longer there (its adding undone), by the name it had */
const placeOf = (e: UndoEntry, id: unknown): { name: string; tz: string } | null => (id == null ? null : placeById(String(id)) ?? image(e, PLACE_PFX + String(id)))
const placeSaid = (e: UndoEntry, id: unknown): string | null => said(placeOf(e, id)?.name)
/* …and places said beside each other: two of one name take their city too, "Home base (Darwin)", else the note read "still set to Home base, not Home base" and called a
   move that stood already undone (the full check, 27 Dec 26). Two of one name and one time zone are the same to him.
   Said alike only where they are the same: a place may itself be called "Home base (Darwin)", so where the city does not tell them apart every one takes it, and at the last the
   whole time zone. The note compares these words. */
type Spot = { name: string; tz: string }
const placesSaid = (e: UndoEntry, ids: unknown[]): (string | null)[] => {
  const ps = ids.map(id => placeOf(e, id)), city = (p: Spot) => `${p.name} (${cityOf(p.tz)})`
  const ways = [(p: Spot) => (ps.some(q => q && q.name === p.name && q.tz !== p.tz) ? city(p) : p.name), city, (p: Spot) => `${p.name} (${p.tz})`]
  const say = ways.find(w => ps.every(p => ps.every(q => !p || !q || w(p) !== w(q) || (p.name === q.name && p.tz === q.tz)))) ?? ways[2]!
  return ps.map(p => (p ? say(p) : null))
}
/* where a squadron would then have been without the move: where its other rows put it, where it had no move of its own for that day before */
const wasAt = (f: Fact): unknown => {
  if (f.was != null) return f.was
  const rows = unitRows()
  return placeIdOn({ ...rows, unitplaces: rows.unitplaces.filter(p => p.unit !== f.of || p.from !== f.at) }, f.of, f.at!)
}
const personOf = (e: UndoEntry, f: Fact): string => (f.kind === 'callsign' ? f.of : String(accountById(f.of)?.pid ?? e.holders?.[f.of]?.pid ?? image(e, ACCOUNT_PFX + f.of)?.pid ?? ''))

/* THE THINGS HE CHANGED, as he would count them: a sign-in given is one, whatever its record holds; the Role box is one (Member, Admin, Master admin); a squadron added is
   one, with its place and its first admin's Plan; a squadron moved to a new place is two. A right the app ended with a role is a thing of its own. Each says what is left
   to compare, and where he can change it: that page's own door is asked, and nothing is saved. Null: more than one, or one no sentence of his was written for. */
function thingOf(e: UndoEntry, facts: Fact[], dir: Way): NoteThing | null {
  const undo = dir === 'undo', f = facts[0]!
  const sides = (was: string | null, is: string | null) => (undo ? { want: was, other: is } : { want: is, other: was })
  const ask = (page: string, refused: unknown): string | null => (refused ? null : page)
  if (facts.some(x => x.kind === 'squadron')) {
    if (facts.filter(x => x.kind === 'squadron').length > 1) return null
    const s = facts.find(x => x.kind === 'squadron')!, num = said(s.is ?? s.was)!, a = facts.find(x => x.kind === 'at')
    const first = e.forward.map(c => c.after as any).find(v => v?.first && v.unit === s.of)
    const place = a && placeById(String(a.is)) ? String(a.is) : image(e, PLACE_PFX + String(a?.is))
    return { kind: 'squadron', about: num, ...sides(said(s.was), said(s.is)), now: units().find(u => u.num === num)?.num ?? null, page: undo ? null : ask(SQUADRONS, !addUnit(num, place, first?.account, true).ok) }
  }
  const pid = personOf(e, f), cs = String((PEOPLE as any)[pid]?.cs ?? ''), a = accountById(f.of) ?? accountOfPid(pid)
  const given = facts.find(x => x.kind === 'signin')
  if (given) {
    if (given.was != null && given.is != null || facts.some(x => x.of !== f.of || x.kind === 'right')) return null
    const row = image(e, ACCOUNT_PFX + f.of), now = a ? (a.on === false ? 'off' : 'on') : null
    return { kind: 'signin', about: cs, ...sides(given.was == null ? null : 'on', given.is == null ? null : 'on'), now, page: ask(USERS, undo ? a && updateAccount(a.id, { on: false }, true) : addAccount(row?.name, pid, row?.role as AccountRole, true)) }
  }
  if (facts.every(x => x.kind === 'role' || x.kind === 'master') && facts.every(x => x.of === f.of)) {
    const rows = e.forward.filter(c => String(c.id) === ACCOUNT_PFX + f.of), side = sides(roleBoxWords(rows[0]?.before), roleBoxWords(rows.at(-1)?.after)), master = side.want === 'Master admin'
    return { kind: 'role', about: cs, ...side, now: roleBoxWords(a, true), page: ask(USERS, saveAccess(f.of, { role: side.want === 'Member' ? 'main' : 'admin', master }, true)) }
  }
  if (facts.length > 1) return null
  const now = said(standsNow(f)), of = String(f.of)
  switch (f.kind) {
    case 'right': {
      const num = unitById(f.at!)?.num, side = sides(said(f.was), said(f.is))
      return num ? { kind: 'right', about: cs, of: num, ...side, now, page: ask(USERS, saveAccess(of, { grants: { [f.at!]: side.want === 'admin' ? 'plan' : side.want === 'view' ? 'view' : 'none' } }, true)) } : null
    }
    case 'on': { const on = (v: unknown) => (v ? 'on' : 'off'), side = sides(on(f.was), on(f.is)); return { kind: 'on', about: cs, ...side, now: a?.on === false ? 'off' : 'on', page: ask(USERS, updateAccount(of, { on: side.want === 'on' }, true)) } }
    case 'name': { const side = sides(said(f.was), said(f.is)); return { kind: 'name', about: cs, ...side, now, page: ask(USERS, saveAccess(of, { name: side.want! }, true)) } }
    case 'callsign': {
      /* (an archived man's callsign is changed on his own row on Admin → Users, D295, D310) */
      const side = sides(said(f.was), said(f.is)), gone = !!(PEOPLE as any)[of]?.archived
      return { kind: 'callsign', about: cs, ...side, now, taken: !!callsignTakenBy(side.want, of), page: ask(gone ? USERS : 'Quals', otherSquadronPersonProblem(of) || masterChangeProblem(of) || !mayEditQualsOf(of) || !mayRenameCallsign()) }
    }
    case 'at': {
      /* (the place that counts from tomorrow: what the squadron's own form shows, and what a move made there changes) */
      const was = wasAt(f), to = undo ? was : f.is, num = unitById(of)?.num, next = placeIdOn(unitRows(), of, moveFrom(todayIso()))
      const [before, after, now] = placesSaid(e, [was, f.is, next])
      return num && before && after ? { kind: 'at', about: num, ...sides(before, after), now: now ?? null, page: ask(SQUADRONS, !moveUnit(of, String(to), true).ok) } : null
    }
    case 'placeName': case 'placeTz': {
      const p = placeById(of); if (!p) return null
      const side = sides(said(f.was), said(f.is)), page = ask(SQUADRONS, !setPlace({ id: of, name: f.kind === 'placeName' ? side.want! : p.name, tz: f.kind === 'placeTz' ? side.want! : p.tz }, true).ok)
      return f.kind === 'placeName' ? { kind: 'placeName', about: p.name, ...side, now, page } : { kind: 'placeTz', about: p.name, want: cityOf(side.want!), other: cityOf(side.other!), now: cityOf(now!), page }
    }
    default: return null
  }
}

/** `e` his change, `by` the later one that ended it (itself: the fallback) */
export function endedOf(e: UndoEntry, by: UndoEntry, dir: Way): EndedNote {
  const out: EndedNote = { dir, later: by === e ? 'none' : laterOf(by), on: unitById(by.madeOn)?.num ?? null }
  if (by === e) return out
  const facts = accessFacts(e.forward), squadron = facts.some(f => f.kind === 'squadron')
  /* (of a squadron added, the man given its Plan is not who the note is about) */
  const about = squadron ? undefined : facts.find(f => MAN.has(f.kind) || f.kind === 'callsign')
  const man: any = about && (PEOPLE as any)[personOf(e, about)], cs = String(man?.cs ?? '')
  if (man?.deleted) return { ...out, deleted: cs }
  if (man?.archived && MAN.has(about!.kind)) return { ...out, archived: cs }
  /* (a master admin's View and Plan are gone from the records, though he has all of it: never read as put back) */
  const master = !!about && !!accountById(about.of)?.master
  const thing = thingOf(e, facts, dir)
  if (!thing) return { ...out, several: { of: man ? cs : null, back: facts.every(f => !(master && f.kind === 'right') && same(e, f, dir)) } }
  if (master && thing.kind === 'right') return { ...out, master: cs }
  return { ...out, thing }
}
/* one of several things, back as he would have it */
function same(e: UndoEntry, f: Fact, dir: Way): boolean {
  if (f.kind !== 'at') return standsNow(f) === (dir === 'undo' ? f.was : f.is)
  const [now, want] = placesSaid(e, [placeIdOn(unitRows(), f.of, moveFrom(todayIso())), dir === 'undo' ? wasAt(f) : f.is])
  return now === want
}

/** a squadron's move this step holds: its number and the place it moved to, as read today. A squadron added holds none: its first place is no move. */
export function moveIn(e: UndoEntry): { num: string; place: string } | null {
  const facts = accessFacts(e.forward), f = facts.some(x => x.kind === 'squadron') ? undefined : facts.find(x => x.kind === 'at')
  const num = f && unitById(f.of)?.num, place = f && placeSaid(e, f.is)
  return num && place ? { num, place } : null
}
