/* THE ONE CHANGES WINDOW'S LINES ([DRAFT-PENDING], 28 Sep 26 — the owner's D168: one changes window for the whole
   app; D170: grouped by person and sitting on its own, every line saying who and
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
   · THE COUNTS — the window counts entries. No count of what is "new" to anyone: his D4585 took it out, and how it was
     worked out is in git history (f07762b24b). */
import { ELOG, elogInputDays, inputDetail, elogRowsForDates, elogWeekRows, elogKeySet, unlisted, lineKey, rowTouches, weekDates, elogWho, elogVal, isPersonKey, TXT_FLD, NOTE_LBL, jetOf, type ELogRow } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { REPORTING_LABEL } from '../engine/reporting'
import { MARKS, type Mark } from './rowlines'
import { DAYS } from '../engine/data'
import { ridKey, posKey } from '../engine/rowids'
import { placeOf as personPlace } from '../engine/canonical'
import { PEOPLE } from '../engine/people'
import { INPUTS, idsOf, inpById, inpLabel, leadOf } from '../engine/inputs'
import { lineIds, lineItem } from '../engine/lineinput'
import { namesOf } from './inputscal-model'
import { cxText } from './html'

export type CLine = {
  rows: ELogRow[]; seqs: number[]; t: number; pid: string | null; who: string
  title: string; text: string; from: string; to: string
  date: string | null
  key: string; iid?: string      // where a tap takes the schedule: the cell (a move — the place he reached), or the input
  on?: string                    // a detail of an input, or its Undo made on no listed day: the first listed day the input stands on now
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

/* the lines on any of `dates`, NEWEST FIRST, a move paired into one */
export function linesFor(dates: string[]): CLine[] {
  const live = elogInputDays(dates), rows = elogRowsForDates(dates), byStep = new Map<string, string>()
  const standsOn = (r: ELogRow) => { const input = inputDetail(r); return input ? live.get(input)?.[0] : undefined }
  for (const r of rows) { const on = r.step && standsOn(r); if (on) byStep.set(r.step!, on) }
  return linesOf(rows).map(l => {
    const r = l.rows[0]!, elsewhere = () => !dates.some(d => rowTouches(r, d))
    const on = standsOn(r) || (r.steps && elsewhere() ? r.steps.map(s => byStep.get(s)).find(Boolean) : undefined)
    return on ? { ...l, on } : l
  })
}
function linesOf(rows: ELogRow[]): CLine[] {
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
          date: on.date, key: on.key,
        })
        i++
        continue
      }
    }
    const w = words(a)
    out.push({ rows: [a], seqs: [a.seq], t: a.t, pid: a.pid ?? null, who: elogWho(a), ...w, date: a.date, key: lineKey(a), ...(a.iid ? { iid: a.iid } : {}) })
  }
  return out.reverse()
}

export type WhoGroup = { key: string; pid: string | null; who: string; lines: CLine[]; from: number; to: number }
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
      out.push({ key: `${k}@${cur[0]!.seqs[0]}`, pid: cur[0]!.pid, who: cur[0]!.who, lines: newest, from: cur[0]!.t, to: cur[cur.length - 1]!.t })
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

function inputItem(date: string, iid: string, inp: any, r: ELogRow): Item {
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

/* A RED BOX'S OR AN INFORMATION-ONLY LINE (ui/rowlines.ts logMark): the mark's own words, "red box"; '' for any other line. It is a
   change of its row, as a cancel is, tagged by its words, its two states before and after (his D4135) */
export const markWord = (r: ELogRow): string => { const m = r.key ? /^mark:(\w+):/.exec(r.pl || '')?.[1] : ''; return m ? MARKS[m as Mark]?.[0] ?? '' : '' }
/* …and the same mark pressed on a row that came from an input, whose line is the input's own (state/changelines.ts) and keeps its whole
   words: only the bubble asks for the mark's name, to say "red box off → on" there too */
export const inputMarkWord = (r: ELogRow): string => { const m = r.iid ? /^inp:.*:(flag|info)$/.exec(r.pl || '')?.[1] : ''; return m ? MARKS[m as Mark][0] : '' }

export function itemOf(r: ELogRow, day?: string | null): Item {
  const date = day || r.date || ''
  const k = String(r.key || '')
  const mark = markWord(r)
  if (mark) {
    const name = r.lbl.slice(0, -mark.length), it = itemOf({ ...r, pl: '', lbl: name.replace(/ · (#\d+) · $/, ' · $1 ') }, day)
    const jet = !k.startsWith('fr:') ? '' : posKey(k, DAYS) == null ? / · (#\d+) · $/.exec(name)?.[1] || '' : it.detail.replace(/(remarks|standby role)$/, '')
    return { ...it, detail: `${jet.trim()} ${mark}`.trim() }
  }
  /* a cancel is its row's, titled as the row's other changes are; its tag the jet where the line has two, never the box it
     is marked by. The row gone, both are as they stood when it was written */
  if (isCx(r)) {
    const name = r.lbl.slice(0, -cxWords(r).length), it = itemOf({ ...r, pl: '', lbl: name }, day)
    return { ...it, detail: !k.startsWith('fr:') ? '' : (posKey(k, DAYS) == null ? tail(name) : it.detail.replace(/remarks$/, '')).trim() }
  }
  if (k) {
    const c = k.indexOf(':'), pfx = c < 0 ? '' : k.slice(0, c), parts = (c < 0 ? k : k.slice(c + 1)).split('.')
    if (pfx === 'iu') return inputItem(date, k.slice(3), inpById(k.slice(3)), r)
    /* (a day note by its own id, never its place on the day, which another note takes when it moves) */
    if (NOTE_LBL[pfx]) return { id: `${date}|N|${pfx === 'dn' && r.pl?.startsWith('note:') ? r.pl : k}`, title: NOTE_LBL[pfx], detail: '' }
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
  /* (whose and what it was ON THIS DAY — engine/lineinput.ts lineItem: one line may name the days of two leaves, each with an
     item of its own, and an input since handed to another man is that man's item, not this line's) */
  if (r.iid) { const it = lineItem(r, date); return inputItem(date, it.id, it.inp, r) }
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
  key: string; iid?: string; t: number; seq: number; date: string | null; move?: 'in' | 'out'
  /** the men of ONE filing, A to Z, where this entry stands for several of them (D663 — `mergeFiled`, below) */
  names?: string[]
}
/* the other item's title, its kind word dropped when both are the same kind ("moved in from MET + NOTAM BRIEF") */
const shortTitle = (other: string, mine: string) => {
  const a = other.indexOf(' · '), b = mine.indexOf(' · ')
  return a > 0 && b > 0 && other.slice(0, a) === mine.slice(0, b) ? other.slice(a + 3) : other
}
/* a keyless line's words without its item's name in front ("Ranger · LL added" under "Input · Ranger · LL") */
function ownWords(r: ELogRow, item: Item, day?: string | null): string {
  const lbl = r.lbl || ''
  /* a Blue/Red answer's own words are where it was given ("Working copy", "Published · AL1", "copied with the day
     template") — its formation and "mission role" are already its heading (W7) */
  if (r.fld === 'mission-role') { const i = lbl.indexOf(' · mission role · '); return i < 0 ? lbl : lbl.slice(i + ' · mission role · '.length) }
  /* under a group filing's item every line NAMES its man — the heading is the kind and how many (D663) */
  if (r.grp) return lbl
  const inp: any = r.iid ? lineItem(r, day || r.date).inp : null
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
  const base = { line: l, row: r, item, title: item.title, detail: item.detail, key: lineKey(r), t: r.t, seq: r.seq, date: r.date, ...(r.iid ? { iid: r.iid } : {}) }
  const from = elogVal(r, 'from'), to = elogVal(r, 'to')
  if (r.key && isPersonKey(r.key)) {
    if ((r.from === '—' || !r.from) && r.to && r.to !== '—') return { ...base, text: `${to} put on`, from: '', to: '' }
    if ((r.to === '—' || !r.to) && r.from && r.from !== '—') return { ...base, text: `${from} taken off`, from: '', to: '' }
    return { ...base, text: '', from, to }
  }
  if (r.key) return { ...base, text: cxWords(r), from, to }
  /* a Quals detail says its field and from → to; any other keyless line (a roster add too) its own words */
  if (r.sect === 'quals' && r.sub && r.fld && r.fld !== 'roster') return { ...base, text: '', from, to }
  return { ...base, text: ownWords(r, item, day), from: from === '—' ? '' : from, to }
}
/* the day an entry is filed under: the first of the window's days its line touches (a line spanning days — a leave begun
   the week before — leads with its first day in this week; Fable F9), else its own day. A detail of an input is filed where the
   input stands now (`on`), whatever day it was made on: moved since, its lines stood under two headings of one name (D345) */
const anchorOf = (l: CLine, r: ELogRow, days?: string[]) => l.on || (days && days.find(d => rowTouches(r, d))) || r.date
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
    const iOn = itemOf(on, anchorOf(l, on, days)), iOff = itemOf(off, anchorOf(l, off, days)), man = elogVal(on, 'to')
    const at = (r: ELogRow, item: Item) => ({ line: l, row: r, item, title: item.title, detail: item.detail, from: '', to: '', key: r.key, t: l.t, seq: r.seq, date: anchorOf(l, r, days) })
    /* moved WITHIN one item (a seat to another seat of the same jet, a place to another in one crowd) is ONE entry —
       "Echo moved", its two places as from → to (Fable F2) */
    if (iOn.id === iOff.id) return [{ ...at(on, iOn), detail: '', text: `${man} moved`, from: placeOf(off, iOff), to: placeOf(on, iOn) }]
    return [
      { ...at(on, iOn), text: `${man} moved in from ${shortTitle(iOff.title, iOn.title)}`, move: 'in' },
      { ...at(off, iOff), text: `${man} moved out to ${shortTitle(iOn.title, iOff.title)}`, move: 'out' },
    ]
  }
  const r = l.rows[0]!, date = anchorOf(l, r, days)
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
    if (run) { run.who.push(cs); continue }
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

export type ItemGroup = { key: string; title: string; entries: Entry[]; t: number; seq: number; one: boolean }
/* one group per item, the item whose latest change is newest on top; its entries newest first; `one` — changed once */
export function byItem(lines: CLine[], week: boolean, days?: string[]): ItemGroup[] {
  const m = new Map<string, ItemGroup>()
  for (const l of lines) for (const e of entriesOf(l, days)) {
    let g = m.get(e.item.id)
    if (!g) { g = { key: `item:${e.item.id}`, title: '', entries: [], t: 0, seq: 0, one: false }; m.set(e.item.id, g) }
    g.entries.push(e)
  }
  for (const g of m.values()) {
    g.entries.sort((a, b) => b.t - a.t || b.seq - a.seq)
    g.entries = mergeFiled(g.entries)
    const top = g.entries[0]!
    g.title = withDay(top.title, top.date, week)
    g.t = top.t; g.seq = top.seq
    g.one = g.entries.length === 1
  }
  return [...m.values()].sort((a, b) => b.t - a.t || b.seq - a.seq)
}
/* Group by Who draws each line item-first too — a move ONCE, under the item he reached (D345 (6)) */
export function whoEntry(l: CLine, week: boolean, days?: string[]): Entry {
  const e = entriesOf(l, days)[0]!
  return { ...e, title: withDay(e.title, e.date, week) }
}

/* does the day hold any line of the history at all — a change and its Undo included (D3461)? Its heading then shows the
   History clock (D3501), so nothing under it moves at an Undo (e2e/board-undo-land.spec.ts, D672). Asked by every heading
   on every draw, so the answer is kept until the history or the week moves. `last` is the newest line itself: another
   squadron's history, or one read back from the store, can hold as many lines under the same numbers */
let LINES: { k: string; last?: ELogRow; v: Set<string> } = { k: '', v: new Set() }
export function chgDayHasLines(di: number): boolean {
  const k = `${ELOG.next}|${ELOG.rows.length}|${CURWEEK}`, last = ELOG.rows.at(-1)
  if (LINES.k !== k || LINES.last !== last) {
    const v = new Set<string>(), days = weekDates(CURWEEK)
    const live = elogInputDays(days)
    for (const r of ELOG.rows) {
      if (unlisted(r)) continue
      for (const d of days) if (rowTouches(r, d)) v.add(d)
      const input = inputDetail(r)
      if (input) for (const d of live.get(input) || []) v.add(d)
    }
    LINES = { k, last, v }
  }
  const d = weekDates(CURWEEK)[+di]
  return !!d && LINES.v.has(d)
}

/* whether the changes window's hint has any gold dot to point to: a detail that wears one (the dots' own set, elogKeySet), or an
   input's line of the loaded week, whose dot is on the input's row. A row or an input deleted since has none. */
export const anyDot = (): boolean => [...elogKeySet()].some(k => posKey(k, DAYS) != null) || elogWeekRows(CURWEEK).some(r => lineIds(r).some(id => inpById(id)))
