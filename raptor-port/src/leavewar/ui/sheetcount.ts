/* G1-1 — HOW MANY OF A LEAVE WAR SHEET'S BOXES A DOOR WOULD LOSE (the guard rail; his D3349, D3613 Q-A: "a Leave War sheet
   that loses its words" is a form; the KR plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §16.3). A
   sheet that loses boxes when it closes hands the sheet's `count` prop, `{ boxes: changedBoxes(now, opened) }` (Sheet.tsx), which
   the guard reads (state/guard.ts warSheetCounts). Selected days also reports what a restore would drop
   through Sheet's lost callback (D3413, D4005). Which sheets, and which of their boxes: the survey
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md. */

/** the war's one settings record, as the change stream names it (state/store.ts lwDecompose: `lw.config/all` holds the
 *  counters and their numbers, the Required rows' names, the event types, the groups, the grades…) — the record a sheet
 *  editing any of those edits (R2-3b). Coarse by its nature: any settings change is a change to it — so the Undo's
 *  question never reads it (G1-4: a sheet an Undo closes says so itself, Sheet.tsx `goesAt`). */
export const LW_SETTINGS_RECORD = { coll: 'lw.config', id: 'all' } as const

/** A WINDOW HOLDING TWO FORMS, EACH COUNTED ON ITS OWN (his D3413 144 A — "each form is counted on its own, never added up";
 *  G1-6a, the reader finding relayed by the coordinator, 9 Dec 26): the OIL tracker's award editor beside its credit
 *  bar. (The event window's two are a yes or no and a count, EventSheet.tsx.) The window hands the guard one count (Sheet.tsx `count`), so it is what the
 *  forms that ask hold — two boxes or more each (his D3349) — or, where none asks, the most any one holds: one box in each
 *  of two forms never asks. */
export function formsOneByOne(...forms: readonly number[]): number {
  const asking = forms.filter(n => n >= 2)
  return asking.length ? asking.reduce((a, b) => a + b, 0) : Math.max(0, ...forms)
}

/** a sheet's boxes changed since it opened (his D3613 Q-B: one control one box, counted while its value differs from how
 *  the form opened; typed and put back not counted): `now` and `opened` the same boxes in the same order, a value
 *  compared whole (a range by its dates) */
export function changedBoxes(now: readonly unknown[], opened: readonly unknown[]): number {
  const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
  return now.reduce<number>((n, v, i) => n + (same(v, opened[i]) ? 0 : 1), 0)
}
