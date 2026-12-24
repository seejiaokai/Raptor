/* ONE IN-TIME LINE, READ (D4444, D4445, D4456 to D4464): its clocks, its formations' names, the fold that writes its colons, the
   tries at a time that are none, and the one reader of which time it gives, to whom. A wave's lines together — the box, the
   report, the sort, the notes — are engine/reporting.ts, which hands this file's doors on. Pure: reading writes nothing. */
import { hm24 } from './time'
import { MTYPE } from './waves'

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
const CLOCK=new RegExp(LEAD.replace('(','('+WAVE+'|')+'(?:(\\d{1,2}):(\\d{2})|(\\d{3,4}))((?:\\s*(?:HRS?|[HL]))?)'+TAIL+'|'+SLIP,'gi');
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
/* THE FORMATIONS' NAMES IN A LINE (D500): bounded, any case, and where two could stand at one place the longer ("VL 2" beside
   "VL"). A figure inside a name is no time ("VL 101"), and a name inside a time is no name. */
export interface Span { at:number; end:number }
interface Name extends Span { cs:string }
const esc=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export const callsignsOf=(w:any):string[]=>[...new Set<string>(((w&&w.formations)||[]).map((f:any)=>String(f.cs??'').trim()).filter(Boolean))];
const found=(re:RegExp,s:string)=>[...s.matchAll(re)].map((m:any)=>({at:m.index+m[1].length,end:m.index+m[0].length,word:m[0].slice(m[1].length).toUpperCase() as string}));
function namesIn(s:string,css:readonly string[],clocks:LineClock[]):Name[]{
  if(!css.length)return [];
  const bare=(x:string)=>x.toUpperCase().replace(/([A-Z])[\s-]+(?=\d)/g,'$1'), who=new Map(css.map(c=>[bare(c),c.toUpperCase()] as const));
  const re=new RegExp('(^|[^A-Za-z0-9])(?:'+[...css].sort((a,b)=>b.length-a.length).map(c=>esc(c).replace(/([A-Za-z])[\s-]?(?=\d)/g,'$1[\\s-]?')).join('|')+')(?![A-Za-z0-9])','gi');
  const out:Name[]=found(re,s).filter(n=>!clocks.some(c=>c.at<n.at&&c.end>n.at)).map(n=>({at:n.at,end:n.end,cs:who.get(bare(n.word))??n.word}));
  for(const n of out){
    const stem=/^(.*\D)\d+$/.exec(n.cs)?.[1], m=stem!=null&&/^(\s*(?:[/&+,-]|AND)\s*)(\d{1,2})(?![A-Za-z0-9:]|\s*-?\s*SHIPS?)/i.exec(s.slice(n.end)); if(!m)continue;
    const cs=who.get(bare(stem+m[2])), at=n.end+m[1]!.length; if(cs&&!out.some(x=>x.at===at))out.push({at,end:at+m[2]!.length,cs});
  }
  return out.sort((a,b)=>a.at-b.at);
}
const clocksIn=(s:string,css:readonly string[])=>{
  const all=lineClocks(s).filter(c=>!isNumber(s,c)); if(!css.some(c=>/\d/.test(c)))return all;
  const names=namesIn(s,css,all); return all.filter(c=>!names.some(n=>c.at>=n.at&&c.at<n.end));
};
/* three figures after RM, BLDG and the like are a number, and so are QNH's four: "BRIEF RM 101" was saved "RM 01:01" */
const NUMBERED=/(?:^|[^A-Za-z0-9])(?:RM|ROOM|BLDG|BLK|HGR|HANGAR|RWY|FL|CH|TAIL|LINE)\s*$/i, QNH=/(?:^|[^A-Za-z0-9])QNH\s*$/i;
const isNumber=(s:string,c:LineClock)=>{const b=s.slice(0,c.at), x=s.slice(c.at,c.end);return (NUMBERED.test(b)&&/^\d{3}$/.test(x))||(QNH.test(b)&&/^\d{3,4}$/.test(x));};
const lineTimes=(s:string,css:readonly string[])=>clocksIn(s,css).map(c=>c.min).filter(t=>t!=null).join();
/* THE COLON NEVER MAKES ANOTHER TIME (23 Dec 26): "WAVE 1:0900" was saved "WAVE 1:09:00" and read 01:09; it takes a space
   too now (`label`, above). A time takes its colon only if the line then still reads the same times in the same order; one
   that would not is left as typed, and the
   others keep theirs. It ends where no more can take one, so a line folded twice is a line folded once (the box's
   "nothing changed" compare rests on that). All at once first: nearly every line passes there. */
export function intimeFold(s:any,css:readonly string[]){
  let line=String(s==null?'':s); const times=lineTimes(line,css);
  const put=(x:string,c:LineClock)=>c.min==null?x:x.slice(0,c.at)+(c.label?' ':'')+hm24(c.min)+c.suf+x.slice(c.end);
  const all=(x:string)=>clocksIn(x,css).reduceRight(put,x), whole=all(line);
  if(lineTimes(whole,css)===times&&all(whole)===whole)return whole;
  for(;;){
    const next=clocksIn(line,css).map(c=>put(line,c)).find(x=>x!==line&&lineTimes(x,css)===times);
    if(next==null)return line;
    line=next;
  }
}
export type Activity='inTime'|'rally';
/* ONE READING. A stored line gives one, or one a piece where it names two formations each with its own in-time (D4444), the
   pieces sharing the line's number. `time` and `names` are places in the STORED line, for the bold (D4423, D4460). `says`: it
   says IN TIME (not the one inside RALLY AFTER IN TIME). `event`: only about a brief, a step or a take-off (D4458). `remark`: a
   formation's time that is surely another event's ("RU SIM 1020"). `aside`: its own time, with words that may be what the time is for
   ("RU BFM 1000", "RU 1130 LUNCH"; "RU 1000 DUE MEDICAL" looks the same): it counts, and the note tells of the wave's earlier one.
   `whose`: those of its targets whose name does not stand plainly beside the time (`beside`). `spoke`: those it only speaks of ("LUNCH WITH RU 1130").
   `lent`: its time is the wave's, on a line that also names it ("IN TIME 0900, RU ACM 1000"): a line of its own wins over it.
   `slip`: no time read, though one was typed (D4479): every `malformed` one, and those whose note waits ("RU IN TIME 7PM"). */
export interface ReportingLine {
  index:number; text:string; clock:number|null; activities:Activity[];
  targets:string[]; immediate:boolean; malformed:boolean; slip:boolean;
  time:Span|null; names:Span[]; says:boolean; event:boolean; rallyAfter:boolean; remark:boolean; aside:boolean; lent:boolean; whose:string[]; spoke:string[];
}
/* W19 (5 Oct 26): a clock ATTEMPTED in a spelling the reader does not take. "09:00VL IN TIME" too since D4319 (22 Dec 26), as
   "0900VL IN TIME" always was: it was lost with no note, and a line typed under it would have given VL its time (D4318) */
const ATTEMPTS=[new RegExp(LEAD+'(?:\\d{1,2}:\\d{2}|\\d{3,4})(?:\\s*[HL])?'+TAIL,'i'),
  new RegExp(LEAD+'(?:\\d{1,2}[.H]\\d{2}'+TAIL+'|(?:\\d{3,4}|\\d{1,2}:\\d{2})(?=[A-Z])(?![HL](?![A-Za-z0-9])))','i'),new RegExp(SLIP,'i')];
/* A TIME HALF TYPED (owner D4405, 23 Dec 26: "M2 with red note"): one or two figures and a colon with one figure or none
   after it ("10:0", "09:"), an H or L after it or not. In a line that says IN TIME and has no time the app can read it is a
   try at one: the line gets the note and never joins its neighbour's. IN TIME may stand straight against it on either side
   (D4317, D4319). A colon with nothing after it is as often a label ("WAVE 2: VL IN TIME"
   over "0900", which VL then lost), so that one counts only where a time would stand: it opens the line, stands straight
   after IN TIME, or ends the line. */
const FIG='\\d{1,2}:\\d(?!\\d)', BARE='\\d{1,2}:(?:\\s*[HL])?';
export const halfTyped=new RegExp([LEAD+FIG,'^\\s*'+BARE+TAIL,'(?:^|[^A-Za-z0-9])IN[\\s-]*TIME\\s*'+BARE+TAIL,LEAD+BARE+'\\s*$'].join('|'),'i');
const saysInTime=/(?:^|[^A-Za-z0-9]|\d:\d?\s*[HL]?)IN[\s-]*TIME(?![A-Za-z])/i;
/* …AND A BARE HOUR (owner D4409, 23 Dec 26): one or two figures that stand straight after IN TIME and end the line ("RU IN
   TIME 10"), the same slip with no colon typed; "IN TIME 2 SHIPS" is none. Typed on the row under the words it is one too.
   Marks after it are no words ("10,", "10 -"). "RU IN TIME 10 WX" and "10-12" are none of these, so their note waits (D4457). */
const HOUR='\\d{1,2}(?:\\s*[HL])?[^A-Za-z0-9]*$', SAID='(?:^|[^A-Za-z0-9])IN[\\s-]*TIME\\s*';
export const bareHour=new RegExp(SAID+HOUR,'i'), hourRow=new RegExp('^\\s*'+HOUR,'i'), endsInTime=new RegExp(SAID+'$','i');
/* every clock and every try at one, taken out to see whether a line has words of its own: the h of "8h00" is none */
export const TRIED=[new RegExp(SLIP,'gi'),CLOCK,...ATTEMPTS.map(re=>new RegExp(re.source,'gi')),new RegExp(LEAD+'(?:'+FIG+'|'+BARE+TAIL+')(?:\\s*[HL](?![A-Za-z0-9]))?','gi'),new RegExp('^(\\s*)'+HOUR,'i')];
const immediateWord=/(?:^|[^A-Za-z0-9])RALLY[ \t]+AFTER[ \t]+IN(?:[ \t-]+TIME|TIME)?(?:[^A-Za-z0-9]|$)/i;


/* ==== THE ONE READER OF AN IN-TIME LINE ([INTIME-ONE-RULE], 24 Dec 26; D4444, D4445, D4456 to D4464) ====
   Crew rest, OIL, the bold, the sort, the header, the notes, the cut and the join all ask it, so none can name another time.
   EVERY TIME HAS ITS OWN WORDS. The line is shared out among its times, each word to the time just before it or just after it,
   and a time is read by its own words alone: BRIEF, STEP or T/O make it nobody's, a formation's name makes it that formation's,
   and with no name it is for whoever the line spoke of last, or for the whole wave. Five steps, each asking only the one before:
     WORDS   the line as a row of marks: times, names, IN TIME, BRIEF and the like, other words, stops.
     SHARE   which words are whose: every way to divide them is weighed by one table of faults, and the lightest wins.
     MEAN    what each time then is: an in-time, a brief's, or one that no longer holds; and whose.
     GATHER  one reading for each formation, or group, the line gives a time to (D4444), its time chosen by D4445.
     CHOOSE  the safe side: what is too weak to put a man in later than a plainer time of the same line.
   The callsigns are a required argument, for whose a time is hangs on them. The design, with what breaks when each rule is taken
   out: docs/superpowers/briefs/2026-12-24-intime-design-opus.md; the plan's sections 15 and 16 win over it. */

/* ---- 1. WORDS ---- */
type Kind='time'|'name'|'in'|'report'|'event'|'word'|'small'|'plus'|'stop';
interface Tok extends Span {
  k:Kind;
  min:number|null; runs:Span[]; mins:(number|null)[];   // a time: its minutes (null: tried, not read) and all the times of its stretch
  colon:boolean; old:boolean; even:boolean;             // a time: a colon after it ("0900H: VL"); it no longer holds (WAS); one for each name or word beside it
  cs:string; gid:number; how:'own'|'guest'|'out'|'rest'; // a name: its group ("VL/RU"), and how the line speaks of it
  but:string[];                                         // ALL BUT RU: everyone, and who is left out
  kinds:Kind[];                                         // IN TIME/BRIEF: the words that share one place
  half:boolean;                                         // a dash or a slash standing by itself: less of a stop than a comma
  idle:boolean|'maybe';                                 // a brief, a step or a take-off that is only talked of, and has no time
  job:boolean;                                          // a formation's name with only a job, and that job's words (`jobs`)
}
/* a formation's own name: not OTHERS, nor one only spoken of or left out */
const isOwn=(x?:Tok):x is Tok=>x?.k==='name'&&x.how==='own'&&!!x.cs;
const SAYS=/(^|[^A-Za-z0-9]|\d(?:[HL]|\s?HRS?)?)IN[\s-]*TIME(?![A-Za-z])/gi,
  RALLY_AFTER=/(^|[^A-Za-z0-9])RALLY\s+AFTER\s+IN(?:[\s-]*TIME)?(?![A-Za-z])/gi, RALLY_AFTER_ONE=new RegExp(RALLY_AFTER.source,'i'),
  REPORT=/(^|[^A-Za-z0-9])(?:REPORT(?:S|ED|ING)?|SHOW(?:TIME)?|RALLY)(?![A-Za-z0-9])/gi, IN=/(^|[^A-Za-z0-9])IN(?![A-Za-z0-9])/gi, BY=/(?:[^A-Za-z0-9]|\b(?:AT|BY|NLT|NO LATER THAN)\b)*/iy,
  /* a BRIEFING ROOM, or a BRIEF ROOM with no number after it, is a place, and BRIEF PREP is work: none is a brief ("0900 BRIEF ROOM 1" is one, in room 1) */
  EVENT=/(^|[^A-Za-z0-9])(?:(?:(?:MASS|MET|JOINT)\s+)?BRIEF(?:S|ING)?|STEP|T\/O|TAKE[\s-]?OFF)(?![A-Za-z0-9])(?!\s+(?:PREP|SET[\s-]?UP)(?![A-Za-z]))/gi,
  ROOM=/^(?:BRIEFING\s+ROOM|BRIEF\s+ROOM(?!\s*\d{1,2}(?![\d:])))(?![A-Za-z])/i, BESIDE=/(?:^|[^A-Za-z0-9])(?:BRIEF(?:S|ING)?|STEP|T\/O|TAKE[\s-]?OFF)(?:\s+AT|\s*:)?\s*$/i;
/* a wave's label, a count of ships or jets: no time and no name */
const LABELS=/(^|[^A-Za-z0-9])(?:(?:FIRST|SECOND|THIRD|FOURTH|FIFTH|NIGHT|DAY|\d(?:ST|ND|RD|TH))\s+WAVE|W(?:AVE)?\s*\d{1,2}(?=\s*(?::|\s|$|[^A-Za-z0-9]))|\d{1,2}\s*-?\s*SHIPS?|\d{1,2}\s?X(?=\s))(?![A-Za-z0-9])/gi;
const SMALL=/^(?:AT|IS|ARE|BY|NLT|FOR|TO|BE|AND|N|THEN|BUT|OF|THE|ON|ALL|BOTH|EVERYONE|FMNS?|FLT|CREWS?|ONLY|TIMES?|NO|LATER|THAN|LATEST|EARLIEST|NOW|EXCEPT|LESS|H|L|HRS?|LOCAL|PLS|TB[CDA])$/i;
/* words that say the brief is not what the time is for: "0900 VL TO SET UP MASS BRIEF", "REPORT AT 0900 FOR BRIEF" */
const ABOUT=/^(?:TO|FOR|SET|SETUP|PREP|PREPARE|DUE|AS|NO|BEFORE|PRIOR|AFTER|IN|AT)$/i;
/* a name after one of these is only spoken of, and starts no words of its own ("MEET RU 1130", "SIM WITH RU") */
const GUEST=/(?:(?:^|[^A-Za-z0-9])(?:MEET(?:ING)?|JOIN(?:ING)?|WITH|AFTER|BEFORE|VS|VERSUS|FROM|TO|AS|BY|SUPPORT(?:ING)?|ESCORT(?:ING)?)|W\/)[\s:("'*@]*$/i,
  /* …but told to brief, step or take off with a formation, the line is still that one's (D504; the note asks for the others) */
  JOINS=/(?:^|[^A-Za-z0-9])(?:BRIEF(?:S|ING)?|STEP|T\/O|TAKE[\s-]?OFF)\s+WITH[^A-Za-z0-9]*$/i,
  EXCEPT='(?:EXCEPT(?:ING|IONS?(?:[ ]+OF)?)?|EXCL(?:UDING)?|LESS|MINUS|BAR|NOT)', OUT=new RegExp('(?:^|[^A-Za-z0-9])'+EXCEPT+'[^A-Za-z0-9]*(?:FOR\\s*)?$','i'),
  REST=/(^|[^A-Za-z0-9])(?:(?:ALL|THE)\s+)*(?:OTHERS?|REST|REMAINDER|REMAINING)(?![A-Za-z0-9])/gi, CREW=/CREW\s*$/i,
  ALLBUT=new RegExp('(?:^|[^A-Za-z0-9])((?:ALL|EVERYONE|EVERYBODY)\\s+(?:(?:FMNS?|FORMATIONS?|CREWS?)\\s+)?(?:BUT|'+EXCEPT+')\\s+(?:FOR\\s+)?)$','i');
/* words that say everyone: the whole wave's time, whoever the line spoke of last */
const EVERY=/^(?:ALL|EVERYONE|EVERYBODY|BOTH|WAVE|CREWS|ELSE)$/i, USUAL=/^(?:WX|NOTAMS?)$/i;   // and what any in-time line may say (D4464)
const IDLE=/^\s*(?:AS|DELAYED|LATE|SLIPPED|CHANGED|UNCHANGED|MOVED|CNX|CANCELLED)(?![A-Za-z])/i, NONE=/(?:^|[^A-Za-z0-9])NO\s*$/i;
const MOVED='(?:DELAYED|LATER?|MOVED|CHANGED|PUSHED|SLIPPED|REVISED|SHIFTED|AMENDED)';
/* a time that no longer holds, or only ends something: not the new one of "RU DELAYED TILL 1000" */
const OLD=new RegExp('(?:^|[^A-Za-z0-9])(?:WAS|NOT|INSTEAD\\s+OF|(?:CHANGED|MOVED|SHIFTED|DELAYED|AMENDED)\\s+FROM|(?<!'+MOVED+'\\s+)(?:UNTIL|TILL))\\s*$','i');
/* A TIME SURELY ANOTHER EVENT'S, by the noun straight at it: "RU SIM 1020", "SIM 1020 FOR RU", "RU SIM MOVED TO 1020", but not "RU AFTER SIM 1000".
   A shortcut that spares a plain line the note; nothing hangs on it. A formation's own line with a noun that is not here keeps its own
   time (D500), and the note tells of the wave's earlier one (`aside`). WX and NOTAMS are none: any in-time line says them (D4464) */
const NOUN='(?:SIMS?|OFT|AMT|GYM|BREAKFAST|LUNCH|DINNER|SUPPER|MEDICAL|DENTAL|LECTURE|ACADEMICS|DEBRIEF|TAXI|LANDING|DOORS)',
  NOUN_BEFORE=new RegExp('(?<!(?:^|[^A-Za-z0-9])(?:FROM|AFTER|BEFORE|POST|NO)\\s+)(?<![A-Za-z0-9])'+NOUN+'(?:\\s+(?:AT|IS|FOR|FROM|NOW|TO|TILL|UNTIL|'+MOVED+'))*[^A-Za-z0-9]*$','i'),
  NOUN_AFTER=new RegExp('^(?:\\s*(?:HRS?|[HL])(?![A-Za-z]))?[^A-Za-z0-9]*'+NOUN+'(?![A-Za-z0-9])','i');
/* …and words that say plainly that the in-time itself has changed, or how he comes, from the name to the time: his own time, and no note is needed
   ("RU DELAYED TO 1000", "RU ARRIVE 1000", "RU AFTER SIM 1000") */
const COMES=new RegExp('^[^A-Za-z0-9]*(?:(?:IS|ARE|TO|WILL|NOW|BE|HAS|BEEN)\\s+)*(?:(?:'+MOVED+'|ARRIVES?|ARRIVING|COMES?|COMING)(?:\\s+(?:IN|NOW|TO|AT|BY|TILL|UNTIL))*|(?:BACK\\s+)?(?:FROM|AFTER)(?:\\s+(?!FOR(?![A-Za-z]))[A-Z0-9/-]+){0,2})[^A-Za-z0-9]*$','i');
/* a formation given work to do, by the words straight after its name ("VL TO DO WX", "RU BRING NVG"): not one told to be in, or to report */
const JOB=/^(?:[\s:()]|\b(?:WILL|PLS|PLEASE)\b)*(?:TO\s+(?!(?:BE|COME|ARRIVE|REPORT|SHOW|RALLY|IN|BRIEF|STEP)(?![A-Za-z]))[A-Z]|(?:DO(?:ES|ING)?|BRING|COLLECT|DRAW|CARRY|CHECK|PREP(?:ARE)?|SET[\s-]?UP|PRINT|GET|TAKE|HELP|COVER)(?![A-Za-z0-9]))/i;
const STOPS=/[,.;/+\u2013\u2014-]/, TIGHT=/^\/$/, PAIRED=/^\s*(?:[/&]|AND|N)\s*$/i, PLUS=/^\s*(?:\+|PLUS)\s*$/i, RANGE=/^\s*(?:[-\u2013\u2014]|TO|OR|UNTIL|TILL)\s*$/i, SIDE=/^(?:[^A-Za-z0-9]|\b(?:AND|N|PLUS)\b)*$/i, SHIPS=/(?<![A-Za-z0-9])\d{1,2}\s*-?\s*SHIPS?(?![A-Za-z0-9])|\(\s*\d{1,2}\s*\)/gi, BLANK=/^\s+$/, FLIGHT=/^\s*\d(?=\s*(?:&|\/|(?:AND|N)\s))/i;   // "VL 1 AND RU 1 0830"
const OPENS=/^[^A-Za-z0-9]*(?:W(?:AVE)?\s*(?:\d{1,2}\s*[:\s]\s*)?)?(?:\d+:\s*)?$/i;
const upTo=(re:RegExp,s:string,i:number)=>{re.lastIndex=i;const m=re.exec(s);return m&&m[0]?i+m[0].length:-1};
/* a time later in the day than another: less than 12 hours on by the clock. Two times are only ever compared by it, never as numbers: of 22:00
   and 00:15 before a take-off at 01:30 the first is 22:00 */
const later=(a:number|null,b:number|null,orSame=false)=>{if(a==null||b==null)return false;const d=((a-b)%1440+1440)%1440;return orSame?d<720:d>0&&d<720;};
const sooner=(a:number,b:number)=>later(a,b)?b:a;
/* A TRY: something standing where a time would, that is no time (D4445). Looked for only where one would stand. A date is none,
   nor a count ("2 SHIPS"). LATE is only straight after IN TIME, a brief or a formation's name: a stand-in, a bare colon, a bare
   figure that ends the line or has a mark after it, and TWO figures whatever follows. */
const END='(?![A-Za-z0-9]|:\\d)', TB=/TB[CDA](?![A-Za-z0-9])/iy;
const DATE=/(?:\d{1,2}\/\d{1,2}(?:\/\d{2,4})?(?![\d:])|\d{1,2}[.-]\d{1,2}[.-]\d{2,4}(?!\d)|\d{1,2}(?:ST|ND|RD|TH)?\s*(?:JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUNE?|JULY?|AUG(?:UST)?|SEPT?(?:EMBER)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?)(?![A-Za-z]))/iy;
const SHAPES=['\\d{1,2}(?:[.;,-]\\d{2}|[.,](?:\\d{3,4}|\\d{1,2}:\\d{2}))(?!\\d)(?:\\s?[AP]M|[HLZ])?'+END,'\\d{1,2} \\d{2}(?:\\s?[HL])?'+END,'\\d{1,2}:\\d(?!\\d)','\\d{1,2}:\\d{3,}','\\d{1,2}:\\d{2}[A-Z]+','\\d{3,4}[A-Z]+','\\d{5,}[A-Z]*',
  '(?=[\\dO:]*\\d)(?=[\\d:]*O)[\\dO]{1,2}:?[\\dO]{2}[HL]?'+END,'\\d{1,2}\\s?[AP]M'+END,'\\d{1,2}\\s?[HL]'+END,'\\d{1,2}H\\d{2}'].map(x=>new RegExp(x,'iy'));
const FIGURES=/[\d:]+(?:\s?[HL](?![A-Za-z0-9]))?/iy, TWO_FIGURES=/\d{2}(?![\dA-Za-z:])/iy;
const LATE=[TB,/\d{1,2}:(?!\d)/iy,/\d{1,2}(?=\s*(?:HRS?\s*)?(?:$|[^A-Za-z0-9\s:](?![A-Za-z])))/iy,TWO_FIGURES,/\d{3,4}(?![\dA-Za-z:])/iy];
const tryAt=(s:string,i:number,late:boolean)=>{
  if(upTo(DATE,s,i)>0)return -1;
  for(const re of late?[...SHAPES,...LATE]:SHAPES){const e=upTo(re,s,i);if(e>0)return e;}
  return -1;
};
/* the line as it is being marked: what is found first keeps its letters, and nothing later takes them */
interface Marking { s:string; css:readonly string[]; names:Name[]; out:Tok[]; taken:Uint8Array }
const free=({taken}:Marking,x:Span)=>{for(let i=x.at;i<x.end;i++)if(taken[i])return false;return x.end>x.at;};
const put=(m:Marking,k:Kind,at:number,end:number,x:Partial<Tok>={})=>{
  const t:Tok={k,at,end,min:null,runs:[],mins:[],colon:false,old:false,even:false,cs:'',gid:0,how:'own',but:[],kinds:[k],half:false,idle:false,job:false,...x};
  m.taken.fill(1,at,end); m.out.push(t); return t;
};
const putAll=(m:Marking,k:Kind,xs:Span[])=>{for(const x of xs)if(free(m,x))put(m,k,x.at,x.end);};
function words(s:string,css:readonly string[]):Tok[]{
  const names=namesIn(s,css,lineClocks(s)), m:Marking={s,css,names,out:[],taken:new Uint8Array(s.length+1)};
  markNames(m); markTimes(m);
  putAll(m,'event',found(EVENT,s).filter(x=>!ROOM.test(s.slice(x.at))));
  putAll(m,'report',found(REPORT,s));
  /* IN is a word of reporting only against a time ("IN BY 0900", "0900 IN"), or in a list with BRIEF ("IN/BRIEF/STEP") */
  putAll(m,'report',found(IN,s).filter(x=>{
    const to=Math.max(x.end,upTo(BY,s,x.end));
    return m.out.some(t=>t.k==='time'?t.at===to||(t.end<=x.at&&/^[^A-Za-z0-9]*$/.test(s.slice(t.end,x.at))):t.k==='event'&&PAIRED.test(s.slice(x.end,t.at)));
  }));
  /* dates and labels are passed over */
  for(let i=0;i<s.length;i++)if(/\d/.test(s[i]!)&&!(i&&/[A-Za-z0-9]/.test(s[i-1]!))){const e=upTo(DATE,s,i);if(e>0&&free(m,{at:i,end:e})){put(m,'small',i,e);i=e;}}
  putAll(m,'small',found(LABELS,s));
  markTries(m); markRest(m);
  return jobs(whereNotWhen(pairs(idle(grouped(m),s),s),s),s);
}
/* IN after a time, with a word straight after it, says where and not when: "RU FROM 1100 IN SIM" */
function whereNotWhen(row:Tok[],s:string):Tok[]{
  row.forEach((t,i)=>{
    const nx=row[i+1]; if(t.k!=='report'||t.kinds.length>1||!/^IN$/i.test(s.slice(t.at,t.end))||row[i-1]?.k!=='time'||nx?.k!=='word')return;
    if(!USUAL.test(s.slice(nx.at,nx.end))&&BLANK.test(s.slice(t.end,nx.at)))t.k='small';
  });
  return row;
}
/* A NAME WITH ONLY A JOB (D4473; the plan's section 19). The line is parted at its stops. A part with a formation's name and other words,
   and no time, no IN TIME, no REPORT and no brief, gives that formation something to do: "VL TO DO WX", "RU LINEUP CARDS", in any words.
   It wants no time: left without one it is no fault of a reading (`shareOne`), and where the line gives the wave a time it takes no other
   formation's (`gather`). But a time alone in the next part is that name's own: "RU LATE, 1000". */
function jobs(row:Tok[],s:string):Tok[]{
  const parts:Tok[][]=[[]]; row.forEach((t,i)=>{if(t.k==='stop'&&tiesJob(row,s,i))return;if(t.k==='stop')parts.push([]);else{if(jobBegins(row,s,i))parts.push([]);parts.at(-1)!.push(t);}});
  const says=(p:Tok[])=>p.some(x=>x.k==='time'||x.k==='in'||x.k==='report'||x.k==='event'), timeAlone=(p?:Tok[])=>!!p&&p.some(x=>x.k==='time')&&p.every(x=>x.k==='time'||x.k==='small');
  const job=parts.map((p,i)=>p.some(isOwn)&&p.some(x=>x.k==='word')&&!says(p)&&!timeAlone(parts[i-1])&&!timeAlone(parts[i+1]));
  /* "WX BY VL" is VL's job as "VL WX" is */
  for(const p of parts)if(!says(p)&&!p.some(isOwn)&&p.some(x=>x.k==='word'))for(const x of p)if(x.k==='name'&&x.how==='guest'&&/(?:^|[^A-Za-z0-9])BY\s+$/i.test(s.slice(0,x.at)))x.job=true;
  /* "IN TIME 0900 VL BFM, RU ACM": one time, said as the wave's, then each formation with words of its own, past stops. They are one list, all in then, and no job */
  const first=parts[0]!, it=first.find(x=>x.k==='time'), lead=first.filter(x=>x.k==='name').at(-1);
  if(it&&it.min!=null&&row.filter(x=>x.k==='time'||x.k==='event').length===1&&isOwn(lead)&&first.every(x=>x.k!=='name'||x.at>it.at)&&(saidWaves(s,it.at)||first.some(x=>x.k==='in'&&x.at>it.at&&x.at<lead.at))&&ownWords(s,row,row.indexOf(lead)))
    for(let i=1;i<parts.length&&job[i]&&parts[i]!.find(x=>x.k!=='small')?.k==='name';i++){job[i]=false;for(const x of parts[i]!)if(isOwn(x))x.gid=lead.gid;}
  if(!job.some(Boolean))return row;
  const wave=givesWave(row,parts), timed=new Set(parts.filter(says).flat()); let gid=Math.max(...row.map(t=>t.gid));
  parts.forEach((p,i)=>{
    if(!job[i])return; const names=p.filter(isOwn), beside=i>0&&job[i-1]?parts[i-1]!.find(isOwn)?.gid??0:0;
    for(const x of p)if(x.k==='word'||isOwn(x))x.job=true;
    /* jobs side by side are one group ("VL WX, RU NOTAMS, IN TIME 0900" is both's); one in a list with a name that has a time leaves it
       where the wave has a time too ("0900 ALL. 1100 TG. RU TO DO WX") */
    if(beside)names.forEach(x=>{x.gid=beside;});
    else if(wave&&names.some(x=>row.some(y=>y.k==='name'&&y.gid===x.gid&&timed.has(y)))){gid++;names.forEach(x=>{x.gid=gid;});}
  });
  return row;
}
/* a dash between a formation's name and words that are all of their part of the line, or a bracket round either straight at the other, ties the two: "VL - WX", "WX - VL", "VL
   (WX), RU 1000", not "VL TO DO WX - RU 1000" */
function tiesJob(row:readonly Tok[],s:string,i:number):boolean{
  const only=(xs:readonly Tok[])=>{const z=xs.findIndex(x=>x.k==='stop'||x.k==='plus');return xs.slice(0,z<0?xs.length:z).every(x=>x.k==='word'||x.k==='small');};
  const t=row[i]!, p=row[i-1], n=row[i+1]; if(!(isOwn(p)&&n?.k==='word'&&only(row.slice(i+1)))&&!(p?.k==='word'&&isOwn(n)&&only(row.slice(0,i).reverse())))return false;
  if(t.half)return true; const j=row.findIndex((x,k)=>k>i&&bracket(s,x)), z=row[j+1]; return /[([]/.test(s.charAt(t.at))&&j>0&&(!z||z.k==='stop'||z.k==='plus');
}
/* where a stop is left out: work told straight after a time that has its own formation straight before it, at the head of its part, is the
   next name's job: "IN TIME 0900, RU 1000 VL TO DO WX". With no stop before RU either, the 10:00 may be VL's, and the note says so (`beside`) */
function jobBegins(row:readonly Tok[],s:string,i:number):boolean{
  const n=row[i], t=row[i-1], own=row[i-2]; if(!isOwn(n)||t?.k!=='time'||t.min==null||!isOwn(own)||own.gid===n.gid)return false;
  let last=i; while(row[last+1]?.k==='name'&&row[last+1]!.gid===n.gid)last++;
  const head=row[row.findIndex(x=>x.gid===own.gid)-1]; return (!head||head.k==='stop')&&JOB.test(s.slice(row[last]!.end));
}
/* the line has a time for the wave: one in a part that names no formation, or with none beside it, only small words and IN TIME between
   ("0900H: IN TIME / 1000 RU / VL TO DO WX") */
function givesWave(row:readonly Tok[],parts:readonly Tok[][]):boolean{
  const pass=(x:Tok)=>x.k==='small'||x.k==='in'||x.k==='report'||x.k==='plus', held=(xs:readonly Tok[])=>{const x=xs.find(y=>!pass(y));return x?.k==='event'||isOwn(x);};
  return parts.some(p=>p.some(x=>x.k==='time'&&x.min!=null)&&!p.some(x=>x.k==='event'||isOwn(x)))
    ||row.some((t,i)=>t.k==='time'&&t.min!=null&&!held(row.slice(0,i).reverse())&&!held(row.slice(i+1)));
}
/* the line names this formation, and only to give it a job */
const onlyJob=(row:readonly Tok[],c:string)=>{const all=row.filter(x=>x.k==='name'&&x.cs===c.toUpperCase()), own=all.filter(isOwn), its=own.length?own:all;return its.length>0&&its.every(x=>x.job);};
/* the formations' names and how the line speaks of each, IN TIME, OTHERS, and figures typed against a name */
function markNames(m:Marking){
  const {s,css,names}=m, afters=found(RALLY_AFTER,s);
  /* IN TIME, but not the one inside RALLY AFTER IN TIME, nor inside a longer callsign */
  const says=found(SAYS,s).filter(n=>!afters.some(r=>n.at>=r.at&&n.at<r.end)&&!names.some(x=>x.at<n.end&&x.end>n.at&&x.end-x.at>n.end-n.at));
  allBut(m);
  for(const n of names){
    if(says.some(i=>n.at<i.end&&n.end>i.at)||!free(m,n))continue;
    const pre=s.slice(0,n.at); put(m,'name',n.at,n.end,{cs:n.cs,how:OUT.test(pre)?'out':GUEST.test(pre)?'guest':'own'});
  }
  says.forEach(x=>put(m,'in',x.at,x.end)); putAll(m,'word',afters);
  for(const x of found(REST,s))if(free(m,x)&&!CREW.test(s.slice(0,x.at)))put(m,'name',x.at,x.end,{how:'rest'});
  /* figures typed against a name are a try, told and never read: "VL0900" */
  if(!css.length)return;
  const glued=new RegExp('(^|[^A-Za-z0-9])(?:'+[...css].sort((a,b)=>b.length-a.length).map(esc).join('|')+')(?=(?:\\d{1,2}:\\d{2}|\\d{3,4})(?:\\s?[HL])?(?![A-Za-z0-9]|:[0-9]))','gi');
  for(const x of found(glued,s))if(free(m,x)){
    const end=upTo(FIGURES,s,x.end);
    put(m,'name',x.at,x.end,{cs:x.word}); put(m,'time',x.end,end,{runs:[{at:x.end,end}],mins:[null]});
  }
  /* …and so are figures with a name typed against their end: "VL IN TIME 0900RU 1000", "0900VL 1000 RU". The name keeps its own meaning */
  const against=new RegExp('(^|[^A-Za-z0-9:.])((?:\\d{1,2}:\\d{2}|\\d{3,4})[HL]?)('+[...css].sort((a,b)=>b.length-a.length).map(esc).join('|')+')(?![A-Za-z0-9])','gi');
  for(const x of [...s.matchAll(against)]){
    const at=x.index!+x[1]!.length, mid=at+x[2]!.length, end=mid+x[3]!.length; if(!free(m,{at,end}))continue;
    put(m,'time',at,mid,{runs:[{at,end:mid}],mins:[null]}); put(m,'name',mid,end,{cs:x[3]!.toUpperCase()});
  }
}
/* "ALL BUT RU IN TIME 0930", "0930 ALL EXCEPT RU": everyone, with RU left out, is one mark, as OTHERS is. But where a time stands
   before ALL and another straight after the name, that one is RU's own ("0900 FOR ALL EXCEPT RU 1000"), if it has had none. */
function allBut(m:Marking){
  const {s,css,names}=m, clocks=clocksIn(s,css).filter(c=>c.min!=null), small=(a:number,b:number)=>a<=b&&/^(?:[^A-Za-z0-9,;.]|\b(?:IN[\s-]*TIME|IN|FOR|IS|AT|BY|NLT|WHO|REPORTS?|SHOW)\b)*$/i.test(s.slice(a,b));
  names.forEach((n,i)=>{
    const lead=ALLBUT.exec(s.slice(0,n.at)); if(!lead)return;
    let j=i; while(names[j+1]&&SIDE.test(s.slice(names[j]!.end,names[j+1]!.at)))j++;
    const at=n.at-lead[1]!.length, end=names[j]!.end;
    if(clocks.some(c=>small(c.end,at))&&clocks.some(c=>small(end,c.at)&&!names.some(x=>x.at>=c.end&&small(c.end,x.at)))&&!names.slice(0,i).some(x=>x.cs===n.cs))return;
    put(m,'name',at,end,{how:'rest',but:names.slice(i,j+1).map(x=>x.cs)});
  });
}
/* the word straight before a time says it is the wave's own (looked for in the few characters there, for a pasted page) */
const SAID_WAVES=/[^A-Za-z0-9](?:IN(?:[\s-]*TIME)?|REPORT|SHOW|ALL)(?:[^A-Za-z0-9]|\b(?:AT|BY|NLT|IS)\b)*$/i, saidWaves=(s:string,at:number)=>SAID_WAVES.test((' '+s).slice(Math.max(0,at-24),at+1));
/* the times, each with the rest of its stretch ("0900-0930", "0900/1020") */
function markTimes(m:Marking){
  const {s,css,out}=m, times=clocksIn(s,css).filter(c=>c.min!=null&&free(m,c)), runs=bareRuns(m,times);
  for(let i=0;i<times.length;i++){
    const x=times[i]!, t=put(m,'time',x.at,x.end,{min:x.min,mins:[x.min],runs:[x],old:OLD.test(s.slice(0,x.at))});
    for(;times[i+1];i++){
      const nx=times[i+1]!, gap=s.slice(t.end,nx.at), between=/^\s*(?:AND|&)\s*$/i.test(gap)&&/BETWEEN\s*$/i.test(s.slice(0,x.at));
      /* "VL 0900 - 1000 RU" is no stretch: the second is the next formation's. Nor is "IN TIME 0900 - 1000 RU", the first being the wave's own */
      const wave=saidWaves(s,x.at);
      const theirs=/^\s*(?:ALL|EVERYONE)(?![A-Za-z])/i.test(s.slice(nx.end))||out.some(n=>n.k==='name'&&n.at>=nx.end&&/^(?:[^A-Za-z0-9]|\bFOR\b)*$/i.test(s.slice(nx.end,n.at))&&(wave||out.some(b=>b.k==='name'&&b.end<=t.at&&b.cs!==n.cs)));
      const range=RANGE.test(gap)&&!t.old&&!(theirs&&/\s(?:[-\u2013\u2014]|OR)\s/i.test(gap))&&later(nx.min,t.min);
      if(!range&&!TIGHT.test(gap)&&!between&&!runs.has(nx))break;
      m.taken.fill(1,t.end,nx.end); t.end=nx.end; t.runs.push(nx); t.mins.push(nx.min); if(TIGHT.test(gap))t.even=true;
    }
  }
}
/* "0900 1020 1155 1240 VL": times with nothing between them, each later than the last, and then a name, are that formation's day
   written out, so they are one stretch and its first counts (D4445). Not in a line that writes its names first, where one stands
   before them ("VL 0900 1000 RU"), nor after a brief's word still without a time ("BRIEF 1020 1155 VL"), nor where the name starts
   words of its own ("0900 1020 VL BRIEF"), nor of two times where the first is said as the wave's ("IN TIME 0900 1000 RU"). Given back: each time that goes with the one before it. */
function bareRuns({s,out}:Marking,times:LineClock[]){
  const held=new Set<LineClock>(), events=found(EVENT,s), names=out.filter(n=>n.k==='name');
  const namesFirst=!!times[0]&&names.some(n=>n.end<=times[0]!.at), within=(xs:Span[],a:number,b:number)=>xs.some(x=>x.at>=a&&x.end<=b);
  /* a brief's word with a time after it that no other such word follows: "VL T/O 1240" */
  const hasOwn=(e:Span)=>times.some(t=>t.at>=e.end&&SIDE.test(s.slice(e.end,t.at))&&!events.some(x=>x.at>=t.end&&SIDE.test(s.slice(t.end,x.at))));
  for(let i=0;i<times.length;i++){
    let j=i; while(times[j+1]&&BLANK.test(s.slice(times[j]!.end,times[j+1]!.at))&&later(times[j+1]!.min,times[j]!.min))j++;
    if(j===i+1&&saidWaves(s,times[i]!.at))j=i;
    const n=j>i?names.find(x=>x.at>=times[j]!.end&&/^(?:[^A-Za-z0-9,;.]|\bFOR\b)*$/i.test(s.slice(times[j]!.end,x.at))):undefined;
    let k=i; while(k&&[RANGE,TIGHT].some(re=>re.test(s.slice(times[k-1]!.end,times[k]!.at))))k--;   // the stretch the run goes on from: "BRIEF 1020-1050 1100 TG"
    const from=times[k-1]?.end??0, at=times[k]!.at;
    if(n&&!(namesFirst&&within(names,from,at))&&!within(events,from,at)&&!events.some(e=>e.at>=n.end&&SIDE.test(s.slice(n.end,e.at))&&!hasOwn(e)))times.slice(i+1,j+1).forEach(t=>held.add(t));
    i=j;
  }
  return held;
}
/* tries: where the line opens, and straight after or before a word that would have a time */
function markTries(m:Marking){
  const {s,out,taken}=m, marks=(a:number,b:number)=>a<=b&&/^(?:[^A-Za-z0-9]|\b(?:AT|IS|FOR|BY|NLT)\b)*$/i.test(s.slice(a,b));
  const first=out.filter(t=>t.k==='time').sort((a,b)=>a.at-b.at)[0], opened=!!first&&OPENS.test(s.slice(0,first.at));
  for(let i=0;i<s.length;i++){
    if(taken[i]||!/[\dOT]/i.test(s[i]!)||(i&&/[A-Za-z0-9]/.test(s[i-1]!)&&!taken[i-1]))continue;
    const before=out.some(t=>(t.k==='name'||t.k==='in'||t.k==='report'||t.k==='event')&&t.end<=i&&marks(t.end,i));
    let e=tryAt(s,i,before);
    if(e<0&&opened&&upTo(DATE,s,i)<0)e=upTo(TWO_FIGURES,s,i);   // "0900 VL IN TIME 10 RU IN TIME"
    if(e<0||!free(m,{at:i,end:e}))continue;
    /* "VL (4) 0900": figures in brackets straight after a name count its jets */
    if(/^\d{1,2}(?:\s*-\s*\d{1,2})?\s*\)/.test(s.slice(i))&&out.some(t=>t.k==='name'&&t.end<=i&&/^\s*\(\s*$/.test(s.slice(t.end,i))))continue;
    const next=out.some(t=>(t.k==='name'||t.k==='in'||t.k==='event')&&t.at>=e&&/^[^A-Za-z0-9]*$/.test(s.slice(e,t.at)));
    if(!before&&!next&&!OPENS.test(s.slice(0,i)))continue;
    /* TBC is no time, and a figure with a colon is a label ("IN TIME 1: 09:00"): a time straight after either is the line's */
    if((upTo(TB,s,i)===e||/^\d+:$/.test(s.slice(i,e)))&&out.some(t=>t.k==='time'&&t.at>=e&&marks(e,t.at)))continue;
    put(m,'time',i,e,{runs:[{at:i,end:e}],mins:[null]}); i=e-1;
  }
}
/* what is left: other words, and the stops between them. A stop is a comma, a bracket, a full stop, a slash or a dash by itself,
   but for brackets round one name */
function markRest(m:Marking){
  const {s,names,taken,out}=m, spans=(re:RegExp)=>[...s.matchAll(re)].map(x=>({at:x.index!,end:x.index!+x[0].length,text:x[0]}));
  for(const n of names){const a=/\(\s*$/.exec(s.slice(0,n.at)), b=/^\s*\)/.exec(s.slice(n.end));if(a&&b){taken[a.index]=1;taken[n.end+b[0].length-1]=1;}}
  putAll(m,'plus',spans(/\bPLUS\b/gi));
  putAll(m,'stop',spans(/\b(?:BUT|EXCEPT|THEN|WHILE|WHEREAS)\b/gi));
  for(const x of spans(/[A-Za-z0-9][A-Za-z0-9']*/g))if(free(m,x))put(m,SMALL.test(x.text)||EVERY.test(x.text)||/^\d+$/.test(x.text)?'small':'word',x.at,x.end);
  for(const x of spans(/[,;()[\]\n|]|\.(?=\s|$)|\/\/+|(?<=\s)[/\u2013\u2014-]+(?=\s)|\+/g))if(free(m,x))put(m,x.text==='+'?'plus':'stop',x.at,x.end,{half:/^[/\u2013\u2014-]$/.test(x.text)});
  out.sort((a,b)=>a.at-b.at);
  /* "VL - 0900": the dash ties, it does not part */
  /* …but not after words that are over, before another's time or the wave's: "BRIEF 1020 VL / 1000 RU", "VL 1020 BRIEF / 1000 RU", "WX - VL / 1000 RU", "VL WX / 1000 RU / 0900 IN TIME" */
  const timed=(k:number)=>{while(out[k]?.k==='event'&&out[k-1]?.k==='time')k-=2;return /^(?:name|stop)$/.test(out[k]?.k??'stop');};   // each word has the time before it: "1000 VL 1120 BRIEF 1255 STEP / 1030 RU", not "BRIEF 1120 STEP - 1255"
  const over=(i:number)=>(out[i-1]!.k==='name'&&/^(?:in|report)$/.test(out[i+2]?.k??'')&&out[i-2]?.k==='time'&&(!out[i-3]||out[i-3]!.k==='stop'))||(isOwn(out[i+2]?.k==='small'||out[i+2]?.half?out[i+3]:out[i+2])&&out[i-2]?.k==='time'&&(out[i-1]!.k==='name'?out[i-3]?.k==='event':timed(i-1)))||(isOwn(out[i+2]?.half&&(!out[i-4]||out[i-4]!.k==='stop'||out[i-3]!.k==='time')?out[i+3]:out[i+2])&&out[i-1]!.k==='name'&&!!out[i-2]?.half&&(out[i-3]?.k==='word'||(out[i-3]?.k==='time'&&!!out[i+2]?.half)));
  out.forEach((t,i)=>{const p=out[i-1];if(t.half&&p&&out[i+1]?.k==='time'&&!over(i)&&(p.k==='name'||p.k==='in'||p.k==='report'||p.k==='event'))t.k='small';});
  /* …and after his mission, where the time ends its part of the line: "VL BFM - 0900, RU ACM - 1000", not "VL WX - 0900", nor "VL BFM - 0900 IN TIME" */
  out.forEach((t,i)=>{
    const w=out[i-1], n=out[i-2], z=out[i+2]; if(!t.half||w?.k!=='word'||!isOwn(n)||out[i+1]?.k!=='time'||(z&&z.k!=='stop'))return;
    if((!out[i-3]||out[i-3]!.k==='stop')&&!USUAL.test(s.slice(w.at,w.end))&&!EVENTFUL.test(s.slice(w.at,w.end))&&!JOB.test(s.slice(n.end)))t.k='small';
  });
  timeThenName(m);
}
/* "0900 - VL 1000 - RU": where every time of the line, of two or more, has a dash and then a formation's name after it, the names alike in having words of their own
   or none, each dash ties, as "VL - 0900" does. Else it may part ("IN TIME 0900 - RU 1000 - VL TO DO WX") */
function timeThenName({s,out}:Marking){
  const times=out.flatMap((t,i)=>t.k==='time'?[i]:[]); if(times.length<2||!times.every(i=>out[i+1]?.half&&out[i+1]!.k==='stop'&&isOwn(out[i+2])))return;
  const wordy=times.map(i=>{let j=i+3;while(out[j]&&(out[j]!.k==='name'||out[j]!.k==='small'||(out[j]!.k==='stop'&&(out[j+1]?.k==='name'||(out[j+1]?.k==='word'&&(out[j]!.half||bracket(s,out[j]!)))))))j++;return out[j]?.k==='word';});
  if(wordy.every(x=>x===wordy[0]))for(const i of times)out[i+1]!.k='small';
}
/* …AND EACH WITH A WORD OR TWO OF ITS OWN, joined by AND, & or a slash: "VL LEAD AND RU LEAD 0830", "VL (LEAD) & RU (LEAD) 0830" are one list, as "VL AND RU 0830" is. Not where the
   words are work to do ("VL TO DO WX AND RU TO SET UP BY 0830": the note asks, `onwardOf`), nor where the first has a time straight before it and another follows ("0900 VL BFM AND
   RU ACM 1000"). The marks between them then part nothing */
function linked(s:string,out:Tok[],a:Tok,b:Tok):boolean{
  const i=out.indexOf(a), j=out.indexOf(b), mid=out.slice(i+1,j), round=(x:Tok)=>bracket(s,x), z=mid.map(x=>x.k==='word'||round(x)).lastIndexOf(true); if(z<0||!isOwn(a)||!isOwn(b)||!PAIRED.test(s.slice(mid[z]!.end,b.at)))return false;
  const few=(xs:readonly Tok[])=>{const n=xs.filter(x=>x.k==='word').length;return n>0&&n<3&&xs.every(x=>x.k==='word'||x.k==='small'||round(x));}, rest=out.slice(j+1), to=rest.findIndex(x=>x.k!=='word'&&x.k!=='small'&&!round(x)), its=rest.slice(0,to<0?rest.length:to), and=its.findIndex(x=>/^(?:AND|N)$/i.test(s.slice(x.at,x.end)));
  if(!few(mid.slice(0,z+1))||!few(and<0?its:its.slice(0,and))||JOB.test(s.slice(a.end))||JOB.test(s.slice(b.end)))return false;
  if(out[i-1]?.k==='time'&&rest.find(x=>x.k==='time'||(x.k==='stop'&&!round(x)&&!x.half))?.k==='time')return false;
  for(const x of mid)if(x.k==='stop')x.k='small'; return true;
}
/* names side by side are one group, a count of ships beside either no matter ("4 SHIP VL / 2 SHIP RU"); words joined by / & or AND share one place ("IN TIME/BRIEF"), a + only before IN TIME */
function grouped({s,out}:Marking):Tok[]{
  let gid=0, last:Tok|null=null, lead:Tok|null=null; const row:Tok[]=[];
  /* a name past a spaced dash or slash with an in-time straight after it is no list with one after BY: "WX BY VL / RU IN TIME 1000" */
  const ownTime=(t:Tok,by:string)=>/\s[/\u2013\u2014-]\s/.test(by)&&['time','in','report'].includes(out.find(x=>x.at>=t.end&&x.k!=='small')?.k??'');
  for(const t of out){
    if(t.k==='name'){
      const by=last?s.slice(last.end,t.at).replace(SHIPS,'').replace(FLIGHT,''):'', on=!!last&&((SIDE.test(by)&&last.how!=='rest'&&t.how!=='rest'&&(last.how==='own'||(!/[,;.)]/.test(by)&&!(last.how==='guest'&&ownTime(t,by)))))||linked(s,out,last,t));
      t.gid=on?last!.gid:++gid; if(on&&t.how==='own')t.how=last!.how; last=t;
    }
    if(t.k==='in'||t.k==='report'||t.k==='event'){
      const gap=lead?s.slice(lead.end,t.at):'';
      /* "0900 IN & BRIEF 1020": each has a time of its own, so they share none */
      const each=!!lead&&!TIGHT.test(gap)&&row.slice(0,row.indexOf(lead)).filter(x=>x.k!=='small'&&x.k!=='stop').at(-1)?.k==='time'&&out.some(x=>x.k==='time'&&x.at>t.at);
      if(lead&&!each&&(PAIRED.test(gap)||(t.k==='in'&&PLUS.test(gap)))){
        while(row[row.length-1]!==lead)row.pop();
        // eslint-disable-next-line react-doctor/js-set-map-lookups -- the words that share one place, two or three
        lead.end=t.end; lead.kinds.push(t.k); lead.k=lead.kinds.includes('in')?'in':lead.kinds.includes('report')?'report':'event'; continue;
      }
      lead=t;
    }else if(t.k!=='small'&&t.k!=='plus')lead=null;
    row.push(t);
  }
  /* a colon points to the words after it, but not from the wave's time to one formation's own event: "IN TIME 0900: VL LUNCH 1130, RU LUNCH 1200" */
  row.forEach((t,i)=>{if(t.k==='time')t.colon=/^:/.test(s.slice(t.end))&&!(saidWaves(s,t.at)&&isOwn(row[i+1])&&row[i+3]?.k==='time'&&NOUN_BEFORE.test(s.slice(row[i+1]!.end,row[i+3]!.at)));});
  return row;
}
/* A TAKE-OFF ONLY TALKED OF HAS NO TIME: "T/O AS PLANNED", "STEP AS USUAL", "T/O DELAYED", "NO BRIEF". Where a time does follow its
   words it is the take-off's ("T/O DELAYED TO 1400"); but after a formation it may be the next one's ("0900 VL T/O AS PLANNED 1000
   RU"), so there both ways are weighed (`share`). */
function idle(row:Tok[],s:string):Tok[]{
  row.forEach((t,i)=>{
    if(t.k!=='event'||!(IDLE.test(s.slice(t.end))||NONE.test(s.slice(0,t.at))))return;
    let j=i+1; while(row[j]&&(row[j]!.k==='word'||row[j]!.k==='small'))j++;
    if(row[j]?.k!=='time'){t.idle=true;return;}
    let k=i-1; while(row[k]&&row[k]!.k!=='time'&&row[k]!.k!=='name')k--;
    if(row[k]?.k==='name')t.idle='maybe';
  });
  return row;
}
/* AS MANY TIMES AS NAMES, OR AS WORDS, BESIDE THEM: one each, in order ("VL/RU 0900/1000", "IN TIME & BRIEF 0900 & 1020") */
function pairs(row:Tok[],s:string):Tok[]{
  const near=(i:number,d:number,n:number)=>{
    for(let j=i+d;row[j];j+=d){const t=row[j]!;
      if(t.k==='name'&&t.how==='own'){const g=row.filter(x=>x.k==='name'&&x.gid===t.gid);if(g.length===n)return true;if(g.length>1||n<2)return false;continue;}
      if(t.kinds.length>1)return t.kinds.length<=n;
      if(t.k==='time'||t.k==='event'||t.k==='word')return false;}
    return false;
  };
  /* "1000 VL / RU IN 1030 / 1100 TG": VL's own time stands before the names, and the slash parts the next two */
  const after=(i:number)=>{let j=i-1;while(row[j]&&!/^(?:time|event|word)$/.test(row[j]!.k))j--;return row[j]?.k==='time'&&row[j+1]?.k==='name';};
  for(let i=0;i<row.length;i++){
    const t=row[i]!; if(t.k!=='time'||t.min==null)continue;
    /* "0900 & 1000" are held together only where a pair of names or words stands beside them */
    let k=i, n=1; const slash=(x?:Tok)=>x?.k==='stop'&&x.half&&s.slice(x.at,x.end)==='/'&&(!saidWaves(s,t.at)||near(i,-1,2))&&!after(i); while(row[k+1]&&(row[k+1]!.k==='small'||(slash(row[k+1])&&row[k+2]?.k==='time'&&!/^(?:in|report|event)$/.test(row[k+3]?.k??''))||(row[k+1]!.k==='time'&&row[k+1]!.min!=null&&PAIRED.test(s.slice(row[k]!.k==='time'?row[k]!.end:row[k-1]!.end,row[k+1]!.at))))){k++;if(row[k]!.k==='time')n++;}
    while(row[k]!.k==='small')k--;
    if(n>1&&t.runs.length===1&&row.slice(i,k+1).every(x=>x.k==='small'||x.k==='stop'||x.runs.length===1)&&(near(i,-1,n)||near(k,1,n))){
      const all=row.slice(i,k+1).filter(x=>x.k==='time'), z=all.at(-1)!; t.end=z.end; t.runs=all.map(x=>x.runs[0]!); t.mins=all.map(x=>x.min); t.even=true; t.colon=z.colon; row.splice(i+1,k-i);
    }else if(t.even)t.even=near(i,-1,t.runs.length)||near(i,1,t.runs.length);
  }
  return row;
}

/* ---- 2. SHARE ---- THE TABLE OF FAULTS: of all the ways to divide the words, the one with the fewest points against it wins.
   4 where a list of names is broken, 3 where something is left over, 2 where it makes no sense, 1 where it only reads unevenly. The example is of the fault itself. */
const FAULTS={
  list:4,     // names in a list are parted where the second has no time of its own beside it ("IN TIME 0900 VL AND RU, SIM 1020")
  loose:3,    // a name is left with no time, unless it has only a job (`jobs`)
  unused:3,   // an IN TIME, a REPORT, a BRIEF, a STEP or a T/O is left with no time
  bare:3,     // a time is left with no words, or a brief is given to a time that is over
  colon:3,    // a time is parted from the words its colon or its FOR points to ("0900H: VL", "0900 FOR VL")
  beside:3,   // a brief is parted from the time straight after it ("BRIEF 1020"), unless each time has its own after it ("1020 BRIEF 1155 STEP")
  order:2,    // an in-time comes after the brief, the step or the take-off beside it ("VL 1240 T/O RU 1000": 12:40 is no in-time)
  nobody:2,   // an in-time goes to nobody: whoever it is for has one already, or it is the whole wave's and the line names every formation
  remark:2,   // a time has only words that say neither what it is nor whose ("SIM 1000")
  apart:1,    // a stop stands between a time and its words ("VL, 0900"), or a word is kept from the time straight after it ("0900, SIM 1020")
  around:1,   // a brief's time stands between its word and a name ("VL 1020 BRIEF")
  turned:1,   // a name stands on the other side of its time than the line's others, or IN TIME or REPORT does than the line's way
};
interface Side { what:Tok|null; names:Tok[]; guests:Tok[]; words:number; stops:number; loose:Tok[]; weak:boolean; marks:boolean; spare:number }
/* a name followed at once by words of its own ("VL TO DO WX") */
const spoken=(toks:readonly Tok[],i:number)=>{ for(let j=i+1;j<toks.length;j++){const t=toks[j]!; if((t.k==='name'&&t.gid===toks[i]!.gid)||t.k==='small')continue; return t.k==='word'||(t.k==='event'&&t.idle!==true);} return false; };
/* ONE SIDE OF A TIME, from the time outwards: the first word that says what it is, and the first name; a second of either belongs
   to no time. `pre` is the side before, for the side after: what is found there is not looked for again. */
function side(s:string,toks:readonly Tok[],pre:Side|null,post:boolean,lone:boolean):Side{
  const r:Side={what:pre?.what??null,names:[],guests:[],words:pre?.words??0,stops:0,loose:[],weak:false,marks:false,spare:0};
  let gone=false, pend=0, about=false, between=0, plus=false, gid=pre?.names[0]?.gid??-1; const owned=()=>r.names.length>0||(pre?.names.length??0)>0;
  const take=()=>{r.stops+=pend;pend=0;r.marks=true;}, leave=(t:Tok)=>{gone=true;r.loose.push(t);};
  toks.forEach((t,i)=>{
    if(gone){ if((t.k==='name'&&t.how==='own')||t.k==='in'||(t.k==='report'&&post&&i===toks.length-1&&toks[i-1]!.k==='stop')||(t.k==='event'&&t.idle!==true))r.loose.push(t); else if(t.k==='name')r.guests.push(t); return; }
    if(t.k==='stop'){pend+=t.half?0.5:1;return;}
    if(t.k==='plus'){plus=true;return;}
    if(t.k==='small'||t.k==='word'){ if(ABOUT.test(s.slice(t.at,t.end)))about=true; if(t.k==='word'){if(!pend)r.words++;between++;} return; }
    if(t.k==='name'){
      if(t.how==='guest'||(t.how==='out'&&post)){r.guests.push(t);return;}
      /* "IN TIME 0900, VL TO DO WX": a name after the time with words of its own is no owner of a time that is told already */
      if(post&&lone&&r.what&&r.what.k!=='event'&&!owned()&&!/\bFOR\s*$/i.test(s.slice(0,t.at))&&spoken(toks,i)){r.guests.push(t);return;}
      if(!owned()||t.gid===gid){ if(t.gid!==gid)take(); r.names.push(t); gid=t.gid; return; }
      if(!(r.names.length?r.names:pre!.names).some(x=>x.cs===t.cs))leave(t);
      return;
    }
    if(t.k==='event'){
      if(t.idle===true||(t.idle&&post)){pend++;return;}   // 'maybe' has the time after it, or none
      if(!post){
        if(!r.what){r.what=t;take();}
        /* "T/O REPORT 1240": REPORT straight after the word is the take-off's own, and is left with no time itself */
        else if(r.what.k==='report'&&/^\s+$/.test(s.slice(t.end,r.what.at))){r.what=t;r.spare++;}
        else leave(t);
        return;
      }
      if(r.what){ if(!r.weak)leave(t); return; }
      /* after the time, a brief has it only where nothing says the time is for something else; past a + or a stop, or several words, only if nobody else would have it */
      if(about||(pre&&pre.words>0)){r.words++;return;}
      const weak=plus||pend>0||between>1; if(weak&&owned())return;
      r.what=t; r.weak=weak; take(); return;
    }
    if(!r.what||r.weak){r.what=t;r.weak=false;take();return;}
    if(r.what.k==='event'||(r.what.k==='in'&&t.k==='in')){ if(t.k==='report')r.spare++; else leave(t); return; }
    if(t.k==='in')r.what=t;   // IN TIME says more than REPORT
  });
  return r;
}
interface Part { t:Tok; pre:Side; post:Side; from:number }
interface Shared { parts:Part[]; gaps:Tok[][]; cuts:number[]; cost:number }
/* ways this many points from the lightest are close: too near to say the line is sure (at 2, lines that are later go untold). And the
   bounds of the search, for a pasted page and not for a line: the ways kept to one place, the places kept at one time, and the times of a
   line past which the note weighs no close way (one passed over is still told) */
const CLOSE=3, WAYS=24, STATES=300, PAGE=12;
/* what the next part must know of those before it: whom the line speaks of, who has an in-time, was the last a brief's, does a
   list of a brief's times run on ("BRIEF VL 1020 RU 1120") */
interface Way { cost:number; parts:Part[]; of:string[]; got:string[]; ev:boolean; list:boolean }
const opensLine=(s:string,row:readonly Tok[])=>{const t=row.find(x=>x.k==='time');return !!t&&t.min!=null&&OPENS.test(s.slice(0,t.at));};
/* the lightest of all the ways: names after their times or before them, and a take-off that may be only talked of read so or not */
function share(s:string,row:Tok[],css:readonly string[]):Shared{
  const turn=opensLine(s,row), light=(r:Tok[],was?:Shared)=>[turn,!turn].reduce<Shared|undefined>((w,after)=>{const x=shareOne(s,r,css,after,turn)[0]!;return w&&w.cost<=x.cost?w:x;},was)!;
  const won=light(row); return row.some(t=>t.idle==='maybe')?light(talkedOf(row),won):won;
}
const talkedOf=(row:Tok[])=>row.map(t=>t.idle==='maybe'?{...t,idle:true}:t);
/* every way close to the lightest, the lightest first: asked for only where the choice is weighed again (`choose`) */
function closeWays(s:string,row:Tok[],css:readonly string[],won:Shared):Shared[]{
  const turn=opensLine(s,row), rows=row.some(t=>t.idle==='maybe')?[row,talkedOf(row)]:[row];
  return rows.flatMap(r=>[turn,!turn].flatMap(after=>shareOne(s,r,css,after,turn,won.cost+CLOSE))).sort((a,b)=>a.cost-b.cost);
}
/* A LIST OF NAMES IS ONE GROUP: "VL AND RU" is parted only before a name with a time of its own beside it. Beside it: nothing between but
   small words, brackets and a count of its jets ("0900 VL, RU (2) 1000"), or the word that says what that time is ("RU WX IN TIME 1000").
   More of the list, or that word, may follow past a stop only where the names are parted at a stronger one: "0900 VL. RU AND TG, IN TIME
   1000" is parted before RU, "0900 VL, RU, TG 1100" before TG. A full stop or a semicolon ends a list: "1000 RU. TG SIM 1100" */
function partsList(s:string,g:readonly Tok[],b:number,after:readonly Tok[]):boolean{
  const own=endsList(s,g,after); if(own>=0&&b>=own)return g.slice(own,b).some(x=>x.k==='name');
  const i=g.findIndex((x,k)=>k>=b&&x.k==='name'), n=g[i], was=g.slice(0,b).filter(x=>x.k==='name').at(-1); if(!n||was?.gid!==n.gid)return false;
  const rest=g.slice(i+1).filter(x=>!bracket(s,x)), strength=(x?:Tok)=>x?.k!=='stop'?0:s.charAt(x.at)===','?1:x.half?2:3;
  const what=rest.findIndex(x=>x.k==='in'||x.k==='report'||x.k==='event'), more=rest.map(x=>x.k==='name'&&x.gid===n.gid).lastIndexOf(true), last=Math.max(what,more);
  /* a dash before that word ties it on: "RU - IN TIME 1000" */
  if(rest.slice(0,last+1).some((x,k)=>x.k==='stop'&&!(x.half&&k>more)&&strength(x)>=strength(g[b-1])))return true;
  /* nor does the list hold one whose own time is told by plain words: "0900 VL, RU DELAYED TO 1000" */
  if(rest.length&&COMES.test(s.slice(more<0?n.end:rest[more]!.end,g.at(-1)!.end)))return false;
  return what<0&&strength(g[b-1])<3&&rest.slice(last+1).some(x=>x.k==='word'||x.k==='plus'||x.k==='stop');
}
/* …but the last of the list, past a stop, whose words run on to the next time, has that time, whichever side of the first name its own stands on: "0900
   VL, RU ACM 1000" as "VL 0900, RU ACM 1000". Not where they end in another event's noun ("0900 VL, RU SIM 1020"), nor where another formation's name
   stands straight after that time ("0900 VL, RU ON WX 1000 TG"). `after`: the words after that time. Where its part begins; -1: none */
function endsList(s:string,g:readonly Tok[],after:readonly Tok[]):number{
  const z=g.map(x=>x.k).lastIndexOf('name'), n=g[z], tail=g.slice(z+1).filter(x=>!bracket(s,x)); if(!n||!tail.some(x=>x.k==='word')||!tail.every(x=>x.k==='word'||x.k==='small'))return -1;
  const nx=after.find(x=>x.k!=='small'&&!(x.half&&g[0]!.half)); if(isOwn(nx)&&nx.gid!==n.gid)return -1;   // "0900 - VL, RU TO DO WX 1100 - TG" too
  const a=g.slice(0,z).map(x=>x.k==='stop'&&!bracket(s,x)).lastIndexOf(true);
  return a>0&&g.slice(0,a).some(x=>x.k==='name'&&x.gid===n.gid)&&!NOUN_BEFORE.test(s.slice(n.end,g.at(-1)!.end))?a+1:-1;
}
/* …and a list with a stop in it that follows straight on a time is not taken whole for the next one: "IN TIME 0900 VL, RU 1000" has VL in at
   09:00, "IN TIME 0900, VL, RU 1000" and "ALL IN 0900 VL, RU 1000" both at 10:00 */
function leavesList(s:string,g:readonly Tok[],b:number):boolean{
  const i=g.findIndex(x=>x.k!=='in'&&x.k!=='report'&&!(x.k==='small'&&/^FOR$/i.test(s.slice(x.at,x.end)))), n=g[i]; if(n?.k!=='name'||b>i)return false;
  return g.slice(i,g.map(x=>x.k==='name'&&x.gid===n.gid).lastIndexOf(true)).some(x=>x.k==='stop'&&!bracket(s,x));
}
const bracket=(s:string,x:Tok)=>x.k==='stop'&&/[()[\]]/.test(s.charAt(x.at));
/* A REMARK JOINED ON: past a stop, or a + or WITH before a word that is not WX or NOTAMS, which are any in-time line's (D4464): "IN TIME 0900 +
   SIM 1020", but "IN TIME + WX/NOTAMS 1000 RU" */
function joinsOn(s:string,g:readonly Tok[],i:number):boolean{
  const t=g[i]!, text=(x:Tok)=>s.slice(x.at,x.end), nx=g.slice(i+1).find(x=>x.k!=='small');
  return t.k==='stop'||((t.k==='plus'||(t.k==='word'&&/^WITH$/i.test(text(t))))&&nx?.k==='word'&&!USUAL.test(text(nx)));
}
/* …and its words go with the time straight after them, not with the one before, a formation's name between or not: "IN TIME 0900, MEDICAL 1100 FOR RU",
   "IN TIME 0900. SIM RU 1000" */
function partsWord(s:string,g:readonly Tok[],b:number):boolean{
  let z=b-1; while(z>=0&&!joinsOn(s,g,z))z--;
  const left=g.slice(z+1,b); return z>=0&&left.some(x=>x.k==='word')&&left.every(x=>x.k==='word'||x.k==='small')&&g.slice(b).every(x=>x.k==='small'||x.k==='name'||x.k==='word');
}
/* …nor, with no stop between, with a time said as the wave's where they are an event the app knows: "IN TIME 0900 SIM RU 1000". Any other words there may be either's ("IN TIME 0900
   NVG FITTING RU 1000"), and the note says so (`beside`) */
const partsNoun=(s:string,g:readonly Tok[],b:number):boolean=>b>0&&g[b]?.k!=='stop'&&g.slice(b).some(x=>x.k==='name')&&g.slice(0,b).every(x=>x.k==='word'||x.k==='small'||x.k==='in'||x.k==='report'||x.k==='plus')&&NOUN_BEFORE.test(s.slice(g[0]!.at,g[b-1]!.end));
/* A NAME PAST A STOP WITH A BRIEF'S WORD AND TIME STRAIGHT AFTER IT is the brief's: "1000 RU, VL BRIEF 1020", "IN TIME 1000 / VL 1020 BRIEF", "VL (BRIEF 1020)". `g`: the words
   between two times; `after`: those past the second. Its place in `g`; -1: none */
function hisBrief(s:string,g:readonly Tok[],after:readonly Tok[]):number{
  const xs=g.filter(x=>x.k!=='small'&&!bracket(s,x)), past=after.filter(x=>x.k!=='small'&&!bracket(s,x)), here=xs.at(-1)?.k==='event', what=here?xs.at(-1):past[0], n=xs.at(here?-2:-1);
  if(!isOwn(n)||what?.k!=='event'||what.idle===true||(!here&&!past[1]&&after.at(-1)?.k==='time'))return -1;
  const i=g.indexOf(n); let j=i; while(g[j-1]&&(g[j-1]!.k==='small'||(g[j-1]!.k==='name'&&g[j-1]!.gid===n.gid)))j--; return g[j-1]?.k==='stop'?i:-1;
}
/* A TIME BESIDE ONE FORMATION'S OWN NAME IS NEVER ANOTHER'S: whose it is, where one formation opens the time's part of the line and stands there alone with
   it: "IN TIME 0900, VL ACM 1000, RU" has 10:00 beside VL. `g`: the words before the time */
function hisTime(s:string,g:readonly Tok[],first:boolean):Tok|null{
  const stop=g.map(x=>x.k==='stop'&&!bracket(s,x)).lastIndexOf(true); if(stop<0&&!first)return null;
  const part=g.slice(stop+1).filter(x=>x.k!=='small'), n=part[0]; return isOwn(n)&&part.every(x=>x.k==='word'||(x.k==='name'&&x.gid===n.gid))?n:null;
}
/* where the words between two times may be divided: at a stop, before a remark joined on by a + or WITH, before a name or a word that says
   what a time is (its small words with it), or at either end */
function places(s:string,g:Tok[]):number[]{
  const at=new Set([0,g.length]);
  g.forEach((t,i)=>{
    if(t.k==='stop')at.add(i+1); else if(joinsOn(s,g,i))at.add(i);
    if(t.k!=='name'&&t.k!=='in'&&t.k!=='report'&&t.k!=='event')return;
    if(t.k==='name'&&g.slice(0,i).some(x=>x.k==='name'&&x.gid===t.gid)){ const p=g.slice(0,i).filter(x=>x.k==='name').at(-1)!; if(!TIGHT.test(s.slice(p.end,t.at)))at.add(i); return; }
    let j=i; while(j>0&&g[j-1]!.k==='small'&&t.k!=='event')j--; at.add(j);
  });
  /* "0900 VL, WAVE 1: 1000 RU": small words after the last stop go with what follows */
  let z=g.length; while(z>0&&g[z-1]!.k==='small')z--; if(z&&z<g.length&&g[z-1]!.k==='stop')at.delete(g.length);
  return [...at].sort((a,b)=>a-b);
}
function shareOne(s:string,row:Tok[],css:readonly string[],after:boolean,turn:boolean,most?:number):Shared[]{
  const T=row.filter(t=>t.k==='time'), gaps:Tok[][]=[[]]; for(const t of row)if(t.k==='time')gaps.push([]);else gaps.at(-1)!.push(t);
  const n=T.length, owners=row.filter(t=>t.k==='name'&&t.how==='own'), lone=n===1||new Set(owners.map(t=>t.gid)).size===1;
  /* a formation with only a job is not one the line puts in: "0900H: IN TIME, RU 1000, VL TO DO WX" does not name everyone */
  const seen=new Set(owners.filter(t=>!t.job).map(t=>t.cs)), everyone=css.length>1&&css.every(c=>seen.has(c.toUpperCase()));
  const saysIt=(t:Tok,g:readonly Tok[])=>saidWaves(s,t.at)||g[0]?.k==='in'||g[0]?.k==='report';
  const spots=gaps.map((g,i)=>i===0?[0]:i===n?[g.length]:places(s,g)), pres=new Map<string,Side>();
  const preOf=(i:number,b:number)=>{const key=i+':'+b;let x=pres.get(key);if(!x){x=side(s,gaps[i]!.slice(b).reverse(),null,false,false);pres.set(key,x);}return x;};
  // eslint-disable-next-line react-doctor/js-set-map-lookups -- the callsigns of one wave, a handful
  const have=(x:string[],y:string[])=>x.length>0&&x.every(c=>y.includes(c));
  /* one time with its words, from place a in the gap before it to place b in the gap after: what it is, and the points against it */
  const part=(i:number,a:number,b:number,w:Way):{p:Part,cost:number}=>{
    const t=T[i]!, g=gaps[i+1]!, F=FAULTS; let pre=preOf(i,a), post=side(s,g.slice(0,b),pre,true,lone), c=0;
    /* past a stop, a name with only a job gives way to the name straight beside the time: "VL TO DO WX, 1000 RU, IN TIME 0900" */
    if(pre.stops>0&&pre.names.length>0&&pre.names.every(x=>x.job)){
      const without={...pre,names:[],stops:Math.max(0,pre.stops-1),loose:[...pre.names,...pre.loose]}, its=side(s,g.slice(0,b),without,true,lone), nx=g.find(x=>x.k!=='small');
      if(its.names.length>0&&!its.stops){pre=without;post=its;} else if(isOwn(nx)&&!nx.job)c+=F.loose;   // it is left to the next time
    }
    /* "VL IN TIME, 1020H: MASS BRIEF", "VL IN TIME 1 HR BEFORE 1020 BRIEF": a stop, or words between, part the words before from a
       time whose own words stand right after it */
    const far=pre.what?.k==='in'&&gaps[i]!.slice(a).some(x=>x.at>pre.what!.at&&(x.k==='word'||x.k==='plus'||(x.k==='small'&&/^(?:FOR|BY|TO|LATER(?!\s+THAN))(?![A-Za-z])/i.test(s.slice(x.at)))));
    if((pre.stops||far)&&pre.what&&pre.what.k!=='event'){
      if(b===0&&g[0]?.k==='event'&&g[0].idle!==true&&/^(?:\s*[HL])?\s+$/i.test(s.slice(t.end,g[0].at))&&!(i+1<n&&BESIDE.test(s.slice(t.end,T[i+1]!.at))))c+=F.beside;
      const alone=side(s,g.slice(0,b),null,true,lone);
      if(alone.what?.k==='event'&&!alone.weak){pre={...pre,what:null,names:[],stops:0,words:0,marks:false,loose:[...[...pre.names,pre.what].sort((x,y)=>y.at-x.at),...pre.loose]};post=alone;}
    }
    if(post.names.length>0&&post.stops>=1&&hisTime(s,gaps[i]!,i===0))c+=F.list;
    const what=post.what, names=[...pre.names,...post.names], isIn=what?.k!=='event'&&!t.old;
    for(const x of [...pre.loose,...post.loose])c+=x.k!=='name'?F.unused:x.job?0:F.loose;
    c+=F.unused*(pre.spare+post.spare)+F.apart*(pre.stops+post.stops);
    if(t.old){if(what?.k==='event')c+=F.bare;}
    else if(!names.length&&!what)c+=t.min==null?1:post.words?F.remark:F.bare;
    if((after?pre.names:post.names).length>0||(!!what&&what.k!=='event'&&(what.at<t.at)===turn)||post.guests.some(x=>x.how==='out'))c+=F.turned;
    if(what?.k==='event'&&names.length&&names.every(x=>(x.at<t.at)!==(what.at<t.at)))c+=F.around;
    if(i+1<n){
      const right=g.slice(b), nx=preOf(i+1,b), nt=T[i+1]!, gap=s.slice(t.end,nt.at);
      if(b===0&&t.colon&&right.some(x=>x.k!=='stop'&&x.k!=='plus'))c+=F.colon;
      if(b===0&&/^\s*FOR\s/i.test(gap)&&right.find(x=>x.k!=='small')?.k==='name')c+=F.colon;
      /* may the brief's word at the end of the gap stay with the time before it: only if the next time has a word of its own after it */
      const its=what?.k==='event'&&what.at>t.at&&!g.slice(0,g.indexOf(what)).some(x=>x.k==='stop'&&!bracket(s,x))&&!(names.length>0&&later(nt.min,t.min))&&!/(?:\bAT|:)\s*$/i.test(gap), beyond=gaps[i+2]!.find(x=>x.k!=='small');
      if(b===g.length&&BESIDE.test(gap)&&!(its&&!!beyond&&beyond.k!=='stop'&&beyond.k!=='plus'))c+=F.beside;
      if(!what&&nx.what?.k==='event'&&later(t.min,nt.min))c+=F.order;
      const his=hisBrief(s,g,gaps[i+2]!); if(isIn&&his>=0&&his<b&&!(g[0]?.half&&!what&&!pre.names.length&&(gaps[i]!.filter(x=>x.k!=='small').at(-1)?.k??'stop')==='stop'))c+=F.list;   // but "0900 - VL 1020 BRIEF"
      /* a brief's word, or the name after its time, with a stop straight after it is not the next time's: "VL 1020 BRIEF, RU 1000", "BRIEF 1020 VL, RU IN TIME 1000", "IN 1100 TG / BRIEF 1220" */
      if(b===0&&g[1]?.k==='stop'&&!bracket(s,g[1])&&((g[0]!.k==='event'&&g[0]!.idle!==true&&!pre.what&&(!g[2]||isOwn(g[2]))&&(i===0||gaps[i]!.filter(x=>x.k!=='small').at(-2)?.k==='stop'||!/^[\u2013\u2014-]$/.test(s.slice(g[1].at,g[1].end))))||(isOwn(g[0])&&!!what&&what.at<t.at&&(what.k==='event'||(!pre.names.length&&g[2]?.k==='event')))))c+=F.beside;
      if((his<0&&partsList(s,g,b,gaps[i+2]!))||(isIn&&!pre.names.length&&!allSaid(s,row,t)&&leavesList(s,g,b)))c+=F.list; if(partsWord(s,g,b)||(isIn&&!names.length&&saysIt(t,g)&&partsNoun(s,g,b)))c+=F.apart;
    }
    if(isIn&&names.length){ if(!(w.list&&!what)&&have(names.map(x=>x.cs),w.got))c+=F.nobody; }
    else if(isIn){
      if(what&&w.ev&&later(t.min,T[i-1]!.min))c+=F.order;   // it comes after the brief it follows
      if(what&&have(w.of,w.got))c+=F.nobody; else if(everyone&&(what||!post.words)&&!row.some(x=>x.k==='name'&&x.at<t.at))c+=F.nobody;
    }
    return {p:{t,pre,post,from:a},cost:c};
  };
  /* the lightest way to each place, gap by gap; with `most`, every way there of no more points than that */
  let best=new Map<string,[number,Way[]]>([['',[0,[{cost:0,parts:[],of:[],got:[],ev:false,list:false}]]]]);
  for(let i=0;i<n;i++){
    const next:typeof best=new Map();
    for(const b of spots[i+1]!)for(const [a,ws] of best.values()){
      /* what is weighed of the way here is the same for all of one place */
      const w=ws[0]!, {p,cost}=part(i,a,b,w), its=[...p.pre.names,...p.post.names].map(x=>x.cs), what=p.post.what, ev=what?.k==='event', of=its.length?its:w.of;
      const list=ev?its.length>0&&what!.at<p.t.at:w.list&&its.length>0&&!what, got=ev||list||p.t.old?w.got:[...new Set([...w.got,...of])].sort();
      const key=[b,of,got.join('/'),ev,list].join(), there=next.get(key)?.[1]??[];
      for(const x of ws){
        const c=x.cost+cost, j=there.findIndex(y=>c<y.cost||(c===y.cost&&a>y.parts.at(-1)!.from)), at=j<0?there.length:j;
        if(most==null?at>0:c>most||at>=WAYS)continue;
        there.splice(at,0,{cost:c,parts:[...x.parts,p],of,got,ev,list}); there.length=Math.min(there.length,most==null?1:WAYS);
      }
      if(there.length)next.set(key,[b,there]);
    }
    best=next.size>STATES?new Map([...next].sort((x,y)=>x[1][1][0]!.cost-y[1][1][0]!.cost).slice(0,STATES)):next;
  }
  const all=[...best.values()].flatMap(x=>x[1]), won=most==null?[all.reduce((x,y)=>y.cost<x.cost?y:x)]:all;
  return won.map(w=>({parts:w.parts,gaps,cuts:w.parts.map(p=>p.from),cost:w.cost}));
}

const between=(s:string,a:Span,b:Span)=>a.at<b.at?s.slice(a.end,b.at):s.slice(b.end,a.at);
const parted=(row:readonly Tok[],a:Span,b:Span)=>row.some(x=>x.k==='stop'&&x.at>=Math.min(a.end,b.end)&&x.end<=Math.max(a.at,b.at));   // a stop stands between the two
/* ---- 3. MEAN ---- what each time is: an in-time, a brief's, one that no longer holds (`old`), one after a brief's (`late`); or
   words with no time (`none`). `at` is where its words begin, `ahead` whether the word that says what it is stands before it. */
interface Item { at:number; sort:'in'|'event'|'old'|'late'|'none'; t:Tok|null; what:Tok|null; names:Tok[]; others:Tok[]; says:boolean; ahead:boolean; opens:boolean; hasEvent:boolean;
  plain:boolean;                                        // its words are an in-time's: IN TIME, REPORT, or a name and nothing between
  wordy:boolean; busy:boolean;                          // it says nothing of itself and has other words ("SIM 1020"); others than WX and NOTAMS
  thing:boolean;                                        // …and they stand before it, or between it and its name: "SIM 1020 FOR RU", "RU SIM 1020", "1020 SIM RU"; not "RU 1000 DUE MEDICAL", nor "RU DELAYED TO 1000"
  first:boolean;                                        // …and the time follows them, no name before it, or a + between: "PHOTO 0945 VL", "RU + BIRDS 0945", not "RU BFM 0945" or "0945 BFM RU"
  comes:boolean;                                        // the words between its name and it say plainly that it is his own (`COMES`)
  another:boolean;                                      // a thing's, and the noun straight at it says it is surely another event's (`NOUN`)
  noun:boolean;                                         // such a noun stands before it, but past a stop: "RU SIM, 1020"
  apart:boolean;                                        // words stand between its name and it, past a stop or in brackets too, or are tied on before the two: "RU SIM CHANGED, NOW 1100", "RU (ACM) 1000", "SIM (RU 1000)"
  fore:boolean;                                         // …and words that may be what it is for stand before that name: "OPS DESK VL FROM 1000", or before its list's first (`led`)
  on:'usual'|'other'|null;                              // the words straight after it, in brackets or past a dash too: only the usual job ("RU 1000 TO DO WX"), or others, which may be what it is for ("RU 1000 (ACM)")
  whole:'all'|'says'|'bare'|null }                      // it could be the whole wave's: everyone is with it, or it says IN TIME, or it has no words
function mean(s:string,row:Tok[],{parts,gaps,cuts}:Shared):Item[]{
  const items:Item[]=[], none={sort:'none',t:null,what:null,ahead:false,opens:false,plain:false,wordy:false,busy:false,thing:false,first:false,comes:false,noun:false,another:false,apart:false,fore:false,on:null,whole:null} as const;
  const starts=(toks:readonly Tok[],to:number)=>toks.find(t=>t.k!=='stop'&&t.k!=='plus'&&!(t.k==='small'&&/^(?:AND|N|THEN|BUT)$/i.test(s.slice(t.at,t.end))))?.at??to;
  /* words left with no time: a formation and its IN TIME ("RU IN TIME", still to be filled in), one item each */
  const loose=(toks:Tok[],within:readonly Tok[])=>{
    let it:Item|null=null;
    for(const t of toks){
      if(!it||(t.k==='name'&&it.names.length&&it.names[0]!.gid!==t.gid)||(t.k==='in'&&it.says)){
        let j=within.indexOf(t); while(j>0&&within[j-1]!.k==='small')j--;
        it={...none,at:starts(within.slice(j),t.at),names:[],others:[],says:false,hasEvent:false}; items.push(it);
      }
      if(t.k==='name')(t.how==='own'?it.names:it.others).push(t); else if(t.k==='in')it.says=true; else it.hasEvent=true;
    }
  };
  parts.forEach(({t,pre,post},i)=>{
    const g=gaps[i]!, own=g.slice(cuts[i]!), what=post.what;
    loose([...pre.loose].reverse(),g);
    const first=pre.loose.length?own.slice(own.indexOf(pre.loose[0]!)+1):own, at=starts(first,t.at);
    const names=[...pre.names,...post.names], lead=g.slice(0,what&&what.at<t.at?g.indexOf(what):g.length), after=gaps[i+1]!.slice(0,cuts[i+1]??gaps[i+1]!.length), text=(x:Tok)=>s.slice(x.at,x.end), others=(x:Tok)=>(x.k==='word'&&!EVERY.test(text(x)))||/^(?:LATEST|EARLIEST|NOW|ONLY)$/i.test(text(x));
    /* the wave's own: ALL, EVERYONE or WAVE stands with it, or it says IN TIME and is for nothing else ("SIM IN TIME 0930", "IN TIME 0930
       FOR SIM"). A REPORT, a RALLY or an IN BY after a formation's in-time is that formation's next step */
    const near=lead.slice(lead.map(x=>x.k).lastIndexOf('stop')+1), everyone=[...near,...own,...after].some(x=>EVERY.test(text(x))), busy=!what&&[...near,...own,...after].some(x=>x.k==='word'&&!x.job&&!USUAL.test(text(x))), other=near.some(others)||(!!what&&what.at<t.at&&/^[^A-Za-z0-9]*FOR\s/i.test(s.slice(what.end,t.at))&&own.some(others))||/^\s*(?:HRS?|[HL])?\s*FOR\s/i.test(s.slice(t.end))&&after.some(others);
    /* the words that lead to it: those between it and its name, or before it with no stop between, the names taken out */
    const side=own.slice(own.map(x=>x.k).lastIndexOf('stop')+1), named=side.filter(x=>x.k==='name'), before=pre.words>0, last=Math.max(...pre.names.map(n=>n.end)), led=!what&&pre.names.length>0?s.slice(last,t.at):'';
    /* …and not where the name stands straight after another time: "IN TIME 0900 VL DELAYED TO 1000" */
    /* the words straight after it, to a comma, a full stop or the like: only WX and NOTAMS to do is the usual job (D4464). Any other but his reason for the
       time ("RU AFTER SIM 1000 DUE MEDICAL") says the time may be that thing's: "RU MOVED TO 1100 SIM SLOT" */
    const tail=straightAfter(s,after,pre.names).map(text), usual=tail.every(x=>/^(?:DO|DOES|DOING|WX|NOTAMS?)$/i.test(x)), on=what||!tail.length?null:usual?'usual' as const:'other' as const;
    const comes=COMES.test(led)&&(i===0||g.some(x=>x.k==='stop'&&x.end<=last))&&(on!=='other'||/^(?:DUE|AFTER|POST|FOLLOWING|BECAUSE)$/i.test(tail[0]!));
    /* words between its name and it; or before the two, a bracket or a dash tying them on: "SIM (RU 1000)", "ACM - RU 1000" */
    const head=g.slice(0,pre.names.length?g.indexOf(pre.names.reduce((x,n)=>n.at<x.at?n:x)):g.length).filter(x=>x.k!=='small'), tie=head.at(-1), part=head.slice(head.slice(0,-1).map(x=>x.k).lastIndexOf('stop')+1,-1);
    const tied=tie?.k==='stop'&&(tie.half||/[([]/.test(s.charAt(tie.at)))&&part.every(x=>x.k==='word')&&part.some(x=>!x.job&&!USUAL.test(text(x)));
    /* or straight before its name, where the words after it only say how he comes: "OPS DESK VL FROM 1000" */
    const heads=own.slice(0,Math.max(0,own.findIndex(x=>x.k==='name'))).filter(x=>x.k!=='small').at(-1), fore=comes&&heads?.k==='word'&&!heads.job&&!USUAL.test(text(heads));
    const apart=!what&&(tied||(pre.names.length>0&&own.some(x=>x.k==='word'&&x.at>=last&&!USUAL.test(text(x)))));
    const leads=named.reduceRight((x,n)=>x.slice(0,n.at-side[0]!.at)+x.slice(n.end-side[0]!.at),side.length?s.slice(side[0]!.at,t.at):'');
    const thing=!what&&!comes&&(before||(post.words>0&&(!names.length||(post.names.length>0&&after.slice(0,after.indexOf(post.names[0]!)).some(x=>x.k==='word')))));
    const another=thing&&(before?NOUN_BEFORE.test(leads):NOUN_AFTER.test(s.slice(t.end))), noun=!thing&&NOUN_BEFORE.test(led);
    items.push({at,sort:t.old?'old':what?.k==='event'?'event':'in',t,what,names:names.sort((a,b)=>a.at-b.at),plain:what?what.k!=='event':names.length?names.some(n=>!/[A-Za-z]/.test(between(s,n,t))):!post.words,
      wordy:!what&&post.words>0,thing,first:thing&&before&&(!pre.names.length||own.some(x=>x.k==='plus'&&x.at>=last)),comes,noun,another,apart,fore,on,busy,whole:everyone&&!busy?'all':what?.k==='in'&&!other?'says':!what&&!post.words?'bare':null,others:[...pre.guests,...post.guests],says:what?.k==='in',
      ahead:!!what&&what.at<t.at,opens:!pre.marks&&!pre.words&&OPENS.test(s.slice(at,t.at)),hasEvent:what?.k==='event'||!!what?.kinds.includes('event')});
    loose(post.loose,gaps[i+1]!);
  });
  led(s,items); blocks(items);
  if(!parts.length)items.push({...none,at:0,names:row.filter(t=>t.k==='name'&&t.how!=='rest'),others:[],says:row.some(t=>t.k==='in'),hasEvent:row.some(t=>t.kinds.includes('event'))});
  return dayOrder(items);
}
/* words before the first name of a list of names and times are what every time of it is for: "SIM: VL 1000, RU 1100" has both at a sim, "NVG FITTING VL 1000, RU 1100" may have */
const HEADING=/^\s*(?:IN[\s-]*TIMES|CREW|(?:MON|TUE|WED|THU|FRI|SAT|SUN)[A-Z]*(?:\s+\d{1,2}\s+[A-Z]{3,9})?)(?![A-Za-z])/i;   // "IN TIMES: VL 0900, RU 1000", "FRI 25 DEC: VL 0900, RU 1000"
function led(s:string,items:Item[]):void{
  let was:Item|null=null;
  for(const it of items){
    const n=it.names[0], on:boolean=!!was&&it.sort==='in'&&!!n&&!it.what&&!it.thing&&n.at>was.t!.end&&n.at<it.t!.at&&/^[\s,/&-]*(?:AND\s+)?$/i.test(s.slice(was.t!.end,n.at));
    if(on){it.fore=true;if(was!.another)it.thing=it.another=true;}
    if(it.t)was=on||(it.sort==='in'&&!!n&&n.at<it.t.at&&((it.thing&&it.busy&&/[A-Za-z]/.test(s.slice(it.at,n.at).replace(HEADING,'')))||(it.apart&&!/[A-Za-z]/.test(s.slice(n.end,it.t.at)))))?it:null;   // "SIM - VL 1000 / RU 1100" too
  }
}
/* AN IN-TIME, THEN A BRIEF WITH A FORMATION'S NAME, twice or more, each time with another's: "IN TIME 0900 BRIEF 1020 VL. IN TIME 1000 BRIEF 1120 RU.". The name of each brief, step or
   take-off is its in-time's too, and where the in-time comes last, earlier than they are: "VL T/O 1240, 0900. RU T/O 1340, 1000." Every other time of the line is such a brief's, and
   an in-time that comes first says so */
function blocks(items:Item[]):void{
  const of:{it:Item|null,names:Tok[],on:Item[]}[]=[], first=items[0]?.sort==='in'; if(items.filter(x=>x.sort==='in').length<2)return;
  for(const x of items){
    if(x.t?.min==null||x.others.length||(x.sort!=='in'&&x.sort!=='event'))return; const cur=of.at(-1), now=!cur||(first?x.sort==='in':!!cur.it)?{it:null,names:[],on:[]} as typeof of[number]:cur; if(now!==cur)of.push(now);
    now.names.push(...x.names); if(x.sort==='event')now.on.push(x); else if(first?!x.what||x.names.some(n=>n.at<x.t!.at):now.on.some(e=>!later(e.t!.min,x.t!.min)))return; else now.it=x;
  }
  const sets=of.map(o=>new Set(o.names.map(n=>n.cs))); if(of.some(o=>!o.it||!o.on.length)||sets.some((a,i)=>a.size!==1||sets.some((b,j)=>j!==i&&[...a].some(c=>b.has(c)))))return;
  for(const {it,names} of of)if(!it!.names.length)it!.names=[names[0]!];
}
/* the words straight after a time, to the next stop, or to its formation named again with a job ("RU 1000 RU LINEUP CARDS", two rows joined); a bracket or a dash
   straight after the time ties them on: "RU 1000 (ACM)", "RU 1000 - ACM" */
function straightAfter(s:string,after:readonly Tok[],named:readonly Tok[]):Tok[]{
  const i=after.findIndex(x=>x.k!=='small'), from=after[i]?.k==='stop'&&(bracket(s,after[i]!)||after[i]!.half)?i+1:0, rest=after.slice(from), z=rest.findIndex(x=>x.k==='stop'||(x.k==='name'&&named.some(n=>n.cs===x.cs)));
  return rest.slice(0,z<0?rest.length:z).filter(x=>x.k==='word'&&!x.job);
}
/* THE ORDER OF A DAY: in-time, brief, step, take-off. A time that says nothing of itself and stands after a brief's, a step's or
   a take-off's is no in-time where it is later than that one ("BRIEF 1020, WALK 1155"), nor where a list of them runs on ("VL T/O
   1240 RU 1340") */
function dayOrder(items:Item[]):Item[]{
  /* an earlier one, written the other way about, is no more of that list: "IN TIME 0900 / VL STEP 1155 / 1030 RU" */
  const turned=(b:Item,it:Item)=>later(b.t!.min,it.t!.min)&&b.names.every(n=>n.at<b.t!.at)&&it.names.every(n=>n.at>it.t!.at);
  let e:Item|null=null, named=false, wave=false; const has=(x:Item|null,n:Tok)=>!!x&&x.names.some(y=>y.cs===n.cs);
  items.forEach((it,i)=>{
    if(it.sort==='event')e=it;
    else if(it.sort==='in'&&it.t!.min!=null){
      const nx=items.slice(i+1).find(x=>x.t), its=nx?.sort==='event'&&nx.names.every(x=>has(it,x))&&!later(it.t!.min,nx.t!.min);
      const runsOn=(b:Item)=>it.names.length?!its&&!it.names.some(x=>has(b,x))&&((b.names.length>0&&b.ahead&&!(wave&&turned(b,it)))||(named&&later(it.t!.min,b.t!.min,true))):later(it.t!.min,b.t!.min,true);
      if(e&&!it.what&&runsOn(e))it.sort='late'; else e=null;
    }
    if(it.names.length)named=true; else if(it.sort==='in'&&it.t!.min!=null&&!named)wave=true;
  });
  return items;
}

/* ---- 4. GATHER ---- */
interface Reading { at:number; text:string; clock:number|null; time:Span|null; names:Span[]; targets:string[]; says:boolean; event:boolean; rallyAfter:boolean; timed:boolean; malformed:boolean; slip:boolean; spent:boolean;
  soft:boolean; firm:boolean; named:boolean; held:boolean; waves:boolean;   // its time: only a remark's ("RU SIM 1020", not "RU 1000 SIM", which stands straight after his name); IN TIME's or REPORT's; has a name of its own; is another reading's (`choose`)
  lent:boolean;                                                             // its time is the wave's after all, taken over a later one of its own (`takesWaves`)
  whose:string[]; spoke:string[]; unheld:boolean;                           // of its formations: those not plainly beside its time (`beside`); those it only speaks of, after WITH, BY or TO, or gives a job; none is held to it by name
  remark:boolean; takes:boolean; another:boolean; aside:boolean; unsure:boolean }   // its time is a remark's (`thing`); gives way to the wave's on its line, though named beside it (`first`); surely another event's; is its own, and its words may make it a thing's ("RU BFM 1000", "RU 1130 LUNCH"); is said as the wave's, and no name is tied to it (`tied`)
/* what the line says of one formation or group: whom it is for (`own`), whom it only speaks of (`said`), whom it leaves out (`not`).
   `direct`: those of `said` not named after BY, FROM, WITH and the like, but for "BRIEF WITH VL" (`JOINS`): only they can make a time nobody
   owns their own */
interface Piece { at:number; own:Set<string>; said:Set<string>; direct:Set<string>; not:Set<string>; items:Item[]; says:boolean }
const inTimes=(p:Piece)=>p.items.filter(x=>x.sort==='in'), csOf=(x:Tok[])=>x.filter(t=>t.cs).map(t=>t.cs);
const sameNames=(a:Set<string>,b:string[])=>a.size===new Set(b).size&&b.every(x=>a.has(x));
/* `wave`: an in-time that names nobody, after a formation that has its own, is read as the whole wave's (D500); `could` says there is one */
type Wave='says'|'bare'|null;   // 'bare': one with no words too
function gather(s:string,css:readonly string[],row:Tok[],way:Shared,wave:Wave=null):{rs:Reading[],could:Set<Wave>}{
  const items=mean(s,row,way), could=new Set<Wave>();
  /* a formation with a brief's time that then has an in-time of its own, unnamed: "RU BRIEF 1120, IN TIME 1000" */
  const heads=new Set(items.filter((x,i)=>{const y=items.slice(i+1).find(z=>z.names.length||z.sort!=='event');return x.sort==='event'&&x.names.length>0&&!!y&&y.sort==='in'&&!!y.what&&!y.names.length;}));
  const elsewhere=new Set(items.filter(x=>x.sort==='in'||(x.sort==='none'&&x.says)||heads.has(x)).flatMap(x=>csOf(x.names)));
  const P=pieceOut(s,row,items,heads,elsewhere,wave,could); P[0]!.at=0;
  /* two in-times, each beside a job, are each that formation's ("VL TO DO WX, IN TIME 0900. RU TO DO NOTAMS, IN TIME 1000") */
  const ends=P.map((_,i)=>P[i+1]?.at??s.length), waves=P.map((p,i)=>wavesOwn(s,row,p,ends[i]!,pick(p))), one=waves.filter(Boolean).length===1;
  /* a formation with only a job takes no other's time where the line gives the wave one: "IN TIME 0900, RU 1000, VL TO DO WX" has VL in at 09:00 */
  const jobsOnly=new Set(row.filter(x=>x.job&&x.k==='name'&&onlyJob(row,x.cs)).map(x=>x.cs));
  /* …and where the wave's stands after one with a brief alone, and is his by that, he is of it too: "1000 VL / WX - RU / TG BRIEF 1020 / ALL IN 0900" */
  if(jobsOnly.size&&P.length>1)P.forEach((p,i)=>{const it=i>0?pick(p):null; if(it?.t?.min!=null&&!it.names.length&&p.own.size===1&&saysWaves(s,row,it)&&p.items.some(x=>x.sort==='event'&&x.names.length>0)&&P.slice(0,i).every(q=>{const t=pick(q)?.t; return t?.min!=null&&later(t.min,it.t!.min);}))
    for(const q of P.slice(0,i))for(const c of jobsOnly)if(q.said.has(c)&&!q.own.has(c)){q.said.delete(c);q.direct.delete(c);p.said.add(c);p.direct.add(c);}});
  if(row.some(x=>x.job)&&P.some((p,i)=>pick(p)?.t?.min!=null&&(!p.own.size||p.items.some(x=>x.names.some(n=>n.how==='rest'))||(one&&waves[i])))){
    for(const p of P)if(p.own.size||p.said.size<2)for(const c of jobsOnly)if(!p.own.has(c)){p.said.delete(c);p.direct.delete(c);}   // of the wave's own time he keeps his part: "IN TIME 0900. VL (WX). RU STEP 1155"
  }
  /* nor does one named alone, past a stop, take the time that stands beside another's own name: "IN TIME 0900, VL ACM 1000, RU" has RU in at 09:00 */
  if(P.some(p=>!p.own.size&&pick(p)?.t?.min!=null))for(const p of P){
    const t=pick(p)?.t, i=t?row.indexOf(t):-1, from=row.slice(0,Math.max(i,0)).map(x=>x.k).lastIndexOf('time'), n=t&&p.own.size?hisTime(s,row.slice(from+1,i),from<0):null; if(!n)continue;
    for(const x of row)if(isOwn(x)&&x.gid!==n.gid&&x.at>t!.end&&parted(row,x,t!)&&!p.own.has(x.cs)){p.said.delete(x.cs);p.direct.delete(x.cs);}
  }
  /* one time said as the wave's, and one later time that every formation has: then it is not all of theirs, or no in-time ("IN TIME 0900, 1000 VL, RU") */
  const at=(p:Piece)=>pick(p)?.t?.min??null, all=P.filter(p=>!p.own.size&&at(p)!=null&&saysWaves(s,row,pick(p)!)), idle=all.length===1&&row.filter(x=>x.k==='in'||x.k==='report').length<2&&css.length>1&&P.some(p=>!pick(p)?.another&&later(at(p),at(all[0]!))&&css.every(c=>p.own.has(c.toUpperCase())));
  const line:Line={s,row,items,used:new Set(P.flatMap(p=>pick(p)?.t??[])),idle};
  return {rs:P.flatMap((p,i)=>readingsOf(line,css,p,ends[i]!,elsewhere,one&&waves[i]!)),could};
}
/* THE WAVE'S TIME, AND A JOB FOR ONE FORMATION (D4473): in "IN TIME 0900, VL TO DO WX" and "VL TO DO WX, IN TIME 0900" the time is everyone's.
   A name has a job of its own where words of work stand straight after it, or, past a stop from a time before it, any words of its own.
   Before the time, a stop must part the two ("VL TO DO WX IN TIME 0900" is VL's). */
function jobOf(s:string,row:Tok[],n:Tok,t:Tok):boolean{
  let i=row.indexOf(n); while(row[i+1]?.k==='name'&&row[i+1]!.gid===n.gid)i++;   // "VL/RU TO DO WX"
  const last=row[i]!, work=JOB.test(s.slice(last.end)), apart=parted(row,n,t);
  return n.at<t.at?work&&apart:work||(apart&&spoken(row,i));
}
/* ALL, EVERYONE or WAVE in the time's own part of the line, between the stops and the other times: "ALL IN 0900, VL TO DO WX" */
function allSaid(s:string,row:readonly Tok[],t:Tok):boolean{
  const i=row.indexOf(t), ends=(x?:Tok)=>!x||x.k==='stop'||x.k==='time'; let a=i, z=i; while(!ends(row[a-1]))a--; while(!ends(row[z+1]))z++;
  return row.slice(a,z+1).some(x=>x.k==='small'&&EVERY.test(s.slice(x.at,x.end)));
}
/* a time said as the wave's is: beside IN TIME, REPORT or IN BY, or with ALL */
const saysWaves=(s:string,row:readonly Tok[],it:Item)=>it.what?.k==='in'||it.what?.k==='report'||(!!it.t&&allSaid(s,row,it.t));
/* an in-time that is said so, and is nobody's but the wave's: every name of its words, or of the piece, has only a job */
function wavesOwn(s:string,row:Tok[],p:Piece,end:number,it:Item|null):boolean{
  if(!it?.t||it.t.min==null||it.t.even||!saysWaves(s,row,it))return false;
  const its=row.filter(x=>x.k==='name'&&x.at>=p.at&&x.end<=end&&x.cs&&x.how==='own'), from=it.what&&it.what.at<it.t.at?it.what:it.t;
  return its.length>0&&its.every(n=>jobOf(s,row,n,n.at<it.t!.at?from:it.t!));
}
/* the items in order, each joined to the piece before it or starting its own */
function pieceOut(s:string,row:Tok[],items:Item[],heads:Set<Item>,elsewhere:Set<string>,wave:Wave,could:Set<Wave>):Piece[]{
  const P:Piece[]=[], lastSays=items.reduce((a,x,i)=>x.says?i:a,-1);
  /* a name left out of a brief is not left out of the in-time: "IN TIME 0900, BRIEF 1020 LESS RU" */
  const spokenOf=(p:Piece,it:Item)=>{
    const brief=it.sort==='event';
    for(const t of it.others)if(t.cs&&!(brief&&t.how==='out')){p.said.add(t.cs);if(t.how==='out')p.not.add(t.cs);else if(t.how!=='guest'||(JOINS.test(s.slice(0,t.at))&&!(it.t&&allSaid(s,row,it.t))))p.direct.add(t.cs);}
    if(!brief)for(const t of it.names)t.but.forEach(c=>p.not.add(c));
  };
  /* after a stop, or after an IN TIME, or with everyone's word; and no formation is named again from there to its time ("VL 1 IN TIME 0800,
     VL 2 IN TIME 0900") */
  const waves=(cur:Piece,it:Item,had:Item[])=>{
    const was=had.filter(x=>x.t!.min!=null).at(-1); if(it.t!.min==null||!cur.own.size||!was)return false;
    /* one that says IN TIME, REPORT or ALL and is earlier than his is not his next step: it is the wave's where another has only a job ("RU AT 1000, ALL IN 0900, WX BY VL") */
    const early=saysWaves(s,row,it)&&later(was.t!.min,it.t!.min)&&row.some(x=>x.job&&x.k==='name'&&!cur.own.has(x.cs)&&onlyJob(row,x.cs)); if(!it.whole&&!early)return false;
    const dash=/\s[/\u2013\u2014-]\s*$/.test(s.slice(0,it.at))?it.at:0, from=Math.max(was.t!.end,dash,...row.filter(x=>x.k==='stop'&&x.end<=it.t!.at).map(x=>x.end));
    return (early||had.some(x=>x.t!.min!=null&&x.plain&&(it.whole==='all'||!x.busy)))&&(from>was.t!.end||it.whole==='all'||had.some(x=>x.says))&&!row.some(x=>x.k==='name'&&x.cs&&x.at>=from&&x.end<=it.t!.at);
  };
  items.forEach((it,i)=>{
    const cur=P.at(-1), own=csOf(it.names);
    const start=()=>{const p:Piece={at:it.at,own:new Set(own),said:new Set(),direct:new Set(),not:new Set(),items:[it],says:it.says};spokenOf(p,it);P.push(p);};
    if(!cur){start();return;}
    const had=inTimes(cur), join=(withNames:boolean)=>{cur.items.push(it);cur.says||=it.says;own.forEach(c=>{if(withNames)cur.own.add(c);else{cur.said.add(c);cur.direct.add(c);}});spokenOf(cur,it);};
    if(it.sort==='in'||(it.sort==='none'&&it.says&&own.length)){
      if(it.names.some(t=>t.how==='rest')){start();return;}   // OTHERS, ALL BUT RU
      /* the wave's own, after only an event of his: "SIM 1000 RU, IN TIME 0900" */
      if(!own.length&&it.sort==='in'&&had.length>0&&had.every(x=>(x.another||x.first)&&x.names.length>0&&later(x.t!.min,it.t!.min))&&STOPS.test(s.slice(had.at(-1)!.t!.end,it.t!.at))&&saysWaves(s,row,it)){start();return;}
      if(!own.length){ if(it.sort==='in'&&waves(cur,it,had)){could.add(it.whole==='bare'?'bare':'says');if(wave==='bare'||(wave&&it.whole!=='bare')){start();return;}} join(false); return; }
      /* a time before the first name is the whole wave's, unless it says nothing of itself and the line has an IN TIME further on ("SIM 0800 VL IN TIME 1000") */
      const passed=!cur.own.size&&had.every(x=>x.t!.min==null||(!x.what&&!x.opens&&lastSays>=i));
      /* one that opens the line and says nothing of itself counts over a later IN TIME (D4445), and names nobody: it is everyone's ("0900 WX, VL IN TIME 1000") */
      if(!cur.own.size&&it.says&&had.length===1&&had[0]!.opens&&had[0]!.t!.min!=null&&!had[0]!.what){join(false);return;}
      /* the wave's own try stays the wave's, and is told, as one typed against another's name is: "IN TIME 10:0, RU 1000" left VL with no in-time and said nothing */
      if(!cur.own.size&&it.t&&had.some(x=>x.t!.min==null&&(x.says||row.some(n=>n.k==='name'&&n.at===x.t!.end&&own.every(c=>c!==n.cs))))){start();return;}
      if((!had.length||passed)&&(!cur.own.size||sameNames(cur.own,own))){if(passed)had.forEach(x=>{x.sort='old';});join(true);return;}
      /* the same formation again: one line where only one of the two says IN TIME (D4445), else two (D506) */
      if(sameNames(cur.own,own)&&had.some(x=>x.says)!==it.says)join(true); else start();
      return;
    }
    if(!own.length){join(false);return;}
    if(had.length){ if((heads.has(it)&&!sameNames(cur.own,own))||(own.some(c=>!cur.own.has(c))&&own.every(c=>elsewhere.has(c))))start(); else join(false); return; }
    if(cur.own.size&&cur.items.some(x=>x.sort==='none'&&x.says)&&!own.every(c=>cur.own.has(c)))start(); else join(true);
  });
  return P;
}
/* WHICH TIME (D4445): the one that opens the line, else the one that says IN TIME, else the first. One that cannot be read stops it there */
function pick(p:Piece):Item|null{
  const its=inTimes(p), first=its[0];
  if(first&&first.opens&&first.t!.min!=null&&p.items[0]===first)return first;
  return its.find(x=>x.says)??its.find(x=>x.t!.min!=null)??first??null;
}
/* TIED TO A TIME, OR ONLY SPOKEN OF (the plan's section 18). A name is tied to a time that stands in its own part of the line: before
   the time ("VL BFM IN TIME 0900"), or after it with no words of its own ("IN TIME 0900 VL"); or where it is alone in a part of its own
   ("VL, IN TIME 0900"). One that is not may only have a job beside the wave's time, in words on no list: nothing parts "VL SETTING UP, IN
   TIME 0900" from "VL BFM, IN TIME 0900". The time stays that formation's, and the note asks for the others (`doubts`, D4474). */
function tied(s:string,row:readonly Tok[],n:Tok,t:Tok):boolean{
  const list=row.map(x=>x.k==='name'&&x.gid===n.gid), wordy=ownWords(s,row,list.lastIndexOf(true),true)||wordsBefore(row,list.indexOf(true));   // the list's words are each name's: "VL, RU SETTING UP"
  if(parted(row,n,t))return !wordy&&!allSaid(s,row,t);
  return !wordy||(n.at<t.at&&!allSaid(s,row,t));
}
/* PLAINLY ITS OWN TIME, BY THE LINE'S SHAPE (the plan's section 19). The note may be silent about an earlier time of the line only where this holds,
   so a shape nobody thought of is told and never lost. A formation's name stands beside its time, and:
     1. between the two are no other in-time and no other formation's name;
     2. past a stop, neither has words of its own there ("VL, IN TIME 0900", not "VL BFM, IN TIME 0900"), but for a job before an IN TIME of its own ("RU TO
        DO NOTAMS, IN TIME 1000" beside another such, D4473) and the words that say the in-time has changed ("RU LATE, 1000"); nor is it the last of a list
        with only a space before it, and then words: "1000 RU VL TO DO WX" may be RU's time and a job for VL;
     3. nobody else may want the time from its other side: no formation stands straight there, on the side the line writes its names, without a time of its own
        ("0900 VL, RU ON WX 1000 TG"); no words are left between another in-time and it, where they may be what it is for ("IN TIME 0900 MEETING 1130 RU"); and two
        times next to each other may not be read the other way about (`mayTurn`);
     4. on the name's other side stands no in-time that may be its own: "0900 VL 1000". One is in nobody's way if it has its own words or formation ("0900 VL 1000 RU", "WX
        0830 VL 0900"), or says IN TIME and the name is one formation's ("IN TIME 0900 RU 1000", not "IN TIME 0900 VL AND RU 1000").
   `names`: the names that hold it to the line. `strict`: a time the reading passed over counts as another in-time too, past a stop as well. `deep`: how many names
   on, for a pasted page. */
interface Line { s:string; row:Tok[]; items:readonly Item[]; used:ReadonlySet<Tok>; idle:boolean }   // `used`: the times its readings use; `idle`: it gives the wave a time that every formation has a later one over
function beside(line:Line,names:readonly Tok[],it:Item,c:string,strict=false,deep=0):boolean{
  const {s,row,items,used}=line, t=it.t!, n=names.find(x=>x.cs===c&&x.how==='own')??names.find(x=>x.cs===c); if(!n||line.idle)return false;
  const before=n.at<t.at, at=row.indexOf(t), list=names.filter(x=>x.gid===n.gid&&(x.at<t.at)===before), first=row.indexOf(list[0]!), last=row.indexOf(list.at(-1)!), own=row.indexOf(n);
  /* the words between it and the time, its list's names left out; and what stands past the time, and past the list, from each outwards */
  // eslint-disable-next-line react-doctor/js-set-map-lookups -- the callsigns side by side in one line, one or two
  const mid=(before?row.slice(own+1,at):row.slice(at+1,own)).filter(x=>!list.includes(x));
  const pastTime=before?row.slice(at+1):row.slice(0,at).reverse(), pastList=before?row.slice(0,first).reverse():row.slice(last+1);
  const inTime=(x?:Tok):x is Tok=>x?.k==='time'&&x.min!=null&&(used.has(x)||(strict&&!x.old&&items.find(o=>o.t===x)?.sort!=='event'));
  const others=(x?:Tok):x is Tok=>isOwn(x)&&x.gid!==n.gid, stops=(x:Tok)=>x.k==='stop'&&!bracket(s,x), next=(xs:readonly Tok[])=>xs.find(x=>x.k!=='small'&&x.k!=='plus'&&!bracket(s,x));
  if(mid.some(x=>inTime(x)||others(x)))return false;
  const stopped=mid.some(stops); if(stopped&&mid.some(x=>x.k==='time'&&x.min!=null&&!x.old&&items.find(o=>o.t===x)?.sort!=='event'))return false;   // "RU 1000, 0900H: IN TIME"
  const his=before&&(it.comes||(!!it.what&&it.what.k!=='event'&&JOB.test(s.slice(row[last]!.end))));
  if(stopped&&!his&&(mid.some(x=>x.k==='word')||ownWords(s,row,last)||wordsBefore(row,first)))return false;
  if(it.whole==='all'&&ownWords(s,row,last))return false;
  if(n===list.at(-1)&&row[last-1]?.k==='name'&&BLANK.test(s.slice(row[last-1]!.end,n.at))&&ownWords(s,row,last))return false;
  const far=next(pastTime), timed=items.filter(x=>x.t), k=timed.indexOf(it);
  if((timed[k-1]&&mayTurn(line,timed[k-1]!,it))||(timed[k+1]&&mayTurn(line,it,timed[k+1]!)))return false;
  if(others(far)&&!far.job&&before===opensLine(s,row)&&!items.some(o=>!!o.t&&o.names.includes(far)&&!parted(row,far,o.t)&&(deep>6||beside(line,o.names.filter(isOwn),o,far.cs,false,deep+1))))return false;
  if(!before&&far?.k==='word'&&!USUAL.test(s.slice(far.at,far.end))&&/^(?:time|in|report)$/.test(pastTime.find(x=>x.k!=='word'&&x.k!=='small'&&x.k!=='plus')?.k??''))return false;
  if(before&&between0(line,pastList))return false;
  const nx=next(pastList.filter(x=>x.k!=='in'&&x.k!=='report'&&!(strict&&stops(x)))); if(!inTime(nx))return true; if(stopped)return false;
  const o=items.find(x=>x.t===nx); if(!o||o.names.some(others)||o.wordy||o.thing)return true;
  if(before&&!!o.what&&o.what.at>o.t!.at)return false;
  return (!!o.what||o.whole==='all')&&new Set(list.map(x=>x.cs)).size===1;
}
/* …and words before the name, with no stop between them and a time that names nobody, may be what its time is for: "IN TIME 0900 NVG FITTING RU 1000" */
function between0({s,items}:Line,past:readonly Tok[]):boolean{
  const xs=past.filter(x=>x.k!=='small'&&x.k!=='plus'), i=xs.findIndex(x=>x.k!=='word'), o=items.find(x=>!!x.t&&x.t===xs[xs[i]?.k==='in'||xs[i]?.k==='report'?i+1:i]);
  return i>0&&!!o&&o.sort==='in'&&!o.names.length&&xs.slice(0,i).some(x=>!x.job&&!USUAL.test(s.slice(x.at,x.end)));
}
/* two times, each with its name after it and no stop: "IN TIME 0900 RU 1000 VL TO DO WX". The first is said as the wave's, so it may be, and the second
   the first name's, and the last words only a job: which of the two ways is meant, the line does not say. Where both names have words of their own, the one a job no more
   than the other, the two halves are alike and it is plain: "IN TIME 0900 VL BFM 1000 RU ACM". Not where from the first name to the next stop is an event, or a time with no name
   straight after it: "IN TIME 0900 VL SIM 1000 RU SIM 1100" */
const EVENTFUL=new RegExp('(?<![A-Za-z0-9])'+NOUN+'(?![A-Za-z0-9])','i');
function alike(s:string,row:readonly Tok[],i:number):boolean{
  const z=row.findIndex((x,k)=>k>i&&x.k==='stop'&&!bracket(s,x)), half=row.slice(i,z<0?row.length:z);
  return !half.some((x,k)=>x.k==='event'||(x.k==='time'&&!isOwn(half.slice(k+1).find(y=>y.k!=='small'))))&&!EVENTFUL.test(s.slice(half[0]!.at,half.at(-1)!.end));
}
function mayTurn({s,row}:Line,a:Item,b:Item):boolean{
  const last=b.names.reduce<Tok|null>((x,n)=>!x||n.at>x.at?n:x,null), said=saysWaves(s,row,a)&&!(a.what&&a.names.some(x=>x.at<a.what!.at));
  const lead=a.names.at(-1); if(!said||!lead||!last||!ownWords(s,row,row.indexOf(last))||(alike(s,row,row.indexOf(lead))&&ownWords(s,row,row.indexOf(lead))&&JOB.test(s.slice(lead.end))===JOB.test(s.slice(last.end))))return false;
  return a.names.every(x=>x.at>a.t!.at&&x.at<b.t!.at)&&b.names.every(x=>x.at>b.t!.at)&&!row.some(x=>x.k==='stop'&&!bracket(s,x)&&x.at>a.t!.at&&x.at<last.at);
}
/* words straight after a name, a brief's or a step's word passed over: "VL SETTING UP", "VL MASS BRIEF LEAD", not "VL BRIEF 1020"; nor WX and
   NOTAMS after a +, which are the line's ("IN TIME 0900 VL + WX/NOTAMS"). `loose`: in a bracket or past a dash too, "VL (BFM)" */
function ownWords(s:string,row:readonly Tok[],i:number,loose=false):boolean{
  const text=(x:Tok)=>s.slice(x.at,x.end), j=row.findIndex((x,k)=>k>i&&x.k!=='small'&&x.k!=='plus'&&x.k!=='event'&&!(x.k==='word'&&/^IN$/i.test(text(x)))&&!(loose&&(x.half||bracket(s,x)))), t=row[j];
  return t?.k==='word'&&!(row[j-1]!.k==='plus'&&USUAL.test(text(t)));
}
/* …and straight before it: "LINEUP CARDS: RU" */
const wordsBefore=(row:readonly Tok[],i:number)=>row.slice(0,i).reverse().find(x=>x.k!=='small'&&x.k!=='plus'&&!x.half)?.k==='word';
/* one piece as its reading, or one each where it gives out as many times as names */
function readingsOf(line:Line,css:readonly string[],p:Piece,end:number,elsewhere:Set<string>,waves:boolean):Reading[]{
  const {s,row}=line, text=s.slice(p.at,end), its=inTimes(p), hit=pick(p), t=hit?.t??null, who=new Set(waves?[]:p.own), own=waves?[]:hit?.names??[];
  /* D504: "a token matching an actual formation callsign keeps its existing formation meaning, including in free-text remarks", so
     "VL IN TIME 0900 MEET RU" is RU's too; but not one with a line of its own in the row, nor one left out, nor one only given a
     job beside the whole wave's time (D4473, above). A name after BY, FROM or WITH joins an owner, and never takes a time
     said as the wave's from the others: "IN TIME 0900. WX/NOTAMS BY VL" is everyone's, "WX BY VL 0900" VL's */
  const join=(cs:Set<string>)=>cs.forEach(c=>{if(!elsewhere.has(c)&&!p.not.has(c))who.add(c);}); if(!waves){join(p.direct);if(who.size||!hit||!saysWaves(s,row,hit))join(p.said);}
  const targets=css.filter(c=>who.size?who.has(c.toUpperCase()):p.not.size>0&&its.length>0&&!p.not.has(c.toUpperCase()));
  const callsigns=row.filter(x=>x.k==='name'&&x.cs), spans=(cs:string[])=>callsigns.filter(x=>x.at>=p.at&&x.end<=end&&who.size&&cs.some(c=>c.toUpperCase()===x.cs)).map(x=>({at:x.at,end:x.end}));
  /* a brief's or a step's time that has a formation's name says whom the line is about: it is no job */
  const unsure=!!t&&t.min!=null&&!waves&&who.size>0&&targets.length>0&&saysWaves(s,row,hit!)&&!callsigns.some(x=>x.at>=p.at&&x.end<=end&&x.how==='own'&&who.has(x.cs)&&tied(s,row,x,t))
    &&(hit!.whole==='all'||!p.items.some(x=>x!==hit&&x.sort==='event'&&x.names.some(n=>n.cs)));   // but not of one said as everyone's: "VL BRIEF 1020, 0900 ALL"
  /* its time has words that may be what it is for, whoever it goes to ("RU ACM 1000", "RU 1130 COLLECT NVG", "LUNCH WITH RU 1130"), but not only the usual job
     ("RU 1000 TO DO WX") */
  const aside=!!hit?.t&&(who.size>0?!hit.another:!targets.length&&hit.busy)&&(hit.thing||hit.noun||hit.fore||(!hit.comes&&(hit.apart||hit.on==='other')));
  /* whose name does not stand plainly beside it; whom it only speaks of, but for one with a brief's own time; and is any of them held to it by name, past the
     times the reading passed over too ("RU AT 1000, IN TIME 0900") */
  const timed=!!t&&t.min!=null&&who.size>0, within=callsigns.filter(x=>x.at>=p.at&&x.end<=end), owners=within.filter(x=>(x.how==='own'||x.how==='out')&&p.own.has(x.cs)), owns=(c:string)=>p.own.has(c.toUpperCase());
  const briefed=(c:string)=>p.items.some(x=>x.sort==='event'&&!!x.t&&x.names.some(n=>n.cs===c.toUpperCase())), plain=(c:string,strict=false)=>beside(line,owners,hit!,c.toUpperCase(),strict);
  const whose=timed?targets.filter(c=>owns(c)&&!plain(c)):[], spoke=timed?targets.filter(c=>!owns(c)&&(p.own.size>0||!briefed(c))&&within.some(x=>x.cs===c.toUpperCase())):[];
  const unheld=timed&&targets.length>0&&targets.every(c=>!owns(c)||!plain(c,true));
  const base={unsure,aside,whose,spoke,unheld,remark:!!hit?.thing,takes:!!hit&&(hit.another||hit.first),another:!!hit?.another,soft:!!hit&&!hit.comes&&(!hit.plain||(hit.wordy&&!own.some(n=>n.at<hit.t!.at&&/^[\s:@]*$/.test(s.slice(n.end,hit.t!.at))))||(own.length>0&&(hit.whole==='all'||own.every(n=>parted(row,n,hit.t!))))),firm:!!hit?.what&&hit.what.k!=='event',named:own.length>0,held:false,lent:false,waves,at:p.at,text,names:spans(targets),targets,says:p.says,event:p.items.some(x=>x.hasEvent)&&!p.says&&!its.length,rallyAfter:RALLY_AFTER_ONE.test(text)&&!p.says,spent:p.items.some(x=>x.sort==='event'&&x.t)};
  if(!t||t.min==null){
    const malformed=tried(s,p.at,end,row,p.items);
    return [{...base,clock:null,time:null,malformed,slip:malformed||slipped(s,p.at,end,row,p.items),timed:malformed}];
  }
  const at=(k:number)=>({clock:t.mins[k]!,time:{at:t.runs[k]!.at,end:t.runs[k]!.end},malformed:false,slip:false,timed:true});
  if(t.even){
    const kinds=hit!.what?.kinds??[], k=kinds.length>1?kinds.findIndex(x=>x!=='event'):-1; if(k>=0)return [{...base,...at(k)}];
    // eslint-disable-next-line react-doctor/js-set-map-lookups -- the callsigns side by side in one line, one or two
    const order=callsigns.filter(x=>hit!.names.includes(x));
    if(order.length===t.runs.length)return order.map((x,j)=>({...base,...at(j),names:spans([x.cs]),targets:css.filter(c=>c.toUpperCase()===x.cs),whose:whose.filter(c=>c.toUpperCase()===x.cs),spoke:[]}));
  }
  return [{...base,...at(0)}];
}
/* TOLD AT ONCE (D4462): a try by the tests that told one before this rule, asked of what is left once the times that were read, a
   brief's, and a callsign's own figures are taken out. Every other line with no in-time waits for its note */
const blank=(text:string,at:number,end:number,out:readonly Span[],by:string)=>out.filter(x=>x.at>=at&&x.end<=end).reduce((t,x)=>t.slice(0,x.at-at)+by.repeat(x.end-x.at)+t.slice(x.end-at),text);
const accounted=(s:string,row:Tok[],items:Item[]):Span[]=>[...row.filter(t=>t.k==='time'&&t.min!=null),...items.flatMap(x=>x.sort==='event'&&x.t?[x.t]:[]),...lineClocks(s).filter(c=>isNumber(s,c))];
function tried(s:string,at:number,end:number,row:Tok[],items:Item[]){
  const bare=blank(s.slice(at,end),at,end,[...accounted(s,row,items),...row.filter(t=>t.k==='name'&&/\d/.test(t.cs+t.but))],' ');
  return ATTEMPTS.some(re=>re.test(bare))||(saysInTime.test(bare)&&halfTyped.test(bare))||bareHour.test(bare);
}
/* A TIME TYPED AND NOT READ (D4479, 24 Dec 26), whether its note is told at once or waits: it only chooses the note's words ("can't read
   the time", not "no in-time found"), so that a note hidden on "RU IN TIME TBC" does not hide a slip typed there later. Which rows
   join, and when a note shows, still ask `tried`. Asked of what is left once the times read, a brief's, and the callsigns (an @
   each) are out. A figure is a try by its shape ("7PM", "07-00", "10 00", "O900", "07000"), or as a bare hour where a time would
   stand ("RU 10", "10 RU IN TIME", "IN TIME AT 10", "IN TIME 10 + WX"); a count, a date or a length of time is none ("2 SHIPS", "24 DEC", "3 HRS BEFORE"). */
const H24='(?:[01]?\\d|2[0-4])', NOT_DATE='(?!\\s*(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC))', FREE='(?<![A-Za-z0-9./])', ENDS='(?![A-Za-z0-9/])', TRY_IN='IN[\\s-]*TIME';
const SLIPS=[FREE+'\\d{1,2}:\\d'+ENDS, FREE+'\\d{1,2}[.H]\\d'+ENDS+'(?!\\s*HRS?'+ENDS+')', FREE+H24+'(?:\\s*[;,-]\\s*|\\s+)[0-5]\\d'+ENDS+NOT_DATE, FREE+'\\d{1,4}\\s*(?:[AP]M|Z)'+ENDS, FREE+H24+'\\s*(?:HRS?|[HL])'+ENDS+'(?!\\s*(?:BEFORE|AFTER|PRIOR|LATER|EARLIER|FROM))',
  FREE+'(?=[O\\d:]*\\d)(?=[\\d:]*O)[O\\d]{1,2}:?[O\\d]{2}'+ENDS, FREE+'[0-2]\\d{4}'+ENDS,
  '(?:^|@|'+TRY_IN+'|(?<![A-Za-z0-9])(?:AT|BY))[^A-Za-z0-9@]*(?<!\\d)'+H24+'(?=[^A-Za-z0-9@]*(?:$|@|'+TRY_IN+'|(?:WX|NOTAMS?)'+ENDS+')|\\s*[,;+(])'].map(x=>new RegExp(x,'i'));
function slipped(s:string,at:number,end:number,row:Tok[],items:Item[]){
  const bare=blank(blank(s.slice(at,end),at,end,accounted(s,row,items),' '),at,end,row.filter(t=>t.k==='name'),'@');
  return SLIPS.some(re=>re.test(bare));
}
/* ---- 5. CHOOSE ---- THE SAFE SIDE (the plan's section 16; docs/superpowers/briefs/2026-12-24-intime-choosing-fable.md). The table says
   how tidily a line reads, not when a man must be in. An in-time is the first thing of a crew's day, so of two times that could be a
   formation's the earlier is the safe one and the likelier. Closeness alone chooses nothing ("0900 VL, RU 1000": RU is not in at 09:00).
   Three things are too weak to put a man in later:
     THE WAVE'S   an in-time that names nobody, after a formation with its own, is everyone else's and not that formation's second,
                  where nobody ends later ("VL IN TIME 0830, ALL IN TIME 0900").
     A REMARK     a time with only a remark's words keeps no formation from an earlier one that says IN TIME or REPORT, in a way close
                  to the lightest and with no stop before its name ("IN TIME 0900 VL SIM 1020"); nor from the wave's own on this line
                  ("IN TIME 0900, PHOTO 0945 FOR RU"). Named before it, or on a line of its own, a formation keeps its time (D500), unless
                  it is surely another event's ("RU SIM 1020"; for a line of its own reporting.ts, resolveReporting).
     NEARNESS     a formation that has an unnamed in-time only because the line spoke of it last is not in later than the wave. */
const timesOf=(rs:Reading[],css:readonly string[])=>css.map(c=>{const own=rs.filter(r=>r.clock!=null&&r.targets.includes(c)), all=own.length?own:rs.filter(r=>r.clock!=null&&!r.targets.length);return all.length?all.map(r=>r.clock!).reduce(sooner):null;});
function choose(s:string,css:readonly string[]):Reading[]{
  const row=words(s,css), won=share(s,row,css); if(row.filter(t=>t.k==='time').length<2)return gather(s,css,row,won).rs;
  const rs=remark(s,css,row,won,apartFrom(s,row,waved(s,css,row,won)));
  /* one formation takes the wave's time; several keep theirs, for the note to tell. Named beside a remark's time, one or several take it
     ("IN TIME 0900, SIM 1020 FOR RU"). No such row is cut: apart, its halves would not show it */
  const waves=rs.filter(w=>w.clock!=null&&!w.targets.length).sort((a,b)=>later(a.clock,b.clock)?1:later(b.clock,a.clock)?-1:0);
  return rs.map(r=>{
    if(r.clock==null||!r.targets.length||(r.named&&!r.takes))return r; const w=waves.find(x=>later(r.clock,x.clock)&&!(r.named&&x.remark)); if(!w)return r;
    return r.targets.length>1&&!r.named?{...r,held:true}:{...r,clock:w.clock,time:w.time,named:true,held:true,lent:true};
  });
}
/* each formation past the wave's in-time with a time beside its own name that has only a remark's words is in with the wave, however many they are:
   "IN TIME 0900, VL ACM 1000, RU ACM 1030" has both in at 09:00 */
function apartFrom(s:string,row:Tok[],rs:Reading[]):Reading[]{
  const w=rs.find(r=>r.clock!=null&&!r.targets.length&&r.firm); if(!w)return rs;
  return rs.map(r=>{
    if(r.clock==null||!r.soft||!r.remark||r.targets.length!==1||r.time!.at<w.time!.end||!later(r.clock,w.clock))return r;
    const i=row.findIndex(t=>t.k==='time'&&t.at===r.time!.at), from=row.slice(0,Math.max(i,0)).map(x=>x.k).lastIndexOf('time');
    return i>0&&hisTime(s,row.slice(from+1,i),from<0)?takesWaves(r,w,r.targets[0]!):r;
  });
}
/* a reading whose formation is in at another reading's time after all */
const takesWaves=(r:Reading,w:Reading,c:string):Reading=>({...r,clock:w.clock,time:w.time,soft:false,remark:false,takes:false,another:false,aside:false,lent:!w.targets.length,whose:r.whose.filter(x=>x!==c),unheld:false});
/* one way read, the whole wave's in-time the wave's */
function waved(s:string,css:readonly string[],row:Tok[],way:Shared):Reading[]{
  /* one left with no time stops it, but for a formation with only a job, which wants none */
  const {rs,could}=gather(s,css,row,way); if(!could.has('says')||rs.some(r=>r.clock==null&&!(r.targets.length>0&&r.targets.every(c=>onlyJob(row,c)))))return rs;
  const w=gather(s,css,row,way,'says').rs, was=timesOf(rs,css), any=row.some(x=>x.job);
  /* …and beside a job, a formation's own time, plainly typed, is no later one: "VL TO DO WX, RU 1000, IN TIME 0900" */
  const own=(c:string,t:number)=>any&&w.some(r=>r.clock===t&&r.named&&!r.soft&&r.targets.includes(c));
  return timesOf(w,css).every((t,i)=>t===was[i]||(t!=null&&(was[i]==null||later(was[i]!,t)||own(css[i]!,t))))?w:rs;
}
function remark(s:string,css:readonly string[],row:Tok[],won:Shared,rs:Reading[]):Reading[]{
  if(!rs.some(r=>r.clock!=null&&r.soft)||!row.some(t=>t.k==='in'||t.k==='report'))return rs;
  /* of two ways that move a man alike, the one with more formations in; of as many, the one that leaves nobody at a remark's time, for a
     whole way is taken below, the others' times with it ("IN TIME 0900 VL AND RU SIM 1020") */
  const mine=(w:Reading[],c:string,at:number|null)=>at==null?undefined:w.find(r=>r.clock===at&&r.targets.includes(c))??w.find(r=>r.clock===at&&!r.targets.length);
  const count=(a:(number|null)[])=>a.filter(t=>t!=null).length, fuller=(w:Reading[],v:Reading[])=>{
    const a=timesOf(w,css), b=timesOf(v,css), n=count(a)-count(b); return n>0||(n===0&&a.every((t,k)=>t===b[k]||(later(b[k]!,t)&&mine(v,css[k]!,b[k]!)?.remark))&&a.some((t,k)=>t!==b[k]));
  };
  let ways:Reading[][]|null=null; const now=timesOf(rs,css);
  css.forEach((c,i)=>{
    const has=mine(rs,c,now[i]!); if(!has?.soft)return;
    ways??=closeWays(s,row,css,won).map(w=>waved(s,css,row,w));
    let to:Reading|undefined, way:Reading[]|undefined, at=now[i]!;
    for(const w of ways){const t=timesOf(w,css)[i]!, r=t!=null&&later(at,t,true)&&later(now[i]!,t)?mine(w,c,t):undefined;if(r?.firm&&r.time&&(later(at,t!)||(way&&fuller(w,way)))){to=r;way=w;at=t!;}}
    if(!to)return;
    /* its own name beside that time, no stop and no other time between; and a time that has another formation's name is that one's */
    /* …or the wave's, where all the formation has is a job, whose own time is a time to finish by ("IN TIME 0900 VL TO DO WX BY 1000") */
    const beside=to.waves||to.names.some(n=>s.slice(n.at,n.end).toUpperCase()===c.toUpperCase()&&!parted(row,n,to!.time!)&&!row.some(x=>x.k==='time'&&x.at>=Math.min(n.end,to!.time!.end)&&x.end<=Math.max(n.at,to!.time!.at)));
    if(!beside||rs.some(r=>r.time?.at===to!.time!.at&&r.targets.length>0&&!r.targets.includes(c)))return;
    /* an IN TIME that named nobody keeps the name beside it, so the whole of that way is the line's; else this formation alone is moved, as where that way
       would put one with only a job in later ("IN TIME 0900, RU ACM 1000, VL TO DO WX"), or leave one out whose time stands past a stop from his event ("SIM AT 1000 FOR RU - 0900 IN
       TIME") */
    const past=has.time!=null&&has.time.at<to.time!.at&&STOPS.test(s.slice(has.time.end,to.time!.at)), worse=timesOf(way!,css).some((t,k)=>k!==i&&now[k]!=null&&(t==null?past:later(t,now[k]!)&&onlyJob(row,css[k]!)));
    if(!worse&&rs.some(r=>r.time?.at===to!.time!.at&&!r.targets.length)){rs=way!;timesOf(rs,css).forEach((t,k)=>{now[k]=t;});}
    else{rs=rs.map(r=>r===has?takesWaves(r,to!,c):r);now[i]=at;}
  });
  return rs;
}
/* A line is asked again on every redraw and by every reader, so its reading is kept by its text and the callsigns. Bounded: at
   the limit the whole store goes, and the lines on screen are read afresh. */
const KEPT=2000, kept=new Map<string,Reading[]>();
function readings(s:string,css:readonly string[]):Reading[]{
  const key=JSON.stringify([css,s]); let r=kept.get(key);
  if(!r){ if(kept.size>=KEPT)kept.clear(); r=choose(s,css); kept.set(key,r); }
  return r;
}
/* ---- NOT SURE ---- what the note asks of a line, one answer a reading, in readLine's order; asked for by the note alone
   (reporting.ts, lineNotes; D4474). It changes no reading.
     alt    an earlier in-time a formation has in a way close to the lightest, or any at all where the line leaves it out; and the wave's
            time where only a name that is not tied to it made it one formation's (`tied`)
     spare  the times of the reading that it does not use
     loose  those of them with no BRIEF, STEP or T/O of their own beside them; and the reading's own time, where no formation is held to it by name
     open   every time of the line that may be an in-time: what a formation is told of whose own time is not plainly its own (`beside`) */
/* and of a formation in at the wave's time:
     past   a later time beside its own name, which the same words on a line of their own would put it in at (D4467: "IN TIME 0900, RU ACM 1000")
     onward a time further on, past another formation's name, that may be the two's (`onwardOf`): told where it is earlier than the one used, or none is
     waves  the line's first in-time, said as the wave's before any formation's name, where a name has words beside it: what one left with none is told of, whatever the shape */
export interface Doubt { alt:Record<string,number>; spare:number[]; loose:number[]; open:number[]; past:Record<string,number>; onward:Record<string,number>; waves:Record<string,number> }
const keptDoubts=new Map<string,Doubt[]>();
export function doubts(value:any,css:readonly string[]):Doubt[]{
  const s=String(value??''), key=JSON.stringify([css,s]); let d=keptDoubts.get(key);
  if(!d){ if(keptDoubts.size>=KEPT)keptDoubts.clear(); d=doubtsOf(s,css); keptDoubts.set(key,d); }
  return d.map(x=>({alt:{...x.alt},spare:[...x.spare],loose:[...x.loose],open:[...x.open],past:{...x.past},onward:{...x.onward},waves:{...x.waves}}));   // kept as the readings are, and handed out as copies
}
/* the later time beside a formation's own name that gave way to the wave's: its part of the line, between the stops and the other times, read as a line of its
   own, has the formation in then. So a mission, a job and an unknown word all count, and "RU SIM 1020" and a brief's time do not; nor does one that words are to
   be done BY, the end of a job and never an in-time ("VL TO DO WX BY 1000"), but for words that say where he is to be then ("RU HERE BY 1000", "RU TO BE IN SQN BY
   1000"). One alone or with IN BY, REPORT and the like in the next part of the line may be his as well: "RU ACM, IN BY 1000", "RU TO DO WX. REPORT 1000".
   The wave's: it names nobody or is lent; or it stands in another part of the line than his name, which has a time straight beside it and no other name past that
   ("RU AT 1000, IN TIME 0900", "1000 RU, IN TIME 0900", not "0900 VL, RU 1000 TG") */
const THERE=/^[^A-Za-z0-9]*(?:(?:TO|BE|WILL|IS|ARE|MUST|SHOULD)\s+)*(?:HERE|READY|PRESENT|BACK|(?:IN|AT)\s+(?:THE\s+)?[A-Z]+(?:\s+ROOM)?)[^A-Za-z0-9]*$/i;
function passedOver(s:string,css:readonly string[],row:readonly Tok[],rs:readonly Reading[]):Record<string,number>{
  const out:Record<string,number>={}, ends=(x:Tok)=>x.k==='time'||(x.k==='stop'&&!bracket(s,x));
  for(const c of css){
    const key=c.toLowerCase(), his=(x:Tok)=>x.cs===c.toUpperCase(), own=rs.filter(r=>r.clock!=null&&r.targets.includes(c)), its=own.length?own:rs.filter(r=>r.clock!=null&&!r.targets.length), far=its.filter(r=>!r.lent&&r.targets.length>0);
    const away=(r:Reading)=>{const k=row.findIndex(x=>x.at===r.time?.at), to=row.findIndex((x,j)=>j>k&&ends(x));return k>=0&&!row.slice(row.slice(0,k).map(ends).lastIndexOf(true)+1,to<0?row.length:to).some(his);};
    if(!its.length||!far.every(away))continue;
    /* a time after a brief's and later than it is of the same list: "BRIEF VL 1020 RU 1120" */
    const listed=(i:number)=>row.slice(0,i).some((x,k)=>{const t=x.k==='event'?row.slice(k,i).find(y=>y.k==='time')??row.slice(0,k).reverse().find(y=>y.k==='time'):null;return !!t&&!later(t.min,row[i]!.min);});
    row.forEach((t,i)=>{
      if(t.k!=='time'||t.min==null||t.old||(far.length&&(listed(i)||!row.some(x=>x.k==='name'&&his(x)&&/^[\s:@(\u2013\u2014-]*(?:(?:IN\s+)?AT[\s:]*)?$/i.test(between(s,x,t))&&(x.at<t.at?row.slice(i+1):row.slice(0,i).reverse()).find(y=>y.k!=='small'&&y.k!=='in'&&y.k!=='report')?.k!=='name')))||(out[key]!=null&&!later(out[key]!,t.min))||!its.every(r=>later(t.min,r.clock)))return;   // the earliest, of several
      const a=row.slice(0,i).map(ends).lastIndexOf(true), was=row.slice(row.slice(0,Math.max(a,0)).map(ends).lastIndexOf(true)+1,Math.max(a,0)), z=row.findIndex((x,k)=>k>i&&ends(x));
      if(row[a]?.k==='stop'&&was.some(x=>x.k==='name'&&x.cs===c.toUpperCase())&&was.some(x=>x.k==='word')&&!was.some(x=>x.k==='event')&&row.slice(a+1,z<0?row.length:z).every(x=>x===t||x.k==='small'||x.k==='in'||x.k==='report')){out[key]=t.min;return;}
      const before=row.slice(0,i).reverse().find(x=>ends(x)||x.k==='in'||x.k==='report'), after=row.slice(i+1).find(ends), from=(far.length?row[a]:before)?.end??0, part=s.slice(from,after?.at??s.length);
      const lead=s.slice(from,t.at), by=/(?:^|[^A-Za-z0-9])BY[^A-Za-z0-9]*$/i.exec(lead), n=row.find(x=>x.cs===c.toUpperCase()&&x.at>=from&&x.end<=t.at);
      if(by&&row.some(x=>x.k==='word'&&x.at>=from&&x.end<=t.at)&&!(n&&THERE.test(s.slice(n.end,from+by.index))))return;
      if(readings(part,css).some(r=>r.clock===t.min&&r.named&&!r.another&&r.targets.includes(c)&&!r.spoke.includes(c)))out[key]=t.min;
    });
  }
  return out;
}
/* A TIME THAT MAY BE A LIST'S (the plan's section 20): one formation has it by its name, and another stands before that name with no other time between, each with words
   of its own ("VL WX, RU NOTAMS 0830"), or joined to it by AND, & or a slash ("VL TO DO WX AND RU 0830"). Which of the two ways is meant the line does not say. Not "VL WX, RU 0830" */
function onwardOf(s:string,css:readonly string[],row:readonly Tok[],rs:readonly Reading[]):Record<string,number>{
  const out:Record<string,number>={}, has=(r:Reading,n:Tok)=>r.targets.some(x=>x.toUpperCase()===n.cs);
  row.forEach((n,i)=>{
    if(!isOwn(n))return; const j=row.findIndex((x,k)=>k>i&&(x.k==='time'||x.k==='event')), t=row[j]; if(t?.k!=='time'||t.min==null||t.old)return;
    const z=row.slice(i+1,j).filter(x=>isOwn(x)&&x.cs!==n.cs).at(-1); if(!z||!rs.some(r=>r.time?.at===t.at&&r.named&&has(r,z)&&!has(r,n)))return;
    const joined=/(?:[^/]\/|&|(?<![A-Za-z0-9])(?:AND|N))\s*$/i.test(s.slice(n.end,z.at)), own=rs.some(r=>r.clock!=null&&r.named&&has(r,n)&&!r.spoke.some(x=>x.toUpperCase()===n.cs));
    if(!joined&&(own||!ownWords(s,row,i)||!ownWords(s,row,row.indexOf(z))))return;
    const c=n.cs.toLowerCase(); if(out[c]==null||later(out[c]!,t.min))out[c]=t.min;
  });
  return out;
}
function wavesOf(s:string,css:readonly string[],row:readonly Tok[]):Record<string,number>{
  const i=row.findIndex(x=>x.k==='time'), t=row[i], nx=row.slice(i+1).find(x=>x.k!=='small'); if(!t||t.min==null||t.old||row.slice(0,i).some(x=>x.k==='name'||x.k==='event')||nx?.k==='event')return {};
  if(!(saidWaves(s,t.at)||nx?.k==='in'||nx?.k==='report'||allSaid(s,row,t))||!row.some((x,k)=>x.k==='name'&&(ownWords(s,row,k,true)||wordsBefore(row,k))))return {};
  return Object.fromEntries(css.filter(c=>!row.some(x=>(x.how==='out'&&x.cs===c.toUpperCase())||x.but.includes(c.toUpperCase()))).map(c=>[c.toLowerCase(),t.min!]));   // not one the line leaves out
}
/* AN IN-TIME BESIDE NOBODY'S NAME, that another's brief before it made his: whoever the line names with no time, or only speaks of beside a later one, may be in by it too:
   "BRIEF 1020 VL, RU IN TIME 1030, TG BRIEF 1020, IN TIME 0900" */
const lentOf=(css:readonly string[],row:readonly Tok[],rs:readonly Reading[]):[string,number][]=>rs.flatMap(r=>r.clock==null||!r.firm||r.named||!r.targets.length?[]:css.filter(c=>!r.targets.includes(c)&&row.some(x=>isOwn(x)&&x.cs===c.toUpperCase())
  &&rs.every(x=>x.clock==null||!x.targets.includes(c)||(x.spoke.includes(c)&&later(x.clock,r.clock)))).map((c):[string,number]=>[c,r.clock!]));
/* WHO A LIST LEAVES OUT (D4474). The names a time goes to stand in a list: the words round them, out to the next time, IN TIME, brief or full stop, parted by a slash, an &, AND, a + or
   a comma. A part of it with no formation's name that opens with a word the app does not know stands where a name would: a slip for one, or a name changed since the line was typed
   ("VL/UR BFM IN TIME 0900", "VL BFM/UR ACM IN TIME 0900", or "VL/RU IN TIME 0900" once VL is TG). So a shape nobody thought of is told, and only these are quiet:
     1. a word that is no name's (`noName`);
     2. words that run on from a name's own. After them a part needs a word more than they are, his mission and his men not counted: "VL DACT/UR", "VL LEAD/UR", not "VL FCP/RCP" or "0900 VL TO DO WX, SLIDES";
     3. a remark: past a comma or a +, words the app does not know after the first, but not straight before IN TIME or the time: "0900 VL, SNACKS PROVIDED", "MAIN HALL, VL IN TIME 0900",
        not "0900 VL, UR BFM" or "VL, UR WILL BE IN BY 0900".
   The time stays the named one's; whoever has none is told of it (`doubtsOf`) */
const LIST=/^(?:[,/+]|AND|N|PLUS)$/i, LOOSE=/^(?:[,+]|PLUS)$/i;
/* the app's own missions, and those he types that its list has not (that one also colours a puck, so it is not added to) */
const MISSIONS=/^(?:AD|DACT|DCA|OCA|CAS|SEAD|DEAD|AAR|BVR|WVR|FCF|AHC|LFE|GAT|\d+V\d+)$/i, isMission=(w:string)=>!!MTYPE[w.toUpperCase()]||MISSIONS.test(w);
/* the men who come with a formation, and words said of them; a count of jets; a day, whole (not THUNDER, as `HEADING` would); a wave */
const MATES=/^(?:(?:AIR)?CREWS?|PILOTS?|WSOS?|LEAD|WINGM[AE]N|SPARES?|PAX|STUDENTS?|INSTRUCTORS?|ENGINEERS?|SUPERVISORS?|SDO|SXO|SOF|OPS|MAINT|GROUND|DUTY|STANDBY|ITS|THEIR|X\d+|(?:MON|TUES?|WED(?:NES)?|THU(?:RS?)?|FRI|SAT(?:UR)?|SUN)(?:DAY)?|[A-Z]+\s+WAVE(?!\s*\d))(?![A-Za-z0-9])/i;   // LAST WAVE, not the UR of "VL/UR WAVE 1"
const noName=(s:string,x:Tok)=>{const w=s.slice(x.at,x.end), on=s.slice(x.at);return USUAL.test(w)||isMission(w)||EVENTFUL.test(w)||JOB.test(on)||MATES.test(on);};
function joinedUnknown(s:string,row:readonly Tok[],r:Reading):boolean{
  const t=r.time!, text=(x:Tok)=>s.slice(x.at,x.end), other=(x:Tok)=>x.k==='event'||(x.k==='time'&&x.end-x.at>2);   // a figure or two is a count: "VL 1 & UR 1"
  const ends=(x:Tok)=>other(x)||x.k==='in'||x.k==='report'||(x.k==='stop'&&!/^[,/()[\]\u2013\u2014-]$/.test(text(x)));
  /* the list beside his time, not a brief's further on: "VL IN TIME 0900, BRIEF 1020 VL/SUPERVISOR" */
  const his=row.filter(n=>isOwn(n)&&r.targets.some(c=>c.toUpperCase()===n.cs)), near=his.filter(n=>!row.some(x=>other(x)&&x.at>=Math.min(n.end,t.end)&&x.end<=Math.max(n.at,t.at))), names=new Set(near.length?near:his);
  for(let i=0;i<row.length;i++){
    const from=i; while(row[i]&&!ends(row[i]!))i++;
    const list=row.slice(from,i), nx=row[i], leads=!!nx&&(nx.k==='in'||nx.k==='report'||(nx.at<=t.at&&nx.end>=t.end)); if(!list.some(x=>names.has(x)))continue;
    const parts:{by:string,xs:Tok[]}[]=[{by:'',xs:[]}];
    list.forEach((x,k)=>{
      const p=list[k-1]; if(LIST.test(text(x))){parts.push({by:text(x),xs:[]});return;}
      if(p&&x.end-p.at>3&&/[/&]/.test(s.slice(p.end,x.at)))parts.push({by:'/',xs:[]});   // not "A/C"
      parts.at(-1)!.xs.push(x);
    });
    let own=-1;   // the words since the last name; -1 before the first
    for(const [k,{by,xs}] of parts.entries()){
      const name=xs.map(x=>x.k).lastIndexOf('name'), ws=xs.slice(name+1).filter(x=>x.k==='word'), w=xs.find(x=>x.k==='word'||/^CREWS?$/i.test(text(x))), more=ws.filter(x=>!isMission(text(x))&&!MATES.test(text(x))).length;
      if(name<0&&w&&!noName(s,w)&&!NUMBERED.test(text(w))&&ws.length>own){
        const joint=own<0?parts[k+1]?.by??'':by; if(!LOOSE.test(joint)||(leads&&own>=0)||ws.every(x=>x===w||noName(s,x)))return true;   // the joint on the name's side
      }
      own=name>=0?more:own<0?own:own+more;
    }
  }
  return false;
}
function doubtsOf(s:string,css:readonly string[]):Doubt[]{
  const rs=readings(s,css), row=words(s,css), onward=onwardOf(s,css,row,rs), waves=wavesOf(s,css,row), alt:Record<string,number>={}, at=(c:string,t:number)=>{const k=c.toLowerCase();if(alt[k]==null||later(alt[k]!,t))alt[k]=t;};
  /* the wave's time by its words, and only a name that is not tied to it makes it one formation's: it may be anyone's who has none (`tied`) */
  const none=timesOf(rs,css); for(const r of rs)if(r.unsure&&r.clock!=null)css.forEach((c,i)=>{if(none[i]==null&&!r.targets.includes(c))at(c,r.clock!);});
  for(const [c,t] of lentOf(css,row,rs))at(c,t);
  for(const r of rs)if(r.clock!=null&&joinedUnknown(s,row,r)){css.forEach((c,i)=>{if(none[i]==null)at(c,r.clock!);}); if(rs.every(x=>x.clock==null||x.targets.length))at('',r.clock);}   // '': one with no callsign yet
  const over=(c:LineClock)=>row.some(t=>t.old&&t.at<=c.at&&t.end>=c.end), clocks=lineClocks(s).filter(c=>c.min!=null&&!isNumber(s,c)), open=clocks.filter(c=>!plainEvent(s,css,c)&&!over(c)).map(c=>c.min!);
  const unheld=(r:Reading)=>r.clock!=null&&r.unheld?[r.clock]:[];
  if(row.filter(t=>t.k==='time').length<2&&!row.some(t=>t.k==='event'))return rs.map(r=>({alt,spare:[],loose:unheld(r),open,past:{},onward,waves}));
  /* a time beside BRIEF, STEP or T/O is nobody's in-time (D4458); of a formation the line names it may be ("0900 VL BRIEF CANX") */
  const past=passedOver(s,css,row,rs), free=new Set(clocks.filter(c=>!besideEvent(s,css,c))), minsOf=(xs:Iterable<LineClock>)=>new Set([...xs].map(c=>c.min)), named=new Set(rs.flatMap(r=>r.targets));
  const freeMins=minsOf(free), plain=minsOf(clocks.filter(c=>plainEvent(s,css,c)));   // "BRIEF 1020, STEP 1155, VL IN TIME": neither is offered to VL
  const won=share(s,row,css), first=gather(s,css,row,won), now=timesOf(rs,css), base=timesOf(first.rs,css), like=(a:(number|null)[],b:(number|null)[])=>a.every((t,i)=>t===b[i]);
  const ways=row.filter(t=>t.k==='time').length>PAGE?[]:closeWays(s,row,css,won).map(w=>waved(s,css,row,w)); if(first.could.size)ways.push(gather(s,css,row,won,'bare').rs);
  const mute=onlyTalked(row); if(mute)ways.push(waved(s,css,mute,share(s,mute,css)));
  /* where the safe side was taken, the way it was taken from is no doubt */
  /* nor is one where the formation's own time is plainly its own, and the earlier is the wave's or another's (D500: "0900 VL, RU 1000", "IN TIME 0900, RU 1000"); nor
     where it has only a job, and the earlier is plainly another's ("IN TIME 0900, VL 0830, RU TO BRING NVG") */
  const sure=(c:string,has:number|null,t:number)=>rs.some(r=>r.clock===has&&r.named&&!r.whose.includes(c)&&r.targets.includes(c)&&((!r.aside&&!r.held)||(!r.soft&&rs.some(x=>x.clock===t&&x.named&&x.targets.length>0&&!x.targets.includes(c)))))
      &&rs.some(r=>r.clock===t&&!r.targets.includes(c))
    ||(onlyJob(row,c)&&rs.some(r=>r.clock===t&&r.targets.length>0&&!r.targets.includes(c)&&!r.whose.length));
  for(const t of ways.map(w=>timesOf(w,css)))if(like(now,base)||!like(t,base))css.forEach((c,i)=>{if(t[i]!=null&&(now[i]==null||later(now[i]!,t[i]!))&&!sure(c,now[i]!,t[i]!)&&(freeMins.has(t[i]!)||(named.has(c)&&!plain.has(t[i]!))))at(c,t[i]!);});
  const used=new Set(rs.map(r=>r.time?.at)), wave=rs.filter(r=>r.clock!=null&&!r.targets.length);
  const out=rs.map(r=>{
    const mine=clocks.filter(c=>c.at>=r.at&&c.end<=r.at+r.text.length), its=mine.filter(c=>!free.has(c)).map(c=>c.min!);
    /* the order of a day, for one the line names and leaves out: a time earlier than every brief's, step's and take-off's of the
       line is likely its in-time ("VL 0900 - 1240 T/O") */
    if(r.clock==null&&!r.malformed&&its.length)for(const c of mine)if(free.has(c)&&its.every(e=>later(e,c.min)))r.targets.forEach(x=>at(x,c.min!));
    /* several formations with an unnamed in-time later than the wave's are told of it; one takes it (`choose`) */
    if(r.clock!=null&&r.targets.length>1&&!r.named)for(const w of wave)if(later(r.clock,w.clock))r.targets.forEach(x=>at(x,w.clock!));
    /* one whose own brief is before the in-time he is given: "RU IN TIME 1030, VL BRIEF 1020" */
    if(r.clock!=null)for(const c of r.targets.length?r.targets:css)for(const t of briefsOf(s,row,c,r))if(later(r.clock,t))at(c,t);
    const spare=mine.filter(c=>!used.has(c.at)&&!over(c)&&!ownBrief(s,css,c));
    return {spare:spare.map(c=>c.min!),loose:[...spare.filter(c=>free.has(c)).map(c=>c.min!),...unheld(r)],open,past,onward,waves};
  });
  return out.map(x=>({alt,...x}));
}
/* the times of one formation's own briefs, steps and take-offs in one reading's words: his name stands alone with each in its part of the line */
function briefsOf(s:string,row:readonly Tok[],c:string,r:Reading):number[]{
  const cs=c.toUpperCase(), ends=(x?:Tok)=>!x||(x.k==='stop'&&!bracket(s,x));
  return row.flatMap((t,i)=>{
    if(t.k!=='time'||t.min==null||t.at===r.time?.at||t.at<r.at||t.end>r.at+r.text.length)return []; let a=i, z=i; while(!ends(row[a-1]))a--; while(!ends(row[z+1]))z++;
    const part=row.slice(a,z+1), names=part.filter(x=>x.k==='name'); return names.length&&names.every(x=>x.cs===cs)&&part.filter(x=>x.k==='time').length===1&&part.some(x=>x.k==='event')?[t.min]:[];
  });
}
/* a brief, a step or a take-off that may be only talked of, in words on no list ("0900 VL BRIEF CANX"): it has a word beside it and no
   time, one stands before it and none after. Read so for the note alone; null where there is none */
function onlyTalked(row:Tok[]):Tok[]|null{
  const next=(i:number,d:number)=>{let j=i+d;while(row[j]&&(row[j]!.k==='small'||row[j]!.k==='plus'))j+=d;return row[j]?.k;}; let any=false;
  const out=row.map((t,i)=>{
    const near=[next(i,1),next(i,-1)];
    if(t.k!=='event'||t.idle===true||near.includes('time')||!near.includes('word')||!row.slice(0,i).some(x=>x.k==='time'&&x.min!=null)||row.slice(i+1).some(x=>x.k==='time'))return t;
    any=true; return {...t,idle:true as const};
  });
  return any?out:null;
}
/* a time straight beside BRIEF, STEP or T/O, but for marks, AT, IS and the formations' names (D4458) */
const EVENTS='(?:(?:MASS|MET|JOINT)\\s+)?(?:BRIEF(?:S|ING)?|STEP|T\\/O|TAKE[\\s-]?OFF)', EVENT_BEFORE=new RegExp('(?:^|[^A-Za-z0-9])'+EVENTS+'(?:\\s+(?:AT|IS))?[^A-Za-z0-9]*$','i'), EVENT_AFTER=new RegExp('^[^A-Za-z0-9]*'+EVENTS+'(?![A-Za-z0-9])','i');
const nameless=(s:string,css:readonly string[],a:number,b:number)=>namesIn(s,css,[]).filter(n=>n.at>=a&&n.end<=b).reduceRight((x,n)=>x.slice(0,n.at-a)+x.slice(n.end-a),s.slice(a,b));
const besideEvent=(s:string,css:readonly string[],c:LineClock)=>{const x=stretchOf(s,c);return EVENT_BEFORE.test(nameless(s,css,0,x.at))||EVENT_AFTER.test(nameless(s,css,x.end,s.length));};
/* the whole of a stretch written close, for a brief that lasts: "1020-1050 BRIEF". Not "0900 - 1240 T/O", which may be an in-time and a take-off */
function stretchOf(s:string,c:LineClock):Span{
  const all=lineClocks(s), close=(a?:Span,b?:Span)=>!!a&&!!b&&/^(?:[-\u2013\u2014]|\s+TO\s+)$/i.test(s.slice(a.end,b.at)); let i=all.findIndex(x=>x.at===c.at), j=i;
  while(close(all[i-1],all[i]))i--; while(close(all[j],all[j+1]))j++; return {at:all[i]!.at,end:all[j]!.end};
}
/* …and plainly that one's: the word stands straight before it, or straight after it with nothing said of it ("1155 STEP", not "0900 VL BRIEF CANX" or "0900 T/O SAME") */
const PLAIN_AFTER=new RegExp(EVENT_AFTER.source+'\\s*(?:$|[,;.)/|]|\\d)','i');
/* …and with nothing but a formation's name before the word in its part of the line: "MET BRIEF 0830. VL IN TIME 0900", not "WX BRIEF 0830", nor one that may be the brief of who is in later ("VL IN TIME 1030, BRIEF 1020") */
const OWN_BRIEF=new RegExp('(?:^|[,.;()\\n|]|\\s[/\\u2013\\u2014-]\\s)\\s*'+EVENTS+'(?:\\s+(?:AT|IS))?[\\s:]*$','i');
const ownBrief=(s:string,css:readonly string[],c:LineClock)=>{const x=stretchOf(s,c), to=s.slice(0,x.at), part=Math.max(...[...to.matchAll(/[,.;()\n|]|\s[/\u2013\u2014-]\s/g)].map(y=>y.index),0), names=namesIn(s,css,[]);
  return OWN_BRIEF.test(nameless(s,css,0,x.at))&&((!names.some(n=>n.end<=x.at)&&!lineClocks(s).some(y=>y.min!=null&&y.end<=x.at))||names.some(n=>(n.at>=part&&n.end<=x.at)||(n.at>=x.end&&!s.slice(x.end,n.at).trim())));};
const plainEvent=(s:string,css:readonly string[],c:LineClock)=>{const x=stretchOf(s,c);return EVENT_BEFORE.test(nameless(s,css,0,x.at))||PLAIN_AFTER.test(s.slice(x.end));};
/* ONE ROW, SEVERAL READINGS: cut where the next begins, marks and AND left hanging taken off; only where each part, read by
   itself, still says the same, so a row reads alike cut or whole and is never cut again. Not where a formation's name does not stand plainly beside
   its time (`beside`): each half would look plain, and the note be lost. Kept whole, the row is read again at every asking, after a reload too.
   Nor where a part would be a scrap, no time and no IN TIME in it: "VL" of "VL WX, RU NOTAMS, IN TIME 0900" */
const told=(r:Reading)=>JSON.stringify([r.targets,r.clock,r.malformed,r.event]);
/* a cut leaves no scrap: both halves of a bracket it parts go, and at its end the marks and joining words that led on to the next */
function tidy(s:string,all:readonly Reading[]){
  const open:number[]=[], lone=new Set<number>(), part=(at:number)=>Math.max(0,all.filter(r=>r.at<=at).length-1);
  [...s].forEach((c,at)=>{if(c==='(')open.push(at);else if(c===')'){const from=open.pop();if(from==null){if(part(at)<all.length-1&&/^\)[\s,;/&+-]*$/.test(s.slice(at,all[part(at)+1]!.at)))lone.add(at);}else if(part(from)!==part(at))lone.add(from).add(at);}});
  return all.map((r,i)=>{
    const t=[...r.text].filter((_,k)=>!lone.has(r.at+k)).join('').trim();
    return i<all.length-1?t.replace(/(?:[\s,;/&+(\u2013-]|\b(?:AND|N|EXCEPT|BUT|THEN))+$/i,''):t;
  });
}
/* …nor where the wave's own time is only a remark's, and the line has an earlier one: "MEETING 1130 VL AND EVERYONE IN BY 0900" */
const wavesRemark=(r:Reading,all:readonly Reading[],css:readonly string[])=>!r.targets.length&&r.aside&&all.some(x=>later(r.clock,x.clock))&&css.some(c=>!all.some(x=>x.targets.includes(c)));
const scrap=(r:Reading)=>r.clock==null&&!r.says&&!r.malformed&&!r.event&&!r.rallyAfter&&!/\d|TB[CDA]/i.test(r.text);
export function pieces(s:string,css:readonly string[]):string[]{
  const all=readings(s,css); if(all.length<2||all.some(r=>r.held||r.whose.length>0||scrap(r)||wavesRemark(r,all,css))||new Set(all.map(r=>r.at)).size<all.length)return [s];
  /* nor where a time further on may be an earlier one of a formation's (`onwardOf`), or one beside nobody's name his (`lentOf`): cut, its halves would not show it */
  const row=words(s,css), onward=onwardOf(s,css,row,all), now=timesOf(all,css); if(lentOf(css,row,all).length||css.some((c,i)=>{const t=onward[c.toLowerCase()];return t!=null&&(now[i]==null||later(now[i]!,t));}))return [s];
  const parts=tidy(s,all);
  return parts.every((p,i)=>{const one=readings(p,css);return one.length===1&&told(one[0]!)===told(all[i]!)&&!one[0]!.whose.length&&(one[0]!.aside||!all[i]!.aside)&&(one[0]!.another||!all[i]!.another);})?parts:[s];
}
/* what the box's join asks of one row, or of several put together */
export function readRow(text:string,css:readonly string[]){
  const all=readings(text,css), one=all.find(r=>r.clock!=null)??all[0]!;
  return {...one,targets:css.filter(c=>all.some(r=>r.targets.includes(c))),says:all.some(r=>r.says),event:all.every(r=>r.event),timed:all.some(r=>r.timed),spent:all.some(r=>r.spent)};
}
/* THE READINGS OF ONE LINE, in order: one, or one a formation. The one door; no caller takes a time from a line by hand.
   EVERY TYPED LINE IS AN IN-TIME, WHATEVER ITS WORDS (owner D1995, 11 Nov 26 — "we should just recognise that time as an in time.
   Rally time will be in the rally box … Just use the earliest time"; over D1034's "a typed line that still says RALLY stays a
   rally", 19 Oct 26 — the later wins, D90), but for a line only about a brief, a step or a take-off (D4458). A line with an in-time —
   "09:00H: RALLY", "VL RALLY 08:30" and "RALLY AFTER IN TIME 07:00" alike — is one for the formation it names or the whole wave (D500,
   D505 unchanged); the rally is each formation's own R box alone; the report is the earlier of the two (D506). A line with none is no
   instruction at all: "RALLY AFTER IN TIME" typed alone makes no rally to resolve. `immediate` stays on the line's record but never
   speaks. */
export function readLine(value:any,css:readonly string[],index=0):ReportingLine[]{
  /* one place is bold once: a formation put in at the wave's time (`choose`) has none of its own ("IN TIME 0900, VL BRIEF 1020, IN TIME 1000"), nor has
     a name two readings share */
  const rs=readings(String(value??''),css), drawn=new Set<number>(), once=(x:Span)=>!drawn.has(x.at)&&!!drawn.add(x.at), places=new Map<Reading,{time:Span|null,names:Span[]}>();
  for(const held of [false,true])for(const r of rs)if(r.held===held){const time=r.time&&once(r.time)?{...r.time}:null;places.set(r,{time,names:(time?r.names.filter(once):r.names).map(x=>({...x}))});}
  return rs.map(r=>({index,text:r.text,clock:r.clock,activities:(r.clock!=null?['inTime']:[]) as Activity[],targets:[...r.targets],immediate:r.clock==null&&immediateWord.test(r.text),
    malformed:r.malformed,slip:r.slip,remark:r.another&&r.named,aside:r.aside&&!r.held,lent:r.lent,whose:r.held?[]:[...r.whose],spoke:[...r.spoke],...places.get(r)!,says:r.says,event:r.event,rallyAfter:r.rallyAfter}));
}
