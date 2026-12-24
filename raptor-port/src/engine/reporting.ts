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
/* WHAT MAY STAND AGAINST A CLOCK: the line's start or end, a space or a mark — or the whole words IN TIME themselves, before
   it (owner D4317, 22 Dec 26: "if VL IN TIME0900. it should still count 0900 timing … or VL IN TIME09:00") or after it
   ("09:00IN TIME" — his D4319, the same day). Against any other word the figures are part of it (FL240, SHOWTIME0900,
   0900IN). One piece each way for the reader, the fold and the "attempted clock" tests, so they cannot differ. */
const LEAD='(^|[^A-Za-z0-9]|(?:^|[^A-Za-z0-9])IN[\\s-]*TIME)';
const TAIL='(?=$|[^A-Za-z0-9]|IN[\\s-]*TIME(?![A-Za-z]))';
/* A WAVE'S LABEL BEFORE A TIME WITH A COLON OF ITS OWN (owner D4407, 23 Dec 26: "yes 09:00"; "Sometimes we also type W1:0900 or
   W1: 0900 or W1:09:00 etc"): "WAVE 1:09:00" was read 01:09. Only after WAVE or W, whole, and a number that does not start
   with 0, and only before a real time, so "VL 09:00:00" and "WAVE 09:00:00" stay 09:00. Known limit: "WAVE 10:00:00" is
   wave 10 at 00:00. SLIP: where that time is none ("WAVE 1:09:0", "WAVE 1:24:00", "WAVE 1:09:00VL") the wave's number is not
   the hour of one either: it was read 01:09, with no note. The scan takes the whole run of figures as no clock, and it is
   an attempt at one below. Only after a ONE-figure number: 10 to 23 may be the hour itself ("WAVE 12:00: VL IN TIME" is 12:00). */
const LABEL='(?:^|[^A-Za-z0-9])W(?:AVE)?\\s*[1-9]\\d?:', WAVE=LABEL+'(?=(?:[01]?\\d|2[0-3]):[0-5]\\d)';
const SLIP='('+LABEL.replace('\\d?','')+')\\d{1,2}:[\\d:]*';
const CLOCK=new RegExp(LEAD.replace('(','('+WAVE+'|')+'(?:(\\d{1,2}):(\\d{2})|(\\d{3,4}))((?:\\s*[HL])?)'+TAIL+'|'+SLIP,'gi');
/* THE ONE SCAN: every clock-shaped figure of a line in order, with its place (its H or L in it) and, where it is a real
   time, its minutes. The reader takes the first real one (D501); the fold writes the colons. Figures, a colon and
   exactly three figures ("09:000") hold no clock: the three were read alone, 00:00, a crew in at midnight with no note
   (23 Dec 26). However many stand before the colon, or "1210:010" would hold one time more than "12:10:010", its own fold. ATTEMPTS below still finds them, so the line is told, as 8h00 is (W19). */
/* `label`: a label's number and colon stand straight before it, and a space goes between when the colon is written ("WAVE
   1:0900" is saved "WAVE 1: 09:00", D4407): four figures, or a time after a wave's label. A time the app reads is no label
   ("0900:0930"). */
export interface LineClock { at:number; end:number; min:number|null; suf:string; label:boolean }
export function lineClocks(s:any):LineClock[]{
  const line=String(s==null?'':s), over=(m:any)=>m[4]?.length===3&&m[1]===':'&&/\d/.test(line.charAt(m.index-1));
  let read=-1;   // where the last time read ends
  return [...line.matchAll(CLOCK)].filter(m=>m[6]==null&&!over(m)).map((m:any)=>{
    const h=m[2]!=null?+m[2]:+m[4].slice(0,-2), mi=m[2]!=null?+m[3]:+m[4].slice(-2);
    const at=m.index+m[1].length,end=m.index+m[0].length,min=h<24&&mi<60?h*60+mi:null;
    const label=(m[1].length>1&&m[1].endsWith(':'))||(m[4]?.length===4&&read!==at-1&&/\d:$/.test(line.slice(0,at)));
    if(min!=null)read=end;
    return {at,end,min,suf:m[5],label};
  });
}
const lineTimes=(s:string)=>lineClocks(s).map(c=>c.min).filter(t=>t!=null).join();
/* the one the app uses: the reader's answer, and the one drawn bold (D4423) */
export const intimeClock=(s:any)=>lineClocks(s).find(c=>c.min!=null);
export function intimeTime(s:any){return intimeClock(s)?.min??null;}
/* THE COLON NEVER MAKES ANOTHER TIME (23 Dec 26): "WAVE 1:0900" was saved "WAVE 1:09:00" and read 01:09; it takes a space
   too now (`label`, above). A time takes its colon only if the line then still reads the same times in the same order; one
   that would not is left as typed, and the
   others keep theirs. It ends where no more can take one, so a line folded twice is a line folded once (the box's
   "nothing changed" compare rests on that). All at once first: nearly every line passes there. */
export function intimeFold(s:any){
  let line=String(s==null?'':s); const times=lineTimes(line);
  const put=(x:string,c:LineClock)=>c.min==null?x:x.slice(0,c.at)+(c.label?' ':'')+hm24(c.min)+c.suf+x.slice(c.end);
  const all=(x:string)=>lineClocks(x).reduceRight(put,x), whole=all(line);
  if(lineTimes(whole)===times&&all(whole)===whole)return whole;
  for(;;){
    const next=lineClocks(line).map(c=>put(line,c)).find(x=>x!==line&&lineTimes(x)===times);
    if(next==null)return line;
    line=next;
  }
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
/* W19 (5 Oct 26): a clock ATTEMPTED in a spelling the reader does not take. "09:00VL IN TIME" too since D4319 (22 Dec 26), as
   "0900VL IN TIME" always was: it was lost with no note, and a line typed under it would have given VL its time (D4318) */
const ATTEMPTS=[new RegExp(LEAD+'(?:\\d{1,2}:\\d{2}|\\d{3,4})(?:\\s*[HL])?'+TAIL,'i'),
  new RegExp(LEAD+'(?:\\d{1,2}[.H]\\d{2}'+TAIL+'|(?:\\d{3,4}|\\d{1,2}:\\d{2})(?=[A-Z])(?![HL](?![A-Za-z0-9])))','i'),new RegExp(SLIP,'i')];
/* A TIME HALF TYPED (owner D4405, 23 Dec 26: "M2 with red note"): one or two figures and a colon with one figure or none
   after it ("10:0", "09:"), an H or L after it or not. In a line that says IN TIME and has no time the app can read it is a
   try at one: the line gets the note and never joins its neighbour's. IN TIME may stand straight against it on either side
   (D4317, D4319), which inWord above does not take. A colon with nothing after it is as often a label ("WAVE 2: VL IN TIME"
   over "0900", which VL then lost), so that one counts only where a time would stand: it opens the line, stands straight
   after IN TIME, or ends the line. */
const FIG='\\d{1,2}:\\d(?!\\d)', BARE='\\d{1,2}:(?:\\s*[HL])?';
const halfTyped=new RegExp([LEAD+FIG,'^\\s*'+BARE+TAIL,'(?:^|[^A-Za-z0-9])IN[\\s-]*TIME\\s*'+BARE+TAIL,LEAD+BARE+'\\s*$'].join('|'),'i');
const saysInTime=/(?:^|[^A-Za-z0-9]|\d:\d?\s*[HL]?)IN[\s-]*TIME(?![A-Za-z])/i;
/* …AND A BARE HOUR (owner D4409, 23 Dec 26): one or two figures that stand straight after IN TIME and end the line ("RU IN
   TIME 10"), the same slip with no colon typed; "IN TIME 2 SHIPS" is none. Typed on the row under the words it is one too.
   Marks after it are no words ("10,", "10 -"). Known limit: "RU IN TIME 10 WX" and "10-12" are not told. */
const HOUR='\\d{1,2}(?:\\s*[HL])?[^A-Za-z0-9]*$', SAID='(?:^|[^A-Za-z0-9])IN[\\s-]*TIME\\s*';
const bareHour=new RegExp(SAID+HOUR,'i'), hourRow=new RegExp('^\\s*'+HOUR,'i'), endsInTime=new RegExp(SAID+'$','i');
/* every clock and every try at one, taken out to see whether a line has words of its own: the h of "8h00" is none */
const TRIED=[new RegExp(SLIP,'gi'),CLOCK,...ATTEMPTS.map(re=>new RegExp(re.source,'gi')),new RegExp(LEAD+'(?:'+FIG+'|'+BARE+TAIL+')(?:\\s*[HL](?![A-Za-z0-9]))?','gi'),new RegExp('^(\\s*)'+HOUR,'i')];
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
    const malformed=clock==null&&(ATTEMPTS.some(re=>re.test(text))||(saysInTime.test(text)&&halfTyped.test(text))||bareHour.test(text));
    return {index,text,clock,activities,targets,immediate,malformed};
  });
}
/* TWO LINES TYPED IN ONE BOX (owner D4318, 22 Dec 26: "why no VL 0900 and RU 1000"): the lines of one in-time box, as the
   in-time lines they are to become. Each line with a time of its own is one; a line with none joins the one above, or,
   first of all, the one below. A line with a time, under one that has its own, stands alone whatever its words
   ("BRIEF 1020" too: ruled D4353, his "A"), as it does typed as a separate line (D1995). A time nobody can read is that line's own as well: joined, it
   would silently take its neighbour's.
   One exception to "joins the one above": where that one has its time and its words already, and the next timed line lacks
   what this one says — it is only a time, or this names a formation and it names none — the line opens the next in-time
   ("VL IN TIME", "0900", "RU IN TIME", "1000" on four lines are VL at 09:00 and RU at 10:00). A half-typed time under a line
   that says IN TIME is such a next time too (D4405): "RU IN TIME" over "10:0" opens a line of its own, with the note; a bare
   hour right under the words IN TIME the same (D4409).
   And no row joins where its time, or the one above's, would then be neither read nor told: "09:" is a try only where it
   opens or ends its line, so "WX/NOTAMS" joined under "IN TIME RU 09:" took RU's note away (23 Dec 26). */
export function reportingLinesTyped(typed:string[],w:any):string[]{
  const read=(text:string)=>{const p=parseReportingLines({formations:w&&w.formations,intimes:[text]})[0]!;
    return {timed:p.clock!=null||p.malformed,named:p.targets.length>0,get half(){return halfTyped.test(text);},get says(){return saysInTime.test(text);},
      get words(){return /[A-Za-z]/.test(TRIED.reduce((t,re)=>t.replace(re,'$1'),text));}};};
  const each=typed.map(read), out:string[]=[];
  typed.forEach((text,i)=>{
    const now=each[i]!, above=out.length?read(out[out.length-1]!):null;
    let says=now.says;
    const next=each.slice(i+1).find((x,k)=>x.timed||((says=says||x.says)&&x.half)||(hourRow.test(typed[i+1+k]!)&&endsInTime.test(typed[i+k]!)));
    const opens=!above||(now.timed?above.timed:above.timed&&above.words&&!!next&&(!next.words||(now.named&&!next.named)));
    if(opens||((now.timed||above.timed)&&!read(out[out.length-1]+' '+text).timed))out.push(text); else out[out.length-1]+=' '+text;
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
