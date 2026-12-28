/* THE PENDING LIST (owner, D99 + D100, 25 Sep 26 — "can u work on having a clickable pending button to show what
   is currently pending? so that the scheduler dont need to search everywhere. And if they click on that area, it
   brings the view to that pending area"; the mock-up docs/mock/pending-list.html, approved "look and function",
   with his addition that a long list scrolls inside the window).

   "N pending ▾" on a published day's head (the edit week and the scheduler board — html.ts dayStatHTML) opens this:
   what will go out as the day's next AL, one row per change — where, before → after, who and when — and a tap on a
   row takes the view to it (interactions.ts jumpToChange, the ONE "take me to this change", D107).

   ONE BODY: the rows ARE engine/publish.ts dayPendingItems — the same items "N pending" counts (D109), so the list
   and the number can never disagree. It is the NET difference from the published version (AM20): a change made and
   put back is not on it.

   WHO / WHEN: the newest edit-log row for the change's own cells — since [ACCOUNTS] (D166 (5), 26 Sep 26; D104's
   "the shared account until the database" replaced) the signed-in person's CALLSIGN — and its clock. The edit log is
   the change history now, kept across a reload and a sign-out (D338; engine/editlog.ts "THE CHANGE HISTORY";
   raptor-port/CLAUDE.md §What actually persists) — but only this browser's lines (one browser per store until the
   database) and only the newest 2,000, so a change whose cell has no row there reads "earlier"; a change that has no single cell (a row added, removed or reordered, a request's filing, what the day
   earns) names no who at all rather than guess one.

   ONE element at body level, like the History bubble (histbubble.ts): the day heads are string-built and swapped
   by the per-block repaint, which would throw a list hung inside them away mid-read. */
import { DAYS } from '../engine/data'
import { REPORTING_LABEL } from '../engine/reporting'
import { PEOPLE, whoId, isSpecial } from '../engine/people'
import { isOD, INPUTS, inpId, inpLabel, goneRequestName, isFly, titleOf, toOf, inputCoversDate, inputOnDay, idsOf, holds, placeholderOf, remarksShown, remarkParts, inputsFor, listedUnavail, listedPersonal, isSansAvail, sansLetters, inputSpanIso, placeOf } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { officialSliceNow } from '../engine/validate'
import { dayPendingItems, inputIdOf, daySnapOf, dayCurVer, nextSeq, MOVE_LABELS, requestRow, warnMsgKey, warnCallsigns, peopleAttrsNow, faceRuleVals, faceRuleValsCompared, hidePending } from '../engine/publish'
import type { PendItem } from '../engine/publish'
import type { FacePart } from '../engine/faceparts'
import { ELOG, elogWhen, elogWho, keyLabel, lineReaches, lineRuns, rowTouches, weekDates } from '../engine/editlog'
import { lineIds, lineNames } from '../engine/lineinput'
import { CURWEEK } from '../engine/waves'
import { dayIso } from '../engine/verid'
import { posKey, ridKey } from '../engine/rowids'
import { offDay } from '../engine/ownparts'
import { HOOKS } from '../engine/hooks'
import { isoDayWords } from '../engine/weekstash'
import { oilEvidence, oilKeptVals, oilRuleShift } from '../engine/oilev'
import { oilRuleValsNow } from '../engine/oil'
import { RULE_SPEC, ruleFmt, ruleWhoNow } from '../engine/rules'
import { standsOn } from '../engine/overlay'
import { rowPlaces, slotVal } from '../engine/slots'
import type { DayRun, ELogRow } from '../engine/editlog'
import { isPersonAddr, inputRowIds, placeOf as personPlace } from '../engine/canonical'
import { rowIdsOfKey } from '../engine/rowids'
import { iuParts } from '../engine/keys'
import { verSeq } from '../engine/verid'
import { fmtHM } from '../engine/time'
import { STORE_CFG, storesText } from '../engine/stores'
import { remarksTyped, tillShown } from '../engine/inputs'
import { esc, escMsg, CURPAGE, SBDAY } from '../state/view'
import { what as kindThen } from './changesjump'
import { turnedByHand } from '../engine/units'
import { orderEvidence, orderPlace } from '../engine/orderplaces'
import type { Mark } from './rowlines'

let items: PendItem[] = []
/* the per-row places of a multi-row line (several placeholders' crowds), by "item.row" — read by the click */
let targets: Record<string, string[]> = {}

const U = '␟'
const cs = (v: any) => { const s = String(v == null ? '' : v); return !s ? '' : (PEOPLE[s] ? PEOPLE[s].cs : s) }
const names = (a: any[] | undefined) => (a || []).map(cs).filter(Boolean).join(', ')

/* the name of a place a man stands (a live, positional address) — the row's own name, not the log's "Duty · …"
   prefix, so a move reads the way he said it: "Warden: MET + NOTAM BRIEF → SODB" (D109) */
function placeName(addr: string, days: any[] = DAYS): string {
  const s = String(addr || ''), c = s.indexOf(':'), p = c < 0 ? '' : s.slice(0, c), a = (c < 0 ? s : s.slice(c + 1)).split('.')
  /* a desk's or a ground row's extras line, a sim's passengers — a place of their own (D109's counting) */
  const extra = /\.x\d+$/.test(s) ? ' · extras' : /\.pax\./.test(s) ? ' · passengers' : ''
  try {
    const d: any = days[+a[0]!]
    if (!p) return keyLabel(s, days)
    if (p === 'd' || p === 'dr') return (d.dutywaves[+a[1]!].rows[+a[2]!].role || 'duty row') + extra
    if (p === 'g' || p === 'gr') return (d.ground[+a[1]!].prog || 'ground item') + extra
    if (p === 'a' || p === 'ap') return d.allhands[+a[1]!].prog || 'programme item'
    if (p === 's' || p === 'sr') {
      const r = d.sims[a[1]!][+a[2]!], base = `${String(a[1]).toUpperCase()} ${r.label || ''}`.trim()
      return a[3] === 'p' ? `${base} · FCP` : a[3] === 'w' ? `${base} · RCP` : base + extra
    }
  } catch (_) {}
  return keyLabel(s, days)
}
/* the issued day as a day list, for naming a row the live day no longer has */
function issuedDays(di: number): any[] | null {
  const snap: any = daySnapOf(di, dayCurVer(di)); if (!snap || !snap.d) return null
  const arr: any[] = []; arr[di] = snap.d; return arr
}
/* A WAVE TURNED UNDER ITS OWN NAME (D4459): a flying wave named SC, turned by typing "sc", reads "SC" before and after, so the
   line says the tag that comes beside it on the page, as its history line does (ui/textedit.ts). Any other turn has two names
   to say it by. The wave's stored value: name, night, kind, standalone (engine/restore.ts dayKeys) */
function turnedWords(e: { addr?: unknown; from?: unknown; to?: unknown }): (v: unknown) => string {
  const f = (v: unknown) => String(v ?? '').split(U), a = f(e.from), b = f(e.to)
  const told = String(e.addr || '').startsWith('wl:') && a.length > 3 && b.length > 3 && a[0] === b[0] && a[3] !== b[3]
  return v => told && f(v)[3] === '1' ? ' · standalone' : ''
}
/* a stored value as a reader says it. The record keeps a row's state on its name field as one composite
   (restore.ts dayKeys: "name␟cx␟…"), so a cancelled row or a flag is spelled out rather than shown raw. */
export function valueWords(addr: string, v: any): string {
  const s = String(v == null ? '' : v)
  if (!s) return ''
  const c = addr.indexOf(':'), p = c < 0 ? '' : addr.slice(0, c), fld = addr.split('.').pop()
  if (s.indexOf(U) >= 0) {
    const x = s.split(U), on = (i: number) => x[i] === '1'
    const cx = (i: number, r: number) => on(i) ? ` · CX${x[r] ? ` (${x[r]})` : ''}` : ''
    if (p === 'ap') return x[0] + cx(1, 2) + (on(3) ? ' · flagged' : '') + (on(4) ? ' · info only' : '')
    if (p === 'dr') return x[0] + cx(1, 3) + (on(2) ? ' · flagged' : '')
    if (p === 'gr') return x[0] + cx(1, 4) + (on(2) ? ' · flagged' : '') + (on(3) ? ' · info only' : '')
    if (p === 'sr') return x[0] + (x[1] ? ` · ${x[1]}` : '') + cx(2, 4) + (on(3) ? ' · flagged' : '')
    /* the row's role once (its label and its spare flag said it twice), and its hand Flies tick ([STANDBY-FLIES] — x[6]
       is 'F' only when ticked: restore.ts dayKeys) */
    if (p === 'fr') return (x[0] || '(no remarks)') + cx(1, 2) + (on(3) ? ' · flagged' : '') + (x[4] ? ` · ${x[4]}` : '') + (on(5) && x[4] !== 'SPARE' ? ' · SPARE' : '') + (x[6] === 'F' ? ' · ticked to fly' : '')
    if (p === 'ff' && fld === 'cs') return x[0] + cx(1, 3) + (x[2] ? ` · ${x[2]}` : '')
    if (p === 'wl') return x[0] + (on(1) ? ' · night' : '')
    if (p === 'dl') return x[0] + (x[1] ? ` · ${x[1]}` : '')
    return x.filter(t => t && t !== '0' && t !== '1').join(' · ')
  }
  /* the JSON-held values: an area, a store load, the in-times, the traffic */
  if (s[0] === '[' || s[0] === '{' || s === 'null' || s[0] === '"') {
    try {
      const j = JSON.parse(s)
      if (j == null) return ''
      if (typeof j === 'string') return j
      if (Array.isArray(j)) return p === 'it' ? `${j.length} ${REPORTING_LABEL} line${j.length === 1 ? '' : 's'}` : p === 'tr' ? `${j.length} traffic` : j.filter(Boolean).join(', ')
      /* a jet's stores by their names on the chips, as the change history says them ("2 TKS", never its hidden key "tk2"); one
         since taken off the squadron's list has no name left, and is said by its key rather than not at all */
      if (p === 'st') return [storesText(j), ...Object.keys(j).filter(k => k !== 'bombs' && j[k] && !STORE_CFG.some(([c]) => c === k))].filter(Boolean).join(', ')
      return Object.keys(j).filter(k => j[k]).map(k => j[k] === true ? k : `${k} ${j[k]}`).join(', ')
    } catch (_) {}
  }
  return s
}
/* A NOTE MADE PUBLIC, OR SCHEDULER-ONLY AGAIN, ON A PUBLISHED DAY (D1592; the bug check of 3 Nov 26). The choice rides the
   note's own address as "words␟public" (engine/restore.ts dayKeys), so where only the choice changed To go out read the
   whole note struck through and written again with "· public" after it — as if the note had been rewritten. Said as what
   changed: "scheduler-only → shown on view-only", or back. Null where the words changed too: valueWords says both. */
const NOTE_PREFIX = new Set(['pn', 'dtn', 'sn', 'gn'])
export function notePubWords(addr: any, from: any, to: any): { from: string; to: string } | null {
  const a = String(addr || ''), c = a.indexOf(':')
  if (c < 0 || !NOTE_PREFIX.has(a.slice(0, c))) return null
  const part = (v: any) => { const s = String(v ?? ''), i = s.indexOf(U); return i < 0 ? { words: s, pub: false } : { words: s.slice(0, i), pub: s.slice(i + 1) === 'public' } }
  const f = part(from), t = part(to)
  if (f.words !== t.words || f.pub === t.pub) return null
  const say = (pub: boolean) => pub ? 'shown on view-only' : 'scheduler-only'
  return { from: say(f.pub), to: say(t.pub) }
}
/* [PEND-INTIME-WORDS] (reader AB's second pass, 6 Oct 26): a wave's In-time / Rally lines are one list, and "To go out"
   worded only its length, so a line whose clock changed read "2 In-time lines → 2 In-time lines". The
   lines that differ are named instead — those only in the issued list before, those only in the new one after, as
   multisets (two lines may be the same text); a line only removed reads "removed", one only added "added: <line>";
   and a list whose lines only changed places reads "order changed" (a drag on the Scheduler Board, D594). Null for
   anything else: valueWords words it as before. */
export function reportingLineWords(addr: any, from: any, to: any): { from: string; to: string } | null {
  if (!String(addr || '').startsWith('it:')) return null
  const arr = (v: any): string[] | null => { try { const j = JSON.parse(String(v ?? '')); return Array.isArray(j) ? j.map(x => String(x ?? '')) : null } catch (_) { return null } }
  const a = arr(from), b = arr(to)
  if (!a || !b) return null
  const only = (x: string[], y: string[]) => { const left = y.slice(); return x.filter(t => { const i = left.indexOf(t); if (i < 0) return true; left.splice(i, 1); return false }) }
  const gone = only(a, b), came = only(b, a)
  if (!gone.length && !came.length) return JSON.stringify(a) === JSON.stringify(b) ? null : { from: '', to: 'order changed' }
  if (!came.length) return { from: gone.join(' / '), to: 'removed' }
  if (!gone.length) return { from: '', to: 'added: ' + came.join(' / ') }
  return { from: gone.join(' / '), to: came.join(' / ') }
}
const FIL: any = { '': 'not on the programme', g: 'on the programme', u: 'under Unavailable', r: 'taken off' }

/* `lead`: where a tap that goes to the input's row goes first — a man split out to his own record (pendListHTML) */
/* `lines` (only with the switch on — engine/unitswitch.ts): every changed box of the one unit, each old → new, or `said`,
   words with no old and new to them. Drawn in place of `from` and `to`, which then hold all of them together. */
type Line = { label?: string; from?: string; to?: string; said?: string }
/* `all` (with `lines`): the whole of a list a line shortens, which the line opens to */
type Words = { where: string; from: string; to: string; who: string; when: string; jump: boolean; edited?: boolean; lead?: string[]; lines?: Line[]; all?: { head: string; names: string[] } }
/* a request's filing entry in words: whose request, what it is, where it stood → where it stands. A request DELETED on
   the Inputs page is no longer there to name — its row, when the change has one, still carries whose and what (the
   landing mints the row from the request: who, the type, the remarks), so the line names it from the row and says it was
   deleted (the D114 check, 25 Sep 26: the one paired line read only "A request · on the programme → not on the
   programme") */
/* …and a request that had NO row (one filed "→ Unavail", 'u') is named from the ISSUED version's own record of it
   ([REQ-DOOR-WORDS] 3, 28 Sep 26 — Fable's D176 read F2): it read "A request · under Unavailable → deleted". The issued
   copy (`snap.inp`, a published day's frozen record) says whose and what — the same source inputWords names a deleted
   leave from — never the change history's wording (Astra 11). `was`: the pending item's own record, or that copy. */
function requestWords(e: any, row?: any, was?: any): { where: string, from: string, to: string } {
  const id = decodeURIComponent(String(e.addr || '').split('.').slice(1).join('.'))
  const inp = INPUTS.find((x: any) => inpId(x) === id)
  /* an overseas duty with no mark stood under Unavailable, by its kind (D1393 — the code read's F4) */
  const od = isOD((inp || was || {}).type), fil = (v: any) => FIL[(od && !v) ? 'u' : (v || '')] || ''
  const from = fil(e.from)
  if (!inp) return { where: row ? requestName(null, row) : was ? requestName(was) : requestName(null), from, to: 'deleted' }
  return { where: requestName(inp), from, to: fil(e.to) }
}
/* whose · what — from the request while it exists, from its row once it is gone (the row carries who, the type and the
   remarks). ONE body for every line that names a request, so they cannot word it two ways. */
function requestName(inp: any, row?: any): string {
  /* (an input of one is named by its person; one of several by itself — its people are named under its line) */
  if (inp) { const ids = idsOf(inp), who = ids.length === 1 ? cs(ids[0]) : ''; return `${who ? who + ' · ' : ''}${inpLabel(inp)}` }
  const who = row ? cs(row.who) : '', what = row ? goneRequestName(row) : ''
  return what ? `${who ? who + ' · ' : ''}${what}` : 'A request'
}
const rowRequestName = (row: any) => requestName(INPUTS.find((x: any) => inpId(x) === row.src), row)
/* the newest edit-log row among a change's own cells (`about`: of those that fit it) */
function lastEdit(keys: string[], about?: (r: any) => boolean) {
  const set = new Set(keys.map(String))
  for (let i = ELOG.rows.length - 1; i >= 0; i--) { const r = ELOG.rows[i]!; if (r.key && set.has(r.key) && (!about || about(r))) return r }
  return null
}
type Stamp = { t: number, who?: any, pid?: string | null }
type Evidence = { row: ELogRow, value: string, plan: number }
type BoxOfChange = NonNullable<PendItem['unit']>['boxes'][number]

const placeKey = (...parts: string[]) => JSON.stringify(parts)
const plainValue = (v: any) => v == null || v === '—' ? '' : String(v)
const personValue = (v: any) => {
  const s = plainValue(v)
  return s ? String(whoId(s) || s) : ''
}

function newest(rows: Array<ELogRow | null | undefined>): ELogRow | null {
  let best: ELogRow | null = null
  for (const r of rows) {
    if (r && (!best || r.t > best.t ||
      (r.t === best.t && r.seq > best.seq))) best = r
  }
  return best
}

function arrayValue(s: string | null | undefined): string[] | null {
  try {
    const a: unknown = JSON.parse(s || '')
    return Array.isArray(a) ? a.map(x => String(x ?? '')) : null
  } catch (_) {
    return null
  }
}

function clockValue(k: string, v: string): string {
  const s = plainValue(v)
  return /\.(to|ld|rl|br|str|end)$/.test(k) ? fmtHM(s) || s : s
}

/* Both the record and its history are read as separate clock boxes.
   One later change of the end cannot renew the start. */
function clockParts(s: string): string[] {
  const m = /^(\d\d:\d\d)–(\d\d:\d\d)$/.exec(s)
  return m ? ['timed', m[1]!, m[2]!] : [s, '', '']
}

function inputClock(r: any): string[] {
  return clockParts(r.allday
    ? r.half === 'am' ? 'morning' : r.half === 'pm' ? 'afternoon' : 'all day'
    : `${hm(r.s)}–${hm(r.e)}`)
}

/* Only the parts that can actually supply the input's words. */
function inputDetails(r: any): Record<string, string> {
  return {
    type: String(r.type || ''),
    title: titleOf(r.type, r.title) || '',
    to: isFly(r.type) ? toOf(r.to) || '' : '',
    remarks: remarksTyped(r.remarks, r) || '',
    cx: r.cx ? `cancelled${r.cxr ? ' — ' + String(r.cxr) : ''}` : 'not cancelled',
    flag: r.flag ? 'on' : 'off',
    info: r.info ? 'yes' : 'no',
    offer: isSansAvail(r.type) ? sansLetters(r) || '—' : '',
  }
}

/* The history sometimes holds only a sentence for a whole change of plan.
   Recognise the actual writers, never the words of an ordinary edit. */
function changedPlan(r: ELogRow, di: number): boolean {
  if (r.key || r.pl || r.iid || r.sect) return false
  const dow = DAYS[di].dow
  const s = String(r.lbl || '')
  return s.startsWith(`${dow} is now "`) ||
    s.startsWith(`${dow} is back to `) ||
    /^Day template ".*" applied$/.test(s)
}

/* A list's added and removed words, with multiplicity. */
function wordCounts(a: string[]): Map<string, number> {
  const out = new Map<string, number>()
  for (const v of a) out.set(v, (out.get(v) || 0) + 1)
  return out
}

function historyFor(di: number) {
  const iso = weekDates(CURWEEK)[di] || ''
  const issued = issuedDays(di) || DAYS
  const inputRows = inputRowIds(issued[di], DAYS[di])
  const rows = ELOG.rows
  const undone = new Set<string>()

  /* Undo can be on another day and can play several commands at once. */
  for (const r of rows) {
    if (!r.rv) continue
    for (const step of r.steps || []) {
      if (r.rv === 'undo') undone.add(step)
      else undone.delete(step)
    }
  }

  const active = (r: ELogRow) => !r.rv && !(r.step && undone.has(r.step))
  const ver = dayCurVer(di)
  const seq = ver == null ? null : verSeq(ver)
  const published = seq == null ? '' : `Published — ${seq ? 'AL' + seq : 'the Original'}`
  let boundary = -1
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]!
    if (active(r) && r.date === iso && r.sect === 'day' &&
      published && r.lbl === published) boundary = i
  }

  const facts = new Map<string, Evidence>()
  const plans: ELogRow[] = []
  const own = new Map<string, ELogRow>()
  const marks = new Map<string, ELogRow>()
  const postings = new Map<string, ELogRow>()
  /* a step and a person: the inputs that step filed under them on THIS day (partGone) */
  const filed = new Map<string, ELogRow[]>()

  /* First net the seat writes of each command. Moving a name along the
     same list is not taking it out and putting it back. */
  type Member = {
    key: string
    row: ELogRow
    plan: number
    delta: number
  }
  const members = new Map<string, Member>()
  const order = new Map<string, Map<string, Evidence>>()
  /* each list put in another order, by its address (engine/orderplaces.ts): the list before and after, oldest first — rows by their
     ids (ui/rowlines.ts), a wave's lines by their words, which can repeat */
  const turns = new Map<string, Turn[]>()

  const put = (r: ELogRow, k: string, a: string, b: string) => {
    if (a !== b) facts.set(k, { row: r, value: b, plan: plans.length })
  }

  const member = (r: ELogRow, place: string, id: string, delta: number) => {
    if (!id) return
    const key = placeKey('member', place, id)
    const group = placeKey(r.step || r.lineId || String(r.seq), key)
    const old = members.get(group)
    members.set(group, {
      key, row: r, plan: plans.length, delta: (old?.delta || 0) + delta,
    })
  }

  const people = (r: ELogRow, id: string, a: string, b: string) => {
    const before = arrayValue(a), after = arrayValue(b)
    if (!before || !after) return
    const left = new Set(before.map(personValue))
    const came = new Set(after.map(personValue))
    for (const p of left) {
      if (!came.has(p)) put(r, placeKey('member', 'iu:' + id, p), '1', '')
    }
    for (const p of came) {
      if (!left.has(p)) put(r, placeKey('member', 'iu:' + id, p), '', '1')
    }
  }

  const coverage = (r: ELogRow, id: string, before: boolean, after: boolean) => {
    put(r, placeKey('day', id), before ? '1' : '', after ? '1' : '')
  }

  /* the first and the last day of a line's runs, '' when it has none */
  const firstDay = (rs: readonly DayRun[]) => rs[0]?.[0] ?? ''
  const lastDay = (rs: readonly DayRun[]) => rs[rs.length - 1]?.[1] ?? ''

  const input = (r: ELogRow) => {
    const id = String(r.iid || '')
    if (!id) return
    const root = 'inp:' + id
    /* The exact days it left and reached, never the span around them. */
    const runs = lineRuns(r)
    const oldDay = lineReaches({ runs: runs.was }, iso)
    const newDay = lineReaches({ runs: runs.now }, iso)
    const [a, b] = r.pv || [r.from, r.to]

    if (r.pl === root) {
      if (newDay) coverage(r, id, a === '1', b === '1')
      if (newDay && a !== '1' && b === '1' && r.step && r.sub) {
        const k = placeKey(r.step, r.sub)
        filed.set(k, [...(filed.get(k) || []), r])
      }
      put(r, placeKey('record', id), a, b)
      return
    }

    if (r.pl?.startsWith(root + ':')) {
      const f = r.pl.slice(root.length + 1)
      if (f === 'people') {
        /* No list of names: the input has left this squadron, whose line
           keeps only that (D4432; state/changelines.ts placeFor). */
        if (r.pv) people(r, id, a, b)
        else coverage(r, id, true, false)
      } else if (f === 'dates') {
        coverage(r, id, oldDay, newDay)
        const start = firstDay(runs.was) || firstDay(runs.now)
        put(r, placeKey('input', id, 'startDate'), start, firstDay(runs.now))
        put(r, placeKey('input', id, 'endDate'),
          lastDay(runs.was) || start, lastDay(runs.now))
      } else if (f === 'times') {
        const x = clockParts(a), y = clockParts(b)
        y.forEach((v, i) => put(r, placeKey('time', id, String(i)), x[i]!, v))
      } else {
        /* One press can change the same words of several inputs.
           The line names them all. */
        for (const k of lineIds(r)) put(r, placeKey('input', k, f), a, b)
      }
      return
    }

    /* The Leave War names every record that contributed, but only the
       actual runs of days it left or reached. */
    if (r.pl) return
    const ids = lineIds(r)
    if (r.fld === 'moved') {
      for (const k of ids) {
        coverage(r, k, oldDay, newDay)
        if (oldDay && newDay && runs.now.length === 1 && runs.was.length === 1) {
          put(r, placeKey('input', k, 'endDate'),
            lastDay(runs.was), lastDay(runs.now))
        }
      }
    } else if (r.fld === 'deleted' || r.fld === 'back') {
      if (newDay) for (const k of ids) coverage(r, k, true, false)
    } else if (!r.fld && r.sect === 'abs' && newDay &&
      /approved on the Leave War/.test(r.lbl || '')) {
      for (const k of ids) coverage(r, k, false, true)
    } else if (!r.fld && !r.date && !r.key) {
      /* Older whole-record evidence is useful only for the person's
         own newly separated record. It proves no individual detail. */
      own.set(id, r)
    }
  }

  const turn = (place: string, row: ELogRow, was: string[] = [], now: string[] = []) => {
    turns.set(place, [...(turns.get(place) || []), { row, plan: plans.length, was, now }])
  }

  const list = (r: ELogRow, k: string) => {
    const sep = k.startsWith('it:') ? ' / ' : ' · '
    const split = (s: string) => plainValue(s) ? plainValue(s).split(sep) : []
    const a = split(r.from), b = split(r.to)
    const x = wordCounts(a), y = wordCounts(b)
    /* the whole list too, whatever was done to it: who turned two of its lines is asked across later edits (lineOrderEdit) */
    turn(orderPlace(k.startsWith('it:') ? 'intimes' : 'traffic', k.split('.')[1] || ''), r, a, b)
    for (const word of new Set([...x.keys(), ...y.keys()])) {
      const n = x.get(word) || 0, m = y.get(word) || 0
      if (n === m) continue
      const key = placeKey('line', k, word)
      /* A joined history string cannot identify which equal copy moved. */
      if (n > 1 || m > 1) facts.delete(key)
      else put(r, key, String(n), String(m))
    }
  }

  const board = (r: ELogRow) => {
    const k = r.key || ''
    const pl = r.pl || ''
    const [a, b] = r.pv || [plainValue(r.from), plainValue(r.to)]

    if (changedPlan(r, di)) {
      plans.push(r)
      return
    }
    if (pl.startsWith('row:')) {
      for (const p of pl.split('|')) {
        if (p.startsWith('row:')) put(r, placeKey('row', p.slice(4)), a, b)
      }
      return
    }
    if (pl.startsWith('hide:') || pl.startsWith('hide-row:')) {
      const key = pl.replace(/^hide-row:[^:]*:|^hide:/, '')
      put(r, placeKey('hide', key), a, b)
      return
    }
    if (pl.startsWith('note:')) {
      put(r, placeKey('note', pl.slice(5)), a, b)
      return
    }
    if (pl.startsWith('mark:')) {
      put(r, placeKey('mark', pl.slice(5)), a, b)
      return
    }
    if (pl.startsWith('order:')) {
      const lists = (s: string): string[][] => { try { return JSON.parse(s) } catch (_) { return [] } }
      const was = lists(a), now = lists(b)
      pl.split('|').forEach((k, i) => turn(k, r, was[i], now[i]))
      return
    }
    if (pl === 'stores') {
      put(r, placeKey('stores', k), a, b)
      return
    }
    if (!k) return

    if (isPersonAddr(k)) {
      const place = personPlace(k, inputRows)
      const x = personValue(a), y = personValue(b)
      if (x === y) return
      member(r, place, x, -1)
      member(r, place, y, 1)
      if (/\.[LP]$/.test(place)) {
        const cells = order.get(place) || new Map<string, Evidence>()
        cells.set(k, { row: r, value: y, plan: plans.length })
        order.set(place, cells)
      }
      return
    }
    if (/^(it|tr):/.test(k)) {
      list(r, k)
      return
    }
    if (pl === 'wave' && r.pv) {
      const x = a.split(U), y = b.split(U)
      y.forEach((v, i) => put(r, placeKey('wave', k, String(i)), x[i] || '', v))
      return
    }
    if (pl.startsWith('cx:')) {
      put(r, placeKey('cx', pl.slice(3)), a, b)
      return
    }
    if (pl === 'role' || pl === 'fly') {
      put(r, placeKey(pl, k), a, b)
      return
    }
    if (NOTE_PREFIX.has(k.split(':')[0]!) &&
      String(r.lbl || '').endsWith(' · view-only')) {
      put(r, placeKey('public', k), a, b)
      return
    }
    if (!pl) {
      put(r, placeKey('cell', k), clockValue(k, a), clockValue(k, b))
    }
  }

  for (let i = boundary + 1; i < rows.length; i++) {
    const r = rows[i]!
    if (!active(r)) continue
    if (r.sub && r.fld) {
      if (r.sect === 'quals') marks.set(placeKey(r.sub, r.fld), r)
      if (r.fld === 'posting') postings.set(r.sub, r)
    }
    if (r.iid) input(r)
    else if (iso && r.date === iso) board(r)
  }

  for (const m of members.values()) {
    if (!m.delta) continue
    facts.set(m.key, {
      row: m.row, value: m.delta > 0 ? '1' : '', plan: m.plan,
    })
  }

  /* A plan boundary is not itself evidence about every box.
     One known before and one known after can establish what it did.
     Two opaque boundaries in succession cannot. */
  const resolve = (
    e: Evidence | undefined, value: string, onBoard = false,
    publishedValue?: string,
  ): ELogRow | null => {
    if (!onBoard || !plans.length || e?.plan === plans.length) {
      return e?.value === value ? e.row : null
    }
    if (e && e.plan === plans.length - 1) {
      return e.value === value ? e.row : plans[plans.length - 1]!
    }
    if (!e && plans.length === 1 && boundary >= 0 &&
      publishedValue !== undefined && publishedValue !== value) return plans[0]!
    return null
  }

  const get = (key: string, value: string) => resolve(facts.get(key), value)
  const cell = (key: string, from: string, to: string) =>
    from === to ? null : resolve(facts.get(key), to, true, from)

  return { di, issued, inputRows, get, cell, resolve, facts, own, marks, postings, order, turns, filed }
}

type PendingHistory = ReturnType<typeof historyFor>
type Turn = { row: ELogRow, plan: number, was: string[], now: string[] }

function inputEdit(
  h: PendingHistory, it: PendItem, was: any, now: any,
  own = false,
): ELogRow | null {
  const u = it.unit!
  const oldId = String(was?.iid || inputIdOf(it) || '')
  const id = String(now?.iid || oldId)
  const found: Array<ELogRow | null | undefined> = []
  const before = offDay(was), after = offDay(now)
  const filing = !!it.inp || String(it.entry?.addr || '').startsWith('inp:')
  const whole = own || filing || before !== after ||
    it.kind === 'add' || it.kind === 'delete'

  if (!now) return h.get(placeKey('day', oldId), '')
  if (before !== after) {
    found.push(h.get(placeKey('day', after ? oldId : id), after ? '' : '1'))
  }
  if (whole && (was?.acc || '') !== (now.acc || '')) {
    found.push(h.get(placeKey('input', id, 'filed'), now.acc || ''))
  }

  /* A new record can supply the new side of a matched change. The
     disappearance of its predecessor cannot supply the new words. */
  if (own || id !== oldId || !was) {
    found.push(h.get(placeKey('record', id), '1'))
    found.push(h.get(placeKey('day', id), '1'))
    if (own) found.push(h.own.get(id))
  }
  if (!was || before) return newest(found)

  if (whole || u.aspect === 'when') {
    const a = inputClock(was), b = inputClock(now)
    b.forEach((v, i) => {
      if (a[i] !== v) found.push(h.get(placeKey('time', id, String(i)), v))
    })

    if (remarkParts(was).till !== remarkParts(now).till) {
      const x = inputSpanIso(was), y = inputSpanIso(now)
      if (x && y && x[1] !== y[1]) {
        found.push(h.get(placeKey('input', id, 'endDate'), y[1]))
      }
      if (tillShown(was) !== tillShown(now)) {
        found.push(h.get(placeKey('input', id, 'till'),
          tillShown(now) ? 'shown' : 'hidden'))
        if (was.type !== now.type) {
          found.push(h.get(placeKey('input', id, 'type'), String(now.type)))
        }
      }
    }
  }

  if (whole || u.aspect === 'what') {
    const a = inputDetails(was), b = inputDetails(now)
    for (const f of Object.keys(b)) {
      if (a[f] === b[f]) continue
      if (f === 'remarks' && remarkParts(was).words === remarkParts(now).words) continue
      if (f === 'to' && !isFly(now.type)) continue
      if (f === 'offer' && !(isSansAvail(was.type) && isSansAvail(now.type))) continue
      found.push(h.get(placeKey('input', id, f), b[f]!))
    }
  }
  return newest(found)
}

function structuralEdit(
  h: PendingHistory, item: string, added: boolean,
): ELogRow | null {
  const path = item.startsWith('note:')
    ? [item.slice(5)] : rowIdsOfKey(item)
  const a = added ? '' : '1', b = added ? '1' : ''
  /* Removing a whole wave can remove the flight or jet with it. */
  for (let n = path.length; n > 0; n--) {
    const k = placeKey('row', path.slice(0, n).join('.'))
    if (h.facts.has(k)) return h.cell(k, a, b)
  }
  return path.length ? h.cell(placeKey('row', path.join('.')), a, b) : null
}

/* WHO TOOK A PERSON'S OWN PART OFF THE DAY (R2-5b, 28 Dec 26; D99, D119, D4585). Taking someone out of a shared input can give them
   an input of their own (the cut); that one may then be deleted, rejected, moved to other days, by anyone. The day's line says only
   that they are out of the shared one, and the cut's own line would name the hand that made them a part, not the one that took it
   away. The history ties the two: `by`, the line that took them out, and the part's filing are one step, of one kind and title
   (ui/changesjump.ts partsNow, which also keeps out the sick leave that did the cutting) — here only a part filed onto THIS day.
   What took that part off the day is the earliest of the facts that still say it is off: a rejected part deleted later went when it
   was rejected. A step that took it off and filed another piece of it for this day only passed it on: that piece is asked in turn.
   undefined: no part of theirs, or one still on the day, so `by` stands. null: a part gone with no line saying who took it (a
   posting out to be deleted runs by itself): nobody is named. It reads the day alone, never who filed the part or may change it. */
function partGone(h: PendingHistory, by: ELogRow, person: string, seen: Set<string> = new Set()): ELogRow | null | undefined {
  const parts = by.step ? (h.filed.get(placeKey(by.step, person)) || []).filter(r => kindThen(r) === kindThen(by) && !seen.has(String(r.iid))) : []
  const D: any = DAYS[h.di]
  const went: ELogRow[] = []
  for (const p of parts) {
    const id = String(p.iid)
    seen.add(id)
    const rec: any = INPUTS.find((r: any) => r && String(r.iid || '') === id)
    if (rec && holds(rec, person) && placeOf(rec) !== 'r' && inputCoversDate(rec, D.dt) && inputsFor(UNIT, D.dt, [rec]).length) return undefined
    const off = [h.get(placeKey('day', id), ''), h.get(placeKey('member', 'iu:' + id, person), ''), h.get(placeKey('input', id, 'filed'), 'r')]
      .filter((r): r is ELogRow => !!r).sort((a, b) => a.t - b.t || a.seq - b.seq)[0]
    if (!off) return null
    const on = partGone(h, off, person, seen)
    if (on === null) return null
    went.push(on || off)
  }
  return newest(went) || undefined
}

function personEdit(h: PendingHistory, it: PendItem): ELogRow | null {
  const u = it.unit!
  if (it.own) return inputEdit(h, it, it.was, it.own, true)
  const found: Array<ELogRow | null> = []

  for (const box of u.boxes) {
    const input = iuParts(box.addr)
    const key = input ? '' : ridKey(box.addr, box.was ? h.issued : DAYS)
    const place = input ? 'iu:' + input.iid : personPlace(key, h.inputRows)

    const side = (value: string | null, on: boolean) => {
      const person = personValue(value)
      if (!person) return
      const k = placeKey('member', place, person)
      const was = on ? '' : '1', now = on ? '1' : ''
      /* taken out of an input: the part they were given may have gone since */
      const last = (r: ELogRow) => {
        const gone = !on && place.startsWith('iu:') ? partGone(h, r, person) : undefined
        found.push(gone === undefined ? r : gone)
      }
      if (input) {
        const member = h.get(k, now)
        if (member) last(member)
        else if (!h.facts.has(k)) {
          found.push(h.get(placeKey('day', input.iid), now))
        }
      } else {
        const member = h.cell(k, was, now)
        if (member) last(member)
        else if (!h.facts.has(k)) {
          found.push(structuralEdit(h, key, on))
        }
      }
    }

    side(box.from, false)
    side(box.to, true)
  }
  return newest(found)
}

/* A person moving up because another left is not a deliberate
   reorder. Look only at pairs whose relative order actually changed. */
function peopleOrderEdit(
  h: PendingHistory, place: string, box: BoxOfChange,
): ELogRow | null {
  const a = arrayValue(box.from), b = arrayValue(box.to)
  const cells = h.order.get(place)
  if (!a || !b || !cells) return null
  const old = new Map<string, number>()
  const live = new Map<string, number>()
  a.forEach((v, i) => { if (v) old.set(personValue(v), i) })
  b.forEach((v, i) => { if (v) live.set(personValue(v), i) })
  const common = b.map(personValue).filter(v => v && old.has(v))
  const moved = new Set<string>()
  let high = -1
  for (const p of common) {
    const at = old.get(p)!
    if (at < high) moved.add(p)
    high = Math.max(high, at)
  }
  let low = Infinity
  for (let i = common.length - 1; i >= 0; i--) {
    const p = common[i]!, at = old.get(p)!
    if (at > low) moved.add(p)
    low = Math.min(low, at)
  }
  const found: Array<ELogRow | null> = []
  for (const [key, e] of cells) {
    const at = key.match(/\.(?:x)?(\d+)$/)
    if (!at || !moved.has(e.value)) continue
    if (live.get(e.value) !== Number(at[1])) continue
    found.push(h.resolve(e, e.value, true))
  }
  return newest(found)
}

/* WHO PUT A LIST OF ROWS IN THE ORDER IT NOW STANDS IN (D4585), pair by pair: of the rows on both the issued day and today, every two
   that stand the other way round now were turned by some hand, the last that turned that pair to where it is; the newest of those is
   named. The whole list compared would name whoever moved a row of his own above two that another had swapped. On the Ground
   Programme a pair the times alone turned (engine/units.ts) is nobody's. */
function rowOrderEdit(h: PendingHistory, place: string, a: string[], b: string[]): ELogRow | null {
  const at = (ids: string[]) => new Map(ids.map((id, i): [string, number] => [id, i]))
  const now = at(b), turns = (h.turns.get(place) || []).map(t => ({ ...t, was: at(t.was), now: at(t.now) }))
  const rows = (days: any[]) => new Map<string, any>(((days[h.di] || {}).ground || []).map((r: any) => [r.rid, r]))
  const was = rows(h.issued), live = rows(DAYS), ground = place === orderPlace('ground')
  const found: Array<ELogRow | null> = []
  a.forEach((x, i) => a.slice(i + 1).forEach(y => {
    if (!(now.get(x)! > now.get(y)!)) return
    if (ground && !turnedByHand(was.get(x) || {}, was.get(y) || {}, live.get(x) || {}, live.get(y) || {})) return
    const under = (m: Map<string, number>) => m.has(x) && m.has(y) ? m.get(x)! > m.get(y)! : null
    const last = turns.filter(t => under(t.was) !== null && under(t.now) !== null && under(t.was) !== under(t.now)).at(-1)
    found.push(h.resolve(last && { row: last.row, plan: last.plan, value: under(last.now) ? '1' : '' }, '1', true, ''))
  }))
  return newest(found)
}

/* where each entry of a list stood goes to after one change of it, −1 for one that went. The same words put another way: the nth copy
   of a line is the nth copy still. A line typed over is itself, in its place. A line put in or taken out: those before it and those
   after it are theirs; what cannot be told apart is nobody's, and so never names the wrong hand. */
function lineStep(was: string[], now: string[]): number[] {
  const left = wordCounts(was)
  if (was.length === now.length) return now.every(w => { const n = left.get(w) || 0; left.set(w, n - 1); return n > 0 }) ? copies(was, now) : was.map((_, i) => i)
  const least = Math.min(was.length, now.length)
  let head = 0, tail = 0
  while (head < least && was[head] === now[head]) head++
  while (tail < least - head && was[was.length - 1 - tail] === now[now.length - 1 - tail]) tail++
  return was.map((_, i) => i < head ? i : i >= was.length - tail ? i + now.length - was.length : -1)
}
/* each line of `a` by its place in `b`: its nth copy by the nth copy there, −1 where there is none */
function copies(a: string[], b: string[]): number[] {
  const at = new Map<string, number[]>()
  b.forEach((w, i) => at.set(w, [...(at.get(w) || []), i]))
  return a.map(w => at.get(w)?.shift() ?? -1)
}
/* …AND A WAVE'S IN-TIME OR TRAFFIC LINES (D4585; redesigned 28 Dec 26). They have no ids, so a line is followed: back from today's list
   through each change the history has whole, while one's "after" is the next one's "before"; then forward again, each issued line
   carried from change to change, the last that turned two of them kept for that pair. A line retimed since is still that line, so a
   later edit no longer loses who put them in order. A pair already turned where the trail stops (a plan switched, an older version
   loaded, a line deleted and typed again) has no hand here. */
function lineOrderEdit(h: PendingHistory, place: string, issued: string[], live: string[]): ELogRow | null {
  const same = (x: string[], y: string[]) => x.length === y.length && x.every((w, i) => w === y[i])
  const all = h.turns.get(place) || []
  let from = all.length, base = live
  while (from > 0 && same(all[from - 1]!.now, base)) base = all[--from]!.was
  let at = copies(issued, base)
  const pairs = issued.flatMap((_, i) => issued.slice(i + 1).map((__, n): [number, number] => [i, i + 1 + n]))
  const last = new Map<string, Turn>()
  for (const t of all.slice(from)) {
    const step = lineStep(t.was, t.now), next = at.map(i => i < 0 ? -1 : step[i]!)
    for (const [i, j] of pairs) {
      if (next[i]! >= 0 && next[j]! >= 0 && at[i]! < at[j]! !== next[i]! < next[j]!) last.set(`${i}.${j}`, t)
    }
    at = next
  }
  return newest(pairs.filter(([i, j]) => at[i]! >= 0 && at[j]! >= 0 && at[i]! > at[j]!).map(([i, j]) => {
    const t = last.get(`${i}.${j}`)
    return h.resolve(t && { row: t.row, plan: t.plan, value: '1' }, '1', true, '')
  }))
}

/* a new order of a list, by the one table that says where each list's history stands (engine/orderplaces.ts) */
function orderEdit(h: PendingHistory, u: NonNullable<PendItem['unit']>, box: BoxOfChange): ELogRow | null {
  const ev = orderEvidence(u, box.was ? h.issued : DAYS)
  if (!ev) return null
  if (ev.read === 'people') return peopleOrderEdit(h, ev.place, box)
  const a = arrayValue(box.from), b = arrayValue(box.to)
  if (!a || !b) return null
  if (ev.read === 'words') return lineOrderEdit(h, ev.place, a, b)
  /* (the day's notes are counted by their words; whose they are is asked by their ids, as every other row's) */
  const notes = (d: any): string[] => ((d && d.notes) || []).map((n: any) => String(n?.rid || '')).filter(Boolean)
  return ev.kind === 'note' ? rowOrderEdit(h, ev.place, notes(h.issued[h.di]), notes(DAYS[h.di])) : rowOrderEdit(h, ev.place, a, b)
}

function listEdit(h: PendingHistory, it: PendItem): ELogRow | null {
  const u = it.unit!, box = u.boxes[0]
  if (!box) return null
  if (u.aspect === 'order') return orderEdit(h, u, box)
  const k = ridKey(box.addr, box.was ? h.issued : DAYS)
  if (!/^(it|tr):/.test(k)) return null
  const sep = k.startsWith('it:') ? ' / ' : ' · '

  const found: Array<ELogRow | null> = []
  if (box.from != null && box.from && !box.from.includes(sep)) {
    found.push(h.cell(placeKey('line', k, box.from), '1', '0'))
  }
  if (box.to != null && box.to && !box.to.includes(sep)) {
    found.push(h.cell(placeKey('line', k, box.to), '0', '1'))
  }
  return newest(found)
}

/* A ROW'S NAME BOX HOLDS MORE THAN ITS NAME: each part by its place in it (engine/restore.ts dayKeys), and what its history is asked
   under. null: nothing on screen changes that part by itself (a line's shift, a spare's number with its role, a desk block's wave and
   its no-conflict flag, the input a Ground row came from). ui/orderplaces.test.tsx fails where a box grows a part this has not. */
type BoxPart = 'name' | 'cx' | 'reason' | 'who' | 'role' | 'fly' | Mark
export const BOX_PARTS: Record<string, (BoxPart | null)[]> = {
  ap: ['name', 'cx', 'reason', 'flag', 'info'],
  gr: ['name', 'cx', 'flag', 'info', 'reason', null],
  dr: ['name', 'cx', 'flag', 'reason'],
  sr: ['name', 'who', 'cx', 'flag', 'reason'],
  ff: ['name', 'cx', null, 'reason'],
  fr: ['name', 'cx', 'reason', 'flag', 'role', null, 'fly'],
  dl: ['name', null, null],
}

function boxEdit(
  h: PendingHistory, box: BoxOfChange, item: string,
): ELogRow | null {
  if (box.addr.startsWith('iu:')) return null
  const k = ridKey(box.addr, box.was ? h.issued : DAYS)
  const p = k.split(':')[0]!
  const a = String(box.from ?? ''), b = String(box.to ?? '')
  if (a === b) return null

  if (item.startsWith('note:')) {
    return h.cell(placeKey('note', item.slice(5)), a, b)
  }

  const found: Array<ELogRow | null> = []
  const part = (kind: string, key: string, x: string, y: string) => {
    if (x !== y) found.push(h.cell(placeKey(kind, key), x, y))
  }
  const cell = (key: string, x: string, y: string) =>
    part('cell', key, clockValue(key, x), clockValue(key, y))

  /* a jet's stores by the stores' own keys, as the box holds them (engine/restore.ts storesValue): their names, and the order they are
     listed in, are the squadron's list's, which anyone may change since */
  if (p === 'st' && h.facts.has(placeKey('stores', k))) return h.cell(placeKey('stores', k), a, b)

  if (p === 'fa' || p === 'ft' || p === 'st') {
    try {
      const value = (s: string) => {
        const v = JSON.parse(s)
        return p === 'st' ? storesText(v) : String(v ?? '')
      }
      cell(k.replace(/^fa:/, 'ar:').replace(/^ft:/, 'at:'), value(a), value(b))
    } catch (_) {
      return null
    }
    return newest(found)
  }

  if (p === 'aa' || p === 'au') return null

  const x = a.split(U), y = b.split(U)
  const at = (s: string[], i: number) => s[i] || ''

  if (NOTE_PREFIX.has(p)) {
    cell(k, at(x, 0), at(y, 0))
    const visibility = (v: string[]) => at(v, 1) === 'public' ? 'public' : 'scheduler-only'
    part('public', k, visibility(x), visibility(y))
    return newest(found)
  }

  if (p === 'wl') {
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const v = at(x, i), w = at(y, i)
      if (v !== w) found.push(h.cell(placeKey('wave', k, String(i)), v, w))
    }
    return newest(found)
  }

  if (x.length === 1 && y.length === 1) {
    cell(k, a, b)
    return newest(found)
  }

  cell(k, at(x, 0), at(y, 0))

  /* The name, cancellation, role and Flies tick share addresses,
     but their history keeps separate values. */
  const parts = BOX_PARTS[p] || [], has = (f: BoxPart) => parts.includes(f)
  const of = (s: string[], f: BoxPart) => at(s, parts.indexOf(f))
  if (has('cx')) {
    const cancelled = (s: string[]) =>
      of(s, 'cx') === '1' ? 'cx:' + of(s, 'reason').trim() : ''
    part('cx', k, cancelled(x), cancelled(y))
  }
  for (const mark of ['flag', 'info'] satisfies Mark[]) {
    if (has(mark)) part('mark', `${mark}:${k}`, of(x, mark) === '1' ? '1' : '', of(y, mark) === '1' ? '1' : '')
  }
  if (has('who')) cell(k.replace(/\.label$/, '.who'), of(x, 'who'), of(y, 'who'))
  if (has('role')) {
    part('role', k, of(x, 'role'), of(y, 'role'))
    const fly = (s: string[]) => of(s, 'fly') === 'F' ? 'Flies' : 'Standing by'
    part('fly', k, fly(x), fly(y))
  }
  return newest(found)
}
/* THE ONE ANSWER TO "WHO MADE THIS PENDING CHANGE, AND WHEN" — for the words and for the order alike, so the two cannot
   disagree. An INPUT's change (its details, its filing, a request's row with its filing) has no cells of its own: it is
   found by the input's id, which the change history keeps on every absence line (state/changelines.ts), preferring a
   line that touches this day; a cell change keeps its own cells' newest line (Astra's final read, ASTRA-DP-FINAL-02 —
   a leave filed after publishing named nobody and sorted below older work). The input's id comes from engine/publish.ts
   inputIdOf, the one place a pending item's address is read back to its input. */
function editRowOf(
  di: number, it: PendItem, h: PendingHistory = historyFor(di),
): Stamp | null {
  if (it.face) return faceEdit(it.face, h)

  if (it.kind === 'hide') {
    const key = it.jump[0]?.replace(/^warnline:/, '')
    return key ? h.get(placeKey('hide', key),
      it.entry?.to === 'hidden' ? 'h' : '') : null
  }
  if (it.kind === 'oil' || it.kind === 'warn') return null

  const u = it.unit
  if (!u) {
    /* The former counting body is available to its tests alone. */
    const id = inputIdOf(it)
    if (id) {
      const iso = weekDates(CURWEEK)[di]
      for (let i = ELOG.rows.length - 1; i >= 0; i--) {
        const r = ELOG.rows[i]!
        if (!lineNames(r, id)) continue
        if (!iso || rowTouches(r, iso)) return r
      }
      return null
    }
    return lastEdit(it.keys || [])
  }

  if (u.aspect === 'who') return personEdit(h, it)
  if (u.aspect === 'order' || u.aspect === 'line') return listEdit(h, it)

  if (it.pplApart) {
    const by = inputEdit(h, it, it.was, it.now)
    const row = u.aspect === 'add' || u.aspect === 'remove'
      ? structuralEdit(h, u.item, u.aspect === 'add') : null
    if (by || row) return newest([by, row])

    /* A row-only difference can survive with the input unchanged.
       A missing detail must never fall back to another input edit. */
    if (!u.item.startsWith('iu:')) {
      return newest(u.boxes.map(b => boxEdit(h, b, u.item)))
    }
    return null
  }

  if (u.aspect === 'add' || u.aspect === 'remove') {
    const row = structuralEdit(h, u.item, u.aspect === 'add')
    if (u.item.startsWith('note:') && u.aspect === 'add') {
      return newest([row, ...u.boxes.map(b => boxEdit(h, b, u.item))])
    }
    return row
  }

  /* The red box of an input row may be its own input detail. */
  if (it.axis === 'input') {
    const found: Array<ELogRow | null> = []
    for (const b of u.boxes) {
      if (!/^gr:.*\.prog$/.test(b.addr)) continue
      const x = String(b.from || '').split(U), y = String(b.to || '').split(U)
      const id = y[5] || x[5]
      if (id && x[2] !== y[2]) {
        found.push(h.get(placeKey('input', id, 'flag'), y[2] === '1' ? 'on' : 'off'))
      }
    }
    return newest(found)
  }

  return newest(u.boxes.map(b => boxEdit(h, b, u.item)))
}
const whoWhen = (r: any): { who: string; when: string } => r ? { who: elogWho(r), when: elogWhen(r.t) } : { who: '', when: '' }
/* AN INPUT CHANGED SINCE THE DAY WAS ISSUED ([LEAVE-LATE-PUBLISHED], owner D178 — every member input change after
   publishing is pending for the admin): whose and what, then what moved — "Hunter · OL (leave) — filed under
   Unavailable", "… all day → 09:00–12:00", "… Bane → Hunter", "… deleted", "… moved off this day". The issued copy
   (the version's own, snap.inp) says what it was; the live record what it is — so a deleted leave is still named. */
const hm = (m: any) => { const n = +m; if (!isFinite(n)) return ''; const x = ((n % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` }
const winWords = (r: any) => r.half === 'am' ? 'AM' : r.half === 'pm' ? 'PM' : r.allday ? 'all day' : (r.s != null && r.e != null ? `${hm(r.s)}–${hm(r.e)}` : 'no times')
/* the days an input covers: "Wed 15 Jul", "Wed 15 Jul–Thu 16 Jul" */
const daysWords = (r: any) => [...new Set(inputSpanIso(r) || [])].map(isoDayWords).join('–')
const clip = (t: any) => { const s = String(t || ''); return s.length > 40 ? s.slice(0, 39) + '…' : s }
/* the input row a line of the waiting list goes to: one man's row of an input that holds several first, when the line is
   about him and he is still in it (engine/keys.ts iuParts), then the input's own */
function inputRowKeys(inp: any, it: PendItem): string[] {
  /* (with the switch on a line says who came by its unit: a replacement and a man carried in from a seat have no `pp`) */
  const came = it.unit?.aspect === 'who' ? it.unit.boxes.find(b => b.to)?.to : null
  const id = String(inpId(inp)), p = came ?? (it.pp && it.pp.p != null ? String(it.pp.p) : '')
  return (p && idsOf(inp).length > 1 && holds(inp, p) ? [`iu:${id}~${p}`] : []).concat(`iu:${id}`)
}
/* IS THIS DAY OF THE INPUT THE SQUADRON IN VIEW'S NOW (D2194, D4432; the History's tap asks the same, engine/lineinput.ts)? Leave on 142's
   published day of a man who is 149's there since has left 142's day: "moved off this day", no button, and none of the words 149 types of it */
const oursOn = (x: any, di: number): boolean => { const iso = weekDates()[di]; return !iso || inputOnDay(x, UNIT, iso) }
/* A LINE ABOUT AN INPUT THAT FOUND NO PLACE OF ITS OWN GOES TO THE INPUT'S ROW — WHERE THE PAGE DRAWS ONE (the walk of
   8 Nov 26, W1b S30: "Bolt · LL · filed" stood still, the same on main's build, while its row wears the waiting mark —
   where what that row says changed, his D4498; the History window's twin is ui/changesjump.ts jumpOf). Worked out once, for every line, after
   its words (pendListHTML): a filing's line as well as a details line (the final code read, 8 Nov 26 — Sol 6.1 S2, Astra
   3, the fresh Opus reader F1: a course filed under Unavailable, a request put "→ Unavail", stood still).
   The input as it stands on the day — the record the comparison paired (a man's record replaced by another of his comes
   as `now`), else the one by the line's id — and only where that row is drawn: under Unavailable on every page, under
   Personal Inputs on Edit Schedule and the board, never on View-only Sched, which draws no Personal Inputs (ui/html.ts
   crewInputs); a kind listed in neither — a SANS availability, a card with no row address; an upchit — has nowhere to go
   (Sol 6.1 S1, Astra 1, the fresh Opus reader F2: those lines had become buttons that landed nowhere). A deleted or
   moved-off input keeps its still line here; a man taken out of an input that goes on, in pendListHTML. */
function drawnRowKeys(di: number, it: PendItem): string[] | null {
  const id = inputIdOf(it)
  if (!id || !DAYS[di]) return null
  const now: any = it.own || it.now || INPUTS.find((x: any) => inpId(x) === id) || null
  if (!now || !INPUTS.some((x: any) => inpId(x) === inpId(now)) || !inputCoversDate(now, (DAYS[di] as any).dt) || !oursOn(now, di)) return null
  const drawn = listedUnavail(now) || (listedPersonal(now) && (CURPAGE === 'editsched' || SBDAY != null))
  return drawn ? inputRowKeys(now, it) : null
}
function inputWords(di: number, it: PendItem): Words {
  const e: any = it.val || {}, id = String(e.addr || '').split('.').slice(1).join('.')
  /* the two records the comparison paired — the live one may be another record of the same man's (a medical takeover's
     tail, Fable F2), so it comes off the item before the record by this id */
  const snap: any = daySnapOf(di, dayCurVer(di)), was = it.was || (snap && snap.inp && snap.inp[id]) || null
  const now = it.now || INPUTS.find((x: any) => inpId(x) === id) || null
  const here = !!now && !!DAYS[di] && inputCoversDate(now, (DAYS[di] as any).dt) && oursOn(now, di)
  /* a line whose input re-landed a row on this day takes the view to it (Fable F4); one with no programme row goes to the
     input's own row where the page draws it — worked out after the words, for every line (drawnRowKeys) */
  const none = { ...whoWhen(editRowOf(di, it)), jump: !!(it.jump && it.jump.length) }
  const name = requestName(here ? now : (was || now))
  if (!was) {
    const f: any = it.inp || (it.entry && String((it.entry as any).addr || '').startsWith('inp:') ? it.entry : null)
    return { where: name, from: '', to: f && f.to === 'u' ? 'filed under Unavailable' : f && f.to === 'g' ? 'filed — on the programme' : 'filed', ...none }
  }
  if (!here) return { where: name, from: '', to: now ? 'moved off this day' : 'deleted', ...none }
  /* ONE PERSON put in or taken out — his own line (owner D736: "one man taken off its row or added to it is one change
     each"; engine/publish.ts, the people step) */
  /* a MOVE from one input to another is one line, said as a move reads everywhere else — "Ranger: Training → Meeting"
     (owner D109; engine/publish.ts pairs the two units) */
  if (it.pp && it.pp.role === 'move') return { where: cs(it.pp.p), from: it.pp.from ? inpLabel(it.pp.from) : '', to: inpLabel(now), ...none, edited: true } as Words
  /* …and a man GIVEN HIS OWN PART is not "taken out" (Fable's read of the finished code, finding 3 — 12 Oct 26): a time
     typed on his row of the Unavailable list, or sick leave cutting his leave, splits him out of the shared input into
     one of his own (engine/inputown.ts ownInputOf), which the comparison folds into THIS input's one change
     (engine/inputs.ts frozenInputMatch `pieces`). The piece is the live record of him alone, of the same kind, on this
     day, carrying the shared input's own filing stamp (ownInputOf copies `by` and `at`). Words only — the count is the
     people step's. (Who filed it is asked of BOTH copies, the live and the one the day went out with — it passes on
     when its filer is taken out; the same two-sided test as engine/inputs.ts frozenInputMatch 3b, so the words and
     the count cannot disagree — Fable's third read, finding 1.) */
  const piece = it.pp && it.pp.role === 'off' && now ? INPUTS.find((x: any) => x && x !== now && inpId(x) !== inpId(now)
    && idsOf(x).length === 1 && String(idsOf(x)[0]) === String(it.pp!.p) && x.type === now.type
    && x.at != null && x.at === now.at && (x.by === now.by || (!!was && x.by === was.by)) && !!DAYS[di] && inputCoversDate(x, (DAYS[di] as any).dt)) : null
  /* (his own record is where he now is, so a tap that goes to the input's row goes there first — `lead`, pendListHTML) */
  if (it.pp && piece) return { where: `${cs(it.pp.p)} · ${inpLabel(now)}`, from: '', to: `his own now — ${winWords(piece)}`, ...none, lead: [`iu:${inpId(piece)}`], edited: true } as Words
  if (it.pp) return { where: `${cs(it.pp.p)} · ${inpLabel(now)}`, from: '', to: it.pp.role === 'on' ? 'added' : 'taken out', ...none, edited: true } as Words
  const from: string[] = [], to: string[] = []
  const pair = (a: string, b: string) => { if (a !== b) { from.push(a); to.push(b) } }
  /* whose — said here only where the people are not counted apart (a swap of the only person: "Ranger → Tally") */
  if (!it.pplApart) pair(idsOf(was).map(cs).join(', '), idsOf(now).map(cs).join(', '))
  pair(String(was.type || ''), String(now.type || ''))
  /* its own title (D715): "Event → Sports day" — compared by itself, the title each side stores (Astra's read of the
     code, 1: said only where the kind stood still, a kind and a title changed together lost the title). Two untitled
     kinds are the line above alone. */
  /* …and where an Attach is to, drawn in the same name (D1373 — the narrow read's R3) */
  if (titleOf(was.type, was.title) !== titleOf(now.type, now.title) || (isFly(now.type) && toOf(was.to) !== toOf(now.to))) pair(inpLabel(was), inpLabel(now))
  /* no dates: whether it covers this day is filed / moved off; its far end is another day's business (Fable F1) */
  pair(winWords(was), winWords(now))
  /* as printed — the typed words and "till <its last day>" (D948): a leave stretched over a published day reads its new date here (D189) */
  /* …an empty side says so, never a pair of empty quotes: a leave with no typed words whose date is unticked prints
     nothing (owner D953 — the scenario designer's 2, 17 Oct 26) */
  const said = (s: string) => s ? `“${clip(s)}”` : '(no remarks)'
  if (remarksShown(was) !== remarksShown(now)) { from.push(said(remarksShown(was))); to.push(said(remarksShown(now))) }
  /* THE SCHEDULER'S MARKS ARE THE INPUT'S (owner D760) — so a CX, a red box or "information only" put on its row on a
     published day is THIS line's to say, with the reason, in the words a row of the scheduler's own is said in
     (valueWords, above: "· CX (WX)", "· flagged", "· info only"). Since step 4 of the one-rule build moved the marks
     onto the input the line read only "changed" — found by the older tests re-expressed after step 5, 12 Oct 26. */
  const cxSaid = (r: any) => (r.cx ? `CX${String(r.cxr || '').trim() ? ` (${String(r.cxr).trim()})` : ''}` : 'not cancelled')
  pair(cxSaid(was), cxSaid(now))
  pair(was.flag ? 'flagged' : 'not flagged', now.flag ? 'flagged' : 'not flagged')
  pair(was.info ? 'info only' : 'not info only', now.info ? 'info only' : 'not info only')
  const earns = it.oilFold ? ' · what the day earns changes with it' : ''
  if (!from.length) return { where: name, from: '', to: 'changed' + earns, ...none, edited: true } as Words
  return { where: name, from: from.join(' · '), to: to.join(' · ') + earns, ...none, edited: true } as Words
}
/* WHAT THE PUBLISHED DAY SHOWS, judged today, against what it went out with ([LEAVE-LATE-PUBLISHED], owner D179 — "freeze
   everything for now"): its warnings that freeze, a man's CAT / seat / posting as his puck draws it, the brief lead a
   blank line prints — anything that is not the day's own content or inputs. (What stays live — the next-day crew-rest
   mark, D183; a crew-rest breach, the 7-day run and a lapsed qualification, D184/D185 — is in neither side, so it never
   reads here.) ONE change; each thing
   that moved is a line of its own, named (Astra's code read #4). Warnings are matched with the men's callsigns keyed out,
   so a rename (a label) never reads as a warning cleared and another new (#3); a cleared one is worded with today's
   callsign. */
const CATW: any = { q: 'CAT', seat: 'seat', pers: 'ground crew', san: 'SANS', sxo: 'SXO', archived: 'posted out' }
/* WHO changed a man's detail since the day went out, and WHEN: the newest Quals line about HIM (by his id) and THAT
   detail, from the change history ([DRAFT-PENDING] — review log F5, "the To go out tab's line takes who/when from it";
   Fable P6 found it unbuilt). Matched by the ids the line keeps (state/changelines.ts personLines — sub, fld), never by
   its words: a rename since, or his old callsign given to someone else, must not lose or borrow the name (Astra's final
   read, 03). */
/* …and "posted out" or "SANS" made BY A POSTING: inside the posting's command those Quals lines are left unsaid (one act,
   one line — state/changelines.ts personLines), so the posting's own line is who and when — found by the man and that it
   is a posting (`sub`, `fld 'posting'`, [CHG-BY-ITEM]; Astra's final read FR-01) */
const BY_POSTING = new Set(['archived', 'san'])
function qualsLine(id: any, f: string) {
  for (let i = ELOG.rows.length - 1; i >= 0; i--) {
    const r = ELOG.rows[i]!
    if (r.sub !== String(id)) continue
    if (r.sect === 'quals' && r.fld === f) return r
    if (r.fld === 'posting' && BY_POSTING.has(f)) return r
  }
  return null
}
/* WHO CHANGED ONE PRINTED THING, AND WHEN (only with the switch on): a person's marks, the newest Quals line among those that
   changed; the brief setting, whoever last moved it, from the Logic record itself (engine/rules.ts ruleWhoNow — D4293 T7). A
   warning is nobody's: the change that raised it has its own line. */
function faceEdit(f: FacePart, h: PendingHistory): Stamp | null {
  if (f.kind === 'brief') return ruleWhoNow().briefLead ?? null
  if (f.kind !== 'person') return null
  const found: Array<ELogRow | null | undefined> = []
  for (const m of f.marks || []) {
    const row = h.marks.get(placeKey(f.id, m.mark))
    const value = typeof m.to === 'boolean'
      ? m.to ? 'yes' : 'no'
      : m.to == null || m.to === '' ? '—' : String(m.to)
    if (row && (row.to === value ||
      (value === 'no' && row.to === '—'))) found.push(row)
    else if (!row && BY_POSTING.has(m.mark)) {
      found.push(h.postings.get(f.id))
    }
  }
  return newest(found)
}
/* …AND WHAT ITS LINE SAYS, as drawn on DR5 (D4295): a person with one mark changed is headed by both, with more by himself; the
   brief setting names its flights, the first three and how many more where there are over five, and opens to them all; a
   warning is headed by its people, in today's callsigns, and ends in what became of it. */
const MARKW = { archived: '', q: 'CAT', seat: 'Seat', pers: 'Ground crew', san: 'SANS', sxo: 'SXO' }
const FLIGHTS_IN_FULL = 5, FLIGHTS_FIRST = 3
function ofFace(di: number, f: FacePart, by: By): Words {
  const say = (where: string, lines: Line[]): Words => ({ where, ...by, ...boxes(lines) })
  if (f.kind === 'person') {
    if (!f.marks) return say(cs(f.id), [{ said: 'No longer on the roster' }])
    const v = (z: any) => typeof z === 'boolean' ? (z ? 'yes' : 'no') : (z == null || z === '' ? '—' : String(z))
    const lines = f.marks.map((m): Line => m.mark === 'archived' ? { said: m.to ? 'Posted out' : 'No longer posted out' } : { label: MARKW[m.mark], from: v(m.from), to: v(m.to) })
    const one = lines.length === 1 ? lines[0]! : null
    return one?.label ? say(`${cs(f.id)} · ${one.label}`, [{ from: one.from, to: one.to }]) : say(cs(f.id), lines)
  }
  if (f.kind === 'brief') {
    const names = f.flights.map(a => itemName(a, DAYS)), long = names.length > FLIGHTS_IN_FULL
    const short = long ? `${names.slice(0, FLIGHTS_FIRST).join(', ')} and ${names.length - FLIGHTS_FIRST} more` : names.join(', ')
    const w = say('Suggested briefs changed', [{ label: 'Brief before take-off', from: ruleFmt('briefLead', f.from), to: ruleFmt('briefLead', f.to) }, ...(short ? [{ said: short }] : [])])
    return long ? { ...w, all: { head: 'Flights', names } } : w
  }
  const snap: any = daySnapOf(di, dayCurVer(di)), kept = snap?.w?.cs || {}
  const names = [...new Set<string>((f.warn.who || []).map(String))].map(id => PEOPLE[id] ? cs(id) : kept[id] || id)
  const words = String(f.warn.msg || f.warn.code || 'A warning').replace(/\.$/, '')
  return say(names.join(', ') || 'Warning', [{ said: `${f.how === 'cleared' ? inCallsignsNow(words, kept) : words} · ${f.how}` }])
}
/* a warning the version kept, with each callsign it went out under as it is today (publish.ts warnMsgKey folds each to its
   person: two who have changed names with each other stay themselves) */
function inCallsignsNow(words: string, kept: Record<string, string>): string {
  const ids = Object.keys(kept).filter(id => PEOPLE[id] && cs(id) !== kept[id])
  if (!ids.length) return words
  return ids.sort((a, b) => b.length - a.length).reduce((t, id) => t.split('@' + id).join(cs(id)), warnMsgKey(words, Object.fromEntries(ids.map(id => [id, kept[id]]))))
}
function faceWords(di: number): Words & { rows?: CrowdRow[] } {
  const snap: any = daySnapOf(di, dayCurVer(di)), w: any = snap && snap.w
  const was: any[] = (w && w.byDay && w.byDay.warns) || []
  const nowSlice: any = officialSliceNow(di), now: any[] = (nowSlice.byDay && nowSlice.byDay.warns) || []
  const namesWas = (w && w.cs) || warnCallsigns(w), namesNow = warnCallsigns(nowSlice)
  const k = (x: any, names: any) => `${x.code}|${warnMsgKey(x.msg, names)}`
  const a = new Set(was.map((x: any) => k(x, namesWas))), b = new Set(now.map((x: any) => k(x, namesNow)))
  const reword = (m: any) => { let t = String(m || ''); Object.keys(namesWas || {}).forEach((id: any) => { const c = cs(id); if (c && namesWas[id] && c !== namesWas[id]) t = t.split(String(namesWas[id])).join(c) }); return t }
  const rows: CrowdRow[] = []
  let by: any = null                                   // the newest Quals line behind a man's change (qualsLine)
  /* the same warning on the same men, re-worded — a rule change moved its time or its figure (the Logic walker, 26 Sep
     26: a brief-lead change read each "No time for the flight brief" twice, cleared and new) — is ONE line, "changed",
     in today's words */
  const who = (x: any) => `${x.code}|${[...(x.who || [])].map(String).sort().join(',')}`
  const added = now.filter((x: any) => !a.has(k(x, namesNow))), gone = was.filter((x: any) => !b.has(k(x, namesWas)))
  /* each line led by the people it is about, today's callsigns (the blind Opus read, 16 Nov 26, F1): the reworded lines
     leave the people to the list that draws them, as the warning list and the drop note do — never twice where a line
     already opens with them */
  const named = (x: any, m: string) => {
    const nm = [...new Set<string>((x.who || []).map(String))].map((id) => cs(id) || (namesWas || {})[id] || id).filter(Boolean).join(', ')
    return nm && m.indexOf(nm) !== 0 ? `${nm} — ${m}` : m
  }
  added.forEach((x: any) => {
    const j = gone.findIndex((y: any) => who(y) === who(x))
    const m = named(x, String(x.msg || x.code || 'A warning'))
    if (j >= 0) { gone.splice(j, 1); rows.push({ where: m, from: '', to: 'changed', keys: [] }) }
    else rows.push({ where: m, from: '', to: 'new', keys: [] })
  })
  gone.forEach((x: any) => rows.push({ where: named(x, reword(x.msg || x.code || 'A warning')), from: '', to: 'cleared', keys: [] }))
  /* the men as their pucks draw them */
  if (snap && snap.pa) {
    const nowPa: any = peopleAttrsNow(snap.pa, dayIso(String(CURWEEK), +di), snap)
    Object.keys(snap.pa).forEach((id: any) => {
      const o = snap.pa[id], n = nowPa[id]; if (!o) return
      /* a man deleted from the roster outright: his puck has nothing left to draw */
      if (!n) { rows.push({ where: `${cs(id) || id} · no longer on the roster`, from: '', to: 'removed', keys: [] }); return }
      Object.keys(CATW).forEach((f: any) => {
        const x = o[f] ?? null, y = n[f] ?? null
        if (JSON.stringify(x) === JSON.stringify(y)) return
        const v = (z: any) => typeof z === 'boolean' ? (z ? 'yes' : 'no') : (z == null || z === '' ? '—' : String(z))
        rows.push({ where: `${cs(id)} · ${CATW[f]}`, from: v(x), to: v(y), keys: [] })
        const l = qualsLine(id, f); if (l && (!by || l.seq > by.seq)) by = l
      })
    })
  }
  /* the brief lead a blank line prints */
  if (snap && snap.rv && snap.rv.briefLead != null && faceRuleValsCompared(snap.d)) {
    const nb = (faceRuleVals(snap.d) || {}).briefLead
    if (nb != null && +nb !== +snap.rv.briefLead) rows.push({ where: 'A blank brief — its suggested lead', from: `${snap.rv.briefLead} min`, to: `${nb} min`, keys: [] })
  }
  const none = by ? { who: elogWho(by), when: elogWhen(by.t), jump: false } : { who: '', when: '', jump: false }
  if (!rows.length) return { where: 'What this day shows', from: '', to: 'changed', ...none }
  if (rows.length === 1) return { where: rows[0]!.where, from: rows[0]!.from, to: rows[0]!.to, ...none }
  return { where: 'What this day shows', from: '', to: '', ...none, rows }
}
/* A SHARED INPUT'S ONE LINE (owner D736 — "one line, naming its people"; D663's words in the changes window; the plan
   2026-10-10-group-input-one-row-plan.md §4.8). The item is the input's own — one record since the one-rule build
   (D756) — and carries its people (`people`, set by engine/publish.ts dayPendingItemsIn; the older `mates`, which
   engine/entryfold.ts set, went with it — `[ONE-RULE-LEFTOVERS]`, 13 Oct 26): it is led by the INPUT — "Range safety
   brief · 4 people" — its people named under it A to Z (`names`, drawn as `pl-names`), and then says what changed in
   the first man's own words, which are every man's: the act is the same. No man's name stands in front of it. Who and
   when, and the tap (to the one row), are the first's. */
function foldedWords(di: number, it: PendItem): Words & { names: string[] } {
  const w = pendItemWords(di, { ...it, people: undefined } as PendItem)
  const ids = it.people && it.people.length ? it.people : []
  const names = ids.map(cs).filter(Boolean).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  return { ...w, where: `${entryName(di, it)} · ${names.length || 1} people`, names }
}
/* what a shared input is called on its one line: its own name (title, else kind) — from the live record, else the copy
   the issued version froze, else the row that carried it */
function entryName(di: number, it: PendItem): string {
  const snap: any = daySnapOf(di, dayCurVer(di))
  const id = inputIdOf(it)
  const rec = id ? (INPUTS.find((x: any) => inpId(x) === id) || (snap && snap.inp && snap.inp[id])) : null
  if (rec) return inpLabel(rec)
  const row = requestRow(it, it.kind === 'delete' ? (issuedDays(di) || [])[di] : DAYS[di])
  if (!row) return 'A shared input'
  const live = INPUTS.find((x: any) => inpId(x) === row.src) || (snap && snap.inp && snap.inp[row.src])
  return live ? inpLabel(live) : goneRequestName(row) || 'A shared input'
}
/* THE PUCK THAT WENT WITH A MAN (owner D745) — FOR A ROW ISSUED BEFORE THE ONE-RULE BUILD ONLY (`srcg`, below): the
   placeholders that stood on the row the issued day held for him. D755 set D745 aside (12 Oct 26, step 3 of that
   build): on every row made since, ALL AVAIL is one of the input's own people — it rides no man's place, so nothing
   "comes off with him", and a line about such an input names it among its people like anyone else. */
const wentWith =(row: any): string => { const p = ((row && row.more) || []).map((v: any) => whoId(v)).filter((x: any) => x && isSpecial(x)).map(cs); return p.length ? ` · ${p.join(', ')} came off with him` : '' }
/* ONE LINE A UNIT ([DRAFT-COUNT-HANDOVER] step 2; the approved pictures `flight-out`, `replace`, `wave`, `order`, D4295):
   the place, then every box of it that changed. Only an item the new count made carries a `unit` (engine/penditems.ts), so
   with the switch off nothing here runs. */
const TIME_BOX = /^ff:.*\.(?:to|ld|br|rl)$|^(?:ap|dr|gr|sr):.*\.(?:str|end)$|^(?:at|ft|au):/
/* a report runs in this order (D497), whatever order the comparison met the boxes in */
const IN_ORDER = ['rl', 'br', 'to', 'ld']
const NAME_BOX = /\.(?:cs|prog|role|label)$|^(?:wl|dl|dn|pn|sn|gn|dtn):/
/* the thing a changed box is of, as the pictures name it: "VL BFM", "Planning", "SOF" */
function itemName(addr: string, days: any[]): string {
  const a = addr.slice(addr.indexOf(':') + 1).split('.')
  const f = /^(?:ff|ar|at|fa|ft|fr|st|aa|au):/.test(addr) && days[+a[0]!]?.waves?.[+a[1]!]?.formations?.[+a[2]!]
  return f ? `${f.cs || 'Line'} ${f.msn || ''}`.trim() : placeName(addr, days)
}
/* the box's own name — "Take-off", "#2 remarks" — from the words the change history calls it by (editlog.ts keyLabel);
   none for the box that names the thing itself: its two names say it. The comparison keeps an area and its time in two
   boxes, the flight's own and each jet's (canonical.ts), which the history knows only as the flight's. */
function boxLabel(addr: string, days: any[]): string {
  if (NAME_BOX.test(addr)) return ''
  const jets = /^(aa|au):(?:\d+\.){3}(\d+)$/.exec(addr)
  if (jets) return `#${+jets[2]! + 1} area${jets[1] === 'au' ? ' time' : ''}`
  const said = keyLabel(addr.replace(/^fa:/, 'ar:').replace(/^ft:/, 'at:'), days).split(' · ').pop() || '', s = said === 'land' ? 'landing' : said
  return s.charAt(0).toUpperCase() + s.slice(1)
}
const boxes = (lines: Line[]) => ({ lines, from: lines.map(l => l.from).filter(Boolean).join(' · '), to: lines.map(l => l.to || l.said).filter(Boolean).join(' · ') })
/* a changed box, old → new. One stored in two ways that read alike still says that it changed. */
function boxLine(b: { addr: string, from: string | null, to: string | null }): Line {
  const label = boxLabel(b.addr, DAYS), tag = turnedWords(b)
  const x = notePubWords(b.addr, b.from, b.to) ?? { from: valueWords(b.addr, b.from) + tag(b.from), to: valueWords(b.addr, b.to) + tag(b.to) }
  return x.from === x.to ? { label, to: 'changed' } : { label, ...x }
}
const changedPairs = (pairs: [was: string, now: string, label?: string][]): Line[] => pairs.filter(([a, b]) => a !== b).map(([from, to, label = '']) => ({ label, from, to }))
/* two remarks as they are quoted: where the part that is shown reads the same, the part that differs */
function quotes(a: string, b: string): [string, string] {
  let i = 0
  if (clip(a) === clip(b)) { while (a[i] === b[i] && i < a.length) i++; i = Math.max(0, i - 10) }
  const said = (s: string) => s ? `“${i ? '…' : ''}${clip(s.slice(i))}”` : '(no remarks)'
  return [said(a), said(b)]
}
/* the changed times of an input, its last day, and its words: each side in the words of inputWords, above */
function timeLines(was: any, now: any): Line[] {
  const timed = (r: any) => !r.allday && !r.half && r.s != null && r.e != null, said = changedPairs([[winWords(was), winWords(now)]])
  /* (half a day either way reads the same, "AM", though the hours kept under it moved: those are said) */
  return (timed(was) && timed(now)) || (!said.length && !was.allday && !now.allday) ? changedPairs([[hm(was.s), hm(now.s), 'Start'], [hm(was.e), hm(now.e), 'End']]) : said
}
/* the last day it prints, in the remark as it is printed; by itself where the words have a line of their own */
function lastDayLines(was: any, now: any): Line[] {
  const x = remarkParts(was), y = remarkParts(now)
  return x.till === y.till ? [] : changedPairs([x.words === y.words ? quotes(remarksShown(was), remarksShown(now)) : [x.till, y.till]])
}
function wordLines(was: any, now: any): Line[] {
  const x = remarkParts(was), y = remarkParts(now)
  const cx = (r: any) => r.cx ? `CX${String(r.cxr || '').trim() ? ` (${String(r.cxr).trim()})` : ''}` : 'not cancelled'
  const offer = (r: any) => isSansAvail(r.type) ? sansLetters(r) || '—' : ''
  return changedPairs([
    [String(was.type || ''), String(now.type || '')],
    ...(titleOf(was.type, was.title) !== titleOf(now.type, now.title) || (isFly(now.type) && toOf(was.to) !== toOf(now.to)) ? [[inpLabel(was), inpLabel(now)] as [string, string]] : []),
    ...(x.words !== y.words ? [[...(x.till === y.till ? quotes(remarksShown(was), remarksShown(now)) : quotes(x.words, y.words)), 'Remarks'] as [string, string, string]] : []),
    [cx(was), cx(now)],
    [flagged(was.flag), flagged(now.flag)],
    [yesNo(was.info), yesNo(now.info), 'Info only'],
    /* what a SANS availability offers, as its row and the change history print it (state/changelines.ts) */
    ...(isSansAvail(was.type) && isSansAvail(now.type) ? [[offer(was), offer(now), 'F / O / A'] as [string, string, string]] : []),
  ])
}
const flagged = (on: any) => on ? 'flagged' : 'not flagged'
const yesNo = (on: any) => on ? 'yes' : 'no'
type By = Omit<Words, 'where' | 'from' | 'to'>
/* an input's own line: named as its lines are everywhere — by its one person, or by itself with its people under it. One with a
   title of its own that goes on (`goesOn`: its times or its words changed) on the programme is headed by the title alone, as drawn
   ("Planning", DR3 of D4295); off it, or filed, taken off or deleted, or with another of its name on the programme that day, it
   says whose it is. */
const twinOnDay = (rec: any) => DAYS.some((d: any) => standsOn(d, rec.iid) && d.ground.some((g: any) => {
  const other = g.src && g.src !== rec.iid && INPUTS.find((x: any) => inpId(x) === g.src)
  return other && inpLabel(other) === inpLabel(rec) && standsOn(d, other.iid, other)
}))
function inputLine(rec: any, ids: any[], lines: Line[], by: By, goesOn = false): Words {
  const times = lines.length > 1 && lines.every(l => l.label === 'Start' || l.label === 'End') ? ' · Times' : ''
  if (ids.length < 2) return { where: (goesOn && placeOf(rec) === 'g' && titleOf(rec.type, rec.title) && !twinOnDay(rec) ? inpLabel(rec) : ids.length ? `${cs(ids[0])} · ${inpLabel(rec)}` : requestName(rec)) + times, ...by, ...boxes(lines) }
  const people = ids.map(cs).filter(Boolean).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  return { where: `${inpLabel(rec)} · ${people.length} people${times}`, ...by, ...boxes(lines), names: people } as Words
}
/* WHAT AN INPUT'S OWN LINE SAYS. Whole, it says first where it stood and where it stands, then what else of it changed
   (D114); otherwise its changed times, or its changed words. */
function ofInput(di: number, it: PendItem, by: By): Words {
  const { was, now } = it, u = it.unit!, live = INPUTS.find((r: any) => inpId(r) === inputIdOf(it))
  const filing = it.inp || (String(it.entry?.addr || '').startsWith('inp:') ? it.entry : null), stood = filing && requestWords(filing, undefined, was)
  const from = !was && stood ? FIL[''] : stood ? stood.from : it.kind === 'delete' ? FIL.g : ''
  /* where its row now stands, when it is another day's (by the id it has now: it may have been filed again) */
  const other = DAYS.findIndex((d: any, j: number) => j !== di && !!standsOn(d, now?.iid ?? inputIdOf(it)))
  const lines: Line[] = []
  if (!offDay(was) && offDay(now)) lines.push({ from, to: now ? FIL.r : live ? 'no longer on this day' : 'deleted' })
  else if (stood) lines.push({ from, to: stood.to })
  else if (offDay(was)) lines.push({ to: it.kind === 'add' ? FIL.g : now?.acc === 'u' ? 'filed under Unavailable' : 'filed' })
  else if (it.kind === 'add') lines.push({ to: FIL.g })
  else if (it.kind === 'delete') lines.push({ from, to: other >= 0 ? `on ${(DAYS[other] as any).dow}'s programme` : 'removed' })
  /* a request the published day never showed says no old times or words (pendItemWords, F4 of 3 Nov 26) */
  const whole = lines.length > 0
  if (!offDay(was) && now) {
    if (whole || u.aspect !== 'what') lines.push(...timeLines(was, now), ...lastDayLines(was, now))
    if (whole || u.aspect !== 'when') lines.push(...wordLines(was, now))
  }
  /* nothing in its record says it: what its row's own boxes say */
  if (!lines.length) lines.push(...u.boxes.filter(b => !b.addr.startsWith('iu:') && !b.was && b.from != null && b.to != null).map(boxLine))
  if (!lines.length) lines.push({ to: 'changed' })
  /* gone from the day, it is called what the day printed */
  const rec = now || was || live
  return inputLine(rec, it.people || idsOf(rec), lines, by, !whole)
}
/* WHAT A LINE ABOUT ONE PERSON, OR ONE FOR ANOTHER, SAYS (D109, D4540, D4166). A move names where from and where to, whichever
   end is new to the day or gone from it. */
function ofPerson(di: number, it: PendItem, by: By): Words {
  const u = it.unit!, issued = issuedDays(di) || DAYS, left = u.boxes.find(b => b.from), came = u.boxes.find(b => b.to), box = (came ?? left)!
  const say = (where: string, line: Line): Words => ({ where, ...by, ...boxes([line]) })
  /* the input an end of it is, null for any other place: the item holds each (engine/penditems.ts) */
  const inputOf = (addr = '') => addr.startsWith('iu:') ? [it.now, it.was, it.pp?.from].find(r => r && inpId(r) === addr.slice(3, addr.lastIndexOf('~'))) : null
  if (it.own) {
    /* what is his own now, and what of it differs from what he had as the day went out: whatever became of the shared input
       since is no part of what he has. One the published day never showed has no old words to say. */
    const had = offDay(it.was) ? it.own : it.was
    return { where: `${cs(came!.to)} · ${inpLabel(had)}`, ...by,
      ...boxes([{ to: `his own now, ${winWords(it.own)}` }, ...lastDayLines(had, it.own), ...wordLines(had, it.own), ...changedPairs([[FIL[placeOf(had)], FIL[placeOf(it.own)]]])]) }
  }
  const fromInput = inputOf(left?.addr), toInput = inputOf(came?.addr)
  /* an input's end by its own name; a row gone since by the name the issued day has for it */
  const place = (b: typeof box) => {
    const input = b === came ? toInput : fromInput
    if (input) return inpLabel(input)
    const at = b.was ? posKey(ridKey(b.addr, issued), DAYS) : b.addr
    return at ? placeName(at) : placeName(b.addr, issued) + ' (removed)'
  }
  if (u.kind === 'move') {
    const from = place(left!), to = place(came!)
    /* two inputs of one name: with the hours, else the days, that tell them apart; any two places still alike: "another" */
    const apart = from === to && fromInput && toInput && [winWords, daysWords].find(w => w(fromInput) !== w(toInput))
    return say(cs(came!.to) || 'Someone', apart ? { from: `${from} · ${apart(fromInput)}`, to: `${to} · ${apart(toInput)}` } : { from, to: from === to ? 'another ' + to : to })
  }
  if (u.kind === 'replace') return say(place(came!), { said: `${cs(came!.to)} replaces ${cs(left!.from)}` })
  const input = toInput || fromInput
  /* headed by the item, as a replacement is: "Planning", then "Pike added" (DR3 of D4295) */
  if (input) return say(inpLabel(input), { said: `${cs(box.to || box.from)} ${came ? 'added' : 'taken out'}` })
  return say(place(box), { said: `${cs(box.to || box.from)} ${came ? 'added' : 'taken off'}` })
}
/* …and of a box, a line, a note or a list of the day's own */
function ofContent(di: number, it: PendItem, by: By): Words {
  const u = it.unit!, box = u.boxes[0]!, issued = issuedDays(di) || DAYS
  const say = (where: string, lines: Line[]): Words => ({ where, ...by, ...boxes(lines) })
  const name = keyLabel(box.addr, box.was ? issued : DAYS), text = (t: string) => t.trim() ? t : '(blank)'
  if (u.aspect === 'line') {
    if (box.from == null) return say(name + ' added', [{ said: text(box.to!) }])
    if (box.to == null) return say(name + ' removed', [{ said: text(box.from) }])
    return say(name, [{ from: text(box.from), to: text(box.to) }])
  }
  if (u.aspect === 'order') {
    // eslint-disable-next-line react-doctor/no-unsafe-json-parse -- a list units.ts wrote a moment ago, never stored or typed
    const list = (v: string | null) => (JSON.parse(v || '[]') as string[]).map(clip).join(', ')
    return say(name + ' · order changed', [{ from: list(box.from), to: list(box.to) }])
  }
  if (u.aspect === 'add' || u.aspect === 'remove') return say(`${name} ${u.aspect === 'add' ? 'added' : 'removed'}`, [{ said: text(box.to ?? box.from ?? '') }])
  if (it.kind === 'input') {
    /* an input's row whose red box alone moved: no part of what its record says (engine/penditems.ts) */
    const row = DAYS[di].ground[+box.addr.split('.')[1]!], rec = row && INPUTS.find((r: any) => inpId(r) === String(row.src))
    const [a, b] = [String(box.from).split(U), String(box.to).split(U)]
    if (rec && a[0] === b[0] && a[2] !== b[2]) return inputLine(rec, idsOf(rec), [{ from: flagged(a[2] === '1'), to: flagged(b[2] === '1') }], by, true)
  }
  const rank = (b: typeof box) => IN_ORDER.indexOf(b.addr.split('.').pop()!)
  const lines = [...u.boxes].sort((a, b) => rank(a) - rank(b)).map(boxLine)
  return say(itemName(box.addr, DAYS) + (lines.length > 1 && u.boxes.every(b => TIME_BOX.test(b.addr)) ? ' · Times' : ''), lines)
}
/* WHICH ITEMS KEEP THE OLDER WORDS (pendItemWords, below), AND WHY. All others are worded above, and none falls through:
   · an order of rows, waves or jets: "Order changed · waves" is all there is to say (the record holds no names);
   · what the day earns, the changed Logic values and a hidden warning: no part of them is a unit's box;
   · what the day prints, where nothing names what differs: "What this day shows — changed" (named, it is a `face`: ofFace);
   · a row, a wave, a jet or a block of the scheduler's own added or removed whole: "Programme · SAFETY · item — added";
     and an input's row alone, its record as it was: "Safety brief — on the programme → removed";
   · the same people of a list in another order: "MASS BRIEF — order changed". */
const olderWords = (it: PendItem) => it.kind === 'move' || it.kind === 'oil' || it.kind === 'warn' || it.kind === 'hide'
  || (!it.pplApart && (it.unit!.aspect === 'add' || it.unit!.aspect === 'remove') && !it.unit!.boxes[0]?.addr.startsWith('dn:'))
  || (it.kind === 'people' && !!it.order)
function unitWords(
  di: number, it: PendItem, chosen?: Stamp | null,
): Words | null {
  if (!it.unit && !it.face) return null
  const edit = chosen === undefined ? editRowOf(di, it) : chosen
  if (it.face) return ofFace(di, it.face, { ...whoWhen(edit), jump: false })
  if (!it.unit) return null

  const jump = it.jump.length > 0
  const by = {
    ...(edit || inputIdOf(it) ? whoWhen(edit) : { who: 'earlier', when: '' }),
    jump,
  }

  if (olderWords(it)) {
    if (it.kind === 'oil' || it.kind === 'warn') return null
    if (it.kind === 'hide') {
      const e = it.entry!
      const x = hidePending(di).find(v => v.entry.addr === e.addr)
      const nm = x ? x.who.map((id: string) => cs(id)).filter(Boolean).join(', ') : ''
      const where = x ? `Warning · ${nm}${nm ? ' — ' : ''}${x.msg}` : 'A warning'
      return {
        where, from: e.to === 'hidden' ? 'flagged' : 'hidden',
        to: e.to === 'hidden' ? 'hidden' : 'flagged again',
        ...whoWhen(edit), jump,
      }
    }
    if (it.kind === 'people' && it.order) {
      return { where: placeName(it.place || ''), from: '', to: 'order changed', ...by }
    }
    /* These older structural wordings do no history search. */
    return { ...pendItemWords(di, { ...it, unit: undefined }), ...whoWhen(edit) }
  }

  const w = it.unit.aspect === 'who' ? ofPerson(di, it, by)
    : it.pplApart ? ofInput(di, it, by) : ofContent(di, it, by)
  return it.oilFold && HOOKS.oilEarningDay(di)
    ? { ...w, ...boxes([...w.lines!, { said: 'what the day earns changes with it' }]) }
    : w
}
export function pendItemWords(di: number, it: PendItem): Words {
  const inUnits = unitWords(di, it)
  if (inUnits) return inUnits
  /* an input of several: one line, led by the input and naming its people (D736) — never a person's own line (`pp`) */
  if (it.people && it.people.length > 1 && !it.pp) return foldedWords(di, it)
  const e: any = it.entry || {}
  if (it.val) {
    /* a request whose filing moved too — filed, taken off, deleted — keeps the request's own words below ("on the
       programme → deleted"); the details words speak where the record itself was edited, or where it has no filing */
    const w = inputWords(di, it), fil = !!it.inp || String(e.addr || '').startsWith('inp:')
    /* …BUT NOT FOR A REQUEST THE PUBLISHED DAY NEVER SHOWED (F4 of the 3 Nov 26 re-check — the Inputs batch): taken off
       before the day went out, retitled while off, then put back, it read "Sports day → Games afternoon", a change to
       something no reader of the published day ever saw. Where its filing moves out of "taken off" it is said as what it
       is to them — put on the programme, or under Unavailable — by the filing's own words below. */
    const f: any = it.inp || (String(e.addr || '').startsWith('inp:') ? e : null)
    const unseen = !!f && f.from === 'r' && (f.to === 'g' || f.to === 'u')
    if (!fil || ((w as any).edited && !unseen)) return w
  }
  if (it.kind === 'warn') return faceWords(di)
  /* a warning hidden, or flagged again, since the day went out ([WARN-HIDE-KEPT], D471): the line is led by its item
     — the warning, in its own words — with what happened to it under it; a tap goes to the warning's own line, where
     it has one */
  if (it.kind === 'hide') {
    const x = hidePending(di).find(h => h.entry.addr === e.addr)
    const nm = x ? x.who.map((id: string) => cs(id)).filter(Boolean).join(', ') : ''
    const where = x ? `Warning · ${nm}${nm ? ' — ' : ''}${x.msg}` : 'A warning'
    /* who hid it, and when — "where the app knows" (D99), and it does: the change history has the line under these very
       words (state/changelines.ts; Fable's final read F2 — this line was blank beside the All changes tab naming him).
       The newest one for this day; a man renamed since leaves the stored words behind and the line simply says nothing. */
    let who = '', when = ''
    for (let i = ELOG.rows.length - 1; i >= 0; i--) {
      const r: any = ELOG.rows[i]
      if (r && r.di === di && r.sect === 'day' && r.lbl === where) { who = elogWho(r); when = elogWhen(r.t); break }
    }
    return { where, from: e.to === 'hidden' ? 'flagged' : 'hidden', to: e.to === 'hidden' ? 'hidden' : 'flagged again',
      who, when, jump: !!(it.jump && it.jump.length) }
  }
  const byLog = (): { who: string; when: string } => {
    const r = lastEdit(it.keys || [])
    return r ? { who: elogWho(r), when: elogWhen(r.t) } : { who: 'earlier', when: '' }
  }
  const none = { who: '', when: '' }
  const jump = !!(it.jump && it.jump.length)
  if (it.kind === 'reseat') {
    /* out of a row removed since: named from the issued day, where it still stands */
    const iss = !it.from && it.fromIssued ? issuedDays(di) : null
    const from = it.from ? placeName(it.from) : iss ? placeName(it.fromIssued!, iss) + ' (removed)' : ''
    return { where: cs(it.token) || 'Someone', from, to: placeName(it.to || ''), ...byLog(), jump }
  }
  if (it.kind === 'people')
    return it.order
      ? { where: placeName(it.place || ''), from: '', to: 'order changed', ...byLog(), jump }
      : { where: placeName(it.place || ''), from: names(it.off), to: names(it.on) || (it.off && it.off.length ? 'taken off' : ''), ...byLog(), jump }
  if (it.kind === 'change') {
    const lines = reportingLineWords(e.addr, e.from, e.to) || notePubWords(e.addr, e.from, e.to)
    if (lines) return { where: keyLabel(it.addr || e.addr), ...lines, ...byLog(), jump }
    const tag = turnedWords(e)
    return { where: keyLabel(it.addr || e.addr), from: valueWords(e.addr, e.from) + tag(e.from), to: valueWords(e.addr, e.to) + tag(e.to), ...byLog(), jump }
  }
  /* a request's row and its filing, one act (D114): name the request — whose, what — and where it now stands */
  if ((it.kind === 'add' || it.kind === 'delete') && it.inp) {
    /* the row this request stood on: in the issued day for a removal, the live day for an addition */
    const row = it.kind === 'delete' ? requestRow(it, (issuedDays(di) || [])[di]) : requestRow(it, DAYS[di])
    /* ONE MAN TAKEN OUT OF A SHARED INPUT THAT GOES ON (owner D734, D736 — "one man taken off its row … is one change
       each"): his record is gone, but the input was not deleted — he was taken out of it. Named from the copy the
       issued version froze (whose, and the input's own name), and the puck that stood on his place is named with him
       (D745: "ALL AVAIL came off with him") — one act, one line. */
    if (it.kind === 'delete' && row && row.srcg && !INPUTS.some((x: any) => inpId(x) === row.src)) {
      const snap: any = daySnapOf(di, dayCurVer(di)), was = (it as any).was || (snap && snap.inp && snap.inp[row.src]) || null
      const earns = it.oilFold && !wentWith(row) ? ' · what the day earns changes with it' : ''
      return { where: was ? requestName(was) : requestName(null, row), from: 'on the programme', to: `taken out${wentWith(row)}${earns}`, ...whoWhen(editRowOf(di, it)), jump: false }
    }
    { const w = requestWords(it.inp, row)
      /* (✕ on a request's row that carried a placeholder used to add "· ALL AVAIL came off with him" — D745. The
         placeholder is one of the input's people now, D755: the input was taken off, with everyone in it, and the line
         says only that — the same whichever of them joined first. Found by the re-expressed tests, 12 Oct 26.) */
      return { ...w, ...whoWhen(editRowOf(di, it)), jump: it.kind === 'add' && jump } }
  }
  /* A REQUEST'S ROW WITH NO FILING CHANGE BESIDE IT — the request moved to another day's programme (✕ here, Accept
     there), or a load left this day's copy out because it stands elsewhere (D175): name whose and what, and where it
     stands now, not "Ground · MEETING · item → removed" (Fable's code read F3, 25 Sep 26 — the list is where a scheduler
     looks after the load's sentence has gone, D99) */
  if (it.kind === 'add') {
    const row = requestRow(it, DAYS[di])
    if (row && row.src) return { where: rowRequestName(row), from: '', to: 'on the programme', ...none, jump }
    return { where: keyLabel(it.addr || e.addr), from: '', to: 'added', ...none, jump }
  }
  if (it.kind === 'delete') {
    /* the row is gone from the live day: name it from the version it was removed from */
    const arr = issuedDays(di)
    const row = requestRow(it, (arr || [])[di])
    if (row && row.src) {
      const dj = DAYS.findIndex((d: any, j: number) => j !== di && !!standsOn(d, row.src))   // where it STANDS now (overlay.ts)
      return { where: rowRequestName(row), from: 'on the programme', to: dj >= 0 ? `on ${DAYS[dj].dow}'s programme` : 'removed', ...none, jump: false }
    }
    return { where: arr ? keyLabel(e.addr, arr) : 'An item', from: '', to: 'removed', ...none, jump: false }
  }
  if (it.kind === 'move') {
    const k = String(e.addr || '').split('.').pop() || ''
    return { where: 'Order changed', from: '', to: MOVE_LABELS[k] ? `${MOVE_LABELS[k]}s` : 'rows', ...none, jump: false }
  }
  if (it.kind === 'input') {
    /* a filing on its own: a deleted request is named from a row that still carries it — on this day as it stands (a
       load put the version's row back) or as it was issued */
    const id = decodeURIComponent(String(e.addr || '').split('.').slice(1).join('.'))
    const bySrc = (d: any) => ((d && d.ground) || []).find((g: any) => g && g.src === id)
    const snap: any = daySnapOf(di, dayCurVer(di)), was = (it as any).was || (snap && snap.inp && snap.inp[id]) || null
    return { ...requestWords(e, bySrc(DAYS[di]) || bySrc((issuedDays(di) || [])[di]), was), ...whoWhen(editRowOf(di, it)), jump: false }
  }
  /* WHAT THE DAY EARNS — say WHO and WHERE when it is the crowd behind a placeholder that moved (walker B1, 25 Sep 26:
     "What this day earns · changed" named nobody and could not be tapped, so the scheduler still had to go looking —
     the very hunt D99 exists to end). The issued version froze who each ALL / ALL AVAIL puck stood for (D44); the
     live evidence says who it stands for now; the difference names the row and the men. A change in the scheduler's
     own earning decisions keeps the plain wording. */
  if (String(e.addr || '').startsWith('oilrv:')) return oilRuleWords(di)
  const crowd = crowdChange(di)
  if (crowd && crowd.length === 1) return { ...crowd[0]!, ...none, jump: crowd[0]!.keys.length > 0 }
  /* several placeholders' crowds moved: still ONE change (what the day earns is one item, D109's count), but each row
     is named and reachable on its own line (Astra's code read, 25 Sep 26 — "+ N more" hid the rest) */
  if (crowd && crowd.length > 1) return { where: `${crowd.length} placeholders · who they stand for`, from: '', to: '', ...none, jump: false, rows: crowd } as any
  return { where: 'What this day earns', from: '', to: 'changed', ...none, jump: false }
}
/* THE DAY'S OIL, WORKED OUT AGAIN WITH TODAY'S LOGIC VALUES ([OIL-WORK-START] — owner, D592 (4), 5 Oct 26: "a published
   day keeps the OIL it went out with"; engine/publish.ts oilRuleDelta). The version keeps the three values its OIL was
   worked out from, and a change to one that WOULD move somebody's OIL on this day reads as this ONE change — so the line
   says which value moved, by the name its box carries on the Logic page (rules.ts RULE_SPEC, the one source — less its
   bracketed note), and each man whose OIL record would move, in words: full day, half day or nothing, with the worked
   times the record carries — so a change that leaves his day a full day and moves only "worked until" still reads as
   what it is. A man whose record stays as it is is not named. No place on the schedule to go to: the value lives on the
   Logic page.
   EACH MAN'S LINE SAYS WHAT IT COMPARES (the walk, 6 Oct 26 — walker D, S38): his PUBLISHED OIL, against the same
   published day worked out with today's values. With another change also waiting — his flight switched off, an in-time
   typed — "Ranger · OIL  full day → full day …15:30" read as what the amendment would give him, which it is not: the
   other change has its own line, and what the day WILL earn is the working copy's own figure in OIL Earn. */
/* …and the assumed flight length since D2046 — a block kept before it has none, so it reads today's and names nothing */
const OIL_VALS = ['reportLead', 'debrief', 'oilFullMin', 'fltLen'] as const
const oilRecWords = (r: { amt: number, spans: Array<[number, number]> } | null) => !r ? 'nothing'
  : `${r.amt === 1 ? 'full day' : 'half day'}${r.spans.length ? ` · ${r.spans.map(([a, b]) => `${hm(a)}–${hm(b)}`).join(', ')}` : ''}`
/* THE LINE UNDER HIS TIMES (owner D2054, 15 Nov 26; the proposal's §4 as its §3b moved it inside the man's own row): the
   answer first — whether his OIL changes — then when it now counts from. "Still a full day of OIL. It counts from 05:10,
   not 05:00." / "OIL changes: full day → half day. It counts from 13:30, not 10:00." Where only the end moved, "It counts
   until …" (the build's wording, the same shape); where either side earns nothing there are no times to compare. */
const oilAmtWord = (r: { amt: number } | null) => !r ? 'nothing' : r.amt === 1 ? 'full day' : 'half day'
export function oilShiftNote(was: { amt: number, spans: Array<[number, number]> } | null, now: { amt: number, spans: Array<[number, number]> } | null): string {
  const head = was && now && was.amt === now.amt ? `Still a ${oilAmtWord(now)} of OIL.` : `OIL changes: ${oilAmtWord(was)} → ${oilAmtWord(now)}.`
  const a = was && was.spans.length ? was.spans : null, b = now && now.spans.length ? now.spans : null
  if (!a || !b) return head
  const s0 = a[0]![0], s1 = b[0]![0], e0 = a[a.length - 1]![1], e1 = b[b.length - 1]![1]
  /* both ends moved (the default rally and "A flight" changed together): one end named alone left the other's move
     unsaid in words — the walk's W1, 16 Nov 26 */
  if (s0 !== s1 && e0 !== e1) return `${head} It counts ${hm(s1)}–${hm(e1)}, not ${hm(s0)}–${hm(e0)}.`
  if (s0 !== s1) return `${head} It counts from ${hm(s1)}, not ${hm(s0)}.`
  if (e0 !== e1) return `${head} It counts until ${hm(e1)}, not ${hm(e0)}.`
  return head
}
function oilRuleWords(di: number): Words & { rows: CrowdRow[] } {
  const snap: any = daySnapOf(di, dayCurVer(di)), d: any = snap && snap.d, ev: any = d && d.oilev
  const kept = oilKeptVals(ev), now = oilRuleValsNow()
  const rows: CrowdRow[] = []
  if (kept) OIL_VALS.forEach(k => { if (kept[k] != null && kept[k] !== now[k])
    rows.push({ where: `Logic · ${String(RULE_SPEC[k].t).replace(/\s*\(.*\)\s*$/, '')}`, from: String(ruleFmt(k, kept[k])), to: String(ruleFmt(k, now[k])), keys: [] }) })
  oilRuleShift(d, ev).forEach(r => rows.push({ where: `${cs(r.person)} · OIL as published, under today's values`, from: oilRecWords(r.was), to: oilRecWords(r.now), keys: [], note: oilShiftNote(r.was, r.now) }))
  return { where: 'OIL on this day · Logic values changed since it was published', from: '', to: '', who: '', when: '', jump: false, rows }
}
/* the rows whose placeholder crowd differs from what the day went out with: its name, who left, who joined, and the
   row's cells to jump to */
type CrowdRow = { where: string, from: string, to: string, keys: string[], note?: string }
function crowdChange(di: number): CrowdRow[] | null {
  const snap: any = daySnapOf(di, dayCurVer(di)); if (!snap || !snap.d) return null
  const was: any = (snap.d.oilev && snap.d.oilev.sent) || {}, now: any = oilEvidence(di).sent || {}
  const diff = [...new Set([...Object.keys(was), ...Object.keys(now)])].map(item => {
    const a = new Set<string>(was[item] || []), b = new Set<string>(now[item] || [])
    return { item, off: [...a].filter(x => !b.has(x)), on: [...b].filter(x => !a.has(x)) }
  }).filter(x => x.off.length || x.on.length)
  if (!diff.length) return null
  const d: any = DAYS[di]
  return diff.map(x => {
    const row = rowByItem(d, di, x.item)
    /* THE MEN BEHIND A PUCK THAT IS GONE — with its input's row, or taken out of the input: named from the row the
       issued day held, and said as what happened. Never "A placeholder … no longer free", which names nothing and
       reads as if the men had become busy. (Until step 3 of the one-rule build this said "the puck on Ranger place …
       came off with Ranger" — D745, a puck riding one man's place. D755 set that aside: the puck is one of the
       input's own people, named by its own callsign, whoever else is in it.) */
    if (String(x.item).startsWith('i:') && !x.on.length) {
      const iid = String(x.item).slice(2)
      const was = ((snap.d.ground || []) as any[]).find((r: any) => r && String(r.src || '') === iid)
      const ph = was ? [was.who, ...(was.more || [])].map((v: any) => whoId(v)).find((p: any) => p && isSpecial(p)) : null
      const what = `who ${ph ? cs(ph) : 'its puck'} stood for`
      if (!row && was) return { where: `${was.prog || 'A request'} · ${what}`, from: names(x.off), to: 'gone with it', keys: [] }
      const live: any = INPUTS.find((r: any) => inpId(r) === iid)
      if (row && ph && live && !placeholderOf(live)) return { where: `${row.name} · ${what}`, from: names(x.off), to: `${cs(ph)} taken out`, keys: row.keys }
    }
    return { where: (row ? row.name : 'A placeholder') + ' · who it stands for', from: names(x.off),
      to: x.on.length ? names(x.on) : 'no longer free', keys: row ? row.keys : [] }
  })
}
/* a place of a row nobody stands in: a tap sent there lands on the row's people box and says the seat is empty
   (interactions.ts jumpToChange) — for a line about somebody the row no longer holds, whose place the others have closed over */
function emptyPlace(row: string): string {
  let n = 0; const at = () => row.startsWith('a:') ? `${row}.${n}` : `${row}.x${n}`
  while (slotVal(at())) n++
  return at()
}
/* the places a line about the men behind a row's PLACEHOLDER goes to: the puck, wherever on the row it stands — its first
   place may be a named man's (chat 593, 25 Dec 26) — else no man's; then the row's name */
const puckPlaces = (row: string, name: string): string[] => [rowPlaces(row).find(p => isSpecial(p.id))?.key ?? emptyPlace(row), name]
/* an OIL item key (`r:<row id>`) back to its row on the live day: the row's name and its cells, puck first */
function rowByItem(d: any, di: number, item: string): { name: string, keys: string[] } | null {
  /* A REQUEST's row is addressed by its request (`i:<request id>`), not by a row id ([DB-READINESS] phase 7, Fable's final
     read F3): its crowd change read "A placeholder · who it stands for" — no row named, nothing to tap. Its row on the
     live day, never a `kept` one (a version's row whose request cannot stand there is not the request's row). */
  if (d && String(item).startsWith('i:')) {
    const src = String(item).slice(2)
    const gi = (d.ground || []).findIndex((r: any) => r && String(r.src || '') === src && !r.kept)
    return gi >= 0 ? { name: d.ground[gi].prog || 'request', keys: puckPlaces(`g:${di}.${gi}`, `gr:${di}.${gi}.prog`) } : null
  }
  const rid = String(item).startsWith('r:') ? String(item).slice(2) : ''
  if (!rid || !d) return null
  let i = (d.ground || []).findIndex((r: any) => r && r.rid === rid)
  if (i >= 0) return { name: d.ground[i].prog || 'ground item', keys: puckPlaces(`g:${di}.${i}`, `gr:${di}.${i}.prog`) }
  i = (d.allhands || []).findIndex((r: any) => r && r.rid === rid)
  if (i >= 0) return { name: d.allhands[i].prog || 'programme item', keys: puckPlaces(`a:${di}.${i}`, `ap:${di}.${i}.prog`) }
  for (const [wi, b] of ((d.dutywaves || []) as any[]).entries()) {
    const ri = (b.rows || []).findIndex((r: any) => r && r.rid === rid)
    if (ri >= 0) return { name: b.rows[ri].role || 'duty row', keys: puckPlaces(`d:${di}.${wi}.${ri}`, `dr:${di}.${wi}.${ri}.role`) }
  }
  for (const k of Object.keys(d.sims || {})) {
    const si = (d.sims[k] || []).findIndex((r: any) => r && r.rid === rid)
    if (si >= 0) return { name: `${k.toUpperCase()} ${d.sims[k][si].label || ''}`.trim(), keys: puckPlaces(`s:${di}.${k}.${si}`, `sr:${di}.${k}.${si}.label`) }
  }
  return null
}

/* the reading order: the day's own sections top to bottom, then what has no place on it */
const RANK = (it: PendItem) => {
  const a = String(it.addr || (it.entry && it.entry.addr) || ''), c = a.indexOf(':'), p = c < 0 ? '' : a.slice(0, c)
  if (it.kind === 'move') return 7
  if (it.kind === 'input') return 8
  if (it.kind === 'oil' || it.kind === 'warn' || it.kind === 'hide') return 9
  if (!p || ['ff', 'fr', 'wl', 'it', 'tr', 'st', 'ar', 'at', 'fa', 'ft', 'aa', 'au'].includes(p)) return 1
  if (p === 'a' || p === 'ap' || p === 'pn' || p === 'dn') return 2
  if (p === 's' || p === 'sr' || p === 'sn') return 3
  if (p === 'd' || p === 'dr' || p === 'dl' || p === 'dtn') return 4
  if (p === 'g' || p === 'gr' || p === 'gn') return 5
  return 6
}
/* one changed box of a unit, in the list's own parts, each escaped (exported for its test alone) */
export const lineHTML = (l: Line) => `<span class="pl-chg">${l.said != null ? escMsg(l.said) : (l.label ? esc(l.label) + ' · ' : '')
  + (l.from ? `<s>${esc(l.from)}</s>` : '') + (l.from && l.to ? ' → ' : '') + (l.to ? `<b>${esc(l.to)}</b>` : '')}</span>`
export function pendListHTML(di: number): string {
  /* Resolve each line once. Its position and its printed time must agree. */
  const history = historyFor(di)
  const sorted = dayPendingItems(di).map((x, i) => {
    const edit = editRowOf(di, x, history)
    return { x, i, edit, t: edit ? edit.t : -1 }
  }).sort((a, b) => (b.t - a.t) || (RANK(a.x) - RANK(b.x)) || (a.i - b.i))

  items = sorted.map(o => o.x)
  const n = items.length, seq = nextSeq(di)
  const rows = items.map((it, i) => {
    let w = unitWords(di, it, sorted[i]!.edit) ?? pendItemWords(di, it)
    /* a line about an input with no place of its own goes to the input's row, where this page draws it (drawnRowKeys) —
       a man split out of a shared input to his own record first (`lead`) */
    /* …but never a man taken out of an input with no record of his own left: his row is gone, and the input's own address
       would land on the first man still in it (the narrow re-read of the fixes, 8 Nov 26 — Sol 6.1 and Astra, the same
       finding). A man split out to his own record has `lead`, and goes there. */
    const takenOut = !!it.pp && it.pp.role === 'off' && !it.own && !(w.lead && w.lead.length)
    /* …nor, on the programme, on the first man still on the input's row: the row itself (chat 593, 25 Dec 26). (One with a part of
       his own goes to that part's row, where he stands.) */
    const onRow = it.pp?.role === 'off' && !it.own && /^g:[0-9]+[.][0-9]+$/.test(it.jump[0] || '') ? it.jump[0]! : ''
    if (onRow) items[i] = { ...it, jump: [emptyPlace(onRow), ...it.jump] }
    if (!w.jump && !(w as any).rows && !(it.jump && it.jump.length) && !takenOut) {
      const k = drawnRowKeys(di, it)
      if (k) w = { ...w, jump: true, keys: [...(w.lead || []), ...k] } as Words
    }
    if (w.jump && !(it.jump && it.jump.length) && (w as any).keys) {
      items[i] = { ...it, jump: (w as any).keys }
    }
    const chg = w.lines ? w.lines.map(lineHTML).join('') : w.from || w.to
      ? `<span class="pl-chg">${w.from ? `<s>${esc(w.from)}</s>` : ''}${w.from && w.to ? ' → ' : ''}${w.to ? `<b>${esc(w.to)}</b>` : ''}</span>` : ''
    const who = w.who
      ? `<span class="pl-who">${esc(w.who)}${w.when ? `<br>${esc(w.when)}` : ''}</span>`
      : '<span class="pl-who"></span>'
    const ppl: string[] | undefined = (w as any).names
    const body = `<span class="pl-where">${esc(w.where)}</span>${who}${ppl && ppl.length ? `<span class="pl-names">${esc(ppl.join(', '))}</span>` : ''}${chg}`
    const rows: CrowdRow[] | undefined = (w as any).rows
    if (rows && rows.length) {
      rows.forEach((r, j) => { targets[`${i}.${j}`] = r.keys })
      return `<div class="pl-item still pl-multi"><span class="pl-where">${esc(w.where)}</span>${who}`
        + rows.map((r, j) => `<button class="pl-sub" data-pltarget="${i}.${j}"${r.keys.length ? '' : ' disabled'} title="Go to this row">`
          + `<span class="pl-where">${esc(r.where)}</span><span class="pl-chg">${r.from ? `<s>${esc(r.from)}</s>` : ''}${r.from && r.to ? ' → ' : ''}${r.to ? `<b>${esc(r.to)}</b>` : ''}</span>`
          + `${r.note ? `<span class="pl-note">${esc(r.note)}</span>` : ''}</button>`).join('')
        + `</div>`
    }
    if (w.all) return `<details class="pl-item still pl-more"><summary tabindex="0">${body}</summary><span class="pl-all"><b>${esc(w.all.head)}</b><span>${w.all.names.map(esc).join(' · ')}</span></span></details>`
    return w.jump
      ? `<button class="pl-item" data-plix="${i}" title="Go to this change">${body}</button>`
      : `<div class="pl-item still" title="This change has no place of its own on the schedule to go to">${body}</div>`
  }).join('')
  return `<div class="pl-head">Waiting to go out as <span class="verchip" data-alc="${seq}">AL${seq}</span> · ${n} change${n === 1 ? '' : 's'}</div>`
    + `<div class="pl-list">${rows || '<div class="pl-none">Nothing is waiting to go out.</div>'}</div>`
    + `<div class="pl-foot">${items.some(x => x.jump && x.jump.length) ? 'Tap a change to go to it.' : ''}</div>`
}

/* THE POP-UP UNDER THE CHIP IS GONE ([DRAFT-PENDING], 28 Sep 26 — the owner's D168: one changes window replaces the
   pending list). The list above is the window's "To go out" tab (ui/ChangesWindow.tsx); a tap on one of its lines is
   resolved here to the places it takes the schedule to. closePendList stays as the jump's no-op for anything that still
   calls it. */
export function closePendList() { /* nothing floats any more */ }
/* the keys a tap on a To go out line (or one of its sub-lines) takes the schedule to — null when it has none */
export function pendKeysFor(el: HTMLElement): string[] | null {
  const sub = el.closest('[data-pltarget]') as HTMLElement | null
  if (sub) { const k = targets[sub.dataset.pltarget!]; return k && k.length ? k : null }
  const hit = el.closest('[data-plix]') as HTMLElement | null
  if (!hit) return null
  const it = items[+hit.dataset.plix!]
  return it && it.jump && it.jump.length ? it.jump : null
}
