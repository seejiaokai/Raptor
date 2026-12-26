import { hhmm, parseHM, lgT } from './time'
import { store } from './hooks'
import type { RuleOverrides, RuleWho } from './schema'
/* =====================================================================
   VALIDATION ENGINE — automatically flags scheduling conflicts.
   Thresholds are taken from the 149/142 aircrew sheet (BRF 02:20, crew
   rest 08:00, min turn 20). Rules are pure functions; re-run on any edit.
   ===================================================================== */
/* `step` is the ONE step-timing knob (owner, 21 Aug 26 — "can I confirm this
   rule will still work if I change the rules for step default timing?"). It
   pads the sortie's busy window (avail.ts, events.ts), sets the tight-turn
   floor (dekit+step), AND is the crew-rest late-show line: rest still running
   at T/O − step is a HARD breach — he is not late to the brief, he is unable
   to walk, kit up and start engines (the 6 Aug 26 ruling, then called the
   "latest show"). A separate `showLead` key carried that last job until
   21 Aug 26; two keys for one physical moment meant editing "Step before
   take-off" moved the busy windows but not the breach line — the exact drift
   the owner asked about, so showLead was REMOVED like aarNight before it.
   rulesLoad ignores a stored override for it (no RULE_SPEC entry). Don't
   reintroduce a second step-like key. */
export const VCONF:any={briefLead:140, dur:85, step:60, dekit:30, minTurn:20, tightTurn:120, crewRest:720,
  debrief:120,      // land + 2h — the flight debrief window
  reportLead:180,   // report to squadron 3h before T/O
  reportText:'IN TIME + WX/NOTAMS',
  longDay:720,      // more than 12h on the books = long work day
  epBrief:15,       // an EP sim briefs 15 min prior
  simDebrief:30,    // sim debrief runs 30 min after
  amtDebrief:30,    // AMT DEBRIEF row + 30 min
  openEnd:60,       // a row with a start and no end is assumed to run an hour
  maxRun:6,         // most consecutive days on the programme before a break day is due
  /* How many days before the week starts a member's input is due (owner,
     9 Aug 26; two weeks rather than one, owner 9 Aug 26). The deadline is
     the week's Monday minus this many days, and the day itself is still on
     time: at 14, an input for the week of Mon 17 Aug is due by Mon 3 Aug,
     and one last touched on the 4th is LATE. Unlike every other setting here
     it grades no flying — it marks the input, and nothing else, and
     downchits are exempt from it entirely (engine/inputs.ts). */
  inputLead:14,     // member input deadline, days before the week's Monday
  /* THE LATE CUT-OFF HAS TWO SHAPES, AND EACH CALENDAR ITS OWN (owner D628, D639, 7 Oct 26 — "the late cut-off can be
     set either as a number of days or as a weekday of a number of weeks before, for example the Wednesday two weeks
     prior"; the SANS calendar and the Inputs calendar each have their own). Mode 0 = a number of days before the
     week's Monday (inputLead / sansLead) — the rule as it always was; mode 1 = a weekday (Monday = 0) of a number of
     weeks before: the week's Monday - weeks x 7 + weekday. The Inputs set starts on mode 0, so nothing about it moves;
     the SANS set starts as the Wednesday two weeks before, his own example. Read by engine/inputs.ts dueOfWeekISO. */
  inputCutMode:0, inputCutWd:2, inputCutWeeks:2,
  sansLead:14, sansCutMode:1, sansCutWd:2, sansCutWeeks:2,
  scDayFrom:7*60,   // an SC shift wholly inside this window is a DAY shift
  scDayTo:19*60,
  /* PROMOTED FROM A HARD-CODED LITERAL (owner, 21 Aug 26 — "I don't wanna
     hard code too many things and have no flexibility"). It was a fixed 90
     buried in events.ts/avail.ts; at this default the engine's behaviour is
     byte-identical to before (and to the reference), so parity is untouched
     — the gain is that the Logic tab can now move it. A sibling `aarNight`
     setting lived here for a few hours the same day and was REMOVED by the
     owner's next ruling: night AAR is the wave's nightness (or an explicit
     NAAR), never a landing-time line — don't reintroduce a clock for it. */
  simLen:90,        // a sim row with no end time is assumed to run this long
  /* A FLIGHT WITH NO LANDING TYPED (blank or "TBD") IS ASSUMED TO LAND THIS LONG AFTER TAKE-OFF (owner D2046, D2047,
     15 Nov 26 — "Default u can put 60 minutes"). Every check that reads a flying line's landing reads this assumed one
     (events.ts ldM, avail.ts, oil.ts fltOilWin) and says so in its words. Not the reference's `dur` (85, "unused"): a
     setting of its own, so the reference's value and parity are untouched. */
  fltLen:60,
  /* WEEKEND / PUBLIC-HOLIDAY WORK EARNS OIL (owner, 16-17 Aug 26; the ONE
     uniform rule since 28 Aug 26 — Leave War sync wire 4). Work stood on a
     non-working day credits OIL in Leave War by hours alone, measured
     START TO FINISH across the person's whole day (envelope, gaps included
     — owner, 29 Aug 26): this
     many worked minutes or more is a FULL day (FO, 1.0), under it a HALF
     (HO, 0.5) — regardless of time of day or shift shape (the old SC
     AM/PM-window rule is deleted). "6 hours 1 min or more" is the owner's
     own line (17 Aug 26, corrected from a plain 6h the same day): exactly
     six hours is still a HALF day. engine/oil.ts is its reader, at publish
     time and in the Duty & commitments input ask. */
  oilFullMin:6*60+1}; // worked minutes that make a FULL day of OIL
/* SC currency. A shift that sits wholly inside 07:00–19:00 is a DAY shift and
   needs SC DAY; anything reaching outside it is a NIGHT shift and needs SC
   NIGHT. Crew change times move, so the window is read off the shift as
   scheduled rather than assumed from the AM/PM label. */
/* the SC day window is a setting, not a constant — it is edited on the Logic tab
   like every other threshold, so it lives in VCONF with the rest of them. The
   frozen SC_DAY_FROM/SC_DAY_TO copies that sat here "for reference" are gone
   (21 Aug 26): nothing read them, and a frozen twin of a live setting is
   exactly the stale-reader trap the one-knob tests in ruleflex.test.ts exist
   to keep out — the standard values live in RULE_STD like every other rule's. */
/* What an SC MAIN shift cannot share a minute with. A flight, a sim, a duty post
   or another shift means the man is wanted in two places — hard. A ground event
   or a squadron programme item is not: you can still give academics to the man
   standing SC, so that pairing is only an advisory (SHIFT_SOFT). The crew picker
   reads this same table, so what bars a name from an armed SC slot and what the
   engine flags afterwards can never drift apart. */
/* Every event kind, and whether an SC MAIN shift clashing with it is a Warning
   (true) or an Advisory (false). A full map rather than a sparse one so the Logic
   tab can offer every kind as a toggle — the engine only ever tests truthiness. */
export const SHIFT_HARD:any={fly:true,sim:true,duty:true,shift:true,ground:false,prog:false};
/* =====================================================================
   EDITABLE RULES
   The engine reads its thresholds out of VCONF and its clash grading out of
   SHIFT_HARD. Both are plain objects, so the Logic tab edits them in place and
   every rule that reads them changes with them — nothing is duplicated.

   RULE_STD is the squadron standard, captured before anything can touch it. It
   is the thing "Reset to standard" restores, and the thing a modified setting is
   measured against. Overrides are saved locally and reloaded on next open.

   Deliberately NOT here: no second-person approval. The squadron asked for
   none. (No rule versioning stood here too, 7 Aug 26 — set aside by the owner's
   D2005, 12 Nov 26: a published day is checked by the Logic settings it was
   published under, which each issued version keeps — withRuleVals below.) What IS kept: only an admin can edit, a modified value is
   labelled wherever it appears, and the week banner says so.
   ===================================================================== */
export const RULE_STD:any=Object.freeze({v:JSON.parse(JSON.stringify(VCONF)),
                              s:JSON.parse(JSON.stringify(SHIFT_HARD))});
/* A DAY JUDGED BY THE SETTINGS IT WAS PUBLISHED UNDER (owner D2005, 12 Nov 26 — "Tuesday stays clean"; widening D1991).
   Each issued version keeps the Logic settings its checks read (faceattrs.ts dayRuleVals → `snap.rv`). While one day is
   judged — its events built, its own checks run — this lays those values over VCONF and SHIFT_HARD, so every reader in
   the engine, present and future, reads the day's own without a second copy of any rule; restored in its finally.
   Nothing inside may write. A value the version did not keep (a version issued before this build, D56) reads today's.
   `ruleNow` is for the readers that must never take a day's kept value — the OIL block (oil.ts), whose own kept values
   ride the OIL evidence, and whose following a changed setting on a published day is the owner's question. */
let RULE_LIVE:any=null, RULE_LIVE_SH:any=null;
export function withRuleVals<T>(rv:any,fn:()=>T):T{
  if(!rv||typeof rv!=='object')return fn();
  const keys=Object.keys(rv).filter((k:any)=>k!=='shiftHard'&&k in VCONF&&rv[k]!=null&&isFinite(+rv[k])&&VCONF[k]!==+rv[k]);
  const sh=rv.shiftHard&&typeof rv.shiftHard==='object'?rv.shiftHard:null;
  const shk=sh?Object.keys(SHIFT_HARD).filter((k:any)=>k in sh&&!!sh[k]!==!!SHIFT_HARD[k]):[];
  if(!keys.length&&!shk.length)return fn();
  const outer=RULE_LIVE, outerSh=RULE_LIVE_SH, v0:any={}, s0:any={};
  if(!RULE_LIVE){RULE_LIVE={...VCONF}; RULE_LIVE_SH={...SHIFT_HARD};}
  keys.forEach((k:any)=>{v0[k]=VCONF[k];}); shk.forEach((k:any)=>{s0[k]=SHIFT_HARD[k];});
  try{ keys.forEach((k:any)=>{VCONF[k]=+rv[k];}); shk.forEach((k:any)=>{SHIFT_HARD[k]=!!sh[k];}); return fn(); }
  finally{ Object.assign(VCONF,v0); Object.assign(SHIFT_HARD,s0); RULE_LIVE=outer; RULE_LIVE_SH=outerSh; }
}
/* TODAY'S SETTINGS, WHOLE, INSIDE A DAY JUDGED BY ITS KEPT ONES (D2005 — Astra's read, finding 3). `ruleNow` covers the
   readers that ask for it by name; a calculation that reaches ordinary VCONF readers further down — OIL's live earning
   test runs through who is available (avail.ts: step, dekit, simLen, openEnd) — would still take the day's kept values.
   This lifts the overlay for the length of `fn`: VCONF and SHIFT_HARD back to today's, put back over again after. */
export function withLiveRules<T>(fn:()=>T):T{
  if(!RULE_LIVE)return fn();
  const live=RULE_LIVE, liveSh=RULE_LIVE_SH, v0:any={...VCONF}, s0:any={...SHIFT_HARD};
  try{ Object.assign(VCONF,live); if(liveSh)Object.assign(SHIFT_HARD,liveSh); RULE_LIVE=null; RULE_LIVE_SH=null; return fn(); }
  finally{ Object.assign(VCONF,v0); Object.assign(SHIFT_HARD,s0); RULE_LIVE=live; RULE_LIVE_SH=liveSh; }
}
export const ruleNow=(k:any)=>RULE_LIVE&&k in RULE_LIVE?RULE_LIVE[k]:VCONF[k];
/* every setting the Logic tab may edit: label, unit, and the bounds outside
   which a value is not a squadron rule but a typo */
export const RULE_SPEC:any={
  step:      {t:'Step before take-off',      u:'min', lo:0,  hi:240},
  dekit:     {t:'Dekit after landing',       u:'min', lo:0,  hi:240},
  briefLead: {t:'Flight brief before T/O',   u:'min', lo:0,  hi:480},
  reportLead:{t:'Default rally before T/O (an empty R box suggests it, a day with nothing entered starts at it, and + In-time fills it in)', u:'min', lo:0,  hi:480},
  reportText:{t:'Words the + In-time button fills in (up to 60 characters)',kind:'text',u:'text',maxlen:60},
  debrief:   {t:'Flight debrief after land', u:'min', lo:0,  hi:480},
  crewRest:  {t:'Crew rest',                 u:'min', lo:240,hi:1440},
  tightTurn: {t:'Tight turn threshold',      u:'min', lo:0,  hi:480},
  longDay:   {t:'Long work day',             u:'min', lo:240,hi:1440},
  openEnd:   {t:'Assumed length, no end time',u:'min',lo:5,  hi:480},
  epBrief:   {t:'EP sim brief',              u:'min', lo:0,  hi:240},
  simDebrief:{t:'Sim debrief',               u:'min', lo:0,  hi:240},
  amtDebrief:{t:'AMT debrief',               u:'min', lo:0,  hi:240},
  scDayFrom: {t:'SC day window opens',       u:'time',lo:0,  hi:1439},
  scDayTo:   {t:'SC day window closes',      u:'time',lo:0,  hi:1439},
  simLen:    {t:'Assumed sim length, no end time',u:'min',lo:15,hi:480},
  fltLen:    {t:'A flight with no landing typed',u:'min',lo:15,hi:480},   // D2046, D2047
  oilFullMin:{t:'Full-day OIL threshold (worked mins)',u:'min',lo:60, hi:720},
  maxRun:    {t:'Max days worked in a row',  u:'days',lo:1,  hi:14},
  inputLead: {t:'Member input deadline before the week',u:'days',lo:0,hi:60},
  inputCutMode: {t:'Inputs late cut-off is set as',u:'cutmode',lo:0,hi:1},
  inputCutWd:   {t:'Inputs late cut-off weekday',u:'wd',lo:0,hi:6},
  inputCutWeeks:{t:'Inputs late cut-off weeks before',u:'weeks',lo:1,hi:8},
  sansLead:     {t:'SANS availability deadline before the week',u:'days',lo:0,hi:60},
  sansCutMode:  {t:'SANS late cut-off is set as',u:'cutmode',lo:0,hi:1},
  sansCutWd:    {t:'SANS late cut-off weekday',u:'wd',lo:0,hi:6},
  sansCutWeeks: {t:'SANS late cut-off weeks before',u:'weeks',lo:1,hi:8},
  minTurn:   {t:'Minimum turn (unused)',     u:'min', lo:0,  hi:480},
  dur:       {t:'Default sortie length (unused)',u:'min',lo:0,hi:480},
};
export const KIND_LABEL:any={fly:'a flight',sim:'a sim',duty:'a duty post',shift:'another shift',
  ground:'a ground event',prog:'a programme item'};
/* a setting reads as a clock time or as a duration */
export const WD_NAMES=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const ruleFmt=(k:any,v:any)=>{const u=RULE_SPEC[k]&&RULE_SPEC[k].u;
  /* the late cut-off's three (D628): a weekday by its name, a number of weeks, and which of the two shapes */
  if(u==='wd')return WD_NAMES[v]||String(v);
  if(u==='weeks')return `${v} week${v===1?'':'s'}`;
  if(u==='cutmode')return v===1?'a weekday':'a number of days';
  return u==='text'?v:u==='time'?hhmm(v):u==='days'?`${v} day${v===1?'':'s'}`:lgT(v);};
export const ruleParse=(k:any,txt:any)=>{
  if(RULE_SPEC[k]&&RULE_SPEC[k].kind==='text')return typeof txt==='string'?txt.replace(/[\r\n]+/g,' ').trim().slice(0,RULE_SPEC[k].maxlen)||RULE_STD.v[k]:null;
  const s=String(txt).trim();
  /* clock fields tolerate the squadron's own spellings — "1900", "19:00",
     "1900H", "19:00L" all mean the same time (owner, 21 Aug 26: "whats the
     tolerance in detecting data that are similar, like 0900 vs 0900H").
     The suffix is stripped, not parsed: H and L both mean local here. */
  if(RULE_SPEC[k]&&RULE_SPEC[k].u==='time'){const m=parseHM(s.replace(/\s*[HL]$/i,'')); return m==null?null:m;}
  /* a day count is a plain number — "6", "6 days" — never minutes; so are a weekday (0 = Monday), a number of weeks
     and the cut-off's shape */
  if(RULE_SPEC[k]&&(RULE_SPEC[k].u==='days'||RULE_SPEC[k].u==='wd'||RULE_SPEC[k].u==='weeks'||RULE_SPEC[k].u==='cutmode')){const m=s.match(/^(\d+)/); return m?+m[1]:null;}
  /* "12h", "2h20", "90", "90 min" all mean the same thing */
  const hm=s.match(/^(\d+)\s*h\s*(\d{1,2})?$/i);
  if(hm)return +hm[1]*60+(+(hm[2]||0));
  const n=s.match(/^(\d+(?:\.\d+)?)\s*(?:min|m)?$/i);
  return n?Math.round(+n[1]):null;};
export function ruleOff(k:any){return VCONF[k]!==RULE_STD.v[k];}
export function kindOff(k:any){return !!SHIFT_HARD[k]!==!!RULE_STD.s[k];}
export function rulesOffCount(){
  return Object.keys(RULE_SPEC).filter(ruleOff).length
       + Object.keys(KIND_LABEL).filter(kindOff).length;}
/* W2 (the Codex stack check, 5 Oct 26): the settings a CHECK reads. A text setting (D511 — the words the
   "+ In-time" button fills in) is a wording preference no rule reads, so it must not light the Logic page's
   "changed from the squadron standard" strip (the RULES MODIFIED stamp it also lit went in D1098, 21 Oct 26) — a
   squadron that says RALLY would wear the strip for good and could no longer tell when a real rule had changed. rulesOffCount() still counts it for "N off standard" and Reset. */
export function rulesCheckedOffCount(){
  return Object.keys(RULE_SPEC).filter((k:any)=>RULE_SPEC[k].kind!=='text'&&ruleOff(k)).length
       + Object.keys(KIND_LABEL).filter(kindOff).length;}
/* WHO LAST CHANGED THE BRIEF SETTING AND EACH OIL SETTING, AND WHEN ([DRAFT-COUNT-HANDOVER] step 6a part 1 — owner D4293
   T7, D4191 "remember who last changed each OIL setting and when"). The stored record carries a third part beside `v` and
   `s`: `by[key] = {t, who, pid}` — the time of the save that last moved that value, the person's name as it was then and
   his id under it (D1589), the change history's own three (editlog.ts ELogRow). A setting never changed since this was
   built has none (blank). On screen: the brief setting's line under "To go out" (ui/pendlist.ts), with the new count on.
   The keys: the brief lead, and each value oil.ts oilRuleValsNow reads (rulewho.test.ts holds the two lists to each other). */
export const RULE_WHO_KEYS=['briefLead','reportLead','debrief','oilFullMin','fltLen'] as const;
/* the names a stored record holds, each checked: storage is untrusted, as rulesLoad says */
export function ruleWhoIn(r:any):NonNullable<RuleOverrides['by']>{
  const out:any={}, b=r&&r.by; if(!b||typeof b!=='object')return out;
  RULE_WHO_KEYS.forEach((k:any)=>{const m=Object.prototype.hasOwnProperty.call(b,k)?b[k]:null;
    if(m&&typeof m.t==='number'&&isFinite(m.t)&&typeof m.who==='string')out[k]={t:m.t,who:m.who,pid:typeof m.pid==='string'?m.pid:null};});
  return out;}
/* …and of the squadron in view, whose schedule a "To go out" line is about (ui/pendlist.ts) */
export const ruleWhoNow=()=>ruleWhoIn(store.get('rules',null));
/* a number value as a stored record gives it: the override inside its range, else the standard — rulesLoad's own reading */
const ruleNumIn=(r:any,k:any)=>{const n=r&&r.v&&r.v[k],sp=RULE_SPEC[k];
  return typeof n==='number'&&isFinite(n)&&n>=sp.lo&&n<=sp.hi?n:RULE_STD.v[k];};
/* THE RECORD A SAVE STORES: `now` as its writer gave it, with the names worked out here from the two records' values — a
   value this save moves takes `me`, every other keeps the name it had. So no writer has to carry `by`, and outside a running
   command a `by` handed in is never believed. (Inside one the record is written as it stands, for an Undo and a rollback: no
   app code may save it there — state/rulewho-scan.test.ts.) `me` null (nobody signed in): a moved value goes blank rather than keep a name that is no longer true.
   Kept while it holds a name, though every value is back at the standard; with none, it is what was stored before this. */
export function rulesStamped(was:any,now:any,me:RuleWho|null){
  const had:any=ruleWhoIn(was), by:any={};
  RULE_WHO_KEYS.forEach((k:any)=>{const m=ruleNumIn(was,k)!==ruleNumIn(now,k)?me:had[k]; if(m)by[k]={...m};});
  if(Object.keys(by).length)return {...(now||{v:{},s:{}}),by};
  if(!now||!('by' in now))return now;
  const out={...now}; delete out.by; return out;}
/* persistence — only what differs from standard is stored, so a later change to
   the standard is picked up rather than silently overridden by a stale copy.
   (`by`, above, is put on by the `settings.rules` command as it stores this — state/people-settings-commit.ts — and by
   nothing here: rulesReset below hands over no record at all.) */
export function rulesSave(){
  const v:any={},s:any={};
  Object.keys(RULE_SPEC).forEach((k:any)=>{if(ruleOff(k))v[k]=VCONF[k];});
  Object.keys(KIND_LABEL).forEach((k:any)=>{if(kindOff(k))s[k]=!!SHIFT_HARD[k];});
  store.set('rules',(Object.keys(v).length||Object.keys(s).length)?{v,s}:null);}
export function rulesLoad(){
  const r=store.get('rules',null); if(!r)return;
  /* isFinite("840") is true — a string sailed through and every arithmetic on
     it became concatenation, poisoning REST[] and the crew-rest maths. Storage
     is editable by hand, so it is treated as untrusted input. */
  Object.keys(r.v||{}).forEach((k:any)=>{const sp=RULE_SPEC[k], n=r.v[k];
    if(!Object.prototype.hasOwnProperty.call(RULE_SPEC,k))return;
    if(sp.kind==='text'){const txt=ruleParse(k,n);if(txt!=null)VCONF[k]=txt;}
    else if(typeof n==='number'&&isFinite(n)&&n>=sp.lo&&n<=sp.hi)VCONF[k]=n;});
  /* hasOwnProperty, not `in`: `in` walks the prototype chain, so a stored blob
     carrying "toString" or "constructor" as a key wrote those onto SHIFT_HARD
     as real own properties (audit, 12 Aug 26). Grading was unaffected — only
     the six real kinds are ever looked up — but the Logic page counted them
     and told the squadron "10 kinds are hard" when four are, and any future
     string coercion of SHIFT_HARD would have thrown. Only reachable by hand-
     editing storage, which is exactly the input a LOAD path has to survive. */
  Object.keys(r.s||{}).forEach((k:any)=>{if(Object.prototype.hasOwnProperty.call(KIND_LABEL,k))SHIFT_HARD[k]=!!r.s[k];});}
/* [CMDL-FINISH] R3-001 — reset VCONF/SHIFT_HARD to the squadron standard IN
   MEMORY ONLY (no storage write). rulesLoad only OVERLAYS overrides, so the
   settings write()/rollback rehydrator must reset to defaults FIRST (else
   restoring an older/smaller rules record leaves a dropped override live).
   rulesReset keeps its storage clear for the Logic-tab "reset to standard". */
export function rulesResetMem(){
  Object.keys(RULE_STD.v).forEach((k:any)=>VCONF[k]=RULE_STD.v[k]);
  Object.keys(RULE_STD.s).forEach((k:any)=>SHIFT_HARD[k]=RULE_STD.s[k]);}
export function rulesReset(){
  rulesResetMem();
  store.set('rules',null);}
