/* WEEK STASH — per-week SESSION MEMORY across navigation (owner-reported bug:
   a duty added on the Sunday of an unauthored week vanished after scrolling
   to the next week and back). loadWeek used to discard the whole live model
   on every switch and rebuild it from weekBundle's PURE seed — correct for a
   week nobody has touched, silent data loss for one a scheduler actually
   edited. This module is the dumb store half: it remembers, per week-start
   key, the last snapshot state/store.ts handed it on the way OUT of a week,
   and hands a fresh deep copy back on the way IN. It holds no opinion about
   WHAT belongs in a snapshot — that shape is state code's call (WARNOFF lives
   in state/view.ts, and the engine may not import state/), so this file only
   ever sees the JSON string state/history.ts (schedFields) and state/store.ts
   (loadWeek) build.

   PERSISTED THROUGH THE WHITEBOARD (8 Sep 26, the storage seam — owner:
   "everything persists"). This module is still the in-session memory and
   holds no opinion about storage; state/persist.ts reads every stashed
   week out of here on each history step and writes it to the whiteboard
   (`weeks/<dd-mm-yyyy>`), and at boot stashes every stored week back in
   BEFORE initStore, which restores the current one through applyWeekModel.
   The 23 Aug 26 session-only decision is superseded; the lockstep worry it
   answered (a schedule that remembered while its inputs forgot) cannot
   recur because inputs, people, the plan layer and every week now persist
   together or not at all. */
import { weekBundle, weekDatesAbs } from './weeks-data'
import { CURWEEK } from './waves'
import { dayIso } from './verid'
import { INPUTS, inputCoversDate, inputSpanIso, inputUnitOf, placeOf } from './inputs'
import { DAYS } from './data'
import { viewOfWeek, ownsRow, lineOn } from './overlay'
import { dayCurVerIn, daySnapIn } from './publish'   // functions only both ways, so the import loop is safe
import { UNIT } from './unitview'
import { split, qualify } from '../storage/unitid'

/* KEYED BY UNIT AND WEEK (multi-squadron batch 1, step 2 — plan §3.4 "The week stash"; the red team's A2/F-H1: one map by
   bare week let a look at 149's week overwrite 142's in memory, and the OIL pass read it). Every map below is keyed by the
   unit-qualified week, `u142@13/07/2026` (storage/unitid.ts), and holds EVERY unit's weeks, never only the one in view.
   A caller may name a week either way: qualified, it is that unit's; bare (`13/07/2026` — what every engine reader holds,
   CURWEEK's form), it is the UNIT IN VIEW's (engine/unitview.ts). So the engine's readers keep reading "the schedule in
   view" unchanged, and a reader that must name another unit passes the qualified key. stashKeys() lists the unit in view's
   weeks, bare; stashUnitKeys(unit) another unit's; stashEntries() every unit's, qualified (the record source). */
const qk=(v:any):string=>{ const s=String(v); return split(s).unit!=null?s:qualify(UNIT,s); };
/* the week as a date key (dd/mm/yyyy) — the date part, read only after the unit is split off */
const wkOf=(v:any):string=>split(String(v)).local;

const WEEKSTASH:Record<string,string>={};

/* v is a dd/mm/yyyy week-start key (the same one CURWEEK carries); json is a
   whole snapshot string state code built (see state/store.ts's
   weekStashSnap / state/history.ts's schedFields — the two must not drift). */
export function stashPut(v:any,json:any){ const k=qk(v); WEEKSTASH[k]=json; GEN[k]=(GEN[k]||0)+1; }
/* HOW MANY TIMES v's stash has been (re)written this session — a cheap
   change signal for renderers that CACHE something derived from a stashed
   week (ui/peek.ts keys its next-week preview on this). Per-key, so an
   edit to the LOADED week never invalidates a preview derived from a
   different week. */
const GEN:Record<string,number>={};
export function stashGenOf(v:any){ return GEN[qk(v)]||0; }
export function stashHas(v:any){ return Object.prototype.hasOwnProperty.call(WEEKSTASH,qk(v)); }
/* WIPE ALL SESSION MEMORY — a real reload does this by discarding the module,
   which tests can't; call it to return the stash to first-boot (no week
   remembered). Not wired to any product path: the app only ever grows this
   store during a session, exactly as the header comment describes. */
export function stashClear(){ for(const k in WEEKSTASH)delete WEEKSTASH[k]; for(const k in GEN)delete GEN[k]; for(const k in PRESERVED)delete PRESERVED[k]; }
/* DROP ONE WEEK's memory — the Admin clear-old-data sweep (owner, 25 Aug 26).
   The gen is BUMPED, never reset: ui/peek.ts caches previews keyed by
   (week, gen), so resetting to 0 and then stashing again could re-serve a
   stale preview under a collided key. A bump reads as "this week changed",
   which is exactly what a drop is. */
export function stashKeys(){ return stashUnitKeys(UNIT); }
/* one unit's stashed weeks, bare (dd/mm/yyyy) */
export function stashUnitKeys(unit:string){ const out:string[]=[]; for(const k of Object.keys(WEEKSTASH)){ const p=split(k); if(p.unit===unit)out.push(p.local); } return out; }
export function stashDrop(v:any){ const k=qk(v);
  if(!Object.prototype.hasOwnProperty.call(WEEKSTASH,k))return false;
  delete WEEKSTASH[k];
  /* also drop any preserved (byte-frozen) blob for this week (P2-QREV/Fable-12):
     the Admin "clear old data" sweep calls stashDrop, and leaving PRESERVED set
     let state/persist.ts rewrite the frozen blob back on the next history step,
     so a cleared damaged/legacy week came straight back. */
  delete PRESERVED[k];
  GEN[k]=(GEN[k]||0)+1; return true; }
/* PRESENCE by explicit key, NOT by truthiness (Q2R-08): the old `||null` collapsed
   a present-but-EMPTY blob ('' — a truncated/foreign whiteboard read) to null, so
   protectedDates()/applyWeekModel/the OIL pass all read it as a genuinely ABSENT
   week and seeded over it, instead of quarantining a damaged record. An empty
   string is now returned as-is (present); only a truly missing key is null. */
export function stashGet(v:any){ return stashHas(v)?WEEKSTASH[qk(v)]:null; }
/* PRESERVED (byte-frozen) BOOKS — a week loaded from a PRE-Phase-2 (unsupported)
   snapshot is READ-ONLY and its engine cannot safely re-key it, so it must round-
   trip byte-for-byte: state/store.ts skips every id migration/normalization for
   it and registers its ORIGINAL blob here, and state/persist.ts writes THAT blob
   back verbatim instead of a re-serialization that would overwrite the recovery
   evidence (P2-IMPL-02). Keyed by the dd/mm/yyyy week key, like the stash. */
const PRESERVED:Record<string,string>={};
export function setPreservedBlob(v:any,json:any){ PRESERVED[qk(v)]=String(json); }
export function preservedBlob(v:any){ const k=qk(v); return Object.prototype.hasOwnProperty.call(PRESERVED,k)?PRESERVED[k]:null; }
export function isPreservedWeek(v:any){ return Object.prototype.hasOwnProperty.call(PRESERVED,qk(v)); }
export function clearPreservedBlob(v:any){ delete PRESERVED[qk(v)]; }
/* [CMDL-FINISH] §6 — snapshot/restore BOTH maps for the enlisted weekstashStore
   (an off-week clear that drops a stash must roll back atomically with its input
   batch). restore bumps GEN for every affected key so ui/peek.ts's (week,gen)
   preview cache cannot re-serve a stale preview after a rollback. */
export function snapshotStash():{w:Record<string,string>;p:Record<string,string>}{
  return { w:{...WEEKSTASH}, p:{...PRESERVED} };
}
export function restoreStash(snap:{w:Record<string,string>;p:Record<string,string>}):void{
  const touched=new Set<string>([...Object.keys(WEEKSTASH),...Object.keys(snap.w||{})]);
  for(const k in WEEKSTASH)delete WEEKSTASH[k];
  Object.assign(WEEKSTASH,snap.w||{});
  for(const k in PRESERVED)delete PRESERVED[k];
  Object.assign(PRESERVED,snap.p||{});
  for(const k of touched)GEN[k]=(GEN[k]||0)+1;
}
/* the stashed weeks as [key, blob] pairs — the record source for weekstashStore. */
export function stashEntries():Array<[string,string]>{ return Object.entries(WEEKSTASH); }
/* [GLOBAL-UNDO] §13 phase 1 — the undo/restore write() seam for the weekstash. A
   weekstash record is a whole-week blob STRING keyed by week, so an off-week edit
   captured on the stream (finding I) round-trips: op 'put' sets the blob, 'delete'
   drops it, and GEN bumps so ui/peek.ts's (week,gen) preview cache cannot re-serve a
   stale preview. Strings are immutable, so no clone-on-write is needed here. */
export function writeStashRecords(entries:Array<{id:string;value?:any;op?:string}>):void{
  for(const e of entries){
    const k=qk(e.id);
    if(e.op==='delete')delete WEEKSTASH[k];
    else WEEKSTASH[k]=e.value as string;
    GEN[k]=(GEN[k]||0)+1;
  }
}
/* A FRESH deep copy, in weekBundle's {days,dates} shape, for engine readers
   (weekctx.ts's bundle()) — NEVER cached, unlike the pure seed bundle it
   stands in for: stash content changes as the user keeps editing the week it
   belongs to, so every call must re-parse. `dates` is not carried in the
   stash JSON at all — it is a pure function of v alone (weeks-data.ts's own
   weekLabels), so re-deriving it here costs nothing and the stash has
   somewhere better to spend its bytes than a value it could not disagree
   with anyway. Returns null when nothing is stashed for v — callers branch
   on that themselves (weekctx.ts's bundle, state/store.ts's loadWeek). */
/* THE PUBLISH STATE of a stashed week, in the SCHED shape the parameterized
   publish readers (dayCurVerIn/daySnapIn/dayDeltaIn) take (published-schedule
   flagging, §5.3/§14.2). The blob rides these under schedFields' short keys
   (state/history.ts): ok=dayOK, cv=cur, a=als, o=orig, dr=drafts, am=amV — the same
   mapping the Leave War OIL wire (leavewar/sync.ts:stashOilWeek) uses to read a
   non-loaded week's issued snapshots. null when nothing usable is stashed. Never
   throws — read inside validate(), which runs on every keystroke. */
export function stashSched(v:any){
  const s=stashGet(v); if(!s)return null;
  try{
    const p=JSON.parse(s);
    if(!Array.isArray(p.d))return null;
    return {dayOK:p.ok||{},cur:p.cv||{},als:p.a||[],orig:p.o||{},drafts:p.dr||{},amV:p.am};
  }catch(_e){ return null; }
}
/** the plans of one day of a saved week that is not on screen, and which of them is the live one (`dr`, `cd`: state/history.ts schedFields); none where
 *  the week was never saved or will not parse. Read only: an input that comes to that day takes its place on each (state/sched-commit.ts keepCame). */
export function stashPlans(v:any,di:number):{list:any[],cur:any}{
  const s=stashGet(v); if(!s)return {list:[],cur:undefined};
  try{ const p=JSON.parse(s); return {list:((p.dr||{})[di])||[],cur:(p.cd||{})[di]}; }catch(_e){ return {list:[],cur:undefined}; }
}
/* stashEditDays / stashEditWeek — the two writers that edited a SAVED week in place (the hand-over's OIL clear,
   [OIL-XWEEK-DENY]; the delete's strip, [POST-OUT-OUTCOMES]) — were removed by the FULL check of [DB-READINESS]
   phase 6 (30 Sep 26): phase 6 (a) and (d) took their last callers away (a hand-over and a delete write no week; the
   effect is worked out on read — engine/overlay.ts), and in the database a week is written only by its day's holder
   (D450), so a writer of weeks nobody holds must not be there to be called again. */
/* can this stashed week be edited — 'ok'; 'preserved' (byte-frozen, P2-IMPL-02); 'unreadable' (no days, or not JSON) */
export function stashWeekState(v:any):'ok'|'preserved'|'unreadable'{
  if(isPreservedWeek(v))return 'preserved';
  const s=stashGet(v); if(!s)return 'unreadable';
  try{ const p=JSON.parse(s); return p&&typeof p==='object'&&Array.isArray(p.d)?'ok':'unreadable'; }catch(_e){ return 'unreadable'; }
}
export function stashDays(v:any){
  const s=stashGet(v); if(!s)return null;
  /* a blob that fails to parse (truncated write, foreign data) degrades to
     "as if never edited" — callers fall back to the pure seed. Never throw:
     this is read inside validate(), which runs on every keystroke. */
  try{
    const parsed=JSON.parse(s);
    /* a blob that parses but carries NO days array is UNREADABLE, not empty
       (P2-REV2-01): return null so the caller falls back to the pure seed, the
       same as an unparseable blob — never a {days:undefined} shape that crashes
       bundle()'s cross-week readers (nextMondayWorked/prevSunday). */
    if(!Array.isArray(parsed.d))return null;
    const days=parsed.d, dates=weekBundle(wkOf(v)).dates;
    /* RE-LABEL every day for the year convention NOW in force (24 Aug 26).
       The stash was written while ITS week was loaded, so its labels leave
       that week's own year implicit — read later under a different loaded
       year (weekctx's cross-week seeds at a New Year boundary), a bare
       'Dec 28' would resolve to the wrong year. dt is index-determined, and
       `dates` was just re-derived under the current convention. */
    (days||[]).forEach((d:any,i:number)=>{ if(d&&dates[i]!=null)d.dt=dates[i]; });
    /* THE WEEK'S WORKING DAYS, WORKED OUT ON READ ([DB-READINESS] group A, phase 6 (d) and (c) — engine/overlay.ts
       viewOfWeek): its request rows reconciled with the requests as they stand now (a request edited, handed on, re-dated or
       deleted from another week reads right here), a deleted man taken off from his cutoff, and a request that has no row
       anywhere landed on its start day — as every reader of a saved week sees them (the cross-week checks, the peek). The
       stored copy is never rewritten; this is the parsed copy. A published day of this week lands only a request its own
       issued version never saw (its own book, never the loaded week's). */
    /* …never over a read-only (byte-preserved) week: opening it shows it as it is saved (state/store.ts applyWeekModel),
       so every other read of it must agree — Fable's final read of phase 6, F1 (a belt: the delete refuses while such a
       week holds him on a day to come — person-delete.ts stashPreflight) */
    if(!isPreservedWeek(v)){
      const sc={dayOK:parsed.ok||{},cur:parsed.cv||{},als:parsed.a||[],orig:parsed.o||{},drafts:parsed.dr||{},amV:parsed.am};
      /* the week BY ITS SQUADRON (the reshape plan §7 C8): a week named by its qualified key ('u149@27/07/2026') is worked
         out as that squadron's — its requests land, never the unit in view's; a bare key is the unit in view's (qk). The
         bare date is for weekBundle's dates alone (above). */
      const w=qk(v);
      viewOfWeek(w,days,{loaded:false,issued:(di:number)=>{
        if(!sc.dayOK[di])return null;
        const ver=dayCurVerIn(sc,di,w);
        return (ver!=null?daySnapIn(sc,di,ver,w):null)||{};
      }});
    }
    return {days,dates};
  }catch(_e){ return null; }
}

/* ONE REQUEST, ONE ROW — ACROSS WEEKS ([REQ-ORPHAN-ROW], 28 Sep 26; D175's rule, which acceptInput has always kept for
   the LOADED week only). A request can cover days in two weeks (Sun 19 – Mon 20 Jul); landed on Sunday, its row sits in
   week 1, and once week 2 was loaded its card offered Accept on Monday and made a SECOND row (Fable's G3, D175's
   scenario round). The readers of "is this request's row somewhere else?" — acceptInput's guard, the delete/edit refusal
   (inputedit.tsx landedOnUnloadedWeek), the card (html.ts accCtl), a plan's leave-out (publish.ts rowsLeftOut) — ask it
   HERE, one body. READ-ONLY: it never writes a stash, and it never changes a request's filing (`acc` stays week-local —
   Astra 02: a filing read from another week would move a published day's pending count by navigation alone).
   The LOADED week's own entry is skipped, for its own squadron only: it is the stale copy written on the way out, never read back over DAYS (the
   same rule oilev.ts stashStanding keeps). A week never visited has no entry, so it holds no row. A stash that cannot
   be read FAILS CLOSED for a caller that would otherwise make a second row: 'unreadable' (Fable F7). */
/* THE FINDER READS STANDING ROWS ONLY ([DB-READINESS] group A, phase 6 (c) — Fable's round-2 F2). A row stands in a saved
   week when its request can stand on that day (overlay.ts standingRow: the request is there, an activity, covering the
   day, not filed under Unavailable — or read-only); a row whose request has been deleted, retyped or re-dated off the day
   since the week was saved is not its row any more, and a `kept` row on a day its request cannot stand on is the holder's
   dead row (D363), never "its row elsewhere". The finder NEVER lands: a landing on read is never "elsewhere" (a row that
   stands always beats one), and that is what keeps the landing on read (stashDays → overlay.ts viewOfWeek → rowElsewhere)
   from recursing. The parse is memoised on the stored blob alone — every row with `src`, with its day — and the request
   is asked at each lookup, so a request edited since is always read as it is now. */
type SrcCands=Map<string,Array<{row:any,di:number,dt:any}>>
const SRC_MEMO=new Map<string,SrcCands|null>()
function stashRowsBySrc(v:any):SrcCands|null{
  const blob=stashGet(v);
  if(blob==null)return new Map();
  /* memoised on the unit-qualified week AND the blob: two units' weeks of the same dates may hold the same bytes, and the
     dates read from them must be their own week's */
  const key=qk(v)+'|'+String(blob);
  if(SRC_MEMO.has(key))return SRC_MEMO.get(key)!;
  let rows:SrcCands|null=null;
  try{
    const p=JSON.parse(String(blob));
    if(p&&typeof p==='object'&&Array.isArray(p.d)){
      /* dated WITH the year: this is remembered, and a label without one is read by whichever year is on screen when it is
         asked (the bell's sheet of 29 Dec 26, find 40: with a 2027 week on screen a row of 3 Aug 26 read as one of 2027, and
         was not found) */
      const dates=weekDatesAbs(wkOf(v));
      rows=new Map();
      p.d.forEach((d:any,di:number)=>{ for(const r of ((d||{}).ground||[])){ const s=r&&String(r.src||''); if(!s)continue;
        let l=rows!.get(s); if(!l)rows!.set(s,l=[]); l.push({row:r,di,dt:dates[di]}); } });
    }
  }catch(_e){ rows=null; }
  if(SRC_MEMO.size>32)SRC_MEMO.clear();
  SRC_MEMO.set(key,rows);
  return rows;
}
const reqOf=(id:string,inp?:any)=>inp&&String(inp.iid||'')===id?inp:(INPUTS as any[]).find((r:any)=>r&&String(r.iid||'')===id)
/* the request's row that STANDS in saved week v: the first, in day order; null when none; 'unreadable' when the week is
   saved but cannot be read */
export function standingRowIn(v:any,id:any,inp?:any):{row:any,di:number}|'unreadable'|null{
  const m=stashRowsBySrc(v);
  if(m===null)return 'unreadable';
  const want=String(id||''), cands=m.get(want);
  if(!cands)return null;
  const r=reqOf(want,inp);
  /* …AND WEARS ITS NUMBER (overlay.ts wearsNumber; D4882): a row that wears another is of a line that left that day, and the week's own working-out takes
     it off (reconcileRequestRows). Asked here too, or this finder would hold a row "elsewhere" that no screen shows, and the input would land nowhere. */
  for(const c of cands)if(ownsRow(c.row,r,c.dt))return {row:c.row,di:c.di};
  return null;
}
/** WHERE AN INPUT'S LINE STANDS IN THE SAVED WEEKS OF SQUADRON `unit`, the week on screen left out (its saved days are the holder base's, state/holderbase.ts):
 *  the day, yyyy-mm-dd, of the saved row that wears the number of `inp` on a day `inp` covers; null where no saved week has one. `inp` is the input as it is
 *  asked about: its dates and its number may be those of before a change (state/sched-commit.ts keepCame). Only the weeks its dates reach are read. */
export function lineSavedIn(unit:string,inp:any):string|null{
  const id=String((inp&&inp.iid)||''), sp=inp?inputSpanIso(inp):null; if(!id||!sp)return null;
  for(const k of stashUnitKeys(unit)){
    if(unit===UNIT&&k===CURWEEK)continue;
    if(dayIso(k,6)<sp[0]||dayIso(k,0)>sp[1])continue;
    const hit=standingRowIn(qualify(unit,k),id,inp);
    if(hit&&hit!=='unreadable')return dayIso(k,hit.di);
  }
  return null;
}
/* every request's STANDING row in stashed week v — the first per request. null = stashed but unreadable. */
export function stashGroundBySrc(v:any):Map<string,{row:any,di:number}>|null{
  const m=stashRowsBySrc(v);
  if(m===null)return null;
  const out=new Map<string,{row:any,di:number}>();
  for(const id of m.keys()){ const hit=standingRowIn(v,id); if(hit&&hit!=='unreadable')out.set(id,hit); }
  return out;
}
/* the request's row on a week OTHER than the loaded one: where it stands, or 'unreadable' when a stashed week it COVERS
   could not be read and none was found readable, or null when it stands nowhere else. `inp` (the request) narrows the
   unknown to the weeks it could have a row in — a row stands only on a day its request covers (its card is drawn there)
   — so one unreadable saved week never blocks every other request in the app. Without it, any unreadable week counts.
   `unit` — WHOSE SAVED WEEKS ARE ASKED: the squadron in view's, or that of the week being worked out (overlay.ts landRequests).
   It asked the one in view's whatever week was worked out, so with 149 picked a 142 request's row on Monday was not found and
   a second one was worked out on its Saturday (find 40, as above). The week on screen is left out only for its own squadron:
   of any other squadron's week of those dates, the saved copy is the only one there is. */
export function savedRowElsewhere(id:any,inp?:any,unit:string=UNIT):{week:string,di:number,iso:string,row:any}|'unreadable'|null{
  const want=String(id||''); if(!want)return null;
  let unread=false;
  for(const k of stashUnitKeys(unit)){
    if(unit===UNIT&&k===CURWEEK)continue;
    const hit=standingRowIn(qualify(unit,k),want,inp);
    if(hit==='unreadable'){ if(!inp||weekDatesAbs(k).some((dt:any)=>inputCoversDate(inp,dt)))unread=true; continue; }
    if(hit)return {week:k,di:hit.di,iso:dayIso(k,hit.di),row:hit.row};
  }
  return unread?'unreadable':null;
}
/* Accept, its card and a load must also respect a line nobody has saved yet (D175, D1751).
   Without a saved row, a numbered arrival stands on its first day. Only the saved search
   above is used while working out that day, or the line would keep itself out. */
export function rowElsewhere(id:any,inp?:any,dt?:any):{iso:string}|'unreadable'|null{
  const hit=savedRowElsewhere(id,inp);
  if(hit||!inp?.came?.t||placeOf(inp)!=='g'||(inputUnitOf(inp)||UNIT)!==UNIT)return hit;
  // Outside its dates only a dead `kept` row of an older save can stand, and it never takes this arrival.
  if((dt!=null&&!inputCoversDate(inp,dt))||lineOn(DAYS as any[],String(id),inp))return null;
  const iso=inputSpanIso(inp)?.[0];
  return iso&&(iso<dayIso(String(CURWEEK),0)||iso>dayIso(String(CURWEEK),6))?{iso}:null;
}
/* "Sun 19 Jul" — a day named the way the day's list and the cards name it (UTC arithmetic, like dayIso) */
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export function isoDayWords(iso:string):string{
  const [y,m,d]=String(iso||'').split('-').map(n=>parseInt(n,10));
  if(!y||!m||!d)return String(iso||'');
  const dt=new Date(Date.UTC(y,m-1,d));
  return `${WD[dt.getUTCDay()]} ${d} ${MO[m-1]}`;
}
