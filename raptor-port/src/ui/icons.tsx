/* Shared inline-SVG glyphs for the toolbar buttons, so the calendar icon has
   ONE definition (the schedule seg, the mobile bar and the board's #sbCal all
   render the same one) and the board's History toggle reads as history rather
   than as a bare clock (owner, 22 Aug 26 — "the left button doesn't look like a
   calendar. the time button doesn't look like a history button"). Both are
   Lucide-style line glyphs sized by `.btnglyph`. */

import { PEN_INNER } from './pen'
import { GEAR_INNER, REORDER_INNER, TEMPLATES_INNER, RESET_INNER, PHONE_INNER, DESKTOP_INNER, TICKET_INNER, EXPAND_INNER, COMPACT_INNER } from './glyphs'

/* ROUND 4'S DRAWN MARKS (owner D1703, D1704, D1707, 5 Nov 26): each drawn from its one source, `ui/glyphs.ts`, which the
   builders that print a button as text share. Sized and coloured where each stands — `.btnglyph`'s own grey is for a bare
   icon button; inside a button that says something, the mark takes the button's colour (the CSS beside each).
   A class may be passed where a page sizes its marks its own way — the Tracker's `trkglyph` ([TRK-KEPT-COPIES], 8 Nov 26:
   it kept copies of these drawings for a standalone export, gone since D1538); with none, the markup is as before
   (`icons-markup.test.tsx`). */
type Cls = { className?: string }
function Drawn({ inner, className = 'btnglyph' }: { inner: string } & Cls) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      // react-doctor-disable-next-line react-doctor/dangerous-html-sink -- the marks' drawings are fixed text in the app's own code (ui/glyphs.ts), never anything typed or stored
      dangerouslySetInnerHTML={{ __html: inner }} />
  )
}
/** The one settings gear (D1509, D1707). */
export const GearIcon = ({ className }: Cls = {}) => <Drawn inner={GEAR_INNER} className={className} />
/** Reorder — every ⇅ (D1703). */
export const ReorderIcon = ({ className }: Cls = {}) => <Drawn inner={REORDER_INNER} className={className} />
/** Templates — a page of blocks (D1703). */
export const TemplatesIcon = () => <Drawn inner={TEMPLATES_INNER} />
/** Reset — an arrow turning back (D1703). */
export const ResetIcon = ({ className }: Cls = {}) => <Drawn inner={RESET_INNER} className={className} />
/** The phone board's layout switch (D1703). */
export const PhoneIcon = () => <Drawn inner={PHONE_INNER} />
export const DesktopIcon = () => <Drawn inner={DESKTOP_INNER} />
/** OIL's own mark, a ticket (D1704). */
export const TicketIcon = () => <Drawn inner={TICKET_INNER} />

/** A day-grid calendar: two binding posts, a header divider, and date dots —
 *  unmistakable at 16–20px where a plain rounded rectangle was not. */
export function CalIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2v4M16 2v4M3 9.5h18" />
      <rect x="3" y="4.5" width="18" height="17" rx="2.5" />
      <path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
    </svg>
  )
}

/** DAY FLYING and NIGHT FLYING, as the calendars of the Inputs / SANS job draw them (owner, D577: "sun means day flying
 *  and moon means night flying"; D635: the SETTINGS icon is the app's gear and must never read as a sun, because on
 *  these calendars the sun means this). Sized by their own class — `.fly-ico` — not `.btnglyph`: they sit inside a
 *  date's small button, not a toolbar's. */
export function SunIcon() {
  return (
    <svg className="fly-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </svg>
  )
}
export function MoonIcon() {
  return (
    <svg className="fly-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
    </svg>
  )
}

/** A spreadsheet file: the folded-corner document with a small table inside —
 *  the grid says "Excel" at 16px where lettering would blur to noise. */
export function XlsIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <rect x="7.5" y="12" width="9" height="6.5" />
      <path d="M7.5 15.25h9M12 12v6.5" />
    </svg>
  )
}

/** A document file with text lines and a download arrow — "get this page as a
 *  document", no lettering for the same at-16px reason as XlsIcon. */
export function PdfIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 12h8M8 15h8" />
      <path d="M12 17v3.5M10 18.5l2 2 2-2" />
    </svg>
  )
}

/** A highlighter marker — the angled chisel-tip pen over a short baseline
 *  stroke (the Lucide "highlighter" shape) — for the Highlight filter's label
 *  and its phone fold toggle: a pen that MARKS things, not a search or an
 *  edit, which is exactly what the chips do to the pucks. */
export function HlIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 11-6 6v3h9l3-3" />
      <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
    </svg>
  )
}

/** A search magnifier — the Lucide line glyph, so the phone search boxes read
 *  as one of the toolbar's own muted line icons instead of the glossy full-
 *  colour native 🔍 emoji they used to print (owner, 23 Aug 26). The Tracker's
 *  three search boxes wear it too, with their own class (owner D1900, 8 Nov 26). */
export function SrchIcon({ className = 'btnglyph' }: Cls = {}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

/** The standard "history" glyph — a clock with a counter-clockwise arrow — so
 *  the board's History toggle no longer reads as a plain clock. */
export function HistIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v5h5" />
      <path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  )
}

/* ---- Admin category-rail glyphs (owner, 25 Aug 26) — the same Lucide-style
   line family as the toolbar icons above, so the settings rail reads as one
   of the app's own surfaces rather than a bolted-on console. ---- */

/** Two people — the Manage-users category. */
export function UsersIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13A4 4 0 0 1 16 11" />
    </svg>
  )
}

/** A map pin — the Squadrons category (the places the squadrons are at): the 19 Nov drawing's own tile icon, drawn
    again in pictures b1-3 and p7, so it never shares Users' people (one thing, one icon — D1134). */
export function MapPinIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  )
}

/** A painter's palette — the Display category (how things look on his own screen: the bell section's step BL2), drawn as
    the approved drawing e3g draws its tile (scripts/handpass/n176/draw-r5b-display.mjs). */
export function PaletteIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <circle cx="8.5" cy="10" r="1.3" />
      <circle cx="12" cy="7.5" r="1.3" />
      <circle cx="15.5" cy="10" r="1.3" />
      <path d="M12 21a2.5 2.5 0 0 1 0-5h2.5" />
    </svg>
  )
}

/** Three sliders — the Squadron-configuration category (templates & policy). */
export function SlidersIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" />
      <path d="M1 14h6M9 8h6M17 16h6" />
    </svg>
  )
}

/** A database cylinder — the Data & persistence category. */
export function DatabaseIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v6c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      <path d="M3 11v6c0 1.66 4 3 9 3s9-1.34 9-3v-6" />
    </svg>
  )
}

/** An up-arrow rising from a tray — attach/upload a supporting document
 *  (the medical inputs' mandatory paperwork). Lucide "upload" shape. */
/* EXPORT'S ARROW (D1501, M5b round 1 — the one new glyph his page named): the Document button's own tray with its arrow
   turned down, for the Calendar window's "Export sheet" beside "Import sheet" */
export function DownloadIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3" />
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
    </svg>
  )
}

export function UploadIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3" />
      <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" />
    </svg>
  )
}

/** A paperclip — "this row carries a document"; tapping it opens the viewer.
 *  Lucide "paperclip" shape, drawn in the same 2px line as its siblings. */
export function ClipIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  )
}

/** A first-aid cross in a rounded square — the Medical view's own glyph:
 *  medical, not "add" (the cross sits boxed, never bare). */
export function MedIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  )
}

/** Lines of a list — the Inputs tab's List, beside the calendar glyph of its switch (owner D620, D626, 7 Oct 26). */
export function ListIcon({ className = 'btnglyph' }: Cls = {}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  )
}

/** A funnel — the Inputs tab's filters, folded behind one button on a phone. */
export function FilterIcon() {
  return (
    <svg className="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" />
    </svg>
  )
}

/** The app's one pencil (owner D1134, 21 Oct 26 — his solid pencil, tip at the bottom right, D1133; the drawing and
 *  why it is drawn, never typed: `ui/pen.ts`). Used on every button that edits, and inside an input's title box (D919:
 *  inside the box at its right end — there sized by `.inped-pen svg`). `solo` where it is the button's only mark; the
 *  Tracker passes its own class, `trkglyph trkpen` (Drawn's note, above). */
export function PenIcon({ solo = false, className = 'pen-ic' }: { solo?: boolean } & Cls = {}) {
  return (
    <svg className={className + (solo ? ' solo' : '')} viewBox="0 0 24 24" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: PEN_INNER }} />
  )
}

/* The squadron's mark at the left of the top bar (Shell.tsx) — made one drawing on 8 Nov 26 (React Doctor's
   duplicate-jsx-subtree) when the guest page's bar drew it too; that page went with the guest view (D2239). Its
   number is handed in — the schedule in view's, never a written-in "142" (ui/topbits.tsx SqnMark). `menu`: the mark is
   the Schedules menu's button (ui/SquadronMenu.tsx) — its number reads "142 ▾", the ▾ drawn by the style sheet so the
   number's own text stays the number; a span then, as a button holds no block. */
function MarkInner({ num }: { num: string }) {
  return <>
    <svg className="rglyph" viewBox="0 -2 60 64" aria-hidden="true"><path d="M3 8 Q4.9 38.3 24 62 Q11.5 35.8 3 8 Z M16 0 Q17.4 35.0 42 60 Q26.6 31.0 16 0 Z M31 -2 Q36.4 23.5 58 38 Q42.9 19.1 31 -2 Z" /></svg>
    <span className="tx"><span className="k">{num}</span><span className="v">TALON</span></span>
  </>
}
export function TalonMark({ num, menu }: { num: string; menu?: boolean }) {
  return menu ? <span className="mark menu"><MarkInner num={num} /></span> : <div className="mark"><MarkInner num={num} /></div>
}
/** The Inputs calendar's expand and compact (D1792 (b)): arrows out, arrows in. */
export const ExpandIcon = () => <Drawn inner={EXPAND_INNER} />
export const CompactIcon = () => <Drawn inner={COMPACT_INNER} />
