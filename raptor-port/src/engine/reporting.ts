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
interface Span { at:number; end:number }
interface Name extends Span { cs:string }
const esc=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export const callsignsOf=(w:any):string[]=>[...new Set<string>(((w&&w.formations)||[]).map((f:any)=>String(f.cs??'').trim()).filter(Boolean))];
const found=(re:RegExp,s:string)=>[...s.matchAll(re)].map((m:any)=>({at:m.index+m[1].length,end:m.index+m[0].length,word:m[0].slice(m[1].length).toUpperCase() as string}));
function namesIn(s:string,css:readonly string[],clocks:LineClock[]):Name[]{
  if(!css.length)return [];
  const re=new RegExp('(^|[^A-Za-z0-9])(?:'+[...css].sort((a,b)=>b.length-a.length).map(esc).join('|')+')(?![A-Za-z0-9])','gi');
  return found(re,s).filter(n=>!clocks.some(c=>c.at<n.at&&c.end>n.at)).map(n=>({at:n.at,end:n.end,cs:n.word}));
}
const clocksIn=(s:string,css:readonly string[])=>{
  const all=lineClocks(s); if(!css.some(c=>/\d/.test(c)))return all;
  const names=namesIn(s,css,all); return all.filter(c=>!names.some(n=>c.at>=n.at&&c.at<n.end));
};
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
/* ONE READING. A stored line gives one, or one a piece where it names two formations each with its own in-time (D4444), the
   pieces sharing the line's number. `time` and `names` are places in the STORED line, for the bold (D4423, D4460). `says`: it
   says IN TIME (not the one inside RALLY AFTER IN TIME). `event`: only about a brief, a step or a take-off (D4458). */
export interface ReportingLine {
  index:number; text:string; clock:number|null; activities:Activity[];
  targets:string[]; immediate:boolean; malformed:boolean;
  time:Span|null; names:Span[]; says:boolean; event:boolean; rallyAfter:boolean;
}
/* `fails`: which of the wave's formations the note is about (their places); a line naming nobody gives ONE note for all of
   them. `waits`: told only once the box is left (D4462), so the box being typed in can leave it out. */
export interface ReportingIssue {
  gi:number; li:number; lines:number[]; code:'REPORT_ORDER'|'REPORT_UNRESOLVED'|'REPORT_EARLY';
  msg:string; blocking:boolean; fails?:number[]; waits?:boolean;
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
   Marks after it are no words ("10,", "10 -"). "RU IN TIME 10 WX" and "10-12" are none of these, so their note waits (D4457). */
const HOUR='\\d{1,2}(?:\\s*[HL])?[^A-Za-z0-9]*$', SAID='(?:^|[^A-Za-z0-9])IN[\\s-]*TIME\\s*';
const bareHour=new RegExp(SAID+HOUR,'i'), hourRow=new RegExp('^\\s*'+HOUR,'i'), endsInTime=new RegExp(SAID+'$','i');
/* every clock and every try at one, taken out to see whether a line has words of its own: the h of "8h00" is none */
const TRIED=[new RegExp(SLIP,'gi'),CLOCK,...ATTEMPTS.map(re=>new RegExp(re.source,'gi')),new RegExp(LEAD+'(?:'+FIG+'|'+BARE+TAIL+')(?:\\s*[HL](?![A-Za-z0-9]))?','gi'),new RegExp('^(\\s*)'+HOUR,'i')];
const immediateWord=bounded('RALLY[ \\t]+AFTER[ \\t]+IN(?:[ \\t-]+TIME|TIME)?');

/* ==== THE ONE READER OF AN IN-TIME LINE ([INTIME-ONE-RULE], 23 Dec 26; D4444, D4445, D4456 to D4464) ====
   Crew rest, OIL, the bold, the sort, the header, the notes, the cut and the join all ask it, so none can name another time.
   In order: SCAN finds the marks of a line; EVENTTIMES gives a brief, a step and a take-off their times; READPIECE takes the
   in-time from what is left; CUT makes two pieces of a row with two formations' in-times. The callsigns are a required
   argument, for a brief's time may stand beyond one ("BRIEF RU 1020"). The plan:
   docs/superpowers/plans/2026-12-23-intime-one-rule-plan.md, section 12 over 11 over 1 to 10. */
interface Event extends Span { shared:boolean; first:boolean }
interface Scan { s:string; times:LineClock[]; names:Name[]; says:Span[]; rallyAfter:boolean; events:Event[]; opener:LineClock|undefined;
  after:(i:number,words?:RegExp|null,names?:boolean,also?:Span[])=>number }
const SAYS=/(^|[^A-Za-z0-9]|\d(?:[HL]|\s?HRS?)?)IN[\s-]*TIME(?![A-Za-z])/gi, RALLY=/(^|[^A-Za-z0-9])RALLY(?![A-Za-z0-9])/gi,
  RALLY_AFTER=/(^|[^A-Za-z0-9])RALLY\s+AFTER\s+IN(?:[\s-]*TIME)?(?![A-Za-z])/gi,
  EVENT=/(^|[^A-Za-z0-9])(?:BRIEF(?:S|ING)?|STEP|T\/O|TAKE[\s-]?OFF)(?![A-Za-z0-9])/gi;
const AT_IS=/(?:AT|IS)(?![A-Za-z0-9])/iy, AT_IS_FOR=/(?:AT|IS|FOR)(?![A-Za-z0-9])/iy, OWN=/(?:IN[\s-]*TIME|IN|AT|IS|\d{1,2}\s*-?SHIPS?)(?![A-Za-z])/iy,
  TO_NAME=/(?:IN[\s-]*TIME|FOR|AND|(?:FIRST|SECOND|THIRD|FOURTH|FIFTH|NIGHT|\d(?:ST|ND|RD|TH))\s+WAVE|WAVE\s*\d{1,2}|\d{1,2}\s*-?SHIPS?)(?![A-Za-z])/iy;
const MARKS=/[^A-Za-z0-9]+/y, FIGLABEL=/\d+:\s*/y, OPENS=/^[^A-Za-z0-9]*(?:W(?:AVE)?\s*(?:\d{1,2}\s*[:\s]\s*)?)?(?:\d+:\s*)?$/i;
/* two times or two words that share a place, and the two ends of one stretch of time */
const PAIR=/^\s*(?:[/&]|AND)\s*$/i, PLUS=/^\s*\+\s*$/, RANGE=/^\s*(?:[-\u2013\u2014]|TO)\s*$/i;
const upTo=(re:RegExp,s:string,i:number)=>{re.lastIndex=i;const m=re.exec(s);return m&&m[0]?i+m[0].length:-1};
function scan(s:string,css:readonly string[]):Scan{
  const all=lineClocks(s), inAny=(x:Span,ys:Span[])=>ys.some(y=>x.at>=y.at&&x.at<y.end);
  const rallies=found(RALLY_AFTER,s), says=found(SAYS,s).filter(n=>!inAny(n,rallies));
  const names=namesIn(s,css,all).filter(n=>!says.some(i=>n.at<i.end&&n.end>i.at)), times=all.filter(c=>!inAny(c,names));
  const events:Event[]=found(EVENT,s).filter(e=>!inAny(e,names)).map(e=>({at:e.at,end:e.end,shared:false,first:false}));
  /* A word joined to IN TIME or RALLY by a slash, & or AND shares its time and takes none ("IN TIME/BRIEF 0900"), and one
     joined to such a word the same; a + only before IN TIME ("BRIEF + IN TIME"). `first`: it stands before its partner. */
  const partners:{x:Span,first:boolean|null,plus:boolean}[]=[...says.map(x=>({x,first:null,plus:true})),...found(RALLY,s).map(x=>({x,first:null,plus:false}))];
  for(let more=true;more;){ more=false;
    for(const e of events)if(!e.shared)for(const p of partners){
      const under=p.x.end<=e.at&&PAIR.test(s.slice(p.x.end,e.at)), over=e.end<=p.x.at&&(PAIR.test(s.slice(e.end,p.x.at))||(p.plus&&PLUS.test(s.slice(e.end,p.x.at))));
      if(under||over){e.shared=more=true;e.first=p.first??over;partners.push({x:e,first:e.first,plus:false});break;}
    }
  }
  /* on from i over marks, a figure's label ("10: 0900") and, as asked, names and small words: where it stops */
  const after:Scan['after']=(i,words,overNames=true,also=[])=>{
    for(;;){
      if(times.some(t=>t.at===i&&t.min!=null))return i;
      // eslint-disable-next-line react-doctor/js-index-maps -- the names and words of one typed line, one or two of each: a map would cost more than the look
      const from=i, hop=(overNames&&names.find(n=>n.at===i))||also.find(x=>x.at===i);
      if(hop)i=hop.end;
      else{ const l=upTo(FIGLABEL,s,i); i=l>0&&times.some(t=>t.at===l)?l:Math.max(i,upTo(MARKS,s,i),words?upTo(words,s,i):-1); }
      if(i===from)return i;
    }
  };
  const open=times.filter(t=>OPENS.test(s.slice(0,t.at)));
  return {s,times,names,says,rallyAfter:rallies.length>0,events,opener:open.find(t=>t.min!=null)??open[0],after};
}
/* A TRY: something standing where a time would, that is no time (D4445). Looked for only where one would stand. A date is none,
   nor a count ("2 SHIPS"). `late` is straight after IN TIME or a formation's name: a stand-in, a bare colon, a bare figure
   that ends the line or has a mark after it, and TWO figures whatever follows. */
const END='(?![A-Za-z0-9]|:\\d)', TB=/TB[CDA](?![A-Za-z0-9])/iy;
const DATE=/(?:\d{1,2}\/\d{1,2}(?![\d:])|\d{1,2}[.-]\d{1,2}[.-]\d{2,4}(?!\d)|\d{1,2}(?:ST|ND|RD|TH)?\s*(?:JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUNE?|JULY?|AUG(?:UST)?|SEPT?(?:EMBER)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?)(?![A-Za-z]))/iy;
const SHAPES=['\\d{1,2}(?:[.;,-]\\d{2}|[.,](?:\\d{3,4}|\\d{1,2}:\\d{2}))(?!\\d)(?:\\s?[AP]M|[HLZ])?'+END,'\\d{1,2} \\d{2}(?:\\s?[HL])?'+END,'\\d{1,2}:\\d(?!\\d)','\\d{1,2}:\\d{3,}','\\d{1,2}:\\d{2}[A-Z]+','\\d{3,4}[A-Z]+','\\d{5,}[A-Z]*',
  '(?=[\\dO:]*\\d)(?=[\\d:]*O)[\\dO]{1,2}:?[\\dO]{2}[HL]?'+END,'\\d{1,2}\\s?[AP]M'+END,'\\d{1,2}\\s?[HL]'+END,'\\d{1,2}H\\d{2}'].map(x=>new RegExp(x,'iy'));
const LATE=[TB,/\d{1,2}:(?!\d)/iy,/\d{1,2}(?=\s*(?:HRS?\s*)?(?:$|[^A-Za-z0-9\s:](?![A-Za-z])))/iy,/\d{2}(?![\dA-Za-z:])/iy];
const tryAt=(s:string,i:number,late:boolean)=>{
  if(upTo(DATE,s,i)>0)return -1;
  for(const re of late?[...SHAPES,...LATE]:SHAPES){const e=upTo(re,s,i);if(e>0)return e;}
  return -1;
};
/* the last try before `to` that nothing but what `reaches` allows parts from it */
const tryBefore=({s,times}:Scan,from:number,to:number,bare:boolean,reaches:(end:number)=>boolean):Span|null=>{
  for(let i=from;i<to;i++){
    if(!/[\dO]/i.test(s[i]!)||(i&&/[A-Za-z0-9]/.test(s[i-1]!))||times.some(t=>i>=t.at&&i<t.end))continue;
    let e=tryAt(s,i,false); if(e<0&&bare&&upTo(DATE,s,i)<0)e=upTo(LATE[3]!,s,i);
    if(e>0&&e<=to&&reaches(e))return {at:i,end:e};
  }
  return null;
};
/* THE TIMES OF A BRIEF, A STEP AND A TAKE-OFF (D4458), which are nobody's in-time: found first, and not looked at again.
   A time straight after the word is its own; with none there, the nearest before it, whatever words stand between
   ("1020H: MASS BRIEF"), so in "VL 1240 T/O RU 1000" the 1000 is RU's; but a formation's own time before BRIEF stays its own
   ("VL 0900 BRIEF RU 1020"). A comma straight after the word parts it from the next time where one stands before it
   ("1020H: MASS BRIEF, 0900 VL").
   In a line that says IN TIME each word takes one, and one before it only where no IN TIME, name, + or comma stands in those
   words, and never one straight after IN TIME; a comma parts them ("VL IN TIME, 1020H: MASS BRIEF"). In any other line it
   takes every time up to the next such word, or to a formation first named after the word's own time ("BRIEF 1020 VL 0900");
   a formation named straight before the word, or straight after it and before its time, makes a list of its times
   ("VL T/O 1240 RU 1340").
   Asked from the last word back, so of "1020 BRIEF 1155 STEP" each has the time it stands beside. */
function eventTimes(z:Scan):Span[]{
  const {s,times,names,says,after}=z, own=z.events.filter(e=>!e.shared), out:Span[]=[];
  if(!own.length)return out;
  const free=(t:Span)=>!out.some(o=>t.at>=o.at&&t.at<o.end), only=(a:number,b:number)=>a<=b&&!/[A-Za-z0-9]/.test(s.slice(a,b));
  /* in a line that says IN TIME: may this word take that time before it */
  const reaches=(t:Span,e:Span)=>after(t.end)>=e.at||!(/[,;+]/.test(s.slice(t.end,e.at))||[...names,...says].some(n=>n.at>=t.end&&n.at<e.at));
  /* a line that opens with its in-time writes the time first, so a time standing after a name there is not that name's */
  const leads=!!z.opener&&!own.some(e=>says.length?reaches(z.opener!,e):only(z.opener!.end,e.at));
  const past=(i:number)=>{const tb=upTo(TB,s,i);return tb>0?after(tb,AT_IS,false):i;};   // over TBC, as the reading goes
  const afterSays=new Set(says.map(i=>({i,at:past(after(i.end,AT_IS_FOR))})).filter(({i,at})=>!/[,;+]/.test(s.slice(i.end,at))).map(x=>x.at)), kept=(t:Span)=>!leads&&afterSays.has(t.at);
  const beside=(a:number,b:number)=>a<=b&&/^(?:[^A-Za-z0-9,;+]|\b(?:AT|IS|IN|\d{1,2}\s*-?SHIPS?)\b)*$/i.test(s.slice(a,b));
  const named=(t:Span,ahead:boolean)=>names.some(n=>(ahead&&beside(n.end,t.at))||beside(t.end,n.at));
  /* the time before the k-th word that may be its own */
  const before=(k:number):LineClock|null=>{
    const e=own[k]!, p=times.filter(t=>t.end<=e.at).at(-1);
    if(!p||!free(p)||(says.length&&(kept(p)||!reaches(p,e))))return null;
    if(named(p,!leads)&&/[,;+]/.test(s.slice(p.end,e.at)))return null;   // "VL 0900 + MASS BRIEF" is VL's
    return k&&after(own[k-1]!.end,AT_IS)===p.at&&!before(k-1)?null:p;   // the word before has it
  };
  /* with the other end of its stretch ("1020-1050"), and before the words "BRIEF/STEP" both of "1020/1155" */
  const take=(t:LineClock,k=0)=>{
    let more=0; for(let j=k;j>0&&PAIR.test(s.slice(own[j-1]!.end,own[j]!.at));j--)more++;
    const i=times.indexOf(t), gap=(j:number)=>s.slice(times[j]!.end,times[j+1]!.at); out.push(t);
    for(let j=i;times[j+1]&&RANGE.test(gap(j));j++)out.push(times[j+1]!);
    for(let j=i-1;j>=0&&!kept(times[j]!)&&(RANGE.test(gap(j))||(more-->0&&PAIR.test(gap(j))));j--)out.push(times[j]!);
  };
  for(let k=own.length-1;k>=0;k--){
    const e=own[k]!, i=after(e.end,AT_IS), end=own[k+1]?.at??s.length;
    const p=before(k), its=!!p&&named(p,!leads), parted=!!p&&!its&&/^[^A-Za-z0-9]*[,;]/.test(s.slice(e.end))&&!/[,;+]/.test(s.slice(p.end,e.at));   // `its`: a formation's own
    const seg=parted?[]:times.filter(t=>says.length?t.at===i:t.at>=e.end&&t.at<end), a=seg.find(free);
    if(a&&says.length){ take(p&&says.some(n=>after(a.end,AT_IS_FOR)===n.at)?p:a); continue; }   // "0800H BRIEF, 0540H IN TIME"
    if(a){
      const first=names.find(n=>n.at>=e.end), starts=!!first&&only(e.end,first.at);   // a name stands straight after the word
      /* the time before is the word's: "1020 BRIEF 0900 VL", and "VL 1240 T/O RU 1000", where RU starts words of its own */
      const by=!!p&&only(p.end,e.at), flip=!!p&&p.min!=null&&!names.some(n=>n.at>=p.end&&n.at<e.at)&&(its?by&&starts&&!/^BRIEF/i.test(s.slice(e.at)):starts||(by&&named(a,true))), t0=flip?p!:a;
      /* a list, but not after a formation that has given its own time: "0900 VL BRIEF 1020 RU 1000" */
      const list=!flip&&(starts||names.some(n=>beside(n.end,e.at)&&!(leads&&times.some(t=>beside(t.end,n.at)))));
      const stop=list?undefined:names.find(n=>n.at>=t0.end), then=own[k+1];
      take(t0);
      /* nor one the next word left to the formation it stands against: "VL BRIEF 1020 RU 1000 BRIEF 1120" */
      seg.forEach(t=>{if(free(t)&&!(stop&&(t.at>=stop.at||only(t.end,stop.at)))&&!(then&&only(t.end,then.at)&&named(t,true)))out.push(t);});
      continue;
    }
    const t=seg.length||parted?-1:tryAt(s,i,false);
    if(t>0){out.push({at:i,end:t});continue;}
    /* its own time is a later word's ("VL 0900 BRIEF 1020 STEP") or not known yet ("BRIEF TBC"): a formation's time before it
       stays the formation's. Not where the later word's is a formation's too: "VL 1240 T/O RU 1340 T/O" are two take-offs */
    if(p){ if(!(its&&(seg.length?!named(seg[0]!,true):tryAt(s,i,true)>0)))take(p,k); continue; }
    const b=tryBefore(z,0,e.at,false,x=>only(x,e.at)); if(b)out.push(b);
  }
  return out;
}
interface Reading { text:string; clock:number|null; time:LineClock|null; names:Name[]; targets:string[]; says:boolean; event:boolean; rallyAfter:boolean; timed:boolean; malformed:boolean; spent:boolean }
/* WHICH TIME (D4445), of one piece: the one that opens the line, else the one beside IN TIME, else the first */
function readPiece(s:string,css:readonly string[]):Reading{
  const z=scan(s,css), {times,says,after,opener}=z, spent=eventTimes(z), own=z.events.filter(e=>!e.shared), shared=z.events.filter(e=>e.shared);
  const free=(i:number)=>!spent.some(x=>i>=x.at&&i<x.end), left=times.filter(t=>free(t.at)), o=opener&&free(opener.at)?opener:null;
  let hit:LineClock|null=null, unread=false;
  const land=(t:LineClock)=>{if(t.min!=null)hit=t;else unread=true;};
  if(o&&(o.min!=null||!says.length))land(o);
  else if(says.length){
    for(const n of says){   // after IN TIME
      const i=after(n.end,AT_IS_FOR,true,shared); if(!free(i))continue;
      // eslint-disable-next-line react-doctor/js-index-maps -- the times of one typed line, two or three, and nearly always one IN TIME
      const t=left.find(x=>x.at===i); if(t){land(t);break;}
      const tb=upTo(TB,s,i);   // TBC is no time: one straight after it is the line's
      if(tb>0){const j=after(tb,AT_IS,false),u=left.find(x=>x.at===j&&x.min!=null);if(u)hit=u;else unread=true;break;}
      if(tryAt(s,i,true)>0){unread=true;break;}
    }
    if(!hit&&!unread)for(const n of says){   // before it
      const t=left.filter(x=>x.end<=n.at).at(-1); if(t&&after(t.end,AT_IS_FOR)>=n.at){land(t);break;}
    }
    /* a try that opens the line stops it only here: a time beside IN TIME came first ("23.12 VL IN TIME 0900") */
    if(!hit&&!unread){const i=Math.max(0,upTo(/[^A-Za-z0-9]*(?:W(?:AVE)?\s*\d{1,2}\s*:\s+)?/iy,s,0));if(o||(free(i)&&tryAt(s,i,false)>0))unread=true;}
  }
  if(!hit&&!unread)hit=left.find(t=>t.min!=null&&!(says.length&&own.some(e=>e.end<=t.at)))??null;
  /* "BRIEF/IN TIME 1020/0900": which is which cannot be known */
  const h=hit as LineClock|null, mixed=!!h&&shared.some(e=>e.first)&&left.some(t=>t.at>=h.end&&/^(?:[\s/&,-]|AND)*$/i.test(s.slice(h.end,t.at)));
  if(mixed){hit=null;unread=true;}
  const got=hit as LineClock|null;
  /* TOLD AT ONCE (D4462): a try by the tests that told one before this rule, asked of what is left once the times that were
     read or spent, and a callsign's own figures, are taken out. Every other line with no in-time waits for its note. */
  let malformed=false;
  if(!got){
    const bare=[...spent,...times.filter(t=>t.min!=null),...z.names.filter(n=>/\d/.test(n.cs))].reduce((t,x)=>t.slice(0,x.at)+' '.repeat(x.end-x.at)+t.slice(x.end),s);
    malformed=ATTEMPTS.some(re=>re.test(bare))||(saysInTime.test(bare)&&halfTyped.test(bare))||bareHour.test(bare);
  }
  const up=new Set(z.names.map(n=>n.cs));
  return {text:s,clock:got?got.min:null,time:got,names:z.names,targets:css.filter(c=>up.has(c.toUpperCase())),says:says.length>0,event:own.length>0&&!says.length,
    rallyAfter:z.rallyAfter&&!says.length,timed:!!got||malformed,malformed,spent:spent.length>0};
}
/* ONE ROW, TWO FORMATIONS, EACH WITH ITS OWN IN-TIME (D4444): where the second begins, or null. Names side by side are one
   group ("VL/RU"). Cut before a group with a new name where both sides say IN TIME, or each side has a time or a try of its
   own against its name and nothing but marks, AND, THEN or BUT stands since the last time, or a comma or a slash before the name.
   A formation with a time of its own is cut off, too, from one before it that has only a brief's, a step's or a take-off's time
   ("VL 1240 T/O RU 1000"), or that one would be given it. */
interface Group extends Span { cs:string[] }
function cutAt(s:string,css:readonly string[]):number|null{
  const z=scan(s,css), {names,says,after}=z; if(!names.length)return null;
  const spent=eventTimes(z), free=(i:number)=>!spent.some(x=>i>=x.at&&i<x.end), T=z.times.filter(t=>free(t.at)), G:Group[]=[];
  for(const n of names){const g=G.at(-1);if(g&&/^(?:[^A-Za-z0-9]|\bAND\b)*$/i.test(s.slice(g.end,n.at))){g.end=n.end;g.cs.push(n.cs);}else G.push({at:n.at,end:n.end,cs:[n.cs]});}
  /* the row writes each time before its name. One that opens "IN TIME 0900" does so only if its last name has no time after it */
  const g0=G[0]!, t0=T[0], tail=after(G.at(-1)!.end,OWN,false), leads=!!t0&&t0.at<g0.at&&!(T.some(t=>t.at===tail)&&says.some(n=>after(n.end,AT_IS_FOR,false)===t0.at));
  // eslint-disable-next-line react-doctor/js-set-map-lookups -- the callsigns written side by side in one line, one or two
  const next=(g:Group)=>G.find(x=>x.at>g.at&&x.cs.some(c=>!g.cs.includes(c)));
  /* the time or try standing at i, unless the row writes its times first and it is the next formation's */
  const stands=(i:number,g:Group):Span|null=>{
    if(!free(i))return null;
    const t=T.find(x=>x.at===i), e=t?t.end:tryAt(s,i,true), n=next(g); if(e<0||(n&&i>=n.at))return null;
    return leads&&n&&after(e,TO_NAME,false)>=n.at?null:{at:i,end:e};
  };
  const own=(g:Group)=>stands(after(g.end,OWN,false),g), saysNext=(g:Group)=>says.some(n=>n.at===after(g.end,null,false));
  const before=(g:Group):Span|null=>{
    const p=G.filter(x=>x.at<g.at).at(-1), t=T.filter(x=>x.end<=g.at).at(-1);   // past the name before: "VL 2 10 RU"
    if(t&&after(t.end,TO_NAME,false)>=g.at)return t;
    const b=tryBefore(z,p?p.end:0,g.at,true,e=>after(e,TO_NAME,false)>=g.at); return b&&free(b.at)?b:null;
  };
  /* one same word between name and time on both sides: "VL RALLY 0830 RU RALLY 0930" */
  const via=(g:Group)=>{const m=/^[^A-Za-z0-9]*([A-Za-z]+)/.exec(s.slice(g.end)); if(!m)return null; const i=after(g.end+m[0].length,AT_IS,false); return T.some(t=>t.at===i)?m[1]!.toUpperCase():null;};
  /* a wave's label goes with the time it stands before ("0900 VL, WAVE 1: 1000 RU") */
  const labelled=(p:number)=>/W(?:AVE)?\s*\d{1,2}\s*:\s*$/i.exec(s.slice(0,p))?.index??p;
  const clear=(q:number,g:Group,event=false)=>{
    const p=labelled(q);
    const to=next(g)?.at??s.length, right=z.events.some(e=>e.at>=g.end&&e.at<to)&&spent.some(x=>x.at>=g.end&&x.at<to);
    const from=Math.max(0,...[...T,...says,...(right||event?spent:[]),...(event?z.events:[]),...G.map(own).filter((x):x is Span=>!!x)].map(x=>x.end).filter(e=>e<=p));
    const mid=names.filter(n=>n.at>=from&&n.end<=p).reduceRight((x,n)=>x.slice(0,n.at-from)+x.slice(n.end-from),s.slice(from,p));
    return /^(?:[^A-Za-z0-9]|\b(?:AND|THEN|BUT)\b)*$/i.test(mid)||/[,;/](?:[^A-Za-z0-9]|\b(?:AND|THEN|BUT)\b)*$/i.test(mid);
  };
  const cut=(p:number)=>/[A-Za-z0-9]/.test(s.slice(0,labelled(p)))?labelled(p):null;
  /* a whole wave's in-time before the first name is a line of its own: "IN TIME 0900 RU 1000" */
  const lastSays=says.filter(n=>n.end<=g0.at).at(-1);
  if(lastSays){
    const b=own(g0)?null:before(g0), mine=b&&T.some(t=>t.min!=null&&t.end<=b.at)&&b.at>=lastSays.end?b:null, p=mine?mine.at:g0.at;
    if(T.some(t=>t.min!=null&&t.end<=p)&&(saysNext(g0)||((own(g0)||mine)&&clear(p,g0))))return cut(p);
  }
  const have=new Set(g0.cs), seen=[g0];
  for(const g of G.slice(1)){
    if(!g.cs.every(c=>have.has(c))){
      const to=next(g)?.at??s.length, mineAfter=own(g)||says.some(n=>n.at>=g.end&&n.at<to&&stands(after(n.end,AT_IS,false),g));
      const mine=leads&&!mineAfter?before(g):null, p=mine?mine.at:g.at, v=via(g), same=!!v&&seen.some(x=>via(x)===v);
      const both=says.some(n=>n.at<g.at)&&says.some(n=>n.at>=g.end&&n.at<to), leftOwn=same||seen.some(x=>own(x)||(leads&&before(x)));
      const e=z.events.filter(x=>x.end<=p).at(-1), eventOnly=!!e&&!T.some(t=>t.end<=p)&&spent.some(x=>x.end<=p)&&!seen.some(x=>x.at>=e.end);
      if(both||(leftOwn&&(own(g)||mine||same)&&clear(p,g))||(eventOnly&&mineAfter&&clear(p,g,true)))return cut(p);
    }
    g.cs.forEach(c=>have.add(c)); seen.push(g);
  }
  return null;
}
/* the pieces of one line and where each begins in it. Marks and AND left hanging at a cut go; every other word stays. Each
   side is asked again by itself, as it will be read, so a piece is never cut again. */
function pieces(s:string,css:readonly string[],at=0):{at:number,text:string}[]{
  const p=cutAt(s,css); if(p==null)return [{at,text:s}];
  const left=s.slice(0,p).replace(/(?:[\s,;/&+(\u2013-]|\bAND)+$/i,'');
  return [...pieces(left,css,at),...pieces(s.slice(p),css,at+p)];
}
/* THE READINGS OF ONE LINE, in order: one, or one a formation's piece. The one door; no caller takes a time from a line by hand. */
export function readLine(value:any,css:readonly string[],index=0):ReportingLine[]{
  const s=String(value??'');
  return pieces(s,css).map(({at,text})=>{
    /* EVERY TYPED LINE IS AN IN-TIME, WHATEVER ITS WORDS (owner D1995, 11 Nov 26 — "we should just recognise that time as
       an in time. Rally time will be in the rally box … Just use the earliest time"; over D1034's "a typed line that still
       says RALLY stays a rally", 19 Oct 26 — the later wins, D90), but for a line only about a brief, a step or a take-off
       (D4458). A line with an in-time — "09:00H: RALLY", "VL RALLY 08:30" and "RALLY AFTER IN TIME 07:00" alike — is one for
       the formation it names or the whole wave (D500, D505 unchanged); the rally is each formation's own R box alone; the
       report is the earlier of the two (D506). A line with none is no instruction at all: "RALLY AFTER IN TIME" typed alone
       makes no rally to resolve. `immediate` stays on the line's record but never speaks. */
    const r=readPiece(text,css), move=(x:Span)=>({at:x.at+at,end:x.end+at}), activities:Activity[]=r.clock!=null?['inTime']:[];
    return {index,text,clock:r.clock,activities,targets:r.targets,immediate:r.clock==null&&immediateWord.test(text),malformed:r.malformed,
      time:r.time&&move(r.time),names:r.names.map(move),says:r.says,event:r.event,rallyAfter:r.rallyAfter};
  });
}
export function parseReportingLines(w:any):ReportingLine[]{
  const css=callsignsOf(w);
  return (w.intimes||[]).flatMap((value:any,index:number)=>readLine(value,css,index));
}
/* THE LINES TYPED IN ONE BOX (owner D4318, 22 Dec 26: "why no VL 0900 and RU 1000"), as the in-time lines they are to become.
   Each row is cut first (above). Then down the rows: one with a time of its own is a line, whatever its words (D4353); one
   with none joins the one above, or, first of all, the one below. A time nobody can read is that row's own as well.
   One exception to "joins the one above": where that one has its time and its words already, and the next timed row lacks
   what this one says — it is only a time, or this names a formation and it names none — the row opens the next in-time
   ("VL IN TIME", "0900", "RU IN TIME", "1000" on four rows are VL at 09:00 and RU at 10:00). A half-typed time under a row
   that says IN TIME is such a next time too (D4405), and a bare hour right under the words (D4409).
   A row never joins where it says IN TIME again, names another formation, or is a brief's and the other is not (`apart`,
   D4444), nor where an in-time, or its note, would then be lost or changed. But a time alone under a row that ends in BRIEF,
   STEP or T/O is that word's.
   `was`: the line as stored. A box left as it was is never cut: a visit writes nothing. */
const endsEvent=new RegExp('(?:^|[^A-Za-z0-9])(?:BRIEF(?:S|ING)?|STEP|T/O|TAKE[\\s-]?OFF)(?:\\s+AT)?[^A-Za-z0-9]*$','i');
export function reportingLinesTyped(typed:string[],w:any,was?:any):string[]{
  const css=callsignsOf(w);
  if(was!=null&&typed.length===1&&intimeFold(typed[0],css)===intimeFold(String(was).trim(),css))return typed;
  const begins=new Set<number>(), rows:string[]=[];   // `begins`: the rows a cut made, which never join what they were cut from
  typed.forEach(t=>pieces(t,css).forEach((p,k,ps)=>{if(k)begins.add(rows.length);rows.push(ps.length>1?p.text.trim():t);}));
  const read=(text:string)=>{const r=readPiece(text,css);
    return {...r,named:r.targets.length>0,briefed:r.event&&r.spent&&r.clock==null,asks:endsEvent.test(text)&&!r.says&&!lineClocks(text).length,half:halfTyped.test(text),
      words:/[A-Za-z]/.test(TRIED.reduce((t,re)=>t.replace(re,'$1'),text))};};
  type Row=ReturnType<typeof read>;
  const apart=(a:Row,b:Row)=>(a.says&&b.says)
    ||(b.targets.some(t=>!a.targets.includes(t))&&(a.named||(a.timed&&a.words&&!(b.says&&!a.says&&!b.timed))))
    ||(a.briefed&&(b.timed||b.says||b.named))||(b.briefed&&a.timed);
  const each=rows.map(read), out:string[]=[];
  rows.forEach((text,i)=>{
    const now=each[i]!, above=out.length?read(out[out.length-1]!):null;
    if(!above||begins.has(i)||apart(above,now)){out.push(text);return;}
    let says=now.says, next:Row|undefined;
    for(let k=i+1;k<rows.length&&!begins.has(k)&&(!apart(each[k-1]!,each[k]!)||each[k-1]!.asks);k++){
      const x=each[k]!; says=says||x.says;
      if(x.timed||x.briefed||(says&&x.half)||(hourRow.test(rows[k]!)&&endsInTime.test(rows[k-1]!))){next=x;break;}
    }
    let opens=now.timed?above.timed:above.timed&&above.words&&!!next&&(!next.words||(now.named&&!next.named));
    if(!opens&&!(above.asks&&!now.words)){
      const line=out[out.length-1]+' '+text, all=read(line), keeps=above.clock??now.clock;
      opens=(keeps!=null&&all.clock!==keeps)||((above.timed||now.timed)&&!all.timed)||cutAt(line,css)!=null;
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
  const names=(p:ReportingLine,x:any)=>p.targets.some(t=>t.toLowerCase()===low(x));
  /* a formation's own take-offs are compared round midnight: one more than 12 hours earlier by the clock than another of the
     wave is after it, so of 23:30 and 00:30 the first is 23:30 */
  const last=Math.max(...timed.map(x=>x.to)), turn=(to:number)=>to<last-720?to+1440:to;
  const early=(clock:number,to:number)=>{const at=clock>to?clock-1440:clock;return to-at>EARLY_INTIME?at:null;};
  const add=(p:ReportingLine,fails:number[],head:string,issue:Pick<ReportingIssue,'code'|'msg'|'waits'>)=>{
    const msg=`${head}: ${issue.msg}`; if(!out.some(i=>i.msg===msg&&i.li===(fails[0]??0)))out.push({gi,li:fails[0]??0,lines:[p.index],blocking:false,...issue,msg,fails});
  };
  for(const p of parsed){
    const speaks=p.targets.length?flying.filter(x=>names(p,x)):flying, due=timed.filter(x=>speaks.some(y=>y.li===x.li));
    /* one note a formation named, or one for the wave */
    const tell=(xs:{f:any,li:number}[],code:ReportingIssue['code'],say:(x?:any)=>string,waits?:boolean)=>{
      if(p.targets.length)xs.forEach(x=>add(p,[x.li],String(x.f.cs),{code,msg:say(x),...(waits?{waits}:{})}));
      else if(xs.length)add(p,xs.map(x=>x.li),wave,{code,msg:say(),...(waits?{waits}:{})});
    };
    const none=()=>`no in-time found on In-time line ${p.index+1}. Type a time like 09:00.`;
    if(p.malformed){
      /* a wave whose last formation has been removed keeps its lines, and says it itself (RF5b) */
      if(!all.length)add(p,[],wave,{code:'REPORT_UNRESOLVED',msg:none()}); else tell(speaks,'REPORT_UNRESOLVED',none);
    }else if(p.clock==null){
      if(p.rallyAfter||p.event)continue;
      tell(due.filter(x=>{
        const inTime=day.get(x.li)!.inTime;
        if(!p.targets.length)return inTime==null&&p.says;
        if(inTime==null)return p.says||parseHM(x.f.rl)==null;
        return p.says&&!parsed.some(q=>q.clock!=null&&names(q,x));
      }),'REPORT_UNRESOLVED',none,true);
    }else if(due.length){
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
