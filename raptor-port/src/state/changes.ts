/* ASLEEP SINCE 26 DEC 26 (his D4585: "new" is out of the app). Nothing writes a person's "seen" record or asks what is new to
   him; the record's place in the store, its guard and its tests stay as they were, so nothing about permissions or storage
   moved with it. If "new" comes back, everyone starts afresh: an old mark is never read (D4585).

   NEW TO YOU — each person's own "seen" for the change history ([DRAFT-PENDING], 28 Sep 26).

   Owner, D170 (25 Sep 26): "a change made by someone else shows as new to you (a gold dot, NEW, the 'N new' count)
   until you press 'Mark all as seen' in the changes window, which affects only your own view" — like unread email; and
   (the agent's reading, uncorrected) a member's "Mark all as seen" is his own too. The history itself is the squadron's
   (engine/editlog.ts — durable, D336 (b)); what is NEW is per person, and lives here.

   ONE ROW PER PERSON, BY POSITION ([DB-READINESS] group A, phase 4.3 — plan §2.5's matrix, Fable F2-02):

     `settings/seen:<pid>` = { upto: { at, lineId } | null, extra: lineId[] }

   the design's `EditLogSeen` row. Every other person's seen used to share one record (`changeseen`), so two people
   marking at once would each rewrite the other's; and it pointed at line NUMBERS, which were per browser. A line's place
   now is its POSITION in the history's order — (at, lineId), engine/editlog.ts — the same on every client:
   `upto` — every line at or before it is seen; `extra` — lines after it marked seen one by one (the window marks exactly
   what it LISTED: a day, or the week). Marking folds `extra` into `upto` wherever every line up to a point is seen,
   yours, or has no person, so the row stays small however long the history grows.

   Written by ONE command, `changes.seen` — the `access.seen` precedent (the admins' bell, D216/D227) — which may write
   only the signed-in person's OWN row: perms.ts (`EditLogSeen`, own row) and data-model.md §11, together.
   A line is never new to its own author, never new when no person made it (a boot or reconciler line), and nothing is
   new to someone signed in without a person (a request waiting, an account switched off, nobody).

   ONE CURSOR PER SQUADRON (the fix read of multi-squadron batch 1's full check, 18 Nov 26 — Astra 6): each squadron's
   history is loaded alone (engine/editlog.ts elogLoad), so one cursor for all of them, folded over 142's lines, stepped
   past an older 149 line nobody had marked and read it seen. The row is now

     `settings/seen:<pid>` = { units: { <unit>: { upto, extra } } }

   one cursor for each squadron's history; a row in the old shape (`upto` and `extra` at its top — demo data, D56) reads
   as every squadron's until that squadron is marked, then is written in the new shape, each other squadron keeping it. */
import { store } from '../engine/hooks'
import { ELOG, posOf, posCmp, type ELogRow, type LinePos } from '../engine/editlog'
import { me } from './perms'
import { commitSettingsIntent } from './people-settings-commit'
import { ACCOUNTS_LIST } from './accounts'
import { units } from './units'
import { UNIT } from '../engine/unitview'

export const SEEN_PFX = 'seen:'
const isPos = (v: any): v is LinePos => !!v && typeof v === 'object' && Number.isFinite(v.at) && typeof v.lineId === 'string'
/* an account's `seenFrom` — where the history stood when it was made (accounts.ts) */
const seenFromOf = (pid: string): LinePos | null => {
  const a = ACCOUNTS_LIST.find(x => x.pid === pid)
  return a && isPos(a.seenFrom) ? a.seenFrom : null
}

export const CHANGES_TYPES = ['changes.seen'] as const

type Seen = { upto: LinePos | null; extra: string[] }
/* a person's row: each squadron's cursor; `all` — a row in the old shape, every squadron's until that one is marked */
type SeenRow = { all: Seen | null; units: Record<string, Seen> }
let SEEN: Record<string, SeenRow> = {}
const seenIn = (row: SeenRow | undefined, unit: string): Seen | null => (row ? row.units[unit] || row.all : null)
/* bumps on every load and mark — for a per-viewer count to remember its answer by */
export let SEEN_VER = 0

/* one squadron's cursor, read defensively */
function readCursor(v: any): Seen | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null
  const upto = isPos(v.upto) ? { at: +v.upto.at, lineId: v.upto.lineId } : null
  const extra = Array.isArray(v.extra) ? [...new Set<string>(v.extra.filter((s: any) => typeof s === 'string' && s))] : []
  return { upto, extra }
}
/* one person's row: its squadrons' cursors, and an old-shape row's one cursor */
function readSeen(v: any): SeenRow | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null
  const out: SeenRow = { all: null, units: {} }
  if (v.units && typeof v.units === 'object' && !Array.isArray(v.units)) {
    for (const [u, c] of Object.entries(v.units)) { const s = readCursor(c); if (u && s) out.units[u] = s }
  }
  if ('upto' in v || 'extra' in v) out.all = readCursor(v)
  return out
}

/* a settings loader: runs at boot and inside every settings rollback, so it NEVER writes */
export function changesLoad(): void {
  const out: Record<string, SeenRow> = {}
  for (const k of store.keys(SEEN_PFX)) {
    const pid = k.slice(SEEN_PFX.length)
    const s = pid ? readSeen(store.get(k, null)) : null
    if (s) out[pid] = s
  }
  SEEN = out
  SEEN_VER++
}

const after = (r: ELogRow, p: LinePos) => posCmp(posOf(r), p) > 0

/* has the person signed in (or `pid`) neither made this line nor marked it seen? What was SHOWN as new left out the
   signings, publishes and most withdrawals, calendar notes, documents and LATE marks, and what no schedule shows, among
   these (D4192, D4296, D4292, D4195), and every line whose place no longer differed from what the person last knew: that
   half went with "new" (D4585), and is in git at f07762b24b, ui/changesmodel.ts */
export function isNewToMe(r: ELogRow, pid: string | null = me()): boolean {
  if (!pid || !r.pid || r.pid === pid) return false
  const s = seenIn(SEEN[pid], r.u || UNIT)
  /* no seen row yet: someone given access after the history began starts with nothing new (his account's `seenFrom`,
     Fable F6); a seeded account has none and reads every other person's line as new */
  if (!s) { const from = seenFromOf(pid); return from == null || after(r, from) }
  return (s.upto == null || after(r, s.upto)) && !s.extra.includes(r.lineId)
}

/* "Mark all as seen" — every line of the day or week the window listed, the never-new ones too, for the person signed in. ONE command writing his own row; true when
   it wrote, false when there was nothing to mark or nobody to mark it for (a refusal reads false too — the window greys
   its button whenever nothing is new, so a refusal is never a tap the person could make). */
export function markSeen(rows: readonly ELogRow[]): boolean {
  const pid = me()
  if (!pid) return false
  const ids = rows.filter(r => isNewToMe(r, pid)).map(r => r.lineId)
  if (!ids.length) return false
  const row = SEEN[pid]
  const cur: Seen = seenIn(row, UNIT) || { upto: seenFromOf(pid), extra: [] }
  const extra = new Set<string>([...cur.extra, ...ids])
  let upto = cur.upto
  for (const r of ELOG.rows) {                        // the log is kept in its order, (at, lineId)
    if (upto && !after(r, upto)) continue
    if (extra.has(r.lineId) || !r.pid || r.pid === pid) upto = posOf(r)
    else break
  }
  /* a line folded into `upto` leaves `extra`; so does one no longer in the loaded history (it can never be listed again) */
  const loaded = new Set(ELOG.rows.filter(r => !upto || after(r, upto)).map(r => r.lineId))
  const next: Seen = { upto, extra: [...extra].filter(id => loaded.has(id)).sort() }
  /* this squadron's cursor only (the history loaded is the squadron in view's); every other squadron's kept — an old-shape
     row's one cursor written down for each squadron not yet marked */
  const all: Record<string, Seen> = { ...(row ? row.units : {}) }
  if (row && row.all) for (const u of units()) if (!all[u.id]) all[u.id] = row.all
  all[UNIT] = next
  const res = commitSettingsIntent('changes.seen', { owner: pid }, () => { store.set(SEEN_PFX + pid, { units: all }) })
  if (!(res as any).ok) { changesLoad(); return false }
  SEEN = { ...SEEN, [pid]: { all: null, units: all } }
  SEEN_VER++
  return true
}
