import { DAYS } from './data'
import { PEOPLE, sansOnP } from './people'
import { VCONF } from './rules'
import { keyDay, uniqDays } from './keys'
import { isScheduler } from './people'
import { HOOKS } from './hooks'
import { logEdit, type EditField } from './editlog'
import { ridKey, posKey, ridWriteKey, ensureRowIds, RID_BOOK_VERSION } from './rowids'
import { canonicalDiff, canonicalUnits, digest } from './canonical'
import type { DeltaEntry, PendUnit } from './canonical'
import { matchByPart, type InputMatch } from './ownparts';
import { pendItemsOf, type InputChange } from './penditems'
import { faceParts, type FacePart } from './faceparts'
import { parseHM } from './time'
import type { Unit } from './units'
import { unitsV2 } from './unitswitch'
import { isOD, INPUTS, inputsOnDay, inputsOnFirstDay, inpId, inputCoversDate, inpDetailKey, inpWin, inputSilent, unavRowKey, unavRowKeys, frozenInputMatch, stableJson, idsOf, namedOf, goesOnProg, sansDayView, isSansAvail, placeOf } from './inputs'
import { CURWEEK, isStandalone } from './waves'
import { groundOrder } from './order'
import { dayIso, verId, parseVerId, verSeq, verSeqLabel, isValidVerId } from './verid'
import { isPreservedWeek, rowElsewhere } from './weekstash'
import { standsOn } from './overlay'   // functions only both ways
import { inputProtected, weekLockReason, anyUnreadableWeek } from './quarantine'   // functions only both ways, so the import loop is safe
import { rosterIds, dayRuleVals } from './faceattrs'
import { crewOf, rosterToday, homeUnitOf, withOwnSquadron } from './roster'
import { UNIT } from './unitview'
import { oilEvidence, oilEvidenceKey, oilSignKey, oilKeyNoMem, oilDecisionsKey, oilKeyBeforeStand, oilUpgradeMovedMoney, oilMovedInputsOnly, oilDecisionsMoved, oilRuleShift, oilShiftKey, oilKeptVals, oilValsSame, oilAnsKept, oilAnsAtSign } from './oilev'
import { oilRuleValsNow, dayOilWork, openEndRows } from './oil'
import { dayEngaged, personBusy } from './avail'
import { canWork, isAway, isPersonal, dateOrd, inputsFor, placeholderOf } from './inputs'
import { withRuleVals } from './rules'
import { isSpecial } from './people'

/* the reference calls straight into the UI here; the engine routes those four
   calls through injected hooks (no-ops until the app provides them) so the
   bodies below stay verbatim */
const toast=(...a:any[])=>HOOKS.toast(...a);
const reflow=()=>HOOKS.reflow();
const histPush=()=>HOOKS.histPush();
const renderStatus=()=>HOOKS.renderStatus();
/* =====================================================================
   PUBLISH DAY (approve) + PUBLISH AL (amendment level, whole-schedule tint)
   ===================================================================== */
/* SCHED.pending  — keys edited since the last publish (no seq yet)
   SCHED.changes  — key -> per-day SEQ it was published under (drives the colour)
   SCHED.als      — every published amendment, newest last. Phase 2 shape: each
                    record is SINGLE-DAY and identified by its immutable verId —
                    {id, di, iso, seq, snap:{d,c,fil}, diff, sign}. `seq` is the
                    per-day display number (1 = AL1 …); `id` = verId(iso, seq) is
                    the key; `diff` (the canonical dayDelta at issue) REPLACES the
                    old `keys` list. There is no week-wide `n` any more.
   SCHED.dayOK    — {di:1} the days that have been published (approved) INDIVIDUALLY.
                    Approval is per day, not per week: Monday can be published and
                    flown while Thursday is still being built. The week banner is a
                    summary of this object, never the source of truth. There is no
                    SCHED.approved / SCHED.dirty any more — both are derived.
   SCHED.cur      — {di: verId} which version each day is CURRENTLY showing (the
                    Original is verId(iso,0)). Stamped by alIssue; read through
                    dayCurVer(), which self-heals when the stamped version's
                    snapshot has gone (undo past the issue).                   */
/* `ridV` stamps the addressing-by-rid book format (engine/rowids.ts). A book
   restored from a persisted snapshot WITHOUT it is foundation-era and is migrated
   once at load (migrateLegacyIds); a fresh/modern book carries it, so it is never
   re-migrated. `amV` stamps the Phase-2 amendment-record format (§5, P2-05); a
   book WITHOUT it that still carries publication content is a PRE-Phase-2 book the
   new verId resolvers cannot re-key — see amFormatOf below. */
export const AMBOOK_VERSION=1;
export let SCHED:any={al:0, pending:{}, changes:{}, added:{}, als:[], dayOK:{}, sign:{}, signBind:{}, orig:{}, cur:{}, ridV:RID_BOOK_VERSION, amV:AMBOOK_VERSION, retired:{}, correcting:{}};
/* [GLOBAL-UNDO] §6.1 — `retired` is the APPEND-ONLY issuance log: every issued
   version, once retracted by an unpublish, is kept here as its own immutable
   snapshot, keyed `<verId>~<n>` (n = 1,2… per id, so a same-label reissue never
   collapses the prior one). Read only by the history panel — never by
   daySnapIn/dayVersions/nextSeq/issuedIdSet — so same-label reissue falls out of
   the existing resolvers. `correcting[di]` = a verId flag set by sched.unpublish
   that lets publishALDay/the button reissue the SAME label even on an EMPTY delta
   (a pure round-trip correction), cleared on reissue (§6.1 GU5-001). */
/* Reset ALL of SCHED in place. Every field is keyed by day INDEX (0..6), so
   loading a different week without this would let one week's approvals, pending
   edits, AL colouring and per-day drafts bleed onto the next week's identical
   indices. In-place (not reassign) to match histApply's style and keep any held
   reference valid. The ONE seam a future per-week publish store would hook into
   (state/store.ts:loadWeek calls it). */
export function resetSched(){
  SCHED.al=0; SCHED.pending={}; SCHED.changes={}; SCHED.added={};
  SCHED.als=[]; SCHED.dayOK={}; SCHED.sign={}; SCHED.signBind={}; SCHED.orig={};
  SCHED.cur={}; SCHED.drafts={}; SCHED.curDraft={};
  SCHED.retired={}; SCHED.correcting={};   // [GLOBAL-UNDO] §6.1 — per-week, index-keyed like the rest
  SCHED.ridV=RID_BOOK_VERSION;   // a fresh book is modern — never re-migrated
  SCHED.amV=AMBOOK_VERSION;      // and carries the Phase-2 amendment-record format
}
/* ---- Phase 2: legacy-format isolation — the ONE shared classifier (P2-05) ----
   A book PERSISTED by a PRE-Phase-2 build carries the old shape (cur:'orig'|n,
   als:[{n,keys,…}]) and NO amV stamp. The new verId resolvers already return
   null for it (so publication is naturally suppressed and the OIL wire falls back
   to the raw stashed days — credits stand, never deleted), and it round-trips
   byte-for-byte because SCHED holds it verbatim and persistAll re-serializes it
   as-is. This classifier makes that isolation EXPLICIT so no NEW edit is accepted
   onto data the engine cannot safely re-key: an unsupported week is READ-ONLY.
   Full migration to the new shape is Phase 5. */
/* every published record's identity BELONGS to the outer week key: its verId's
   ISO date must be that day in `weekKey`. A book self-consistent internally but
   filed under the WRONG week (P2-REREVIEW-04) fails this — its resolvers reject
   the foreign dates, so it must be quarantined + byte-preserved, not left
   editable and silently re-saved. Only a DEFINITE mismatch (a valid verId whose
   iso is wrong) fails; a malformed/absent id is left to the resolver. */
function recordsBelongToWeek(sc:any,weekKey:any):boolean{
  const orig=sc.orig||{};
  for(const di of Object.keys(orig)){const o=orig[di];
    if(o&&o.id&&isValidVerId(o.id)&&parseVerId(o.id).iso!==dayIso(weekKey,+di))return false;}
  for(const a of (sc.als||[])){
    if(a&&a.id&&isValidVerId(a.id)&&parseVerId(a.id).iso!==dayIso(weekKey,+a.di))return false;}
  return true;
}
export function amFormatOf(sc:any,weekKey?:any){
  if(!sc)return 'current';
  const has=(o:any)=>!!o&&Object.keys(o).length>0;
  const hasContent=(sc.als&&sc.als.length)||has(sc.orig)||has(sc.cur);
  if(sc.amV===AMBOOK_VERSION){
    /* a STAMPED current-format book is 'current' — UNLESS it carries publication
       content whose identity does not belong to the week it is filed under (a
       wrong-week book, P2-REREVIEW-04). weekKey is optional: an identity-only
       classification (no key threaded) keeps the old "stamped ⇒ current" reading. */
    if(weekKey!=null&&hasContent&&!recordsBelongToWeek(sc,weekKey))return 'unsupported';
    return 'current';
  }
  /* no stamp → unsupported ONLY if it actually carries publication content; an
     empty book has nothing to misread and is a fresh book (treated as current). */
  return hasContent?'unsupported':'current';
}
/* the LIVE loaded week is protected (read-only) when its book is unsupported —
   checked against CURWEEK so a wrong-week book is caught too (P2-REREVIEW-04) —
   OR when the week is byte-PRESERVED (P2-REV2-01): a DAMAGED saved week (a stash
   that would not parse, or parsed without a days array) loads the seed as a
   placeholder VIEW, so amFormatOf(SCHED) reads that seed as 'current' — but its
   original bytes are retained in the preserved registry and must never be
   overwritten or edited. isPreservedWeek is set for BOTH the unsupported and the
   unreadable case (state/store.ts applyWeekModel), so this one term makes the
   loaded damaged week read-only just like an unsupported one. */
export function protectedWeek(){return amFormatOf(SCHED,CURWEEK)==='unsupported'||isPreservedWeek(CURWEEK);}
/* WHAT A LOCKED WEEK SAYS — ONE SOURCE FOR ITS SEVEN DOORS (owner D837, 14 Oct 26 — the passing note N7 and its twin).
   The sentence stood as a typed copy at each door (state/store.ts once, ui/inputedit.tsx four times, twice below), so a
   rewording could reach six of them and leave the seventh saying the old words. "Edited" is the week's — an input or a
   row that cannot be changed; "amended here" is the day's — a publish refused. The words of record, with what changed
   and why ("of the app": "an older version" was read as an older version of the SCHEDULE — the Original, AL1; "so": the
   week is locked BECAUSE its saved format is an older version's): docs/superpowers/briefs/2026-10-13-wording-recheck.md.
   Pinned at every door by engine/lockednote.test.ts.
   SINCE D1785 (8 Nov 26 — "All as recommended", the pictures round's question 6) a week whose saved copy cannot be read
   says so — the older-version words were not what happened there — and every refusal of one change opens with
   "Blocked:" and ends "Nothing was saved." in the grey note (D1667–D1669, the toast's 'blocked' face): the week's
   sentence the later D1667 form of D837's reason. Why a week is read-only: engine/quarantine.ts weekLockReason. */
export const unreadableWeekWhy=(week?:string)=>`${week?`the saved copy of the week of ${week}`:'this week’s saved copy'} could not be read, so it can’t be edited`;
export const WEEK_REPORT='Report it with “Report a problem” on the Help page.';
export const UNREADABLE_WEEK_NOTE=`Blocked: ${unreadableWeekWhy()}. Nothing was saved. ${WEEK_REPORT}`;
export const LOCKED_WEEK_NOTE='Blocked: this week was published by an older version of the app, so it can’t be edited. Nothing was saved.';
/* the words every door says, in the grey note: the unreadable ones whenever ANY week is unreadable — a refusal only comes
   from a read-only week, and the one case it can misname (an unreadable week elsewhere, the change touching only an
   older-format one) needs an older-format week, which only data already stored can hold (D56; quarantine.ts) */
export const lockedWeekNote=()=>anyUnreadableWeek()?UNREADABLE_WEEK_NOTE:LOCKED_WEEK_NOTE;
/* the publish refusal acts on the LOADED day, so it reads the loaded week alone: unreadable → the unreadable refusal; an
   older book → its own words, as before */
export const lockedDayNote=(dow:any)=>weekLockReason(CURWEEK)==='unreadable'?UNREADABLE_WEEK_NOTE:`${dow||'This day'} is locked. It was published by an older version of the app, so it can’t be amended here.`;
/* …said in the grey note when the week will not read (D1785 with D1668); an older book's refusal keeps its look */
const refuseLockedDay=(dow:any)=>weekLockReason(CURWEEK)==='unreadable'?toast(lockedDayNote(dow),'blocked'):toast(lockedDayNote(dow));
/* Phase 2 (P2-IMPL-04): a PRE-Phase-2 book saved EMPTY (a parked draft with no
   publication content) classifies as 'current' and stays editable — but it has no
   amV stamp, so the instant it gains content (its first approve/AL) it would
   re-classify as 'unsupported' and go read-only. Stamp the format version at the
   publish path so a validated, currently-supported book stays supported once it
   holds content. A content-bearing legacy/unknown book is already 'unsupported'
   here, so the guard leaves it unstamped — the quarantine holds. */
function stampAmFormat(){if(amFormatOf(SCHED)==='current')SCHED.amV=AMBOOK_VERSION;}
export function dayApproved(di:any){return !!SCHED.dayOK[di];}
export function approvedDays(){return DAYS.map((_:any,i:any)=>i).filter(dayApproved);}
export function dowShort(di:any){return String((DAYS[di]||{}).dow||('day '+di)).slice(0,3);}
export function daysLabel(list:any){return list.length?list.map(dowShort).join(', '):'—';}
/* An AL is a document that went out — now a SINGLE day, so its "days" is just
   [di]. What was ISSUED is frozen on the record (the `diff` and the `snap`) and
   never recalculated; the live keys still drive the marks on screen. */
export function alDays(rec:any){ if(!rec)return []; return rec.di!=null?[+rec.di]:[]; }
/* the item count is frozen on the record at issue (§3 — never from a live key list a later
   delete could shrink). Since D109 (25 Sep 26) it is counted in the same unit "N pending" was
   (`units`, stored by alIssue — a man moved is one item, not two cells); a record issued before
   that falls back to its diff's length. */
export function alCount(rec:any){return !rec?0:rec.units!=null?+rec.units:rec.diff?rec.diff.length:0;}
/* the per-day sequence numbers this day has issued, ascending (1 = AL1 …). */
export function dayALs(di:any){di=+di;return SCHED.als.filter((a:any)=>+a.di===di).map((a:any)=>+a.seq).sort((a:any,b:any)=>a-b);}
/* per-kind counts off a frozen canonical diff — for the AL history and the
   pending summary (kinds: add | delete | change | move | input). */
export function diffCounts(diff:any){const d=diff||[];const by=(k:any)=>d.filter((e:any)=>e.kind===k).length;
  return {total:d.length,add:by('add'),del:by('delete'),chg:by('change')+by('hide'),mov:by('move'),inp:by('input'),oil:by('oil'),warn:by('warn'),hide:by('hide')};}
/* the verId a day is currently showing. The stamped cur[di] counts only while
   its snapshot still resolves; otherwise fall back to the NEWEST surviving issue
   for this day by per-day SEQ, then the Original, then null (never published).
   This derivation IS the orphan guard: a stale SCHED.cur entry after an undo
   past the issue is inert, no cleanup pass exists.
   PARAMETERIZED 29 Aug 26 (one body, two callers — the forward-trace precedent):
   the *In forms take any SCHED-shaped object {cur,als,orig,drafts}, which is how
   the Leave War OIL wire reads publish state out of a STASHED week's snapshot
   (state/store.ts weekStashSnap carries these under schedFields' short keys)
   without loading that week; the bare forms are the live-SCHED wrappers every
   existing caller keeps using. The optional `weekKey` is the trusted week
   identity threaded into the identity/week validation (§1) — CURWEEK on the
   live path, the stash's own key on the OIL stash path. */
export function dayCurVerIn(sc:any,di:any,weekKey?:any){di=+di;
  const v=((sc&&sc.cur)||{})[di];
  if(v!=null&&daySnapIn(sc,di,v,weekKey))return v;
  /* fall back to the NEWEST surviving issue for this day, by per-day SEQ (each
     record is single-day now, so `a.di===di` picks this day's versions). Every
     candidate is re-validated through daySnapIn, so the identity + week-key
     checks (§1, P2-R2-05/P2-R3-03) guard the fallback too. */
  /* iterate this day's issued records by DESCENDING seq and return the HIGHEST
     that VALIDATES through daySnapIn — a higher-seq record filed under the wrong
     week / an inconsistent identity is skipped in favour of a valid lower AL, not
     abandoned to the Original (P2-IMPL-12). */
  const cands=((sc&&sc.als)||[]).filter((a:any)=>a&&+a.di===di&&a.snap&&a.snap.d).sort((a:any,b:any)=>+b.seq-+a.seq);
  for(const a of cands){ if(daySnapIn(sc,di,a.id,weekKey))return a.id; }
  const o=((sc&&sc.orig)||{})[di];
  return (o&&o.id&&daySnapIn(sc,di,o.id,weekKey))?o.id:null;}
export function dayCurVer(di:any){return dayCurVerIn(SCHED,di,CURWEEK);}
export function dayPendCount(di:any){return Object.keys(SCHED.pending).filter((k:any)=>keyDay(k)===di).length;}
/* THE ONE COUNT a person reads as a day's unpublished changes (register AM23, [HUMAN-RETEST]
   the amendment system, 24 Sep 26). On a PUBLISHED day it is the canonical delta against the
   issued version — the same authority as publish eligibility — never the raw pending marks: a
   change with no cell (what the day earns, an input filing) raises no mark, and a filing round
   trip can leave an inert one behind, so a raw count read "nothing unpublished" beside a
   "Publish AL1" button, or an edit that is not there. On a never-published day the draft marks
   ARE the count. The day head, the ⓘ day panel and the plan-switch message all read this. */
export function dayShownPendCount(di:any){di=+di;return dayApproved(di)?dayPendingItems(di).length:dayPendCount(di);}
/* THE ONE COUNTING BODY (owner, D109, 25 Sep 26 — "A move counts as one"). The same comparison
   publication uses (the live day against the CURRENT issued version: the canonical diff, the
   input-filing axis, the OIL axis — dayDeltaIn below), counted in the unit a person counts in:
   a man or a placeholder taken off one place and put on another of the same day is ONE item,
   where the record holds two cells (canonical.ts canonicalUnits). EVERY count reads this — the
   day head's "N pending", the ⓘ panel, the plan-switch message, the sign-off line's "N changes
   to publish", the Amendments panel, the publish message, the stored AL's item count, the load's
   "Discard N edits" (content only) and the pending list itself, whose rows ARE these items — so
   no two of them can disagree. It is empty exactly when dayDelta is (canonicalUnits' invariant),
   so eligibility (dayHasChanges) and the count can never read "0 pending" beside a Publish button.
   What goes out — the stored diff — and the marks on screen are unchanged (D109). */
/* `inp`: a request's filing that belongs to this row's add / delete — the one act of taking a request off (or putting
   it on) the programme (owner, D114, 25 Sep 26: "6 yes"). The record keeps both entries; the person counts one. */
/* `val`: an input's details changed since the day was issued — its own item, or folded into its filing's (D178); `rows`:
   the units of the request row that edit re-landed, folded into it; `was` / `now`: the two records the details entry
   compares — the frozen copy and the live one, which may be ANOTHER record of the same man's (a medical takeover's tail,
   inputs.ts frozenInputMatch step 4, Fable's code read F2), so the words read one edit */
/* `people`: AN INPUT OF SEVERAL NAMES ITS PEOPLE ON ITS ONE LINE (owner D736 — set in dayPendingItemsIn, below, from the
   live record's list, else the copy the issued version froze: engine/inputs.ts idsOf) — for the one line's words
   ("Range safety brief · 4 people"), its names and its tap. (The older `mates` — other items of "the same entry" — went
   with engine/entryfold.ts foldEntries, which set it: since the one-rule build, 12 Oct 26, D756, an input is one
   record and there are none; the field and its three readers were removed on 13 Oct 26.) The record keeps every entry (D109). */
export type PendItem = PendUnit & { axis: 'content'|'filing'|'input'|'oil'|'warn'|'hide', inp?: DeltaEntry, val?: DeltaEntry, rows?: PendUnit[], oilFold?: boolean, was?: any, now?: any, people?: string[],
  /* `pp`: ONE PERSON put in (`on`) or taken out (`off`) of an input — its own item (the people step, below; D736);
     `pplApart`: an input's own item whose people are counted apart, beside it — its words then say nothing of them */
  pp?: { p: string, role: 'on'|'off'|'move', from?: any }, pplApart?: boolean,
  /* only with the switch on (unitswitch.ts). `unit`: the unit the line is (units.ts), where the count is made of units.
     `own`: the live record of a person's own part of an input (D4540), where the line is that. `face`: the one printed
     thing of the day the line is about (faceparts.ts — D4205); none where nothing names what differs */
  unit?: Unit, own?: any, face?: FacePart,
  /* what the day earns: the scheduler's OIL decisions that differ from the day that went out (oilev.ts oilDecisionsMoved), and whether they are all there
     is to the line: with those it went out with put back, it would not be here */
  decided?: { keys: string[], alone: boolean } };
/* WHICH BODY COUNTS ([DRAFT-COUNT-HANDOVER] step 2): the one place that reads the switch (unitswitch.ts). ON, as every
   build ships, both count through units.ts (penditems.ts); OFF, for tests alone, both are the bodies of before, kept whole. Every reader of
   a count comes through here and none asks which one answered. */
type LoadEdits={di:number,after:any,put:any[],filOf:(p:any)=>any,relands:(id:any)=>boolean};
const counting=()=>unitsV2()?{items:dayPendingItemsByUnit,load:loadEditsByUnit}:{items:dayPendingItemsBefore,load:loadEditsBefore};
export function dayPendingItemsIn(sc:any,di:any,weekKey?:any):PendItem[]{return counting().items(sc,di,weekKey);}
/* Only a holder that actually has a placeholder supplies evidence
   that a whole crowd came or went. Keep empty crowds in the map. */
function crowdHours(d:any,records:any):Map<string,[number,number]>{
  const out=new Map<string,[number,number]>();
  dayOilWork(d,{expandAll:(w,k)=>{if(k)out.set(k,w);return [];}});
  openEndRows(d).forEach(r=>{
    if(r.puck&&!out.has(r.item))out.set(r.item,[r.st,r.st+r.len]);});
  for(const id of Object.keys(records||{})){
    const r=records[id];
    if(!r||!placeholderOf(r)||r.acc==='r'||inputSilent(r))continue;
    const w=inpWin(r);
    if(w&&w[1]>w[0])out.set('i:'+id,[w[0],w[1]]);}
  return out;}
/* A move needs its own comparison even when ALL remains at one
   end. The same holder can therefore belong to two comparisons.
   Re-filing the same input merely changes its address. */
function crowdPairs(items:PendItem[],base:any,live:any,old:any,now:any,
                    changes:Map<string,InputChange>,same:InputMatch['same']){
  const gone=new Set(Object.keys(old)), added=new Set(Object.keys(now));
  const pairs:{a:string,b:string,moved:boolean}[]=[];
  const pair=(a:string,b:string,moved=false)=>{
    if(!moved&&(!gone.has(a)||!added.has(b)))return;
    pairs.push({a,b,moved});
    gone.delete(a);
    added.delete(b);};
  Object.keys(old).forEach(k=>pair(k,k));
  same.forEach(([a,b])=>pair('i:'+a,'i:'+b));
  changes.forEach(c=>{
    if(c.was&&c.now?.iid)pair('i:'+c.id,'i:'+String(c.now.iid));});

  /* A box marked was still has its issued position. */
  const key=(a:string,d:any,to:boolean)=>{
    if(a.startsWith('iu:')){
      const id=a.slice(3,a.lastIndexOf('~')), c=changes.get(id);
      return 'i:'+(to&&c?.now?.iid?String(c.now.iid):id);}
    const [kind,path]=a.split(':'), p=(path||'').split('.');
    const r=kind==='g'?d.ground?.[+p[1]]:
      kind==='a'?d.allhands?.[+p[1]]:
      kind==='d'?d.dutywaves?.[+p[1]]?.rows?.[+p[2]]:
      kind==='s'?d.sims?.[p[1]]?.[+p[2]]:null;
    return r?.src&&!r.kept?'i:'+r.src:r?.rid?'r:'+r.rid:'';};

  for(const it of items){
    const u=it.unit;
    if(u?.kind!=='move')continue;
    for(const from of u.boxes){
      if(!from.from||!isSpecial(from.from))continue;
      const [to,another]=u.boxes.filter(box=>box.to===from.from);
      if(!to||another)return null;
      const a=key(from.addr,from.was?base:live,false);
      const b=key(to.addr,live,true);
      if(!a||!b)return null;
      if(a!==b)pair(a,b,true);}}
  return {pairs,gone,added};}
/* D44, D45, D114. Keep the source of each commitment. A person
   named beside the placeholder is on that item itself. A landed
   request and its record have the same source. A kept row stands
   on its own. Use the availability readers for the programme,
   including their distinction between busy and engaged. */
function crowdSide(d:any,records:any,rv:any){
  type Span={key:string,w:number[]};
  const spans=new Map<string,Span[]>(), tasks=new Map<string,Set<string>>();
  const names=new Map<string,Set<string>>();
  const add=(p:string,key:string,w:number[])=>{
    const list=spans.get(p)??[];
    list.push({key,w}); spans.set(p,list);};
  const task=(p:string,key:string)=>{
    const keys=tasks.get(p)??new Set<string>();
    keys.add(key);tasks.set(p,keys);};
  const row=(r:any,part:any)=>{
    const key=r.src&&!r.kept?'i:'+String(r.src):'r:'+String(r.rid||'');
    for(const id of dayEngaged(part)){
      const p=String(id);
      task(p,key);
      if(key.startsWith('r:')){
        const set=names.get(key)??new Set<string>();
        set.add(p);names.set(key,set);}
      for(const w of personBusy(part,p))add(p,key,w);}};
  const flights={waves:d.waves||[]};
  const flying=new Map<string,number[][]>();
  withRuleVals(rv,()=>{
    for(const id of dayEngaged(flights))task(String(id),'flight');
    for(const r of d.ground||[])row(r,{ground:[r]});
    for(const r of d.allhands||[])row(r,{allhands:[r]});
    for(const dw of d.dutywaves||[])
      for(const r of dw.rows||[])row(r,{dutywaves:[{...dw,rows:[r]}]});
    for(const kind of ['amt','oft'])
      for(const r of d.sims?.[kind]||[])row(r,{sims:{[kind]:[r]}});});

  /* The issued records are the day's freeze. */
  for(const id of Object.keys(records||{})){
    const r=records[id];
    if(!r||r.acc==='r'||inputSilent(r))continue;
    const key='i:'+id;
    const named=new Set<string>(namedOf(r).map((e:any)=>String(e.p)));
    names.set(key,named);
    if(!((isAway(r)&&!canWork(r.type))||isPersonal(r.type)||goesOnProg(r)))continue;
    const w=inpWin(r);
    if(w)for(const p of named)add(p,key,w);}

  const at=(p:string,k:string,w:number[])=>{
    const hits=(v:number[])=>v[0]<w[1]&&w[0]<v[1];
    let legs=flying.get(p);
    if(!legs){
      legs=withRuleVals(rv,()=>personBusy(flights,p));
      flying.set(p,legs);}
    let job=legs.some(hits);
    const inputs=new Set<string>();
    for(const s of spans.get(p)||[]){
      if(s.key===k||!hits(s.w))continue;
      if(s.key.startsWith('i:'))inputs.add(s.key.slice(2));
      else job=true;}
    return {job,named:!!names.get(k)?.has(p),inputs};};
  return {at,tasks};}
/* null keeps the separate crowd line. Otherwise the set names
   inputs whose own lines carry the difference. An empty set
   means a change on the programme itself carries it. */
function crowdOwners(snap:any,live:any,ev:ReturnType<typeof oilEvidence>,items:PendItem[],
                     changes:Map<string,InputChange>,same:InputMatch['same']){
  const base=snap.d, old=base.oilev.sent, now=ev.sent, iso=ev.iso;
  if(!iso||!snap.inp||!old||!now)return null;
  const links=crowdPairs(items,base,live,old,now,changes,same);
  if(!links)return null;

  /* A move with different people always has its own line.
     Keep only changed crowds for the remaining checks. */
  const changed:{a:string,b:string,x:Set<string>,people:string[]}[]=[];
  for(const {a,b,moved} of links.pairs){
    const left=old[a], right=now[b];
    if(!Array.isArray(left)||!Array.isArray(right))return null;
    const x=new Set<string>(left.map(String));
    const y=new Set<string>(right.map(String));
    const people=[...[...x].filter(p=>!y.has(p)),...[...y].filter(p=>!x.has(p))];
    if(!people.length)continue;
    if(moved)return null;
    changed.push({a,b,x,people});}

  const owners=new Set<string>();
  if(!changed.length&&!links.gone.size&&!links.added.size)return owners;

  const records:any=Object.create(null), ord=+iso.replace(/-/g,'');
  for(const r of inputsFor(UNIT,iso)){
    if(!r?.iid)continue;
    const a=dateOrd(r.date,r.yr);
    if(a==null)continue;
    const b=r.endDate?dateOrd(r.endDate,r.yr)??a:a;
    if(a<=ord&&ord<=b)records[String(r.iid)]=r;}

  const wasHours=crowdHours(base,snap.inp);
  const nowHours=crowdHours(live,records);
  for(const {a,b} of changed){
    const wa=wasHours.get(a), wb=nowHours.get(b);
    if(!wa||!wb||wa[0]!==wb[0]||wa[1]!==wb[1])return null;}

  const byId=new Map<string,InputChange>();
  changes.forEach(c=>{
    byId.set(c.id,c);
    for(const r of [c.now,...(c.cut||[])])
      if(r?.iid)byId.set(String(r.iid),c);});
  const record=(k:string)=>k.startsWith('i:')?byId.get(k.slice(2)):undefined;
  const carry=(c:InputChange,p?:string,id?:string)=>{
    const own=p&&(c.cut||[]).find(r=>r&&r.acc!=='r'&&
      namedOf(r).some((e:any)=>String(e.p)===p));
    if(own?.iid)owners.add(String(own.iid));
    if(id)owners.add(id);
    owners.add(c.id);};

  /* A whole crowd comes or goes with its own holder. */
  const whole=(k:string,here:typeof wasHours,there:typeof wasHours)=>{
    if(!here.has(k)||there.has(k))return false;
    if(k.startsWith('r:'))return true;
    const c=record(k);
    if(!c)return false;
    carry(c);return true;};
  for(const k of links.gone)
    if(!whole(k,wasHours,nowHours))return null;
  for(const k of links.added)
    if(!whole(k,nowHours,wasHours))return null;
  if(!changed.length)return owners;

  /* Only unchanged places and hours reach this point. */
  const before=crowdSide(base,snap.inp,snap.rv);
  const after=crowdSide(live,records,null);
  const roster=Array.isArray(snap.ros)?new Set<string>(snap.ros):null;
  /* Someone a posting took out of the squadron, or brought to it, is
     no input's doing: as with one archived (D4620, D2243). */
  const crew=new Set<string>(crewOf(UNIT,iso));

  /* Compare a shared input and its cut-out parts as one source. */
  const inputCause=(out:Set<string>,inside:Set<string>,p:string)=>{
    const kept=new Set<InputChange>();
    for(const id of inside){
      const c=byId.get(id);
      if(c)kept.add(c);}
    for(const id of out){
      const c=byId.get(id);
      if(c&&!kept.has(c)){carry(c,p,id);return true;}}
    return false;};

  /* A SANS person's first or last task can be at another hour. */
  const engagedByInput=(keys:Set<string>,p:string)=>{
    if(!keys.size)return false;
    for(const k of keys)if(!record(k))return false;
    for(const k of keys){
      const c=record(k);
      if(c)carry(c,p,k.slice(2));}
    return true;};

  for(const {a,b,x,people} of changed){
    const w=wasHours.get(a);
    if(!w)return null;
    const holder=record(b)||record(a);
    for(const p of people){
      const lost=x.has(p);
      const aa=before.at(p,a,w), bb=after.at(p,b,w);
      const out=lost?bb:aa, inside=lost?aa:bb;
      if(out.job&&!inside.job)return null;

      const person=PEOPLE[p], kept=snap.pa?.[p];
      if(!person)return null;
      const san=sansOnP(person,iso), wasSan=kept?.san??san;
      const earlier=before.tasks.get(p)??new Set<string>();
      const later=after.tasks.get(p)??new Set<string>();
      if(lost&&(person.pers||(roster?.has(p)&&!crew.has(p))||
          (person.deleted&&iso>=String(person.deletedFrom||''))||
          (person.archived&&person.archivedOn&&iso>=String(person.archivedOn))))return null;
      if(!lost&&(kept?.pers||(roster&&!roster.has(p)&&crew.has(p)&&!person.archived)))return null;
      if(lost?san&&!later.size:wasSan&&!earlier.size){
        if(san!==wasSan||!engagedByInput(lost?earlier:later,p))return null;
        continue;}

      if(out.named&&!inside.named){
        if(holder)carry(holder,p);
        continue;}
      if(!inputCause(out.inputs,inside.inputs,p))return null;}}
  return owners;}
/* ON: the day's content and its changed inputs in the units of the owner's rulings (penditems.ts — D4165, D4166, D4308,
   D114), then the OIL line, the Logic-values line, what the day prints (dayFaceItems) and each hidden warning, one each. */
function dayPendingItemsByUnit(sc:any,di:any,weekKey?:any):PendItem[]{di=+di;
  if(!((sc&&sc.dayOK)||{})[di])return [];
  const ver=dayCurVerIn(sc,di,weekKey), snap=ver!=null?daySnapIn(sc,di,ver,weekKey):null;
  if(!snap||!snap.d)return [];
  const ax=inputAxesByPart(di,snap), idOf=(e:any)=>String(e.addr||'').split('.').slice(1).join('.');
  const changes=new Map<string,InputChange>();
  ax.val.forEach((val:any)=>{
    const id=idOf(val), x:any=ax.changed.find((c:any)=>c.id===id);
    changes.set(id,{id,val,was:x.was,now:x.now,cut:x.cut});});
  ax.fil.forEach((fil:any)=>{
    const id=idOf(fil), c=changes.get(id);
    if(c){c.fil=fil;return;}
    const r:any=(INPUTS as any[]).find((x:any)=>x&&String(x.iid||'')===id)||(snap.inp||{})[id]||{};
    changes.set(id,{id,fil,was:{...r,acc:fil.from||''},now:{...r,acc:fil.to||''}});});
  const live=DAYS[di], items=pendItemsOf(snap.d,live,di,[...changes.values()]);
  const one=(kind:'oil'|'warn'|'hide',entry:DeltaEntry,jump:string[]=[]):PendItem=>({
    kind,addr:'',jump,keys:[],entry,axis:kind,
    unit:{item:entry.addr,aspect:kind==='warn'?'print':kind,boxes:[],jump,keys:[]}});
  const ev=oilEvidence(di), oilAll=oilDelta(di,snap.d,ev);
  const byAnother=new Set<string>(ax.changed.flatMap((c:any)=>
    [...(c.cut||[]),...(c.now?[c.now]:[])].map((r:any)=>String(inpId(r)))));
  /* the OIL line of a day, or the line of an input it folds into (`day`: the live one, and the live one with other decisions on it) */
  const oilLine=(day:any,ev:ReturnType<typeof oilEvidence>,oil:DeltaEntry[]):{oil:DeltaEntry[],into?:PendItem,crowd?:boolean}=>{
    if(!oil.length)return {oil};
    const w=snap.d.oilev, mem=!!(w&&(w.mem||w.earns));
    const tail=(s='')=>s.slice(s.lastIndexOf('|')+1);
    const crowd=mem&&tail(oil[0].from)!==tail(oil[0].to);
    const moved=oilMovedInputsOnly(ev,day,w,snap.d,false);
    const claimsOK=!!moved||(crowd&&oilEvidenceKey(ev,day,false)===oilEvidenceKey(w,snap.d,false));
    const owners=!claimsOK?null:!crowd?new Set<string>():
      w.sent?crowdOwners(snap,day,ev,items,changes,ax.same):null;
    const ids=moved?.iids||[];
    /* D114. Taking a request off or putting it back carries its
       own claim even on a day without a single placeholder.
       A claim with no corresponding input change stays separate. */
    const fold=owners!==null&&items.length>0&&ids.every(id=>{
      const c=changes.get(id);
      return !!c?.val||byAnother.has(id)||!!(c?.fil&&
        (owners.has(id)||c.fil.from==='r'||c.fil.to==='r'));});
    const by=[...(owners||[]),...ids];
    const lineOf=(idOfItem:(u:any)=>any)=>
      by.map(id=>items.find(u=>idOfItem(u)===id)).find(Boolean);
    const into=fold?(lineOf(u=>u.own?.iid&&String(u.own.iid))||
      lineOf(inputIdOf)||lineOf(u=>u.pp?.from?.iid&&String(u.pp.from.iid))||
      lineOf(u=>u.now?.iid&&String(u.now.iid))):undefined;
    return into?{oil:[],into,crowd}:{oil:!fold||by.length?oil:[],crowd};};
  const dayOnly=(l:DeltaEntry[])=>l.filter(e=>!e.addr.startsWith('oilrv:'));
  const earns=oilLine(live,ev,dayOnly(oilAll));
  if(earns.into)earns.into.oilFold=true;
  if(earns.oil.length){
    /* WHOSE IT IS ([OIL-DECISION-NAME], D4780): only where the decisions alone keep the line there. Asked of the day with the decisions it went out with
       put back, by the very same body, so the line and its name cannot be told apart. What an input's own line then says is no other cause; but who stands
       behind a placeholder is, for this line says who came and went */
    const keys=oilDecisionsMoved(ev,snap.d.oilev);
    const back=keys.length?{...live,oild:snap.d.oilev?.d}:null, evBack=back&&oilEvidence(di,back);
    const left=back&&evBack?oilLine(back,evBack,dayOnly(oilDelta(di,snap.d,evBack,back))):null;
    const decided=left?{keys,alone:!left.oil.length&&!left.crowd}:undefined;
    earns.oil.forEach(e=>items.push({...one('oil',e),...(decided&&{decided})}));}
  oilAll.forEach(e=>{if(e.addr.startsWith('oilrv:'))items.push(one('oil',e));});
  if(sc===SCHED){
    const hides=hidePending(di);
    warnDelta(di).forEach((e:any)=>items.push(...dayFaceItems(di,snap,one('warn',e),!items.length&&!hides.length)));
    hides.forEach((x:any)=>items.push(one('hide',x.entry,[`warnline:${x.k}`])));}
  return items;}
/* ON: THE ONE STORED ENTRY OF WHAT THE DAY PRINTS (warnDelta), OPENED (D4205, D4208): a person whose printed marks differ, the
   brief setting, each warning kept with the issue: one item each (faceparts.ts). The entry itself is not touched: the four
   signatures bind to it. `entry`: the item it is as a whole. `alone`: nothing else waits on the day. A setting that moves no
   brief this day prints any more (every flight it moved has a typed one now, or is off) is no change of its own (D4205), and is
   said only where the day would otherwise read 0. Where nothing names what differs (rings alone) the whole entry is the item. */
function dayFaceItems(di:number,snap:any,entry:PendItem,alone:boolean):PendItem[]{
  const kept=(w:any)=>{const names=w.cs||warnCallsigns(w); return (((w.byDay&&w.byDay.warns)||[]) as any[]).map((x:any)=>({warn:x,key:warnKeyOf(x,names)}));};
  const cmpRv=!!snap.rv&&faceRuleValsCompared(snap.d);
  const all=faceParts({di,issued:snap.d,live:DAYS[di],was:kept(snap.w),now:kept(HOOKS.warnNow!(di)),
    pa:snap.pa||null,paNow:snap.pa?peopleAttrsNow(snap.pa,dayIso(CURWEEK,di),snap):null,
    lead:cmpRv?snap.rv.briefLead:null,leadNow:cmpRv?faceRuleVals(snap.d).briefLead:null});
  if(!all.length)return [entry];
  const moved=all.filter(p=>p.kind!=='brief'||p.flights.length>0);
  const name=(p:FacePart,i:number)=>p.kind==='person'?p.id:p.kind==='brief'?p.kind:'kept.'+i, aspect={person:'print',brief:'brief',kept:'kept'} as const;
  return (moved.length||!alone?moved:all).map((p,i)=>({...entry,face:p,unit:{...entry.unit!,item:entry.unit!.item+'.'+name(p,i),aspect:aspect[p.kind]}}));}
/* OFF: today's body, whole and as it was. */
function dayPendingItemsBefore(sc:any,di:any,weekKey?:any):PendItem[]{di=+di;
  if(!((sc&&sc.dayOK)||{})[di])return [];
  const ver=dayCurVerIn(sc,di,weekKey), snap=ver!=null?daySnapIn(sc,di,ver,weekKey):null;
  if(!snap||!snap.d)return [];
  const items:PendItem[]=canonicalUnits(snap.d,DAYS[di],di).map((u:any)=>({...u,axis:'content'}));
  /* A REQUEST'S ROW AND ITS FILING ARE ONE ACT (owner, D114, 25 Sep 26). ✕ on an accepted request's row removes the
     row AND reads the request "taken off"; accepting one onto the day adds the row AND reads it "on the programme". The
     filing pairs with the ground row whose src is that request — removed from the issued day while the request leaves
     'g', or added to the live day while it arrives at 'g' — so the pair is ONE item. A filing with no such row here (a
     request filed under Unavailable, one whose row stands on another day) stays its own item. */
  /* …AND AN INPUT'S FILING AND ITS DETAILS ARE ONE INPUT ([LEAVE-LATE-PUBLISHED], owner D178, 25 Sep 26 — every member
     input change after publishing is pending). One item per input: a leave filed under Unavailable since (its filing
     and its details both new) reads ONE; so does an accepted request edited after publishing, whose edit re-lands its
     row (the row's times, words or holder move with it — commitInputEdit), and whose window moves the day's OIL block
     when the day earns (folded below). `val` is the details entry; `rows` the re-landed row's own units. */
  const idOf=(e:any)=>String(e.addr||'').split('.').slice(1).join('.');
  const byId=new Map<string,{fil?:DeltaEntry,val?:DeltaEntry}>();
  const slot=(id:string)=>{let g=byId.get(id); if(!g){g={};byId.set(id,g);} return g;};
  const ax=inputAxes(di,snap);
  ax.fil.forEach((e:any)=>{slot(idOf(e)).fil=e;});
  ax.val.forEach((e:any)=>{slot(idOf(e)).val=e;});
  byId.forEach((g,id)=>{
    let item:any=null;
    if(g.fil){const pair=requestRowUnit(items,id,String(g.fil.from||''),String(g.fil.to||''),snap.d,DAYS[di]); if(pair){pair.inp=g.fil; item=pair;}}
    if(!item){item={kind:'input',addr:'',jump:[],keys:[],entry:(g.fil||g.val)!,axis:g.fil?'filing':'input'}; items.push(item);}
    /* an input of SEVERAL names its people on its one line (D736 — "one line, naming its people"): the live record's,
       else the copy the issued version froze */
    {const r0:any=(INPUTS as any[]).find((r:any)=>r&&String(r.iid||'')===id)||(snap.inp||{})[id]; if(r0&&idsOf(r0).length>1)item.people=idsOf(r0).map(String);}
    if(g.val){item.val=g.val;
      const ch=ax.changed.find((x:any)=>x.id===id); if(ch){item.was=ch.was; item.now=ch.now;}
      for(let i=items.length-1;i>=0;i--){const u:any=items[i];
        if(u===item||u.axis!=='content'||u.inp||u.val)continue;
        /* its re-landed row's own fields, and the ground programme's order when that row is all that moved in it (a
           request's new times re-sort it — the same edit) */
        if(unitRequestSrc(u,snap.d,DAYS[di])===id||(u.kind==='move'&&/^mov:\d+\.ground$/.test(String((u.entry&&u.entry.addr)||''))&&groundOrderMovedOnlyBy(snap.d,DAYS[di],id))){items.splice(i,1);(item.rows=item.rows||[]).push(u);
          /* …and its place on the schedule: the one line takes the view to the row (Fable's code read F4 — the folded
             line was drawn "still", with the row right there) */
          item.jump=(item.jump||[]).concat(u.jump||[]); item.keys=(item.keys||[]).concat(u.keys||[]);}}}});
  /* THE PEOPLE STEP ([ALL-AVAIL-AS-MEMBER] step 2 (e), 12 Oct 26 — owner D736: "a shared input filed, taken off the
     programme or re-timed is ONE change waiting, and one man taken off its row or added to it is ONE CHANGE EACH";
     D113: "a replacement in one seat is one pending change"; the plan
     docs/superpowers/plans/2026-10-11-one-rule-plan.md §4.8 — Fable F6 (b)). An input is one record with its people, so
     there is nothing to fold back to one: the unit is worked out from the PEOPLE THEMSELVES — the issued copy's list
     against the live one — on every published day the input covers, whether or not its row stands on that day.
       · an input filed, gone, re-dated off the day: ONE — its item, as ever (no two lists to compare);
       · a swap of its only person, nobody else: ONE — the item itself;
       · otherwise each person or placeholder put in or taken out is ONE EACH, and the input's own item stands beside
         them only where something else it says moved too (its time, its words, its filing).
     THIS STEP OWNS THE ROW'S PERSON UNITS: the name box and the places under it of the input's row are one list place
     (canonical.ts placeOf), and every unit there is consumed here — it rides the item, for the tap — so a person
     joining or leaving is never counted once from the lists and again from the row. */
  items.slice().forEach((item:any)=>{
    if(!item.val||!item.was||!item.now)return;
    const id=idOf(item.val);
    for(let i=items.length-1;i>=0;i--){const u:any=items[i];
      if(u===item||u.axis!=='content'||u.inp||u.val||(u.kind!=='people'&&u.kind!=='reseat'))continue;
      if(personUnitSrc(u,snap.d,DAYS[di])!==id)continue;
      items.splice(i,1);(item.rows=item.rows||[]).push(u);
      item.jump=(item.jump||[]).concat(u.jump||[]); item.keys=(item.keys||[]).concat(u.keys||[]);}
    const A=idsOf(item.was).map(String), B=idsOf(item.now).map(String);
    const off=A.filter((p:string)=>!B.includes(p)), on=B.filter((p:string)=>!A.includes(p));
    if(!off.length&&!on.length)return;
    if(A.length===1&&B.length===1){                                          // the only person replaced: ONE (D113)
      /* …AND THE SEAT THE MAN REPLACED WENT TO IS A CHANGE OF ITS OWN (the one-rule job's check, 12 Oct 26 — the Opus trial
         read, claim 7, reproduced red in state/inputcount.test.ts). A man dragged from a seat ELSEWHERE onto the only
         person's puck swaps with him (ui/reqdoor.ts rowPut): the newcomer is on the input, and the man replaced sits
         where the newcomer came from — a flying seat, a desk. Both men's units touch the input's row, so the loop above
         took both, and the day read 1: the input's line, and NOTHING for the jet whose crew had changed (the stored
         amendment held it; the list the scheduler reads before he signs did not). D113 is one replacement in ONE seat;
         this is two seats, each with a new man (D109 — one man moved is one). So the unit that puts the man replaced
         on a place that is NOT this input's row is given back, straight after the input's item, with its tap. */
      const onRow=(k:any)=>{const m=/^g:\d+\.(\d+)(?:\.x\d+)?$/.exec(String(k||'')); const r=m?((DAYS[di]||{}).ground||[])[+m[1]]:null; return !!(r&&!r.kept&&String(r.src||'')===id);};
      const back=((item.rows||[]) as any[]).filter((u:any)=>u.kind==='reseat'&&String(u.token||'')===off[0]&&!!u.to&&!onRow(u.to));
      if(back.length){
        item.rows=(item.rows as any[]).filter((u:any)=>!back.includes(u));
        const gone=new Set<string>(); back.forEach((u:any)=>[...(u.jump||[]),...(u.keys||[])].forEach((k:any)=>gone.add(String(k))));
        const kept=new Set<string>(); (item.rows as any[]).forEach((u:any)=>[...(u.jump||[]),...(u.keys||[])].forEach((k:any)=>kept.add(String(k))));
        const stay=(k:any)=>!gone.has(String(k))||kept.has(String(k));
        item.jump=(item.jump||[]).filter(stay); item.keys=(item.keys||[]).filter(stay);
        items.splice(items.indexOf(item)+1,0,...back);
      }
      return;
    }
    /* does it say anything else differently? — the two copies compared with their people set aside */
    const bare=(x:any)=>inpDetailKey({...x,person:'',people:[]});
    const other=bare(item.was)!==bare(item.now)||!!item.inp;
    const row=((DAYS[di]||{}).ground||[]).findIndex((g:any)=>g&&!g.kept&&String(g.src||'')===id);
    const at=(p:string)=>{ if(row<0)return item.jump||[]; const g=DAYS[di].ground[row];
      if(String(g.who||'')===p)return [`g:${di}.${row}`]; const n=(g.more||[]).map(String).indexOf(p);
      return n>=0?[`g:${di}.${row}.x${n}`]:[`g:${di}.${row}`,`gr:${di}.${row}.prog`]; };
    const units=off.map((p:string)=>({p,role:'off'})).concat(on.map((p:string)=>({p,role:'on'})));
    const made:PendItem[]=units.map((pp:any)=>({kind:'input' as const,addr:'',jump:at(pp.p),keys:[],entry:item.val,axis:'input' as const,val:item.val,was:item.was,now:item.now,pp}));
    item.pplApart=true;
    const ix=items.indexOf(item);
    if(other)items.splice(ix+1,0,...made); else items.splice(ix,1,...made);
  });
  /* …AND A MOVE BETWEEN TWO INPUTS IS ONE (owner D109, 25 Sep 26 — "a man (or a placeholder puck) taken off one place and
     put on another place of the SAME day pairs into one move"; found 12 Oct 26, when he asked whether two was consistent
     with the rest of the app). Dragged from one input's row to another's, he is taken out of the first and put in the
     second — two inputs changed, which the step above counts one each (D736) — and it is still one act. Where the SAME
     person or placeholder is out of exactly one input and into exactly one other on this day, the two units are one:
     the "in" unit stays, says where he came from (`pp.from`, for the line "Ranger: Training → Meeting"), and carries the
     other's tap. Anything else — out of one and a different man into another, out of two — stays one each. */
  { const pps=items.filter((u:any)=>u.pp&&u.axis==='input'&&!!u.val);
    const of=(p:any,role:string)=>pps.filter((u:any)=>u.pp.role===role&&String(u.pp.p)===String(p)&&items.indexOf(u)>=0);
    pps.filter((u:any)=>u.pp.role==='on').forEach((n:any)=>{
      const ins=of(n.pp.p,'on'), outs=of(n.pp.p,'off');
      if(ins.length!==1||outs.length!==1||idOf(outs[0].val)===idOf(n.val))return;
      const o:any=outs[0];
      n.pp={p:n.pp.p,role:'move',from:o.was||o.now};
      n.jump=(n.jump||[]).concat(o.jump||[]); n.keys=(n.keys||[]).concat(o.keys||[]);
      items.splice(items.indexOf(o),1);
    }); }
  /* the OIL line folds into the inputs that moved it, when they are all that moved it (oilev.ts oilMovedInputsOnly) */
  /* (the Logic-values entry — `oilrv:` — is never folded: it is nobody's input, and its own act; it is pushed below) */
  const oilAll=oilDelta(di,snap.d), oil=oilAll.filter((e:any)=>!String(e.addr).startsWith('oilrv:'));
  if(oil.length){const w=(snap.d||{}).oilev, mem=!!(w&&(w.mem||w.earns));
    const moved=oilMovedInputsOnly(oilEvidence(di),DAYS[di],w,snap.d,mem);
    /* (the named people of BOTH copies' lists — Fable F6 (a): read off one `person`, a man added to an input that also
       carries ALL AVAIL, who thereby leaves its crowd, read as a second change, "what this day earns") */
    const who=new Set<string>(); ax.changed.forEach((x:any)=>{for(const r of [x.was,x.now])if(r)namedOf(r).forEach((e:any)=>who.add(String(e.p)));});
    /* …AND THE CROWD BEHIND A PLACEHOLDER THAT LEFT WITH ITS REQUEST IS THAT REQUEST'S CHANGE (owner D745 — "an ALL AVAIL
       … puck on a shared input's row comes off with the man whose place it stood on"; Fable's read for him, 11 Oct 26;
       the plan 2026-10-10-group-input-one-row-plan.md §4.8). A puck on a request's row is addressed by its request
       (`i:<id>`); when that request leaves the day — its man taken out of a shared input, ✕ on a one-man request's
       row — the men behind the puck leave the day's membership with it. They are nobody's changed input, so the rule
       below read a SECOND change, "what this day earns", for the one act, on a weekday too. Membership that went
       from an item whose request's own filing or details moved, and has none left, is that request's.
       …AND SO IS THE CROWD THAT ARRIVES WITH ONE (step 3 of the one-rule build, 12 Oct 26 — owner D736: "one man taken
       off its row or added to it is ONE CHANGE EACH"; D755: ALL AVAIL on an input's row is one of the input's people;
       the plan 2026-10-11-one-rule-plan.md §4.8, T16). ALL AVAIL dropped on an input's row, or an input filed holding
       it, brings membership to an item that had none: the men behind it are nobody's changed input either, and the one
       act read TWO — the placeholder added, and "what this day earns" — on a weekday too. Membership that came to an
       item which had none, whose request's own filing or details moved, is that request's — the mirror of the above. */
    const wasSent:any=(w&&w.sent)||{}, nowSent:any=((oilEvidence(di)||{}) as any).sent||{};
    let via:string='';
    const crowdOK=!moved||!mem||[...new Set([...Object.keys(wasSent),...Object.keys(nowSent)])].every((k:any)=>{
      const x=new Set<string>((wasSent[k]||[]).map(String)), y=new Set<string>((nowSent[k]||[]).map(String));
      const ch=[...x].filter((p:any)=>!y.has(p)).concat([...y].filter((p:any)=>!x.has(p)));
      if(!ch.length)return true;
      if(String(k).indexOf('i:')===0&&(!y.size||!x.size)){const g=byId.get(String(k).slice(2)); if(g&&(g.val||g.fil)){via=via||String(k).slice(2);return true;}}
      return ch.every((p:any)=>who.has(String(p)));});
    const fold=!!moved&&moved.iids.every((id:string)=>{const g=byId.get(id); return !!(g&&(g.val||(via&&g.fil)));})&&crowdOK;
    if(!fold)oil.forEach((e:any)=>items.push({kind:'oil',addr:'',jump:[],keys:[],entry:e,axis:'oil'}));
    /* the record keeps the OIL entry; the line the admin reads says it moves with the input (D45: he SEES it) */
    else{const first:any=(via&&items.find((u:any)=>idOf(u.val||u.inp||{})===via))||items.find((u:any)=>!!u.val); if(first)first.oilFold=true;}}
  oilAll.forEach((e:any)=>{ if(String(e.addr).startsWith('oilrv:'))items.push({kind:'oil',addr:'',jump:[],keys:[],entry:e,axis:'oil'}); });
  /* …and the warnings the issued face froze, when today's judgement of the issued day differs (the live book only —
     a stashed week has no official pass of its own) */
  if(sc===SCHED)warnDelta(di).forEach((e:any)=>items.push({kind:'warn',addr:'',jump:[],keys:[],entry:e,axis:'warn'}));
  /* …and each warning hidden, or flagged again, since the version went out — ONE item each (hideDelta, D471). Wired here
     AND into dayDelta, as the warnings axis is: this list is the day's count, the To go out list and the amendment's
     item count; dayDelta is the publish button and the sign-offs — the two must never disagree (Fable F1, Astra 4). A
     tap goes to the warning's own line (its slot key), where it has one. */
  /* its tap goes to the WARNING'S OWN LINE in the day's list (`warnline:<the hide key>` — ui/interactions.ts jumpToChange
     reads the prefix): the line is the thing that changed, and a warning with no seat of its own (a long work day) has
     one too (the walk, 1 Oct 26 — carrying the warning's seat, such a line could not be tapped, and one with a seat
     lit the seat and left the list shut) */
  if(sc===SCHED)hidePending(di).forEach((x:any)=>items.push({kind:'hide',addr:'',jump:[`warnline:${x.k}`],keys:[],entry:x.entry,axis:'hide'}));
  /* (a shared input is counted from its own lists — the people step, above; the fold that put one-record-a-man back
     together, engine/entryfold.ts, is not asked any more) */
  return items;}
/* the request a content unit belongs to, when the unit is on a field an input's re-landing writes — its ground row's
   words, times, remarks or holder (restore.ts dayKeys: gr:di.ri.{prog,str,end,rmks}, g:di.ri) — '' otherwise. A removal
   reads the issued day's row, anything else the live day's. Extras (g:di.ri.xN) are a scheduler's own and never fold. */
/* is the ground programme's order the same on both sides once the rows landed from request `id` are left out? — then
   its "order changed" is that request's re-landing, not a reorder of anyone else's */
function groundOrderMovedOnlyBy(issuedD:any,liveD:any,id:string):boolean{
  const ids=(d:any)=>(((d&&d.ground)||[]) as any[]).filter((r:any)=>r&&String(r.src||'')!==id).map((r:any)=>r.rid||'');
  const a=ids(issuedD), b=ids(liveD), both=new Set(a.filter((x:any)=>b.includes(x)));
  return a.filter((x:any)=>both.has(x)).join('|')===b.filter((x:any)=>both.has(x)).join('|');}
/* …and the request a PERSON unit belongs to: a unit on the people of a row that came from an input — its name box or a
   place under it — resolved by its row (the unit's place, else its address). '' for a row nobody filed and a dead
   `kept` row, whose people are the row's own. */
function personUnitSrc(u:any,issuedD:any,liveD:any):string{
  const ks=[u&&u.place,u&&u.addr,u&&u.to,u&&u.from,...((u&&u.jump)||[])].map((k:any)=>String(k||''));
  for(const k of ks){const m=/^g:\d+\.(\d+)(?:\.x\d+)?$/.exec(k); if(!m)continue;
    const r=((liveD||{}).ground||[])[+m[1]]; if(r&&r.src&&!r.kept)return String(r.src);}
  const fi=String((u&&u.fromIssued)||''), m=/^g:\d+\.(\d+)(?:\.x\d+)?$/.exec(fi);
  if(m){const r=((issuedD||{}).ground||[])[+m[1]]; if(r&&r.src&&!r.kept)return String(r.src);}
  return '';}
function unitRequestSrc(u:any,issuedD:any,liveD:any):string{
  const a=String((u&&u.entry&&u.entry.addr)||(u&&u.addr)||'');
  const m=/^gr:\d+\.(\d+)\.(?:prog|str|end|rmks)$/.exec(a)||/^g:\d+\.(\d+)$/.exec(a);
  if(!m)return '';
  const r=(((u.kind==='delete'?issuedD:liveD)||{}).ground||[])[+m[1]];
  return r&&r.src?String(r.src):'';}
/* THE PAIRING, ONE BODY (D114): the content unit — a ground row's add or delete — that belongs to request `id`'s filing
   moving from `was` to `now`. The delete reads the ISSUED day's row at its own index and needs the request to LEAVE
   'g'; the add reads the LIVE day's row and needs it to ARRIVE at 'g'. A unit already paired (`inp` set) is never taken
   twice. Both counts that meet a request's filing read this — the day's items above and the load's "Discard N edits"
   (dayDiscardCount), which counted the row it puts back and the filing it puts back apart, reading 2 beside the day
   head's 1 (the D114 check's roll-call, 25 Sep 26). */
export function requestRow(u:any,d:any):any{const m=/^gr:\d+\.(\d+)\.prog$/.exec(String((u&&u.entry&&u.entry.addr)||''));return m?((d&&d.ground)||[])[+m[1]]||null:null;}
function requestRowUnit(units:any[],id:string,was:string,now:string,issuedD:any,liveD:any):any{
  return units.find((u:any)=>!u.inp&&(
    (u.kind==='delete'&&was==='g'&&now!=='g'&&(requestRow(u,issuedD)||{}).src===id)||
    (u.kind==='add'&&now==='g'&&was!=='g'&&(requestRow(u,liveD)||{}).src===id)))||null;}
export function dayPendingItems(di:any):PendItem[]{di=+di;return passMemo('pi',di,()=>dayPendingItemsIn(SCHED,di,CURWEEK));}
/* the input a pending item belongs to, by its address: the details axis (`inv:`), a request's filing paired to its row
   (`inp:` on `.inp`), or the filing axis itself. Moved here whole from ui/pendlist.ts so the list's tap and
   pendingInputIds (below) read one answer. */
export function inputIdOf(it:any):string|null{
  for(const e of [it&&it.val,it&&it.inp,(it&&it.kind==='input'?it.entry:null)] as any[]){
    const a=String((e&&e.addr)||''); if(!/^in[pv]:/.test(a))continue;
    const id=decodeURIComponent(a.split('.').slice(1).join('.')); if(id)return id;}
  return null;}
/* EVERY INPUT A PUBLISHED DAY'S PENDING LIST NAMES. Nothing in the app reads it now, only the tests that pin that list: the
   Unavailable row's waiting mark did until his D4498 (24 Dec 26), and goes now only on a row whose own content changed
   (unavRowWaits, below), where this names every record a change touches. Beside the item's own input, the records the
   list folds into that one change (Astra's scenario design, 8 Nov 26):
   · a man's record replaced by another of his (inputs.ts frozenInputMatch, step 4): the item is addressed by the gone
     record's id, and its `now` is the new one on the day;
   · a man moved between two inputs (D109): one item, the input he joined, its `pp.from` the input he left;
   · a man split out of a shared input (D736, D737 — one row a man under Unavailable): his own new record is no filing
     of its own (frozenInputMatch, step 3b, `pieces`) but part of the input's one change.
   An unpublished day lists nothing here (dayPendingItemsIn returns [] unless the day is published). */
export function pendingInputIds(di:any):Set<string>{di=+di;return passMemo('pin',di,()=>{
  const out=new Set<string>(), add=(x:any)=>{if(x!=null&&String(x)!=='')out.add(String(x));};
  dayPendingItems(di).forEach((it:any)=>{const id=inputIdOf(it); if(id==null)return; add(id);
    if(it.now&&it.now.iid)add(it.now.iid);
    if(it.own&&it.own.iid)add(it.own.iid);
    if(it.pp&&it.pp.from&&it.pp.from.iid)add(it.pp.from.iid);});
  if(out.size){const ver=dayCurVer(di), snap=ver!=null?daySnapOf(di,ver):null;
    if(snap&&snap.inp)(frozenInputMatch(snap.inp,(DAYS[di]||{}).dt).pieces||[]).forEach(add);}
  return out;});}
/* the per-kind split of a day's items, the shape diffCounts gives a stored diff — for the
   Amendments panel's "N changes · N removals · N reorders · N input changes" */
export function itemCounts(items:any){const d=items||[];const by=(k:any)=>d.filter((e:any)=>e.kind===k).length;
  /* a hidden warning counts under "changes" (chg takes whatever no other word names) — `hide` says how many of them */
  return {total:d.length,add:by('add'),del:by('delete'),chg:d.length-by('add')-by('delete')-by('move')-by('input')-by('oil')-by('warn'),mov:by('move'),inp:by('input'),oil:by('oil'),warn:by('warn'),hide:by('hide')};}
export function pendDays(){return uniqDays(Object.keys(SCHED.pending));}
/* pending edits only become publishable amendments once their day is published —
   changes to a day that is still draft are just draft work, not an amendment */
export function publishableKeys(){return Object.keys(SCHED.pending).filter((k:any)=>dayApproved(keyDay(k)));}
export function setDayApproved(di:any,on:any){
  di=+di;
  /* READ-ONLY QUARANTINE (P2-REV2-03): an unsupported / wrong-week book is frozen.
     First-publishing a day stamps SCHED.orig/dayOK and the preserved-blob
     writeback would then discard them on reload — a silent lost publish. Refuse
     at the entry, before the signed/no-op checks below, so the quarantine is the
     first word. Unsupported ≠ unresolvable: this is checked by the WEEK key
     (protectedWeek → amFormatOf(SCHED,CURWEEK)), not by whether verIds resolve. */
  if(on&&protectedWeek())return refuseLockedDay((DAYS[di]||{}).dow);
  /* Phase 2 (§9): a published day can NEVER be un-approved — the reopen "beak"
     lost its un-publish job. This path only ever FIRST-approves a draft day;
     changing a published day means editing its working draft and publishing the
     next AL. An `on=false` (or a repeat approve) is a no-op. */
  if(!on||SCHED.dayOK[di])return;
  /* MINT THE ROW IDS BEFORE ANYTHING READS THE DAY (Fable, 21 Sep 26). §9.3
     promises publication freezes exactly the value the signature was validated
     against, and every OIL decision is addressed by a row id — so a row that
     reached here without one would be compared and signed under one address and
     frozen under another. daySnap mints on its way past, which is AFTER
     daySigned and dayDelta have already read the day. Every production add path
     mints before this point, so no reachable case was found; the mint is
     idempotent and costs one walk, which is cheaper than relying on that. */
  ensureRowIds(DAYS);
  if(!daySigned(di))return toast(`${DAYS[di].dow} needs ${signMissing(di).join(', ')} before it can be published`);
  stampAmFormat();   // first publish of a validated empty pre-Phase-2 draft keeps it 'current' (P2-IMPL-04)
  /* the day goes out AS IT STANDS. Everything pending on it up to this moment
     is the draft build, not an amendment to something previously issued —
     leaving those marks meant the day's first AL re-issued the whole day and
     claimed to have "changed" every field the schedulers had ever typed. */
  Object.keys(SCHED.pending).forEach((k:any)=>{if(keyDay(k)===di)delete SCHED.pending[k];});
  Object.keys(SCHED.added||{}).forEach((k:any)=>{if(keyDay(k)===di)delete SCHED.added[k];});
  /* WHO SIGNED THE ORIGINAL IS KEPT, as an amendment's record keeps its four (owner, D95 + D102, 25 Sep 26 — the
     Signed line names who signed each published version, the Original included). It used to be cleared unkept by
     the signClear below, so nothing anywhere could say who approved a day's first issue. Read BEFORE the clear,
     in the same shape alIssue stores (sign:{[di]:{cur,sked,plan,appr}}, callsigns). */
  const origSign=signNames(di);
  SCHED.dayOK[di]=1; signClear(di);          // the signature is spent on the issue
  /* Original = the day as FIRST published, per-day sequence 0. Its immutable
     verId (dayIso#0) is what the resolvers name it by, and cur is stamped to it
     so the day now shows its Original. Frozen forever once issued. */
  SCHED.orig=SCHED.orig||{};
  const iso=dayIso(CURWEEK,di);
  SCHED.orig[di]={id:verId(iso,0),...daySnap(di),sign:{[di]:origSign}};
  SCHED.cur=SCHED.cur||{}; SCHED.cur[di]=verId(iso,0);
  freezeWarn(SCHED.orig[di],di);
  if(SCHED.correcting)delete SCHED.correcting[di];   // [GLOBAL-UNDO] §6.1 — reissuing the Original closes any correction
  reflow(); histPush();
  /* "PUBLISHED AND APPROVED", AND WHICH DAY IT IS ABOUT (owner D837, 14 Oct 26 — the passing note N1). Shown alone the
     note is these words, with no full stop. The third argument tells the one join that may follow it (ui/toast.ts
     toastBatch — the publish command's) which day this note names at its head and what it says of it: when the day's
     OIL line comes next it names the same day, and the two are then said as "Monday 13 Jul published and approved.
     The Common Programme has no usable times, so nobody on it earns OIL." — the day once, with its date. Anything
     else that hears a toast (a test's listener, a toast outside a batch) takes the first argument and nothing more. */
  toast(`${DAYS[di].dow} published and approved`,undefined,{day:di,head:DAYS[di].dow,body:'published and approved'});
}
/* Phase 2 (§9) removed reissueReopened: a published version is FROZEN — it is
   never re-issued in place. A reopen no longer exists; changing a published day
   is always a NEW AL that supersedes the old, which stays immutable in history. */
/* ---- per-day version snapshots -------------------------------------------
   A snapshot is the frozen day plus ITS slice of the changes map, taken at the
   moment of issue — it reproduces the day "as issued, wearing its marks". An AL
   snapshot lives ON the AL record (rec.snap = {d,c,fil}) and the Original in
   SCHED.orig, so both ride the undo stack with the state they belong to.
   CORRECTED 17 Sep 26: the old line here said none of this persists past the
   session. It does. SCHED.orig and SCHED.als ride schedFields(), which
   weekStashSnap() serialises into the week's `weeks/<wk>` record, so on a built
   site the Originals and the whole AL list come back after a reload. Memory-only
   is the dev/test path (MemoryBackend). See CLAUDE.md, WHAT ACTUALLY PERSISTS. */
export function daySnap(di:any){di=+di;
  /* "one walk before every baseline and SNAPSHOT" (engine/rowids.ts) — stated
     as the contract, but only histPush/loadWeek actually ran it, so a row
     created and published inside one turn could be frozen with no identity. It
     matters now because the OIL evidence addresses every item by `rid`
     ([OIL-AUTO-REMOVE] §7.4): an id-less row would freeze a decision-less,
     sentinel-less item and quietly earn nobody anything. Idempotent, never
     printed, so parity is untouched. */
  ensureRowIds(DAYS);
  const c:any={}; Object.keys(SCHED.changes).forEach((k:any)=>{if(keyDay(k)===di)c[k]=SCHED.changes[k];});
  const d=JSON.parse(JSON.stringify(DAYS[di]));
  /* THE OIL EVIDENCE IS FROZEN HERE, and only here ([OIL-AUTO-REMOVE] §7.1/§9.3).
     It rides the day COPY, so the issued document carries its own answer to what
     earns — the credit pass reads snap.d and needs nothing live — while the
     working copy never stores one and cannot go stale. Every clone of a snapshot
     back onto the live day (engine/drafts.ts) strips it for the same reason.
     It is the candidate computed from the day AS IT STANDS AT THIS INSTANT,
     which is the one the signature was validated against: publishALDay checks
     the signatures and takes this snapshot in one synchronous step, and nothing
     between them writes DAYS or INPUTS (alIssue moves SCHED marks only). */
  d.oilev=oilEvidence(di);
  return {d,c,fil:dayFilingFingerprint(di),inp:dayInputsFrozen(di)};}
/* THE DAY'S INPUTS AS ISSUED ([LEAVE-LATE-PUBLISHED], owner D177–D179, 25 Sep 26 — "freeze everything for now"). A copy
   of every input covering this day's date at the moment of issue, keyed by id — every field, its filing state
   included. The issued face reads THESE (engine/inputs.ts inputsOn, installed by ui/html.ts withDaySnap and the
   official pass, validate.ts withIssuedWeek), so a leave filed, edited, deleted or moved after publishing changes the
   working copy only; the comparison below (inputDelta) is what tells the admin, and the next AL (or Unpublish and
   publish again) freezes the new state. `fil` stays beside it: the filing axis, the load's put-back and the signature
   all read it, and it is the same states these copies carry. */
export function dayInputsFrozen(di:any):any{di=+di;
  const dt=(DAYS[di]||{}).dt, out:any={};
  if(dt==null)return out;
  /* the schedule in view's own requests only: a version of 142's day freezes no 149 filing (multi-squadron step 3) */
  /* …a SANS record as the day shows it: only its men SANS that day (Astra's read #1, chat 152 — D2341) */
  const iso=dayIso(CURWEEK,di);
  inputsOnDay(UNIT,iso).forEach((inp:any)=>{ if(inputCoversDate(inp,dt))out[inpId(inp)]=JSON.parse(JSON.stringify(sansDayView(inp,iso))); });
  return out;}
/* ---- Phase 2: the FILING FINGERPRINT (P2-R3-01 / P2-R4-01) ------------------
   The publication delta has a fourth axis — input filings — that day content
   does NOT carry: filing an input changes INPUTS.acc, not DAYS. To detect a
   filing change against the issued version WITHOUT trusting the live `inp:`
   pending mark (which survives a file-then-unfile) and WITHOUT depending on live
   INPUTS after navigation (store.ts clears acc), each issued snapshot freezes a
   fingerprint: per input covering this day's date, its acc state. FOUR distinct
   states — 'u' filed-unavailable, 'g' accepted-ground, 'r' removed/dormant, and
   '' fresh/unfiled — because a fresh input still flags conflicts while a 'r' one
   is dormant, so ''→u→r is a real change even though DAYS is unchanged. (absent→u→r
   was one too until D174, 25 Sep 26: the published face reads a request its record
   does not hold as dormant — world.ts fileAcc — so filed since and taken off again
   is no change; filingSame below.) This is NOT AM-04's freezing of full input
   VALUES/identities into content. */
export function dayFilingFingerprint(di:any):any{di=+di;
  const dt=(DAYS[di]||{}).dt, fil:any={};
  if(dt==null)return fil;
  /* an overseas duty on the Ground Programme is 'g' by its mark too (D1393 — the narrow read's N2: a week whose day is not
     the one its row stands on carries no 'g' of its own) */
  /* …of the requests that LAND on the schedule in view — its own by their FIRST day (the fix round of 22 Nov 26, Fable's
     read F1): a request across a man's move is filed in ONE squadron, its first day's, on every day it covers — so the
     new squadron's day never freezes, counts or puts back the old squadron's accepted mark */
  inputsOnFirstDay(UNIT).forEach((inp:any)=>{ if(inputCoversDate(inp,dt))fil[inpId(inp)]=inp.acc||(isOD(inp.type)&&inp.odGround?'g':''); });
  return fil;}
/* a STABLE string of the day's filing state, so a signature can bind to the filing
   axis too (owner, 15 Sep 26 — Codex PSF-001). A filing-only change (an Other input
   filed under Unavailable, a leave accepted onto the date) is counted by dayDelta but
   leaves DAYS[di]'s digest untouched, so before this it could publish an AL on stale
   signatures and never cleared the sign-offs. Empty acc == absent, matching
   filingDelta's round-trip rule, so a no-op filing round trip does not invalidate. */
/* …and on a PUBLISHED day a request "taken off" that its current issued version never held (D174) or held "taken off"
   too (D176) is left out of it: neither face shows it, so it is no change (filingSame below) — the four signed before it
   was filed hold again once it is taken off (D103, AM11), and the four signed beside it hold when it is deleted or
   re-dated off the day. Keyed in, the round trip read unsigned beside "0 pending". A change of it that IS one (woken to
   a live request) still moves the binding through `pd`, the whole pending comparison. */
export function filingKey(di:any):string{di=+di;const f=dayFilingFingerprint(di), iss=issuedFilOf(di);
  return Object.keys(f).filter((k:any)=>f[k]&&!(iss&&f[k]==='r'&&filingSame(iss,k,'r'))).sort().map((k:any)=>`${k}=${f[k]}`).join(';');}
/* the current issued version's filing record, on a published day; null on a day not yet published (or one whose
   issued version cannot be read) */
function issuedFilOf(di:any):any{di=+di;if(!dayApproved(di))return null;
  const ver=dayCurVer(di), snap=ver!=null?daySnapOf(di,ver):null;return (snap&&snap.fil)||null;}
/* A FILING THE ISSUED RECORD NEVER HELD, NOW "TAKEN OFF", IS NO DIFFERENCE (owner, D174, 25 Sep 26 — "1. Yes": a request
   filed on a published day and then taken off reads 0). The published face already reads a request its record does not
   hold as dormant (world.ts fileAcc: absent → 'r'), so a request filed since and taken off (✕ on its row, or taken back
   out from under Unavailable) shows exactly what was published: D98, nothing pending. It stays silenced, as ✕ has left
   every request since 26 Aug 26. A request the record DID hold — waiting ('') or on the programme ('g') — and now taken
   off still differs: the issued day showed it. Absent still matches '' as before (a request filed since and not
   actioned, e.g. a leave). AND ITS MIRROR (owner, D176, 25 Sep 26 — "Question 1 make it 0"): a request the record holds
   "taken off", since deleted or re-dated off the day (`present` false — no longer in this day's filing), is no difference
   either: the published face showed it dormant, and nothing shows it now. The same request still on the day and woken
   (retyped, so it flags again) stays a change. ONE rule, read by the comparison (filingDelta), the load's put-back
   (filingRestorePlan) and the signature (filingKey), so none of them can disagree about it. */
function filingSame(was:any,id:any,now:string,present=true):boolean{
  const has=Object.prototype.hasOwnProperty.call(was||{},id), a=has?String(was[id]||''):'';
  return a===now||(!has&&now==='r')||(has&&a==='r'&&!present);}
/* the filing axis: entries for any input whose frozen state differs from now.
   A same-actual-state round trip (r→u→r) is a no-op; absent→u→r is one too since D174, and r→gone since D176
   (filingSame); ''→u→r is a delta. */
function filingDelta(di:any,issuedFil:any):DeltaEntry[]{
  const now=dayFilingFingerprint(di), was=issuedFil||{}, out:DeltaEntry[]=[];
  const ids=new Set([...Object.keys(now),...Object.keys(was)]);
  ids.forEach((id:any)=>{ const a=was[id]||'', b=now[id]||''; if(!filingSame(was,id,b,Object.prototype.hasOwnProperty.call(now,id)))out.push({addr:`inp:${di}.${id}`,kind:'input',from:a,to:b}); });
  return out;}
/* THE OIL EVIDENCE AXIS ([OIL-AUTO-REMOVE] §7.2 / §9.2). A mark on the day
   record is snapshot-able but NOT publishable on its own: canonicalContent is
   built from an EXPLICIT field enumeration (restore.ts dayKeys), and
   canonicalDiff ignores an address that newly appears or disappears unless
   rowKeyOf recognises its owning row — which it cannot, because the OIL block
   owns no row. Without this axis a scheduler could mark an item on a published
   day, get no amendment, and have no way to publish the mark at all, while the
   pass kept reading the older issued snapshot that does not carry it: marked
   forever, never in force.
   So the WHOLE block serialises to ONE always-present value under ONE synthetic
   per-day address. Always present, so it is always compared; deterministic, so
   an unchanged block is byte-identical. No key ever appears or disappears.
   An ABSENT issued block normalises to '' — the same as "nothing decided,
   everything earns" — so the FIRST change against an older snapshot is detected
   rather than read as no change. */
/* BOTH SIDES ARE KEYED WITH THEIR OWN DAY (Codex rank 4, 22 Sep 26). A block
   frozen before `stand` existed carries no standing, and the only honest place
   to recover it is the frozen SCHEDULE beside it — so the issued day goes in,
   not merely its block. Guessing it from `acc` made a cancelled row key
   `active` on the issued side and `cx` live, which offered an amendment on a
   day the money already agreed was unchanged. */
/* `ev`: the live day's evidence to compare, where a caller reads it another way — the signature's copy of the pending
   comparison reads the answers to questions open at signing as unanswered (pendingKeyAtSign, his D2868) */
function oilDelta(di:any,issuedDay:any,ev?:any,day?:any):DeltaEntry[]{
  const w=(issuedDay||{}).oilev;
  /* CAN THE TWO SIDES BE COMPARED ON MEMBERSHIP AT ALL ([OIL-SEATS-CAN-EARN]
     step 9b)? Only where the issued side actually recorded it. A block frozen
     before membership was kept on every day recorded NONE on a day that earns
     nothing — reading that absence as "the crowd changed" would offer an
     amendment nobody made, on every already-published weekday carrying a puck.
     That is the manufactured-amendment shape this branch has now met three
     times, and it is cheaper to refuse the comparison than to explain it.
     An older EARNING block did record membership, so it is still compared on
     it — that signal is real and predates this step. */
  const mem=!!(w&&(w.mem||w.earns));
  const now=oilEvidenceKey(ev||oilEvidence(di),day||DAYS[+di],mem), was=oilEvidenceKey(w,issuedDay,mem);
  return (now===was?[]:[{addr:`oil:${+di}`,kind:'oil',from:was,to:now} as DeltaEntry]).concat(oilRuleDelta(di,issuedDay));}
/* …AND THE LOGIC VALUES THE VERSION'S OIL WAS WORKED OUT FROM ([OIL-WORK-START] — owner, D592 (4), 5 Oct 26: "a published
   day keeps the OIL it went out with"). The version keeps them (oilev.ts — the block's `rv`) and its OIL goes on being
   read with them, so a Logic change no longer moves a published day's OIL. This is the telling half (D45): where today's
   values WOULD write a man's OIL record for the issued day differently — his amount, or the worked times beside it —
   ONE entry under its own address: its own item in the count and the list, beside any change to the OIL decisions,
   since the two are different acts. It rides dayDelta, so the sign-offs fall with it (D103, pendingKey) and it clears
   when the value is put back (D98). `from` / `to` name each man and his record on either side, so the binding moves when
   a further change moves anyone else. */
function oilRuleDelta(di:any,issuedDay:any):DeltaEntry[]{
  const rows=oilRuleShift(issuedDay,(issuedDay||{}).oilev);
  return rows.length?[{addr:`oilrv:${+di}`,kind:'oil',from:oilShiftKey(rows,'was'),to:oilShiftKey(rows,'now')}]:[];}
/* ---- Phase 2: the ONE normalized publication delta (F-02) ------------------
   Eligibility, the panel counts and the stored diff ALL derive from this — never
   from the accumulated pending marks. Compares the live day against the CURRENT
   issued version (dayCurVerIn/daySnapOf). A never-published day has no issued
   baseline, so its delta is empty (publishing it is the first approve, not an AL).
   Parameterized on a SCHED-shaped object so the same body serves a stashed week
   (the Leave War OIL wire's read) as well as the live book. */
export function dayDeltaIn(sc:any,di:any,weekKey?:any):DeltaEntry[]{di=+di;
  if(!((sc&&sc.dayOK)||{})[di])return [];
  const ver=dayCurVerIn(sc,di,weekKey), snap=ver!=null?daySnapIn(sc,di,ver,weekKey):null;
  if(!snap||!snap.d)return [];
  const ax=inputAxes(di,snap);
  return canonicalDiff(snap.d,DAYS[di],di).concat(ax.fil).concat(ax.val).concat(oilDelta(di,snap.d));}
/* A MAN CUT OUT OF AN INPUT IS PART OF WHAT ITS ENTRY SAYS NOW ([ASTRA-LOOK-BACK-FAULTS] R2-1, 24 Dec 26 — D103,
   D178). His own record is folded into the input's one change (`cut`), and the entry spoke of the input alone, so the four
   names stood while his part was changed, deleted or rejected. The live side adds, for each, what it says and where it
   stands, sorted. NOT its id (a leave re-filed under a new one, saying the same, is no change) and NOT the raw filing mark
   (a change of week can clear it — `placeOf` answers). A part a scheduler REJECTED is left out: it is off the day, as
   a deleted one is, so rejected and gone read alike (D174, D176 — a request filed since the issue and taken off again is no
   change, whatever then happens to it) — the Reject itself, and a put-back, still move the key. With nobody cut out it is byte for byte what it was. */
const nowKey=(x:any):string=>inpDetailKey(x.now)+(x.cut||[]).filter((r:any)=>placeOf(r)!=='r').map((r:any)=>'␟'+placeOf(r)+inpDetailKey(r)).sort().join('');
type InputAxes={fil:DeltaEntry[],val:DeltaEntry[],changed:Array<{id:string,was:any,now:any,nowId?:string,cut?:any[]}>};
const matchOn=(di:any)=>(frozen:any):InputMatch=>frozenInputMatch(frozen,(DAYS[+di]||{}).dt);
/* THE TWO INPUT AXES, ONE BODY: the filing (by id — D174, D176) and the details (inputDelta), with the records a move
   or a cascade merely replaced by an identical one taken out of BOTH (inputs.ts frozenInputMatch) — so the count, the
   signature and eligibility read the same answer. A version issued before the freeze has no `inp` and keeps the plain
   filing axis. */
function inputAxes(di:any,snap:any,match=matchOn(di)):InputAxes{di=+di;
  const fil0=filingDelta(di,snap.fil);
  if(!snap||!snap.inp)return {fil:fil0,val:[],changed:[]};
  const m=match(snap.inp), gone=new Set<string>();
  m.same.forEach(([a,b])=>{gone.add(a);gone.add(b);});
  (m.pieces||[]).forEach((id:string)=>gone.add(id));     // a man split out of an input: that input's change, no filing of its own
  const idOf=(e:any)=>String(e.addr||'').split('.').slice(1).join('.');
  return {fil:fil0.filter((e:any)=>!gone.has(idOf(e))),
    val:m.diffs.map((x:any)=>({addr:`inv:${di}.${x.id}`,kind:'input' as const,from:x.was?fp(inpDetailKey(x.was)):'',to:x.now?fp(nowKey(x)):''})),
    changed:m.diffs};}
/* …WITH EACH PERSON'S OWN PART OF A SHARED INPUT KNOWN FIRST (D4540; ownparts.ts): for the count in units alone. What is
   stored and what a signature binds to read the axes above. */
/* Keep the comparison's own pairs. An identical re-filing has no details
   entry, but its placeholder may still have changed address. */
const inputAxesByPart=(di:any,snap:any)=>{
  let same:InputMatch['same']=[];
  const ax=inputAxes(di,snap,(frozen:any)=>{
    const m=matchByPart(frozen,matchOn(di)); same=m.same; return m;});
  return {...ax,same};};
/* THE INPUT DETAILS AXIS — the `val` half of inputAxes above ([LEAVE-LATE-PUBLISHED], owner D177/D178, 25 Sep 26 — "whenever there is a change, in terms of
   input from a member … the admin should see the pending after the schedule is published"). The fifth axis beside the
   content, the filing and the OIL block: one entry per input covering the day whose details differ from the copy the
   current issued version froze (daySnap → snap.inp) — filed since, edited, deleted, re-dated on or off, handed to
   another man. Its filing state is the filing axis's, so a round trip (filed, then deleted) reads nothing, and a
   request taken off on one side and absent on the other reads nothing (D174, D176; inputs.ts frozenInputMatch). The
   entry carries a short fingerprint of each side, so the signature binding (pendingKey, D103) moves with any edit and
   comes back when it is put back (AM11). A version issued before this axis existed froze no inputs and is compared on
   none (demo data, D56). */
/* a short, stable fingerprint of a string (FNV-1a, 32-bit) */
function fp(t:string):string{let h=0x811c9dc5; for(let i=0;i<t.length;i++){h^=t.charCodeAt(i); h=Math.imul(h,0x01000193);} return (h>>>0).toString(36);}
export function dayDelta(di:any):DeltaEntry[]{di=+di;return passMemo('dd',di,()=>dayDeltaCore(di).concat(warnDelta(di)).concat(hideDelta(di)));}
/* the comparison WITHOUT the warnings axis — what the official pass itself must be gated on (validate.ts
   officialDiverges): the warnings axis reads that pass's own output, so gating the pass on it would make the validator
   depend on itself */
export function dayDeltaCore(di:any):DeltaEntry[]{di=+di;return passMemo('dc',di,()=>dayDeltaIn(SCHED,di,CURWEEK));}
/* ---- THE DAY'S WARNINGS AS ISSUED ([LEAVE-LATE-PUBLISHED], owner D179, 25 Sep 26 — "freeze everything for now") ----
   A published day's face used to be re-judged on every change: its issued content and filings, but TODAY's people,
   rules and neighbour days — so a qualification ticked, a rule setting changed or a leave filed on the unpublished day
   beside it moved the issued face's rings and warning list with nothing pending (the sweep B2, B5; D48 for rules). Now
   each issued version keeps the day's slice of the official warnings as they stood the moment it went out (`w`: the
   warning list, and the rings, flags and dashes those warnings raise), the issued face shows THAT (validate.ts
   faceWarn), and the official pass — the same judgement, re-run on today's world — becomes the detector:
   where its slice differs from the stored one, ONE pending change reads "Warnings on this day changed" (warnDelta),
   the four fall (D103, through pendingKey) and the next AL (or Unpublish and publish again) stores the new slice. The
   official pass judges each published day with the inputs it was issued with (layer 1), so this axis never moves on
   the day's own input changes — the input axis counts those — only on what is NOT the day's: people, rules, the days
   around it. EXCEPT what stays live (validate.ts LIVE_ON_FACE — the war's "no period" reminder; a crew-rest breach, the
   7-day run and a lapsed qualification, owner D184/D185, 26 Sep 26; and the next-day crew-rest mark, D183): not stored,
   not compared, drawn on the face from today's judgement — so they alone never make the day pending. The validator
   lends the two bodies through HOOKS at load (publish.ts cannot import it — validate.ts imports
   this file); unset (an engine-only test), nothing is frozen and the face reads the official pass, as before. */
function freezeWarn(snap:any,di:number){ if(!HOOKS.issuedWarn||!snap)return; const w=HOOKS.issuedWarn(di); if(!w)return;
  /* the callsigns its warnings were worded with, by person — so a rename (a label, never a change: 14 Sep 26) reads the
     same warning, and the face can re-word it with today's callsign (validate.ts faceWarn; Astra's plan read #6) */
  w.cs=warnCallsigns(w);
  if(w.face)w.face.cs=warnCallsigns({byDay:{warns:w.face.warns}});
  snap.w=w;
  /* …and what else of the day's face is NOT the day's own data (Astra's plan read #3): the qualifications, seat and
     posting of every man on it (the puck's CAT letter and colour) and the rule value it prints (a blank brief's time).
     The face, the CSV and the print DRAW these as issued (engine/faceattrs.ts — Astra's code read #2; the brief time
     is kept with the day, D186, and every setting its checks read since D2005, though of those only the printed brief is
     compared, below — "no rule versioning" set aside, D2005; the guide corrected by D2024) and they are
     COMPARED, so a change reads pending instead of moving the published face silently.
     And the ROSTER the day went out with (`ros`, Astra's second read #3): the aircrew the day panel's "free all day"
     counts. Drawn as issued, NOT compared — a man joining the squadron would otherwise make every published day pending
     for a count on a panel; nothing on the published face moves either way. */
  /* …and EVERY LOGIC SETTING its checks read (owner D2005, 12 Nov 26): the day is judged by them until its next amendment
     (faceattrs.ts dayRuleVals / withDayRules). Only the brief lead it prints is compared (warnDelta, below — D186). */
  snap.pa=dayPeopleAttrs(snap.d,snap.inp,dayIso(CURWEEK,di)); snap.rv=dayRuleVals(); snap.ros=rosterIds(dayIso(CURWEEK,di)); }
/* every man an issued face draws, with what his puck draws from the roster: a person id in a PERSON SLOT of its content —
   a flying seat (p, w), a sim seat or passenger (p, w, pax), a desk's holder (id), a ground or Common Programme name
   (who), the extras beside a row (more) — never free text that happens to spell an id (a programme called "bane" is not
   Bane — Astra's second read #4); the men behind every ALL / ALL AVAIL puck, as the day froze them (`oilev.sent` — the
   window lists them as pucks, split by seat: Astra's second read #1); and the man of every input it froze (the Unavailable
   block's pucks, Astra's code read #2) */
const PERSON_SLOTS=new Set(['p','w','pax','id','who','more']);
/* the people a day's own content NAMES — a person id in one of those slots, never free text and never the men behind a
   crowd puck (`oilev`), the placeholders left out. The save check asks it of a day's record before and after a change
   (state/perms.ts schedDayNamesViolation: a day never newly names a man who is another squadron's that day). */
export function dayNamedIds(d:any):string[]{const out=new Set<string>();
  const walk=(v:any,k:string)=>{ if(k==='oilev')return;
    if(typeof v==='string'){ const p=PERSON_SLOTS.has(k)?(PEOPLE as any)[v]:null; if(p&&!p.special)out.add(v); return; }
    if(Array.isArray(v)){ v.forEach((x:any)=>walk(x,k)); return; }
    if(v&&typeof v==='object')Object.keys(v).forEach((kk:any)=>walk(v[kk],kk)); };
  walk(d,''); return [...out]; }
/* SANS IS READ ON THE DAY'S OWN DATE (owner D2313, 22 Nov 26 — "a man named on a published day before his posting does not
   make it pending"): the version keeps whether he was SANS on ITS day, and the comparison asks the same of the same day
   (engine/people.ts sansOn) — so a posting, or a tick made by hand, that starts after the day changes nothing on it, and
   one that covers the day still reads pending. No date handed in (an engine-only caller): today's tick, as before. */
const attrsOf=(p:any,iso?:any)=>p?{q:p.q??null,seat:p.seat??null,pers:!!p.pers,san:sansOnP(p,iso),sxo:!!p.sxo,archived:!!p.archived}:null;
/* A MAN WHO IS THERE ONLY AS ONE OF A CROWD KEEPS NO "POSTED OUT" (owner, D327, 28 Sep 26: "an archived man stays in the
   ALL AVAIL crowd on every day before his archive — the crowd on a day already published stays as it went out, and
   nothing reads pending for it"). His CAT and seat are kept and compared — the window draws his puck with them (D186) —
   but whether he has since been posted out is not this day's business: he was only FREE that day. Kept for everyone, it
   made a published day read "Ranger · posted out: no → yes" and lose its four sign-offs when a man who had merely been
   behind an ALL AVAIL puck was archived (walker C of the ALL AVAIL check, 9 Oct 26 — older than that job; this function
   is as it is on main). A man NAMED on the day — a seat, a row, an input of his own — keeps it, and his archive still
   reads pending (D321). `peopleAttrsNow` reads the same shape back: no `archived` kept, none compared. */
export function dayPeopleAttrs(d:any,inp?:any,iso?:any):any{const out:any={};
  const put=(v:any)=>{ if(typeof v!=='string')return; const p=(PEOPLE as any)[v]; if(p&&!out[v])out[v]=attrsOf(p,iso); };
  const putCrowd=(v:any)=>{ if(typeof v!=='string')return; const p=(PEOPLE as any)[v]; if(p&&!out[v]){ const a:any=attrsOf(p,iso); delete a.archived; out[v]=a; } };
  /* an array keeps the key it sits under (a sim's pax list, a row's extras, a crowd); an object's fields carry their own */
  const walk=(v:any,k:string)=>{ if(k==='oilev')return;
    if(typeof v==='string'){ if(PERSON_SLOTS.has(k))put(v); return; }
    if(Array.isArray(v)){ v.forEach((x:any)=>walk(x,k)); return; }
    if(v&&typeof v==='object')Object.keys(v).forEach((kk:any)=>walk(v[kk],kk)); };
  walk(d,'');
  /* the named men FIRST (the walk above, then each frozen input's own man), so a man who is both named and in a crowd
     is kept as named; the crowds last */
  /* (EVERY named person of it — an input is one record with the list of its people since the one-rule build, step 2;
     reading its one `person` left a man who is on the day only through a newly filed input out of the freeze: his CAT
     changed after publishing read 0 pending — found re-expressing ui/latepub.test.tsx, 12 Oct 26. Its placeholder is a
     crowd, recorded below.) */
  Object.keys(inp||{}).forEach((id:any)=>{ const r=(inp||{})[id]; if(r)namedOf(r).forEach((e:any)=>{ if(e&&e.p!=null&&e.p!=='')put(e.p); }); });
  const sent=(d&&d.oilev&&d.oilev.sent)||{}; Object.keys(sent).forEach((it:any)=>([] as any[]).concat(sent[it]||[]).forEach(putCrowd));
  return out;}
/* the men a version recorded, as the roster draws them TODAY — the comparison reads the version's own list of men (its
   content is frozen, so who they are cannot move) and never re-derives it; a man deleted from the roster outright reads
   null, which differs (his puck would vanish from the face) */
/* [POST-OUT-OUTCOMES] (D297, D299 — Fable F8, Astra A7): a DELETED man reads as the version froze him, on every day —
   never compared. Before his cutoff the day is the past, which a delete does not change (D297: "every day he already
   flew keeps his puck"); on or after it he is taken off the working copy, and THAT seat is the one change (D109, D113 —
   one pending change, not a second "posted out" line). The ONE function the pending count (warnDelta) and the pending
   list (ui/pendlist.ts) both read, so the two always agree. */
/* `snap` (the version the record came from, where the caller has it): ONE ACT, ONE CHANGE (D109, D113 — the fresh Opus
   re-read's open check, chat 154): a man on the issued day ONLY through SANS availability, whose day has since stopped
   being SANS (his posting moved later — D2341), is hidden from that availability, and the availability's own line says
   so; his "SANS yes → no" is that same act, so it is not compared a second time. A man named on the day keeps it. */
export function peopleAttrsNow(pa:any,iso?:any,snap?:any):any{const out:any={};
  let named:any=null;
  const onlySansAvail=(id:any)=>{ if(!snap)return false;
    if(named==null)named=dayPeopleAttrs(snap.d,null,iso); if(named[id])return false;
    const recs=Object.values(snap.inp||{}).filter((r:any)=>r&&namedOf(r).some((e:any)=>e&&String(e.p)===String(id)));
    return recs.length>0&&recs.every((r:any)=>isSansAvail(r.type)); };
  Object.keys(pa||{}).forEach((id:any)=>{ const p=(PEOPLE as any)[id];
    if(p&&p.deleted){ out[id]=pa[id]??null; return; }
    const a:any=attrsOf(p,iso);
    if(a&&pa[id]&&pa[id].san===true&&a.san===false&&onlySansAvail(id))a.san=true;
    /* a crowd-only man was kept with no "posted out" (dayPeopleAttrs, D327): it is not compared for him */
    /* (the SANS tick needs no such exception since D2313: it is read on the day's own date for everyone — attrsOf — so a
       man who became SANS after the day, named on it or behind a crowd, reads as the version kept him. Fable's OIL read
       F1, 22 Nov 26, had exempted only a crowd-only man's posting tick here.) */
    if(a&&pa[id]&&!('archived' in pa[id]))delete a.archived;
    out[id]=a; }); return out;}
/* the rule values an issued face PRINTS rather than judges — the blank brief's time (html.ts, board.ts, export.ts) —
   only on a day that prints one (a line with no B) */
const blankB=(w:any)=>((w&&w.formations)||[]).some((f:any)=>f&&!String(f.br||'').trim());
export function faceRuleVals(d:any):any{
  return ((d&&d.waves)||[]).some(blankB)?{briefLead:(VCONF as any).briefLead}:{};}
/* …and whether a change of it is a change the admin must see (Fable's second read #1): only where the SCHEDULE prints
   a suggested brief — a blank B on a flying line. A standby line (SC / AVALON / BB) prints no brief on the face, and a
   blank B there is its normal state (24 Aug 26), so one Logic-page change would otherwise make every published day with a
   standby wave pending for nothing visible. The CSV printed a computed brief on a standby line until D1039 (19 Oct 26) — it prints
   only a typed one now. …AND ONLY WHERE THE FLIGHT HAS A TAKE-OFF TO WORK IT OUT FROM (28 Dec 26, the look-back's R2-9): a line
   with no take-off, or one that reads as no time, prints no brief, so no setting moves it — the same question faceparts.ts asks
   when it names the flights. */
export function faceRuleValsCompared(d:any):boolean{
  return ((d&&d.waves)||[]).some((w:any)=>!isStandalone(w)&&((w&&w.formations)||[]).some((f:any)=>f&&!String(f.br||'').trim()&&parseHM(f.to)!=null));}
/* person id → the callsign a slice's warnings name him by */
export function warnCallsigns(w:any):any{const out:any={};
  (((w&&w.byDay&&w.byDay.warns)||[]) as any[]).forEach((x:any)=>{ ([] as any[]).concat(x.who||[]).forEach((id:any)=>{ const p=(PEOPLE as any)[id]; if(p&&p.cs)out[id]=p.cs; }); });
  return out;}
/* a warning's words with each named man's callsign replaced by his id — the same warning under two callsigns keys the
   same (a rename is a label) */
export function warnMsgKey(msg:any,cs:any):string{let m=String(msg||'');
  Object.keys(cs||{}).sort((a,b)=>String(cs[b]).length-String(cs[a]).length).forEach((id:any)=>{ const c=String(cs[id]||''); if(c)m=m.split(c).join('@'+id); });
  return m;}
/* all that is compared of one warning. A SANS line's note words (`crewWhy`, owner D2753) are never compared: they name a
   posting's start while it has not run and the line does not, so a posting running would read as "warnings on this day
   changed" (chat 208's reads) */
function warnKeyOf(x:any,names:any):string{const {crewWhy,...r}=x; void crewWhy; return stableJson({...r,msg:warnMsgKey(r.msg,names)});}
/* the key a warnings slice is compared on: every warning that freezes (sorted, so the validator's order never reads as
   a change) and the rings, flags and dashes they raise — a live warning's marks are in neither side (warnSliceOf) */
export function warnSliceKey(w:any,cs?:any):string{
  if(!w)return '';
  const names=cs||w.cs||warnCallsigns(w);
  const warns=((w.byDay&&w.byDay.warns)||[]).map((x:any)=>warnKeyOf(x,names)).sort();
  /* the next-day crew-rest / run mark is not compared — it stays live (owner, D183) */
  return stableJson({warns,sev:w.sev||{},chip:w.chip||{},dash:w.dash||{}});}
const WKEY=new WeakMap<any,string>();
/* today's slice — validate.ts hands back the SAME object for a day until the next validate (its memo), so its key is
   worked out once per validate, not on every read of the count */
const LKEY=new WeakMap<any,string>();
function liveWarnKey(w:any):string{if(!w||typeof w!=='object')return warnSliceKey(w);
  let k=LKEY.get(w); if(k===undefined){k=warnSliceKey(w); LKEY.set(w,k);} return k;}
function storedWarnKey(w:any):string{let k=WKEY.get(w); if(k===undefined){k=warnSliceKey(w); WKEY.set(w,k);} return k;}
function warnDelta(di:any):DeltaEntry[]{di=+di;
  if(!HOOKS.warnNow||!dayApproved(di))return [];
  const ver=dayCurVer(di), snap=ver!=null?daySnapOf(di,ver):null;
  if(!snap||!snap.w)return [];
  const now=HOOKS.warnNow(di); if(now==null)return [];
  /* the face beyond the warnings, where the version recorded it: the men on it as the roster draws them, the printed
     rule values */
  const cmpRv=!!snap.rv&&faceRuleValsCompared(snap.d);
  /* the PRINTED value only (D186): the version keeps every setting since D2005, but a change of one it does not print
     never reads pending by itself — the day is judged by the one it kept */
  const pa=snap.pa?stableJson(snap.pa):'', rv=cmpRv?stableJson({briefLead:snap.rv.briefLead}):'';
  const paNow=snap.pa?stableJson(peopleAttrsNow(snap.pa,dayIso(CURWEEK,di),snap)):'', rvNow=cmpRv?stableJson(faceRuleVals(snap.d)):'';
  const was=storedWarnKey(snap.w)+'\n'+pa+'\n'+rv, k=liveWarnKey(now)+'\n'+paNow+'\n'+rvNow;
  return k===was?[]:[{addr:`warn:${di}`,kind:'warn',from:fp(was),to:fp(k)}];}
/* ---- A WARNING HIDDEN ON A PUBLISHED DAY WAITS FOR THE NEXT AMENDMENT ([WARN-HIDE-KEPT], owner D471, 1 Oct 26 — "2. Waits")
   A hide is the scheduler saying "I have seen this and it is no problem" — on a published day that changes what the
   schedule SHOWS to everyone, so it goes out like every other change to a published day (D45): each issued version
   keeps the keys of the warnings hidden as it went out (`w.wo`, validate.ts HOOKS.issuedWarn), the issued face draws by
   THOSE keys (faceWarn), and this is the comparison — for every warning of today's judgement of the issued day that the
   working copy also raises (HOOKS.hideNow), "hidden on the working copy" against "hidden as issued". EACH ONE THAT
   DIFFERS IS ONE PENDING CHANGE; hide then flag-again is none (D98).
   The entry's address is a FINGERPRINT OF THE WARNING'S KEY — never its place in the list, never its words: the four
   sign-offs are bound to these entries (pendingKey), and a list that re-sorts or a man who is renamed must not drop
   them (Fable F3). The key folds callsigns to ids, so a rename keeps it. `from` / `to` are the plain shown / hidden.
   A version issued before this build has no `wo`: nothing was hidden when it went out. Unset hook (an engine-only test),
   or a day with no stored warnings: nothing is compared. */
export function hidePending(di:any):Array<{entry:DeltaEntry,k:string,hidden:boolean,code:string,who:string[],msg:string,sev:string,key?:string}>{di=+di;
  if(!HOOKS.hideNow||!dayApproved(di))return [];
  const ver=dayCurVer(di), snap:any=ver!=null?daySnapOf(di,ver):null;
  if(!snap||!snap.w)return [];
  const was=new Set<string>(((snap.w.wo||[]) as any[]).map(String));
  return HOOKS.hideNow(di).filter((x:any)=>x.on!==was.has(x.k)).map((x:any)=>({
    entry:{addr:`hide:${di}.${fp(x.k)}`,kind:'hide',from:x.on?'shown':'hidden',to:x.on?'hidden':'shown'} as DeltaEntry,
    k:x.k,hidden:x.on,code:x.code,who:x.who,msg:x.msg,sev:x.sev,key:x.key}));}
function hideDelta(di:any):DeltaEntry[]{ return hidePending(di).map((x:any)=>x.entry); }
/* ONE REPAINT READS EACH DAY'S COMPARISON ONCE (Fable F9, 25 Sep 26 — measured: five published days signed through
   the app's selects cost one edit ~116 ms more at the phone's 4× slowdown, because D103's binding reads the whole
   pending comparison and a day's head, sign-off line and marker each asked for it several times). Inside
   publishReadPass — the day and board string builders, which write nothing — the canonical comparison, the counting
   items and the signature binding are worked out once per day and reused; keyed by the day OBJECT as well, so a
   preview's snapshot swap (withDaySnap replaces DAYS[di]) can never read the live day's answer, or the reverse.
   Outside a pass every call computes afresh, exactly as before. The same shape as oilev.ts oilReadPass. */
let PUB_PASS:Map<string,{d:any,v:any}>|null=null;
export function publishReadPass<T>(fn:()=>T):T{const outer=PUB_PASS; if(!outer)PUB_PASS=new Map();
  try{return fn();}finally{if(!outer)PUB_PASS=null;}}
function passMemo<T>(kind:string,di:number,calc:()=>T):T{
  if(!PUB_PASS)return calc();
  const k=kind+di, hit=PUB_PASS.get(k);
  if(hit&&hit.d===DAYS[di])return hit.v;
  const v=calc(); PUB_PASS.set(k,{d:DAYS[di],v}); return v;}
/* the publish trigger + every publication affordance (P2-02/P2-07): a published
   day has changes iff its normalized delta is non-empty. Derived SOLELY from
   dayDelta — the one authority for eligibility, the panel counts and the stored
   diff (F-02). The old digest fast-path is gone (P2-IMPL-07): the positional
   digest flips on a reorder whose EFFECTIVE display order is unchanged (a ground
   move a gman/time-sort compensates), which enabled a zero-change AL the panel
   then offered no way to publish. dayDelta already gates on dayApproved + a
   resolvable issued snapshot, so this reads straight through it. */
export function dayHasChanges(di:any):boolean{di=+di;return dayDelta(di).length>0;}
/* THE "NOT YET SIGNED" MARKER (published-schedule flagging, §6/§14.5). Shown to
   EVERYONE on a published day whose live working copy diverges from its signed
   version — i.e. an unpublished amendment exists. Derived from the canonical delta
   (dayHasChanges), NEVER from SCHED.pending marks (which survive a file-then-unfile
   round trip), and MUST be read on the LIVE day, before any withDaySnap swap (inside
   the swap the day diffs against itself and reads clean). A never-published day has
   no signed version to diverge from, so the marker is a published-day thing only. */
export function notYetSigned(di:any):boolean{di=+di;return dayApproved(di)&&dayHasChanges(di);}
/* the number of unpublished edits a "Load onto working copy" would DISCARD — the
   count the recovery confirm shows and the recovery handler acts on. ONE authority
   (P2-IMPL-09): the two button renderers (ui/html.ts week, ui/SchedBoard.tsx board)
   and the handler (ui/interactions.ts) all read this, so the confirmed number and
   the discarded number can never drift, and none of them re-derives it from a live
   pending count (which a canonical-only change leaves at 0, and which withDaySnap
   zeroes during a preview render). MUST be read on the LIVE day, before any
   withDaySnap swap. */
/* `toVer` — the version the load will put on the working copy (the one being looked at); unnamed, the current one. It
   decides the HIDES half only: the load sets the day's hides to THAT version's, so of the PENDING hides (hidePending —
   the unpublished ones) it replaces each whose state that version does not share. Loading an older version whose hides
   the working copy already matches replaces none (Astra's scenario design, 1 Oct 26: it said "Discard 1 edit" and
   discarded nothing) — and a hide that is already PUBLISHED is never "your unpublished edit", however it differs from
   the version loaded (the walk, 1 Oct 26: counted as every difference from that version, a look at the Original with
   nothing pending read "1 pending" and "Discard 1 edit & load"). The content half is unchanged. */
export function dayDiscardCount(di:any,toVer?:any):number{di=+di;
  /* CONTENT ONLY — the count of working-draft edits that "Load onto working copy"
     actually DISCARDS. Recovery replaces DAYS (content) but NOT the global input
     filing state, so the filing axis must be EXCLUDED here or the confirm claims
     to discard a filing change it then leaves in place (P2-REREVIEW-08). Publish
     eligibility (dayHasChanges/dayDelta) still counts filing — that IS a real
     divergence — but it is retained across a recovery, not discarded. */
  if(!dayApproved(di))return 0;
  const ver=dayCurVer(di), snap=ver!=null?daySnapOf(di,ver):null;
  if(!snap||!snap.d)return 0;
  /* the DECISIONS half of the OIL block is day content — a recovery replaces it
     with the snapshot's, so it counts here. The DERIVED half (the input
     projection, the frozen sentinel membership) is not: recovery re-derives it
     from the live inputs and roster, exactly as the filing axis is retained. */
  const decDrop=oilDecisionsKey((DAYS[di]||{}).oild)!==oilDecisionsKey((snap.d||{}).oild)?1:0;
  /* counted in the ONE unit (D109): a man moved is one edit here too, as on the day head — and, since the load puts
     back what the version had filed (D98, drafts.ts loadVersionToWorkingCopy), each request filing it will put back
     is an edit it replaces too (the filing axis was excluded while the load left filings alone, P2-REREVIEW-08).
     Only those it CAN put back: one it must leave (it also covers another published day, or its row is landed
     elsewhere) is not replaced, so it is not counted. And a request's row and its filing, both put back, are ONE edit —
     the pairing the day head counts in (D114; the D114 check found this read 2 beside the day head's 1). */
  /* measured against the day as the load will LEAVE it (D175): a row whose request now stands on another day is not
     put back, so the edit that took it off Monday is not replaced — counting it read "Discard 1 edit" for a load that
     discards nothing */
  /* …AND as the working-out after it leaves it ([DB-READINESS] phase 6 (c) — Fable's round-2 F5; drafts.ts dayAsLoadLeaves):
     a deleted man stripped, the rows the holder brings back `kept`, a row re-made for what its request has changed since
     the version (a hand-over), and a request filed since landed again — none of those is discarded by the load */
  const after0=HOOKS.dayAsLoadLeaves?HOOKS.dayAsLoadLeaves(di,snap.d):(()=>{const left=rowsLeftOut(di,snap.d);return left.length?leaveRowsOut(JSON.parse(JSON.stringify(snap.d)),left.map((x:any)=>x.id)):snap.d;})();
  /* the filings are planned against the version's day with its rows as they went out — a row issued `kept` (dead) is not
     "landed" — exactly as the load plans them, before it marks `kept` anew (drafts.ts loadVersionToWorkingCopy; the FULL
     check's walk K2: counted against the worked-out day, the filing it puts back went uncounted and the button said the
     day "is already at" its version) */
  const asIssued=(()=>{const left=rowsLeftOut(di,snap.d);const c=JSON.parse(JSON.stringify(snap.d));return left.length?leaveRowsOut(c,left.map((x:any)=>x.id)):c;})();
  /* …AND WITH THE REQUESTS IT PUTS BACK OFF THE PROGRAMME, OFF IT ([LW-OD-DISCARD-COUNT] — the M3 batch's third code read,
     26 Oct 26). The working-out above lands a row for a request still carrying its programme filing — it does not simulate
     the filings the load puts back — so an overseas duty published under Unavailable and since moved onto the Ground
     Programme (D1393) stood in that day as a stand-in row beside the real one: "1 pending", "Discard 2 edits"; a course
     the same (D1381, D1389). The plan is built first, and each request it files back under Unavailable ('u'), parks ('r'),
     or — an overseas duty, which stands under Unavailable with no mark — puts back unmarked, loses its standing rows from a
     copy of the day; its row and its filing are then one edit, as the day head counts them (D109, D114). */
  const plan0=filingRestorePlan(di,snap.fil,asIssued);
  const offProg=new Set<string>(plan0.put.filter((p:any)=>{const w=String(p.want||'');return w==='u'||w==='r'||(w===''&&isOD(p.inp.type));}).map((p:any)=>String(inpId(p.inp))));
  /* …AND EACH THE LOAD'S RECONCILE TAKES OFF THE PROGRAMME ([LW-LOAD-RELAND-RID], 26 Oct 26): a request on the programme
     ('g') whose row no loaded day holds once the version's day is in is unfiled there (drafts.ts loadVersionToWorkingCopy →
     slots.ts reconcileDayFiling — "on the programme with no row is a lie"), and an overseas duty loses its Ground mark with
     it unless the version had it on the programme. One the plan leaves as filed — a three-day overseas duty, which covers
     Thursday and Friday too — is unfiled all the same; where it can no longer stand on the programme it does not land
     again, so its row goes with the load: one edit, never the 0 a landing simulated from its old filing gave (nor the 2 a
     row re-landed under another name gave). An activity unfiled so lands again, fresh, and keeps its row. */
  {const dt=(DAYS[di]||{}).dt; if(dt!=null)inputsOnFirstDay(UNIT).forEach((r:any)=>{   // the landing squadron's (Fable's read F1, 22 Nov 26)
    if(!r||r.acc!=='g'||!inputCoversDate(r,dt)||inputProtected(r))return;
    const id=String(inpId(r));
    if(DAYS.some((d0:any,j:number)=>!!standsOn(j===di?asIssued:d0,id,r)))return;
    const was=String(((snap.fil||{})[id])||'');
    const left={...r}; delete left.acc; if(isOD(r.type)&&was!=='g')delete left.odGround;
    if(!goesOnProg(left))offProg.add(id);
  });}
  const after=offProg.size&&after0&&Array.isArray(after0.ground)?{...after0,ground:after0.ground.filter((r:any)=>!(r&&!r.kept&&offProg.has(String(r.src))))}:after0;
  const filOf=(p:any)=>({addr:`inp:${di}.${inpId(p.inp)}`,kind:'input',from:String(p.want||''),to:String(p.inp.acc||'')});
  /* [DISCARD-FILING-NOOP] (the one-rule walk, F1/F8, 12 Oct 26): a request filed since the version, put back "fresh",
     lands again in the working-out after the load (drafts.ts dayAsLoadLeaves — "a request filed since landed again"), so
     the load discards nothing of it: counting it read "Discard 1 edit & load" for a load that changed nothing */
  const relands=(id:any)=>['ground','allhands'].some((k:string)=>((after&&after[k])||[]).some((r:any)=>r&&r.src===id&&!r.kept));
  const edits=counting().load({di,after,put:plan0.put,filOf,relands});
  /* …and each PENDING hide the load will undo: it puts the day's hides back to the LOADED version's (drafts.ts
     loadVersionToWorkingCopy, D98), so a hide or a flag-again not yet published is an edit it replaces — unless that
     version already has the warning the way the working copy has it ([WARN-HIDE-KEPT]). A saved plan carries no hides
     and changes none. */
  const tsnap:any=toVer==null||String(toVer)===String(ver)?snap:(String(toVer).slice(0,2)==='d:'?null:daySnapOf(di,toVer));
  const twas=tsnap&&tsnap.w?new Set<string>(((tsnap.w.wo||[]) as any[]).map(String)):null;
  const hides=twas?hidePending(di).filter((x:any)=>twas.has(x.k)!==x.hidden).length:0;
  return edits+decDrop+hides;}
/* a filing the load would "put back" and which lands again is nothing discarded ([DISCARD-FILING-NOOP], above) — an
   overseas duty the load takes off the programme does not land again (D1393 — the narrow read's N4) */
const staysAsIs=(p:any,relands:(id:any)=>boolean)=>String(p.want||'')===''&&relands(inpId(p.inp))&&!isOD(p.inp.type);
/* OFF: the edits a load puts back, in the unit of before */
function loadEditsBefore({di,after,put,filOf,relands}:LoadEdits):number{
  const units:any[]=canonicalUnits(after,DAYS[di],di);
  const lone=put.filter((p:any)=>{
    if(staysAsIs(p,relands))return false;
    const u=requestRowUnit(units,inpId(p.inp),String(p.want||''),String(p.inp.acc||''),after,DAYS[di]);
    if(u){u.inp=filOf(p);return false;}
    return true;});
  /* …AND IN THE SAME UNIT AS THE DAY HEAD FOR A SHARED INPUT (owner D736; the plan §4.8 — "Discard N edits shares the
     fold, not the number"): the same fold over what THIS load would really put back. A whole one row taken off since
     is ONE edit discarded; a re-time made on the schedule is none (the load re-makes the row from the live request)
     while it is one change waiting. */
  const its:any[]=units.map((u:any)=>({...u,axis:'content'})).concat(lone.map((p:any)=>({kind:'input',axis:'filing',addr:'',jump:[],keys:[],entry:filOf(p)})));
  /* (an input is one row now — the one-rule build, step 2 (e): there is nothing left to fold) */
  return its.length;}
/* ON: the same edits through the day head's own body — an input's record is not the load's to change, so only where it
   stands moves */
function loadEditsByUnit({di,after,put,filOf,relands}:LoadEdits):number{
  return pendItemsOf(after,DAYS[di],di,put.filter((p:any)=>!staysAsIs(p,relands))
    .map((p:any)=>({id:String(inpId(p.inp)),fil:filOf(p),was:{...p.inp,acc:String(p.want||'')},now:p.inp}))).length;}
/* WHAT A LOAD CAN PUT BACK OF A VERSION'S FILINGS (owner, D98, 25 Sep 26 — "if the change results in going back to the
   same as the published schedule … it shouldnt show as pending"). For every request covering this day: the state
   the version froze (`fil`, snapshot's filing fingerprint; absent = fresh), set only where it can be true without
   moving anything else — a request's filing is ONE value for every day it covers (INPUTS.acc), and loading one day
   must never change another (AM1; Fable F3, Astra 3):
     · "on the programme" ('g') only where its row is on a loaded day — the load has just put the version's rows back;
     · never away from 'g' while its row stands on a loaded day (a request accepted onto another day stays there);
     · never for a request that covers ANOTHER loaded day at all — its one filing value is that day's too.
   Returns what to set (`put`) and what must be left as filed (`left`, by input id) — the load says so. Pure; the
   load applies it (drafts.ts), and the discard count above counts it, so the confirm and the load agree. `dayAfter`
   is this day as the load will leave it (the version's content) — the discard count asks BEFORE the load, when the
   row it will put back is not on the live day yet; the load itself asks after, with the day already replaced. */
export function filingRestorePlan(di:any,fil:any,dayAfter?:any):{put:Array<{inp:any,want:string}>,left:string[]}{di=+di;
  const dt=(DAYS[di]||{}).dt, put:any[]=[], left:string[]=[];
  if(dt==null)return {put,left};
  inputsOnFirstDay(UNIT).forEach((inp:any)=>{   // the landing squadron's (Fable's read F1, 22 Nov 26)
    if(!inputCoversDate(inp,dt))return;
    /* an overseas duty on the Ground Programme keeps that by a mark (D1393 — engine/inputs.ts odOut): its filing is 'g'
       with or without the week's own mark (the fresh code read's F1) */
    const id=inpId(inp), want=String(((fil||{})[id])||''), cur=String(inp.acc||(isOD(inp.type)&&inp.odGround?'g':''));
    if(filingSame(fil,id,cur))return;   // D174: a request the version never held, taken off since, stays taken off — never back to a fresh one that flags
    if(inputProtected(inp))return;   // a quarantined week's request is never touched — in the one plan both callers read (Fable's read, #2)
    /* ITS row — on a day it covers. A DEAD kept row (a version's row on a day the request no longer covers, D363) carries
       its id but is not its row, and must not read as "landed" here: the load would leave the issued filing as filed
       (D98). Its current filing is not asked — that is what this plan is about to set ([DB-READINESS] phase 6 (c), the
       FULL check: Astra's scenario design §3 B). */
    /* …and never a row carrying `kept` — on another day a dead one (the view clears the mark from a row that can stand);
       in the incoming version its row as it went out, dead at issue — so a version issued with its row dead and the
       request filed under Unavailable puts both back (the FULL check, Astra's final read #2) */
    const has=(d:any)=>!!d&&inputCoversDate(inp,d.dt)&&((d.ground)||[]).some((g:any)=>g&&g.src===id&&!g.kept);
    const landed=DAYS.some((d0:any,j:number)=>has((j===di&&dayAfter)?dayAfter:d0));
    if(want==='g'?!landed:landed){left.push(id);return;}
    /* AN OVERSEAS DUTY WHOSE ROW STANDS IN ANOTHER WEEK (D1393 — the third read's find): its Ground mark is one value for
       every week, so taking it off here takes its row off there; one day's load never moves another (AM1) — left as filed */
    if(isOD(inp.type)&&inp.odGround&&!inp.acc&&want!=='g'&&rowElsewhere(id,inp)!==null){left.push(id);return;}
    /* the version's OWN row for it stands on this very day: "on the programme" is then the fact, whatever other day the
       request also covers — leaving it "taken off" beside its standing row would be the dangling state P2-REV2-05
       forbids the other way round, and the next AL would freeze it (Fable's code read, #1). The other day reads it too;
       the load names that (LOADMOVED). */
    if(want==='g'&&has((dayAfter||DAYS[di]))){put.push({inp,want});return;}
    /* a request's filing is ONE value for every day it covers, so changing it changes every other loaded day it
       covers too — their pending count, their flags, a waiting change on their working copy (walker B3, 25 Sep 26:
       comparing only with the other day's ISSUED state let a load of Monday silently clear Tuesday's waiting change).
       One day's load never moves another day (AM1): such a request is left as filed, and the load says so. */
    if(DAYS.some((d:any,dj:number)=>dj!==di&&d&&inputCoversDate(inp,d.dt))){left.push(id);return;}
    put.push({inp,want});
  });
  return {put,left};}
/* ONE REQUEST, ONE ROW (owner, D175, 25 Sep 26 — "2. Ok"). A whole-day replacement — loading a version onto the working
   copy, switching to a parked plan — installs a day that may hold the row of a request that has since been put on
   ANOTHER loaded day (✕ on Monday, Accept onto Tuesday, then Monday's older version loaded: Astra's d114 read, Finding
   2). Installed whole, the request stood on two days' programmes, a later ✕ removed only the first, and the orphan left
   behind read two pending. acceptInput has always kept one row per request; this is that rule for the replacements:
   the incoming day leaves such a row OUT, and the door names it — the way the load already leaves a filing it cannot
   set as filed (LOADLEFT), and never by moving the other day (AM1). Returns, per request, the other loaded days its row
   stands on (by index); empty when nothing would stand twice. Pure: the load and the switch apply it (drafts.ts), and
   the load's discard count above counts against it, so the confirm and the load agree. */
/* …AND ON ANOTHER WEEK ([REQ-ORPHAN-ROW], 28 Sep 26 — Fable's G3, F15): a request covering Sun 19 – Mon 20 Jul has one row,
   and it may stand in the OTHER week (weekstash.ts rowElsewhere, read-only). A load or a switch that would bring back a
   copy of it here leaves it out the same way and names that day ("it is on Sun 19 Jul's programme") — `away`.
   A SAVED WEEK THE REQUEST COVERS THAT CANNOT BE READ FAILS CLOSED (Astra's final read #1, 28 Sep 26 — the plan's §9): its
   row may be there, so the incoming copy is left out too and the sentence says the week could not be read (`away`
   'unreadable') — a second row on an unknown is the harm; a row left out is put back by Accept once the week is loaded.
   Narrowed to the weeks the request covers (its request is found by id), so one damaged week blocks only its own. */
export function rowsLeftOut(di:any,dayIn:any):Array<{id:string,days:number[],row:any,away?:string}>{di=+di;const out:any[]=[];
  ((dayIn&&dayIn.ground)||[]).forEach((r:any)=>{const id=r&&r.src; if(!id||out.some((x:any)=>x.id===String(id)))return;
    const days=DAYS.map((d:any,dj:number)=>(dj!==di&&d&&standsOn(d,id))?dj:-1).filter((dj:number)=>dj>=0);   // STANDS there — a dead kept row does not
    if(days.length){out.push({id:String(id),days,row:r});return;}
    const inp=(INPUTS as any[]).find((x:any)=>x&&String(inpId(x))===String(id));
    const w=rowElsewhere(id,inp);
    if(w==='unreadable')out.push({id:String(id),days:[],row:r,away:'unreadable'});
    else if(w)out.push({id:String(id),days:[],row:r,away:w.iso});});
  return out;}
/* take those rows out of a day object (a clone the caller owns — never an issued snapshot or a parked plan's record) */
export function leaveRowsOut(d:any,ids:string[]){
  if(d&&ids.length&&Array.isArray(d.ground))d.ground=d.ground.filter((r:any)=>!(r&&r.src&&ids.includes(String(r.src))));
  return d;}
/* THE ONE PLACE records are found by identity (§1, P2-R2-05/P2-R3-03). `ver` is
   a verId (`iso#seq`) — the Original is `iso#0`, an AL is `iso#seq`. It also
   still resolves a `d:<id>` DRAFT blob (unchanged). It MUST validate that the
   identity belongs to the requested day AND — when a `weekKey` is passed — to
   that week: the flat `als` list no longer implies day-membership, and a
   self-consistent book filed under the WRONG week key would otherwise be
   credited to the wrong dates. A legacy bare number / 'orig' is NOT resolved
   here — an old-format book is quarantined at load (§5), never reaching this
   resolver as authoritative. Returns null for a cross-day / cross-week /
   malformed / foreign id, never a wrong day's snapshot. */
export function daySnapIn(sc:any,di:any,ver:any,weekKey?:any){di=+di;
  /* 'd:<id>' — a pre-publish DRAFT blob (engine/drafts.ts; SCHED.drafts rides
     this object so it undoes with everything else). Resolved here so the whole
     preview machinery — withDaySnap, dayPreviewHTML, DPREV, prunePreviews —
     works on a draft with no second code path; the empty changes slice is the
     truth, a draft has no issued marks by definition. Resolving to null once
     the draft is deleted (or undone away) is what lets prunePreviews drop a
     stale draft preview exactly like a stale AL one. */
  if(typeof ver==='string'&&ver.slice(0,2)==='d:'){
    const t=((((sc&&sc.drafts)||{})[di])||[]).find((x:any)=>'d:'+x.id===ver);
    return t?{d:t.d,c:{}}:null;}
  /* a verId is the ONLY other accepted shape — a bare number/'orig'/foreign
     string resolves to null (quarantined-book back-compat is a load-time
     concern, §5, not this authoritative resolver). Validate the SYNTAX strictly
     (§1, P2-REREVIEW-11): parseVerId coerces, so `iso#` (→ seq 0), `iso#-1`,
     `iso#1.5` and a non-date left part would otherwise resolve — isValidVerId
     rejects them (real ISO date + nonnegative safe-integer sequence). */
  if(typeof ver!=='string'||!isValidVerId(ver))return null;
  const {iso,seq}=parseVerId(ver);
  /* week-key validation: the id's ISO date must BE this day in the passed week
     (live = CURWEEK, stash = the stash's own key). Skipped only when no key is
     threaded (identity-only, e.g. the live delta's internal read). */
  if(weekKey!=null&&iso!==dayIso(weekKey,di))return null;
  if(seq===0){
    const o=((sc&&sc.orig)||{})[di];
    return (o&&o.id===ver)?o:null;   // exact Original-id match — not "any id ending #0"
  }
  const r=((sc&&sc.als)||[]).find((a:any)=>a&&a.id===ver&&+a.di===di&&a.iso===iso&&+a.seq===seq);
  return (r&&r.snap&&r.snap.d)?r.snap:null;}
export function daySnapOf(di:any,ver:any){return daySnapIn(SCHED,di,ver,CURWEEK);}
export function dayVersions(di:any){di=+di;
  const v:any[]=['live'];
  const o=(SCHED.orig||{})[di]; if(o&&o.id)v.push(o.id);
  SCHED.als.filter((a:any)=>+a.di===di&&a.snap&&a.snap.d).slice().sort((a:any,b:any)=>+a.seq-+b.seq).forEach((a:any)=>v.push(a.id));
  return v;}
/* the label a verId reads as: 'Live' for the live working copy, else the
   sequence's per-day label ('Original', 'AL1' …). Draft ('d:<id>') vers are
   relabelled by drafts.ts:draftVerLabel BEFORE they reach here. */
export function verLabel(ver:any){return ver==='live'?'Live':verSeqLabel(verSeq(ver));}
/* HIS SEVEN ([AL-LOOK], D2619, 26 Nov 26 — the try-out's swatches he tapped in): AL1 lemon · AL2 orange · AL3 mint ·
   AL4 lilac · AL5 green · AL6 azure · AL7 pink. AL2 stays orange though Personal Inputs shares it (D2738); AL5 stays
   green (D2736); no colour-blind switch (D2735). Pink is the last entry, which alColor() also hands to any AL past the
   palette: AL8 and every later one share AL7's pink (D2619, D2982 — set aside D362's "AL7's orange"). Every entry
   still reads under dark ink (#08131b), the version tag's letters (publish.test.ts holds 4.5:1).
   Must stay in step with the [data-alc="n"]{--alc:…} rules in the stylesheet (ui/al-colours-css.test.ts holds it). */
export const AL_COLORS:any[]=['','#F8F337','#FF9548','#4FEBC8','#D9B3FF','#3DE86B','#19AFFE','#FF7FC4'];
export function alColor(n:any){return AL_COLORS[n]||AL_COLORS[AL_COLORS.length-1];}
export function pendCount(){return Object.keys(SCHED.pending).length;}
/* alAttr runs per cell on every repaint — thousands of calls — so its
   "nothing is marked anywhere" short-circuit must not allocate. Object.keys().length
   builds a whole array each call; a for-in with an early return does not. The
   hasOwnProperty guard keeps it EXACTLY equivalent to the old Object.keys check —
   own keys only, ignoring any inherited enumerable property — so a polluted
   Object.prototype can never leak a phantom mark into the byte-compared HTML
   (Astra RID-REV2-02). */
function bookEmpty(){const H=Object.prototype.hasOwnProperty;for(const k in SCHED.changes)if(H.call(SCHED.changes,k))return false;for(const k in SCHED.pending)if(H.call(SCHED.pending,k))return false;return true;}
/* A deletion has no live cell left to carry its amendment mark. Reusing the
   deleted address would tint whatever row shifted into it, so removals use an
   inert synthetic key instead: del:DAY.SEQ.KIND. The day stays first after
   the prefix, which lets every existing day filter, snapshot and AL path
   treat it like an ordinary key; SEQ is derived from live/history keys, so it
   survives publish, unpublish, rollback and undo without extra counter state.
   KIND is controlled vocabulary for the AL panel, never user-entered text. */
export const DELETE_LABELS:any={line:'line',wave:'wave',note:'note',programme:'programme item',dutyblock:'duty block',duty:'duty row',sim:'sim row',ground:'ground item'};
export function isDeleteKey(key:any){return /^del:\d+\.\d+\.[a-z]+$/.test(String(key));}
export function deleteLabel(key:any){const k=String(key).split('.').pop()||'';return DELETE_LABELS[k]||'item';}
export function deleteCount(keys:any){return (keys||[]).filter(isDeleteKey).length;}
export function inputActionCount(keys:any){return (keys||[]).filter((k:any)=>/^inp:\d+\./.test(String(k))).length;}
function syntheticKey(prefix:any,di:any,kind:any){di=+di;
  const p=`${prefix}:${di}.`,keys=Object.keys(SCHED.pending||{}).concat(Object.keys(SCHED.changes||{}));
  (SCHED.als||[]).forEach((a:any)=>keys.push(...(a.keys||[])));
  let n=0;keys.forEach((k:any)=>{if(String(k).indexOf(p)!==0)return;const x=+String(k).slice(p.length).split('.')[0];if(isFinite(x)&&x>n)n=x;});
  return `${p}${n+1}.${kind}`;}
export function deletionKey(di:any,kind:any){kind=DELETE_LABELS[kind]?String(kind):'programme';return syntheticKey('del',di,kind);}
/* REORDERS ON A PUBLISHED DAY use an inert synthetic key too — mov:DAY.SEQ.KIND
   — for the same reason deletions do, plus one specific to reordering (owner,
   31 Aug 26 — a reported bug). Every mover in engine/reorder.ts used to record a
   move by marking the moved row's own head FIELD key (wl:di.to, dr:di.wi.to.role
   …) pending. That works while the swapped rows carry DIFFERENT values there, but
   reconcileIssuedMarks (engine/drafts.ts) then drops any pending field key whose
   live value equals the issued value — so reordering two rows that happen to read
   the SAME at that head (two unnamed waves, two same-role duty rows) had its only
   mark reconciled away: the day read "no changes" and the move reached no AL, even
   though the printed order really had changed. A structural mov: key sidesteps the
   value comparison entirely (reconcile skips it by name, like del:/inp:), so a move
   of an ISSUED row always counts. It is minted ONLY on a published day and ONLY for
   a row that was actually issued — a still-draft added row reordered then deleted
   before its AL is the same net no-op it always was (reorder.ts's `done` gates on
   SCHED.added, so no mov: is minted there). Rides every day filter, snapshot, AL
   and undo path as an ordinary key, exactly as del: does. */
export const MOVE_LABELS:any={wave:'wave',formation:'formation',aircraft:'aircraft',duty:'duty row',dutyblock:'duty block',sim:'sim row',ground:'ground item',programme:'programme item',note:'note'};
export function isMoveKey(key:any){return /^mov:\d+\.\d+\.[a-z]+$/.test(String(key));}
export function moveLabel(key:any){const k=String(key).split('.').pop()||'';return MOVE_LABELS[k]||'item';}
export function moveCount(keys:any){return (keys||[]).filter(isMoveKey).length;}
export function moveKey(di:any,kind:any){kind=MOVE_LABELS[kind]?String(kind):'item';return syntheticKey('mov',di,kind);}
export function markMove(di:any,kind:any){const key=moveKey(di,kind);markEdit(key);return key;}
/* the added-marker is stored rid-anchored (ridWriteKey self-heals a just-added
   row's missing id). Returns the STORED (rid) key, so a caller that indexes
   SCHED.added by the return value stays correct across any later splice. */
export function trackStructuralAdd(key:any){if(!key)return '';SCHED.added=SCHED.added||{};const rk=ridWriteKey(String(key),DAYS);SCHED.added[rk]=1;return rk;}
/* flashAdded gets the POSITIONAL key untranslated — paintFreshAdds matches it
   against the row's data-bfld DOM attribute, which the renderer builds from the
   loop index, never from a rid. */
export function markStructuralAdd(key:any){const rk=trackStructuralAdd(key);markEdit(key);HOOKS.flashAdded(key);return rk;}
export function structuralAddExists(key:any){
  /* the stored key is rid-anchored; resolve it to the CURRENT positional
     address first (null → the row is gone → it no longer exists). A NONROW
     note key and a legacy positional key pass through posKey unchanged. */
  const pk=posKey(key,DAYS); if(pk===null)return false;
  const s=String(pk),c=s.indexOf(':'),p=c<0?'':s.slice(0,c),a=(c<0?s:s.slice(c+1)).split('.'),di=+a[0],d=DAYS[di];
  if(!d)return false;
  if(p==='wl')return !!(d.waves||[])[+a[1]];
  if(p==='ff'){const w=(d.waves||[])[+a[1]];return !!(w&&(w.formations||[])[+a[2]]);}
  if(p==='fr'){const w=(d.waves||[])[+a[1]],f=w&&(w.formations||[])[+a[2]];return !!(f&&(f.aircraft||[])[+a[3]]);}
  if(p==='dn')return +a[1]<(d.notes||[]).length;
  if(p==='ap')return !!(d.allhands||[])[+a[1]];
  if(p==='dl')return !!(d.dutywaves||[])[+a[1]];
  if(p==='dr'){const b=(d.dutywaves||[])[+a[1]];return !!(b&&(b.rows||[])[+a[2]]);}
  if(p==='sr')return !!(((d.sims||{})[String(a[1])]||[])[+a[2]]);
  if(p==='g'||p==='gr')return !!(d.ground||[])[+a[1]];
  return false;
}
/* Whether the structure being removed was present in the day that is
   currently issued. Add -> delete before the next AL is a net no-op, not a
   removal. SCHED.added carries each draft addition's structural key through
   every reorder; issue clears it and unpublish restores it. The frozen issued
   snapshot remains the fallback for legacy/session data without that marker.
   Accepted Ground inputs also pass their stable source token. */
export function deletionWasIssued(di:any,kind:any,...at:any[]){di=+di;
  const added=SCHED.added||{};
  /* the identity keys below are BUILT positional from live indices; SCHED.added
     is now rid-anchored, so translate each built key before the lookup. `issued`
     is computed before the delete splice (board.ts / slots.ts), so the live rows
     still resolve. A note key (dn:) passes through ridKey unchanged. */
  const has=(...keys:any[])=>keys.some((k:any)=>!!added[ridKey(k,DAYS)]);
  if(kind==='line'&&has(`wl:${di}.${+at[0]}`,`ff:${di}.${+at[0]}.${+at[1]}.cs`,`fr:${di}.${+at[0]}.${+at[1]}.${+at[2]}`))return false;
  if(kind==='wave'&&has(`wl:${di}.${+at[0]}`))return false;
  if(kind==='note'&&has(`dn:${di}.${+at[0]}`))return false;
  if(kind==='programme'&&has(`ap:${di}.${+at[0]}.prog`))return false;
  if(kind==='dutyblock'&&has(`dl:${di}.${+at[0]}`))return false;
  if(kind==='duty'&&has(`dl:${di}.${+at[0]}`,`dr:${di}.${+at[0]}.${+at[1]}.role`))return false;
  if(kind==='sim'&&has(`sr:${di}.${String(at[0])}.${+at[1]}.label`))return false;
  if(kind==='ground'&&has(`gr:${di}.${+at[0]}.prog`,`g:${di}.${+at[0]}`))return false;
  if(!dayApproved(di))return true;
  const ver=dayCurVer(di),snap=ver!=null?daySnapOf(di,ver):null,d=snap&&snap.d;
  if(!d)return true;
  if(kind==='ground'&&at[1]!=null)return (d.ground||[]).some((r:any)=>r&&r.src===at[1]);
  /* The snapshot is indexed by the LIVE index, and a reorder makes the two
     diverge: add a draft row, Sort all, and the issued rows can sit at
     indices the shorter issued snapshot never had — so the lookup answered
     "never issued" about a row the squadron holds a printed copy of, and
     its removal reached no AL (audit, 12 Aug 26). The identity checks above
     have already said this row is NOT one of the outstanding draft adds, so
     when its index runs past the snapshot's tail while the live section is
     longer than the issued one, the surplus is exactly those draft adds and
     THIS row must be issued: say so. An in-range hit keeps the plain
     positional answer, which is also the whole story for legacy/session
     data that predates the identity markers. */
  const sectOf=(day:any):any[]=>{
    if(!day)return [];
    if(kind==='wave')return day.waves||[];
    if(kind==='line'){const w=(day.waves||[])[+at[0]],f=w&&(w.formations||[])[+at[1]];return (f&&f.aircraft)||[];}
    if(kind==='note')return day.notes||[];
    if(kind==='programme')return day.allhands||[];
    if(kind==='dutyblock')return day.dutywaves||[];
    if(kind==='duty'){const b=(day.dutywaves||[])[+at[0]];return (b&&b.rows)||[];}
    if(kind==='sim')return ((day.sims||{})[String(at[0])])||[];
    if(kind==='ground')return day.ground||[];
    return [];
  };
  const ix=kind==='line'?+at[2]:(kind==='duty'||kind==='sim')?+at[1]:+at[0];
  if(!isFinite(ix))return true;
  const was=sectOf(d);
  if(ix<was.length&&(kind==='note'||!!was[ix]))return true;
  return sectOf(DAYS[di]).length>was.length;
}
/* DELETE CLEANUP (addressing-by-rid finding 2). A deleted row's stored marks
   have no live cell left to carry them, and — because keys are rid-anchored and
   keys.ts's renumber is now inert on them — nothing renumbers them away either.
   So the real delete sites (board.ts, slots.ts:unacceptInput) capture the
   removed ROOT rid(s) BEFORE the splice and call this after: it drops every
   stored key whose ancestry PATH contains one of those rids. Ancestor-retaining
   keys mean a deleted PARENT rid alone sweeps its children (their keys carry the
   parent rid), so only the root rid(s) need capturing.
   Scoped to the LIVE book (pending/changes/added) ONLY — NEVER an issued AL's
   diff or snap.c (Astra RID-R5-03 ≡ Fable #1): a deleted row is routinely
   RESURRECTED by switching to a parked draft that still holds it, after which
   rebaseDayPending re-tints it from snap.c. Emptying the frozen AL record would
   strand a tint that outlives its issue. Left intact, a stale AL entry on a day
   whose row is gone is inert (structuralAddExists is posKey→null→false). */
export function dropRowMarks(rids:any){
  const set=new Set((rids||[]).filter(Boolean));
  if(!set.size)return;
  const hit=(k:any)=>String(k).split(/[.:]/).some((seg:any)=>set.has(seg));
  [SCHED.pending,SCHED.changes,SCHED.added].forEach((book:any)=>{
    if(!book)return; Object.keys(book).forEach((k:any)=>{if(hit(k))delete book[k];});
  });
}
export function markDeletion(di:any,kind:any,wasIssued:any=true){if(!wasIssued)return '';const key=deletionKey(di,kind);markEdit(key);return key;}
/* THE FILING MARK IS GONE ([DB-READINESS] group A, phase 6 (b)): a filing under Unavailable is counted from the filing
   itself (filingDelta, above) and never written into a day's book — see engine/slots.ts, where it was written. An `inp:`
   key already in a stored book is inert: no cell carries it, and no count reads it. */
/* record an edit.  `key` is the slot/field address that changed — that single
   item is what gets coloured when the amendment is published.
   `was`/`now` are the edit log's (editlog.ts), and optional for the same
   reason noteChange's are: this function is called three different ways and
   only one of them knows both values. A funnel write passes them; a
   structural mark after an add passes a key alone (there is no "before"); the
   bare epilogue in afterSchedMutate() passes nothing at all. Only the first
   reaches the log, which is what keeps a phantom row off every mutation. */
export function markEdit(key?:any,was?:any,now?:any,field?:EditField){
  /* store the mark rid-anchored (self-healing translate); logEdit translates
     independently on the read side, so it takes the original key. A synthetic
     del:/mov:/inp: key is NONROW and passes through untranslated. */
  if(key){ const rk=ridWriteKey(key,DAYS); SCHED.pending[rk]=1; delete SCHED.changes[rk]; logEdit(key,was,now,field); }
  renderStatus();
  histPush();
}
/* A WAVE'S IN-TIME LINES CHANGED: the one body for every writer of their key (a line typed, added, taken off, dragged; the
   sorts, which hand over no `was` and so log nothing). The history joins the lines with " / ", as "To go out" does (owner
   D4406, 23 Dec 26): joined with a comma, a line split at its comma read the same before and after, and RU's in-time moved
   by an hour on a published day with no line to say so. Lines that hold " / " themselves can hide a split the same way;
   there the comma tells it, and only there. */
/* (`from`: for each line there is now, the place it stood at before, -1 for a new one. The control knows which line it touched, and the list
   alone does not where two read the same: "To go out" names each by its own maker from it, engine/waiting.ts Placed) */
export function markInTimes(di:any,gi:any,was?:string[],from?:number[]){
  const key=`it:${di}.${gi}`; if(!was){markEdit(key);return;}
  const now:string[]=DAYS[di].waves[gi].intimes, sep=was.join(' / ')===now.join(' / ')?', ':' / ';
  markLines(key,was,now,sep,from);
}
/* …and a wave's Traffic lines. No line and one blank line read the same joined, so taking the last blank one off left no history: there
   the blank is said, in "To go out"'s own word for it. */
export function markLines(key:any,was:string[],now:string[],sep:string,from?:number[]){
  const say=(l:string[])=>l.join(sep), blank=(l:string[])=>l.map(x=>x||'(blank)').join(sep), alike=say(was)===say(now);
  markEdit(key,(alike?blank:say)(was),(alike?blank:say)(now),from&&`lines:${from.join()}`);
}
/* THE VERSION ON SCREEN, for "which published marks are older" ([AL-LOOK] step 2 — his D2618, D2970, D2971; the rule
   table: docs/superpowers/briefs/2026-12-01-al-look-step2-table-fable.md). A day's newest amendment is the sequence of
   the version DRAWN for it, never worked out from the marks present (D2971 — an AL that marks nothing leaves every
   earlier mark older): inside a snapshot swap (ui/html.ts withDaySnap — the issued face, a look back on the week or the
   board) the swap's own version, which a look back draws as its newest (D2970); outside one, the day's current
   version. The swap hands its version here, set and restored in its own try/finally: dayCurVer reads the LIVE book,
   which the swap does not replace, so inside a look at AL1 it would answer AL3 and draw AL1's changes as older. A plan
   ('d:<id>') or no version (a draft day) gives null, and null flags nothing. Outside a swap the lookup is remembered
   once per day per read pass (passMemo, keyed by the day AND its day object), never once per cell — alAttr runs
   thousands of times a paint (performance.md Part 1) — and never inside a swap, whose version is already in hand. */
/* one version per DAY, never one slot: a face for Tuesday opened inside a look at Monday keeps Monday's look (the
   step-2 check's note 1 — one slot made Monday's marks read the live version there) */
let FACE:any=null;
export function withFaceVer<T>(di:any,ver:any,fn:()=>T):T{const o=FACE;
  FACE=Object.assign({},o,{[+di]:(typeof ver==='string'&&isValidVerId(ver))?verSeq(ver):null});
  try{return fn();}finally{FACE=o;}}
function faceSeq(di:any){di=+di;if(FACE&&(di in FACE))return FACE[di];
  return passMemo('fs',di,()=>{const v=dayCurVer(di);return v==null?null:verSeq(v);});}
/* the per-item amendment mark, emitted straight into the renderer's HTML.
   A pending edit on a PUBLISHED day is different from draft work: publishing a
   day clears its pending marks (the day goes out as it stands), so anything
   pending on it afterwards is exactly what the next AL will carry. Those keys
   also get data-aln — the per-day sequence they will go out as (nextSeq(di)) —
   so the edit surfaces can paint them in that AL's colour before it exists
   (owner request, Aug 26; the view page ignores the attribute). */
/* [AL-LOOK] THE FIX LIST'S ITEM 7 (1 Dec 26; his D2975, D3011) — EVERY MARKED PLACE OF A LIST. A list of places (a row's
   extras `….x<n>`, a sim's passengers `….pax.<n>`) is trimmed at its end when a place is emptied (slots.ts), so an
   emptied place's mark can sit past the list's length — and not only right after it: a place before it may carry none.
   The indices the book (the issued marks and the waiting ones) holds under the list's prefix, read off ONE index of the
   day's book built once per day per paint (passMemo, keyed by the day on screen, so a look back reads its own book);
   ascending. The caller asks alAttr of each, as before. Nothing at all while the book is empty. */
export function bookTail(prefix:any):number[]{
  if(bookEmpty())return [];
  const di=keyDay(String(prefix)+'0');
  const ix=passMemo('bt',di,()=>{const m=new Map<string,Set<number>>();
    for(const src of [SCHED.changes,SCHED.pending])for(const k of Object.keys(src||{})){
      if(keyDay(k)!==di)continue;const mm=/^(.*\D)(\d+)$/.exec(k);if(!mm)continue;
      const s=m.get(mm[1])||new Set<number>();s.add(+mm[2]);m.set(mm[1],s);}
    return m;});
  const bp=ridKey(String(prefix)+'0',DAYS).replace(/0$/,'');
  return [...(ix.get(bp)||[])].sort((a,b)=>a-b);}
/* a published mark of ALn on a day, older or newest by the version on screen (faceSeq) — alAttr's own string, and the
   one ui/html.ts itMarks gives an in-time line changed at an earlier amendment than its key's latest (the fix reads'
   case A, 1 Dec 26) */
export function alcAttr(di:any,n:any){const f=faceSeq(di);return (f!=null&&+n<f)?` data-alc="${n}" data-alo="1" title="Changed at AL${n}"`:` data-alc="${n}" title="Changed at AL${n}"`;}
export function alAttr(key:any){
  if(!key)return '';
  /* HOT PAINT PATH. The stored book is rid-anchored, so the positional DOM key
     is translated (ridKey, O(depth)) before the lookup. Skip that walk entirely
     when nothing is marked anywhere — a GLOBAL empty check, not a per-day scan
     (Fable #9). On a pristine model (the parity/html gates) this returns '' with
     no walk, so the emitted HTML stays byte-identical. */
  if(bookEmpty())return '';
  key=ridKey(key,DAYS);
  const n=SCHED.changes[key];
  /* [AL-LOOK] (D2618): a mark of an amendment OLDER than the version on screen for its day gains data-alo — the line
     is the newest's alone; a newest mark's string stays exactly as it was */
  if(n)return alcAttr(keyDay(key),n);
  if(SCHED.pending[key]){
    /* an amendment mark only means something once the day is PUBLISHED — it says
       "this differs from the issued document". On a still-draft day nothing has
       been issued, so a pending edit is ordinary draft work, and an amendment-style
       mark on every edit reads as a change to a live schedule and misleads (owner,
       25 Aug 26). Published day → the edit previews the AL it will go out as
       (data-aln, painted in that AL's colour on the edit surfaces); draft day →
       NO mark. History still finds the cell by its own key + the edit log, not by
       this attribute, so the changes list and hover are unaffected. */
    /* the next amendment's number walks the whole amendment list: worked out once per day per paint, never per waiting
       cell (the fix list's item 9, 1 Dec 26; outside a paint, fresh as before) */
    if(dayApproved(keyDay(key))){const di=keyDay(key),x=passMemo('ns',di,()=>nextSeq(di));return ` data-alp="1" data-aln="${x}" title="Edited — goes out as AL${x}"`;}
    return '';
  }
  return '';
}
/* [AL-LOOK] HIS D3013 (30 Nov 26, narrows D1784): A REQUEST ONCE ITS AMENDMENT HAS GONE OUT is marked as any change of
   that amendment, drawn by alAttr's own older rule (faceSeq: the version on screen, D2970, D2971). An input's change files
   no cell key, so the book of marks holds none for it.
   WHICH ROW ([CUT-INPUT-AL-MARK], 24 Dec 26): a row is marked by the last amendment at which WHAT THAT ROW SHOWS changed,
   read from the day's own versions as a wave's Traffic lines are (trafficmarks.ts) — never by an input's id. A person cut
   out of a shared input is folded into that input's one change (D736), so the ids an amendment recorded marked everyone
   still in it and never the one whose row changed; and a leave filed again under a new id lost its mark. An amendment marks
   a row where its version holds MORE rows reading so than the version before it.
   COUNTED, AND NO ROW MARKED — the one list of these cases, waiting (D4498) and once out (D3012, D2971); the change stays in
   the list behind the day's count: a person taken out; one given an input of their own that reads the same that day; one
   moved between two inputs that read alike; an overseas duty rejected and put back; "information only" put on, which this
   row never draws; a second space typed between two words of a remark.
   Nothing stored. A draft day, a plan, the Original: nothing. No title, as the waiting mark has none (the name is a button
   whose title says what a press does). */
const namesInput=(diff:any):boolean=>(diff||[]).some((e:any)=>/^in[pv]:/.test(String((e&&e.addr)||'')));
/* a version's Unavailable rows; null for one that cannot be read, or that froze no inputs */
const verUnavRows=(di:any,ver:any):Map<string,number>|null=>{const sn:any=ver!=null?daySnapOf(di,ver):null;
  return sn&&sn.inp?unavRowKeys(Object.values(sn.inp)):null;};
/* the rows there are MORE of than before; none where either side cannot be read, so it is never read as an empty list.
   Counted, not only looked up: of two rows of one person that read exactly alike, the second added since, both are marked,
   for nobody can tell which is the new one (ruled D4499). */
const rowsGrown=(was:Map<string,number>|null,now:Map<string,number>|null):string[]=>
  was&&now?[...now.keys()].filter((k:string)=>now.get(k)!>(was.get(k)||0)):[];
/* each marked row's amendment, by what the row says, for the rows of version `f`. An amendment whose own record names no
   input changed no row and is passed over: the day is drawn on every edit (performance.md Part 1). Where one that names an
   input has a side that cannot be read, any row may have changed there: the marks found so far are forgotten, never left on
   an older amendment (nothing said rather than a guess), and the walk goes on from there. */
function unavRowSeqs(di:any,f:number):Map<string,number>{
  const out=new Map<string,number>(), read=new Map<number,Map<string,number>|null>();
  const ids=new Map<number,any>(dayVersions(di).filter((v:any)=>v!=='live').map((v:any)=>[verSeq(v),v] as [number,any]));
  const rows=(seq:number)=>{if(!read.has(seq))read.set(seq,verUnavRows(di,ids.get(seq)));return read.get(seq)??null;};
  (SCHED.als||[]).filter((a:any)=>a&&+a.di===di&&+a.seq>=1&&+a.seq<=f&&namesInput(a.diff)).sort((a:any,b:any)=>a.seq-b.seq)
    .forEach((a:any)=>{const was=rows(+a.seq-1),now=rows(+a.seq); if(!was||!now){out.clear();return;}
      rowsGrown(was,now).forEach((k:string)=>out.set(k,+a.seq));});
  if(out.size){const on=rows(f);[...out.keys()].forEach((k:string)=>{if(!on||!on.has(k))out.delete(k);});}
  return out;}
/* `face`: the row as drawn — the record's fields and its one person (inputs.ts facesOf). Worked out once per day and face
   per read pass, never per row. */
export function inpAlAttr(di:any,face:any){
  if(!face||face.person==null||face.person===''||!(SCHED.als||[]).length)return '';
  di=+di;const f=faceSeq(di);if(f==null||f<1)return '';
  const m=passMemo('ia'+f+':',di,()=>unavRowSeqs(di,f));
  const n=m.size?m.get(unavRowKey(face,face.person)):0;if(!n)return '';
  return n<f?` data-alc="${n}" data-alo="1"`:` data-alc="${n}"`;
}
/* …AND WHILE ITS CHANGE WAITS (his D4498, 24 Dec 26 — "A: only Hex's row": a row is marked if, and only if, that person's
   own row is new or reads differently; before, everyone in a shared input was dotted, D1784): does this row wait to go
   out? The same comparison, between the day's current version and the day as it stands —
   what the next amendment would mark, by the entries it would record — so a row dotted now is the row marked once it is
   out. The day may count a change and dot no row, as above. The caller answers for a look, the issued face and a draft
   day (ui/html.ts unavPendAtt). */
export function unavRowWaits(di:any,face:any):boolean{
  if(!face||face.person==null||face.person==='')return false;
  di=+di;
  const m=passMemo('iw',di,()=>new Set<string>(namesInput(dayDeltaCore(di))
    ?rowsGrown(verUnavRows(di,dayCurVer(di)),unavRowKeys(Object.values(dayInputsFrozen(di)))):[]));
  return m.size>0&&m.has(unavRowKey(face,face.person));
}
/* which published days have changes to go out, and which of those are not
   signed right now — the ALPanel's per-day publish affordance reads these. */
export function pendingPublishDays(){return approvedDays().filter((di:any)=>dayHasChanges(di));}
export function alUnsignedDays(){return pendingPublishDays().filter((di:any)=>!daySigned(di));}
export function canPublishAL(){return pendingPublishDays().length>0&&alUnsignedDays().length===0;}
/* the shared issue step, now SINGLE-DAY (§1/§2/§4): freeze the day as the next
   per-day sequence, storing the immutable verId, the canonical `diff` (from
   dayDelta, the ONE authority) and the day's signatures; stamp cur=id. The old
   structural-add ownership tangle (carried/structAdds/adds) is gone (§2) — an
   issue simply CLEARS the day's SCHED.added entries (they are now frozen in the
   snapshot) and records nothing for a future unpublish (there is none). */
export function alIssue(di:any){di=+di;
  /* READ-ONLY QUARANTINE backstop (P2-REV2-03): the shared final step of every
     publish path — refuse to push a record onto an unsupported/wrong-week book,
     so any caller that reached here (present or future) cannot issue onto frozen
     data. Returns a zero-count result rather than throwing, matching its shape. */
  if(protectedWeek())return {seq:0,id:'',sign:{},count:0};
  stampAmFormat();   // defensive: an AL on a validated (supported) book keeps it 'current' (P2-IMPL-04)
  const seq=nextSeq(di), iso=dayIso(CURWEEK,di), id=verId(iso,seq);
  /* the canonical delta vs the CURRENT issued version, captured BEFORE the marks
     move to changes — this is the frozen record of what this AL changed. */
  const diff=dayDelta(di);
  /* …and its COUNT in the unit "N pending" read a moment ago (D109): the record keeps every
     cell, the person reads "1 item" for a man moved, as the day head said */
  const items=dayPendingItems(di), units=items.length;
  /* …and its per-kind split in the same unit, for the Amendments panel's line (D114: "1 item · 1 removal", never a
     separate "1 input filing" beside it); a record issued before falls back to its diff's split */
  const ukinds=itemCounts(items);
  const keys=Object.keys(SCHED.pending).filter((k:any)=>keyDay(k)===di);
  /* a still-outstanding draft add on this day becomes part of the frozen
     snapshot, so it wears this AL's colour and its live-only marker is cleared. */
  Object.keys(SCHED.added||{}).forEach((k:any)=>{if(keyDay(k)===di&&!keys.includes(k))keys.push(k);});
  /* [GLOBAL-UNDO] §6.5 — remember which of this day's `added` structural marks this
     AL consumed, so an unpublish can restore them: a row added-then-deleted inside
     the retracted AL must not mint a spurious `del:` mark when the AL comes off. */
  const added=Object.keys(SCHED.added||{}).filter((k:any)=>keyDay(k)===di);
  keys.forEach((k:any)=>{SCHED.changes[k]=seq; delete SCHED.pending[k];});
  Object.keys(SCHED.added||{}).forEach((k:any)=>{if(keyDay(k)===di)delete SCHED.added[k];});
  const sign=signNames(di);
  /* freeze the day AFTER its marks are on — this is the document */
  const snap=daySnap(di);
  /* `uv`: which unit `units` and `ukinds` were counted in — 2 for the units of units.ts, nothing at all for the one before.
     An issued amendment keeps the number it went out with (D4163), so its record says what that number is of. */
  SCHED.als.push({id,di,iso,seq,snap,diff,units,ukinds,sign:{[di]:sign},added,...(unitsV2()?{uv:2}:{})});
  SCHED.cur=SCHED.cur||{}; SCHED.cur[di]=id;   // issuing makes it current
  signClear(di);
  freezeWarn(snap,di);
  reflow(); histPush();   // publishing is its own undo step, not a silent baseline shift
  return {seq,id,sign,count:units};
}
/* publish ONE day's changes as its next per-day AL (P2-08 — never publish-all).
   Gates on dayHasChanges (the canonical delta, F-02), NOT on a live pending
   count: a canonical-only change (order, an input filing, a cancelled-formation
   reason) is publishable even if it left no pending field mark. */
export function publishALDay(di:any){
  di=+di;
  /* READ-ONLY QUARANTINE (P2-REV2-03): refuse a new AL on an unsupported/wrong-week
     book FIRST — before the draft/changes/signature checks — so it cannot slip
     through on a book whose verIds merely happen to resolve. The preserved-blob
     writeback would otherwise discard the issue on reload (a silent lost AL). */
  if(protectedWeek())return refuseLockedDay((DAYS[di]||{}).dow);
  /* (owner D838 + D839, 14 Oct 26 — N6: "publish the day before publishing its changes" was read as "publish Sunday") */
  if(!dayApproved(di))return toast(`${DAYS[di].dow} is still a draft. Publish the day first, then its changes.`);
  /* the same mint as the first publish above, for the same reason: every read
     in this turn — the delta, the signature binding, the frozen block — must
     see one set of row ids (Fable, 21 Sep 26). */
  ensureRowIds(DAYS);
  /* [GLOBAL-UNDO] §6.1 GU5-001 — a day being CORRECTED (unpublished, then edited)
     may reissue its SAME label even if the correction nets to no delta; an ordinary
     amendment still needs a real change. */
  const correcting=!!(SCHED.correcting&&SCHED.correcting[di]);
  if(!dayHasChanges(di)&&!correcting)return toast(`No changes to publish on ${DAYS[di].dow}`);
  const seq=nextSeq(di);
  if(!daySigned(di))return toast(`Sign off ${signMissing(di).join(', ')} before publishing AL${seq}`);
  const {sign,count}=alIssue(di);
  if(SCHED.correcting)delete SCHED.correcting[di];   // reissued — the correction is closed
  const who=sign||{};
  const held=pendingPublishDays().length;
  toast(`Published AL${seq} · ${count} item${count===1?'':'s'} on ${dowShort(di)} only`
    +(who.appr?` · approved by ${who.appr}`:'')
    +(held?` · ${held} day${held>1?'s':''} with changes still held`:''));
}
/* ---- [GLOBAL-UNDO] §6.5 — UNPUBLISH: retract a published day to a working copy
   ---------------------------------------------------------------------------
   The engine behind the Unpublish button (§6.4 "correct quietly"). A retracted
   version is kept forever as its own immutable snapshot in the append-only
   `retired` log (retireIssued), and the day drops back to an editable working
   copy so it can be corrected and re-issued under the SAME label. Undo of a
   just-published day runs this same retract (wired at the scheduler cutover). */
function nextRetiredN(id:any):number{let mx=0;const rt=SCHED.retired||{};
  for(const k of Object.keys(rt)){const c=String(k).lastIndexOf('~');
    if(c<0)continue; if(k.slice(0,c)!==String(id))continue;
    const n=+k.slice(c+1); if(Number.isSafeInteger(n)&&n>mx)mx=n;}
  return mx+1;}
/* the id of the version that becomes current once `seq` comes off day `di`: the
   highest remaining AL, else the Original. */
function priorVerId(di:any,seq:any):any{di=+di;
  let top=0; (SCHED.als||[]).forEach((a:any)=>{if(+a.di===di){const s=+a.seq; if(s!==+seq&&Number.isSafeInteger(s)&&s>top)top=s;}});
  if(top>0){const a=(SCHED.als||[]).find((x:any)=>+x.di===di&&+x.seq===top); return a&&a.id;}
  const o=(SCHED.orig||{})[di]; return o&&o.id;}
/* THE VERSION AN UNPUBLISH LEAVES AS THE ISSUED SCHEDULE, read only — for the warning asked before it, which must know
   what the day will earn afterwards ([UNPUB-WARN-AL-RESTORES], 20 Oct 26): an amendment withdrawn hands the day back to
   the version before it (priorVerId, exactly as unpublishDay does); the Original withdrawn leaves a draft — null. */
export function unpublishBackTo(di:any):any{di=+di;
  const id=dayCurVer(di); if(id==null)return null;
  const seq=verSeq(id); return seq===0?null:(priorVerId(di,seq)||null);}
/* ONE retired entry, built from the issued record `rec` and the retraction's own facts (`at`, `by`, `restoreSeq`,
   `logged`) — shared by retireIssued and by the saved week's reader, which joins an issuance row and its retraction
   row back into this entry (state/weekrows.ts; [DB-READINESS] group A, phase 1 — plan §2.9, R2-04). It keeps the
   issued record WHOLE as `rec`: the database keeps every issuance as one append-only row that an Unpublish never
   touches, so the issuance must be recoverable from its retired entry byte-for-byte — the snapshot below drops the
   Original's roster (`ros`) and an amendment's structural adds (`added`). Everything else is the entry as it always
   read (units: the item count as it went out — D109; Astra 4). */
export function retiredEntry(rec:any,id:any,n:number,di:number,meta:any):any{
  return {id,n,di,iso:parseVerId(id).iso,seq:verSeq(id),
    snap:rec?(rec.snap||{d:rec.d,c:rec.c,fil:rec.fil,inp:rec.inp,w:rec.w,pa:rec.pa,rv:rec.rv}):null,
    diff:(rec&&rec.diff)||[],units:rec&&rec.units!=null?rec.units:undefined,ukinds:rec&&rec.ukinds?rec.ukinds:undefined,...(rec&&rec.uv!=null?{uv:rec.uv}:{}),sign:(rec&&rec.sign)||{},
    at:meta.at,by:meta.by??null,restoreSeq:meta.restoreSeq,logged:!!meta.logged,rec:rec??null};
}
/* append the issued version `id` to the retired log as its own immutable snapshot
   (keyed `<id>~<n>`) and remove the live issued record. `logged` = whether the
   version was disseminated (the history panel prints only logged entries); at Step
   3 always false (no shared database). Returns the retired key. */
export function retireIssued(di:any,id:any,opts:any={}):string{di=+di;
  const seq=verSeq(id);
  const rec=seq===0?(SCHED.orig||{})[di]:(SCHED.als||[]).find((a:any)=>String(a&&a.id)===String(id));
  SCHED.retired=SCHED.retired||{};
  const key=`${id}~${nextRetiredN(id)}`;
  if(opts.append!==false){
    SCHED.retired[key]=retiredEntry(rec,id,+key.slice(key.lastIndexOf('~')+1),di,{at:new Date().toISOString(),by:opts.by??null,restoreSeq:opts.restoreSeq,logged:!!opts.logged});
  }
  if(seq===0){ if(SCHED.orig)delete SCHED.orig[di]; }
  else { const ix=(SCHED.als||[]).findIndex((a:any)=>String(a&&a.id)===String(id)); if(ix>=0)SCHED.als.splice(ix,1); }
  if(opts.clearSigns)signClear(di);
  return key;}
/* retract the LATEST issued version of a published day. Book-only mutation; the
   command wrapper (state/sched-commit.ts) adds canEditSched + the DPREV gate and
   prunePreviews. Returns the retracted id, or null when the gate refuses. */
export function unpublishDay(di:any,opts:any={}):any{di=+di;
  if(protectedWeek())return null;
  if(!dayApproved(di))return null;
  const id=dayCurVer(di);
  if(id==null)return null;
  const seq=verSeq(id), top=Math.max(0,...dayALs(di));
  if(seq!==top)return null;                 // only the most recent version comes off
  const rec=seq===0?null:(SCHED.als||[]).find((a:any)=>String(a&&a.id)===String(id));
  const added:any[]=(rec&&rec.added)||[];
  retireIssued(di,id,{clearSigns:true,append:opts.append!==false,logged:!!opts.disclosed,by:opts.by});
  /* …and EVERY plan of the day re-signs (AM34, owner 18 Sep 26: unpublish "clears that day's
     sign-offs — re-sign on republish"). Each plan carries its own sign-offs (AM12) and a PARKED
     plan's were never spent, so they revived the moment the day was back at the version they
     were signed against, and could unlock a republish on signatures given before the withdrawn
     version existed ([HUMAN-RETEST] walk W2, Fable 5-11, 24 Sep 26). */
  signClearPlans(di);
  if(seq===0){
    // retract the Original → a plain draft (its build marks were consumed at issue)
    delete SCHED.dayOK[di];
    if(SCHED.cur)delete SCHED.cur[di];
  }else{
    // retract AL n → re-open its marks on the working copy as pending
    Object.keys(SCHED.changes).forEach((k:any)=>{
      if(keyDay(k)!==di||+SCHED.changes[k]!==seq)return;
      delete SCHED.changes[k];
      // a delete/move/input mark, or a field mark whose row still resolves, re-opens
      // as pending; a mark whose row no longer exists is dropped (it can't be edited).
      if(isDeleteKey(k)||isMoveKey(k)||posKey(k,DAYS)!==null)SCHED.pending[k]=1;   // an `inp:` filing mark is never written now (phase 6 (b)) — the filing itself reads pending again
    });
    // restore this AL's structural additions so a row added-then-deleted inside the
    // retracted AL does not mint a spurious del: mark (§6.5).
    SCHED.added=SCHED.added||{}; added.forEach((k:any)=>{SCHED.added[k]=1;});
    SCHED.cur=SCHED.cur||{}; const prior=priorVerId(di,seq);
    if(prior)SCHED.cur[di]=prior; else delete SCHED.cur[di];
  }
  // §6.1 GU5-001 — mark the day as CORRECTING this label, so publishALDay / the
  // button may reissue the SAME label even if the correction nets to no delta.
  SCHED.correcting=SCHED.correcting||{}; SCHED.correcting[di]=id;
  return id;}
/* re-validate + repaint every visible surface */
export const SIGN_ROLES:any[]=[['cur','CUR CK',false],['sked','SKED CK',true],['plan','PLANNED BY',true],['appr','APPROVED BY',true]];
export function signOf(di:any){SCHED.sign=SCHED.sign||{}; return (SCHED.sign[+di]=SCHED.sign[+di]||{cur:'',sked:'',plan:'',appr:''});}
/* [ARCH-STACK] follow-up #1 (R2-01): a NON-MUTATING sign reader. signOf lazily
   INSERTS SCHED.sign[di] on first read, and the sign strip is read on every day
   paint (view week included) — a live write outside any command, so the command
   layer's next diff would emit a spurious sched.book sign record for a day nobody
   signed. The read sites (signRoleOk/signShown/signNames, hence daySigned/
   signMissing) use signAt instead; only the WRITE path (setSign) keeps signOf. A
   frozen shared empty is safe because every reader only READS g[role]. */
const EMPTY_SIGN:any=Object.freeze({cur:'',sked:'',plan:'',appr:''});
export function signAt(di:any){return ((SCHED.sign||{})[+di])||EMPTY_SIGN;}
/* AM-06 — signatures bound to CONTENT (brief §5/§9). Beside the signer name in
   SCHED.sign, each role that is signed through the sanctioned path (setSign)
   records, in SCHED.signBind[di][role], the exact content it signed: the
   canonical digest (§5.0), the schedule date, the current issued base id, and
   the candidate (plan/draft) revision. A signature is content-valid only while
   all four still match the live day. Validity is RECOMPUTED on every read here —
   nothing "clears" a signature on an edit (Rev-4 command-layer §2.1): so an edit
   silently invalidates it and an undo/revert back to the signed content makes it
   valid again (F-09), with no invalidation hook to keep in step with every
   mutation path. */
export function signBindOf(di:any){SCHED.signBind=SCHED.signBind||{}; return (SCHED.signBind[+di]=SCHED.signBind[+di]||{});}
/* the content fingerprint a signature is bound to, as it stands right now. */
export function currentBind(di:any){di=+di;return passMemo('cb',di,()=>currentBindNow(di));}
function currentBindNow(di:any){ const d=DAYS[di];
  /* the OIL evidence is part of what a signature promises ([OIL-AUTO-REMOVE]
     §9.3 point 2): the preview, the amendment comparison, the signature binding
     and publication all call the SAME body, so they cannot disagree about what
     is being signed. ONE PART OF IT IS LEFT OUT OF THE SIGNATURE ON PURPOSE: an
     input's OIL answer (his D2800, D2801 — the names already signed stand through
     an answer given after them; engine/oilev.ts oilSignKey). It is kept beside it
     instead (`oa`, each input's answer as it stood at signing): an answer the names
     were signed over that has since CHANGED clears them (his D2869), and the answer to
     a question open at signing leaves them on a published day too (his D2868 — `pd`
     and `orv` are read with it unanswered, signBoundOk). */
  /* THE SIGNATURE'S PROJECTION, NOT THE COMPARISON'S (D45, step 9b) — the OIL key
     below still leaves membership out, and everything else about the block still
     binds through it. BUT D45's signature half was REPLACED on 25 Sep 26 by D103
     ("any change on a published day wipes the sign-offs"): on a published day the
     `pd` axis binds the whole pending comparison, membership included, so a changed
     crowd now DOES take the four down there, and putting it back restores them. */
  /* …and the order the GROUND PROGRAMME is shown in (the amendment re-test's final read, Fable #1,
     24 Sep 26). The digest keys ground rows by their raw place in the array, but the amendment compares the
     order on screen — and a first drag freezes the shown order into the array before it moves, so a drag
     could leave the array exactly as it was: "1 reorder" pending, the four still green, and "Publish AL"
     issuing the reorder on signatures given for the old order (AM10, AM11). */
  /* …NOW BOUND AS SHOWN, NOT AS STORED ([AMEND-SMALL-SEEN] 9, 28 Sep 26 — the amendment re-test's final read, Fable #1's
     mirror). The pair above was (the digest of the rows by their raw array position) + (the shown order of those
     positions), so "Sort" on a ground programme whose rows were STORED out of time order — it is always SHOWN in time
     order — changed both halves and took the four sign-offs down, while the day read "no changes to publish": a false
     re-sign for nothing he could see (D103 — only a change that shows takes them down). So the digest reads a COPY of the
     day whose ground rows stand in their SHOWN order (`groundOrder`, the hand order honoured): position i is the i-th row
     on screen, so the one digest binds content AND shown order together — a row moving on screen moves its content to
     another key and clears the four; a re-order only the array sees changes nothing. `gord` is retired (always ''): it
     only restated the order, and a binding stored while it existed re-signs once (demo data — D56). */
  const shown=d&&Array.isArray(d.ground)&&d.ground.length?{...d,ground:groundOrder(d.ground,d.gman).map((x:any)=>x.row)}:d;
  /* …AND THE LOGIC VALUES THE SIGNED DAY'S OIL WAS WORKED OUT FROM (`orv` — [OIL-WORK-START], D592 (4); Astra's plan
     challenge, finding 1, 6 Oct 26). The pending axis above protects the ISSUED day against a Logic change; the four also
     sign a CANDIDATE — a day not yet published, or an amendment waiting — and a full-day line raised after they signed
     could publish a half day on four signatures given for a full one. The binding keeps the three values as they stood
     at signing (only on a day that earns; null otherwise) and signBoundOk asks the one question: would the day, as it
     stands now, write anyone's OIL record differently under those values than under today's (oilRvBoundOk)? Not a plain
     equality — a Logic change that touches no record on this day leaves the four standing (D103: only a change that
     shows). Both plan challenges asked for it (Astra's finding 1, Sol's finding 1). */
  const oev=oilEvidence(di);
  return {dg:d?digest(shown,di):'', iso:dayIso(CURWEEK,di), base:dayCurVer(di)||'', rev:(SCHED.curDraft||{})[di]||'', fil:filingKey(di), oil:oilSignKey(oev,d), gord:'', pd:pendingKey(di), orv:oev.earns?oilKeptVals(oev):null, oa:oev.earns?oilAnsKept(oev):null, bl:briefBind(di)};}
/* …AND THE BRIEF SETTING, WHERE ONLY THE WORKING COPY PRINTS A BRIEF WORKED OUT FROM IT (`bl` — Astra's read of the look-back
   plan, find 7, 28 Dec 26). On a published day the pending comparison (`pd`) carries the setting only where the ISSUED day printed
   one (warnDelta). A day that went out with an empty line, or with every brief typed, and since has a flight with a take-off and
   no brief, shows a suggested brief the four sign over and the comparison never sees move. So the setting stands in the binding
   there, and there alone: null on every other day, whose names hold and fall as before. */
function briefBind(di:any):number|null{
  if(!((SCHED.dayOK||{})[di])||!faceRuleValsCompared(DAYS[di]))return null;
  const ver=dayCurVer(di), snap=ver!=null?daySnapOf(di,ver):null;
  return snap&&snap.d&&!faceRuleValsCompared(snap.d)?+(VCONF as any).briefLead:null;}
/* ANY PENDING CHANGE WIPES THE SIGN-OFFS (owner, D103, 25 Sep 26 — his own idea: "why dont we just wipe the
   sign offs for any changes to the schedule?"). ONE rule: something waiting means sign again. So a signature on
   a PUBLISHED day also binds to the whole pending comparison itself — every entry of dayDelta, the same body
   "N pending" and eligibility read — which reaches what the other axes deliberately leave out: a change in who
   is behind ALL / ALL AVAIL (the membership the OIL key above omits — REPLACES D45's signature half), an
   edited request's times, a Quals or posting change. Nothing "clears" it: validity is recomputed on every read,
   so putting the change back restores the four (AM11). On a day not yet published nothing is pending (no issued
   version to differ from) and the key is '' — its content axes above are the whole binding, as before. */
/* …AND A CURRENT GROUND ROW IS NAMED BY ITS ID, NOT ITS PLACE ([AMEND-SMALL-SEEN] 9, 28 Sep 26 — found by the walk,
   sf-d9-sort.mjs, after the digest was made to read the rows as shown). The comparison addresses a ground row by its
   STORED position ("gr:1.3.prog" — the jump needs the real cell), so on a published day with a row added and waiting,
   "Sort" renamed the added rows' addresses and the four fell although nothing on screen moved and the count held. Here —
   and only here, the signature's copy — an address naming a row of the CURRENT day (an add, a change) is rewritten to
   that row's id; one naming the issued day (a delete, a hole — `was`) keeps its issued position, which never moves. A
   real re-order still clears the four (the ORDER entry, and the digest bound as shown); a legacy row with no id keeps
   its position. A binding stored before this re-signs once (demo data — D56). */
function pendingKey(di:any):string{return pendingKeyOf(di,dayDelta(di));}
function pendingKeyOf(di:any,delta:DeltaEntry[]):string{
  const g=(DAYS[di]&&DAYS[di].ground)||[];
  const addr=(e:any)=>{ const a=String(e.addr); if(e.kind==='delete'||e.was)return a;
    const m=/^(gr?):(\d+)\.(\d+)(.*)$/.exec(a); if(!m||+m[2]!==+di)return a;
    const r=g[+m[3]]; return r&&r.rid?`${m[1]}:${di}.@${r.rid}${m[4]}`:a; };
  return delta.map((e:any)=>`${addr(e)}${'␟'}${e.kind}${'␟'}${e.from??''}${'␟'}${e.to??''}`).sort().join('\n');}
/* …READ AS A SIGNATURE SAW IT, FOR AN OIL QUESTION OPEN WHEN IT WAS GIVEN (his D2868, 27 Nov 26 — "as recommended": on
   a published day too, the answer to an OIL question that stood open when the names were signed leaves them; the day
   still shows the change waiting). The same comparison, but the day's OIL entry worked out with the answers to the
   questions open at that signing (`oa`, kept null) read as unanswered — so that answer, and only it, does not move this
   copy, while every other change (the input's times, its people, a further answer to a question they DID sign over —
   D2869, failed on its own) moves it as before. Only the OIL entry is re-read: the input details axis carries no answer
   (inputs.ts inpDetailKey). Null where nothing is to be read back (no open-at-signing question answered since), so the
   caller falls back to the plain comparison. */
function pendingKeyAtSign(di:any,oa:any):string|null{di=+di;
  if(!oa)return null;
  /* once per repaint for the same open questions (passMemo — the roles signed together share one answer) */
  const open=Object.keys(oa).filter((k:string)=>oa[k]==null).sort().join('␟');
  if(!open)return null;   // no question was open at signing: nothing to read back, no evidence built (Fable's read, F4)
  return passMemo('pka'+open+'␞',di,()=>pendingKeyAtSignNow(di,oa));}
function pendingKeyAtSignNow(di:number,oa:any):string|null{
  const ev=oilEvidence(di), at=oilAnsAtSign(ev,oa);
  if(at===ev)return null;
  if(!((SCHED.dayOK||{})[di]))return null;
  const ver=dayCurVerIn(SCHED,di,CURWEEK), snap=ver!=null?daySnapIn(SCHED,di,ver,CURWEEK):null;
  if(!snap||!snap.d)return null;
  const oilAddr=`oil:${di}`;
  return pendingKeyOf(di,dayDelta(di).filter((e:any)=>e.addr!==oilAddr).concat(oilDelta(di,snap.d,at).filter((e:any)=>e.addr===oilAddr)));}
/* the binding's pending axis: the plain comparison, or — only where it moved — the copy above */
function pdBoundOk(di:any,x:any,c:any):boolean{
  if((x.pd||'')===(c.pd||''))return true;
  const m=pendingKeyAtSign(di,x.oa);
  return m!=null&&(x.pd||'')===m;}
/* AN ANSWER THE NAMES WERE SIGNED OVER THAT HAS SINCE CHANGED CLEARS THEM (his D2869, 27 Nov 26 — "as recommended":
   "nobody can change OIL after the signers saw it"; narrows D2801's "any OIL answer" to the answer of a question that
   stood open). Each input answered at signing must read the same answer now — a different one, or none (an answer
   taken away). THE ANSWER IS YES OR NO, never the amount stored beside it (22 Dec 26): the credit is worked from the hours
   and the Logic values, which the binding holds on axes of their own, so a Yes kept as a half day and given again as a
   full one is the answer they signed over and leaves them. An input open at signing is free (D2800). An input gone from
   the day is the OIL key's to judge. A binding made before `oa` existed binds nothing here (demo data — D56). Putting the
   answer back restores the names (AM11). */
function oilAnsBoundOk(was:any,now:any):boolean{
  if(!was||!now)return true;
  const said=(v:any)=>v==null?null:v>0;
  for(const k of Object.keys(was)){ if(was[k]==null||!Object.prototype.hasOwnProperty.call(now,k))continue;
    if(said(now[k])!==said(was[k]))return false; }
  return true;}
/* set a role's signer through the ONE sanctioned write path (ui/Shell.tsx). A
   truthy signer binds that role to the current content; clearing a role drops its
   binding. Tests / a legacy demo book that write signOf(di)[role] directly leave
   no binding — see signMissing's back-compat rule. */
export function setSign(di:any,role:any,who:any){di=+di; signOf(di)[role]=who;
  const b=signBindOf(di); if(who)b[role]=currentBind(di); else delete b[role];}
/* a role's binding still matches the live content (or there is no binding — a
   pre-Phase-3 / demo signature, appointment-checked only, as before). */
function signBoundOk(di:any,role:any,cur?:any){const b=(SCHED.signBind||{})[+di]; const x=b&&b[role];
  if(!x)return true; const c=cur||currentBind(di);
  /* a binding written before the filing axis existed (x.fil undefined) must re-sign —
     it cannot prove the filing was approved. CORRECTED 17 Sep 26: the old
     "(dev-phase; sign state is session-scoped)" was wrong — sign and signBind ride
     schedFields into the persisted week record, so a pre-filing binding CAN come
     back from storage. Re-signing is therefore the real guard, not a dev-phase
     convenience. */
  /* the OIL axis normalises absent to '' rather than forcing a re-sign, unlike
     the filing axis above: a binding written before the evidence block existed
     carries no oil field, and on a day that earns nothing there is nothing it
     could have failed to promise. A day that DOES carry evidence still
     invalidates, because '' and a real block differ. */
  /* the ground order axis: RETIRED 28 Sep 26 ([AMEND-SMALL-SEEN] 9) — the digest now binds the rows as SHOWN, so the order
     rides `dg`. Every new binding carries gord ''; one stored while it existed re-signs once (demo data — D56) */
  /* …and the pending comparison (D103): a binding written before it existed reads '' — which is exactly what a
     day with nothing waiting has, so it stands there and falls the moment anything is pending */
  return x.dg===c.dg&&x.iso===c.iso&&x.base===c.base&&x.rev===c.rev&&x.fil===c.fil&&(x.gord||'')===(c.gord||'')&&oilAnsBoundOk(x.oa,c.oa)&&pdBoundOk(di,x,c)&&oilBoundOk(di,x.oil,c.oil)&&oilRvBoundOk(di,x.orv,x.oa)&&(x.bl??null)===(c.bl??null);}
/* the day as it stands now, under the Logic values it was signed with against today's: the same question, and the same
   body, the pending comparison asks of an issued day (oilev.ts oilRuleShift) — so the two cannot disagree about what
   "this Logic change moves somebody's OIL" means. A binding with no kept values — a day that earned nothing when it was
   signed, or one signed before this build — binds nothing here; putting the value back restores the four (AM11).
   …WITH THE ANSWERS AS THEY STOOD AT SIGNING (Astra's red-team read of the plan, finding 1, and the fresh Opus read's
   F3 — 27 Nov 26): read with today's answers, a Logic change that moved nobody while a question was open "moved"
   somebody the moment it was answered, and the names fell on the answer — what his D2800, D2801 and D2868 say an answer
   to an open question never does. So an input open at signing reads unanswered here (`oa` — oilev.ts oilAnsAtSign); a
   Logic change that moves OIL the names WERE signed over still clears them. */
function oilRvBoundOk(di:any,was:any,oa?:any){
  if(!was)return true;
  /* the common case first — nothing changed since he signed — before any evidence is built: this runs for every signed
     role on every repaint (docs/performance.md Part 1) */
  const n=oilRuleValsNow();
  if(oilValsSame(was,n))return true;   // the four kept values (D2044; the flight length since D2046)
  return oilRuleShift(DAYS[+di],{...oilAnsAtSign(oilEvidence(di),oa),rv:was}).length===0;}
/* A BINDING WRITTEN BEFORE `stand` EXISTED stores the OIL key in the old
   six-part form, which can never equal today's seven-part one — so every
   signature given before this build fell off a day whose content had not moved,
   while the amendment panel (repaired beside it) said that same day was
   unchanged. One day, two contradictory answers (Codex rank 4, 22 Sep 26).
   An old string is tested the only way it can be: today's content is written
   the way HE saw it written, and compared. That alone is NOT enough, and Codex
   is right to say so — job 2 changed what some days pay without changing
   anything the old form could show. So the day must also pay today what it paid
   then. Where it does not, the signature is refused and the day must be signed
   again, which is the honest answer: the money under it moved. */
function oilBoundOk(di:any,was:any,now:any){
  if((was||'')===(now||''))return true;
  if(!was)return false;
  /* A BINDING STORED BEFORE THE TWO PROJECTIONS SPLIT carries the membership
     tail inside it ([OIL-SEATS-CAN-EARN] step 9b). Left alone, every signature
     given before this build would fall off its day the moment anybody filed
     leave — which is precisely what D45 forbids, and the same shape as the
     `stand` break below. The stored string is therefore compared on everything
     EXCEPT that tail. */
  if(oilKeyNoMem(was)===(now||''))return true;
  const ev=oilEvidence(di);
  return oilKeyNoMem(oilKeyBeforeStand(ev))===oilKeyNoMem(was)&&!oilUpgradeMovedMoney(DAYS[+di],ev);}
/* a name only counts while it is still appointed — withdrawing someone's
   Scheduler qual after they signed used to leave the day looking signed — AND
   only while its content binding still holds (AM-06). currentBind is computed at
   most once per call, and only if some role carries a binding. */
/* a role's stored signer, but only while it still COUNTS: signed, still an
   appointed scheduler where the role requires it, and (AM-06) its content binding
   still holding. This is the ONE per-role predicate — signMissing lists the roles
   it rejects, signShown blanks the roles whose BINDING it rejects — so the "N to
   sign" text and the greened sign-off selects can never drift. `cur` is the
   caller's once-per-day currentBind; pass it to avoid recomputing the digest. */
export function signRoleOk(di:any,role:any,cur?:any){
  const g=signAt(di),who=g[role]; if(!who)return false;
  const rr=SIGN_ROLES.find((r:any)=>r[0]===role); if(rr&&rr[2]&&!isScheduler(who))return false;
  const b=(SCHED.signBind||{})[+di];
  if(b&&b[role]){const c=cur||currentBind(di); if(!signBoundOk(di,role,c))return false;}
  return true;}
/* currentBind digest is the only non-trivial cost, so compute it at most once per
   call and only if some role actually carries a binding (the old signMissing rule). */
function signCur(di:any){const b=(SCHED.signBind||{})[+di];
  return b&&SIGN_ROLES.some((r:any)=>b[r[0]])?currentBind(di):undefined;}
export function signMissing(di:any){const cur=signCur(di);
  return SIGN_ROLES.filter((r:any)=>!signRoleOk(di,r[0],cur)).map((r:any)=>r[1]);}
export function daySigned(di:any){return signMissing(di).length===0;}
/* the signer to DISPLAY per role. A signature the day's CONTENT has moved out from
   under (its binding no longer matches the live content) reads EMPTY, so a change
   wipes the green and the day must be re-signed before it can publish (owner, 15
   Sep 26 — "a change needs to be signed off … the sign offs will be removed and
   back to default cleared"). Reverting the content in place restores the binding
   and the name returns (AM-06 F-09). Scoped to BINDING breakage ONLY: an
   unappointed-but-signed name still shows (signPeople keeps it offered) — that
   path is unchanged, so this never silently blanks a name on an appointment change. */
export function signShown(di:any){const b=(SCHED.signBind||{})[+di]; const cur=signCur(di);
  const g=signAt(di),o:any={};
  SIGN_ROLES.forEach((r:any)=>{const k=r[0],who=g[k];
    o[k]=(who&&b&&b[k]&&!signBoundOk(di,k,cur))?'':who;});
  return o;}
export function signClear(di:any){SCHED.sign[+di]={cur:'',sked:'',plan:'',appr:''}; if(SCHED.signBind)SCHED.signBind[+di]={};}
/* the PARKED plans' sign-offs (each plan stows its own, AM12) — a pulled-back day re-signs every plan,
   by the Unpublish button and by Undo alike (AM34, AM32; walk W2 Fable 5-11 and walk W3, 24 Sep 26) */
export function signClearPlans(di:any){((SCHED.drafts||{})[+di]||[]).forEach((t:any)=>{ if(t){ t.sign={cur:'',sked:'',plan:'',appr:''}; t.signBind={}; } });}
/* WHO SIGNED A PUBLISHED VERSION (D95, D102): the four callsigns frozen on its record — an amendment's since Phase 2,
   the Original's since 25 Sep 26 — or null for a version with none recorded (a plan, a draft, a record older than
   the keeping). NEVER the live sign-off boxes: those sign the NEXT issue, and the view page must not show them (AM5). */
export function verSigners(di:any,ver:any):any{di=+di;
  if(typeof ver!=='string'||!isValidVerId(ver))return null;
  const rec=verSeq(ver)===0?((SCHED.orig||{})[di]&&(SCHED.orig||{})[di].id===ver?SCHED.orig[di]:null)
    :(SCHED.als||[]).find((a:any)=>a&&a.id===ver&&+a.di===di);
  const g=rec&&rec.sign&&rec.sign[di];
  return g&&SIGN_ROLES.some((r:any)=>g[r[0]])?g:null;}
/* ANOTHER SQUADRON'S SIGNER WEARS ITS NUMBER, AS WORDS (the bell section's step BL3 — his D2655 D12, D2646, D2638; D3337,
   answering D2731 Q7: "A published day signed by a man of another squadron reads his name with his squadron's number in
   its Signed line, 'Saber · 142', in plain letters with the app's dot; the number is his squadron on the day he signed,
   kept with the published day, so a later move never changes an old day"). signWords is a signer's name on the day `di`
   of the schedule in view: his callsign alone where his home that day is the day's own squadron, else "Hunter · 142" —
   the one body the sign-off boxes' list and closed box (ui/html.ts) and the frozen record (signNames, read by
   the day's first publish and by alIssue) both ask, so the Signed line prints the words of the box he signed in. FROZEN
   AT THE PUBLISH with the version, as the four callsigns always were: nothing re-reads his squadron afterwards, and a
   version published before keeps the callsign it froze. His home is read on the day's own date, as signPeople reads who
   is the day's own (his D3340, 5 Dec 26: "the day he signed" is the schedule day's own date, taken at the publish). The engine reads no squadron rows:
   a squadron's number is handed in by state/sign-more.ts (setSignNum), as SIGN_MORE is; unset — an engine-only test,
   the reference parity harness, where everyone is the boot squadron's — every name is plain, as before. Who is OFFERED
   is signPeople's, untouched. */
let SIGN_NUM:((unit:string)=>string|null)|null=null;
export function setSignNum(fn:((unit:string)=>string|null)|null){SIGN_NUM=fn;}
export function signWords(id:any,di:any){const p=PEOPLE[id]; if(!p)return '';
  if(di==null||di===''||!SIGN_NUM)return p.cs;
  const h=homeUnitOf(id,dayIso(CURWEEK,+di)), n=h&&h!==UNIT?SIGN_NUM(h):null;
  return n?p.cs+' · '+n:p.cs;}
export function signNames(di:any){const g=signAt(di),o:any={};SIGN_ROLES.forEach((r:any)=>{o[r[0]]=signWords(g[r[0]],di);});return o;}
/* D4281. Accounts supply possible signers from other squadrons. Their own posting dates still apply. */
let SIGN_MORE:((unit:string,iso:string)=>string[])|null=null;
export function setSignMore(fn:((unit:string,iso:string)=>string[])|null){SIGN_MORE=fn;}
/* (core line 4, 22 Nov 26 — his D2160, the transfer: "his … Scheduler tick in the old squadron end[s] on the date". The
   tick rides the person, so the squadron he joined offered a moved-in man carrying it. Whether a man's tick counts in a
   squadron on a day — the squadron it was given in, until the start of his move day — is handed in by state/units.ts
   (units-model.ts schedTickHolds), the engine reading no squadron rows; unset, the bare tick, as before) */
let SCHED_AT:((id:string,unit:string,iso:string)=>boolean)|null=null;
export function setSchedTickAt(fn:((id:string,unit:string,iso:string)=>boolean)|null){SCHED_AT=fn;}
const tickAt=(id:any,unit:any,iso:string):boolean=>isScheduler(id)&&(!SCHED_AT||unit==null||SCHED_AT(String(id),String(unit),iso));
export function signPeople(schedOnly:any,keep?:any,di?:any){
  /* the schedule in view's own people ON THE DAY SIGNED sign it (multi-squadron step 3 — engine/roster.ts; the reshape plan
     §12 Q2, D2243: the day's people, as the crew list beside them — a man 149's from Thu 16 Jul signs no 142 Friday) */
  const iso=di==null||di===''?rosterToday():dayIso(CURWEEK,+di);
  const ids=crewOf(UNIT,iso).filter((id:any)=>!PEOPLE[id].special&&!PEOPLE[id].archived
      &&(!schedOnly||tickAt(id,UNIT,iso)));
  /* a name already signed stays offered even if the appointment was since
     withdrawn, so an existing signature never silently blanks itself */
  if(keep&&PEOPLE[keep]&&!ids.includes(keep))ids.push(keep);
  const byCs=(a:any,b:any)=>PEOPLE[a].cs.localeCompare(PEOPLE[b].cs);
  ids.sort(byCs);
  /* D4281. Plan holders and master admins must have the tick and be with their own squadron that day. */
  if(schedOnly&&SIGN_MORE){const own=new Set(ids);
    ids.push(...SIGN_MORE(UNIT,iso).filter((id:any)=>!own.has(id)&&PEOPLE[id]&&!PEOPLE[id].special&&!PEOPLE[id].archived&&!PEOPLE[id].deleted)
      .filter((id:any)=>{const home=homeUnitOf(id,iso);return tickAt(id,home,iso)&&withOwnSquadron(id,home,iso);})
      .filter((id:any,i:number,a:any[])=>a.indexOf(id)===i).sort(byCs));}
  return ids;
}
/* the next per-day sequence for a day: highest issued seq for THIS day + 1
   (Original is seq 0, so a day's first amendment is AL1). Per-day, so Monday's
   AL1 and Tuesday's AL1 are independent — the old week-wide nextAL is gone. */
export function nextSeq(di:any){di=+di;
  /* number ABOVE every existing sequence for THIS day, counting only a POSITIVE
     safe-integer seq (§1, P2-REREVIEW-11): a fractional / negative / NaN seq no
     longer skews the next number. Any real positive seq still raises the ceiling,
     so a fresh AL can never collide with an existing one. */
  let mx=0; (SCHED.als||[]).forEach((a:any)=>{
    if(!a||+a.di!==di)return;
    const s=+a.seq; if(Number.isSafeInteger(s)&&s>0&&s>mx)mx=s;});
  return mx+1;}
