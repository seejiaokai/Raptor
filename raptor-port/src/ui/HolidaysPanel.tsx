/* DAYS — THE YEAR'S HOLIDAYS (the build plan docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md §3.4, §3.12).

   Owner, D631 (7 Oct 26): "the year's public holidays are seen and set in one list." D638: "a public holiday and an Off
   day each have two doors onto ONE record — the Leave War's Event row, the Holidays list." D652: "the Holidays list's
   'Add a day' form carries the short form too — 'On grid' beside the name — because it writes the same record the Leave
   War's Event sheet does."

   THE LIST IS THE WAR'S OWN RECORD SEEN AS A LIST — it keeps nothing. `HolidaysPanel` draws leavewar/sync.ts
   `holidaysIn(year)`: one line per public holiday or Off day — its date or run of dates, its name, a PH or OFF tag —
   the ones already over dimmed. It is drawn by Days, which repaints on the war's signal (`useWarFacts`), so a holiday
   set on the Leave War's Event row appears here at once, and one saved here appears there.

   THE FORM (`HolidayForm`) is a window on the windows shell (D641 — "adding a holiday" is one of the windows of the
   mock-ups that can be dragged and leave the page working). It writes with the war's three commands — `holidayAdd`,
   `holidayChange`, `holidayRemove` — one named command and one Undo step each; which period a date goes to, the Event
   row it takes, a band for a run are theirs (leavewar/state/store.ts), and every refusal of theirs is said in the
   window with what he typed left as it was.

   ITS DATES ARE PICKED ON THE LEAVE WAR'S OWN RANGE CALENDAR (owner, D671, 8 Oct 26 — "Instead of selecting first day
   and last day. Could u use the same calendar interface and logic for selecting start and end date?", with a picture of
   the war's Event sheet): `leavewar/ui/RangePicker` itself, not a copy — one tap is one day, a second tap on a later
   day makes the run, the span said in words beneath, "Clear". (The two date boxes it replaces also ran off the form's
   edge on an iPhone.) A new holiday opens with NOTHING picked — a date he did not choose is never saved, and in this
   picker a day already picked is a START, so his first tap would have made a run from it — on the month of today (this
   year's list) or that January (another year's). A line being changed opens with its own day or run picked.

   A DATE NO LEAVE PERIOD COVERS has nowhere to be written (a holiday lives in the period HOLDING its date). The list
   says so before he tries: where no period reaches the year at all, D19's line and its way out — "No leave period
   covers 2027 yet. Create it" (`createOilPeriodFor`, a whole year, in draft); where the year is covered in part, the
   dates left out are named, each run with a button that asks the Leave War for its OWN New-period sheet on those dates
   (`sync.ts openNewPeriod` — nothing about making a period is rebuilt here). It opens the Leave War, a change of page, so
   it asks "Discard what you typed?" first like every other page change, the card at the button (his D3446 — card 156
   part 1, round four's picture 05; until then each button carried the mark `asks: 'undrawn'`, quiet as before). The
   holiday form stays open across pages, so it is never named there (his D3442 reading 8): with nothing else half typed
   the Leave War opens at once (picture 05b).

   AND A HOLIDAY REFUSED FOR THAT REASON WAITS. The form keeps what he typed, offers the same way out, and saves the
   holiday BY ITSELF the moment a leave period covers its first day — however that period came to be (the plan §3.4:
   "the holiday being added is kept and saved once that period exists"). An edit, Cancel or ✕ ends the wait: what is
   saved is only ever what the form held when he pressed Save. */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { FloatWin } from './FloatWindow'
import {
  createOilPeriodFor, holidayOutOfDate, holidayAdd, holidayChange, holidayCheck, holidayRemove, holidayShortHint, holidaySheetRows, holidayStands, holidayWhere, holidayWord, holidayWould,
  holidaysImport, holidaysImportWould, holidaysIn, openNewPeriod, readHolidaySheet, uncoveredIn, MAX_HOLIDAY_NAME, type HolidayDraft, type HolidayFail, type HolidayLine, type HolidayRef, type HolidayResult, type SheetRow,
} from '../leavewar/sync'
import { exportCSV } from './export'
import { outOfDateSaid } from './oilday'
import { DownloadIcon, UploadIcon } from './icons'
import { RangePicker, type Range } from '../leavewar/ui/RangePicker'
import { addDays, validIso, weekdayOf } from '../state/flyplan-model'
import { MONTHS, WD, isoToday, sayDate } from './daysfmt'
import { useGuardWork, useGuardCount, type FormCount } from './guard'
import { useKeysRest } from './sheetfocus'
import { askDiscardAt, type StepChange } from '../state/guard'

type Kind = 'ph' | 'off'
const KIND_SAID: Record<Kind, string> = { ph: 'public holiday', off: 'Off day' }
const TAG: Record<Kind, string> = { ph: 'PH', off: 'OFF' }
/** a line's dates as the list says them: "Mon 9 Nov"; a run inside one month names the month once — "Mon 28 – Wed 30
 *  Dec" — and one across two names both, "Thu 31 Dec – Fri 1 Jan" */
const when = (from: string, to: string): string => {
  if (to <= from) return sayDate(from)
  return from.slice(0, 7) === to.slice(0, 7) ? `${WD[weekdayOf(from)]} ${+from.slice(8, 10)} – ${sayDate(to)}` : `${sayDate(from)} – ${sayDate(to)}`
}
/** "1 Apr" */
const dayMon = (iso: string): string => `${+iso.slice(8, 10)} ${MONTHS[+iso.slice(5, 7) - 1].slice(0, 3)}`
/** a run of dates no period covers, as the notice says it: "1 Apr – 31 Dec", or "5 Apr" for one day */
type Gap = { from: string; to: string }
const gapSaid = (g: Gap): string => (g.to > g.from ? `${dayMon(g.from)} – ${dayMon(g.to)}` : dayMon(g.from))
/** one run that is the whole year: no period reaches it at all */
const wholeYear = (g: Gap): boolean => g.from === `${g.from.slice(0, 4)}-01-01` && g.to === `${g.from.slice(0, 4)}-12-31`
/** the run of uncovered dates a date sits in, or null where a leave period holds it */
const gapOf = (iso: string): Gap | null => (validIso(iso) ? uncoveredIn(iso.slice(0, 4)).find(g => g.from <= iso && iso <= g.to) ?? null : null)
/** why the year could not be created, in a sentence */
const createWhy = (made: string, year: string | number): string => (made === 'created' ? '' : made === 'overlap'
  ? `A leave period already covers part of ${year} — open the Leave War and extend it instead.`
  : `The ${year} leave period could not be created.`)

/* HOLIDAYS BY FILE (owner D1501, 29 Oct 26 — "All as recommended"; his D1155: the app runs on a network with no
   internet, so it exports a sheet, he has it filled offline and imports it). As drawn in M5b round 1 (m5b-d3-holidays-*,
   made by full-m5b-draw.mjs FILE_T / PREVIEW_T / FILE_CSS): "Export sheet" and "Import sheet" under the list, the app's
   one Document button (Export's arrow turned down); an import first lists what the sheet holds in the list's place —
   each row new, already here, or not read with how to put it right — and adds nothing until "Add n holidays", one command
   and one Undo step for them all (leavewar/state/store.ts holidaysImport). The sheet's reading and writing are
   leavewar/engine/holidaysheet.ts; the file is written by the app's one CSV writer (ui/export.ts — Excel's mark, the
   formula guard). Public holidays and Off days only (D1501). */
/** one line of an import's preview */
interface PvLine { row: number; name: string; st: 'new' | 'had' | 'bad'; draft?: HolidayDraft; why?: string }
const keyOf = (d: { kind: string; from: string; to: string }) => `${d.kind}:${d.from}:${d.to}`
/** each row of the sheet against the app: already here (a holiday of its kind on its days), the same as a row above,
 *  one the war cannot take (holidayCheck — the store's own planner, nothing written), or new */
function previewOf(rows: SheetRow[]): PvLine[] {
  const seen = new Map<string, number>()
  return rows.map((r): PvLine => {
    if (!r.draft) return { row: r.row, name: r.name, st: 'bad', why: r.why }
    const d = r.draft, k = keyOf(d)
    const same = seen.get(k)
    if (same !== undefined) return { row: r.row, name: r.name, st: 'bad', why: `Row ${r.row}: the same holiday as row ${same}.` }
    seen.set(k, r.row)
    if (holidaysIn(d.from.slice(0, 4)).some(h => keyOf(h) === k)) return { row: r.row, name: r.name, st: 'had', draft: d }
    const c = holidayCheck(d)
    if (!c.ok) {
      const way = c.reason === 'noperiod' ? ' — create it, then import again.' : ''
      return { row: r.row, name: r.name, st: 'bad', why: `Row ${r.row}: ${way ? c.message.replace(/\.$/, '') + way : c.message}` }
    }
    return { row: r.row, name: r.name, st: 'new', draft: d }
  })
}
/** a file's words, in the browser */
/* …as UTF-8, and where its bytes are not UTF-8, as Windows-1252 — what Excel's plain "CSV" saves on a Windows PC (the
   walk's F4, 29 Oct 26: "Café Noël" came out garbled and would have been saved so) */
const textOf = async (f: File): Promise<string> => {
  const buf: ArrayBuffer = typeof f.arrayBuffer === 'function'
    ? await f.arrayBuffer()
    : await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as ArrayBuffer); r.onerror = () => no(r.error); r.readAsArrayBuffer(f) })
  /* …and a sheet saved as Excel's "Unicode Text" (UTF-16 with its byte-order mark, tab-separated) as UTF-16 — read as
     Windows-1252 every letter had a nothing between it and the next (the code read's R4, 29 Oct 26) */
  const head = new Uint8Array(buf, 0, Math.min(2, buf.byteLength))
  if (head[0] === 0xFF && head[1] === 0xFE) return new TextDecoder('utf-16le').decode(buf)
  if (head[0] === 0xFE && head[1] === 0xFF) return new TextDecoder('utf-16be').decode(buf)
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf) } catch { return new TextDecoder('windows-1252').decode(buf) }
}

/** runs `reset` while the component is drawn with a new `value` — React's own way to put state right when a prop changes,
 *  before the frame is shown (an effect does it one frame late) */
function useOnChange<T>(value: T, reset: () => void) {
  const [seen, setSeen] = useState(value)
  if (seen !== value) { setSeen(value); reset() }
}

/* THE LEAVE WAR'S OPEN EVENT WINDOW CLOSES WHERE A HOLIDAY SAVED HERE CHANGES THE EVENTS BEHIND IT (his D4991), and where something in it is not saved "Discard what you typed?"
   comes first, before the holiday is written. `changes`: what the save would change, by the store's own plan. False: nothing to ask, the caller saves at once. True: asked, the card
   hanging from `at`; Discard runs `save` again, worked out afresh, if what he pressed it in still `stands`. Keep editing, or something held down as it was due (D4980): nothing at
   all. The window is never closed from here: only a change that went through closes it (leavewar/state/store.ts writeHolidays) */
function askedFirst(changes: readonly StepChange[], at: HTMLElement | null, stands: () => boolean, save: () => void): boolean {
  const asked = askDiscardAt({}, { step: { changes, restores: false }, aside: true }, at)
  if (!asked) return false
  void asked.go.then(go => { if (go && stands()) save() })
  return true
}

/* G1-1: a sheet read in, not yet added — it always asks (his D3613 Q-B2) */
const importCount = (read: boolean): FormCount | null => (read ? { boxes: 0, always: true } : null)

export function HolidaysPanel({ year, setYear, onOpen }: {
  year: number
  setYear: (y: number) => void
  /** open the form: a line to change it, null to add one; `at` the control pressed, for the card that asks first when the
   *  Calendar's side form up is half typed (his D3446, card 157 A — ui/DaysWindow.tsx `swap`) */
  onOpen: (line: HolidayLine | null, at: HTMLElement | null) => void
}) {
  const [why, setWhy] = useState('')
  /* an import being looked at: the file's name, its lines, and a refusal at Add */
  const [pv, setPv] = useState<{ file: string; lines: PvLine[]; err: string } | null>(null)
  /* a sheet read in and not yet added is typed work no frame holds: the guard counts it, and the Calendar stays open for
     it (ui/guard.ts — his D2654 E1) */
  useGuardWork('holimport', !!pv)
  /* (G1-1: a sheet read in always asks, whatever else is typed — his D3613 Q-B2) */
  useGuardCount('holimport', importCount(!!pv))
  /* the lines just added by an import, ringed with the app's just-added mark for its six seconds (D850, D860) */
  const [fresh, setFresh] = useState<Set<string>>(() => new Set())
  useEffect(() => {
    if (!fresh.size) return
    const t = setTimeout(() => setFresh(new Set()), 6000)
    return () => clearTimeout(t)
  }, [fresh])
  const fileRef = useRef<HTMLInputElement>(null)
  const exportSheet = () => exportCSV(`holidays-${year}.csv`, holidaySheetRows(holidaysIn(year)))
  const importSheet = async (f: File | undefined) => {
    if (!f) return
    let text = ''
    try { text = await textOf(f) } catch { /* unreadable: no rows */ }
    setPv({ file: f.name, lines: previewOf(readHolidaySheet(text)), err: '' })
  }
  /* a note after Add naming holidays that went into another year than the one shown — out of view (D850; the walk's F5) */
  const [addedNote, setAddedNote] = useState('')
  const preview = useRef<HTMLDivElement>(null)
  const addAll = (at: HTMLElement | null, asked = false) => {
    if (!pv) return
    /* READ AGAIN AT ADD (the walk's F6): something may have been added behind the open preview (the grid's Event row, an
       Undo) — a line now already here is not added twice; where anything changed, the preview shows it and waits */
    const again = previewOf(pv.lines.map(l => ({ row: l.row, name: l.name, draft: l.draft, why: l.st === 'bad' && !l.draft ? l.why : undefined })))
    if (again.some((l, i) => l.st !== pv.lines[i]!.st)) {
      setPv({ ...pv, lines: again, err: 'The holidays changed since this sheet was read — check the lines, then press Add again.' })
      return
    }
    const add = pv.lines.filter(l => l.st === 'new'), drafts = add.map(l => l.draft!)
    if (!asked && askedFirst(holidaysImportWould(drafts), at, () => !!preview.current, () => addAll(at, true))) return
    const r = holidaysImport(drafts)
    if (!r.ok) {
      setPv({ ...pv, err: r.index >= 0 ? `Row ${add[r.index]!.row}: ${r.message}` : r.message })
      return
    }
    setFresh(new Set(add.map(l => keyOf(l.draft!))))
    const byYear = new Map<string, number>()
    for (const l of add) { const y = l.draft!.from.slice(0, 4); if (+y !== year) byYear.set(y, (byYear.get(y) ?? 0) + 1) }
    setAddedNote(byYear.size ? `Also added: ${[...byYear].map(([y, n]) => `${n} ${n === 1 ? 'holiday' : 'holidays'} in ${y}`).join(', ')}.` : '')
    setPv(null)
  }
  const lines = holidaysIn(year)
  const gaps = uncoveredIn(year)
  const today = isoToday()
  const none = gaps.length === 1 && wholeYear(gaps[0])
  const createYear = () => setWhy(createWhy(createOilPeriodFor(String(year)), year))
  const step = (by: number) => { setWhy(''); setYear(year + by) }
  /* the year can also be turned from outside — a swipe on the list (ui/DaysWindow.tsx, D786): what was said about the
     year left behind goes with it, as the arrows' own step has it. Put right while the new year is drawn, not after (React
     Doctor no-adjust-state-on-prop-change, 6 Nov 26): an effect left the old year's words on the new year's list for one
     frame.
     …BUT NEVER A SHEET READ IN (G1-fix2 item 9 — the second reads' Astra 3): the preview is the file's, not the year's — a
     sheet may hold several years' holidays, and Add writes them all, naming those out of view — and a sheet read in is a
     form that always asks (his D3613 Q-B2). Cleared here, it went at every ‹ › and every sideways finger, nothing asked.
     Kept across the year now: its Cancel and a successful Add are its only ways to go, as a door's Discard closes it */
  useOnChange(year, () => { setWhy(''); setAddedNote('') })

  return (
    <div className="hol" data-testid="days-part-holidays">
      <div className="hol-head">
        <span className="hol-ttl">Holidays</span>
        <button type="button" className="abtn" data-testid="hol-prev" aria-label="Previous year" onClick={() => step(-1)}>&#8249;</button>
        <span className="hol-year" data-testid="hol-year" aria-live="polite">{year}</span>
        <button type="button" className="abtn" data-testid="hol-next" aria-label="Next year" onClick={() => step(1)}>&#8250;</button>
        <button type="button" className="abtn primary" data-testid="hol-add" onClick={e => onOpen(null, e.currentTarget)}>+ Add</button>
      </div>
      <p className="days-hint">Public holidays and Off days, the whole year.</p>
      {gaps.length > 0 && (
        <div className="hol-nocover" data-testid="hol-nocover" role="status">
          <span>{none
            ? `No leave period covers ${year} yet.`
            /* a date's year, printed after it: two digits (owner D1096); a year alone, above, keeps four */
            : `No leave period covers ${gaps.map(gapSaid).join(' or ')} ${String(year).slice(-2)} yet.`}</span>
          {none && <button type="button" className="abtn" data-testid="hol-create-year" onClick={createYear}>Create it</button>}
          {/* covered in part: the Leave War's own New-period sheet, on each run left out */}
          {!none && gaps.map(g => (
            <button key={g.from} type="button" className="abtn" data-testid={`hol-new-period-${g.from}`} onClick={() => openNewPeriod(g.from, g.to)}>
              Add a period for {gapSaid(g)}…
            </button>
          ))}
          {why && <span className="hol-why" data-testid="hol-why" role="alert">{why}</span>}
        </div>
      )}
      {pv ? (
        <div className="hol-pv" data-testid="hol-preview" ref={preview}>
          <div className="hol-pvhead">
            <b data-testid="hol-pv-file">{pv.file}</b>
            <span data-testid="hol-pv-counts">{pv.lines.filter(l => l.st === 'new').length} to add · {pv.lines.filter(l => l.st === 'had').length} already here · {pv.lines.filter(l => l.st === 'bad').length} not read</span>
          </div>
          {pv.lines.length > 0 && (
            <div className="hol-list hol-pvlist" data-testid="hol-pv-list">
              {pv.lines.map(l => (
                <div key={l.row} className={`hol-line pv-${l.st}${l.st === 'had' ? ' is-past' : ''}`}>
                  <span className="hol-when">{l.draft && l.st !== 'bad' ? when(l.draft.from, l.draft.to) : '—'}</span>
                  <span className="hol-name">{l.name || (l.draft ? holidayWord(l.draft.kind) : '')}</span>
                  {l.st === 'bad'
                    ? <span className="hol-pvwhy">{l.why}</span>
                    : <span className="hol-pvst">{l.st === 'new' ? 'new' : ''}</span>}
                </div>
              ))}
            </div>
          )}
          {pv.err && <p className="every-err" data-testid="hol-pv-err" role="alert">{pv.err}</p>}
          <div className="hol-pvfoot">
            <button type="button" className="abtn" data-testid="hol-pv-cancel" onClick={() => setPv(null)}>Cancel</button>
            {(() => {
              const n = pv.lines.filter(l => l.st === 'new').length
              return <button type="button" className="abtn primary" data-testid="hol-pv-add" disabled={!n} onClick={e => addAll(e.currentTarget)}>Add {n} {n === 1 ? 'holiday' : 'holidays'}</button>
            })()}
          </div>
        </div>
      ) : lines.length === 0
        ? !none && <p className="hol-empty" data-testid="hol-empty">No public holidays or Off days in {year}.</p>
        : (
          <div className="hol-list" data-testid="hol-list">
            {lines.map(h => (
              <button
                key={h.id}
                type="button"
                className={'hol-line' + (h.to < today ? ' is-past' : '') + (fresh.has(keyOf(h)) ? ' innew' : '')}
                data-from={h.from}
                aria-label={`Change: ${h.name}, ${when(h.from, h.to)}, ${KIND_SAID[h.kind]}`}
                onClick={e => onOpen(h, e.currentTarget)}
              >
                <span className="hol-when">{when(h.from, h.to)}</span>
                <span className="hol-name">{h.name}</span>
                <span className={'hol-tag t-' + h.kind}>{TAG[h.kind]}</span>
              </button>
            ))}
          </div>
        )}
      {!pv && addedNote && <p className="hol-saved" data-testid="hol-added-note" role="status">{addedNote}</p>}
      {!pv && (
        <div className="hol-filerow" data-testid="hol-filerow">
          <button type="button" className="abtn docbtn" data-testid="hol-export" title={`Save the ${year} holidays as a sheet to fill in`} onClick={exportSheet}>
            <DownloadIcon /><span>Export sheet</span>
          </button>
          <button type="button" className="abtn docbtn" data-testid="hol-import" title="Bring in holidays from a filled sheet — you see them before anything is added" onClick={() => fileRef.current?.click()}>
            <UploadIcon /><span>Import sheet</span>
          </button>
          <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" hidden data-testid="hol-import-file"
            onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; void importSheet(f) }} />
        </div>
      )}
    </div>
  )
}

/* WHAT SHOWS OF THE FORM'S MESSAGES ENDS ON A WHOLE LINE, WITH "↓ 2 more" (his D4746, D4748, D4832; as drawn: docs/mock/2026-12-30-holiday-drawings/, part 9). The bell's cue by its own rule
   (D1788: the messages not wholly in sight are counted, a press does nothing, gone at the end), with a counter of its own: `ui/morebelow.ts` counts under a foot that stands outside its
   list, and here there is no room for one. The mark lies INSIDE the messages' box, stuck to its foot and taking no room in it (ui/scheduler/23-days.css `.hol-more`): a swipe on it scrolls
   the messages, a press on it never reaches the wait's button behind it, and nothing in the form moves as it comes and goes. It is as tall as what it must cover */
/** under this much room the mark has no line of its own (9 above the words, 17 a line, 18 the mark, and a hair): it stands beside the last line instead (`data-low`) */
const ONE_LINE = 45
const MARK = 18
/** a line of what is said, as it is drawn: from `top` to `end`, its letters from `said` to `words`. The wait's button is one line (`way`), all its words together, in sight once they are:
 *  it is taller than the lowest room */
type Line = { top: number; said: number; words: number; end: number; way?: boolean }
const lineOf = (b: DOMRect, words = b): Line => ({ top: b.top, said: words.top, words: words.bottom, end: b.bottom })
const linesOf = (e: Element): Line[] => (e.children.length ? Array.from(e.children) : [e]).flatMap(part => {
  const g = document.createRange()
  g.selectNodeContents(part)
  return part.tagName === 'BUTTON' ? [{ ...lineOf(part.getBoundingClientRect(), g.getBoundingClientRect()), way: true }] : Array.from(g.getClientRects(), b => lineOf(b))
})
type Mark = { more: number; tall: number; up: number }
/** the mark for the messages in `room` as they are scrolled now: how much of the box's foot it covers and, where it stands beside a line, how far up from that foot (never out of the box);
 *  null where all that is left is in sight */
function markOf(room: HTMLElement): Mark | null {
  if (!room.hasAttribute('data-tight') || room.scrollTop + room.clientHeight >= room.scrollHeight - 1) return null
  const low = room.hasAttribute('data-low'), box = room.getBoundingClientRect(), foot = box.bottom - (low ? 0 : MARK)
  const said = Array.from(room.children).filter(e => !e.classList.contains('hol-more'))
  const fits = (l: Line) => l.words <= foot + 1 && l.end > box.top + 1
  const boxes = said.map(e => lineOf(e.getBoundingClientRect())), more = boxes.filter(l => l.end > foot + 1).length
  if (!more) return null
  /* until he swipes, a message that does not fit whole waits whole; swiped, or where not one fits, what shows goes line by line */
  const top = room.scrollTop < 1, whole = top ? boxes.filter(fits) : [], lines = said.flatMap(linesOf).sort((a, b) => a.top - b.top)   // as they stand on screen: red may be drawn before green
  const last = Math.max(0, ...(whole.length ? whole : lines.filter(fits)).map(l => l.end + 1))
  /* no line whole in sight, between two of them: the next waits as well, unless its letters are taller than the room, or it is the very first (nothing brings that one higher), when a part of it is better than nothing */
  const next = lines.find(l => l.words > foot + 1)
  const from = Math.min(foot, last || (!top && next && next.words - next.said <= foot - box.top + 1 ? next.top : foot)), tall = Math.ceil(box.bottom - from)
  /* BESIDE A LINE THE MARK HAS NO ROOM OF ITS OWN (`data-low`). The lines of words keep clear of it; the wait's button does not: it is the last of what is said and its words take the
     whole width (ui/scheduler/23-days.css). So the two are never in sight together: once the button shows (its words whole or, taller than the room, a part of it with nothing over it)
     the mark goes, as nothing is left to come but the button's own foot. The first build kept the mark's room free beside the button, whose words then took two lines; the first cure
     gave the button the width and left the mark over its last letters (31 Dec 26) */
  const way = low && !top ? lines.find(l => l.way) : undefined
  if (way && (fits(way) || (from >= foot && way.top < foot - 1 && way.end > box.top + 1))) return null
  return { more, tall, up: Math.min(tall, room.clientHeight - MARK) }
}
/** are the words of the wait's button in sight, as the messages are scrolled now? Asked by where the words lie, not by the mark as drawn, which follows a scroll a moment later */
function waySeen(room: HTMLElement | null, way: HTMLElement): boolean {
  if (!room) return false
  if (!room.hasAttribute('data-tight')) return true
  const g = document.createRange()
  g.selectNodeContents(way)
  const words = g.getBoundingClientRect(), box = room.getBoundingClientRect()
  return words.top < box.bottom - (markOf(room)?.tall ?? 0) - 1 && words.bottom > box.top + 1
}
/** the keys on the wait's button where the form has just put it out of sight: to Save, without a scroll (HolidayForm says when) */
function keysSeen(room: HTMLElement | null, way: HTMLElement | null, save: HTMLElement | null): void {
  if (way && document.activeElement === way && !waySeen(room, way)) save?.focus({ preventScroll: true })
}
function MoreSaid({ room, count }: { room: RefObject<HTMLElement | null>; count: { current: () => void } }) {
  const [mark, setMark] = useState<Mark | null>(null)
  /* after every drawing, before the paint; the form asks again (`count`) whenever its window or its words change */
  useLayoutEffect(() => {
    count.current = () => {
      const is = room.current && markOf(room.current)
      setMark(was => (is?.more === was?.more && is?.tall === was?.tall && is?.up === was?.up ? was : is))
    }
    count.current()
  })
  useEffect(() => {
    const r = room.current, moved = () => count.current()
    r?.addEventListener('scroll', moved, { passive: true })
    return () => r?.removeEventListener('scroll', moved)
  }, [room, count])
  return mark && <div className="hol-more" data-testid="hol-more" style={{ height: mark.tall, marginTop: -mark.tall - 8 }}><span style={{ bottom: mark.up }}>↓ {mark.more} more</span></div>
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- one form for a new holiday and a changed one, its Save, "Save and add another" and the wait for a period to cover it share one set of state; split, the wait could press a Save of a form that no longer holds what he pressed
export function HolidayForm({ line, year, onClose }: {
  /** the line being changed; null = a new one */
  line: HolidayLine | null
  /** the year the list is showing — where a new one starts */
  year: number
  onClose: () => void
}) {
  const today = isoToday()
  /* a line being changed: its own day or run. A new one: nothing — he picks it (D671) */
  const first: Range | null = line ? { from: line.from, to: line.to } : null
  const [kind, setKind] = useState<Kind>(line ? line.kind : 'ph')
  const [name, setName] = useState(line ? line.name : '')
  /* ON GRID: what the calendars and the grid print for it. A line being changed shows what it prints now; left alone,
     a change keeps the short form the holiday had (the store's rule) — so only a box he TOUCHED is sent: null = never touched, so rubbing out the suggestion is a change like any other */
  const [short, setShort] = useState<string | null>(null)
  const [range, setRange] = useState<Range | null>(first)
  /* the month the calendar opens on while nothing is picked: today's on this year's list, January on another year's;
     after "Save and add another", the month of the day after the one just saved. The calendar keeps which month it is
     showing, so it is drawn afresh (`calKey`) when that moves */
  const [anchor, setAnchor] = useState(+today.slice(0, 4) === year ? today : `${year}-01-01`)
  const [calKey, setCalKey] = useState(0)
  const from = range ? range.from : ''
  /* THE RECORD "Save and add another" LAST WROTE, said only while the war holds exactly that: undone, deleted or changed elsewhere, the words go; back by Redo,
     so are they (his D4741). The record itself is asked for, never the list, where a neighbour or a twin would answer for it */
  const [saved, setSaved] = useState<{ said: string; at: HolidayRef } | null>(null)
  const savedSaid = saved && holidayStands(saved.at) ? saved.said : ''
  /* ANYTHING TYPED OR CHANGED in it since it opened (or since "Save and add another" saved what it held): the guard
     counts the form then (ui/guard.ts — his D2654 E1; the Calendar stayed open for it until his D2825 — a door now
     closes it and drops what was typed, until G1 asks first, D3349); a holiday refused because no leave period covers it
     is still held here, waiting, so it still counts */
  const [touched, setTouched] = useState(false)
  /* THE REASON HE WAS LAST GIVEN, by Save or Delete, till the form next changes — and nothing else is remembered. It is said only while the
     writer, asked at every paint (`ans`), still gives that same reason for what the form holds; once it does not (an Event row freed on
     the grid behind, a deleted holiday back by Undo), the published days are named again, before the Save that will go through.
     'noperiod' is the wait: kept, and saved by itself once a period covers its dates (the design of 28 Dec 26, picked of two: his D4597) */
  const [told, setTold] = useState<HolidayFail | ''>('')
  /* …BUT A SAVE TAKEN BACK AT THE STORE'S LAST STEP, which no planner knows of (a holiday that had not been saved was reported as saved: [HOLIDAY-SAVE-REFUSED-QUIET]): its own words,
     said until the form next changes or is saved again */
  const [notSaved, setNotSaved] = useState('')
  const tell = (r: HolidayResult | null) => {
    const late = !!r && !r.ok && r.reason === 'refused'
    setTold(!r || r.ok || late ? '' : r.reason); setNotSaved(late ? r.message : '')
  }
  /* what a save would hold, or the sentence that says what is missing */
  const draft = (): HolidayDraft | string => {
    if (!range) return 'Pick its day — or its first and last day — on the calendar.'
    const d: HolidayDraft = { kind, name, from: range.from, to: range.to }
    if (short !== null && (line || short.trim() !== '')) d.short = short
    return d
  }
  const held = draft()
  const ans: HolidayResult = typeof held === 'string' ? { ok: false, reason: 'bad', message: held } : holidayCheck(held, line)
  const now = ans.ok ? '' : ans.reason
  const waiting = told === 'noperiod' && now === told
  const why = notSaved || (told && now === told && !ans.ok ? ans.message : '')
  /* …and which kind of holiday it is: a new one, a changed one, or a new one kept waiting for a leave period. The guard's
     note named the form by it ("cancel the new holiday, or create its leave period" — D2729) until KR-5 took those words
     out; nothing reads it now — kept for G1-1 (KR-5 brief, Part B; ui/guard.ts workSay) */
  useGuardWork('holiday', touched, line ? 'changed' : waiting ? 'noleave' : 'new')
  /* G1-1 — ITS BOXES THAT DIFFER FROM HOW IT OPENED (his D3613 Q-B: one control one box — the kind, the name, On grid, the
     dates, however many days they hold; typed and put back, not counted — ui/guard.ts useGuardCount). "Save and add
     another" opens it afresh, so what it opened with then is its new start */
  const [base, setBase] = useState(() => ({ kind, name, short: line?.short ?? '', range }))
  useGuardCount('holiday', { boxes: (kind !== base.kind ? 1 : 0) + (name !== base.name ? 1 : 0) + ((short ?? base.short) !== base.short ? 1 : 0)
    + (JSON.stringify(range) !== JSON.stringify(base.range) ? 1 : 0) })
  /* THE ONE WAY A CONTROL CHANGES THE FORM. A real change takes the last refusal — and the last "Saved" note — down: they were about what the
     form held then. And it ends a wait: what is saved by itself is only ever what the form held when he pressed Save. A press that changes
     nothing (the kind already lit, the day already picked) is no change, and takes nothing down */
  const put = (to: Partial<{ kind: Kind; name: string; short: string | null; range: Range | null }>) => {
    const was = { kind, name, short, range }, is = { ...was, ...to }
    if (JSON.stringify(is) === JSON.stringify(was)) return
    setKind(is.kind); setName(is.name); setShort(is.short); setRange(is.range)
    tell(null); setSaved(null); setTouched(true)
  }
  /* eslint-disable react-doctor/no-adjust-state-on-prop-change -- Save is pressed by him, or once by the wait below the
     moment a period covers the day (THE WAIT): the press he already made, carried out — not state set after a prop
     changed; the form shows what that Save said, as it would have at his press */
  const save = (more: boolean, pressed: HTMLElement | null, asked = false) => {
    const d = draft()
    if (!asked && typeof d !== 'string' && askedFirst(holidayWould(d, line), pressed, () => !!form.current, () => save(more, pressed, true))) return
    toTop()
    /* where it will stand, asked before it is written: after, the answer is the next free row */
    const at = typeof d === 'string' || line ? null : holidayWhere(d)
    const r: HolidayResult = typeof d === 'string' ? { ok: false, reason: 'bad', message: d } : line ? holidayChange(line, d) : holidayAdd(d)
    tell(r)
    if (!r.ok || typeof d === 'string') { setSaved(null); return }
    if (!more) { onClose(); return }
    /* "Save and add another": the kind stays, the calendar is on the month of the day after with nothing picked, the
       name and its short form are cleared */
    const next = addDays(d.to, 1)
    setSaved(at ? { said: `Saved: ${name.trim() || holidayWord(kind)}, ${when(d.from, d.to)}.`, at } : null)
    setName(''); setShort(null); setRange(null); setAnchor(next); setCalKey(k => k + 1); setTouched(false)
    setBase({ kind, name: '', short: '', range: null })
  }
  /* eslint-enable react-doctor/no-adjust-state-on-prop-change */
  const remove = (pressed: HTMLElement | null, asked = false) => {
    if (!line || (!asked && askedFirst(holidayWould(null, line), pressed, () => !!form.current, () => remove(pressed, true)))) return
    toTop()
    const r = holidayRemove(line)
    tell(r)
    if (r.ok) onClose()
  }

  /* THE WAIT. While it waits, the run of uncovered dates its first day sits in is read at every paint (Days repaints on
     the war's signal); the moment a period holds its dates, the same Save is pressed for him. Refused by then for another reason
     (a period made inside its dates), it says so and stops waiting for good: a later change elsewhere never saves it unasked.
     AND IT ENDS AS IT IS PRESSED, whatever comes of it: where the save takes the holiday off the period the Leave War's event window stands on, "Discard what you typed?" comes first, hanging
     from Save, as the button he pressed is gone; Keep editing, and it is his to press again, never tried by itself (his D4991) */
  const gap = waiting ? gapOf(from) : null
  /* the words of the way out. They change while he looks, when a period is made or undone that covers a part of the year: said anew, so shown from the first line (his D4832) and fitted anew (below) */
  const wayOut = gap ? (wholeYear(gap) ? `Create the ${gap.from.slice(0, 4)} leave period` : `Add a leave period for ${gapSaid(gap)}…`) : ''
  /* only a public holiday moves OIL — an Off day earns nothing (D21) — and only on days that can take it: dates a Save would refuse
     (every Event row used, a period's edge inside them) put no day out of date. Dates no period covers yet are no such refusal, as they are
     kept and saved once one is made; nor is a box to put right (a name, On grid), so the dates alone are asked */
  const dates = kind === 'ph' && range ? holidayCheck({ kind, name: '', from: range.from, to: range.to }, line) : null
  const outdate = range && dates && (dates.ok || dates.reason === 'noperiod') ? outOfDateSaid(holidayOutOfDate(range.from, range.to)) : ''
  useEffect(() => {
    if (told !== 'noperiod' || now === 'noperiod') return
    if (!now) { setTold(''); save(false, saveAt.current) }
    // eslint-disable-next-line react-doctor/no-adjust-state-on-prop-change -- the wait he asked for ends for good the moment a period makes it impossible: read off `now` alone it would start again by itself once that period went, and save a holiday nobody was still told is kept
    else setTold(now)
    // eslint-disable-next-line react-hooks/exhaustive-deps, react-doctor/exhaustive-deps -- fires on the moment of cover; `save` is this paint's own
  }, [told, now])
  /* never refused from here: the button stands only while no period touches that year at all (`wholeYear`), and an admin alone has this form */
  const createYear = () => { createOilPeriodFor(from.slice(0, 4)) }
  /* WHAT IS SAID LIES OVER THE FORM AND TAKES NO ROOM IN IT (his D4741), so nothing moves as it comes, goes or wraps anew. The one figure kept is the tallest it
     has been in this opening: the empty space under the dates, so the last of them can be swiped out from under it. It only grows, and growing there moves nothing.
     Read whenever the message's own height changes, not when the form is drawn: a phone turned draws nothing anew (29 Dec 26). ui/scheduler/23-days.css `.hol-form`.
     With it, the two things only the form's OWN WINDOW knows and the style cannot ask: `--left`, the room it leaves above the buttons (it is held shorter the lower
     it is dragged), which says how much may show before what is said scrolls inside itself (`data-tight` while it does: his D4746, D4748); and `--bar`, the room the browser
     keeps in it for a scroll bar. No message changes either */
  const form = useRef<HTMLDivElement>(null), room = useRef<HTMLDivElement>(null), fitted = useRef(() => {}), marked = useRef(() => {})
  /* THE KEYS ARE NEVER LEFT ON THE WAY OUT WHERE THE FORM HAS PUT IT OUT OF SIGHT, NOR ON NOTHING WHERE THE FORM HAS TAKEN IT DOWN (the design guide, part 2; the redesign of
     31 Dec 26). The way out is the one control here that lives in what scrolls by itself (`toTop`: his D4832), that the form's own fitting may put under the fold (`fit`), and
     that comes and goes with what is said. So the form says where the keys rest, Save, always in sight, and sees to it at every moment the FORM could leave them wrong, each
     before the next key can land:
     - as it puts what is said back to its first line (`toTop`), or fits it anew to a window dragged lower (`fit`), with the keys on the way out (`keysSeen`);
     - as it takes the way out down with the keys on it (`hadWay`, read while it is drawn, before the button goes: a button taken off the page leaves them on nothing);
     - as a window opened from the way out closes and gives them back (ui/sheetfocus.ts useKeysRest), the way out by then out of sight or gone.
     Tab and Shift+Tab are the browser's own: it brings the button into sight as it gives it the keys. His own swipe of the messages is his own too, as on any page.
     The first cure asked a frame after the button took the keys, since a browser tells the button first and scrolls after; within that frame a second Enter opened the
     New period window again, unseen */
  const wayAt = useRef<HTMLButtonElement>(null), saveAt = useRef<HTMLButtonElement>(null)
  const hadWay = typeof document !== 'undefined' && !!document.activeElement?.closest('.hol-wait')
  const toTop = (went = false) => {
    if (room.current) room.current.scrollTop = 0
    marked.current()
    const on = document.activeElement
    if (wayAt.current) keysSeen(room.current, wayAt.current, saveAt.current)
    else if (went && (!on || on === document.body)) saveAt.current?.focus({ preventScroll: true })
  }
  useKeysRest(form, had => (had && (had !== wayAt.current || waySeen(room.current, had)) ? had : saveAt.current))
  useLayoutEffect(() => {
    const f = form.current, r = room.current
    if (!f || !r || typeof ResizeObserver === 'undefined') return
    const body = f.closest<HTMLElement>('.win-body'), foot = r.parentElement
    if (!body || !foot) return
    let tallest = 0
    const put = (n: HTMLElement, k: string, px: number) => { const v = `${px}px`; if (n.style.getPropertyValue(k) !== v) n.style.setProperty(k, v) }
    const fit = () => {
      put(body, '--bar', body.offsetWidth - body.clientWidth)
      if (body.clientHeight) put(f, '--left', Math.max(0, body.clientHeight - foot.offsetHeight))
      /* asked without the room the mark takes beside a line, or a message that wraps only for that room would keep it there; and with the way out's foot whole (next), so that the
         answer is the same however he came here */
      const at = r.scrollTop
      r.removeAttribute('data-low'); r.removeAttribute('data-cut')
      const tight = r.scrollHeight > r.clientHeight + 1
      r.toggleAttribute('data-tight', tight)
      r.toggleAttribute('data-low', tight && r.clientHeight < ONE_LINE)
      /* THE END OF WHAT IS SAID SHOWS THE WAY OUT'S WORDS WHOLE, ALL LINES OF THEM. Swiped to its end, the box shows its last pixels: the button's words, and under them the button's
         own foot and the amber box's. Where the box is too low for both, the foot gives way and not the words: so much of it (`--cut`, `data-cut`: ui/scheduler/23-days.css) is left
         out of what scrolls. At its lowest the box has 29: one line of ours and the foot ask for 28, nothing is cut; two lines, on a narrow phone, ask for 36, and 7 of the foot's 8 go.
         Measured as it will stand (`data-low` has taken the amber box's own space under the button away) */
      const way = tight ? r.querySelector('.hol-wait .abtn') : null
      let cut = 0
      if (way) {
        const g = document.createRange()
        g.selectNodeContents(way)
        const words = g.getBoundingClientRect(), end = way.parentElement!.getBoundingClientRect().bottom
        cut = Math.max(0, Math.min(Math.floor(end - words.bottom), Math.ceil(end - words.top - r.clientHeight)))
      }
      put(r, '--cut', cut)
      r.toggleAttribute('data-cut', cut > 0)
      /* asked so, the messages are shorter for a moment, and the browser pulls a swipe near their end up by as much (9 to 17px, 31 Dec 26) */
      if (r.scrollTop !== at) r.scrollTop = at
      if (r.offsetHeight > tallest) { tallest = r.offsetHeight; put(f, '--room', tallest) }
      marked.current()
      /* (a window dragged lower puts the way out under the fold: the keys are not left on it) */
      keysSeen(r, wayAt.current, saveAt.current)
    }
    fit()   // before the first paint
    fitted.current = fit
    const ro = new ResizeObserver(fit)
    for (const n of [r, body, foot]) ro.observe(n)
    return () => ro.disconnect()
  }, [])
  /* WHAT IS SAID ANEW IS SHOWN FROM ITS FIRST LINE, before the paint: swiped down, its place kept the swipe and why Save did not save came above what shows; and the box
     may stay just as tall while more is said in it, which no observer tells (the reads of 30 Dec 26). `save` and `remove` do it too, for a refusal that has not changed */
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-doctor/exhaustive-deps -- on what is SAID alone: `hadWay` is this drawing's own reading of where the keys are, and listed here the messages would go back to their first line whenever the keys came or went
  useLayoutEffect(() => { fitted.current(); toTop(hadWay) }, [why, outdate, savedSaid, waiting, wayOut])

  /* its ✕ and Escape ask "Discard what you typed?" at two boxes changed, Cancel never (his D3413 140 A — FloatWindow's `asks`) */
  return (
    <FloatWin id="holiday" title={line ? 'Change a holiday' : 'Add a holiday'} testid="win-holiday" className="everywin holwin" onClose={onClose} asks={['holiday']}>
      <div className="hol-form" ref={form}>
      {/* "OFF DAYS STAY EACH SQUADRON'S OWN" (his D2190 point 2 — the approved drawing b1-8, redraw-b1.mjs b8): at the
          right of the Kind label, on its own row so the window grows no taller, in the Days window's hint look; an Off
          day stays a dated entry of one squadron's. The label's word alone names the group; the line describes it. */}
      <div className="every-lab hol-kind-lab">
        <span id="holKindLab">Kind</span>
        <span className="hol-kind-hint" id="holKindHint" data-testid="hol-kind-hint">Off days stay each squadron's own</span>
      </div>
      <div className="every-seg two" role="group" aria-labelledby="holKindLab" aria-describedby="holKindHint">
        {(['ph', 'off'] as const).map(k => (
          <button
            key={k}
            type="button"
            className={'every-opt' + (kind === k ? ' lit' : '')}
            data-testid={`hol-kind-${k}`}
            aria-pressed={kind === k}
            onClick={() => put({ kind: k })}
          >{k === 'ph' ? 'Public holiday' : 'Off day'}</button>
        ))}
      </div>

      <div className="hol-row">
        <label className="hol-f grow">
          <span className="every-lab">Name</span>
          {/* the empty box shows the word it will be saved under */}
          <input type="text" className="every-date" data-testid="hol-name" maxLength={MAX_HOLIDAY_NAME} placeholder={holidayWord(kind)} value={name}
            autoComplete="off" onChange={e => put({ name: e.target.value })} />
        </label>
        <label className="hol-f short">
          <span className="every-lab">On grid</span>
          {/* a NEW holiday's box shows the suggestion until he types in it - it follows the name, as the Event sheet's
              does (D652 reading 1; it stayed empty until the calendar job's bug check, 8 Oct 26). Untouched, nothing
              is sent and the store makes the same short form. A line being changed shows what it prints now. */}
          <input type="text" className="every-date" data-testid="hol-short" maxLength={3} value={short ?? (line ? line.short ?? '' : holidayShortHint(kind, name))} autoComplete="off" autoCapitalize="characters"
            title="What the calendars and the Leave War grid print for it — one to three letters or digits"
            onChange={e => put({ short: e.target.value.toUpperCase() })} />
        </label>
      </div>

      <div className="every-lab">Dates</div>
      {/* the Leave War's own range calendar (D671); `data-from` / `data-to` say what is picked, for the tests */}
      <div className="hol-cal" data-testid="hol-dates" data-from={range ? range.from : ''} data-to={range ? range.to : ''}>
        <RangePicker key={calKey} testid="holcal" anchor={anchor} value={range} onChange={r => put({ range: r })} />
      </div>

      <div className="hol-gap" />
      {/* the foot, in sight while the form scrolls under it: with the calendar in it the form is taller than a short phone, and
          what is said, Save, and Delete on a line being changed, must never be under the fold */}
      <div className="hol-foot">
      {/* WHAT THE FORM SAYS — why the last Save was refused, as long as that is true or until the next change; else R32: the
          published days, named before the save; else "Saved". Nothing said, nothing drawn */}
      <div className="hol-room" data-testid="hol-room" ref={room}>
        {why && !(waiting && outdate) ? <p className="every-err" data-testid="hol-err" role="alert">{why}</p>
          : outdate ? <p className="hol-saved" data-testid="hol-outdate" role="status">{outdate}</p>
            : savedSaid ? <p className="hol-saved" data-testid="hol-saved" role="status">{savedSaid}</p> : null}
        {/* kept for want of a period, with a box of its own below: the days are still to be named, as it saves itself once there is one */}
        {why && waiting && outdate && <p className="every-err" data-testid="hol-err" role="alert">{why}</p>}
        {waiting && gap && (
          <div className="hol-wait">
            {/* his D2900 (settling D2837's words): the waiting holiday is held only by this open form — its ✕, the Calendar's ✕
                and a squadron switch all drop it — so the line says "only while this window stays open", never "kept here" */}
            <p className="hol-waiting" data-testid="hol-waiting" role="status">It is kept only while this window stays open, and saved by itself as soon as a leave period covers it.</p>
            {/* one button, whichever it says: the keys stay on it as a leave period made elsewhere changes its words */}
            <button ref={wayAt} type="button" className="abtn" data-testid={wholeYear(gap) ? 'hol-wait-create' : 'hol-wait-period'}
              onClick={() => (wholeYear(gap) ? createYear() : openNewPeriod(gap.from, gap.to))}>{wayOut}</button>
          </div>
        )}
        <MoreSaid room={room} count={marked} />
      </div>
      <div className="every-acts three hol-acts">
        {line
          ? <button type="button" className="abtn danger" data-testid="hol-delete" aria-label={`Delete this ${KIND_SAID[line.kind]}`} onClick={e => remove(e.currentTarget)}>Delete</button>
          : <button type="button" className="abtn" data-testid="hol-cancel" onClick={onClose}>Cancel</button>}
        {line
          ? <button type="button" className="abtn" data-testid="hol-cancel" onClick={onClose}>Cancel</button>
          : <button type="button" className="abtn" data-testid="hol-save-more" onClick={e => save(true, e.currentTarget)}>Save and add another</button>}
        <button ref={saveAt} type="button" className="abtn primary" data-testid="hol-save" onClick={e => save(false, e.currentTarget)}>Save</button>
      </div>
      </div>
      </div>
    </FloatWin>
  )
}
