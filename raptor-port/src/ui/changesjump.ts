/* WHERE A TAP ON A LINE OF THE CHANGES WINDOW TAKES THE SCHEDULE — moved whole, word for word, out of ui/ChangesWindow.tsx
   (3 Nov 26 — React Doctor's only-export-components: the window's file hands out its parts alone, so it can be swapped in
   place while the app is being built). The window asks it for every line (may it go, and where); the tests ask it too. */
import { DAYS } from '../engine/data'
import { inpId, idsOf, holds } from '../engine/inputs'
import { lineGoes } from '../engine/lineinput'
import { posKey } from '../engine/rowids'
import { standsOn } from '../engine/overlay'
import type { CLine } from './changesmodel'

/* where a tap on a line takes the schedule, and on which day of the loaded week — null when it has nowhere to go */
export function jumpOf(l: CLine, days: string[], pick: string | null): { keys: string[]; di: number } | null {
  const inWeek = (d: string | null | undefined) => d != null && days.includes(d)
  if (l.iid) {
    /* WHERE THE LINE LEADS, AND THE DAY IT LANDS ON (engine/lineinput.ts lineGoes — one answer, the input and the day together, never
       chosen here): one line may name days several inputs hold, and read by its first id alone Friday's line opened Tuesday's
       leave, and Ranger's old line the leave he had since handed to Hunter. None there now: the line is listed, not a button */
    const row: any = l.rows && l.rows[0] ? l.rows[0] : l   // the history's own row: its man, its squadron, its days
    const go = lineGoes(row, days, pick)
    if (!go) return null
    const inp: any = go.inp, iid = String(inpId(inp))
    const keys: string[] = []
    /* an accepted request: its row on the programme first (Astra DP-08), then its row under Unavailable. Its STANDING row
       only — a dead kept row (a version's row on a day the request no longer covers, D363) carries its id but is not its
       row, and a line never goes there ([DB-READINESS] phase 6 (c), the FULL check: Astra's scenario design §3 C) */
    /* …and a line about ONE man (the history files it under him — `one`, `sub`) goes to HIS place on that row first, the
       row's name box after it: the tap on "Tally · Range brief · added" lit the first man on the row (the one-rule job's
       walk, share C, C11 — 12 Oct 26) */
    const man = row.one ? String(row.sub || '') : ''
    DAYS.forEach((d: any, di: number) => { const g = standsOn(d, iid, inp); const ri = g ? (d.ground || []).indexOf(g) : -1; if (ri < 0) return
      const n = man && g.who !== man ? (g.more || []).indexOf(man) : -1
      if (n >= 0) keys.push(`g:${di}.${ri}.x${n}`)
      keys.push(`g:${di}.${ri}`) })
    /* THE DAY IT GOES TO IS THE DAY THAT ANSWERED: its row is drawn there now, under Unavailable or Personal Inputs. A programme row adds two
       days: the day looked at, where that row stands, and, the input on no day of this week that is the squadron's, the first day
       its row stands on. Drawn on no day of this week, the line is listed, not a button (Fable's final read, F5) */
    const stands = (i: number) => i >= 0 && i < days.length && !!standsOn((DAYS as any)[i], iid, inp)
    const pi = pick ? days.indexOf(pick) : -1
    const di = stands(pi) ? pi : go.day ? days.indexOf(go.day) : days.findIndex((_, i) => stands(i))
    if (di < 0 || !(DAYS as any)[di]) return null
    /* one man's row of an input that holds several is named with him (engine/keys.ts iuParts) — the line's own man */
    /* (HIS NAME IS ON THE LINE'S ROW — the window's own line carries no `sub` (ui/changesmodel.ts CLine); the change
       history files a line about one man put in or taken out under him, and a line about the input under its first to
       join (state/changelines.ts). Read off the line alone, the tap went to the bare `iu:<iid>` and fell back to the
       FIRST row of an absence filed for several — the one-rule job's walk, share J, J2, 12 Oct 26.) */
    { const sub = String((l as any).sub || row.sub || ''); if (sub && idsOf(inp).length > 1 && holds(inp, sub)) keys.push(`iu:${iid}~${sub}`) }
    keys.push(`iu:${iid}`)
    return { keys, di }
  }
  if (!l.key || !inWeek(l.date)) return null
  const pk = posKey(l.key, DAYS)
  return { keys: [String(pk == null ? l.key : pk)], di: days.indexOf(l.date!) }
}
