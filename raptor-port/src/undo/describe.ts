/* [ARCH-STACK] Step 3 — the ONE central undo describer (design §8.2, owner 18 Sep
   26). Reads only what the entry already holds (type, scope, contexts, change
   counts) and returns a short, plain-words label for the undo bubble. A new
   command type gets a correct GENERIC label for free — never a per-feature string
   stored at write time, so it adds no maintenance seam and can never break the
   bubble or cause a data bug. A nicer phrasing for a known action is one optional
   line in the TYPE_PHRASE table below.

   THE CHANGE-RECORDING RE-TEST, B8 (28 Sep 26): the same phrase feeds the button's hover, the bubble and the change
   history's Undo line — one vocabulary (Astra's scenario 25). What it now reads, still only from the entry:
   - a text box — the FACT of which box a `sched.text` wrote (`entry.detail`, the key; [AMEND-SMALL-SEEN] item 2):
     "a take-off time", "a day note", "an area" — never "a note on the schedule" for a time (walker A2-F6);
   - the Leave War — the app's word (never "leave board") and the act: "a bid", "an OIL award", "moving a bid",
     "a Leave War setting", and opening or closing dates in its own words (D352 narrowed by D1177, `lw.open`) — walker A2-F1;
   - one input filed on the Inputs page — "a personal input", however it was filed (walker A2-F2);
   - the roster and the settings, now Undo steps ([UNDO-ROSTER-SETTINGS]) — "Hex's quals", "a rule on the Logic
     page", "suspending Outlaw's sign-in" (Fable 3e, S23).

   The bubble prepends "Undid: " / "Redid: "; this returns the bare label. */
import { leadOf, idsOf, inputTouches } from '../engine/inputs'
import { labelWithHalf, leavePart, withPart } from '../leavewar/leavewords'
import type { UndoEntry } from './types'
import type { Change } from '../command'
import { parseHideDetail } from '../engine/hidedetail'
import { roleAnswerName, roleSideWord } from '../engine/mission-role'
import { REPORTING_LABEL } from '../engine/reporting'
import { DAYS } from '../engine/data'
import { posKey } from '../engine/rowids'
import { isStandalone } from '../engine/waves'
import { localOf } from '../storage/unitid'

/* a person's callsign by id, for the Leave War's records (its ids carry the person, not his name) — installed by the
   app (state/undo-wire.ts), read LIVE when the entry is recorded; null when none is installed (tests). `defaultOf` —
   what a settings record stored as null stands for (the seeded accounts list, accounts.ts), so the first change to a
   never-saved list still says what changed */
let nameOf: (pid: string) => string | null = () => null
let defaultOf: (settingId: string) => any = () => null
export function setDescribeNames(fn: (pid: string) => string | null, dflt?: (settingId: string) => any): void { nameOf = fn; if (dflt) defaultOf = dflt }
/* a squadron's number by its id and an account's callsign by its id, for Admin → Users' one Save (batch 1's second half,
   D2326 — "Plan of 149 given · Hunter"): installed by the app (state/undo-wire.ts), read LIVE when the entry is recorded */
let unitNumOf: (unit: string) => string | null = () => null
let accountCsOf: (account: string) => string | null = () => null
export function setDescribeUnits(num: (unit: string) => string | null, cs: (account: string) => string | null): void { unitNumOf = num; accountCsOf = cs }
const poss = (cs: string | null | undefined) => (cs ? `${cs}’s ` : '')

/* known command types → a specific plain phrase. Optional: any type absent here
   falls back to a safe generic label from its module. */
const TYPE_PHRASE: Record<string, string> = {
  /* the overhaul's M2 (D1190, D1193): the Available rows' amber and red points, the Required rows' names */
  'lw.availrow': 'a change to an Available row on the Leave War',
  'lw.reqname': 'a Required row renamed on the Leave War',
  'sched.slot': 'a change to the schedule',
  'sched.fill': 'a change to the schedule',
  'sched.text': 'a note on the schedule',
  'sched.delete': 'a deletion on the schedule',
  'sched.section.move': 'a move on the schedule',
  'sched.section.reorder': 'a reorder on the schedule',
  'sched.approve': 'publishing a day',
  'sched.publishAL': 'publishing an amendment',
  'sched.unpublish': 'taking a published day back',
  'sched.sign': 'a sign-off',
  /* NOT "a change to the schedule" ([OIL-UNDO-WORDS], found by driving the app
     22 Sep 26). Taking a man off an event does not move the schedule — the earn
     mode exists so that it cannot — so the generic label contradicted the very
     screen the bubble appeared on. */
  'sched.oil': 'an OIL decision',
  'sched.signClear': 'clearing a sign-off',
  'sched.stores': 'the stores on a jet',
  'sched.warnMute': 'hiding a warning',
  'sched.notePub': 'making a note public',
  'sched.draft.rename': 'renaming a saved plan',
  'sched.draft.delete': 'deleting a saved plan',
  'inputs.write': 'a personal input',
  'inputs.batch': 'a batch of inputs',
  'inputs.lateOff': 'a LATE mark',
  /* the accounts (Admin → Users) — the account-level ones read the change itself, below */
  'account.add': 'giving a sign-in',
  'access.approve': 'giving access',
  'access.decline': 'refusing a request for access',
  /* the squadrons (multi-squadron batch 1, step 1 — state/units.ts; the master mark, accounts.ts setMaster) */
  'unit.add': 'adding a squadron',
  'unit.place': 'moving a squadron',
  'place.set': 'a change to a place',
  'grant.set': 'giving a right in another squadron',
  'grant.remove': 'taking away a right in another squadron',
  'home.set': 'a change of home squadron',
  'account.master': 'the master admin mark',
  /* the five D350 keeps out of Undo — named when the greyed button or a bubble speaks of them */
  'person.add': 'adding a person',
  'account.addNew': 'adding a person',
  'access.approveNew': 'adding a person',
  'person.archive': 'archiving a person',
  'person.restore': 'restoring a person',
  'person.delete': 'deleting a person',
  'lw.postout': 'a posting',
  /* the Leave War's gestures (the one-absence commands, [ARCH-STACK] step 4) */
  'lw.decide': 'a decision on a bid',
  'lw.placeApproved': 'placing and approving leave',
  'lw.file': 'filing a course, an overseas duty, an Other or an Attach',
  'lw.reqmeta': 'a leave request’s remarks or documents',
  'lw.approve': 'approving leave',
  'lw.move': 'moving a bid',
  'lw.decideApproved': 'taking back an approval',
  'lw.removeApproved': 'removing approved leave',
  'lw.moveApproved': 'moving approved leave',
}

/* the settings records, by the page they are edited on */
const SETTING_PHRASE: Record<string, string> = {
  insights: 'Blue/Red sortie tracking',
  rules: 'a rule on the Logic page',
  qualcols: 'the LoX columns',
  dutytpl: 'a duty template',
  daytpl: 'a day template',
  wavetpl: 'a wave template',
  wavehide: 'showing or hiding a wave',
  secdefault: 'the default arrangement',
  wavedefault: 'the default arrangement',
  lookahead: 'the Inputs look-ahead',
  stores: 'the stores list',
  cxreasons: 'the cancel reasons',
  sanscalendar: 'the SANS calendar’s day colours',
}

/* each calendar's late cut-off, as the four Logic values that hold it (state/cutoff.ts KEYS — not imported: state is above
   undo's describe) */
const CUT_KEYS: Record<'inputs' | 'sans', Set<string>> = {
  inputs: new Set(['inputLead', 'inputCutMode', 'inputCutWd', 'inputCutWeeks']),
  sans: new Set(['sansLead', 'sansCutMode', 'sansCutWd', 'sansCutWeeks']),
}

/* a safe generic label from the entry's module, used when the type is unknown. */
function genericLabel(entry: UndoEntry): string {
  switch (entry.scope && entry.scope.module) {
    case 'sched': return 'a change to the schedule'
    case 'inputs': return 'a change to the inputs'
    case 'plan': return 'a change to the plan'
    case 'people': return 'a change on Quals'
    case 'settings': return 'a settings change'
    case 'insights': return 'a mission role'
    case 'lw': return 'a change on the Leave War'
    case 'trk': return 'a change to the tracker'
    default: return 'a change'
  }
}

/* ---- a text box, by its key (the slot-key grammar, raptor-port/CLAUDE.md) ---- */
const TIME_WORD: Record<string, string> = {
  to: 'a take-off time', ld: 'a landing time', br: 'a brief time', rl: 'a rally time', str: 'a start time', end: 'an end time',
}
/* the wave a formation key sits in, read live (a rid key resolved to its place first) */
const waveOfKey = (key: string): any => {
  const pk = posKey(key, DAYS), a = String(pk == null ? key : pk).slice(3).split('.')
  return (DAYS as any)[+a[0]!]?.waves?.[+a[1]!]
}
const scLineKey = (key: string) => waveOfKey(key)?.kind === 'sc'
/* A STANDBY LINE'S TIMES ARE ITS SHIFT'S START AND END ([STANDBY-UNDO-WORDS], 20 Oct 26): on an SC, AVALON or BB line the
   week heads those two boxes START / END (D1083) and the board START / END (D1085), so Undo says so — not "a take-off
   time" / "a landing time"; AVALON's and BB's B stays "a brief time", SC's "an in-time" (above) */
const STANDBY_TIME_WORD: Record<string, string> = { to: 'a start time', ld: 'an end time' }
export function textLabel(key: string | undefined): string | null {
  if (!key) return null
  const c = key.indexOf(':')
  if (c < 0) return null
  const pre = key.slice(0, c), last = key.slice(c + 1).split('.').pop() || ''
  /* an SC line's B box is its crew's in-time, not a brief (owner, 24 Aug 26; [SC-B-CHANGE-SAYS-BRIEF]) */
  if (pre === 'ff' && last === 'br' && scLineKey(key)) return 'an in-time'
  if (pre === 'ff' && STANDBY_TIME_WORD[last] && isStandalone(waveOfKey(key))) return STANDBY_TIME_WORD[last]
  if ((pre === 'ff' || pre === 'dr' || pre === 'sr' || pre === 'gr' || pre === 'ap') && TIME_WORD[last]) return TIME_WORD[last]
  switch (pre) {
    case 'dn': return 'a day note'
    case 'pn': case 'dtn': case 'sn': case 'gn': return 'a note on the schedule'
    case 'wl': case 'dl': return 'a name on the schedule'
    case 'ff': return last === 'cs' ? 'a flying line’s callsign' : last === 'msn' ? 'a mission' : 'a flying line’s details'
    case 'fr': return 'a remark on a flying line'
    case 'dr': case 'sr': case 'gr': case 'ap': return 'a detail on the schedule'
    case 'it': return `an ${REPORTING_LABEL} line`
    case 'st': return 'the stores on a jet'
    case 'ar': return 'an area'
    case 'at': return 'an area time'
    default: return null
  }
}

/* ---- the Leave War (walker A2-F1; D352 narrowed by D1177: Undo takes back opening or closing dates, and says so) ---- */
const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dayMs = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))
const isoOf = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const shortD = (iso: string) => `${+iso.slice(8, 10)} ${MON3[+iso.slice(5, 7) - 1]}`
/* every open day a period record names, as a set — a year at most, so a plain walk is cheap */
function openDays(v: any): Set<string> {
  const out = new Set<string>()
  for (const s of Array.isArray(v?.open) ? v.open : []) {
    if (!s || typeof s.from !== 'string' || typeof s.to !== 'string') continue
    for (let t = dayMs(s.from), end = dayMs(s.to); t <= end; t += 86_400_000) out.add(isoOf(t))
  }
  return out
}
/* WHAT AN `lw.open` STEP DID: the days it opened or closed, as one span ("1 Apr – 30 Apr") — read only from the step */
function openChange(entry: UndoEntry): { kind: 'open' | 'close' | 'both'; span: string } | null {
  const w = entry.forward.find(c => c.collection === 'lw.war' && c.before && c.after)
  if (!w) return null
  const was = openDays(w.before), now = openDays(w.after)
  const opened = [...now].filter(d => !was.has(d)), closed = [...was].filter(d => !now.has(d))
  const all = [...opened, ...closed].sort()
  if (!all.length) return null
  return { kind: opened.length && closed.length ? 'both' : opened.length ? 'open' : 'close', span: runsText(all) }
}
/* THE DAYS THAT CHANGED, AS THEIR RUNS (M1's code read, L3 / F5): one first-to-last span named days that stayed open —
   "closing bidding 1 Mar – 31 Mar" when only its two ends closed. Two runs are named; more read "and N more". */
function runsText(days: string[]): string {
  const next = (iso: string) => { const t = new Date(`${iso}T00:00:00Z`); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10) }
  const runs: Array<[string, string]> = []
  for (const d of days) {
    const last = runs[runs.length - 1]
    if (last && next(last[1]) === d) last[1] = d
    else runs.push([d, d])
  }
  const one = ([a, b]: [string, string]) => a === b ? shortD(a) : `${shortD(a)} – ${shortD(b)}`
  if (runs.length <= 2) return runs.map(one).join(' and ')
  return `${one(runs[0]!)} and ${runs.length - 1} more`
}
function openLabel(entry: UndoEntry): string | null {
  const m = openChange(entry)
  if (!m) return null
  return m.kind === 'open' ? `opening bidding ${m.span}` : m.kind === 'close' ? `closing bidding ${m.span}` : `changing the open dates ${m.span}`
}
function listOf(v: any): any[] { return Array.isArray(v) ? v : [] }
function lwCellLabel(entry: UndoEntry): string | null {
  const cells = entry.forward.filter(c => c.collection === 'lw.cell')
  if (!cells.length) return null
  const pid = (() => { const p = cells[0].id.split(':'); return p.length >= 3 ? p[p.length - 2] : '' })()
  const who = cells.every(c => { const p = c.id.split(':'); return p[p.length - 2] === pid }) ? nameOf(pid) : null
  let added = { req: 0, cred: 0 }, removed = { req: 0, cred: 0 }
  for (const c of cells) {
    const b = listOf(c.before), a = listOf(c.after)
    const ids = (l: any[], k: string) => new Set(l.filter(r => r && r.kind === k).map(r => r.id))
    const bR = ids(b, 'request'), aR = ids(a, 'request'), bC = ids(b, 'credit'), aC = ids(a, 'credit')
    for (const id of aR) if (!bR.has(id)) added.req++
    for (const id of bR) if (!aR.has(id)) removed.req++
    for (const id of aC) if (!bC.has(id)) added.cred++
    for (const id of bC) if (!aC.has(id)) removed.cred++
  }
  if (added.cred && !added.req && !removed.req) return who ? `${who}’s OIL award` : 'an OIL award'
  if (removed.cred && !added.req && !removed.req && !added.cred) return who ? `removing ${who}’s OIL award` : 'removing an OIL award'
  if (added.req && !removed.req) return who ? `${who}’s bid` : 'a bid'
  if (removed.req && !added.req) return who ? `removing ${who}’s bid` : 'removing a bid'
  return who ? `${who}’s leave` : 'leave on the Leave War'
}
/* THE HOLIDAYS LIST'S STEPS, in his words (the Inputs / SANS redesign, plan §3.4) — from the note the command left
   (leavewar/state/store.ts holidayRun): what it did, the kind, the dates */
function holidayLabel(entry: UndoEntry): string {
  let d: any = null
  try { d = JSON.parse(entry.detail || 'null') } catch { /* no note */ }
  const dated = d && /^\d{4}-\d{2}-\d{2}$/.test(String(d.from)) && /^\d{4}-\d{2}-\d{2}$/.test(String(d.to))
  const on = dated ? ` on ${flySpan([String(d.from), String(d.to)])}` : ''
  const off = d && d.kind === 'off'
  /* holidays by file (D1501): "adding 7 holidays", one Undo step for the whole import */
  if (entry.type === 'lw.holiday.import') {
    const n = d && Number.isInteger(d.n) && d.n > 0 ? d.n : 0
    return n === 1 ? `adding 1 holiday${on}` : n ? `adding ${n} holidays` : 'adding holidays from a sheet'
  }
  if (entry.type === 'lw.holiday.remove') return `removing the ${off ? 'Off day' : 'public holiday'}${on}`
  if (entry.type === 'lw.holiday.change') return `a change to the ${off ? 'Off day' : 'public holiday'}${on}`
  return `${off ? 'an Off day' : 'a public holiday'}${on}`
}
/* THE EVENT SHEET'S STEPS (the plan §3.12) — from the note the command left (leavewar/state/store.ts saveEvent /
   deleteEvent): the event's name and its dates. `the event “National Day” on 12–14 May`. */
function eventLabel(entry: UndoEntry): string {
  let d: any = null
  try { d = JSON.parse(entry.detail || 'null') } catch { /* no note */ }
  const dated = d && /^\d{4}-\d{2}-\d{2}$/.test(String(d.from)) && /^\d{4}-\d{2}-\d{2}$/.test(String(d.to))
  const on = dated ? ` on ${flySpan([String(d.from), String(d.to)])}` : ''
  const name = d && typeof d.text === 'string' && d.text.trim() ? `the event “${d.text.trim()}”` : 'an event'
  return `${entry.type === 'lw.event.remove' ? 'removing ' : ''}${name}${on}`
}
/* A TYPED FIGURE (the Leave War overhaul's M5a — the build spec §3, finding 12): the step's own note (`entry.detail`, the
   gesture's `{k, from, to}` — `from` the running figure he saw before the save) says what it did, in the change
   history's words: "LVE balance 18 → 20", a first typing "LVE balance → 20", a change of the carried-forward part alone
   "LVE carried fwd 2 → 3" — never "an opening balance", which is an OIL figure's old record */
const halfWord = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? String(Math.round(n * 2) / 2) : '')
function balanceLabel(entry: UndoEntry): string {
  let note: any = null
  try { note = JSON.parse(entry.detail || 'null') } catch { /* no note: the plain words below */ }
  const ch = entry.forward.find(c => c.collection === 'lw.balance')
  const kind = String(note?.k || (ch ? String(ch.id).slice(String(ch.id).lastIndexOf(':') + 1) : '') || 'leave')
  /* "to" from the step's saved row, never the note alone; "from" only where the note's "to" is that row (the security
     read's finding 2) */
  const a: any = ch && ch.op !== 'delete' ? ch.after : null
  const to = a ? { amount: a.amount, ...(typeof a.cf === 'number' ? { cf: a.cf } : {}) } : note?.to
  const agrees = !!a && !!note?.to && note.to.amount === a.amount && (note.to.cf ?? null) === (typeof a.cf === 'number' ? a.cf : null)
  const from = agrees ? note?.from : null
  if (!to) return `a ${kind} balance`
  if (!from) return `${kind} balance → ${halfWord(to.amount)}`
  if (from.amount === to.amount && kind === 'LVE' && typeof to.cf === 'number' && (from.cf ?? 0) !== to.cf)
    return `${kind} carried fwd ${halfWord(from.cf ?? 0)} → ${halfWord(to.cf)}`
  return `${kind} balance ${halfWord(from.amount)} → ${halfWord(to.amount)}`
}
function lwLabel(entry: UndoEntry): string {
  if (entry.type === 'lw.open') return openLabel(entry) || 'the open dates on the Leave War'
  if (entry.type === 'lw.balance') return balanceLabel(entry)
  /* a person's grade, the squadron's grades list, the members' lock (M5a) — each by its name, never "a Leave War setting" */
  if (entry.type === 'lw.grade') { const ch = entry.forward.find(c => c.collection === 'lw.grade'); return `${poss(ch ? nameOf(String(ch.id)) : null)}grade` }
  if (entry.type === 'lw.grades') return 'the grades list'
  if (entry.type === 'lw.balLock') return 'the balance lock'
  if (entry.type.startsWith('lw.holiday.')) return holidayLabel(entry)
  if (entry.type.startsWith('lw.event.')) return eventLabel(entry)
  if (TYPE_PHRASE[entry.type]) return TYPE_PHRASE[entry.type]
  const colls = new Set(entry.forward.map(c => c.collection))
  const cell = lwCellLabel(entry)
  /* A DELETE THAT TOOK A BID AND AN AWARD says both (Astra's final read, OA-003): since [OIL-AWARD-IS-A-GRANT] the award
     is a ledger entry in the same command, beside the war's own record */
  const awardsGone = entry.forward.filter(c => c.collection === 'lw.ledger' && c.before && !c.after
    && (c.before as any).counter === 'oil' && +(c.before as any).amount > 0).length
  if (cell && awardsGone && /bid$/.test(cell)) return `${cell} and ${awardsGone === 1 ? 'OIL award' : `${awardsGone} OIL awards`}`
  if (cell) return cell
  /* approved leave lives as ONE input (the absence record), not a war record — the war's own delete of it names the man
     and the leave (the picture check, walk G4: it read "a change on the Leave War") */
  const rows = entry.forward.filter(c => c.collection === 'inputs' && c.id !== '__order')
  if (rows.length) {
    const r: any = rows[0].before || rows[0].after || {}
    /* (its one person, read from the record's own list — a record in either shape: engine/inputs.ts leadOf) */
    const one = leadOf(r)
    const who = one != null && rows.every(c => String(leadOf((c.before || c.after || {}) as any)) === String(one)) ? nameOf(String(one)) : null
    /* (its half, or its set hours, where every record of the step has the same: D4419, D4434) */
    const parts = new Set(rows.map(c => leavePart((c.before || c.after) as any)))
    const what = !r.type ? 'leave' : parts.size === 1 ? withPart(String(r.type), leavePart(r)) : String(r.type)
    const gone = rows.every(c => c.before && !c.after)
    return who ? `${gone ? 'removing ' : ''}${who}’s ${what}` : gone ? 'removing leave on the Leave War' : 'leave on the Leave War'
  }
  if (colls.has('lw.config')) return 'a Leave War setting'
  if (colls.has('lw.opening')) return 'an opening balance'
  /* a ground-crew row's label on the war — kept in the war's ⚙ record until [DB-READINESS] group A phase 3 */
  if (colls.has('lw.label')) return 'a Leave War setting'
  if (colls.has('lw.oilpolicy')) return 'the OIL policy'
  if (colls.has('lw.ledger')) {
    /* an OIL AWARD — a ledger entry, however it was given ([OIL-AWARD-IS-A-GRANT]) — by its own name, as the grid's
       award was before (per entry since the ledger went into small pieces) */
    const led = entry.forward.filter(c => c.collection === 'lw.ledger')
    const isAward = (e: any) => e && e.counter === 'oil' && +e.amount > 0
    if (led.length && led.every(c => isAward(c.after ?? c.before))) {
      const pids = new Set(led.map(c => String(((c.after ?? c.before) as any).personId)))
      const who = pids.size === 1 ? nameOf([...pids][0]!) : null
      const gone = led.every(c => c.before && !c.after)
      return who ? `${gone ? 'removing ' : ''}${who}’s OIL award` : gone ? 'removing OIL awards' : 'OIL awards'
    }
    return 'an OIL entry'
  }
  const war = entry.forward.find(c => c.collection === 'lw.war')
  if (war && !war.before && war.after) return 'a new Leave War period'
  if (war && war.before && !war.after) return 'deleting a Leave War period'
  if (colls.has('lw.war')) return openLabel(entry) || 'the war’s dates or name'
  return 'a change on the Leave War'
}

/* ---- the roster (Quals) ---- */
function peopleLabel(entry: UndoEntry): string | null {
  const ps = entry.forward.filter(c => c.collection === 'people')
  if (ps.length !== 1) return ps.length ? 'a change on Quals' : null
  const b: any = ps[0].before, a: any = ps[0].after
  if (!b || !a) return 'a change on Quals'
  const cs = String(b.cs || a.cs || '')
  if (b.cs !== a.cs) return `${cs}’s callsign`
  if (b.q !== a.q) return `${cs}’s CAT`
  if (JSON.stringify(b.quals) !== JSON.stringify(a.quals) || b.san !== a.san || b.sxo !== a.sxo) return `${cs}’s quals`
  if (b.initials !== a.initials) return `${cs}’s initials`
  if (b.flight !== a.flight) return `${cs}’s flight`
  if (b.remarks !== a.remarks) return `${cs}’s remarks`
  return `a change to ${cs} on Quals`
}

/* ---- the accounts (Admin → Users) ---- */
/* one change per account ROW since [DB-READINESS] group A, phase 4.4 (`settings/account:<id>`); a seeded account never
   stored before this step reads as the seed (the injected default, state/undo-wire.ts) */
function accountLabel(entry: UndoEntry): string | null {
  if (entry.type !== 'account.update') return null
  const chs = entry.forward.filter(c => c.collection === 'settings' && c.id.startsWith('account:'))
  if (!chs.length) return null
  const seeded = listOf(defaultOf('accounts'))
  for (const ch of chs) {
    const x: any = ch.after
    const id = ch.id.slice('account:'.length)
    const y: any = ch.before ?? seeded.find((z: any) => z && z.id === id)
    if (!x || !y || JSON.stringify(y) === JSON.stringify(x)) continue
    const cs = nameOf(x.pid) || x.name
    if ((y.on !== false) !== (x.on !== false)) return x.on === false ? `suspending ${poss(cs)}sign-in` : `enabling ${poss(cs)}sign-in`
    if (y.role !== x.role) return `${poss(cs)}role`
    if (y.name !== x.name) return `${poss(cs)}sign-in name`
    if (y.pid !== x.pid) return 'the callsign an account belongs to'
    return `${poss(cs)}account`
  }
  return 'an account'
}
/* ADMIN → USERS' ONE SAVE, AND THE MASTER ADMIN MARK'S OWN DOOR (batch 1's second half, plan §4 item 5; his D2326, picture
   10 — "Undid: Plan of 149 given · Hunter"; his D2396 (l), (o), D2400 — the drawings docs/mock/2026-11-24-msq-new-words/
   img/l*.png, o1-*.png): each thing the Save changed, in his drawn words, a comma between, then " · " and the man — the
   mark in the bell's words, which say which way ("Made a master admin", "Master admin taken off"), each squadron line
   ("<View|Plan> of <num> given", "… ended", the Plan a master admin's mark ended among them, since the one Undo brings it
   back), "sign-in name changed". Undo should never take back something it does not name.
   The Role box's Member or Admin picked for or from a master admin IS the mark's change (D2303), so it is not named
   again. A role changed with no mark moved keeps today's "Hunter’s role", beside another change as well, and a sign-in
   name changed alone keeps today's words: no drawing gives either (named in the build's report for his word). */
function accessLabel(entry: UndoEntry): string | null {
  if (entry.type !== 'account.access' && entry.type !== 'account.master') return null
  const seeded = listOf(defaultOf('accounts'))
  let acct = '', roleCh = false, nameCh = false
  let mark: boolean | null = null
  for (const ch of entry.forward) {
    if (ch.collection !== 'settings' || !ch.id.startsWith('account:')) continue
    const x: any = ch.after, id = ch.id.slice('account:'.length)
    const y: any = ch.before ?? seeded.find((z: any) => z && z.id === id)
    if (!x || !y) continue
    /* (only the account the Save changed names the man: a first save of the seeded list writes every account's row) */
    const markMoved = (y.master === true) !== (x.master === true)
    if (y.role === x.role && y.name === x.name && !markMoved) continue
    acct = nameOf(x.pid) || x.name
    if (y.role !== x.role) roleCh = true
    if (y.name !== x.name) nameCh = true
    if (markMoved) mark = x.master === true
  }
  if (roleCh && mark === null) return `${poss(acct)}role`
  const word = (l: unknown) => (l === 'admin' ? 'Plan' : 'View')
  const parts: string[] = []
  let who = ''
  for (const ch of entry.forward) {
    if (ch.collection !== 'settings' || !/(^|_)grant:/.test(ch.id)) continue
    const b: any = ch.before, a: any = ch.after
    const g = a ?? b
    if (!g) continue
    who = who || accountCsOf(String(g.account)) || ''
    const num = unitNumOf(String(g.unit)) || String(g.unit)
    if (b && a && b.level !== a.level) parts.push(`${word(a.level)} of ${num} given`)
    else if (a && !b) parts.push(`${word(a.level)} of ${num} given`)
    else if (b && !a) parts.push(`${word(b.level)} of ${num} ended`)
  }
  if (mark === null && !parts.length) return null
  if (mark !== null) parts.unshift(mark ? 'Made a master admin' : 'Master admin taken off')
  if (nameCh) parts.push('sign-in name changed')
  who = acct || who
  return who ? `${parts.join(', ')} · ${who}` : parts.join(', ')
}

function oneInputWords(entry: UndoEntry): string | null {
  const ch = entry.forward.filter((c: Change) => c.collection === 'inputs' && c.id !== '__order')
  if (ch.length !== 1) return null
  const b: any = ch[0]!.before, a: any = ch[0]!.after
  if (!a || !b) return null
  const B = idsOf(b).map(String), A = idsOf(a).map(String)
  const inA = new Set(A), inB = new Set(B)
  const out = B.filter(p => !inA.has(p)), inn = A.filter(p => !inB.has(p))
  if (out.length === 1 && inn.length === 1) return `swapping ${nameOf(out[0]!) || out[0]} for ${nameOf(inn[0]!) || inn[0]}`
  /* who changed it and when (modBy / modAt — state/inputstamp.ts) ride along with an answer given in the input's own window
     (walker C, S3-02b: "Undid: a personal input" after "Change…"); they are not a change of the input */
  const rest = (x: any) => { const { oil, mod, modBy, modAt, ...r } = x || {}; return JSON.stringify(r) }
  if (JSON.stringify(b.oil ?? null) !== JSON.stringify(a.oil ?? null) && rest(b) === rest(a)) return 'an OIL answer'
  return null
}
/* ONE INPUT NAMED BY ITS PERSON AND KIND (owner D1582, 3 Nov 26): "Undid: Drifter’s ISR brief", "Undo — Ranger’s OL" —
   never "a personal input". Where it has its own title the title stands for its kind, as on its card (D716 — inpLabel); an
   input of several people is named by its kind and how many are in it. Read off the step's own record. */
/* …`side`: by what it is after the step ('now'), or by what it was before it */
type Side = 'now' | 'was'
function oneInputNamed(entry: UndoEntry, side: Side): string | null {
  const ch = entry.forward.filter((c: Change) => c.collection === 'inputs' && c.id !== '__order')
  if (ch.length !== 1) return null
  const rec: any = side === 'was' ? ch[0]!.before || ch[0]!.after : ch[0]!.after || ch[0]!.before
  if (!rec) return null
  const label = labelWithHalf(rec), ids = idsOf(rec).map(String)     // (a half-day leave by its half: this names its line in Changes, D4419)
  if (!label) return null
  if (ids.length === 1) { const who = nameOf(ids[0]!); return who ? `${who}’s ${label}` : label }
  return ids.length > 1 ? `${label} for ${ids.length} people` : label
}
function inputsCount(entry: UndoEntry): number {
  return entry.forward.filter((c: Change) => c.collection === 'inputs' && c.id !== '__order').length
}

/* THE FLYING PLAN'S STEPS, in his words (the Inputs / SANS redesign, plan §3.2). Dates are read off the rows' own ids
   and worked out through UTC, so the words are the same in every time zone. */
const FLY_WD = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays']
const FLY_DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const FLY_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const FLY_AS: Record<string, string> = { nf: 'no-fly days', night: 'night flying', day: 'day flying', none: 'days with no flying set' }
const flyDM = (iso: string) => `${+iso.slice(8, 10)} ${FLY_MON[+iso.slice(5, 7) - 1]}`
const flyWDM = (iso: string) => `${FLY_DAY[new Date(iso + 'T12:00:00Z').getUTCDay()]} ${flyDM(iso)}`
/* "12 Jan", "12–16 Jan", "30 Jan – 3 Feb" */
function flySpan(isos: string[]): string {
  const a = isos[0], b = isos[isos.length - 1]
  if (a === b) return flyDM(a)
  return a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8, 10)}–${flyDM(b)}` : `${flyDM(a)} – ${flyDM(b)}`
}
function describeFly(entry: UndoEntry): string | null {
  /* each row by its plain name: a unit's is named with its unit (`u149@flyday:<iso>` — step 2) */
  const rows = (entry.forward || []).filter(c => c.collection === 'settings').map(c => ({ ...c, id: localOf(c.id) }))
  if (entry.type === 'fly.day.set') {
    const days = rows.filter(c => c.id.startsWith('flyday:'))
    const isos = days.map(c => c.id.slice(7)).sort()
    if (!isos.length) return 'a day of the flying plan'
    const fig = (v: any, s: string) => (v && v[s] != null ? v[s] : null)
    const figures = days.some(c => fig(c.before, 'p') !== fig(c.after, 'p') || fig(c.before, 'w') !== fig(c.after, 'w'))
    return figures ? `the required pilots and WSOs for ${flySpan(isos)}`
      : `day or night flying on ${isos.length === 1 ? flyWDM(isos[0]) : flySpan(isos)}`
  }
  if (entry.type === 'fly.rule.set' || entry.type === 'fly.rule.remove') {
    const c = rows.find(x => x.id.startsWith('flyrule:'))
    const r: any = c && (c.after || c.before)
    return r && FLY_WD[r.wd] ? `${FLY_WD[r.wd]} as ${FLY_AS[r.cls] || 'set'} from ${flyDM(String(r.from))}` : 'a repeating day of the flying plan'
  }
  if (entry.type === 'fly.run.set') {
    const c = rows.find(x => x.id.startsWith('flyrun:'))
    return c ? `a required figure running from ${flyDM(c.id.slice(7))}` : 'a running required figure'
  }
  return null
}

/** THE STEP AS ONE SQUADRON'S HISTORY NAMES IT: its label; but where it is about one input that had a day in that squadron and has none
 *  since, by what the input was there (D4432) */
export function describeFor(entry: { label?: string; forward?: Change[] }, unit: string | undefined): string | undefined {
  const ch = (entry.forward ?? []).filter(c => c.collection === 'inputs' && c.id !== '__order'), c: any = ch[0]
  return unit && ch.length === 1 && c.before && c.after && inputTouches(c.before, unit) && !inputTouches(c.after, unit) ? describeEntry(entry as UndoEntry, 'was') : entry.label
}
export function describeEntry(entry: UndoEntry, side: Side = 'now'): string {
  if (typeof entry.type === 'string' && entry.type.startsWith('fly.')) { const s = describeFly(entry); if (s) return s }
  /* read only what the entry holds — a partial one (no closure yet, a test's) is still described */
  if (!Array.isArray(entry.forward)) entry = { ...entry, forward: [] }
  if (entry.type === 'insights.role.set') {
    /* the line's name and the side's word from the one body the change history reads too (engine/mission-role.ts) */
    const name=roleAnswerName(entry.detail)
    const change=entry.forward.find(c=>c.collection==='insights.role')
    const word=roleSideWord((change?.after as any)?.side)
    return `the mission role${name ? ' for '+name : ''}${word ? ' — '+word : ''}`
  }
  if (entry.type === 'sched.text') return textLabel(entry.detail) || TYPE_PHRASE['sched.text']
  /* a squadron added is named, so its Undo says which one went (his D4249: "Undid: adding 150") */
  if (entry.type === 'unit.add') {
    const num = entry.forward.map((c: Change) => (c.after as any)?.num).find(Boolean)
    return num ? `adding ${num}` : TYPE_PHRASE['unit.add']!
  }
  /* a warning hidden, or flagged again — which of the two, from the command's own detail ([WARN-HIDE-KEPT], D469) */
  /* a note made scheduler-only again is not "making a note public" (the bug check of 3 Nov 26): the step's own note says
     which way it went (ui/interactions.ts) */
  if (entry.type === 'sched.notePub') {
    let n: any = null
    try { n = JSON.parse(entry.detail || 'null') } catch { /* no note: the plain words */ }
    return n && n.public === false ? 'making a note scheduler-only' : TYPE_PHRASE['sched.notePub']!
  }
  if (entry.type === 'sched.warnMute') { const h = parseHideDetail(entry.detail); return h && !h.hidden ? 'flagging a warning again' : TYPE_PHRASE['sched.warnMute'] }
  /* the Inputs calendar's own records — a day title (`plan/dm:<iso>`), a note — its words, its people (`plan/pp:<id>`; D684) — one record
     each since [DB-READINESS] group A, phase 2 — saved through the Inputs page's door: with no input row, the change is
     on the calendar (the walk, R2: a day title read "a personal input") */
  const plans = entry.forward.filter((c: Change) => c.collection === 'plan')
  if (plans.length && inputsCount(entry) === 0) {
    const dm = plans.some(c => localOf(c.id).startsWith('dm:')), pp = plans.some(c => localOf(c.id).startsWith('pp:'))   // `u149@dm:<iso>` (step 2)
    return dm && !pp ? 'a day title on the calendar' : pp && !dm ? 'a note on the calendar' : 'a change to the calendar'
  }
  /* …and ONE input changed in a way a person names ([OIL-NOTIFY-SEEN] (1), the OIL-ask walk, 13 Oct 26): a swap on an
     input's row, or its OIL answer, read "Undid: a personal input" — true, and no help. Read off the entry's own change. */
  /* a LATE mark dropped or brought back names its input too (D1582's own words: "name the input they take back by its
     person and kind"; the bug check of 3 Nov 26) — "the LATE mark on Nasty’s LL"; a shared input's several records, one */
  if (entry.type === 'inputs.lateOff') {
    const named = inputsCount(entry) === 1 ? oneInputNamed(entry, side) : null
    return named ? `the LATE mark on ${named}` : TYPE_PHRASE['inputs.lateOff']!
  }
  if (entry.type === 'inputs.batch' || entry.type === 'inputs.write') {
    const w = oneInputWords(entry); if (w) return w
    /* one input: whose and what (D1582); several at once: their count — "Undid: 3 inputs" */
    const n = inputsCount(entry)
    if (n === 1) { const named = oneInputNamed(entry, side); if (named) return named }
    if (n > 1) return `${n} inputs`
  }
  /* one input filed through the Inputs page's batch door is one input (walker A2-F2) */
  if (entry.type === 'inputs.batch') { const n = inputsCount(entry); return n === 1 ? 'a personal input' : n > 1 ? `${n} inputs` : TYPE_PHRASE['inputs.batch'] }
  if ((entry.scope && entry.scope.module) === 'lw' || entry.type.startsWith('lw.')) return lwLabel(entry)
  const acct = accountLabel(entry); if (acct) return acct
  const access = accessLabel(entry); if (access) return access
  if (TYPE_PHRASE[entry.type]) return TYPE_PHRASE[entry.type]
  if (entry.type === 'people.edit') return peopleLabel(entry) || genericLabel(entry)
  if (entry.type.startsWith('settings.')) {
    const k = entry.type.slice('settings.'.length)
    /* the members' switch says which way it went (the plan §3.13): stored only when OFF, so no record = on */
    if (k === 'memberfile') {
      const ch = entry.forward.find(c => c.collection === 'settings' && localOf(c.id) === 'memberfile')
      return `members filing for other people — ${ch && ch.op !== 'delete' && ch.after === false ? 'off' : 'on'}`
    }
    /* A LATE CUT-OFF IS NAMED AS ITS OWN WINDOW HEADS IT (the walk of 21 Nov 26, W1-05): it is one setting with two ways
       in (D639 — behind each calendar's gear, and on the Logic page) saved as the `rules` record either way
       (state/cutoff.ts), so a cut-off changed on Inputs read "Undid: a rule on the Logic page". Where the step changed
       only one calendar's cut-off values the note names that setting, by its settings window's own heading
       (ui/InputsSettings.tsx "Late cut-off for inputs", ui/SansSettings.tsx "Late cut-off for SANS commitments") — true
       whichever page it was changed on; any other rule, or several at once, keeps the Logic page. */
    if (k === 'rules') {
      const ch = entry.forward.find(c => c.collection === 'settings' && localOf(c.id) === 'rules')
      const half = (x: any): Record<string, unknown> => (x && typeof x === 'object' && x.v && typeof x.v === 'object' ? x.v : {})
      const b = half(ch && (ch as any).before), a = half(ch && ch.op !== 'delete' ? (ch as any).after : null)
      const sb = (ch && (ch as any).before && (ch as any).before.s) || {}, sa = (ch && ch.op !== 'delete' && (ch as any).after && (ch as any).after.s) || {}
      const moved = [...new Set([...Object.keys(b), ...Object.keys(a)])].filter(x => JSON.stringify(b[x]) !== JSON.stringify(a[x]))
      if (ch && moved.length && JSON.stringify(sb) === JSON.stringify(sa)) {
        if (moved.every(x => CUT_KEYS.inputs.has(x))) return 'the late cut-off for inputs'
        if (moved.every(x => CUT_KEYS.sans.has(x))) return 'the late cut-off for SANS commitments'
      }
    }
    return SETTING_PHRASE[k] || 'a settings change'
  }
  return genericLabel(entry)
}

/* the full bubble text for an undo or a redo of `entry`. Opening or closing dates says what those days are NOW (D352
   narrowed by D1177: "Undid: closing bidding 1 Apr – 30 Apr — those days are open again for everyone"), since it changes
   what every member may do at once. */
export function bubbleText(entry: UndoEntry, dir: 'undo' | 'redo'): string {
  const head = `${dir === 'undo' ? 'Undid' : 'Redid'}: ${entry.label}`
  if (entry.type === 'lw.open') {
    const m = openChange(entry)
    if (m && m.kind !== 'both') {
      const nowOpen = (m.kind === 'open') === (dir === 'redo')
      return `${head} — those days are ${nowOpen ? 'open' : 'closed'} ${dir === 'undo' ? 'again ' : ''}for everyone`
    }
  }
  return head
}
