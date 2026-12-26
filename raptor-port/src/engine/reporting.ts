/* D497–D507: transient reporting interpretation. No stored targets or dates.
   Publishing and warnings read this same pure judgment; no validate/publish cycle. */
import { VCONF } from './rules'
import { hm24, parseHM } from './time'
import { TRIED, callsignsOf, endsInTime, halfTyped, doubts, hourRow, intimeFold, lineClocks, pieces, readLine, readRow, type Activity, type LineClock, type ReportingLine } from './intimeread'
/* one line is read there, a wave's lines together here; the callers find both here */
export { callsignsOf, intimeFold, lineClocks, readLine }
export type { LineClock, ReportingLine } from './intimeread'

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
/* WHERE THE ALTITUDES OF A LINE STAND (D4314): [from, to) of each number that is one. An altitude is known by its mark and
   by nothing else: FT after the number, FL before it, or an A typed against it. The A counts only against the number,
   since PLAN A 0900 ends in a time. The mark covers both numbers of a range, whichever way the range is joined: a dash of
   any kind, a slash typed tight, or TO. The other number could also be a time standing beside a height (0900 - 500 FT,
   FL240 - 1300), so it is a height only where it can be one:
     - under FT, the foot of the range: written with a comma for its thousands (1,500), or smaller than the top, with no
       leading nought, and not four bare figures set off from the joiner by a space (1000 - 1500 FT is a time and a height,
       1000-1500 FT and 500 - 1000 FT are ranges);
     - after FL or A, the top of the block: at most three figures.
   A number with a comma for its thousands is one number, and counts only here, under FT.
   WHETHER A NUMBER IS TYPED AS A TIME IS NOT ASKED HERE. That is the clock reader's to say, and clocklessWords below asks
   it of every number before it asks for a height. Asked here a second time, by what stands behind the number, it was
   asked wrongly: a colon behind the top of a block ("FL200-250: 0900") made the top a clock time. */
const DASH='-\u2010\u2011\u2013\u2014\u2212';
const JOIN='\\s*['+DASH+']\\s*|\\/|\\s+TO\\s+', NUM='\\d{1,3}(?:,\\d{3})+|\\d+';
const FEET=new RegExp('(^|[^A-Za-z0-9])(?:('+NUM+')('+JOIN+'))?('+NUM+')\\s*FT(?![A-Za-z0-9])','gi');
const LEVELS=new RegExp('(^|[^A-Za-z0-9])(FL\\s*|A)(\\d+)(?:('+JOIN+')(\\d{1,3})(?!\\d))?','gi');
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
/* THE WORDS OF A LINE AND ITS CLOCK TIMES, APART (D4531) — how the count of changes knows a wave's line again once it is
   retimed, and by how much it was. A clock goes with its H or L, and the spaces it leaves behind say nothing, so a time
   typed at the other end of the line, or taken off it, leaves the same words. What the reader above takes for a clock is
   asked these questions, in this order, so that no answer hides another:
     0. it stands inside one of the wave's own callsigns (`names`; D4531): part of the name and no time, whatever it is
        typed with. VIPER 101 0600 is VIPER 101 at 0600, and VIPER 101 and VIPER 102 are two wordings. Only where the
        callsign stands whole, as the in-time reader asks it (D500): in either letter case, no letter or figure against it.
        A lone H or L typed after the callsign (VIPER 101 L, VIPER 101 H/O) is taken by the reader above for the clock's own
        letter; it is no part of the name and does not make the figures a time: only the figures are asked for.
        FOR THIS MATCHING ONLY: lineClocks, the box's fold, crew rest and OIL read the line as before;
     1. it is typed with a colon: a time, wherever it stands. No level is typed with one, and a formation may be called
        FL (D4317): FL 06:10 is that formation in at 06:10;
     2. it stands straight after FL: a level, with an H or L behind it too (FL 240, FL 240 L TURN, D4314);
     3. it is typed with its H or L: a time, whatever stands beside it (1.0900H TANKER, 0900H - 500 FT, FL240 - 1300H);
     4. a point joins it to a digit: a decimal, no time (123.450 MHZ, HELO 5.540 MHZ, 121.5). Only one or two figures that
        open the line number it (1.0900 TANKER is line 1 at 0900, D4471);
     5. it is one of the line's altitudes (heights, above): no time;
     6. anything else: a time. A number with no mark is no altitude (D4314), so BLOCK 150-200 is read as the reader
        above reads it, and so are a heading and a squawk: each would need a list of words nobody sees. */
/* `apart` (D4531, D4532; 24 Dec 26): the same words with a mark where each clock stood. In `words` a clock leaves nothing
   behind, so "C130 0900H - 1000H 20 PAX" reads "C130 - 20 PAX", and the dash that joined the two times was taken to join
   C130 and 20 into one number: a range of two figures that never stood side by side. So the one reader that asks which
   figures stand side by side (listmatch.ts, `spoken`) is handed `apart`. `words` is not changed: a time typed at the other
   end of the line must still leave the same words. */
export function lineRead(s:string,names:string[]=[]):{words:string; times:number[]; apart:string}{
  const bare=(x:string)=>x.split(/\s+/).filter(Boolean).join(' ');
  if(!/\d\d/.test(s))return {words:bare(s),times:[],apart:bare(s)};   // no time is written without two figures together
  const high=heights(s), named:[number,number][]=[];
  for(const cs of names)if(/\d\d/.test(cs))for(const m of s.matchAll(new RegExp('(^|[^A-Za-z0-9])'+cs.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z0-9])','gi')))named.push([m.index+m[1].length,m.index+m[0].length]);
  const inside=(spans:[number,number][],at:number,end:number)=>spans.some(([from,to])=>from<=at&&end<=to);
  const isTime=({at,end,min,suf}:LineClock)=>{
    if(min==null||inside(named,at,end-suf.length))return false;   // its H or L aside: the letter after a callsign is no part of the name (D4531)
    const before=s.slice(0,at);
    if(s.slice(at,end).includes(':'))return true;
    if(/(^|[^A-Za-z0-9])FL\s*$/i.test(before))return false;
    if(suf)return true;
    if((/\d\.$/.test(before)&&!/^\s*\d{1,2}\.$/.test(before))||/^\.\d/.test(s.slice(end)))return false;
    return !inside(high,at,end);
  };
  const clocks=lineClocks(s).filter(isTime), without=(mark:string)=>bare(clocks.reduceRight((x,{at,end})=>x.slice(0,at)+mark+x.slice(end),s));
  return {words:without(''),times:clocks.map(c=>c.min!),apart:without(' | ')};
}
export function lineWords(s:string,names:string[]=[]):{words:string; times:number[]}{const {words,times}=lineRead(s,names);return {words,times};}
export const clocklessWords=(s:string)=>lineWords(s).words;
/* W6 (D498, D504; the Codex stack check, 5 Oct 26): the ONE name of the wave's reporting box, wherever it is drawn —
   the box's button and ✕, the wave header, the changes window, the pending list, the change record, the toasts, Undo.
   The rename reached four of them and left the old plural name on the other four; ui/intimesadd.test.tsx draws every place.
   "In-time" since D1026 (19 Oct 26): a rally is each formation's own R box now, so the typed lines are named for the
   in-time alone — and since D1995 (11 Nov 26) read as in-times alone too, whatever their words (over D1034). */
export const REPORTING_LABEL='In-time';
/* …but where the app states WHEN a wave or a formation reports — a time that may come from an in-time line, a typed rally
   or a formation's own R box (D1026) — it says both: the wave header's evening-before note (html.ts waveHeadTail). */
export const REPORT_WORD='In-time / Rally';
/* `fails`: which of the wave's formations the note is about (their places); a line naming nobody gives ONE note for all of
   them. `waits`: told only once the box is left (D4462), so the box being typed in can leave it out. */
export interface ReportingIssue {
  gi:number; li:number; lines:number[]; code:'REPORT_ORDER'|'REPORT_UNRESOLVED'|'REPORT_EARLY'|'REPORT_UNSURE';
  msg:string; blocking:boolean; fails?:number[]; waits?:boolean;
  /* the fault is the formation's own R box (D1026): its warning points at the box, and the box explains it */
  box?:boolean;
}
export function parseReportingLines(w:any):ReportingLine[]{
  const css=callsignsOf(w);
  return (w.intimes||[]).flatMap((value:any,index:number)=>readLine(value,css,index));
}
/* THE LINES TYPED IN ONE BOX (owner D4318, 22 Dec 26: "why no VL 0900 and RU 1000"), as the in-time lines they are to become.
   Each row is cut first (intimeread.ts, `pieces`). Then down the rows: one with a time of its own is a line, whatever its words (D4353); one
   with none joins the one above, or, first of all, the one below. A time nobody can read is that row's own as well.
   One exception to "joins the one above": where that one has its time and its words already, and the next timed row lacks
   what this one says — it is only a time, or this names a formation and it names none — the row opens the next in-time
   ("VL IN TIME", "0900", "RU IN TIME", "1000" on four rows are VL at 09:00 and RU at 10:00). A half-typed time under a row
   that says IN TIME is such a next time too (D4405), and a bare hour right under the words (D4409).
   A row never joins where it says IN TIME again, names another formation, or is a brief's and the other is not (`apart`,
   D4444), nor where an in-time, or its note, would then be lost or changed. The row's end parts as a comma does: "VL TO DO WX" over
   "IN TIME 0900" are two, for with a comma between them the time is the wave's, or not sure to be VL's (`waves`; D4473). But a time
   alone under a row that ends in BRIEF, STEP or T/O is that word's.
   A list written downwards, a time and under it the formations it is for, twice or more ("IN TIME 0900", "VL", "IN TIME 1000", "RU"), gives each time the names
   under it (`downwards`). One such pair alone does not: "IN TIME 0900" over "VL" is the wave's time and a name.
   `was`: the line as stored. A box left as it was is never cut: a visit writes nothing. */
const endsEvent=new RegExp('(?:^|[^A-Za-z0-9])(?:BRIEF(?:S|ING)?|STEP|T/O|TAKE[\\s-]?OFF)(?:\\s+AT)?[^A-Za-z0-9]*$','i');
function downwards(typed:readonly string[],css:readonly string[]):string[]|null{
  const all=typed.map(t=>t.trim()).filter(Boolean), head=all.length>4&&endsInTime.test(all[0]!)?all.shift()!+' ':'', out:string[]=[]; if(all.length<4)return null;
  let time=false;   // the row before is a time with no name yet
  for(const t of all){
    const r=readRow(t,css);
    if(r.clock!=null&&!r.targets.length){if(time)return null;out.push((out.length?'':head)+t);time=true;}
    else if(out.length&&r.targets.length>0&&!r.timed&&!/[A-Z0-9]/i.test(r.names.reduceRight((x,n)=>x.slice(0,n.at)+x.slice(n.end),t).replace(/(?<![A-Za-z])AND(?![A-Za-z])/gi,''))){out[out.length-1]+=' '+t;time=false;}
    else return null;
  }
  return out.length>1&&!time?out:null;
}
export function reportingLinesTyped(typed:string[],w:any,was?:any):string[]{
  const css=callsignsOf(w);
  if(was!=null&&typed.length===1&&intimeFold(typed[0],css)===intimeFold(String(was).trim(),css))return typed;
  const down=downwards(typed,css); if(down)return down;
  const begins=new Set<number>(), rows:string[]=[];   // `begins`: the rows a cut made, which never join what they were cut from
  typed.forEach(t=>pieces(t,css).forEach((p,k,ps)=>{if(k)begins.add(rows.length);rows.push(ps.length>1?p.trim():t);}));
  const read=(text:string)=>{const r=readRow(text,css);
    return {...r,named:r.targets.length>0,briefed:r.event&&r.spent&&r.clock==null,asks:endsEvent.test(text)&&!r.says&&!lineClocks(text).length,half:halfTyped.test(text),
      words:/[A-Za-z]/.test(TRIED.reduce((t,re)=>t.replace(re,'$1'),text))};};
  type Row=ReturnType<typeof read>;
  const apart=(a:Row,b:Row)=>(a.says&&b.says)
    ||(b.targets.some(t=>!a.targets.includes(t))&&(a.named||(a.timed&&a.words&&!(b.says&&!a.says&&!b.timed))))
    ||(a.briefed&&(b.timed||b.says||b.named))||(b.briefed&&a.timed);
  const waves=(above:string,text:string)=>{const r=readRow(above+', '+text,css);return r.clock!=null&&(!r.targets.length||r.unsure);};
  const each=rows.map(read), out:string[]=[];
  rows.forEach((text,i)=>{
    const now=each[i]!, above=out.length?read(out[out.length-1]!):null;
    if(!above||begins.has(i)||apart(above,now)){out.push(text);return;}
    let says=now.says, next:Row|undefined;
    for(let k=i+1;k<rows.length&&!begins.has(k)&&(!apart(each[k-1]!,each[k]!)||each[k-1]!.asks);k++){
      const x=each[k]!; says=says||x.says;
      if(x.timed||x.briefed||(says&&x.half)||(hourRow.test(rows[k]!)&&endsInTime.test(rows[k-1]!))){next=x;break;}
    }
    let opens=now.timed?above.timed||(above.named&&!now.named&&waves(out[out.length-1]!,text)):above.timed&&above.words&&!!next&&(!next.words||(now.named&&!next.named));
    if(!opens&&!(above.asks&&!now.words)){
      const line=out[out.length-1]+' '+text, all=read(line), keeps=above.clock??now.clock;
      opens=(keeps!=null&&all.clock!==keeps)||((above.timed||now.timed)&&!all.timed)||pieces(line,css).length>1;
    }
    if(opens)out.push(text); else out[out.length-1]+=' '+text;
  });
  return out;
}
export function resolveReporting(w:any,f:any,to:number,parsed=parseReportingLines(w)){
  /* A STANDBY WAVE'S LINES START NOBODY'S DAY (D2064; 23 Dec 26): a flying wave given the title SC, AVALON or BB keeps the
     lines typed above it, and crew rest, the SANS window, the long day and the bands went on reading them. Its report is
     its row's B or R (scReport), else START. Emptied here, not in the default above: buildDay and waveInTime hand in their
     own. The lines are kept, for they count again under an ordinary title. */
  if(w.standalone)parsed=[];
  const cs=String(f.cs??'').trim().toLowerCase();
  const scope=(activity:Activity)=>{
    const candidates=parsed.filter(p=>p.activities.includes(activity)&&(p.clock!=null||p.immediate));
    /* a time that is the wave's stays the wave's where its line also names him (`lent`): under "IN TIME 0900, RU ACM 1000", "RU IN TIME 1000" is RU's one line, and has him in at 10:00 */
    const named=(p:ReportingLine)=>p.targets.some(t=>t.toLowerCase()===cs), own=candidates.filter(p=>!p.lent&&named(p));
    const wave=candidates.filter(p=>!p.targets.length||(p.lent&&named(p)));
    /* a formation's own line wins over the wave's (D500), but for a time surely another event's: under "IN TIME 0900", "RU SIM 1020" leaves RU in at
       09:00 (the plan's section 18); and but for one it is only spoken of beside, "LUNCH WITH RU 1130" (section 19) */
    return !own.length?wave:own.every(p=>p.remark||p.spoke.some(t=>t.toLowerCase()===cs))?[...own,...wave]:own;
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
  return {inTime:incoming.time,rally:rally.time,report:stages.length?Math.min(...stages):null,
    sourceLines:[...new Set([...incoming.lines,...rally.lines])], rallyBox:rally.box, inTimeLines:incoming.lines};
}
/* D594 (5 Oct 26): Auto sort and Sort all order a wave's In-time / Rally lines by time — earliest first, an
   evening-before clock before the same day's, a line with no clock last. The key is the line's clock read with the
   SAME evening-before rule resolveReporting applies (D503), against the earliest take-off the line speaks for: its
   named formations, else every formation not cancelled. A line whose formations have no take-off yet keeps its bare
   clock. One key a STORED line: of one read as two (D4444) the earlier. One body for the sort and the reader, so the two cannot drift. */
export function reportingSortKeys(w:any):(number|null)[]{
  const fs=(w&&w.formations||[]).filter((f:any)=>!f.cx);
  const key=(p:ReportingLine)=>{
    if(p.clock==null)return null;
    const own=p.targets.length?fs.filter((f:any)=>p.targets.some(t=>t.toLowerCase()===String(f.cs??'').trim().toLowerCase())):fs;
    const tos=own.map((f:any)=>parseHM(f.to)).filter((t:any)=>t!=null&&Number.isFinite(t)) as number[];
    if(!tos.length)return p.clock;
    const to=Math.min(...tos);
    return p.clock>to&&(!w.standalone||to-VCONF.reportLead<0)?p.clock-1440:p.clock;
  };
  const keys:(number|null)[]=((w&&w.intimes)||[]).map(()=>null);
  parseReportingLines(w||{}).forEach(p=>{const k=key(p),was=keys[p.index]??null;if(k!=null&&(was==null||k<was))keys[p.index]=k;});
  return keys;
}
/* `lead`: the brief lead the day is judged by — today's setting, or on a published day judged by the official pass the
   one its issued version kept (D1991; events.ts buildDay passes faceattrs.ts ruleFor) */
export function flightBrief(f:any,to:number,lead:number=VCONF.briefLead){
  const typed=parseHM(f.br);
  return typed!=null?(to-lead<0&&typed>to?typed-1440:typed):to-lead;
}
export const stated=(t:number,short=false)=>hm24(t)+(t<0?short?' (prev day)':' (previous day)':t>=1440?' (next day)':'');
/* AN IN-TIME THIS LONG BEFORE TAKE-OFF IS PROBABLY A SLIP (D4456): 8 hours, in minutes. Not a Logic setting: he was told it
   is the agent's guess, and it changes on his word. */
export const EARLY_INTIME=480;
/* THE THREE NOTES ABOUT HOW A LINE IS TYPED (D4476): a scheduler may mean what he typed and the app may be wrong, so only
   schedulers see them, on Edit Schedule and the Scheduler Board. Every reader of the shown schedule leaves them out
   (ui/html.ts, ui/board.ts, insights.ts), and on a published day hiding one, or flagging it again, is no change to publish
   (D4478 — validate.ts HOOKS.hideNow and untouchedKept, state/view.ts HOOKS.setDayHides). A time out of order is not one. */
export const LINE_NOTES:ReadonlySet<string>=new Set(['REPORT_UNRESOLVED','REPORT_EARLY','REPORT_UNSURE']);
/* which wave such a note is about, by the wave's row id: part of what the note is (warnhide.ts hideKey, validate.ts add,
   state/dropflag.ts warnKey), since its words name a formation and a line, never the wave */
export const noteWave=(w:any,code:string):{wave?:string}=>LINE_NOTES.has(code)&&w?.rid?{wave:String(w.rid)}:{};
/* "NOT SURE" (D4474): a line has an earlier time than the one the app uses, or a time that may be the in-time of a formation
   left with none. Its words, each after the formation's name and a colon (docs/mock/2026-12-24-intime-two-questions/words.mjs) */
export const UNSURE={
  unused:(line:number,used:string,passed:string,many:boolean)=>`In-time line ${line} has ${many?'more than one time':'two times'}. The app uses ${used}, not ${passed}. Check the in-time.`,
  whose:(line:number,time:string)=>`no in-time. The app can’t tell who the ${time} on In-time line ${line} is for. Check the line.`,
  /* another line gives the formation its in-time, and this one names it */
  elsewhere:(line:number,used:string,passed:string)=>`the app uses ${used}, not the ${passed} on In-time line ${line}. Check the in-time.`,
  /* the line names the formation, so whose it is is no question */
  whether:(line:number,time:string)=>`no in-time. The app can’t tell if the ${time} on In-time line ${line} is an in-time. Check the line.`,
};
/* THE NOTES ON THE LINES THEMSELVES (D4456, D4457, D4462; the words D4463). A line naming nobody gives ONE note, headed by
   the wave's name, whichever formations it fails; one naming several gives one each. None ever blocks publishing.
   1. No in-time found. A time tried and not read is told at once, before a take-off too, whatever else is typed (W19, RF5).
      Every other line waits for the take-off and for the box to be left (`waits`): one that names a formation the app then has
      no in-time for; one that says IN TIME where the formation has only its rally or the whole wave's in-time, or where it
      names nobody. Never a "rally after in-time" line (D2022), nor one only about a brief, a step or a take-off (D4458).
   2. More than 8 hours early: before BOTH the first take-off of those the line speaks for and the take-off of a formation it
      puts in, each read by D503 — else 13:00 for RU's 13:40 would read as the evening before VL's 12:40. */
function lineNotes(w:any,gi:number,parsed:ReportingLine[]):ReportingIssue[]{
  const all:{f:any,li:number,to:number|null}[]=(w.formations||[]).map((f:any,li:number)=>({f,li,to:parseHM(f.to)})), out:ReportingIssue[]=[];
  const flying=all.filter(x=>!x.f.cx), wave=String(w.label||'Wave'), low=(x:any)=>String(x.f.cs??'').trim().toLowerCase();
  const timed=flying.filter((x):x is {f:any,li:number,to:number}=>x.to!=null&&Number.isFinite(x.to));
  const day=new Map(timed.map(x=>[x.li,resolveReporting(w,x.f,x.to,parsed)]));
  const among=(cs:readonly string[],x:any)=>cs.some(t=>t.toLowerCase()===low(x)), names=(p:ReportingLine,x:any)=>among(p.targets,x);
  /* a formation's own take-offs are compared round midnight: one more than 12 hours earlier by the clock than another of the
     wave is after it, so of 23:30 and 00:30 the first is 23:30 */
  const last=Math.max(...timed.map(x=>x.to)), turn=(to:number)=>to<last-720?to+1440:to;
  const early=(clock:number,to:number)=>{const at=clock>to?clock-1440:clock;return to-at>EARLY_INTIME?at:null;};
  const add=(p:ReportingLine,fails:number[],head:string,issue:Pick<ReportingIssue,'code'|'msg'|'waits'>)=>{
    const msg=`${head}: ${issue.msg}`; if(!out.some(i=>i.msg===msg&&i.li===(fails[0]??0)))out.push({gi,li:fails[0]??0,lines:[p.index],blocking:false,...issue,msg,fails});
  };
  /* 3. Not sure: one note a formation, or one for the wave where it is the same for all; a formation that has it gets no "no in-time found" */
  const asked=new Set<string>(), said:{index:number,x:typeof timed[number],msg:string,none:boolean,named:boolean}[]=[];
  ((w.intimes||[]) as any[]).forEach((value,index)=>{
    const ps=parsed.filter(p=>p.index===index), ds=doubts(value,callsignsOf(w)), many=lineClocks(value).filter(c=>c.min!=null).length>2;
    for(const x of timed){
      const {inTime:used,inTimeLines}=day.get(x.li)!, named=ps.some(p=>names(p,x)), day0=(t:number)=>t>x.to?t-1440:t, found:number[]=[];
      if(ps.some(p=>p.malformed&&(!p.targets.length||names(p,x))))continue;   // a time tried and not read is told at once (D4462), and alone
      /* another line gives it: asked still where this one names the formation and gives nobody a time ("IN TIME 1000", then "0900 VL BRIEF CANX") */
      // eslint-disable-next-line react-doctor/js-set-map-lookups -- the lines that give one formation its in-time, one or two
      const elsewhere=used!=null&&!inTimeLines.includes(index), weak=elsewhere&&!named&&parsed.every(p=>!inTimeLines.includes(p.index)||p.clock==null||(!p.targets.length&&p.aside)), asks=!elsewhere||weak||(named&&ps.every(p=>p.clock==null));   // `weak`: all he has is a remark's time that names nobody: "VL BFM, IN TIME 0900", then "LUNCH 1130"
      /* nor is it sure where his own time has words that may be what it is for ("RU BFM 1000", "RU 1130 LUNCH"), or his name does not stand plainly beside it (`whose`):
         he is told of the wave's time here, if that is the one that counts, its earliest; and in the second case of every earlier time of his own line */
      // eslint-disable-next-line react-doctor/js-set-map-lookups -- the lines that give one formation its in-time, one or two
      const mine=parsed.filter(p=>p.clock!=null&&names(p,x)&&day0(p.clock)===used&&inTimeLines.includes(p.index)), sure=mine.some(p=>!p.lent&&!p.aside&&!p.remark&&!among(p.whose,x)&&!among(p.spoke,x)), open=!sure&&mine.some(p=>among(p.whose,x));   // `sure`: one of his lines says it plainly, so another that says the same less plainly asks nothing
      /* the wave's time puts him in, and is a remark's, or an earlier one here is not plainly its formation's: "1000 IN TIME RU / REPORT 0900" */
      if(!elsewhere&&used!=null)for(const p of ps)if(p.clock!=null&&!p.targets.length&&day0(p.clock)===used)ps.forEach(q=>{if(q.clock!=null&&(p.aside||q.whose.length))found.push(day0(q.clock));});
      if(open||(!sure&&mine.some(p=>p.aside||p.remark))){
        /* the wave's: one that names nobody, or whose names do not stand plainly beside it ("VL: NVG, 0900 IN TIME, RU DUE 1000") */
        // eslint-disable-next-line react-doctor/js-set-map-lookups -- the callsigns one time goes to, one or two
        const waves=(p:ReportingLine)=>p.clock!=null&&p.targets.every(t=>p.whose.includes(t)), first=Math.min(...parsed.filter(waves).map(p=>day0(p.clock!)));
        if(ps.some(p=>waves(p)&&day0(p.clock!)===first))found.push(first);
      }
      if(open&&!elsewhere)for(const t of ds[0]?.open??[]){const by=((used!-t)%1440+1440)%1440;if(by>0&&by<720)found.push(used!-by);}
      /* over another line's time only one earlier by the clock: not the 14:00 of "RU T/O DELAYED TO 1400", as if of the day before */
      const other=asks?ds[0]?.alt[low(x)]:null; if(other!=null&&(!elsewhere||((used-other)%1440+1440)%1440<720))found.push(day0(other));
      if(asks)ps.forEach((p,i)=>{
        if(p.clock==null)return; const d=ds[i]!;
        /* a time this formation's own reading passes over, earlier by the clock */
        if(used!=null&&day0(p.clock)===used&&(!p.targets.length||names(p,x)))for(const t of d.spare){const by=((p.clock-t)%1440+1440)%1440;if(by>0&&by<720)found.push(used-by);}
        /* one nobody has, where the line gives another formation its time, before this one would be in without a line */
        if((used==null||weak)&&p.targets.length)found.push(...d.loose.map(day0).filter(t=>t<x.to-VCONF.reportLead&&x.to-t<=720));
      });
      /* one further on that may be his too: an earlier one, or any where he has none */
      const onward=ds[0]?.onward[low(x)]??null; if(onward!=null&&(used==null||((used-onward)%1440+1440)%1440<720))found.push(day0(onward));
      const waves=(used==null||weak)&&!found.length?ds[0]?.waves[low(x)]:null; if(waves!=null)found.push(day0(waves));
      let first=Math.min(...found.filter(t=>used==null||t<used));
      /* in at the wave's time, this line's or an earlier one of another line, with a later one beside his own name on this line, before his take-off (D4467) */
      const past=used!=null&&(!elsewhere||(mine.every(p=>p.lent)&&ps.some(p=>p.lent&&names(p,x))))?ds[0]?.past[low(x)]:null; if(past!=null&&!Number.isFinite(first)){const t=used!+((past-used!)%1440+1440)%1440;if(t<x.to)first=t;}
      if(!Number.isFinite(first))continue;
      if(used==null)asked.add(index+'|'+x.li);
      said.push({index,x,none:used==null,named,msg:used!=null?elsewhere?UNSURE.elsewhere(index+1,stated(used),stated(first)):UNSURE.unused(index+1,stated(used),stated(first),many):(named&&![onward,waves].some(t=>t!=null&&first===day0(t))?UNSURE.whether:UNSURE.whose)(index+1,stated(first))});
    }
  });
  /* a line that names a formation left with no in-time, and gives it none, is told of; but for one only about a brief, a rally, or already asked about */
  const lacks=(p:ReportingLine,x:{f:any,li:number})=>p.clock==null&&names(p,x)&&(p.malformed||(!p.rallyAfter&&!p.event&&!asked.has(p.index+'|'+x.li)&&(p.says||parseHM(x.f.rl)==null)));
  /* ONE "NO IN-TIME" NOTE A MAN (the second walk, 24 Dec 26): a line of his own that is told of speaks alone, and nobody asks whose another line's time is; nor where a line of
     his own may have it. Under "VL IN TIME 1000 CHANGED TO 0900", "RU IN TIME TBC" is all RU is told */
  const kept=said.filter(y=>!y.none||!(parsed.some(p=>lacks(p,y.x))||(!y.named&&said.some(z=>z.none&&z.named&&z.x===y.x))));
  for(const index of new Set(kept.map(y=>y.index))){
    const ps=parsed.filter(p=>p.index===index), its=kept.filter(y=>y.index===index), one=its.length>1&&its.length===timed.length&&ps.every(p=>!p.targets.length)&&its.every(y=>y.msg===its[0]!.msg);
    if(one)add(ps[0]!,its.map(y=>y.x.li),wave,{code:'REPORT_UNSURE',msg:its[0]!.msg,waits:true}); else its.forEach(y=>add(ps[0]!,[y.x.li],String(y.x.f.cs||'').trim()||wave,{code:'REPORT_UNSURE',msg:y.msg,waits:true}));
  }
  for(const p of parsed){
    const speaks=p.targets.length?flying.filter(x=>names(p,x)):flying, due=timed.filter(x=>speaks.some(y=>y.li===x.li));
    /* one note a formation named, or one for the wave */
    const tell=(xs:{f:any,li:number}[],code:ReportingIssue['code'],say:(x?:any)=>string,waits?:boolean)=>{
      if(p.targets.length)xs.forEach(x=>add(p,[x.li],String(x.f.cs),{code,msg:say(x),...(waits?{waits}:{})}));
      else if(xs.length)add(p,xs.map(x=>x.li),wave,{code,msg:say(),...(waits?{waits}:{})});
    };
    /* a time typed and not read says so (D4479), or a note hidden on "RU IN TIME TBC" would hide the slip typed there after it */
    const none=()=>`${p.slip?'the app can’t read the time':'no in-time found'} on In-time line ${p.index+1}. Type a time like 09:00.`;
    if(p.malformed){
      /* a wave whose last formation has been removed keeps its lines, and says it itself (RF5b) */
      if(!all.length)add(p,[],wave,{code:'REPORT_UNRESOLVED',msg:none()}); else tell(speaks,'REPORT_UNRESOLVED',none);
    }else if(p.clock==null){
      if(p.rallyAfter||p.event)continue;
      tell(due.filter(x=>{
        if(asked.has(p.index+'|'+x.li))return false;
        const inTime=day.get(x.li)!.inTime;
        if(!p.targets.length)return inTime==null&&p.says;
        if(inTime==null)return p.says||parseHM(x.f.rl)==null;
        return p.says&&!parsed.some(q=>q.clock!=null&&names(q,x));
      }),'REPORT_UNRESOLVED',none,true);
    }else if(due.length&&!(p.targets.length&&parsed.some(q=>q!==p&&q.index===p.index&&q.clock===p.clock&&!q.targets.length))){   // in at the wave's time of this very line: its note is the wave's
      const first=due.reduce((a,b)=>turn(b.to)<turn(a.to)?b:a).to, at=early(p.clock,first); if(at==null)continue;
      /* those it puts in: the time that counts for the formation is this one's */
      const puts=due.filter(x=>{const e=early(p.clock!,x.to),r=day.get(x.li)!;return e!=null&&r.inTime===e&&r.inTimeLines.includes(p.index);});
      const than=(t:number,to:string)=>`in-time ${stated(t)} is more than ${EARLY_INTIME/60}h before ${to}. Check the in-time.`;
      tell(puts,'REPORT_EARLY',x=>x?than(early(p.clock!,x.to)!,`take-off ${hm24(x.to)}`):than(at,`the first take-off ${hm24(first)}`),true);
    }
  }
  return out;
}
export function reportingIssuesForWave(w:any,gi=0):ReportingIssue[]{
  if(w.standalone)return [];
  const parsed=parseReportingLines(w), issues:ReportingIssue[]=[];
  (w.formations||[]).forEach((f:any,li:number)=>{
    if(f.cx)return;
    const to=parseHM(f.to), name=String(f.cs||w.label||'Formation');
    if(to==null||!Number.isFinite(to))return;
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
  });
  return [...issues,...lineNotes(w,gi,parsed)];
}
export function reportingIssuesForDay(d:any):ReportingIssue[]{
  return (d?.waves||[]).flatMap((w:any,gi:number)=>reportingIssuesForWave(w,gi));
}
