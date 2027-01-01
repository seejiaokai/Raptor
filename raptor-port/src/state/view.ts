import { DAYS } from '../engine/data'
import { INPUTS, inpId, dateOrd, isSansAvail, leadOf } from '../engine/inputs'
import { onCommon } from '../engine/grouprows'
import { PEOPLE } from '../engine/people'
import { keyDay, iuParts } from '../engine/keys'
import { ridKey, ensureRowIds } from '../engine/rowids'
import { slotVal, setSlotVal, fillSlot, lastFilled, armTargetExists, sentinelSeatOK } from '../engine/slots'
import { rowKeyNow } from '../engine/rowinput'
import { popReorderedDay } from '../engine/reorder'
import { slotBar, personCount, rowTwice } from '../engine/avail'
import { validate, WARN, officialWarn, versionFaceWarn, workingWarn, clashItem } from '../engine/validate'
import { markEdit, daySnapOf, dayApproved, dayCurVer } from '../engine/publish'
import { curDraftId, reconcileIssuedMarks, isDraftVer } from '../engine/drafts'
import { isLead, isInstr, isOcu, isSpecial } from '../engine/people'
import { HOOKS, runSchedEpilogue } from '../engine/hooks'
import { hideKey } from '../engine/warnhide'
import { LINE_NOTES } from '../engine/reporting'
import { canEditSched } from './auth'
import { me } from './perms'
import { flagDrop } from './dropflag'
import { checkPageChange, type PagePass } from './guard'
import { timingOn, timingMark, now as timingNow } from '../ui/timing'

/* the repaint/gesture call sites inside these verbatim bodies route through
   the hooks — no-ops headless, mapped to the store's notify() when wired */
const toast=(...a:any[])=>HOOKS.toast(...a)
const paintArm=()=>HOOKS.paintArm()
const renderRosters=()=>HOOKS.renderRosters()
const renderScheduler=()=>HOOKS.renderScheduler()
const renderEditWeek=()=>HOOKS.renderEditWeek()
const renderSchedule=(_t?:any,_e?:any)=>HOOKS.renderSchedule()
const isPhone=()=>HOOKS.isPhone()

/* board / page state the reference keeps as globals; the two render gates in
   afterSchedMutate read them. setBoardDay carries the reference's day-tab
   rule: changing the board day disarms a slot armed on another day. */
export let SBDAY:any=null
/* THE OIL EARN MODE (owner, 21 Sep 26 — [OIL-AUTO-REMOVE] §2.1): the day index
   whose board is currently in OIL mode, or null. Board state, so it lives beside
   SBDAY and is cleared by the same close — a mode left armed on a day the
   scheduler has walked away from would keep the board read-only and keep showing
   green pucks for a day nobody is looking at. */
export let OILDAY:any=null
/* (switched ON it takes a change waiting on its OIL answer, and its bar, away — [OIL-ASK-NOTIFY]; the Opus read of the
   finished code, F5, 13 Oct 26: in this mode "the day underneath does not move" — every drop is refused, ui/drag.ts —
   and the bar's "Answer OIL" still made its swap inside it. The bar belongs to editing; it ends where editing does.) */
export function setOilDay(n:any){OILDAY=n==null?null:+n; if(OILDAY!=null){OILWAIT=null;OILBAR=null;}}
/* Monotonic board-navigation generation. A swipe settles asynchronously; the
   day value alone cannot distinguish close -> reopen on the same day (ABA).
   Every real open/close/day change advances this token so an older settle can
   never steer a newer board instance. */
export let BOARDREV=0
export let CURPAGE:any='viewsched'
/* the phone board once hid an EMPTY remarks box on a duty/sim/ground row and
   revealed one at a time behind a "+", tracked here by RMKOPEN. The owner asked
   for every remarks box to show at all times (16 Aug 26 — it rides the pucks'
   row now, so it costs no extra line), so the reveal, its "+" and RMKOPEN are
   all gone; nothing addresses a board row by key in transient view state today,
   which is why store.ts wires HOOKS.remapViewKeys to a no-op. */
/* the day the palette is looking at. The reference's #editToggle used to sit
   here as EDITON; it was removed on 9 Aug 26 (owner) — the board is reachable
   only as admin → Edit Schedule, so intent to edit is implied by being there,
   and View-only Sched already IS the read-only mode. A second mechanism for
   the same job only created states (a live board on a dead page, controls
   that looked live and did nothing) that had to be guarded one at a time. */
export let ROSDAY:any=0
export function setRosDay(n:any){ ROSDAY=n }

/* ---- INPUTS PAGE: TABLE vs CALENDAR (owner, Aug 26) -----------------------
   Which of the Inputs page's two views is up. Session view state in the
   CURPAGE family, but deliberately its OWN flag rather than a CURPAGE value:
   the calendar is a view of the same page, not a different page, so a hop to
   another page and back must land on whichever of the two the scheduler had
   open — it survives leaving/returning to Inputs within a session on purpose. */
export let INPVIEW:'table'|'cal'|'med'='cal'
export function setInpView(v:'table'|'cal'|'med'){ INPVIEW=v }
export let INPMODE:'member'|'sans'='member'
export function setInpMode(v:'member'|'sans'){ INPMODE=v }
/* The Medical view's as-of date, ISO, or null for "the notional today"
   (owner, 27 Aug 26 — "it will show all from the current view date ... u can
   click on a calendar view to view the history as per that selected date").
   Null is not a date: it means the view follows TODAY (ui/weeknav.ts, the
   one literal) until someone picks, and the Today chip returns it to null
   rather than pinning today's value — the same nothing-chosen-yet idea as
   CALMONTH above. Session view state, cleared with the rest on session
   change. */
export let MEDASOF:string|null=null
export function setMedAsOf(v:string|null){ MEDASOF=v }
/* the calendar's open month, or null. Null is not "January" — it means
   nothing has chosen a month yet, so the calendar derives one from whatever
   date window the Inputs page itself is showing the moment it first opens,
   rather than this module guessing at a default with no page to ask. Once
   set it stays exactly where the scheduler left it, the same carried-state
   idea as CARRYDAY. `m` is 1-12, calendar convention, not the 0-11 a JS Date
   uses — every reader here converts at its own edge. */
export let CALMONTH:{y:number,m:number}|null=null
export function setCalMonth(v:{y:number,m:number}|null){ CALMONTH=v }
/* Successful Inputs saves carry their actual row across a calendar-mode remount.
   This is transient feedback, never a stored input or a second writer. */
/* THE SANS CALENDAR'S HIGHLIGHT (owner D619, 7 Oct 26 — "a cyan ring around the days … it shows all the days he
   committed to"): the one SANS person picked there, or null for "No highlight". A way of LOOKING — nothing is hidden
   and no count changes — so it is view state of this sitting, saved nowhere, and gone at a sign-in or sign-out. */
export let SANSHL:string|null=null
export function setSansHl(v:string|null){ SANSHL=v }
/* A DAY THE SANS CALENDAR IS ASKED TO OPEN (owner D2338, 22 Nov 26 — his bell's line of SANS days with nothing filed, "a tap
   opening the SANS calendar"): the first of those days, spent by the calendar the moment it opens that day's window
   (ui/SansCal.tsx). View state of this sitting, as the highlight above — saved nowhere. */
export let SANSDAYASK:string|null=null
export function askSansDay(iso:string){ SANSDAYASK=/^\d{4}-\d{2}-\d{2}$/.test(iso)?iso:null }
export function clearSansDayAsk(){ SANSDAYASK=null }
export let INPREVEAL:{iid:string,iso:string,mode:'member'|'sans'}|null=null
export function clearInpReveal(){ INPREVEAL=null }
/* A PLANNING NOTE (OR A DAY TITLE) CHANGED BY UNDO OR REDO — the day it is on, for the Inputs calendar to bring an OPEN
   day window to (D672; the day-window check, 9 Oct 26 — Sol S3: with another day's window open the change was
   restored behind it). Set by the Undo landing (state/undo-wire.ts), spent by the calendar the moment it is read. */
export let PLANREVEAL:{iso:string}|null=null
export function requestPlanReveal(iso:string){ PLANREVEAL=/^\d{4}-\d{2}-\d{2}$/.test(iso)?{iso}:null }
export function clearPlanReveal(){ PLANREVEAL=null }
export function requestInpReveal(row:any){
  if(!row||!row.iid)return
  const ordinal=dateOrd(row.date,row.yr)
  if(ordinal==null)return
  const day=String(ordinal).padStart(8,'0')
  const iso=`${day.slice(0,4)}-${day.slice(4,6)}-${day.slice(6,8)}`
  const mode=isSansAvail(row.type)?'sans':'member'
  /* THE MONTH TURNS ONLY WHEN NONE OF THE INPUT IS ON THE MONTH SHOWN (owner D672 — "if it's already in view, undo/redo
     don't need to snap to view"). It used to turn to the month the input STARTS in, always: an input running 29 Jul to
     3 Aug, looked at in August, was thrown back to July by an Undo of its move (the calendar job's bug check,
     8 Oct 26). An end written before its start is the next year's (a run over New Year). */
  let end=row.endDate?dateOrd(row.endDate,row.yr):null
  if(end!=null&&end<ordinal)end=dateOrd(row.endDate,(+row.yr||+day.slice(0,4))+1)
  const at=CALMONTH,lo=at?at.y*10000+at.m*100+1:0,hi=at?at.y*10000+at.m*100+31:0
  const inView=!!at&&INPMODE===mode&&ordinal<=hi&&(end??ordinal)>=lo
  setInpMode(mode);if(!inView)setCalMonth({y:+iso.slice(0,4),m:+iso.slice(5,7)})
  INPREVEAL={iid:row.iid,iso,mode}
}
/* A MEDICAL INPUT JUST SAVED FROM THE MEDICAL TAB (owner D1300, 24 Oct 26 — "when a new input they fill in is select, it
   should also flash for a few seconds with cyan border on that input"): its card there wears the just-added mark and is
   brought into view (ui/MedicalView.tsx, which spends it). Not INPREVEAL: that one turns the Inputs and SANS calendars to
   the input's month, and from the Medical tab neither is in view (the code read of [MEDICAL-CARDS-3], finding 4). */
export let MEDREVEAL:{iid:string}|null=null
export function clearMedReveal(){ MEDREVEAL=null }
export function revealMedInput(row:any):boolean{
  if(!row||!INPUTS.includes(row))return false
  MEDREVEAL={iid:inpId(row)}
  return true
}
/** …and whether the page was asked to show it (ui/inputedit.tsx `saidSaved` — only then can its note be left unsaid) */
export function revealInput(row:any):boolean{
  if(!row||!INPUTS.includes(row))return false
  const was=INPREVEAL
  requestInpReveal({...row,iid:inpId(row)})
  return INPREVEAL!==was
}

/* ---- HISTORY MODE (owner, 11 Aug 26) --------------------------------------
   The board's History toggle. A VIEW mode, not an edit mode: it changes what
   the board tells you and never what it will let you do — a detail stays
   just as editable with it on, on both surfaces. That is the whole reason it
   is not gated on editMode() the way Sort all and + Wave are; reading who
   changed something is not editing it, so a read-only board can carry it too.

   It lives here rather than in ui/pops.ts because a BUILDER reads it:
   boardWarnHTML puts the way into the changes list at the end of the day's
   checks panel while the mode is on, and that has to be in the string —
   SchedBoard diffs each panel to decide whether to re-hang it, so anything
   added to the DOM afterwards is lost on the next unrelated repaint. ui/
   builders already read this module for CURPAGE, ARM and the selection.
   (The per-cell affordance is NOT in the string: it is one `.hist-on` class
   on the board wrap, so the cells cost no extra nodes — see
   `docs/ui-contracts.md` §History on the board.)
   Session-scoped and deliberately not persisted, like sbWide: the log it
   surfaces does not survive a reload either, so a toggle that did would come
   back up pointing at nothing. */
export let HISTMODE=false
export function setHistMode(on:any){ HISTMODE=!!on }
export function toggleHistMode(){ HISTMODE=!HISTMODE; return HISTMODE }

/* ---- THE HIGHLIGHT STRIP'S PHONE FOLD (owner, 23 Aug 26) ------------------
   Whether the Highlight chips are unfolded on the narrow surfaces — the phone
   folds them behind a highlighter-icon toggle on the view week, the edit week
   and the board's bar; desktop always shows them. Session-only view state in
   the HISTMODE family, and deliberately NOT cleared in loadWeek: the board's
   cross-week arrows call loadWeek on every crossing, and collapsing an open
   filter strip each time would fight the user mid-scrub — the fold dies with
   the session (resetSession), like every other view mode. */
export let HLOPEN=false
export function setHlOpen(v:any){ HLOPEN=!!v }
export function toggleHlOpen(){ HLOPEN=!HLOPEN }
/* WHICH highlight GROUP is expanded (owner, 24 Aug 26 — "categorise them into
   CAT … Type … Quals … these sub categories will expand when selected"). The
   three group tabs (hlchips.tsx) are always shown; picking one reveals its
   chips and collapses the others, ''=all collapsed. Same session-only view
   state as HLOPEN above, and NOT cleared on loadWeek for the same reason — the
   board's cross-week arrows would otherwise fold the strip mid-scrub. */
export let HLGROUP=''
export function setHlGroup(v:any){ HLGROUP=v||'' }
export function toggleHlGroup(g:any){ HLGROUP = HLGROUP===g ? '' : g }

/* PER-INPUT LATE DISMISSAL (owner, 21 Aug 26 — replaced the 20 Aug global
   declutter button). A scheduler taps the LATE chip on a board input row to
   drop that one mark; tapping the same chip again brings it back. The board's
   live Personal-Inputs and Unavailable rows always draw the chip on a late
   input — solid while the mark shows, a dim ghost once dropped — so the dropped
   state stays reachable; the week, the view-only programme and a read-only
   board show the amber badge only while the mark is not dropped. The Inputs
   page keeps its own — that page is the paperwork record of what came in late
   (owner, 20 Aug 26), and reads `isLateInput` straight.

   ADMIN at the write path, like every other write in this app: a member must
   not clear the mark on their own late input, or anyone's.

   SAVED ON THE INPUT, FOR EVERYONE (owner D1586, 3 Nov 26 — "everyone, so the whole squadron sees one answer"). It was
   a session-only set here, cleared on a sign-in and a week change — the agent's reading of his ask, never his words.
   Now the drop is the input's own `lateOff`, written by its own command (`inputs.lateOff`, ui/interactions.ts), so every
   scheduler and member sees the mark gone, after a reload, a sign-out and a week change, and Undo takes it back. A MARK,
   NOT A CHANGE OF THE INPUT: it stamps no change time (the LATE rule measures the input's last change, which this is
   not), it is no field the published-day comparison reads (engine/inputs.ts inpDetailKey), and it is read from the LIVE
   record by id — so the issued face's frozen copy of the input (engine/publish.ts dayInputsFrozen) drops the mark the
   moment a scheduler does, as it did when this was a set. */
export function lateShown(inp:any){
  if(!inp) return false
  const id=inp.iid
  const live=id?(INPUTS as any[]).find((r:any)=>r&&r.iid===id):null
  return !(live||inp).lateOff
}
/* the write, inside the caller's command: the live record by id gets the mark or loses it. False for a member. */
export function setLateOff(inp:any, off:boolean){
  if(!canEditSched()) return false
  const id=inpId(inp)
  const live:any=(INPUTS as any[]).find((r:any)=>r&&inpId(r)===id)||inp
  if(off) live.lateOff=true; else delete live.lateOff
  return true
}

/* ---- THE STORES FREE-TEXT BOX THAT JUST SAVED ----------------------------
   (owner, 26 Aug 26 — "there's like no indication or feedback that when I
   type in free text on config that it's accepting my input… idk if it's
   saved or not. But it's actually saved.") The box commits on leaving it,
   silently, so the commit that actually CHANGED the load pulses the box
   green for a beat (.stsaved, scheduler.css). The class cannot simply be
   added to the live node: the commit's deferred repaint rebuilds the day
   and would swallow the animation milliseconds in. So textedit.ts records
   the box's address here with a short expiry, and BOTH builders (html.ts
   week, board.ts) re-add the class while the window is open — the flash
   survives the swap, restarting imperceptibly close to zero. Session
   view-state like everything above; never persisted, self-expiring, and an
   expired key is pruned on the next read so the map cannot grow. */
export const STSAVED=new Map<string,number>()
export const STSAVED_MS=1400
export function noteStSaved(k:string){ STSAVED.set(k,Date.now()+STSAVED_MS) }
export function stSavedOn(k:string){
  const t=STSAVED.get(k); if(t==null)return false
  if(Date.now()>t){ STSAVED.delete(k); return false }
  return true
}

/* ---- THE DAY YOU ARE LOOKING AT, CARRIED ACROSS A PAGE SWITCH ------------
   (owner, 9 Aug 26.) View-only Sched and Edit Schedule are two separate
   horizontal scrollers — `#vWeek` and `#eWeek` — each holding its own
   scrollLeft, so reading Thursday on one and switching to the other used to
   drop you back on Monday. It is the same week; it should be the same day.

   Nothing in the model knows where a week is parked, so the only honest
   answer is geometry: the leftmost day box still on screen. That has to be
   read while the OUTGOING page is still laid out, and `.page` is display:none
   the moment React re-renders — so setPage below is the one moment it can be
   taken, and these two helpers live here rather than in ui/pan.ts because
   pan.ts already imports this module and the reverse would be a cycle.
   pan.ts's own palette-follow reads through weekLeftDay too, so the two
   agree on the boundary case by construction rather than by coincidence. */
export let CARRYDAY:any=null
export function setCarryDay(n:any){ CARRYDAY=n }
/* WHERE TO LAND THE SCROLL after a continuous-nav week load (owner, 22 Aug 26).
   The week is transparent to the user — they scroll a continuous run of days —
   so a load tells the week render which day to land on: 'mon' = day 0 (swiped
   FORWARD past Sunday), 'sun' = the last day (swiped BACK past Monday), or a
   day INDEX 0..6 (a calendar day-pick lands on that exact day). Consumed in the
   SAME repaint that rebuilds the week, so nothing flashes. Unlike CARRYDAY it is
   NOT cleared by loadWeek: the caller sets it just before loadWeek, and
   ViewWeek/EditWeek clear it when they land the scroll. */
export let WEEKJUMP:'mon'|'sun'|number|null=null
export function setWeekJump(v:'mon'|'sun'|number|null){ WEEKJUMP=v }
/* WHERE TO LAND A CLICK ON THE NEXT-WEEK PEEK (owner ask — desktop continuous
   week display). Clicking an inert preview day loads that week and the day
   the scheduler clicked should "become real" at the same screen position —
   so the click records which live day index will land (0..6, the SAME index
   the peek day carried) and the exact viewport x its left edge sat at, then
   loadWeek fires. The SAME alternative-landing slot as WEEKJUMP/CARRYDAY —
   never additive with either: ViewWeek/EditWeek's render effect checks
   WEEKJUMP first, PEEKLAND second, and only falls through to the ordinary
   scroll-hold/CARRYDAY branch when neither is set (interactions.ts's
   routeClick sets this and calls loadWeek directly, never setWeekJump — a
   peek click is never also a swipe/arrow cross). Consumed once, the WEEKJUMP
   pattern: the effect clears it the moment it lands the scroll. */
export let PEEKLAND:{di:number,x:number}|null=null
export function setPeekLand(v:{di:number,x:number}|null){ PEEKLAND=v }
/* The day whose LEFT edge sits nearest the view's own left edge — the exact
   inverse of scrollWeekToDay below, which parks a day's left edge there. The
   old reading named the first day with ANY sliver (>8px) still past the left
   edge, which is the day MOSTLY scrolled OFF: so the aircrew palette followed
   the day BEFORE the one the scheduler was actually looking at (owner, 22 Aug
   26 — "its thursday but the placeholders show wednesday"). Nearest-left-edge
   flips between two days at their midpoint instead, which is where a reader's
   own sense of "the leftmost day" flips too. Null, never a guess, when there is
   no DOM (the headless state tests) or no week built yet — the caller then
   leaves the destination's own scroll alone, the pre-existing behaviour. */
export function weekLeftDay(el:any):any{
  if(!el||typeof el.querySelectorAll!=='function'||typeof el.getBoundingClientRect!=='function')return null
  const ds=Array.from(el.querySelectorAll('.day[data-day]')) as any[]
  if(!ds.length)return null
  const vl=el.getBoundingClientRect().left
  let best:any=ds[0], bestD=Infinity
  for(const d of ds){
    if(typeof d.getBoundingClientRect!=='function')continue
    const dist=Math.abs(d.getBoundingClientRect().left-vl)
    if(dist<bestD){bestD=dist; best=d}
  }
  const n=+best.dataset.day
  return Number.isFinite(n)?n:null
}
/* WHERE A DAY BROUGHT TO THE FRONT RESTS, measured from the week's own left edge (his D2295, 22 Nov 26 —
   [SCHED-OPEN-20-OFF]). On a desktop the strip does not snap and a day arrow lands whole days from the strip's start
   (ui/pan.ts panDays), which leaves the front day the strip's own left padding in — 20px, clear of the left arrow's
   tab. Every other way the app brings a named day to the front used to park it ON the week's left edge instead: Edit
   Schedule, opened from View-only Sched, showed Monday hard against the window with the arrow over its blue bar, and
   the same day sat 20px further in after any arrow press. One reading for all of them, so a day has one place. A
   phone is untouched: there a day rests flush, on its snap point (.day{scroll-snap-align:start}, no scroll-padding),
   which is also where a swipe leaves it — so 0. The 820 is the stylesheet's own phone/desktop line (pan.ts reads the
   same). No layout to read (jsdom's stand-in weeks, the headless state tests) is 0 too — the old behaviour. */
export function weekFrontInset(el:any):number{
  if(!el||el.nodeType!==1||typeof window==='undefined'||!(window.innerWidth>820)||typeof getComputedStyle!=='function')return 0
  return parseFloat(getComputedStyle(el).paddingLeft)||0
}
/* the write half — put day `di` at the week's front: its left edge on a phone, the strip's margin in on a desktop
   (weekFrontInset above). Deliberately the
   mirror of weekLeftDay, so a read on one page and a write on the other land
   where they started. `+=` on the measured gap rather than an absolute
   offsetLeft: the week has padding and the day boxes are not its offset
   parent on every layout, and a relative nudge is right under both. */
export function scrollWeekToDay(el:any,di:any){
  if(!el||di==null||typeof el.querySelector!=='function')return
  const d=el.querySelector(`.day[data-day="${di}"]`)
  if(!d||typeof d.getBoundingClientRect!=='function')return
  el.scrollLeft+=d.getBoundingClientRect().left-el.getBoundingClientRect().left-weekFrontInset(el)
}
/* the PEEKLAND write half — park live day `di` at viewport x `x` (not the
   week's own left edge, which is what scrollWeekToDay always targets). Same
   `.day[data-day]` selector, so it can never resolve onto a trailing peek
   node even after the week just loaded a fresh one. Clamped to the week's
   real scroll range, since `x` was measured against the OLD week's layout a
   render ago and a narrower new day, or a resize in between, could ask for
   an x outside it. */
export function scrollWeekToLanding(el:any,di:any,x:number){
  if(!el||di==null||typeof el.querySelector!=='function')return
  const d=el.querySelector(`.day[data-day="${di}"]`)
  if(!d||typeof d.getBoundingClientRect!=='function')return
  const max=Math.max(0,el.scrollWidth-el.clientWidth)
  el.scrollLeft=Math.max(0,Math.min(max,el.scrollLeft+(d.getBoundingClientRect().left-x)))
}
export function setBoardDay(n:any){
  if(ARM&&ARM.di!==n)disarmSlot();
  /* the day-tab switch disarms a slot armed on another day (above) but used to
     leave WFOCUS pointed at the day just left — warnOnBoard() (WFOCUS.di===
     SBDAY) then goes false and highlights.ts stops lighting anything, so the
     lit pucks and selected issue row silently vanish while the app still
     holds a focus the user can neither see nor clear from the board. Clear it
     only when the board was ALREADY open (SBDAY!=null — the null->n open path
     must not touch it, or a week-set focus would drop the moment the board
     opens on some other day), the day is REALLY changing (n!==SBDAY), and the
     focus is not for the day being switched TO (WFOCUS.di!==n) — landing on
     the focused warning's own day must keep it lit. */
  if(SBDAY!=null&&n!==SBDAY&&WFOCUS&&WFOCUS.di!==n)WFOCUS=null;
  /* a board-day TRANSITION is a navigation gesture too (P2-QREV-08, extended by
     Q2R-10 to cover close/open): it must invalidate a pending day-template-apply
     confirm, or arming on Monday's board, stepping away and back — OR closing the
     board and reopening it on the SAME day — then one pick would apply the stale
     confirm. Bump on ANY real SBDAY transition (open null->day, close day->null,
     or day->day), but never on a repaint to the same day (n===SBDAY) or a
     redundant close of an already-closed board (null->null). */
  if(n!==SBDAY)NAVGEN++;
  BOARDREV++;
  /* stepping to another day leaves OIL mode: the mode belongs to ONE day (its
     button, its glowing pucks and its blanket are all that day's), and carrying
     it across would make the next day read-only with no button pressed. */
  if(n!==SBDAY)OILDAY=null;
  /* …and it drops an armed one-shot confirm ("Withdraw — confirm", "Discard N edits & load — confirm")
     like every other navigation: the page-change fix did not reach a board day step or a close and
     reopen, so a confirm armed on Saturday's board survived a step to Friday and back, and ONE tap then
     withdrew Saturday's OIL (the amendment re-test's final read, Astra #1, 24 Sep 26) */
  if(n!==SBDAY){ RESTARM=null; UNPUBARM=null }
  SBDAY=n;
}
/* The board's full close, shared by setPage (below) and ui/board.ts's
   closeScheduler — one cleanup, two call sites, not two copies of it.
   SBDAY null (setBoardDay already disarms ARM as part of that, since
   ARM.di is never null so `ARM.di!==n` is true the moment n is null) and
   the aircrew drawer parked (`ros-open`, a body class the phone board sets
   — reviewer found it survives a page change otherwise, so a scheduler
   landing back on Edit Schedule at phone width found the drawer already
   out). state/ has no business importing ui/board.ts (the layering CLAUDE.md
   describes — state is read by the engine and by ui, never the reverse),
   so this lives here instead and board.ts's closeScheduler calls it.
   HOOKS.closeBoardDialogs() (reviewer-found follow-up, 9 Aug 26): the
   board's own CX-with-a-reason box and Sort all's confirm dialog are
   module state in ui/board.ts (CXT/SORTALL), and neither was cleared by
   this close — a page change with one of those open left it painting over
   the next page, with cxCommit carrying no guard of its own to stop a
   confirm from writing to the live model underneath. Same doorway-out
   pattern as every other engine/state -> app callback (HOOKS.editMode,
   HOOKS.renderScheduler, …), because a circular import straight to
   ui/board.ts is exactly the layering violation this function's own
   SBDAY/ros-open comment above already declined. */
export function closeBoardState(){
  /* THE BOARD'S DAY COMES BACK OUT WITH YOU (owner, 10 Aug 26). Tab through
     to Thursday on the board, close it, and the week underneath was still
     parked wherever you left it — so the day you had just been editing was
     off screen. CARRYDAY is exactly the mechanism the View-only <-> Edit hop
     already uses (owner, 9 Aug 26): the destination week reads it on its next
     paint and clears it, so nothing new is needed and the two paths cannot
     drift. Read BEFORE setBoardDay(null), which is what clears SBDAY.
     Only when the board really had a day — closeBoardState also runs on
     logout and on leaving the page, where SBDAY is already null and writing
     CARRYDAY would scroll the next week somewhere nobody asked for. */
  if(SBDAY!=null)CARRYDAY=SBDAY;
  setBoardDay(null);
  if(typeof document!=='undefined')document.body.classList.remove('ros-open');
  HOOKS.closeBoardDialogs();
}
/* THE "SET DEFAULT ORDER?" SNACKBAR OFFER (owner, 29 Aug 26 pt.3 — the in-place
   drag that replaced the Arrange sheet). Holds the DAY INDEX a section drag just
   re-ordered; the snackbar (ui/SecDefaultSnackbar.tsx) reads that day's current
   secOrder as the house default when accepted. null = no offer. It lives HERE,
   with the other session-view flags, RATHER THAN in ui/pops.ts (which re-exports
   it) SO THAT the context-reset paths can clear it: an offer keyed by day index
   must not outlive its week/session/page, or "Set as default" would save the
   wrong week's day, or a member logging in inside the 7s window could promote a
   house default (both real before 31 Aug 26). Cleared in setPage (below),
   loadWeek and resetSession (store.ts). secDefSeq bumps on every raise so the
   snackbar's auto-dismiss timer restarts even when the SAME day is dragged
   twice. */
export let SECDEFOFFER: number | null = null
let secDefSeq = 0
export function setSecDefOffer(v: number | null){ SECDEFOFFER = v; if(v!=null) secDefSeq++ }

/* ---- [OIL-ASK-NOTIFY] THE CHANGE THAT WAITS ON ITS OIL ANSWER, AND THE BAR THAT SAYS IT WAS NOT MADE (owner D783, 12 Oct
   26 — "Yes to all": a swap or an add that raises the OIL question is NOT MADE until the question is answered — nothing
   moves; not answered, both pucks flash and a bar stays until tapped; the plan
   docs/superpowers/plans/2026-10-12-oil-ask-notify-plan.md §3.1, §5a). A door that would have to ask (ui/reqdoor.ts, the
   Unavailable row's drag and the Inputs calendar's date drag in ui/inputedit.tsx / ui/caldrag.ts) writes NOTHING and
   leaves the change here; ui/OilWaitSheet.tsx puts the question; ui/oilwait.ts answers it or leaves it.
   HERE, beside SECDEFOFFER and for its reason: both name rows of the week on screen, so a week, a page or a sign-in
   that changes under them must take them away — and state/ cannot reach into ui/. They name rows by their IDS, never
   their places (the page behind the bar works — D641 — so a row may have moved or gone before "Answer OIL").
     kind    which words: swap / add / move / back (a put-back, D793) / file (a filing under Unavailable, D804) —
             ui/oilwait.ts WAIT_WORDS;
     lead    the sheet's own first line — "Swapping Tally and Ranger";
     gate    the question itself, as its sheet words it (ui/inputedit.tsx oilGate's 'ask');
     asked   THE QUESTION AS IT WAS PUT, and
     gateNow the door's gate asked again of the records as they stand (null: gone): the answer is written only to this same
             question (ui/oilkey.ts; 23 Dec 26 — his D762, D783). Each door had its own hand list of what may not have
             changed, and none had the answers, so a waiting move wrote over an answer an Undo had put back. BOTH REQUIRED: a
             new door cannot leave the check out;
     redo    the door's own call WITH the answer: the change and the answer in ONE command; 'done' | 'refused' | 'none'
             ('none' — the row is no longer what it was);
     ask     the door asked afresh, with no answer — "Answer OIL" on the bar;
     places  what flashes when it is not answered (row-id keys; `sel:` + a selector for a place that is not a seat);
     pre/post the CALLER's own ending for the gesture, run round the write when the answer comes — the landing flash,
             the "already busy" note, the arm put down (the drag, the armed tap); `landed` is where he stands then. */
export type OilWaitKind = 'swap' | 'add' | 'move' | 'back' | 'file' | 'uncx' | 'uninfo'
/** an OIL question as its gate puts it (ui/inputedit.tsx oilGate), as far as asking whether it is still the same one needs;
 *  a gate that asks nothing carries its `kind` alone */
export interface OilAsked {
  kind: string
  type?: string
  ids?: readonly string[]
  plan?: readonly { iso: string; amt: number }[]
  prev?: Readonly<Record<string, number>>
  total?: number
}
export interface OilWait {
  kind: OilWaitKind
  lead: string
  asked: OilAsked
  gateNow: () => OilAsked | null
  gate: { who: string; typeLabel: string; plan: { iso: string; amt: 0.5 | 1 }[]; prev: Record<string, number> }
  redo: (oil: Record<string, number>) => string
  ask: () => string
  places: string[]
  pre?: () => any
  post?: (pre: any, landed: string | null) => void
  landed?: string | null
}
export let OILWAIT: OilWait | null = null
export function setOilWait(w: OilWait | null){ OILWAIT = w }
export let OILBAR: { text: string; wait: OilWait } | null = null
export function setOilBar(b: { text: string; wait: OilWait } | null){ OILBAR = b }

/* ---- [ALL-AVAIL-WINDOW] — the counter's window (owner, D38–D41) -----------
   HELD HERE, not in ui/pops (which re-exports it), so the page, week and
   session resets below can close it (D66) without state reaching into ui.
   A THIRD KIND OF TRANSIENT SURFACE, and the app's first. Not a Sheet (scrim,
   Escape, blocks everything) and not an inline popup (dismisses on an outside
   click — the 4 Sep 26 standing rule). It stays open while the scheduler
   SCROLLS AND EDITS the schedule behind it, and it is movable and resizable.
   Its contract is in docs/ui-contracts.md, which states in writing that the
   outside-click rule does NOT apply to it — or a later session will "fix" it.

   `ver` is the version the counter chip was drawn in (Codex OSE-R2-05). Empty
   means the chip came from the working copy. It is carried rather than re-read
   because the snapshot is installed only while the page is built: reading the
   live day when the window opens would list whoever is free NOW under a number
   frozen when the day went out, which is the one thing D44 forbids. */
export type AvailWin = {
  di: number
  item: string
  ver: string
  /* the chip was drawn on the view page's ISSUED FACE, which wears its
     OFFICIAL flags — so the window replays that world, not a bare preview's
     (Fable S3; html.ts withChipWorld). Absent = not the issued face. */
  ofw?: boolean
  /* the event's own words for the title bar, captured at open: the window
     outlives the row that opened it (he can edit the schedule behind it), and
     re-deriving the name from a row he has since renamed would retitle the
     window under him. */
  name: string
  when: string
  /* 'who' = who is available, always offered. 'oil' = who earns, which EXISTS
     ONLY while OIL Earn is on (the mode rule, confirmed 22 Sep 26). */
  tab: 'who' | 'oil'
}
/* [ACCOUNTS-NEW-PERSON] — OPENING ADMIN → USERS FROM ELSEWHERE (the bell's tap, D216; Quals'
   "+ Add person", D217). A one-shot intent with ONE consumer, the Admin page (Fable F2,
   Astra 4): it selects Users (on a phone, opens it), hands `newPerson` on to the Users panel
   as a prop, and clears this. The `seq` makes a second press a NEW intent, so it works when
   the Admin page is already on screen (on Squadron config, say) and when Quals' button is
   pressed twice. Cleared by a sign-in or sign-out (VIEW_RESET) — never inherited. */
/* THE "HE'S BACK" PROMPT ([POST-OUT-OUTCOMES], owner D284, 26 Sep 26 — "Just maintain it, but a prompt to update it"):
   a man back from overseas returns as he was, quals and CAT kept, and when the admin RESTORES him or ENABLES his account
   the Quals page asks him to check them, with a way straight to his row. It changes nothing. The men waiting to be
   checked, newest first, once each; a session list (VIEW_RESET 'session'). */
export let BACKPROMPT: string[] = []
export function markBack(pid: string) { if (pid && !BACKPROMPT.includes(pid)) BACKPROMPT = [pid, ...BACKPROMPT] }
export function clearBack(pid: string) { BACKPROMPT = BACKPROMPT.filter(x => x !== pid) }
/* [ONE-DOOR] (D305): the Quals row a page change should open on and outline — the man's own "Check my quals" (his
   welcome note, ui/WelcomeBack.tsx). Quals reads it once and clears it. Session state. */
export let QUALSFOCUS: string | null = null
export function focusQualsRow(pid: string | null) { QUALSFOCUS = pid }
/* `person` — a man whose row should be brought into view and ringed (a bell's posting line, [POSTOUT-RUN-NOTICE]) */
/* `cat` — another Admin panel than Users to open (the Squadrons panel, where an Undo of "+ New squadron" shows — the fix
   read's A3, D672) */
/* `open` — that man's row opened as well as ringed, the Filter's ticks and the search let go so neither hides it ("Edit
   on 142 →", S2's step U3 — his D2652 N5; the brief's decisions 6 and 12) */
/* `whole` — Users opened whole and at its top: its search, its ticks and the search's presses on the groups let go, the page
   scrolled to its top ("Make an admin on 150 →", his D4720). Every other way in leaves it false and keeps what it keeps */
export let ADMINOPEN: { seq: number; newPerson: boolean; person?: string; open?: true; whole?: true; cat?: 'squadrons' } | null = null
let adminOpenSeq = 0
export function requestAdminUsers(newPerson: boolean, person?: string) { ADMINOPEN = { seq: ++adminOpenSeq, newPerson: !!newPerson, ...(person ? { person } : {}) } }
/* (…and that man's row opened too: set on the intent just asked, never a new one — ui/adminopen.ts) */
export function requestAdminRowOpen() { if (ADMINOPEN && ADMINOPEN.person) ADMINOPEN = { ...ADMINOPEN, open: true } }
/* (…and Users opened whole: the same way, on the intent just asked) */
export function requestAdminWhole() { if (ADMINOPEN) ADMINOPEN = { ...ADMINOPEN, whole: true } }
export function requestAdminSquadrons() { ADMINOPEN = { seq: ++adminOpenSeq, newPerson: false, cat: 'squadrons' } }
export function clearAdminOpen() { ADMINOPEN = null }
export let AVAILWIN: AvailWin | null = null
/* EVERY OPEN AND EVERY CLOSE GOES THROUGH HERE, so this is where a window
   starts clean: its footer sentence and its position are reset with it. Both
   used to outlive the window (Fable S11): the footer lived in the component,
   which is never unmounted, and the position was reset by each caller that
   remembered to. Open A, tap a man, close, open B — and B's footer still spoke
   about a man who is not behind B. Found for real on 23 Sep 26, when this
   file's own tests leaked one window's sentence into the next. */
export function setAvailWin(v: AvailWin | null) { AVAILWIN = v; AVAILWIN_FOOT = ''; AVAILWIN_FOOTID = ''; AVAILWIN_BOX = null }
/* a tab change is a new list, so it starts with the tab's own hint */
export function setAvailTab(t: 'who' | 'oil') { if (AVAILWIN) AVAILWIN = { ...AVAILWIN, tab: t }; AVAILWIN_FOOT = ''; AVAILWIN_FOOTID = '' }
/* THE SENTENCE UNDER THE LIST after a tap — "X — why", or what a switch did.
   Empty = the tab's own hint. Kept beside the window it belongs to, never in
   the component, for the reason above.
   `AVAILWIN_FOOTID` — WHO the sentence is about, when it is "X — why" ([DB-READINESS] phase 7 walk, walker B's F1): the
   window outlives edits made behind it, so the sentence kept from the tap went stale — the list said "no flag" over a
   foot still naming one. With the man kept, the window says what is true of him NOW at every draw (AvailWindow.tsx). A
   sentence about what a switch DID carries no id and stays as said. */
export let AVAILWIN_FOOT = ''
export let AVAILWIN_FOOTID = ''
export function setAvailFoot(s: string, id = '') { AVAILWIN_FOOT = s; AVAILWIN_FOOTID = id }

/* WHERE THE WINDOW SITS, kept OUTSIDE React on purpose. He edits the schedule
   behind it, so every keystroke notifies and re-renders; position held in
   component state would be thrown away on the first one. A drag writes the
   element's style directly at pointer speed and commits here on release, so
   dragging never re-renders the app either. null = where the STYLESHEET puts
   it (Fable S8): the corner on a desktop, the full-width bottom panel on a
   phone. D40's numbers — it OPENS SKINNY at 212px (two 74px pucks, their gap
   and ~16px of slack per column) with 186 as the floor, below which a puck
   clips — live in scheduler.css `.availwin`, and ONLY there: they used to be
   pinned inline from here as well, and an inline size beats the phone rule. */
/* `phone`: which LAYOUT the box was made in (Astra 3). A desktop box never
   applies on a phone, where the stylesheet owns the panel's size, and a phone
   box never applies on a desktop — each layout keeps its own, so a trip
   through the other one gives it back. */
/* `moved` — he dragged it there by its bar; a box with only a size of his (resized, never moved) is placed by the app (D1523) */
export type AvailBox = { x: number, y: number, w: number, h: number, phone?: boolean, moved?: boolean }
export let AVAILWIN_BOX: AvailBox | null = null
export function setAvailWinBox(b: AvailBox | null) { AVAILWIN_BOX = b }

/* ---- THE ONE CHANGES WINDOW ([DRAFT-PENDING], 28 Sep 26 — the owner's D167, D168, D170) -------------------------
   Where it is and what it shows, kept OUTSIDE React for the ALL AVAIL window's reason: he edits the schedule behind it,
   so every keystroke re-renders, and component state would lose the window's place. `day` — the calendar day the
   window shows, or 'week'; `tab` — All changes / To go out (a published day's next ALn); `group` — Item or
   Who (Item first and the default — [CHG-BY-ITEM], D340, D345; it replaced Where); `bar` — on a phone, the panel shrunk
   to the slim bar at the bottom, by Hide ([HIST-PHONE-HIDE], D339, D345) or after a tap took the schedule to a change
   (D167 (2)).
   HISTORY MODE IS THE WINDOW OPEN (D116, D168 — one History mode, its list this window): opening it turns the bubbles
   on on the board AND the edit week; closing it turns them off. It closes on a page change, a week change and a
   sign-in or sign-out (VIEW_RESET below) — never on a tap outside it (the ALL AVAIL window's rule, D38). */
/* `view` — "Affects schedule" or "Everything" on All changes (D4204, D4293), only once he has chosen: until then the page
   he is on decides (ui/ChangesWindow.tsx), and it goes with the window, so a reopened one starts on the page's own again */
export type ChgWin = { day: string; tab: 'all' | 'out'; group: 'item' | 'who'; view?: 'sched' | 'every'; bar?: boolean }   // Item / Who — [CHG-BY-ITEM], D345
export let CHGWIN: ChgWin | null = null
export let CHGWIN_BOX: AvailBox | null = null
/* the groups he folded or unfolded by hand (by the group's key). Every Item and Who group starts OPEN (D345 — "every
   group open by default", the later word over D167 (4)'s "a group with something new opens, the rest start folded");
   this holds only his own folds, until the window closes */
export const CHGFOLD = new Map<string, boolean>()
export function setChgWin(v: ChgWin | null) {
  if (!v) { CHGWIN_BOX = null; CHGFOLD.clear() }
  CHGWIN = v
  setHistMode(!!v)
}
export function setChgWinBox(b: AvailBox | null) { CHGWIN_BOX = b }
export function secDefOfferSeq(){ return secDefSeq }
/* the two pages that ARE a week, and the scroller each one owns */
export const WEEK_EL:any={viewsched:'vWeek',editsched:'eWeek'}
/* A MONOTONIC NAVIGATION TOKEN (P2-REV2-07). The day-template apply confirm
   (board.ts DAYTPL_ARM) is content-scoped, so an intervening edit or draft
   switch re-arms it — but a navigate-away-and-back with UNCHANGED content
   yields the identical arm key, so a stale arm silently applied on one pick.
   Folding this token into the arm key makes any navigation gesture — a week
   swap (loadWeek), a page change (setPage), a session/role change
   (resetSession, or the admin's member-view switch switchRoleView — the old toggleRole's successor, D292) — bump it, so the recomputed key can never match an
   arm raised before the gesture. Read-only to everyone but bumpNav(). */
let NAVGEN=0
export function bumpNav(){ NAVGEN++ }
export function navGen(){ return NAVGEN }
/* `pass` — what the page change carries (G1-3, its brief's F10; state/guard.ts PagePass): his answer to "Discard what you
   typed?", the mark of a road with no card yet, or the app's own move named. Told to the test set-ups' checker on a real
   change, before anything closes — the one place every page change passes, so a press that changed the page by another
   road than the store's door, carrying none, fails its test where a counted form a page change loses is open. In the app
   the call does nothing. */
export function setPage(p:any, pass:PagePass={}){
  if(p!==CURPAGE)checkPageChange(String(CURPAGE),String(p),pass);
  if(p!==CURPAGE)NAVGEN++;   // a real page change invalidates a pending template-apply confirm
  /* the ?timing readout's mark (D2481): the moment a page is asked for — nothing at all without the switch */
  if(p!==CURPAGE && timingOn())timingMark({kind:'page',page:p,t:timingNow()});
  /* a page navigation dismisses the transient "set default?" offer — it belongs
     to the drag that raised it on the page being left (31 Aug 26 bug pass). */
  SECDEFOFFER=null;
  /* …and the change waiting on its OIL answer, and its bar: they belong to the page being left ([OIL-ASK-NOTIFY]) */
  if(p!==CURPAGE){ OILWAIT=null; OILBAR=null; }
  /* A page change closes any body-level popup (owner, 8 Aug 26 — the stores
     box used to ride along to View-only Sched, floating over a page with no C
     button on it). These popups live outside the React tree, so no component
     unmount will ever take them down — and the stores box holds a document
     click listener only it knows how to unhook (its _offClick — see
     interactions.ts's openStoresMenu), so removal MUST go through that or it
     leaks. Same-page set: nothing to do, and resetSession's setPage on a
     login that lands where it already was must not reach into the DOM. The
     typeof guard: resetSession routes every login/logout through here, and
     the headless state tests run with no document at all. */
  /* THE COUNTER'S WINDOW CLOSES ON A PAGE CHANGE (owner D66, 23 Sep 26 —
     "close it"). It is a schedule tool; floating it over the Leave War grid, the
     Tracker or the Inputs page is clutter (Fable S13). The switch between Edit
     Schedule and View-only Sched is a page change too, and closes it for its own
     reason: the two pages show different versions of the day, so a window opened
     on one would list the wrong crowd on the other (D44). The week and session
     halves are in VIEW_RESET below. */
  if(p!==CURPAGE)setAvailWin(null);
  /* …and every window registered for a page change (VIEW_RESET 'page' — the Traffic window) */
  if(p!==CURPAGE)resetViewState('page');
  /* …and the changes window, for the same reason ([DRAFT-PENDING]) — Edit Schedule and View-only Sched show different
     copies of a day, so a list opened on one would jump to the wrong copy on the other */
  if(p!==CURPAGE&&CHGWIN)setChgWin(null);
  /* THE ONE-SHOT CONFIRMS CLEAR ON ANY NAVIGATION (their own doctrine, RESTARM / UNPUBARM
     below): a page change — and so the admin's View-as-member flip, which changes page —
     drops an armed "Discard N edits & load" and an armed "Withdraw — confirm", so coming
     back asks again instead of withdrawing OIL on one tap ([HUMAN-RETEST] walk S13, Fable
     5-8, Astra rank 33, 24 Sep 26). A stay on the same page keeps them. */
  if(p!==CURPAGE){ RESTARM=null; UNPUBARM=null }
  if(p!==CURPAGE&&typeof document!=='undefined')document.querySelectorAll('.stmenu, .wavemenu').forEach(x=>{
    const off=(x as any)._offClick;
    if(off)document.removeEventListener('click',off);
    x.remove();
  });
  /* CLOSE THE BOARD OUTRIGHT the moment the page stops being Edit Schedule —
     found live by a reviewer (9 Aug 26): SchedBoard.tsx's render gate
     (CURPAGE==='editsched') hides the PAINT, but this codebase deliberately
     left SBDAY itself untouched so a return to Edit Schedule would resume
     the board — and Shell.tsx's context-menu clear-a-seat handler USED TO
     carry `HOOKS.editMode() || SBDAY != null`, an escape hatch that existed
     ONLY because the board used to legitimately paint over whatever page
     you were on and so was assumed safe to trust on its own. Once the
     render stopped painting it but SBDAY kept living, that assumption
     broke: on View-only Sched with a board left open, editMode() read
     false (wrong page) but the escape hatch still read SBDAY!=null as
     "trust it anyway" — so a real right-click on a WEEK puck (not the
     board's own, the one now VISIBLE underneath) cleared it. Both halves
     were fixed: the escape hatch is gone from Shell.tsx, and this clears
     SBDAY. Scoped to leaving 'editsched' specifically — landing ON it
     needs no clear, since nothing can have survived the last exit — and
     p!==CURPAGE is already computed above for the popup cleanup, so this
     reuses it rather than a second comparison. */
  const closedBoard=p!==CURPAGE&&p!=='editsched'&&SBDAY!=null;
  if(closedBoard)closeBoardState();
  /* A 'd:' PLAN PREVIEW IS VIEW-PAGE-ONLY (owner, 15 Sep 26 — the redesign; Fable
     #3). The edit surfaces switch plans instantly and never preview one, so a
     'd:' preview set on View-only Sched must not carry onto Edit Schedule, where
     it would render a stale frozen "Switch to this plan" bar. Clear only the 'd:'
     entries on entering the edit page; issued (ORIG/ALn) previews are the edit
     page's own and stay. */
  if(p==='editsched'&&p!==CURPAGE)for(const [di,ver] of [...DPREV])if(typeof ver==='string'&&ver.slice(0,2)==='d:')DPREV.delete(+di);
  /* CARRY THE DAY (owner, 9 Aug 26). Read the outgoing week's leftmost day
     while it is still on screen — one line later CURPAGE moves, React swaps
     which .page carries `on`, and display:none takes its layout away. The
     destination week picks CARRYDAY up on its next paint and clears it.
     Captured on leaving EITHER week page, not only on a straight view<->edit
     hop, so a detour through Inputs still lands you back on your day.
     NOT when the line above just closed the board: closeBoardState wrote the
     BOARD's day into CARRYDAY, and the board is the surface the user was
     actually looking at — reading the week parked underneath it would
     overwrite the carry with wherever that week happened to be left
     (audit, 12 Aug 26; ui-contracts — "a board close is just another
     producer"). */
  if(!closedBoard&&p!==CURPAGE&&typeof document!=='undefined'&&WEEK_EL[CURPAGE])
    CARRYDAY=weekLeftDay(document.getElementById(WEEK_EL[CURPAGE]));
  CURPAGE=p;
}
/* ARM put-down for history.ts (ESM cannot reassign across modules) */
export function armDrop(){ ARM=null }
export function setWarnFocus(w:any){ WFOCUS=w }
/* THE DAYS A MAN IS FLAGGED ON, in the displayed world — one body for the puck's tap (selectPerson) and for the ✕ / ↺ on a
   warning while he is focused (toggleWarnOff: the days are otherwise only worked out at the tap, and "also flagged on
   Thu" stood on after his only Thursday warning was hidden — Astra's scenario design, 1 Oct 26).
   A day counts when a SHOWN warning names him, or a shown next-day mark is on him: a hidden warning flags no puck, so
   his clean puck must not open that day as "flagged" (D469) — its struck line is still in the day's own list. */
function personFlagDays(id:any):number[]{
  const days:number[]=[];
  for(let di=0;di<7;di++){
    const g=displayedByDay(di);
    const tr=displayedBundle(di).trace;
    // eslint-disable-next-line react-doctor/js-set-map-lookups -- each warning's own list of the men it names, searched once for one man
    const hasWarn=!!(g&&g.warns&&g.warns.some((w:any)=>!w.off&&(w.who||[]).includes(id)));
    if(hasWarn||(tr&&tr[di]&&tr[di][id]))days.push(di);
  }
  return days;
}
/* the model half of a puck click — the reference's handler body verbatim
   (2527-2549), with pk.closest('.week') passed in as inWeek. */
export function selectPerson(id:any,inWeek?:any){
  /* Clicking a puck lights up EVERY copy of that person (owner, Aug 26): you
     want to see everywhere that name is planted, so selection is name-scoped.
     A second click on the same person clears. */
  const off=(SELID===id);
  if(off){ selRestore(); }
  else {
    selKeep();
    SELID=id;
    WFOCUS=null; DWOPEN.clear(); PFOCUS=null;
    if(inWeek){
      if(!WARN.byDay.length)validate();
      /* light his warning days in the DISPLAYED world, per day (Item 3 / R3-004): on the
         view page a published-only breach lands on the OFFICIAL bundle, so reading WORKING
         (personWarnDays/traceOf) left that puck's click a dead end. Resolve each day through
         displayedByDay + the matching-world trace — the SAME dayDisplaysOfficial mirror the
         render and the warning-list click use, so the puck, its ring and its box agree. This
         lives in view.ts on purpose: personWarnDays is engine-side (avail.ts) and cannot read
         the view's world without a cycle. Off the view page every day resolves WORKING, so the
         behaviour is unchanged there (and a cross-day TRACE with no warning still counts, the
         forward-Monday-bust case, 23 Aug 26). */
      const days=personFlagDays(id);
      if(days.length){ PFOCUS={id,days}; days.forEach((di:any)=>DWOPEN.add(di)); }
    }
    SELSEEN=personCount(id);
  }
}
/* a warning focus owns the highlight, so drop the other selections — the
   reference also blanks the chip classes and search fields here; in React
   both derive from HLSET/SEARCH, so clearing the state IS clearing the UI */
export function clearOtherHL(){
  selClear(); HLSET.clear(); SEARCH='';
}
export function setSearch(v:any){ SEARCH=String(v==null?'':v).trim() }
/* day strip → expand / collapse in place (reference 3992-3994, verbatim) */
export function toggleDayWarn(di:any){
  di=+di;
  /* the focus a "Breaks <next day>" line set is on the NEXT day's warning (WFOCUS.di) from THIS day's list (panDi) — closing
     the list it was set from lets it go too, or the crew stayed lit and the page dimmed ([TRACE-FOCUS-STAYS], 18 Oct 26).
     `listDi` is that list's day for every such line, the run-of-days one too, which has no pan (the batch's check,
     19 Oct 26 — ui/interactions.ts) */
  if(DWOPEN.has(di)){DWOPEN.delete(di); if(WFOCUS&&(WFOCUS.di===di||WFOCUS.panDi===di||WFOCUS.listDi===di))WFOCUS=null;}
  else {DWOPEN.add(di); WFOCUS=null; clearOtherHL();}
}
/* WHICH warning bundle a day is currently DISPLAYING (published-schedule flagging,
   §5.4/§14.4). The click/focus path must read the SAME bundle the day's rendered
   list came from, or a tap on a published-only warning would resolve against the
   working copy and open the wrong thing (or nothing). The view page's published,
   non-VWORK, non-preview day shows the OFFICIAL flags (dayIssuedHTML, phase 2);
   every other surface — the edit page, a VWORK'd "Working draft" day — shows
   WORKING. A stale/foreign index then simply resolves to nothing (a defined no-op),
   never a throw (§14.4). */
export function displayedByDay(di:any){
  di=+di
  /* mirror viewDayHTML's render selection EXACTLY (Codex CRPF-009; extended for
     [CRP-FLAG] Item 2, Codex CRP-I2-001). The view page renders OFFICIAL flags for an
     approved day (unless VWORK'd) AND for a LIVE DRAFT day (withOfficialWarn) — only a
     VWORK'd approved day or an active draft PREVIEW ('d:<id>' in DPREV whose snapshot
     resolves) render WORKING. A clicked/focused warning MUST resolve against the same
     world, or an official-only warning's severity-sorted index would land on an unrelated
     WORKING warning at that index (the missing-index guard cannot catch a collision).
     An edit-page 'd:' preview is ignored for APPROVED days, so draftPreview gates on
     !dayApproved; VWORK never holds a draft, so it only bites the approved case. */
  return displayedBundle(di).byDay[di]
}
/* the warning bundle day di is drawn from: a look at one of its PUBLISHED versions (DPREV, not a plan) shows that
   version's warnings (owner, D187 — validate.ts versionFaceWarn), so its taps and highlights resolve there; else the
   page's own world, as before */
export function displayedBundle(di:any){
  const ver=DPREV.get(+di)
  if(CURPAGE==='editsched'&&ver!=null&&!isDraftVer(ver)){ const f=versionFaceWarn(di,ver); if(f)return f; }
  /* the working bundle by name, not WARN: while a face or a look is being drawn WARN is swapped for the render, and the
     answer must be the one a tap will read after it */
  return dayDisplaysOfficial(di)?officialWarn():workingWarn()
}
/* is day di drawn as a look at a published version that wears its warnings (D187)? — only on Edit Schedule and the
   board, where the look is painted (the view page draws its own issued face and ignores an edit-page look) */
export function lookWearsFlags(di:any){
  const ver=DPREV.get(+di)
  return CURPAGE==='editsched'&&ver!=null&&!isDraftVer(ver)&&!!versionFaceWarn(di,ver)
}
/* Does the VIEW page render THIS day's flags from the OFFICIAL world? The single
   source of truth for "which world day di is showing", so displayedByDay (the click/
   focus/highlight accessor) and the day-details modal (Codex CRP-I2-002) can never
   drift from viewDayHTML's own render selection. Official for an approved day (unless
   VWORK'd) AND for a live DRAFT day; WORKING for a VWORK'd approved day or an active
   draft preview, and everywhere off the view page. */
export function dayDisplaysOfficial(di:any){
  di=+di
  if(CURPAGE!=='viewsched')return false
  /* mirror viewDayHTML branch-for-branch (Codex CRP-I2-R2-001): VWORK is an
     APPROVED-day affordance only — viewDayHTML checks it solely on the approved
     branch, and a DRAFT day renders OFFICIAL regardless of VWORK (a stale VWORK
     entry can outlive an undo past publication onto a now-draft day). So gate VWORK
     inside the approved branch; a live draft is official unless an active 'd:' preview. */
  if(dayApproved(di))return !VWORK.has(di)
  const ver=DPREV.get(di)
  return !(isDraftVer(ver)&&!!daySnapOf(di,ver))
}
/* one warning → focus + snap (reference 3997-4003, verbatim) */
export function focusWarn(di:any,ix:any){
  di=+di; ix=+ix;
  const g=displayedByDay(di), w=g&&g.warns&&g.warns[ix]; if(!w)return;
  const f=shownFocus(); if(f&&f.di===di&&f.ix===ix)WFOCUS=null;
  /* keep PFOCUS across clearOtherHL: picking one of a person's warnings must
     not widen their box back out to the whole day's list */
  else {const keep=PFOCUS, keepSel=keep?SELID:null; clearOtherHL(); PFOCUS=keep; SELID=keepSel;
        /* code/prevDi/leaveBy ride along so the week can trace a crew-rest
           breach back to the day that caused it without re-deriving anything
           the engine already worked out (validate.ts attaches them). */
        WFOCUS={di,ix,ids:(w.who||[]).slice(),sev:w.sev,key:w.key,code:w.code,prevDi:w.prevDi,leaveBy:w.leaveBy};}
}
/* step back one level: drop the warning focus but stay on the person */
export function clearWarnFocus(){ WFOCUS=null }
/* pill buttons: expand every day carrying that severity (reference 3901-3908) */
export function openWarns(sev:any){
  validate();
  DWOPEN.clear(); WFOCUS=null; PFOCUS=null;
  WARN.byDay.forEach((g:any)=>{if(g&&g.warns&&g.warns.length&&(!sev||g.warns.some((w:any)=>w.sev===sev)))DWOPEN.add(g.di);});
  clearOtherHL();
  if(!DWOPEN.size){toast(sev==='hard'?'No warnings this week ✓':'Nothing flagged this week ✓');}
}
export function esc(s:any){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
  .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
/* A WARNING'S WORDS, ESCAPED, ITS TIME RANGES KEPT WHOLE ([WARN-WORDS-STANDALONE], the proposal's §3b: at phone width
   "BRIEFING 12:40–" / "13:00" broke after the dash). Every place that draws a warning's own sentence — the issues list,
   the previous day's crew-rest row, the board's list, the ALL AVAIL window's reason — prints it through here, so a
   "12:40–13:00" never splits across two lines. Escaping first, so the span is the only markup in it. */
export function escMsg(s:any){return esc(s).replace(/\d\d:\d\d–\d\d:\d\d/g,(m:string)=>`<span class="tr-nw">${m}</span>`);}
export let SELID:any=null;                 // clicked person (blue) — every puck of that name lights
/* What was on screen before the current selection, so a second click on the
   same puck reverses the first rather than clearing everything. */
export let SELPREV:any=null;
/* How many places that person occupied when they were selected. If a delete
   takes one away the selection is dropped for everybody — you cannot go on
   pointing at a puck that is no longer there. */
export let SELSEEN=0;
export function selKeep(){
  if(SELID)return;               // already inside a selection — keep the ORIGINAL
  SELPREV={wfocus:WFOCUS,dwopen:[...DWOPEN],pfocus:PFOCUS};
}
export function selRestore(){
  SELID=null; SELSEEN=0;
  const p=SELPREV; SELPREV=null;
  WFOCUS=p?p.wfocus:null; PFOCUS=p?p.pfocus:null;
  DWOPEN.clear(); if(p&&p.dwopen)p.dwopen.forEach((di:any)=>DWOPEN.add(di));
}
/* the person selection only — a warning focus set by the caller must survive,
   which is why clearOtherHL uses this and not selDrop */
export function selClear(){ SELID=null; SELSEEN=0; SELPREV=null; PFOCUS=null; }
/* everything: the person, the warning focus and every open day box */
export function selDrop(){ selClear(); WFOCUS=null; DWOPEN.clear(); }
export const HLSET=new Set();          // active highlight chips
export let SEARCH='';                  // search term (applies to active page)
/* inline warnings: which day boxes are expanded, and which single warning (if any)
   the view is focused on. WFOCUS wins over every other highlight so the puck that
   caused the error is the only thing lit. */
export const DWOPEN=new Set();         // day indices whose issue box is expanded
/* which days are previewing a published version instead of the live model —
   di → 'orig' | AL number. View state, never model state: it survives no
   reload and takes no part in undo. Same in-place-mutation pattern as DWOPEN
   (ESM cannot reassign across modules). */
export const DPREV=new Map()
/* which PUBLISHED days the VIEW page is showing the live WORKING COPY for,
   instead of its default — the frozen issued snapshot (owner, 15 Aug 26: a
   viewer must never mistake the scheduler's in-progress edits for the issued
   schedule, so issued is what renders until they explicitly ask). A Set, not
   a default stored anywhere: no entry IS the issued default, so a fresh
   session opens on the issued document with zero stored state. Deliberately
   separate from DPREV — the edit page's previews must never bleed into the
   view page (pinned in draftsui.test.tsx) and vice versa. Never pruned: an
   entry on a day that gets reopened is inert (unpublished days render live
   regardless), and it becomes meaningful again if the day is re-published. */
export const VWORK=new Set()
export function toggleViewWork(di:any,on:any){ if(on)VWORK.add(+di); else VWORK.delete(+di) }
/* which days' Available-crew panel the scheduler has COLLAPSED. OPEN is the
   default now (owner, Aug 26 — "all available crew section will open by default
   in edit schedule"), so this tracks the exceptions: a day in the set is folded
   to its one-line summary, a day absent is expanded. It reversed the 13 Aug 26
   default ("the window is pretty big"), which is why the set now names shut days
   rather than open ones. Session view state in the DWOPEN pattern: in-place
   mutation because ESM cannot reassign across modules, cleared on a session
   change, never persisted and never in a history snapshot. */
export const AVSHUT=new Set()
export function toggleAvail(di:any){ if(AVSHUT.has(+di))AVSHUT.delete(+di); else AVSHUT.add(+di) }
/* which days' PERSONAL INPUTS block is EXPANDED — collapsed to a one-line
   summary is the default (owner, Aug 26). Now that activity inputs auto-land on
   the ground programme, this block is the faded audit echo rather than the
   primary surface, so it folds away by default. Same session-view pattern:
   session view state, in-place mutation, cleared on a session/week change,
   never persisted, never in a history snapshot. */
export const PIOPEN=new Set()
export function togglePInputs(di:any){ if(PIOPEN.has(+di))PIOPEN.delete(+di); else PIOPEN.add(+di) }
/* THE NOTIFICATION BELL (owner, Aug 26 — "a notification button icon at the top
   for both phone and desktop. In any mode if I see it light up, it is specific
   for that view as person. I'll add next time when this will be triggered").
   The bell in the top bar glows when the CURRENT page + view-as person has an
   alert. What SETS a bell is deliberately left for the owner to wire; this is
   the seam the shell needs now — a session-only registry keyed by page|person
   (cleared on login/logout by resetSession, never persisted, never in a
   snapshot; the LATE marks' old session-only set it once followed is gone —
   a dropped mark is saved on the input since D1586). A future trigger calls markBell(page,who);
   the bell reads bellLit() for the view it is drawn in and clearBell() drops it
   when the reader acknowledges it. */
export const BELLLIT=new Set<string>()
const bellKeyOf=(page:any,who:any)=>`${page}|${who}`
export function markBell(page:any,who:any,on=true){ const k=bellKeyOf(page,who); if(on)BELLLIT.add(k); else BELLLIT.delete(k) }
export function bellLit(){ return BELLLIT.has(bellKeyOf(CURPAGE,me())) }
export function clearBell(){ BELLLIT.delete(bellKeyOf(CURPAGE,me())) }
/* HIDING A SPECIFIC WARNING (owner, Aug 26 — "turn off that specific warning advisory in scheduler board mode, but if
   things change that warning will appear again"; rewritten by [WARN-HIDE-KEPT], owner D469 / D471 / D472 / D475,
   1 Oct 26 — "it can be hidden until another person unhides it, but if it's hidden, the pucks shouldn't have flagging
   for that specific item … it should just show a strike out and it's darker").
   WARNOFF is the WORKING copy's hides for the week on screen, keyed by the warning's CONTENT — the day, the rule, the
   men it names and its words (engine/warnhide.ts hideKey), never its place in the list. The instant the situation
   changes and validate() writes a different warning the key no longer matches and it shows again; one that stands
   unchanged stays hidden, because the scheduler acknowledged it.
   · KEPT WITH ITS DAY, FOR EVERYONE (D469): it rides the day's saved row (`wo`) and the Undo snapshot; the boot and a
     week load read it back (state/store.ts), and a sign-in does NOT clear it — it is schedule data, not one person's
     view of it (so it is in the 'week' reset only, where loadWeek restores it straight after).
   · WHAT A HIDE DOES is decided in the engine, once: validate() hands every surface the bundle AS SHOWN
     (engine/validate.ts shownOf) — the hidden warning carries `off`, raises no ring, chip or dotted mark, and is not
     counted (D472). A surface never asks this set; it reads the warning's own `off`, so a published face shows the
     hides it WENT OUT with (D471), not the working copy's.
   · Only a scheduler hides and flags again (the write path here and the command's permission, state/perms.ts). */
export const WARNOFF=new Set<string>()
/* A CLASH IS HIDDEN BY ITS TWO ITEMS' ROW IDS (D2001 — engine/warnhide.ts hideKey). An item whose row had no id yet when
   the warning was written is named by its address; the first edit mints the week's ids (rowids.ts ridWriteKey), and the
   hide would then name an address the clash no longer carries — gone at the next edit. So the hide mints the ids first
   and names each such item by its id, as the next validate() will. Every painted row is minted already in the app; this
   is the belt for one that is not. */
export const warnMuteKey=(w:any)=>{
  const its=w&&Array.isArray(w.items)?w.items as any[]:null
  if(!its||its.every((x:any)=>/^[ri]:/.test(String(x||''))))return hideKey(w)
  ensureRowIds(DAYS)
  return hideKey({...w,items:its.map((x:any)=>/^[ri]:/.test(String(x||''))?x:clashItem(x))})
}
/* is this warning hidden ON THE WORKING COPY — for the state tests and the ✕ / ↺'s own toast; the renderers read `w.off` */
export function warnShown(w:any){ return !WARNOFF.has(warnMuteKey(w)) }
/* the ✕ / ↺: returns whether the warning is SHOWN afterwards. Re-validates — the bundle every surface reads is the one
   "as shown", so it must be rebuilt in the same breath. */
export function toggleWarnOff(key:any){ if(!canEditSched())return false; const was=WARNOFF.has(key); if(was)WARNOFF.delete(key); else WARNOFF.add(key); validate();
  /* a man is focused (his puck was tapped): the days he is flagged on are re-read, so "also flagged on …" follows the hide
     and the flag-again at once. The boxes already open stay open — the struck line is there to be seen. */
  if(PFOCUS)PFOCUS={id:PFOCUS.id,days:personFlagDays(PFOCUS.id)};
  return was }
HOOKS.hiddenKeys=()=>WARNOFF
/* a load onto the working copy puts ONE day's hides back to the loaded version's (engine/drafts.ts — D98: a day back to
   what was published reads nothing pending). The caller's own epilogue re-validates and saves. The three notes about how an
   In-time line is typed stay as he has them: a hide of one is no part of any version (D4478), so a load, which counts it as
   no edit discarded, must not undo it unseen. (A key is the day, the rule, … — hideKey.) */
const lineNoteKey=(k:any)=>LINE_NOTES.has(String(k).split('|')[1]!)
HOOKS.setDayHides=(di:number,keys:string[])=>{
  for(const k of [...WARNOFF]) if(String(k).split('|')[0]===String(di)&&!lineNoteKey(k))WARNOFF.delete(k)
  ;(keys||[]).forEach((k:any)=>{ if(!lineNoteKey(k))WARNOFF.add(String(k)) })
}
/* SCHEDULER NOTES CAN BE MADE PUBLIC (owner, Aug 26 — "Scheduler notes can
   toggle to show in view only schedule. In which it will show as Public notes in
   edit schedule and scheduler board but in view only schedule it shows Notes").
   A per-note-block flag keyed by the note's own funnel key, `${key}:${di}` (e.g.
   `pn:0`) — the same key the note's text rides — so a note made public on the
   week is public on the board and on the view-only week, one flag for all three.
   OFF (default): the block is scheduler-side only, header "Scheduler notes". ON:
   it also renders on the view-only week under the header "Notes", and the edit
   week + board header read "Public notes". It is a display CHOICE, not schedule
   data, so it stayed a session-only view set: admin-gated at the write path,
   cleared on a session/week change, never persisted, never in a history snapshot.

   SAVED WITH THE NOTE, SHARED, SINCE D1588 (owner, 3 Nov 26): the choice is the DAY's own `npub` — the list of its note
   blocks made public ('pn', 'dtn', 'sn', 'gn') — so every scheduler and member sees the same, after a reload, a sign-out
   and a week change, and Undo takes it back. Being the day's, it rides the issued copy like the note's words: the
   view-only schedule draws the note as the day WENT OUT, and on a day already published a choice made since waits for
   the next amendment like any other change there (D1592) — the comparison folds it into the note's own address
   (engine/restore.ts dayKeys), so the note reads pending. `d` is the day being drawn (the issued copy on the issued
   face); omitted, the working copy. */
const NOTE_BLOCKS=['pn','dtn','sn','gn']
const notePubParts=(key:any)=>{ const s=String(key), i=s.lastIndexOf(':'); return { blk:s.slice(0,i), di:+s.slice(i+1) } }
export function notePub(key:any,d?:any){
  const { blk, di }=notePubParts(key)
  const day:any=d||DAYS[di]
  return !!day && Array.isArray(day.npub) && day.npub.includes(blk)
}
/* the write, inside the caller's command: returns whether the note is public afterwards (false for a member, or a key
   that names no note block of a loaded day) */
export function toggleNotePub(key:any){
  if(!canEditSched())return false
  const { blk, di }=notePubParts(key)
  const day:any=DAYS[di]
  if(!day||!NOTE_BLOCKS.includes(blk))return false
  const was=Array.isArray(day.npub)&&day.npub.includes(blk)
  const next=(Array.isArray(day.npub)?day.npub:[]).filter((b:any)=>b!==blk)
  if(!was)next.push(blk)
  next.sort((a:any,b:any)=>NOTE_BLOCKS.indexOf(a)-NOTE_BLOCKS.indexOf(b))
  if(next.length)day.npub=next; else delete day.npub
  return !was
}

/* ---- THE SESSION-STATE RESET REGISTRY (ARCH-STACK 1b, RC6/ARCH-06) ---------
   The transient view-state above is cleared in TWO places — resetSession (a
   login/logout, store.ts) and loadWeek (a week swap, store.ts) — and those two
   were hand-maintained lists that drifted: every new panel Set had to be added
   to the right one(s) by memory, and a miss leaks the previous session's or
   week's state into the next (the "stale-pointer" class RC6 names). This is the
   ONE declared home for that policy. Each entry says which resets clear it:
     · 'session' — cleared on every login/logout (a new user inherits nothing);
     · 'week'    — cleared on every week swap (no pointer into a row/day that
                   the new week does not have);
     · 'admin'   — cleared as the signed-in person is in the admin view again
                   (store.ts switchRoleBody, refreshAccess): what was true only
                   in the member view.
   resetSession and loadWeek now iterate this list instead of hand-listing the
   clears, so a new field is registered ONCE and both paths pick it up — and the
   drift-guard test (view-reset.test.ts) fails if a session/week Set is added
   without a policy here or an explicit exemption.

   NOT in this list, on purpose: the navigation/selection/identity work each
   reset does around these clears — setPage, setBoardDay, selDrop, clearOtherHL,
   armDrop, the View-as identity, the Leave War / Tracker role seams, the edit
   log — stays spelled out at each call site, because it is ordered, side-
   effecting and specific to login vs week-swap, not a flat "clear this" list.
   WARNOFF is cleared on a WEEK swap only — loadWeek RESTORES it from the arriving
   week's saved copy right after. It is NOT cleared at a sign-in: a hidden warning is
   kept with its day for everyone until someone flags it again (owner D469, 1 Oct 26). */
/* 'page' (30 Oct 26, [TRAFFIC-WIN-COVERS-UNDO]) — cleared on a real page change (setPage), for a window that belongs to
   the page it was opened on and lives outside view.ts (ui/pops.ts's Traffic window); the hand-written page closes in
   setPage stay where they are. */
type ResetScope = 'session' | 'week' | 'page' | 'admin'
export const VIEW_RESET: { name: string; scopes: ResetScope[]; reset: () => void }[] = [
  /* per-day / per-week panel and preview sets — both a new session and a new
     week must start from their defaults, or a fold/preview points at a day or
     row that is no longer there */
  { name:'DPREV',   scopes:['session','week'], reset:()=>DPREV.clear() },
  { name:'VWORK',   scopes:['session','week'], reset:()=>VWORK.clear() },
  { name:'AVSHUT',  scopes:['session','week'], reset:()=>AVSHUT.clear() },
  { name:'PIOPEN',  scopes:['session','week'], reset:()=>PIOPEN.clear() },
  { name:'BELLLIT', scopes:['session','week'], reset:()=>BELLLIT.clear() },
  { name:'WARNOFF', scopes:['week'], reset:()=>WARNOFF.clear() },
  { name:'HISTMODE',scopes:['session','week'], reset:()=>setHistMode(false) },
  { name:'CARRYDAY',scopes:['session','week'], reset:()=>setCarryDay(null) },
  /* session-only: the Inputs-page view and the highlight-strip fold are page
     state that SURVIVES a week swap on purpose (a cross-week scrub must not
     refold the strip mid-gesture), and only reset when the user changes */
  { name:'HLOPEN',  scopes:['session'], reset:()=>setHlOpen(false) },
  { name:'HLGROUP', scopes:['session'], reset:()=>setHlGroup('') },
  { name:'INPVIEW', scopes:['session'], reset:()=>setInpView('cal') },
  { name:'INPMODE', scopes:['session'], reset:()=>setInpMode('member') },
  { name:'INPREVEAL', scopes:['session'], reset:clearInpReveal },
  { name:'MEDREVEAL', scopes:['session'], reset:clearMedReveal },
  { name:'PLANREVEAL', scopes:['session'], reset:clearPlanReveal },
  { name:'SANSHL', scopes:['session'], reset:()=>setSansHl(null) },
  { name:'CALMONTH',scopes:['session'], reset:()=>setCalMonth(null) },
  { name:'MEDASOF', scopes:['session'], reset:()=>setMedAsOf(null) },
  /* the two-tap "Load onto working copy" confirm. Its own doctrine is "any
     navigation cancels it" (it clears in setDayPreview), and a login/logout or
     week swap is navigation — so it belongs here too. Two leaks (this and
     HLGROUP above) the registry surfaced: both were documented session/nav-
     scoped but were missing from the old hand-lists, so they carried across a
     session (harmless-but-wrong) until now. */
  { name:'RESTARM', scopes:['session','week'], reset:()=>setRestArm(null, null) },
  /* [GLOBAL-UNDO] §6.6 — the Unpublish confirm arm. Like RESTARM it is a one-shot
     confirm cleared by any navigation (login/logout, week swap), so it never carries
     a stale "confirm" across a week. */
  { name:'UNPUBARM', scopes:['session','week'], reset:()=>setUnpubArm(null) },
  /* [ALL-AVAIL-WINDOW] — the counter's window (owner D66, 23 Sep 26: "close
     it"). A WEEK swap closes it: the event it was opened from is no longer on
     screen, and every other per-week transient already resets here. A LOGIN
     or LOGOUT closes it: the next person must not inherit the last one's
     window — its title, its day, its issued version (Fable S12). The page
     change half lives in setPage above. NOT the outside-click rule, which
     still does not apply to this window: a click on the schedule behind it
     must never close it (D38). */
  { name:'AVAILWIN', scopes:['session','week'], reset:()=>setAvailWin(null) },
  /* the changes window: a new week is new days, a new person opens his own ([DRAFT-PENDING]) */
  { name:'CHGWIN', scopes:['session','week'], reset:()=>setChgWin(null) },
  /* its groups' folds go with it (setChgWin(null) clears them too — listed so the registry says so) */
  { name:'CHGFOLD', scopes:['session','week'], reset:()=>CHGFOLD.clear() },
  /* week-only: the palette day and the "set default?" offer are keyed to the
     week being left; resetSession clears the offer through setPage instead */
  { name:'ROSDAY',     scopes:['session','week'], reset:()=>setRosDay(0) },   // [ACCOUNTS]: the next person starts on the first day (Astra code read)
  { name:'SECDEFOFFER',scopes:['week'], reset:()=>setSecDefOffer(null) },
  /* [OIL-ASK-NOTIFY]: a change waiting on its OIL answer, and the bar that says it was not made, name rows of the week
     on screen and are the outgoing person's (the page half is in setPage) */
  { name:'OILWAIT', scopes:['session','week'], reset:()=>setOilWait(null) },
  { name:'OILBAR',  scopes:['session','week'], reset:()=>setOilBar(null) },
  /* [ACCOUNTS-NEW-PERSON]: a pending "open Admin → Users" is the outgoing person's */
  { name:'ADMINOPEN', scopes:['session'], reset:()=>clearAdminOpen() },
  { name:'BACKPROMPT', scopes:['session'], reset:()=>{ BACKPROMPT = [] } },
  { name:'QUALSFOCUS', scopes:['session'], reset:()=>{ QUALSFOCUS = null } },
]
/* clear every field whose policy includes `scope`. Order within a scope does
   not matter — each entry clears an independent field — so resetSession and
   loadWeek can call this at the point their old clear-block sat. */
export function resetViewState(scope: ResetScope){ for(const e of VIEW_RESET) if(e.scopes.includes(scope)) e.reset() }
/* RESTARM — the one deliberate confirm in the app (owner, 16 Aug 26). "Load
   onto working copy" (the reworded restore) discards any unpublished edits on
   the day, so when there ARE some it takes two taps: the first arms this flag,
   the second (on the same version) does the load. Any navigation cancels it —
   which is exactly why the clear lives in setDayPreview, the one call every
   version change routes through (dropdown change, Back to live, the load
   itself). {di,ver} while armed, null otherwise. Session-only, no undo. */
export let RESTARM:any=null
export function setRestArm(di:any,ver:any){ RESTARM = di==null?null:{di:+di,ver} }
export function restArmed(di:any,ver:any){ return !!RESTARM && RESTARM.di===+di && String(RESTARM.ver)===String(ver) }
export function setDayPreview(di:any,ver:any){ RESTARM=null; UNPUBARM=null; if(ver==null||ver==='live')DPREV.delete(+di); else DPREV.set(+di,ver)
  /* a focused warning is an index into the list on screen; another version's list is another list, so the focus on this
     day lets go (Fable's and Astra's reads of D187) */
  if(WFOCUS&&+WFOCUS.di===+di)WFOCUS=null }
/* [GLOBAL-UNDO] §6.6 — the Unpublish confirm arm (see the registry entry above). A
   day whose OIL credits are bid against takes two taps to unpublish: the first arms
   this + warns, the second (while armed) commits. A day with no clash unpublishes on
   one tap and never arms.
   THE ARM IS FOR ONE VERSION ([UNPUB-WARN-AL-RESTORES], 20 Oct 26 — the scenario designer's find): it remembers the
   version it warned about, and a day that has since issued another (AL2 published while AL1's warning stood) is no
   longer armed — so the next tap warns afresh, worked out for the version it would withdraw, never commits on the old
   warning. */
export let UNPUBARM:any=null
let UNPUBVER:any=null
export function setUnpubArm(di:any){ UNPUBARM = di==null?null:+di; UNPUBVER = di==null?null:dayCurVer(+di) }
export function unpubArmed(di:any){ return UNPUBARM!=null && UNPUBARM===+di && UNPUBVER===dayCurVer(+di) }
/* drop any preview whose snapshot no longer exists — undo across a publish,
   unpublishAL, a week switch: without this the day would render the live model
   while its header claims to show history. daySnapOf resolves 'd:<id>' draft
   vers too (engine/publish.ts), so a deleted or undone-away draft's preview
   falls out through the same test — plus one draft-only case: a 'd:' preview
   of the day's now-SELECTED draft (an undo can restore that selection under
   an open preview) would freeze the stale stowed blob while the live day IS
   that draft, so it drops as well. */
export function prunePreviews(){ for(const [di,ver] of [...DPREV]){
  if(!daySnapOf(di,ver)){DPREV.delete(di);continue}
  if(typeof ver==='string'&&ver.slice(0,2)==='d:'&&ver==='d:'+curDraftId(di))DPREV.delete(di)
}
  /* THE COUNTER'S WINDOW LIVES AND DIES WITH ITS VERSION, like a preview does
     (Fable S5). Opened from an issued or plan chip, it lists that version's
     men under "who was free when this day was issued"; unpublish the day, undo
     the publish, or bring the plan out, and the version is gone or is now the
     working copy — so the window closes rather than go on labelling a list it
     can no longer read. Every path that removes a version already runs this. */
  const w=AVAILWIN
  if(w&&w.ver&&(!daySnapOf(w.di,w.ver)||(w.ver.slice(0,2)==='d:'&&w.ver==='d:'+curDraftId(w.di))))setAvailWin(null)
}
/* {di,ix,ids:[…],sev,key,code,prevDi,leaveBy} — key = the causing line's
   slot-key, if the warning carries one. The cross-day crew-rest row adds
   panDi/panKey: land on THAT day and THAT line instead, the one case where the
   focused warning and the place the view goes are different days. */
export let WFOCUS:any=null;
/* …AS THE PAGE ON SCREEN SHOWS IT (the second walk, 24 Dec 26). View-only Sched leaves the three notes about how an In-time line is typed out of its lists (D4476; ui/html.ts
   faceWarns), so one pressed on Edit Schedule is no focus there: it greyed the whole week with no line lit, and on a day with no other issue no "Clear focus" to say why. WFOCUS itself
   is kept, so back on Edit Schedule the note is pressed still, as any warning is. Every reader that lights, greys, marks a line or offers the way out asks this one. */
export const shownFocus=():any=>WFOCUS&&CURPAGE==='viewsched'&&LINE_NOTES.has(WFOCUS.code)?null:WFOCUS;
/* B14: clicking a puck opens that person's issues wherever in the week they
   fall, so a Tuesday crew-rest breach caused by a Monday night wave shows up
   on both days at once. PFOCUS is the clicked person, not a warning. */
export let PFOCUS:any=null;                // {id, days:[…]}
/* does ONE person match ONE highlight category key — the pure predicate behind
   both the highlight chips (personMatchesHL, reading the live HLSET) and the
   calendar puck-picker's category buttons (owner, 23 Aug 26 — "light up those
   who are in that category"). One body so the two can never disagree about who
   is a SUP or an instructor. */
export function personMatchesCat(p:any,f:any){
  if(f==='A')return p.q==='A';
  if(f==='B')return p.q==='B';
  if(f==='C')return p.q==='C';
  if(f==='D')return p.q==='D';
  if(f==='FL'||f==='SUP')return isLead(p.q);    // supervisors — Cat A and B
  if(f==='INS')return isInstr(p.q);
  if(f==='SXO')return !!(p.quals&&p.quals.sxo);
  if(f==='SANS')return !!p.san;
  if(f==='OCU')return isOcu(p.q);
  /* the Quals group (owner, 24 Aug 26) — the currency/qualification flags
     deriveQuals writes onto p.quals (engine/people.ts). daar/naar can be 'I'
     (instructor) or true; either counts as "holds it", so a plain truthiness
     read is right. Guarded on p.quals like the SXO case, so a placeholder or a
     man with no quals block never throws. */
  if(f==='SCD')return !!(p.quals&&p.quals.scDay);
  if(f==='SCN')return !!(p.quals&&p.quals.scNight);
  if(f==='DAAR')return !!(p.quals&&p.quals.daar);
  if(f==='NAAR')return !!(p.quals&&p.quals.naar);
  if(f==='TF')return !!(p.quals&&p.quals.tf);
  return false;
}
/* which CAT / Type / Quals group each highlight key sits in — the semantic half
   of the tabs hlchips.tsx renders. Same-group picks are ALTERNATIVES, different
   groups NARROW (owner, 24 Aug 26 — first "SC D and CAT A … only those who are
   both" [different groups → AND], then "CAT A and B for SC D" [(A or B) and
   SC D → same-group OR]). A key not named here stands in its own group, so it
   still ANDs — the safe default. hlfold.test.tsx pins this against HL_GROUPS, so
   a chip added to one list and not the other fails a test rather than silently
   landing in the wrong group. */
export const HL_GROUP_OF:Record<string,string> = {
  A:'cat', B:'cat', C:'cat', D:'cat', OCU:'cat',
  SANS:'type', INS:'type', FL:'type', SUP:'type',
  SXO:'quals', SCD:'quals', SCN:'quals', DAAR:'quals', NAAR:'quals', TF:'quals',
}
/* does a person clear a set of lit chips? Group the lit chips by HL_GROUP_OF;
   within a group any one match passes (OR), and every group that has a lit chip
   must pass (AND) — so {A,B,SCD} reads (A or B) and SC-Day. An empty set passes
   everyone. ONE body for the highlight strip (HLSET → personMatchesHL) and the
   calendar puck-picker (pickHi → InputsCal.tsx), so the two can never drift. */
export function matchesHiSet(p:any,set:any){
  if(!set||!set.size)return true
  const byGroup:Record<string,string[]>={}
  for(const f of set){const g=HL_GROUP_OF[f]||f; (byGroup[g]||(byGroup[g]=[])).push(f)}
  for(const g in byGroup){ if(!byGroup[g].some((f:string)=>personMatchesCat(p,f)))return false }
  return true
}
/* Search stays its own independent highlight — a name match lights up whatever
   the chips say; the chips themselves run through matchesHiSet's group-OR /
   cross-group-AND. */
export function personMatchesHL(p:any){
  if(SEARCH){const s=SEARCH.toLowerCase(); if(p.cs.toLowerCase().includes(s)||(p.name||'').toLowerCase().includes(s))return true;}
  if(HLSET.size)return matchesHiSet(p,HLSET);
  return false;
}
/* {map: day index -> {ids:Set, sev}, echo:Set, sev} for the current warning
   focus, or null.
   A single focused warning wins. The day it belongs to lights its crew solid;
   B14 also lights those same people on EVERY other day of the week, dashed, so
   a cross-day cause — crew rest running back into last night's wave, a double
   turn split over midnight — is visible without hunting for it. With no single
   warning focused, every expanded day box lights all of the people flagged that
   day, scoped per day, and nothing echoes. */
const SEVRANK:any={hard:3,adv:2,note:1};
export function warnFocusMap(){
  /* a focused warning always owns the highlight, even inside a person focus —
     the box stays narrowed to the clicked person, the lighting follows the
     warning's whole crew */
  /* A FOCUS THAT HAS OUTLIVED ITS WARNING LETS GO (22 Sep 26, the follow-up code
     read). This returned a map for WFOCUS without ever asking whether the warning
     was still there — so fixing the fault while it was focused left the whole
     week dimmed with NOTHING lit and nothing on screen saying why. Measured on
     the board: lit 2 → 0, dimmed 80 → 80, warning gone from the list.
     The shape was always reachable — any warning can be repaired while focused —
     but D49's nought-minute line made it the natural path, because the gesture
     that shows you the fault is one tap from the gesture that repairs it: do as
     the warning asks and the screen dies.
     Matched on the warning's CODE and KEY, never its index: `validate()` rebuilds
     the list wholesale, so an index is a different warning a moment later. Every
     setter carries both (ui/interactions.ts). A day-spanning warning has no key
     and compares '' to '', which is right — its code is enough to find it. */
  if(shownFocus()){
    const g=displayedByDay(WFOCUS.di), ws=(g&&g.warns)||[]
    const live=ws.some((w:any)=>w.code===WFOCUS.code&&String(w.key||'')===String(WFOCUS.key||''))
    if(!live)return null
    const m=new Map();m.set(WFOCUS.di,{ids:new Set(WFOCUS.ids),sevs:new Map(WFOCUS.ids.map((id:any)=>[id,WFOCUS.sev]))});
    return {map:m,echo:new Set(WFOCUS.ids),sev:WFOCUS.sev};}
  if(PFOCUS)return null;          // a clicked puck alone uses the ordinary selection highlight
  if(!DWOPEN.size)return null;
  const m=new Map();
  DWOPEN.forEach((di:any)=>{const g=displayedByDay(di); if(!g||!g.warns||!g.warns.length)return;   /* per displayed version (Codex R3-004) */
    const ids=new Set(), sevs=new Map();
    /* an open box lights the men its SHOWN warnings name — a hidden warning lights nobody (D469); a TAPPED hidden line
       still lights its crew through WFOCUS above, so what was hidden can be found */
    /* EACH MAN IN THE COLOUR OF HIS OWN WORST ITEM (his find on his phone, 11 Oct 26). This kept ONE severity for the
       whole day — the worst on it — so a day with a single red clash lit every man its list named in red: three men
       whose only item was a long work day wore the ring of a double booking, and closing the list (each puck back to
       its own flag) was what showed the open list to be the part that lied. `sevs` is per man — the worst of the
       shown items that name HIM: red, amber, or the grey of a note (a long work day), the colour its line in the list
       and his own ring already carry; ui/highlights.ts turns it into the ring. */
    g.warns.forEach((w:any)=>{ if(w.off)return; (w.who||[]).forEach((id:any)=>{ids.add(id); if(!sevs.has(id)||SEVRANK[w.sev]>SEVRANK[sevs.get(id)])sevs.set(id,w.sev);});});
    if(ids.size)m.set(di,{ids,sevs});});
  return m.size?{map:m,echo:null,sev:null}:null;
}
/* ---- FRESHLY ADDED FLASH (owner, 14 Aug 26) -------------------------------
   Every new row / line / wave / block wears a blue box for ~6s so a scheduler
   sees exactly what their tap created. Transient view state in the ARM family:
   never persisted, never in a history snapshot, swept on a session
   change. The box is HUNG post-render by highlights.ts's paintFreshAdds on
   every board repaint (so an unrelated edit inside the window cannot wipe it),
   and the keys held here are the SAME funnel keys markStructuralAdd records —
   fed in through HOOKS.flashAdded — so the two can never drift. Each flash
   schedules its OWN removal, so adding a second thing three seconds later does
   not cut the first one's box short. A key renumbered by a delete inside the
   window simply stops matching an element and the box drops a beat early —
   cosmetic only, so it is not wired through remapViewKeys (which is a no-op
   now that no key-addressed view state remains — see store.ts). */
export const FRESHADD=new Set<string>()
/* the keys in their final FADE-OUT stretch (owner, 14 Aug 26 — "yes fade").
   A separate set, not a flag on FRESHADD, so paintFreshAdds can add the steady
   box (.sb-fresh, static, no flicker on repaint) to every fresh key and the
   fade class (.sb-fresh-out, a CSS animation to transparent) only to those in
   their last stretch — the steady hold never animates, only the dismissal. */
export const FRESHOUT=new Set<string>()
/* …and the keys that wear it on Edit Schedule too: an input accepted THERE, and nothing else (D4884) */
export const FRESHWEEK=new Set<string>()
export const FRESH_MS=6000
export const FRESH_FADE_MS=550
const FRESHOFF=new Map<string,Array<ReturnType<typeof setTimeout>>>()   // each ringed key's two timers
export function flashAdded(key:any){
  if(!key)return
  const k=String(key); FRESHADD.add(k)
  /* (ringed again while it is ringed: the whole time over again, not what was left of the first) */
  FRESHOFF.get(k)?.forEach(clearTimeout); FRESHOUT.delete(k)
  /* re-hang the box, nothing more (5 Sep 26 — the owner's phone recording of
     a black screen after a fling). The box is a post-render DECORATION, hung
     by highlights.ts paintFreshAdds over the board's live nodes, so its fade
     and its removal need only that pass. This used to call renderScheduler()
     and renderEditWeek() — each a full notify(): every week load accepts a
     handful of inputs into the ground programme, each add schedules these two
     timers, and ~6s after the load a dozen full repaints ran back to back
     (seven day strings rebuilt each time, ~70ms at 4×) — a one-second stall
     on any device and, on a phone, where tiles are painted on that same
     thread, a blank screen if a fling was landing just then. The week draws
     the box for an input accepted there alone (flashOnWeek). */
  const repaint=()=>HOOKS.paintFreshAdds()
  /* enter the fade for the last FRESH_FADE_MS, then remove entirely — two
     timers so the steady box holds static and only the tail animates out */
  FRESHOFF.set(k,[setTimeout(()=>{ if(FRESHADD.has(k)){ FRESHOUT.add(k); repaint() } },FRESH_MS-FRESH_FADE_MS),
    setTimeout(()=>{ FRESHADD.delete(k); FRESHWEEK.delete(k); FRESHOUT.delete(k); FRESHOFF.delete(k); repaint() },FRESH_MS)])
}
/** the ring on a line of Edit Schedule as well: an input accepted on that screen (D4884) */
export function flashOnWeek(key:string){ FRESHWEEK.add(key); flashAdded(key); HOOKS.paintFreshAdds() }
export let ARM:any=null;                                   // {key, di, title} or null
export function armedKey(){return ARM?ARM.key:'';}
export function armSlot(key:any,el?:any){
  if(!canEditSched())return;
  const base=String(key).replace(/\.\+$/,'');
  /* a previewing day is read-only; preview markup emits no armable surfaces,
     but a stale element from the pre-preview render must not arm a live key */
  if(DPREV.has(keyDay(base)))return
  if(ARM&&(ARM.key===key||rowKeyNow(ARM.key)===rowKeyNow(key))){disarmSlot();return;}   // tapping it again puts it down — the same row, whichever address it now carries (engine/rowinput.ts rowKeyNow)
  ARM={key,di:keyDay(base),title:slotTitle(base)};
  ARM_ROW=armedRowKey();
  paintArm(); renderRosters();
  if(el&&el.scrollIntoView)try{el.scrollIntoView({block:'nearest',inline:'nearest'});}catch(_){}
  if(isPhone())document.body.classList.add('ros-open');   // the palette IS the picker
}
export function disarmSlot(){ if(!ARM)return; ARM=null; ARM_ROW=''; paintArm(); renderRosters(); }
/* THE ROW THAT WAS ARMED, BY ITS ID, kept from the moment of arming (12 Oct 26 — the one-rule build, found re-expressing
   the rows' tests on the one record). The after-command pass (state/holderbase.ts) puts an armed place down when a row
   moved under it — but it takes its picture of the armed row at ITS start, and a door that writes the day itself
   first (a scheduler's Accept puts a request's row back, above an armed "+ add") had already moved the rows by then:
   the arm stayed, pointing at another row, and the next tap on a name planted him there — since a row that came from
   an input IS the input (owner D755), into the wrong INPUT. So the row is remembered when it is armed, and every
   schedule change's epilogue asks whether the armed position is still that row (armStale, below). */
let ARM_ROW='';
export function armStale():boolean{ return !!ARM&&!!ARM_ROW&&armedRowKey()!==ARM_ROW; }
/* THE ARMED PLACE, NAMED BY ITS ROW'S ID rather than by where the row stands ([GROUP-INPUT-ONE-ROW], the plan §4.2; Astra's
   read of it, 10). An armed place is kept as a position (`g:2.5.+`); a row that lands ABOVE it — a man added to a shared
   input joins his entry's rows mid-list — leaves that position pointing at another row, and the next tap on a name
   would plant him there. The after-command pass (state/holderbase.ts rederive) asks this before and after it installs
   the day, and puts the place down when the answer moved. '' when nothing is armed; the position itself where a row
   on the way carries no id (then nothing is concluded). */
export function armedRowKey():string{ return ARM?ridKey(String(ARM.key).replace(/\.\+$/,''),DAYS):''; }
/* place a name from the palette into whatever is armed */
export function placeArmed(id:any){
  if(!ARM||!id)return false;
  let key=ARM.key, base=String(key).replace(/\.\+$/,'');
  /* the one refusal left: re-planting the seat's own occupant would write
     nothing and still toast "planned". Reachable since a placeholder-filled
     slot arms (13 Aug 26) — tap the placeholder in the slot, then tap the
     same placeholder on the palette's row. */
  if(!/\.\+$/.test(key)&&slotVal(base)===id){toast(`${PEOPLE[id].cs} — already in that seat`);return false;}
  /* THE SECOND REFUSAL, AND THE FIRST HARD ONE (D33, 22 Sep 26;
     [OIL-SEATS-CAN-EARN] step 2). Asked BEFORE the write, not after it: a
     placeholder that plants and is then warned about has already drawn the jet
     as crewed with nobody on it, and `isSpecial` keeps it out of every
     validation path, so the warning the plant-then-warn rule promises would
     never come. The seat stays ARMED — a refusal is not a completed placement,
     and making the scheduler re-arm the seat to try a real man would charge him
     for the app's own rule. */
  if(!sentinelSeatOK(base,id)){toast(`${PEOPLE[id].cs} — ${slotBar(id,base)}`,'warn');return false;}
  /* THE THIRD: ONE MAN, ONCE PER ROW (owner, D271, 27 Sep 26 — engine/avail.ts rowTwice). Asked of the key AS ARMED
     — a "+ add" is a new place, so any place he holds on that row refuses it; an armed place refuses him only if he
     stands on the row somewhere else. Before the write, and the seat stays armed, for D33's reasons: a refusal is not a
     placement, and the next tap on another man should still land. */
  {const t=rowTwice(id,key); if(t){toast(`${PEOPLE[id].cs} — ${t}`,'warn');return false;}}
  /* A DARKENED NAME PLANTS TOO (owner, 13 Aug 26 — "everything plants,
     warning after" — narrowed by D271 above for a man already on the row). The tap used to refuse where a drag warned-and-allowed,
     so the two ways of planting the same man disagreed. The reason is on the
     list BEFORE the tap (the strike, and the printed reason line while
     armed); planting repeats it as the warn toast after the write — the same
     validate-then-ask shape as drag.ts's barDrop — and the validator rings
     the puck the same instant. */
  const warnBefore=WARN;   // the drop delta's baseline (state/dropflag.ts)
  /* AN ARMED PLACE ON THE ONE ROW OF A SHARED INPUT (owner D734 — "a puck put on the row adds him to it"; ui/grouprow.ts,
     lent through HOOKS: state/ may not import ui/). A real man tapped onto it is ADDED TO THE INPUT by the door's own
     command — no schedule write here, so no second Undo step; refused (he is already in it), the place stays armed,
     as for the refusals above. A placeholder is the row's own: re-aimed at the row's "+ add" and written as ever. */
  /* (…since the one-rule build, step 2 (c): EVERY input's row, and a placeholder asks the same door — it is no longer
     re-aimed at anybody's extras; ui/reqdoor.ts, through HOOKS.inputRow) */
  if(HOOKS.inputRow){
    const a=HOOKS.inputRow.write(key,id);
    if(a==='refused')return false;
    /* THE DOOR'S FOURTH ANSWER ([OIL-ASK-NOTIFY] — owner D783): the add raises the OIL question, so NOTHING was written
       and it waits on the answer. The place stays armed and the drawer stays up, as for a refusal; when the answer
       comes and he is in, this tap's own ending runs — the arm put down, the drawer parked, the "is he busy" note
       against the warnings as they are THEN (Fable's read of the plan, A3, A4). */
    if(a==='asked'){
      const armed=key;
      if(OILWAIT){
        OILWAIT.pre=()=>WARN;
        OILWAIT.post=(wb:any,landed:string|null)=>{
          if(armedKey()===armed)armDrop();
          if(isPhone())document.body.classList.remove('ros-open');
          paintArm();
          if(landed)flagDrop(wb,keyDay(landed));
        };
      }
      return false;
    }
    if(a==='done'){armDrop(); if(isPhone())document.body.classList.remove('ros-open'); paintArm(); flagDrop(warnBefore,keyDay(base)); return true;}
  }
  /* the place he LANDED on — the question after the write is asked of it, not of the row's "+ add" (slots.ts
     lastFilled; [CROWD-SWAP-SAYS-BUSY]): asked of the row, an ordinary add would read as a second copy of him */
  let landed:any=base;
  if(/\.\+$/.test(key)){fillSlot(key,id); landed=lastFilled()||key;} else setSlotVal(key,id);
  armDrop();
  /* a successful fill PARKS the drawer (owner, 8 Aug 26): the point of
     planting is seeing the puck land, and the open drawer covers it. */
  if(isPhone())document.body.classList.remove('ros-open');
  afterSchedMutate(); paintArm();
  /* THE DELTA SPEAKS FIRST (5 Sep 26): whatever the one validate() above
     raised that was not there before — on any day, any seat — in its own
     words; slotBar's reason is the fallback, "planned" the all-clear. Same
     order as drag.ts's done(), so the two ways of planting a man agree. */
  if(flagDrop(warnBefore,keyDay(base)))return true;
  const why=slotBar(id,landed);
  if(why)toast(`${PEOPLE[id].cs} — ${why}`,'warn');
  else toast(`${PEOPLE[id].cs} planned`);
  return true;
}
/* what a slot is called, for the picker's title.
   NOT the same function as engine/editlog.ts's keyLabel, which answers a
   similar question for the changes list, and deliberately so: this one emits
   HTML with inline styles and covers only the crew keys, that one is plain
   text and covers the whole grammar — and it lives in the engine, which
   cannot import this module. If a THIRD caller ever wants a name for a slot
   key, fold this into keyLabel rather than adding another. */
export function slotTitle(key:any){
  const k=String(key);
  if(k.indexOf(':')<0){const a=k.split('.');
    const f=(((DAYS[+a[0]]||{}).waves||[])[+a[1]]||{formations:[]}).formations[+a[2]]||{};
    /* a line with no callsign or mission yet (every new line is blank) names the seat alone — "Planning FCP", never a
       dangling "FCP ·" (owner D1119, 21 Oct 26) */
    const lbl=[f.cs,f.msn].map((x:any)=>String(x||'').trim()).filter(Boolean);
    return `${a[4]==='p'?'FCP':'RCP'}`+(lbl.length?` · <span class="mono" style="color:var(--ink-3)">${esc(lbl.join(' '))}</span>`:'');}
  const p=k.slice(0,k.indexOf(':')), a=k.slice(k.indexOf(':')+1).split('.');
  /* the reassign-a-puck arm (inputedit.tsx's reassignInput) — 'iu:<iid>',
     no day component, since one input can be filed on several loaded days at
     once and none of them is more "its" day than another */
  if(p==='iu'){
    const at=iuParts(k), inp=at?INPUTS.find((i:any)=>i.iid===at.iid):null, who=inp?(at&&at.person?at.person:leadOf(inp)):null;
    return inp?`Unavailable · <span class="mono" style="color:var(--ink-3)">${esc(PEOPLE[who]?PEOPLE[who].cs:String(who))}</span>`:'Unavailable';
  }
  const d=DAYS[+a[0]]||{};
  try{
    if(p==='d')return `Duty · <span class="mono" style="color:var(--ink-3)">${esc(d.dutywaves[+a[1]].rows[+a[2]].role)}</span>`;
    /* an ALL / ALL AVAIL input's row is on the Common Programme (owner D955, D958) */
    if(p==='g')return `${onCommon(d.ground[+a[1]])?'Common':'Ground'} · <span class="mono" style="color:var(--ink-3)">${esc(d.ground[+a[1]].prog)}</span>`;
    if(p==='a')return `Programme · <span class="mono" style="color:var(--ink-3)">${esc(d.allhands[+a[1]].prog)}</span>`;
    if(p==='s')return `Sim · <span class="mono" style="color:var(--ink-3)">${esc(String(a[1]).toUpperCase())} ${esc(d.sims[a[1]][+a[2]].label||'')}</span>`;
  }catch(_){}
  return 'Assign crew';
}
/* [ARCH-STACK] follow-up #1: afterSchedMutate is the durable-write epilogue for
   the ~40 board sites that mutate the model in place then repaint (rows A/A2/B).
   It now runs THROUGH the injected backstop (runSchedEpilogue): outside a command
   the layer self-wraps this body in a `sched.mutate` command so the preceding
   board mutation reaches the change stream; unwired (headless / pre-boot) it runs
   raw exactly as before. The RAW body is exported for the probe bridge (R2-09),
   which needs a path that does NOT open a command for fixture setup. */
export function afterSchedMutate(){ runSchedEpilogue(rawSchedEpilogue); }
export function rawSchedEpilogue(){
  /* an armed place whose row is no longer the row that was armed is put down (armStale, above) */
  if(armStale())disarmSlot();
  /* an edit that restored a field to its issued value must not keep its dotted
     "changed" mark (owner, 16 Aug 26). noteChange raised the mark before the
     value landed; now the write is in, the marks of each published day it touched are
     made again from what the day differs by (engine/drafts.ts — [UNPUBLISH-MARKS],
     1 Jan 27), BEFORE markEdit's histPush so those marks are what undo captures. */
  reconcileIssuedMarks();
  markEdit();
  /* Delete a puck while its person is selected and the selection goes with it —
     for every day, not just the one you deleted from. Counting rather than
     watching each delete path catches all of them: clearing a slot, right-click,
     dragging to the bin, removing a line, removing a whole wave. */
  if(SELID){ const n=personCount(SELID); if(n<SELSEEN)selDrop(); else SELSEEN=n; }
  /* AND the same for an ARMED SLOT. Deleting the line, formation or wave a slot
     is armed on used to leave ARM pointing into thin air: the next palette tap
     threw out of flyRef and planted nobody, and — worse — when the index was
     since taken by a DIFFERENT row it planted the name there silently, with a
     success toast and the amendment mark on the wrong key. histApply and the
     board's day tabs already disarm for exactly this reason. */
  if(ARM&&!armTargetExists(ARM.key))disarmSlot();
  /* a reorder can strand an armed slot on a row that still EXISTS but is no
     longer the one that was armed — armTargetExists alone cannot see that
     (see engine/reorder.ts's REORDERED_DI comment). Popped UNCONDITIONALLY,
     never inside the `ARM&&` short-circuit: skipping the read whenever
     nothing is currently armed would leave a stale day index sitting there
     for the NEXT arm to trip over, on a mutation that never reordered
     anything itself. */
  const reorderedDi=popReorderedDay();
  if(ARM&&ARM.di===reorderedDi)disarmSlot();
  validate();
  if(SBDAY!=null)renderScheduler();
  if(CURPAGE==='editsched')renderEditWeek();
  if(CURPAGE==='viewsched')renderSchedule('vWeek',false);
}
