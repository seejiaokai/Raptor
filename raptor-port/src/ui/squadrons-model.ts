/* ADMIN → SQUADRONS — WHAT THE PAGE READS (batch 1's second half, plan §6 — P2, PG1, D2196, D2298, D2306, D2308, D2336;
   pictures b1-3, b1-4, b1-9, b1-10, p7). Pure reads, no screen: ui/SquadronsPanel.tsx draws what this answers.

   - `squadronRows` — each squadron, his home first then by number (D2730 Q1), its place today and its people AS OF
     TODAY (his D3100, 2 Dec 26 — U6 Pass E; D2328's rule): its live men, a man leaving counted until his posting-out
     date, one arriving only from his post-in date (ui/usersfilter-model.ts countToday — the one rule, which Admin →
     Users' other squadrons' headings read too, his D3128) — "Home base · 61 people"; with Heron's post-in to 149 still to
     come, "Home base · 9 people" for 149, and 142's heading "149 · 9 people". Users' own "People · N" leaves out the men
     under Outgoing as well (D3081), so the two differ while a man is leaving ("10 people" here, "People · 9" there —
     pinned in msq-s2-u5-model.test.ts); and whether it has an admin of its own (`noAdmin` — his D4720, below);
   - `noAdminLine` — the line at the top of Admin → Users while the page's squadron has none (the same ruling);
   - `placeRows` — each place, A to Z, its grey line the squadrons at it (today or from a later day — a move saved for
     tomorrow counts, as the time zone's door reads it: units-model.ts unitsAtPlace) then its time zone for today:
     "142 · 149 · Perth · GMT+8";
   - `tzLabel` / `tzChoices` — a time zone picked by name and shown as GMT+X for today (D2165, D2298): "Darwin · GMT+9:30";
     the list is every zone the browser knows (Intl), never a list kept here that could drift from it;
   - `firstAdminChoices` — "+ New squadron"'s "Give Plan to": the admins of the squadrons there are, offered only where the
     door would take him (state/units.ts firstAdminProblem — not a master admin, not moving tomorrow; §15 D14), switched
     on, "Hunter · 142";
   - `newSqnNote` — the form's line, D4720's words with the number typed filled in (the drawn faded "150" while none is
     typed), and b1-10's "Saved together: …" first where a new place is made with it. */
import { PEOPLE } from '../engine/people'
import { ACCOUNTS_LIST, mayGivePlanNow } from '../state/accounts'
import { units, places, unitRows, placeOfOn, unitById, homeOn, firstAdminProblem, ownAdminIn, plannersIn, todayIso } from '../state/units'
import { cityOf, gmtLabel, unitsAtPlace, validTz, squadronOrder } from '../state/units-model'
import { myHomeOn, inSquadronOrder, adminOfUnit, pageUnit } from '../state/perms'
import { countToday } from './usersfilter-model'

/* the drawn faded example in the number box (b1-9), and the number the line names until one is typed */
export const NUM_EXAMPLE = '150'
/* the last choice of every Place list (D2298): it opens the new place's name and time zone in the same form */
export const NEW_PLACE = '+new'

/* (by number — the first admin's list below is a list of people, ordered by their squadron's number then callsign; the
   lists of squadrons on this page take the one order, his D2730 Q1: state/perms.ts myHomeOn / inSquadronOrder) */
const byNum = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true })
const numOf = (u: string) => unitById(u)?.num ?? u

/* A SQUADRON WITH NO ADMIN OF ITS OWN (his D4720, 28 Dec 26 — "1A": keep reminding master admins until they make one). Read
   from what is saved now, at every draw, never from an event, so it goes the moment one is made and comes back should that
   ever end. null — it has one, his sign-in suspended or not (his own row shows that); 'some' — none, and somebody who holds
   Plan of it can sign in; 'nobody' — only a master admin can plan it. Who counts is the last-admin rule's own reading
   (state/lastadmin.ts), never a second one here */
const person = (pid: string): any => (PEOPLE as any)[pid]
export type NoAdmin = null | 'some' | 'nobody'
export function noAdminOn(unit: string, iso: string): NoAdmin {
  if (ownAdminIn(unitRows(), ACCOUNTS_LIST, person, unit, iso)) return null
  return plannersIn(unitRows(), ACCOUNTS_LIST, person, unit, iso).plan.length ? 'some' : 'nobody'
}
/* the line at the top of Admin → Users, of the squadron THAT PAGE lists (pageUnit 'own' — never the one in view: Hunter,
   who only views 150, picks it and still sees 142's people): how to make one, to whoever may; to a Plan holder, whom to ask;
   null to anyone else, and where it has one */
export function noAdminLine(): string | null {
  const u = pageUnit('own')
  if (!unitById(u) || !noAdminOn(u, todayIso())) return null
  if (mayGivePlanNow(u)) return `${numOf(u)} has no admin of its own. Post someone out to ${numOf(u)} or add a person if needed. Tap their name below and set Role to Admin.`
  return adminOfUnit(u) ? `You plan ${numOf(u)}, but it has no admin of its own. Ask a master admin to make one.` : null
}

export interface SquadronRow { id: string; num: string; sub: string; noAdmin: NoAdmin }
export function squadronRows(iso: string): SquadronRow[] {
  /* (his home first, then by number — the one order, D2730 Q1) */
  return squadronOrder(units(), myHomeOn(iso), u => u.id, u => u.num).map(u => {
    const n = countToday(u.id, iso)
    const place = placeOfOn(u.id, iso)
    return { id: u.id, num: u.num, sub: [place?.name, `${n} ${n === 1 ? 'person' : 'people'}`].filter(Boolean).join(' · '), noAdmin: noAdminOn(u.id, iso) }
  })
}

/* "Australia/Perth" → "Perth"; "America/Argentina/Buenos_Aires" → "Buenos Aires" */
export { cityOf }
export const tzLabel = (tz: string, iso: string): string => { const g = gmtLabel(tz, iso); return g ? `${cityOf(tz)} · ${g}` : cityOf(tz) }

export interface PlaceRow { id: string; name: string; tz: string; sub: string; at: string[] }
export function placeRows(iso: string): PlaceRow[] {
  const r = unitRows()
  return [...places()].sort((a, b) => a.name.localeCompare(b.name)).map(p => {
    const at = inSquadronOrder(unitsAtPlace(r, p.id, iso), iso)
    return { id: p.id, name: p.name, tz: p.tz, at, sub: [...at.map(numOf), tzLabel(p.tz, iso)].join(' · ') }
  })
}

/* every time zone the browser knows, by its city's name; `keep` — a zone already in use, kept on the list even where
   this browser's list leaves it out (an old alias such as "Asia/Calcutta") */
export interface TzChoice { tz: string; label: string }
let ZONES: string[] | null = null
const zones = (): string[] => {
  if (!ZONES) {
    const sv = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf
    let all: string[] = []
    try { all = sv ? sv('timeZone') : [] } catch { all = [] }
    ZONES = all.filter(z => z.includes('/') && validTz(z))
  }
  return ZONES
}
export function tzChoices(iso: string, keep: readonly string[] = []): TzChoice[] {
  const set = new Set(zones())
  for (const z of keep) if (validTz(z)) set.add(z)
  return [...set].map(tz => ({ tz, label: tzLabel(tz, iso) })).sort((a, b) => a.label.localeCompare(b.label) || a.tz.localeCompare(b.tz))
}

export interface AdminChoice { id: string; label: string }
export function firstAdminChoices(iso: string): AdminChoice[] {
  const out: (AdminChoice & { n: string; cs: string })[] = []
  for (const a of ACCOUNTS_LIST) {
    /* (the door's own check decides it: an admin today, not a master admin, not moving tomorrow) */
    if (a.on === false || firstAdminProblem(a.id)) continue
    const p = (PEOPLE as any)[a.pid]
    if (!p || p.deleted || p.archived) continue
    const home = homeOn(String(a.pid), iso)
    const n = home ? numOf(home) : ''
    const cs = String(p.cs)
    out.push({ id: a.id, label: n ? `${cs} · ${n}` : cs, n, cs })
  }
  return out.sort((x, y) => byNum(x.n, y.n) || x.cs.localeCompare(y.cs)).map(({ id, label }) => ({ id, label }))
}

/* D4720 (in place of D2306's "… so 150 starts with an admin", which was not so: a Plan holder is not its admin, and cannot
   make one — D2626): what he gets, what he cannot do, and what the master admin does next; before one is picked, "The admin
   you pick"; a new place made with it says so first (b1-10) */
export function newSqnNote(num: string, adminCs: string | null, newPlaceName: string | null): string {
  const n = num.trim() || NUM_EXAMPLE
  const who = adminCs || 'The admin you pick'
  const gets = `${who} gets Plan of ${n}, full access to it, but cannot make its admins. Once saved, make one on ${n}'s Admin → Users.`
  if (newPlaceName == null) return gets
  const name = newPlaceName.trim()
  return `Saved together: ${n} and its new place${name ? `, ${name}` : ''}. ${gets}`
}
