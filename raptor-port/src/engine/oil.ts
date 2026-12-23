/* the OIL block reads TODAY's settings, never a published day's kept ones (owner D2005 leaves OIL as it was; a
   published day's OIL keeps the three values its block kept — the block's own, with its evidence, oilev.ts — and a change
   of one reads pending where it would write anyone's OIL record (amount or worked times) differently, until the day is
   published again: D592 (4), D2044, oilev.ts oilRuleShift): rules.ts ruleNow, which is VCONF outside a day judged by its kept settings */
import { ruleNow } from './rules'
import { oilAsks, inputUnitOf, idsOf, noneRemain } from './inputs'
import { UNIT } from './unitview'
import { parseHM } from './time'
import { isStandalone, saExemptKind, saFlies, saAnyFlies, saDeskFlies } from './waves'
import { PEOPLE, realP, whoId, isSpecial } from './people'
import { whoArr } from './slots'
import { parseReportingLines, resolveReporting, scReport } from './reporting'
/* =====================================================================
   WEEKEND / PUBLIC-HOLIDAY WORK EARNS OIL — Leave War sync wire 4
   (owner, 16-17 Aug 26, REWRITTEN 28 Aug 26: "It will just use the same
   rule as all I mentioned … they see if the person works 6 hours or less,
   it's auto HO credited. If it's more than 6 hours, it's FO. Regardless of
   time or shift in that day.")

   This module answers ONE question: given a day's content, how much OIL
   does each person's work on it earn — 0.5 (Leave War's HO) or 1 (FO).
   It does not know what a weekend or a public holiday is; whether the day
   is non-working at all is Leave War's answer (DayInfo.ph and the 'off'
   event tags live there), asked by src/leavewar/sync.ts, which is also
   where the credit is posted. Keeping this half DOM-free and Leave-War-free
   means the rule is testable against a bare day blob — including a frozen
   snapshot, which is what the sync wire actually feeds it: an ISSUED day is
   the squadron's word that the work stood.

   THE RULE (one law, every source — the 28 Aug 26 rewrite; the measure
   corrected 29 Aug 26): a person's worked minutes for the day are the
   ENVELOPE of everything they did — FIRST start to LAST end, the gaps
   between events included (owner, 29 Aug 26: "the in between timing, even
   tho there's nothing, they are still in squadron") — then ONE threshold:
   under ruleNow('oilFullMin') (361 — "6 hours 1 min or more is full", so exactly
   six hours is still a half, re-confirmed by the owner 29 Aug 26 for the
   envelope reading) is HO, at or over it is FO. The first cut summed an
   interval union instead; do not bring the sum back — 7-8am plus 12-1pm is
   a six-hour day at work, not a two-hour one. The old SC shift-window rule
   (AM/PM halves of the SC day window, the midpoint, the night-shift clause)
   stays DELETED — do not resurrect it; the owner removed it by name.

   What pools, exactly:
   - An SC MAIN seat, by its shift's written times (to→ld) — from the shift's
     typed B, the crew's in-time, where that is filled and earlier (D606).
   - Any ORDINARY flying seat, by the working day the sortie costs: report
     through landing plus ruleNow('debrief') — the owner's pick (28 Aug 26).
     THE REPORT IS THE ENTERED IN-TIME / RALLY ([OIL-WORK-START] — owner, D591,
     D592, 5 Oct 26: "it should take the actual intime/rally time right? not
     the nominal report timing"): the earliest stage that applies to the
     formation, read by the ONE shared reader (reporting.ts resolveReporting —
     the body the day's events, the work-hours bar and crew rest read; pure, so
     a frozen snapshot answers from its own lines). Only where no line gives a
     clock is it the nominal time, T-O minus ruleNow('reportLead'). Until then the
     typed lines were never consulted ("a stated simplification").
   - A sim row (AMT and OFT), by its written str→end.
   - A duty row, by its written str→end — stretching the same envelope.
   - A ground-programme row, by its written str→end — EXCEPT a row carrying
     `src` (an accepted personal input): those are the ask-flow's to credit
     (row.oil on the input), never auto — a Saturday dental appointment must
     not mint OIL uninvited.
   - A Common Programme row (day.allhands), by its written str→end. A `who`
     entry that is a sentinel puck (ALL / ALL AVAIL) expands — via the
     injected opts.expandAll, so this file stays Leave-War-free — to
     everyone available for that window (aircrew minus SANS, the owner's
     28 Aug 26 pick, resolved by the caller). Without a resolver the
     sentinel simply drops, as it always did.
   NOT earning BY DEFAULT, but reachable and switchable (D24/D35, 22 Sep 26 —
   [OIL-SEATS-CAN-EARN] step 4; they used to be skipped before this walk saw
   them at all, so no switch could be drawn and no decision could exist):
   - An SC SPARE — standing by at home, reachable but not at work.
   - AVALON and BB — the whole wave AND the desk block it brings (`dw.sa`),
     including a block MINTED from an AVALON template (D35).
   Each arrives with `dflt:false`; an item mark of `1`, or an `allow` on one
   man, is what credits it.
   NOT earning, deliberately, and nothing switches these on:
   - A cancelled structure at any level (cx) — a duty that did not stand.
   - A row with no readable times: the owner's rule is "based on what timing
     was written", and inventing openEnd/simLen defaults here would mint
     OIL from a guess (events.ts may guess for display; credit may not). */

/* the ENVELOPE of [s,e) spans in minutes — first start to last end, gaps
   included (owner, 29 Aug 26: between two events the person is still in
   squadron, so the day at work runs report to release, not the sum of the
   bookings). The cap-at-one-day is structural: one envelope per day can
   never credit twice for the same hour. */
export function envMin(spans:[number,number][]){
  if(!spans.length)return 0;
  let lo=spans[0][0],hi=spans[0][1];
  for(const [a,b] of spans){ if(a<lo)lo=a; if(b>hi)hi=b; }
  return hi-lo;
}
/* THE LOGIC VALUES A DAY'S OIL IS WORKED OUT FROM ([OIL-WORK-START], D592 (4) — "a published day keeps the OIL it went
   out with"): the nominal report lead (read only where a line has no in-time or Rally entered), the debrief after
   landing, and the full-day line. A published day keeps the three it went out with (oilev.ts — the evidence block's
   `rv`) and every reader of its OIL hands them back in here; with none handed in, today's are read. */
/* …and, since D2046 (15 Nov 26), the assumed flight length — a sortie with no landing typed earns to its take-off plus it,
   so a published day keeps it with the other three (D2044). A block kept before it existed has none: today's is read. */
export interface OilRuleVals{reportLead:number;debrief:number;oilFullMin:number;fltLen?:number}
export const oilRuleValsNow=():OilRuleVals=>({reportLead:ruleNow('reportLead'),debrief:ruleNow('debrief'),oilFullMin:ruleNow('oilFullMin'),fltLen:ruleNow('fltLen')});
/* the one threshold: 0 for no measured work, HO under the line, FO at it */
export function uniformOil(min:number,full?:number|null){
  return min<=0?0:(min>=(full==null?ruleNow('oilFullMin'):full)?1:0.5);
}
/* an INPUT's own standing under the same law (the ask-flow's suggestion):
   all-day is a full day (owner, 28 Aug 26 — "ask as FO"), a timed record by
   its length, unreadable times ask nothing.
   …BY THE INPUT'S OWN SQUADRON'S THRESHOLD (batch 1's second half, §15 D4 / §16 D4′): `unit` the input's squadron
   (engine/inputs.ts inputUnitOf); the loaded one's is VCONF's (ruleNow), another's its stored rules (state/cutoff.ts
   installs the reader, as it does the cut-off's — engine/inputs.ts cutBackFor) — so Hunter, a View holder of 149 with
   149 picked, is asked of his own 142 input what 142's threshold gives. No unit: the loaded squadron's, as before. */
let RULE_OF:((unit:string,key:string)=>number)|null=null;
export function setRuleOfUnit(fn:((unit:string,key:string)=>number)|null){RULE_OF=fn;}
const ruleFor=(k:string,unit?:any)=>unit&&unit!==UNIT&&RULE_OF?RULE_OF(String(unit),k):ruleNow(k);
export function inputOilAmt(allday:any,s:any,e:any,unit?:any){
  if(allday)return 1;
  if(s==null||e==null)return null;
  let en=e; if(en<s)en+=1440;
  const d=en-s;
  return d<=0?null:(d>=ruleFor('oilFullMin',unit)?1:0.5);
}
/* AN ANSWER IS YES OR NO, SO A YES GOES STALE ONLY WHEN THE HOURS MOVE ITS PRICE (chat 515, 22 Dec 26 — D762, and his
   28 Aug 26 rule: "a positive answer the new hours no longer price"). The stored amount is what the question showed when
   it was given; the credit reads it as yes or no and works the amount out from the hours (oilev.ts claimDefault). So the
   hours as they stood and as they now stand are priced under ONE squadron's threshold — that of whoever is first named
   after the save — and compared with each other, never with the stored number: a man leaving, or the "Full day of OIL"
   line moving, is no reason to ask again. */
export function yesStale(before:any,after:any,unit:any=inputUnitOf(after)):boolean{
  return inputOilAmt(before.allday,before.s,before.e,unit)!==inputOilAmt(after.allday,after.s,after.e,unit);
}
/* THE ANSWERS A CHANGE LEAVES STANDING — the voiding rule as ONE function (the Inputs / SANS redesign, plan §3.13).
   The rule is the owner's of 28 Aug 26 and lived inline in the editor's save: the answers belong to the commitment as
   it was acknowledged, so retyped out of the kinds that ask, or with NOBODY it held left in it (inputs.ts noneRemain),
   they are all void; a POSITIVE answer the new hours no longer price (yesStale, above) is dropped (the day reads
   unanswered again); a no (0) stays — hours cannot change a no; a change of dates alone keeps them (an answer for a day
   no longer covered is inert to the credit pass). Three callers, one answer: the question's gate (ui/inputedit.tsx
   oilGate), the save itself (saveInputEdit there) and the check on what a member's command really changed
   (state/perms.ts) — a filer may answer for another man (D660), and what he did not answer must be exactly what this
   leaves. `before` is the record as it stood (its people, its hours, its answers); `after` as it now stands (its people,
   type and hours); `unit` as yesStale takes it. A fresh object, or undefined when none stand. */
export function voidedOil(before:any,after:any,unit:any=inputUnitOf(after)):Record<string,number>|undefined{
  const was=before&&before.oil;
  if(!was||!after)return undefined;
  if(!oilAsks(after.type)||noneRemain(before,idsOf(after)))return undefined;
  const stale=yesStale(before,after,unit), out:Record<string,number>={};
  for(const k of Object.keys(was)){ if(was[k]>0&&stale)continue; out[k]=was[k]; }
  return Object.keys(out).length?out:undefined;
}
/* …AND ITS TWIN FOR A CHANGE MADE FROM A ROW ON THE SCHEDULE (owner D739 reading 4, D740 reading 4, 10 Oct 26 — "no OIL
   question is asked on the schedule when the hours change — the answer the input carries stays and the amount is worked
   out from the new hours"; the plan docs/superpowers/plans/2026-10-10-group-input-one-row-plan.md §4.7). The same first
   rule — retyped out of the kinds that ask, or with nobody it held left in it, every answer is void (a new holder has
   not answered) — and then the difference: a Yes STAYS a Yes, at what the new hours give; a No stays a No. A schedule-side
   change never DELETES a Yes: hours that price nothing leave the stored amount as it was (the credit is worked out from
   the hours, so it earns nothing meanwhile, and the next hours re-price it). HOURS WORTH WHAT THEY WERE WORTH leave every
   answer as it was (22 Dec 26): a remark typed on the row, after the "Full day of OIL" line had moved, rewrote a Yes for a
   day the input no longer covers (D731 (7)) and wrote a line of OIL history for it. The 28 Aug 26 rule above is the input's
   own window's. One caller: ui/inputedit.tsx commitInputEdit, for a scheduler's save made from a row. */
export function repricedOil(before:any,after:any):Record<string,number>|undefined{
  const was=before&&before.oil;
  if(!was||!after)return undefined;
  if(!oilAsks(after.type)||noneRemain(before,idsOf(after)))return undefined;
  const now=yesStale(before,after)?inputOilAmt(after.allday,after.s,after.e,inputUnitOf(after)):null, out:Record<string,number>={};
  for(const k of Object.keys(was))out[k]=(was[k]>0&&now!=null)?now:was[k];
  return Object.keys(out).length?out:undefined;
}

/* WHAT KIND of work a span was — the word the OIL tracker shows as the
   credit's reason (owner, 2 Sep 26: "be slightly more specific, like SIM,
   FLT, Duty"). FLT = a flying seat, SIM = a sim row, Duty = a duty row, the
   Ground and Common Programme, and an ALL / ALL AVAIL puck on either. */
export type OilWorkSrc='FLT'|'SIM'|'Duty';
/* `item` is the ITEM this span came off — the address a scheduler's OIL
   decision hangs on ([OIL-AUTO-REMOVE] §7.4, engine/oilev.ts). It is keyed by
   what SURVIVES an ordinary member edit: an input-derived row by the INPUT's own
   id, a hand-built row by its `rid`. `via` says which half of the evidence
   produced it — the schedule, or a duty-and-commitments claim. */
/* `dflt` is THE SEAT'S OWN ANSWER before anyone decides anything: does this
   piece of work earn by default? It rides the SPAN and not the item because one
   `item` is stamped per ROW and every occupant takes it — a duty row's named man
   and an ALL AVAIL in its extras share one address, and an SC formation's MAIN
   and SPARE seats share one address. An item-level default would therefore have
   to answer for both at once, which is exactly the finding Codex OSE-01 and
   Fable M3 reached from opposite directions. The span is the only thing that is
   not shared.

   EVERYTHING IS `true` UNTIL THE FOUR EXEMPT KINDS ARRIVE (D28: nothing earns
   less than it does today). The kinds that will carry `false` — an SC SPARE
   seat, an AVALON or BB line, an AVALON desk — are still skipped before this
   walk reaches them; step 4 lifts those skips and they arrive already off. */
export interface OilWork{s:number;e:number;src:OilWorkSrc;item?:string;dflt:boolean;via?:'schedule'|'input'}
/* THE ITEM ADDRESS GRAMMAR, in one place so the walk below, the evidence block
   and the board's OIL mode can never spell it differently. A row with no rid
   yet has NO item address: it cannot be marked individually (the day blanket
   still covers it) rather than taking a positional address a reorder would move
   under it. */
export const inputItemKey=(iid:any)=>`i:${iid}`;
export const rowItemKey=(rid:any)=>rid?`r:${rid}`:'';
/* a ground row's item: the input it came from, else the row itself */
export const groundItemKey=(g:any)=>(g&&g.src)?inputItemKey(g.src):rowItemKey(g&&g.rid);

/* A FLYING LINE'S OIL WINDOW, ONE BODY ([OIL-ZERO-SPAN-SORTIE], 20 Oct 26): its report — the earliest applicable entered
   in-time / Rally, the evening before when the clock is later than the take-off (D503), else the nominal lead before the
   take-off (D591, D592) — to its landing plus the debrief. Null when that measures nothing. The credit (dayOilWork below)
   and the screen's words about a line whose take-off is its landing (fltMeasuresNothing, validate.ts FLT_NO_LEN_SAYS) both
   read this, so a line the screen says earns can never be one the credit pays nothing for, nor the other way round. */
/* `flt` (D2046, 15 Nov 26): a sortie with its take-off typed and no landing earns to its ASSUMED landing, the take-off
   plus the Logic flight length, as every other check reads it; left out (the screen's words), no landing measures nothing
   here, as before */
export function fltOilWin(wv:any,f:any,lead:number,deb:number,lines?:any,flt?:number):[number,number]|null{
  const st=parseHM(f.to);let en=parseHM(f.ld);
  if(st!=null&&en==null&&flt!=null)en=st+flt;
  if(st==null||en==null)return null;
  const rep=resolveReporting(wv,f,st,lines||parseReportingLines({...wv,intimes:Array.isArray(wv.intimes)?wv.intimes:[]})).report;
  const s=rep!=null?rep:st-lead;let e=(en<st?en+1440:en)+deb;
  if(e<s)e+=1440;
  return e>s?[s,e]:null;   // a zero-length window measures nothing and mints nothing
}
/* A SORTIE THAT MEASURES NOTHING (Astra's finding 4 on [OIL-WORK-START], 6 Oct 26 — [OIL-ZERO-SPAN-SORTIE]). D49: a line
   typed with the SAME take-off and landing still earns, from the report before it and the debrief after it. With neither —
   the entered in-time IS the take-off and the Logic page's debrief is zero, or both leads at zero — it measures nothing and
   its crew earn nothing (D31: credit follows the times written). The day then says so: the advisory stops promising the
   report and debrief, and the "no usable times" list names the line. Today's Logic values, as every warning reads them.
   A standalone wave is not a sortie — its own rule is the zero shift (dayOilBlind). */
/* `lead` / `deb` (D2005 — the two blind reads): the warning's words are judged by the day's own settings — a published
   day nothing waits on by the values it went out with, so a Logic change never rewrites its frozen advisory and never
   makes it pending; the validator passes VCONF as the day loop overlays it. The OIL credit and the "no usable times"
   list leave them out and read today's, as OIL always has (D48, D592). */
export function fltMeasuresNothing(wv:any,f:any,lead?:number,deb?:number):boolean{
  if(!f||f.cx||isStandalone(wv))return false;
  const st=parseHM(f.to),en=parseHM(f.ld);
  if(st==null||en==null)return false;
  return fltOilWin(wv,f,lead??ruleNow('reportLead'),deb??ruleNow('debrief'))==null;
}
/* A FLYING STANDBY SHIFT TYPED WITH THE SAME START AND END (owner D1999, 11 Nov 26 — "A10 as recommended": it "earns like
   a flying line — from its R or B, with the amber 'times look wrong' note"). Its written window is nothing, but a shift
   that flies reports at its B or R (the earlier — scReport, D1041, D1044, D1045), so it earns from there to its END, as a
   sortie with the same take-off and landing earns from its report (D49). With no B or R earlier than the START it still
   measures nothing — the zero shift below (dayOilBlind), and its note keeps saying so (validate.ts fltNoLenSays). The
   credit and both of the screen's words read this one body. Null when it does not apply. */
export function saZeroSpanWin(wv:any,f:any,lead:number):[number,number]|null{
  if(!f||f.cx||!isStandalone(wv))return null;
  const st=parseHM(f.to);
  if(st==null||st!==parseHM(f.ld)||!saAnyFlies(wv,f))return null;
  const rep=scReport(f,st,lead);
  return rep!=null&&rep<st?[rep,st]:null;
}

/* every person's work for one day blob, each span tagged with its kind:
   id -> {s,e,src}[]. The envelope of a person's spans is the day's measure.
   opts.expandAll resolves a sentinel puck (ALL / ALL AVAIL) into the people it
   stands for at that window. It is asked on every seat a placeholder may sit
   on — ground rows, duty desks, sim seats and passengers, the Common Programme,
   and every extras line — but NEVER on a flying line's cockpit, and never for a
   row that has no id yet (see `putAny`). */
export function dayOilWork(day:any,opts?:{expandAll?:(win:[number,number],item:string)=>string[];onItem?:(item:string,dflt:boolean)=>void;rv?:OilRuleVals|null}){
  const out:Record<string,OilWork[]>={};
  /* the two leads this walk reads: the day's own kept ones when the caller holds an issued block, else today's */
  const lead=opts&&opts.rv?opts.rv.reportLead:ruleNow('reportLead'), deb=opts&&opts.rv?opts.rv.debrief:ruleNow('debrief');
  /* the assumed flight length (D2046): the kept one, else today's — a block kept before it existed has none (D56) */
  const flt=opts&&opts.rv&&opts.rv.fltLen!=null?opts.rv.fltLen:ruleNow('fltLen');
  /* EVERY ROW THIS WALK REACHES WITH REAL TIMES, whether or not anybody is
     sitting on it (21 Sep 26). The mode needs to know which events CAN earn so
     it does not offer a switch on one that never could — an AVALON line, its
     desk, an SC spare, a cancelled or ⓘ row, a desk with no times. Reported
     from THIS walk rather than from a second rulebook, so the switch and the
     credit can never disagree about what is capable of earning. */
  /* THE ROW'S OWN ANSWER TRAVELS WITH IT (walk, 22 Sep 26). `reach` used to
     report only that a row CAN earn, so an EMPTY exempt row — an AVALON RUNNER
     with nobody on it — had nothing to say and the switch fell through to
     "Earns OIL — tap to stop this item earning". Tapping that would have cost a
     real amendment on a published day for a decision that moves no OIL, which
     is the same fault step 2 fixed for rows that can never earn at all. The
     default is decided once, here, in the walk that also decides the credit, so
     the two cannot drift. */
  const reach=(it:string,dfl:boolean)=>{ if(opts&&opts.onItem)opts.onItem(it,dfl); };
  const rid=(v:any)=>{const id=whoId(v);return realP(id)?id:null;};
  let src:OilWorkSrc='Duty';
  /* the item each span is being collected for — set at the top of every row so
     a span can never be tagged with its neighbour's address */
  let item='';
  /* and the seat's own default, set beside it for the same reason. A placeholder
     expands through `put` like any other body, so the crowd INHERITS the seat's
     answer rather than carrying one of its own — which is D43 in one line. */
  let dflt=true;
  const put=(v:any,win:[number,number]|null)=>{if(!win)return;const id=rid(v);if(id)(out[id]=out[id]||[]).push({s:win[0],e:win[1],src,item,dflt,via:'schedule'});};
  const w2=(st:any,en:any):[number,number]|null=>{
    if(st==null||en==null)return null;
    if(en<st)en+=1440;
    return en>st?[st,en]:null;   // a zero-length row measures nothing and mints nothing
  };
  /* A SEAT A PLACEHOLDER MAY SIT ON ([OIL-SEATS-CAN-EARN] step 5). A who value
     naming ALL or ALL AVAIL (by id or callsign) stands for the people who would
     attend, so it expands into them and each one is credited exactly as a typed
     name is (D43). Anything else goes straight through.

     THIS USED TO BE THE GROUND ROW'S AND THE COMMON PROGRAMME'S PRIMARY SEATS
     ONLY, which is the owner's Sunday desk: he put ALL AVAIL on a duty desk,
     published the day, and nobody earned a thing, because every other seat used
     the bare `put` above and `put` drops anything that is not a person. Duty
     desks, sim seats, sim passengers and every extras line now come through
     here as well. The FLYING branch deliberately does not — see the belt below.

     AN UNIDENTIFIED ROW GATHERS NOBODY. The day's frozen membership is written
     per ITEM (`oilev.ts`: `if (item) sent[item] = people`), so a row with no id
     yet has nowhere to record who it stood for: it would draw a crowd in the
     mode and credit none of them through the evidence, the screen and the credit
     disagreeing about the same row. Every painted row is minted an id by the
     mutation, load, publish and draft paths alike, so in practice this never
     fires — it is the belt, and `oilexpand.test.ts` pins it. */
  const putAny=(v:any,win:[number,number]|null)=>{
    if(!win)return;
    const id=whoId(v);
    if(id&&isSpecial(id)){
      if(!item)return;                                   // no address: nowhere to freeze the crowd
      if(opts&&opts.expandAll)opts.expandAll(win,item).forEach((p:any)=>put(p,win));
      return;
    }
    put(v,win);
  };
  /* a seat and the extras line under it, which answer the same way */
  const putWho=(v:any,win:[number,number]|null,more?:any[])=>{
    putAny(v,win);
    (more||[]).forEach((m:any)=>putAny(m,win));
  };
  src='FLT';
  (day.waves||[]).forEach((wv:any)=>{
    /* THE EXEMPT KINDS NOW HAVE A DEFAULT INSTEAD OF AN ABSENCE (D24/D35,
       [OIL-SEATS-CAN-EARN] step 3b). An AVALON or BB wave earns nothing BY
       DEFAULT rather than being unable to earn at all, so the admin can switch
       one on when it really was work. The skip a line below still keeps them out
       of this walk entirely — step 4 removes it, and they then arrive already
       carrying this answer rather than defaulting to yes and crediting at once,
       which is F1's silent OIL. */
    const exemptWave=isStandalone(wv)&&wv.kind!=='sc';
    const sc=isStandalone(wv);
    /* the wave's In-time / Rally lines, parsed once; a standalone wave's are never read here (D591 is a flying line's) */
    const lines=sc?null:parseReportingLines({...wv,intimes:Array.isArray(wv.intimes)?wv.intimes:[]});
    (wv.formations||[]).forEach((f:any)=>{
      if(f.cx)return;
      item=rowItemKey(f.rid);                            // the LINE is the item a scheduler taps
      const st=parseHM(f.to),en=parseHM(f.ld);
      /* the line's report: its earliest applicable entered in-time / Rally — the evening before when the clock is later
         than the take-off (D503), which lengthens THIS day's span and no other's (D42) — else the nominal time (D592);
         worked out in fltOilWin above, the one body the screen's words about the line read too ([OIL-ZERO-SPAN-SORTIE]) */
      /* SC shift = its written window, started at its typed B — the crew's in-time — where that is EARLIER (owner, D606,
         7 Oct 26: "SC B if filled u can count it as work hours as well and OIL earned"; the one body crew rest reads it
         with, on the lead this walk was handed, so a published day's evening-before reading is its own — D592 (4)). A
         later B shortens nothing and a shift that measures nothing still measures nothing. Since [STANDBY-FLIES]
         (D1044, D1045, 19 Oct 26) a typed B or R flies the whole shift, SPARE rows and AVALON / BB included, so every row of
         it starts there; a row that only stands by — "a SPARE reports nowhere" (24 Aug 26) — still takes the shift's
         written window when switched on (`seatWin` below). A flying line = report → land+debrief */
      const scWin=sc?w2(st,en):null;
      /* …or its rally box, the earlier of the two (D1041) */
      /* (on AVALON and BB too since [STANDBY-FLIES]: there a typed B or R makes the shift fly, so it is a report time like
         SC's — D1045; a non-flying row never reads it, `seatWin` below) */
      const scB=scWin?scReport(f,scWin[0],lead):null;
      /* …or, typed with the same START and END and flying, from its B or R to its END (D1999) */
      const win=sc?(scWin&&scB!=null&&scB<scWin[0]?[scB,scWin[1]] as [number,number]:scWin||saZeroSpanWin(wv,f,lead))
                  :(st==null?null
                    :fltOilWin(wv,f,lead,deb,lines,flt));   // D2046: no landing typed → the assumed one
      if(!win)return;
      /* A SPARE LINE IS CAPABLE NOW, so the switch is drawn on it (D24/D32:
         wherever a puck may land the switch must be offered). It used to be
         hidden here, which is why "SC SPARE offers the switch" had nowhere to
         appear. A line with no readable times still reaches nothing — that is
         D31, and it is the `win` test above, not this one. */
      /* a shift with a row that flies earns by default ([STANDBY-FLIES], D1042 — "OIL by default") */
      reach(item,(!exemptWave&&!f.spare)||saAnyFlies(wv,f));
      (f.aircraft||[]).forEach((ac:any)=>{
        if(ac.cx)return;                                 // a cancelled jet is not work, ever
        /* BOTH SPARE FLAGS (Codex OSE-R2-02). The exclusion this replaces read
           `f.spare||ac.spare`, and a saved SC formation can carry the
           FORMATION-level flag with none on the aircraft row. Naming only the
           aircraft one — which the first rewrite did — would default every
           occupant of such a shift ON, and credit a spare shift that has never
           been credited. */
        /* A ROW THAT FLIES EARNS BY DEFAULT, SPARE included ([STANDBY-FLIES], D1042, D1044 — "for a SPARE, what counting
           as a flight changes is its crew rest and its OIL"), from the shift's report (its B or R, the earlier) to its END */
        const flies=saFlies(wv,f,ac);
        dflt=flies||(!exemptWave&&!f.spare&&!ac.spare);
        /* THE NON-EXPANDING BELT, and it is the bare `put` on purpose (D33/D36,
           Fable M4.5). A placeholder is refused in a cockpit at every door, but
           data can arrive by COPY — a captured day template or a parked plan
           bypasses those doors — so the credit keeps its own guard rather than
           trusting the doors alone. And the window here is report→debrief, three
           hours wider each side than availability: handing it to the expander
           would gather the men the squadron deliberately schedules around an ops
           brief (D36, plan §5a) and credit every one of them. */
        const seatWin=sc&&!flies&&(exemptWave||f.spare||ac.spare)?scWin:win;   // D606: a standing-by row reports nowhere — its written window (none on a zero shift, D1999)
        [ac.p,ac.w].forEach((v:any)=>put(v,seatWin));
      });
    });
  });
  src='SIM';
  ['amt','oft'].forEach((k:any)=>((day.sims||{})[k]||[]).forEach((r:any)=>{
    if(r.cx)return;
    item=rowItemKey(r.rid); dflt=true;
    const win=w2(parseHM(r.str),parseHM(r.end));
    if(!win)return;
    reach(item,true);
    /* the same id set events.ts rowIds enumerates: seats, pax, extras — sim who
       is free text (1C), never a person */
    [r.p,r.w].concat(r.pax||[]).concat(r.more||[])
      .forEach((v:any)=>putAny(v,win));
  }));
  src='Duty';
  (day.dutywaves||[]).forEach((dw:any)=>{
    /* the desk an exempt wave brings with it (D35 — and it reaches a block
       MINTED from an AVALON template too, because the mint stamps `sa` and this
       reads `dw.sa`). Same shape as the wave above: a default, not an absence;
       the skip is lifted at step 4. */
    /* …until its wave flies (D1997, 11 Nov 26): then the desk earns by default, as every duty desk does (waves.ts saDeskFlies) */
    const exemptDuty=!!(dw&&saExemptKind(dw.sa))&&!saDeskFlies(day,dw);
    (dw.rows||[]).forEach((r:any)=>{
      if(r.cx)return;
      item=rowItemKey(r.rid); dflt=!exemptDuty;
      const win=w2(parseHM(r.str),parseHM(r.end));
      if(!win)return;
      reach(item,!exemptDuty);
      [r.id,...(r.more||[])].forEach((v:any)=>putAny(v,win));
    });
  });
  (day.ground||[]).forEach((g:any)=>{
    if(g.cx||g.src)return;                               // src = an accepted input: the ask-flow's
    if(g.info)return;                                    // ⓘ info-only: shown, never worked — mints no OIL
    item=groundItemKey(g); dflt=true;
    { const gw=w2(parseHM(g.str),parseHM(g.end)); if(gw)reach(item,true); putWho(g.who,gw,g.more); }
  });
  (day.allhands||[]).forEach((x:any)=>{
    if(x.cx)return;
    if(x.info)return;                                    // ⓘ info-only: mints no OIL
    item=rowItemKey(x.rid); dflt=true;
    const win=w2(parseHM(x.str),parseHM(x.end));
    if(!win)return;
    reach(item,true);
    /* the Common Programme's own extras array joins the rest. Nothing on screen
       drops a puck there — its "extras" append to the `who` list beside it — but
       the engine reads `more` as tasked work everywhere else (events.ts), and a
       day that arrived by copy or import can carry one. Leaving it as the single
       extras line that silently swallowed a placeholder would be a hole with no
       reason behind it. */
    whoArr(x).forEach((v:any)=>putAny(v,win));
    (x.more||[]).forEach((m:any)=>putAny(m,win));
  });
  return out;
}
/* A ROW WITH A START AND NO END ([ALLAVAIL-OPEN-ROW], D360 — owner, 28 Sep 26: "ok, need to say something like no oil
   worked out due end time to the admin"). The walk above skips it, and must: credit is minted only from WRITTEN times
   (D31 — "display may guess; money may not"). But the ALL / ALL AVAIL count is a SCHEDULING fact (D27, D37 — "on every
   seat the puck can land on"), and every other scheduling reader gives such a row the Logic tab's assumed length (the
   crew picker, the validator: `time.ts win`). Recorded ONLY by the membership, so the count inherited the credit's
   refusal: no chip, no reason — a silent absence D31 itself forbids.
   So this lists those rows, with the window the rest of the schedule assumes for them — a sim its own `simLen`, any
   other row `openEnd` — for the evidence block to record the crowd behind a placeholder over it (oilev.ts). DISPLAY
   ONLY: nothing here is reached by the credit, no `reach` (no switch), no span. The same skips as the walk above, so a
   row the walk would not stand on (cancelled, ⓘ, a request's own row — its crowd has its own window) is never
   listed. A flying line is never listed: a placeholder is refused in a cockpit (D33). */
export interface OpenEndRow{item:string;st:number;len:number;puck:boolean}
export function openEndRows(day:any):OpenEndRow[]{
  const out:OpenEndRow[]=[];
  const sentOn=(vals:any[])=>vals.some((v:any)=>{const id=whoId(v);return !!id&&isSpecial(id);});
  const add=(item:string,str:any,end:any,len:number,vals:any[])=>{
    if(!item)return;
    const st=parseHM(str);
    if(st==null||parseHM(end)!=null)return;
    out.push({item,st,len,puck:sentOn(vals)});
  };
  ['amt','oft'].forEach((k:any)=>((day.sims||{})[k]||[]).forEach((r:any)=>{
    if(r&&!r.cx)add(rowItemKey(r.rid),r.str,r.end,ruleNow('simLen'),[r.p,r.w,...(r.pax||[]),...(r.more||[])]);}));
  (day.dutywaves||[]).forEach((dw:any)=>((dw&&dw.rows)||[]).forEach((r:any)=>{
    if(r&&!r.cx)add(rowItemKey(r.rid),r.str,r.end,ruleNow('openEnd'),[r.id,...(r.more||[])]);}));
  (day.ground||[]).forEach((g:any)=>{
    if(g&&!g.cx&&!g.src&&!g.info)add(groundItemKey(g),g.str,g.end,ruleNow('openEnd'),[g.who,...(g.more||[])]);});
  (day.allhands||[]).forEach((x:any)=>{
    if(x&&!x.cx&&!x.info)add(rowItemKey(x.rid),x.str,x.end,ruleNow('openEnd'),[...whoArr(x),...(x.more||[])]);});
  return out;
}
/* THE DESKS THAT MEASURE NOTHING (owner, 20 Sep 26 — "Yes i want a warning").
 *
 *  The rule above mints strictly from WRITTEN times, so a duty desk with a man
 *  on it and no start and end earns him nothing. That is correct — credit must
 *  not come from a guess — but it used to happen in silence: the day was
 *  published, no OIL appeared, and nothing said why. A man's leave balance was
 *  short and no screen admitted it.
 *
 *  This lists the places on a day that NAME somebody and carry no usable times,
 *  by the name the day itself uses for them (the desk's role, the programme's
 *  own name). The caller decides when to speak; Leave War knows which days can
 *  earn at all. Blank-and-nameless is not listed — an empty desk is an empty
 *  desk, not a mistake. */
/* ONE wording for the blind places, so the day's warning strip and the publish
   message can never name them differently: the list, and the verb that agrees
   with it. A day can carry three desks and only one be blank, which is why the
   plural is built rather than assumed.
   The names arrive BARE ("SDO", "the ground programme") because only the caller
   knows the sentence it is building — the publish message wraps a desk name in
   "the ... desk", which read "the The ground programme desk" while the names
   carried their own article (Fable, 21 Sep 26). `desk` says whether every name
   in the list is a duty desk, which is what lets a caller add that wrapper. */
export function blindDesks(names:readonly string[]):{list:string;verb:string;desk:boolean}{
  const many=names.length>1;
  return {
    list: many?`${names.slice(0,-1).join(', ')} and ${names[names.length-1]}`:names.join(''),
    verb: many?'have':'has',
    desk: names.length>0&&names.every(n=>!/^the /.test(n)),
  };
}

export function dayOilBlind(day:any):string[]{
  const out:string[]=[];
  const seen=new Set<string>();
  const add=(name:string)=>{if(!seen.has(name)){seen.add(name);out.push(name);}};
  const timed=(st:any,en:any)=>{
    const s=parseHM(st);let e=parseHM(en);
    if(s==null||e==null)return false;
    if(e<s)e+=1440;
    return e>s;
  };
  const named=(vs:any[])=>vs.some((v:any)=>{const id=whoId(v);return !!id&&(realP(id)||isSpecial(id));});
  /* A FLYING LINE WITH CREW ON IT AND NO READABLE TIMES ([OIL-SEATS-CAN-EARN]
     step 8, as D49 left it). The duty desks below have been named here since
     20 Sep 26, when the owner asked for the warning on the day itself; a flying
     line was never added and it fails in exactly the same way — the day
     publishes, no OIL appears, and no screen admits why.
     A line whose take-off and landing are the SAME is deliberately NOT named
     here. It still earns (D49 — the man reported and debriefed), so "nobody on
     it earns OIL" would be false about it; the day says what is wrong with
     THOSE times separately, as an advisory on the line.
     A SHIFT IS THE OTHER WAY ROUND (22 Sep 26, the independent code read). A
     STANDALONE wave — SC MAIN, SC SPARE, AVALON, BB — has no report and no
     debrief: its window IS the written window, so typed 08:00–08:00 it measures
     nothing and credits nobody, exactly like a desk with no times. D49 never
     reached it (it is a ruling about a sortie), and on the wave the squadron
     actually works at weekends this is precisely the silent-nothing the owner
     asked to be warned about on 20 Sep 26. So it IS named. */
  const readable=(st:any,en:any)=>parseHM(st)!=null&&parseHM(en)!=null;
  /* …except a zero shift that flies from a B or R earlier than its START, which earns (D1999) and is not named */
  const zeroShift=(wv:any,f:any)=>isStandalone(wv)&&parseHM(f.to)!=null&&parseHM(f.to)===parseHM(f.ld)&&!saZeroSpanWin(wv,f,ruleNow('reportLead'));
  (day.waves||[]).forEach((wv:any)=>{
    (wv.formations||[]).forEach((f:any)=>{
      if(f.cx)return;
      /* D2046: a sortie with its take-off typed and no landing earns to its assumed landing, so it is not named */
      if((readable(f.to,f.ld)||(!isStandalone(wv)&&parseHM(f.to)!=null))&&!zeroShift(wv,f)&&!fltMeasuresNothing(wv,f))return;
      const crew:any[]=[];
      (f.aircraft||[]).forEach((ac:any)=>{if(!ac.cx){crew.push(ac.p);crew.push(ac.w);}});
      if(!named(crew))return;
      /* NAMED THE WAY THE WRAPPER EXPECTS (the follow-up code read, G1). A bare
         name is wrapped as "the X desk has…", which fits a duty desk's role and
         nothing else — the ground programme and the two sims already dodge it by
         naming themselves "the ground programme", "the AMT sim", and that `the `
         prefix IS `blindDesks`'s own test. A flying row named bare became "the
         RAP 1 desk" in the publish message, and the nought-minute shift became
         "the SC desk". It is a line, or a shift; say so. */
      const nm=String(f.cs||wv.label||'');
      add(nm?`the ${nm} ${isStandalone(wv)?'shift':'line'}`:(isStandalone(wv)?'a flying shift':'a flying line'));
    });
  });
  (day.dutywaves||[]).forEach((dw:any)=>{
    /* THE FOURTH SKIP, LIFTED (plan C4 / Fable S2 — the plan counted three).
       This is the one that makes an exempt desk SPEAK at publish. While AVALON
       and BB could not earn at all, a desk of theirs carrying a man and no
       written times was correctly silent: there was no OIL to miss. Now that
       the admin can switch such a desk ON, a blank pair of times is the same
       trap it is anywhere else — the day publishes, no OIL appears, and nothing
       says why. Screen, not credit: this names the desk, it does not credit it. */
    (dw.rows||[]).forEach((r:any)=>{
      if(r.cx)return;
      if(timed(r.str,r.end))return;
      if(!named([r.id,...(r.more||[])]))return;
      add(String(r.role||dw.label||'a duty desk'));
    });
  });
  (day.ground||[]).forEach((g:any)=>{
    if(g.cx||g.src||g.info)return;
    if(timed(g.str,g.end))return;
    if(!named([g.who,...(g.more||[])]))return;
    add('the ground programme');
  });
  ['amt','oft'].forEach((k:any)=>((day.sims||{})[k]||[]).forEach((r:any)=>{
    if(r.cx)return;
    if(timed(r.str,r.end))return;
    if(!named([r.p,r.w,...(r.pax||[]),...(r.more||[])]))return;
    add(k==='amt'?'the AMT sim':'the OFT sim');
  }));
  (day.allhands||[]).forEach((x:any)=>{
    if(x.cx||x.info)return;
    if(timed(x.str,x.end))return;
    if(!named([...whoArr(x),...(x.more||[])]))return;
    add('the common programme');
  });
  return out;
}

/* the same work as bare [s,e] spans: id -> [s,e][] — the shape envMin takes
   and the probe bridge exposes. */
export function dayOilSpans(day:any,opts?:{expandAll?:(win:[number,number],item:string)=>string[]}){
  const work=dayOilWork(day,opts);
  const out:Record<string,[number,number][]>={};
  Object.keys(work).forEach((id:any)=>{out[id]=work[id].map((w:OilWork)=>[w.s,w.e] as [number,number]);});
  return out;
}
/* the distinct kinds in first-seen order, joined for a reason line:
   "FLT", "FLT + SIM". */
export function oilWorkWhy(work:OilWork[]){
  const seen:OilWorkSrc[]=[];
  work.forEach((w:OilWork)=>{if(seen.indexOf(w.src)<0)seen.push(w.src);});
  return seen.join(' + ');
}
/* every person's OIL credit for one day blob: id -> 0.5 | 1 */
export function dayOilCredits(day:any,opts?:{expandAll?:(win:[number,number],item:string)=>string[]}){
  const out:any={};
  const spans=dayOilSpans(day,opts);
  Object.keys(spans).forEach((id:any)=>{
    const v=uniformOil(envMin(spans[id]));
    if(v)out[id]=v;
  });
  return out;
}

/** WHICH EVENTS ON THIS DAY ARE CAPABLE OF EARNING AT ALL — the set of item
 *  addresses the OIL walk actually reaches. An empty ground row IS capable (put
 *  a man on it and he earns); an AVALON line, its desk, an SC spare, a cancelled
 *  row, an ⓘ row and a desk with no written times are NOT, whoever is added
 *  later. The mode uses this so it never draws a switch that could not change
 *  anything: such a switch reads "tap to stop this item earning" beside pucks
 *  that already say they earn nothing, and on a published day tapping it would
 *  cost a real amendment for a decision that moves no OIL (Fable, 21 Sep 26).
 *  Derived from dayOilWork's own walk, so it cannot drift from the credit. */
export function oilCapableItems(day:any,rv?:OilRuleVals|null):Set<string>{
  const out=new Set<string>();
  /* `rv`: the values the day's block kept, when the caller is showing an issued day — the same ones the credit's walk reads */
  dayOilWork(day,{expandAll:()=>[],onItem:(it:string)=>{if(it)out.add(it);},rv});
  return out;
}
/** WHAT A MAN PUT ON THIS ROW WOULD GET, before anybody decides anything —
 *  `item -> true | false`. The switch needs this for a row NOBODY is standing on
 *  yet: counting the men there gives zero on and zero off, which used to fall
 *  through to "earns", and on an exempt kind that is the screen telling the
 *  admin something false about OIL. Same walk as `oilCapableItems` and the
 *  credit itself, so it cannot disagree with either. */
export function oilItemDefaults(day:any):Map<string,boolean>{
  const out=new Map<string,boolean>();
  dayOilWork(day,{expandAll:()=>[],onItem:(it:string,dfl:boolean)=>{if(it&&!out.has(it))out.set(it,dfl);}});
  return out;
}
