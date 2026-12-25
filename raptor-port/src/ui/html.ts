import { requestOfBox } from '../engine/overlay'
import { rowPeopleDrawn, inputRowSeveral, onCommon } from '../engine/grouprows'
import { DAYS } from '../engine/data'
import { ridKey, posKey } from '../engine/rowids'
import { noteText } from '../engine/note'
import { PEOPLE, isSpecial, whoId, QCHIP, QCLASS, LEVELNAME, byCrew, sansOn } from '../engine/people'
import { personShown, briefLeadShown, withFaceAttrs, withDrawDay } from '../engine/faceattrs'
import { odOut, isOD, listedPersonal, listedUnavail, INPUTS, sansFaceShown, idsOf, inputsOn, remarksShown, remarksTyped, tillOf, shortYear, inputOnAny, withFrozenInputs, inputReadPass, inputCoversDate, inpLabel, inpKindTag, inpId, inpTimeText, isOffType, offWord, isLeave, isDownchit, isPersonal, isUnavail, isSansAvail, isUpchit, sansBadge, sansAvailOn, sansWindow, sansLetters, isLateInput, lateNote, facesOf, facesDrawn, iuTail } from '../engine/inputs'
import { unavailFaces } from '../engine/rowinput'
import { isStandalone, scSpare, dayCount, mColor, saExempt, saFlies, saAnyFlies, saTyped, saDeskFlies, SAWAVE } from '../engine/waves'
import { LINE_NOTES,noteWave,reportingIssuesForWave,type ReportingIssue,readLine,callsignsOf,intimeFold,stated,REPORTING_LABEL,REPORT_WORD } from '../engine/reporting'
import { waveInTime } from '../engine/events'
import { parseHM, hhmm, hm24, minus } from '../engine/time'
import { slotVal, txtGet, TIME_TXT, whoArr, rowCrew, rowRef, acceptedDay } from '../engine/slots'
import { rowElsewhere, isoDayWords } from '../engine/weekstash'
/* RANK left with the focus-scoped trace: ranking the CR chip against the day's
   own worst is traceLeads' job now, in the engine, so both the chip and the
   click that follows it read one test */
import { WARN, sevOf, chipOf, dashOf, traceOf, traceLeads, traceChip, traceIx, tracesOn, restTraceEntries, chipText, wlbl, WCODE, SEVWORD, CHIP_LABEL, ordinal, withOfficialWarn, officialWarn, fltNoLen, fltNoLenMsg, versionFaceWarn, withVersionWarn } from '../engine/validate'
import { availByWave, personBusy, dayOff, dayEngaged, personWarns, dayTasked } from '../engine/avail'
import { SCHED, alAttr, alcAttr, withFaceVer, dayApproved, dayCurVer, dayPendCount, dayShownPendCount, dayDelta, dayDiscardCount, alColor, signOf, signMissing, signShown, signPeople, SIGN_ROLES, daySigned, nextSeq, dowShort, alCount, daySnapOf, dayVersions, bookTail, verLabel, protectedWeek, notYetSigned, verSigners, publishReadPass, unpublishBackTo, unavRowWaits, dayHasChanges, inpAlAttr } from '../engine/publish'
import { timeGapsOf } from '../engine/timegaps'
import { verSeq, dayIso, isValidVerId } from '../engine/verid'
import { rosterOf } from '../engine/roster'
import { UNIT } from '../engine/unitview'
import { dayDrafts, curDraftId, isDraftVer, draftVerLabel } from '../engine/drafts'
import { keyDay } from '../engine/keys'
import { VCONF } from '../engine/rules'
import { esc, escMsg, SBDAY, shownFocus, PFOCUS, DWOPEN, DPREV, AVSHUT, PIOPEN, VWORK, CURPAGE, lateShown, restArmed, unpubArmed, notePub, stSavedOn, displayedBundle, WARNOFF } from '../state/view'
import { shownWarns, hideTitle, hideKey } from '../engine/warnhide'
import { canEditSched } from '../state/auth'
import { mayReadMedicalOf, isMember } from '../state/perms'
/* who else the scheduler's sign-off boxes offer — a Plan holder and a master admin (R8, D2245): handed to the engine as it loads */
import '../state/sign-more'
import { chgDayNew, chgDayHasLines } from './changesmodel'
import { HOOKS } from '../engine/hooks'
import { oilBarOf, oilItemOfKey, inputItemKey, oilSentinelSummary, oilFromWords } from './oilmode'
import { oilReadPass } from '../engine/oilev'
import { STORE_CFG, groundOrder, secOrder } from '../engine'
import { glyphSvg, EYE_INNER, RESET_INNER, HIST_INNER } from './glyphs'
import { weekLockReason } from '../engine/quarantine'
import { CURWEEK } from '../engine/waves'

const editMode=()=>HOOKS.editMode()

/* =====================================================================
   VERSION PREVIEW — render a day as a published snapshot instead of live
   PV is true only while a preview build is in flight. It suppresses the two
   things a snapshot must not touch: WARN reads (warnings are live-model state;
   validating a snapshot would clobber WARN for every surface — the
   no-validate-on-repaint rule) and the write surfaces (data-slot / draggable —
   those keys address the LIVE model, so acting on them from an old rendering
   would edit today's schedule while showing yesterday's).
   ===================================================================== */
/* PVQ — the QUIET flavour of PV (owner, 15 Aug 26): the view page's issued
   DEFAULT for a published day renders through the same withDaySnap freeze,
   but it is not a "preview" the viewer chose — it IS that page's normal
   answer. So under PV&&PVQ the banner and Restore button are withheld (the
   day head's own "✓ Published" stamp + version chip + picker are the
   labelling) and the section class reads `issued`, not `preview`, so the
   preview dimming and its CSS never apply to the page's default face. */
let PV=false, PVV:any=null, PVQ=false
/* is a VERSION being drawn right now (a look at an older version, a saved plan, or the view page's issued face)? The
   changes window's OG tag asks, so a preview never wears "new to you" ([DRAFT-PENDING], Fable P4) */
export const inVersionLook=()=>PV
/* OFW — the OFFICIAL-FLAGS overlay (published-schedule flagging, §5.4/§8). A
   published day's frozen face renders under PV (content frozen, write surfaces
   stripped) but must now SHOW the flags of its issued version. OFW says "show the
   flags on this frozen face"; dayIssuedHTML pairs it with withOfficialWarn so the
   flags read are the OFFICIAL bundle's, matching the frozen text under them. The
   PV null-gates below become `PV&&!OFW` so the frozen face flags while every other
   preview (an old AL, a parked draft: a past version is read, not checked) still
   shows none. The write surfaces (data-slot / data-drag) stay gated on PV alone —
   OFW never re-enables editing. */
let OFW=false
/* the LIVE unpublished-edit count captured by withDaySnap BEFORE it zeroes
   pending — what the discard-confirm button must show (P2-IMPL-09). Read only
   under PV; withDaySnap sets it before the swap and restores it in finally. */
let PVND=0
/* …and the day's own "N pending" — the count the working copy's head shows — captured with it ([LOOK-PENDING-COUNT], 2 Nov 26).
   The two differ on purpose: a load leaves a member's own input alone (D863), so it is pending but not discarded. */
let PVPC=0
/* THE READ-ONLY DAY WITH ITS ADDRESSES ON ([VIEWONLY-CHANGE-JUMP]) — a copy never shown: a press on a change draws the day
   once more to find where that change stands (ui/viewland.ts). `adr` is asked wherever a box is drawn read-only that Edit
   Schedule draws with an address, and answers '' in every ordinary draw, so the page prints none; and nothing under PV — a
   version's boxes are not the working copy's. A new read-only box asks it too (the roll-call: viewjump.test.tsx). */
let ADR=false
const adr=(key:any)=>ADR&&!PV?` data-bfld="${esc(key)}"`:''
export function viewDayAddressed(di:any):string{
  ADR=true
  try{return viewDayHTML(di)}finally{ADR=false}
}
const sev=(di:any,id:any)=>(PV&&!OFW)?null:sevOf(di,id)
/* THE PREVIOUS-DAY TRACE (owner, 6 Aug 26; made a standing mark 6 Aug 26).
   A crew-rest breach is raised on the day the man is told to report, but the
   day a scheduler can still FIX is the one before — so that day carries the
   mark: a dotted ring, a CR label, and the leave-by time, painted the moment
   the week renders. It used to appear only while the warning was focused,
   which meant you had to already know about the breach to be shown its cause.
   Model state now (validate() files every breach against its previous day and
   publishes it as WARN.trace), so this re-derives nothing — and PV still gets
   nothing at all, because a frozen snapshot must not read live WARN. */
const traceHit=(di:any,id:any)=>(PV&&!OFW)?null:traceOf(di,id)
/* the flag the puck prints: the day's own worst chip, or CR where this day
   caused tomorrow's breach and the man carries nothing louder of his own.
   traceLeads applies exactly that test, and interactions.ts routes the click
   by the same call, so the chip and the warning it opens cannot disagree. */
const chip=(di:any,id:any)=>{ if(PV&&!OFW)return null
  const t=traceLeads(di,id); return t?traceChip(t):chipOf(di,id) }
const dsh=(di:any,id:any)=>(PV&&!OFW)?false:dashOf(di,id)
/* A PUCK'S FOUR WARNING MARKS, the week's reading, for the scheduler BOARD too (owner, D94, 25 Sep 26 — "make the
   board draw the dashed and dotted rings, like the edit week?" "1. yes"). The board drew every ring solid: its
   seats passed no dash and no trace, so a sanctioned late show rang solid and the day causing tomorrow's crew-rest
   breach rang not at all. ONE reading, so the two surfaces cannot drift: the severity, the printed flag (the
   trace's CR / 7 caption where the trace owns it — traceLeads, via chip), the dash and the trace. `off` is the
   caller's own "no marks here" (a frozen preview, a read-only row) — exactly what it gated before. */
/* THE AMBER TIME BOX OF A NOUGHT-MINUTE LINE IS THAT WARNING'S FLAG ([WARN-HIDE-KEPT], owner D469, 1 Oct 26 — "if it's
   hidden, the pucks shouldn't have flagging for that specific item"): it is drawn off the rule itself (fltNoLen), not
   off the warning list, so it asks the list whether THAT line's warning is hidden — found by the warning's own slot key
   (`ff:<di>.<gi>.<li>.ld`, the key the validator files it under). One body for the week and the board. Under a
   saved-plan preview the mark stays as it always was: a plan is drawn with no warnings to ask (a look at a published
   version wears its flags — OFW — and asks that version's own list). */
/* TWO LINES WORDED ALIKE (rules check F3, 11 Nov 26): the rules keep ONE warning for two lines whose sentence is the
   same — no callsign, one wave, the same time — filed under the FIRST line's key, so a hide asked by key alone plained
   the first line's box and left the second flagging. A hide is tied to the warning's words (engine/warnhide.ts), so the
   box also asks for a hidden warning carrying THIS line's own words, as the next-week preview already does (ui/peek.ts). */
export function fltNoLenShown(di:any,fp:any,f:any,pv?:any){
  if(!fltNoLen(f))return false;
  if((pv||PV)&&!OFW)return true;
  const g=WARN.byDay&&WARN.byDay[+di];
  const gi=+String(fp).split('.')[1], wv=((DAYS[+di]||{}).waves||[])[gi]||{}, msg=fltNoLenMsg(f,wv);
  return !(((g&&g.warns)||[]) as any[]).some((w:any)=>w.off&&w.code==='FLT_NO_LEN'&&(w.key===`${fp}.ld`||w.msg===msg));}
export function puckMarks(di:any,id:any,off?:any){
  /* …except where the face being drawn wears its flags (OFW — an issued face, or a look at a published version, D187) */
  if(off&&!OFW)return {sev:null,flag:null,dash:false,trace:null}
  return {sev:sev(di,id),flag:chip(di,id),dash:dsh(di,id),trace:traceHit(di,id)}
}
/* the ONE place the snapshot may stand in for the live model. finally is not
   optional: a throw mid-build with the swap live would leave the old day
   installed as the real schedule — a silent history rewrite on the next
   validate. */
export function withDaySnap(di:any,ver:any,fn:any){
  const snap=daySnapOf(di,ver)
  if(!snap)return fn(false)
  /* capture the LIVE discard count BEFORE the swap zeroes pending (P2-IMPL-09) —
     the confirm button reads it as PVND, so it never shows "Discard 0 edits". */
  /* PVPC only for a look (PV && !PVQ): the issued face shows no count, and View-only Sched draws every published day
     through here on every redraw — the full comparison there would be thrown away (the fresh read's F1, 2 Nov 26) */
  const nd0=dayDiscardCount(di,ver), pc0=(!PVQ&&dayApproved(di))?dayShownPendCount(di):0
  const d0=DAYS[di], c0=SCHED.changes, p0=SCHED.pending, nd=PVND, pc=PVPC
  DAYS[di]=snap.d; SCHED.changes=snap.c||{}; SCHED.pending={}
  PV=true; PVV=ver; PVND=nd0; PVPC=pc0
  /* …and an ISSUED version stands in its inputs too ([LEAVE-LATE-PUBLISHED], owner D177–D179): every reader of this
     face — the Unavailable block, the ⓘ panel's counts, the LATE badge, the SANS rows, the board's panels, the ALL
     AVAIL window through withChipWorld — reads the inputs the version was issued with (engine/inputs.ts inputsOn). A
     parked plan carries none (it is a working alternative, not a document) and reads the live inputs, as before. */
  const inp = snap.inp && snap.d && snap.d.dt != null ? { [snap.d.dt]: snap.inp } : null
  /* …and the version itself, for which of its marks are older ([AL-LOOK] step 2, D2970: the version on screen is that
     face's newest — engine/publish.ts withFaceVer, restored with the rest of the swap) */
  try { return withFaceVer(di, ver, () => withFrozenInputs(inp, () => withFaceAttrs({ pa: snap.pa, rv: snap.rv, ros: snap.ros }, () => fn(true)))) }
  finally { DAYS[di]=d0; SCHED.changes=c0; SCHED.pending=p0; PV=false; PVV=null; PVND=nd; PVPC=pc }
}
/* [ALL-AVAIL-WINDOW] — THE WORLD A COUNT CHIP WAS DRAWN IN, replayed for the
   window its tap opens (Fable S3, 23 Sep 26). A chip is drawn in one of three
   worlds and says which: the working copy (no version); a version preview — a
   past AL, a parked plan — which reads and does not check (PV: no flags); or
   the view page's ISSUED FACE, which wears its OFFICIAL flags (PV + OFW +
   withOfficialWarn, exactly as dayIssuedHTML builds it). The window used to
   replay only the first step — its crowd came through withDaySnap — and read the
   flags, the figures and the puck marks from the LIVE day, so an issued list
   wore today's warnings and today's money. Replaying the whole world gives every
   reader inside the window the answer the chip's own face showed, with no reader
   needing to know.
   `fn(false)`: the version no longer resolves (unpublished, undone). It runs in
   the LIVE world, so the caller must treat it as GONE and read nothing. */
export function withChipWorld<T>(di:any,ver:any,ofw:any,fn0:(ok:boolean)=>T):T{
  /* …AND THE DAY ITSELF (D2313): the window's pucks show each man as he was ON this day — a man since made SANS stands
     in an earlier day's crowd as the regular he was, so his puck there wears no SANS line (engine/faceattrs.ts
     withDrawDay; an issued version's own kept answer still wins inside it) */
  const fn=(ok:boolean):T=>withDrawDay(dayIso(String(CURWEEK),+di||0),()=>fn0(ok));
  /* no version, official world: the view page's draft day (Fable F6) */
  if(!ver)return ofw?withOfficialWarn(()=>fn(true)):fn(true)
  if(!ofw)return withDaySnap(di,ver,(ok:any)=>fn(!!ok))
  const q=PVQ,o=OFW
  PVQ=true; OFW=true
  try{ return withDaySnap(di,ver,(ok:any)=>ok?withVersionWarn(di,ver,()=>fn(true)):fn(false)) }
  finally{ PVQ=q; OFW=o }
}
/* A LOOK AT A PUBLISHED VERSION WEARS ITS WARNINGS (owner, D187, 26 Sep 26 — "Q5 it should"): the edit week's and the
   board's eye-marked look at a published version draws the rings, flags and warning list that version shows
   (engine/validate.ts versionFaceWarn — the current version as View-only Sched draws it; an older one as it went out).
   Called INSIDE withDaySnap. OFW turns the preview's flags on — never its editing: the write surfaces stay gated on PV.
   A parked plan, and a version with no warnings kept, stay flag-free, as every preview was before. */
export function withVersionFlags<T>(di:any,ver:any,fn:()=>T):T{
  if(!versionFaceWarn(di,ver))return fn()
  const o=OFW; OFW=true
  try{ return withVersionWarn(di,ver,fn) } finally{ OFW=o }
}
/* the version a day's face shows on View-only Sched when it is a published day's ISSUED face (viewDayHTML's
   first branch → dayIssuedHTML: the current issued version) — else null. A reader of that face (the ⓘ panel)
   replays it with withChipWorld(di, ver, true, …) and so reads the same document with the same official
   flags, never the working copy behind it (the amendment re-test's final read, Astra #2, 24 Sep 26: the ⓘ
   there totalled the working copy's waves, aircraft, duties and crew, to members too — AM5, AM24). */
export function issuedFaceVer(di:any){di=+di;
  return (CURPAGE==='viewsched'&&dayApproved(di)&&!VWORK.has(di)&&!protectedWeek())?dayCurVer(di):null}
/* THE VERSION A DAY'S FACE SHOWS RIGHT NOW, for the Traffic window ([TRAFFIC-FROZEN] — the code reads of chat 240: Fable
   F1, the fresh Opus's finding 1). The same cases the builders draw: View-only Sched's published day its issued version
   unless "Working draft" is chosen (viewDayHTML), a draft day a saved plan it is previewing (ruled D3172: the plan on
   screen, not the live plan); Edit Schedule and the board
   the version or plan a look is on (DPREV). null = the live working copy. The window opened on one face closes once this
   no longer names its version (ui/Modals.tsx airGo), so it never stays up over a face showing another copy. */
export function airFaceVer(di:any):string|null{di=+di
  if(CURPAGE==='viewsched'){
    if(dayApproved(di)){ if(VWORK.has(di))return null; const v=dayCurVer(di); return v==null?null:String(v) }
    const v=DPREV.get(di); return isDraftVer(v)&&daySnapOf(di,v)?String(v):null
  }
  return DPREV.has(di)?String(DPREV.get(di)):null
}
export function dayPreviewHTML(di:any,ver:any,edFallback:any){
  return withDaySnap(di,ver,(ok:any)=>ok?withVersionFlags(di,ver,()=>dayHTML(di,false,true)):dayHTML(di,edFallback,true))
}
/* an APPROVED day whose issued snapshot cannot be resolved — a legacy /
   unsupported book, whose 'orig'/numeric identities no longer resolve. The crew
   must NOT be shown the live working DRAFT under a "Published" label
   (P2-REREVIEW-06); render an explicit, read-only unavailable notice instead. */
/* the ONE quarantine notice sentence, shared by the week's dayUnsupportedHTML and
   the board's own guard (board.ts:boardHTML) so the two surfaces can never drift
   (Q2R-06). */
export const QUARANTINE_NOTE = "This day's published schedule was created by an older version of the app and can't be shown here. It has not changed — open it on the device that created it."
/* A WEEK WHOSE SAVED COPY CANNOT BE READ SAYS SO (owner D1785, 8 Nov 26 — "All as recommended", the pictures round's
   question 6): on each day, one paragraph, as drawn — what happened, that nothing is lost, and the one thing a person
   can do, report it (Help's "Report a problem": "The schedulers see every report"). It replaces, for that case only, the
   words above, which blamed an older version of the app and sent him to a device that never made it. A week an older
   version did publish keeps them, and so does an approved day of an ordinary week with no issued copy to show
   (dayIssuedHTML's ver==null branch below) — neither is a saved copy that will not read. ONE function, read by the
   week's dayUnsupportedHTML and the board's guard (board.ts boardHTML), so the two surfaces still can never drift. */
export const UNREADABLE_NOTE = 'This week’s saved copy could not be read, so it can’t be shown. The saved copy is kept as it was. Report it with “Report a problem” on the Help page.'
export const quarantineNote = () => protectedWeek() && weekLockReason(CURWEEK) === 'unreadable' ? UNREADABLE_NOTE : QUARANTINE_NOTE
function dayUnsupportedHTML(di:any){
  const d=DAYS[di]
  return `<section class="day ${d.today?'today':''} dok issued" data-day="${di}">`
    +`<div class="day-head"><span class="dow di-open" data-dayinfo="${di}" title="Day details">${d.dow}</span>`
    +`<span class="dt di-open" data-dayinfo="${di}" title="Day details">${esc(shortYear(d.dt))}${d.today?' · Today':''}</span></div>`
    +`<div class="dprev-bar">${quarantineNote()}</div>`
    +`</section>`
}
/* the VIEW page's default render for a PUBLISHED day (owner, 15 Aug 26): the
   frozen issued document, not the live working copy — a scheduler's
   in-progress edits stay invisible to viewers until the next AL goes out.
   Quiet mode (PVQ above): no preview banner, no Restore, class `issued`. */
export function dayIssuedHTML(di:any){
  /* Classify AUTHORITY by the WEEK/BOOK, never by whether verIds resolve
     (P2-REV2-03): an unsupported book (wrong amV, or content filed under the
     wrong week) can still carry valid verIds a changed draft resolves — but it is
     NOT authoritative and must never be shown as the issued document. Show the
     unavailable notice for an approved day; the plain draft for a never-approved
     one. Checked BEFORE dayCurVer so a resolvable-but-unsupported record can't slip
     past the ver==null branch below. */
  /* a PROTECTED week shows the unavailable notice for EVERY day, not only its
     approved ones (P2-QREV/Fable-7): an unreadable/damaged book loads the SEED as
     a placeholder whose days are unapproved, so the old `dayApproved ? notice :
     seed` reading rendered that seed as if it were the real schedule, with no
     indication the week is quarantined. The whole book is frozen, so the whole
     week reads as unavailable. */
  if(protectedWeek())
    return dayUnsupportedHTML(di)
  const ver=dayCurVer(di)
  if(ver==null){
    /* an approved day with NO resolvable issued snapshot is a legacy/unsupported
       book — show the unavailable notice, NEVER the live draft (P2-REREVIEW-06).
       A never-approved day (not reached from ViewWeek) keeps the plain render. */
    return dayApproved(di)?dayUnsupportedHTML(di):dayHTML(di,false)
  }
  /* the issued face now OVERLAYS the OFFICIAL flags (§5.4/§8): OFW un-suppresses the
     flag helpers + warning list on this frozen face, and withOfficialWarn points the
     warning reads at the FACE — the warnings this version stored when it went out
     ([LEAVE-LATE-PUBLISHED], D179: frozen, as its content is) — so the flags match the
     frozen text. Content stays byte-frozen (PV) and the write surfaces stay stripped
     (PV alone gates those). */
  /* the "Not Yet Signed" marker is a WORKING-COPY affordance only (owner, 16 Sep 26):
     the published/issued face stays TRUE until the working copy is published, so marking
     it "not yet signed" was confusing. dayHTML renders it only when !PV (the edit/working
     face); the issued face (PV, here) never does — so nothing is captured across the swap. */
  PVQ=true; OFW=true
  try{ return withDaySnap(di,ver,(ok:any)=>withOfficialWarn(()=>ok?dayHTML(di,false):dayHTML(di,false))) }
  finally{ PVQ=false; OFW=false }
}
/* THE VIEW-ONLY WEEK'S per-day render (owner, 16 Sep 26 — [CRP-FLAG] Item 2).
   Extracted from ViewWeek.tsx so the view page and its pins share ONE dispatch,
   not a mirror that can drift (the drift-seam doctrine). ASSUMES THE VIEW PAGE:
   ViewWeek gates on CURPAGE==='viewsched' before calling this, so it needs no page
   check of its own — but state/view.ts:dayDisplaysOfficial (the mirror the click and
   details consumers read) DOES add that page gate. Don't reuse viewDayHTML off the
   view page, or the render and the click-world mirrors diverge (Fable CRP-I2-R3-001). Per day:
   · a PUBLISHED day → its ISSUED face (dayIssuedHTML), unless the viewer has
     peeked the working copy (VWORK) — then the live working render, which carries
     its own "Working draft" stamp.
   · a DRAFT day → the live working render, but with its FLAGS resolved in the
     OFFICIAL world (withOfficialWarn). A draft has no issued content of its own,
     so its CONTENT is the working draft either way; but a CROSS-DAY rule (the
     7-day run, crew rest over a week/day boundary) must reference a PUBLISHED
     neighbour at its ISSUED version. Without this, an unpublished working-copy fix
     to that neighbour — e.g. taking a man off a published Monday's live copy —
     silences a breach the issued schedule still carries, on the very day it lands
     (a draft Sunday). When nothing published in the dependency window diverges,
     OFFICIAL aliases WORKING and this wrap is a no-op, so the ordinary week stays
     byte-identical (parity untouched). The EDIT week deliberately does NOT wrap:
     there the working copy IS the truth, so the scheduler sees their pending fix
     clear the breach — their live preview. A DPREV draft PREVIEW keeps its
     content-swapped render as-is (its flags were computed on the live day, not
     the previewed snapshot), so it is left un-wrapped. */
export function viewDayHTML(di:any){
  /* (the guest's branch here — a person waiting reading the issued face only — went with the guest view, his D2239
     of 20 Nov 26: nobody but an admin or a member is shown the schedule) */
  if(dayApproved(di)) return VWORK.has(di)?dayHTML(di,false):dayIssuedHTML(di)
  const ver=DPREV.get(di)
  if(!isDraftVer(ver)) return withOfficialWarn(()=>dayHTML(di,false))
  if(!daySnapOf(di,ver)){ DPREV.delete(di); return withOfficialWarn(()=>dayHTML(di,false)) }
  return withDaySnap(di,ver,()=>dayHTML(di,false))
}
/* THE PLANS SELECTOR (owner, 15 Sep 26 — the day-head redesign, LOCKED spec
   docs/superpowers/specs/2026-09-15-plans-selector-redteam.md). ONE white
   button per day whose LABEL is what you are looking at, opening a menu
   (board.ts's planMenu) that both switches plans and previews issued versions.
   It REPLACES three older controls at once — the green "Live copy" pill, the
   "Drafts" button and the grouped <select data-dver> — so the day head reads as
   one thing, not three. Shared verbatim by the week's day head and the board's
   sign strip (A5), ONE body so the two surfaces can never drift.
   The label:
     · previewing an issued version → amber, the line eye then "AL2" (what you are viewing) — the eye the
       wave templates window draws (ui/glyphs.ts EYE_INNER), never a typed one, which an iPhone draws as a coloured
       emoji (owner D1792 (a), 8 Nov 26)
     · a named plan is live         → the plan's name ("Plan B")
     · otherwise                    → "Live working copy"
   It ALWAYS renders (it is also the "+ Alt Plan" entry point), which is why it
   lives inside the day head's already-excised .dhtpl span — the byte-parity day
   head is untouched (A6). Long plan names are clamped in CSS with the full name
   in the tooltip (A8). */
/* THE SAVED-PLAN BANNER NAMES THE WORKING COPY ([PLAN-BANNER-IN-USE], his D3171 / D3173, 3 Dec 26). A look at a saved
   plan (View-only Sched's plan picker; the edit surfaces' banner is reached by no screen today, [PLAN-BANNER-DOOR])
   also says which plan is the day's working copy — the one the scheduler has selected — so nobody briefs off a spare
   plan unawares. "Working copy", never "primary" or "set to be published": a scheduler drafting may switch plans, so
   the app holds no decision until Publish (his correction). One wrapper, so the sentence wraps as one line on a phone.
   Nothing when the selected plan is unknown (a stale stamp) or is the plan on screen. Shared with the board's banner. */
export function planBannerUse(di:any,pvv:any,yours:any){
  const t=dayDrafts(di).find((x:any)=>x.id===curDraftId(di))
  if(!t||'d:'+t.id===pvv) return ''
  return ` <span class="dprev-s dprev-use"><b>${esc(t.name)}</b> is ${yours?'your':'the'} working copy.</span>`
}
/* EVERY LOOK BANNER READS AS ONE SENTENCE (his D3272, 4 Dec 26 — "can they fit into 1 row?", then "Yes, every version").
   The bar is a wrapping flex row (its eye, its buttons), so words written straight into it became separate flex pieces:
   9px between "Viewing", the bold name and "— read-only", and a sentence dropping whole onto a row of its own. All the
   words now sit in ONE .dprev-txt wrapper; each sentence is its own .dprev-s, kept whole — it shares the row where
   it fits and otherwise moves down whole; a no-break space keeps "— read-only" on its name's line. `sents` are the
   sentences' HTML, already escaped; a sentence already wrapped (planBannerUse's) passes through as it is. Shared with
   the board's banner (SchedBoard.tsx).
   Chat 249's walk of it (4 Dec 26) found the eye standing alone beside "← Back to live copy" with the words a row below
   (the board's narrow column), the words squeezed to three rows between the two buttons (the desktop week), and
   "read-only" breaking at its hyphen (a phone). So the eye and the words are ONE piece of the bar, .dprev-say. Since his
   D3228 (4 Dec 26, "E with wording B") the bar is one flow of text (03-week.css): Back, the eye and the first words
   share a row, the sentences run on under Back, and the button floats right at the end of the last line where it fits,
   else on a row below. "— read-only." / ": read-only." / "— not issued" is set in an unbreakable .dprev-nw by pvNoBreak,
   so a dash or a colon never starts a line. `eye` draws the look's eye (the working-draft face has none). */
export function pvNoBreak(s:string){ return `<span class="dprev-nw">${s}</span>` }
export function pvBannerText(sents:any[],eye=true){
  return `<span class="dprev-say">${eye?glyphSvg(EYE_INNER,'pveye'):''}<span class="dprev-txt">${sents.filter(Boolean).map((s:any)=>{
    const t=String(s).trim()
    return t.startsWith('<span class="dprev-s')?t:`<span class="dprev-s">${t}</span>`
  }).join(' ')}</span></span>`
}
export function planSelectorHTML(di:any,cls?:any){
  di=+di
  const pv=DPREV.has(di)
  const sel=dayDrafts(di).find((t:any)=>t.id===curDraftId(di))
  const label=pv?`${glyphSvg(EYE_INNER,'pveye')} ${esc(draftVerLabel(di,DPREV.get(di)))}`
    :sel?esc(sel.name)
    :'Live working copy'
  const title=pv?`Viewing ${draftVerLabel(di,DPREV.get(di))} — tap to switch plan or look at another version`
    :sel?`${sel.name} — tap to switch plan or look at another version`   /* A8: the full plan name in the tooltip, since the label clamps at 150px */
    :'Switch between your plans, or look back at an issued version'
  return `<button class="planselbtn${pv?' pv':''}${cls?' '+cls:''}" data-planmenu="${di}" title="${esc(title)}"><span class="psl">${label}</span><span class="psc">▾</span></button>`
}
/* THE ISSUED-VERSION TITLE TAG (owner, 15 Sep 26). A green tag beside the day
   title naming the issued version (ORIG / ALn) once the day is published, a
   dashed "DRAFT" tag while it is not. It REPLACES the "✓ Published · ALn" pill
   that used to ride the publish stamp (dayStatHTML) — the day's publish STATUS
   is now the tag, and the publish ACTIONS (Publish day / Publish AL) stay as
   buttons. It names the LIVE issued version (dayCurVer), so under a preview it
   still says what the day IS while the selector says what you are viewing.
   Edit-surface only: it rides the excised .dhtpl on the week and the board's
   own sign strip, never the byte-compared view-week day head (the view page
   keeps its own pickers). */
export function verTagHTML(di:any){
  di=+di
  if(!dayApproved(di)) return `<span class="verchip draft" title="${esc(DAYS[di]?.dow||'')} is still a working draft — not yet published">DRAFT</span>`
  const cv=dayCurVer(di)
  if(cv==null) return ''   // published with no snapshot — probe/import state
  /* COLOUR BY AL NUMBER (owner, 15 Sep 26 — item 3): AL1 cyan, AL2 amber, AL3
     green, … off the SAME data-alc palette the amendment marks use (one source, so
     the tag and the marks can never drift). DRAFT dashed. ORIG is the SEAL (D111). */
  return verChipHTML(cv,`${esc(DAYS[di]?.dow||'')} is issued as ${verSeq(cv)===0?'the Original':verLabel(cv)}`)
}
/* THE ORIG TAG STANDS OUT — "A1, THE SEAL" (owner, D108 → D110 → D111, 25 Sep 26: "I think ORG indicated at the top
   that is currently grey could stand out more, so that people know that the scheduled is published" … "A1"). A faint
   white wash, a thin light outline and a drawn tick in a white disc before "ORIG" — no colour, so it can never read
   as an AL colour (AL4 is white, D110: B's green read as AL3's), and the tick says the day is published. Built from
   the mock-up's variant `s` (raptor-port/scripts/handpass/am/mk-orig-tag-refine.mjs). A drawn tick, not a typed ✓:
   crisper at 10px. Replaces AM22's "grey ORIG" (15 Sep 26). ONE drawer for every version tag — the day head on the
   edit week and View-only Sched, the board's strip (verTagHTML) and the Signed line (signedLineHTML). */
const ORIG_TICK=`<svg class="vtick" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><circle cx="6" cy="6" r="6"/><path d="M3.3 6.2l1.8 1.8 3.6-3.8"/></svg>`
export function verChipHTML(ver:any,title:string){
  return verSeq(ver)===0
    ? `<span class="verchip orig" title="${title}">${ORIG_TICK}ORIG</span>`
    : `<span class="verchip" data-alc="${verSeq(ver)}" title="${title}">${verLabel(ver)}</span>`
}
/* THE "SIGNED ALn" LINE (owner, D95 + D102, 25 Sep 26 — "view only schedule should also see who signed off each
   publish/amendment … doesnt take much space" · "A looks nice, just apply A concept to the scheduler board too. and
   edit schedule"). One slim line under the day head: "SIGNED", the version's tag, and the four who signed it — the
   role before each name on a desktop, names only on a phone (CSS). `ver` is the version ON SCREEN, passed in by
   the caller because it differs by surface (Fable F8, Astra 7): the issued face and a preview draw inside the
   snapshot swap (PVV); a live working copy names the published version it sits on; the board's preview strip is
   built outside the swap and passes DPREV's version itself. The names come from that version's frozen record
   (publish.ts verSigners) — never the live sign-off boxes, which sign the NEXT issue (AM5). Nothing for a plan or a
   version with no signers recorded. Everyone who reads the page sees it, members included (D95). */
export function signedLineHTML(di:any,ver:any){
  const g=verSigners(di,ver); if(!g)return ''
  const name=(k:any,lbl:string)=>`<span class="sl-n" title="${esc(lbl)}"><i>${esc(lbl.replace(' BY',''))}</i>${esc(g[k]||'—')}</span>`
  return `<div class="signedln">`
    +`<span class="sl-h">Signed</span>${verChipHTML(ver,`Signed as ${verSeq(ver)===0?'the Original':verLabel(ver)}`)}`
    +SIGN_ROLES.map((r:any)=>name(r[0],r[1])).join('')+`</div>`
}
/* THE "CHANGED IN" LINE ([AL-LOOK] step 5 — his D2619, D2982, D2970, D2971; the try-out's key, docs/mock/2026-11-26-
   al-colours/src/looks.css .alx-key, built from the day's VERSIONS, never from the marks on screen as its script did).
   The key to the amendment colours, one slim line under the Signed line: every amendment of the day from AL1 up to the
   version on screen, each in its colour and drawn as its marks are — the version on screen underlined solid (the
   newest), the earlier ones colour only — whether or not anything still wears its colour (an amendment that only
   changed OIL or took a row away is listed too: D2982's first line); then, on a working-copy face only (`work`), the
   next amendment "waiting", dotted, whenever the day has any change to go out — asked of the app's one answer
   (dayHasChanges, the comparison the pending count reads), never of the waiting marks, which miss an OIL-only change and
   a request filed after publishing. Handed the version on screen as signedLineHTML is (the board's strip is built
   outside the snapshot swap): a look back lists up to the version looked at, with no "waiting" (D2970). Its own call
   beside the Signed line, so a version with no signers recorded still gets its key. Nothing on a draft day, a saved plan
   ('d:<id>' is no issued version) or a day at the Original with nothing waiting. A version LABEL, not a mark (D2982's
   second line): its entries (.alk) are left out of the word rules by name. The words "Changed in" and "waiting" are
   the plan's (§1.3), read by a fresh Fable (D2441); a screen reader hears the same words. */
/* SINCE [DRAFT-COUNT-HANDOVER] (his D3139, 3 Dec 26, built with D3498's fixed places): no words "Changed in" — the line
   reads ORIG, AL1, AL2 … then any "ALn waiting"; ORIG plain, with no amendment colour (it changed nothing — D111). Then,
   on a working-copy face, the "To sign" / "To publish" tag straight after the waiting amendment (D3497 — nysMarkHTML), and
   whatever the caller hands as `tail` (View-only Sched's "1 pending", which follows the tag on a PC — D3498's reading (b),
   the drawing r2/D-viewadmin-Fri-working-L2; the stylesheet shows it there on a PC only). A screen reader hears what is
   on screen: "ORIG AL1 AL2 waiting To sign". */
export function changedInHTML(di:any,ver:any,work:boolean,tail=''){
  di=+di
  const cur=(typeof ver==='string'&&isValidVerId(ver))?verSeq(ver):0
  const seqs=cur>0?(SCHED.als||[]).filter((a:any)=>a&&+a.di===di&&+a.seq>=1&&+a.seq<=cur).map((a:any)=>+a.seq).sort((a:number,b:number)=>a-b):[]
  /* read on the LIVE day only — inside a snapshot swap the day diffs against itself; `work` is false there */
  const wait=(work&&dayApproved(di)&&dayHasChanges(di))?nextSeq(di):0
  if(!seqs.length&&!wait)return ''
  const out=[`<span class="alk alk-o">ORIG</span>`].concat(seqs.map((n:number)=>`<span class="alk${n===cur?' nw':''}" data-alc="${n}">AL${n}</span>`))
  if(wait)out.push(`<span class="alk w" data-aln="${wait}">AL${wait} waiting</span>`)
  if(work)out.push(nysMarkHTML(di))
  return `<div class="alkey" role="note">${out.join('')}${tail}</div>`
}
/* "NOT YET SIGNED" (owner, 16 Sep 26 — register AM24): on the WORKING copy of a published
   day whose content differs from its signed, issued version — derived from the canonical
   delta (notYetSigned), never from the raw pending marks — and never on the issued face
   (PV). ONE body for both working-copy surfaces, the week's day head and the scheduler
   board's publish strip ([HUMAN-RETEST] the amendment system, walk S5, 24 Sep 26: the board
   never drew it, so the same day read signed-clean there and "Not yet signed" on the week).
   Read on the LIVE day: inside a withDaySnap swap the day diffs against itself. */
/* TWO STATES (owner, D97, 25 Sep 26 — "5 ok"): "Not yet signed" while any of the four is missing or no longer
   valid; "Not yet published" once all four are valid and the change has not gone out. It used to read "Not yet
   signed" in both, beside four green sign-offs (it never looked at them). daySigned is the ONE per-role test the
   sign-off boxes and the Publish button read, so the marker and the boxes cannot disagree. */
/* THE WORDS AND THE PLACE (his D3495 and D3497, 11 Dec 26, [DRAFT-COUNT-HANDOVER]): "To sign" while any of the four is
   missing or no longer valid, "To publish" once all four are valid and the change has not gone out — in place of "Not yet
   signed" / "Not yet published"; drawn on the line of amendments straight after the waiting amendment (changedInHTML),
   the same spot on Edit Schedule, View-only Sched and the Board, never in the day's top row. The rule is unchanged. */
export function nysMarkHTML(di:any){
  if(PV||!notYetSigned(di))return ''
  return daySigned(di)
    ? `<span class="nysmark pub" title="All four have signed this working copy — it has not been published yet; the published schedule stays as-is until you publish">To publish</span>`
    : `<span class="nysmark" title="This working copy has edits that have not been signed and published yet — the published schedule stays as-is until you publish">To sign</span>`
}
/* THE VIEW-ONLY WEEK'S DRAFT PICKER (owner, 15 Aug 26 — "on view schedule
   mode, you can also view the different drafts"). The view page deliberately
   never grew the version machinery — issued schedules only — and it still
   hasn't: this select lists ONLY the day's drafts, never ORIG/ALn, and only
   exists once drafts do. The selected draft reads as value 'live' (marked ●)
   because the live day IS it; the rest go through the same DPREV/'d:' frozen
   preview the edit surfaces use, read-only banner and all. Same data-dver
   attribute, so Shell.tsx's one document change listener routes it with no
   new wiring. */
export function viewDraftSelHTML(di:any){
  const drs=dayDrafts(di)
  if(!drs.length)return ''
  const selId=curDraftId(di)
  const cur=DPREV.has(di)?String(DPREV.get(di)):'live'
  return `<select class="dver" data-dver="${di}" title="This day has alternate drafts — pick one to view">`
    +drs.map((t:any)=>{const v=t.id===selId?'live':'d:'+t.id
      return `<option value="${esc(v)}"${v===cur?' selected':''}>${esc(t.name)}${t.id===selId?' ●':''}</option>`}).join('')
    +`</select>`
}
/* THE VIEW PAGE'S ONE VERSION CONTROL (owner, 15 Aug 26). Once a day is
   PUBLISHED the drafts-only picker above is withdrawn — stored alternatives
   are the scheduler's business once a document is out — and the viewer gets
   exactly two entries instead: the issued document (the default; the frozen
   snapshot dayIssuedHTML renders) and the live working copy the scheduler is
   editing toward the next AL, labelled so it can never be mistaken for the
   issued schedule. data-vwork, not data-dver: the choice is VWORK view
   state, per-day, and Shell.tsx's change listener routes it separately —
   deliberately NOT the DPREV machinery, so an edit-page preview can never
   bleed into the view page or vice versa. An UNPUBLISHED day keeps the
   drafts-only picker unchanged. */
export function viewVerSelHTML(di:any){
  di=+di
  if(!dayApproved(di))return viewDraftSelHTML(di)
  const cv=dayCurVer(di)
  if(cv==null)return ''   // published with no snapshot — probe/import state, nothing to offer
  const work=VWORK.has(di)
  return `<select class="dver" data-vwork="${di}" title="This day is published — view the issued schedule or the working draft">`
    +`<option value="issued"${work?'':' selected'}>${esc(verLabel(cv))} — as issued</option>`
    +`<option value="working"${work?' selected':''}>Working draft — not issued</option>`
    +`</select>`
}
/* [END-TIME-GUARD] — EDIT SCHEDULE'S LEGEND LINE FOR THE OUTLINE (his D2803, D2860: approved as drawn,
   docs/mock/2026-11-27-morning-drawings/legend.mjs): at the Legend's foot an empty time box outlined grey, one outlined
   red, then his words. Edit Schedule's Legend only — View-only Sched never shows the outline (D2853), so its Legend never
   names it; kept apart from legendHTML(), which both Legends share and the reference's item set pins (html.test.ts). */
export function timeLegendHTML(){
  return `<span style="margin-left:8px" data-leg="timegap"><span class="qk tg-leg" style="background:transparent;box-shadow:inset 0 0 0 1px var(--ink-3);border-radius:4px;min-width:26px;padding:0;margin-right:3px"></span><span class="qk tg-leg" style="background:transparent;box-shadow:inset 0 0 0 1px var(--hard);border-radius:4px;min-width:26px;padding:0;margin-right:5px"></span>Time missing, fill it</span>`;
}
export function legendHTML(){
  return `<span><i style="background:var(--fcp)"></i>FCP (pilot)</span><span><i style="background:var(--rcp)"></i>RCP (WSO)</span><span data-leg="pers"><i style="background:var(--pers);box-shadow:inset 0 0 0 1px var(--pers-line)"></i>Personnel (ground crew)</span>
    <span style="margin-left:8px">Level:</span>
    <span><span class="qk" style="background:var(--q-ocu)">O</span>OCU</span>
    <span><span class="qk" style="background:var(--q-d)">D</span>D</span>
    <span><span class="qk" style="background:var(--q-c);color:#04222b">C</span>C</span>
    <span><span class="qk" style="background:var(--q-b);color:#2a1e02">B</span>B</span>
    <span><span class="qk" style="background:var(--q-a)">A</span>A</span>
    <span><span class="qk" style="background:var(--q-ins)">IW</span>IWSO</span>
    <span><span class="qk" style="background:var(--q-ins)">IP</span>IP</span>
    <span><span class="qk" style="background:var(--q-ins)">IR</span>IR exmr</span>
    <span><span class="qk" style="background:var(--q-ins)">FI</span>FWI</span>
    <span style="margin-left:8px"><span class="qk" style="background:var(--me)">▮</span>you</span>
    <span><span class="qk" style="background:#1E86FF">▮</span>selected</span>
    <span style="margin-left:8px">Flags:</span>
    <span><span class="qk" style="background:#F0555F">C</span>conflict</span>
    <span><span class="qk" style="background:#F0555F">CP</span>crew pairing — not authorised</span>
    <span><span class="qk" style="background:#F0555F">R</span>crew rest</span>
    <span><span class="qk" style="background:#F0555F">7</span>days in a row</span>
    <span><span class="qk" style="background:#F0555F">Q</span>qual / illegal seat</span>
    <span><span class="qk" style="background:#E5A83B;color:#12100a">DT</span>double turn</span>
    <span><span class="qk" style="background:#E5A83B;color:#12100a">TT</span>tight turn</span>
    <span><span class="qk" style="background:#E5A83B;color:#12100a">A</span>advisory — shift, ground or SANS availability</span>
    <span><span class="qk" style="background:#E5A83B;color:#12100a">CP</span>crew pairing — needs approval</span>
    <span><span class="qk" style="background:#E5A83B;color:#12100a">B</span>overlap flight brief</span>
    <span><span class="qk" style="background:#E5A83B;color:#12100a">B</span>overlap sim brief</span>
    <span><span class="qk" style="background:#E5A83B;color:#12100a">D</span>overlap flight debrief</span>
    <span><span class="qk" style="background:#E5A83B;color:#12100a">D</span>overlap sim debrief</span>
    <span><span class="qk" style="background:#8A96A3;color:#0B0D10">L</span>long day</span>`;
    /* (the "Sections:" colour key used to sit here — removed on request; each section
       still carries its own coloured left bar, which is self-explanatory in place.) */
}
/* quotes matter: esc() output lands inside double-quoted attributes in a dozen
   places, so a remark containing a " used to close the attribute — truncating
   the field on the next render and injecting whatever followed */
/* `oil` (7th, optional — [OIL-AUTO-REMOVE] §2.1 item 3 / §2.10): the OIL
   decoration this puck wears. Two quite different jobs, both of them the man's
   DAY figure rather than what one event earned:
     · inside the board's OIL mode, `{on,amt}` glows the puck and prints FO / HO
       in place of the qualification letter, so every tap shows its consequence;
     · on the issued schedule, `{bar:'FO'|'HO'}` draws the green edge down the
       puck's left side — full height for a full day, a shorter paler bar for a
       half (the owner picked this over a chip: it costs no width, so no callsign
       clips and the measured puck geometry is untouched).
   Optional and absent by default, so the ten other call sites and the byte-exact
   reference parity are unchanged — five days a week nothing is emitted at all. */
export function puck(id:any,warn:any,sm:any,flag:any,dash?:any,trace?:any,oil?:any){
  /* as the face being drawn shows him — on an issued face, his CAT, seat and posting as it went out (engine/faceattrs.ts,
     D179); the callsign stays live (a rename is a label) */
  const p=personShown(id); if(!p)return'';
  if(p.special){   // sentinel puck: canonical size, no seat/qual/SANS decoration
    /* A SENTINEL WEARS THE BAR ONLY WHEN THE PEOPLE BEHIND IT AGREE (§7.6, as the
       owner refined it: "if everyone in the all avail or all puck is granted OIL,
       it should be green"). ALL / ALL AVAIL is not a person and cannot carry a
       person's figure — the men behind one puck can earn a full day, a half day
       and nothing at once — so a MIXED puck wears no bar and its count chip says
       so instead. The caller decides which of the four states this is. */
    return `<span class="puck allavail${sm?' sm':''}${oilCls(oil)}" tabindex="0" data-person="${id}" title="${esc(p.cs)}${oilTtl(oil)}"><span class="nm">${esc(p.cs)}</span></span>`;
  }
  const cls=['puck']; if(p.seat==='RCP')cls.push('r'); if(p.pers)cls.push('pers'); if(sm)cls.push('sm');
  if(warn){cls.push('warn'); if(warn==='hard')cls.push('hard'); else if(warn==='note')cls.push('note');}
  /* conflict / crew rest / qual / missed brief → red box. `dash` swaps the
     stroke without touching the colour: a crew-rest breach a scheduler
     sanctioned with a `late show` remark is the same red warning, drawn so
     the reader can see somebody meant it (owner, 6 Aug 26). Gated on the
     PRINTED flag being CR, not merely on dash: a man can carry a sanctioned
     late show AND an unrelated conflict, and the conflict outranks it for the
     chip — dashing that ring would caption someone else's warning as
     "sanctioned". The ring belongs to the flag it shows. */
  /* A CR flag that came off the TRACE is not this man's own breach — he flew a
     legal day, it is tomorrow he wrecks — so it must never ring solid red. The
     dotted ring below is its whole visual, and the red-box branch stands down
     for it. Any other flag still owns the box: the trace is additive, and
     boxred is a box-shadow while boxdot is an outline, so both can be worn at
     once by a man who has a conflict of his own AND breaks tomorrow's rest. */
  /* …and since 5 Sep 26 the RUN trace too: the '7' on a puck that is a day
     of a run breaking later in the week. Each flag is owned by the trace
     only when the trace carries THAT kind, so a man's own CR breach beside
     a run trace keeps its solid box. */
  const trFlag=!!trace&&((flag==='CR'&&trace.leaveBy!=null)||(flag==='RUN'&&!!trace.run));       // the printed flag came off the trace
  /* The box follows the SEVERITY the rule was raised at (owner, 10 Aug 26).
     NB and SB used to sit here, so a man whose brief was merely eaten wore a
     red box over an amber ring — the puck said "warning", the checks list
     said "advisory". They are adv (owner, 4 Aug 26: the clash carries the
     red, the eaten window is advice on top) so they come off. RUN goes on:
     no-break-day IS hard, and it was the one red rule drawing no box. */
  if((flag==='C'||flag==='CR'||flag==='Q'||flag==='RUN')&&!trFlag)
    cls.push(dash&&flag==='CR'?'boxdash':'boxred');
  if(trace)cls.push('boxdot');
  if(p.san)cls.push('san');                         // SANS → purple right-edge line
  /* Personnel (ground crew) hold no CAT, so no qualification chip — a white
     puck with just the callsign. Every other person keeps their CAT chip. */
  const chipTxt=QCHIP[p.q], chipCls=QCLASS[p.q];
  /* IN OIL MODE THE FIGURE TAKES THE QUALIFICATION LETTER'S PLACE (§2.1 item 3).
     The letter is not what a scheduler is reading in that mode, and the figure has
     to be where the eye already goes or the mode looks broken: unticking one puck
     often changes nothing (another event still spans the day) and occasionally
     costs half a day, so every tap must show its consequence immediately. */
  const qchip=(oil&&oil.amt!==undefined)?oilChipHTML(oil):(p.q?`<span class="role ${chipCls}">${chipTxt}</span>`:'');
  /* The trace speaks in the reader's terms — the day it breaks and the time
     this man had to be gone by — rather than the generic threshold label a CR
     chip carries on the day of the breach itself. Only when the trace OWNS the
     flag: where a louder chip won it, that chip keeps its own caption and the
     trace text rides on the puck title below instead. */
  const trLbl=!trace?'':[
    trace.leaveBy!=null?`Crew rest — ${trace.dow||'the next day'} is broken by this day: he had to leave by ${trace.leaveBy}`:'',
    trace.run?`Consecutive days — ${trace.run.dow||'next Monday'} is his ${ordinal(trace.run.n)} day in a row: a break day is due before then`:'',
  ].filter(Boolean).join(' · ');
  const lchip=flag?`<span class="lchip l-${flag.toLowerCase()}" title="${esc(trFlag?trLbl:wlbl(CHIP_LABEL[flag]||flag))}">${chipText(flag)}</span>`:'';
  /* esc() the CALLSIGN in both places, as the sentinel branch above already
     does. A callsign is free text — renameCallsign (slots.ts) only trims and
     de-duplicates it — so one rename containing a quote or an angle bracket
     used to close the title attribute early and inject real markup onto that
     person's puck on every surface it renders (11 call sites, all landing via
     innerHTML). Only the callsign: the rest of the title is our own constant
     text, and CHIP_LABEL legitimately carries `<` and `>` ("Crew rest breach
     (<12h)"), which the reference does not escape — escaping the whole string
     would break the byte-exact markup parity for no safety gain. */
  /* a trace-owned CR says its piece ONCE: the generic "Crew rest breach
     (<12h)" that CHIP_LABEL prints on the day of the breach would sit here
     next to the trace's own sentence and caption a breach this day does not
     have. Any other flag keeps its label and the trace appends to it. */
  const ttl=esc(p.cs)+' · '+(p.pers?'Personnel · ground crew':LEVELNAME[p.q])+(p.sxo?' · SXO':'')+(p.san?' · SANS':'')
    +(flag&&!trFlag?' · '+wlbl(CHIP_LABEL[flag]||flag):'')+(trace?' · '+trLbl:'');
  return `<span class="${cls.join(' ')}${oilCls(oil)}" tabindex="0" data-person="${id}" title="${ttl}${oilTtl(oil)}">${lchip}<span class="nm">${esc(p.cs)}</span>${qchip}</span>`;
}
/* THE GREEN EDGE, and the mode's glow — one place, so the two can never drift.
   `bar` is the issued schedule's mark (§2.10): a 4px SOLID bar down the LEFT
   edge, full height for a full day, the bottom half and a shade paler for a
   half — height is the structural signal that survives colour-blindness, the
   tint is the one that survives being read alone with nothing to compare it to.
   It deliberately does NOT reuse the palette's standby mark (a 2px INSET green
   on `.rpuck.standby`): different weight, its own colour token, and it exists
   only on weekend / public-holiday days, so the two cannot be confused even
   with the palette and the board on screen together.
   `on`/`amt` is the OIL mode's own glow — solid for a full day, an outline only
   for a half (§2.1 item 4). */
export function oilCls(oil:any){
  if(!oil)return '';
  if(oil.bar)return ` oilbar oilbar-${String(oil.bar).toLowerCase()}`;
  if(oil.amt===undefined)return '';
  return oil.on?` oilglow${oil.amt==='HO'?' half':''}`:' oildim';
}
export function oilTtl(oil:any){
  if(!oil||!oil.bar)return '';
  return oil.bar==='FO'?' · earns a full day of OIL':' · earns half a day of OIL';
}
/* the figure the mode prints where the qualification letter sits. A dash means
   "earns nothing from this event" — the man may still have a figure for the day
   off his OTHER events, which is exactly what the mode is for showing. */
export function oilChipHTML(oil:any){
  if(!oil||oil.amt===undefined)return '';
  if(!oil.on)return `<span class="role oilno" title="Earns nothing from this event">—</span>`;
  const amt=oil.amt;
  return `<span class="role oilamt${amt==='HO'?' half':''}" title="${amt==='FO'?'A full day of OIL':amt==='HO'?'Half a day of OIL':'No measurable hours yet'}">${amt||'·'}</span>`;
}

export function slotCell(id:any,sev:any,key:any,kind:any,editable:any,flag:any,dash?:any,trace?:any,di?:any){
  const al=alAttr(key);
  /* THE WEEK'S FLYING SEATS WEAR THE GREEN EDGE TOO (owner, 21 Sep 26). This is
     the week's own cockpit-seat builder — every flying line and every SC shift —
     and it called puck() with six arguments, so the 7th (the OIL decoration)
     was never passed. The week's lSeat comment claimed the mark reached "the
     flying lines"; it reached everything lSeat draws, and lSeat does not draw
     these. Same hole as the board's sbSlot, in the other renderer. `di` is
     optional only so no other caller has to change; the one real caller passes
     it, and without it the seat simply draws as it always did. */
  const oil=(id&&di!=null)?oilSeatDeco(di,id,key).oil:null;
  /* preview: no data-slot, no data-drag — the key addresses the LIVE model */
  if(id) return `<span class="seat"${PV?'':` data-slot="${key}"`}${al}${editable?' data-drag="1"':''}>${saidIn(puck(id,sev,false,flag,dash,trace,oil),al)}</span>`;
  if(editable) return `<span class="seat empty-slot" data-slot="${key}"${al}>+ ${kind}${alSaid(al,true)}</span>`;
  /* [AL-LOOK] THE WALK'S FAULT 1 (1 Dec 26; his D2975, D3010): read-only — View-only Sched's two faces, a look back —
     a seat an amendment emptied is a place of its own (.algone, a puck's width in the cockpit: 03-week.css), so its
     corner mark sits where the man was. As a bare empty `.seat` it was drawn 0px wide and its mark landed on the corner
     of the man beside it, who had not changed. An empty seat with no amendment mark draws as before. */
  if(/ data-al[cn]=/.test(al)) return `<span class="seat algone"${al}>${alSaid(al,true)}</span>`;   // its words read (D3066)
  return `<span class="seat"${al}></span>`;
}
export function fmtT(s:any){const m=parseHM(s);return m==null?esc(s||''):hhmm(m);}
export const ORD=['1st','2nd','3rd','4th','5th'];
export function plCols(){return `<div class="pl-cols"><span class="h-nm">Name</span><span class="h-st">Start</span><span class="h-en">End</span><span class="h-pp">People</span><span class="h-rk">Rmks</span></div>`;}
/* AN EXEMPT DESK'S PUCK FOLLOWS ITS OWN RULES AND NOTHING ELSE (sweep, 7 Sep
   26 — the 11 Aug 26 owner word for exempt flying seats, "the rings should
   also follow", which never reached the duty rows: a clean AVALON desk wore
   the man's worst warning from anywhere in the day). A row on a `noconf`
   block (AVALON's or BB's desk) reads the day's warning list for entries
   ANCHORED to that row — or naming it as the other half of a same-hours pair
   (`also`, the seat-anchored DOUBLE_BOOK) — and naming this man: the
   availability look (DNIF_FLY / LEAVE_FLY) and the one-man-two-places clash
   (DOUBLE_BOOK), the only codes a desk can carry, all hard, so it rings red
   or not at all. Returns undefined for an ordinary desk (day-wide decoration,
   unchanged), null for a clean exempt row, 'C' for a lit one. One body for
   the week (lSeat) and the board (sbSeat) so the two cannot drift. */
export function exemptDeskOwn(di:any,key:any,id:any){
  const m=/^d:(\d+)\.(\d+)\.(\d+)/.exec(String(key||'')); if(!m)return undefined;
  const dw=((DAYS[+m[1]]||{}).dutywaves||[])[+m[2]]; if(!dw||!dw.noconf)return undefined;
  /* D1997: once its wave flies the desk is fully checked, so its puck wears the man's rings as any desk's does (the bug
     check of 12 Nov 26: the list named his clash while the desk's puck stayed plain) */
  if(saDeskFlies(DAYS[+m[1]],dw))return undefined;
  if((PV&&!OFW)||!id)return null;   /* official face shows these flags too (§8, Codex CRPF-008) */
  const rk=`d:${m[1]}.${m[2]}.${m[3]}`, g=WARN.byDay[di];
  /* a hidden warning flags no puck (D469) — this row works its flag out from the list, so it skips one */
  const hit=shownWarns(g&&g.warns).find((x:any)=>(x.code==='DNIF_FLY'||x.code==='LEAVE_FLY'||x.code==='DOUBLE_BOOK')
    // eslint-disable-next-line react-doctor/js-set-map-lookups -- each warning's own short list of the men it names, asked once for one man: it is a different list for every warning, so a Set would be built for a single look-up
    &&(x.who||[]).includes(id)&&(x.key===rk||x.also===rk));
  return hit?'C':null;
}
/* …AND THE SAME FOR AN EXEMPT FLYING LINE — an SC SPARE, anything on AVALON or BB (the rule and its history: the
   comment at the week's flying loop below, owner 11 Aug 26). ONE body for the week (dayHTML) and the board (sbSlot)
   so the two cannot drift — they HAD: the board's cockpit seat read the man's whole-day marks, so an exempt copy wore
   a clash he has elsewhere, and with every warning of that seat hidden the week went plain while the board stayed
   ringed (the [WARN-HIDE-KEPT] walk, scenario 8, 1 Oct 26; D94 already said "exempt-seat pucks keep their own rules").
   `key` is the seat's own (`di.gi.li.ai.seat`) or its aircraft's. Returns undefined for a fully checked line (the
   day-wide decoration, unchanged), null for a clean exempt copy, 'C' or 'Q' for a lit one. `off` is the caller's own
   "no marks here" (the board's frozen preview), exactly as puckMarks takes it. */
export function exemptLineOwn(di:any,key:any,id:any,off?:any){
  const m=/^(\d+)\.(\d+)\.(\d+)\.(\d+)(?:\.|$)/.exec(String(key||'')); if(!m)return undefined;
  const w=((DAYS[+m[1]]||{}).waves||[])[+m[2]], f=w&&(w.formations||[])[+m[3]], a=f&&(f.aircraft||[])[+m[4]];
  if(!w||!f||!a||!saExempt(w,f,a))return undefined;
  if(((PV||off)&&!OFW)||!id)return null;   /* official face shows these flags too (Codex CRPF-008) */
  const fkey=`${m[1]}.${m[2]}.${m[3]}`, akey=`${fkey}.${m[4]}`, g=WARN.byDay[di];
  /* an ABSENCE is the exempt seat's own only when it is anchored on the formation (an SC SPARE's own warning) or on this
     very jet — never on another seat of the formation: one man in an SC line's MAIN and SPARE, on local leave, has his
     MAIN seat flagged (rightly), and the SPARE puck borrowed that ring and C off the shared key prefix, though local
     leave may stand a spare ([SC-SPARE-RING-BORROWS], Astra's read of D605, F3). The currency and two-places matches
     keep the whole formation, as before. */
  const absence=(code:any)=>code==='DNIF_FLY'||code==='LEAVE_FLY';
  const placeOf=(code:any,k:any)=>{const s=String(k||''); if(!s)return false;
    return absence(code)?(s===fkey||s===akey||s.indexOf(akey+'.')===0):(s===fkey||s.indexOf(fkey+'.')===0);};
  const hit=shownWarns(g&&g.warns).find((x:any)=>(x.code==='DNIF_FLY'||x.code==='LEAVE_FLY'||x.code==='SC_QUAL'||x.code==='DOUBLE_BOOK'||x.code==='QUAL')   /* never a hidden one (D469) */
    /* also `x.also`, so the SECOND place of a one-man-two-places pair
       rings when it sits in a DIFFERENT wave (an AVALON seat + a BB
       seat): the clash anchors on the first place, the other in `also`
       — same match the exempt DESK puck already makes (7 Sep 26). A
       same-formation pair already rings off the shared key prefix. */
    // eslint-disable-next-line react-doctor/js-set-map-lookups -- each warning's own short list of the men it names, asked once for one man: it is a different list for every warning, so a Set would be built for a single look-up
    &&(x.who||[]).includes(id)&&(placeOf(x.code,x.key)||placeOf(x.code,x.also)));
  return hit?((hit.code==='SC_QUAL'||hit.code==='QUAL')?'Q':'C'):null;
}
/* one crew position inside a list cell (programme / duties / sims / ground).
   Draggable in edit mode; renders nothing when empty so cells stay clean. */
export function lSeat(di:any,id:any,key:any,ed:any){
  if(!(id&&PEOPLE[id]))return '';
  /* OIL IS SHOWN POSITIVELY ([OIL-AUTO-REMOVE] §2.10) — a green bar down the
     puck's left edge on a weekend or public holiday, and nothing at all on the
     other five days. This is the ONE week seat renderer, so the mark reaches the
     flying lines, the sims, the duty desks, the Ground Programme and the Common
     Programme from here. A SENTINEL is not a person and carries its own summary
     instead (§7.6). Deliberately NOT suppressed under a version preview: the bar
     is part of the issued document, and inside the preview DAYS[di] IS the
     snapshot, so the figure it shows is the frozen one the credit came from. */
  const oilDeco=oilSeatDeco(di,id,key);
  const ex=exemptDeskOwn(di,key,id);
  const inner=ex===undefined?puck(id,sev(di,id),true,chip(di,id),dsh(di,id),traceHit(di,id),oilDeco.oil):puck(id,ex?'hard':null,true,ex,false,null,oilDeco.oil);
  const al=alAttr(key)
  return `<span class="seat"${PV?'':` data-slot="${key}"`}${al}${ed?' data-drag="1"':''}>${saidIn(inner,al)}${oilDeco.chip}</span>`;}
/* THE OIL DECORATION FOR ONE SEAT, in one body shared by the week (lSeat) and
   the board (sbSeat), so the two surfaces can never show a man a different
   figure. For a person it is his own day figure; for a resolved ALL / ALL AVAIL
   puck it is the four-state summary of the people behind it plus the count chip
   that carries the mixed case. */
export function oilSeatDeco(di:any,id:any,key:any,itemOf?:string):{oil:any;chip:string}{
  /* WHICH EVENT this seat belongs to — hoisted, because since O-1 the ordinary
     person's bar needs it too: the figure is his day, but it is only shown on
     the events that counted towards it. `itemOf` is for the one puck that has no
     seat address to resolve — a claim on the inputs strip, which knows its own
     item directly. */
  const item=itemOf!=null?itemOf:oilItemOfKey(di,key);
  if(isSpecial(id)){
    const sum=oilSentinelSummary(di,item);
    if(!sum)return {oil:null,chip:''};
    /* THE VERSION THE CHIP WAS DRAWN IN (Codex OSE-R2-05). The snapshot is
       installed only while this HTML is being built; a tap happens long after,
       when DAYS[di] is the live day again. Without this the chip on an issued
       page would count the men it went out with and the tap would list whoever
       is free today — one number, a different list, on the same puck. Empty
       means the working copy, which is what a tap should read there. */
    const ver=PV&&PVV!=null?String(PVV):'';
    /* THE COUNT NOW SHOWS ON EVERY DAY ([OIL-SEATS-CAN-EARN] step 9, D27), so
       the words have to fit a day that earns nobody anything. Saying "None of
       these 9 earn OIL today" on a Tuesday would be true and useless — nobody
       earns OIL on a Tuesday. On such a day the count IS the whole answer, and
       D37 says to read it as what it is: who has nothing else on at that time,
       not a promise that they will be there. */
    /* NO SINGLE AMOUNT IS TWO DIFFERENT STATES, and reading them as one put a
       false sentence about money on the face of an issued day (walk, 22 Sep 26).
       `bar` is null whenever the men behind the puck do not all get the SAME
       amount — which is true both when some earn nothing AND when every one of
       them earns but at two different rates. The second case was drawn with the
       first's words: a chip reading "30 of 30 earn" captioned "Some of these men
       earn OIL and some do not". Two sentences contradicting each other on one
       puck, over money, on a published document. They are split here. */
    const mixedAmt=sum.earns&&sum.bar==null&&sum.n>0&&sum.earn===sum.n;   // all earn, at different amounts
    const partial=sum.earns&&sum.bar==null&&sum.earn>0&&sum.earn<sum.n;   // some earn, some do not
    const some=mixedAmt||partial;
    /* `nostart` — a placeholder on a row with no start (or no length): counted for nobody, and said so rather than
       left chipless ([ALLAVAIL-OPEN-ROW], D360; D31). Its own "?" and its own words, never the older issued day's. */
    const txt=sum.unrecorded||sum.nostart?'?':mixedAmt?`All ${sum.n} earn`:partial?`${sum.earn} of ${sum.n} earn`:String(sum.n);
    /* WHICH ANSWER IS THIS ([OIL-SEATS-CAN-EARN] step 10, D37)? Since step 9 the
       same puck can show two different numbers — the list the day went out with,
       and the list as things stand today. A number that does not say which is
       worse than no number, because the scheduler cannot tell whether he is
       reading a record or a live count. One phrase, used here and on the tap. */
    const from=` (${oilFromWords(ver)})`;
    const ttl=sum.nostart?sum.nostart:sum.unrecorded
      ?'This schedule was issued before the app kept a record of who was behind this puck'
      :(!sum.earns
        ?`${sum.n} with nothing else on at that time — tap to see them`
        :mixedAmt?`All ${sum.n} earn — some a full day, some half a day — tap to see each one`
          :partial?'Some of these men earn OIL and some do not — tap to see each one'
            :sum.bar?`All ${sum.n} earn ${sum.bar==='FO'?'a full day':'half a day'} — tap to see each one`
              :`None of these ${sum.n} earn OIL today — tap to see each one`)+from;
    return {oil:sum.bar?{bar:sum.bar}:null,
      /* data-oilofw: the chip was drawn in the OFFICIAL flag world — the view
         page's ISSUED FACE (OFW), or a draft day the view page resolves in the
         official world (withOfficialWarn — Fable F6: its window drew the
         working world's flags). The window replays exactly that world
         (withChipWorld below). A version preview (PV without OFW) never
         carries it: a past version is read, not checked.
         tabindex="-1" ([WEEK-AA-CHIP-PHONE], 17 Nov 26): WebKit sends a finger's
         tap on the week's count to the puck name beside it — the one of the two
         the keys could land on (tabindex="0") — so the row armed and the window
         never opened, on his iPhone as in the walk. A place the keys may land
         takes its own tap; -1 keeps it off the Tab route (schedule-tab.ts), and
         the window gives the keys back to it on Escape (AvailWindow.tsx). */
      chip:`<span class="oilcount${some?' some':''}${sum.nostart?' nostart':''}" tabindex="-1" data-oilsent="${esc(item)}" data-oilday="${+di}" data-oilver="${esc(ver)}"${(ver?OFW:WARN===officialWarn())?' data-oilofw="1"':''} title="${esc(ttl)}">${txt}</span>`};
  }
  return {oil:oilBarOf(di,id,item),chip:''};
}
/* the people cell itself — a drop target in edit mode (data-fill) */
/* the extra bodies dropped onto a row, after its own seats */
export function moreSeats(di:any,base:any,ed:any){
  const c=base.indexOf(':'); if(c<0)return '';
  const r=rowRef(base.slice(0,c),base.slice(c+1).split('.'));
  return ((r&&r.more)||[]).map((id:any,i:any)=>lSeat(di,id,base+'.x'+i,ed)).join('');
}
/* Every append-capable cell carries a full-width strip under its pucks so there
   is always somewhere to mean "below" — on a row holding a single puck the cell
   is only one puck tall, and without this there is no BELOW to drop into. It is
   invisible until a drag starts, and it never takes the hit test itself, so the
   drop still resolves to the cell and appends. */
/* the one "+ add" strip body — the board's people cells reuse it (board-html.ts)
   so the two surfaces cannot drift (owner, 26 Aug 26 — a full board row swapped a
   seated puck instead of taking a new one, exactly because the board never drew
   this drop-below target the week always has). */
export const ADDZ=`<span class="addz" aria-hidden="true">+ add</span>`;
/* [AL-LOOK] step 3a — A PLACE AN AMENDMENT EMPTIED KEEPS ITS MARK (his D2975, D2980, D3010; the fresh Fable's table,
   docs/superpowers/briefs/2026-12-01-al-look-step3a-table-fable.md). The mark of the emptied place's own key — published
   (data-alc, older data-alo) or waiting (data-aln) — or '' when the place carries none: never the "OG" tag (a draft
   day's, not an amendment's) and nothing on a draft day or a saved plan (alAttr's own rules), so a place never emptied
   on a published day draws byte-for-byte what it drew before. */
export function goneAttr(key:any){const a=alAttr(key);return / data-al[cn]=/.test(a)?a:'';}
/* [AL-LOOK] HIS D3066 (1 Dec 26, answering D3064's reading) — WHAT A SCREEN READER HEARS FOR A MARKED PUCK OR PLACE.
   The corner number is generated text (04-pucks-sections.css, silenced there by content's alternative form, so it is
   never read twice) and an older amendment's dot has no text at all, so the words are a visually hidden span the seat
   or the place carries, read from the mark it DRAWS — the attribute string alAttr / goneAttr gave it — so only the mark
   on screen is spoken: "changed in AL10" (newest or older alike: the number is spoken though the screen shows a dot),
   "changed, waiting to go out as AL11"; an emptied place "Empty, …" before it, never naming the man taken off. After
   the name behind a comma. No mark — an untouched seat, a draft day's "OG" tag, an OIL-mode seat — gives '', so an
   unmarked week draws byte for byte what it drew. */
export function alSaid(al:string,empty?:boolean):string{
  const w=/ data-aln="(\d+)"/.exec(al||''), c=/ data-alc="(\d+)"/.exec(al||'')
  if(!w&&!c)return ''
  return `<span class="alsr">, ${empty?'Empty, ':''}${w?`changed, waiting to go out as AL${w[1]}`:`changed in AL${c![1]}`}</span>`
}
/* A MAN'S PUCK CARRIES ITS WORDS INSIDE IT, as its last child (chat 232's walk and both code reads, 1 Dec 26): the puck
   is the element a reader lands on — it takes the keys (tabindex 0), and VoiceOver's swipe stops on it — so words beside
   it, in the seat, left Tab naming "Blade IP" alone and the swipe stopping a second time on ", changed in AL2" by
   itself. Inside, they are part of the name it is called by: "Blade IP, changed in AL2", in one breath (D3066). Every
   puck() ends with its own closing tag; no mark, no words, the puck byte for byte. An emptied place has no puck and
   keeps alSaid in itself. */
export function saidIn(pk:string,al:string):string{
  const w=alSaid(al)
  if(!w)return pk
  return pk.endsWith('</span>')?pk.slice(0,-7)+w+'</span>':pk+w
}
/* what the emptied place draws: on a page that can be filled (Edit Schedule, the working board) the cell's own
   "+ add" box wears the puck's corner mark, never a line (D2980); where there is no "+ add" box (View-only Sched, a
   look back, a read-only board) a small empty place where the man was, wearing the same mark (D3010). The "+ add" box
   stays hidden from a screen reader (a drop strip), its words after it; the small place says its own (D3066). */
export const goneTail=(gone:string,live:boolean)=>live
  ? (gone?`<span class="addz algone" aria-hidden="true"${gone}>+ add</span>${alSaid(gone,true)}`:ADDZ)
  : (gone?`<span class="algone"${gone}>${alSaid(gone,true)}</span>`:'');
/* [AL-LOOK] HIS ROUND-4 ANSWERS D3011, D3010 (30 Nov 26) — THE EMPTIED PLACES OF ONE ROW: a man taken off a sim seat, or
   off a row that keeps other people (a desk with two, a Ground or Common Programme row, a sim's extras), leaves the
   puck's corner mark on a small empty place after the people still on the row, on every page (on the board, a sim's
   dashed "+" box carries it instead: board-html.ts). The marks of every place of the row that is EMPTY now — `one`, the
   row's own single places with their values; `lists`, each list of places as its key's prefix and the list. A place at
   the END of a list is trimmed away when it is emptied (engine/slots.ts keeps the tail tidy), so its mark sits past the
   list's length: every place past it that the book marks (bookTail, one index of the day's book a paint; nothing at all
   while the book is empty, so a week with no amendment draws byte for byte what it drew). A free-text holder is not
   an empty place. */
const blankPlace=(v:any)=>!String(v==null?'':v).trim()
export function rowGone(one:Array<[string,any]>,lists:Array<[string,any]>):string[]{
  const out:string[]=[]
  for(const [k,v] of one)if(blankPlace(v)){const g=goneAttr(k);if(g)out.push(g)}
  for(const [pre,arr] of lists){const a:any[]=Array.isArray(arr)?arr:[]
    a.forEach((v:any,i:number)=>{if(blankPlace(v)){const g=goneAttr(pre+i);if(g)out.push(g)}})
    /* past its end: every place the book marks (engine/publish.ts bookTail — not only up to the first unmarked one, and
       no limit: the fix list's item 7) */
    for(const i of bookTail(pre))if(i>=a.length){const g=goneAttr(pre+i);if(g)out.push(g)}}
  return out
}
/* …each drawn as the small empty place where the man was, the same element a desk with no "+ add" box keeps (goneTail) */
export const goneSpots=(attrs:string[])=>attrs.map(a=>`<span class="algone"${a}>${alSaid(a,true)}</span>`).join('')
export function lCell(inner:any,fillKey:any,ed:any,cls:any,gone?:string){
  const live=!!(ed&&fillKey);
  return `<div class="ppl ${cls||''}"${live?` data-fill="${fillKey}"`:''}>${inner||''}`
    +goneTail(gone||'',live)+`</div>`;}
/* base+nf give the row its text paths (base='dr:0.1.2', nf='role'); o is the model
   row itself, which supplies the CX / red-flag decoration. Both are optional, so
   any caller that hasn't been converted still renders exactly as before. */
/* THE KIND OF A ROW THAT CAME FROM A TITLED INPUT, KEPT IN SIGHT (owner D717, 9 Oct 26 — "Kind kept in sight";
   [INPUT-OWN-TITLE], the plan §3.5). A request's row is named by the input's own title ("SPORTS DAY"); the kind that
   goes on deciding its rules ("Event") is drawn small with the name — under it where the row's two times stack (a
   phone), beside it where there is room (scheduler/04-pucks-sections.css, 09-week-responsive.css).
   READ OFF THE ROW, never the live input: `srcType` is what the row was made from and `prog` what it is called, so an
   issued face draws what was issued, a row whose request has since been deleted still says its kind, and a row the
   scheduler renamed by hand says it too. A row named by its kind — every row there was before this — emits nothing,
   so its markup is byte-for-byte what it was (the view week is compared with the reference). Outside the editable
   name: never typed in, never an amendment cell. */
export function rowKindTag(o:any){
  if(!o||!o.src||!o.srcType)return '';
  const name=String(o.prog||'').trim(), kind=String(o.srcType).trim();
  return name&&kind&&name.toLowerCase()!==kind.toLowerCase()?`<span class="nm-kind">${esc(kind)}</span>`:'';
}
/* …and the same label for an INPUT's own card (Personal Inputs, Unavailable — the week and the board): there the input
   is in hand, so it is read from it (engine/inputs.ts inpKindTag — the one answer). */
export function inpKindTagHTML(inp:any){const k=inpKindTag(inp); return k?`<span class="nm-kind">${esc(k)}</span>`:'';}
export function plRow(name:any,str:any,end:any,pplHtml:any,base:any,nf:any,ed:any,o:any,rmkTxt?:any){
  const nmi=base?ted(base+'.'+nf,name,ed,'ntx'):esc(name);
  /* t-s / t-e let the phone stack the two times into a single TIME column */
  const t=(v:any,f:any)=>{const c='t t-'+(f==='str'?'s':'e');
    return base?ted(base+'.'+f,v,ed,c):`<span class="${c}">${v?esc(fmtT(v)):''}</span>`;};
  return `<div class="pl-row${rowCls(o)}"><span class="nm">${cxTag(o)}${flagTag(o)}${nmi}${rowKindTag(o)}</span>${t(str,'str')}${t(end,'end')}${pplHtml||'<div class="ppl one"></div>'}${plRmk(base,ed,o,rmkTxt,lateTagOf(o))}</div>`;}
/* RMKS cell — column 5 on desktop, a full-width strip under the row on a phone.
   Rows addressable through a text key (duties / sims / ground) get an editable cell;
   read-only rows (personal inputs) get a plain one. An empty cell is dropped on the
   phone so the strip never eats a row's worth of height for nothing, but it is kept
   in edit mode because that blank cell is the only place to click to write a remark. */
/* `late` is pre-built badge HTML, not a flag, because the two callers resolve it
   differently — an input row has the input in hand, a promoted row has to walk
   `src` back to it. It leads the cell rather than trailing the text: a remark
   can be long enough to be clipped, and the mark is the part that must survive
   the clip. `has-late` turns the cell into a flex row so the badge sits BESIDE
   the text; `.ntx` is display:block, and without that switch the badge would
   take a line of its own and grow a fixed-height list row. */
export function plRmk(base:any,ed:any,o:any,rmkTxt:any,late?:any){
  const live=ed&&canEditSched();
  /* leading badges in the REMARKS cell: the ⓘ info-only mark (owner, 1 Sep 26 —
     moved here from beside the name, so it shares the one column the late mark
     already uses — remarks is where a reader looks for "why is this line like
     this") then the LATE badge. Both float left via .rmk.has-late so a remark
     wraps beside them; an info item usually has no remark, so the ⓘ sits alone. */
  const lt=fyiTag(o)+(late||''), lc=lt?' has-late':'';
  if(base&&rmkTxt===undefined){
    /* a request's row, editable: the typed words in the box, its date grey after it (D949 Q3 — reqRmkParts above) */
    const rq=live&&/^gr:\d+\.\d+$/.test(String(base))?reqRmkParts(DAYS[+String(base).slice(3).split('.')[0]!],o):null;
    if(rq)return `<span class="rmk${lc}">${lt}${ted(base+'.rmks',rq.typed,ed,'ntx')}${rq.till?`<span class="rk-till">${esc(rq.till)}</span>`:''}</span>`;
    const v=(o&&o.rmks)||'';
    /* a remark an amendment DELETED keeps a marked place where its words were (D2975): read-only, an empty marked
       element the short mark is drawn on; never deleted on a published day, nothing new is drawn */
    if(!v&&!live){const g=goneAttr(base+'.rmks');return `<span class="rmk rk-e${lc}">${lt}${g?`<span class="ntx"${g}${adr(base+'.rmks')}></span>`:''}</span>`;}
    return `<span class="rmk${lc}">${lt}${ted(base+'.rmks',v,ed,'ntx')}</span>`;
  }
  const v=rmkTxt||'';
  return `<span class="rmk${v?'':' rk-e'}${lc}">${lt}<span class="ntx">${esc(v)}</span></span>`;}
/* free-text planning notes attached to a whole block (currently the Sims block).
   Read-only viewers see the note only when there is one; schedulers always get the
   box so there is somewhere to write before anything has been written. */
/* The scheduler's hand-over note for one block of the day. Scheduler-side by
   default (edit week + board), so the view-only week — the ISSUED programme —
   normally carries none of it. But a scheduler can now MAKE ONE PUBLIC (owner,
   Aug 26): a public note also shows on the view-only week, under the header
   "Notes", while the edit week and board header read "Public notes" and carry
   the toggle. The public flag is the drawn day's own `npub` (D1588 — view.ts notePub), so the issued face shows it as
   the day went out. On the view-only week a public note prints only when it has text (an
   empty box is nothing to issue); note that a public note whose SECTION has no
   rows on the view-only week is not drawn, because the empty section itself is
   not — an acceptable edge, the note still reads on the edit side. Reading a
   scheduler-side note is open to any scheduler-side viewer; only writing (and
   flipping the public flag) needs canEditSched(). */
export function blkNoteHTML(di:any,d:any,ed:any,key:any,field:any){
  const k=`${key}:${di}`, v=d[field]||'', a=alAttr(k), pub=notePub(k,d);
  if(!ed){
    /* a public note an amendment emptied keeps its heading and its empty marked box while the emptying keeps a mark (the
       fix list's item 5; D3018), as a deleted remark does; otherwise nothing, as before */
    if(!pub||(!v&&!goneAttr(k)))return '';
    return `<div class="blknote-h">Notes</div><div class="blknote"${a}${adr(k)}>${esc(v)}</div>`;
  }
  const ce=canEditSched();
  return `<div class="blknote-h">${pub?'Public notes':'Scheduler notes'}${ce?notePubTog(k,pub,/data-alp=/.test(a)):''}</div>`
    +(ce
      ? `<div class="blknote ed" contenteditable="true" spellcheck="false" data-txt="${key}:${di}"${a}>${esc(v)}</div>`
      : `<div class="blknote"${a}>${esc(v)}</div>`);
}
/* The show-on-view-only toggle that rides a scheduler-note header, on the edit
   week and the board alike. One builder so the two surfaces cannot drift. */
/* `waits` — the note's choice is waiting for the next amendment on a published day (its own pending mark is up — D1592):
   the button's words said "Showing on the view-only schedule" there, untrue until the amendment goes out (the bug check
   of 3 Nov 26). Its label stays the choice the working copy holds. */
export function notePubTog(k:any,pub:any,waits?:boolean){
  const t=waits?(pub?'Public: goes out with the next amendment — tap to keep it scheduler-only':'Scheduler-only: goes out with the next amendment — tap to show it on the view-only schedule')
    :pub?'Showing on the view-only schedule — tap to keep it scheduler-only':'Show this note on the view-only schedule';
  return `<button class="notepub${pub?' on':''}" data-notepub="${esc(k)}" title="${t}">${pub?'On view-only ✓':'Make public'}</button>`;
}
/* Available-crew block: active aircrew by wave, then SANS grouped separately (they run to
   different currency requirements — see sanStatus()). Rendered at the bottom of the day.
   OPEN by default now (owner, Aug 26 — "all available crew section will open by
   default in edit schedule"); the header toggles per day through AVSHUT, which
   tracks the days the scheduler has folded (reversing the 13 Aug 26 "the window
   is pretty big" collapse-by-default). Expanded, a wave
   line counts EVERYONE who can fly it — its own leftovers PLUS the all-day
   crew, who are by construction free for every wave — because the old
   leftovers-only count printed "— none free —" over a wave 22 people could
   fly, and the owner read that as a bug (13 Aug 26; it was the panel lying,
   not the engine). The grids still list each man once: the wave rows keep
   only the partially-free, the all-day crew keep their own group. */
/* ---- what [ALL-AVAIL-WINDOW] draws, exported rather than copied (D38) ----
   The window draws REAL PUCKS carrying the same warning flags the rest of the
   app draws. Both helpers live HERE, beside the four PV-gated lookups they use,
   and are exported instead of being re-derived in the window's own file.

   THE REASON IS NOT TIDINESS. `sev`/`chip`/`dsh`/`traceHit` each null out under
   PV — a frozen snapshot must not read live WARN — and a second reader that
   forgot that gate would flag an ISSUED document from today's warnings. That is
   the same shape as the defect D44 exists to stop, and the codebase has already
   paid for it once (the chip and its tap were two readers, which is how a chip
   reading 27 sat over a tap saying nobody was behind the puck). One drawer. */
export function personPuckHTML(di:any,id:any,oil?:any){
  return puck(id,sev(di,id),true,chip(di,id),dsh(di,id),traceHit(di,id),oil)
}
/* Every warning this man carries on this day, worst first, in the words the
   warning list already uses. D36/D38: the window SHOWS the clash and lets the
   scheduler judge it — it must never filter the man out, which is the change
   D36 refuses. Returns [] under PV for the same reason the flags do. */
export function personWarnMsgs(di:any,id:any):{sev:string,msg:string}[]{
  if(PV&&!OFW)return []
  const g=WARN.byDay&&WARN.byDay[+di]
  return shownWarns(g&&g.warns)   /* a hidden warning is no reason and no flag here either (D469) */
    // eslint-disable-next-line react-doctor/js-set-map-lookups -- each warning's own short list of the men it names, asked once for one man: it is a different list for every warning, so a Set would be built for a single look-up
    .filter(w=>w&&(w.who||[]).includes(String(id)))
    .map(w=>({sev:String(w.sev||'note'),msg:String(w.msg||'')}))
    .filter(w=>w.msg)
}
export function availHTML(d:any,di:any,ed:any){
  const A=availByWave(d);
  /* in edit mode an available puck is a drag source — drag it straight onto a line,
     a duty, a sim or a programme item */
  const pk=(id:any)=>`<span class="seat"${ed?` data-drag="1" data-person="${id}"`:''}>${puck(id,sev(di,id),true,chip(di,id),dsh(di,id),traceHit(di,id))}</span>`;
  /* (SANS on THIS day — D2313: a man who became SANS later is one of the day's regulars, engine/people.ts sansOn) */
  const isoD=dayIso(String(CURWEEK),+di||0);
  const active=(ids:any)=>ids.filter((id:any)=>!sansOn(id,isoD));
  /* pilots-then-WSOs in CAT-ladder order (owner, 24 Aug 26 — the same reading
     order as the add-people picker; byCrew is the shared comparator). availByWave
     hands these back callsign-sorted; this is a display re-order only. */
  const grid=(ids:any)=>ids.length?`<div class="ap-grid">`+[...ids].sort(byCrew).map(pk).join('')+`</div>`:`<div class="ap-empty">— none free —</div>`;
  const bandTxt=(w:any)=>{const a=w.s>0?hhmm(w.s):'AM', b=w.e<1440?hhmm(w.e):'end';return `${a}–${b}`;};
  /* SANS AVAILABILITY LEFT THIS PANEL ENTIRELY (owner, 14 Aug 26) — it used to
     list every SANS body availByWave found free, which is the wrong
     question: it never asked what a SANS man had actually OFFERED, only
     whether nothing else was on his day. SANS crew now read from their own
     filed records in the card grid below the input blocks (sansCardsHTML),
     so this panel keeps a single count — how many SANS are offering
     ANYTHING today — as a pointer to that grid, not a second listing of it. */
  /* (the schedule in view's own SANS men, on this day — multi-squadron step 3, engine/roster.ts) */
  const sansOffering=rosterOf(UNIT,isoD).filter((id:any)=>sansOn(id,isoD)&&!PEOPLE[id].archived&&sansAvailOn(id,d.dt)).length;
  const allA=active(A.anyWave);
  if(AVSHUT.has(di)){
    const parts=[`${allA.length} all day`];
    A.wins.forEach((w:any,i:any)=>{const n=active(A.byWave[i]).length;
      if(n)parts.push(`+${n} ${w.night?'night':(ORD[i]||(i+1)+'th')+' wave'}`);});
    parts.push(`${sansOffering} SANS offering`);
    return `<div class="availpuck sec sec-avail"><div class="ap-h" data-avtog="${di}">`
      +`<span>Available crew</span><span class="n">${parts.join(' · ')} ⌄</span></div></div>`;
  }
  let h=`<div class="availpuck sec sec-avail"><div class="ap-h" data-avtog="${di}">`
    +`<span>Available crew</span><span class="n">⌃</span></div>`;
  if(A.wins.length){
    A.wins.forEach((w:any,i:any)=>{const ids=active(A.byWave[i]), total=w.priorEmpty?0:ids.length+allA.length;
      h+=`<div class="ap-grp">${ORD[i]||(i+1)+'th'} wave${w.night?' · night':''} <span style="color:var(--ink-3);font-weight:500">${bandTxt(w)}</span> · ${total} can fly</div>`;
      h+=ids.length?grid(ids):(total?`<div class="ap-empty">all of them are under Available all day ↓</div>`:`<div class="ap-empty">— none free —</div>`);});
    h+=`<div class="ap-grp">Available all day · ${allA.length}</div>`+grid(allA);
  } else {
    h+=`<div class="ap-grp">Available all day · ${allA.length}</div>`+(allA.length?grid(allA):`<div class="ap-empty">Everyone is on the programme.</div>`);
  }
  return h+`</div>`;
}
/* ---- SANS AVAILABILITY, ONE CARD GRID (owner rework, 14 Aug 26) ----------
   The old per-record ROW — a full-width strip of typeable time/remarks
   cells — made sense when the owner had a handful of SANS filing hours; with
   26 in real use, 26 full-width rows is the wrong shape. One shared builder
   now backs BOTH the week's SANS group (sansSectionHTML below) and the
   board's SANS panel (sbSansPanel, ui/board-html.ts) so a scheduler reads
   the identical grid wherever they open it — sansCardsHTML is exported for
   exactly that second caller. A card is: the puck, the record's own window
   as plain text, the offered-event letters (--san purple, the .sansb
   family), and the remarks, ellipsized. The whole card is the click target —
   it carries the SAME data-inpedit address inpEditLabel already builds
   (the input's stable inpId), so the delegated click router in interactions.ts
   needs no new wiring to open the input-edit dialog from it. `ro` (a read-only board)
   withholds that attribute and draws a plain, unclickable div instead of a
   button — the same editable/read-only split every other input row already
   makes (see inpEditLabel itself). */
const SANS_COMBO_ORDER=['F/O/A','F/O','F/A','O/A','F','O','A'];
function sansCardTime(rec:any){
  if(rec.allday)return 'all day';
  if(rec.half==='am')return 'AM';
  if(rec.half==='pm')return 'PM';
  if(rec.s!=null&&rec.e!=null)return `${hm24(rec.s)}–${hm24(rec.e)}`;
  return 'all day';                    // a thin record fails open, same as sansWindow
}
/* ORDER (owner spec, 14 Aug 26): a bounded window (not all-day) first,
   earliest start first — sansWindow already answers "AM sorts as 0, PM as
   721" for the two half-day cases, so this needs no separate am/pm case of
   its own. All-day records follow, grouped by which events they offer, in
   ONE fixed combo order: sansLetters always prints f/o/a in that order, so
   the seven possible combinations ARE the seven strings in SANS_COMBO_ORDER
   — no group headers, because the letters already printed on each card say
   which group it is in. Array.prototype.sort is stable (ES2019+), so
   records that tie on both keys keep whatever order the caller handed in. */
/* wrapPk: the board's OIL Earn hands its inert wrap in here (a SANS offer earns no OIL, D1783 — the code read's finding
   1, 8 Nov 26), so this grid stays free of OIL; the week passes none and draws exactly as before. */
export function sansCardsHTML(rows:any[],di:any,ro?:any,wrapPk?:(inp:any,pk:string)=>string){
  if(!rows||!rows.length)return '';
  const ordered=rows.slice().sort((a:any,b:any)=>{
    const at=!a.allday, bt=!b.allday;
    if(at!==bt)return at?-1:1;
    if(at)return sansWindow(a)[0]-sansWindow(b)[0];
    const ai=SANS_COMBO_ORDER.indexOf(sansLetters(a)), bi=SANS_COMBO_ORDER.indexOf(sansLetters(b));
    return (ai<0?SANS_COMBO_ORDER.length:ai)-(bi<0?SANS_COMBO_ORDER.length:bi);
  });
  return `<div class="sanscards">`+ordered.map((inp:any)=>{
    const pk=PEOPLE[inp.person]
      /* the seat's own four marks (D1013, D1017): a dotted or dashed ring here too, never a solid one of the card's own */
      ? (p=>wrapPk?wrapPk(inp,p):p)(puck(inp.person,sev(di,inp.person),true,chip(di,inp.person),dsh(di,inp.person),traceHit(di,inp.person)))
      : `<span class="itxt">${esc(inp.person)}</span>`;
    const letters=sansLetters(inp);
    const rmk=String(inp.remarks||'').trim();
    const inner=`<span class="sanscard-top">${pk}${letters?`<span class="sanscard-l">${esc(letters)}</span>`:''}</span>`
      +`<span class="sanscard-t">${esc(sansCardTime(inp))}</span>`
      +(rmk?`<span class="sanscard-r" title="${esc(rmk)}">${esc(rmk)}</span>`:'');
    return ro
      ? `<div class="sanscard">${inner}</div>`
      : `<button class="sanscard" data-inpedit="${esc(inpId(inp))}" title="Edit this input — times, type, remarks or delete">${inner}</button>`;
  }).join('')+`</div>`;
}
/* the week's own wrapper — same `.sub.plist.one.sec.sec-sans` shape (and the
   same purple left-bar contract) every other input group under dayHTML
   wears, scheduler-side only like Personal Inputs: a member files this on
   the Inputs page, a scheduler reads it here. Unlike the board's panel
   (always drawn, empty state and all — see sbSansPanel) this keeps inGrp's
   old convention of printing NOTHING when there is nothing to show: the week
   is the day's working surface, not a squadron-wide list that owes an
   explicit "nil" every single day. */
export function sansSectionHTML(d:any,di:any,ed:any){
  if(!ed)return '';
  /* (one card a man SANS that day — engine/inputs.ts sansFaceShown, D2341; the fresh Opus read's F1, chat 152) */
  const rows=inputsOn(d.dt).filter((inp:any)=>isSansAvail(inp.type)).flatMap((r:any)=>facesOf(r)).filter((f:any)=>sansFaceShown(f,d.dt));
  if(!rows.length)return '';
  return `<div class="sub plist one sec sec-sans"><div class="sub-h">SANS Avail</div>`
    +sansCardsHTML(rows,di,false)+`</div>`;
}
/* [AL-LOOK] HIS D3015 (30 Nov 26): a jet whose stores were ALL taken off keeps the short mark an emptied remark keeps,
   where the stores were — dotted while waiting, solid while newest, then the older dot (the stylesheet's emptied-box
   rules draw it on this empty marked element); the remark's own words stay plain. Nothing while a store is still on (its
   chips wear the colour) or when the stores never changed. `key` is the jet's `di.gi.li.ai`. */
export function storesGone(key:any,o:any){
  if(storesView(o))return '';
  const g=goneAttr(`st:${key}`);return g?`<span class="stgone" aria-hidden="true"${g}></span>`:'';}
export function storesView(o:any){
  o=o||{};
  const on=STORE_CFG.filter(([k]:any)=>o[k]);
  if(!on.length&&!o.bombs)return'';
  return `<span class="stores">`+on.map(([,lab]:any)=>`<span class="stchip on">${esc(lab)}</span>`).join('')+(o.bombs?`<span class="stchip bomb">◈ ${esc(o.bombs)}</span>`:'')+`</span>`;
}
/* the day's issue strip. Collapsed it is a one-line summary; expanded (DWOPEN)
   it lists the warnings right here in the column — no centred modal. */
/* THE CROSS-DAY STRIP: what this day does to the next one. A crew-rest breach
   is raised where the man is TOLD TO REPORT, so the day that caused it — the
   only day a scheduler can still change — used to say nothing at all. It sits
   INSIDE the day's issue list, below the warnings and above the advisories
   (owner, 7 Aug 26 — red business, but tomorrow's), in the same row box as its
   neighbours (the container is display:contents; the dotted bar and the pink
   label are the identity, not a different box). Deliberately outside the
   ⚠ count above it: these are not this day's issues, they are its
   consequences, and inflating the day's issue count with tomorrow's warning
   would make two days report the same breach.
   Each row carries the NEXT day's (di, ix), so the ordinary .witem handler
   navigates it with no new click path — and a row whose warning has moved
   under an edit (WARN is rebuilt wholesale) is dropped rather than left
   pointing at whatever now sits at that index.

   ON DEMAND, not standing (owner, from the deployed site, 7 Aug 26). It used
   to paint with nothing clicked, which put several lines of tomorrow's prose
   on top of a day whose own issue list was still collapsed — the day read as
   though it had a problem of its own. It now needs an ASK: the day's warning
   list open, or that man's puck clicked. What stays standing is the mark on
   the PUCK — the dotted ring and its R tag (owner's call, same message) — so
   the day still says "there is something here, and here is where to click"
   without saying what. That is the whole difference from the pre-6 Aug
   behaviour this looks like a revert to: back then only focusing the warning
   itself revealed the cause, so you had to already know; now the day tells
   you where to look, and opening the list is enough to be told. */
function dayTraceHTML(di:any,pf:any){
  if(PV&&!OFW)return '';
  if(!pf&&!DWOPEN.has(di))return '';
  /* one trace object can carry TWO rows since 5 Sep 26: the crew-rest
     fields (top level) and the run trace (`run`) — each resolves its own
     warning on its own breach day (tdi), so they are split here */
  const rows=tracesOn(di)
    .filter(({id}:any)=>!pf||id===pf)
    .flatMap(({id,t}:any)=>[
      /* under a face or a look (PV + OFW) the breach's day resolves in ITS displayed list — the one its tap reads */
      ...restTraceEntries(t).map((entry:any)=>({id,t:entry,kind:'CR',tdi:entry.di,ix:entry.di==null?-1:traceIx(entry,id,undefined,PV&&OFW?displayedBundle(entry.di):undefined)})),
      ...(t.run?[{id,t,kind:'RUN',tdi:t.run.di,ix:t.run.di==null?-1:traceIx(t,id,'RUN',PV&&OFW?displayedBundle(t.run.di):undefined)}]:[]),
    ])
    /* tdi==null is the FORWARD trace across the week edge (validate.ts's
       phantom next-Monday pass): the breach it points at lives on next
       week's Monday, a day this week's warning list cannot address — so
       there is no warning index to resolve and none is required. Every
       other trace still drops out when its warning no longer resolves. */
    /* …except on a published day's face (OFW), as a belt: the next-day mark and the breach it points at are both LIVE
       there (D183, D184) and come from the same official pass, so the breach resolves; should it ever not (a published
       next day whose issued list the mark predates), the row is still drawn and simply does not jump */
    .filter((r:any)=>r.ix>=0||r.tdi==null||OFW);
  if(!rows.length)return '';
  const wf=shownFocus();
  return `<div class="dwtrace">`+rows.map(({id,t,kind,tdi,ix}:any)=>{
    const cs=PEOPLE[id]?PEOPLE[id].cs:id;
    /* THE RUN ROW (owner, 5 Sep 26): the same box crew rest draws, saying
       which day the run breaks on. Nothing to pan to — the cause is the
       whole run, not one sortie — so no wpd/wpk; the jump still focuses the
       breach on its own day, or is inert for next Monday. */
    if(kind==='RUN'){
      const r=t.run;
      const onR=r.di!=null&&wf&&wf.di===r.di&&wf.ix===ix;
      const addrR=r.di!=null&&ix>=0?` data-wdi="${r.di}" data-wix="${ix}" data-wld="${di}" title="Jump to the day the run breaks"`
                            :r.di!=null?` title="As published — that day has changed since"`
                            :` title="Next week's Monday — load it to see the breach itself"`;
      return `<div class="witem hard wtr${onR?' on':''}"${addrR}>`
        +`<span class="wbar"></span><span><span class="wcode">Breaks ${esc(r.dow||'next Monday')}</span>`
        +`<b>${esc(cs)}</b> — his ${ordinal(r.n)} day in a row falls on ${esc(r.dow||'next Monday')}; a break day before then clears it.</span></div>`;
    }
    /* THE VIEW STAYS HERE (owner, from the deployed site, 7 Aug 26). The row
       still addresses the NEXT day's warning — that breach is what gets focused,
       and his pucks there light — but the pan lands on the leg on THIS day that
       caused it. The row's own prose already says which day breaks; what it
       cannot show is which sortie ran late, and that is the only thing on the
       page a scheduler can still move. `wpd` is this day (the builder's own di,
       so it cannot disagree with where the row is drawn) and `wpk` the causing
       leg's slot-key; interactions.ts hangs them on the focus and
       scrollToWarnFocus prefers them. Absent fromKey emits neither and the row
       behaves exactly as it did. */
    const pan=t.fromKey?` data-wpd="${di}" data-wpk="${esc(t.fromKey)}"`:'';
    /* the active mark keys on the address the row CARRIES — the next day's
       warning — because that is what a click on it focuses */
    const on=tdi!=null&&wf&&wf.di===tdi&&wf.ix===ix;
    /* the forward (cross-week) trace carries no data-wdi: there is no
       warning on THIS week to focus — interactions.ts's `.witem[data-wdi]`
       branch simply never matches it, so a tap is inert rather than a
       misfire. The breach itself appears on Monday when next week loads. */
    const addr=t.di!=null&&ix>=0?` data-wdi="${t.di}" data-wix="${ix}" data-wld="${di}"${pan} title="Jump to the line on this day that caused it"`
      :t.di!=null?` title="As published — that day has changed since"`
                         :` title="Next week's ${esc(t.dow||'Monday')} — load it to see the breach itself"`;
    return `<div class="witem hard wtr${on?' on':''}"${addr}>`
      +`<span class="wbar"></span><span><span class="wcode">Breaks ${esc(t.dow||'the next day')}</span>`
      +`<b>${esc(cs)}</b> — had to leave by <b>${esc(t.leaveBy)}</b>. ${escMsg(t.msg||'')}</span></div>`;
  }).join('')+`</div>`;
}
/* A day with no issue box of its own still shows the trace in the SAME
   geometry as everyone else's rows (owner, 7 Aug 26 — its old private
   container was a different width and a different box, which read as a
   different kind of thing). `solo` restores the top border .dwlist sheds
   when a .daywarn header sits above it. */
const soloTrace=(di:any,pf:any)=>{
  const t=dayTraceHTML(di,pf);
  return t?`<div class="dwbox open"><div class="dwlist solo">${t}</div></div>`:'';
};
/* the year whose leave war period is missing, for the one check that offers to
   create it — '' for every other check, for a member, and whenever a period
   already covers the day. Asked of the hook, so the button and the sentence
   beside it cannot ever name different years. */
/* EXPORTED because the board's side panel draws this same check (boardWarnHTML
   in ui/board.ts) and carried only the mute ✕ — so on the one surface where a
   scheduler actually works the day and publishes it, the app named what was
   missing and offered no way out (walk find, 22 Sep 26, on Sat 6 Feb 28). One
   body, so the button and the sentence beside it can never name different
   years, and only this check ever grows an action. */
export function mkPeriod(w:any,di:any){
  return w&&w.code==='OIL_NO_PERIOD'&&canEditSched()?HOOKS.oilNoPeriod(+di):'';
}
/* ONLY SCHEDULERS SEE THE THREE NOTES ABOUT HOW AN IN-TIME LINE IS TYPED (D4476): View-only Sched, whoever reads it and
   whichever copy it draws, and a look back at a published version, which shows what View-only Sched shows (D187), leave them
   out of the list, its count and its colour. The others keep their places in the list, which a tap finds them by. */
const readFace=()=>OFW||CURPAGE==='viewsched'
const faceWarns=(ws:any[])=>ws.map((w:any,ix:any)=>({w,ix})).filter((x:any)=>!readFace()||!LINE_NOTES.has(x.w.code))
export function dayWarnHTML(di:any){
  const all=(WARN.byDay[di]&&WARN.byDay[di].warns)||[];
  /* When a puck is clicked the box narrows to that person's issues on this day
     — every other day they are flagged on opens the same way, so a cause that
     sits on the day before is right there next to the effect. */
  const pf=PFOCUS&&PFOCUS.id, wf=shownFocus();
  /* THE "GOES AWAY / NEW ONCE SIGNED" DIFF (published-schedule flagging, §6/§14.5).
     On the WORKING view of a published day whose working copy diverges from the
     signed version, mark each warning the unpublished edit will ADD ("new once
     signed") and, struck through, each one it will CLEAR ("goes away once signed").
     Gated hard so a non-diverged / unapproved / official-face render is byte-identical
     (parity): OFF the official face (!OFW), the day is published, and OFFICIAL is a
     DISTINCT bundle from WORKING (the alias means no divergence anywhere). Keyed by
     code + who + flag-day + cause-day, message EXCLUDED so a within-threshold edit
     does not mark spuriously (§14.5). Computed BEFORE the empty-list early return
     (Codex CRPF-012) so a hidden fix that clears the LAST warning still shows its
     "goes away" row; person-filtered so a pf-focused box shows only that person's. */
  const diffMode=!OFW&&dayApproved(di)&&officialWarn()!==WARN;
  const inPf=(w:any)=>!pf||(w.who||[]).includes(pf);
  const wkey=(w:any)=>`${w.code}|${(w.who||[]).slice().sort().join(',')}|${w.di}|${w.prevDi==null?'':w.prevDi}`;
  const offW:any[]=diffMode?((officialWarn().byDay[di]&&officialWarn().byDay[di].warns)||[]).filter((w:any)=>inPf(w)&&!LINE_NOTES.has(w.code)):[];
  const workKeys=new Set(all.filter(inPf).map(wkey));
  const offKeys=new Set(offW.map(wkey));
  const goneW=diffMode?offW.filter((w:any)=>!workKeys.has(wkey(w))):[];
  /* …nor is one of the In-time notes "new once signed": publishing shows it to nobody (D4476) */
  const sigNew=(w:any)=>diffMode&&!LINE_NOTES.has(w.code)&&!offKeys.has(wkey(w))?`<span class="wsig new" title="This warning is not on the signed version — publishing this day adds it">new once signed</span>`:'';
  const items=pf?personWarns(di,pf):faceWarns(all);
  /* the strip stands on its own: a day with no issues of its own can still be the
     day that wrecks tomorrow, or one whose only issues clear once signed — both
     worth seeing. Only bail when there is genuinely nothing to show. */
  if(!items.length&&!goneW.length)return soloTrace(di,pf);
  /* A HIDDEN WARNING IS NOT COUNTED (owner D472, 1 Oct 26 — "if there are 3 issues initially and a scheduler clicks 1 to
     hide it should just show 2 issues"; it replaces the Aug 26 "the header keeps its true count and colour"). The count,
     the "N warnings" (its s by count, as the board's bar — [SCHED-MARKS-WALK-ODDS] 1) and the bar's colour read the SHOWN warnings; the count line says nothing about a hidden one — it
     is noticed only by opening the list, where its line stays in place, struck out and darker (D469). With every issue
     hidden the bar stays, quiet, so that line can still be reached and flagged again (D475). `off` is the warning's own
     mark from the bundle being drawn — the working copy's hides on Edit Schedule, the issued ones on a published face. */
  const dw=shownWarns(items.map((x:any)=>x.w));
  const sevOfList=(ls:any[])=>ls.some((w:any)=>w.sev==='hard')?'hard':ls.some((w:any)=>w.sev==='adv')?'adv':'note';
  const worst=dw.length?sevOfList(dw):goneW.length?sevOfList(goneW):'calm';
  const nh=dw.filter((w:any)=>w.sev==='hard').length;
  const open=DWOPEN.has(di);
  const cs=pf&&PEOPLE[pf]?PEOPLE[pf].cs:'';
  let h=`<div class="dwbox ${open?'open':''}${pf?' pfoc':''}" data-dwbox="${di}">`
   +`<div class="daywarn ${worst}" data-daywarn="${di}">`
   +`${pf?`<span class="dwwho">${esc(cs)}</span>`:''}`
   +(dw.length
      ? `<b>⚠ ${dw.length} issue${dw.length>1?'s':''}</b>${nh?` · ${nh} warning${nh>1?'s':''}`:''}`
      : goneW.length?`<b>⚠ ${goneW.length} to clear once signed</b>`:`<b>✓ No issues</b>`)
   +`<span class="dwcar">${open?'▲':'▼'}</span></div>`;
  if(open){
    /* HIDING A WARNING IS ON EDIT SCHEDULE TOO (owner, 29 Aug 26 — "the hide warning option should be available on edit
       schedule too … and both are in sync"): the ✕ / ↺ (data-woff) routes through the SAME handler the board's panel
       uses (interactions.ts), on the one set of the working copy's hides. Gated to Edit Schedule (editMode()) exactly
       like the board's canEditSched().
       THE LINE STAYS WHERE IT IS, STRUCK OUT AND DARKER (owner D469 / D475, 1 Oct 26 — "it shouldn't totally disappear,
       it should just show a strike out and it's darker. Ready to be reactivated again for flagging"): a hidden warning
       keeps its place and its index, wears `.hid`, and its ✕ becomes the flag-again arrow (drawn since D1792 (d)). The old "N hidden" fold is gone. EVERYONE who
       opens the list sees the struck line — View-only Sched and a look at a version too, with no button there: only a
       scheduler flags it again, and only on the working copy (D475). The mark is the warning's own `off`, never the
       working copy's set: a published face shows the hides it went out with (D471). */
    /* …never a button under a look at a version (PV): a record is read, not edited — no ✕ / ↺, no "create the period" */
    const ed=editMode()&&!PV;
    const row=({w,ix}:any)=>{
      const names=(w.who||[]).map((id:any)=>PEOPLE[id]?PEOPLE[id].cs:id).join(', ');
      const on=wf&&wf.di===di&&wf.ix===ix, hid=!!w.off;
      return `<div class="witem ${w.sev}${on?' on':''}${hid?' hid':''}" data-wdi="${di}" data-wix="${ix}" title="${hid?'Hidden — it flags no puck and is not counted. ':''}Jump to the puck that caused this">`
        +`<span class="wbar"></span><span${ed?' class="wtx"':''}><span class="wcode">${esc(wlbl(WCODE[w.code]||w.code,di))}</span>`
        +`<b>${esc(names)}</b>${names?' — ':''}${escMsg(w.msg||'')}${hid?'':sigNew(w)}</span>`
        /* a hidden line's flag-again is the app's drawn Reset arrow, "put back" as on the Leave War's Reset order (owner D1792 (d),
           8 Nov 26); the ✕ that hides a line stays typed, the app's close-and-remove mark */
        +(ed?`<button class="witem-mute" data-wkey="${esc(hideKey(w))}" data-woff="${di}.${ix}" title="${hid?'Flag this again':esc(hideTitle(w))}">${hid?glyphSvg(RESET_INNER,'wmuteico'):'✕'}</button>`:'')
        /* THE WAY OUT, BESIDE THE REASON (owner's ruling D19, 22 Sep 26 —
           "indicate that the leave war period doesn't exist, create it"). Only
           this one check carries an action, and only for a scheduler: saying
           what is missing and leaving him to find the Leave War himself is half
           an answer. The year is read from the SAME hook the warning was
           written from, never parsed back out of its sentence. */
        +(!PV&&!hid&&mkPeriod(w,di)?`<button class="witem-act" data-mkperiod="${esc(mkPeriod(w,di))}" title="Creates the ${esc(mkPeriod(w,di))} Leave War period, with nothing open for bidding, and takes you to the Leave War to open its dates">Create the ${esc(mkPeriod(w,di))} period</button>`:'')
        +`</div>`;
    };
    /* an OFFICIAL-only warning (it clears once the day is signed): struck through,
       non-interactive (its index belongs to the official bundle, not this working
       list), ranked by its own severity among the shown rows. */
    const goneRow=(w:any)=>{
      const names=(w.who||[]).map((id:any)=>PEOPLE[id]?PEOPLE[id].cs:id).join(', ');
      return `<div class="witem ${w.sev} gone" title="On the signed version — publishing this day removes it">`
        +`<span class="wbar"></span><span${ed?' class="wtx"':''}><s><span class="wcode">${esc(wlbl(WCODE[w.code]||w.code,di))}</span> `
        +`<b>${esc(names)}</b></s> <span class="wsig gone">goes away once signed</span></span></div>`;
    };
    /* the cross-day row ranks below this day's warnings and above its
       advisories (owner, 7 Aug 26): it is red business, but tomorrow's.
       items are already severity-sorted (validate.ts), so the seam is the
       first non-hard row. A hidden warning keeps its place in that order. */
    const cut=items.findIndex((x:any)=>x.w.sev!=='hard');
    const hards=cut<0?items:items.slice(0,cut), rest=cut<0?[]:items.slice(cut);
    h+=`<div class="dwlist">`+hards.map((x:any)=>row(x)).join('')
     +dayTraceHTML(di,pf)
     +rest.map((x:any)=>row(x)).join('')
     +goneW.map(goneRow).join('')
     +(pf&&PFOCUS.days.length>1
        ? `<div class="dwecho">${esc(cs)} is also flagged on ${esc(PFOCUS.days.filter((x:any)=>x!==di).map(dowShort).join(', '))}</div>`:'')
     +(wf&&wf.di===di
        ? `<div class="dwecho">The same aircrew are lit dashed on every other day they appear</div>`
          +`<button class="dwclear" data-dwclear="1">✕ ${pf?`Back to ${esc(cs)}’s issues`:'Clear focus'}</button>`:'')
     +`</div>`;
  }
  return h+`</div>`;
}
/* One line's display markup (intimeLineHTML, below) — THE TIME THE APP USES IS BOLD, wherever it stands (owner D4423, 23 Dec
   26, on the drawings), AND SO ARE THE FORMATIONS IT APPLIES TO (D4460, D4463): asked of the one reader (readLine, with the
   wave's callsigns), so the bold can never name another time than crew rest takes. Of two times only the one used, but each
   part's own in a row read as two lines (D4444); a line for the whole wave, its time alone; a line that gives no in-time,
   nothing, so a mistyped name stays plain and he sees where the time went. Drawn from the line as its box would
   save it (intimeFold — owner, 30 Aug 26: every time reads 08:00), so a visit that types nothing reads back the line
   stored. DISPLAY only: the model string is untouched here, which is what keeps the seed's
   stored lines byte-identical for parity (the html.test dayHTML compare
   folds the reference's own <b>NNNNH</b> the same way before comparing —
   its noItTime normaliser, a no-op on the port's already-folded output). */
/* THE WAVE HEADER'S IN-TIME / RALLY CLOCK, AND ITS REFRESH IN PLACE (W16, the Codex stack check, 5 Oct 26). The header
   sits in the same block as the wave's own text boxes, so while the caret is in one of them that block is not redrawn
   (ui/dayswap.ts swapDayAround) — and the header went on showing the clock from before the line was edited ("21:30
   (prev day)" beside a line reading 22:30H). refreshWaveReports rewrites the header's WORDS from the model: text
   nodes only, no element replaced, nothing near the caret — and no new markup (the edit week is compared byte for
   byte with the reference, html.test.ts). One body for the builder and the refresh, so the two cannot drift: on the
   week, what follows the wave's label (" · NIGHT", and the clock only when it falls on the previous day, as before).
   Waves are found by the drag address every edit-mode wave carries. The board's header note ("In-time / Rally 09:40 ·
   4 ac") is gone (owner D947, 16 Oct 26): the report times are in the yellow lines right under it. */
/* A BB or AVALON wave's label is just "STANDALONE" on a phone (owner D4475, 24 Dec 26): what it is checked for is hidden there by
   the stylesheet (.sa-checks), or it runs off the screen. "· flies" is short and stays. */
export const SA_CHECKS='<span class="sa-checks"> · availability, currency and seat checks only</span>';
export function waveHeadTail(w:any):string{
  const sa=isStandalone(w);
  const night=!sa&&w.night&&!/night/i.test(w.label)?' · NIGHT':'';
  const r=sa?null:waveInTime(w);
  return night+(r!=null&&r<0?` · ${REPORT_WORD} ${stated(r,true)}`:'');
}
/* …AND THE BOARD'S: a small "(prev day)" in the wave's header where its in-time / rally falls on the evening before (owner
   D949 Q1, 17 Oct 26): the one cue of the removed header note (D947) nothing else on the board gives — the yellow lines
   under it print the clock alone. Drawn by the board's builder (board.ts) and kept true by the refresh below. */
export const SB_PREVDAY='<span class="sb-prevday">(prev day)</span>';
export function sbPrevDay(w:any):boolean{if(!w||isStandalone(w))return false; const r=waveInTime(w); return r!=null&&r<0;}
/* THE RED NOTE UNDER A WAVE'S IN-TIME LINES — ONE BODY FOR EVERY WRITER (owner D1648, 5 Nov 26 — "Go" on the mock-up page's
   question 4): the builder below (intimesInner), the refresh above it, and the two in ui/textedit.ts (a line being typed, a
   line committed) each joined the wave's issues one message per formation, so a wave of several unnamed lines (each named
   for the wave) and an unreadable whole-wave clock said the same sentence once a line — "WAVE 3: reporting line 1 has no
   recognised clock. Check the time." three times. Each distinct sentence is said once now, in the order first met; the
   day's issues list (engine/reporting.ts reportingIssuesForDay, read by validate) is unchanged. A fault the formation's
   own R box causes is the box's to explain, never the lines' (D509 — the box carries it), as before.
   A WARNING HIDDEN IN THE DAY'S LIST SAYS NOTHING HERE EITHER (D4477): asked of the working copy's own hides, by the key the ✕
   files (engine/warnhide.ts), so it is back the moment someone flags it again or what it says changes. The red note is drawn
   on the working copy alone, never on a published face. */
const lineIssues=(w:any,gi:number,di:number)=>reportingIssuesForWave(w,gi).filter(i=>!(i.box&&!i.lines.length)
  &&!(WARNOFF.size&&WARNOFF.has(hideKey({di,code:i.code,who:[],msg:i.msg,...noteWave(w,i.code)}))));
/* a line each, so a glance says who each is about (D4552): the break is kept by the style (.reporting-feedback, pre-line) */
const onceEach=(xs:ReportingIssue[])=>[...new Set(xs.map(i=>i.msg))].join('\n');
export function reportNote(w:any,gi:number,di:number):string{return onceEach(lineIssues(w,gi,di));}
/* …AND WHILE A LINE IS BEING TYPED (owner D4462): that box is quiet but for what is told at once — a time tried and not read,
   and a wrong order (D509). Its other notes wait for the box to be left (engine/reporting.ts `waits`). Only that box: every
   other line keeps the note the saved wave gives it, in the number it has there, whatever stands above it meanwhile.
   `typed` are the lines now in the box of line `at`. */
export function typingNote(w:any,gi:number,di:number,at:number,typed:string[]):string{
  const intimes=[...(w.intimes||[])]; intimes.splice(at,1,...typed);
  const now=lineIssues({...w,intimes},gi,di), saved=lineIssues(w,gi,di).filter(i=>i.code!=='REPORT_ORDER'), line=(i:ReportingIssue)=>i.lines[0]!;
  return onceEach([...now.filter(i=>i.code==='REPORT_ORDER'),...saved.filter(i=>line(i)<at),
    ...now.filter(i=>i.code!=='REPORT_ORDER'&&!i.waits&&line(i)>=at&&line(i)<at+typed.length),...saved.filter(i=>line(i)>at)]);
}
export function refreshWaveReports(root:ParentNode|null|undefined):void{
  if(!root)return;
  /* …and the red explanation under a wave's lines (the Rally reader's second pass, 6 Oct 26; D509 "explained while
     editing"): it was rewritten only by its block's redraw or by typing in a LINE, so a take-off or brief committed by
     Tab left it stale beside a correct warning list. Text only; never the block the caret is typing in. */
  root.querySelectorAll<HTMLElement>('.intimes[data-intimes]').forEach(blk=>{
    if(blk.contains(document.activeElement))return;
    const [di,gi]=String(blk.dataset.intimes).split('|').map(Number), w=DAYS[di!]&&DAYS[di!].waves&&DAYS[di!].waves[gi!];
    const note=blk.querySelector('[data-reporting-feedback]');
    if(!w||!note)return;
    const want=reportNote(w,gi!,di!);
    if(note.textContent!==want)note.textContent=want;
  });
  root.querySelectorAll<HTMLElement>('[data-move^="mv:w."]').forEach(go=>{
    const [di,gi]=String(go.dataset.move).slice(5).split('.').map(Number), w=DAYS[di!]&&DAYS[di!].waves&&DAYS[di!].waves[gi!];
    if(!w)return;
    /* the board's wave header carries no clock since round 1b (owner D947) — only its "(prev day)" (D949), put in or taken
       out here; an element beside the title, never near the caret */
    if(go.classList.contains('sb-go')){
      const h=go.querySelector(':scope > .sb-go-h'); if(!h)return;
      const el=h.querySelector(':scope > .sb-prevday'), want=sbPrevDay(w);
      if(want&&!el){ const at=h.querySelector(':scope > .night')||h.querySelector(':scope > .sb-wtitle'); if(at)at.insertAdjacentHTML('afterend',SB_PREVDAY); }
      else if(!want&&el)el.remove();
      return;
    }
    const head=go.querySelector(':scope > .go-tab > .asd'); if(!head)return;
    const want=waveHeadTail(w), texts=[...head.childNodes].filter(n=>n.nodeType===3);
    if(texts.map(n=>n.nodeValue).join('')===want)return;
    texts.forEach(n=>n.remove());
    if(want){ const label=head.firstElementChild, node=document.createTextNode(want); if(label)label.after(node); else head.prepend(node); }
  });
}
export function intimeLineHTML(t:any,css:readonly string[]){
  const s=intimeFold(t,css); let h='', from=0;
  readLine(s,css).flatMap(p=>p.time?[p.time,...p.names]:[]).sort((a,b)=>a.at-b.at)
    .forEach(c=>{h+=`${esc(s.slice(from,c.at))}<b>${esc(s.slice(c.at,c.end))}</b>`;from=c.end;});
  return h+esc(s.slice(from));}
/* ek — the edit surfaces pass `${di}|${gi}` and the block renders PER-LINE:
   each line its own contenteditable span, each with an ordinary ✕ button
   BESIDE it (owner's iPhone, 21 Aug 26 — a button inside a contenteditable
   region is not reliably tappable on iOS, and typing in one shared block let
   WebKit clone spans and duplicate lines). The wrapper div is NOT editable
   any more; textedit.ts commits one line at a time off data-itline, which is
   what makes a stray span WebKit mints invisible to the commit. */
/* grip — the Scheduler Board alone (owner D593, D594: the lines drag into order there, never on Edit Schedule's week):
   each line and its ✕ sit in a row of their own carrying the line's move address and the board's six-dot grip, so
   ui/rowdrag.ts carries it as it carries any dense row. The line and its ✕ stay next-door siblings inside the row,
   which is all textedit.ts and the ✕ handler ask of them. */
/* [AL-LOOK] THE WALK'S FAULT 3 (1 Dec 26; his D2977, D2618, D2619) — A CHANGED IN-TIME LINE IS MARKED ALONE. A wave's
   lines are filed under ONE key, `it:<day>.<wave>` (ui/textedit.ts), so its mark used to sit on the whole block: the
   unchanged line beside the changed one, the ✕ buttons and the warning under them were all underlined. The mark goes on
   the words that changed: each line not found among the lines of the version before the amendment — the version before
   ALn for a published mark (that face's own book, inside a look back too), the issued version on screen for a waiting
   one — carries the key's mark; a line found there (once each, by its shown form, so a legacy "1200H" matches "12:00H")
   carries none. Where no line's words differ — a line deleted, or the lines only put in another order — every line left
   carries it, so the change still shows (a choice put to him with the fix). The block keeps only a mark that is no amendment's (a
   draft day's "OG" tag, as before). `block` is the block's attributes, `lines` each line's. */
export function itMarks(di:any,gi:any,w:any):{block:string,lines:string[]}{
  const lines:any[]=(w&&w.intimes)||[], a=alAttr(`it:${di}.${gi}`), css=callsignsOf(w)
  if(!/ data-al[cn]=/.test(a))return {block:a,lines:lines.map(()=>'')}
  const n=+((a.match(/ data-alc="(\d+)"/)||[])[1]||0)
  /* the version whose sequence is s, and the lines this wave held in it (by the wave's row id, else its place) */
  const vers=dayVersions(di)
  const snapAt=(s:number):any=>{const v=vers.find((x:any)=>x!=='live'&&verSeq(x)===s);return v!=null?daySnapOf(di,v):null}
  const linesIn=(snap:any)=>{const ws:any[]=(snap&&snap.d&&snap.d.waves)||[]
    const bw=(w&&w.rid)?ws.find((x:any)=>x&&x.rid===w.rid):ws[+gi]
    return ((bw&&bw.intimes)||[]).map((t:any)=>intimeFold(t,css))}   // the words shown, not the bold
  const cv=n?null:dayCurVer(di)
  let snap:any=n?snapAt(n-1):(cv!=null?daySnapOf(di,cv):null)
  const shown=lines.map((t:any)=>intimeFold(t,css))
  let base=linesIn(snap), rest:number[]=[]
  const out=shown.map((t:string,i:number)=>{const j=base.indexOf(t);if(j<0)return a;base.splice(j,1);rest.push(i);return ''})
  if(!out.some(Boolean))return {block:'',lines:lines.map(()=>a)}
  /* [AL-LOOK] THE FIX READS' CASE A (1 Dec 26; docs/superpowers/briefs/2026-12-01-al-look-fix-reads.md, Fable's finding
     1 and Opus's 2; the step-2 table's older mark, D2618): the book keeps ONE number per key, so once a later amendment
     (or a waiting change) touches another line of the wave, a line changed at an earlier one is found unchanged in the
     version before the key's mark and lost every mark. Each such line walks back: the version it was found in carries,
     frozen at its issue, the key's mark as it stood then (k); the line is compared with the version before ALk, and the
     first amendment it is not found before is its own — older or newest by the version on screen (publish.ts alcAttr).
     Bounded by the day's versions (k falls at each step), and only reached when the wave's key is marked. */
  const rk=ridKey(`it:${di}.${gi}`,DAYS)
  let lim=n||Infinity   // each step's k must fall, so a malformed frozen book can never loop
  while(rest.length&&snap){
    const k=+((snap.c||{})[rk]||0);if(!(k>=1)||k>=lim)break;lim=k
    const prev=snapAt(k-1);base=linesIn(prev)
    rest=rest.filter((i:number)=>{const j=base.indexOf(shown[i]!);if(j<0){out[i]=alcAttr(di,k);return false}base.splice(j,1);return true})
    snap=prev
  }
  return {block:'',lines:out}
}
/* one line's box and its ✕ — in its row, with the grip, on the board. Its own body so a line split off while the caret is
   in another box can be put in at once (D4318, ui/textedit.ts) as the redraw will draw it */
export function intimeBoxHTML(t:any,css:readonly string[],ek:string,i:number,grip?:boolean,m=''){
  const pair=`<span class="itline" contenteditable="true" spellcheck="false" data-itline="${ek}|${i}"${m}>${intimeLineHTML(t,css)}</span>`
    +`<button class="itx" data-itdel="${ek}|${i}" title="Remove this ${REPORTING_LABEL} line" aria-label="Remove this ${REPORTING_LABEL} line">✕</button>`;
  return grip?`<div class="itrow" data-move="mv:it.${ek.replace('|','.')}.${i}"><span class="sb-grip" title="Drag to move this line">⠿</span>${pair}</div>`:pair;
}
export function intimesInner(w:any,ek?:any,grip?:boolean,marks?:string[]){
  const css=callsignsOf(w);
  return ((w&&w.intimes)||[]).map((t:any,i:number)=>{
    const m=(marks&&marks[i])||''
    return ek?intimeBoxHTML(t,css,ek,i,grip,m):`<span${m}>${intimeLineHTML(t,css)}</span>`;
  }).join('')
    + (ek?`<span class="reporting-feedback" data-reporting-feedback data-warnkey="it:${ek.replace('|','.')}" role="status">${esc(reportNote(w,+ek.split('|')[1],+ek.split('|')[0]))}</span>`:'');}
/* AREA and TIME are not the model fields they are edited through. Until a
   scheduler types over them they READ OFF THE AIRCRAFT: the distinct area codes on
   the formation, and the formation's own TO–LD. Both surfaces have to agree on that
   or clearing the cell would heal it to '' while the renderer still says SOUTH —
   the model unchanged, the markup unchanged, and the strip blank for good. So the
   derivation lives here once and both callers use it. */
export function areaCodesOf(f:any){
  return [...new Set(((f&&f.aircraft)||[]).map((a:any)=>a.area).filter(Boolean))].join('  ·  ');}
export function areaText(f:any){const c=areaCodesOf(f); return f&&f.area!=null?f.area:c;}
export function atimeText(f:any){const c=areaCodesOf(f);
  return f&&f.atime!=null?f.atime:(c?`${f.to.replace(':','')}-${f.ld.replace(':','')}`:'');}
/* a text-domain time formatter. fmtT() is for markup — it returns esc(s) when the
   value will not parse — so assigning it to textContent double-escapes. */
export function fmtTxt(s:any){const m=parseHM(s); return m==null?String(s==null?'':s):hhmm(m);}
/* is this node already exactly what the given markup would parse to? esc() and the
   innerHTML getter do not escape the same characters — an apostrophe or the
   non-breaking space Chrome inserts for a double space makes a raw string compare
   permanently unequal — so the comparison is done after a round trip. */
export let SCRATCH:any=null;
/* one inline-editable text node. View mode emits exactly what it emitted before
   the B9 refactor (a plain span/b/i), so read-only users see no change at all —
   but they DO get the per-item AL colour, which is the point of alAttr here. */
/* `ph` is ghost text for an EMPTY cell, painted by CSS off data-ph (a
   contenteditable has no placeholder of its own). Emitted on the view branch
   too, not only the editable one — the week is what the squadron READS, and
   the one thing it carries today is MAIN/SPARE on a standalone line. */
/* THE FLYING TABLE'S TWO TIME HEADINGS (owner D1026, 19 Oct 26): the rally above the brief, the take-off above the
   landing. One constant for every builder that draws the heading row — the week below and the next-week peek (peek.ts),
   which draws its own copy of it. */
/* the R box's own timing fault, as attributes (week and board alike — board.ts) */
export function rlFaultAtt(faults:any[],li:number,fp:string){
  /* every fault the box takes part in, not the first (the narrow read's N2) */
  const xs=faults.filter((i:any)=>i.li===li); if(!xs.length)return '';
  return `${PV?'':` data-warnkey="${fp}.rl"`} title="${esc(xs.map((i:any)=>i.msg).join(' '))}"`;
}
export const WEEK_TIME_HEAD=['R<br>B','TO<br>LD'] as const;
/* A STANDBY LINE (SC, AVALON, BB) READS AS A FLYING LINE DOES (owner D1083, 20 Oct 26 — "2"): R over B, then START over
   END, as a flying line's R over B, then TO over LD. Until then the week drew R above START and no B at all, so a B typed
   on the Scheduler Board (SC's in-time, D1041) never showed here. The B is the line's own `f.br`, the board's box — no
   suggestion in it (D1039); empty, the week's faint dash (D1065). `sa-se` lets a phone draw START / END in smaller letters
   so the word fits its narrow column (09-week-responsive.css). One constant for the week and the peek. */
export const SA_TIME_HEAD=['R<br>B','START<br>END'] as const;
/* [AL-LOOK] THE FIX READS' CASE B (1 Dec 26; docs/superpowers/briefs/2026-12-01-al-look-fix-reads.md, Opus's finding 1)
   — WAS THIS EMPTY, MARKED BOX EVER EMPTIED? A box's key can carry more than its own words: a sim row's label key files
   its typed crew name, CX, flag and reason too, a Ground item's name its CX, flag, ⓘ, reason and source, a duty block's
   label its wave and no-conflict flag (engine/restore.ts dayKeys). So a box that was always blank wore the emptied
   place's short mark (D2975, D3018, D3020) the moment one of those changed. The mark is the emptied place's only where
   the box's own words were there before the change: in the issued version for a waiting mark, in the version before
   ALn for a published one. Found blank there too, it walks back by that version's own frozen mark for the key, as an
   in-time line does (itMarks): the first amendment before which the box held words emptied it, and the box wears that
   amendment's mark, older or newest by the version on screen. Never emptied: '' — the caller draws no emptied mark.
   Asked only of a box that is empty and marked (`at`, alAttr's string for it), so a pristine week reads nothing. */
export function emptiedMark(path:any,at:string):string{
  const di=keyDay(String(path)), rk=ridKey(path,DAYS), vers=dayVersions(di)
  const snapAt=(s:number):any=>{const v=vers.find((x:any)=>x!=='live'&&verSeq(x)===s);return v!=null?daySnapOf(di,v):null}
  /* the box's words in a version: its row found by id in that version's day, read through the one text reader */
  const had=(snap:any)=>{if(!snap||!snap.d)return false;const d0=DAYS[di];DAYS[di]=snap.d
    try{const p=posKey(rk,DAYS);return !!(p&&txtGet(p).trim())}finally{DAYS[di]=d0}}
  const n=+((at.match(/ data-alc="(\d+)"/)||[])[1]||0)
  let snap:any
  if(n)snap=snapAt(n-1);else{const cv=dayCurVer(di);snap=cv!=null?daySnapOf(di,cv):null}
  if(had(snap))return at
  let lim=n||Infinity   // each step's k must fall, so a malformed frozen book can never loop
  while(snap){const k=+((snap.c||{})[rk]||0);if(!(k>=1)||k>=lim)return '';lim=k
    const prev=snapAt(k-1);if(had(prev))return alcAttr(di,k);snap=prev}
  return ''
}
/* an empty marked box's mark, read through emptiedMark: `at` as given while the box holds words or wears no amendment
   mark; else the emptied place's own mark (`emp`), or `nemp` where the box was never emptied (the caller's class) */
export function emptyBoxMark(path:any,v:any,at:string):{at:string,emp:boolean,nemp:boolean}{
  if(!/ data-al[cn]=/.test(at)||String(v==null?'':v).trim())return {at,emp:false,nemp:false}
  const e=emptiedMark(path,at)
  return e?{at:e,emp:true,nemp:false}:{at,emp:false,nemp:true}
}
/* `extra` — attributes a caller adds as they are (already escaped): the R box's fault address and words (D1026) */
export function ted(path:any,val:any,ed:any,cls:any,tag?:any,ph?:any,extra?:string){
  tag=tag||'span';
  const t=TIME_TXT.test(String(path))?fmtT(val):esc(val==null?'':val);
  /* an empty box never emptied by an amendment (its key changed for another reason) wears `alnemp`, which the week's
     emptied-place rules skip (scheduler/04-pucks-sections.css; the fix reads' case B) */
  const em=emptyBoxMark(path,val,alAttr(path))
  if(em.nemp)cls=`${cls||''} alnemp`
  const a=em.at+(ph?` data-ph="${esc(ph)}"`:'')+(extra||'');
  if(!ed||!canEditSched())return `<${tag} class="${cls||''}"${a}${adr(path)}>${t}</${tag}>`;
  return `<${tag} class="${cls||''} txed" contenteditable="true" spellcheck="false" data-txt="${path}"${a}>${t}</${tag}>`;
}
/* Committing inside focusout would tear out the element the user is tabbing
   INTO, so validate now (cheap, no DOM) and defer the re-render to a macrotask
   that bails while focus is still inside some other editable text node. */
export let TXTQ=0;
/* `gr-frominput` tints a ground row that came from a personal input (owner,
   Aug 26 — activity inputs auto-land on the programme now, so the two need
   telling apart). `src` is the accept back-link, set only by acceptInput on a
   promoted ground row (slots.ts) — no aircraft, formation or plain input row
   carries it — so this reads true for exactly the input-derived rows on both
   the week (plRow) and the board (sb-arow), and nothing else. */
/* fyi = the ⓘ info-only flag (owner, 1 Sep 26): quiet styling, never a strike —
   the strike is cancel's language. Emitted only when the flag is set, so the
   seed week's markup — and the view-week reference compare — is untouched. */
export function rowCls(o:any){return (o&&o.cx?' cx':'')+(o&&o.info?' fyi':'')+(o&&o.flag?' redbox':'')+(o&&o.src?' gr-frominput':'');}
/* CX carries its reason: "CX DUE WX" rather than a bare CX, so the next
   scheduler reading the day knows why the line went. */
export function cxText(o:any){const r=o&&o.cxr?String(o.cxr).trim():'';return r?('CX DUE '+r):'CX';}
export function cxTag(o:any){return o&&o.cx?`<span class="cxtag" title="${esc(cxText(o))}">${esc(cxText(o))}</span>`:'';}
/* THE SCHEDULE'S OWN LINE OF A CANCELLED INPUT (owner D767 reading 3, 12 Oct 26 — "the schedule's own line of a cancelled
   input under Personal Inputs wears the same red CX tag and struck-through name"; D760: the CX is the INPUT's). Until
   then that line showed nothing while the input's row on the Ground Programme read "CX DUE WX". The schedule's own tag,
   its reason riding in it as on that row (cxTag), before the input's name; `inpCxCls` is the class that strikes the
   name. One body for the week (inGrp, below) and the board (board-html.ts sbInpRow) — and for the Unavailable list's
   row of a cancelled input filed there, which the same two builders draw. Nothing for an input that is not cancelled,
   so every other line's markup — and the view week's reference compare — is untouched. */
/* (the reason is a part of its own inside the tag — `.cxwhy` — so a place with no room drops it and keeps "CX": his
   word, D767 — "for those areas that have no space to show reason it's ok". The board's row on a phone is that place:
   there the whole "CX DUE WX" wrapped into a block four lines tall and cut the name to "Range b…" — step 5's look.) */
export function inpCxHTML(inp:any){ if(!inp||!inp.cx)return'';
  const why=inp.cxr?String(inp.cxr).trim():'';
  return `<span class="cxtag inp-cxtag" title="${esc(cxText(inp))}">CX${why?`<span class="cxwhy"> DUE ${esc(why)}</span>`:''}</span>`;}
export function inpCxCls(inp:any){return inp&&inp.cx?' inp-cx':'';}
export function flagTag(o:any){return o&&o.flag?'<span class="flagtag" title="Flagged for the next scheduler">!</span>':'';}
/* the ⓘ info-only chip (owner, 1 Sep 26): a ground/programme item flagged info
   is shown for information and never checked — the chip says so wherever the
   row prints without its board toggle. It rides in the REMARKS cell (owner,
   1 Sep 26 — moved out of the name column, the same one-column rule the late
   mark follows); plRmk / the peek remarks spans are the callers. '' when unset,
   so the seed week's markup (and the view-week reference compare) is
   byte-identical. */
export function fyiTag(o:any){return o&&o.info?'<span class="fyitag" title="Info only — not checked against the rules, and earns no OIL">ⓘ</span>':'';}
/* THE MAIN/SPARE BADGE ON A STANDALONE LINE (owner, 24 Aug 26 — "for SC, can
   I have the option to change the line to SPARE from MAIN, vice versa. Either
   a button that goes into remarks. Rather than a default main or spare faded
   in the remarks"). The role used to live only as the remarks box's faded
   placeholder, which vanished the moment anything was typed and could never
   be changed. It is a solid badge in the remarks cell now, on every surface
   alike; in edit mode it is a button that FLIPS the line (interactions.ts's
   data-sarole branch). Flipping is an engine-visible change, not a rename —
   scSpare/saExempt/dayCount all hang off a.spare — so the handler goes
   through afterSchedMutate, and the remarks box placeholder is plain
   "Remarks" like every other line. */
export function saRoleText(a:any){return a.role||(a.spare?'SPARE':'MAIN');}
export function saRoleHTML(key:any,a:any,ed:any){
  const sp=!!a.spare, role=saRoleText(a);
  if(!ed)return `<span class="sarole ro${sp?' sp':''}">${esc(role)}</span>`;
  /* the tooltip names the checks that ACTUALLY run on this line (sweep, 7 Sep
     26 — it said "fully cross-checked" on an AVALON MAIN, which is exempt
     whole): an SC MAIN is fully checked; an SC SPARE, and every AVALON / BB
     seat, carry the four standby checks only. The wave is read off the key
     (di.gi…), the same model saExempt reads. */
  const kp=String(key).split('.'), wv=(((DAYS[+kp[0]]||{}).waves||[])[+kp[1]]), whole=!!(wv&&wv.noconf);
  /* a row that FLIES is checked in full whatever its role ([STANDBY-FLIES], D1045) — say so, not the standby checks */
  const fl=!!(wv&&saFlies(wv,(wv.formations||[])[+kp[2]],a));
  if(fl)return `<button class="sarole${sp?' sp':''}" data-sarole="${key}" title="${role} — this row flies, so it is fully cross-checked. Click to make this line ${sp?'MAIN':'SPARE'}.">${esc(role)}</button>`;
  const four=(who:any)=>`${who}checked for availability, SC currency, the front seat and another ${whole?'seat or the desk':'SC seat or the SC desk'} in the same hours only.`;
  const title=sp?`SPARE — standing by; ${four('')} Click to make this line MAIN.`
    :whole?`MAIN — ${four('')} Click to make this line SPARE.`
    :'MAIN — fully cross-checked. Click to make this line SPARE.';
  return `<button class="sarole${sp?' sp':''}" data-sarole="${key}" title="${title}">${esc(role)}</button>`;
}
/* THE FLIES CHIP ON A STANDBY ROW ([STANDBY-FLIES], owner D1060, D1063, D1064, 19 Oct 26 — drawn for him and approved as
   drawn). Beside the MAIN / SPARE badge: a lit "✓ FLIES" on a row that flies — on all three screens, the Scheduler Board,
   Edit Schedule's week and View-only Sched (D1064) — and, on the BOARD ONLY, a dashed "FLIES" on a row that does not:
   the button that ticks it by hand (D1061). "Less clutter for something that rarely happens", so the week shows nothing
   on a row that only stands by. On the board a hand-ticked row's lit chip takes the tick off again; a row lit because
   its shift has a B or R typed is not a button — its title says to CX the row instead (D1046). A cancelled row shows
   nothing. The look is the badge's own two recipes (solid = MAIN's, dashed = SPARE's), a second chip in the same row.
   `board` — the Scheduler Board's call; `ed` — the caller may edit. Same key grammar as saRoleHTML. */
export function saFliesHTML(key:any,a:any,ed:any,board?:boolean){
  const kp=String(key).split('.'), wv=(((DAYS[+kp[0]]||{}).waves||[])[+kp[1]]), f=wv&&(wv.formations||[])[+kp[2]];
  if(!wv||!f||!isStandalone(wv)||f.cx||a.cx)return '';
  const on=saFlies(wv,f,a), typed=saTyped(f), btn=!!(board&&ed&&canEditSched());
  if(!on)return btn?`<button class="sarole saflies sp" data-safly="${key}" aria-pressed="false" title="Tick if this row is activated to fly: its crew rest, OIL and warnings then count it as a flight.">FLIES</button>`:'';
  if(btn&&!typed)return `<button class="sarole saflies on" data-safly="${key}" aria-pressed="true" title="Flies: ticked by hand. Tap to take the tick off.">✓ FLIES</button>`;
  const why=typed?'Flies: this shift has its B or R typed. A row that does not come in is cancelled with CX.':'Flies: activated to fly.';
  return `<span class="sarole saflies on ro" title="${why}">✓ FLIES</span>`;
}
/* the badge and the Flies chip as one small row (the badge alone kept its own line before [STANDBY-FLIES]) */
export function saBadgesHTML(key:any,a:any,ed:any,board?:boolean){
  const fl=saFliesHTML(key,a,ed,board), role=saRoleHTML(key,a,ed);
  return fl?`<span class="sabadges">${role}${fl}</span>`:role;
}
/* LATE INPUT (owner, 9 Aug 26) — the mark that rides on an input last changed
   after its own week's deadline (engine/inputs.ts's isLateInput). It is drawn
   wherever the input itself is drawn, on every page including View-only, and
   it is deliberately NOT gated on edit mode or on the role: the whole ask was
   that it stick with the input rather than being a scheduler's private note.
   Amber, not red — it is an advisory about paperwork, not a flying fault, and
   it must not read louder than a crew-rest ring sitting next to it.
   It lives in the row's REMARKS cell (owner, 9 Aug 26 — moved out of the name
   and type cells the same day it shipped). Remarks is where a reader already
   goes for "why is this man down", which is the question the mark answers, and
   it leaves the name and type columns reading as pure identity. Every surface
   that draws an input has a remarks cell, so the mark stays in one place
   across all of them — the one exception is the board's promoted ground row,
   whose remarks cell is a bare <input> with nowhere to nest a chip; it keeps
   its amber row edge (see lateRowCls). */
/* THE MARK IS READ HERE, ONCE PER INPUT (owner, 21 Aug 26 — per-input dismissal
   replaced the 20 Aug global switch). All four passive helpers below funnel
   through `isLateInput(inp) && lateShown(inp)`, so a mark a scheduler has
   dropped on the board (the input's own lateOff, D1586 — state/view.ts lateShown) vanishes at a stroke from
   every READ surface: the board's inputs bands and read-only panels (via
   `sbiRmk`, which calls `lateTag`), the edit week, the view-only week and the
   board's promoted ground row. The board's LIVE input rows draw `lateChip`
   instead — the clickable control that is always present so the dropped state
   stays reachable. The Inputs page keeps its own mark — see lateShown in
   state/view.ts. Gated at the UI, never in the engine: `isLateInput` goes on
   answering, and the mark was never a rule (.claude/rules/decisions/scheduler.md §Settled before this list, The late-input mark). */
/* THE MARK OF A SHARED INPUT IS ITS ONE ROW'S (`[GROUP-INPUT-ONE-ROW]`; owner D661 — the plan
   2026-10-10-group-input-one-row-plan.md §4.5: "the LATE chip on the one row or the one line is shown when any of its
   records reads late, and a tap drops or restores it for all of them"). A shared input is drawn as ONE row on the
   Ground Programme and ONE line under Personal Inputs, from its first man's record — and a man the scheduler added
   from the schedule is never late (D741), so the first man's record alone could say "on time" for an input whose
   other people filed late. `lateMates` is the records one drawn mark speaks for: every live record of the entry, for
   an activity input not filed under Unavailable (that list stays a row a man — D737 — and each row there keeps its
   own mark — drawn from his own face; the DROP is still the input's one mark, D1586's "saved on the input", so a tap on
   one man's chip there drops it for every man of the input). A copy that is not the live record (the one an issued face holds) and an ordinary input speak for
   themselves alone. Every helper below asks it, so the passive tag, the board's chip, the promoted row's amber edge
   and its tooltip agree. */
export function lateMates(inp:any):any[]{
  /* (since the one-rule build: the people of the ONE record — its faces, each with his own late date where he has one;
     under Unavailable a row is one man's, and speaks for him alone) */
  if(!inp||!listedPersonal(inp))return [inp];   // an overseas duty taken out of Unavailable is one line too (D1393)
  const f=facesOf(inp.several?(inputOnAny(inp.iid)||inp):inp);
  return f.length?f:[inp];}
const lateOne=(inp:any):any=>inp?lateMates(inp).find((r:any)=>isLateInput(r)&&lateShown(r))||null:null;
export function lateTag(inp:any){
  const l=lateOne(inp); return l?`<span class="latetag" title="${esc(lateNote(l))}">LATE</span>`:'';}
/* THE CLICKABLE LATE CHIP (owner, 21 Aug 26 — "when I click on the late orange
   icon beside the line, it will remove the late icon, if I click the same area
   again it will show"). Unlike lateTag (the passive amber badge the week and
   the read surfaces show), this renders on a late input's LIVE board row
   WHENEVER `isLateInput` — solid amber while the mark shows, a dim ghost once
   dropped — so the same spot stays clickable to bring it back. `data-lateoff`
   carries the input id routeClick toggles; admin-gated there. Nothing on a
   non-late row, so an ordinary row is byte-identical to before. */
export function lateChip(inp:any){
  /* a shared input's chip: there while ANY record of it is late, lit while any of those shows its mark — addressed
     by the first late one, and the tap acts for them all (ui/interactions.ts) */
  const late=inp?lateMates(inp).filter((r:any)=>isLateInput(r)):[];
  if(!late.length)return '';
  const off=!late.some((r:any)=>lateShown(r));
  return `<button class="latechip${off?' off':''}" data-lateoff="${esc(inpId(late[0]))}"${iuWhoAtt(late[0])} aria-pressed="${off?'true':'false'}" title="${off?'LATE mark hidden here and on the week — tap to show it again':'Tap to hide this LATE mark from the board and the week (the Inputs page keeps it)'}">LATE</button>`;}
/* the same mark on a row that CAME from an input — the ground row acceptInput
   builds, which carries the source input's key in `src`. This is what carries
   the mark onto the view-only page for a personal input: accepting it is the
   only way one reaches that page at all, and the mark has to survive the
   promotion or it would vanish exactly where the squadron reads the day. */
export function srcInput(o:any){
  const k=o&&o.src; if(!k)return null;
  /* as the document being drawn holds it: on a published day's face the issued copy ([LEAVE-LATE-PUBLISHED], A4 — a
     request edited after its deadline must not grow a LATE badge on the issued row) */
  return inputOnAny(k);}
export function lateTagOf(o:any){return lateTag(srcInput(o));}
/* THE REMARK BOX OF A REQUEST'S ROW ON THE GROUND PROGRAMME HOLDS THE TYPED WORDS, ITS "TILL <DATE>" GREY AFTER IT (owner
   D949 Q3, 17 Oct 26 — as every other input box, D948): the row's remark is the printed text, "Las Vegas till 17 Jul";
   the box shows "Las Vegas" and the date stands after it. Only where the row is its request's live copy (the engine's
   one answer, overlay.ts requestOfBox, and the row printing what the request prints) — a kept row, a row whose request
   has gone, any other row: its box holds what it reads, as before. ONE answer for every place that fills such a box —
   the week's and the board's builders, and each place that puts a box's value back after a save, a refusal or an
   Escape (ui/textedit.ts, ui/board.ts, ui/reqrow.ts) — so the date can never slip back inside it. */
export function reqRmkParts(d:any,row:any):{typed:string,till:string}|null{
  const inp=row&&row.src?requestOfBox(d,row):null; if(!inp)return null;
  if(String(row.rmks||'').trim()!==remarksShown(inp))return null;
  return {typed:remarksTyped(inp.remarks,inp),till:tillOf(inp)};}
const REQ_RMK=/^gr:(\d+)\.(\d+)\.rmks$/;
export function reqBoxText(p:any):string|null{
  const m=REQ_RMK.exec(String(p)); if(!m)return null;
  const d:any=DAYS[+m[1]!], pr=reqRmkParts(d,d&&(d.ground||[])[+m[2]!]);
  return pr?pr.typed:null;}
/* what a typed box of the schedule holds: the model's text (engine/slots.ts txtGet), or a request row's typed words */
export function boxText(p:any):any{const r=reqBoxText(p); return r!=null?r:txtGet(p);}
/* The board's duty/sim/ground rows are a SEVEN-item grid whose header reserves
   exactly seven tracks, and every cell is a bare <input> with nowhere to nest
   a chip — an eighth grid item would walk every field one track left of its
   own header, which is the register bug the whole-branch review already found
   once. So the board's promoted ground row wears the mark as a row class (an
   inset amber edge, the .redbox idiom) plus the note in its tooltip: no extra
   node, no extra grid item, nothing to knock out of register. The row's own
   INPUT still carries the full chip in the Personal Inputs panel above it. */
export function lateRowCls(o:any){return lateOne(srcInput(o))?' lateinp':'';}
/* a REMOVED (dormant, acc 'r' — engine/inputs.ts inputDormant) personal input
   reads visibly PARKED (26 Aug 26 bug pass): it flags nothing until accepted
   again, yet its row printed byte-identical to a fresh, counting one sitting
   beside it — the scheduler could not tell which rows were silent. One class
   body for both surfaces (the week's pl-row, the board's inprow/sbi-row),
   faded by CSS; the title says why. */
export function dormRowCls(inp:any){return inp&&inp.acc==='r'?' inp-dorm':'';}
export function dormRowTitle(inp:any){return inp&&inp.acc==='r'?' title="Rejected from the day — flags nothing until accepted again"':'';}
export function lateRowTitle(o:any){const l=lateOne(srcInput(o)); return l?` title="${esc(lateNote(l))}"`:'';}
/* =====================================================================
   ONE DAY'S MARKUP
   Extracted verbatim from renderSchedule's DAYS.map body so a single day can be
   redrawn on its own. It is a PURE function of DAYS[di], WARN, SCHED, INPUTS and
   `ed` — it touches no DOM and holds no state, which is what makes swapping one
   <section class="day"> for a freshly built one indistinguishable from redrawing
   the whole week.
   ===================================================================== */
/* vsel: emit the per-day version dropdown. Only EditWeek (and the preview
   path) passes it, so the view-only page never grows the control — read-only
   users see issued schedules, not the version machinery. */
/* ---- per-day approval strip -------------------------------------------
   Each day carries its own publish state, ONE version chip (the version the
   day is currently showing — not the AL history, which lives in the ⓘ
   panel) and its own pending-edit count. In edit mode the publish is a
   button; in view mode it is a read-only stamp, because clicking a day in
   the view-only page must never lead into editing.
   Shared by the week (dayHTML, below) and the scheduler board's sign-off
   panel (board.ts's boardSignHTML) — "same as edit schedule" means literally
   the same markup, not a second copy that can drift. Deliberately excludes
   verSelHTML: the week passes it only via its own `vsel` param (never on the
   view-only page), and the board has no equivalent slot for it today. */
/* WHAT ON THIS DAY IS NEW TO YOU — the one number behind the heading's "N new" (and the gold dot inside "N pending") and
   the ⓘ Day details panel's "N new" ([DRAFT-COUNT-HANDOVER] step (2); his D3960: the panel says it "as on the heading").
   `look` — the surface shows a document, not the working copy (a look at a version, View-only Sched's issued face): nothing
   there is "new" (D338 (10)). Only for someone signed in as a person (an admin or a member). How it is counted:
   ui/changesmodel.ts chgDayNew. */
export function dayNewToYou(di:any,look:any):number{return (!look&&isMember())?chgDayNew(+di):0;}
export function dayStatParts(di:any,ed:any){
    const d=DAYS[di];
    const ok=dayApproved(di);
    /* the count/eligibility shown for a PUBLISHED day is the canonical delta vs
       the issued version (F-02 — the ONE authority, §3), NOT the raw pending
       marks; a still-DRAFT day has no issued baseline, so it shows its draft
       pending count. `nd>0` on a published day IS dayHasChanges. */
    /* UNDER AN ACTIVE PREVIEW (PV && !PVQ) the pending count is the LIVE discard
       count captured before the snapshot swap (PVND), NOT dayDelta — withDaySnap
       has replaced DAYS[di] with the frozen snapshot, so dayDelta here would diff
       the PREVIEWED version against the issued one and report the wrong number.
       PVND makes the "N pending" chip agree with the read-only bar's "Discard N
       edits" count, which A3 requires (Codex PS-006 / Fable #2). CHANGED 2 Nov 26 ([LOOK-PENDING-COUNT], walker D's find
       of 6 Oct 26): the chip reads PVPC, the working copy's own count captured with PVND — since D863 a load leaves a
       member's own input alone, so the discard count is the smaller of the two whenever one waits, and the look's head
       read "1 pending" beside the working copy's "2 pending" for the same day. "N pending" is one count wherever it
       shows; the bar's button keeps PVND, because it says what the load discards. The issued
       DEFAULT face (PVQ, the view page's frozen render) is NOT an active preview:
       it must stay byte-frozen against live edits, so it shows NO count at all — working-copy state never
       shows on the issued face (AM24, AM5). It used to keep dayDelta on the promise that the snapshot
       diffed against itself is 0 — but the input-filing half of that comparison reads the LIVE inputs,
       so a filing-only change read "Original — as issued · 1 pending", to the squadron too
       ([HUMAN-RETEST] walk W1-3, 24 Sep 26). */
    /* a day NOT yet published counts no "pending" any more ([DRAFT-PENDING], the owner's D118: it miscounted — a move
       read 2, put back still 2, a new puck in a crowd 0 — and could not be tapped); its chip is the changes window's
       "N new" / "N changes" below. A published day's count is unchanged. */
    const nd=PV?(PVQ?0:PVPC):(ok?dayShownPendCount(di):0);
    /* a DRAFT preview must never wear the published day's clothes (owner,
       15 Aug 26 — "when I toggle to draft 1, it shouldn't say published"):
       under a d: preview the ✓ Published stamp and the AL chip are replaced
       by a plain Draft stamp, on every surface alike. An AL/ORIG preview
       keeps them — its banner names the previewed version while the chip
       names the live one, the deliberate "live is at AL2, you're viewing
       AL1" reading. The view page's WORKING-COPY choice (VWORK) does the
       same swap for the same reason: live-but-unissued content must not
       read as the issued schedule. */
    const pvDraft=PV&&isDraftVer(PVV);
    /* VWORK is the VIEW PAGE's issued/working choice, so `workView` must be
       scoped to it — CURPAGE==='viewsched'. dayStatHTML is shared: the board's
       sign strip calls it too (board.ts boardSignHTML), and while the board is
       always opened by a scheduler (editMode() true, so !ed is false there
       today), a read-only board render must never wear the view page's
       "Working draft" stamp or lose its AL chip on the strength of a choice
       made on another surface. The bare !ed means "read-only render", which is
       not the same as "the view page". */
    const workView=!ed&&!PV&&ok&&VWORK.has(+di)&&CURPAGE==='viewsched';
    /* THE "✓ PUBLISHED · ALn" STAMP IS RETIRED (owner, 15 Sep 26 — the plans
       selector redesign). The day's publish STATUS is now the green title tag
       (verTagHTML) beside the day name; the publish ACTIONS (Publish day /
       Publish AL) stay as the buttons below. So dayStatHTML no longer renders
       the read-only "✓ Published"/version stamp on a published day — the
       unpublished VIEW page keeps its plain "Draft" stamp (that IS byte-parity
       with the reference on the seed week; only the published branch changed). */
    /* on a PUBLISHED day's working copy, on the edit surfaces, the count is a BUTTON that opens the list of what
       will go out (owner, D99 + D100, 25 Sep 26 — ui/pendlist.ts, routed by data-pendlist in interactions.ts).
       Never on the view page, never under a preview (its count is the live one captured before the swap, PVND,
       and the list would read the live day while the screen shows a frozen one), never on a draft day (nothing
       there goes out as an amendment). */
    /* THE DAY'S ONE CHIP — the per-day door into the ONE CHANGES WINDOW ([DRAFT-PENDING], 28 Sep 26 — the owner's D168,
       D171 (3): "every day's heading count stays the per-day way in, for everyone"; D170: new to you until marked seen).
       ONE chip, never two:
       · a PUBLISHED day with changes waiting → "N pending" (the count as before), opening the window on "To go out";
         a gold dot on it when something on the day is new to you, and then it opens on "New to you" (D4290);
       · else something new to you on the day → "N new" (gold), opening on "New to you";
       · else changes on the day → its History clock (D3501, below), opening on "All changes";
       · else nothing.
       Which tab opens is chosen in one place, changesopen.ts doorTab; the markup only names the chip.
       For an admin or a member only (the guest it once left out — D215, Fable F9 — went with the guest view, D2239), never under a
       version preview (a preview reads a document, not the working copy). On View-only Sched a published day shows it
       only on the working copy: its issued face (PVQ) never reads pending (AM24). */
    /* (the count's rebuild, [DRAFT-COUNT-HANDOVER] step (2): what is new to you is ONE number, read here and by the ⓘ Day
       details panel through the one function below — dayNewToYou — so the two can never disagree, D3960; the plain count
       of changes is no longer read at all, D3501 — the History button asks only whether the day has any line) */
    const viewer=isMember();
    const cc={fresh:dayNewToYou(di,PV)};
    const pendBtn=nd&&!PV&&((ed&&ok&&canEditSched())||(ok&&viewer));
    const dot=cc.fresh?'<span class="dnewdot" aria-label="something new to you"></span>':'';
    const pendChip=nd
      ? (pendBtn
        ? `<button class="dpend dpendbtn" data-pendlist="${di}" aria-haspopup="dialog" title="${cc.fresh?`${nd} change${nd>1?'s are':' is'} waiting to go out as AL${nextSeq(di)} on ${d.dow}. See what is new to you.`:`See the ${nd} change${nd>1?'s':''} waiting to go out as AL${nextSeq(di)} on ${d.dow}, and go to each`}">${nd}&nbsp;pending${dot}</button>`
        : `<span class="dpend" title="${nd} change${nd>1?'s':''} on this day — ahead of the issued schedule until you publish an AL">${nd}&nbsp;pending</span>`)
      : cc.fresh
        ? `<button class="dpend dpendbtn dnew" data-chgday="${di}" data-chgtab="new" aria-haspopup="dialog" title="${cc.fresh} change${cc.fresh>1?'s':''} on ${d.dow} new to you — see who made ${cc.fresh>1?'them':'it'}, and go to each">${cc.fresh}&nbsp;new</button>`
        /* THE HISTORY BUTTON TAKES THE PLAIN COUNT'S PLACE (his D3501 + D3502, 11 Dec 26, [DRAFT-COUNT-HANDOVER]): with nothing
           waiting and nothing new to you, a day with any line in its history — a change and its put-back included (D3461:
           those count nothing, but the window still lists both) — shows the top bar's History clock alone, in the quiet
           count's grey (.dchg), no number and no word, opening the window on "All changes"; a day never touched shows
           nothing. It replaces both the plain "N changes" chip and the hidden room a put-back day kept for it: the heading's
           parts sit in fixed places now (D3498), so nothing needs keeping room. Not on a version look (PV && !PVQ — the
           eye-marked look on the edit surfaces). THE ISSUED FACE OF A PUBLISHED DAY ON VIEW-ONLY SCHED (PVQ) SHOWS IT TOO
           (his D3959, then D3962 "R1 A", 12 Dec 26): the clock alone, never a count there (D338 (10) — cc stays empty
           under PV, so nothing above draws), a member opening the full history from it; as drawn for him
           (docs/mock/2026-12-11-draft-history-button/round5/): the markup puts it right after the version selector, and
           29-day-head-places.css places it where the working draft draws what waits. The day's history is the working
           copy's change log, read here inside the issued snapshot — the log is not part of what the snapshot swaps.
           Its hover words are his D4563 (25 Dec 26), in place of W1 of
           docs/superpowers/briefs/2026-12-12-draft-count-words-round.md. No spoken words: no
           screen-reader work anywhere from 2 Dec 26 (his D3071), so W2's label is not written. */
        : (viewer&&(PV?(PVQ&&chgDayHasLines(di)):chgDayHasLines(di)))
          ? `<button class="dpend dpendbtn dchg dhist" data-chgday="${di}" data-chgtab="all" aria-haspopup="dialog" title="History: the changes on ${d.dow}, and who made them">${glyphSvg(HIST_INNER)}</button>`
          : '';
    const sgOK=daySigned(di);
    /* [END-TIME-GUARD] (his D2855 E1, D2853): the greyed Publish day / Publish AL still takes a press while an item on the
       day is missing a time — locked as before (aria-disabled, the same look), the press refused with the note
       (state/sched-commit.ts); with nothing missing it is disabled exactly as before. The Amendments panel's own Publish AL
       is left as it is until his answer (the plan's R6). */
    const lockAt=timeGapsOf(+di).items?' aria-disabled="true"':' disabled';
    /* THE BEAK (§9, closes BUG-2): on a NEVER-published day it first-approves
       (Publish day). On a PUBLISHED day it renders NOTHING here — a published
       version is frozen, and its status is the green title tag; amending is edit
       the working draft, then Publish AL# (the alpub button below). */
    const beak=pvDraft
      ? `<span class="dbeak ro" title="A stored draft — not the issued schedule">Draft</span>`
      /* View-only's "Working draft" chip is gone (his D3498, 11 Dec 26: the approved fixed-places drawing, r2/r3, draws
         none): the selector already reads "Working draft — not issued", and the band under the Signed line says it too */
      : workView
      ? ''
      : (ed&&!ok)
      ? `<button class="dbeak ${!sgOK?'locked':''}" data-beak="${di}"${!sgOK?lockAt:''} title="${sgOK?'Publish '+d.dow+' — approve this day only':'Sign off '+signMissing(di).join(', ')+' before publishing '+d.dow}">Publish day</button>`
      : ok
      ? ''   /* published: stamp retired — the green title tag names the issued version (verTagHTML) */
      : '';   /* unpublished view: no stamp — its title tag already reads DRAFT (owner D950 R1, 17 Oct 26 — the words pass, round 2:
                  the day said "Draft" twice). The reference keeps its stamp; the view-week compare lifts it (html.test.ts noDraftStamp) */
    /* per-day AL publish — lives beside the day's own publish stamp, only on a
       PUBLISHED day that has real changes vs its issued version (dayHasChanges,
       i.e. nd>0 — the canonical delta, NOT the raw pending marks). Locked
       (darkened) until the day's four sign-offs are in. The view page gets no
       button — status only. Per-day only (P2-08 — never publish-all).
       HIDDEN UNDER PREVIEW (owner, 15 Sep 26 — A3): while you are looking at an
       issued version, "Publish AL" would publish the LIVE working copy, not the
       thing on screen — a foot-gun. The read-only bar's Load / Back are the
       actions under a preview, so drop the button there. */
    const alN=nextSeq(di);
    const alpub=(ed&&ok&&nd&&!DPREV.has(+di))
      ? `<button class="dbeak dalpub${sgOK?'':' locked'}" data-alpub="${di}"${sgOK?'':lockAt} title="${sgOK
          ?`Publish AL${alN} — ${nd} change${nd>1?'s':''} on ${d.dow} only`
          :`Sign off ${signMissing(di).join(', ')} before publishing AL${alN}`}">Publish AL${alN}</button>`
      :'';
    /* [GLOBAL-UNDO] §6.4/§6.5 — the UNPUBLISH button. Retracts the latest issued
       version of a published day back to a working copy (a "quiet correction":
       editing then republishing reissues the SAME label). Shown ONLY on the edit
       surface, on a published day, not while previewing an older version, and not on
       a quarantined week (C10 — never show only to refuse; the command re-checks all
       of this). Two-tap ONLY when the day's OIL credits are bid against (§6.6): the
       first tap arms + warns via the click handler, the armed state paints the
       confirm face here; a day with no clash unpublishes on the single tap.
       The armed face's words follow the warning's two cases ([UNPUB-WARN-AL-RESTORES], 20 Oct 26 — ui/interactions.ts):
       the Original withdrawn takes the day's credits away; an amendment withdrawn brings the version before it back, whose
       OIL pays — "already spent", the word the warning uses since D837 (N4), not "bid against". */
    const cv=ok?dayCurVer(di):null;
    const back=ok&&unpubArmed(+di)?unpublishBackTo(di):null, backName=back&&(verLabel(back)==='Original'?'The Original':verLabel(back));   // it starts a sentence
    const unpub=(ed&&ok&&!DPREV.has(+di)&&!protectedWeek())
      ? (unpubArmed(+di)
          ? `<button class="dbeak dunpub warn" data-unpub="${di}" title="${back?`Withdraw ${esc(verLabel(cv))} on ${d.dow}. ${esc(backName)} comes back and credits less OIL, and some of ${esc(verLabel(cv))}’s OIL is already spent on the Leave War. Tap to confirm.`:`Withdraw ${esc(verLabel(cv))} on ${d.dow}. Its OIL credits are already spent on the Leave War, and republishing restores them. Tap to confirm.`}">Withdraw — confirm</button>`
          : `<button class="dbeak dunpub" data-unpub="${di}" title="Unpublish ${d.dow} — pull ${esc(verLabel(cv))} back to a working copy to correct it; republishing reissues the same version">Unpublish</button>`)
      : '';
    /* the ⓘ chip is the ONLY way into the day panel on the view page, and it opens a
       read-only panel — clicking a day in view mode must never lead into editing. */
    const infoChip=`<button class="dinfobtn" data-dayinfo="${di}" title="${d.dow} — approval, AL versions, advisories">i</button>`;
    /* the "Publishes Plan B" chip is RETIRED (owner, 15 Sep 26): the plans
       selector's own label already names the live plan, so a second chip saying
       the same thing is the clutter the redesign removes. */
    return {count:pendChip,info:infoChip,beak,alpub,unpub,pending:!!nd&&!!pendChip};
}
/* THE DAY'S STATUS PARTS, in the order the VIEW week has always drawn them — the order the parity compare holds against
   the reference (html.test.ts). Edit Schedule and the Scheduler Board take the parts (dayStatParts) and place them in
   their own fixed places (his D3498, D3496). */
export function dayStatHTML(di:any,ed:any){
  const p=dayStatParts(di,ed)
  return `${p.count}${p.info}${p.beak}${p.alpub}${p.unpub}`
}
/* THE ONE READ-ONLY PASS PER DAY ([OIL-SEATS-CAN-EARN] §5 step 1). From step 1
   the OIL item guard reads the day's whole evidence block instead of an O(1)
   property, and from step 9 the count is asked on every seat on every repaint —
   so a builder that asked per row and per puck would rebuild the block dozens of
   times for one day (Fable R2-7, S4; docs/performance.md Part 1). The builder is
   a pure string producer, which is exactly the shape the pass requires: nothing
   inside it writes DAYS, INPUTS or PEOPLE, so the memo cannot serve a stale
   answer to validation, signing or publication — none of which run in here. */
/* (inside `withDrawDay`: every puck this day draws shows the man as he was ON this day — the SANS line only from his SANS
   date, D2313 — engine/faceattrs.ts) */
export function dayHTML(di:any,ed:any,vsel?:any){ return withDrawDay(dayIso(String(CURWEEK),+di||0),()=>inputReadPass(()=>oilReadPass(()=>publishReadPass(()=>dayHTMLBody(di,ed,vsel))))); }   // one read of each day's comparison per paint (publish.ts publishReadPass)
function dayHTMLBody(di:any,ed:any,vsel?:any){
  /* A QUARANTINED (unreadable / preserved / unsupported) LOADED week is read-only,
     and its days are UNAPPROVED (the seed is loaded as a placeholder), so both the
     edit week and the view week's unapproved days reach this shared builder — which
     used to paint the seed as if it were the real schedule, with no indication the
     week is frozen (Q2R-06). Surface the same notice dayIssuedHTML shows. Parity is
     untouched: protectedWeek() is never true for the seed weeks the reference pins.
     dayIssuedHTML checks protectedWeek() BEFORE calling dayHTML, so no double. */
  if(protectedWeek()) return dayUnsupportedHTML(di);
  const d=DAYS[di];
    /* dayStatHTML (above) recomputes this same lookup for its own chips; kept
       here too because the <section> class needs it and dayApproved is a bare
       SCHED.dayOK[di] read, not worth threading through as a return value. */
    const ok=dayApproved(di);
    /* preview banner: the tint is the version's own colour, so "which AL am I
       looking at" reads the same way the marks do.
       A DRAFT preview (ver 'd:<id>') carries the draft's name, no AL tint (a
       draft was never issued, so no colour belongs to it) and NO restore
       button: restoring is the published-version rollback, and making a draft
       live is the Drafts menu's job — a second path here would be a second
       write path to keep in step with it. */
    const pvDraft=isDraftVer(PVV);
    /* PVQ: the view page's issued DEFAULT — same freeze, no banner and no
       Restore (never a write control on the view page); the day head's own
       stamp/chip/picker carry the labelling. The WORKING-copy choice is the
       mirror image: a live render that wears a banner precisely because it
       is NOT the issued document this page defaults to. */
    /* the reworded banner (owner, 16 Aug 26). A DRAFT preview offers "Switch
       to this plan" (edit surfaces only — a viewer cannot switch drafts); an
       ISSUED preview offers "Load onto working copy" (was "Restore this
       version" — the word read like "publish it"). Loading discards the day's
       unpublished edits, so when there are any it takes a confirming second
       tap: restArmed drives the two-state button. */
    const armed=restArmed(di,PVV), pend=PV?PVND:dayPendCount(di);
    const pvBar=(PV&&!PVQ)
      ? `<div class="dprev-bar"${(!pvDraft&&verSeq(PVV)!==0)?` style="--alc:${alColor(verSeq(PVV))}"`:''}>`
        /* ← Back to live copy — the way home now the green "Live copy" pill is
           gone (owner, 15 Sep 26 — A2). EDIT-SURFACE only (`vsel`), same as the
           Switch button below: the VIEW page's own 'd:' preview keeps its picker
           (the 'live' option) as the way back, and this scheduler-worded button
           would be out of place there (Fable #4). The board carries its own copy
           in SchedBoard.tsx. data-golive routes through routeClick. */
        +(vsel?`<button class="dbeak dprev-back" data-golive="${di}" title="Return to your live working copy">← Back to live copy</button>`:'')
        +(pvDraft
          /* the Switch action is EDIT-SURFACE only. A preview always renders
             with ed=false (it is read-only), so the edit-week signal is `vsel`
             — the param that also emits the version dropdown — not `ed`, which
             would hide the button on the very surface it belongs to. */
          /* the look's eye is the app's drawn line eye (D1792 (a)), the same one the selector above wears.
             His D3174 (4 Dec 26): no "plan" before the name, "Viewing Plan A — read-only." His D3223 (4 Dec 26, "q1 a"): a
             renamed plan reads by its name alone too ("Viewing Wet weather — read-only.") */
          ? pvBannerText([`Viewing <b>${esc(draftVerLabel(di,PVV))}</b>${pvNoBreak('&nbsp;— read-only.')}`,planBannerUse(di,PVV,vsel),vsel?`Switch to <b>${esc(draftVerLabel(di,PVV))}</b> to make it your working copy.`:''])
            +(vsel?`<button class="dbeak dprev-switch" data-draftgo="${di}" data-draftid="${esc(String(PVV).slice(2))}" title="Make this plan your live working copy — your current one is stowed under its own name">Switch to this plan</button>`:'')
          : pvBannerText([`Viewing the issued <b>${esc(draftVerLabel(di,PVV))}</b>${pvNoBreak(': read-only.')}`,'It never changes.'])
            +(armed
              ? `<span class="dprev-acts"><button class="dbeak dprev-restore warn" data-restore="${di}" data-rver="${PVV}" title="This discards your ${pend} unpublished edit${pend===1?'':'s'} on the working copy — the issued versions stay unchanged">Discard ${pend} edit${pend===1?'':'s'} &amp; load — confirm</button><button class="dbeak ro dprev-cancel" data-restcancel="${di}" title="Keep your current working copy">Keep editing</button></span>`
              : `<button class="dbeak dprev-restore" data-restore="${di}" data-rver="${PVV}" title="Load this issued version onto your working copy to edit — nothing is published until you Publish AL, and the issued versions stay unchanged">Load onto working copy</button>`))
        +`</div>`
      : (!ed&&!PV&&ok&&VWORK.has(+di)&&CURPAGE==='viewsched')
      ? `<div class="dprev-bar work">${pvBannerText([`Viewing <b>Working draft</b>${pvNoBreak('&nbsp;— not issued')} · the issued schedule is ${esc(verLabel(dayCurVer(di)))}`],false)}</div>`
      : '';
    /* THE EDIT WEEK'S DATE IS A STOP FOR THE KEYS ([BOARD-OPEN-BY-KEYS], 3 Nov 26 — the design guide §2: anything can be
       opened without a mouse). It opens the Scheduler Board on a press, and took no key, so a keyboard user could not open
       the board at all. role="button" + tabindex="0" make it one Tab stop that a screen reader names as a button; Enter and
       Space open it (interactions.ts routeOpenKey), the ring is keyboard-only (11-drag.css). Not a text box, so the
       schedule's own Tab route (schedule-tab.ts, D551–D555) never visits it. EDIT week only: the view week's date keeps the
       reference's markup byte for byte (the parity gate, html.test.ts normDt).
       THE DAY NAME BESIDE IT TOO (owner D1646, 5 Nov 26 — the mock-up's picture 2d): it shows that day's crew in the aircrew
       panel on a press, and took no key — the same two marks make it a stop, Enter and Space press it (routeOpenKey), the
       ring the same (11-drag.css); lifted off the parity compare by normDow, as normDt lifts the date's. */
    /* THE HEADING IN FIXED PLACES (his D3498, 11 Dec 26, [DRAFT-COUNT-HANDOVER] — built with [SEL-JUMP]'s heading standard,
       D3133, the approved drawings followed where the two differ: docs/mock/2026-12-11-draft-history-button/img/r2, r3).
       Where each part sits on a phone and a PC is the stylesheet's (scheduler/29-day-head-places.css); the markup gives
       the parts in the order a PC shows them on the EDIT surfaces, so Tab follows the eye there — the day, its date, the
       version tag, the count, the selector, ⓘ; then Templates, Unpublish, what waits on the day (its one count or the
       History button — D3501), Publish. The wrappers (.dhtpl, .dhver, .dstat) are kept for their looks and drawn as
       nothing by the stylesheet. View-only Sched keeps its old markup byte for byte — the parity compare with the
       original app holds it (html.test.ts) — and is placed by the stylesheet alone; its "1 pending" is drawn twice, in
       the heading for a phone and on the line of amendments after the tag for a PC (D3498's reading (b), D3497), the
       stylesheet showing one. The tag itself left the heading for that line (D3497). */
    const sp=dayStatParts(di,ed)
    const editHead=ed||vsel
    const viewKey=(!editHead&&sp.pending)?sp.count.replace('class="dpend','class="dpend dp-key'):''
    const dowDt=ed
        ? `<span class="dow crewday" data-crewday="${di}" role="button" tabindex="0" title="Show this day's crew in the aircrew panel">${d.dow}</span><span class="dt sb-open" data-sbday="${di}" role="button" tabindex="0" title="Open scheduler board">${shortYear(d.dt)}${d.today?' · Today':''}</span>`
        : `<span class="dow di-open" data-dayinfo="${di}" title="Day details">${d.dow}</span><span class="dt di-open" data-dayinfo="${di}" title="Day details">${shortYear(d.dt)}${d.today?' · Today':''}</span>`
    /* a View-only day with no version selector (a draft with no saved plan) keeps the selector's height by one nobody sees
       or reaches, so its heading is as tall as every other day's (D3498; 29-day-head-places.css .dverroom). It stands in the
       version tag's span, which the parity compare already lifts off. */
    const verSel=editHead?'':viewVerSelHTML(di)
    const selRoom=editHead||verSel?'':'<select class="dverroom"><option></option></select>'
    const badge=`<span class="badge" title="Aircraft per wave · standalone lines after the slash">${dayCount(d)}</span>`
    const head=editHead
      ? `<div class="day-head dh-ed">${dowDt}<span class="dhver">${verTagHTML(di)}</span>${badge}<span class="dhtpl">${planSelectorHTML(di)}</span><span class="dstat">${sp.info}</span>`
        +(ed?`<span class="dhtpl"><button class="dhbtn" data-daytplopen="${di}" title="Save this day, or apply a saved template">Templates</button></span>`:'')
        +`<span class="dstat">${sp.unpub}${sp.count}${sp.beak}${sp.alpub}</span></div>`
      : `<div class="day-head">${dowDt}<span class="dhver">${verTagHTML(di)}${selRoom}</span>
      ${badge}
      <span class="dstat">${verSel}${viewKey?sp.count.replace('class="dpend','class="dpend dp-head'):sp.count}${sp.info}${sp.beak}${sp.alpub}${sp.unpub}</span></div>`
    let h=`<section class="day ${d.today?'today':''} ${ok?'dok':''}${PV?(PVQ?' issued':' preview'):''}" data-day="${di}">
      ${head}`
      /* who signed the version on screen (D95, D102) — the previewed / issued one inside the swap, else the
         published version the working copy sits on; nothing on a day not yet published */
      +(ok?signedLineHTML(di,PV?PVV:dayCurVer(di)):'')
      /* …and the key to its amendment colours under it ([AL-LOOK] step 5): "waiting" only on the working copy (!PV) */
      +(ok?changedInHTML(di,PV?PVV:dayCurVer(di),!PV,viewKey):'')
      +pvBar
      /* THE .dhtpl SPAN carries the day's edit chrome, between the date (.dt) and
         the turn-pattern badge: the Templates button and the plans selector
         (planSelectorHTML). The old "Drafts" button folded into the selector's
         menu; the grouped version <select> and the green "Live copy" pill are gone
         (owner, 15 Sep 26). Gated on `ed||vsel` so the selector is present while
         you PREVIEW an issued version too (a preview renders read-only, ed=false,
         and `vsel` is the edit-week signal) — that is where its label reads the
         amber eye-and-"AL2" state. Templates stays `ed`-only (you don't apply a
         template while previewing).
         THE GREEN TITLE TAG (verTagHTML) MOVED OUT of .dhtpl into its own .dhver
         span, placed immediately LEFT of the .badge (owner, 15 Sep 26 — item 4),
         and it renders on EVERY surface — edit, view-only and the frozen issued
         face — so the view page names its issued version too (item 5). ORIG/ALn is
         coloured by AL number (item 3); DRAFT is the dashed unpublished tag.
         The day-head is otherwise byte-compared against the reference verbatim, so
         html.test.ts's `noDhTpl` excision lifts the whole `.dhtpl` span off both
         strings, and a sibling `noVerTag` excision lifts the whole `.dhver` span —
         both BALANCED span-depth walks, a no-op on the reference (which has
         neither). The Templates button keeps its `.dhbtn`/data-daytplopen
         routeClick door; the selector's is data-planmenu.
         The sign-off block stays exactly as it was minus the two buttons: still
         edit-mode only, still excised wholesale by noSign (signoffHTML nests no
         <div>, so the lazy match runs to this wrapper's own close). */
      +(ed?`<div class="signoff day-sign" data-signbar="${di}">${signoffHTML(di,false)}</div>`:'')
      +`<div class="day-body">`;
    /* warnings are live-model state — a snapshot is never validated */
    if(!PV||OFW)h+=dayWarnHTML(di);
    /* THE SCHEDULE SECTIONS are captured by slicing `h` at these boundary marks
       and re-emitted in the day's own order (owner, 29 Aug 26 — engine/order.ts
       secOrder), so a re-arrange costs no churn in the dense builders below and
       the DEFAULT order slices back together byte-identical. The warnings above
       and the input-derived blocks (Personal Inputs · Unavailable · SANS ·
       Available) below stay pinned — neither is a schedule section. */
    const secM0=h.length;
    // ---- all-hands header: EP/ORDERS notes + squadron-wide items ----
    /* its own rows, and the rows of inputs filed for ALL / ALL AVAIL drawn among them by start time (owner D955 — commonOrder) */
    const cmn=commonOrder(d.allhands||[],d.ground||[]);
    const hasNotes=!!(d.notes&&d.notes.length), hasAH=cmn.length>0;
    if(hasNotes||hasAH||ed){
      /* …with the Ground Programme's Reject line where such an input stands here (owner D957) */
      h+=`<div class="allhands sec sec-prog"><div class="ah-h">Common Programme</div>`+(ed&&cmn.some((e:any)=>e.k==='g'&&requestOfBox(d,e.x))?`<div class="pl-inpnote">${GP_TAKEOFF_NOTE}</div>`:'');
      (d.notes||[]).forEach((n:any,ni:any)=>h+=ted(`dn:${di}.${ni}`,noteText(n),ed,'ah-note','div'));
      if(hasAH){
        h+=`<div class="ah-cols"><span>Name</span><span>Start</span><span>End</span><span>People</span><span>Rmks</span></div>`;
        cmn.forEach(({k,x,ri}:any)=>{
          /* an input's row: the Ground Programme's own row, every key its own (`g:` / `gr:`), in this list's row shape —
             the same five cells in the same order, so only its class changes */
          if(k==='g'){h+=grRowHTML(d,di,x,ri,ed).replace('class="pl-row','class="ah-row');return;}
          const arr=whoArr(x);
          /* A BLANKED ENTRY IS A HOLE, NOT FREE TEXT. setSlotVal's 'a:' branch holds
             the index instead of splicing, so a published AL key keeps pointing at
             the same person — which means who[] legitimately carries gaps. Rendered
             as an empty .itxt each gap became a zero-width flex item that still ate
             the cell's 4px gap, walking every later puck to the right: four gaps put
             a puck 16px out of line with the rest of its row. */
          const inner=arr.map((nm:any,k:any)=>{const id=whoId(nm);
            if(id&&PEOPLE[id])return lSeat(di,id,`a:${di}.${ri}.${k}`,ed);
            return String(nm||'').trim()?`<span class="itxt">${esc(nm)}</span>`:'';}).join('')
            +goneSpots(rowGone([],[[`a:${di}.${ri}.`,arr]]));   // a man taken off it: a small place after the rest (D3011)
          const ppl=lCell(inner,`a:${di}.${ri}.+`,ed,arr.length===1?'one':'');
          /* …read-only, an emptied sub-line keeps its empty marked element while the emptying keeps a mark (the fix
             list's item 5; D3018), as a deleted remark does (plRmk) */
          const sub=(x.sub||ed||goneAttr(`ap:${di}.${ri}.sub`))?ted(`ap:${di}.${ri}.sub`,x.sub,ed,'sub'):'';
          h+=`<div class="ah-row${rowCls(x)}"><span class="nm">${cxTag(x)}${flagTag(x)}${ted(`ap:${di}.${ri}.prog`,x.prog,ed,'ntx')}${sub}</span>`
            +`${ted(`ap:${di}.${ri}.str`,x.str,ed,'t')}${ted(`ap:${di}.${ri}.end`,x.end,ed,'t')}${ppl}${plRmk(`ap:${di}.${ri}`,ed,x,undefined)}</div>`;
        });
      }
      if(ed&&!hasNotes&&!hasAH)h+=`<div class="ah-empty">Nothing squadron-wide yet — add notes and programme items from the scheduler board.</div>`;
      h+=blkNoteHTML(di,d,ed,'pn','prognotes');
      h+=`</div>`;
    }
    const secM1=h.length;
    /* the section header the week's Flying-waves block never had — the one section
       that opened straight onto its first wave, so its drag-rail landed right beside
       that wave's own grip (owner flag, 31 Aug 26). Edit-only, so the view week and
       the read-only reference stay byte-identical (parity 728/0); it gives the rail
       the same header anchor every other week section already has, clear of the wave. */
    if(ed) h+=`<div class="sub-h wv-sech">Flying waves</div>`;
    if(!d.waves||!d.waves.length)
      h+=`<div class="nobox" style="background:rgba(138,150,163,.08);border-color:var(--edge);border-left-color:var(--edge-2);color:var(--ink-3)">No flying — ground day.</div>`;
    // ---- waves ----
    (d.waves||[]).forEach((w:any,gi:any)=>{
      /* a wave can legitimately be empty for a moment — the scheduler just removed its
         last line and is about to add another — so never index formations[0] blind. */
      const f0=(w.formations||[])[0];
      const sa=isStandalone(w);
      const edge=sa?'var(--san)':`var(--${mColor(f0?f0.msn:'')})`;
      /* the Traffic button wears its wave's mark (`tr:<day>.<wave>`, the Traffic window's key) — the word "Traffic" in
         the amendment's colour and line, on every page that draws it, View-only Sched included ([AL-LOOK] step 7, his
         D2976, D3014) */
      h+=`<div class="go ${w.night?'night':''} ${sa?'sa sa-'+(w.kind||'x'):''}"${ed?` data-move="mv:w.${di}.${gi}"`:''} style="border-left-color:${sa?'var(--san)':(w.night?'var(--hard)':edge)}">
        <div class="go-tab">${ed?'<span class="wvgrip" title="Drag to reorder this wave" aria-label="Reorder this wave">⠿</span>':''}<span class="asd">${ted(`wl:${di}.${gi}`,w.label,ed,'ntx')}${waveHeadTail(w)}`
        +`${sa?`<span class="satag" title="${esc((SAWAVE[w.kind]||{}).note||'Standalone — outside the day\u2019s flying count')}">standalone${w.noconf?((w.formations||[]).some((f:any)=>saAnyFlies(w,f))?' · flies':SA_CHECKS):''}</span>`:''}</span>
        ${sa?'':`<button class="airbtn" data-air="${di}|${gi}"${PV&&PVV!=null&&PVV!=='live'?` data-airver="${esc(String(PVV))}"`:''}${alAttr(`tr:${di}.${gi}`)}>Traffic</button>`}${sa||!ed?'':`<button class="airbtn" data-itadd="${di}|${gi}" title="Add an ${REPORTING_LABEL} line to this wave">+ ${REPORTING_LABEL}</button>`}</div>`;
      /* "+ In time" renders whether or not the wave has lines — the always-there
         add control is the fix for the old trap where deleting the last line
         dropped the whole block with no way back (owner, 21 Aug 26). Standalone
         waves are excluded: a shift briefs nothing, and a typed in-time there
         would silently move waveWindows. interactions.ts owns the click. */
      /* the mark on the changed line's words alone, never the block (the walk's fault 3: itMarks) */
      /* a flying wave turned into SC or AVALON keeps its lines, not drawn: they count for nothing there (his D4425; BB the same, D4461) */
      if(!sa&&w.intimes&&w.intimes.length){const im=itMarks(di,gi,w);
        h+=`<div class="intimes${ed?' iedit':''}" data-warnkey="it:${di}.${gi}"${im.block} ${ed?`data-intimes="${di}|${gi}"`:adr(`it:${di}.${gi}`)}>${intimesInner(w,ed?`${di}|${gi}`:null,false,im.lines)}</div>`;}
      h+=sa
        ? `<div class="cols formcols"><span>${esc(w.label||'')}<br>SHIFT</span><span class="c-c">${SA_TIME_HEAD[0]}</span><span class="c-c sa-se">${SA_TIME_HEAD[1]}</span><span>FCP / RCP</span><span>RMKS</span></div>`
        : `<div class="cols formcols"><span>CS<br>MSN</span><span class="c-c">${WEEK_TIME_HEAD[0]}</span><span class="c-c">${WEEK_TIME_HEAD[1]}</span><span>FCP / RCP</span><span>RMKS</span></div>`;
      /* a timing fault the R box causes is the BOX's (the fresh read's F1): it carries the warning's address — a tap on the
         warning lands on it, live paper only, as the D49 mark below — and the fault in its own words */
      const boxFaults=sa?[]:reportingIssuesForWave(w,gi).filter(i=>i.box);
      w.formations.forEach((f:any,li:any)=>{
        /* the brief lead is a rule the squadron edits on the Logic page, and
           validate() already reads it live (VCONF.briefLead). Hard-coding 140
           here left the engine flagging against the new number while the B
           column kept printing the old one. */
        const brief=minus(f.to,briefLeadShown()), rows=f.aircraft.length;
        const areaTxt = areaText(f), timeTxt = atimeText(f);
        const fp=`ff:${di}.${gi}.${li}`;
        /* B (owner, 6 Aug 26): the scheduler can now type an INDICATED brief time
           at f.br — '.br' is already in TIME_TXT (engine/slots.ts) so ted() parses
           and formats it exactly like '.to'/'.ld', and txtRef resolves the ff: key
           generically with no new branch needed. editableBr mirrors ted()'s own
           gate (!ed||!canEditSched() falls back to view rendering) rather than
           just `ed`, so a caller that renders ed=true without edit rights (a
           logged-out-mid-edit admin, or a markup-only test) still shows the
           effective time as plain text instead of a blanked-out box. A blank line
           still briefs off the calculated fallback (view mode, and the box's own
           placeholder), and offers that fallback as a click-to-accept SUGGESTION
           above the box in edit mode — accepting is a deliberate click, never a
           silent default, so the model stays blank until someone decides it. */
        const editableBr=ed&&canEditSched();
        const brTyped=parseHM(f.br)!=null;
        const brShown=editableBr?f.br:(brTyped?f.br:brief);
        /* THE SUGGESTION SITS INSIDE ITS OWN EMPTY BOX (owner D1028, D1030, 19 Oct 26): faint, where the time will go —
           never on a line above the box, so the row's boxes stay level and the row grows no taller. One tap places it,
           not highlighted, with a short ring (D1038), and whatever is typed next replaces it (interactions.ts placeSuggestion); Tab passing through
           fills nothing; Escape takes a just-placed one back out (textedit.ts — the box's own restore). The brief's
           suggestion is the take-off less the brief lead, as before; the R box's is the default rally, the take-off less
           the Logic page's report setting (D1027, D1031 — the same time "+ In-time" fills and an empty box reports at,
           D592). View-only Sched still prints an empty brief's suggested time (D509) and leaves an empty R blank. A standby line (SC,
           AVALON, BB) offers neither suggestion (owner D1039 — "rarely used"): its R box sits above its own B, empty until typed,
           and START above END (D1083). */
        const rlTyped=parseHM(f.rl)!=null, rlDefault=minus(f.to,VCONF.reportLead);
        const brCls=editableBr&&!brTyped&&brief?'sugbox':'', rlCls='rl'+(editableBr&&!rlTyped&&rlDefault?' sugbox':'');
        /* Grid placement is handed to CSS through custom properties rather than
           hardcoded inline grid-row values, so a breakpoint can remap rows without
           the renderer knowing about it.
             --gs : rows spanned by CS/MSN, B/TO, LD
             --gr : the aircraft's puck row (its RMKS cell shares the same row)
             --ga : the AREA strip row
           There used to be --gsm/--grm/--grr/--gam mobile twins, for a phone layout
           that dropped RMKS onto its own full-width strip and so gave every aircraft
           two rows. Remarks now sit right of the pucks at every width, one row per
           aircraft, so the twins are gone. */
        const spans=`--gs:${rows}`;
        /* D49's MARK, ON THE LINE (owner, 22 Sep 26; the walk's rules-sweep FAIL
           3). A line typed with the same take-off and landing still earns — that
           is the ruling — but the day has to SAY the two times cannot both be
           right, and it said so only in the list on the right: the row itself was
           byte-for-byte a correct line's. The two boxes one of which is wrong now
           wear the advisory edge and carry the reason in their own words, so a
           scheduler reading the line is told without opening anything.
           `data-warnkey` is the ADDRESS the warning's own key resolves to
           (ui/highlights.ts anchorEl), which is what makes tapping the warning
           scroll here; the key is built the same way validate.ts builds it.
           Emitted only on a line that actually raises the warning, so an ordinary
           week's markup — and the reference parity compare — is untouched. */
        const noLen=fltNoLenShown(di,fp,f);
        const badCls=noLen?' badtm':'';
        /* THE ADDRESS ONLY ON LIVE PAPER (the follow-up code read, G2). The
           MARK belongs on a frozen version preview — a line that went out with
           two identical times went out that way, and the issued page should say
           so. The ADDRESS does not: the highlight pass refuses to decorate a
           `.pv-frozen` preview on purpose (WARN is live, the preview is what the
           squadron was given), and `anchorEl`'s own contract says a preview
           emits nothing for a warning to resolve into. Emitting it everywhere
           broke both — a focused live warning lit a box inside last week's
           paper, and the tap could scroll into one. */
        const badAtt=noLen?`${PV?'':` data-warnkey="${fp}.ld"`} title="${esc(fltNoLenMsg(f,w))}"`:'';
        h+=`<div class="form${rowCls(f)}"${HOOKS.missionRoleEnabled()?` data-role-formation="${esc(f.rid||'')}" data-role-day="${di}"`:''}>
          <div class="fcell csmsn" style="${spans}">${cxTag(f)}${flagTag(f)}<b><span class="mdot" style="background:${sa?'var(--san)':`var(--${mColor(f.msn)})`}"></span>${ted(fp+'.cs',f.cs,ed,'ntx')}</b>${ted(fp+'.msn',f.msn,ed,'','i')}</div>
          ${sa
            ? `<div class="fcell bto${badCls}"${badAtt} style="${spans}">${ted(fp+'.rl',f.rl,ed,'rl','span')}${ted(fp+'.br',f.br,ed,'','b')}</div>`
            : `<div class="fcell bto${badCls}"${badAtt} style="${spans}">${ted(fp+'.rl',f.rl,ed,rlCls,'span',rlCls.includes('sugbox')?rlDefault:'',rlFaultAtt(boxFaults,li,fp))}${ted(fp+'.br',brShown,ed,brCls,'b',brCls?brief:'')}</div>`}
          <div class="fcell ld${badCls}"${badAtt} style="${spans}">${ted(fp+'.to',f.to,ed,'tox','span')}${ted(fp+'.ld',f.ld,ed,'ntx')}</div>`;
        f.aircraft.forEach((a:any,ai:any)=>{
          const key=`${di}.${gi}.${li}.${ai}`, o=a.opts||{};
          /* A store a press takes off is a real button: an iPhone gives a finger's tap to the nearest thing it knows as
             pressable, and a span the page listens for from above is not one, so the tap went to the remark beside it (his
             iPhone, 23 Dec 26). Tab passes it by, as it always did: C beside it is the way by keyboard. */
          /* edit mode shows the on-chips (click one to remove it) plus C, which
             opens a box listing EVERY store, lit where the jet carries it. The
             box lists everything rather than just the leftovers because it is
             not always rendered next to on-chips it could lean on to tell the
             rest of the story. View mode shows the on-chips only. */
          const stores=ed
            ? `<span class="stores">`+STORE_CFG.filter(([k]:any)=>o[k]).map(([k,lab]:any)=>`<button type="button" tabindex="-1" class="stchip on" data-store="${key}.${k}" title="Remove ${esc(lab)}">${esc(lab)}</button>`).join('')
              +storesGone(key,o)   // all taken off: the short mark where they were (D3015)
              +`<button class="stcfg" data-stcfg="${key}" title="Stores configuration">C</button>`
              +`<span class="bombs${stSavedOn(key)?' stsaved':''}" contenteditable="true" data-bombs="${key}">${esc(o.bombs||'')}</span></span>`
            : (storesView(o)||((g:string)=>g?`<span class="stores">${g}</span>`:'')(storesGone(key,o)));
          /* a SPARE that flies is no longer faded as standing by ([STANDBY-FLIES]) */
          const acx=(f.cx?'':rowCls(a))+((sa&&a.spare&&!saFlies(w,f,a))?' spare':'');   // a cancelled formation already fades the whole block
          /* marks "nothing at all to say about this jet". RMKS is a real column again so
             the empty cell just stays blank rather than being hidden, but the class is
             kept as the hook anything later needs to spot a silent aircraft. */
          /* `!sa` — a standalone line always shows its MAIN/SPARE badge now,
             so it is never a "silent" cell even with empty remarks */
          const rmkE=(!ed&&!sa&&!(a.rmks||'').trim()&&!storesView(o)&&!a.cx&&!a.flag)?' rmk-e':'';
          /* AN EXEMPT LINE'S PUCK FOLLOWS ITS OWN RULES AND NOTHING ELSE
             (owner, 11 Aug 26, second pass — "the rings should also follow").
             A fully checked line wears the day's worst decoration like every
             other surface. An exempt line — an SC SPARE, anything on AVALON or
             BB — used to wear NOTHING ("a red puck there would read as 'this
             line has a problem' when the problem belongs to that person's
             other flying"), which hid the one red check these lines DO carry:
             the owner's first live use showed the engine flagging his AVALON
             man while the puck stayed clean. Wearing the whole day's
             decoration instead would resurrect the bleed the old gate existed
             to stop — a spare routinely flies elsewhere the same day. So the
             exempt copy reads the day's warning list for entries ANCHORED TO
             THIS LINE and naming this man: the availability check (DNIF_FLY /
             LEAVE_FLY — the red C), SC currency, which is checked for MAIN
             and SPARE alike (SC_QUAL — the red Q), and — 31 Aug 26 — the two
             SC-SPARE rules: another SC seat in the same hours (DOUBLE_BOOK —
             the red C) and a WSO in the spare front seat (QUAL — the red Q).
             Since 7 Sep 26 AVALON anchors the same three codes for its own
             three rules (SC NIGHT on a MAIN, the pilots-only front seat, one
             man in two AVALON places), so nothing here changed for it.
             Only these four codes can anchor to an exempt line, and all are
             hard, so these pucks ring red or not at all — the owner confirmed
             no amber rule lives here. BB can anchor nothing and so never
             rings, with no special case — until 7 Sep 26, when BB became
             AVALON's twin and anchors the same codes. */
          /* the reading itself is exemptLineOwn (above), the one body the board's cockpit seat reads too */
          const chk=!saExempt(w,f,a);
          const own=(id:any)=>exemptLineOwn(di,key,id)||null;
          const sv=(id:any)=>chk?sev(di,id):(own(id)?'hard':null), cp=(id:any)=>chk?chip(di,id):own(id), dh=(id:any)=>chk?dsh(di,id):false,
                tr=(id:any)=>chk?traceHit(di,id):null;
          h+=`<div class="acrow${ai?'':' r1'}${acx}" style="--gr:${ai+1}"><span class="pucks">${slotCell(a.p,sv(a.p),key+'.p','FCP',ed,cp(a.p),dh(a.p),tr(a.p),di)}${slotCell(a.w,sv(a.w),key+'.w','RCP',ed,cp(a.w),dh(a.w),tr(a.w),di)}</span></div>
              <div class="rmkcell${ai?'':' r1'}${acx}${rmkE}" style="--gr:${ai+1}"${alAttr(`st:${key}`)}${ed||sa?'':adr(`st:${key}`)}>${cxTag(a)}${flagTag(a)}${sa?saBadgesHTML(key,a,ed):''}${ted(`fr:${key}`,a.rmks,ed,'ntx',null,ed?'Remarks':null)}${sa?'':stores}</div>`;
        });
        /* AREA strip: full-width row under this formation's aircraft. Rendered whenever
           there is something to show, or always in edit mode so it can be filled in. */
        /* …and, read-only, while an amendment's emptying of either keeps its mark (D2975, D3018): the strip it stood in */
        if(!sa&&(ed||areaTxt||timeTxt||goneAttr(`ar:${di}.${gi}.${li}`)||goneAttr(`at:${di}.${gi}.${li}`)))
          h+=`<div class="form-area" style="--ga:${rows+1}"><span class="fa-lb">AREA</span>`
            +`<span class="areacell"${alAttr(`ar:${di}.${gi}.${li}`)} ${ed?`contenteditable="true" spellcheck="false" data-area="${di}.${gi}.${li}"`:adr(`ar:${di}.${gi}.${li}`)}>${esc(areaTxt)}</span>`
            +`<span class="timecell"${alAttr(`at:${di}.${gi}.${li}`)} ${ed?`contenteditable="true" spellcheck="false" data-atime="${di}.${gi}.${li}"`:adr(`at:${di}.${gi}.${li}`)}>${esc(timeTxt)}</span></div>`;
        h+=`</div>`;
      });
      h+=`</div>`;
    });
    const secM2=h.length;
    // ---- duties by wave (directly below the last flying wave) ----
    /* `|| ed` so a day with no duty rows still offers its scheduler-notes box —
       otherwise deleting the last row would strand text already in the model. */
    if((d.dutywaves&&d.dutywaves.length)||ed){
      const dws=d.dutywaves||[];
      h+=`<div class="sub plist sec sec-duty"><div class="sub-h">Duties</div>`+(dws.length?plCols():'');
      dws.forEach((dwv:any,wi:any)=>{
        h+=`<div class="pl-sub">${ted(`dl:${di}.${wi}`,dwv.label,ed,'ntx')}</div>`;
        /* MODEL order, not role-sorted (owner, 8 Aug 26): the board can
           reorder duty rows now, and a fixed role order here would have
           swallowed the change — a scheduler would move a row and the
           issued week would keep printing the old sequence. The board
           already rendered model order, so the two surfaces agree for the
           first time. The seed's rows were re-laid into the order the old
           sort used to produce, so this prints identically until somebody
           actually drags one — which is also what keeps parity.test.ts
           byte-exact against the still-sorting reference, via a refwin
           patch (testing/refwin.ts's reduty(), which pushes the port's
           stored row order into the in-memory reference before either
           engine runs — this diverged mid-build; see reduty()'s own
           comment for what the patch does and does not still guard). */
        (dwv.rows||[]).forEach((r:any,ri:any)=>{
          const key=`d:${di}.${wi}.${ri}`;
          const inner=(PEOPLE[r.id]?lSeat(di,r.id,key,ed):(r.id?`<span class="itxt">${esc(r.id)}</span>`:''))+moreSeats(di,key,ed);
          const n=rowCrew('d',[di,wi,ri]).filter(Boolean).length;
          /* a desk an amendment left EMPTY keeps the mark of the man taken off it on its "+ add" box (D2980), a small
             place where there is none (D3010); a man taken off a desk that keeps another: a small place after him (D3011) */
          const g=rowGone([[key,r.id]],[[key+'.x',r.more]]);
          h+=plRow(r.role,r.str,r.end,lCell(inner+goneSpots(!n?g.slice(1):g),key+'.+',ed,n<=1?'one':'',!n?(g[0]||''):''),`dr:${di}.${wi}.${ri}`,'role',ed,r);});
      });
      h+=blkNoteHTML(di,d,ed,'dtn','dutynotes');
      h+=`</div>`;
    }
    const secM3=h.length;
    // ---- SIMS category (AMT + OFT), after duties ----
    const sims=d.sims||{};
    if((sims.amt&&sims.amt.length)||(sims.oft&&sims.oft.length)||ed){
      h+=`<div class="sub plist sec sec-sim"><div class="sub-h">Sims</div>`+plCols();
      const blk=(title:any,kind:any,rows:any)=>{ if(!rows||!rows.length)return'';
        let s=`<div class="pl-sub">${title}</div>`;
        rows.forEach((r:any,ri:any)=>{const base=`s:${di}.${kind}.${ri}`;
          /* two shapes of sim row: a 2-seat crew (p / w), or a pax list of any length.
             Pax pucks are ordinary pucks and simply wrap inside the People cell, so an
             8-crew AMT box lays out as four rows of two without any special casing. */
          const pax=Array.isArray(r.pax)?r.pax:null;
          const seats=pax
            ? pax.map((id:any,pi:any)=>lSeat(di,id,`${base}.pax.${pi}`,ed)).join('')
            : lSeat(di,r.p,base+'.p',ed)+lSeat(di,r.w,base+'.w',ed);
          /* no headcount above the pucks anywhere — the pucks ARE the count, and
             the remarks already say things like "ALL 8 PAX @ AMT BLDG" */
          /* the typed crew name (an outside squadron's) is filed inside the row's label key (engine/slots.ts txtSet), so
             its words read that key's mark ([AL-LOOK] step 7, roll-call 25) */
          const txt=(!seats&&r.who)?`<span class="itxt"${alAttr(`sr:${di}.${kind}.${ri}.label`)}>${esc(r.who)}</span>`:'';
          const n=rowCrew('s',[di,kind,ri]).filter(Boolean).length;
          /* a man taken off a sim seat or its extras: a small place after the people left (D3011) */
          const lists:Array<[string,any]>=pax?[[base+'.pax.',pax],[base+'.x',r.more]]:[[base+'.x',r.more]];
          const gone=goneSpots(rowGone(pax?[]:[[base+'.p',r.p],[base+'.w',r.w]],lists));
          s+=plRow(r.label,r.str,r.end,lCell(txt+seats+moreSeats(di,base,ed)+gone,base+'.+',ed,n<=1?'one':''),`sr:${di}.${kind}.${ri}`,'label',ed,r);});
        return s; };
      h+=blk('AMT','amt',sims.amt)+blk('OFT','oft',sims.oft);
      /* free-text planning notes, at the BOTTOM of the sims block, so whoever plans
         the next sim cycle reads what this scheduler already committed. */
      h+=blkNoteHTML(di,d,ed,'sn','simnotes');
      h+=`</div>`;
    }
    const secM4=h.length;
    /* ---- ground programme (scheduler-entered) ----
       On the scheduler's side it is one of TWO ground blocks, so it says which
       one it is. The view-only page sees no personal inputs at all, so there is
       nothing to distinguish it from and the qualifier would be noise.
       `|| ed` for the same reason as Duties: the notes box must survive an
       empty section. */
    /* the rows it draws — an input filed for ALL / ALL AVAIL is drawn on the Common Programme instead (owner D955) */
    const grdDrawn=groundOrder(d.ground||[],d.gman).filter(({row}:any)=>!onCommon(row));
    /* …and where it draws none, its note may still be public (a note made public stands on View-only Sched — the job 2
       scenario designer's 2): the section stands for it */
    const grdNote=grdDrawn.length||ed?'':blkNoteHTML(di,d,ed,'gn','grndnotes');
    if(grdDrawn.length||ed||grdNote){
      const grd=grdDrawn.map(({row}:any)=>row);
      /* Header is just "Ground Programme" on both surfaces now (owner, 22 Aug
         26 — "change all the ground programme scheduler to GROUND PROGRAMME");
         the old edit-mode "· scheduler" qualifier is gone. Parity still holds —
         the reference carries the qualifier and html.test.ts normalises both to
         "GRND", tolerating its absence. */
      h+=`<div class="sub plist one sec sec-grnd"><div class="sub-h">Ground Programme</div>`+(ed&&grd.some((x:any)=>requestOfBox(d,x))?`<div class="pl-inpnote">${GP_TAKEOFF_NOTE}</div>`:'')+(grd.length?plCols():'');
      /* A SHARED INPUT IS ONE ROW (owner D661 — "on the schedule a group input is ONE row holding everyone — not a row
         for each man"; D743, the approved pictures; [GROUP-INPUT-ONE-ROW], the plan §4.3). Underneath it is still a row a
         man: engine/grouprows.ts says which rows are one, and whose pucks the one row draws. The LEAD draws it — its
         name, its times, its remark, its one "+ add" — and the other members draw nothing. Every puck keeps ITS OWN
         row's key, so its flag, its amendment mark, its OIL bar and a tap or a drag on it are that man's row's. A row
         that stands alone takes the branch below it and is byte for byte what it was. */
      /* …SINCE THE ONE-RULE BUILD (step 2 (b)) an input is ONE record and its row ONE ground row: the row of an input
         that holds several is drawn by the ONE answer to "whose pucks, in what order" (engine/grouprows.ts
         rowPeopleDrawn — A to Z, then the placeholder), each puck on its own place's key. */
      grdDrawn.forEach(({row:x,ri}:any)=>{h+=grRowHTML(d,di,x,ri,ed);});
      h+=blkNoteHTML(di,d,ed,'gn','grndnotes');
      h+=`</div>`;
    }
    /* re-emit the five captured sections in the day's own order. secOrder yields
       the plain canonical order for an un-arranged day, so this slices back to a
       byte-identical string; only a re-arranged day differs.
       In EDIT mode each section is wrapped in a `.dsec[data-secmove]` carrying a
       drag grip, so a scheduler can drag a whole section into a new place (the
       in-place replacement for the old Arrange sheet — store.moveSectionTo, pure
       display order). VIEW mode wraps nothing, so the view week — and the
       read-only reference the parity gate pins — is byte-identical (728/0). */
    /* the week keeps day notes as lines inside the Common Programme block (they
       never had a card of their own here — see engine/order.ts), so the 'notes'
       section is empty on the week and its slice adds nothing: the view week and
       the reference stay byte-identical (parity 728/0). The BOARD is where notes
       and programme are two separate draggable cards.
       secBits is CAPTURED here — before the reorder loop rewrites h — but the loop
       itself runs further down, AFTER the four crew working-aid panels are built,
       so in EDIT mode those panels can join the SAME draggable list (owner, 31 Aug
       26 — "drag markers on edit scheduler … follow the same formatting as the rest
       of the sections", extending the board's one-list model onto the edit week).
       Held at function scope, not inside a block, for exactly that reason. */
    const secBits:any={prog:h.slice(secM0,secM1),waves:h.slice(secM1,secM2),duty:h.slice(secM2,secM3),sims:h.slice(secM3,secM4),ground:h.slice(secM4)};
    /* ---- the two input-derived blocks -------------------------------------
       PERSONAL INPUTS is what aircrew submitted and the scheduler has not yet
       acted on, so it is scheduler-side only — it never reaches the view page.
       The scheduler ACCEPTS a row to promote it into the ground programme above
       (or, for "Other", files it under Unavailable). An accepted row stays here,
       faded, so the scheduler can see what they have already dealt with and undo
       it.  UNAVAILABLE is the opposite: leave, downchits and detachments close a
       man's day on their own, with nobody accepting anything, so it prints on
       every page. It replaces the old separate Leave and Downchit blocks, and
       Available / Office are gone entirely (owner request, Aug 26). */
    const dayInputs=inputsOn(d.dt);
    /* personal-input groups use the SAME columnar grid as duties / sims / ground:
       Name | Start | End | People.  All-day rows span the two time columns. */
    const inGrp=(title:any,filt:any,cls:any,always?:any,acc?:any)=>{ const rows=dayInputs.filter(filt);
      if(!rows.length&&!always)return'';
      /* UNDER PERSONAL INPUTS A SHARED INPUT IS ONE LINE (owner D661, D743 — pictures 5 and 6; the plan §4.3): every
         man's puck, the entry's title, kind, times and remark, one Undo / Accept — split by where each man's request is
         filed, so the line never says "accepted" for a man who is not (state/inputgroup.ts entryLines). THE UNAVAILABLE
         LIST IS LEFT AS IT IS — a row a man (D737): every record there is a line of its own. */
      /* (…since the one-rule build an input is ONE record with its people: a line under Personal Inputs is the record's
         faces — a puck a person; the Unavailable list a face a row — engine/inputs.ts facesOf, in the order
         engine/rowinput.ts unavailFaces gives: a man cut out of a shared input keeps his row where it stood) */
      const lines:any[][]=acc?rows.map((r:any)=>facesDrawn(r)).filter((l:any[])=>l.length):unavailFaces(rows).map((f:any)=>[f]);
      /* PERSONAL INPUTS folds to a one-line summary by default (owner, Aug 26).
         Now that activity inputs auto-land on the ground programme, this block
         is the faded audit echo, not the primary planning surface — so it folds
         away by default (the PIOPEN session-view pattern), the header the
         toggle. Only this group (acc) folds and only in edit mode; Unavailable
         stays open — it is a live drop target and the day's must-read. */
      const foldable=!!acc&&!!ed;
      if(foldable&&rows.length&&!PIOPEN.has(di)){
        /* the folded line counts the input once, however many people it is for */
        const onG=lines.filter((l:any)=>l[0].acc==='g').length;
        return `<div class="sub plist one sec ${cls||''}"><div class="sub-h pl-fold" data-pitog="${di}">`
          +`<span>${title}</span><span class="pl-hint">${lines.length} input${lines.length===1?'':'s'}${onG?` · ${onG} on programme`:''} ⌄</span></div></div>`;
      }
      /* NO HOW-TO LINE ON THE HEADING (owner D938, D940, 16 Oct 26 — the words pass, round 1). It said "times and
         remarks type in place · clear a time for all day · press the type to change it" on every day; he ruled it is not
         needed — a scheduler learns how a row is edited once — and NOT moved into the Legend either. A folding heading
         keeps its caret, the one sign that it folds. */
      let s=`<div class="sub plist one sec ${cls||''}"><div class="sub-h${foldable?' pl-fold':''}"${foldable?` data-pitog="${di}"`:''}>${title}${foldable?`<span class="pl-hint">⌃</span>`:''}</div>`;
      /* Housekeeping reminder (owner, Aug 26; reworded 26 Aug 26 with the
         dormancy rule — one wording with the board's sb-pinote sibling). */
      if(acc&&ed&&rows.length)s+=`<div class="pl-inpnote">A rejected input flags nothing until accepted again. Delete it here if it should go entirely.</div>`;
      /* Unavailable is the block the squadron reads every single day, so it
         prints even when nobody is on it — "Nil" is the answer, not a missing
         section. */
      if(!rows.length)return s+`<div class="pl-nil">Nil</div></div>`;
      s+=plCols();
      lines.forEach((line:any[])=>{ const inp=line[0];
        /* Unavailable's own puck is a plant/drop target too, so a scheduler can
           tap-arm-then-plant or drag a different name straight onto it — "even
           down to changing the puck" (owner, 14 Aug 26). `acc` here means "this
           is the Personal Inputs group" (it draws the Accept control below), so
           `!acc` is Unavailable — Personal Inputs stays display-only, exactly as
           today, because accepting/declining is its own control already.
           data-inpseat carries the INPUT's iid, not a schedule key: interactions.ts
           and drag.ts read it and call reassignInput (inputedit.tsx), which is the
           SAME relink commitInputEdit already does — never a second write path. */
        const seatable=!acc&&ed;
        /* AN ACTIVITY INPUT FILED UNDER UNAVAILABLE CAN BE TAKEN BACK OUT ([HUMAN-RETEST] walk W4-F4,
           24 Sep 26; register AM14 "…putting it back restores them"). Its only door was the Personal
           Inputs group's → Unavail, and that group drops a filed input — so the row sat here with no
           way back but the top-bar Undo or deleting the man's input. The same Undo the landed rows
           carry; edit surfaces only (ed), so the view page and the parity week are untouched. */
        const unfile=!acc&&ed&&(inp.acc==='u'&&isPersonal(inp.type)||isOD(inp.type)&&!odOut(inp))&&canEditSched();
        /* one puck a man of the line — each by his OWN record, so its OIL bar is his own claim's — wearing his seat's four
           marks, the dotted and dashed crew-rest rings included (D1013, D1017: one man, one ring, on every copy of him) */
        const pk=line.map((one:any)=>PEOPLE[one.person]
          ? `<span class="seat"${seatable?` data-inpseat="${esc(iuTail(one))}"`:''}>${puck(one.person,sev(di,one.person),true,chip(di,one.person),dsh(di,one.person),traceHit(di,one.person),oilSeatDeco(di,one.person,'',inputItemKey(inpId(one))).oil)}</span>`
          : `<span class="itxt">${esc(one.person)}</span>`).join('');
        /* the input's own free text now reads in the RMKS column, so the NAME column
           carries the type and every block lines up on the same five columns */
        /* THE ROW'S ADDRESS FOR THE CHANGES WINDOW'S JUMP ([DRAFT-PENDING] — Astra DP-08; the absence re-test's R30: a line
           about an input under Unavailable could not be tapped): the input's own id, on every surface a person reads it
           (the view page too) — never the drag attribute, so nothing here becomes draggable. Signed-in readers only, so a
           headless render (the parity week) is untouched. */
        /* …and under Personal Inputs too: a request waiting there is where its "added" line must land (Fable's final
           read, F5 — it was a button that landed nowhere) */
        const inprow=isMember()?` data-inprow="${esc(iuTail(inp))}"`:'';
        s+=`<div class="pl-row${line.length>1?' gshared':''}${acc&&inp.acc&&inp.acc!=='r'?' accd':''}${acc?dormRowCls(inp):''}"${acc?dormRowTitle(inp):''}${inprow}>`
          /* a medical input's type and remarks are for the squadron's members (D211 —
             every member reads them, his 27 Aug 26 rule); a reader the rule left out would read
             it only as "Unavailable" and its times (perms.ts mayReadMedicalOf) — nobody shown the
             schedule today, the guest gone with the guest view (D2239) */
          +`<span class="nm">${hideMed(inp)?'<span class="ntx">Unavailable</span>':inpCxHTML(inp)+inpEditLabel(inp,ed,inpLabel(inp),'ntx'+inpCxCls(inp),acc?'':unavMarkAtt(di,inp))+inpKindTagHTML(inp)}</span>${inpTimeCells(inp,ed)}`
          +`<div class="ppl${line.length>1?'':' one'}">${pk}</div>${hideMed(inp)?'<span class="rmk rk-e"><span class="ntx"></span></span>':inpRmkCell(inp,ed,d.dt)}`
          +(acc||unfile?accCtl(di,inp):'')+`</div>`; });
      return s+`</div>`; };
    /* THE FOUR CREW WORKING-AID PANELS. In EDIT mode they join the SAME draggable
       section list as the schedule cards above (owner, 31 Aug 26 — "drag markers on
       edit scheduler … follow the same formatting as the rest of the sections",
       extending the board's 31 Aug "one list, drag anywhere" onto the edit week):
       each goes into secBits under its own section key and the reorder loop below
       places it in the day's own order, wrapped in a draggable .dsec with a grip,
       so an arrangement made here and one made on the board drive the ONE per-day
       order (engine/order.ts) — no second copy to drift.
       In VIEW mode nothing here is draggable and only Unavailable prints, appended
       in its fixed tail position exactly as before, so the view week (and the parity
       gate) stay byte-identical (728/0). Personal Inputs and Available crew are
       scheduler-side (edit only); SANS prints nothing when empty (sansSectionHTML).
       Available crew stays computed (not an input type); SANS is its own card grid
       (owner rework, 14 Aug 26); Unavailable is an offer's opposite and always
       prints, "Nil" and all. */
    const crewInputs=ed?inGrp('Personal Inputs',(inp:any)=>listedPersonal(inp),'sec-inp',false,true):'';
    const crewAvail=ed?availHTML(d,di,ed):'';
    const crewSans=sansSectionHTML(d,di,ed);
    // SANS Availability is an offer, not an absence — it reads isUnavail (no Accept controls) but does not belong in this block
    const crewUnav=inGrp('Unavailable',(inp:any)=>listedUnavail(inp),'sec-unav',true);
    if(ed){secBits.inputs=crewInputs;secBits.avail=crewAvail;secBits.sans=crewSans;secBits.unav=crewUnav;}
    /* the dotted ⠿ grip sits INLINE at the head of each section's own header (the
       .ah-h / .sub-h / .ap-h / .wv-sech title), not as a rail in the .dsec gutter —
       so it reads dotted like the wave/row grips, sits beside its title and centres
       on the title line (owner, 31 Aug 26). Edit-only, so parity is untouched. ONE
       robust regex handles every header the ten sections carry — the schedule cards'
       ah-h / sub-h / sub-h.wv-sech, Personal Inputs' foldable sub-h.pl-fold and
       Available crew's ap-h — matching the FIRST such header in each section's own
       bit, so a nested header is never hit. */
    const secGrip='<span class="secgrip" title="Drag to reorder this section" aria-label="Reorder this section">⠿</span>';
    const gripIn=(bit:string)=>bit.replace(/(<div class="(?:ah-h|sub-h|ap-h)\b[^>]*>)/,`$1${secGrip}`);
    h=h.slice(0,secM0)+secOrder(d).map((k:string)=>{const bit=secBits[k]||'';if(!bit)return'';return ed?`<div class="dsec" data-secmove="${di}.${k}">${gripIn(bit)}</div>`:bit;}).join('');
    if(!ed)h+=crewUnav;
    h+=`</div>`; // /day-body
    return h+`</section>`;
}
/* THE INPUT'S OWN LABEL OPENS THE DIALOG, and since the times and the remarks
   became ordinary cells (owner, 10 Aug 26 — "no need to open a new window")
   what is left behind it is the TYPE and DELETE: the two that cannot be a
   text cell in these rows. It is the label rather than a button beside it
   because both surfaces draw these rows as GRIDS with every track already
   spoken for. Three shapes were built and measured first: an extra child
   wraps onto a line of its own (the Unavailable block has no Accept button to
   share that line with, so every row cost a second line); an
   absolutely-positioned button with the remarks cell padded clear of it made
   a remark one word off the boundary wrap, 27px to 39px on "Medically down
   till 17 Jul" at desktop width; and a 20px track of its own does the same
   thing for the same reason — the column has to give up the width either way.
   The label costs nothing because it is already there, and it is also the
   right thing to press: it is what names the input.
   `ed` is HOOKS.editMode() — a scheduler on Edit Schedule. View-only Sched
   draws the Unavailable block too and stays read-only; a member changes his
   own leave on the Inputs page, where the role gate for that already lives. */
/* ---- an input's TIMES and REMARKS, typed in place (owner, 10 Aug 26) -----
   "Edit the input directly like changing the start and end time... in the same
   modality as ground programme." A ground row's cells are `ted()` nodes on a
   `data-txt` key; an input has no funnel key — it is not schedule data — so
   these carry `data-inp` instead and commit through ui/textedit.ts's own
   branch. Everything else about them is the ground row's: same classes, same
   grid tracks, same Enter-commits / Escape-restores.

   READ-ONLY IS UNCHANGED, deliberately and to the byte: the view-only week and
   the reference-parity compare both go down the first branch, which is the
   markup this block has always emitted, `all day` spanning the two time
   columns and all. Only a scheduler on Edit Schedule sees cells.
   BOTH CELLS EMPTY IS "all day" — see setInpField in ui/inputedit.tsx for why
   that is the rule rather than a third control; the placeholder says so, so an
   empty pair reads as the rule and not as a gap. */
export function inpTimeCells(inp:any,ed:any){
  if(!ed||!canEditSched())return inp.allday
    ? `<span class="t allday">all day</span>`
    : `<span class="t">${esc(hhmm(inp.s))}</span><span class="t">${esc(hhmm(inp.e))}</span>`;
  /* only the START cell says it. The phone stacks the two into one TIME column
     (see the t-s / t-e note on plRow), so a placeholder on both read "all day"
     twice down the column — and on either width the pair only needs telling
     once. */
  const cell=(f:any,c:any)=>`<span class="t t-${c} txed inpt" contenteditable="true" spellcheck="false" `
    +`data-inp="${esc(iuTail(inp))}.${f}"${f==='str'?' data-ph="all day"':''}>${esc(inpTimeText(inp,f))}</span>`;
  return cell('str','s')+cell('end','e');
}
/* dt (day's date label, only ever in scope where this cell is built) is what
   sansBadge needs to find the record covering THIS day — a span input's badge
   must read the same on every day it covers, not just its start date. Same
   prefix idiom as lateTag just above: printed ahead of the free text, never
   nested inside it, so it survives the contenteditable span untouched. */
/* [ACCOUNTS] does this reader see a medical input only as "Unavailable"? Nobody who is
   shown the schedule today — every member and admin reads a medical input in full (D211;
   the guest who once did too, D213, went with the guest view, D2239); the one question (perms.ts mayReadMedicalOf) is kept so a later
   ruling moves one line. */
const hideMed=(inp:any)=>isDownchit(inp.type)&&!mayReadMedicalOf(inp.person);
export function inpRmkCell(inp:any,ed:any,dt?:any){
  const lt=lateTag(inp), lc=lt?' has-late':'';
  const sb=isSansAvail(inp.type)&&dt?sansBadge(inp.person,dt):'';
  const sbt=sb?`<span class="sansb" title="SANS availability">${esc(sb)}</span>`:'';
  /* PRINTED: the typed words, then "till <its last day>" from its dates; IN A BOX: the typed words alone, the date after it
     in grey (owner D948, 16 Oct 26 — engine/inputs.ts remarksShown, tillOf) */
  const v=remarksShown(inp);
  if(!ed||!canEditSched())return `<span class="rmk${v?'':' rk-e'}${lc}">${lt}${sbt}<span class="ntx">${esc(v)}</span></span>`;
  const till=tillOf(inp);
  return `<span class="rmk${lc}">${lt}${sbt}<span class="ntx txed inpt" contenteditable="true" spellcheck="false" `
    +`data-inp="${esc(iuTail(inp))}.rmks" data-ph="remarks">${esc(remarksTyped(inp.remarks, inp))}</span>${till?`<span class="rk-till">${esc(till)}</span>`:''}</span>`;
}
/* `att` carries an Unavailable row's waiting mark (unavPendAtt, below) onto the name — the span or the button alike */
/* THE BUTTONS OF ONE MAN'S UNAVAILABLE ROW NAME THEIR MAN (the fresh, blind Fable scenario designer's S1, S2, S11 —
   25 Nov 26, chat 178). The row's three text boxes carry `<iid>~<person>` (iuTail), so a change typed on them follows
   him to the input of his own (engine/rowinput.ts); its buttons — the type label that opens the input's window, Reject,
   the LATE chip — carried the input's bare id, and on the row held back from repainting (the caret still in its
   section: on an iPhone a tapped button leaves it there) that id was the OTHERS' input after his first change: the
   label opened Hex's leave from Ranger's row, Reject sent Hex's duty back, the chip hid Hex's mark. The id stays as it
   was — every reader of it is untouched — and the man rides beside it; the press asks rowInputOf (ui/interactions.ts).
   Only where the row is one man's: under Unavailable, of an input that holds several (a Personal Inputs line is the
   input's one line for everyone, D661, D739). */
export const iuWhoAtt=(inp:any):string=>inp&&inp.several&&inp.person!=null&&listedUnavail(inp)?` data-iuw="${esc(String(inp.person))}"`:'';
export function inpEditLabel(inp:any,ed:any,txt:any,cls:any,att?:string){
  const t=esc(txt);
  if(!ed)return `<span class="${cls}"${att||''}>${t}</span>`;
  return `<button class="${cls} inpedit" data-inpedit="${esc(inpId(inp))}"${iuWhoAtt(inp)}${att||''} title="Edit this input — times, type, remarks or delete">${t}</button>`;
}
/* THE WAITING MARK ON AN UNAVAILABLE ROW (owner D1784, 8 Nov 26 — "An input filed, changed or moved after its day was
   published wears the same waiting mark on its Unavailable row as on a Ground Programme row — its name underlined dotted
   in the amendment's colour on the week, its name box outlined dotted on the board — until the day's next amendment goes
   out"). The same attribute pair a Ground Programme cell's waiting change carries (engine/publish.ts alAttr), so the
   stylesheet paints it in the colour of the amendment it will go out as — and NOT alAttr's title: the name is a button
   whose own title says what a press does (the brief's "not a second title"). ONLY ON A ROW WHOSE OWN CONTENT CHANGED (his
   D4498, 24 Dec 26 — "A: only Hex's row"): of a shared input, the person whose part changed, never everyone in it — asked
   of the comparison the mark once out reads (engine/publish.ts unavRowWaits). So the day may read "1 pending" with no row
   dotted: the cases are listed over engine/publish.ts inpAlAttr. Never on a draft day (a draft day shows no amendment mark —
   alAttr, 25 Aug 26), and never during a look at a version (the look shows what went out; withDaySnap above sets the
   flag). */
export function unavPendAtt(di:any,inp:any){
  if(PV||!dayApproved(di))return '';
  return unavRowWaits(di,inp)?` data-alp="1" data-aln="${nextSeq(di)}"`:'';
}
/* …and ONCE OUT (his D3013, 30 Nov 26 — narrows D1784's "until the day's next amendment goes out"): marked as any change
   of the last amendment at which this person's row changed, newest or older by the version on screen (engine/publish.ts
   inpAlAttr), on every face that draws the row — the waiting mark first, while a later change of it waits. `inp` is the
   row's face: the record's fields and its one person */
export const unavMarkAtt=(di:any,inp:any)=>unavPendAtt(di,inp)||inpAlAttr(di,inp);
/* HOW TO TAKE AN INPUT OFF THE GROUND PROGRAMME (owner D943, worded by D947 — wording B — 16 Oct 26, the words pass,
   round 1b): taking a member's input off is done somewhere other than where it shows, and nothing on the Ground Programme
   said so. One line under the heading, in the removed-input note's own small style, ONLY on a day where an input stands
   on the Ground Programme and only where it can be done (Edit Schedule's week, the Scheduler Board) — one wording for both. */
export const GP_TAKEOFF_NOTE='To take an input off, press Reject on it in Personal Inputs below.';
/* ==== AN INPUT FILED FOR ALL / ALL AVAIL STANDS ON THE COMMON PROGRAMME (owner D954, D955, D957 — 17 Oct 26) ====
   One rule: a row that came from an input (`src`) and holds ALL or ALL AVAIL among its people is DRAWN on the day's
   Common Programme, among its own rows by start time; without them it is drawn on the Ground Programme, as every input's
   row is. Its record is unchanged — it is the Ground Programme row it always was (its keys `g:` / `gr:`, its landing on
   read, Reject, OIL, the clashes, the published compare: engine/overlay.ts and every reader of `d.ground` untouched); only
   the place it is drawn moves (D955 (4): "only its place changes"). So a day issued before this reads nothing pending,
   and the row follows ALL AVAIL by itself — put on, it moves up; taken off, it moves back (D955 (2)). No reorder grip
   there (D955 (1): no move between the programmes — its place is its time). Read off the row alone, so the issued face,
   the board's look at a version and the next-week peek, which hold no input, draw it the same way. */
export { onCommon } from '../engine/grouprows'   // the rule itself lives in the engine: the published compare asks it too
/* the Common Programme's list: its own rows in their own order, each such input's row placed before the first of them
   that starts later; an input's row with no start goes last. Equal starts: the programme's own item first. */
export function commonOrder(ah:any[],grd:any[]):Array<{k:'a'|'g',x:any,ri:number}>{
  const mins=(v:any)=>{const m=parseHM(String(v??'').trim()); return m==null?null:m;};
  const reqs=(grd||[]).map((x:any,ri:number)=>({k:'g' as const,x,ri})).filter((e:any)=>onCommon(e.x))
    .sort((a:any,b:any)=>{const ma=mins(a.x.str), mb=mins(b.x.str); return ma==null?(mb==null?a.ri-b.ri:1):mb==null?-1:ma-mb||a.ri-b.ri;});
  const out:Array<{k:'a'|'g',x:any,ri:number}>=[];
  let q=0;
  (ah||[]).forEach((x:any,ri:number)=>{
    const s=mins(x&&x.str);
    if(s!=null)while(q<reqs.length&&mins(reqs[q]!.x.str)!=null&&(mins(reqs[q]!.x.str) as number)<s)out.push(reqs[q++]!);
    out.push({k:'a',x,ri});
  });
  while(q<reqs.length)out.push(reqs[q++]!);
  return out;
}
/* ONE ROW OF THE GROUND PROGRAMME on the week, wherever it is drawn — its own section, or the Common Programme (above) */
function grRowHTML(d:any,di:any,x:any,ri:any,ed:any):string{
  const id=whoId(x.who), key=`g:${di}.${ri}`;
  /* A SHARED INPUT IS ONE ROW (owner D661, D743; since the one-rule build one record, its people drawn by the ONE answer —
     engine/grouprows.ts rowPeopleDrawn, A to Z, then the placeholder), each puck on its own place's key. `gshared` — the
     one row's own class: on a phone its two times stay together at its top (scheduler/09-week-responsive.css) */
  if(inputRowSeveral(x)){
    const ppl=rowPeopleDrawn(d,di,ri);
    return plRow(x.prog,x.str,x.end,lCell(ppl.map((p:any)=>lSeat(di,p.id,p.key,ed)).join(''),key+'.+',ed,ppl.length<=1?'one':''),`gr:${di}.${ri}`,'prog',ed,x).replace('class="pl-row','class="pl-row gshared');
  }
  /* …and a small place after the people left where a man was taken off the row (D3011) */
  const inner=((id&&PEOPLE[id])?lSeat(di,id,key,ed):(x.who?`<span class="itxt">${esc(x.who)}</span>`:''))+moreSeats(di,key,ed)
    +goneSpots(rowGone([[key,x.who]],[[key+'.x',x.more]]));
  const n=rowCrew('g',[di,ri]).filter(Boolean).length;
  return plRow(x.prog,x.str,x.end,lCell(inner,key+'.+',ed,n<=1?'one':''),`gr:${di}.${ri}`,'prog',ed,x);
}
/* The accept control on a personal-input row. "Other" is the one type whose
   destination is genuinely ambiguous — it can be something the squadron has to
   run (ground programme) or something that simply closes the man (unavailable) —
   so it offers both. Everything else has one sensible home. An accepted row
   shows Reject instead (D945; it read Undo), which removes the ground row it created. */
export function accCtl(di:any,inp:any){
  if(!canEditSched())return `<span class="accs"></span>`;
  const k=esc(inpId(inp));
  /* (the id, and on one man's Unavailable row his name beside it — iuWhoAtt, above; every button below carries both) */
  const ka=`data-acck="${k}"${iuWhoAtt(inp)}`;
  /* 'r' (removed — dormant, see engine/inputs.ts inputDormant) is NOT
     "accepted": the row was undone, so this offers Accept again, which is the
     one way back to a flagging state. Only 'g'/'u' show Reject. */
  /* WHICH DAY'S ROW AN UNDO TAKES OFF ([REQ-DOOR-WORDS] 2, 28 Sep 26 — Fable's F5 on D175's branch). A request covering
     several days is drawn on each of them, but its one row stands on ONE day; the Undo on another day's card removed that
     row with nothing saying where it was. Said on the button and its title when the row is on another day. */
  /* IT READS "REJECT", NOT "UNDO" (owner D945, 16 Oct 26 — the words pass, round 1b): a button is named for what it does,
     never with another control's name (the top bar's Undo) or a word that reads as Delete. What it does is unchanged —
     the row comes off (or back out of Unavailable) and the input offers Accept again. The `undo` class and data-acc="x"
     stay: they are the button's look and its route, not its words. Its hover text starts with its verb (design guide §1b). */
  if(inp.acc==='g'){
    const dj=acceptedDay(inp), other=dj>=0&&dj!==+di&&DAYS[dj]?String(DAYS[dj].dow||''):'';
    if(other)return `<span class="accs"><button class="accb undo" data-acc="x" data-accd="${di}" ${ka} title="Take its row off ${esc(other)}'s ground programme">Reject · ${esc(other.slice(0,3))}</button></span>`;
  }
  /* AN OVERSEAS DUTY UNDER UNAVAILABLE BY ITS KIND (no mark) takes the same Reject as one filed there (his D1393) */
  if(isOD(inp.type)&&!odOut(inp)&&inp.acc!=='u')return `<span class="accs"><button class="accb undo" data-acc="x" data-accd="${di}" ${ka} title="Take it back out of Unavailable, into Personal Inputs">Reject</button></span>`;
  if(inp.acc&&inp.acc!=='r')return `<span class="accs"><button class="accb undo" data-acc="x" data-accd="${di}" ${ka} title="${inp.acc==='u'?'Take it back out of Unavailable, into Personal Inputs':'Take its row off the ground programme'}">Reject</button></span>`;
  /* ITS ROW IS ON ANOTHER WEEK ([REQ-ORPHAN-ROW], 28 Sep 26): a request covering Sun 19 – Mon 20 Jul landed on Sunday keeps
     its one row in week 1 (D175 — one request, one row). On week 2 its card offered Accept, which made a second row; it now
     says where the row is instead. (Its filing stays this week's own, so a published Monday's count never moves by a week
     change — Astra 02.) An unreadable saved week keeps the Accept, whose press refuses and says why. */
  if(isPersonal(inp.type)||isOD(inp.type)){
    const away=rowElsewhere(inpId(inp),inp);
    if(away&&away!=='unreadable'){ const w=isoDayWords(away.iso);
      return `<span class="accs"><span class="acc-away" title="Its row is on the ground programme of ${esc(w)} — load that week to change it">On ${esc(w)}</span></span>`; }
  }
  const b=(dest:any,lbl:any,ttl:any)=>`<button class="accb" data-acc="${dest}" data-accd="${di}" ${ka} title="${ttl}">${lbl}</button>`;
  return `<span class="accs">`
    /* an input filed for ALL AVAIL / ALL is never filed under Unavailable — that names a real person's day
       ([INPUT-ALL-AVAIL]; the door behind this is slots.ts acceptInput) */
    /* …and its row stands on the Common Programme, so the button names it there (owner D955, D958 — "Short word Common") */
    /* EVERY COMMITMENT MAY BE MOVED UNDER UNAVAILABLE (his D1357, 25 Oct 26 — "should anything a scheduler moves under
       Unavailable count him out on the Leave War? … yes"): the pair "→ Ground · → Unavail" was an Other's alone; it is every
       commitment's now (the rest "land on the Ground Programme until a scheduler moves one"), a course and an Attach — which
       land under Unavailable by themselves (D1372, D1374) — taken out and put back the same way. One holding ALL AVAIL / ALL
       is never under Unavailable: its Other keeps "→ Common", every other kind "Accept", as before. */
    +((isPersonal(inp.type)||isOD(inp.type))&&!isSpecial(inp.person)&&!idsOf(inp).some((id:any)=>PEOPLE[id]&&PEOPLE[id].special)
      ? b('g','→ Ground','Accept into the ground programme')+b('u','→ Unavail','File under Unavailable')
      : /^Other$/i.test(String(inp.type))&&!isSpecial(inp.person)
        ? b('g','→ Common','Accept onto the Common Programme')
        : b('g','Accept','Accept into the ground programme'))
    +`</span>`;
}
/* the strip that lives in one day's header. `full` is the roomy board version. */
export function signoffHTML(di:any,full:any){
  /* signShown, not signOf: a signature the day's content has moved out from under
     reads EMPTY here (owner, 15 Sep 26 — a change clears the sign-offs). `any`
     (the Clear button) and each select's value/`.on` all follow the shown state. */
  const g=signShown(di), miss=signMissing(di), any=SIGN_ROLES.some((r:any)=>g[r[0]]);
  /* a role whose pill still SHOWS a name yet does not count: its signer's scheduler appointment was
     withdrawn (AM16 keeps the name — the only way a shown signature fails). The week drew four green
     names and just "1 to sign", and a phone has no hover to say which one ([HUMAN-RETEST] walk W3
     F-w3-6, 24 Sep 26) — so the line names it, on the week too (AM15b). An ordinary gap stays a count
     there: its empty pill already says which. */
  const missing=new Set(miss);
  const stale=SIGN_ROLES.filter((r:any)=>r[2]&&g[r[0]]&&missing.has(r[1])).map((r:any)=>r[1]);
  const why=(l:any)=>stale.includes(l)?`${l} needs an appointed scheduler`:l;
  /* [END-TIME-GUARD] WHILE AN ITEM ON THE DAY IS MISSING A TIME (his D2612, D2854; the approved try-out): a press on a box
     is refused, so the box takes the press itself and its list can neither open nor take the keys — the select is
     disabled and out of the tab order (Windows F4, the iPhone's form arrows and a screen reader's double tap open a select
     a mouse catch cannot stop — the fresh Opus red-team read, 2b), the pill a button for the keys (interactions.ts
     routeClick / routeOpenKey say the note: state/timeguard.ts). */
  /* Not on a protected week: the quarantine keeps its own first word, as at every other sign and publish door (the
     Fable-seat code read, F3 — the board still draws this bar there). */
  const gaps=timeGapsOf(+di).items, lock=!!gaps&&!protectedWeek(), blockAt=lock?' role="button" tabindex="0" aria-disabled="true"':'';
  /* …and the status line says how many items are missing a time, before "N to sign" (D2854); on the board, with no names
     of the boxes still to sign until the last time is typed, so it stays one line on a phone (D2734). The week keeps the
     stale-appointment words after it, as built (the plan's Q21). Once all four show (an older saved week, Q-W3) the line
     is as before. */
  const gapLead=gaps?`<span class="tg-n">${gaps} item${gaps===1?'':'s'} missing a time</span> · `:'';
  /* ON EDIT SCHEDULE THE LINE IS A BUTTON while it names the count: a tap on it goes to each empty box in turn (his D2854;
     the try-out's count tap — interactions.ts routeClick, ui/timegap-paint.ts nextGapBox). The board's line stays words
     (the plan's Q19); no hover words until his answer (Q-W4). */
  const tapTag=!full&&gaps&&miss.length?'button':'span';
  return `<span class="so-h">Sign-off</span>`
    +SIGN_ROLES.map(([k,lbl,sch]:any)=>{
      const v=g[k], ids=signPeople(sch,v,di);
      /* the select is stretched invisibly over the whole pill (iPhone Safari
         will not open a select from a tap on its wrapping label, so the label
         text used to be dead space on the phone). The .v span is the visible
         value; it re-renders on every reflow, the same path that used to move
         the `selected` attribute. */
      const shown=v&&PEOPLE[v]?PEOPLE[v].cs:(ids.length?'— name —':'— none appointed —');
      return `<label class="sgn ${v?'on':''}${sch?' sch':''}${lock?' tg-block':''}" title="${esc(lbl)}${sch?' — appointed schedulers only':''}${v&&PEOPLE[v]?' — '+esc(PEOPLE[v].name||PEOPLE[v].cs):''}"${blockAt}>`
        +`<span class="k">${esc(lbl)}</span><span class="v">${esc(shown)}</span>`
        +`<select data-sign="${k}" data-signday="${di}" aria-label="${esc(lbl)} — ${esc((DAYS[di]||{}).dow||'')}"${lock?' disabled tabindex="-1"':''}>`
        +`<option value="">${ids.length?'— name —':'— none appointed —'}</option>`
        +ids.map((id:any)=>`<option value="${id}"${id===v?' selected':''}>${esc(PEOPLE[id].cs)}</option>`).join('')
        +`</select></label>`;}).join('')
    +(any?`<button class="so-clear" data-signclear="${di}">Clear</button>`:'')
    /* the status line is PUBLISH-AWARE once the four are in (owner, 15 Sep 26 —
       item 7). On an unpublished day, signing IS what unlocks the first publish, so
       it still reads "can be published". On an ALREADY-published day it names the
       issued version and says whether there is anything to publish — the old flat
       "can be published" wrongly implied a publish button that (correctly) is not
       there when nothing has changed. dayDelta is the ONE eligibility authority. */
    +`<${tapTag} class="so-state ${miss.length?'no':'yes'}${gaps&&miss.length?' tg-has':''}${tapTag==='button'?' tg-tap':''}"${tapTag==='button'?` type="button" data-tgnext="${di}"`:''}>${
        miss.length&&gaps ? `${gapLead}${miss.length} to sign${!full&&stale.length?' · '+stale.map(why).join(', '):''}`
        : miss.length ? `${miss.length} to sign${full?' · '+miss.map(why).join(', '):stale.length?' · '+stale.map(why).join(', '):''}`
        : !dayApproved(di) ? 'Signed — this day can be published'
        : (()=>{const cv=dayCurVer(di); if(cv==null) return 'Signed';   // approved but no resolvable snapshot (probe/import) → no ALNaN label (Fable #3)
            const chg=dayShownPendCount(di);   // the ONE count the day head shows (D109 — a man moved is one change)
            return chg
              ? `Published at ${esc(verLabel(cv))} · ${chg} change${chg>1?'s':''} to publish — Publish AL${nextSeq(di)}`
              : `Published at ${esc(verLabel(cv))} — no changes to publish`;})()
      }</${tapTag}>`;
}
/* =====================================================================
   DAY DETAILS — the ⓘ chip on every day head. Approval state, which AL
   versions amended this day, unpublished edits, what the day is actually
   tasking, and every warning / advisory / note on it. Read-only: opening it
   from the view page must never lead into editing.
   ===================================================================== */
export function dayInfoHTML(di:any){
  const d=DAYS[di]; if(!d)return '';
  /* the day head's own count (AM23): a published day counts its real difference from the
     issued version, not the raw marks ([HUMAN-RETEST] walk S3, 24 Sep 26) */
  const ok=dayApproved(di);
  /* …and read beside the view page's ISSUED face it counts nothing: working-copy state never shows
     there (AM24, AM5) — it said "1 unpublished edit" to the squadron ([HUMAN-RETEST] walk W1-3,
     24 Sep 26). The viewer's own Working-draft peek IS the working copy, so it keeps the line. */
  const issuedFace=ok&&CURPAGE==='viewsched'&&!VWORK.has(+di);
  /* …and nor does a look at a version (PV) — it is the record, not the working copy (Fable's and Astra's reads of D187) */
  /* …and a day NOT yet published has nothing to go out: its line speaks the day chip's words — what is new to you, else
     how many changes — never the raw count of touched details, which read "2" for a move and still "2" once it was put
     back ([DRAFT-PENDING], D118 in a second place — Fable P7; the plan §2.5) */
  const dp=(issuedFace||PV||!ok)?0:dayShownPendCount(di);
  /* …and since his D3960 (12 Dec 26, round 4's N7 A) only what is new to you: "N new", otherwise no count — the plain
     "N changes" goes from the panel as it went from the heading (D3501), and so does the hidden room it kept */
  /* "AS ON THE HEADING" (D3960) — on a PUBLISHED day too: the panel worked "new" out only on a day not yet published, so
     on View-only Sched's Working-draft face of a published day with nothing waiting the heading read "7 new" over a panel
     with no count (the real-browser check of 12 Dec 26). It reads the heading's own function now — shown, as there, only
     where nothing waits (the line below), never beside the issued face or a look at a version */
  const nw=dayNewToYou(di,issuedFace||PV);
  const chg=nw?`${nw}&nbsp;new`:'';
  let ac=0,forms=0,cxn=0;
  (d.waves||[]).forEach((w:any)=>(w.formations||[]).forEach((f:any)=>{forms++;(f.aircraft||[]).forEach((a:any)=>{ac++; if(a.cx||f.cx)cxn++;});}));
  const sims=['amt','oft'].reduce((n:any,k:any)=>n+((((d.sims||{})[k])||[]).filter((r:any)=>!r.cx).length),0);
  const duties=(d.dutywaves||[]).reduce((n:any,g:any)=>n+(g.rows||[]).filter((r:any)=>!r.cx).length,0);
  /* an input filed for ALL / ALL AVAIL counts where it is drawn — the Common Programme (owner D955, onCommon) */
  const grd=(d.ground||[]).filter((g:any)=>!g.cx&&!onCommon(g)).length;
  const prog=(d.allhands||[]).filter((x:any)=>!x.cx).length+(d.ground||[]).filter((g:any)=>!g.cx&&onCommon(g)).length;
  const eng=dayTasked(d).size, off=dayOff(d).size;
  const A=availByWave(d), freeAll=A.anyWave.length;
  const row=(k:any,v:any)=>`<div class="dip-r"><span class="k">${k}</span><span class="v">${v}</span></div>`;
  const alRecs=SCHED.als.filter((a:any)=>+a.di===di).slice().sort((a:any,b:any)=>+a.seq-+b.seq);
  const alRows=alRecs.length
    ? alRecs.map((a:any)=>{const n=alCount(a);
        return `<span class="dip-al" data-alc="${a.seq}">${verLabel(a.id)}<i>${n} item${n===1?'':'s'}</i></span>`;}).join('')
    : `<span class="dip-none">No amendment has touched this day yet</span>`;
  /* same visibility rule as the day-head chip: name the current version once
     amendments exist, so a rolled-back day says which document it is showing */
  const cv=(PV&&PVV!=null&&!isDraftVer(PVV))?PVV:dayCurVer(di);   // a look names the version on screen
  const atVer=(ok&&cv!=null&&(verSeq(cv)!==0||alRecs.length))?` · at ${verLabel(cv)}`:'';
  let h=`<div class="dip-stat ${ok?'ok':'draft'}">${ok?'✓ Published — APPROVED'+atVer:'Draft — not yet published'}`
    +`${dp?`<span class="dip-pend">${dp} unpublished edit${dp>1?'s':''}</span>`:chg?`<span class="dip-chg new">${chg}</span>`:''}</div>`;
  h+=`<div class="dip-h">AL versions covering ${esc(d.dow)}</div><div class="dip-als">${alRows}</div>`;
  h+=`<div class="dip-h">What this day is tasking</div><div class="dip-grid">`
    +row('Waves',(d.waves||[]).length)+row('Formations',forms)
    +row('Aircraft lines',ac+(cxn?` <i>(${cxn} CX)</i>`:''))
    +row('Sim rows',sims)+row('Duties',duties)+row('Ground items',grd)
    +row('Squadron-wide',prog)+row('Aircrew tasked',eng)
    +row('Leave / downchit',off)+row('Free all day',freeAll)
    +`</div>`;
  // B6 (D187): a parked plan has no warning list. The live day's list still sits in WARN.
  if(PV&&isDraftVer(PVV))return h;
  const dw=faceWarns((WARN.byDay[di]&&WARN.byDay[di].warns)||[]);
  /* a hidden warning is not counted (D472) — its line stays in the list below, struck out (D469) */
  const dsh=shownWarns(dw.map((x:any)=>x.w)), nS=(v:any)=>dsh.filter((w:any)=>w.sev===v).length;
  h+=`<div class="dip-h">Issues on this day</div>`;
  if(!dsh.length)h+=`<div class="dip-none">Nothing flagged — this day is clean ✓</div>`;
  if(dw.length){
    if(dsh.length)h+=`<div class="dip-sev">`
      +(nS('hard')?`<b class="hard">${nS('hard')} warning</b>`:'')
      +(nS('adv')?`<b class="adv">${nS('adv')} advisory</b>`:'')
      +(nS('note')?`<b class="note">${nS('note')} note</b>`:'')+`</div>`;
    const wf=shownFocus();
    h+=`<div class="dwlist dip-list">`+dw.map(({w,ix}:any)=>{
      const names=(w.who||[]).map((id:any)=>PEOPLE[id]?PEOPLE[id].cs:id).join(', ');
      /* the active mark, same test as the week's rows — every surface that
         navigates says which row is lit (owner, 7 Aug 26; this panel and the
         cross-day row were the two that did not) */
      const on=wf&&wf.di===di&&wf.ix===ix;
      return `<div class="witem ${w.sev}${on?' on':''}${w.off?' hid':''}" data-adv="${di}.${ix}" title="${w.off?'Hidden — it flags no puck and is not counted. ':''}Jump to the puck that caused this">`
        +`<span class="wbar"></span><span><span class="wcode">${SEVWORD[w.sev]} · ${esc(wlbl(WCODE[w.code]||w.code,di))}</span>`
        +`<b>${esc(names)}</b>${names?' — ':''}${escMsg(w.msg||'')}</span></div>`;}).join('')+`</div>`;
  }
  return h;
}
