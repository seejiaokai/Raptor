/* The Raptor side of the people bridge (9 Sep 26, the person → Tracker link).
   This file imports the engine, so it is imported by TrackerPage.tsx ONLY —
   never by anything under tracker/app or tracker/components, which are the
   lazy chunk and must stay free of Raptor's store (tracker.test.tsx guards
   that by reading the sources). It projects PEOPLE into the few fields the
   Tracker's + Add dialog shows and files, and re-projects on every Raptor
   notify; the bridge's own signature guard makes an unrelated notify free. */
import { HOOKS } from '../engine/hooks'
import { inputsTouching, isDownchit, isUpchit, inpType, leadOf } from '../engine/inputs'
import { unitPeople, rosterToday } from '../engine/roster'
import { PEOPLE } from '../engine/people'
import { storageUnit, onStorageDoorMoved } from './storage.js'
import { medStartOrd, medEndOrd, firstEndOrd, firstEndIso, ordShift } from '../engine/medical'
import { subscribe, notify as raptorNotify } from '../state/store'
import { puck } from '../ui/html'
import { setPeople, setPuckOf, setWhoami, setWhoamiId, setGonePeople, setMedInputs } from './people.js'
import { setTrackerAdmin } from './role.js'
import { roleOf, pageUnit } from '../state/perms'

export type TrackerPerson = { id: string; cs: string; seat: string; q: string; sxo: boolean }

/* Who is offered: every non-archived, non-sentinel, non-ground body — the
   people who could be placed on a course. Ground crew are skipped by seat as
   well as by `pers` because seat 'GND' is what every personnel branch reads
   (people.ts). OCU-category first — the trainees are who this dialog is for —
   then pilots before WSOs, then callsign, so the list reads the way the
   squadron's own roster does. */
export function projectForTracker(people: any): TrackerPerson[] {
  const out: TrackerPerson[] = []
  for (const id of Object.keys(people || {})) {
    const p = people[id]
    if (!p || p.archived || p.special || p.pers || p.seat === 'GND') continue
    out.push({ id, cs: String(p.cs || id), seat: String(p.seat || ''), q: p.q || '', sxo: !!p.sxo })
  }
  const seatRank = (s: string) => (s === 'FCP' ? 0 : s === 'RCP' ? 1 : 2)
  out.sort((a, b) =>
    ((a.q === 'OCU' ? 0 : 1) - (b.q === 'OCU' ? 0 : 1))
    || (seatRank(a.seat) - seatRank(b.seat))
    || a.cs.localeCompare(b.cs))
  return out
}

/* EVERY PERSON THE APP HOLDS, by his fixed id, with the callsign he has now (his D4900, 31 Dec 26 — [TRK-NO-TYPED-STUDENT]):
   what names a student already on a course, whichever squadron he is on, archived and deleted men too. Never who is offered:
   that is projectForTracker's list alone. Only the sentinels (ALL, ALL AVAIL) are left out: they are nobody. */
export type TrackerName = { id: string; cs: string; archived: boolean; deleted: boolean; face: string }
export function directoryForTracker(people: any): TrackerName[] {
  return Object.keys(people || {}).filter(id => people[id] && !people[id].special)
    .map(id => { const p = people[id]
      return { id, cs: String(p.cs || id), archived: !!p.archived, deleted: !!p.deleted, face: [p.seat, p.q, !!p.pers, !!p.san, !!p.sxo].join() } })
}

/* HIS PUCK ON THE STUDENTS CARD (his D4901, 31 Dec 26: "build the two per row pucks"): the app's own, with his CAT, less the
   two things that make it pressable. With them a press lights that man all over the app (ui/interactions.ts), and there a
   press does nothing. */
export function puckForTracker(id: string): string {
  const p = PEOPLE[id], word = p && p.deleted ? 'deleted' : p && p.archived ? 'archived' : ''
  return puck(id, false, true, false).replace(/ (?:tabindex="0"|data-person="[^"]*")/g, '')
    /* a hover cannot be grey, so it says the word (D4960's fourth reading) */
    .replace(/ title="([^"]*)"/, (all, t) => (word ? ` title="${t} · ${word}"` : all))
}

/* The men deleted through Post out (D290's hidden mark — state/person-delete.ts), for the Tracker's D981 */
export function deletedForTracker(people: any): string[] {
  return Object.keys(people || {}).filter(id => !!(people[id] && people[id].deleted))
}

/* EACH MAN'S MEDICAL DAYS, for the Tracker's down days (owner D1002, D1003, D1018 — 18 Oct 26). Every downchit (HL, OML,
   ATT C, ATT B — `isDownchit`, the medical group) of each man, its dates worked out HERE through the row's own year
   (medStartOrd / medEndOrd, the Medical tab's own readers) into plain ISO days, so the Tracker never sees a label or a
   `yr`. An unreadable date leaves the row out, never guessed at (engine/medical.ts's fail-closed rule). A half day is a
   window that is not all day with its AM / PM mark (the reading sansWindow and the Medical tab's titles share). Where
   an upchit cut the input and it still keeps the end it was filed with (D999's `firstEnd`), that end crosses too, with
   the day of the upchit that cut it — his upchit on the day after the input now ends (the cut's own rule,
   upchitTrimPlan); with no such upchit to name, no cut is said. Pure: it reads only what it is handed. */
export type TrackerMed = { iid: string; type: string; startIso: string; endIso: string; half: string; firstEnd?: string; cutOn?: string }
export function medForTracker(inputs: any): Record<string, TrackerMed[]> {
  const out: Record<string, TrackerMed[]> = {}
  const ups: Record<string, Set<number>> = {}
  for (const r of (inputs || [])) {
    if (!r || !isUpchit(r.type)) continue
    const p = leadOf(r), a = medStartOrd(r); if (p == null || a == null) continue
    ;(ups[p] = ups[p] || new Set()).add(a)
  }
  for (const r of (inputs || [])) {
    if (!r || !isDownchit(r.type)) continue
    const p = leadOf(r); if (p == null || p === '') continue
    const a = medStartOrd(r), b = medEndOrd(r); if (a == null || b == null) continue
    const row: TrackerMed = { iid: String(r.iid || ''), type: inpType(r.type), startIso: firstEndIso(a), endIso: firstEndIso(b),
      half: !r.allday && (r.half === 'am' || r.half === 'pm') ? r.half : '' }
    const f = firstEndOrd(r), next = ordShift(b, 1)
    if (f != null && next != null && f > b && !!ups[p] && ups[p].has(next)) { row.firstEnd = firstEndIso(f); row.cutOn = firstEndIso(next) }
    ;(out[p] = out[p] || []).push(row)
  }
  for (const p in out) out[p].sort((x, y) => (x.startIso < y.startIso ? -1 : x.startIso > y.startIso ? 1 : 0))
  return out
}

let wired = false
/* Once per page load, from TrackerPage's first mount. Subscribes to Raptor's
   store for the life of the page (the Tracker section is kept mounted once
   visited, so there is nothing to unsubscribe on), pushes the first
   projection at once, and wires whoami for the by-stamp. Idempotent: a second
   mount (logout → login swaps the Shell) must not stack a second subscriber. */
/* Raptor answers 'Unknown' with no session (engine/hooks.ts, state/store.ts);
   the bridge's contract is '' = nobody known, and core.js then OMITS the `by`
   field rather than stamping a mark with a name that names nobody. */
export function whoamiForTracker(): string {
  const v = HOOKS.whoami()
  return v === 'Unknown' ? '' : v
}
/* The signed-in PERSON's id, for the Tracker's per-person place (D376). Nobody ('')
   whenever there is no session: after a logout Raptor's person id falls back to the
   headless default — a real member's id — and a pick written then must never land
   under his name (the plan's red team, Fable F6). A pending account has
   no person. */
export function whoamiIdForTracker(): string {
  if (HOOKS.whoami() === 'Unknown') return ''
  const v = HOOKS.whoamiId()
  return v ? String(v) : ''
}
/* May the signed-in person change the Tracker's flex settings? (owner D1014 — an admin's alone; the Tracker's one admin
   gate.) Asked of Raptor's one permissions module each time. No session at all is the headless engine (a unit test, the
   boot) — never a person — and it answers yes, as every Tracker question always has for it; the Tracker is not on
   screen without a session. */
export function trackerAdminForTracker(): boolean {
  const w = roleOf()
  return w === null || w === 'admin'
}
export function wireTrackerPeople(): void {
  if (wired) return
  wired = true
  setTrackerAdmin(trackerAdminForTracker)
  setPuckOf(puckForTracker)
  setWhoami(whoamiForTracker)
  setWhoamiId(whoamiIdForTracker)
  /* the medical days ride the same push: an input filed, moved or cut on the Inputs page reaches the Tracker's number
     at the next notify, and the bridge's guard makes an unrelated notify free (D1002) */
  const push = () => {
    /* ONE SQUADRON'S PEOPLE (multi-squadron batch 1, step 4): the Tracker is a world per squadron — the one its doorway
       is bound to (tracker/storage.js), else the signed-in person's own (it binds that one at its first load) — so its
       + Add offers that squadron's roster alone, and its down days are that squadron's (engine/roster.ts
       unitPeople, engine/inputs.ts inputsTouching — every medical touching that squadron, a list reader). A 149 man is
       never offered on 142's course. The DELETED men are every squadron's, by id alone: a file of 142's course imported on
       149 holds 142's men, and a deleted man leaves every course (D981). Unbound, the page's own squadron (state/perms.ts pageUnit — the reshape plan §3.2
       A-ii): his own, a master admin's or Plan holder's following his pick (D2197). */
    const unit = storageUnit() || pageUnit('own')
    const people = unitPeople(unit, rosterToday())
    setPeople(projectForTracker(people), directoryForTracker(PEOPLE)); setGonePeople(deletedForTracker(PEOPLE)); setMedInputs(medForTracker(inputsTouching(unit)))
  }
  subscribe(push)
  /* the door moved to another squadron (his D2395): its roster, down days and gone men at once, before its records are
     read — never the last squadron's list under the next squadron's charts */
  /* …and Raptor's bands are told too: they are worked out on its own notify, from where the door is (state/store.ts
     publishBands), and a door moved by itself once chart work let it go would otherwise leave a band standing. */
  onStorageDoorMoved(() => { push(); raptorNotify() })
  push()
}
