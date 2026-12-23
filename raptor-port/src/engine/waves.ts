/* =====================================================================
   STANDALONE WAVES — SC, AVALON, BB
   These are not part of the day's flying count: two waves of four plus one
   SC reads "4 X 4 / 2", not "4 X 4 X 2". They also sit outside the conflict
   engine, wholly or in part:
     SC      — main crews are checked normally, the SPARE line is not
     AVALON  — nothing on it is checked, main crew included
     BB      — same as AVALON, but with no fixed shift times
   An SC MAIN still counts as tasked: he is not free all day, and is offered only in the waves clear of his hours. A man
   only standing by (an SC SPARE, or an AVALON or BB row, that does not fly) stays free, in the crew list and the day's
   figures (D1120, D2858).
   A ROW THAT FLIES IS THE EXCEPTION ([STANDBY-FLIES], owner D1042–D1046, D1060–D1064, 19 Oct 26): a shift with its B or
   R typed flies whole, SPARE rows included, and a row ticked by hand flies on its own — such a row is checked as an SC
   MAIN is (saExempt below is false for it), counts in the day's flying count and Insights, and earns OIL by default.
   ===================================================================== */
import { parseHM } from './time'
/* Every shift comes up the same way: TWO main lines and TWO spare lines, each
   labelled, so the shape on screen matches the shape on the board and the
   scheduler only has to fill in names. `main` / `spare` are the counts. */
export const SAWAVE:any={
  sc:    {label:'SC',    all:false, main:2, spare:2, shifts:[['AM','07:00','13:00'],['PM','13:00','19:00']],
          duties:['SXO','OPS O'], perShiftDuties:true,
          note:'Two MAIN and two SPARE per shift. A SPARE is checked for availability, SC currency, a pilots-only front seat and not holding another SC seat in the same hours — nothing else, unless its shift flies (its B or R typed, or a row ticked Flies).'},
  avalon:{label:'AVALON',cs:'AV',all:true,  main:2, spare:2, shifts:[['NIGHT','19:00','07:00']],
          duties:['SXO','OPS O','RUNNER','LOG CELL'], autoDuty:true,
          note:'Overnight, two MAIN and two SPARE. Every man on it is checked for availability — overseas or medically down; every seat for SC NIGHT currency; the front seat is pilots-only; and nobody holds a seat and another seat or the desk in the same hours — nothing else, unless its shift flies (its B or R typed, or a row ticked Flies).'},
  bb:    {label:'BB',    all:true,  main:2, spare:2, shifts:[['SHIFT','','']],
          note:'Two MAIN and two SPARE, times are yours to set. The same checks as AVALON: availability — overseas or medically down; every seat for SC currency by the hours you type; the front seat is pilots-only; and nobody holds a seat and another seat or the desk in the same hours — nothing else, unless its shift flies (its B or R typed, or a row ticked Flies).'}
};
export function isStandalone(w:any){return !!(w&&w.standalone);}
/* is this standby KIND exempt whole — its seats and its desk outside the
   conflict engine? ONE source (SAWAVE[kind].all) for every reader: the mint
   (dutytpl.ts blockFromTpl), the collector and the same-hours walk
   (events.ts), the crew picker (avail.ts) and OIL (oil.ts) — so a third such
   kind is exempt everywhere or nowhere, never half (reviewer, 7 Sep 26). */
export function saExemptKind(k:any){return !!(k&&SAWAVE[k]&&SAWAVE[k].all);}
/* A STANDBY ROW THAT FLIES ([STANDBY-FLIES]). A shift (formation) with its B or R typed flies whole — "When time like
   brief and rally is typed it's treated like a jet that's flying" (D1045), every row on it, SPARE included (D1044) — and
   that is READ from the typed times, never stored, so clearing them takes it back. A row activated with nothing typed is
   ticked by hand: `a.fly`, the row's own mark, which lights that row only, never its shift (D1061). A cancelled shift or
   row never flies (D1045, D1046 — a row that does not come in is cancelled with its own CX). The ONE body every reader
   asks — the checks (saExempt), the events, OIL, the day's count, Insights, the chip — so they cannot disagree. */
export function saTyped(f:any){return !!(f&&(parseHM(f.br)!=null||parseHM(f.rl)!=null));}
export function saFlies(w:any,f:any,a:any){
  if(!w||!w.standalone||!f||f.cx||(a&&a.cx))return false;
  return saTyped(f)||!!(a&&a.fly);
}
/* does any row of this shift fly — the shift-level question (a whole shift by its typed times, or one row by hand) */
export function saAnyFlies(w:any,f:any){return !!(w&&w.standalone&&f&&!f.cx&&(saTyped(f)||(f.aircraft||[]).some((a:any)=>!a.cx&&a.fly)));}
/* A DESK FROM A WAVE'S TEMPLATE, ONCE ITS WAVE FLIES (owner D1997, 11 Nov 26 — "once the wave flies the desk is fully
   checked and earns OIL by default", over the report's recommended "keep it exempt"). A duty block minted from an AVALON
   or BB template carries the wave's kind as `sa` (dutytpl.ts); its wave is that day's standby wave of the same kind (the
   pairing waves.ts waveDutyBlock already reads). It flies when any of that wave's shifts has a row that flies (saAnyFlies
   — the shift's typed B or R, or a hand-ticked row: the agent's reading). The ONE body the events, the crew list and OIL
   ask, so a desk is never exempt in one and checked in another. */
export function saDeskFlies(d:any,dw:any){
  return !!(d&&dw&&dw.sa&&(d.waves||[]).some((w:any)=>w&&w.standalone&&w.kind===dw.sa&&(w.formations||[]).some((f:any)=>saAnyFlies(w,f))));
}
/* a row with somebody on it — a row with nobody seated is no jet and no sortie even when its shift flies (D1062) */
export function saSeated(a:any){return !!(a&&(a.p||a.w));}
/* a line the conflict engine must leave alone — never a row that flies, which is checked as an SC MAIN is ([STANDBY-FLIES]) */
export function saExempt(w:any,f:any,a:any){
  if(!w||!w.standalone)return false;
  if(a&&saFlies(w,f,a))return false;
  if(w.noconf)return true;                       // AVALON / BB — the whole wave
  return !!((f&&f.spare)||(a&&a.spare));         // SC — the SPARE line only
}
/* the row label (MAIN / SPARE) is a property, not text typed into remarks —
   remarks stay free for what actually needs saying about that jet */
export function saCrewRow(spare:any){return {p:'',w:'',area:'',rmks:'',opts:{},spare:!!spare,role:spare?'SPARE':'MAIN'};}
export function makeStandalone(kind:any){
  const S=SAWAVE[kind]; if(!S)return null;
  const w:any={label:S.label,kind,standalone:true,noconf:!!S.all,night:kind!=='sc',intimes:[],traffic:[],formations:[]};
  S.shifts.forEach(([nm,st,en]:any)=>{
    const ac:any[]=[];
    for(let i=0;i<(S.main||2);i++)ac.push(saCrewRow(false));
    for(let i=0;i<(S.spare||2);i++)ac.push(saCrewRow(true));
    /* the line CALLSIGN defaults to S.cs where the kind sets a short one (AVALON
       → AV; owner, 25 Aug 26 — "AVALON" wrapped the narrow CS box), else the kind
       label. The wave LABEL stays the full name (w.label above). */
    w.formations.push({cs:S.cs||S.label,msn:nm,shift:nm,to:st,ld:en,aircraft:ac});
  });
  return w;
}
/* THE DUTY ROLES A WAVE BRINGS WITH IT (owner, 10 Aug 26). `+ Block` asks
   which wave the block is for and fills these in, so a scheduler names the
   wave once instead of typing the same three roles onto every block.
   The vocabulary is the owner's own — `OPS O` and `LOG CELL`, spaced, not the
   `OPS-O`/`LOGCELL` the seed uses. `DUTY_ORDER` (engine/order.ts) already
   ranks both spellings identically, so nothing downstream can tell them
   apart; this only changes what a fresh block READS as.
   An ORDINARY wave takes the standard desk. SC is the exception the owner
   called out by hand: it hands over at 13:00, so one block carries both
   shifts with the shift in the role name — SXO AM, OPS O AM, SXO PM, OPS O
   PM — rather than two blocks or one desk pretending to cover 07:00–19:00. */
export const DUTY_STD=['SDO','SXO','OPS O'];
/* the free-block pick-list, and the source of every role name above:
   DUTY_ORDER's own keys in rank order, so the list a scheduler picks from and
   the order Auto sort puts them in can never drift apart. */
export const DUTY_PICK=['SDO','SXO','OPS O','RUNNER','LOG CELL'];
/* One duty block for one wave, ready to push onto `d.dutywaves`.
   Title is `<wave name> duties`, matching the wave it serves (owner's rule).
   Times come from the wave's own shift where it HAS fixed hours (AVALON runs
   19:00–07:00) and are left blank where it does not — a blank is a prompt to
   type, and every one of these is an ordinary editable cell afterwards.
   `noconf` mirrors the WAVE's exemption: AVALON/BB sit outside the conflict
   engine whole, so their desks do too, while an SC or ordinary desk is
   checked like any other duty row. */
export function waveDutyBlock(w:any){
  if(!w)return null;
  const kind=w.standalone?w.kind:'', S=kind?SAWAVE[kind]:null;
  /* the desk times mint in the app's one hh:mm form (owner, 30 Aug 26 — every
     time reads 08:00). SAWAVE's shifts already store '07:00'; the old strip
     here was what turned them compact on the way onto the schedule. */
  const t=(x:any)=>String(x||'');
  let rows:any[], str='', end='';
  if(S&&S.perShiftDuties)
    rows=(S.shifts||[]).flatMap(([nm]:any)=>(S.duties||[]).map((r:any)=>`${r} ${nm}`));
  else if(S&&S.duties){
    rows=S.duties.slice();
    /* a single-shift standalone can date-stamp its desk from the shift it has */
    const sh=(S.shifts||[]).length===1?S.shifts[0]:null;
    if(sh){ str=t(sh[1]); end=t(sh[2]); }
  }
  else rows=DUTY_STD.slice();
  return {label:`${w.label||'Wave'} duties`, sa:kind||undefined, noconf:!!(S&&S.all),
    rows:rows.map((r:any)=>({role:r,id:'',str,end}))};
}
/* Every duty block a standalone wave owns, by index, HIGHEST FIRST — the
   order a caller must splice them in, since each splice renumbers what
   follows. It matches on the `sa` marker so a RENAMED block is still removed
   with its wave; the label fallback covers a block built before the marker
   existed, which only an AL snapshot taken earlier in the same session can
   still be holding, and accepts both the bare label and the `… duties` form
   the titles took on 10 Aug 26. */
export function saDutyIx(d:any,w:any){
  if(!w||!w.standalone)return [];
  const lbl=String(w.label||'');
  return (d&&d.dutywaves||[]).map((x:any,i:any)=>
      (x&&(x.sa?x.sa===w.kind:(x.label===lbl||x.label===`${lbl} duties`)))?i:-1)
    .filter((i:any)=>i>=0).reverse();
}
/* the day badge: normal waves counted X by X, standalone lines after a slash */
export function dayCount(d:any){
  const ws=d.waves||[];
  const main=ws.filter((w:any)=>!isStandalone(w));
  const n=(w:any)=>(w.formations||[]).reduce((t:any,f:any)=>t+(f.cx?0:(f.aircraft||[]).filter((a:any)=>!a.cx).length),0);
  /* a standalone wave's shifts are the SAME jets handed over, not extra ones —
     SC's AM and PM shifts are two aircraft all day, not four — and a SPARE crew
     is standing by, not another airframe. So: most aircraft on any one shift,
     spares excluded. */
  const sn=(w:any)=>(w.formations||[]).reduce((mx:any,f:any)=>f.cx?mx:Math.max(mx,(f.aircraft||[]).filter((a:any)=>!a.cx&&!a.spare&&!saFlies(w,f,a)).length),0);
  const sa=ws.filter(isStandalone).reduce((t:any,w:any)=>t+sn(w),0);
  /* A STANDBY ROW THAT FLIES IS A JET IN THE FLYING COUNT ([STANDBY-FLIES], D1045 — "SPARE rows included"): each such
     wave adds one more "X n" term, n its flying rows with somebody seated (D1062 — an empty row is no jet), every shift
     counted — a flying AM and a flying PM are two launches, not the same jets handed over. The rows that fly leave the
     standby figure after the slash, which keeps counting the rows that only stand by, as before. */
  const fl=ws.filter(isStandalone).map((w:any)=>(w.formations||[]).reduce((t:any,f:any)=>t+(f.aircraft||[]).filter((a:any)=>saFlies(w,f,a)&&saSeated(a)).length,0)).filter((k:any)=>k>0);
  const terms=main.map(n).concat(fl);
  if(!terms.length&&!sa)return d.wc||'';
  const head=terms.length?terms.join(' X '):'0';
  return head+(sa?` / ${sa}`:'');
}
/* ---- weeks ---- */
export const WEEKS=[{lbl:'Jun 29',v:'29/06/2026'},{lbl:'Jul 06',v:'06/07/2026'},{lbl:'Jul 13',v:'13/07/2026'},{lbl:'Jul 20',v:'20/07/2026'},{lbl:'Jul 27',v:'27/07/2026'}];
/* the week every boot opens on ([DB-READINESS] group A, phase 5 — state/seeds.ts resets to it) */
export const BOOT_WEEK='13/07/2026';
export let CURWEEK=BOOT_WEEK;
export function setCurWeek(v:any){ CURWEEK=v }

/* ---- mission → colour ---- */
export const MTYPE:any={BFM:'flight',ACM:'flight',SAT:'flight',SA:'flight',INST:'flight',NVG:'flight',IAT:'cft',CFT:'cft',EPT:'cft','EP-4N':'sim','EP-6N':'sim','EP-3N':'sim',SIM:'sim',TEST:'test',CHK:'test'};
export const mColor=(m:any)=>{if(!m)return'flight';if(MTYPE[m])return MTYPE[m];const b=m.split('-')[0];return MTYPE[b]||'flight'};
/* a name on an SC SPARE line — standing by, and free to be planned for anything
   else on the day. Kept separate from "tasked" so the palette can say so. */
export function scSpare(w:any,f:any,a:any){return !!(w&&w.standalone&&!w.noconf&&((f&&f.spare)||(a&&a.spare))&&!(a&&saFlies(w,f,a)));}
