/* THE TOP BAR'S SHARED STATE AND WHAT ITS CONTROLS DO — the Sync chip's one state, the bell's tap and its list's
   open-state, the two undo engines ([UNDO-TOPBAR], owner D347–D349). Moved whole, word for word, out of ui/topbits.tsx
   (3 Nov 26 — React Doctor's only-export-components: a file of screen parts that also hands out plain functions cannot
   be swapped in place while the app is being built), which now holds the four drawn parts alone — the Sync chip, the
   bell, its list and the Undo / Redo pair — and reads all of this from here. Nothing in it changed. */
import { useSyncExternalStore } from 'react'
import { notify, setPage, ownPageRefused, ownSquadronRefused, ownSquadronFirst, type PageOpts } from '../state/store'
import { bellLit, clearBell, INPVIEW, setInpView, setInpMode, setCalMonth, askSansDay } from '../state/view'
import { HOOKS } from '../engine/hooks'
import { globalUndo, globalRedo, undoState } from '../undo'
import { editingText } from './textedit'
import { oilUndoBoundary } from './oilmode'
import { bellAccessAlert, openBellRequest, enterForLine, tapLoses, type LineEntry } from '../state/belltap'
import { homeOn, todayIso, unitById } from '../state/units'
import { bugAlert, unseenReports } from '../state/reports'
import { openAdminUsers } from './adminopen'
import { hasUsersRow } from './userslist-model'
import { oilOpenOn, oilPendingFor, openWarAt } from '../leavewar/sync'
import { inpById } from '../engine/inputs'
import { setOilAsk, BELLLIST, setBellList, setOilList } from './pops'
import { showInputWin } from './winorder'
import { isAdmin, me, pageUnit } from '../state/perms'
import { levelIn } from '../state/accounts'
import { SESSION } from '../state/auth'
import { inputSqn } from '../state/inputsqn'
import { holidayLineOn, noticeSpan, isWarNotice, postOf, isAcctNotice, noticeLive, sansDueOf, type HolidaySpan, type Notice } from '../state/notices'
import { PEOPLE } from '../engine/people'
import { unreadFor, markNoticeRead } from '../state/noticeseen'
import { trackerUndoApi, onTrackerUndo, trackerUndoVersion } from '../tracker/undo-bridge.js'
import { trackerCover } from '../state/typing-hold'
import { saidByGuard, askDiscardAt, warPressHeld, type GuardOpts } from '../state/guard'
import { undoPress } from '../state/undo-wire'
import { CURPAGE } from '../state/view'

/* ROW 6 — A BELL LINE ABOUT ANOTHER MAN OVER HIS OPEN, CHANGED ROW ON ADMIN → USERS (G1-5 — his D3446, card 156 part 1, round
   four's picture 03): the rows such a line's ring would close, read through a seam of this file's own (the G1-5 brief's
   Fable check F2): ui/guard.ts installs the guard as it loads, and the bell's code is loaded by many tests with no guard,
   so this file never imports it. ui/UsersPanel.tsx — which loads with the app's shell — installs the reader as it loads:
   of the man's row and the archived man's, those open and about another man than the line's. With nothing installed
   nothing is at risk (no Users page, no open row) */
let ringLoses: (pid: string) => readonly string[] = () => []
export function setRingLoses(fn: ((pid: string) => readonly string[]) | null): void { ringLoses = fn ?? (() => []) }
/* (asked only where the line's squadron is the one shown — enterForLine answered 'here' — and Admin is the page shown, so
   the ring changes no page and the page door asks nothing; before anything is marked read or the list closed. Discard
   runs the line again carrying his answer (openNotice's own `again`, which checks the line is still his); Keep editing
   leaves the line unread, its list closed by the card — D3442 reading 2. True — asked: the tap stops here) */
function ringAsks(pid: string, where: LineEntry, o: GuardOpts, again: (c?: readonly string[]) => void): boolean {
  if (where !== 'here' || CURPAGE !== 'admin') return false
  const lost = ringLoses(pid)
  if (!lost.length) return false
  const asked = askDiscardAt(o, lost)
  if (!asked) return false
  void asked.go.then(go => { if (go) again([...(o.discard ?? []), ...asked.named]) })
  return true
}

/* ---- the Sync chip (a demonstration toggle — there is no server yet; the one state for both bars) ---- */
let FASTSYNC = false
export const fastSync = (): boolean => FASTSYNC
export function toggleFastSync(): void { FASTSYNC = !FASTSYNC; notify() }

/* ---- the bell (Shell.tsx's comment beside its first copy holds the four triggers' history) ----
   ONE tap body for both bars. A tap that goes somewhere (Admin → Users, Help, Inputs) goes through setPage, which
   closes the board when it leaves Edit Schedule (state/view.ts) — so the board's bell never navigates UNDER the board
   (the plan's B10.5). A tap that only clears the view's alert leaves the board where it is. */
/* THE BELL'S LIST OF NOTICES (the one-rule build's step 7, 12 Oct 26 — owner D755 (3), D760, D769; the plan §4.10;
   the pictures of record docs/mock/2026-10-12-one-rule/bell-{desk,phone}-list-shorter.png). "The member is told by his
   bell": someone else changed an input he is in — a notice (state/notices.ts), unread until he reads it
   (state/noticeseen.ts — his own record, never a write to the notice). An unread one lights the bell.
   D769: "a tap on the bell still goes straight to an OIL question, an access request or a bug report where one waits,
   opening the list only otherwise" — so the four things the bell did before come first, exactly as before, and the
   tap that used to say "No new notifications for this view" opens the list instead (it says "Nothing new" itself).
   ONE open-state for both bars, like the Sync chip's: the list is drawn once (Shell) and hangs under whichever bell is
   on screen. */
/* (open or not, and under which bell: ui/pops.ts BELLLIST / BELLAT — with every other window's flag, so a sign-out
   closes it) */
export const bellListOpen = (): boolean => BELLLIST
/* A page redraw can put the old value back before the editor reads it (chat 481, 20 Dec 26). */
let bellVersion = 0
const bellListeners = new Set<() => void>()
const getBellVersion = () => bellVersion
function subscribeBell(fn: () => void) {
  bellListeners.add(fn)
  return () => { bellListeners.delete(fn) }
}
export function useBellVersion() {
  return useSyncExternalStore(subscribeBell, getBellVersion, getBellVersion)
}
function updateBellList(open: boolean, at = ''): void {
  setBellList(open, at)
  bellVersion++
  bellListeners.forEach(fn => fn())
}
export function closeBellList(): void {
  if (BELLLIST) updateBellList(false)
}
export let sheetsAtBellOpen = 0
export function bellOn(): boolean {
  const mine = me()
  return bellLit() || bugAlert() || (mine ? oilPendingFor(mine).length > 0 || unreadFor(mine) > 0 : false) || bellAccessAlert()
}
// D769, D2195. A duty crossing a move can be on both lists for different days.
// The list is the squadron's fact, whoever may answer each row (the redesigned fixes, part A1; D782, D2800).
function listedOil(pid: string, iid: string, iso: string) {
  return holidayLineOn(pid, iso, s => oilOpenOn(s.a, s.b, s.u).some(o => o.iid === iid && o.days.includes(iso)))
}
/* the days of one of his open questions that the bell itself holds: no live holiday line of his lists them (D782) */
const bellsOwn = (pid: string, h: { iid: string; days: string[] }): string[] => h.days.filter(iso => !listedOil(pid, h.iid, iso))

/*  `carried` — his "Discard" answer at this tap, when its door runs it again (G1-2b — the Fable check F1) */
export function bellTap(from?: HTMLElement | null, carried?: readonly string[]): void {
  /* AN ACCESS REQUEST (§15 D3, his D2325 — picture f9): the newest unseen one of the squadrons switched on in his bell, its
     squadron entered when it is not the page's, then Admin → Users there — "1 waiting for access to 149"
     (state/belltap.ts) — the words said only once Admin is the page shown (the page door's `then`, step KR-4) */
  /* ("Discard what you typed?" first where the page change loses a form of two boxes — his D3446, card 156 part 1, the lit
     bell as card 154's picture 04; named for his look in the G1-5 report: R1, R13 — the card hanging from the bell. The answer the
     entry already took travels in `o`, handed on by openBellRequest at every run; the bell's list closed first, so the
     card never stands under it — the G1-5 brief's Fable check F4) */
  if (openBellRequest((then, o) => { if (BELLLIST) setBellList(false); openAdminUsers({}, then, { door: 'bell', ...o }) }, s => HOOKS.toast(s), carried)) return
  /* A BUG REPORT (G1-3b — his D3349; drawn on card 154, picture 04): Help through the page door, which asks "Discard what you
     typed?" first, hanging from the bell, where a form the page change loses holds two boxes; the toast is said only once
     Help is the page shown (the door's `then`), so Keep editing says nothing. Its count is read at the press — Help marks
     the reports seen as it opens. The bell's list closed first, so the card never stands under it (the Fable check's F9) */
  if (bugAlert()) {
    const n = unseenReports()
    if (BELLLIST) setBellList(false)
    /* (…and judged again after that card: a report still new to him — G1-fix7; seen meanwhile on his other device, or his
       right to read them gone, Discard changes nothing and says nothing. No `gone`: the bell pressed again would open
       something else)
       …NAMED AS THE BELL'S PRESS (G1-fix8 item 4 — the fresh Opus's L2, the security read's leftovers): `door: 'bell'`, so
       the test set-ups' check sees it as it sees every bell press (state/guard.ts STILL_DOORS) — with no door named, the
       page door let it pass unseen and only the roll-call's text held its `still`. Help is offered on every squadron, so
       the name is never used for a refusal's ending on this road. And the same person: a card that outlived a sign-out
       would not be the next person's press */
    const who = me()
    setPage('help', { door: 'bell', still: () => me() === who && bugAlert() }, () => { HOOKS.toast(`${n} new bug report${n === 1 ? '' : 's'}`) })
    notify(); return
  }
  const mine = me()
  /* A SCHEDULER'S OWN UNANSWERED INPUT ON A DAY A HOLIDAY'S LINE ALREADY COVERS DOES NOT TAKE THE TAP ([OIL-ASK-NOTIFY] —
     owner D782: "the admin answers a day's open OIL questions from ONE list"; D783 (6)). Left to this branch, an admin
     who made a day a holiday with three inputs he had filed for others on it would be walked through three single
     questions, one tap each, and never meet the list. For him those are the list's: the tap falls through to the
     bell's own list, whose line opens it. Every other question of his own — and every member's — goes straight to
     it, as D769 has it. */
  /* (a member has no such line, and neither has the admin's own member view while it is on: a holiday's line is live
     for a scheduler only — state/notices.ts noticeLive, the one body; the break tests of 13 Oct 26 showed a second
     test of it here decided nothing) */
  /* …AND IT TAKES THE DAYS THE LIST DOES NOT HOLD WITH IT (chat 507's row 8): a duty open on Friday, which the holiday's line
     lists, and on Saturday, which nothing does, is still the bell's for Saturday, and for Saturday alone. */
  for (const h of mine ? oilPendingFor(mine) : []) {
    const days = bellsOwn(mine!, h)
    if (days.length && inpById(h.iid)) { oilTap(h.iid, days, mine, carried, true); return }
  }
  /* the view's own alert, as before */
  if (bellLit()) { clearBell(); HOOKS.toast('Notifications cleared'); notify(); return }
  updateBellList(!BELLLIST, from?.id)
}
/* THE BELL'S OIL TAP, BOUND TO THE QUESTION PRESSED (G1-fix8 item 2 — his D2233; Astra's read of fix round 7, finding 3, "the
   same rule to the bell's OIL continuation"): every run again of the tap — after the entry's "Discard what you typed?" card,
   the Tracker's question, a save it waited for — is this same input's question, judged first thing. Before, the run again
   was the whole bell again (`bellTap`), carrying his answer: the question he pressed answered or its input deleted while
   the card stood, Discard took whatever the bell found next — a request for access that had come in, another input's
   question — under the same answer, Help's report gone for a thing he never pressed. Gone on a run again: nothing opens,
   nothing is said, he stays where he was (as the access request: the bell pressed again would open something else).
   The question pressed is its input and its `days`, every one of them still open and still the bell's own: one answered
   meanwhile, or taken by a holiday's line, and it is no longer what he pressed (D2233) */
function oilTap(iid: string, days: readonly string[], who: ReturnType<typeof me>, carried: readonly string[] | undefined, first: boolean): void {
  const oilStill = () => {
    const m = me()
    const h = m && m === who && inpById(iid) ? oilPendingFor(m).find(x => x.iid === iid) : null
    if (!h) return false
    const still = new Set(bellsOwn(m!, h))
    return days.every(iso => still.has(iso))
  }
  const row = inpById(iid)
  if (!row || (!first && !oilStill())) { notify(); return }
  /* (…and still his to answer once a question it waited for is answered — openInputOnPage, below). THE BELL'S OIL TAP
     THROUGH THE PAGE DOOR (step K6 — the plan §4.1 row 9, §4.5; F2b): it sets nothing before the page, so it asks
     nothing itself; the window and the OIL question are the door's `then`, so neither opens behind a refusal — and the
     words "confirm your OIL" are the window's, said as its question opens (ui/InputWindow.tsx).
     …AND THE INPUT'S OWN SQUADRON FIRST (step K9 — the plan §5.3; his D2621: "a bell line about such an input brings
     its squadron into view first"; state/inputsqn.ts INPUT_DOORS 'belloil'): refused, or waiting for the Tracker's
     question or a save, nothing opens and the tap runs again once answered; where his pages may never be its
     squadron (a moved man's old input), the window opens where he is (D2621).
     (the whole tap judged after the Tracker's answer, before it saves or drops the chart: the input still there and its
     OIL question still his — G1-fix5 item 9, Astra's finding 3) */
  const w = enterForLine(inputSqn(row, pageUnit('own')), c => oilTap(iid, days, who, c ?? carried, false), 'bell', carried ? { discard: [...carried] } : {}, tapLoses('inputs'), oilStill)
  if (w === 'asked' || w === 'refused') return
  /* (the page change asks "Discard what you typed?" first, the card from the bell, carrying any answer the entry took —
     his D3446, card 156 part 1; named for his look in the G1-5 report: R1, R13. The bell's list closed first: the Fable check F4) */
  if (BELLLIST) setBellList(false)
  openInputOnPage(iid, () => setOilAsk(iid, false, days), oilStill, { door: 'bell', ...(carried ? { discard: [...carried] } : {}) })
}
/* a tap on a line: the input's own window — or, where it has since been deleted, the words; either way that line is read */
/* A LINE OF ANOTHER SQUADRON (batch 1's second half §7 item 5, R9 — state/belltap.ts enterForLine): its squadron (the
   line's stamp `u`) is entered first, then the tap lands as below — only where his own pages may be that squadron's. Where
   they may not (a View holder's, or a line of a squadron he has since left), a posting's, a holiday's and a Leave War
   line is only read: opening his own squadron's page at it would show the wrong war, or a row not there. An input's line
   still opens its window — he is named in it or filed it, and the window judges its own edit rights by the input's
   squadron. His own account's line carries no squadron (§16 D5′). */
/* A TAP THAT WAITED FOR THE TRACKER'S QUESTION IS JUDGED AGAIN WHEN IT GOES ON (the security read of the night's second fix
   round, F3 — tracker/msq-bell-recheck-after-ask.test.tsx; his D2310, D2218). What the line opens was decided when he
   pressed it, and the question can stand for as long as he likes: Hunter's Plan of 149 ended while "Save them before
   switching to 149?" was up, the line left his bell (state/notices.ts noticeLive — the one body the list reads), and
   Discard still opened Osprey's 149 input for a man with no right left there. The tap goes on only for a line still in
   his bell; one that has left opens nothing and says nothing, as if it had not been there to press. */
const stillHis = (n: Notice): boolean => n.to === me() && noticeLive(n)
/* WHAT A TAP ON EACH KIND OF LINE OPENS (step K6 — the plan §4.5 `lineOpens`; Opus F-g, Fable 8): every kind a line is
   written or worked out with (state/notices.ts NoticePart) is a key here, by name — the page the tap will open, or null
   for one that opens no page: his own account's line (only read), a holiday's (the OIL list, no page — its own branch,
   below), a posting or Leave War line of a squadron his pages may never be, a posting whose man has no row left, an input
   since deleted. The roll-call reads the kinds from the source (R5 (d)): a kind with no key fails there with "say what a
   tap on this line opens", and in the app it is only read — never taken for an input's line, whose miss would say "That
   input is gone". */
type Opens = (n: Notice, where: LineEntry) => string | null
const inputLine: Opens = n => (inpById(n.iid) ? 'inputs' : null)
const postLine: Opens = (n, where) => {
  if (where === 'no') return null
  const p: any = (PEOPLE as any)[postOf(n)!.who]
  return !p || p.deleted || p.special ? null : 'admin'
}
const warLine: Opens = (_n, where) => (where === 'no' ? null : 'leavewar')
const sansLine: Opens = n => (sansDueOf(n) ? 'inputs' : null)
/* A SQUADRON'S PLAN LINE (U2 — the plan §21.2 Q4, on the posting line's road; agreed with chat 204, this file's owner):
   that squadron's Admin → Users at the man's row; a man with no row there (archived, deleted) opens nothing (D1691) —
   nor one with no row on that squadron's list today, by the panel's own rule (U2 fix round 1, fix 7 — opus1 F3, opus2 F3,
   Astra 4: Mako, his Plan of 149 ended, a man made a member or moved away, is on no list of 149's; the tap opened 149's
   page with nobody to ring). Never brought in by a search: "a man with no row there opens nothing" */
const planRow = (n: Notice): boolean => {
  const pid = String(((n.what || [])[0] as any)?.who ?? '')
  const p: any = (PEOPLE as any)[pid]
  if (!p || p.deleted || p.archived || p.special) return false
  return !!n.u && hasUsersRow(String(n.u), todayIso(), pid)
}
const planLine: Opens = (n, where) => (where === 'no' || !planRow(n) ? null : 'admin')
export const LINE_KINDS: Record<string, Opens> = {
  /* an input's line, whatever its first part says (state/notices.ts noticeParts) */
  del: inputLine, in: inputLine, out: inputLine, cx: inputLine, uncx: inputLine, off: inputLine, on: inputLine,
  unav: inputLine, unavoff: inputLine, when: inputLine, add: inputLine, rem: inputLine, kind: inputLine, title: inputLine,
  rmk: inputLine, rbid: inputLine, oil: inputLine, info: inputLine,
  oilhol: () => null,
  lw: warLine, lwopen: warLine, lwback: warLine,
  po: postLine, poback: postLine, pofail: postLine,
  sansdue: sansLine, sansback: sansLine,
  acct: () => null,
  sqplan: planLine,
  /* a shared input deleted, on a scheduler's bell (D4347): the input is gone, so the tap reads the line and says so, as an
     input's own "Deleted" line does, and enters no squadron. One about someone taken off (D4663) names the input, and opens it */
  sqinp: inputLine,
}
const kindOf = (n: Notice): string => String(((n.what || [])[0] as any)?.k ?? '')
/* a line that will open nothing whatever squadron is in view (openNotice asks it before entering — KR's FULL check, FX1):
   an input's line whose input is gone, a posting line whose man is gone or a placeholder, a kind this table does not
   know; his own account's line is not one of these (it opens nothing by design and enters nothing — its own branch).
   THE ONE PREDICATE (G1-fix6 item 2 — the sixth reads' Opus F1, Fable F2, security S1): a SQUADRON'S PLAN LINE whose man
   has no row on that squadron's Admin → Users today (`planRow`) is one of these too. It was a separate first check of the
   tap, so item 9's whole-tap check (the `valid` handed to enterForLine below), which reads only this, missed it: the man
   archived while "Save them before switching to 149?" stood, Discard dropped (Save saved) the chart for a tap that then
   opened nothing. Both the tap's first check and its `valid` now read this one body. A SANS-days line is not folded in:
   what it opens (`sansLine`, `sansDueOf`) reads only the line's own days, fixed when it was tapped, so it cannot turn to
   nothing while the Tracker asks */
function lineOpensNothing(n: Notice): boolean {
  if (isAcctNotice(n)) return false
  const f = LINE_KINDS[kindOf(n)]
  if (!f) return true
  if (f === inputLine) return !inpById(n.iid)
  if (f === planLine) return !planRow(n)
  const po = postOf(n)
  if (!po) return false
  const man: any = (PEOPLE as any)[po.who]
  return !man || !!man.deleted || !!man.special
}
/* DOES THIS TAP STILL STAND — THE ONE BODY (G1-fix7 — his D2233; the four reads of fix round 6: Astra 1, Opus F1 and its
   tidiness note 2, Fable F1 and F2, security S1): the line still in his bell and still one that opens something. Asked after
   every wait a tap can meet — the Tracker's question (state/belltap.ts enterForLine's `valid`), the page door's "Discard
   what you typed?" card on either road, a save it waited for, the landing after a wait (state/store.ts goneSince) — before
   anything closes, saves or changes page. It was written out per branch and handed over per branch, so each round of reads
   found the next branch that had not: the Plan line, the posting line, the Leave War line, his SANS reminder. openNotice
   now builds it ONCE into the press's own opts (`o`), which every branch hands on, so no branch spells it and none can
   leave it out; the page door is loud, in every test, about a bell press that hands none (testing/entry-checker.ts
   `press`). The tap's first check is its second half alone (`lineOpensNothing` — read, and for an input "That input is
   gone"); its first half is `again`'s own check, which runs nothing for a line no longer his */
const tapStands = (n: Notice): boolean => stillHis(n) && !lineOpensNothing(n)
/** the page a tap on `n` will open, or null (none, or a kind the table does not know) */
export function lineOpens(n: Notice, where: LineEntry): string | null {
  if (isAcctNotice(n)) return null
  const f = LINE_KINDS[kindOf(n)]
  return f ? f(n, where) : null
}
/* A TAP ON A LINE THROUGH THE DOORS (step K6 — the plan §4.1 rows 6, 7, 9b, 11, §4.2, §4.5; his D2403, D2996, D2627 A11,
   A19, D2621, D2729 Q7): the line's squadron is entered first where his own pages may be its (state/belltap.ts
   enterForLine, door 'line' — refused, or waiting for the Tracker's question or a save, it stops here); then, before
   anything is marked read or closed, the page the tap will open is asked of the page door — refused, the line stays
   unread, the list open, nothing said but the note under the line (D2627 A11). A holiday's line asks the same with no
   page and hands its list to ownSquadronFirst, so his own squadron comes into view before it (D2627 A19). HIS OWN SANS
   REMINDER carries no squadron: his own squadron that day is its squadron (row 9b, D2729 Q7 — "his own SANS reminder
   brings his own squadron into view first"), entered before the tab and month are set. A line that enters nothing and
   opens neither a page nor a list goes on exactly as today (P16).
   …AND WHAT IT MARKS GOES WITH ITS PAGE (step KR-4 — the Fable check of its brief, F2). Until KR-4 a door that passed its
   ask could not be stopped after it, so each branch marked the line read and closed the list before its page. Since his
   D2825 the landing can stop later — its closing could not close the Leave War's sheets, or a save the closing started
   failed — and a line stopped there must stay unread, the list open (D2627 A11). So every branch that opens a page or a
   list hands what it marks — the line read, the list closed, the SANS reminder's tab, month and day — to the door as its
   `then`, run only once the page (or, for a holiday's line, his own squadron) is there. A branch that opens nothing
   still marks the line read at once, as before. */
/* …AND HIS "DISCARD" GOES WITH IT (G1-2b — the G1-2b brief's Fable check F1): `carried` — the forms he answered Discard for
   at this tap, handed back by its door when the tap runs again; it is in `o`, which the page door keeps for the landing, so
   no ask of this tap asks twice. A tap not run again (Keep editing, a line no longer his) drops it */
export function openNotice(n: Notice, carried?: readonly string[]): void {
  const again = (c: readonly string[] | undefined = carried) => { if (stillHis(n)) openNotice(n, c); else notify() }
  /* THE PRESS'S OWN OPTS, BUILT ONCE (G1-fix7 — `tapStands`, above): the line, his answer, and for every door after it
     `still` — does this tap still stand — and `gone` — the tap again, whose first check then says what is gone: an
     input's line read and "That input is gone" (his D3368), a Plan or posting line only read (D1691), a line no longer
     his nothing at all. Every branch below hands `o` on whole; none adds its own */
  const stands = (): boolean => tapStands(n)
  const o: GuardOpts = { line: n.id, ...(carried ? { discard: [...carried] } : {}), still: stands, gone: () => again() }
  /* THE LINE WENT THROUGH: marked read — and, being through, a colour slid on Admin → Display and not saved is dropped (his
     D3363; dropSlide, below). Every branch marks the line read only once its door let it through — never refused, never
     on Keep editing or a Stay (D2627 A11: a stopped line stays unread) — so the slide goes exactly when the line does, a
     "Not saved" standing or not (it refuses only a line that would enter another squadron, D2594 — and that line returns
     before it is read). BUT A LINE WHOSE TARGET IS GONE (its input since deleted, a man gone, a Plan line with no row — the
     first check, lineOpensNothing — and the belts below for an input or a man gone and a kind this table does not know) is
     read with `markNoticeRead` alone: his D3368, later than D3363, "takes him nowhere — he stays where he was with his open
     work kept"; the clash put to him (11 Dec 26), he answered: the slide kept (ruled D3602). A line that opens nothing BY
     DESIGN still drops it as D3363 says: his own account's line (D2309), and a line of a squadron his pages may never be
     (the `where === 'no'` branch and the Plan line's `!page`) — D3368 names a line whose target is gone, not these (the
     fix read of round 1, F1, chat 344) */
  const read = (): void => { dropSlide(); markNoticeRead(n.id) }
  /* A PLAN LINE THAT WILL OPEN NOTHING ENTERS NOTHING (U2 fix round 1, fix 7 — the host's addition, agreed with chat 204):
     a man with no row on that squadron's Admin → Users today (archived, deleted, a placeholder, or on no list of it) —
     asked BEFORE the squadron is entered, so the tap never moves him to 149 for nothing: entering would close what he had
     open and drop his typing (D2825). The line is read and stays as the record (D1691). (Since G1-fix6 item 2 asked by
     `lineOpensNothing`, the next check — the one body the whole-tap check after the Tracker's question reads too) */
  /* …AND SO DOES EVERY OTHER LINE THAT WILL OPEN NOTHING (KR's FULL check, the walk's W52 — the fresh Fable's F1, the fresh
     Opus's F3): an input's line whose input is gone ("Deleted …" lines are all of these), a posting line whose man is
     gone or a placeholder, a line of a kind this table does not know. Until KR-4 such a tap was refused while a window
     was open, so nothing was lost; since D2825 entering closes what is open, and a 142 line tapped on 149 moved him to
     142 and dropped his typing for a tap that showed him only "That input is gone". Asked before the squadron is
     entered, with the very marks each branch below makes; those branches stay as belts. */
  if (lineOpensNothing(n)) { markNoticeRead(n.id); if (LINE_KINDS[kindOf(n)] === inputLine) HOOKS.toast('That input is gone'); notify(); return }
  const mine = me()
  const u = sansDueOf(n) && !n.u && mine ? homeOn(mine, todayIso()) : n.u
  /* (what the tap loses: the forms the entry's closing closes, and those of the page shown where the tap then opens another
     — Help's "Report a problem", his D3442 reading 6; the Fable check's F4. And the whole tap, judged after the Tracker's
     answer before it saves or drops the chart: the line still his and still one that opens something — G1-fix5 item 9,
     Astra's finding 3; gone, the tap runs again and the first check above says so, his D3368) */
  const where = isAcctNotice(n) ? 'here' : enterForLine(u, again, 'line', o, tapLoses(lineOpens(n, 'entered')), stands)
  /* the Tracker's question for unsaved chart edits is up first (§16 D2′), or a save still going: the tap goes on once it
     is answered; refused: the note under the line, nothing else */
  if (where === 'asked' || where === 'refused') return
  if (!isAcctNotice(n) && !LINE_KINDS[kindOf(n)]) { markNoticeRead(n.id); notify(); return }
  const page = lineOpens(n, where)
  if (page && ownPageRefused(page, 'line', o, again)) return
  if (where === 'no' && (postOf(n) || isWarNotice(n) || kindOf(n) === 'oilhol')) {
    read(); notify(); return
  }
  /* a holiday's line opens the ONE list for its dates ([OIL-ASK-NOTIFY], owner D783 (6): "a tap opening the list") — it
     is about no single input, so it is asked before any input is looked for (Fable's read of the plan, A6) */
  const hol: any = (n.what || [])[0]
  if (hol && hol.k === 'oilhol') {
    if (ownSquadronRefused('line', o, again)) return
    /* (for the days that are a holiday NOW — a holiday shortened since its notice was made opens the list for what is
       left of it: state/notices.ts noticeSpan) */
    const span: HolidaySpan = noticeSpan(n) || { a: String(hol.a), b: String(hol.b || hol.a), u: hol.u || n.u }
    ownSquadronFirst({ door: 'line', ...o }, () => {
      read()
      setBellList(false)
      setOilList({ from: span.a, to: span.b, name: span.name != null ? span.name : n.name, fresh: false, unit: span.u })
      notify()
    })
    notify(); return
  }
  /* HIS OWN ACCOUNT'S LINE (batch 1's second half §7 item 6 — his D2309: "a tap on it opens nothing"; nobody opens his
     own row on Admin → Users): only read */
  if (isAcctNotice(n)) { read(); notify(); return }
  /* A POSTING'S LINE ([POSTOUT-RUN-NOTICE] — D1547, D1691): Admin → Users at his row, ringed, the Archived fold opened
     for an archived man (UsersPanel's ringPerson). A man with no row there — deleted by the posting, or since — opens
     nothing: the line is only read, and stays in the bell as the record (D1691) */
  const po = postOf(n)
  if (po) {
    const p: any = (PEOPLE as any)[po.who]
    if (!p || p.deleted || p.special) { markNoticeRead(n.id); notify(); return }
    /* (every bell line of the same squadron asks "Discard what you typed?" where it loses a form of two boxes — his D3446,
       card 156 part 1: from another page the page door asks, carrying any answer already given (named for his look in the G1-5 report:
       R1); from Admin → Users already shown, the ring over another man's open, changed row asks here — row 6, round
       four's picture 03) */
    if (ringAsks(String(po.who), where, o, again)) return
    openAdminUsers({ person: po.who }, () => { read(); setBellList(false) }, { door: 'line', ...o })
    return
  }
  /* A SQUADRON'S PLAN LINE (U2 — the plan §21.2 Q4, as far as today's page allows, on the posting line's road above): its
     squadron entered through the guard (enterForLine, above), then that squadron's Admin → Users at the man's row, ringed.
     A man with no row there — archived, deleted — opens nothing: the line is only read, and stays as the record (D1691);
     so is a line of a squadron his pages may never be. Q4's folds ("From other squadrons", "View only", the other
     squadron's heading) are U3's and U5's, each added with its own step. */
  if (kindOf(n) === 'sqplan') {
    if (!page) { read(); notify(); return }
    /* (asks as a posting line does, above — row 6 here, the page door from another page) */
    const who = String(((n.what || [])[0] as any).who)
    if (ringAsks(who, where, o, again)) return
    openAdminUsers({ person: who }, () => { read(); setBellList(false) }, { door: 'line', ...o })
    return
  }
  /* HIS SANS DAYS WITH NOTHING FILED (owner D2338 — "a tap opening the SANS calendar"): the Inputs page's SANS tab, at the
     month of the first of the days, that day's window open (ui/SansCal.tsx spends the ask) — a desktop and a phone alike */
  const due = sansDueOf(n)
  if (due) {
    /* ("Discard what you typed?" first, as every line of his own squadron — his D3446, card 156 part 3: "would ask the same
       way"; named for his look in the G1-5 report: R2, never drawn) */
    setPage('inputs', { door: 'line', ...o }, () => {
      read()
      setBellList(false)
      if (INPVIEW === 'med') setInpView('cal')
      setInpMode('sans'); setCalMonth({ y: +due.slice(0, 4), m: +due.slice(5, 7) }); askSansDay(due)
      notify()
    })
    notify(); return
  }
  /* A LEAVE WAR LINE (the overhaul's M4, 9.6): the Leave War at that day — where a move took it, at its new days — his
     cell ringed; a bidding line, the stretch's first day */
  if (isWarNotice(n)) {
    const p: any = (n.what || [])[0]
    const day = p.k === 'lw' && p.to ? String(p.to) : String(p.a)
    openWarAt(day, p.k === 'lwopen' || (p.k === 'lwback' && (p.d === 'open' || p.d === 'close')) ? null : n.to,
      () => { read(); setBellList(false) }, { door: 'line', ...o })
    notify(); return
  }
  const row = inpById(n.iid)
  if (!row) { markNoticeRead(n.id); HOOKS.toast('That input is gone'); notify(); return }
  /* (a Leave War line, above, and an input's line ask "Discard what you typed?" first — his D3446, card 156 part 1,
     round four's pictures 02 and 01) — and where the input is gone by the time that card or a wait is answered, the page
     door changes nothing and runs the tap again (`gone`), so the first check above says so: read, "That input is gone"
     (his D3368; G1-fix6 item 3 — Astra's read of fix round 5, finding 2; since G1-fix7 `gone` rides in `o`, as for every
     branch above) */
  openInputOnPage(n.iid, () => { read(); setBellList(false) }, stands, { door: 'line', ...o })
}
/* AN INPUT'S WINDOW OPENS ONCE ITS PAGE IS THERE (the night of 24 Nov 26, the re-walk's B1 —
   tracker/msq-bell-input-ask.test.tsx). The Inputs page is asked for first. Where the Tracker holds unsaved chart edits on
   the squadron in view (the member view), that tap asks "Save them before switching to 142?" and he stays where he was
   until he picks one (state/store.ts landOnOwnPage) — and the window, opened before the page, stood under the question,
   noted as opened on the squadron he was leaving: live over its View-only Sched after Stay, held with an untrue band
   after Discard. Nothing opens until he has answered: after Save or Discard the window opens on his own page, the input
   found afresh; after Stay, or a Save the gate refuses, none. `first` — what goes with the window (the bell's own OIL
   question and its words), run only when it opens.
   …AND ONLY IF IT IS STILL HIS TO OPEN, WHERE IT WAITED (the same read's F3): `still` — the caller's own test of what was
   pressed (the line still in his bell; the OIL question still unanswered and his) — is asked again after the answer, and
   never for anyone but the person who pressed. A sign-out answers the question "cancelled" today, so no road brings a
   second person here: that half is a belt for one that might. Opened at once, nothing has had time to change.
   …AND THE PAGE DOOR RUNS IT (step K6 — the plan §4.5's table, `then`): the whole open is the door's `then`, so it runs
   only once the page asked for is the page shown — never behind a refusal at the door, nor after a Stay or a refusal at
   the landing's second ask. `opts` — the door it was pressed by ('line' with its line, 'bell', 'card' with its `skip`),
   carried to the door and the landing. Exported for the OIL list's card (ui/OilDayList.tsx). */
export function openInputOnPage(iid: string, first?: () => void, still?: () => boolean, opts: PageOpts = {}): void {
  const who = me()
  /* (the same test handed to the landing's Tracker question, judged before it saves or drops the chart — G1-fix5 item 9,
     state/guard.ts GuardOpts `still`; and to the page door after its card or a wait, before anything closes or the page
     changes — G1-fix6 item 3, state/store.ts goneSince; the test below stays, as the belt) */
  const goes = () => me() === who && (!still || still()) && !!inpById(iid)
  // eslint-disable-next-line no-param-reassign -- the press's opts carried on with its own `still` added, the call's words kept as the page door's roll-calls read them
  opts = { ...opts, still: goes }
  setPage('inputs', opts, waited => {
    if (waited && (me() !== who || (still && !still()))) return
    const row = inpById(iid)
    if (!row) return
    if (first) first()
    showInputWin(row)
  })
}

/* ---- the Undo / Redo pair: its two engines ---- */
export interface UndoEngine {
  canUndo: boolean
  canRedo: boolean
  undoTitle: string
  redoTitle: string
  undo(): void
  redo(): void
  /* the tap on a grey arrow, where there is no hover to say its reason (his D4252) */
  grey(dir: 'undo' | 'redo'): void
}
/* the device's truth, never a width: an iPhone on its side is wide */
export const noHover = (): boolean => typeof window.matchMedia === 'function' && window.matchMedia('(hover: none)').matches
/* THE ONE UNDO — every page but the Tracker. UNDO STOPS AT THE DOOR OF OIL EARN (fix 5, 22 Sep 26): inside the mode Undo
   walks back OIL decisions freely, but the press that would reach past the point the mode was opened at closes the mode
   instead of changing the schedule underneath a screen that says it cannot be changed; the next press behaves normally.
   Every door asks it, since there is one pair (oilundo-button.test.tsx presses both bars through the DOM). */
/* …AND IT NEVER RUNS UNDER A CARET (the narrow read of the D994 batch's fix round, round 2, 19 Oct 26 — older than the
   batch). A tap on Undo on Safari does not move the focus, so Undo ran with the caret still in a box whose block is held
   for it; an In-time line there kept the address it had before the Undo, and leaving it wrote it over the line Undo had
   just brought back (one line lost, another doubled). The press first lets the caret go — what was typed in the box is
   saved as its own change, as a desktop click on the button already does — and runs once that save and its backstop
   have run (timers of 0 run in order), so the paint after it is the ordinary one and every line has its true place.
   STILL RIGHT SINCE STEP KR-4 (the Fable check of its brief, F9): an Undo that takes the squadron in view away closes
   what is open at its door (state/undo-wire.ts squadronRefusal → closeOpen), but this blur runs before it, OUTSIDE that
   closing step, on purpose — the box's words are then a change of their own, saved on the squadron they were typed on,
   and the Undo takes back the step it was pressed for, never them. Not a gap for the closing step to fill. */
/* (…and a plain box of a window that saves itself as it is left, marked `data-saves-itself`: the Leave War's preset names and letters. His D4360: saved
   first on an iPhone too, and that press takes back only the typing. Words it will not have are put back by the box with its reason, and the press stops there, or the
   step before went and its window closed over the reason. The WINDOW knows that (state/guard.ts warPressHeld): by a finger the box is left just before the click, and
   there is no box here to read by then, 2 Jan 27. Asked in the click itself, for the window forgets as it ends; the box found first, for the window may leave it as it
   answers) */
const offCaret = (body: () => void) => {
  const a = typeof document === 'undefined' ? null : document.activeElement as HTMLElement | null
  const typing = !!a && a !== document.body && (editingText() || a.matches('[data-saves-itself]'))
  if (warPressHeld()) return
  if (typing) { a.blur(); setTimeout(body, 0); return }
  body()
}
/* A TAP ON A GREY ARROW (his D4252, D4360). The caret goes first, as at every press: words just typed in a box that saves itself are saved. Undo may
   be lit by them now, and then this is that Undo; otherwise the reason is said and nothing else done, so OIL Earn stays open. */
const greyTap = (now: () => UndoEngine, dir: 'undo' | 'redo'): void => offCaret(() => {
  const e = now(), undo = dir === 'undo'
  if (undo ? e.canUndo : e.canRedo) e[dir](); else HOOKS.toast(undo ? e.undoTitle : e.redoTitle, 'warn')
})
/* THE PRESS'S BODY, NAMED ONCE A DIRECTION (G1-4 — the G1-4 brief's second Fable check, F3 and F7): what a press of the one
   Undo or Redo does once the caret is let go. It is handed to the Undo's hook for the length of the call
   (state/undo-wire.ts undoPress), so where the hook asks "Discard what you typed?" (his D3413 137 A) Discard runs this very
   body again with his answer — its refusal's note and the page told with it — never the caret's let-go above. All three
   presses come here: the top bar's pair, the board's (ui/SchedBoard.tsx) and the Events window's Undo. */
const runUndo = (onlyStep?: number): void => {
  /* (owner D838 + D839, 14 Oct 26: "without undoing" — a reader could not tell whether the undo had been done; this
     press closes the mode and undoes nothing) */
  if (onlyStep === undefined && oilUndoBoundary()) { HOOKS.toast('Left OIL Earn without undoing. The next undo would change the day itself.', 'ok'); notify(); return }
  /* (a refusal the guard rail already said under the Undo button — or left unsaid, as while its card stands — is not said
     again: step K8, state/guard.ts saidByGuard; a second note here would move the first off the button, in another face) */
  const r = globalUndo(onlyStep); if (r.ok) dropSlide(); else if (r.reason && !saidByGuard(r.reason)) HOOKS.toast(r.reason, 'warn'); notify()
}
const runRedo = (): void => { const r = globalRedo(); if (r.ok) dropSlide(); else if (r.reason && !saidByGuard(r.reason)) HOOKS.toast(r.reason, 'warn'); notify() }
/* (after Discard at an Undo or Redo the forms its step closes where they stand are closed quietly first, so none says its own
   note beside "Undid: …" — his D3442 reading 10 and D3446, card 158; G1-5 part (d). The closer is ui/guard.ts closeNamedForm,
   handed in through this file's seam — never imported here (the Fable check's F2): ui/UsersPanel.tsx and ui/DisplayPanel.tsx
   install it as they load) */
let namedCloser: ((id: string) => void) | null = null
export function setNamedFormCloser(fn: ((id: string) => void) | null): void { namedCloser = fn }
const closeNamed = (id: string): void => { namedCloser?.(id) }
/* A COLOUR SLID ON ADMIN → DISPLAY AND NOT SAVED IS DROPPED BY EVERY UNDO, REDO AND BELL LINE THAT GOES THROUGH (his D3363,
   card 125 A — "all four drop the slide as the pick does"; D3360). A door that changes the squadron or the page closes it
   by its own closing (ui/guard.ts closeOpen, the row 'dispslide') or by Admin putting the page away; an Undo or Redo that
   keeps the squadron in view, and a bell line of the squadron in view, close nothing of their own — so each closes it here
   once it has gone through: an Undo or Redo whose step was taken, a bell line once it is read (openNotice's `read`). A
   press refused — under "Not saved" (D2594) or otherwise — or stopped by a question returns before either, so it closes
   nothing. A line that opens nothing keeps it (his D3368 — openNotice). The row's own quiet close (closeNamedForm, handed in
   above): the squadron closed, nothing written, nothing said. A function, so the two presses above can name it */
function dropSlide(): void { closeNamed('dispslide') }
/** The Approvals note names one decision, even if Discard has to repeat this press. */
export function undoDecision(step: number): void {
  undoPress('undo', runUndo, closeNamed, step)
}
export function globalUndoEngine(): UndoEngine {
  const us = undoState()
  return {
    canUndo: us.canUndo,
    canRedo: us.canRedo,
    undoTitle: us.undoLabel ? `Undo — ${us.undoLabel}` : (us.undoWhy || 'Undo'),
    redoTitle: us.redoLabel ? `Redo — ${us.redoLabel}` : (us.redoWhy || 'Redo'),
    undo: () => offCaret(() => undoPress('undo', runUndo, closeNamed)),
    redo: () => offCaret(() => undoPress('redo', runRedo, closeNamed)),
    grey: dir => greyTap(globalUndoEngine, dir),
  }
}
/* THE TRACKER'S OWN HISTORY (D349 (2): "the Tracker's own Undo and Redo move to the top bar too", still taking back the
   Tracker's own changes), through the no-import bridge core.js registers at the end of its init — so a Raptor visit
   never downloads the chart engine. Before the Tracker has loaded there is nothing to take back: both greyed. */
export function useTrackerUndoVersion(): number { return useSyncExternalStore(onTrackerUndo, trackerUndoVersion) }
/* Its grey arrow says what the one undo's says, by the same rule (undo/timeline.ts pickHint; his D2593, D4248): the last squadron whose Tracker he
   changed and can still pick to change (state/undo-wire.ts canReach) */
function trackerWhy(t: any, dir: 'undo' | 'redo'): string {
  for (const u of (t ? t.waiting(dir) : []) as string[]) {
    const num = SESSION && isAdmin() && levelIn(SESSION.user, u, todayIso()) === 'admin' ? unitById(u)?.num : null
    if (num) return dir === 'undo' ? `Pick ${num} to undo your last change there.` : `Pick ${num} to redo what you undid there.`
  }
  return dir === 'undo' ? 'Nothing to undo.' : 'Nothing to redo.'
}
export function trackerUndoEngine(): UndoEngine {
  /* while the Tracker page wears its cover after a pick (§16 D2′, his D2318 — read only or hidden), no control is offered:
     its Undo and Redo too (state/typing-hold.ts trackerCover) */
  const t: any = trackerCover() ? null : trackerUndoApi()
  const cu = !!(t && t.canUndo()), cr = !!(t && t.canRedo())
  return {
    canUndo: cu,
    canRedo: cr,
    undoTitle: cu ? `Undo ${t.undoWhat()} (Ctrl+Z)` : trackerWhy(t, 'undo'),
    redoTitle: cr ? `Redo ${t.redoWhat()} (Ctrl+Y)` : trackerWhy(t, 'redo'),
    undo: () => { if (t) t.doUndo() },
    redo: () => { if (t) t.doRedo() },
    grey: dir => greyTap(trackerUndoEngine, dir),
  }
}
