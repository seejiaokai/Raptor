/* THE ONE CHANGES WINDOW'S LINES ([DRAFT-PENDING], 28 Sep 26 — the owner's D168: one changes window for the whole
   app; D170: new to you until you mark it seen, grouped by person and sitting on its own, every line saying who and
   when; the design of record docs/mock/changes-window.html, option A).

   Reads the change history (engine/editlog.ts) and turns its rows into what the window lists:
   · A LINE — what (the man, or the place, in bold), what happened ("put on RU BFM · #1 FCP", "07:00 → 07:30",
     "moved from MET + NOTAM BRIEF to SODB"), who and when. A person is named by his live callsign (elogVal).
   · A MOVE IS ONE LINE (Fable F2): the history is per cell, so a man dragged from one place to another is two rows —
     off here, on there. Two rows NEXT TO EACH OTHER in the history, by the same person, within a second and a half,
     one taking a man off a place and the other putting the SAME man on another, pair into one line. Door-independent on
     purpose: no wrapper at each door that a new door could forget. A swap is two lines (D109 — two moves).
   · GROUP BY ITEM ([CHG-BY-ITEM] — D340, D345; it replaced Group by Where, the day's sections): one group per item, the
     latest-changed on top, every line item-first — `itemOf`, `byItem` below.
   · GROUP BY WHO — by person, then by SITTING: one person's changes with no gap over 30 minutes; its lines item-first.
   · THE COUNTS — the window counts entries. The day's "N new" and the admin's weekly clock count what still differs
     from what you last knew, in the same units as pending. The clock counts a shared input once across its days. */
import { ELOG, elogInputDays, inputDetail, elogRowsForDates, elogWeekRows, rowTouches, weekDates, elogWho, elogVal, isPersonKey, TXT_FLD, NOTE_LBL, jetOf, type ELogRow } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { REPORTING_LABEL } from '../engine/reporting'
import { isNewToMe, SEEN_VER } from '../state/changes'
import { me } from '../state/perms'
import { HOOKS } from '../engine/hooks'
import { histKind, type HistKind } from '../engine/histclass'
import { DAYS } from '../engine/data'
import { ridKey, posKey, rowIdsOfKey, isRowKey, rowsOf } from '../engine/rowids'
import { rowPlaces, slotVal, txtGet, txtRef } from '../engine/slots'
import { placeOf as personPlace, isList } from '../engine/canonical'
import { storesText } from '../engine/stores'
import { notePub } from '../state/view'
import { labelToTitle } from './board-html'
import { waveValue } from '../engine/restore'
import { dayDrafts } from '../engine/drafts'
import { PEOPLE } from '../engine/people'
import { workingWarn } from '../engine/validate'
import { hideKey, readHidePlace, warningOwner } from '../engine/warnhide'
import { INPUTS, idsOf, inpById, inpLabel, leadOf } from '../engine/inputs'
import { namesOf } from './inputscal-model'
import { dayApproved, signShown, SIGN_ROLES, SCHED } from '../engine/publish'
import { cxText, inVersionLook } from './html'
import { getVersion } from '../state/store'
import { isCommitting } from '../command'

export type CLine = {
  rows: ELogRow[]; seqs: number[]; t: number; pid: string | null; who: string
  title: string; text: string; from: string; to: string
  fresh: boolean; date: string | null
  key: string; iid?: string      // where a tap takes the schedule: the cell (a move — the place he reached), or the input
  on?: string                    // NEW: the first of the window's days it is new on, which its own days may not say (an input moved since)
}

/* one row in words */
function words(r: ELogRow): { title: string; text: string; from: string; to: string } {
  const from = elogVal(r, 'from'), to = elogVal(r, 'to')
  if (r.key && isPersonKey(r.key)) {
    if ((r.from === '—' || !r.from) && r.to && r.to !== '—') return { title: to, text: `put on ${r.lbl}`, from: '', to: '' }
    if ((r.to === '—' || !r.to) && r.from && r.from !== '—') return { title: from, text: `taken off ${r.lbl}`, from: '', to: '' }
  }
  return { title: r.lbl, text: '', from: from === '—' && !r.key ? '' : from, to }
}
const offOf = (r: ELogRow) => (r.key && isPersonKey(r.key) && r.from && r.from !== '—' && (r.to === '—' || !r.to)) ? r.from : null
const onOf = (r: ELogRow) => (r.key && isPersonKey(r.key) && r.to && r.to !== '—' && (r.from === '—' || !r.from)) ? r.to : null
const PAIR_MS = 1500

type IsNew = (r: ELogRow) => boolean
/* the lines on any of `dates`, NEWEST FIRST, a move paired into one. A line is marked new only while it is behind the
   number of one of those days (`news`, freshOf below), so the list and the number cannot disagree (D4296, D4130; his answer
   4 of 25 Dec 26). One behind the number that the dates alone would leave out — an input whose man is another squadron's by
   that day — is listed too: a number always has its line, and the press that marks the list always clears it */
export function linesFor(dates: string[], isNew?: IsNew): CLine[] {
  const { news } = isNew ? freshOf(isNew) : freshMemo()
  const on = new Map<ELogRow, string>()
  for (const d of dates) for (const r of news.get(d) || []) if (!on.has(r)) on.set(r, d)
  const listed = new Set([...elogRowsForDates(dates), ...on.keys()])
  return linesOf(ELOG.rows.filter(r => listed.has(r)), r => on.has(r)).map(l => (l.rows.length === 1 && l.fresh ? { ...l, on: on.get(l.rows[0]!) } : l))
}
function linesOf(rows: ELogRow[], isNew: IsNew): CLine[] {
  const out: CLine[] = []
  for (let i = 0; i < rows.length; i++) {
    const a = rows[i]!, b = rows[i + 1]
    /* a move: neighbours in the WHOLE history (nobody's change between them), the same person, within a moment,
       one off and one on for the same man — on the SAME day: a man moved to another day is one change on each (D109),
       so the week's view pairs nothing the two days' chips count apart (Fable's final read, F7) */
    if (b && b.seq === a.seq + 1 && a.date === b.date && (a.pid || a.who) === (b.pid || b.who) && Math.abs(b.t - a.t) <= PAIR_MS) {
      const offA = offOf(a), onB = onOf(b), onA = onOf(a), offB = offOf(b)
      const [off, on] = offA && onB && offA === onB ? [a, b] : onA && offB && onA === offB ? [b, a] : [null, null]
      // A29, B5 (D109, D3501): a move can change slots in one action. Separate actions off and back
      // into the same crowd stay two entries even if the crowd appended him in a different slot.
      if (off && on && off.key !== on.key && (off.step === on.step || personPlace(off.key) !== personPlace(on.key))) {
        out.push({
          rows: [a, b], seqs: [a.seq, b.seq], t: Math.max(a.t, b.t), pid: a.pid ?? null, who: elogWho(a),
          title: elogVal(on, 'to'), text: `moved from ${off.lbl} to ${on.lbl}`, from: '', to: '',
          fresh: isNew(a) || isNew(b), date: on.date, key: on.key,
        })
        i++
        continue
      }
    }
    const w = words(a)
    out.push({ rows: [a], seqs: [a.seq], t: a.t, pid: a.pid ?? null, who: elogWho(a), ...w, fresh: isNew(a), date: a.date, key: a.key, ...(a.iid ? { iid: a.iid } : {}) })
  }
  return out.reverse()
}

export type WhoGroup = { key: string; pid: string | null; who: string; lines: CLine[]; from: number; to: number; fresh: boolean }
const SITTING_MS = 30 * 60_000
/* by person, then by sitting — newest sitting first; lines newest first inside it */
export function byWho(lines: CLine[]): WhoGroup[] {
  const per = new Map<string, CLine[]>()
  for (const l of lines) { const k = l.pid || `?${l.who}`; per.set(k, [...(per.get(k) || []), l]) }
  const out: WhoGroup[] = []
  for (const [k, ls] of per) {
    const asc = [...ls].sort((x, y) => x.t - y.t || x.seqs[0]! - y.seqs[0]!)
    let cur: CLine[] = []
    const flush = () => {
      if (!cur.length) return
      const newest = [...cur].reverse()
      out.push({ key: `${k}@${cur[0]!.seqs[0]}`, pid: cur[0]!.pid, who: cur[0]!.who, lines: newest, from: cur[0]!.t, to: cur[cur.length - 1]!.t, fresh: cur.some(l => l.fresh) })
      cur = []
    }
    for (const l of asc) { if (cur.length && l.t - cur[cur.length - 1]!.t > SITTING_MS) flush(); cur.push(l) }
    flush()
  }
  return out.sort((x, y) => y.to - x.to)
}

/* ---- THE ITEM OF A LINE — Group by Item ([CHG-BY-ITEM], 28 Sep 26 — the owner's D340: "the main category to sort as
   per item, and the latest changes of that group will be the highest … in that item can show sub categories of that
   item, if that item has multiple change"; the approved mock-up, D345). ----
   An item is a PLACE in a day — a formation (its seats and fields its details), a wave, a duty desk or block, a sim row,
   a programme row, a ground row, a note — or an input, a man's Quals, a man on the Leave War, the day itself. Its
   IDENTITY is the history row's ROW-ANCHORED key (its rows' stable ids — engine/rowids.ts) with the seat or field taken
   off, and ALWAYS its calendar day: never its words, so two lines both called "VL BFM" are two items and a row renamed
   between two changes stays one; the same event on two days is two items. Its TITLE is the live name ("Programme ·
   SODB" — as a man is named by his live callsign), or the frozen label's head when the row has gone. */
export type Item = { id: string; title: string; detail: string }
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const cap = (s: any) => { const t = String(s || ''); return t ? t[0]!.toUpperCase() + t.slice(1) : '' }
const csOf = (pid: any) => ((PEOPLE as any)[pid] && (PEOPLE as any)[pid].cs) || String(pid || '')
const fieldWord = (f: any) => cap(TXT_FLD[f] || f)
/* the frozen label without its last part (its seat or field) — the name a gone row had */
const head = (lbl: string) => { const i = lbl.lastIndexOf(' · '); return i < 0 ? lbl : lbl.slice(0, i) }
const tail = (lbl: string) => { const i = lbl.lastIndexOf(' · '); return i < 0 ? '' : lbl.slice(i + 3) }
const FLY = new Set(['', 'ff', 'fr', 'st', 'ar', 'at', 'fa', 'ft', 'fx', 'aa', 'au'])
const WAVE: Record<string, string> = { wl: 'Label', it: REPORTING_LABEL, tr: 'Traffic', wx: '' }
const SEAT: Record<string, string> = { p: 'FCP', w: 'RCP', pax: 'Pax' }
const AIR: Record<string, string> = { ar: 'Area', at: 'Area time', fa: 'Area', ft: 'Area time', fx: '' }

function inputItem(date: string, iid: string, r: ELogRow): Item {
  const inp: any = inpById(iid)
  /* (whose a GONE input was is what its line recorded — `sub`, the first of its people; a live one is read below) */
  const who = inp ? leadOf(inp) : (r.sub || ((r.to && (PEOPLE as any)[r.to]) ? r.to : ''))
  /* gone, it keeps the type its line recorded (`itype` — Astra's final read, FR-04) */
  const type = inp ? inp.type : (r.itype || '')
  /* …and its NAME: its own title where it has one — off the line once it is gone (`iname`; the check's walk of
     [INPUT-OWN-TITLE], W4: a deleted "Sports day" was headed "Event" over lines that said "Sports day") */
  const name = inp ? inpLabel(inp) : (r.iname || type)
  /* SEVERAL PEOPLE FILED TOGETHER ARE ONE ITEM (owner D663): keyed by the group its line recorded — never by the input
     as it now stands, so a man since changed alone stays under the filing he was part of. Its title is the kind and how
     many people: those the shared input holds now, or — once it has gone — those its lines name. */
  /* A LINE THAT CARRIES A GROUP ID WAS WRITTEN FOR AN INPUT STORED BEFORE THE ONE-RULE BUILD (owner D756, 11 Oct 26 — an
     input is one record with the list of its people; a record that still carries `grp` is one of the old one-a-man
     records, each a one-person input now — D759 reading 10). Those lines still gather under their filing's one item,
     as they were written to — READ ONLY: nothing below decides anything about an input as it is filed today, whose
     item is the plain one at the foot of this function, titled with its people. */
  if (r.grp) {
    /* THE TITLE COUNTS THE NAMES THE ITEM LISTS (`[CAL-TOGO-ONE-ITEM]`'s "also seen" — fixed with `[GROUP-INPUT-ONE-ROW]`
       step 6, the plan §4.8): the men it holds now AND the men its lines name. Counting only those it holds now, an
       input one man had since left was titled "2 people" over a filing line listing three names. */
    const named = new Set<string>(ELOG.rows.filter(x => x.grp === r.grp && x.sub).map(x => String(x.sub)))
    ;(INPUTS as any[]).forEach(x => { if (x && x.grp === r.grp) idsOf(x).forEach((p: any) => named.add(String(p))) })
    const n = named.size
    /* a filing's name: the title its men carry (one of the old entry's shared fields — state/inputgroup.ts SHARED_FIELDS,
       removed with the one-rule build; this branch reads only records stored before it) — EVERY one, where a man since
       changed alone carries another (Sol's read of the code, 1: the first record's title was said for everybody, and
       which it was depended on the order the records happened to be stored in). Sorted, so the heading is one thing. */
    const names = [...new Set((INPUTS as any[]).filter(x => x && x.grp === r.grp).map(x => inpLabel(x)))].sort((a, b) => a.localeCompare(b))
    const gname = names.length ? names.join(' / ') : name
    return { id: `${date}|IG|${r.grp}`, title: `Input${gname ? ' · ' + gname : ''}${n > 1 ? ` · ${n} people` : ''}`, detail: '' }
  }
  /* ITS PEOPLE'S NAMES — every named person A to Z, then its placeholder (owner D721, D727; ui/inputscal-model.ts
     namesOf, the one order the card, the bar's tooltip and the List's row print): for an input of one person exactly
     what it always read, "Input · Ranger · LL"; for several, "Input · Ace, Ranger, Saber · Meeting" (D663's one item,
     now that the input itself is one record). A gone input keeps the one name its line recorded. */
  const title = inp ? `Input · ${namesOf(inp).join(', ')} · ${inpLabel(inp)}` : who ? `Input · ${csOf(who)}${name ? ' · ' + name : ''}` : 'Input'
  return { id: `${date}|I|${iid}`, title, detail: '' }
}

/* A BLUE/RED ANSWER'S ITEM (W7, the Codex stack check, 5 Oct 26; D530, D340). Its line carries no key — an answer writes
   no schedule cell — and names its formation by the line's hidden row id in `sub` (state/changelines.ts). `sub` is
   otherwise "the man this line is about", so the window filed every answer under "Leave War · <the hidden code>". It is
   the formation's own item: found on the loaded week by that id, it takes the very id and title its seats and times
   are filed under (so the answer sits with that line's other changes); gone, or on a week not on screen, it keeps the
   callsign its line recorded — never the code. */
function roleItem(date: string, r: ELogRow): Item {
  const days: any[] = DAYS as any
  for (let di = 0; di < days.length; di++) {
    const waves = (days[di] && days[di].waves) || []
    for (let gi = 0; gi < waves.length; gi++) {
      const fs = (waves[gi] && waves[gi].formations) || []
      for (let li = 0; li < fs.length; li++) {
        const f = fs[li]
        if (!f || !f.rid || f.rid !== r.sub) continue
        const k = ridKey(`ff:${di}.${gi}.${li}.cs`, DAYS), parts = k.slice(k.indexOf(':') + 1).split('.')
        return { id: `${date}|F|${parts[1]}.${parts[2]}`, title: `Flying · ${`${f.cs || 'Line'} ${f.msn || ''}`.trim()}`, detail: 'Mission role' }
      }
    }
  }
  const name = (r.lbl || '').split(' · ')[0] || ''
  return { id: `${date}|MR|${r.sub}`, title: `Flying · ${name && name !== r.sub ? name : 'line'}`, detail: 'Mission role' }
}

/* A CANCEL'S OR A RESTORE'S LINE (his answer 6 of 25 Dec 26, in place of D346 (1); ui/board.ts cxCommit): what happened, the
   line's own words after the row's name — "CX DUE WX", "Restored". '' for any other line, and for a cancel written before
   that day, which has no key and goes on reading "CX DUE WX — this line" under "The day" */
export const isCx = (r: ELogRow) => !!r.key && !!r.pl?.startsWith('cx:')
export const cxWords = (r: ELogRow) => (!isCx(r) ? '' : r.pv?.[1] ? cxText({ cxr: r.pv[1].slice('cx:'.length) }) : 'Restored')

export function itemOf(r: ELogRow, day?: string | null): Item {
  const date = day || r.date || ''
  const k = String(r.key || '')
  /* a cancel is its row's, titled as the row's other changes are; its tag the jet where the line has two, never the box it
     is marked by. The row gone, both are as they stood when it was written */
  if (isCx(r)) {
    const name = r.lbl.slice(0, -cxWords(r).length), it = itemOf({ ...r, pl: '', lbl: name }, day)
    return { ...it, detail: !k.startsWith('fr:') ? '' : (posKey(k, DAYS) == null ? tail(name) : it.detail.replace(/remarks$/, '')).trim() }
  }
  if (k) {
    const c = k.indexOf(':'), pfx = c < 0 ? '' : k.slice(0, c), parts = (c < 0 ? k : k.slice(c + 1)).split('.')
    if (pfx === 'iu') return inputItem(date, k.slice(3), r)
    if (NOTE_LBL[pfx]) return { id: `${date}|N|${k}`, title: NOTE_LBL[pfx], detail: '' }
    /* the row's live place — its positional address now (null when the row has gone) */
    const pk = posKey(k, DAYS)
    const pp = pk == null ? null : (pk.indexOf(':') < 0 ? pk : pk.slice(pk.indexOf(':') + 1)).split('.')
    const day: any = pp ? (DAYS as any)[+pp[0]!] : null
    const live = (fn: () => any): any => { if (!pp || !day) return null; try { return fn() } catch (_) { return null } }
    if (FLY.has(pfx)) {
      const f = live(() => day.waves[+pp![1]!].formations[+pp![2]!])
      const jet = f && parts[3] != null ? jetOf(f, pp![3]) : ''
      const title = f ? `Flying · ${`${f.cs || 'Line'} ${f.msn || ''}`.trim()}` : `Flying · ${head(r.lbl)}`
      const detail = pfx === '' ? (f ? `${jet}${SEAT[parts[4]!] || String(parts[4] || '').toUpperCase()}` : tail(r.lbl))
        /* an SC line's B box is its crew's in-time (owner, 24 Aug 26; [SC-B-CHANGE-SAYS-BRIEF]) — a row gone since keeps the
           word its frozen label was written with */
        : pfx === 'ff' ? (parts[3] === 'br' && (f ? live(() => day.waves[+pp![1]!].kind) === 'sc' : tail(r.lbl) === 'in-time') ? 'In-time'
          /* a standby line's TO / LD are its shift's START / END, as the week and the board head them ([STANDBY-UNDO-WORDS], 20 Oct 26)
             — a row gone since keeps the word its frozen label was written with, as the in-time does */
          : (parts[3] === 'to' || parts[3] === 'ld') && (f ? live(() => day.waves[+pp![1]!].standalone) : /^(start|end)$/.test(tail(r.lbl))) ? (parts[3] === 'to' ? 'Start' : 'End')
          : fieldWord(parts[3]))
        /* a standby row has no stores: its st: change is the MAIN / SPARE badge or the Flies tick ([STANDBY-FLIES]; walker C,
           19 Oct 26 — "Standing by → Flies" was headed "stores") */
        /* a standby row's badge flip and Flies tick are logged on its fr: address too (the fresh read's F1): headed by what
           changed — MAIN / SPARE / Standing by / Flies is its role, anything else its remarks (the narrow read's N2) */
        : pfx === 'fr' ? `${jet}${/^(MAIN|SPARE|Standing by|Flies)$/.test(String(r.from)) && /^(MAIN|SPARE|Standing by|Flies)$/.test(String(r.to)) ? 'standby role' : 'remarks'}` : pfx === 'st' ? `${jet}${live(() => day.waves[+pp![1]!].standalone) ? 'standby role' : 'stores'}`
        : pfx === 'aa' ? `${jet}area` : pfx === 'au' ? `${jet}area time`
        : AIR[pfx] ?? ''
      return { id: `${date}|F|${parts[1]}.${parts[2]}`, title, detail }
    }
    if (pfx in WAVE) {
      const w = live(() => day.waves[+pp![1]!])
      const title = w ? `Wave · ${w.label || 'Wave'}` : (r.lbl.startsWith('Wave · ') ? r.lbl : `Wave · ${head(r.lbl)}`)
      return { id: `${date}|W|${parts[1]}`, title, detail: WAVE[pfx]! }
    }
    if (pfx === 'd' || pfx === 'dr') {
      const row = live(() => day.dutywaves[+pp![1]!].rows[+pp![2]!])
      const title = row ? `Duty · ${row.role || 'row'}` : (pfx === 'dr' ? head(r.lbl) : r.lbl)
      return { id: `${date}|D|${parts[1]}.${parts[2]}`, title, detail: pfx === 'dr' ? fieldWord(parts[3]) : '' }
    }
    if (pfx === 'dl' || pfx === 'bx') {
      const b = live(() => day.dutywaves[+pp![1]!])
      return { id: `${date}|DB|${parts[1]}`, title: b ? `Duty block · ${b.label || 'label'}` : r.lbl, detail: pfx === 'dl' ? 'Label' : '' }
    }
    if (pfx === 's' || pfx === 'sr') {
      const row = live(() => day.sims[parts[1]!][+pp![2]!])
      const title = row ? `Sim · ${String(parts[1]).toUpperCase()} ${row.label || ''}`.trim() : (pfx === 'sr' ? head(r.lbl) : r.lbl)
      /* a passenger by his number — "Pax 2" (Astra's final read, FR-03) */
      const seat = parts[3] === 'pax' && /^\d+$/.test(parts[4] || '') ? `Pax ${+parts[4]! + 1}` : (SEAT[parts[3]!] || cap(parts[3]))
      return { id: `${date}|S|${parts[1]}.${parts[2]}`, title, detail: pfx === 'sr' ? fieldWord(parts[3]) : seat }
    }
    if (pfx === 'a' || pfx === 'ap') {
      const row = live(() => day.allhands[+pp![1]!])
      const title = row ? `Programme · ${row.prog || 'row'}` : (pfx === 'ap' ? head(r.lbl) : r.lbl)
      return { id: `${date}|A|${parts[1]}`, title, detail: pfx === 'ap' ? fieldWord(parts[2]) : '' }
    }
    if (pfx === 'g' || pfx === 'gr' || pfx === 'gx') {
      const row = live(() => day.ground[+pp![1]!])
      const title = row ? `Ground · ${row.prog || 'row'}` : (pfx === 'gr' ? head(r.lbl) : r.lbl)
      return { id: `${date}|G|${parts[1]}`, title, detail: pfx === 'gr' ? fieldWord(parts[2]) : '' }
    }
    /* a key this list does not know is its own item, by its whole key — never merged with another by a guess */
    return { id: `${date}|K|${k}`, title: r.lbl || k, detail: '' }
  }
  /* no key — in this order, the first that fits (Fable F3): the input; the man (his Quals, or his Leave War — a decision,
     an award, a posting, by the line's own `sect`, never its words); the day; else the line itself */
  if (r.iid) return inputItem(date, r.iid, r)
  if (r.fld === 'mission-role') return roleItem(date, r)
  if (r.sub) return r.sect === 'quals'
    ? { id: `${date}|Q|${r.sub}`, title: `Quals · ${csOf(r.sub)}`, detail: r.fld && r.fld !== 'roster' ? tail(r.lbl) : '' }
    : { id: `${date}|LW|${r.sub}`, title: `Leave War · ${csOf(r.sub)}`, detail: '' }
  if (date) return { id: `${date}|DAY`, title: 'The day', detail: '' }
  return { id: `|L|${r.seq}`, title: r.lbl, detail: '' }
}

/* ONE ENTRY per line under its item — two for a move (under the item he reached, and the one he left) */
export type Entry = {
  line: CLine; row: ELogRow; item: Item; title: string; detail: string; text: string; from: string; to: string
  key: string; iid?: string; t: number; seq: number; date: string | null; fresh: boolean; move?: 'in' | 'out'
  /** the men of ONE filing, A to Z, where this entry stands for several of them (D663 — `mergeFiled`, below) */
  names?: string[]
}
/* the other item's title, its kind word dropped when both are the same kind ("moved in from MET + NOTAM BRIEF") */
const shortTitle = (other: string, mine: string) => {
  const a = other.indexOf(' · '), b = mine.indexOf(' · ')
  return a > 0 && b > 0 && other.slice(0, a) === mine.slice(0, b) ? other.slice(a + 3) : other
}
/* a keyless line's words without its item's name in front ("Ranger · LL added" under "Input · Ranger · LL") */
function ownWords(r: ELogRow, item: Item): string {
  const lbl = r.lbl || ''
  /* a Blue/Red answer's own words are where it was given ("Working copy", "Published · AL1", "copied with the day
     template") — its formation and "mission role" are already its heading (W7) */
  if (r.fld === 'mission-role') { const i = lbl.indexOf(' · mission role · '); return i < 0 ? lbl : lbl.slice(i + ' · mission role · '.length) }
  /* under a group filing's item every line NAMES its man — the heading is the kind and how many (D663) */
  if (r.grp) return lbl
  const inp: any = r.iid ? inpById(r.iid) : null
  /* a line about ONE person put into or taken out of an input (state/changelines.ts marks it `one`, filed under him:
     "Ranger · Meeting 15 Jul · added") keeps his name — under an item headed by everyone in it, the name IS the news */
  if ((r as any).one) return lbl
  const who = r.sub || (inp ? leadOf(inp) : '')
  /* …and a line about the input itself leads with everyone in it ("Ace, Ranger · Meeting 15 Jul · times" — the same
     names, in the same order, as the item's own heading), which is dropped like one person's callsign always was */
  const all = inp ? namesOf(inp).join(', ') : ''
  for (const lead of [`Leave War · ${csOf(who)} · `, ...(all ? [`${all} · `] : []), `${csOf(who)} · `]) if (who && lbl.startsWith(lead)) return lbl.slice(lead.length)
  return item.title === lbl ? '' : lbl
}
function entryOf(l: CLine, r: ELogRow, day?: string | null): Entry {
  const item = itemOf(r, day)
  const base = { line: l, row: r, item, title: item.title, detail: item.detail, key: r.key, t: r.t, seq: r.seq, date: r.date, fresh: l.fresh, ...(r.iid ? { iid: r.iid } : {}) }
  const from = elogVal(r, 'from'), to = elogVal(r, 'to')
  if (r.key && isPersonKey(r.key)) {
    if ((r.from === '—' || !r.from) && r.to && r.to !== '—') return { ...base, text: `${to} put on`, from: '', to: '' }
    if ((r.to === '—' || !r.to) && r.from && r.from !== '—') return { ...base, text: `${from} taken off`, from: '', to: '' }
    return { ...base, text: '', from, to }
  }
  if (r.key) return { ...base, text: cxWords(r), from, to }
  /* a Quals detail says its field and from → to; any other keyless line (a roster add too) its own words */
  if (r.sect === 'quals' && r.sub && r.fld && r.fld !== 'roster') return { ...base, text: '', from, to }
  return { ...base, text: ownWords(r, item), from: from === '—' ? '' : from, to }
}
/* the day an entry is filed under: the first of the window's days its line touches (a line spanning days — a leave begun
   the week before — leads with its first day in this week; Fable F9), else its own day */
const anchorOf = (r: ELogRow, days?: string[]) => (days && days.find(d => rowTouches(r, d))) || r.date
/* where in its item a man stood, by what his key says (Astra's final read, FR-03) — a seat ("#1 FCP", "Pax 2"); a crowd's
   place ("place 3", its crew index); a desk's or a ground row's main place ("place 1") and its extras (`.x0` → "place 2");
   never the row's own number */
const placeOf = (r: ELogRow, item: Item) => {
  const k = String(r.key), c = k.indexOf(':'), pfx = c < 0 ? '' : k.slice(0, c), parts = (c < 0 ? k : k.slice(c + 1)).split('.')
  const last = parts[parts.length - 1] || ''
  if (/^x\d+$/.test(last)) return `place ${+last.slice(1) + 2}`
  if (pfx === 'a') return /^\d+$/.test(parts[2] || '') ? `place ${+parts[2]! + 1}` : ''
  if (pfx === 'd' || pfx === 'g') return 'place 1'
  return item.detail
}
export function entriesOf(l: CLine, days?: string[]): Entry[] {
  if (l.rows.length === 2) {
    /* a paired move: the row that put him on, and the row that took him off */
    const on = l.rows.find(r => r.key === l.key) || l.rows[1]!, off = l.rows.find(r => r !== on)!
    const iOn = itemOf(on, anchorOf(on, days)), iOff = itemOf(off, anchorOf(off, days)), man = elogVal(on, 'to')
    const at = (r: ELogRow, item: Item) => ({ line: l, row: r, item, title: item.title, detail: item.detail, from: '', to: '', key: r.key, t: l.t, seq: r.seq, date: anchorOf(r, days), fresh: l.fresh })
    /* moved WITHIN one item (a seat to another seat of the same jet, a place to another in one crowd) is ONE entry —
       "Echo moved", its two places as from → to (Fable F2) */
    if (iOn.id === iOff.id) return [{ ...at(on, iOn), detail: '', text: `${man} moved`, from: placeOf(off, iOff), to: placeOf(on, iOn) }]
    return [
      { ...at(on, iOn), text: `${man} moved in from ${shortTitle(iOff.title, iOn.title)}`, move: 'in' },
      { ...at(off, iOff), text: `${man} moved out to ${shortTitle(iOn.title, iOff.title)}`, move: 'out' },
    ]
  }
  const r = l.rows[0]!, date = (days && l.on) || anchorOf(r, days)
  return [{ ...entryOf(l, r, date), date }]
}
/* in the week view the day leads every item ("Mon · Programme · SODB") */
const dowOf = (iso: string | null) => { if (!iso) return ''; const d = new Date(iso + 'T00:00:00Z').getUTCDay(); return Number.isFinite(d) ? DOW[(d + 6) % 7]! : '' }
const withDay = (title: string, date: string | null, week: boolean) => (week && dowOf(date) ? `${dowOf(date)} · ${title}` : title)

/* THE MEN OF ONE FILING ARE ONE LINE, THEIR NAMES LISTED UNDER IT (owner D663, 7 Oct 26: "a group filing is one item —
   its kind and how many people, the names listed under it — not a line for each man"; the approved picture shows ONE
   line, "Meeting added · 15 Jul", and "Ace · Drifter · Ranger · Saber" beneath). The history still writes a line for
   each man — "To go out" finds a line by its man, and "Group by: Who" is a line each — so the folding is done HERE,
   where the window groups by item: under a group filing's item, the lines one person wrote in one moment that say the
   same thing of different men become one entry — its words said once, without a name, and the men in `names`.
   A change to ONE man alone stays its own line, naming him (D663 reading 1). It was built as one heading over a line
   for each man; D624's pair in the calendar job's bug check, 8 Oct 26, set the picture beside it. */
function mergeFiled(entries: Entry[]): Entry[] {
  const out: Entry[] = []
  const runs: Array<{ k: string; e: Entry; who: string[]; words: string }> = []
  for (const e of entries) {
    const r = e.row
    const cs = r.grp && r.sub && e.line.rows.length === 1 ? csOf(r.sub) : ''
    if (!cs || !e.text.startsWith(cs + ' · ')) { out.push(e); continue }
    const words = e.text.slice(cs.length + 3)
    const k = `${r.pid ?? e.line.who}|${words}|${e.from}|${e.to}`
    const run = runs.find(x => x.k === k && Math.abs(x.e.t - e.t) <= PAIR_MS)
    if (run) { run.who.push(cs); if (e.fresh) run.e.fresh = true; continue }
    const mine = { ...e }
    runs.push({ k, e: mine, who: [cs], words }); out.push(mine)
  }
  for (const run of runs) {
    if (run.who.length < 2) continue                 // one man alone: his own line, naming him
    run.e.text = run.words
    run.e.names = [...new Set(run.who)].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  }
  return out
}

export type ItemGroup = { key: string; title: string; entries: Entry[]; t: number; seq: number; fresh: boolean; one: boolean }
/* one group per item, the item whose latest change is newest on top; its entries newest first; `one` — changed once */
export function byItem(lines: CLine[], week: boolean, days?: string[]): ItemGroup[] {
  const m = new Map<string, ItemGroup>()
  for (const l of lines) for (const e of entriesOf(l, days)) {
    let g = m.get(e.item.id)
    if (!g) { g = { key: `item:${e.item.id}`, title: '', entries: [], t: 0, seq: 0, fresh: false, one: false }; m.set(e.item.id, g) }
    g.entries.push(e)
  }
  for (const g of m.values()) {
    g.entries.sort((a, b) => b.t - a.t || b.seq - a.seq)
    g.entries = mergeFiled(g.entries)
    const top = g.entries[0]!
    g.title = withDay(top.title, top.date, week)
    g.t = top.t; g.seq = top.seq
    g.fresh = g.entries.some(e => e.fresh)
    g.one = g.entries.length === 1
  }
  return [...m.values()].sort((a, b) => b.t - a.t || b.seq - a.seq)
}
/* Group by Who draws each line item-first too — a move ONCE, under the item he reached (D345 (6)) */
export function whoEntry(l: CLine, week: boolean, days?: string[]): Entry {
  const e = entriesOf(l, days)[0]!
  return { ...e, title: withDay(e.title, e.date, week) }
}

/* ---- THE COUNTS READ THE NET CHANGE ([DRAFT-COUNT-AFTER-UNDO] — his D3461, D3462; D118 and D170: a move counts one, a
   thing put back nothing). The plan: docs/superpowers/plans/2026-12-11-draft-count-after-undo.md, read by a fresh Fable
   first (its F1–F4 taken: docs/superpowers/briefs/2026-12-11-draft-count-plan-fable-read.md). Every list in the changes
   window still shows every line (linesFor — D338 (4)); only the COUNTS — the day's chip, the board's day line, the
   picker's gold dots, the admin's clock number, the OG tag — read the net change:
   1. a step undone now counts nothing, nor do the Undo and Redo lines themselves: over the whole history, oldest first,
      an Undo's line marks the steps it names and a Redo's unmarks them (engine/editlog.ts `rv`, `steps`, `step`);
   2. of the lines left on a day, a place whose first "from" is its last "to" changed nothing — a man moved and dragged
      back, a time typed and typed back — and its lines drop out; only what came after the day's newest publish is netted
      (before it, the issued version is the day's baseline: a man put on, published, then taken off is a change — F2);
   3. what is left pairs into moves as the window's lines do, and is counted in lines.
   What is NEW TO YOU is the same net change worked out over the lines new to you alone, so a change you have seen, then
   put back by someone else, is still new (F3); a change and its Undo, or a move put back, made by someone else and never
   seen in between, leaves nothing new — no "N new", no gold dot (D3462). A line kept before these marks existed (demo
   data only, D56) counts as it always did. */
const EMPTY = (v: string) => (v === '—' ? '' : v || '')
/* the steps undone now */
function undoneSteps(): Set<string> {
  const out = new Set<string>()
  for (const r of ELOG.rows) {
    if (r.rv === 'undo') for (const s of r.steps || []) out.add(s)
    else if (r.rv === 'redo') for (const s of r.steps || []) out.delete(s)
  }
  return out
}
/* a sign-off box's own line on a day of the loaded week, after the day's netting point (ui/oilsign.ts writeSign — "Signed ·
   CUR CK · Ace", "Sign-off cleared · CUR CK"; ui/interactions.ts — "Sign-offs cleared", every box): its day, its box ('' for
   every box) and whether it signs. Any other line, or a box the app does not know, is null — it counts as it always did */
function signLine(r: ELogRow, wkDates: string[], cut: Map<string, number>): { di: number; role: string; signed: boolean } | null {
  if (r.key || r.sect !== 'day' || !r.date || r.end || r.seq <= (cut.get(r.date) ?? 0)) return null
  const di = wkDates.indexOf(r.date)
  if (di < 0) return null
  if (r.lbl === 'Sign-offs cleared') return { di, role: '', signed: false }
  const signed = r.lbl.startsWith('Signed · '), cleared = r.lbl.startsWith('Sign-off cleared · ')
  if (!signed && !cleared) return null
  const rest = r.lbl.slice(signed ? 'Signed · '.length : 'Sign-off cleared · '.length)
  const role = (SIGN_ROLES as any[]).find(x => (signed ? rest.startsWith(x[1] + ' · ') : rest === x[1]))
  return role ? { di, role: role[0], signed } : null
}
/* a publish's own line (state/changelines.ts boundaryLines): the day's issued version starts here */
const isPublishLine = (r: ELogRow) => !r.key && r.sect === 'day' && r.lbl.startsWith('Published — ')
/* the version a publish line issues, and the one a withdrawal line takes back (the same writer: "Published — the
   Original" / "Published — AL1"; "The Original withdrawn" / "AL1 withdrawn") — '' for any other line */
const publishVer = (r: ELogRow) => (isPublishLine(r) ? r.lbl.slice('Published — '.length).toLowerCase() : '')
const withdrawVer = (r: ELogRow) => (!r.key && r.sect === 'day' && /^(The Original|AL\d+) withdrawn$/.test(r.lbl) ? r.lbl.slice(0, -' withdrawn'.length).toLowerCase() : '')
/* a note's public / scheduler-only switch (state/changelines.ts, sched.notePub): "<note> · view-only", public ↔ scheduler-only */
const PUB_VALS = ['public', 'scheduler-only']
const isPubSwitch = (r: ELogRow) => !!r.key && !isPersonKey(r.key) && r.lbl.endsWith(' · view-only') && PUB_VALS.includes(r.from) && PUB_VALS.includes(r.to)
function netRows(dates: string[], undone: Set<string>): ELogRow[] {
  const rows = ELOG.rows.filter(r => dates.some(d => rowTouches(r, d)) && !r.rv && !(r.step && undone.has(r.step)))
  const want = new Set(dates)
  /* THE NETTING POINT: the day's newest publish still standing. A publish taken back by Undo is no cut — the day is not
     published again (chat 345's walk, W2-1; Fable's M1); nor is one withdrawn by the day's Unpublish button (R1 of chat
     346's reads — Opus 1, Fable F1: the Unpublish left the withdrawn publish as the cut, and "a man put on, four
     sign-offs, published, unpublished" read "7 changes" where its Undo reads "1"). Oldest first, per day, a stack of the
     publishes standing: a withdrawal takes off the newest of its own version ("The Original withdrawn" takes "Published —
     the Original"), so a withdrawn amendment puts the cut back on the version before it. A publish and its withdrawal are
     a thing put back (D3461): both lines count nothing (the writer's reading, put to him) */
  const stacks = new Map<string, { ver: string; r: ELogRow }[]>(), spent = new Set<ELogRow>()
  for (const r of ELOG.rows) {
    if (!r.date || !want.has(r.date) || (r.step && undone.has(r.step))) continue
    const ver = publishVer(r)
    if (ver) { stacks.set(r.date, [...(stacks.get(r.date) || []), { ver, r }]); continue }
    const wv = withdrawVer(r)
    if (!wv) continue
    const st = stacks.get(r.date) || []
    for (let i = st.length - 1; i >= 0; i--) if (st[i]!.ver === wv) { spent.add(st[i]!.r); spent.add(r); st.splice(i, 1); break }
  }
  const cut = new Map<string, number>()
  for (const [d, st] of stacks) if (st.length) cut.set(d, st[st.length - 1]!.r.seq)
  const byPlace = new Map<string, ELogRow[]>()
  for (const r of rows) {
    /* (a cancel shares its row's key with the words typed there: it stands as the line of its own it always was) */
    if (!r.key || isCx(r) || r.seq <= (cut.get(r.date || '') ?? 0)) continue
    /* a note's words and its public / scheduler-only switch ride one key (state/changelines.ts, sched.notePub): netted
       together, a real change of words could count nothing — so the switch nets apart (R5 of chat 346's reads) */
    const k = `${r.date}|${r.key}${isPubSwitch(r) ? '|pub' : ''}`
    byPlace.set(k, [...(byPlace.get(k) || []), r])
  }
  /* a place that changed nothing drops out; one that changed is ONE change, from its first "from" to its last "to" (its
     last line standing for it — a man put on, moved off and dragged back on is "put on", once) */
  const swap = new Map<ELogRow, ELogRow | null>()
  for (const rs of byPlace.values()) {
    const first = rs[0]!, last = rs[rs.length - 1]!
    if (EMPTY(elogVal(first, 'from')) === EMPTY(elogVal(last, 'to'))) { rs.forEach(r => swap.set(r, null)); continue }
    if (rs.length < 2) continue
    rs.forEach(r => swap.set(r, null))
    /* …but a place a man LEFT, that another man later CAME INTO, keeps its first line (him off) and its last (the other
       on) as they are: each is half of a move whose other half stands on another place, and pairs with it below — joined
       into one "him → the other" line, both moves fell apart and two moves read "3 changes" (W1-3 of chat 345's walk;
       D118: a move counts one) */
    const leftFirst = !!EMPTY(elogVal(first, 'from')) && !EMPTY(elogVal(first, 'to'))
    const cameLast = !EMPTY(elogVal(last, 'from')) && !!EMPTY(elogVal(last, 'to'))
    if (leftFirst && cameLast) { swap.set(first, first); swap.set(last, last); continue }
    swap.set(last, { ...last, from: first.from })
  }
  /* A SIGN-OFF BOX COUNTS AS IT STANDS NOW (F4 of chat 345's walk — W2-1, W3-1.6; his D3461: a thing put back counts
     nothing). A sign-off's line names no place, so the netting above never reaches it; and the app empties the boxes itself
     — a publish spends them, and a publish's Undo clears them so the day is signed again before it goes out
     (state/sched-commit.ts schedPostRestore, GU5-005) — writing no line. A day's boxes start empty after its newest
     publish (or on a day never published), so each box's lines after that netting point are ONE change while the box is
     signed now (its last "Signed" line standing for it) and none while it is empty: signed and cleared, or cleared by the
     Undo of a publish, is nothing; signed by one man and re-signed by another, one. "Signed now" is what the box SHOWS
     (engine/publish.ts signShown): a sign-off the day's content has since moved out from under reads empty and must be
     signed again, so it counts nothing until the content is put back. Only the loaded week's boxes are read (the
     sign-off record is that week's, the unit in view's — engine/editlog.ts keeps only its lines); a line before the
     netting point counts as it always did. */
  const wkDates = weekDates(CURWEEK)
  const lastSigned = new Map<string, ELogRow>()
  const shown = new Map<number, Record<string, string>>()
  for (const r of rows) {
    const s = signLine(r, wkDates, cut)
    if (!s) continue
    swap.set(r, null)
    if (!s.signed) continue
    let box = shown.get(s.di)
    if (!box) { const b: Record<string, string> = signShown(s.di); shown.set(s.di, b); box = b }
    if (box[s.role]) lastSigned.set(`${s.di}|${s.role}`, r)
  }
  for (const r of lastSigned.values()) swap.set(r, r)
  for (const r of rows) if (spent.has(r)) swap.set(r, null)   // a publish withdrawn, and its withdrawal: nothing (above)
  if (!swap.size) return rows
  const out: ELogRow[] = []
  for (const r of rows) { const s = swap.has(r) ? swap.get(r) : r; if (s) out.push(s) }
  return out
}
/* the net lines on `dates` — every one, whoever made them (the plain count no heading shows any more — D3501; kept for
   the readers and the tests that still hold D3461's netting by it) */
function netAll(dates: string[], isNew: IsNew, undone = undoneSteps()): CLine[] {
  return linesOf(netRows(dates, undone), isNew)
}

/* ---- "N NEW" — WHAT YOU LAST KNEW AGAINST WHAT STANDS NOW, PLACE BY PLACE ([DRAFT-COUNT-HANDOVER]; the design, a fresh
   Fable's: docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md §3). His rulings as they stand:
   · a change you had seen, put back by someone else, by Undo or by hand, is "1 new", and so is your own change put back or
     changed further; a change and its put-back you never saw, or a put-back you make yourself, is nothing (D3466, D3462,
     D3461, D3954); a place someone changed that you then set yourself is settled, and wears no tag; the place their change
     left still counts (D4569);
   · one changed input counts once (D3956);
   · NO SIGN-OFF COUNTS (D4192): signed, cleared by hand or by a change to the schedule, signed again by another;
   · PUBLISHING ADDS NOTHING (D4296): the Original or an amendment, whoever puts it out, nor its Undo and Redo;
   · AN INPUTS CALENDAR NOTE, AN INPUT'S DOCUMENTS, ITS LATE MARK AND A DAY TITLE ADD NOTHING (D4296), nor their Undo and
     Redo. Your own document or LATE mark still shows you knew the input was there, so someone else deleting it later is
     new (D3954): those two are read with the rest and left out of the answer alone;
   · AN ITEM SOMEONE ELSE ADDED STAYS "1 NEW" UNTIL YOU MARK IT SEEN, whatever you change on it yourself, an input as a row
     (D4571) — deleting it and pressing Undo included;
   · NOR DOES A CHANGE NO SCHEDULE SHOWS (D4195, his answer 5 of 25 Dec 26): NEVER_NEW, below, names the kinds. Every other
     kind counts;
   · A WITHDRAWAL THAT STANDS COUNTS 1 (D4292): issueNews, below.

   ONE PASS over the history, oldest first. Every line changes one or more PLACES — a cell (its `key`), a keyless line's
   own place (`pl`: a row added or removed, a cancel, a hidden warning, an input, one of its details, its whole membership),
   a Blue/Red answer; a line that names none is its own place, and a signing, a publish, a withdrawal or a calendar note is
   none. Input details have no date of their own until counted.
   A CHANGE IS KEPT ONCE, with the line that made it and each Undo's and Redo's of it (`Op`), and asked the same question
   twice: DOES IT STAND NOW, and DID IT STAND AFTER THE LAST OF ITS LINES THAT IS YOURS OR THAT YOU MARKED (with none, no)?
   So one that stands undone is as if never written, and an Undo teaches you nothing (D4571, D4567, D4133), one you had seen
   and he undid is told (D3466), and one he undid and did again unseen is one change with three lines (D4150) — no line carries
   a mark that a later step must look for. Then, per place:
     · WHAT YOU KNEW is where the last change that stood for you left it (with none, where it stood before the first line
       kept); NOW is what the day itself has there (`onDay`);
     · the place is new exactly when the two differ and someone else's change is behind it.
   ONE MORE for a row, or an input on a day, that has gone and that you had never marked: it is news if it was there when you did
   anything on it and it was not you who took it away, for you knew of it (D3954: `met`). While it is there your own edits do
   not touch its "1 new" (D4571): only a mark does.
   AN INPUT IS TWO PLACES: that it was filed, read as a row is; and that it stands on a day, which every line about it writes.
   So your own save settles the day he moved it to, not its filing, and your Undo of that save unsettles the day (D4569, D4571).
   Your known state runs straight across a publish: no publish cut here.

   THEN THE UNITS, counted as a published day's "N pending" counts them: a man off one place and on another of the same
   day is ONE move (D109 — any pair, no adjacency or time test: A → B → C is one; a swap is two replacements); a
   replacement in one seat is one (D113); ONE INPUT IS ONE (D3956 — its own details, its filing and its filing-with-its-
   people, however many lines; compare membership as a whole, then count people added or removed under D736); the rows of one
   structural line are one; every other place is one. A row or an input that is gone takes what was changed on it with it.

   THE LINES BEHIND THE NUMBER (`news`; D4296, D4130, his answer 4 of 25 Dec 26): for each place that counts, the lines
   you have not seen of each change that stands now and not for you, or for you and not now, past the last that does both; and
   the same for the cells a new row covers — a new item of five entries is 1 and lists its five. The rest are never NEW: a
   change put back unseen, one your own later change settled (D4569), what was typed on a thing that has since gone (its
   removal is the news), and the Undo of a change that wrote no line. The window still lists every line (D3501, D3958 —
   linesFor). */
/* the kinds that are never news by themselves — a day title writes a line only when old ones are cleared (`clearedClutter`).
   The second row: what no schedule shows (D4195, his answer 5 of 25 Dec 26 — a grade read "1 new" on a day it changed
   nothing of): the balances and grades, their lock and list, a bid never approved, OIL given by hand, a tick no day prints
   or checks, a plan merely created. engine/histclass.ts says which line is which */
const NEVER_NEW: ReadonlySet<HistKind> = new Set<HistKind>([
  'signOff', 'issue', 'calendarNote', 'clearedClutter', 'inputDocuments', 'lateMark',
  'leaveFigure', 'leaveSetup', 'bidOrAward', 'otherTick', 'planCreated',
])
const isQuiet = (r: ELogRow) => NEVER_NEW.has(histKind(r))
/* WHICH ISSUE YOU LAST SAW, AND WHETHER SOMEONE TOOK IT BACK (D4292, D4202). One pass, oldest first: each day's issues
   standing, in order — put out by a publish, its Redo or a withdrawal undone; taken back by a withdrawal, its Redo or a
   publish undone. The issue you last saw is the newest you put out yourself or marked seen WHILE IT WAS OUT: a press marks
   every line its list shows, so one pressed after the withdrawal has marked that line too, and leaves you with whatever
   stood then. It counts 1 while it is not out — two taken back together are one, and one you missed is none.
   Returned by day: the line that took it back, the one the window marks NEW */
function issueNews(isNew: IsNew): Map<string, ELogRow> {
  type Issues = { out: string[]; known: Set<string>; last: string; by?: ELogRow }
  const days = new Map<string, Issues>()
  const acts = new Map<string, { date: string; ver: string; on: boolean }[]>()
  const act = (date: string, ver: string, on: boolean, r: ELogRow) => {
    let d = days.get(date)
    if (!d) { d = { out: [], known: new Set(), last: '' }; days.set(date, d) }
    if (d.out.includes(ver) === on) return
    const known = !isNew(r)
    if (on) {
      d.out.push(ver)
      if (known) { d.known.add(ver); d.last = ver }
      return
    }
    d.out = d.out.filter(v => v !== ver)
    if (ver === d.last) d.by = r
    if (known) { d.known.delete(ver); d.last = d.out.filter(v => d.known.has(v)).at(-1) || '' }
  }
  for (const r of ELOG.rows) {
    if (r.rv) {
      const redo = r.rv === 'redo'
      for (const s of r.steps || []) {
        const of = acts.get(s) || []
        for (const a of redo ? of : of.slice().reverse()) if (rowTouches(r, a.date)) act(a.date, a.ver, a.on === redo, r)
      }
      continue
    }
    const put = publishVer(r), ver = put || withdrawVer(r)
    if (!ver || !r.date) continue
    act(r.date, ver, !!put, r)
    if (r.step) acts.set(r.step, [...(acts.get(r.step) || []), { date: r.date, ver, on: !!put }])
  }
  const taken = new Map<string, ELogRow>()
  for (const [date, d] of days) if (d.last && d.by && !d.out.includes(d.last)) taken.set(date, d.by)
  return taken
}
type Place = {
  id: string
  kind: 'key' | 'pl' | 'role' | 'line'
  date: string | null      // an input detail has no date until it is counted
  input?: string           // the presence place shared by this input's details
  quiet?: boolean          // its documents or LATE mark: read for what they prove, never counted (D4296)
  warningKey?: string
  warningRow?: string      // only when a single row owns the warning
  field?: string
  key: string              // the cell's stored key / the `pl` place
  first: string            // where it stood before the first line kept
  thing: string            // of a row, or an input on a day: what `there` and `met` know it by; '' of anything else
  cur: string
  ops: Op[]
  last?: ELogRow           // the last line that changed it: of a row, or an input on a day, what put it there or took it away
}
/* one change of one place, kept by its step. `lines` — the line that wrote it, then each Undo's and Redo's of it, in turn: so it
   stands while there is an odd number of them; and what you know of it is how it stood after the last of them that is yours or
   that you marked (with none, that it was never made) */
type Op = { place: Place; from: string; to: string; lines: { row: ELogRow; known: boolean }[] }
const stands = (op: Op) => op.lines.length % 2 === 1
const seenLines = (op: Op) => { let n = op.lines.length; while (n && !op.lines[n - 1]!.known) n--; return n }
const stoodForYou = (op: Op) => seenLines(op) % 2 === 1
/* `rows` — the lines behind it; `gone` — on a row that has gone, whose removal alone is news; `filedFor` — on an input there
   or gone: who it named before anyone was put in or taken out (absent, everyone in it) */
type NewPlace = { p: Place; from: string; to: string; rows: ELogRow[]; coveredByRow?: boolean; gone?: boolean; filedFor?: Set<string> }
// A11 (D3466): replacing the entire day need not write any of its individual cells.
// Legacy positional rows have no durable identity after a reorder. Only resolve anchored rows.
function liveCell(p: Place): string {
  if (isRowKey(p.key) && !rowIdsOfKey(p.key).length) return p.cur
  const key = posKey(p.key, DAYS)
  if (!key) return ''
  if (isPersonKey(key)) return String(slotVal(key) || '')
  if (p.field === 'pub') return notePub(key) ? 'public' : 'scheduler-only'
  const [prefix, path] = key.split(':')
  const [di, gi, fi, ai] = (path || '').split('.').map(Number)
  const wave = DAYS[di!]?.waves?.[gi!], line = wave?.formations?.[fi!]
  if (prefix === 'st') return storesText(line?.aircraft?.[ai!]?.opts)
  if (prefix === 'it') {
    // Joined as the history joined them, " / " or, where that would tell nothing, ", " (publish.ts markInTimes).
    const lines = wave?.intimes || [], comma = lines.join(', ')
    return p.cur === comma ? comma : lines.join(' / ')
  }
  if (prefix === 'tr') return (wave?.traffic || []).join(' · ')
  if (prefix === 'wl' && wave) return p.field === 'wave' ? waveValue(wave) : labelToTitle(wave)
  if (prefix === 'ar') return line?.area || ''
  if (prefix === 'at') return line?.atime || ''
  if (prefix === 'fr' && p.field) {
    const row = txtRef(key)?.o
    if (!row) return ''
    if (p.field === 'role') return row.role || (row.spare ? 'SPARE' : 'MAIN')
    if (p.field === 'fly') return row.fly ? 'Flies' : 'Standing by'
  }
  return txtGet(key)
}

// A3, A12, A14 (D3466): only the owning rows of this detail on this date can take it with them.
function owners(p: Place): string[] {
  if (p.kind === 'role') return [p.key]
  if (p.kind === 'key') return rowIdsOfKey(p.key)
  if (p.kind !== 'pl') return []
  if (p.key.startsWith('note:')) return [p.key.slice(5)]
  if (p.warningRow) return [p.warningRow]
  if (p.key.startsWith('cx:')) return rowIdsOfKey(p.key.slice(3))
  if (p.key.startsWith('row:')) return p.key.slice(4).split('.').slice(0, -1)
  return []
}

/* THE CHANGES THAT LEFT A PLACE AS THE DAY HAS IT: the last one that left it so, the one that left it as that one found it, and so
   on back. One not on that way was made on another plan of the day, or on what a saved plan has since replaced: an item she
   deleted on Plan B stands on Plan A as if she never had, as it does after an Undo. (A day that stands as no line left it, an
   older saved plan loaded, keeps them all) */
function changesTo(p: Place, now: string): Op[] {
  let was = now
  const ops = p.ops.slice().reverse().filter(op => {
    if (!stands(op)) return true
    if (op.to !== was) return false
    was = op.from
    return true
  }).reverse()
  return now === p.first || ops.some(stands) ? ops : p.ops
}

function spanContains(value: string, day: string): boolean {
  try {
    const span = JSON.parse(value)
    return typeof span?.date === 'string' && rowTouches({ date: span.date, end: span.end }, day)
  } catch { return false }
}

function newPlaces(isNew: IsNew): NewPlace[] {
  const wk = weekDates(CURWEEK)
  const places = new Map<string, Place>()
  const byStep = new Map<string, Op[]>()
  /* a row, or an input on a day: whether it is there, as the history plays; and those you knew of, marked or not: there when a
     line about it, or about anything on it, was yours or one you marked, and not taken away by such a line since */
  const there = new Map<string, boolean>(), met = new Set<string>()
  const at = (id: string, kind: Place['kind'], date: string | null, key: string, first = '', input?: string): Place => {
    let p = places.get(id)
    if (!p) {
      p = { id, kind, date, key, first, input, thing: '', cur: first, ops: [] }
      p.thing = rowId(p) ? date + '|row:' + rowId(p) : date && isInput(p) ? id : ''
      places.set(id, p)
    }
    return p
  }
  const parents = (p: Place) => owners(p).map(id => p.date + '|row:' + id)
  const offProgramme = (input: string) => places.get(input + ':filed')?.cur === 'r'
  /* is the input on this day: by what moved it there or away, else by the dates a line of it has */
  const inputOn = (input: string, day: string, { date, end, days }: ELogRow) =>
    !offProgramme(input) && (there.get(day + '|' + input) ?? rowTouches({ date, end, days }, day))
  /* one line plays one change: its own, or, as an Undo's or a Redo's, one made before it */
  const play = (op: Op, row: ELogRow, known: boolean) => {
    const p = op.place, id = p.thing
    op.lines.push({ row, known })
    // (A line that changed nothing there, an input's own day, puts nothing back when it is undone.)
    if (op.from !== op.to || op.lines.length === 1) {
      p.cur = stands(op) ? op.to : op.from
      if (id) there.set(id, !!p.cur)
    }
    if (op.from !== op.to) p.last = row
    if (!known) return
    if (id) { if (p.cur) met.add(id); else if (op.from !== op.to) met.delete(id) }
    for (const x of parents(p)) if (there.get(x) ?? true) met.add(x)
  }
  for (const r of ELOG.rows) {
    const dates = wk.filter(d => rowTouches(r, d))
    // C2: the input can leave even this week, change there, then return.
    // An input filed or deleted is read whatever its day, for the same reason: you may have moved it here yourself (D4571).
    const input = inputDetail(r) ?? (r.iid && r.pl === 'inp:' + r.iid ? r.pl : undefined)
    if (!dates.length && !input && !r.rv) continue
    const known = !isNew(r)
    /* AN UNDO'S OR A REDO'S LINE: its steps' changes played back, or forward again, as this line's own */
    if (r.rv) {
      const un = r.rv === 'undo'
      for (const s of r.steps || []) {
        // A1 (D3466): each run of neighbouring days has its own reversal and seen state.
        const ops = byStep.get(s) || []
        for (const op of un ? ops.slice().reverse() : ops) {
          // Replay a shared detail once, on the run the input returns to.
          const own = op.lines[0]!.row, date = op.place.date ?? (un ? own.wdate ?? own.date : own.date)
          if (date && rowTouches(r, date) && un === stands(op)) play(op, r, known)
        }
      }
      continue
    }
    const quiet = isQuiet(r)
    if (quiet && !input) continue
    const ops: Op[] = []
    /* a plain change of one place, from where the line says it stood */
    const set = (p: Place, to: string, from: string) => {
      const op: Op = { place: p, from, to, lines: [] }
      p.ops.push(op); ops.push(op)
      play(op, r, known)
    }
    if (r.key && !r.pl?.startsWith('note:') && !isCx(r)) {
      // A5 (D3466): the published mark is shared, but each field has its own before and after.
      const field = isPubSwitch(r) ? 'pub' : r.pl
      const from = r.pv?.[0] ?? EMPTY(r.from)
      const cell = at(`${r.date}|${r.key}|${field || ''}`, 'key', r.date, r.key, from)
      cell.field = field
      set(cell, r.pv?.[1] ?? EMPTY(r.to), from)
    } else if (r.pl) {
      const from = r.pv?.[0] ?? EMPTY(r.from), to = r.pv?.[1] ?? EMPTY(r.to)
      if (input) {
        const detail = at(r.pl, 'pl', null, r.pl, from, input)
        detail.quiet = quiet
        set(detail, to, from)
      }
      for (const date of dates) {
        const write = (key: string, a: string, b: string) => {
          // The same mute key still pairs with a flag-again line kept without a row id.
          const warning = readHidePlace(key)
          const id = warning ? 'hide:' + warning.key : key
          const place = at(date + '|' + id, 'pl', date, id, a)
          if (warning) { place.warningKey = warning.key; place.warningRow = warning.owner }
          set(place, b, a)
        }
        if (!input) for (const pl of r.pl.startsWith('row:') ? r.pl.split('|') : [r.pl]) write(pl, from, to)
        else {
          // A22 (D3466, D3956): entering or leaving a day changes presence there, just like filing or deletion; so does being
          // taken off the programme, and one taken off is on no day, whatever its dates. EVERY line about it writes the day,
          // one it stays on too: a save of your own settles where it stands (D4569), and your Undo of that save unsettles it.
          const on = (s: { date: string | null; end?: string }) => rowTouches(s, date) ? '1' : ''
          const now = on({ date: r.date, end: r.end })
          if (r.pl === input + ':filed') write(input, from === 'r' ? '' : now, to === 'r' ? '' : now)
          // (In a save that moved it, the line that says so writes the day. The save's other lines, some of them kept before
          // that one, already carry its new dates and would write the day as if it had always been there: D4580.)
          else if (offProgramme(input) || (r.wdate && r.pl !== input + ':dates' && r.pl !== input)) continue
          else if (r.pl === input) write(input, from, to)
          else write(input, r.pl === input + ':dates' && r.wdate ? on({ date: r.wdate, end: r.wend }) : now, now)
        }
      }
    } else if (r.fld === 'mission-role' && r.sub) {
      const from = EMPTY(r.from)
      set(at(`role|${r.date}|${r.sub}`, 'role', r.date, r.sub, from), EMPTY(r.to), from)
    } else {
      /* a line with no place is its own: there once kept, gone again only when its step is undone */
      for (const date of dates) set(at(`l|${date}|${r.seq}`, 'line', date, String(r.seq)), '1', '')
    }
    if (r.step && ops.length) byStep.set(r.step, [...(byStep.get(r.step) || []), ...ops])
  }
  // A21d (D3461): a new row already accounts for its cells. A removed row takes its details with it.
  // A14 (D170): a removal that names a still-live row cannot erase that row's actual changes.
  const row = new Map<string, 'new' | 'gone'>()
  const liveRows = new Map<string, Set<string>>()
  const present = (date: string, rid: string) => {
    if (!liveRows.has(date)) {
      const d = DAYS[wk.indexOf(date)]
      liveRows.set(date, new Set(d ? [...rowsOf(d), ...(d.notes || [])].map(r => r?.rid) : []))
    }
    return liveRows.get(date)!.has(rid)
  }
  /* what stands at a place on the day itself; where the day does not say, what the history left there. A row the history has
     there and the day has not is gone only on a day with several plans, where it stands on another of them */
  const onDay = (p: Place): string => {
    if (p.kind === 'key') return liveCell(p)
    if (p.kind !== 'pl' || !p.date) return p.cur
    const di = wk.indexOf(p.date), rid = rowId(p)
    if (rid) return present(p.date, rid) ? '1' : dayDrafts(di).length ? '' : p.cur
    if (p.key.startsWith('note:')) return DAYS[di]?.notes?.find((x: { rid: string }) => x.rid === p.key.slice(5))?.t || ''
    const key = p.key.startsWith('cx:') && posKey(p.key.slice(3), DAYS), o = key && txtRef(key)?.o
    return !o ? p.cur : o.cx ? 'cx:' + String(o.cxr || '').trim() : ''
  }
  const out: NewPlace[] = []
  for (const p of places.values()) {
    const id = p.thing
    if (p.quiet || (!rowId(p) && !p.ops.some(op => seenLines(op) < op.lines.length))) continue
    const to = onDay(p)
    // (A day's edits are thrown away without a line, on a day with one plan as with several: D4580.)
    const ops = p.date ? changesTo(p, to) : p.ops
    // (a row that came with one new to you was no more known to you than that one)
    let from = ops.filter(stoodForYou).at(-1)?.to ?? (rowId(p) && parents(p).some(x => row.get(x) === 'new') ? '' : p.first)
    // Its news: past the last change that stands both now and for you, each that stands in one of the two alone.
    // (One that changed nothing, a day an input stayed on, is no news.)
    const both = ops.map(op => stands(op) && stoodForYou(op)).lastIndexOf(true)
    let rows = ops.slice(both + 1).filter(op => stands(op) !== stoodForYou(op) && op.from !== op.to)
      .flatMap(op => op.lines.slice(seenLines(op)).map(l => l.row))
    // A25 (D3954): gone, never marked, yet you knew of it: its removal is news. While it is there it stays the one new thing it
    // was, whatever you do on it yourself (D4571).
    if (id && !to && !p.cur && !from && met.has(id)) { from = '1'; rows = [p.last!] }
    if (rowId(p) && !(to && from)) row.set(id, to ? 'new' : 'gone')
    if (!rows.length || from === to) continue
    // A mute survives a change of rows only while the warning itself survives.
    if (p.warningKey) {
      const warnings = workingWarn().byDay[wk.indexOf(p.date!)]?.warns || []
      const matches = warnings.filter((w: unknown) => hideKey(w) === p.warningKey)
      if (!matches.length) continue
      if (p.warningRow !== warningOwner(matches)) p.warningRow = undefined
    }
    if (p.input) {
      // C2 (D3466, D3956): compare once, count on the days still covered. With
      // no entry or exit on a day, the original detail's span still applies.
      for (const date of wk) {
        // An arrival or departure belongs only to presence. A changed span also
        // changes what is printed on each day common to the two spans.
        if (p.key === p.input + ':dates' && !(spanContains(from, date) && spanContains(to, date))) continue
        if (inputOn(p.input, date, p.ops[0]!.lines[0]!.row)) out.push({ p: { ...p, date }, from, to, rows })
      }
    } else out.push({ p, from, to, rows })
  }
  // A21d, A26 (D172): even when a new row covers a puck in the count, the puck keeps its own tag.
  // B3, C4: a wave can take the formation with its answer, or a parent its row with a warning.
  for (const x of out) {
    const ups = parents(x.p), rowless = x.p.kind === 'role' && !!x.p.date && !present(x.p.date, x.p.key)
    x.gone = rowless || ups.some(id => row.get(id) === 'gone')
    x.coveredByRow = rowless || ups.some(id => row.has(id))
    const people = isInput(x.p) && places.get(x.p.key + ':people')
    if (people) x.filedFor = new Set(idList(people.first))
  }
  return out
}
const placeOn = (x: NewPlace, d: string) => x.p.date === d
/* the row a place added or removed; '' of any other place */
const rowId = (p: Place) => p.kind === 'pl' && p.key.startsWith('row:') ? p.key.slice(4).split('.').at(-1)! : ''
/* an input itself, there or gone — not one of its details */
const isInput = (p: Place) => p.kind === 'pl' && /^inp:[^:]+$/.test(p.key)
/* a membership as its line keeps it; none for an older or incomplete one */
function idList(value: string): string[] {
  try {
    const ids: unknown = JSON.parse(value)
    if (Array.isArray(ids) && ids.every(id => typeof id === 'string')) return ids
  } catch { /* an older line */ }
  return []
}

// A8 (D736): compare the two memberships, however many adds, removals and replacements came between.
function membership(x: Pick<NewPlace, 'p' | 'from' | 'to'>) {
  // Earlier histories kept one person's presence per place. Convert it here
  // so the count and the puck tag both read one membership difference.
  const match = /^inp:[^:]+:(?:people|p:(.+))$/.exec(x.p.key)
  if (!match) return null
  const read = (value: string): string[] => match[1] ? (value ? [match[1]] : []) : idList(value)
  const a = read(x.from), b = read(x.to)
  const before = new Set(a), after = new Set(b)
  return { off: a.filter(id => !after.has(id)), on: b.filter(id => !before.has(id)), sole: a.length === 1 && b.length === 1 }
}

// A7, A9 (D109, D113): first compare the people at each place, then pair moves across places.
// Only unmatched departures and arrivals at a single seat count together as a replacement.
function unitsOf(set: NewPlace[]): number {
  const places = new Map<string, { date: string | null; list: boolean; before: string[]; after: string[] }>()
  const inputs = new Set<string>(), lines = new Set<string>(), members = new Set<string>()
  const filed = new Set(set.filter(x => isInput(x.p)).map(x => x.p.key))
  const people = (p: Place, key: string, list: boolean, before: string[], after: string[]) => {
    const id = p.date + '|' + key
    const group = places.get(id) || { date: p.date, list, before: [], after: [] }
    group.before.push(...before.filter(Boolean))
    group.after.push(...after.filter(Boolean))
    places.set(id, group)
  }
  let n = 0
  for (const x of set) {
    const p = x.p
    if (p.kind === 'key' && isPersonKey(p.key)) {
      const key = personPlace(p.key)
      people(p, key, isList(key), [x.from], [x.to])
    } else if (p.kind === 'pl' && p.key.startsWith('inp:')) {
      const input = p.input ?? p.key
      const change = membership(x)
      if (!filed.has(input) && change) {
        // One line of a multi-day input counts once on the week's clock.
        if (members.has(p.key)) continue
        members.add(p.key)
        if (change.sole) inputs.add(input)
        else people(p, input, true, change.off, change.on)
      } else inputs.add(input)
    } else if (p.kind === 'line') lines.add(p.key)
    else if (p.kind === 'pl' && p.key.startsWith('row:')) lines.add(String(x.rows.at(-1)!.seq))
    else n++
  }
  const moves = new Map<string, { off: string[]; on: string[] }>()
  for (const [place, group] of places) {
    const remaining = group.after.slice()
    const left = group.before.filter(person => {
      const i = remaining.indexOf(person)
      if (i < 0) return true
      remaining.splice(i, 1)
      return false
    })
    if (!left.length && !remaining.length) n++ // same crowd in a different order
    for (const side of ['off', 'on'] as const) {
      for (const id of side === 'off' ? left : remaining) {
        const key = group.date + '|' + id
        const pair = moves.get(key) || { off: [], on: [] }
        pair[side].push(place)
        moves.set(key, pair)
      }
    }
  }
  const seats = new Set<string>()
  for (const { off, on } of moves.values()) {
    const pairs = Math.min(off.length, on.length)
    n += pairs
    for (const place of [...off.slice(pairs), ...on.slice(pairs)]) {
      if (places.get(place)?.list) n++
      else seats.add(place)
    }
  }
  return n + seats.size + inputs.size + lines.size
}
type Fresh = { byDay: Record<string, number>; news: Map<string, Set<ELogRow>>; week: number; og: Map<string, { date: string; person: string }> }
function freshOf(isNew: IsNew): Fresh {
  const wk = weekDates(CURWEEK), np = newPlaces(isNew), taken = issueNews(isNew)
  const counted = np.filter(x => !x.coveredByRow)
  const news: Fresh['news'] = new Map(wk.map(d => [d, new Set(taken.has(d) ? [taken.get(d)!] : [])]))
  for (const x of np) if (!x.gone) for (const r of x.rows) news.get(x.p.date!)?.add(r)
  const byDay: Record<string, number> = {}
  for (const d of wk) byDay[d] = unitsOf(counted.filter(x => placeOn(x, d))) + (taken.has(d) ? 1 : 0)
  // A11, A26 (D172, D4569): the tag follows the new person onto the actual cell on today's row.
  const og: Fresh['og'] = new Map()
  for (const { p, to, from, filedFor } of np) {
    const date = p.date
    if (!date || !to) continue
    if (p.kind === 'key' && isPersonKey(p.key) && p.cur === to) og.set(p.key, { date, person: to })
    if (p.kind !== 'pl') continue
    const change = membership({ p, from, to })
    if (!change && !isInput(p)) continue
    const iid = (p.input ?? p.key).slice(4)
    const di = wk.indexOf(date)
    const ri = DAYS[di]?.ground?.findIndex((row: { src?: string; kept?: boolean }) => !row.kept && row.src === iid) ?? -1
    if (ri < 0) continue
    // (someone you put in yourself on an input still new to you wears none — D4569)
    const added = change ? new Set(change.on) : filedFor
    for (const { key, id } of rowPlaces(`g:${di}.${ri}`)) {
      if (!added || added.has(id)) og.set(ridKey(key, DAYS), { date, person: id })
    }
  }
  return { byDay, news, week: unitsOf(counted) + wk.filter(d => taken.has(d)).length, og }
}

/* per calendar day of the loaded week: { fresh: new to you — the units above; all: every change, in net LINES } */
export function dayCounts(isNew?: IsNew): Record<string, { fresh: number; all: number }> {
  const out: Record<string, { fresh: number; all: number }> = {}
  const undone = undoneSteps(), f = isNew ? freshOf(isNew) : freshMemo(), nw = isNew || ((r: ELogRow) => isNewToMe(r))
  for (const d of weekDates(CURWEEK)) out[d] = { fresh: f.byDay[d] || 0, all: netAll([d], nw, undone).length }
  return out
}
/* WHAT THE MEMOS STAND ON (newsKey): the history (its next number and its length — a sweep shortens it), the seen record,
   the loaded week and who is looking. THE PLAIN COUNT (chgDayCounts' `all`, which no heading draws — D3501) adds the
   sign-off boxes AS SHOWN on the loaded week's days: its netting still reads them — signShown — and they empty with no line
   written: a publish's Undo, schedPostRestore, R10 of chat 346's reads; and a box whose day's content moved out from under
   it, such as a ground row reordered with ▲/▼, which writes no line and leaves the stored box as it was — N2 of chat 351's
   fix read. "N new" reads no box (D4192), so no heading pays for that look.
   THE BOXES AS SHOWN ARE WORKED OUT ONCE PER CHANGE OF THE STORE, not on every read of the key (S5 of chat 352's fix
   read — a fresh Opus reader's F5): each look reads signShown → the content binding (publish.ts currentBind: digest,
   pending comparison, OIL evidence) for all seven days, and the key is read by every day heading's chip — each in its
   own day's read pass, which shares nothing with the next day's — and by the top bar's icon outside any pass; with a
   week signed that was about 45% of a week's paint. The look is kept until the store's version moves (state/store.ts —
   every change of the scheduler's store ends in a notify, the edits that write no line too: an engine edit's markEdit
   asks HOOKS.renderStatus, which notifies, so a ground row's ▲/▼ moves it), or the history's place, the loaded week, the
   stored boxes and their bindings, or the day objects (a preview's snapshot swap, publish.ts withDaySnap, puts another
   object in DAYS); and it is never kept while a command is in flight — its notify is held to its end
   (command/commit.ts deferEffect), so the version has not moved yet, and a refused one is rolled back with no notify. */
/* WHAT IS NEW TO YOU, ONE PASS A WEEK BEHIND ONE MEMO ([DRAFT-COUNT-HANDOVER], the count — the design's §6): the day
   headings' "N new", the ⓘ panel's, the changes window's gold dots, the admin's clock number and the OG tag's places all
   read this one answer, so no two of them can disagree. The plain count of changes (`all`) is no longer drawn on any
   heading (D3501): it is worked out only when something asks for it. */
/* (`last` — the newest line itself: the answer holds lines, and a history read back from the store holds new ones under the
   same numbers) */
let FRESH: { k: string; warnings?: unknown; last?: ELogRow; v: Fresh | null } = { k: '', v: null }
function freshMemo(): Fresh {
  const k = getVersion() + '|' + newsKey()
  const warnings = workingWarn(), last = ELOG.rows.at(-1)
  if (FRESH.k !== k || FRESH.warnings !== warnings || FRESH.last !== last || !FRESH.v) FRESH = { k, warnings, last, v: freshOf(r => isNewToMe(r)) }
  return FRESH.v!
}
/* the day's "N new" — the one number the heading (ui/html.ts dayStatParts) and the ⓘ Day details panel (dayInfoHTML) show */
export function chgDayNew(di: number): number {
  const d = weekDates(CURWEEK)[+di]
  return (d && freshMemo().byDay[d]) || 0
}
/* …and per calendar day of the loaded week, for the changes window's day picker (its gold dots) */
export function dayFresh(): Record<string, number> { return freshMemo().byDay }
let MEMO = { k: '', v: {} as Record<string, number> }
/* the STORED boxes, read on every look — each role's name and the binding object it signed (setSign writes a fresh one,
   signClear and stripSign take it away), so an engine call that empties a stored box with no notify of its own
   (publish.ts signClear — its callers wrap it in a command that notifies at its end, but it can be called bare) still
   moves the key. Compared by value and by object, never as a JSON string: the bindings carry the pending comparison, and
   a week's run to some 80,000 characters */
const storedBoxes = (n: number): unknown[] => {
  const s: any = SCHED.sign || {}, b: any = SCHED.signBind || {}, out: unknown[] = [s, b]
  for (let di = 0; di < n; di++) { const g = s[di], x = b[di]; out.push(g, x); for (const r of SIGN_ROLES as any[]) out.push(g && g[r[0]], x && x[r[0]]) }
  return out
}
const sameAll = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((x, i) => x === b[i])
let SHOWN = { ver: -1, next: -1, len: -1, wk: '' as unknown, st: [] as unknown[], days: [] as unknown[], v: '' }
const shownBoxes = (): string => {
  const days = weekDates(CURWEEK), ver = getVersion(), busy = isCommitting(), st = storedBoxes(days.length)
  if (!busy && SHOWN.ver === ver && SHOWN.next === ELOG.next && SHOWN.len === ELOG.rows.length && SHOWN.wk === CURWEEK
    && sameAll(SHOWN.st, st) && sameAll(SHOWN.days, DAYS)) return SHOWN.v
  const v = days.map((_, di) => { const b: Record<string, string> = signShown(di); return (SIGN_ROLES as any[]).map(r => b[r[0]] || '').join(',') }).join('|')
  if (!busy) SHOWN = { ver, next: ELOG.next, len: ELOG.rows.length, wk: CURWEEK, st, days: DAYS.slice(), v }
  return v
}
const newsKey = () => `${ELOG.next}|${ELOG.rows.length}|${SEEN_VER}|${CURWEEK}|${me() || ''}`
export function chgDayCounts(di: number): { fresh: number; all: number } {
  const k = newsKey() + '|' + shownBoxes()
  if (MEMO.k !== k) {
    const v: Record<string, number> = {}, undone = undoneSteps()
    for (const d of weekDates(CURWEEK)) v[d] = netAll([d], r => isNewToMe(r), undone).length
    MEMO = { k, v }
  }
  const d = weekDates(CURWEEK)[+di]
  return { fresh: chgDayNew(di), all: (d && MEMO.v[d]) || 0 }
}
/* does the day hold any line of the history at all, whatever its net count — so a heading whose count went back to
   nothing (a change and its Undo) keeps the count's room and nothing under it moves ([DRAFT-COUNT-AFTER-UNDO]: on his
   iPhone the chip sits on a line of its own, and losing it moved the board under the person's finger at an Undo — the
   board's own test, e2e/board-undo-land.spec.ts, D672). Before the net count, a day with lines always showed one. */
let LINES = { k: '', v: new Set<string>() }
export function chgDayHasLines(di: number): boolean {
  const k = newsKey()
  if (LINES.k !== k) {
    const v = new Set<string>(), days = weekDates(CURWEEK)
    const live = elogInputDays(days)
    for (const r of ELOG.rows) {
      for (const d of days) if (rowTouches(r, d)) v.add(d)
      const input = inputDetail(r)
      if (input) for (const d of live.get(input) || []) v.add(d)
    }
    LINES = { k, v }
  }
  const d = weekDates(CURWEEK)[+di]
  return !!d && LINES.v.has(d)
}

/* the admin's icon: what is new to you across the loaded week, a place once. Read on every render of the top bar, so the
   everyday reading (who is looking now) is kept with the chips' counts (Fable's final read, F6); a test's own reading
   is worked out fresh. */
export function weekNew(isNew?: IsNew): number {
  return (isNew ? freshOf(isNew) : freshMemo()).week
}
/* the rows of the loaded week, for the window's "Mark all as seen" and the chip's memo */
export const weekRows = () => elogWeekRows(CURWEEK)

/* ---- THE OG TAG'S PLACES ([DRAFT-PENDING] — the owner's D172; Astra DP-11) ----
   The positional keys of the pucks, on the loaded week's days NOT yet published, whose place holds a change new to the
   person looking: a man put on a place (or moved onto it); a man taken off leaves no puck and no tag (the chip and the
   window carry that). Built once per change of anything it reads, then a set lookup per puck — alAttr is the hot paint
   path.
   The set holds the history's own ROW-ANCHORED keys (the rid form every line is stored in), and each puck's place is
   translated to that form as it is drawn — so a row dragged above another carries its tag with it. It used to hold
   the places as they stood when the set was built, and a reorder writes no line to rebuild it: the tag stayed where the
   row had been, on whoever slid in (Fable's scenario design, P1). And a LOOK at a version or a saved plan wears none —
   a preview reads a document, not your news (P4). */
/* (since the count's rebuild, [DRAFT-COUNT-HANDOVER] step (2): the places are the new-to-you memo's own — a cell that
   holds a man now and differs from what you last knew, so a place you have since set yourself wears no tag, D4569 — and
   whether its day is published is asked as the puck is drawn (a published day wears no tag — Fable's final read, F8),
   never frozen into the set) */
/* (kept by a check of its own, a handful of plain compares: this is asked for every puck drawn — alAttr, the hot paint
   path) */
let OG = { store: -1, ver: -1, next: -1, len: -1, wk: '', who: '', og: new Map() as Fresh['og'] }
function ogPlaces(): Fresh['og'] {
  const who = me() || ''
  if (OG.store === getVersion() && OG.ver === SEEN_VER && OG.next === ELOG.next && OG.len === ELOG.rows.length && OG.wk === CURWEEK && OG.who === who) return OG.og
  OG = { store: getVersion(), ver: SEEN_VER, next: ELOG.next, len: ELOG.rows.length, wk: CURWEEK, who, og: who ? freshMemo().og : new Map() }
  return OG.og
}
HOOKS.newToMe = (key: any) => {
  if (inVersionLook() || !isPersonKey(String(key))) return false
  const og = ogPlaces()
  if (!og.size) return false
  const cell = og.get(ridKey(key, DAYS))
  return !!cell && cell.person === slotVal(key) && !dayApproved(weekDates(CURWEEK).indexOf(cell.date))
}
