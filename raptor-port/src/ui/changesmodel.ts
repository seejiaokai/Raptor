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
   · THE COUNTS — per calendar day of the loaded week, what is new to you and what changed, in LINES (a move counts one);
     the admin's icon counts the week, a line once however many of its days it covers. */
import { ELOG, elogWeekRows, rowTouches, undoneSteps, weekDates, elogWho, elogVal, isPersonKey, TXT_FLD, NOTE_LBL, jetOf, type ELogRow } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { REPORTING_LABEL } from '../engine/reporting'
import { isNewToMe, SEEN_VER } from '../state/changes'
import { me } from '../state/perms'
import { HOOKS } from '../engine/hooks'
import { DAYS } from '../engine/data'
import { ridKey, posKey } from '../engine/rowids'
import { PEOPLE } from '../engine/people'
import { INPUTS, idsOf, inpById, inpLabel, leadOf } from '../engine/inputs'
import { lineItem } from '../engine/lineinput'
import { namesOf } from './inputscal-model'
import { dayApproved, approvedDays, signShown, SIGN_ROLES, SCHED } from '../engine/publish'
import { inVersionLook } from './html'
import { getVersion } from '../state/store'
import { isCommitting } from '../command'

export type CLine = {
  rows: ELogRow[]; seqs: number[]; t: number; pid: string | null; who: string
  title: string; text: string; from: string; to: string
  fresh: boolean; date: string | null
  key: string; iid?: string      // where a tap takes the schedule: the cell (a move — the place he reached), or the input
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
/* the lines on any of `dates`, NEWEST FIRST, a move paired into one */
export function linesFor(dates: string[], isNew: IsNew = r => isNewToMe(r)): CLine[] {
  const want = new Set(dates)
  return linesOf(ELOG.rows.filter(r => [...want].some(d => rowTouches(r, d))), isNew)      // oldest first, in number order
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
      if (off && on) {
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

export function itemOf(r: ELogRow, day?: string | null): Item {
  const date = day || r.date || ''
  const k = String(r.key || '')
  if (k) {
    const c = k.indexOf(':'), pfx = c < 0 ? '' : k.slice(0, c), parts = (c < 0 ? k : k.slice(c + 1)).split('.')
    if (pfx === 'iu') return inputItem(date, k.slice(3), inpById(k.slice(3)), r)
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
  const base = { line: l, row: r, item, title: item.title, detail: item.detail, key: r.key, t: r.t, seq: r.seq, date: r.date, fresh: l.fresh, ...(r.iid ? { iid: r.iid } : {}) }
  const from = elogVal(r, 'from'), to = elogVal(r, 'to')
  if (r.key && isPersonKey(r.key)) {
    if ((r.from === '—' || !r.from) && r.to && r.to !== '—') return { ...base, text: `${to} put on`, from: '', to: '' }
    if ((r.to === '—' || !r.to) && r.from && r.from !== '—') return { ...base, text: `${from} taken off`, from: '', to: '' }
    return { ...base, text: '', from, to }
  }
  if (r.key) return { ...base, text: '', from, to }
  /* a Quals detail says its field and from → to; any other keyless line (a roster add too) its own words */
  if (r.sect === 'quals' && r.sub && r.fld && r.fld !== 'roster') return { ...base, text: '', from, to }
  return { ...base, text: ownWords(r, item, day), from: from === '—' ? '' : from, to }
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
  const r = l.rows[0]!
  return [{ ...entryOf(l, r, anchorOf(r, days)), date: anchorOf(r, days) }]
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
function netRows(dates: string[], undone: Set<string>, keep: (r: ELogRow) => boolean): ELogRow[] {
  const rows = ELOG.rows.filter(r => dates.some(d => rowTouches(r, d)) && !r.rv && !(r.step && undone.has(r.step)) && keep(r))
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
    if (!r.key || r.seq <= (cut.get(r.date || '') ?? 0)) continue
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
/* the net lines on `dates` — every one, and those new to you */
function netLines(dates: string[], isNew: IsNew, undone = undoneSteps()): { all: CLine[]; fresh: CLine[] } {
  return {
    all: linesOf(netRows(dates, undone, () => true), isNew),
    fresh: linesOf(netRows(dates, undone, isNew), isNew),
  }
}

/* per calendar day of the loaded week: { fresh: new to you, all: every change } — in LINES, the net change */
export function dayCounts(isNew: IsNew = r => isNewToMe(r)): Record<string, { fresh: number; all: number }> {
  const out: Record<string, { fresh: number; all: number }> = {}
  const undone = undoneSteps()
  for (const d of weekDates(CURWEEK)) {
    const n = netLines([d], isNew, undone)
    out[d] = { fresh: n.fresh.length, all: n.all.length }
  }
  return out
}
/* ONE DAY'S COUNTS for the day's chip (ui/html.ts dayStatHTML — drawn on every render of every day heading), memoised
   on everything that can change them: the history (its next number and its length — a sweep shortens it), the seen
   record, the loaded week, who is looking, and the sign-off boxes AS SHOWN on the loaded week's days (the netting reads
   them — signShown — and they empty with no line written: a publish's Undo, schedPostRestore, R10 of chat 346's reads;
   and a box whose day's content moved out from under it, such as a ground row reordered with ▲/▼, which writes no line
   and leaves the stored box as it was — N2 of chat 351's fix read).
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
let MEMO = { k: '', v: {} as Record<string, { fresh: number; all: number }>, week: -1 }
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
const memoKey = () => `${ELOG.next}|${ELOG.rows.length}|${SEEN_VER}|${CURWEEK}|${me() || ''}|${shownBoxes()}`
export function chgDayCounts(di: number): { fresh: number; all: number } {
  const k = memoKey()
  if (MEMO.k !== k) MEMO = { k, v: dayCounts(), week: -1 }
  const d = weekDates(CURWEEK)[+di]
  return (d && MEMO.v[d]) || { fresh: 0, all: 0 }
}
/* does the day hold any line of the history at all, whatever its net count — so a heading whose count went back to
   nothing (a change and its Undo) keeps the count's room and nothing under it moves ([DRAFT-COUNT-AFTER-UNDO]: on his
   iPhone the chip sits on a line of its own, and losing it moved the board under the person's finger at an Undo — the
   board's own test, e2e/board-undo-land.spec.ts, D672). Before the net count, a day with lines always showed one. */
let LINES = { k: '', v: new Set<string>() }
export function chgDayHasLines(di: number): boolean {
  const k = memoKey()
  if (LINES.k !== k) {
    const v = new Set<string>(), days = weekDates(CURWEEK)
    for (const r of ELOG.rows) for (const d of days) if (rowTouches(r, d)) v.add(d)
    LINES = { k, v }
  }
  const d = weekDates(CURWEEK)[+di]
  return !!d && LINES.v.has(d)
}

/* the admin's icon: what is new to you across the loaded week, a line once. Read on every render of the top bar, so the
   everyday reading (who is looking now) is kept with the chips' counts (Fable's final read, F6); a test's own reading
   is worked out fresh. */
export function weekNew(isNew?: IsNew): number {
  if (isNew) return netLines(weekDates(CURWEEK), isNew).fresh.length
  const k = memoKey()
  if (MEMO.k !== k) MEMO = { k, v: dayCounts(), week: -1 }
  if (MEMO.week < 0) MEMO.week = netLines(weekDates(CURWEEK), r => isNewToMe(r)).fresh.length
  return MEMO.week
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
let OG = { ver: -1, next: -1, len: -1, wk: '', who: '', ap: '', set: new Set<string>() }
function ogSet(): Set<string> {
  const who = me() || ''
  /* …and on which days are published (a published day wears no tag), not only on the lines a publish happens to write
     (Fable's final read, F8) */
  const ap = approvedDays().join(',')
  if (OG.ver === SEEN_VER && OG.next === ELOG.next && OG.len === ELOG.rows.length && OG.wk === CURWEEK && OG.who === who && OG.ap === ap) return OG.set
  const set = new Set<string>()
  if (who) {
    const days = weekDates(CURWEEK)
    /* the net change new to you (the counts above): a man put on and taken off again, or a change undone, wears no tag */
    for (const l of netLines(days, r => isNewToMe(r)).fresh) {
      if (!l.fresh || !l.key || !isPersonKey(l.key) || l.date == null) continue
      const di = days.indexOf(l.date)
      if (di < 0 || dayApproved(di)) continue
      const on = l.rows.find(r => r.key === l.key)
      if (!on || !on.to || on.to === '—') continue
      set.add(String(l.key))
    }
  }
  OG = { ver: SEEN_VER, next: ELOG.next, len: ELOG.rows.length, wk: CURWEEK, who, ap, set }
  return set
}
HOOKS.newToMe = (key: any) => {
  const s = ogSet()
  if (!s.size || inVersionLook() || !isPersonKey(String(key))) return false   // a text box never holds a man (F6)
  return s.has(String(ridKey(key, DAYS)))
}
