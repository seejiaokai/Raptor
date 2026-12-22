import { VIEW_RESET, OILWAIT } from '../state/view'
import { DAYS } from '../engine/data'
import { daySnapOf } from '../engine/publish'
/* Which pop-ups are open — module state so the delegated click routing can
   open them; the components read it and re-render via the store version. */
export let DAYPOP: number | null = null
export function setDayPop(di: number | null) { DAYPOP = di }
export let INSIGHTS = false
export let INSIGHTS_ALL = false
export function setInsights(on: boolean) { if (!on || !INSIGHTS) INSIGHTS_ALL=false; INSIGHTS = on }
export function setInsightsAll(on: boolean) { INSIGHTS_ALL=on }
/* the airspace/traffic popup: which wave it is looking at, as 'di|gi' — and THAT WAVE'S OWN HIDDEN ID (`AIRRID`, the rid
   every row carries — engine/rowids.ts), taken as it opens. Since the top bar's Undo and Redo can be pressed with the
   window up ([TRAFFIC-WIN-COVERS-UNDO], 30 Oct 26), an undo can put a wave back in front of this one, or take this one
   away: the window follows its wave by the id (Modals.tsx airGo — `reKeyAir` writes its new place), and closes when the
   wave is gone, never showing another wave's traffic under this one's place. */
export let AIRKEY: string | null = null
export let AIRRID = ''
/* …AND THE VERSION ITS BUTTON WAS DRAWN IN ([TRAFFIC-FROZEN], his D3141, 3 Dec 26). A frozen face — View-only Sched's
   issued day, a look at an older version or a saved plan on Edit Schedule — draws its Traffic button with the version it
   shows (`data-airver`, html.ts); the window then reads THAT version's wave (engine/publish.ts daySnapOf), read only,
   never the live working copy: a member reading the issued day was handed traffic typed for the next amendment and not
   yet published, and a wave added in front of it in the working copy made issued "WAVE 1" open another wave's list.
   Null for a live face (Edit Schedule's working copy, View-only's working draft, the board's live day). */
export let AIRVER: string | null = null
/* the wave list the window reads: the version's own when it carries one (null when that version no longer resolves —
   an unpublish, an undo — so the window closes), else the live day's */
export function airWaves(di: number): any[] | null {
  if (AIRVER != null) { const s = daySnapOf(di, AIRVER); return s && s.d ? (s.d.waves || []) : null }
  const d = DAYS[di]; return d ? (d.waves || []) : null
}
export function setAirKey(k: string | null, ver?: string | null) {
  AIRKEY = k
  AIRVER = k && ver ? String(ver) : null
  const [di, gi] = k ? k.split('|') : []
  const w = k ? airWaves(+di!)?.[+gi!] : null
  AIRRID = w && typeof w.rid === 'string' ? w.rid : ''
}
/* the same wave, found at another place — its id kept */
export function reKeyAir(k: string) { AIRKEY = k }
/* the Manage-users modal flag lived here until 23 Aug 26 — Manage users is a
   section of the Admin PAGE now (ui/AdminPage.tsx), so there is no popup
   state to hold: the page unmounts with the session like every other page. */
/* the Duty-templates editor (owner, 13 Aug 26) — opened from the "+ Block"
   picker's pencil. A plain on/off flag; the component keeps its own selected
   template locally, because that is ephemeral view state, not schedule state. */
export let TPLEDIT = false
export function setTplEdit(on: boolean) { TPLEDIT = on }
/* the Flying-waves sheet (owner, 25 Aug 26; unified 30 Aug 26) — opened from the
   "+ Wave" picker's single gear (and the Admin config button). One sheet that both
   edits the wave templates and shows / hides / deletes what appears in the picker,
   so the old separate ⚙ Manage sheet (WAVEMANAGE, retired 30 Aug 26) is folded in.
   Same shape as TPLEDIT: a plain on/off flag, the component keeps its own selected
   template locally. */
export let WAVEEDIT = false
export function setWaveEdit(on: boolean) { WAVEEDIT = on }
/* The Day-templates editor (owner, 15 Aug 26) — opened from the day-templates
   picker's pencil, on either entry point (the board or the edit week's
   sign-off strip), or straight after "Save this day as a template" so the
   owner can rename what he just captured without a second tap to find it.
   `false` closed, `true` open on whatever the modal already had selected (or
   its first template), a string open PRE-SELECTED on that template's id — the
   filter-is-the-open-state idiom HISTLIST already uses above, so there is no
   second flag tracking "which one to select on open" that could fall out of
   step with this one. */
export let DAYTPLEDIT: false | true | string = false
export function setDayTplEdit(v: false | true | string) { DAYTPLEDIT = v }
/* The Drafts manage modal (owner, 15 Aug 26) — opened from the drafts menu's
   pencils, on either surface. Unlike DAYTPLEDIT it must carry the DAY: drafts
   are per-day, so the modal is scoped to the day whose menu opened it. `id`
   optionally pre-selects one draft (a row's own pencil), the same open-
   pre-selected idiom DAYTPLEDIT's string form carries. */
export let DRAFTSEDIT: null | { di: number, id?: string } = null
export function setDraftsEdit(v: null | { di: number, id?: string }) { DRAFTSEDIT = v }
/* The "Set default order?" snackbar (owner, 29 Aug 26 pt.3 — the in-place drag
   that replaced the Arrange sheet). After an admin drags a section into a new
   place, an actionable snackbar offers to make that day's order the squadron's
   house default (engine/order.ts SEC_DEFAULT) so every un-arranged day follows
   it henceforth. Holds the DAY INDEX that was just re-ordered — accept reads that
   day's current secOrder as the new default. null = no offer showing.
   DEFINED IN state/view.ts and re-exported here (31 Aug 26 bug pass): it is
   keyed by day index, so it must be cleared when the week/session/page changes
   or it would apply to the wrong day — those reset paths live in state and
   cannot reach into ui/pops, so the flag moved to view.ts where they sweep it. */
export { SECDEFOFFER, setSecDefOffer } from '../state/view'
/* The one personal input being edited from the week or the board (owner,
   10 Aug 26). The INPUT OBJECT, never its index or its content key: undo is
   still live under the modal and renumbers INPUTS, and the key is built from
   the very fields the dialog exists to change. */
export let INPEDIT: any = null
/* `refound`: the SAME record, found again by its id after a save tried and thrown away put the list back as new objects
   (ui/inputedit.tsx giveBackCuts — D1023) — the window keeps what was typed rather than starting again. Any other call
   clears it. */
export let INPEDIT_REFOUND = false
export function setInpEdit(r: any, refound = false) { INPEDIT = r; INPEDIT_REFOUND = refound }
/* The OIL-ask hand-off (owner, 28 Aug 26 — the bell's "review your weekend/PH
   input" tap): the IID of the input whose OIL question should open as soon as
   the editor mounts on that row. The iid, never the row object — the tap may
   land after an undo reminted every row, and InputEditor re-resolves through
   inpById at open. One-shot: the editor clears it as it consumes it. */
export let OILASK: string | null = null
/* …RAISED FROM THE INPUT'S ROW ON THE SCHEDULE (ui/reqdoor.ts → ui/inputedit.tsx askOilIfPending(r, true); first
   `[GROUP-INPUT-ONE-ROW]`, D744 — "for that one man's answer alone", which D762 left nothing to ask: an input has ONE
   answer). Set with the hand-off and consumed with it: the editor opens the sheet for the INPUT's one question, and
   the dialog closes when it is answered or cancelled, because whoever put the person on the row was on the schedule,
   not in the input's window. */
export let OILOWN = false
/* …AND THE DAYS THE QUESTION IS ABOUT (chat 507's row 8, 22 Dec 26 — D762, D782): the bell names the days it still holds, and the
   window asks those alone — asked every day of the input, an answer to Saturday's question rewrote Friday's too. null: the
   whole input, as a filing's question is. Set and consumed with the hand-off. */
export let OILDAYS: readonly string[] | null = null
export function setOilAsk(iid: string | null, own = false, days: readonly string[] | null = null) { OILASK = iid; OILOWN = !!iid && own; OILDAYS = iid ? days : null }
/* A MEDICAL MOVED BY A DRAG OR A REASSIGN, waiting on its question (the absence-record re-test, AB4, 26 Sep 26): the
   Inputs calendar's chip drag and the schedule's reassign hand a medical move that would overlap a different-type
   medical — or an upchit — here instead of writing it, and ui/MedMoveConfirm.tsx (mounted at App level, so it opens
   over whatever surface the gesture was on) puts the same sheet to the filer that the edit window does. `{ iid,
   draft, ask, via: 'drag' | 'reassign', said }` — the iid, re-resolved at Save (an undo may have reminted rows). */
export let MEDMOVE: any = null
export function setMedMove(m: any) { MEDMOVE = m }
/* The supporting-document viewer (owner, 27 Aug 26) — every user may view
   every input's document, so this carries only WHICH input's paperwork is on
   screen: the INPUT OBJECT, for the same reason INPEDIT holds the object —
   undo renumbers INPUTS under an open modal.
   Single-row shape `{ row, up }` (the puck-tap and pending-card callers). The
   Medical page ADDS an optional `{ rows, idx }` when a person's overlapping
   medical documents form one episode (owner, 1 Sep 26): `rows` is a list of
   `{ row, up }` oldest-first and `idx` the one tapped, so the viewer opens
   there and pages the rest. The `row`/`up` fields stay set to the tapped
   entry, so a caller that ignores `rows` (and DocViewer's own single-row
   fallback) is unchanged. */
export let DOCVIEW: any = null
export function setDocView(r: any) { DOCVIEW = r }
/* the mobile drawer */
export let DRAWER = false
export function setDrawer(on: boolean) { DRAWER = on }
/* The week-jump calendar (owner, Aug 26) — a month grid that loads any week by
   tapping a date, snapping to that date's Monday-week. `false` closed; 'view'
   opened from the schedule seg / mobile icon; 'board' opened from the scheduler
   board's top-left icon, where the pick also opens the tapped day. The calendar
   itself is store-free chrome; this is just which surface asked for it. */
export let WEEKCAL: false | 'view' | 'board' = false
export function setWeekCal(v: false | 'view' | 'board') { WEEKCAL = v }
/* (the Edit history list's state — HISTLIST, HISTGROUP, HISTOPEN — went with the list: the one changes window
   replaced it, [DRAFT-PENDING] D168, 28 Sep 26; the window's own state is state/view.ts CHGWIN) */

/* ---- [ALL-AVAIL-WINDOW] — the counter's window (owner, D38–D41) -----------
   DEFINED IN state/view.ts and re-exported here, on the SECDEFOFFER precedent
   above: a page, week or session change must close it (D66), and those reset
   paths live in state and cannot reach into ui/pops. The whole contract is
   written beside the definitions there. (It lived here first, and view.ts
   imported it back — a loop between the two files, behind a comment that
   wrongly called this one a leaf. Caught at the final read, 23 Sep 26.) */
export { AVAILWIN, setAvailWin, setAvailTab, AVAILWIN_FOOT, AVAILWIN_FOOTID, setAvailFoot, AVAILWIN_BOX, setAvailWinBox } from '../state/view'
export type { AvailWin, AvailBox } from '../state/view'

/* ---- EVERY WINDOW CLOSES AT A SIGN-IN AND A SIGN-OUT ([ACCOUNTS], 26 Sep 26) ------
   With personal accounts the next person on a browser must never inherit the last
   one's open input editor, document, history list or template sheet (Astra R1-3) —
   above all a person waiting for access or switched off, who is shown no page of the app
   (the guest, who read the published week, went with the guest view — D2239). POPS_RESET is the one
   list of every flag above, each with how it closes; it is registered into state/view.ts
   VIEW_RESET under 'session', so resetSession (the ONE session-change path) closes
   them all with no import from state into ui. pops.test.ts fails when an `export let`
   here has no entry (Fable R2-8). */
/* DAYS (the Inputs / SANS calendar job, plan §3.4; owner D631, D638) — the admin's window that says what kind of day each
   date is. Closed = null; open = the date whose MONTH it opens on (the filter-is-the-open-state idiom of DAYTPLEDIT
   above), so the Leave War's settings can open it on the month the war is showing. It is one of the windows that do NOT
   block the page (D641, ui/FloatWindow.tsx), so it is deliberately NOT in windowOverSchedule below. */
export let DAYSWIN: string | null = null
/* EACH ASK COUNTED (G1-fix2 item 16 — the full check's C-E15): the Calendar moves to the month asked for at every ask, even
   one for the very date it was first asked for, after its own arrows moved it away (ui/DaysWindow.tsx useMonthAsked) */
export let DAYSWIN_ASK = 0
export function setDaysWin(iso: string | null) { DAYSWIN = iso; if (iso) DAYSWIN_ASK++ }
/* THE SANS CALENDAR'S SETTINGS (plan §3.5 "The gear"; owner D618, D639) — the window behind that calendar's gear:
   the three day colours, the SANS late cut-off, and the door to Days. A flag HERE, not state of the calendar, because
   the Logic page's row opens the same window (D639: one setting, two ways in). Like Days it does not block the page
   (D641), so it is not in windowOverSchedule below. */
export let SANSSET = false
export function setSansSet(v: boolean) { SANSSET = v }
/* The Inputs calendar's settings window (ui/InputsSettings.tsx) — its gear, and the Logic page's rows for the Inputs
   cut-off and the members' switch, open this one window (D639: one setting, two ways in). */
export let INPSET = false
export function setInpSet(v: boolean) { INPSET = v }
/* THE BELL'S LIST OF NOTICES (ui/topbits.tsx BellList — the one-rule build's step 7): open or not, and under WHICH bell
   (the top bar's `notifyBell` or the board's `sbBell` — the board covers the top bar without hiding it, so the page
   cannot be asked). Here, with every other window's flag, so a sign-out closes it: the next person on the browser must
   not find the last one's list open (found by the older tests re-expressed, 12 Oct 26). */
export let BELLLIST = false
export let BELLAT = ''
export function setBellList(open: boolean, at = '') { BELLLIST = open; BELLAT = open ? at : '' }
/* THE ONE LIST ([OIL-ASK-NOTIFY] — owner D782, D783; ui/OilDayList.tsx): every input of a day that needs an OIL answer.
   Closed = null; open = the run of dates it is for, the holiday's name, and `fresh` — it opened by itself the moment
   the holiday was saved, so it says "<name> is now a public holiday." (from the bell's line it does not). What it LISTS
   is read live, never held here. One of the windows that do NOT block the page (D641), so not in windowOverSchedule. */
/* `plain` — the day is NOT a public holiday (a weekend): the list was opened by a published version loaded back (owner
   D818), which can land on any non-working day, and its heading must not call a Saturday a public holiday */
/* `unit` — THE SQUADRON IT LISTS (the blind read's R3, the Plan audit's PB4 — the reshape plan §19, §19b): a holiday is its
   own squadron's, and its line may be tapped by an admin of it whose own page is another squadron's (one holding Plan of
   it, a master admin), so the list it opens lists, and its Save answers, that squadron's inputs; left out, the list works
   it out (ui/OilDayList.tsx) */
/* `hold` — A SIGN-OFF WAITING ON THE LIST (his D2294, D2299 — ui/oilsign.ts): the list was opened by a press on one of the
   day's four sign-off boxes, and holds the name picked there, unwritten. The list's Save and Later write it; closing the
   list any other way drops it with the list, so nothing is signed. */
export let OILLIST: null | { from: string; to: string; name: string; fresh: boolean; plain?: boolean; unit?: string; hold?: { di: number; role: string; who: string; plan?: string } } = null
export function setOilList(v: null | { from: string; to: string; name: string; fresh?: boolean; plain?: boolean; unit?: string; hold?: { di: number; role: string; who: string; plan?: string } }) { OILPICKED = false; OILNEXT = null; OILLIST = v ? { from: v.from, to: v.to || v.from, name: v.name || '', fresh: !!v.fresh, ...(v.plain ? { plain: true } : {}), ...(v.unit ? { unit: v.unit } : {}), ...(v.hold ? { hold: { di: v.hold.di, role: v.hold.role, who: v.hold.who, ...(v.hold.plan ? { plan: v.hold.plan } : {}) } } : {}) } : null }
/* A LIST THAT OPENS BY ITSELF NEVER TAKES THE PLACE OF ONE HE HAS PICKED ON (22 Dec 26; D781, D782): a year's holidays are
   entered one after another, each opening its own list, and the second threw away the Yes picked for the first, unsaid. While
   something unsaved is picked (OILPICKED, said by the list at each draw) the newest waits in OILNEXT and opens when the
   first is closed by its own buttons. Anything else that closes the list lets the waiting one go: its holiday's line is on
   the bell all along. */
export let OILPICKED = false
export function setOilPicked(v: boolean) { OILPICKED = v }
export let OILNEXT: Parameters<typeof setOilList>[0] = null
export function offerOilList(v: NonNullable<Parameters<typeof setOilList>[0]>) { if (OILLIST && OILPICKED) OILNEXT = v; else setOilList(v) }
export function nextOilList() { setOilList(OILNEXT) }
/* THE BOXES A REFUSED PRESS TURNED RED ([END-TIME-GUARD], his D2853 — ui/timegap-paint.ts): keyed by squadron, date and
   saved plan, each holding the time boxes that were missing at the press; a box leaves as its time is typed. His, in this
   browser, for as long as he is signed in (the plan's R4), cleared with the windows at the session's end. */
export const TIME_RED = new Map<string, Set<string>>()
export const POPS_RESET: { name: string; reset: () => void }[] = [
  { name: 'DAYPOP', reset: () => setDayPop(null) },
  { name: 'INSIGHTS', reset: () => setInsights(false) },
  { name: 'INSIGHTS_ALL', reset: () => setInsightsAll(false) },
  { name: 'AIRKEY', reset: () => setAirKey(null) },
  { name: 'AIRRID', reset: () => setAirKey(null) },   // set and cleared with the window's wave — one setter for the pair
  { name: 'AIRVER', reset: () => setAirKey(null) },   // …and with the version it was opened on ([TRAFFIC-FROZEN])
  { name: 'TPLEDIT', reset: () => setTplEdit(false) },
  { name: 'WAVEEDIT', reset: () => setWaveEdit(false) },
  { name: 'DAYTPLEDIT', reset: () => setDayTplEdit(false) },
  { name: 'DRAFTSEDIT', reset: () => setDraftsEdit(null) },
  { name: 'INPEDIT', reset: () => setInpEdit(null) },
  { name: 'INPEDIT_REFOUND', reset: () => setInpEdit(null) },   // set and cleared with the window's record — one setter for the pair
  { name: 'OILASK', reset: () => setOilAsk(null) },
  { name: 'OILOWN', reset: () => setOilAsk(null) },   // set and cleared with the hand-off above — one setter for the three
  { name: 'OILDAYS', reset: () => setOilAsk(null) },
  { name: 'MEDMOVE', reset: () => setMedMove(null) },
  { name: 'DOCVIEW', reset: () => setDocView(null) },
  { name: 'DRAWER', reset: () => setDrawer(false) },
  { name: 'WEEKCAL', reset: () => setWeekCal(false) },
  { name: 'DAYSWIN', reset: () => setDaysWin(null) },
  /* (its count of asks back to its start — G1-fix7 item 5: added by G1-fix2 item 16 with no entry here, so one person's
     count rode into the next person's session; the window itself is closed by the line above, so nothing reads the count
     until the next ask) */
  { name: 'DAYSWIN_ASK', reset: () => { DAYSWIN_ASK = 0 } },
  { name: 'SANSSET', reset: () => setSansSet(false) },
  { name: 'INPSET', reset: () => setInpSet(false) },
  { name: 'OILLIST', reset: () => setOilList(null) },
  { name: 'OILPICKED', reset: () => setOilList(null) },   // both go with the list — one setter for the three
  { name: 'OILNEXT', reset: () => setOilList(null) },
  { name: 'TIME_RED', reset: () => TIME_RED.clear() },
  { name: 'BELLLIST', reset: () => setBellList(false) },
  { name: 'BELLAT', reset: () => setBellList(false) },   // set and cleared with the flag above — one setter for the pair
]
export function resetPopsForSession(): void { for (const p of POPS_RESET) p.reset() }
/* IS A WINDOW OVER THE SCHEDULE UP — OR ASKED FOR AND ABOUT TO BE DRAWN? (W12, the Codex stack check, 5 Oct 26.) The
   flags above are set the moment a gesture asks for a window; React draws it a moment later. The schedule's Tab route
   asks this straight after the save it causes, so it never puts the caret in a box behind a window that save opened
   (a weekend duty request's time → the OIL question), and never walks the schedule while one is up. */
export function windowOverSchedule(): boolean {
  /* …and the OIL question put before a change (state/view.ts OILWAIT, ui/OilWaitSheet.tsx — [WINDOWS-KEEP-KEYS]'s leftover,
     5 Nov 26): a name typed in an input's row and left by Tab can raise it, and the route then put the caret in the next box
     behind it — the question's keys given back there, not to the box he was typing in */
  if (INPEDIT || MEDMOVE || DOCVIEW || INSIGHTS || AIRKEY || TPLEDIT || WAVEEDIT || DAYTPLEDIT || DRAFTSEDIT || WEEKCAL || DAYPOP != null || OILWAIT) return true
  /* the Scheduler Board's cancel-reason and Sort all dialogs (RF2, 6 Oct 26 — Sol's read): their state lives in
     ui/board.ts, which imports this file, so they are asked of the page — both are always mounted and shown by
     dropping `hidden` */
  return typeof document !== 'undefined' && !!document.querySelector('#cxPop:not([hidden]), #sortAllPop:not([hidden])')
}
VIEW_RESET.push({ name: 'POPS', scopes: ['session'], reset: resetPopsForSession })
VIEW_RESET.push({name:'INSIGHTS_ALL',scopes:['week'],reset:()=>setInsightsAll(false)})
/* THE TRAFFIC WINDOW CLOSES ON A PAGE OR A WEEK CHANGE ([TRAFFIC-WIN-COVERS-UNDO], 30 Oct 26), as the ALL AVAIL window does
   (owner D66). While its veil covered the top bar nothing could change either under it; with the bar's Undo and Redo free
   (Modals.tsx), an undo can land on another page or week — and a nav tab pressed by the keys changes page — and the
   window's 'di|gi' would then name a wave of a week or page nobody is looking at. */
VIEW_RESET.push({ name: 'AIRKEY_NAV', scopes: ['week', 'page'], reset: () => setAirKey(null) })
/* …AND SO DO THE THREE WINDOWS THAT TOOK ITS WAY (owner D1645, 5 Nov 26 — ui/barfree.ts): with the bar's Undo and Redo free
   over them, an undo can land on another page or week, as a page name pressed by the keys does. The day-details window
   names a day by its place in the week on screen, so a week change closes it too; "Jump to a date" and the document viewer
   belong to the page they were opened on (the calendar to the schedule's week, the viewer to its input's row), so a page
   change closes them — a week change is the calendar's own job, and an input is no week's. */
VIEW_RESET.push({ name: 'DAYPOP_NAV', scopes: ['week', 'page'], reset: () => setDayPop(null) })
VIEW_RESET.push({ name: 'WEEKCAL_NAV', scopes: ['page'], reset: () => setWeekCal(false) })
VIEW_RESET.push({ name: 'DOCVIEW_NAV', scopes: ['page'], reset: () => setDocView(null) })
/* THE INPUTS AND SANS SETTINGS CLOSE ON A PAGE CHANGE (F8 of the 3 Nov 26 re-check — the Inputs batch): opened from their
   calendar's gear (or Logic's rows), they stayed up over Edit Schedule, a window about a page nobody is on. A week change
   leaves them: their settings are the squadron's, not the week's. */
VIEW_RESET.push({ name: 'SETTINGS_NAV', scopes: ['page'], reset: () => { setInpSet(false); setSansSet(false) } })
