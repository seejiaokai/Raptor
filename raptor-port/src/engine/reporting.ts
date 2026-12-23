/* D497–D507: transient reporting interpretation. No stored targets or dates.
   Publishing and warnings read this same pure judgment; no validate/publish cycle. */
import { VCONF } from './rules'
import { hm24, parseHM } from './time'

/* AN SC LINE'S TYPED B IS ITS CREW'S IN-TIME (owner, 24 Aug 26) - the ONE body crew rest (events.ts seatIntime) and
   OIL (oil.ts, D606) read it with. The bounded evening-before rule, unchanged: only a shift that starts within the
   nominal lead of midnight rolls a later clock back a day. `lead` is handed in by a reader facing a published day's
   own kept value (D592 (4)); every other reader leaves it out and gets today's. */
export function scIntime(br:any,toM:number,lead?:number|null){
  const t=parseHM(br); if(t==null)return null;
  return toM-(lead==null?VCONF.reportLead:lead)<0&&t>toM?t-1440:t;
}
/* AN SC LINE'S REPORT — ITS IN-TIME BOX OR ITS RALLY BOX, THE EARLIER (owner D1041, 19 Oct 26: SC, AVALON and BB get the
   rally box, D1036, D1040; on SC MAIN a typed rally starts the crew's day as the in-time box does — "SC main only").
   Each box read by scIntime's own rule; the earlier one counts, as the earliest in-time or rally does on a flying line
   (D1032). Crew rest (events.ts seatIntime) and OIL (oil.ts) read the line through this one body. CHANGED 19 Oct 26
   ([STANDBY-FLIES], D1044, D1045 narrow D1041): a typed B or R on ANY standby line flies its whole shift, SPARE rows
   included, so the same reading starts every row's day there — SC SPARE, AVALON and BB too. A row that only stands by
   (nothing typed on its shift, no hand tick) has no event stream and OIL gives it its written window, as before. */
export function scReport(f:any,toM:number,lead?:number|null){
  const c=[scIntime(f&&f.br,toM,lead),scIntime(f&&f.rl,toM,lead)].filter((v):v is number=>v!=null);
  return c.length?Math.min(...c):null;
}
export function intimeTime(s:any){
  const re=/(?:^|[^A-Za-z0-9])(?:(\d{1,2}):(\d{2})|(\d{3,4}))\s*[HL]?(?![A-Za-z0-9])/gi;
  let m:any;
  while((m=re.exec(String(s||'')))){
    const h=m[1]!=null?+m[1]:+m[3].slice(0,m[3].length-2);
    const mi=m[1]!=null?+m[2]:+m[3].slice(-2);
    if(h<24&&mi<60)return h*60+mi;
  }
  return null;
}
/* every clock in a line, said another way — the one place a line's clocks are found to be rewritten. `say` is also told
   the number as typed and what stands before and after it, and null from it means "no clock after all, leave it as typed". */
function eachClock(s:any,say:(h:number,mi:number,suf:string,typed:string,before:string,after:string)=>string|null){
  return String(s==null?'':s).replace(
    /(^|[^A-Za-z0-9])(?:(\d{1,2}):(\d{2})|(\d{3,4}))(\s*[HLhl]?)(?![A-Za-z0-9])/g,
    (all,lead,ch,cm,d4,suf,at,whole)=>{
      const h=ch!=null?+ch:+d4.slice(0,d4.length-2);
      const mi=ch!=null?+cm:+d4.slice(-2);
      if(!(h<24&&mi<60))return all;
      const typed=d4??ch+':'+cm;
      const said=say(h,mi,suf,typed,whole.slice(0,at+lead.length),whole.slice(at+all.length));
      return said==null?all:lead+said;
    });
}
export function intimeFold(s:any){
  return eachClock(s,(h,mi,suf)=>String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0')+suf);
}
/* WHERE THE ALTITUDES OF A LINE STAND (D4314): [from, to) of each number that is one. An altitude is known by its mark and
   by nothing else: FT after the number, FL before it, or an A typed against it. The A counts only against the number,
   since PLAN A 0900 ends in a time. The mark covers both numbers of a range, whichever way the range is joined: a dash of
   any kind, a slash typed tight, or TO. The other number could also be a time standing beside a height (0900 - 500 FT,
   FL240 - 1300), so it is a height only where it can be one:
     - under FT, the foot of the range: written with a comma for its thousands (1,500), or smaller than the top, with no
       leading nought, and not four bare figures set off from the joiner by a space (1000 - 1500 FT is a time and a height,
       1000-1500 FT and 500 - 1000 FT are ranges);
     - after FL or A, the top of the block: at most three figures, typed bare (no H or L, no colon).
   A number with a comma for its thousands is one number, and counts only here, under FT. */
const DASH='-\u2010\u2011\u2013\u2014\u2212';
const JOIN='\\s*['+DASH+']\\s*|\\/|\\s+TO\\s+', NUM='\\d{1,3}(?:,\\d{3})+|\\d+';
const FEET=new RegExp('(^|[^A-Za-z0-9])(?:('+NUM+')('+JOIN+'))?('+NUM+')\\s*FT(?![A-Za-z0-9])','gi');
const LEVELS=new RegExp('(^|[^A-Za-z0-9])(FL\\s*|A)(\\d+)(?:('+JOIN+')(\\d{1,3})(?![\\d:]|\\s*[HLhl](?![A-Za-z0-9])))?','gi');
function heights(s:string):[number,number][]{
  const out:[number,number][]=[], feet=(n:string)=>+n.replace(/,/g,'');
  for(const m of s.matchAll(FEET)){
    const [,edge,foot,join,top]=m, at=m.index+edge.length, topAt=at+(foot??'').length+(join??'').length;
    out.push([topAt,topAt+top.length]);
    if(foot!=null&&(foot.includes(',')||(feet(foot)<feet(top)&&!/^0/.test(foot)&&!(/^\d{4}$/.test(foot)&&/\s/.test(join)))))out.push([at,at+foot.length]);
  }
  for(const m of s.matchAll(LEVELS)){
    const [all,edge,mark,level,,top]=m, at=m.index+edge.length+mark.length, end=m.index+all.length;
    out.push([at,at+level.length]);
    if(top!=null)out.push([end-top.length,end]);
  }
  return out;
}
/* THE WORDS OF A LINE WITHOUT ITS CLOCK TIMES (D4313) — how the count of changes knows a wave's line again once it is
   retimed. A clock goes with its H or L, and the spaces it leaves behind say nothing, so a time typed at the other end
   of the line, or taken off it, leaves the same words. What the reader above takes for a clock is asked these questions,
   in this order, so that no answer hides another:
     1. it stands straight after FL: a level, however it is typed (FL 240, D4314);
     2. it is typed as a time, with a colon or its H or L: a time, whatever stands beside it (1.0900H TANKER,
        0900H - 500 FT, FL240 - 1300H);
     3. a point joins it to another digit, nothing between: a decimal, no time (123.450 MHz, 121.5);
     4. it is one of the line's altitudes (heights, above): no time;
     5. anything else: a time. A number with no mark is no altitude (D4314), so BLOCK 150-200 is read as the reader
        above reads it, and so are a heading and a squawk: each would need a list of words nobody sees. */
export function clocklessWords(s:string):string{
  const high=heights(s);
  return eachClock(s,(_h,_mi,suf,typed,before,after)=>{
    if(/(^|[^A-Za-z0-9])FL\s*$/i.test(before))return null;
    if(/\D/.test(typed)||suf.trim())return '';
    const at=before.length;
    return /\d\.$/.test(before)||(!suf&&/^\.\d/.test(after))||high.some(([from,to])=>from<=at&&at+typed.length<=to)?null:'';
  }).split(/\s+/).filter(Boolean).join(' ');
}
/* W6 (D498, D504; the Codex stack check, 5 Oct 26): the ONE name of the wave's reporting box, wherever it is drawn —
   the box's button and ✕, the wave header, the changes window, the pending list, the change record, the toasts, Undo.
   The rename reached four of them and left the old plural name on the other four; ui/intimesadd.test.tsx draws every place.
   "In-time" since D1026 (19 Oct 26): a rally is each formation's own R box now, so the typed lines are named for the
   in-time alone — and since D1995 (11 Nov 26) read as in-times alone too, whatever their words (over D1034). */
export const REPORTING_LABEL='In-time';
/* …but where the app states WHEN a wave or a formation reports — a time that may come from an in-time line, a typed rally
   or a formation's own R box (D1026) — it says both: the wave header's evening-before note (html.ts waveHeadTail). */
export const REPORT_WORD='In-time / Rally';
type Activity='inTime'|'rally';
export interface ReportingLine {
  index:number; text:string; clock:number|null; activities:Activity[];
  targets:string[]; immediate:boolean; malformed:boolean;
}
export interface ReportingIssue {
  gi:number; li:number; lines:number[]; code:'REPORT_ORDER'|'REPORT_UNRESOLVED';
  msg:string; blocking:boolean;
  /* the fault is the formation's own R box (D1026): its warning points at the box, and the box explains it */
  box?:boolean;
}
const bounded=(term:string)=>new RegExp(`(^|[^A-Za-z0-9])${term}([^A-Za-z0-9]|$)`,'i');
const inWord=bounded('IN(?:[ \\t-]+TIME|TIME)');
const rallyWord=bounded('RALLY');
const immediateWord=bounded('RALLY[ \\t]+AFTER[ \\t]+IN(?:[ \\t-]+TIME|TIME)?');
export function parseReportingLines(w:any):ReportingLine[]{
  const css=[...new Set<string>((w.formations||[]).map((f:any)=>String(f.cs??'').trim()).filter(Boolean))];
  return (w.intimes||[]).map((value:any,index:number)=>{
    /* EVERY TYPED LINE IS AN IN-TIME, WHATEVER ITS WORDS (owner D1995, 11 Nov 26 — "we should just recognise that time as
       an in time. Rally time will be in the rally box … Just use the earliest time"; over D1034's "a typed line that still
       says RALLY stays a rally", 19 Oct 26 — the later wins, D90). A line with a clock is an in-time — "09:00H: RALLY",
       "VL RALLY 08:30" and "RALLY AFTER IN TIME 07:00" alike — for the formation it names or the whole wave (D500, D505
       unchanged); the rally is each formation's own R box alone; the report is the earlier of the two (D506). A line with
       no clock carries no time, so it is no instruction at all: "RALLY AFTER IN TIME" typed alone no longer makes a rally
       to resolve. `immediate` stays on the line's record but never speaks. This replaces W3's (D505) reading of "RALLY
       AFTER IN TIME" with a clock as that formation's rally: it is now that formation's own in-time, which replaces the
       whole-wave in-time for it (D505's scope, kept — the agent's reading of D1995, put to him). */
    const text=String(value??''), clock=intimeTime(text), after=immediateWord.test(text), immediate=clock==null&&after;
    const activities:Activity[]=clock!=null?['inTime']:[];
    const targets=css.filter(cs=>bounded(cs.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(text));
    /* W19 (5 Oct 26): a clock ATTEMPTED in a spelling the reader does not take — 8h00, 8.00, 0800IN — gets the same
       "no recognised clock" line as 25:90; digits that are plainly not a clock (FL240, 2 SHIPS, 2.5 HRS) do not. */
    const malformed=clock==null&&(/(?:^|[^A-Za-z0-9])(?:\d{1,2}:\d{2}|\d{3,4})\s*[HL]?(?![A-Za-z0-9])/i.test(text)
      ||/(?:^|[^A-Za-z0-9])(?:\d{1,2}[.hH]\d{2}(?![A-Za-z0-9])|\d{3,4}(?=[A-Za-z])(?![HLhl](?![A-Za-z0-9])))/.test(text));
    return {index,text,clock,activities,targets,immediate,malformed};
  });
}
export function resolveReporting(w:any,f:any,to:number,parsed=parseReportingLines(w)){
  const cs=String(f.cs??'').trim().toLowerCase();
  const scope=(activity:Activity)=>{
    const candidates=parsed.filter(p=>p.activities.includes(activity)&&(p.clock!=null||p.immediate));
    const own=candidates.filter(p=>p.targets.some(t=>t.toLowerCase()===cs));
    return own.length?own:candidates.filter(p=>!p.targets.length);
  };
  // D503 applies to flight reporting. SC's typed-B and shift policy are unchanged.
  const instant=(clock:number)=>clock>to&&(!w.standalone||to-VCONF.reportLead<0)?clock-1440:clock;
  const pick=(activity:Activity,inTime:number|null,own?:number|null)=>{
    /* THE FORMATION'S OWN RALLY BOX (owner D1026, D1032, 19 Oct 26): f.rl is that formation's rally, so it is one more
       formation-specific rally — since D1995 the only rally, no typed line making one (so `sc` is always empty here and
       the box is the one choice). Read with the same evening-before rule (D503). Never an in-time: the in-time stays the
       typed lines' alone, so a whole-wave in-time 06:00 still starts everyone at 06:00 (D1034). */
    let sc=scope(activity);
    if(own!=null&&!sc.some(p=>p.targets.some(t=>t.toLowerCase()===cs)))sc=[];
    const choices=sc.map(p=>({p:p as ReportingLine|null,time:p.clock!=null?instant(p.clock):inTime})).filter(c=>c.time!=null);
    if(own!=null)choices.push({p:null,time:instant(own)});
    if(!choices.length)return {time:null as number|null,lines:[] as number[],box:false};
    const time=Math.min(...choices.map(c=>c.time!));
    /* box: the time chosen IS the formation's own R box (the fresh read's F1, 19 Oct 26) — so a fault it causes is pointed
       at the box, never at the typed lines */
    return {time,lines:choices.filter(c=>c.time===time&&c.p).map(c=>c.p!.index),box:own!=null&&time===instant(own)};
  };
  const box=w.standalone?null:parseHM(f.rl);
  const incoming=pick('inTime',null), rally=pick('rally',incoming.time,box);
  const stages=[incoming.time,rally.time].filter((t):t is number=>t!=null);
  const unresolved=parsed.filter(p=>!p.targets.length||p.targets.some(t=>t.toLowerCase()===cs))
    .filter(p=>p.malformed||(scope('rally').includes(p)&&p.immediate&&incoming.time==null&&(box==null||p.targets.length>0)));
  return {inTime:incoming.time,rally:rally.time,report:stages.length?Math.min(...stages):null,
    sourceLines:[...new Set([...incoming.lines,...rally.lines])], unresolved, rallyBox:rally.box, inTimeLines:incoming.lines};
}
/* D594 (5 Oct 26): Auto sort and Sort all order a wave's In-time / Rally lines by time — earliest first, an
   evening-before clock before the same day's, a line with no clock last. The key is the line's clock read with the
   SAME evening-before rule resolveReporting applies (D503), against the earliest take-off the line speaks for: its
   named formations, else every formation not cancelled. A line whose formations have no take-off yet keeps its bare
   clock. One body for the sort and the reader, so the two cannot drift. */
export function reportingSortKeys(w:any):(number|null)[]{
  const fs=(w&&w.formations||[]).filter((f:any)=>!f.cx);
  return parseReportingLines(w||{}).map(p=>{
    if(p.clock==null)return null;
    const own=p.targets.length?fs.filter((f:any)=>p.targets.some(t=>t.toLowerCase()===String(f.cs??'').trim().toLowerCase())):fs;
    const tos=own.map((f:any)=>parseHM(f.to)).filter((t:any)=>t!=null&&Number.isFinite(t)) as number[];
    if(!tos.length)return p.clock;
    const to=Math.min(...tos);
    return p.clock>to&&(!w.standalone||to-VCONF.reportLead<0)?p.clock-1440:p.clock;
  });
}
/* `lead`: the brief lead the day is judged by — today's setting, or on a published day judged by the official pass the
   one its issued version kept (D1991; events.ts buildDay passes faceattrs.ts ruleFor) */
export function flightBrief(f:any,to:number,lead:number=VCONF.briefLead){
  const typed=parseHM(f.br);
  return typed!=null?(to-lead<0&&typed>to?typed-1440:typed):to-lead;
}
export const stated=(t:number,short=false)=>hm24(t)+(t<0?short?' (prev day)':' (previous day)':t>=1440?' (next day)':'');
export function reportingIssuesForWave(w:any,gi=0):ReportingIssue[]{
  if(w.standalone)return [];
  const parsed=parseReportingLines(w), issues:ReportingIssue[]=[];
  /* RF5b (6 Oct 26, Astra's and Sol's second reads): a wave whose last line has been removed keeps its reporting text —
     and with no formation to speak for it, an unreadable clock there went quiet again. The wave says it itself. */
  if(!(w.formations||[]).length)parsed.filter(p=>p.malformed).forEach(p=>issues.push({gi,li:0,lines:[p.index],code:'REPORT_UNRESOLVED',blocking:false,
    msg:`${String(w.label||'Wave')}: reporting line ${p.index+1} has no recognised clock. Check the time.`}));
  (w.formations||[]).forEach((f:any,li:number)=>{
    if(f.cx)return;
    const to=parseHM(f.to), name=String(f.cs||w.label||'Formation');
    if(to==null||!Number.isFinite(to)){
      /* RF5 (6 Oct 26, Astra's and Sol's reads; W19): no take-off yet, so no order to check — but a clock the reader
         cannot read is told so now, not only once a take-off is typed. Only that: "rally after in-time" with no
         in-time, and every order check, still wait for the take-off. */
      parsed.filter(p=>p.malformed&&(!p.targets.length||p.targets.some(t=>t.toLowerCase()===String(f.cs??'').trim().toLowerCase())))
        .forEach(p=>issues.push({gi,li,lines:[p.index],code:'REPORT_UNRESOLVED',blocking:false,
          msg:`${name}: reporting line ${p.index+1} has no recognised clock. Check the time.`}));
      return;
    }
    const r=resolveReporting(w,f,to,parsed);
    const stages:{name:string,time:number}[]=[];
    if(r.inTime!=null)stages.push({name:'in-time',time:r.inTime});
    if(r.rally!=null)stages.push({name:'rally',time:r.rally});
    stages.push({name:parseHM(f.br)==null?'suggested brief':'brief',time:flightBrief(f,to)},{name:'take-off',time:to});
    const ld=parseHM(f.ld); if(ld!=null)stages.push({name:'landing',time:ld<to?ld+1440:ld});
    for(let i=1;i<stages.length;i++){
      const before=stages[i-1],after=stages[i];
      if(before.time<=after.time)continue;
      /* THE R BOX'S OWN FAULT IS POINTED AT THE BOX (the fresh read's F1, 19 Oct 26): a pair that includes the rally taken
         from the formation's R box blames the box — no typed line, so the warning's tap lands on the box and the typed lines
         do not explain a fault that is not theirs (D509: "explained while editing") */
      const box=r.rallyBox&&(before.name==='rally'||after.name==='rally');
      /* …but an in-time later than the box's rally is half the typed line's (the narrow read's N1): the in-time is always a
         typed line (D1034) and often the culprit, so the lines that typed it still explain it — and the box carries it too */
      issues.push({gi,li,lines:box?(before.name==='in-time'?r.inTimeLines:[]):r.sourceLines,code:'REPORT_ORDER',blocking:true,...(box?{box:true}:{}),
        msg:`${name}: ${before.name} ${stated(before.time)} is later than ${after.name} ${stated(after.time)}.`});
    }
    /* since D1995 only an unreadable clock is unresolved — a "RALLY AFTER IN TIME" line makes no rally, so its old
       "has no applicable in-time clock" was untrue even when such a line's clock could not be read */
    r.unresolved.forEach(p=>issues.push({gi,li,lines:[p.index],code:'REPORT_UNRESOLVED',blocking:false,
      msg:`${name}: reporting line ${p.index+1} has no recognised clock. Check the time.`}));
  });
  return issues;
}
export function reportingIssuesForDay(d:any):ReportingIssue[]{
  return (d?.waves||[]).flatMap((w:any,gi:number)=>reportingIssuesForWave(w,gi));
}
