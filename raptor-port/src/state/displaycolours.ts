/* ADMIN → DISPLAY'S SQUADRON COLOURS — A PERSON'S OWN, SAVED (the bell section's step BL2: the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.13, §21.3, as its step-0 read states it —
   docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md F2, F8, F12; his D2639, D2640, D2649, D2652 N2 a–e,
   D2731 Q1–Q3).

     `settings/sqncol:<pid>` = { <unit id>: "#RRGGBB", … }      (read by the one reader, state/sqncolour.ts colourOf)

   WHO SEES THE SECTION (D2652 N2 e; D2731 Q1, Q2): one whose bell CAN show more than one squadron — his bell's Show row
   (state/bellsqn.ts bellSquadrons: his home, and every squadron whose admin lines reach him — a master admin, an admin
   holding Plan). Switched on or not: a squadron switched off under Show keeps its colours here, ready for when he
   switches it back on (Q2). One squadron: no section, and no Display entry in Admin's list at all (Q1 — "no Display
   card for him until it has something for him"; ui/AdminPage.tsx).
   WHICH SQUADRONS ARE LISTED (D2731 Q3b): every squadron he could show under Show, in the bell's one order (home first,
   then by number — D2730 Q1).
   WRITTEN BY HIM ALONE — ONE command, `display.colours`, which may write only the signed-in person's own row, for any
   role, of squadrons in the store, each a colour (state/perms.ts sqnColRowViolation; docs/data-model.md §11
   SquadronColours — together, D200); never an Undo step (D2731 Q3d — undo/timeline.ts NOT_STEPS), as the bell's Show
   switch is not. The shape copies the Show switch's exactly (the step-0 read's F12).
   NOT BUILT HERE, each waiting on his answer (D2611 — a reading is put to him before its piece is built):
   - Reset (the step-0 read's F7, its question 1: at the press, or only on Save);
   - what a colour slid and not saved does at a squadron pick (F6, question 2 — his card 107: D2825 against D2731 Q4). */
import { store } from '../engine/hooks'
import { commitSettingsIntent } from './people-settings-commit'
import { me } from './perms'
import { unitRowsBefore } from './units'
import { bellSquadrons } from './bellsqn'
import { SQNCOL_PFX, savedColours, isHexColour } from './sqncolour'

export const DISPLAY_TYPES = ['display.colours'] as const

/** the squadrons Display's "Squadron colours" lists for him (above) — none where his bell can show only one */
export function displaySquadrons(pid: string | null | undefined): { id: string; num: string }[] {
  if (!pid) return []
  const s = bellSquadrons(String(pid))
  return s.length > 1 ? s : []
}
/** has Display anything for him? (D2731 Q1: the entry in Admin's list only then) */
export const displayHasSection = (pid: string | null | undefined): boolean => displaySquadrons(pid).length > 0

/** HIS SAVE — one squadron's colour, kept as his own (above). True when it saved; false when there was nothing to save
 *  (the colour already his) or the gate refused it. */
export function saveSquadronColour(unit: string, hex: string): boolean {
  const pid = me()
  if (!pid || !unit || !isHexColour(hex)) return false
  const p = String(pid)
  const colour = hex.toUpperCase()
  if (savedColours(p)[unit] === colour) return false
  /* ONLY SQUADRONS STILL IN THE STORE (as the Show switch's — state/bellsqn.ts setBellSquadron, the second half's final
     reads, R1): a colour kept for a squadron since undone away is dropped, read from the stored rows as the gate reads
     them; carried over, it would make every later Save refused */
  const live = new Set(unitRowsBefore([]).units.map(u => u.id))
  const next: Record<string, string> = {}
  for (const [k, v] of Object.entries(savedColours(p))) if (live.has(k)) next[k] = v
  next[unit] = colour
  const res: any = commitSettingsIntent('display.colours', { owner: p }, () => { store.set(SQNCOL_PFX + p, next) })
  return !!res && res.ok !== false
}
