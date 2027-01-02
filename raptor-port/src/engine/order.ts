import { parseHM } from './time'
import { onCommon } from './grouprows'
import { madeAt } from './newid'
import { store } from './hooks'
/* duty display order: SDO, then SXO, then OPS-O, then anything else. Moved
   out of ui/html.ts alongside groundOrder (8 Aug 26) — engine/reorder.ts's
   sortDutyBlock needs this table to sort a duty block itself, and the
   engine must not import from ui/. */
export const DUTY_ORDER:any={'SDO':0,'SXO':1,'OPS-O':2,'OPS O':2,'RUNNER':3,'LOGCELL':4,'LOG CELL':4};
/* THE GROUND PROGRAMME STANDS AS IT IS STORED (owner, D4882, 31 Dec 26: only a drag, Auto sort or Sort all moves a line). Until then it was
   drawn by start time on every draw, so a line jumped away as its time was typed, a drag had to freeze the list, and what stood where had to
   be worked out again wherever it was asked. Now the stored list is the order shown, as in every other list of the board. Nothing sorts at
   drawing, and nothing remembers a drag. A new time moves no line, whoever gives it: a typed item's, or an input's from its window, the calendar or
   a phone. An input that comes to the day goes to its time once (engine/overlay.ts placeRequestRow, placeRows). */
/** the Ground Programme's rows as drawn, each with its place in the stored list (its address, g:di.ri): less an input's row that stands on the
 *  Common Programme (owner D955) */
export const drawnGround=(d:any):Array<{row:any,ri:number}>=>((d&&d.ground)||[]).map((row:any,ri:number)=>({row,ri})).filter((x:any)=>!onCommon(x.row));
/** are its times out of order: a line that starts before a timed line above it. A line with no time is not asked: it says nothing of the times */
export function timesAstray(d:any):boolean{
  const t=drawnGround(d).map(x=>startOf(x.row)).filter(Number.isFinite);
  return t.some((v,i)=>i>0&&v<t[i-1]!);
}
/* THE RULE AUTO SORT AND AN ARRIVING INPUT GO BY (D4882), asked nowhere at drawing: by start, none last; at one start the typed items as typed,
   then the inputs as filed. An id begins with the moment it was made (newid.ts), and no edit, sort or drag alters it, so "as typed" and "as
   filed" are read off the row: its stored place cannot say it, for a line typed first and sorted under another would be the later one from then
   on. 0 for two whose ids do not say (the seeds'): the caller keeps them as they stand. */
export const startOf=(r:any):number=>parseHM(r&&r.str)??Infinity;
export function ruleOrder(a:any,b:any):number{
  const s=startOf(a), t=startOf(b); if(s!==t)return s<t?-1:1;
  if(!a.src!==!b.src)return a.src?1:-1;
  const x=madeAt(a.src||a.rid), y=madeAt(b.src||b.rid); return x===y?0:x<y?-1:1;
}
/** where an arriving row goes in the stored list: the gap where the fewest rows stand against the rule to it, of gaps as good the lowest. In a
 *  list in order that is its own place; in one out of time order, where it breaks the order least. One drawn on the Common Programme: the foot */
export function ruledPlace(list:any[],row:any):number{
  if(onCommon(row))return list.length;
  const drawn=drawnGround({ground:list}); let best=list.length, least=Infinity;
  for(let n=0;n<=drawn.length;n++){
    const against=drawn.filter((x,j)=>j<n?ruleOrder(row,x.row)<0:ruleOrder(x.row,row)<0).length;
    if(against<=least){least=against; best=n<drawn.length?drawn[n]!.ri:list.length;}
  }
  return best;
}

/* A DAY TEMPLATE PUT ON (owner, D5001, 2 Jan 27): its lines keep the order they were saved in, the day's inputs the order they stand in, and the
   two are fitted together by time: each time whichever next line starts earlier, the template's first at one start (D4882). Nobody's order is
   changed, so picking another plan turns no two meetings round (D5000), and nothing is remembered. */
/** each line's start for the fitting; one with no time goes in with the next line under it, in its own list, that has one; none under it: last */
const fitTimes=(list:any[]):number[]=>{let next=Infinity;return list.map(startOf).reduceRight((out:number[],s)=>{if(Number.isFinite(s))next=s;out.unshift(next);return out;},[]);}
/** a template's `lines` and the day's `inputs`, one list. Those on the Common Programme stand there by start: stored at the foot, as they were */
export function fitInputs(lines:any[],inputs:any[]):any[]{
  const ins=inputs.filter(g=>!onCommon(g)),a=fitTimes(lines),b=fitTimes(ins),out:any[]=[];
  for(let i=0,j=0;i<lines.length||j<ins.length;)out.push(j<ins.length&&(i>=lines.length||b[j]!<a[i]!)?ins[j++]:lines[i++]);
  return [...out,...inputs.filter(onCommon)];
}

/** a line's name: a typed item's own id; an input's row by its input and the number of the arrival that put it there (schema.ts Came), so one that
 *  left and came back is another line */
export const nameOf=(x:any):string=>x&&x.src?`${x.src}@${x.arr||''}`:String((x&&x.rid)||'');
/** where a line goes by the names that stood over and under it as it came, the nearest first on either side: NEXT TO ITS NEIGHBOUR, under the
 *  nearest line that stood over it and is here, else over the nearest that stood under it; null where none of them is here. (By the nearest
 *  neighbour, never by the first of them the list happens to hold: in a list dragged since it is still put beside the line it stood by.) */
export function placeBack(list:any[],was:{over:string[],under:string[]}):number|null{
  const at=(name:string):number=>list.findIndex((x:any)=>!!x&&!onCommon(x)&&nameOf(x)===name);
  for(let n=was.over.length-1;n>=0;n--){const i=at(was.over[n]!); if(i>=0)return i+1;}
  for(const name of was.under){const i=at(name); if(i>=0)return i;}
  return null;
}

/* ===== the SCHEDULE SECTION ORDER (owner, 29 Aug 26) ==========================
   The owner can re-arrange the big schedule sections per day — on Edit Schedule
   and the Scheduler Board — and a saved whole-day template remembers it.

   This is a pure DISPLAY order and NOTHING ELSE. It is the render sequence the
   two builders (ui/html.ts dayHTML, ui/board.ts boardHTML) emit their section
   panels in — it is never a slot key, never part of SCHED.*, and never an AL
   amendment. Reordering a section moves NO row inside any array, so every
   di.gi.li.ai / d: / s: / g: / a: key, and everything the validator, publish/AL,
   edit log, week-stash and Leave-War sync read, is byte-identical before and
   after. That orthogonality is the whole reason the owner's "don't corrupt the
   rules" requirement is met — keep secOrder out of the key grammar and out of
   SCHED.*. It rides undo and week navigation for free because history.ts:histSnap
   and weekstash both serialise DAYS wholesale.
   Its one write path is state/store.ts:moveSection (histPush + notify, no
   markEdit). Persistence of a chosen order is via the DAY TEMPLATE
   (engine/daytpl.ts), not localStorage of the live day — session-only like the
   rest of the schedule model. */
/* 'notes' is the day's Overall Notes and 'prog' the Common Programme. On the
   BOARD they are two separate, independently draggable panels (owner, 31 Aug 26 —
   "split them apart"): each renders its own card with its own drag handle. On the
   EDIT WEEK the day notes still print as lines inside the Common Programme block
   (they never had a card of their own there), so the week keeps them in the 'prog'
   slice and its 'notes' slice is empty — which is exactly why the view week and the
   read-only reference stay byte-identical (the empty slice adds nothing, parity
   728/0). Splitting is a display concern only: no slot key, SCHED.* or AL reads a
   section key, so the rules are byte-identical before and after. */
/* The last four keys are the board's CREW WORKING-AID panels — Personal Inputs,
   Available crew, SANS availability, Unavailable — folded into the SAME draggable
   list so the scheduler can arrange the whole board as one (owner, 31 Aug 26 — "one
   list, drag anywhere"). They take effect on the SCHEDULER BOARD only: ui/html.ts's
   week appends these panels separately (they are working aids, and two of them are
   parity-locked on the view week), so their week slice bits are empty and reordering
   them changes nothing there — the same empty-slice mechanism that keeps 'notes'
   byte-identical on the week keeps all four parity-safe (728/0). Being ordinary
   section keys they ride the per-day order, the admin house default and the
   "set default?" snackbar for free; none is a slot key / SCHED.* / AL, so the rules
   read byte-identically before and after (the owner's "don't corrupt the rules"
   guarantee). */
export const SECTIONS:string[]=['notes','prog','waves','duty','sims','ground','inputs','avail','sans','unav'];

/* THE ADMIN-SET DEFAULT SECTION ORDER (owner, 29 Aug 26 pt.2 — "allow the default
   arrangement of a schedule to be configured in admin"). A single GLOBAL fallback:
   a day that has no secOrder of its own renders in THIS order, so an admin sets the
   squadron's house order once instead of arranging every week by hand. It is still
   DISPLAY ONLY — it only reorders the same panels secOrder already reorders, never a
   slot key / SCHED.* / AL — so the rules read byte-identically (the owner's "don't
   corrupt the rules" line, same guarantee as the per-day order above).
   It defaults to the canonical SECTIONS, so an un-customised squadron — and the
   read-only reference, which never boots this loader — stay byte-identical (parity
   728/0). Persisted like the wave-hide set (engine/wavetpl.ts): store key
   'secdefault', written null while it equals canonical, sanitised on load because
   localStorage is hand-editable. A day's OWN secOrder still wins over this — an
   explicitly-arranged day keeps its arrangement; only un-arranged days follow the
   house default (see secOrder below). */
let SEC_DEFAULT:string[]=SECTIONS.slice();
/* keep only known section keys, no repeats, then append any canonical section the
   input left out — so the stored default is always a full, valid list. */
function cleanSecList(order:any):string[]{
  const seen=new Set<string>(); const out:string[]=[];
  if(Array.isArray(order))for(const k of order)if(typeof k==='string'&&SECTIONS.indexOf(k)>=0&&!seen.has(k)){seen.add(k);out.push(k);}
  for(const k of SECTIONS)if(!seen.has(k))out.push(k);
  return out;
}
function isCanonicalSec(o:string[]):boolean{return o.length===SECTIONS.length&&o.every((k,i)=>k===SECTIONS[i]);}
export function secDefault():string[]{return SEC_DEFAULT.slice();}
export function setSecDefault(order:any){SEC_DEFAULT=cleanSecList(order);}
/* move one section up (dir<0) / down (dir>0) in the GLOBAL default (the Admin
   panel's ▲▼). Pure state — the caller persists (secDefaultSave) and repaints.
   Returns false on a no-op, mirroring moveSectionModel. */
export function moveSecDefault(key:string,dir:number):boolean{
  const from=SEC_DEFAULT.indexOf(key);
  if(from<0)return false;
  const to=from+(dir<0?-1:1);
  if(to<0||to>=SEC_DEFAULT.length)return false;
  const next=SEC_DEFAULT.slice();
  next.splice(to,0,next.splice(from,1)[0]);
  SEC_DEFAULT=next;
  return true;
}
export function secDefaultSave(){store.set('secdefault',isCanonicalSec(SEC_DEFAULT)?null:SEC_DEFAULT.slice());}
export function secDefaultLoad(){const raw=store.get('secdefault',null);SEC_DEFAULT=(raw==null)?SECTIONS.slice():cleanSecList(raw);}
export function secDefaultReset(){SEC_DEFAULT=SECTIONS.slice();}

/* the day's section order: its own arrangement first (unknown keys dropped), then
   the ADMIN DEFAULT order for any section it did not list, then any remaining
   canonical section as a final safety net. So an explicitly-arranged day keeps its
   own order, an un-arranged day follows the admin's house default, and — when that
   default is the canonical SECTIONS (the un-customised baseline) — a pristine day
   and the read-only reference render exactly as before (parity stays 728/0). */
export function secOrder(d:any):string[]{
  const raw=(d&&Array.isArray(d.secOrder))?d.secOrder:[];
  const seen=new Set<string>(); const out:string[]=[];
  for(const k of raw)if(typeof k==='string'&&SECTIONS.indexOf(k)>=0&&!seen.has(k)){seen.add(k);out.push(k);} // stored order, unknowns and repeats dropped
  for(const k of SEC_DEFAULT)if(SECTIONS.indexOf(k)>=0&&!seen.has(k)){seen.add(k);out.push(k);}             // then the admin house default
  for(const k of SECTIONS)if(!seen.has(k))out.push(k);                                                     // safety: any canonical the default lacks
  return out;
}

/* move one section up (dir<0) or down (dir>0) in this day's order. A PURE model
   mutation — the caller does the histPush + notify (state/store.ts:moveSection);
   no markEdit, because layout is not an amendment. Returns false on a no-op (a
   section already at the end it is nudged toward, or a key not in the set).
   Materialises d.secOrder from the resolved order on the first move, so the day
   carries a full, sanitised list from then on. */
export function moveSectionModel(d:any,key:string,dir:number):boolean{
  if(!d)return false;
  const cur=secOrder(d);
  const from=cur.indexOf(key);
  if(from<0)return false;
  const to=from+(dir<0?-1:1);
  if(to<0||to>=cur.length)return false;
  const next=cur.slice();
  next.splice(to,0,next.splice(from,1)[0]);
  d.secOrder=next;
  return true;
}
/* move fromKey to where toKey currently sits — the DRAG sibling of
   moveSectionModel (which only steps ±1). A drop can span several positions, so
   the sheet's ±1 nudge is not enough. Same splice semantics as engine/reorder.ts
   slide() (the row-drag path), so a section drag reads the same as a row drag:
   remove fromKey, re-insert at toKey's index in the CURRENT resolved order.
   Materialises a full d.secOrder from the first move. Pure display mutation —
   the caller does histPush + notify (state/store.ts:moveSectionTo); no markEdit,
   no slot key, so the rules stay byte-identical (see secOrder above). Returns
   false on a no-op or an unknown key. */
export function reorderSectionTo(d:any,fromKey:string,toKey:string):boolean{
  if(!d||fromKey===toKey)return false;
  const cur=secOrder(d);
  const from=cur.indexOf(fromKey), to=cur.indexOf(toKey);
  if(from<0||to<0)return false;
  const next=cur.slice();
  next.splice(to,0,next.splice(from,1)[0]);
  d.secOrder=next;
  return true;
}
