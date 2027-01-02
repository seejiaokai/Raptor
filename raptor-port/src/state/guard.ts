/* THE GUARD RAIL'S SEAM — "is anything open?" asked by the doors, answered by the screens (the guard rail's plan,
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §3.1; his D2403, D2596, D2597).

   The doors that change the squadron in view or the view (state/pick.ts, state/store.ts switchRoleView, state/belltap.ts,
   the page door) live in state/ and may not import ui/, where the windows are drawn. So this file holds only the seam, in
   the repo's own pattern (setWarWindowsProbe, setSessionWorldHook, onBeforeTrackerSwitch): ui/guard.ts installs its
   answer here as it loads, and a door asks through it. No imports — it can never pull a screen into state/.
   Since his D2825 (step KR — the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md) a door asks one
   thing, a change "Not saved" (D2594), and closes the rest (closeOpen, below); every door does since KR-4.

   With nothing installed nothing is ever open, nothing is refused and closeShown() does nothing: a headless test, or a
   build that never loads the guard, behaves exactly as before. K1a (the first pass of part A) built the seam alone; the
   doors came to it in K4–K8, and were converted to close rather than refuse in KR-3 and KR-4. */

/* where the control pressed stands (so the note can stand by it), the rows a door leaves out (the window it was pressed
   in — §4.1's two uses), and the bell line pressed. One door's opts travel with its press the whole way: to the bell's
   entry, the page door, the landing's second ask and the checker (§4.5, §3.4). */
export type GuardOpts = {
  from?: 'bar' | 'drawer' | 'board'; skip?: string[]; line?: string
  /* G1-2 (his D3349 — the KR plan §16.2): the forms (their rows' ids) he answered "Discard" for at this press, carried with
     it the whole way, never a module flag of one turn; good until the press ends. Step 5 asks again only for a counted
     form it does not name (R2-1) */
  discard?: string[]
  /* A ROAD THAT REACHES THE CLOSING OR A PAGE CHANGE WITH NO CARD YET, NAMED (the G1-2 brief's Fable check F4): the step that
     will give it the question — 'undrawn' (a press of the same-squadron page door whose card is not drawn for him yet: a
     bell line of the same squadron that changes the page, the bell's OIL tap there, the welcome card's "Check my quals", the
     Calendar's "Add a leave period for …", Quals' "+ Add person", the OIL list's card — put at the press's own call, G1-3b;
     they wait for card 156). The choke point lets exactly these through; each step removes its own mark. Since G1-2b no
     squadron door carries one: the pick's and the switch's every press, the bell's taps and the other squadron's page door
     ask (his D3349, card 154); on that page door's road the same-squadron 'undrawn' is dropped (state/store.ts otherRoad), so
     it asks. Since G1-4 the Undo and Redo carry none either: they ask in their own hook (state/undo-wire.ts squadronRefusal,
     his D3413 137 A), and their closing and page changes carry his answer */
  asks?: DiscardMark
  /* THE PRESS'S OWN "STILL GOES THROUGH", FOR THE LANDING'S TRACKER QUESTION (G1-fix5 item 9 — Astra's read of fix round 4,
     finding 3): a press whose page change lands him on his own squadron, the Tracker held on another, is asked "Save them
     before switching to …?" by the landing (state/store.ts landOwn); what it opens after (the bell's OIL question, still his)
     was judged only once the landing had saved or dropped the chart. Handed here, the landing's question judges it after
     his answer, before Save or Discard acts: false — a Stay, nothing landed, nothing opened.
     …AND BY THE PAGE DOOR AFTER EVERY WAIT (G1-fix6 item 3 — Astra's read of fix round 5, finding 2): after the
     "Discard what you typed?" card (the same squadron's page change, and the kept door's on the other road), after a save
     it waited for, and before the landing's closing that follows a wait (state/store.ts goneSince) — false: nothing closes,
     the page does not change, and `gone` runs */
  still?: () => boolean
  /* WHAT A PRESS WHOSE `still` FAILED AFTER A WAIT DOES INSTEAD (G1-fix6 item 3): a bell line runs its whole tap again, so
     its own first checks say what is gone (an input's line: read, "That input is gone" — his D3368); none — nothing */
  gone?: () => void
}
export type DiscardMark = 'undrawn'
/* what refuses: the kind of thing open, the row's id and the page the thing is drawn on ('any' for one drawn over every
   page). Since his D2825 (step KR) the one kind is a change not saved (D2594); the window and the row being edited,
   which refused before, went from here in KR-5. The note (ui/guardnote.ts) reads `id` to find its row and hands `reason`
   on to ui/guard.ts guardWords, which no longer reads it; `where` is read by nothing — both kept in the seam's shape, the
   words they once chose gone in KR-5 */
export type GuardRefusal = { reason: 'unsaved'; id: string; where: string }
type Ask = (door: string, to: string, opts: GuardOpts) => GuardRefusal | null
type Say = (r: GuardRefusal, door: string, to: string, opts: GuardOpts) => void

let ask: Ask | null = null
let say: Say | null = null
let closer: (() => void) | null = null
/* THE ENTRY CHECKER OF THE TEST SET-UPS (§3.4 — step K7; src/testing/entry-checker.ts): it runs under every test and is
   never installed in the app, so each call below is a no-op there. What it is told:
   - `leave` — a refuse() that passed: its door and opts, the leave for the entry that follows, good for the synchronous
     turn it was given in;
   - `refused` — a refuse() that refused (the checker notes what is open, and at the end of the turn fails a test where
     something opened behind the refusal);
   - `entry` — an entry by his press (state/store.ts enterSquadron with `byPick`) or the role switch (state/perms.ts
     switchRoleInForce), about to go through: the checker asks what is still open (ui/guard.ts whatIsOpen), with the
     leave's `skip`, or with none where no door gave a leave, and throws where anything is — since his D2825 (step KR-4)
     every door refuses only for a change not saved, so the old work must be closed before the entry;
   - `raw` — the raw switch (state/store.ts switchRoleViewRaw) or the test kit's raw entry: this turn's entry is a state
     no press reaches since D2403, made on purpose by a test.
   ITS LIMIT, said and not tested for: it sees only an entry made with `byPick` true, and the role switch. A squadron
   change his press causes through state/store.ts maybeReenter (`byPick` false — the Undo of row 21 is the one known) is
   invisible to it; the roll-call's R5 (a), §4.1's table and the walk hold that family. */
export type EntryChecker = {
  /** the closing starts (closeOpen, below): what it leaves out, and the answer or the mark the press carries — the choke
   *  point (G1-2, F4): a form whose count asks, open with neither, fails the test */
  closing?: (skip: readonly string[], pass: ClosePass) => void
  /** a real page change (state/view.ts setPage — G1-3, its brief's F10): from, to, and what it carries — a counted form a
   *  page change loses, open with neither his answer nor a mark nor the app's own move named, fails the test */
  page?: (from: string, to: string, pass: PagePass) => void
  /** a press at the page door (state/store.ts setPage, ownSquadronFirst — G1-fix7): its door and opts — a bell press
   *  (STILL_DOORS, below) that hands no `still` fails the test */
  press?: (door: string | undefined, opts: GuardOpts) => void
  leave:(door: string, to: string, opts: GuardOpts) => void
  refused: (door: string, to: string, opts: GuardOpts, r: GuardRefusal) => void
  entry: (what: 'enter' | 'switch', to: string) => void
  raw: () => void
}
/* an object's field, so the setter and its readers share one place */
const installed: { checker: EntryChecker | null } = { checker: null }

export function setGuardAsk(fn: Ask | null): void { ask = fn }
export function setGuardSay(fn: Say | null): void { say = fn }
/** asks, says nothing — what would refuse this press, or null */
export function refusalAt(door: string, to: string, opts: GuardOpts = {}): GuardRefusal | null {
  return ask ? ask(door, to, opts) : null
}
/** asks, and where refused says the note: true when the press is refused */
export function refuse(door: string, to: string, opts: GuardOpts = {}): boolean {
  const r = refusalAt(door, to, opts)
  if (!r) { installed.checker?.leave(door, to, opts); return false }
  installed.checker?.refused(door, to, opts, r)
  SAID = null
  say?.(r, door, to, opts)
  return true
}
/* WHAT THE LAST REFUSAL SAID (step K8 — the plan §4.1 rows 13 and 21). Undo and Redo hand their refusal's reason back to
   the engine that pressed them (ui/topstate.ts globalUndoEngine), which raises any reason it is handed as a note of its
   own: the guard's refusal is already said by the seam, under the Undo button, so the reason it hands back is the very
   words said — or UNSAID, for a door with no ending of his yet (Redo) — and the engine passes over both, so one press
   says one note. The note's own function reports its words (ui/guardnote.ts guardSay); a refusal clears them first. */
let SAID: string | null = null
export function noteSaid(words: string): void { SAID = words }
export const saidNote = (): string | null => SAID
/** the reason of a refusal the seam said nothing for (a door with no words of his yet) — never shown */
export const UNSAID = '(refused by the guard rail: its words are not his yet)'
/** was this refusal's reason already said (or left unsaid) by the guard — so its caller says nothing more */
export const saidByGuard = (reason: string): boolean => reason === UNSAID || (SAID != null && reason === SAID)
/* THE WINDOWS THAT CLOSE BY THEMSELVES (D2596, D2597): the door's one call once its change is going through (§4.2) —
   never at a refusal, a Stay or a change he did not make */
export function setGuardClose(fn: (() => void) | null): void { closer = fn }
export function closeShown(): void { closer?.() }
/* …AND EVERYTHING OPEN CLOSED (step KR-2 — his D2825; the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md
   §5 step 6): a door that goes through closes what is open, each by its own way out, at the same last step where
   closeShown() runs today — never at a refusal, a Stay or a change he did not make. `skip` — the rows the door leaves out
   (the window it was pressed in). True once all is closed; false where the Leave War's sheets could not all be closed (a
   fault, never a wait): the door then does not enter. ui/guard.ts installs the answer; with nothing installed nothing is
   open, so it is true. Every door calls it since step KR-4 (the pick and the switch since KR-3); closeShown() above has
   no caller in the app any more — it stays until G1-1 is built (KR-5 Part B). */
let closerAll: ((skip: readonly string[]) => boolean) | null = null
export function setGuardCloseOpen(fn: ((skip: readonly string[]) => boolean) | null): void { closerAll = fn }
/* WHAT A PRESS CARRIES INTO THE CLOSING (G1-2 — the choke point, F19, R2-4, the brief's Fable check F4): the forms he answered
   Discard for, or the mark of a road with no card yet. The closing itself never reads it — it closes what is open, as
   before; the test set-ups' checker is told it as the closing starts and fails a test where a form whose count asks is
   open and neither names it. In the app no checker is installed, so nothing here changes what the app does */
export type ClosePass = { discard?: readonly string[]; asks?: DiscardMark }
export function closeOpen(skip: readonly string[] = [], pass: ClosePass = {}): boolean {
  installed.checker?.closing?.(skip, pass)
  return closerAll ? closerAll(skip) : true
}
/** what a press's opts carry into the closing */
export const passOf = (opts: GuardOpts): ClosePass => ({ ...(opts.discard ? { discard: opts.discard } : {}), ...(opts.asks ? { asks: opts.asks } : {}) })

/* G1-2 — "DISCARD WHAT YOU TYPED?" ASKED AT THE DOOR (his D3349, D3613, D3413; the KR plan §16.2 step 3a): the doors live in
   state/ and the card in ui/, so ui/guard.ts installs here how the question is asked (the forms at risk counted, the card
   raised by the control pressed) and a door asks through it, as it asks the guard's refusal. With nothing installed
   nothing is ever at risk. The answer: null — no form at risk (the press goes on at once); else the rows it was asked
   about and a promise, true for Discard */
/* …and `at`, the control the card hangs from (G1-4 — the second Fable check's F10): an Undo's re-run after Discard that must
   ask afresh hands back the control of the first ask, since the last press is then the card's own Discard, gone from the page
   (an element, typed `unknown` here: this file may not know a screen) */
/* …and `after` (G1-4 — the second Fable check's F2): of the rows named, those an Undo's step closes where they stand (its
   record removed under it) — the only forms a close after the step may close; never a Leave War sheet (its close keeps its
   words: they would be written after the step), never a form lost only because the page changes */
export type DiscardAsked = { named: string[]; go: Promise<boolean>; at?: unknown; after?: string[] }
/* WHICH FORMS THE PRESS LOSES (G1-3 — its brief's Fable check F5: the seam G1-3's to widen): 'all' — every counted form a
   door's closing closes (G1-2's doors); 'signout' — every counted form, Help's bug report too (Logout, which loses them all —
   G1-3b: Help's bug report counts, his D3442, card 154's reading 6, but no door's closing closes it, since Help is shown on
   every squadron and a pick or the view switch leaves it there); 'page' — those a page change loses (G1-1's `form.page`
   column: the page's own forms and the windows a page change closes, never one that survives it); or the rows named (a bell
   line's ring on Admin → Users already shown: the one open row it replaces) */
/* …or AN UNDO'S OR REDO'S STEP (G1-4 — his D3413 137 A: it asks wherever the Undo or Redo would close a form; the G1-4 brief's
   Revision 3 A3, the second Fable check's F1, F5): the forms the step closes where they stand, read by ui/guard.ts from the
   step's own changes in the direction taken (`changes`) — each form by what closes it today, never "the step touches its
   record" — and, where the step lands on another page of the same squadron (`page`), the forms a page change loses.
   `restores` — false for a step whose changes are all of the mission roles, which leaves the Leave War's picked days open
   (state/undo-wire.ts postRestore's early return) */
/* (`before`, `after` — each record's images in that direction, read by a form that judges itself over the rows as the step
   would leave them: the Users rows and Give access, UsersPanel's afterStep — the second check's F8) */
export type StepChange = { collection: string; id: unknown; op?: string; before?: unknown; after?: unknown }
/* …or A SAVE OF HOLIDAYS IN THE CALENDAR WINDOW, asked as a step is, before it is written (his D4991; ui/HolidaysPanel.tsx). `aside`: asked from a window that stands apart from the
   forms named, over whatever page: each is named in full (`fullName`), and Keep editing brings none of them forward, so the keys stay on the button pressed */
export type DiscardStep = { step: { changes: readonly StepChange[]; restores: boolean }; page?: boolean; warSwitch?: boolean; aside?: boolean }
export type DiscardWhich = 'all' | 'signout' | 'page' | readonly string[] | DiscardStep
type DiscardAskFn = (skip: readonly string[], answered: readonly string[], which: DiscardWhich, at?: unknown) => DiscardAsked | null
let discardAsk: DiscardAskFn | null = null
export function setDiscardAsk(fn: DiscardAskFn | null): void { discardAsk = fn }
/** step 3a: asks "Discard what you typed?" where a form the press would lose holds enough — never for a form the press
 *  already answered (`opts.discard`), never on a road that carries a mark (`opts.asks`); `which` — the forms the press
 *  loses (every one unless said: G1-2's calls keep their meaning) */
export function askDiscardAt(opts: GuardOpts, which: DiscardWhich = 'all', at?: unknown): DiscardAsked | null {
  if (opts.asks || !discardAsk) return null
  return discardAsk(opts.skip ?? [], opts.discard ?? [], which, at)
}
/* WHAT A PAGE CHANGE CARRIES (G1-3 — the brief's F10): the press's answer or mark (as a closing's, ClosePass), or `app` — the
   app's own move, never his press (§4.1 row 20: a page no longer offered, the session's change, his rights changed, the
   landing putting back the page he was on), with why. state/view.ts setPage tells the test set-ups' checker; in the app
   nothing reads it */
export type PagePass = ClosePass & { app?: string }
/** a real page change is about to happen (state/view.ts setPage): the checker's page check (a no-op in the app) */
export function checkPageChange(from: string, to: string, pass: PagePass): void { installed.checker?.page?.(from, to, pass) }
/* THE DOORS WHOSE PRESS OWES THE PAGE DOOR ITS `still` (G1-fix7 — his D2233; the reads of fix round 6, all four): a bell
   line ('line'), the bell's own taps ('bell') and the OIL list's card ('card') are each about a thing that can go while
   "Discard what you typed?" stands — an input, a man's row, a request, the line itself — and the page door judges a press
   again after a wait only by the `still` it was handed (state/store.ts goneSince). Handing it was opt-in, so each round of
   reads found the next branch that had not. Now the bell's own code builds it once for every branch (ui/topstate.ts
   openNotice's `o`, openInputOnPage; state/belltap.ts openBellRequest's `o`), and the page door tells the test set-ups'
   checker of every press: one by these doors with none fails the test it happens in — in the app, a no-op */
export const STILL_DOORS: readonly string[] = ['line', 'bell', 'card']
/** a press is at the page door (state/store.ts setPage, ownSquadronFirst): the checker's press check (a no-op in the app) */
export function checkPress(door: string | undefined, opts: GuardOpts): void { installed.checker?.press?.(door, opts) }
/* tests only (§3.4): the checker that runs under every test — installed by the test set-ups (step K7) */
export function setEntryChecker(c: EntryChecker | null): void { installed.checker = c }
/** an entry by press or the role switch is about to go through: the checker's first check (a no-op in the app) */
export function checkEntry(what: 'enter' | 'switch', to: string): void { installed.checker?.entry(what, to) }
/** this turn's entry is raw on purpose — the raw switch and the test kit's raw entry only (a no-op in the app) */
export function rawOnPurpose(): void { installed.checker?.raw() }

/* THE LEAVE WAR'S OPEN SHEETS, EACH WITH ITS SHOW-ONLY MARK AND ITS OWN CLOSER (§3.2 (f); his D2740 — K1b). The war's
   sheets are drawn in leavewar/ui/Sheet.tsx, which keeps the one list of them in the order they opened; it hands that
   list over here, in the pattern of state/typing-hold.ts setWarWindowsProbe (whose count of every sheet, show-only or
   not, still holds the war's swap exactly as before). Two rows of ui/guard.ts read it: `lwsheet` — a sheet open without
   the mark, which refuses — and `lwshow` — the marked ones, each closed by its own closer. Never loaded: none open. */
/* `key` — the sheet's own panel, the same object for as long as that sheet is mounted (step KR: the loop below asks whether
   the sheet it closed has left the list) */
/* `count` (G1-1 — his D3349, D3613 Q-A: "a Leave War sheet that loses its words" is a form): how many of the sheet's boxes
   a door would lose — read when asked, from the sheet's own state; no `count`, nothing it holds is lost (a sheet whose
   words are kept as it closes, Q-G) */
/* `goesAt` (G1-4 — his D3413: an Undo or Redo that would close the form asks first; drawn for this panel on card 154 part 1,
   "So it will ask", a picture with no ruling number of its own; the G1-4 brief's second Fable check F1): 'restore' — a sheet
   every applied Undo or Redo closes (the panel for a block of picked days: the step's own signal drops the selection), so an
   Undo or Redo asks about it; none — a step leaves it open, or no press of the Undo reaches it while it is up (it blocks the
   page). Never read from the sheet's record: the war's settings record is coarse, and would ask where the sheet stays open */
export type WarSheet = { showOnly: boolean; close: () => void | boolean; key?: object; count?: () => FormCount | null; lost?: () => FormCount | null; goesAt?: 'restore'; closeOnSignOut?: boolean }
/* HOW MUCH A FORM HOLDS THAT A DOOR WOULD LOSE (G1-1 — ui/guard.ts useGuardCount says what a count is): its boxes filled
   or changed, `always` for a sheet read in, a file picked, or a form that asks at one change (the Leave War's event window, D4992), and the record it edits where it has one. Here so the war's
   list can carry one with no import of a screen */
/* `parts` (the fix round's item 6, chat 325 — his D3413 144 A, "each form is counted on its own, never added up"): a window
   holding two forms (the OIL tracker's award editor and its credit bar) hands one count a form. Read in two ways, as built
   (brought up to date at G1-fix3 item 7): every ask over the war's windows from outside one — a door, a war switch, the
   new-period window's Create — reads the parts in the window's place (`warSheetCounts`), each judged and named on its own;
   the window's own ✕, Escape and tap outside decide by the window's one count and, since G1-fix2 item 6, name each part
   that asks (leavewar/ui/sheetask.ts askSheet). `fullName` — its words where it is asked about from a window of its own, whatever
   page is shown (DiscardStep's `aside`). `name` — the words a form gives itself
   on the card's grey line, printed as given (the credit bar's "OIL credits · Cinch" — his D3442 reading 13); none, the
   window's head names it; it may be a getter, read as the question is asked (the event window's depends on the page shown). `sel` — where a part stands inside its window, for Keep editing at the window's own card */
/* `closesAt` — a form that an Undo or Redo closes only where the step changes what it stands on: it says so itself, of that step's own changes (the
   Leave War's event window, leavewar/ui/EventSheet.tsx: the events). None: no step but the ones above closes it.
   `holds` — a box of this form, left by the press now being made, refused its words, and the reason is to be read: so that press does nothing else. Asked once a
   press, answered once (the same window's presets; ui/topstate.ts offCaret asks it, as Done does) */
export type FormCount = { boxes: number; always?: boolean; record?: { coll: string; id: string }; name?: string; fullName?: string; sel?: string; parts?: readonly FormCount[]; closesAt?: (changes: readonly StepChange[]) => boolean; holds?: () => boolean }
let warSheets: () => readonly WarSheet[] = () => []
/* (hands back the probe it replaced — a test that plants a sheet puts the war's own probe back after it) */
export function setWarSheetsProbe(fn: (() => readonly WarSheet[]) | null): () => readonly WarSheet[] {
  const was = warSheets
  warSheets = fn || (() => [])
  return was
}
const sheetsNow = (): readonly WarSheet[] => { try { return warSheets() } catch { return [] } }
/** a sheet's box refused what this press took from it: the press stops at the reason (`FormCount.holds`). Every sheet is asked; one that throws holds nothing, so no press is lost for good */
export const warPressHeld = (): boolean => sheetsNow().map(s => { try { return !!s.count?.()?.holds?.() } catch { return false } }).includes(true)
/** a Leave War sheet is open that is not marked show-only — the `lwsheet` row */
export const warSheetOpen = (): boolean => sheetsNow().some(s => !s.showOnly)
/** a show-only Leave War sheet is open — the `lwshow` row */
export const warShowOpen = (): boolean => sheetsNow().some(s => s.showOnly)
/** each open Leave War sheet's count, one entry a sheet that reports one (G1-1) — one entry a form where the sheet holds
 *  two (its `parts`, the fix round's item 6) */
export const warSheetCounts = (): FormCount[] =>
  sheetsNow().flatMap(s => { try { const c = s.count?.(); return c ? (c.parts ? [...c.parts] : [c]) : [] } catch { return [] } })
/* the open sheet a door's entry came from: the one whose count is this very one, or holds it as a part */
const sheetOf = (c: FormCount): WarSheet | undefined =>
  sheetsNow().find(s => { try { const own = s.count?.(); return own === c || !!own?.parts?.includes(c) } catch { return false } })
/** the open sheet whose count is this very one — its own panel (`key`), for the card's second line and "Keep editing"
 *  (G1-2: ui/guard.ts) */
export const warSheetKeyOf = (c: FormCount): object | undefined => sheetOf(c)?.key
/** the mark of the open sheet whose count is this very one: whether every applied Undo or Redo closes it (G1-4) */
export const warSheetGoesAt = (c: FormCount): 'restore' | undefined => sheetOf(c)?.goesAt

/** D3413, D4005. A restore drops Selected days without the save its own close would make.
 *  If that second count fails, ask before risking the edits. */
export function warSheetLostAtRestore(c: FormCount): FormCount {
  const sheet = sheetOf(c)
  if (sheet?.goesAt !== 'restore') return c
  try { return sheet.lost?.() ?? c }
  catch { return { boxes: c.boxes, always: true } }
}

// D4276. Name only the synchronous close, after any question. An ordinary squadron
// switch has no name here and must never wait for a second press.
export type WayOut = 'x' | 'esc' | 'day' | 'period' | 'link' | 'create' | 'open' | 'logout'
let leaving: WayOut | null = null
export const leavingBy = (): WayOut | null => leaving
export function whileLeavingBy<T>(way: WayOut, fn: () => T): T {
  const was = leaving
  leaving = way
  try { return fn() } finally { leaving = was }
}
export const warPickedOpen = (): boolean => sheetsNow().some(s => s.goesAt === 'restore')

/** D4240. Before changing periods, let Selected days save into the period still on screen. */
export function closeWarPicked(commit: (fn: () => void) => void = fn => fn()): boolean {
  for (const sheet of sheetsNow().filter(s => s.goesAt === 'restore')) commit(() => sheet.close())
  return !warPickedOpen()
}

/** The View picker's close, after the step's own question has cleared (D4005). */
type WarSwitchClose = (keep?: object) => boolean
let closeForPeriod: WarSwitchClose | undefined
export function setWarSwitchClose(close: WarSwitchClose): void { closeForPeriod = close }
export function closeWarWork(): boolean {
  // D4005. Only a restore should still find Selected days here. Its signal drops
  // the panel without writing. A period picked by hand has already kept the edits.
  const sheets = sheetsNow()
  if (sheets.every(s => s.goesAt === 'restore')) return true
  return closeForPeriod?.(sheets.find(s => s.goesAt === 'restore')?.key) ?? false
}
/** closes every show-only Leave War sheet by its own closer, the unmarked ones left as they are */
export function closeWarShown(): void { for (const s of [...sheetsNow()]) if (s.showOnly) s.close() }
export function closeWarBidsOnSignOut(): boolean {
  for (const s of sheetsNow()) if (s.closeOnSignOut && s.close() === false) return false
  return true
}
/* EVERY OPEN SHEET OF THE WAR CLOSED, IN A LOOP (step KR — his D2825; the plan docs/superpowers/plans/
   2026-11-27-msq-s1-kr-no-blocks-plan.md §3's `lwsheet` row, §5 step 6c). A door that goes through closes what is open, and a
   sheet of the war is closed by its own close as he can press it today — so what that close keeps (a held bid's words, the
   leave-remarks box: each saved as its sheet unmounts) is kept into the war still loaded, the squadron's own, before the
   war swaps. One sheet at a time, the one on top first: its close is committed at once (`commit` — ui/guard.ts hands in
   React's flushSync, which this file may not import), so the sheet is gone from the page and its unmount savers have run
   before the list is read again; a close may bring up the sheet under it (the presets' ‹ goes back to the event), which
   the next turn closes. THE LIST STAYS HONEST: a sheet leaves it only as it unmounts (leavewar/ui/Sheet.tsx), never because
   it was asked to close. A sheet still in the list stops the loop and the press (false). Only Selected days may
   deliberately stay, at a named exit after a refused save (D4276). */
/* `keep` — one sheet's own panel (its `key`) left open, every other closed as above: the new-period window's Create, which
   asks about the other windows a new period on screen would drop and must not close itself (G1-fix3 item 4 — WarSheet.tsx) */
export function closeWarAll(commit: (fn: () => void) => void = fn => fn(), keep?: object): boolean {
  const same = (a: WarSheet, b: WarSheet) => (a.key !== undefined ? a.key === b.key : a === b)
  const others = () => sheetsNow().filter(s => keep === undefined || s.key !== keep)
  /* (a bound, never a count he can reach: each turn closes a sheet or stops) */
  for (let turn = 0; turn < 64; turn++) {
    const list = others()
    if (!list.length) return true
    const top = list[list.length - 1]!
    commit(() => top.close())
    if (sheetsNow().some(s => same(s, top))) return false
  }
  return others().length === 0
}

/* A DOOR IS CLOSING WHAT IS OPEN (step KR — the plan §3 "A value a box refuses on leaving", §5 step 6a; Astra 5, Astra 6,
   Opus 1b). A box that saves as it is left and refuses a value (a plan's name, an event preset's name) says why and, the
   presets, holds its sheet open so the sentence is read. At a door that is going through there is no one to read it: the
   value is dropped silently, and the sheet is not held. Those boxes ask this; true only while a door's closing runs
   (whileClosingForDoor — ui/guard.ts closeOpen, the closing step, and the tests). */
let closingDoor = false
export const closingForDoor = (): boolean => closingDoor
/** runs `fn` with closingForDoor() true, and puts it back after, whatever `fn` does */
export function whileClosingForDoor<T>(fn: () => T): T {
  const was = closingDoor
  closingDoor = true
  try { return fn() } finally { closingDoor = was }
}
