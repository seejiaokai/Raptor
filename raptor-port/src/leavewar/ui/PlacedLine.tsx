/* WHO PLACED AN ENTRY AND WHO DECIDED IT — the bid windows' "Placed · Decided" line (the Leave War overhaul's M4, 8.6;
   drawn full/r7-13-entry-desk, held back from M3; D629's precedent: every input shows who placed it and when).

   One line an entry on the day — a morning and an afternoon are two (his D1315: what the window shows about what a day
   holds, it shows for every entry): "Placed Ranger · Mon 5 Jan, 09:12 · Approved Saber · Thu 8 Jan, 08:40". Read off
   the records themselves:
   · a request — its own `placedBy` / `placedAt`; refused, its `decidedBy` / `decidedAt`;
   · leave the war approved — the Input, which keeps the request's placer as `lwBy` / `lwAt` and whose own `by` / `at`
     name the APPROVER (leavewar/sync.ts doorApprove).
   A request saved before M4 carries no stamp: the line says nothing it does not know (no dash in a window — Approvals
   prints one in its column). Drawn compact, round 3's way: no row label, small grey words, the names in ink.

   EVERY LINE OF THE BID WINDOW STARTS WITH ITS LEAVE (his D4113, D4114, D4119 — round 15, step 5; the approved drawing
   docs/mock/2026-12-15-lw-refused-note/): its code as the grid's own box — a refused bid's struck out — then "(AM)" or
   "(PM)" where it is half a day, even when it is the day's only entry: "LL (PM) · Placed Ranger · … · Refused Saber · …".
   So the window says which leave was refused whether or not its note shows. The day's list, whose lines already start
   with their leave, keeps the bare `PlacedOne` (the agent's reading of D4114).

   A REFUSED BID'S REMARK AND FILES, READ ONLY, ON ONE QUIET LINE UNDER ITS LINE (his D4115): its remark in quotes and a
   paperclip with the count, which opens its files to look at. The Remarks box and the Document button below are the new
   bid's, empty (BidPicker.tsx). */
import { placedFacts, type PlacedFacts } from './placedfacts'
import { EntryBox } from './BidBits'
import { ClipIcon } from '../../ui/icons'
import { openInputDocs, requestDocRow } from '../sync'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
/** "Mon 5 Jan, 09:12" — the moment, in the app's day-first voice */
function whenWords(ms: number): string {
  const d = new Date(ms)
  return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/* what the day's entries say of who placed and decided them: `placedFacts` (ui/placedfacts.ts) */

/** "Placed Ranger · Mon 5 Jan, 09:12 · Approved Saber · Thu 8 Jan, 08:40" — the words themselves */
function PlacedWords({ f }: { f: PlacedFacts }) {
  return (
    <>
      {f.placed && <>Placed <b>{f.placed.who || '—'}</b> · {whenWords(f.placed.at)}</>}
      {f.placed && f.decided && ' · '}
      {f.decided && <><span className={f.decided.what === 'Approved' ? 'bp-ok' : 'bp-no'}>{f.decided.what}</span> <b>{f.decided.who || '—'}</b>{f.decided.at !== undefined && <> · {whenWords(f.decided.at)}</>}</>}
    </>
  )
}

/** one entry's words — "Placed Ranger · Mon 5 Jan, 09:12 · Approved Saber · Thu 8 Jan, 08:40" (the day's list) */
export function PlacedOne({ f }: { f: PlacedFacts }) {
  return <span className="bp-placedline"><PlacedWords f={f} /></span>
}

/** THE BID WINDOWS' LINE: led by its leave and half (D4113, D4114, D4119) — and, in the several-people window, by whose it
 *  is, his name first (D4120): "Ranger · LL · Placed Ranger · Mon 5 Jan, 09:15 · Refused Saber · Mon 5 Jan, 09:15" */
export function PlacedLed({ f, who }: { f: PlacedFacts; who?: string }) {
  return (
    <span className="bp-placedline" data-testid="bid-placed-line">
      {who && <><b className="bp-placedwho">{who}</b>{' · '}</>}
      {/* the leave and its half never part at a line's end */}
      {f.leave && <><span className="bp-placedlead"><EntryBox code={f.leave.code} fill={f.leave.fill} place="whole" />{f.leave.half ? ` (${f.leave.half === 'am' ? 'AM' : 'PM'})` : ''}</span>{' · '}</>}
      <PlacedWords f={f} />
    </span>
  )
}

/** THE REFUSED BID'S OWN REMARK AND FILES, READ ONLY (his D4115): one quiet line — nothing where it holds neither */
export function RefusedWordsLine({ f, personId, date }: { f: PlacedFacts; personId: string; date: string }) {
  const rec = f.refused
  const remarks = String(rec?.remarks ?? '').trim()
  const docIds = rec?.docIds ?? []
  if (!rec || (!remarks && !docIds.length)) return null
  return (
    <span className="bp-refwords" data-testid="bid-refused-words">
      <span className="bp-refwords-text">{remarks ? <>Refused bid’s remarks: “{remarks}”</> : <>Refused bid’s {docIds.length > 1 ? 'Documents' : 'Document'}</>}</span>
      {docIds.length > 0 && (
        <button type="button" className="abtn docbtn has bp-refclip" data-testid="bid-refused-docs"
          title={docIds.length > 1 ? `Open the refused bid’s ${docIds.length} files` : 'Open the refused bid’s file'}
          aria-label={docIds.length > 1 ? `The refused bid’s ${docIds.length} files` : 'The refused bid’s file'}
          onClick={() => openInputDocs(requestDocRow({ personId, code: rec.code, from: date, to: date, docIds, remarks, placedBy: rec.placedBy, placedAt: rec.placedAt }))}>
          <ClipIcon /><span>{docIds.length}</span>
        </button>
      )}
    </span>
  )
}

export function PlacedLine({ personId, date }: { personId: string; date: string }) {
  const facts = placedFacts(personId, date)
  if (!facts.length) return null
  return (
    <div className="bidsheet-row bp-placed" data-testid="bid-placed">
      {facts.map(f => (
        <span className="bp-placedentry" key={f.key}>
          <PlacedLed f={f} />
          <RefusedWordsLine f={f} personId={personId} date={date} />
        </span>
      ))}
    </div>
  )
}
