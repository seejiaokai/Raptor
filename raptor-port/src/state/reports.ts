import { store } from '../engine/hooks'
import { UNIT } from '../engine/unitview'
import { commitSettingsIntent } from './people-settings-commit'
import { isMember, me, mayReadAllReports } from './perms'
import { BUG_CATS, BUG_TEXT_MAX, BUGREPORT_PFX, BUGSEEN_PFX } from './reports-model'

/* BUG REPORTS (owner, 25 Aug 26 — "a new tab called Help, inside it allows
   anyone to type in Bug reports. In which admin can view them").

   SAVED RECORDS SINCE STEP BL4 OF THE BELL SECTION (the plan docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md
   §19.6; his D2623, D2731 Q5, D3329, D3338). Until then they were a list in the open page's memory — and Logout reloads
   the page, so a member's report was gone at his Logout and no admin ever saw it. Now:

     `settings/bugreport:<id>`     = { id, t, pid, cat, text, u }  — one row a report, written once by `bug.file`
     `settings/bugseen:<pid>:<id>` = { at }                        — one row a report a master admin has looked at,
                                                                     written by `bug.seen`

   - ONE COLLECTION FOR THE WHOLE APP, as the accounts are — never a squadron's own setting (storage/keyowner.ts), so a
     master admin who never had 149 in view lists 149's. `u` is the squadron IN VIEW when it is sent (Saber's, sent while
     looking at 150, is 150's).
   - `pid` IS THE FILER'S OWN PERSON, never null, and the callsign shown is read from it; no name is stored (a stored
     `who: "Saber"` would read as Saber's).
   - FOR MASTER ADMINS ONLY, EVERYWHERE (his D3329, narrowing D2628): only a master admin, in the admin view, reads every
     report and is rung for a new one — always, whatever his bell's Show buttons say. Anyone else reads only his own.
   - "SEEN" IS A RECORD OF ITS OWN, one a report a master admin — never a list inside the report, which nobody changes.
     Each master admin's own look puts out only his own bell (D2731 Q5).
   - NEITHER A FILING NOR A "SEEN" IS AN UNDO STEP (undo/timeline.ts NOT_STEPS), as before ("filing a report is not a
     schedule edit"): Osprey's Undo after a report undoes the step before it, and a master admin's Undo after a look
     never relights his own bell.
   - THE GATE (state/perms.ts bugRowViolation; docs/data-model.md §11 BugReport, BugReportSeen — together, D200): filed
     only as himself, stamped only with his home or a squadron he holds View or Plan of that day (any for a master
     admin), a category the form offers, a text within the form's limit; nobody changes or deletes one; a master admin
     adds only his own "seen".
   The rows are read from the store each time, as the bell's Show row is (state/bellsqn.ts): nothing is kept in memory
   to fall out of step with a rollback or another device's change. */

export type BugReport = {
  id: string
  t: number        // wall clock at filing — the list's date column
  pid: string      // the filer's person ([ACCOUNTS]): "Your reports" is keyed by this, and his callsign read from it
  cat: string      // one of BUG_CATS, chosen by the filer
  text: string
  u: string        // the squadron in view when it was sent — the grey number on its title line (D2623, D3329)
}

export { BUG_CATS }

const reads = (v: any): v is BugReport =>
  !!v && typeof v === 'object' && typeof v.id === 'string' && typeof v.pid === 'string' && typeof v.text === 'string'
  && typeof v.cat === 'string' && typeof v.u === 'string' && Number.isFinite(v.t)
/* every report stored, whoever asks — never handed to a screen: reportRows below applies who may read */
function everyReport(): BugReport[] {
  const out: BugReport[] = []
  for (const k of store.keys(BUGREPORT_PFX)) { const v: any = store.get(k, null); if (reads(v)) out.push(v) }
  return out
}
/* an id of its own on every device: the moment and a random tail, letters and digits only (the gate holds the shape) */
const newId = (): string => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

/* File one report. ANYONE with access may file (no role gate — that is the
   point of the page), as himself; the guards are honesty guards: a blank description,
   an unknown category or a text over the form's limit files nothing, and the caller toasts.
   Null too where the save was refused. */
export function fileReport(cat: string, text: string): BugReport | null {
  if (!isMember()) return null   // an admin or a member — never someone waiting for access
  const pid = me()
  if (!pid) return null
  const tx = String(text || '').trim()
  if (!tx || tx.length > BUG_TEXT_MAX || !BUG_CATS.includes(cat)) return null
  const r: BugReport = { id: newId(), t: Date.now(), pid: String(pid), cat, text: tx, u: UNIT }
  const res: any = commitSettingsIntent('bug.file', { owner: r.pid }, () => { store.set(BUGREPORT_PFX + r.id, r) })
  return res && res.ok !== false ? r : null
}

/* THE REPORTS THE SIGNED-IN PERSON MAY READ, newest first — the owner's ordering ("sorted accordingly to latest input
   then oldest"): every report for a master admin in the admin view; for anyone else only his own (D3329; §11). */
export function reportRows(): BugReport[] {
  /* signed out, me() falls back to the app's default person — so nobody reads anything (the security read of BL4, chat
     A288, O2), as fileReport files nothing for him */
  if (!isMember()) return []
  const all = mayReadAllReports()
  const mine = me()
  return everyReport()
    .filter(r => all || (mine != null && r.pid === String(mine)))
    .sort((a, b) => b.t - a.t || (a.id < b.id ? 1 : -1))
}

/* the reports this master admin has not looked at — none for anyone else. His OWN report is never news to him: he wrote
   it (the code reads of BL4, chat A288 — sending one from Help lit his own bell with the report on his screen). */
function unseenIds(): string[] {
  const mine = me()
  if (!mine || !mayReadAllReports()) return []
  const pfx = `${BUGSEEN_PFX}${mine}:`
  const seen = new Set(store.keys(pfx).map(k => k.slice(pfx.length)))
  return everyReport().filter(r => r.pid !== String(mine) && !seen.has(r.id)).map(r => r.id)
}
export function unseenReports(): number {
  return unseenIds().length
}

/* a master admin OPENING the Help page is the acknowledgement — not tapping the
   bell (the bell only points there) — and it is HIS OWN: one "seen" row a report, under his own person, in one command
   (D2731 Q5). Called by HelpPage's list; returns the reports that were new to him, for this visit's NEW badges. */
export function markReportsSeen(): string[] {
  const ids = unseenIds()
  const mine = me()
  if (!ids.length || !mine) return []
  const at = Date.now()
  const res: any = commitSettingsIntent('bug.seen', { owner: String(mine) }, () => {
    for (const id of ids) store.set(`${BUGSEEN_PFX}${mine}:${id}`, { at })
  })
  return res && res.ok !== false ? ids : []
}

/* what lights the top-bar bell for bug reports: a MASTER ADMIN with a report he has not looked at, whatever page he is
   on and whatever squadrons his bell's Show buttons have on or off (D3329 — "always"). A squadron's own admin and a
   member are never rung. Composed with the per-view bellLit() in the shell, never replacing it. */
export function bugAlert(): boolean {
  return unseenIds().length > 0
}
