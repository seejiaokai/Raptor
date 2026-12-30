/* In-place text editing — the reference's focusout/keydown handlers and the
   deferred commit, verbatim logic. Every string commits through txtSet (the
   funnel), Enter commits everywhere (including sim notes), Escape restores
   the model value, and contenteditable drift is healed in place from the
   model rather than by a rebuild. */
import './armescape'
import { pressActs } from './sheetfocus'
import { samePress } from './presses'
// eslint-disable-next-line react-doctor/no-flush-sync -- a turned wave is drawn whole before a next press can begin, as Tab's redraw is (drawTurned, below); no view transition is used here
import { flushSync } from 'react-dom'
import { DAYS } from '../engine/data'
import { txtGet, txtSet, noteChange, TIME_TXT } from '../engine/slots'
import { inpById, inpTimeText, remarksTyped } from '../engine/inputs'
import { iuParts } from '../engine/keys'
import { setInpField, rowInputOf } from './inputedit'
import { reqRowText } from './reqrow'
import { turnWave, typedTitle } from './turnwave'
import { markEdit, markInTimes } from '../engine/publish'
import { reconcileIssuedMarks } from '../engine/drafts'
import { intimeFold } from '../engine/events'
import { callsignsOf, reportingLinesTyped } from '../engine/reporting'
import { storesText } from '../engine/stores'
import { storesValue } from '../engine/restore'
import { validate } from '../engine/validate'
import { afterSchedMutate } from '../state/view'
import * as view from '../state/view'
import { notify } from '../state/store'
import { schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { canEditSched } from '../state/auth'
import { isStandalone } from '../engine/waves'
import { waveValue } from '../engine/restore'
import { UNIT } from '../engine/unitview'
import { HOOKS } from '../engine/hooks'
import { SCHED_MOVE_WORDS } from '../state/typing-hold'
import { fmtTxt, intimeLineHTML, intimeBoxHTML, areaText, atimeText, boxText, reportNote, typingNote } from './html'
import { fmtHM } from '../engine/time'
import { routeScheduleTab } from './schedule-tab'
import { typedIn } from './dayswap'

let SCRATCH: any = null
function sameInner(el: any, want: any) {
  if (el.innerHTML === want) return true
  if (!SCRATCH) SCRATCH = document.createElement('div')
  SCRATCH.innerHTML = want
  return el.innerHTML === SCRATCH.innerHTML
}

/* Committing inside focusout would tear out the element the user is tabbing
   INTO — so validate now, and run the full mutate epilogue a macrotask later,
   only once focus has left every text field (the reference's txtCommit). */
let TXTQ = 0
function txtCommit() {
  validate()
  if (TXTQ) return; TXTQ = 1
  setTimeout(() => {
    TXTQ = 0
    const a = document.activeElement as any
    if (editingText()) return
    afterSchedMutate()
  }, 0)
}

const heal = (el: any, want: any) => { if (el.children.length || el.textContent !== want) el.textContent = want }

/* THE LINES TYPED IN ONE IN-TIME BOX. Shift+Enter puts a break there, which textContent drops: "VL IN TIME 0900" over
   "RU IN TIME 1000" became "0900RU" and VL was in at 10:00 (D4317, 22 Dec 26). They are two in-time lines (D4318;
   engine/reporting.ts reportingLinesTyped says which join). A break or a block ends a line, a cell stands a space from the
   next, and everything else is only styling, as it is drawn (04-pucks-sections.css: a span in the box stands in line). It
   knows nothing of times or of where markup was copied from: a paste brings only plain words (pastedLines, below), so
   blocks come from the browser's own typing and from the odd paste that had no plain words to give. */
const BLOCK = /^(ADDRESS|ARTICLE|BLOCKQUOTE|CAPTION|DD|DIV|DL|DT|FOOTER|H[1-6]|HEADER|LI|MAIN|OL|P|PRE|SECTION|TABLE|TR|UL)$/
function boxLines(box: Node): string[] {
  let s = ''
  const walk = (el: Node) => el.childNodes.forEach(n => {
    const tag = n.nodeName
    if (n.nodeType === 3) s += (n.nodeValue || '').replace(/[\r\n]+/g, ' ')   // a line end in the text is a space, as on screen
    else if (tag === 'BR') s += '\n'
    else if (BLOCK.test(tag)) { s += '\n'; walk(n); s += '\n' }
    else { if ((tag === 'TD' || tag === 'TH') && s && !/\s/.test(s[s.length - 1]!)) s += ' '; walk(n) }
  })
  walk(box)
  return s.split('\n').map(x => x.trim()).filter(Boolean)
}
/* `was`: the line as stored — a box left as it was is never cut (reportingLinesTyped) */
const itLines = (box: Node, w: any, was: any) => reportingLinesTyped(boxLines(box), w, was)

/* A PASTE INTO AN IN-TIME LINE BRINGS ITS PLAIN WORDS AND NOTHING ELSE (D4318; the redesign of 23 Dec 26). The box took
   whatever markup came and guessed its lines from it: a time with one figure in colour was cut in two, two lines copied off
   a read-only page became one, a copied line brought its ✕ along. The source's own plain words already say where its lines
   end. A sheet gives them a row a line with a tab between cells, and wraps a cell that holds a line end in quote marks: one
   row is one in-time line, its cells a space apart (told to him under D4318), so such a line end is a space, but a cell
   alone in its row keeps its own lines. Quote marks somebody typed are left alone. */
function pastedLines(text: string): string[] {
  const words = text.replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' '), out: string[] = []
  const cell = /(?:"((?:[^"]|"")*)"(?=[\t\n]|$)|([^\t\n]*))(\t|\n|$)/y
  let row: string[] = []
  for (;;) {
    const m = cell.exec(words)!, q = m[1]
    row.push(q == null ? m[2]! : /[\t\n]|""/.test(q) ? q.replace(/""/g, '"').replace(/\t/g, ' ') : `"${q}"`)
    if (m[3] === '\t') continue
    if (row.length === 1) out.push(...row[0]!.split('\n'))
    else out.push(row.map(c => c.replace(/\n/g, ' ').trim()).filter(Boolean).join(' '))
    row = []
    if (!m[3]) break
  }
  while (out.length > 1 && !out[0]!.trim()) out.shift()
  while (out.length > 1 && !out[out.length - 1]!.trim()) out.pop()
  return out
}
/* Put in through the browser's own editing command, so its Undo of typing takes the paste back; where there is none, by
   hand. No plain words on the clipboard: the browser pastes as it always did, and boxLines reads what it left. */
export function routePaste(e: ClipboardEvent) {
  const box = (e.target as HTMLElement | null)?.closest?.('[data-itline]') as HTMLElement | null
  const text = box && e.clipboardData?.getData('text/plain')
  if (!box || !text) return
  e.preventDefault()
  const html = pastedLines(text).map(x => view.esc(x)).join('<br>')
  if (typeof document.execCommand === 'function' && document.execCommand('insertHTML', false, html)) return
  const sel = window.getSelection()
  let at = sel && sel.rangeCount ? sel.getRangeAt(0) : null
  if (!at || !box.contains(at.commonAncestorContainer)) { at = document.createRange(); at.selectNodeContents(box); at.collapse(false) }
  at.deleteContents()
  at.insertNode(at.createContextualFragment(html)); at.collapse(false)
  sel?.removeAllRanges(); sel?.addRange(at)
  box.dispatchEvent(new Event('input', { bubbles: true }))
}

/* AN IN-TIME LINE'S GRIP PRESSED WHILE THE CARET IS IN A LINE OF THE SAME WAVE (D4318; chat 534, 22 Dec 26). The grip leaves
   the box and redraws at the press (ui/rowdrag.ts), and leaving it adds lines (two typed in it) or takes its own away (its
   words cleared), so the line pressed may have moved and another was carried. Asked at the press, answered after the box
   is left, from the lines the wave then has: whichever page's copy of the line holds the caret, and whatever was redrawn
   between. null: the line pressed was the one cleared, and leaving it has already taken it away. */
export function intimePressed(di: number, gi: number, ix: number, typing: Element | null): () => number | null {
  const at = (typing?.closest('[data-itline]') as HTMLElement | null)?.dataset.itline?.split('|').map(Number)
  const count = () => (DAYS[di]?.waves?.[gi]?.intimes || []).length, was = count()
  if (!at || at[0] !== di || at[1] !== gi || ix < at[2]!) return () => ix
  return () => ix === at[2] ? (count() < was ? null : ix) : ix + count() - was
}

/* D502: preview the active text without writing a keystroke to history or
   repainting the editable span. The ordinary blur/Enter path still commits.
   The box typed in is quiet but for what is told at once (D4462, html.ts typingNote); a box only entered keeps the note it has.
   Its words are plain while he types (D4460: bold once the box is left): a browser puts letters typed over a bold name in that
   bold, so the line is marked and the stylesheet draws it plain. */
export function routeReportingInput(e:Event){
  /* every key in a box of the week or the board: the page no longer shows there what it was given (dayswap.ts typedIn) */
  const box=(e.target as HTMLElement)?.closest?.(ARRIVALS);
  if(box?.closest('#eWeek,#schedBoard'))typedIn(box);
  const line=(e.target as HTMLElement)?.closest?.('[data-itline]') as HTMLElement|null;
  if(line)line.dataset.typed='1';
  noteWhileTyping(line);
}
/* also for the line "+ In-time" has just made, whose box is entered and not yet left (ui/interactions.ts) */
export function noteWhileTyping(line:HTMLElement|null){
  if(!line||!canEditSched())return;
  const [di,gi,ix]=line.dataset.itline!.split('|').map(Number);
  const w=DAYS[di]?.waves?.[gi], feedback=line.closest('.intimes')?.querySelector('[data-reporting-feedback]');
  if(!w||!feedback)return;
  feedback.textContent=typingNote(w,gi!,di!,ix!,itLines(line,w,(w.intimes||[])[ix]));
}

/* [ARCH-STACK] f/u#1 (F-05): a text mutation records SYNCHRONOUSLY through a
   sched.text command, reconciling issued marks INSIDE the command — so an edit
   that restores a published day's issued value drops its stale "changed" mark in
   the SAME envelope, and the deferred txtCommit backstop is then the true no-op
   the plan claims (it would otherwise emit a second envelope just to drop the
   mark). THE MARK GOES ON FIRST, then the stale ones come off (23 Dec 26): the
   boxes that mark themselves here (in-time, stores, area, area time) had theirs
   put back on after the sweep, and the backstop, finding no day changed since,
   swept none — "0 pending" with the line still underlined. Nothing reads the
   state between the two: markEdit's history push is held to the command's end. The
   preceding model mutation is captured by the lagging baseline. The caret-safe
   repaint stays deferred in txtCommit. */
/* `key` — the box it wrote, carried as a fact for Undo's words (the change-recording plan B8) */
const commitText = (key: string, mark: () => void) => schedWrite(SCHED_TYPES.text, () => { mark(); reconcileIssuedMarks() }, { key })

/* THE BOX A CLICK IS TAKING THE CARET TO ([EDIT-SECOND-CLICK], the Codex stack check, 5 Oct 26). A changed box left by a
   click commits here, and the day redraws before the focus has arrived anywhere — between the two the page itself has it.
   The redraw saw no caret, replaced the block holding the box clicked, and the focus landed on a box no longer there: no
   caret until a second click. focusout names where the focus is going; while it is on its way that box is treated as the
   caret (editingText, textCaret), so its block is left standing as a typed-in block is. Cleared when the focus arrives
   (routeFocusIn) or the press ends without it.
   The Scheduler Board's boxes save on their CHANGE, which the browser fires after the old box has let go and BEFORE
   focusout names the box the focus is going to (seen on the built app, 19 Oct 26) — so the box a press lands on is
   noted at the press itself, too. */
let ARRIVING: HTMLElement | null = null
const TEXTBOX = '[data-txt],[data-bfld],[data-inp],[data-ifld],[data-role-remarks],[data-role-ui]'
const arriving = () => (ARRIVING && ARRIVING.isConnected ? ARRIVING : (ARRIVING = null))
const textBoxOf = (t: any): HTMLElement | null => {
  if (!t || !t.closest) return null
  const el = t.closest(TEXTBOX) as HTMLElement | null
  return el || (t.isContentEditable ? t : null)
}
/* …and it never STICKS (the fresh read of the batch, 19 Oct 26 — F1): while the mark stands the week and the board hold
   their redraw for it, so every way the focus fails to arrive lets it go AND repaints — a finger that lands on a box and
   then scrolls (pointercancel, no pointerup), the time after a press's lift, a focus that leaves for nowhere while no
   press is down.
   It repaints only what was HELD (the narrow read of the fix round, 19 Oct 26 — N1): the letting-go is said by
   CARET_GONE, which only the week's and the board's held paint listen to — each does nothing when no paint is owed. A
   whole-app notify() here ran at the start of nearly every finger scroll on a phone (most begin on a text box) and rebuilt
   all seven days for nothing (docs/performance.md — a gesture that only moves the view never notifies). */
export const CARET_GONE = 'raptor-caret-gone'
let PRESSING = false
/* the wait after a lift is that press's own: a press on another box ends it, or the first tap's would let go of the second
   box before its focus came, and the block be redrawn under the finger (27 Dec 26) */
let LETTING: ReturnType<typeof setTimeout> | undefined
const letGo = () => { if (ARRIVING && document.activeElement !== ARRIVING) { ARRIVING = null; document.dispatchEvent(new Event(CARET_GONE)); turnedSoon() } }
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', e => { PRESSING = true; const b = textBoxOf(e.target); if (b && document.activeElement !== b) { clearTimeout(LETTING); ARRIVING = b } }, true)
  document.addEventListener('pointercancel', () => { PRESSING = false; letGo(); turnedSoon() }, true)
  /* a finger's lift and the mouse-style events that then move the focus come as separate steps (the walk's phone board,
     19 Oct 26): let go of the box only well after a touch, at once after a mouse */
  document.addEventListener('pointerup', (e: PointerEvent) => { PRESSING = false; turnedSoon(); if (ARRIVING && document.activeElement !== ARRIVING) { clearTimeout(LETTING); LETTING = setTimeout(letGo, e.pointerType === 'mouse' ? 0 : 600) } }, true)
}

/* A TITLE HAS TURNED ITS WAVE AND THE CARET WENT STRAIGHT ON TO ANOTHER BOX (owner D4459, D4425; the first walk of the typed
   title, 24 Dec 26). An ordinary edit's block waits until the caret has left it (txtCommit); the old wave would stand there
   with its In-time lines, Traffic and headings, though the wave is saved turned. So the week is drawn now, round the box
   he is in (EditWeek.tsx, dayswap.ts writeRound). NEVER WHILE A PRESS IS ON ITS WAY: things moving under a finger or a held
   mouse would land the press on another box, or pick out other letters. It is asked again as the press is lifted or
   cancelled and as the focus arrives. With no box holding the caret the ordinary redraw has done it. */
let TURNED = false, ROUND = false
/** is the week being drawn round the box that has the caret? */
export const drawingRound = () => ROUND
const turnedSoon = () => { if (TURNED) setTimeout(drawTurned, 0) }
function drawTurned() {
  const to = arriving()
  if (!TURNED || PRESSING || (to && document.activeElement !== to)) return
  TURNED = false
  if (!editingText()) return
  ROUND = true
  try { flushSync(() => notify()) } finally { ROUND = false }
}
/* A BOX ONLY A FLYING WAVE HAS — its In-time lines, the stores, the area and its times — on a wave its title has just turned
   standby, still drawn for a moment. It takes no caret and its leaving writes nothing, or he would type into what is no
   longer shown (D4425). */
const FLYING_ONLY = '[data-itline],[data-bombs],[data-area],[data-atime]'
const goneWithTurn = (t: HTMLElement | null) => {
  const d = (t?.closest?.(FLYING_ONLY) as HTMLElement | null)?.dataset
  const [di, gi] = String(d?.itline ?? d?.bombs ?? d?.area ?? d?.atime ?? '').split(/[|.]/)
  return !!gi && isStandalone(DAYS[+di!]?.waves?.[+gi])
}

/* A CONTROL PRESSED WITH THE CARET IN A SCHEDULE BOX: THE BOX IS LEFT AT THE CLICK, THEN THE CONTROL ACTS, ALL IN ONE TURN
   ([EDIT-BUTTON-AFTER-CHANGE], 19 Oct 26; the redesign of [INTIME-GLUED-TIME], 23 Dec 26). A mouse's press took the caret
   out of the box, the box saved and the redraw replaced the button before the lift, so the browser clicked nothing; the
   app then guessed which button was meant and pressed it, and could press one nobody did: a wave gone though the board had
   been closed meanwhile, a second line deleted. An iPhone's tap left the caret in the box, so the button acted on words
   not saved yet, and they were saved later by an address that had moved: over the next wave's lines, or into the plan
   just copied. So the press leaves the caret where it is, and the click leaves the box, on every device alike: nothing is
   saved or redrawn between press and lift, and a press slid off is no press.
   ONE TURN: a real browser runs React's redraw between two listeners, but never while a script is running. The click is
   therefore stopped here, the box left, and the same click sent again to the same place from inside this listener, so the
   control acts on the page as it was pressed, before anything is redrawn. On the window, or a listener ahead of this one
   would hear the click twice; a copy of the event, never `.click()`, whose `detail` of 0 reads as a press of the keys. The copy is the same press's
   (presses.ts `samePress`): with none, the second tap of a double tap was let through (29 Dec 26). A click the app has refused is not sent again.
   Left alone: Undo and Redo, which leave the box their own way (`data-own-leave`, topstate.ts offCaret); the bell,
   whose list opens over the typing and touches none of it (the same mark; D4258); the Blue or Red question, which keeps
   the caret (`data-role-ui`, mission-role-offer.ts).
   A handler may count on the box being saved. It must name what it acts on by something a save cannot move. */
const CONTROL = 'button,[role="button"],[role="menuitem"]'
const boxToLeave = (t: any): HTMLElement | null => {
  const a = document.activeElement as HTMLElement | null, box = textBoxOf(a), c = t?.closest?.(CONTROL)
  return a && box && c && !box.contains(c) && box.closest('#eWeek,#schedBoard') && !c.closest('[data-role-ui],[data-own-leave]') ? a : null
}
if (typeof document !== 'undefined') {
  /* never pointerdown: the listeners that close a list on a press outside it are told of the press by that one */
  document.addEventListener('mousedown', e => { if (e.button === 0 && boxToLeave(e.target)) e.preventDefault() }, true)
  let again = false
  window.addEventListener('click', e => {
    const a = again || e.defaultPrevented ? null : boxToLeave(e.target)
    if (!a) return
    e.stopImmediatePropagation(); e.preventDefault()
    again = true
    /* (what it opens gives the keys back to it: nothing has them by then, sheetfocus.ts keysNow) */
    try {
      pressActs((e.target as HTMLElement).closest<HTMLElement>(CONTROL), () => {
        a.blur()
        const copy = new (e.constructor as typeof MouseEvent)(e.type, e)
        samePress(e, copy)
        e.target!.dispatchEvent(copy)
      })
    } finally { again = false }
  }, true)
}

/* A BOX LEFT BY THE APP ITSELF — the board's day changed (board.ts boardTab), or the week (below) — saved as the caret going
   would save it. A box of the week, and an In-time line, save on the blur. The board's own fields save on their `change`: a
   browser's blur fires it when the value moved, but only some engines do (jsdom none, WebKit historically not on a
   programmatic teardown), so if the model still disagrees with the field after the blur, `change` is said by hand. The
   compare keeps the real-browser path from committing twice and a merely-focused, untouched field from writing at all. */
export function leaveBox(ae: any) {
  const iv = ae.value
  ae.blur()
  if (ae.dataset.bfld == null && ae.dataset.ifld == null) return
  let want = iv
  if (ae.dataset.bfld != null) want = boxText(ae.dataset.bfld)
  else {
    const [tail, field] = ae.dataset.ifld.split('.')
    /* his held row is compared with HIS input once a change cut it out (rowInputOf — the fresh Opus scenario
       designer's M4: compared with the others', an untouched box fired a change nobody typed) */
    const at = iuParts('iu:' + tail) || { iid: tail, person: null }
    const inp = rowInputOf(inpById(at.iid), at.person)
    if (inp) want = field === 'rmks' ? remarksTyped(inp.remarks, inp) : inpTimeText(inp, field)   // the box's typed words (D948)
  }
  /* a TIME box SHOWS fmtHM(model) — a legacy compact '0900' reads '09:00' —
     so compare the field to what the model would DISPLAY, not to its raw
     stored form. Without the fold, stepping the day with an untouched legacy
     box focused makes iv ('09:00') differ from want ('0900') and synthesises
     a no-op `change`: it rewrites the model and logs a phantom History row
     nobody typed (owner adversarial pass, 30 Aug 26). An untouched box then
     reads iv === fmtHM(want) exactly, so it stays silent, while a real typed
     value (raw iv) still differs and still commits on the way out. The
     data-ifld branch needs none of this — inpTimeText already returns colon
     off stored minutes, so its want matches the field. */
  const shows = (ae.dataset.bfld != null && TIME_TXT.test(ae.dataset.bfld)) ? fmtHM(want) : want
  if (iv !== shows) ae.dispatchEvent(new Event('change', { bubbles: true }))
}
/* THE WEEK IS ABOUT TO CHANGE (state/store.ts loadWeek, [INTIME-WEEK-STEP-CARET]): a box of the week or the board holding
   the caret is left first, so its words go into the week they were typed on. Any other box keeps its caret. */
HOOKS.weekLeaving = () => {
  const a = typeof document === 'undefined' ? null : document.activeElement
  if (a && textBoxOf(a)?.closest('#eWeek,#schedBoard')) leaveBox(a)
}

/* THE SQUADRON A BOX WAS ENTERED ON (state/typing-hold.ts "the schedule side" — the walk of 21 Nov 26, W3-F2; D2243 Q7's
   rule). The schedule in view moves with a man at midnight of his own move; a box he was typing in then belongs to a page
   that is no longer shown. What he typed is never written into the squadron now in view — where its week has a box at the
   same place the words would land there, where it has none they were dropped without a word — and leaving the box says
   so. A box merely held, nothing typed, says nothing. The box is put back to what the page now reads. */
let ENTERED: { el: Element; unit: string; text: string } | null = null
/** was this box (or list) entered while another squadron's schedule was in view? Asked once: it forgets the box. */
export function enteredOnAnother(el: Element | null): { typed: boolean } | null {
  const en = ENTERED
  if (!el || !en || en.el !== el || en.unit === UNIT) return null
  ENTERED = null
  return { typed: String(el.textContent ?? '') !== en.text }
}

/* THE WINDOW LEFT WITH THE CARET IN AN IN-TIME LINE (Opus's find, 23 Dec 26: RU's time looked up in another window half way
   through the second line, and the two lines came back as one). The browser says the box is left, but it keeps the caret
   and gets the focus back with the window, so nothing of it may be redrawn or read again from the saved line: remembered
   here until it is really left. `saved`: whether what stood in it was saved on the way out. */
let AWAY: { el: Element; saved: boolean } | null = null

export function routeFocusOut(e: FocusEvent) {
  boxLeft(e)
  /* the window left, not the box, and its words saved: they are no longer words a move at midnight would lose */
  if (ENTERED && (!AWAY || AWAY.saved)) ENTERED.text = String(ENTERED.el.textContent ?? '')
}
function boxLeft(e: FocusEvent) {
  const rt = e.relatedTarget as HTMLElement | null
  ARRIVING = textBoxOf(rt) ? rt : (ARRIVING && rt == null && PRESSING ? ARRIVING : null)
  {
    const t0 = e.target as HTMLElement | null
    const box0 = t0 && t0.closest ? t0.closest(ARRIVALS) as HTMLElement | null : null
    const moved = enteredOnAnother(box0)
    if (box0 && moved) {
      if (moved.typed) HOOKS.toast(SCHED_MOVE_WORDS, 'warn')
      const p0 = box0.dataset.txt
      if (p0 != null) { const v = txtGet(p0); heal(box0, TIME_TXT.test(p0) ? fmtTxt(v) : String(v == null ? '' : v)) }
      notify()
      return
    }
  }
  /* editMode() (store.ts) drives whether html.ts renders contenteditable="true"
     at all, but a field already focused when a session changes underneath it
     (logout while mid-edit) still fires this handler on blur. Every text
     mutation in this file — data-txt, intimes, bombs, area, atime — funnels
     through this one function before any of them touch the model, so one
     check at the top closes all five without scattering it across branches. */
  if (!canEditSched()) return
  const t = e.target as HTMLElement
  if (!t || !t.closest || goneWithTurn(t)) return
  const tx = t.closest('[data-txt]') as HTMLElement | null
  if (tx) {
    const p = tx.dataset.txt!
    // Traversing an untouched clock must not rewrite a stored 0745 as 07:45.
    // Use the existing display reader, like the in-time and derived-cell guards.
    if (TIME_TXT.test(p) && fmtTxt(tx.textContent).trim() === fmtTxt(txtGet(p)).trim()) {
      heal(tx, fmtTxt(txtGet(p))); return
    }
    /* [ARCH-STACK] follow-up #1 (R2-04): route the text change SYNCHRONOUSLY
       through a sched.text command the moment focus leaves. The mutation (txtSet)
       already ran; the lagging baseline captures it in the command, so wrapping
       markEdit is enough. The old plan relied on the deferred afterSchedMutate
       backstop (txtCommit), but that setTimeout is DROPPED on an ordinary
       tab-through — the edit would never reach the stream. txtCommit still runs
       for the caret-safe repaint; the baseline is now current, so its backstop
       command is a no-op. Same shape for the four sibling branches below. */
    /* A REQUEST'S ROW: ITS NAME, ITS TIMES AND ITS REMARK ARE THE REQUEST'S (owner D739, D740 — ui/reqrow.ts). Asked
       before the funnel: the typing changes the request through its own command, and the row is re-made from it. The
       box is brought to what the row now reads either way — after a save too, because a name that differs from the
       old one only in its letters' case re-makes the same capitals, and nothing would repaint the typed text. */
    const rq = reqRowText(p, tx.textContent)
    if (rq !== 'none') {
      if (rq === 'saved') txtCommit()
      const v = boxText(p); heal(tx, TIME_TXT.test(p) ? fmtTxt(v) : String(v == null ? '' : v))
      /* …and the row's OTHER time cell says what was saved too (the fresh Fable reader's F3, 25 Nov 26 — board.ts
         boardChange the same): a request's end cleared saves it all day, and its held start cell kept the old time */
      const tm = rq === 'saved' ? /^(.*)\.(str|end)$/.exec(p) : null
      if (tm) {
        const op = `${tm[1]}.${tm[2] === 'str' ? 'end' : 'str'}`
        const sib = [...(tx.closest('.day') || document).querySelectorAll<HTMLElement>('[data-txt]')].find(c => c.dataset.txt === op)
        if (sib && sib.isConnected && document.activeElement !== sib) { const o = boxText(op); heal(sib, fmtTxt(o)) }
      }
      return
    }
    /* A WAVE'S TITLE CAN TURN THE WAVE (owner D4459; ui/turnwave.ts), so it is asked before the funnel, which only renames.
       The mark and the history line are the funnel's own, by the names before and after, and the whole wave before the turn
       goes with them, as from the board's list: the history line says it (changesmodel.ts). The window left with such a title
       half typed (SC, on the way to SC 1) turns nothing yet: it waits, as two In-time lines do (AWAY, above). */
    if (p.startsWith('wl:')) {
      const [di, gi] = p.slice(3).split('.'), w = DAYS[+di!]?.waves?.[+gi!]
      const title = String(tx.textContent || '').replace(/\s+/g, ' ').trim(), does = w ? typedTitle(w, title) : 'name'
      if (does === 'turn' && document.activeElement === tx) { AWAY = { el: tx, saved: false }; return }
      if (does !== 'name') {
        if (does === 'turn') {
          const was = txtGet(p), waveBefore = waveValue(w)
          turnWave(w, title, true)
          /* a flying wave already named SC: the name is the same before and after, and what he sees come is the tag beside it
             (html.ts satag), so the history says that — it had no line at all */
          const now = txtGet(p); noteChange(p, was, now === was ? `${now} · standalone` : now, { waveBefore })
          commitText(p, () => markEdit()); txtCommit()
          TURNED = true; turnedSoon()
        }
        if (document.activeElement !== tx) heal(tx, txtGet(p))
        return
      }
    }
    /* the box left shows the time as saved ([BOARD-TAB-FOLD]'s week half, 20 Oct 26): "0610" typed and left by Tab is
       saved 06:10, but txtCommit's repaint waits while the caret is in another box, so the box kept reading "0610" until
       a press elsewhere — it is healed to the folded time now, as an unchanged clock is above; not while the caret is still in
       it (the window lost the focus — the blind read's F3: the place being typed would be lost) */
    if (txtSet(p, tx.textContent)) { commitText(p, () => markEdit()); if (TIME_TXT.test(p) && document.activeElement !== tx) heal(tx, fmtTxt(txtGet(p))); txtCommit() }
    else { const v = txtGet(p); heal(tx, TIME_TXT.test(p) ? fmtTxt(v) : String(v == null ? '' : v)) }
    return
  }
  /* an INPUT's times and remarks (owner, 10 Aug 26). Outside the data-txt
     grammar on purpose: an input is not schedule data, it has no funnel key,
     and its write is not a schedule write — setInpField goes through
     writeInputsBatch and the accepted-row relink instead of txtSet/markEdit.
     A refusal (an unreadable time, an end before its start) heals the cell
     from the model, exactly as a rejected txtSet does. */
  const ip = t.closest('[data-inp]') as HTMLElement | null
  if (ip) {
    const [tail, field] = ip.dataset.inp!.split('.')
    /* one man's row of an input that holds several names him after the id (engine/keys.ts iuParts) */
    const at = iuParts('iu:' + tail), id = at ? at.iid : tail, who = at ? at.person : null
    /* once a change has given him an input of his own, the held row still carries the shared id: the input it stands
       for now is his own (inputedit.tsx rowInputOf — chat 170's night walk, W3), so "left as it was" and a refusal's heal
       read HIS times, never the others' */
    const inp = rowInputOf(inpById(id), who)
    if (!inp) return                       // deleted or undone from under the caret
    /* LEFT AS IT WAS, NOTHING IS SAVED ([HIST-PHONE-HIDE] walk, 28 Sep 26): a tap in and out of an empty "all day" cell —
       which a phone's History invites, a tap on a dotted input row to read its story — wrote times onto the record (0
       and 23:59, still all day) and a history line "times: all day → all day", a change nobody made */
    const shown = field === 'rmks' ? remarksTyped(inp.remarks, inp) : inpTimeText(inp, field)
    if (String(ip.textContent || '').trim() === String(shown).trim()) return
    const ok = setInpField(inp, field as any, ip.textContent, who)
    /* an input's start / end left after a save reads the time as saved ([BOARD-TAB-FOLD]; the blind read's F2) — the time
       typed, folded, never read back off `inp`: one man's row of a shared input saves into a record of his own (the
       shaky-tests batch's blind read, F1, 20 Oct 26; board.ts boardChange the same) */
    if (ok) {
      if (field !== 'rmks' && document.activeElement !== ip) heal(ip, fmtHM(String(ip.textContent || '').trim()))
      /* the row's OTHER time cell says what was saved too — an end cleared makes the input all day, a start typed on an
         all-day input gives it an end of 23:59, and the held row went on showing the old time (the shared-row walk,
         25 Nov 26, B3 — board.ts boardChange the same; red first in ui/sharedrow-walkfinds.test.tsx). Never the cell
         holding the caret: its focus refresh reads the input itself */
      if (field !== 'rmks') {
        const other = field === 'str' ? 'end' : 'str', now = rowInputOf(inpById(id), who)
        const sib = now && [...(ip.closest('.day') || document).querySelectorAll<HTMLElement>('[data-inp]')].find(c => c.dataset.inp === `${tail}.${other}`)
        if (sib && sib.isConnected && document.activeElement !== sib) heal(sib, inpTimeText(now, other))
      }
      txtCommit()
    }
    else heal(ip, field === 'rmks' ? remarksTyped(inp.remarks, inp) : inpTimeText(inp, field))
    return
  }
  /* ONE in-time line commits itself (owner's iPhone, 21 Aug 26). The block
     used to be a single contenteditable scraped span-by-span, and iOS WebKit
     broke it twice over: a ✕ button inside the editable region was not
     reliably tappable, and typing after a deletion let WebKit clone a span so
     the scrape read the same text twice. Each line is its own contenteditable
     span now — whatever WebKit does INSIDE it, the commit reads that one
     span's words (itLines, above) and nothing else.
     READ BEFORE THE ASSIGNMENT — this and the three below are the fields that
     live outside the txt-key grammar, so they write the model themselves and
     call markEdit by hand instead of going through txtSet. That is why they
     used to leave the edit log empty: markEdit logs only when handed both
     values (editlog.ts), and none of them passed any. */
  const il = t.closest('[data-itline]') as HTMLElement | null
  if (il) {
    const [di, gi, ixs] = il.dataset.itline!.split('|'); const ix = +ixs!
    const feedback = il.closest('.intimes')?.querySelector('[data-reporting-feedback]')
    const w = DAYS[+di!].waves[+gi!]
    const lines = w.intimes || []
    if (lines[ix] == null) return              // deleted or undone from under the caret
    /* the fold gives every typed time the colon (0900H → 09:00H) while leaving
       the rest of the prose as typed — intimeFold shares the reader's grammar,
       so it can only reformat a token the reader already understood */
    const css = callsignsOf(w), typed = itLines(il, w, lines[ix]).map(x => intimeFold(x, css)), nv = typed[0] || ''
    /* the window was left, not the box (AWAY, above): one row of words is saved as ever; more, one that cuts in two (D4444)
       among them, or none in a box cleared to be typed again, are still being typed (RU's time to come), and wait for the
       box to be left. So do its notes (D4462): the one he has as he types stays */
    const away = document.activeElement === il, one = typed.length === 1 && boxLines(il).length === 1
    AWAY = away ? { el: il, saved: one } : null
    if (away && !one) return
    /* the live lines keep true addresses until the deferred repaint lands, so another can be edited at once */
    const block = il.closest('.intimes')
    /* (a line has just been taken away, or put in under this one, with no drawing: the lines' block is named as typed in, for
       the box itself may be gone — dayswap.ts typedIn) */
    const readdress = () => { typedIn(block); block?.querySelectorAll<HTMLElement>('[data-itline]').forEach((line, index) => {
      line.dataset.itline = `${di}|${gi}|${index}`
      const del = line.nextElementSibling as HTMLElement | null
      if (del?.matches('[data-itdel]')) del.dataset.itdel = `${di}|${gi}|${index}`
      const r = line.parentElement
      if (r?.classList.contains('itrow')) r.dataset.move = `mv:it.${di}.${gi}.${index}`
    }) }
    /* on the Scheduler Board each line sits in a row of its own with its grip (D593, html.ts intimesInner) */
    const row = il.parentElement?.classList.contains('itrow') ? il.parentElement : null
    if (!nv) {
      /* clearing a line's text still deletes it, as the old block did — and
         its DOM pair goes NOW, so the ✕ buttons beside it keep their true
         positions until the deferred repaint lands (interactions.ts resolves
         a ✕ by position, exactly for this window) */
      w.intimes = lines.filter((_: any, i: number) => i !== ix)
      commitText(`it:${di}.${gi}`, () => markInTimes(di, gi, lines, [...lines.keys()].filter(i => i !== ix)))
      const btn = il.nextElementSibling
      if (row) row.remove()   // the row goes with it, and the rows left are re-addressed with their lines
      else {
        if (btn && (btn as HTMLElement).matches && (btn as HTMLElement).matches('[data-itdel]')) btn.remove()
        il.remove()
      }
      readdress()
      if(feedback)feedback.textContent=reportNote(w,+gi!,+di!)
      txtCommit()
      return
    }
    /* the SECOND compare guards against a phantom edit: the DISPLAY is folded
       (intimeLineHTML shows a legacy '1200H' as '12:00H'), so merely focusing
       and leaving an untouched line reads back the folded text — different
       string, same meaning. Writing it would mint an amendment on a published
       day for a tab-through. Only a difference that survives folding BOTH
       sides is a real edit. */
    if (typed.length > 1 || (nv !== lines[ix] && nv !== intimeFold(lines[ix], css))) {
      w.intimes = lines.flatMap((v: any, i: number) => i === ix ? typed : [v])
      commitText(`it:${di}.${gi}`, () => markInTimes(di, gi, lines, [...lines.keys()].flatMap(i => i === ix ? typed.map((_, k) => k ? -1 : i) : [i])))
      txtCommit()
    }
    const want = intimeLineHTML(nv, css); if (!away && !sameInner(il, want)) il.innerHTML = want
    if (!away) delete il.dataset.typed
    /* D4318: the lines split off go in under it NOW — the repaint waits while the caret is in another box */
    if (typed.length > 1) {
      const last = row || (il.nextElementSibling?.matches('[data-itdel]') ? il.nextElementSibling : il)
      last.insertAdjacentHTML('afterend', typed.slice(1).map((x, i) => intimeBoxHTML(x, css, `${di}|${gi}`, ix + 1 + i, !!row)).join(''))
      readdress()
    }
    // Escape/no-op blur must also discard any unsaved preview diagnostic.
    if(feedback&&!away)feedback.textContent=reportNote(w,+gi!,+di!)
    return
  }
  /* the typed stores text ("bombs…") — opts.bombs lives outside the txt-key
     grammar, so it commits here exactly as the reference's focusout did */
  const bo = t.closest('[data-bombs]') as HTMLElement | null
  if (bo) {
    const [di, gi, li, ai] = bo.dataset.bombs!.split('.')
    const a = DAYS[+di!].waves[+gi!].formations[+li!].aircraft[+ai!]
    /* [ARCH-STACK] f/u#1 (F-02): read through a LOCAL — do NOT init a.opts on
       blur. Initialising it here inserted opts:{} into DAYS outside any command
       for a jet with no opts, dirtying the baseline on a plain tab-through. The
       init happens inside the command below, only when the value actually changes. */
    /* (a dash alone is the empty-field mark, as in every other box — txtSet: kept as words, it waited to go out with no line of
       the history, which reads an empty box as a dash too) */
    const o = a.opts || {}, nv = bo.textContent!.trim().replace(/^—$/, '')
    /* the WHOLE stores load either side, not just the bombs text: the chips and
       this box share one address (`st:` is per-aircraft, because the amendment
       mark is), so a log row naming only half of it would carry the same label
       as a chip toggle and contradict it. storesText is the engine's own
       rendering of that cell — see stores.ts. */
    const stWas = storesText(o), svWas = storesValue(o)
    if (nv !== (o.bombs || '')) {
      commitText(`st:${di}.${gi}.${li}.${ai}`, () => { const opts = (a.opts = a.opts || {}); opts.bombs = nv; markEdit(`st:${di}.${gi}.${li}.${ai}`, stWas, storesText(opts), { pl: 'stores', pv: [svWas, storesValue(opts)] }) })
      /* the save CONFIRM (owner, 26 Aug 26 — "no indication or feedback…
         idk if it's saved or not"): the box saves on blur with nothing
         shown, so a commit that changed the load pulses the box green.
         Class on the live node NOW for the frames before the repaint,
         registry (state/view.ts STSAVED) so the rebuilt span keeps it —
         the deferred repaint would otherwise swallow the flash. Only a
         CHANGED commit flashes: tabbing through an untouched box saved
         nothing and must not claim it did. */
      view.noteStSaved(bo.dataset.bombs!)
      bo.classList.remove('stsaved'); void bo.offsetWidth; bo.classList.add('stsaved')
      txtCommit()
    }
    heal(bo, (a.opts && a.opts.bombs) || '')
    return
  }
  /* the AREA / AREA-TIME strip under a formation — like bombs, these live
     outside the txt-key grammar and commit here, as the reference did */
  /* COMPARE AGAINST WHAT THE CELL IS SHOWING, not against the model field
     (owner, 6 Aug 26). These two are the only cells whose displayed value is
     DERIVED — area codes off the aircraft, the window off the formation's
     TO–LD — so `f.area`/`f.atime` are null while the cell already reads
     "NORTH · SOUTH" and "1240-1405". Comparing the text to '' therefore said
     "changed" for a cell nobody had touched: clicking in and straight back
     out, or tabbing through, wrote the derived value into the model as if a
     scheduler had typed it.
     That was never only cosmetic, though the dashed "edited" hint is what
     gets noticed. The write FREEZES the cell: `atimeText` prefers the stored
     value, so once it exists the strip stops following TO–LD, and moving the
     take-off leaves the airspace window silently wrong. It also puts a
     no-op change into the next amendment.
     areaText/atimeText are the same functions the builder renders with, which
     is what keeps this honest — a real edit still differs from them and still
     commits, and clearing a cell still stores '' rather than reverting. */
  const ar = t.closest('[data-area]') as HTMLElement | null
  if (ar) {
    const [di, gi, li] = ar.dataset.area!.split('.')
    const f = DAYS[+di!].waves[+gi!].formations[+li!]
    const nv = ar.textContent!.trim()
    /* areaText(f) is what the cell is SHOWING, derived or stored (see the long
       comment above), so it is also the honest "before" for the log */
    const arWas = areaText(f)
    if (nv !== arWas) { f.area = nv; commitText(`ar:${di}.${gi}.${li}`, () => markEdit(`ar:${di}.${gi}.${li}`, arWas, nv)); txtCommit() }
    heal(ar, areaText(f))
    return
  }
  const at = t.closest('[data-atime]') as HTMLElement | null
  if (at) {
    const [di, gi, li] = at.dataset.atime!.split('.')
    const f = DAYS[+di!].waves[+gi!].formations[+li!]
    const nv = at.textContent!.trim()
    const atWas = atimeText(f)
    if (nv !== atWas) { f.atime = nv; commitText(`at:${di}.${gi}.${li}`, () => markEdit(`at:${di}.${gi}.${li}`, atWas, nv)); txtCommit() }
    heal(at, atimeText(f))
  }
}

function refreshTextDestination(el: HTMLElement) {
  const d = el.dataset
  let value: any
  const key = d.txt || d.bfld
  if (key) {
    value = boxText(key)
    if (TIME_TXT.test(key)) value = fmtTxt(value)
  } else if (d.inp || d.ifld) {
    const [tail, field] = (d.inp || d.ifld)!.split('.')
    /* one man's row names him after the id (engine/keys.ts iuParts) — looked up whole, it found nothing and the box Tab
       landed in kept what it showed before the last save; and once a change cut out an input of his own, the box reads
       HIS (rowInputOf — Astra's scenario S04: his end cleared, Shift+Tab back to a start still reading 09:00) */
    const at = iuParts('iu:' + tail) || { iid: tail, person: null }
    const inp = rowInputOf(inpById(at.iid), at.person)
    if (!inp) return
    value = field === 'rmks' ? remarksTyped(inp.remarks, inp) : inpTimeText(inp, field)
  } else if (d.itline) {
    const [di, gi, ix] = d.itline.split('|').map(Number)
    const w = DAYS[di]?.waves?.[gi]
    value = w?.intimes?.[ix]
    /* only when it differs: a rewrite moves the caret, and a click's own caret must stay where he put it */
    const want = intimeLineHTML(value == null ? '' : value, callsignsOf(w))
    if (!sameInner(el, want)) el.innerHTML = want
    return
  } else {
    const address = d.bombs || d.area || d.atime
    if (!address) return
    const [di, gi, li, ai] = address.split('.').map(Number)
    const f = DAYS[di]?.waves?.[gi]?.formations?.[li]
    if (!f) return
    value = d.bombs ? f.aircraft[ai]?.opts?.bombs || '' : d.area ? areaText(f) : atimeText(f)
  }
  const text = String(value == null ? '' : value)
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) { if (el.value !== text) el.value = text }
  else heal(el, text)
}

/* EVERY ARRIVAL IN A TEXT BOX BRINGS IT UP TO DATE — BY A CLICK TOO (the Tab-route reader's second pass, 6 Oct 26; the
   first pass's lead 1, by the route the walk did not take). The Tab route refreshed the box it landed in; a click did
   not. After a take-off saved by Tab the formation's block is held for the caret, so its Area-time cell still showed
   the OLD derived window — and a click into it and away stored that as a typed override: the window frozen and
   wrong, a history line, a pending change on a published day. On focus, the box is rewritten from the model by the
   same reader the Tab route uses — only where it differs, never a write. */
const ARRIVALS = '[data-txt],[data-bfld],[data-inp],[data-ifld],[data-itline],[data-bombs],[data-area],[data-atime]'
export function routeFocusIn(e: FocusEvent) {
  ARRIVING = null
  turnedSoon()
  const t = e.target as HTMLElement
  const el = t && t.closest ? t.closest(ARRIVALS) as HTMLElement | null : null
  /* back from another window, still in the box he was typing in: his words and his caret stay as they are. Words not saved
     yet keep the squadron they were typed on, too, so that a man moved at midnight meanwhile is refused as ever */
  const back = AWAY && el === AWAY.el ? AWAY : null
  AWAY = null
  if (back && !back.saved) return
  if (el && goneWithTurn(el)) { ENTERED = null; el.blur(); return }   // whatever brought the caret there
  const same = !!back && ENTERED?.unit === UNIT
  /* the squadron whose schedule is in view as the box (or a sign-off list) takes the caret — enteredOnAnother, above */
  ENTERED = t ? { el: el ?? t, unit: UNIT, text: '' } : null
  if (!same && canEditSched() && view.CURPAGE === 'editsched' && el && !el.closest('[data-role-ui],.pv-frozen')) refreshTextDestination(el)
  if (ENTERED) ENTERED.text = String(ENTERED.el.textContent ?? '')
}

export function routeKeyDown(e: KeyboardEvent) {
  if (routeScheduleTab(e, refreshTextDestination)) return
  const t = e.target as HTMLElement
  /* an input's cells get the same two keys as every other text cell — Enter
     commits (by blurring, which runs the branch above), Escape puts the model
     value back. They are not data-txt keys, so they are restored from the
     input rather than through txtGet. */
  const ic = t && t.closest && t.closest('[data-inp]') as HTMLElement | null
  if (ic) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ic.blur() }
    else if (e.key === 'Escape') {
      const [tail, field] = ic.dataset.inp!.split('.')
      /* his row puts back what HIS input says once a change cut it out — never the shared one's (rowInputOf; the fresh
         Opus scenario designer's M2: the blur then saved the others' time onto his own) */
      const at = iuParts('iu:' + tail) || { iid: tail, person: null }
      const inp = rowInputOf(inpById(at.iid), at.person); e.preventDefault()
      if (inp) ic.textContent = field === 'rmks' ? remarksTyped(inp.remarks, inp) : inpTimeText(inp, field)
      ic.blur()
    }
    return
  }
  /* THE BOARD'S OWN BOXES GET THE SAME TWO KEYS (20 Aug 26). They were plain
     <input>s until the wrapping pass, and an <input> commits on Enter by
     itself — firing `change`, which is the board's write path. A <textarea>
     does not: Enter inserts a line break there, so without this branch the
     very change that made the boxes wrap would also have made Enter stop
     saving. Blurring commits through the same `change` the input fired, so
     the write path is untouched.
     Escape now restores too, which the board never had — a typed-but-unwanted
     value could only be undone by retyping it. `data-bfld` restores through
     `txtGet` (it is a funnel key); `data-ifld` is an INPUT's own field, which
     has no funnel key, so it is left to blur and let boardChange's own revert
     branch put the model value back. */
  const bx = t && t.closest && t.closest('[data-bfld],[data-ifld]') as HTMLElement | null
  /* AN INPUT'S OWN BOXES ON THE BOARD (`data-ifld` — its start, end and remarks) put the input back on Escape, as the
     week's `[data-inp]` cells above do (D1011's fresh read, 5): the time box kept a typed time and its blur saved it.
     Enter is left as it is — the input's own commit, and the remarks box's branch below. */
  if (bx && e.key === 'Escape' && (bx as any).dataset.ifld) {
    const [tail, field] = String((bx as any).dataset.ifld).split('.')
    const at = iuParts('iu:' + tail) || { iid: tail, person: null }
    const inp = rowInputOf(inpById(at.iid), at.person); e.preventDefault()   // his own once cut out (M3, as above)
    if (inp) (bx as any).value = field === 'rmks' ? remarksTyped(inp.remarks, inp) : inpTimeText(inp, field)
    bx.blur()
    return
  }
  if (bx && (bx as any).tagName === 'TEXTAREA') {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); bx.blur() }
    else if (e.key === 'Escape') {
      e.preventDefault()
      const k = (bx as any).dataset.bfld
      if (k) { const v = boxText(k); (bx as any).value = String(v == null ? '' : v) }
      bx.blur()
    }
    return
  }
  /* D1011 (18 Oct 26, "as recommended"): the board's TIME boxes — take-off, landing, brief, a duty's or a programme row's
     start and end — are still <input>s, which the branch above leaves to themselves, so Escape kept the typed time and the
     blur saved it. Escape puts the old time back, folded as the box shows it (fmtTxt — 08:00), and leaves; the blur then
     finds the box unchanged and saves nothing. Enter stays the input's own commit. */
  if (bx && (bx as any).tagName === 'INPUT' && e.key === 'Escape' && (bx as any).dataset.bfld && TIME_TXT.test((bx as any).dataset.bfld)) {
    e.preventDefault()
    const v = boxText((bx as any).dataset.bfld); (bx as any).value = fmtTxt(v)
    bx.blur()
    return
  }
  /* an IN-TIME line gets the same two keys (21 Aug 26, with the per-line
     rework): Enter commits by blurring into the branch above, Escape puts the
     model's line back — including a line mid-mangle on a phone keyboard. */
  const il = t && t.closest && t.closest('[data-itline]') as HTMLElement | null
  if (il) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); il.blur() }
    else if (e.key === 'Escape') {
      e.preventDefault()
      const [di, gi, ix] = il.dataset.itline!.split('|')
      const w = DAYS[+di!].waves[+gi!], v = (w.intimes || [])[+ix!]
      il.innerHTML = intimeLineHTML(v == null ? '' : v, callsignsOf(w))
      il.blur()
    }
    return
  }
  /* THE THREE FORMATION-STRIP CELLS OUTSIDE THE TXT GRAMMAR GET THE SAME TWO
     KEYS (owner, 26 Aug 26 — "there's no feedback when adding config in the
     free text", reported twice: pressing Enter in the stores box only
     inserted an invisible line break in the contenteditable span — no
     commit, no save flash, nothing. This file's own header says "Enter
     commits everywhere", and these three were the gap). Enter blurs into
     routeFocusOut's own branch, which IS the write path — and, for the
     stores box, what fires the .stsaved confirm. Escape restores what the
     cell was SHOWING: the model's bombs text, or the derived
     areaText/atimeText — the same functions the builder renders with (see
     the derived-cells comment in routeFocusOut for why the model field
     alone is the wrong restore). */
  const fx = t && t.closest && t.closest('[data-bombs],[data-area],[data-atime]') as HTMLElement | null
  if (fx) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fx.blur() }
    else if (e.key === 'Escape') {
      e.preventDefault()
      const d = (fx as any).dataset
      if (d.bombs) {
        const [di, gi, li, ai] = d.bombs.split('.')
        const a = DAYS[+di!].waves[+gi!].formations[+li!].aircraft[+ai!]
        fx.textContent = (a.opts && a.opts.bombs) || ''
      } else {
        const [di, gi, li] = (d.area || d.atime).split('.')
        const f = DAYS[+di!].waves[+gi!].formations[+li!]
        fx.textContent = d.area ? areaText(f) : atimeText(f)
      }
      fx.blur()
    }
    return
  }
  const tx = t && t.closest && t.closest('[data-txt]') as HTMLElement | null
  /* (Escape puts an armed slot down through the app's one Escape list — ui/armescape.ts, loaded above) */
  if (!tx) return
  /* Enter commits a one-line text field instead of inserting a line break;
     Escape abandons the edit and puts the model value back. Enter commits in
     the sim-notes block too — txtSet collapses the break anyway. */
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); tx.blur() }
  else if (e.key === 'Escape') {
    const v = boxText(tx.dataset.txt); e.preventDefault()
    tx.textContent = TIME_TXT.test(tx.dataset.txt!) ? fmtTxt(v) : String(v == null ? '' : v); tx.blur()
  }
}

/* the EditWeek effect asks this before swapping day markup: never repaint
   under the caret (the reference's txtCommit guard, as a predicate) */
export function editingText() {
  return !!textCaret()
}
/* the text box with the caret — or, while a click is taking it from one box to another, the box it is going to */
export function textCaret(): HTMLElement | null {
  const a = document.activeElement as any
  if (a && a.closest && (a.closest(TEXTBOX) || a.isContentEditable)) return a
  return a && a !== document.body && a !== document.documentElement ? null : arriving()
}
