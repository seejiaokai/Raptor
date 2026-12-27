/* BUG REPORTS — WHAT THE DOORS AND THE GATE BOTH READ (step BL4 of the bell section — the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.6; his D2623, D3329). The names of the two saved rows,
   their two commands, the categories the form offers and the form's own text limit, in a file that imports nothing: the
   doors (state/reports.ts) and the commit gate (state/perms.ts bugRowViolation) read the same list, and neither imports
   the other for it (reports.ts imports perms.ts — the other way round would be an import cycle).

     `settings/bugreport:<id>`          = { id, t, pid, cat, text, u }   — one row a report
     `settings/bugseen:<pid>:<id>`      = { at }                         — one row a report a master admin has looked at

   One collection for the whole app, as the accounts are — never a squadron's own setting (storage/keyowner.ts
   COMMUNITY_SETTING_PREFIXES), so a master admin who never had 149 in view lists 149's. */

export const BUGREPORT_PFX = 'bugreport:'
export const BUGSEEN_PFX = 'bugseen:'
/* its two commands, declared to the command layer with the other rows kept one per thing
   (state/people-settings-wire.ts); neither is an Undo step (undo/timeline.ts NOT_STEPS) */
export const REPORT_TYPES = ['bug.file', 'bug.seen'] as const
/* the form's own limit (ui/HelpPage.tsx — the box's maxLength); the gate refuses a longer text */
export const BUG_TEXT_MAX = 1000

/* The categories a filer picks from (owner, 25 Aug 26 — "come up with
   categories for the users to select so that when the admin views it, they
   know it's what category"). One per surface a report is usually about,
   plus the cross-cutting three at the end. Adding one is one string here —
   the picker, the chips, the gate and the tests all read this list. */
export const BUG_CATS = [
  'Schedule board',
  'Inputs & calendar',
  'Quals',
  'Leave War',
  'Warnings & checks',
  'Display & layout',
  'Speed & loading',
  'Something else',
]
