/* The toast — verbatim; wired into the engine's HOOKS.toast at app boot */
import { VIEW_RESET } from '../state/view'
import { phoneLayout } from './floatwin'
/* where the passing note's top RESTS while it shows on the screen's foot — null when none does. The note is one element
   (`#toastEl`, ui/toast.ts), made when first asked and, its time over, only faded: showing is its own inline opacity
   (it is off the page only before the first note and after ui/toast.ts hushToast, which removes it at another
   person's Sign in press — the fifth read of chat 353; no box is no note, the first test below). It is read
   from its real box, so a long note's extra lines are counted; and since it is measured in the turn it is raised, its
   rise-in still holds it a few pixels low — what its running transform says, taken back off. A note drawn at the top
   (a phone with a window up) is not on the foot: the same test as a window's above, whose 40px allowance holds the
   note's own 26px from the foot (ui/toast.ts placeToast). */
export function noteTop(screenFoot: number): number | null {
  const t = document.getElementById('toastEl')
  if (!t || t.style.opacity === '0') return null
  const r = t.getBoundingClientRect()
  if (!(r.height > 0) || r.bottom < screenFoot - 40) return null
  const m = /^matrix\((?:[^,]+,){5}\s*([^)]+)\)$/.exec(getComputedStyle(t).transform || '')
  return r.top - (m ? parseFloat(m[1]!) || 0 : 0)
}

const $=(id:any)=>document.getElementById(id)
export let toastT:any=null;
/* ONE PRESS, ONE MESSAGE ([AMEND-SMALL-SEEN] 1, 28 Sep 26 — the amendment re-test's walker W1: Saturday's "Published AL1 ·
   14 items" was replaced in the same instant by the OIL check's warning, so the person only ever saw the warning). While
   a batch is open every toast is COLLECTED instead of shown; when it closes they are said as one line — in order, a
   repeat said once, in the strongest colour any of them asked for (hard > warn > plain). A throw inside drops them (the
   command rolled back; nothing it said is true). Two places open one: the publish command (state/sched-commit.ts
   commitPublish, through HOOKS.toastBatch) and Admin → Users, for the notes it owes at one draw or as it goes — two
   pieces of open work closed at one moment, each note's words whole, side by side (ui/UsersPanel.tsx sayChanged) —
   since his D2826 "Add a person"'s "…was not added to 142." among them, after the row's and Give access's —
   scoped, never a global "same breath" join: other code says a failure after
   a success on purpose (Astra 03). A batch opened inside a batch is the outer one's. */
/* TWO NOTES ABOUT ONE DAY NAME IT ONCE (owner D837, 14 Oct 26 — the passing note N1; the words of record:
   docs/superpowers/briefs/2026-10-13-wording-recheck.md, "For the builder"). Publishing Monday said "Monday published —
   APPROVED · Monday 13 Jul: the common programme has no usable times, so nobody on it earns OIL": the day twice, and two
   sentences held apart by a dot. A note may now say, beside its words, which day it names at its head and what it says
   of that day (`part` — the third argument of toast). Where two such notes about the SAME day follow one another in a
   batch, they are said as one: the day once, at the head, in the fuller of the two names (the one with its date), and
   each note's own words as a sentence — the join adds the capital and the full stops, so each note shown alone still
   has none (the writing guide's §1b test 4). `after` is whatever else the second note carried, joined as it always was.
   NOTHING ELSE IS JOINED DIFFERENTLY: a note with no `part` — an amendment's receipt ("Published AL2 · 3 items…"), the
   OIL line's other form, the two lines that ride behind it — keeps its own words and the dot, and so does a `part`
   whose neighbour names another day or none. Only engine/publish.ts setDayApproved and leavewar/sync.ts
   publishFlagsBids pass one. */
export type ToastPart={day:number|string,head:string,body:string,after?:string};
let BATCH:Array<{msg:string,kind:any,part?:ToastPart}>|null=null;
/* A NOTE THAT ALREADY SAYS THE SAVE HAPPENED (his D2388, the drawing docs/mock/2026-11-24-sans-words/ — "Saved Fri 17 – Sat 18
   Jul. Thu 16 Jul was left out…", alone): the input's window adds its own plain "Input added" to whatever a save said, and
   here that would only repeat it. Such a note is named here; a plain ('ok') note after it in the same batch is not said. */
let RECEIPTS:string[]=[];
export function toastIsReceipt(msg:string):void{ if(BATCH)RECEIPTS.push(msg) }
/** how many notes the batch that is open has been handed so far — 0 where none is open. The input's window asks it
 *  (ui/inputedit.tsx `saidSaved`): a save that said something of its own keeps "Input added" beside it, in the one note. */
export function toastHeld():number{ return BATCH?BATCH.filter(m=>m.msg).length:0 }
/* a refusal of one change ('blocked' — owner D1668) ranks with an amber note: neither outranks the other, the first said wins */
const RANK=(k:any)=>k==='hard'?3:k==='warn'||k==='blocked'?2:1;
const sentence=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1)+'.';
export function toastBatch<T>(fn:()=>T):T{
  if(BATCH)return fn();
  BATCH=[]; RECEIPTS=[];
  let out:T, ok=false;
  try{ out=fn(); ok=true; }
  finally{
    const got=BATCH, receipts=RECEIPTS; BATCH=null; RECEIPTS=[];
    if(ok&&got.length){
      const said:string[]=[]; let kind:any=undefined;
      /* `last` — the part of the note said last, while that note still stands whole at the end of `said` */
      let last:ToastPart|null=null;
      for(const m of got){
        if(m.kind==='ok'&&said.some(x=>receipts.some(r=>x.includes(r))))continue;
        if(RANK(m.kind)>RANK(kind))kind=m.kind;
        // eslint-disable-next-line react-doctor/js-set-map-lookups -- a batch says a few notes, and the last one said is rewritten in place when the next merges into it: a Set beside it would have to follow that rewrite
        if(!m.msg||said.includes(m.msg))continue;
        const a=last, b=m.part;
        if(a&&b&&a.day===b.day&&b.head.startsWith(a.head)){
          said[said.length-1]=`${b.head} ${a.body}. ${sentence(b.body)}${b.after?' · '+b.after:''}`;
          last=null; continue;
        }
        said.push(m.msg); last=b||null;
      }
      if(said.length)toast(said.join(' · '),kind);
    }
  }
  return out!;
}
/* WHERE IT STANDS (owner D731 (1), 10 Oct 26 — "on a phone, while a window is open, the passing note is shown at the TOP
   of the screen, not over the window's buttons at its foot"; walker B of the input card's check: "OIL answer saved" lay
   between "Take me out" and "Close" for as long as it showed). On a phone a window of the shell (ui/FloatWindow.tsx —
   a day opened on a calendar, an input, a calendar's settings, "Calendar") is a panel standing on the foot of the
   screen with its buttons at its own foot — exactly where the note is drawn. So while one is up, on a phone, the note
   is drawn at the top; a desktop, and a phone with no window up, keep it at the foot as before. Asked again when a
   window opens (FloatWindow.tsx), so a note already showing moves clear of the buttons that have just arrived under
   it; NOT when one closes — a note is not moved about while it is being read for no reason.
   "A window" is the shell's: the Leave War's sheets and the schedule's dialogs are other chassis, not pictured to him
   for this choice, and keep the note where it was (told to him as a reading). */
/* …AND HOW WIDE IT IS ON A PHONE (owner D828, 13 Oct 26 — "on a phone a passing note takes the screen's full width less
   a small margin — never half the screen; the desktop's note stays as it is"). The note is centred by `left:50%` and a
   shift back of half its own width; a box placed that way has only the screen's right half to be wide in, so on a phone
   it was never more than 195 of 390 across and his two notes ran five lines deep. Nobody chose that width. On a phone
   the note is now held 12px from each side and not shifted, its words centred in it as the picture put to him drew
   them (docs/mock/2026-10-13-design-look/note-phone-*-wide.png); a desktop keeps `left:50%` and the shift, exactly as
   before. Set HERE and not where the note is made, because the one element is made once and reused: a window narrowed
   or a phone turned between two notes must be answered by the next note. "A phone" is the shell's own answer
   (ui/floatwin.ts phoneLayout — the stylesheet's ≤620px), the same one `up` below asks. The rise-in in toast() reads
   `data-wide` to keep its movement in step with this place. */
export function placeToast(){
  const t=$('toastEl'); if(!t)return;
  /* the guard's note, while it is the note showing (toastAt, below): its own place; every other note as before */
  if(AT&&AT.n!==SHOWN)AT=null;
  const phone=phoneLayout();
  if(AT&&(!AT.at.title||phone)){ placeAt(t,AT.at); return; }
  if(phone)t.dataset.wide='1'; else delete t.dataset.wide;
  t.style.left=phone?'12px':'50%';
  t.style.right=phone?'12px':'';
  t.style.transform=phone?'none':'translateX(-50%)';
  t.style.textAlign=phone?'center':'';
  /* the changes window is a window too, a panel at the foot on a phone — a note at the foot sat over its first lines
     ([BUBBLE-SMALL-SEEN] (3), the change-recording re-walk, 29 Sep 26); its placeholder is always mounted, hidden. And
     the ALL AVAIL window, its twin at the foot (D997): "ALL AVAIL planned" stood over its last lines (the look-and-keys
     walk, 21 Oct 26) — its placeholder is mounted hidden too */
  const up=phone&&!!document.querySelector('.floatwin, .chgwin:not([hidden]), .availwin:not([hidden])');
  /* …AND NEVER ON THE BAR THAT STAYS ([OIL-ASK-NOTIFY] — the check's walk, 13 Oct 26: "Not swapped — OIL not answered ·
     Answer OIL · OK" stands at the foot until it is tapped (D783 (2)), exactly where a note is drawn, and the note is the
     layer above — so every note raised while it was up, and one still showing when it arrived, covered its words and half
     its "Answer OIL" button). While that bar is up the note sits just above it; ui/OilWaitSheet.tsx calls this when the
     bar arrives. The "Set as default" offer goes by itself after seven seconds and is left as it was. */
  t.dataset.at=up?'top':'foot';
  t.style.top=up?'calc(env(safe-area-inset-top, 0px) + 10px)':'';
  t.style.bottom=up?'auto':'26px';
  /* the note after "Keep them", on a desktop (a phone's went to placeAt, above): at the foot, clear of the window it speaks of */
  if(AT)clearOfWindow(t,AT.at);
}
/* SIDEWAYS, CLEAR OF ITS OWN WINDOW (his D4761, drawing 10a: "at the foot of the screen" on a computer; the walks of 29 Dec 26 — at 1229 wide
   it stood over that window's "Delete", or, its words shorter, 1 px beside the window, as if stuck to it): where the foot's own place would
   meet the window or come nearer to it than 12, the note goes to the nearer side it has room on, 12 clear of the window and 8 inside the
   screen; with room on neither side it stays. Worked out from the note's size, never from where it is drawn: its rise-in may still be running.
   Moved by its shift alone, so its width, and its lines, stay as they were. */
const CLEAR=12;
function clearOfWindow(t:HTMLElement,at:NoteAt){
  let bar:HTMLElement|null=null;
  try{ bar=at.under() }catch(_){ bar=null }
  const win=bar?.closest('.floatwin, .airpop-box');
  if(!drawn(win))return;
  const w=rectOf(win), r=t.getBoundingClientRect(), sw=document.documentElement.clientWidth||window.innerWidth;
  const n=boxAt((sw-r.width)/2,window.innerHeight-26-r.height,r.width,r.height);
  if(!meets(n,{left:w.left-CLEAR,top:w.top-CLEAR,right:w.right+CLEAR,bottom:w.bottom+CLEAR}))return;
  const by=[w.left-CLEAR-n.right,w.right+CLEAR-n.left].filter(d=>n.left+d>=8&&n.right+d<=sw-8).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];
  if(by!=null)t.style.transform=`translateX(calc(-50% + ${by}px))`;
}

/* THE GUARD'S NOTE STANDS BY THE CONTROL PRESSED (the guard rail's plan §4.6 "How placeToast learns the control"; his
   D2996, D2627 A13–A15; step K3). A refused pick, view switch or bell line raises "Blocked: …" — and the note must stand
   where his eye already is: under the squadron picker for a pick (the drawing p1b), under the role badge for the switch
   (p2b), under the pressed line inside the bell's list (p4b), at the foot on an upright phone (p3-p). It cannot ask "what
   was pressed last" (the pressed row is gone with its list by the time the note is raised), so the door says, through
   ui/guardnote.ts, and this file only measures and places.
   `AT` is the guard note's place while that note is the one showing: `toastAt` sets it and raises the note; any later note
   (a toast() that did not come through toastAt — `n`, the count of notes shown, has moved on) takes the ordinary place
   again, and every ordinary note's place is today's, untouched. Inside an open batch toastAt is a plain toast (no door
   runs inside the publish batch). */
export type NoteAt = {
  /** the control the note stands under (or null, or not drawn: the foot) */
  under: () => HTMLElement | null
  /** which edge of the note lines up with the same edge of the control */
  edge: 'left' | 'right'
  /** 8px under the foot of the bar the control stands in ('bar'), or under the control itself ('self') */
  below: 'bar' | 'self'
  /** a list the control stands in (the bell's): under the control where the note fits inside it, else 8px under the list */
  inside?: () => HTMLElement | null
  /** where the press was made — the ☰ menu's ('drawer') puts the note at the foot (noteAtFoot) */
  from?: 'bar' | 'drawer' | 'board'
  /** the controls its words name (the guard's table, beside the words — ui/guard.ts guardLead), one selector list: the note
   *  never stands over one */
  names?: string
  /** `under` is a window's title bar (the input's window, its note after "Keep them": his D4761, drawing 10a): on a phone the note stands
   *  just under it, the screen's width less its margin (D4455, D828), clear of the ✕ above and the buttons at the foot; on a desktop it
   *  is at the foot, as any note is, moved sideways where it would stand over that window or nearer than 12 (clearOfWindow, above) */
  title?: boolean
  /** it goes at his next press or key, if its time is not up first (goAtPress, below). For that same note alone: a warning must be read (D3459) */
  tillPress?: boolean
}
let AT:{at:NoteAt,n:number}|null=null;
/* while it shows, its place is worked out again only when the window is resized and when a shell window opens
   (ui/FloatWindow.tsx already calls placeToast) — a note is not moved about while it is read; the listener does nothing
   for any other note */
let resizeOn=false;
/** raise a note that stands by the control pressed: a "Blocked:" one, or a plain one ('ok') */
export function toastAt(msg:string,at:NoteAt,kind:'blocked'|'ok'='blocked'):void{
  if(BATCH){ toast(msg,kind); return; }
  if(!resizeOn&&typeof window!=='undefined'){ resizeOn=true; window.addEventListener('resize',()=>{ if(AT&&AT.n===SHOWN)placeToast() }) }
  const n=SHOWN+1;
  AT={at,n};
  toast(msg,kind);
  if(at.tillPress&&SHOWN===n)goAtPress(n);
}
/* A NOTE THAT GOES AT HIS NEXT PRESS OR KEY, anywhere (his D4761; the redesign of 29 Dec 26): the note after "Keep them" says how the input's window
   stands, and whatever ends that, or opens under the note, starts with a press or a key of his. It had a list of its own for when to go, and on a phone
   the ✕'s question, not on the list, opened under it. Heard on the window as it comes in, before anything it opens is drawn; nothing of it is taken or
   stopped. A finger counts at its lift, and only one that went down since: a scroll ends in a cancel, and the lift of the press that raised the note is
   that press's. `input`: what an iPhone hears spoken makes no key. A key held down is the press that raised it, still (`repeat`), till it presses
   something else: a click no pointer made (`detail` 0). Enter held on "Keep them" goes on to press "Save", which closes the window. That very note
   alone: one raised since, of the same words too, stays. The listeners go with the note, however it goes: its time, another note, a sign-out, a hush. */
let pressOff:(()=>void)|null=null, pressEnd:(()=>void)|null=null;
const stopHearing=()=>{ pressOff?.() };
/** a finger still down has changed something: that is a press, though its lift is to come, or never comes (a drag over the faces the phone then cancels:
    ui/PeoplePick.tsx, his D685). For whoever takes such a drag to say; it ends a note that goes at a press and does nothing to any other, or to none. */
export const pressCounts=():void=>{ pressEnd?.() };
function goAtPress(n:number):void{
  const fingers=new Set<number>();
  const end=()=>{ stopHearing(); if(n===SHOWN&&toastShowing())clearToast() };
  const down=(e:PointerEvent)=>{ if(e.pointerType==='touch')fingers.add(e.pointerId); else end() };
  const up=(e:PointerEvent)=>{ if(fingers.has(e.pointerId))end() };
  const scrolled=(e:PointerEvent)=>{ fingers.delete(e.pointerId) };
  const key=(e:KeyboardEvent)=>{ if(!e.repeat)end() };
  const click=(e:MouseEvent)=>{ if(e.detail===0)end() };
  window.addEventListener('pointerdown',down,true); window.addEventListener('pointerup',up,true); window.addEventListener('pointercancel',scrolled,true);
  window.addEventListener('keydown',key,true); window.addEventListener('click',click,true); window.addEventListener('input',end,true);
  pressEnd=end;
  pressOff=()=>{
    pressOff=pressEnd=null;
    window.removeEventListener('pointerdown',down,true); window.removeEventListener('pointerup',up,true); window.removeEventListener('pointercancel',scrolled,true);
    window.removeEventListener('keydown',key,true); window.removeEventListener('click',click,true); window.removeEventListener('input',end,true);
  };
}
/* EVERY WINDOW'S ✕ — the note never stands over one (D2996: "never the window's ✕"): the windows' shell, the Traffic window,
   the schedule's dialogs, and the ✕ each Leave War sheet draws in its title strip. One constant; a place whose box meets
   one is passed over for the next */
export const NOTE_X='.floatwin .win-x, .airpop-head .x, .modal-head .x, .bidsheet-hd .x';
/** THE ONE ANSWER TO "A PHONE" FOR THIS NOTE (D2627 A14): the foot where the press was made inside the ☰ menu, or where the
 *  top bar does not show the picker as the desktop's does — an upright phone, the shell's own width (ui/floatwin.ts
 *  phoneLayout, the stylesheet's 620px). Wherever else — a desktop, a tablet upright, a phone on its side — the note
 *  stands under the control pressed. */
export const noteAtFoot=(from?:NoteAt['from']):boolean=>from==='drawer'||phoneLayout();

export type NoteBox={left:number,top:number,right:number,bottom:number};
export type NotePlaceIn={
  /** the note's own size, its words at their own width (a desktop's), and its height held 12px from each side (a phone's) */
  w:number,h:number,wideH:number,
  /** the screen */
  sw:number,sh:number,
  /** noteAtFoot, and the shell's phone look (the foot's and the top's width) */
  foot:boolean,phone:boolean,
  /** the control pressed, drawn — or null */
  ctl:NoteBox|null,edge:NoteAt['edge'],below:NoteAt['below'],
  /** the foot of the bar the control stands in, the "Not saved" band under it counted when it is up */
  barFoot:number|null,
  /** the list the control stands in, drawn — or null */
  inside:NoteBox|null,
  /** every window's ✕ on screen, and every control the note's words name */
  xs:NoteBox[],named:NoteBox[],
};
export type NotePlace={at:'ctl'|'foot'|'top',top:number,left:number,w:number,h:number};
const meets=(a:NoteBox,b:NoteBox)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
const boxAt=(left:number,top:number,w:number,h:number):NoteBox=>({left,top,right:left+w,bottom:top+h});
/** WHICH PLACE — one pure function of boxes (so jsdom, which draws nothing, can test it with made-up ones): under the
 *  control, then the foot, and only then the top. Under the control, a place over a window's ✕ or a control the words name
 *  is passed over; at the foot the note rises to stand 8px above the highest such control or ✕ it would cover, checked
 *  again at each new place (§4.6's first paragraph; the orchestrator's review). The top only when no room is left. */
export function placeNote(p:NotePlaceIn):NotePlace{
  const clearOfX=(b:NoteBox)=>!p.xs.some(x=>meets(b,x));
  const named=(b:NoteBox)=>p.named.filter(n=>meets(b,n));
  /* 1. under the control: 8px under the bar's foot (or the control's own), its left or right edge on the control's, held
     8px inside the screen's sides */
  if(!p.foot&&p.ctl){
    const c=p.ctl;
    let top=(p.below==='bar'&&p.barFoot!=null?p.barFoot:c.bottom)+8;
    let left=p.edge==='left'?c.left:c.right-p.w;
    /* inside a list (the bell's): where the note does not fit under the line inside it, 8px under the list, on its left edge */
    if(p.inside&&top+p.h>p.inside.bottom){ top=p.inside.bottom+8; left=p.inside.left; }
    left=Math.max(8,Math.min(left,p.sw-8-p.w));
    const b=boxAt(left,top,p.w,p.h);
    if(top+p.h<=p.sh&&clearOfX(b)&&!named(b).length)return {at:'ctl',top,left,w:p.w,h:p.h};
  }
  /* 2. the foot — today's foot: 26px up, on a phone 12px from each side, on a desktop centred; risen to stand 8px above any
     control it names, or any window's ✕, that it would cover (the orchestrator's review of K3: a ✕ in the way is treated
     as a named control is), checked again at each new place */
  const fw=p.phone?p.sw-24:p.w, fh=p.phone?p.wideH:p.h, fl=p.phone?12:(p.sw-fw)/2;
  const inWay=(b:NoteBox)=>[...named(b),...p.xs.filter(x=>meets(b,x))];
  let top=p.sh-26-fh;
  for(let i=0;i<=p.named.length+p.xs.length&&top>=8;i++){
    const hit=inWay(boxAt(fl,top,fw,fh));
    if(!hit.length)break;
    top=Math.min(...hit.map(n=>n.top))-8-fh;
  }
  if(top>=8&&!inWay(boxAt(fl,top,fw,fh)).length)return {at:'foot',top,left:fl,w:fw,h:fh};
  /* 3. the top — only when rising leaves no room on the screen; no case of §4.6's table of sizes reaches it (D2627 A15) */
  return {at:'top',top:10,left:fl,w:fw,h:fh};
}
const drawn=(el:Element|null|undefined):el is HTMLElement=>!!el&&el.getClientRects().length>0;
const rectOf=(el:Element):NoteBox=>{ const r=el.getBoundingClientRect(); return {left:r.left,top:r.top,right:r.right,bottom:r.bottom} };
const drawnBoxes=(sel:string|undefined):NoteBox[]=>sel?[...document.querySelectorAll(sel)].filter(drawn).map(rectOf):[];
/* placeToast's half for the guard's note: it measures and applies; placeNote decides */
function placeAt(t:HTMLElement,at:NoteAt){
  const phone=phoneLayout();
  /* the note's two sizes: its words at their own width, and held 12px from each side */
  t.style.transform='none'; t.style.bottom='auto'; t.style.top='0px';
  t.style.left='8px'; t.style.right=''; t.style.textAlign='';
  const own=t.getBoundingClientRect();
  t.style.left='12px'; t.style.right='12px'; t.style.textAlign='center';
  const wideH=t.getBoundingClientRect().height;
  let ctl:HTMLElement|null=null;
  try{ ctl=at.under() }catch(_){ ctl=null }
  const c=drawn(ctl)?ctl:null;
  /* under a window's title: the width measured just above, its words centred */
  if(at.title&&c){ t.dataset.at='ctl'; t.dataset.wide='1'; t.style.top=c.getBoundingClientRect().bottom+8+'px'; return; }
  let inside:HTMLElement|null=null;
  try{ inside=at.inside?at.inside():null }catch(_){ inside=null }
  /* the bar the control stands in, and the "Not saved" band under it while it is up (D2627 A13: the note stands under the
     band, never over the Retry it points to) */
  const bar=c?c.closest('.topbar, .sb-top'):null;
  let barFoot:number|null=bar?bar.getBoundingClientRect().bottom:null;
  if(barFoot!=null)for(const b of drawnBoxes('.savestat.failed'))if(b.top<=barFoot+1)barFoot=Math.max(barFoot,b.bottom);
  const p=placeNote({
    w:own.width,h:own.height,wideH,sw:window.innerWidth,sh:window.innerHeight,
    foot:noteAtFoot(at.from),phone,ctl:c?rectOf(c):null,edge:at.edge,below:at.below,barFoot,
    inside:drawn(inside)?rectOf(inside):null,xs:drawnBoxes(NOTE_X),named:drawnBoxes(at.names),
  });
  t.dataset.at=p.at;
  if(p.at==='ctl'){
    /* `data-wide`: the note is not shifted by half its width, so the rise-in in toast() carries no sideways shift (its one
       reader — the rise-in reads it to keep its movement in step with this place) */
    t.dataset.wide='1';
    t.style.left=p.left+'px'; t.style.right=''; t.style.transform='none'; t.style.textAlign='';
    t.style.top=p.top+'px'; t.style.bottom='auto';
    return;
  }
  /* the foot and the top: the ordinary note's own look there */
  if(phone)t.dataset.wide='1'; else delete t.dataset.wide;
  t.style.left=phone?'12px':'50%';
  t.style.right=phone?'12px':'';
  t.style.transform=phone?'none':'translateX(-50%)';
  t.style.textAlign=phone?'center':'';
  if(p.at==='top'){ t.style.top='calc(env(safe-area-inset-top, 0px) + 10px)'; t.style.bottom='auto'; return; }
  t.style.top='';
  t.style.bottom=(window.innerHeight-p.top-p.h)+'px';
}
/* A NOTE IS TOLD TO A SCREEN READER TOO ([BATCH-14OCT-LEFTOVERS] (f), 21 Oct 26 — found by the leftovers' own walk,
   14 Oct 26): the note's box was a plain box, so where a note was shown a screen reader heard nothing. Every note's words
   now go to ONE polite region (`#srSay`, hidden from the eye, `aria-atomic` so a long published-day note is read whole,
   never only its changed end) — the same region that tells a reader what the just-added mark shows where no note is
   raised (ui/seen.ts). One region, so a note and the mark's words can never be read twice over: each save either raises
   its note or tells its words, never both (seen.ts noteUnlessSeen). The box the eye reads is hidden from a reader, who
   has the region's copy. The region is emptied first and filled a beat later, so the same words said twice running are
   read twice; a region made and filled in the same breath is often not read the first time, so it is made when first
   asked and filled a beat after. */
let sayT:ReturnType<typeof setTimeout>|null=null;
/** the reader's region, made once (ui/seen.ts makes it the moment a save asks, a beat before anything is put in it) */
export function readerRegion():HTMLElement{
  let el=$('srSay');
  if(!el){
    el=document.createElement('div'); el.id='srSay';
    el.setAttribute('role','status'); el.setAttribute('aria-live','polite'); el.setAttribute('aria-atomic','true');
    el.style.cssText='position:fixed;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0';
    document.body.appendChild(el);
  }
  return el;
}
/** tell a screen reader these words, politely, whole */
export function sayToReader(words:string):void{
  if(typeof document==='undefined')return;
  const el=readerRegion();
  el.textContent='';
  if(sayT)clearTimeout(sayT);
  sayT=setTimeout(()=>{ sayT=null; el.textContent=words },30);
}
/* A REFUSAL OF ONE CHANGE — "BLOCKED:" (owner D1667, D1668, 6 Nov 26 — "B", the grey note; the drawing of record
   docs/mock/2026-11-05-notsaved-refusal/img/*-r2grey-*.png). Where the app refused one change and kept nothing — not a
   failed save, which is the "Not saved" band's alone (D1665) — the note is the app's own plain grey note, with only a drawn
   "no entry" sign in red before its words: its lead (the words up to the first colon, "Blocked:" or a document's
   "Couldn't save that document:") in bold white, the rest quieter. Never a red box: red already means a change KEPT that
   clashes. Its place, size and timing are any note's; it holds as long as an amber one, since it says something did not
   happen. Its look is in ui/scheduler/28-blocked.css, read off `data-face`; the words are built as elements, never as
   markup, so nothing typed into a name can become markup here. */
export const BLOCKED='Blocked';
/** the lead of a blocked note — its words up to and including the first colon — and the rest; no colon: the whole as lead */
export function blockedParts(msg:string):{lead:string,rest:string}{
  const i=msg.indexOf(':');
  return i>0&&i<60?{lead:msg.slice(0,i+1),rest:msg.slice(i+1).trim()}:{lead:msg,rest:''};
}
function blockedFace(t:HTMLElement,msg:string){
  const {lead,rest}=blockedParts(msg);
  const sign=document.createElement('span'); sign.className='bk-sign'; sign.setAttribute('aria-hidden','true');
  const words=document.createElement('span'); words.className='bk-words';
  const b=document.createElement('b'); b.textContent=lead; words.appendChild(b);
  if(rest){ const r=document.createElement('span'); r.className='bk-rest'; r.textContent=' '+rest; words.appendChild(r); }
  t.replaceChildren(sign,words);
}
/* kind==='warn' tints the toast amber — used when something was allowed but is
   not right, e.g. dropping crew who are not current for the shift. */
/* how many notes have been SHOWN — a note that is waiting to be said asks it, so as not to replace one raised since
   (ui/seen.ts; the fresh read of the leftovers batch, 14 Oct 26 — F3) */
let SHOWN=0;
export function toastCount():number{ return SHOWN }
// The Approvals decision note gives way to any passing note that actually shows.
const listeners = new Set<() => void>()
export function onToast(fn: () => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}
// Another note is taking the same place. Do not leave the fading words on top of it.
export function replaceToast() {
  clearToast()
  const t = document.getElementById('toastEl')
  if (t?.style.opacity === '0') t.remove()
}
export function toast(msg:any,kind:any,part?:ToastPart){
  /* hushed (hushToast, below — U1 of chat 352's fourth read): nothing is drawn, said to a reader or counted as shown */
  if(HUSH)return;
  if(BATCH){ BATCH.push({msg:String(msg==null?'':msg).trim(),kind,part}); return; }
  SHOWN++;
  stopHearing();
  for (const fn of listeners) fn()
  let t=$('toastEl'); if(!t){t=document.createElement('div');t.id='toastEl';
    /* above the scheduler board (400) and the drag ghost (520) — a toast raised
   from inside the board used to render behind it */
    /* pointer-events:none — a toast is never clicked, and its time over it is only FADED,
       not removed (the one thing that takes the box off the page is hushToast, below — the
       tidiness note of chat 353's fifth read), so at opacity 0 it went on swallowing every drop that landed on the
       bottom-centre of the screen: applyDrop got the toast, matched nothing, and
       returned silently. The dead rectangle even changed size with the last message,
       which is what made it feel random. */
    /* transition:opacity — part of the 25 Aug 26 motion set: the show fades
       in and the timeout's opacity='0' fades out instead of snapping. The
       blanket reduced-motion rule in scheduler.css kills it (its !important
       beats an inline style), so no JS gate is needed for this half. */
    /* overflow-wrap:anywhere — A WORD TOO LONG FOR THE BOX IS BROKEN INSIDE IT ([UI-SLEEK-PASS] round 4's leftovers (1),
       walker c's C7, 24 Nov 26): a note names what was typed ("… is not a time"), and sixty letters with no space ran
       about 10px past the note's border on a phone, where the box is held 12px from each side (placeToast). A box
       breaks inside a word only where the word cannot fit, so no ordinary note's lines move; `anywhere` rather than
       `break-word` so that on a desktop, where the box is as wide as its words, such a word cannot widen it off the
       screen either. Pinned: e2e/inputs-batch2.spec.ts "the note's box". */
    t.style.cssText='position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:540;pointer-events:none;background:var(--panel-2);border:1px solid var(--edge-2);color:var(--ink);padding:10px 16px;border-radius:10px;font-size:12.5px;box-shadow:0 20px 50px -20px rgba(0,0,0,.8);transition:opacity .22s ease;overflow-wrap:anywhere';
    /* the reader hears the region's copy (sayToReader, above), never this box as well */
    t.setAttribute('aria-hidden','true');document.body.appendChild(t);}
  const blocked=kind==='blocked';
  if(blocked){ t.dataset.face='blocked'; blockedFace(t,String(msg==null?'':msg)) }
  else { delete t.dataset.face; t.textContent=msg }
  t.style.opacity='1';
  sayToReader(String(msg==null?'':msg));
  placeToast();
  /* 'hard' (5 Sep 26) — the drop delta's colour for a breach the validator
     raised at hard severity: same red as the puck's own ring, same hold as
     a warn toast. Anything else keeps the plain face. */
  const tint=kind==='hard'?'var(--hard)':kind==='warn'?'var(--adv)':null;
  t.style.borderColor=tint||'var(--edge-2)';
  t.style.color=tint||'var(--ink)';
  /* the pop — a WAAPI rise, because the element's position is inline style,
     not a class a keyframe could target cleanly. Same guard idiom as
     InputsCal's month slide: no animate() in jsdom, and reduced-motion
     opts out (WAAPI is the one motion the CSS blanket cannot reach). The
     keyframes carry the base translateX(-50%) — dropping it would walk the
     toast off-centre for the length of the animation. On a phone the note is
     not shifted at all (D828 — placeToast), so there the keyframes carry no
     translateX: with it the full-width note would slide in from half a screen
     to the left. */
  try{
    if(typeof (t as any).animate==='function'&&!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)){
      /* (its own shift, not always half its width: the note after "Keep them" may stand to one side — clearOfWindow) */
      const rest=t.dataset.wide?'none':t.style.transform, shift=t.dataset.wide?'':rest+' ';
      (t as any).animate(
        /* it rises into its place at the foot, and drops into it at the top — and under the control pressed (the guard's
           note, data-at="ctl" — placeToast's anchored branch; §4.6) */
        [{transform:`${shift}translateY(${t.dataset.at==='top'||t.dataset.at==='ctl'?-8:8}px)`},{transform:rest}],
        {duration:200,easing:'cubic-bezier(.22,.61,.36,1)'})
    }
  }catch(_){/* motion is decoration — a throw here must never eat the toast */}
  /* HOW LONG IT HOLDS — long enough to READ (owner, 21 Sep 26: "the inputs
     bubble warning timing is a bit too short as well to read it. Maybe
     increase the timing a bit if conflicts are recognised").
     It was a flat 2.6s plain / 4.2s tinted, which is fine for "Saved" and far
     too quick for the clash notes, which are whole sentences and sometimes
     several of them joined end to end — the longer the message, the more it
     mattered and the less time there was. So the hold now GROWS with the
     message: the flat time as a floor, then reading time on top, capped so a
     runaway message cannot park a toast on screen for ever. */
  const hold=Math.min(HOLD_MAX,Math.max(tint||blocked?4200:2600,String(msg).length*60+1200));
  toastEnd=performance.now()+hold; toastUp={msg:String(msg==null?'':msg),kind};
  if(toastT)clearTimeout(toastT); toastT=setTimeout(()=>{ toastEnd=0; toastUp=null; t.style.opacity='0';
    /* a test's page may be gone before its note's time is up (GitHub's run 52067014252: every test passed, the group red) */
    if(typeof document==='undefined')return;
    stopHearing();
    /* the reader's copy goes with it, where it is still this note's — no stale words for a reader to meet later */
    const r=$('srSay'); if(r&&r.textContent===String(msg==null?'':msg))r.textContent='' },hold);
}
/* A SIGN-IN OR SIGN-OUT TAKES THE TOAST DOWN ([ACCOUNTS], 26 Sep 26 — found by the walk):
   a message raised by one person ("viper@mail can sign in now") held for its full
   reading time and was still on screen when the next person signed in on the same
   browser. Every other transient already ends at the session reset (VIEW_RESET
   'session', ui/pops.ts); the toast joins them. */
/* HOW LONG THE NOTE ON SCREEN STILL HOLDS, in ms — 0 when none is up (his D3459, 9 Dec 26: sign-out's reload waits for a
   warning to be read — ui/logout.ts).
   COUNTED ON THE PAGE'S OWN CLOCK (U2 of chat 352's fourth read — the security read's F2, Opus's F2): it read the
   computer's time (Date.now), so that time set back an hour while a warning was up — a network correction, or by hand
   — made this answer "an hour", and sign-out's reload waited the hour, the person who signed out pressing Sign in to
   no effect all the while (the warning itself long gone, on its own timer); set forward it answered 0 with the
   warning still up, and sign-out took it down and reloaded at once. performance.now does not move with the
   computer's time; and whatever it says, the answer is never more than the longest a note holds (HOLD_MAX). */
const HOLD_MAX=12000;
let toastEnd=0;
export function toastLeftMs():number{ return toastEnd?Math.min(HOLD_MAX,Math.max(0,toastEnd-performance.now())):0 }
/* THE NOTE ON SCREEN NOW — its words and kind, null when none is up — and THE ONE WAY A NOTE OUTLIVES A SESSION RESET
   (the reads of 11 Dec 26, combined R3; his D3459). Sign-out's reset takes every note down; a document warning already
   up at the press was going with them, unread, and the page reloading at once. ui/logout.ts asks what is up and, for
   that warning alone, runs its reset inside keepToast: the note stays, with the time it had left, on its own timer.
   Only for the length of that one call — the next person's sign-in is a reset outside it and takes the note down. */
let toastUp:{msg:string,kind:any}|null=null;
export function toastShowing():{msg:string,kind:any}|null{ return toastLeftMs()?toastUp:null }
let KEEP=false;
export function keepToast<T>(fn:()=>T):T{ KEEP=true; try{ return fn() } finally{ KEEP=false } }
/* THE NOTE TAKEN DOWN AT ONCE, AND NONE DRAWN UNTIL THE NEXT SESSION RESET (U1 of chat 352's fourth read — Fable's F1,
   the security read's F1, Opus's F1). Another person has pressed Sign in on a page where the last person's document
   warning is up, or may yet come (ui/logout.ts otherPressed): nothing of it may stay drawn or be read out. clearToast
   was not enough for that: it only starts the fade, with the words still in the box, and a warning raised a moment
   later — a write ending — was drawn afresh. Here the box is taken off the page whole (no fade; toast() makes it again
   when next asked), the reader's copy is emptied with the words still waiting to go into it, and every later toast()
   does nothing — until clearToast is next asked: by a sign-in or a sign-out, each a session reset, so the next person
   let in has his notes as ever. (clearToast has two other callers, and each lifts the hush too — the OIL question's
   wait, ui/oilwait.ts holdForOil, and the "Set as default" bar, ui/SecDefaultSnackbar.tsx; both are reached only by
   someone signed in, and the hush is only ever on with nobody in: the readers of chat 353's fifth read; and
   goAtPress, above, only while a note shows, and under the hush none does.) Not stopped
   by keepToast, which holds only for sign-out's own reset. */
let HUSH=false;
export function hushToast():void{
  HUSH=true; toastEnd=0; toastUp=null;
  if(toastT){clearTimeout(toastT);toastT=null} if(sayT){clearTimeout(sayT);sayT=null}
  if(typeof document==='undefined')return;
  stopHearing();
  $('toastEl')?.remove(); const r=$('srSay'); if(r)r.textContent='';
}
export function clearToast(){ HUSH=false; if(KEEP)return; toastEnd=0; toastUp=null; if(toastT){clearTimeout(toastT);toastT=null} if(sayT){clearTimeout(sayT);sayT=null} if(typeof document==='undefined')return; stopHearing(); const t=$('toastEl'); if(t)t.style.opacity='0'; const r=$('srSay'); if(r)r.textContent='' }   // no DOM in the node tests that sign in and out; the reader's copy goes with the note, so the next person to sign in never finds the last one's words
VIEW_RESET.push({ name: 'TOAST', scopes: ['session'], reset: clearToast })
