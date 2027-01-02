/* The scheduler-board panel builders — sbInputsHTML, sbNotesPanel,
   sbProgPanel, sbSimPanel, sbSlot, labelToTitle/titleToLabel — verbatim. */
import { glyphSvg, REORDER_INNER } from './glyphs'
import { DAYS } from '../engine/data'
import { requestOfBox } from '../engine/overlay'
import { rowPeopleDrawn, inputRowSeveral } from '../engine/grouprows'
import { odOut, isOD, listedPersonal, listedUnavail, INPUTS, sansFaceShown, inputsOn, remarksShown, remarksTyped, tillOf, shortYear, inpMeta, inputCoversDate, inpLabel, inpId, inpTimeText, isPersonal, isUnavail, isSansAvail, isUpchit, oilAsks, sansBadge, facesOf, facesDrawn, iuTail } from '../engine/inputs'
import { PEOPLE, whoId } from '../engine/people'
import { unavailFaces } from '../engine/rowinput'
import { noteText } from '../engine/note'
import { hhmm, fmtHM, parseHM } from '../engine/time'
import { sevOf, chipOf } from '../engine/validate'
import { whoArr, acceptedDay } from '../engine/slots'
import { alAttr, bookTail } from '../engine/publish'
import { drawnGround, timesAstray } from '../engine/order'
import { esc, PIOPEN, notePub } from '../state/view'
import { canEditSched } from '../state/auth'
import { isMember } from '../state/perms'
import { oilModeOn, oilSeatHTML, oilItemCellHTML, oilItemOfKey, oilRowPeople, oilClaimWin, inputItemKey, oilInertWrap, inputEarnsNoOilWhy } from './oilmode'
import { rowItemKey, groundItemKey } from '../engine/oil'
import { rowKindTag, inpKindTagHTML, inpCxHTML, inpCxCls, oilSeatDeco, reqRmkParts, onCommon, commonOrder, emptyBoxMark } from './html'
import { ORD, puck, puckMarks, rowCls, accCtl, GP_TAKEOFF_NOTE, inpEditLabel, lateTag, lateChip, lateRowCls, lateRowTitle, dormRowCls, dormRowTitle, sansCardsHTML, notePubTog, ADDZ, exemptDeskOwn, exemptLineOwn, unavMarkAtt, goneAttr, goneTail, rowGone, goneSpots, alSaid, saidIn } from './html'

/* ONE CLOCK ON THE BOARD — hh:mm (owner, 30 Aug 26, reversing the 29 Aug
   4-digit pass: "most of the timing format is 08:00 … make sure everything
   follows that format consistently"). Every time this board prints reads
   '09:00' — brief, take-off, land, duty / sim / ground / programme start-end,
   the wave in-time note and the aircrew input rows alike — which matches the
   week, the warnings and the CSV (fmtT / fmtTxt / hhmm are pinned to the colon
   form by the read-only reference-parity gate, so this is the app's ONE
   format, not a board-only look). The model still stores a duty time BOTH ways
   in old data — templates used to mint '0700' while txtSet writes '07:00' —
   so the renderers wrap every stored time string in engine/time's fmtHM (the
   colon display fold); the STORED value and every engine reader are untouched
   (parseHM takes either form), and the edit box still ACCEPTS either form
   (hmOK), so a scheduler can type 0800 and see 08:00. */

/* ---- reorder grip + nudge buttons (owner, 8 Aug 26) -----------------------
   A grip at the far left on desktop, ▲/▼ in the row's own control cluster on a
   phone, where a tall multi-strip flying block and a scrolling finger make a
   drag the wrong gesture. BOTH are always emitted and CSS picks: rendering by
   viewport would make the panel string-diff depend on window size and would not
   survive a resize.
   `mv:<kind>.<container…>.<index>` — parsed only by engine/reorder.ts, and
   carried by the ROW element itself (data-move on .sb-line / .sb-arow /
   .sb-nrow), never by the grip: Task 7's drag machine finds the row under the
   moving pointer with closest('[data-move]'), and a pointer is over the row's
   middle far more often than over an 18px handle — the address has to resolve
   there, not on the grip, or a drag would only ever find a target while
   hovering the handle, which is no drag at all. */
export function sbGrip(ro?:any){
  /* ALWAYS emitted now (review fix, 9 Aug 26 — finding #1). Every row
     template in scheduler.css reserves a fixed leading 18px track for this
     element no matter the render mode, so omitting it (as this used to do
     whenever ro) left every OTHER field in the row one track out of
     register with its own header — a read-only board's callsign input went
     64px → 18px, its notes input 783px → 22px, on every single row. `ro`
     now governs only two things: the `.ro` class, which scheduler.css turns
     into `visibility:hidden` (the box still generates and still holds its
     grid track — display:none would not, and would reproduce the exact
     register bug this fixes) — and the row's OWN data-move attribute
     (rowMove, below), which is what the drag machinery actually keys off.
     rowdrag.ts's onDown already requires closest('[data-move]') on the row
     before it will start anything, so a read-only row's grip is inert the
     moment rowMove withholds that attribute — no separate interaction gate
     needed here. */
  return `<span class="sb-grip${ro?' ro':''}" title="${ro?'':'Drag to move this row'}">⠿</span>`;
}
/* the row's OWN data-move, gated the same way the grip used to gate it: a
   preview or read-only board must render no live control at all, and that
   now includes the address itself, or a stale mutable-looking attribute
   would sit on markup nothing can act on. */
export function rowMove(addr:any,ro?:any){
  return ro?'':` data-move="${addr}"`;
}
/* THE ▲▼ ROW NUDGE IS GONE (owner, 31 Aug 26 — "remove up and down arrow and add a
   drag marker to those lines"). Every dense row now reorders by DRAGGING its dotted
   grip (.sb-grip), shown at ALL widths — the phone used to hide the grip and show ▲▼
   because a packed row had no room to grab; the first box is shortened to make that
   room now (scheduler.css §board row grip). Returns '' so no button renders (which
   also drops ~2 nodes per row from the board's DOM budget). Kept as a function, and
   its call sites left in place, so the removal is one edit; the boardMbtn mv:up/dn
   branch stays as an inert safety net for any stale element. */
export function sbNudge(_addr:any,_ro?:any){ return ''; }
/* Auto sort — a way back to a sensible order that isn't Undo (owner, 8 Aug
   26). One button per section, beside its own + Row / + Line, gated on the
   same ro flag as the grip and the nudge buttons: a preview or read-only
   board renders no live control at all. `addr` is the section address
   engine/reorder.ts's sortsec dispatch in boardMbtn parses — NOT a mv:
   address, sorting is a whole-section operation, not a row move. */
/* `astray`: the list's times are out of order (D4883): the button that puts them right is amber, its words and its edge, and asks "Auto sort?", until
   they are. One press sorts either way. */
/** …put right in place while the caret holds its section, which is written again only as the caret leaves it (SchedBoard.tsx), so that it asks the moment
 *  a time is typed (D4883) */
export function refreshSortSign(root:HTMLElement|null,di:any){
  const b=root&&root.querySelector<HTMLElement>(`[data-sortsec="g.${di}"]`); if(!b||!DAYS[di])return;
  const t=document.createElement('template'); t.innerHTML=sbSortBtn(`g.${di}`,false,timesAstray(DAYS[di]));
  const now=t.content.firstElementChild as HTMLElement; if(b.className===now.className)return;
  b.className=now.className; b.title=now.title; b.lastChild!.textContent=now.lastChild!.textContent;
}
export function sbSortBtn(addr:any,ro?:any,astray?:boolean){
  /* the typed ⇅ is the app's drawn Reorder mark (owner D1703, 5 Nov 26) */
  return ro?'':`<button class="mbtn${astray?' astray':''}" data-sortsec="${addr}" title="${astray?'Times out of order. Sort this section.':'Sort this section'}">${glyphSvg(REORDER_INNER)} Auto sort${astray?'?':''}</button>`;
}

export const SB_BANDS=[
  {k:'early',t:'Early',      note:'before 08:00',    lo:0,   hi:480},
  {k:'am',   t:'Morning',    note:'08:00 – 11:59',   lo:480, hi:720},
  {k:'mid',  t:'Midday',     note:'12:00 – 13:59',   lo:720, hi:840},
  {k:'pm',   t:'Afternoon',  note:'14:00 – 16:59',   lo:840, hi:1020},
  {k:'eve',  t:'Evening',    note:'17:00 – 19:59',   lo:1020,hi:1200},
  {k:'late', t:'Late',       note:'20:00 onwards',   lo:1200,hi:100000},
];
/* The colour a type chip wears on the board. Read off INPUT_META rather than
   its own regexes (10 Aug 26): it used to test /^Downchit/ and /^Detachment/
   by hand, and with twenty types those two would simply have stopped matching
   anything — every medical code and OD would have quietly turned into the
   grey ty-gp, which is the "ordinary commitment" colour. Same four colours,
   now derived: medical keeps the downchit red, leave the leave green, OD the
   detachment amber it inherits, and the activity types the grey. */
export function inTypeCls(t:any){
  const m=inpMeta(t);
  if(!m)return 'ty-gp';
  return m.grp==='med'?'ty-dn':m.grp==='leave'?'ty-lv':m.grp==='duty'?'ty-dt':m.grp==='sans'?'ty-sn':'ty-gp';
}
/* The remarks cell shared by the board's two input surfaces — the inputs bands
   and the Personal Inputs panel. The LATE badge leads it (owner, 9 Aug 26 —
   the mark moved out of the type chip into remarks); the cell clips with an
   ellipsis, so anything that must survive a long remark has to come first.
   The em dash is the placeholder for "nothing written", and it is dropped when
   the badge is there — "LATE —" would read as a remark that says nothing. */
/* dt (optional): only ever passed for a SANS row, from sbInpRow's read-only
   branch below — sbInputsHTML's own call omits it, so that surface is
   unchanged. The badge prefixes the same way lateTag does, one span nested
   inside this cell rather than a new sibling, because sbi-rm is a grid CHILD
   in both callers and adding a sibling there would misregister every column
   after it (the c6r register lesson, see sbInpRow). */
function sbiRmk(inp:any,dt?:any){
  /* printed: the typed words, then "till <its last day>" from its dates (owner D948 — engine/inputs.ts remarksShown) */
  const lt=lateTag(inp), v=remarksShown(inp);
  const sb=isSansAvail(inp.type)&&dt?sansBadge(inp.person,dt):'';
  const sbt=sb?`<span class="sansb" title="SANS availability">${esc(sb)}</span>`:'';
  return `<span class="sbi-rm" title="${esc(v)}">${lt}${sbt}${esc(v)||(lt||sbt?'':'—')}</span>`;
}
/* No longer rendered on the board (owner, 22 Aug 26 — the summary band was
   removed; the live Personal Inputs / Unavailable / SANS panels carry the
   data). Kept as a pure builder because probe-bridge still exposes it. */
export function sbInputsHTML(d:any,di:any){
  const rows=inputsOn(d.dt).flatMap((r:any)=>facesOf(r));
  let h=`<div class="sbi-h"><b>Inputs · ${esc(d.dow)} ${esc(shortYear(d.dt))}</b>`
   +`<span class="sbi-n">${rows.length} entr${rows.length===1?'y':'ies'} · morning → late</span></div>`;
  if(!rows.length)return h+`<div class="sbi-empty">No personal inputs submitted for this day.</div>`;
  const row=(inp:any)=>{
    const pk=PEOPLE[inp.person]
      ? `<span class="seat">${puck(inp.person,puckMarks(di,inp.person).sev,true,puckMarks(di,inp.person).flag)}</span>`
      : `<span class="itxt">${esc(inp.person)}</span>`;
    const t=inp.allday?(inp.endDate?`all day · till ${esc(inp.endDate)}`:'all day')
                      :`${hhmm(inp.s)} – ${hhmm(inp.e)}`;
    return `<div class="sbi-row"><span class="sbi-t">${t}</span>${pk}`
      +sbiName(`<span class="sbi-ty ${inTypeCls(inp.type)}" title="${esc(inp.type)}">${esc(inpLabel(inp))}</span>`,inp)
      +sbiRmk(inp)+`</div>`;
  };
  const band=(title:any,note:any,cls:any,list:any)=>`<div class="sbi-band ${cls}">${title}<span class="bn">${note}</span></div>`
      +list.map(row).join('');
  const allday=rows.filter((r:any)=>r.allday)
    .sort((a:any,b:any)=>(PEOPLE[a.person]?PEOPLE[a.person].cs:a.person).localeCompare(PEOPLE[b.person]?PEOPLE[b.person].cs:b.person));
  if(allday.length)h+=band('All day','full-day inputs',' allday',allday);
  SB_BANDS.forEach((b:any)=>{
    const g=rows.filter((r:any)=>!r.allday&&(r.s||0)>=b.lo&&(r.s||0)<b.hi).sort((x:any,y:any)=>(x.s||0)-(y.s||0));
    if(g.length)h+=band(b.t,b.note,b.k,g);
  });
  return h;
}
/* ---- board panel 1: overall notes for the whole day ---------------------
   Free-text lines that head the day in the week view (EP of the week, ORDERS,
   whatever the scheduler wants everyone to read first). */
/* pv: the board is showing a published snapshot — every control that could
   write is withheld (disabled inputs, no add/del/CX buttons, no drop targets),
   because the keys in this markup address the LIVE model, not the snapshot.
   ro: pv OR not in edit mode (board.ts's stoRO/mvRO) — widened alongside pv
   at every gate below (reviewer-found residual, 9 Aug 26): a read-only board
   (a session that may not edit it, board still legitimately open on its
   own page) used to leave this panel's +Note/nudge/delete live and its own
   text input `disabled`-free, exactly the same shape of gap the flying
   line's inputs had before the first pass of this fix. */
export function sbNotesPanel(d:any,di:any,pv?:any,ro?:any){
  const n=d.notes||[];
  let s=`<div class="sb-panel notes"><div class="sb-ph">Overall notes `
    +(ro?'':`<span class="gctl"><button class="mbtn add" data-nadd="${di}" title="Add a note line">+ Note</button></span>`)+`</div><div class="sb-pb">`;
  if(!n.length)s+=`<div class="sb-empty">Nothing yet — “+ Note” adds a line that every viewer sees at the top of the day.</div>`;
  /* the three trailing controls are wrapped in one .lctl, same as every
     other row (sbRowCtl / board.ts's prog row) — an unwrapped ▲▼✕ is three
     flat grid children, not one, and the phone template below is written
     for four items (grip-gone, nx, nin, lctl), not five */
  /* the note line WRAPS AND GROWS too (owner, 31 Aug 26 — the sibling of the
     Common Programme fix: it was the other free-text box on the board still a raw
     <input>, so a long overall note scrolled out of sight). boxHTML mints the
     growing `<textarea rows="1" class="nin">`; the .sb-nrow textarea CSS grows it.
     The placeholder stays — an Overall note line has always shown one. */
  n.forEach((t:any,ni:any)=>{ s+=`<div class="sb-nrow"${rowMove(`mv:n.${di}.${ni}`,ro)}>`+sbGrip(ro)+`<span class="nx">${ni+1}.</span>`
    +boxHTML('nin',`data-bfld="dn:${di}.${ni}"${alAttr(`dn:${di}.${ni}`)}${ro?' disabled':''}`,noteText(t),'e.g. EP, ORDERS, NO FLY, SQN OFF')
    +(ro?'':`<span class="lctl">`+sbNudge(`mv:n.${di}.${ni}`,ro)+`<button class="mbtn del" data-ndel="${di}.${ni}" title="Remove this note">✕</button></span>`)+`</div>`; });
  return s+`</div></div>`;
}
/* ---- board panel 2: overall programme (squadron-wide, affects everyone) --- */
export function sbProgPanel(d:any,di:any,pv?:any,ro?:any){
  const rows=d.allhands||[];
  /* its own rows, and the rows of inputs filed for ALL / ALL AVAIL drawn among them by start time (owner D955 — html.ts
     commonOrder; each such row the Ground Programme's own, drawn by sbGrRowHTML) */
  const cmn=commonOrder(rows,d.ground||[]);
  let s=`<div class="sb-panel prog"><div class="sb-ph">Common Programme `
    +(ro?'':`<span class="gctl">${sbSortBtn(`p.${di}`,ro)}<button class="mbtn add" data-padd="${di}" title="Add a squadron-wide item">+ Item</button></span>`)+`</div><div class="sb-pb">`;
  /* the Ground Programme's Reject line, where such an input stands here (owner D957) */
  if(!ro&&cmn.some((e:any)=>e.k==='g'&&requestOfBox(d,e.x)))s+=`<div class="sb-pinote">${GP_TAKEOFF_NOTE}</div>`;
  if(!cmn.length)s+=`<div class="sb-empty">Nothing squadron-wide yet — “+ Item” adds a mass brief, PT, safety stand-down and the like.</div>`;
  else{
    /* SAME c6r shape as the ground / duty / sim rows — Item | Start | End |
       People | Rmks | ctl — so the Common Programme reads and lays out exactly
       like the Ground Programme below it on a phone (owner, 22 Aug 26 — "make
       the common programme mobile layout similar to this", pointing at the
       ground list). The old `cprog` grid carried an extra DETAIL / location
       column between Item and Start; the owner asked for it gone ("no need for
       detail and location — you can remove it"), and dropping it is what lets
       the row collapse onto the c6r template with no divergence left to keep.
       The `.sub` model field and its `ap:*.sub` funnel key stay (keys.test.ts /
       publish.test.ts pin the keyspace) — it simply has no board editor now. */
    s+=`<div class="sb-acols c6r"><span></span><span>Item</span><span>Start</span><span>End</span><span>People</span><span>Rmks</span><span></span></div>`;
    cmn.forEach(({k,x,ri}:any)=>{
      if(k==='g'){s+=sbGrRowHTML(d,di,x,ri,ro,true);return;}
      oilRow(rowItemKey(x.rid));
      const arr=oilModeOn(di)?oilRowPeople(di,whoArr(x),rowItemKey(x.rid),oilWin(x)):whoArr(x);
      /* same hole guard as the week view — an empty .itxt shifts every later puck.
         ro, not pv, for the same reason every gate in this panel was widened
         (reviewer-found residual, 9 Aug 26) — these are the "36 draggable
         seats" the reviewer counted on a read-only board. */
      const inner=arr.map((nm:any,k:any)=>{const id=whoId(nm);
        /* the same missing decoration as the cockpit seats below (owner,
           21 Sep 26 — "Common programme should be earning oil"): this builder
           draws its own seat rather than going through sbSeat, so the green edge
           never reached the Common Programme on the board. */
        /* in the mode this seat is a tap target like every other, and it was
           not one (owner, 21 Sep 26): the Common Programme's NAME was already a
           switch, so a scheduler could stop the whole item earning but could not
           take ONE man off it — the same hole as the cockpit seats. */
        if(id&&PEOPLE[id]&&!PEOPLE[id].special&&oilModeOn(di))
          return oilSeatHTML(di,id,rowItemKey(x.rid),(oil:any)=>puck(id,null,true,null,false,null,oil));
        /* AND ITS COUNT CHIP, not just its bar (walk find, 22 Sep 26 —
           hand-pass finding 11). oilSeatDeco returns {oil, chip}: the bar AND
           the "27" that says how many men an ALL AVAIL placeholder stands for.
           This builder took `.oil` and threw `.chip` away, so the board's
           Common Programme drew the half-day bar and the words "earns half a
           day of OIL" with no number anywhere — while the week showed it. The
           board is where the day is worked. sbSeat emits both; so does this
           now. */
        if(id&&PEOPLE[id]){
          const deco=oilSeatDeco(di,id,`a:${di}.${ri}.${k}`);
          const m=puckMarks(di,id,ro);   // the week's four marks, dashed and dotted rings included (D94)
          /* its mark, and what a screen reader hears of it inside the puck (html.ts saidIn, D3066) — none in the OIL view
             (D3019): a placeholder reaches here there too, and k is then its place in the OIL list, not the stored one */
          const al=oilModeOn(di)?'':alAttr(`a:${di}.${ri}.${k}`)
          return `<span class="seat"${ro?'':` data-slot="a:${di}.${ri}.${k}"`}${al}${ro?'':' data-drag="1"'}>${saidIn(puck(id,m.sev,true,m.flag,m.dash,m.trace,deco.oil),al)}${deco.chip}</span>`;
        }
        return String(nm||'').trim()?`<span class="itxt">${esc(nm)}</span>`:'';}).join('')
        /* a man taken off it: a small place after the rest (D3011, html.ts rowGone); not in OIL mode (D3019) */
        +(oilModeOn(di)?'':goneSpots(rowGone([],[[`a:${di}.${ri}.`,arr]])));
      s+=`<div class="sb-arow c6r${rowCls(x)}"${rowMove(`mv:p.${di}.${ri}`,ro)}>`+sbGrip(ro)
        /* the Item box WRAPS AND GROWS like every other free-text board box
           (owner, 31 Aug 26 — the Common Programme Item was the one field that
           never got the 20 Aug growing-textarea treatment, so a long item name
           scrolled out of sight). sbTxt → boxHTML mints the `<textarea rows="1">`
           the duty/sim/ground rows already use; the .sb-arow textarea CSS grows
           it. Same funnel key, so nothing downstream changes. */
        +sbName(di,'ain',`ap:${di}.${ri}.prog`,x.prog,'',ro)
        /* (hand-built time boxes, so the emptied-box word, alEmp, is asked here as boxHTML asks it — D3018) */
        +((m:string)=>`<input class="atm${alEmp(m,x.str)}" data-bfld="ap:${di}.${ri}.str"${m}${ro?' disabled':''} value="${esc(fmtHM(x.str))}">`)(alAttr(`ap:${di}.${ri}.str`))
        +((m:string)=>`<input class="atm${alEmp(m,x.end)}" data-bfld="ap:${di}.${ri}.end"${m}${ro?' disabled':''} value="${esc(fmtHM(x.end))}">`)(alAttr(`ap:${di}.${ri}.end`))
        /* no "all" ghost on an empty people cell (owner, 26 Aug 26 — "if no
           puck is there, just assume that no one is planned for that line").
           The engine already reads it that way (whoArr matches named people
           only); the word said otherwise. Empty cell, same data-fill target. */
        +`<div class="ppl"${ro?'':` data-fill="a:${di}.${ri}.+"`}>${inner}${ro?'':ADDZ}</div>`
        +sbRmk(`ap:${di}.${ri}.rmks`,x.rmks,ro)
        +(ro?(x.info?`<span class="lctl"><span class="fyitag" title="Info only — not checked against the rules, and earns no OIL">ⓘ</span></span>`:'')
        :`<span class="lctl">`+sbNudge(`mv:p.${di}.${ri}`,ro)
        +`<button class="mbtn${x.cx?' on':''}" data-pcx="${di}.${ri}" title="${x.cx?'Restore this item':'Cancel this item (CX)'}">CX</button>`
        +`<button class="mbtn nfo${x.info?' on':''}" data-pinfo="${di}.${ri}" title="${x.info?'Info only — tap to check this item against the rules again':'Info only — show this item on the programme, never check it against the rules, and never earn OIL from it'}">ⓘ</button>`
        +`<button class="mbtn red${x.flag?' on':''}" data-pflag="${di}.${ri}" title="${x.flag?'Clear the red box':'Red box — flag for the next scheduler'}">■</button>`
        +`<button class="mbtn del" data-pdel="${di}.${ri}" title="Remove this item">✕</button></span>`)+`</div>`;
    });
  }
  return s+sbNote(d,di,'pn','prognotes','e.g. CFG visit shifts SODB right by 15 min — brief the duty crew.',ro)+`</div></div>`;
}
/* The scheduler's hand-over note for one block. Same text the week shows under
   the matching section, through the same funnel key — edit it in either place.
   Never on the view-only page: it is working traffic, not the issued programme. */
/* NO PLACEHOLDER (owner, 10 Aug 26). Every one of these boxes carried a
   worked example — "e.g. SDO swapped — Bane has the PHA at 1700" — and a
   scheduler reading the board fast could not tell a suggestion from a note
   somebody had actually left. The heading above already says what the box is
   for. `ph` is kept in the signature and ignored, so the four call sites stay
   self-documenting about what each note is FOR without printing it. */
export function sbNote(d:any,di:any,key:any,field:any,_ph:any,pv?:any){
  const k=`${key}:${di}`, pub=notePub(k,d);
  /* the show-on-view-only toggle (owner, Aug 26) — same builder the week uses, so
     a note's public state and label read the same on both surfaces. Only a live,
     editable board offers it; a read-only board just shows the current label. */
  const al=alAttr(k), tog=(!pv&&canEditSched())?notePubTog(k,pub,/data-alp=/.test(al)):'';
  return `<div class="sb-note"><div class="sb-nh">${pub?'Public notes':'Scheduler notes'}${tog}</div>`
    +`<textarea class="sb-nbox" data-bfld="${k}"${al}${pv?' disabled':''}>${esc(d[field]||'')}</textarea></div>`;
}
/* ---- duty / sim / ground panels (owner request, Aug 26) -------------------
   The board finally carries every section the week day carries. Same
   six-column grid (c6r): Item | Start | End | People | Rmks | ctl. Seats and
   fill targets speak the ordinary slot-key grammar, so the board's generic
   arm/drag handlers and the mutation funnel cover them with NO new wiring —
   only the row-level mbtns needed handler branches (board.ts).
   sbSeat/sbMore/sbTxt/sbRowCtl all keep the parameter NAME `pv` below — the
   original meaning (a frozen published-version preview) still applies
   whenever a caller genuinely passes the board's own `pv` — but every call
   site in this file now passes `ro` (pv OR not in edit mode) instead, the
   same widening board.ts's flying line already got, closing a
   reviewer-found residual (9 Aug 26): these rows' seats, fill targets, text
   inputs and CX/flag/delete clusters were still `pv`-only, so a read-only
   board (a session that may not edit it, board still legitimately open on
   its own page) left them fully live — dragging a name onto a duty row wrote it into the
   model, and a duty/sim/ground/programme text field kept whatever was typed
   into it even though the write was never committed. */
/* THE ITEM THE ROW BEING BUILT BELONGS TO ([OIL-AUTO-REMOVE] §7.4). Set at the
   top of each row, exactly as engine/oil.ts's own walk does, so a seat can be
   tagged with its row's OIL address without threading a parameter through every
   builder in this file. Read only while the day is in OIL mode. */
let OILITEM='';
const oilRow=(item:any)=>{OILITEM=item||'';return '';};
/* a row's NAME cell: the ordinary editable box, or — in OIL mode — the item's
   own toggle (§2.1 item 5). The board is read-only for schedule editing while
   the mode is on, and a disabled box cannot be tapped, so the name is the
   natural place for the item switch the owner asked for. */
/* A READ-ONLY CARD'S NAME, WITH ITS KIND WHERE THE NAME IS A TITLE (owner D717; Astra's read of the code, 3). The board
   shown read only — a look at an issued version, a member's view — draws an input's card by its own short route, and
   that route named a titled input and dropped its kind: an overseas duty titled "Exercise Darwin" has no programme row
   to say "OD" for it. The label rides the name's own cell (`.itemcell`), as on the editable card: the card's grid
   places its cells by their order, so it is never a cell of its own. An untitled card keeps the bare name it had. */
/* (a cancelled input's red CX tag leads the name, inside the same ONE cell — html.ts inpCxHTML, D767 reading 3) */
function sbiName(nameHtml:any,inp:any){const k=inpKindTagHTML(inp), x=inpCxHTML(inp); return k||x?`<span class="itemcell">${x}${nameHtml}${k}</span>`:nameHtml;}
function sbName(di:any,cls:any,path:any,v:any,ph:any,ro:any,extra?:any){
  if(oilModeOn(di))return oilItemCellHTML(di,OILITEM,v,cls);
  return sbTxt(cls,path,v,ph,ro,extra);
}
function sbSeat(di:any,key:any,id:any,pv?:any){
  if(!(id&&PEOPLE[id]))return '';
  /* in OIL mode a seat is a tap target for "does this man earn from THIS
     event", wearing his figure for the day in place of his CAT letter */
  /* A PLACEHOLDER IS NOT A PERSON AND HAS NO FIGURE TO WEAR ([ALL-AVAIL-WINDOW],
     D38). ALL / ALL AVAIL stands for men who can earn a full day, a half day and
     nothing at once, so it falls through to the ordinary drawing below and gets
     the sentinel's four-state bar AND ITS COUNT CHIP — the same thing the week
     has always drawn for it. Tapping that chip opens the window, which is where
     the men behind it are now switched off one by one. Without this the mode
     would draw a placeholder as though it were a man with a day figure. */
  if(oilModeOn(di)&&!PEOPLE[id].special)return oilSeatHTML(di,id,OILITEM,(oil:any)=>puck(id,null,true,null,false,null,oil));
  /* an exempt desk row rings for its OWN rule only — html.ts exemptDeskOwn,
     the one body the week's lSeat reads too */
  /* exemptDeskOwn gates itself on a plain preview (PV without flags), so a look that wears its warnings keeps the desk's
     own rule, as View-only Sched does (Fable's read of D187 #7) */
  const ex=exemptDeskOwn(di,key,id);
  /* the same green edge the week draws, from the same body (§2.10) */
  const oilDeco=oilSeatDeco(di,id,key);
  /* the week's four marks, dashed and dotted rings included (D94); an exempt seat keeps its own rule */
  const m=puckMarks(di,id,pv)
  const inner=ex===undefined?puck(id,m.sev,true,m.flag,m.dash,m.trace,oilDeco.oil):puck(id,ex?'hard':null,true,ex,false,null,oilDeco.oil);
  /* no amendment mark in the OIL view (D3019) — only a placeholder reaches here in it; its words inside the puck (saidIn) */
  const al=oilModeOn(di)?'':alAttr(key)
  return `<span class="seat"${pv?'':` data-slot="${key}"`}${al}${pv?'':' data-drag="1"'}>${saidIn(inner,al)}${oilDeco.chip}</span>`;
}
function sbMore(di:any,base:any,r:any,pv?:any){
  return ((r&&r.more)||[]).map((id:any,i:any)=>sbSeat(di,`${base}.x${i}`,id,pv)).join('');
}
/* `extra` carries per-cell attributes a caller needs on the input itself —
   today only the duty ROLE cell's data-rolepick hook. Passed as a string
   rather than another boolean so the next one costs nothing here.
   An EMPTY `ph` emits no placeholder attribute at all rather than an empty
   one: `placeholder=""` still counts as a placeholder to CSS, and the whole
   point of the 10 Aug pass is that a box with nothing in it looks empty. */
function sbTxt(cls:any,path:any,v:any,ph:any,pv:any,extra?:any){
  return boxHTML(cls,`data-bfld="${path}"${alAttr(path)}${pv?' disabled':''}${extra||''}`,v,ph);
}
/* ONE builder for every typed box on the board, because they now come in two
   ELEMENT shapes and the choice must not be made call site by call site
   (owner, 20 Aug 26 — "if the text overflows, the text box will grow
   vertically. Apply this to all text box as well").
   A free-text field is a <textarea rows="1">, not an <input>: an <input>
   cannot wrap its value at any width, and no CSS makes it — the text simply
   scrolls out of sight inside the box, which is the thing the owner is asking
   to stop. The GROWING is `field-sizing:content` in scheduler.css, the same
   mechanism the scheduler-notes box has used since 13 Aug 26 (and with the
   same graceful degradation to a one-line box where it is unsupported).
   A TIME cell stays an <input>: it holds `0715`, there is nothing in it to
   wrap, and the guard rails already refuse anything that is not a time.
   Class is what decides, so a caller keeps passing the class it always did.
   The leading newline is REQUIRED, not stray formatting: an HTML parser
   discards exactly one newline immediately after `<textarea>`, so without it
   a pasted value that genuinely starts with a blank line would lose it on
   every repaint. Enter still commits (textedit.ts's routeKeyDown), so a
   hand-typed break cannot get in — a paste is the only way one arrives. */
/* a row's own window, for resolving a sentinel puck inside it — the same rolled
   reading engine/oil.ts measures with, so the people shown are exactly the people
   credited. Unreadable times resolve nobody, which is the OIL rule too. */
function oilWin(r:any):[number,number]|null{
  const st=parseHM(r&&r.str), en=parseHM(r&&r.end);
  if(st==null||en==null)return null;
  const e=en<st?en+1440:en;
  return e>st?[st,e]:null;
}
/* [AL-LOOK] HIS D3018 (30 Nov 26): a typed box an amendment EMPTIED — a callsign, a mission, a time on a row with nobody
   on it — keeps the short mark a deleted remark keeps. A box with a hint shows the hint where the words were and the
   stylesheet reads it (`:placeholder-shown`, his D3020 for a remark); a box with NO hint is an <input> or <textarea> the
   stylesheet cannot tell is empty, so its builder says so here: marked (`alAttr`'s data-alc / data-aln in its attributes),
   empty and hintless → `alemp`, from which scheduler/04-pucks-sections.css draws the short mark. */
export const alEmp=(attrs:any,v:any,hint?:any)=>(!hint&&/ data-al[cn]=/.test(String(attrs||''))&&!String(v==null?'':v).trim())?' alemp':''
/* …AND ONLY A BOX THAT WAS EMPTIED (the fix reads' case B, 1 Dec 26 — html.ts emptiedMark): a box's key can carry more
   than its words (a sim's label key its typed crew name, CX, flag and reason; a Ground item's name its CX, flag, ⓘ and
   reason; a duty block's label its wave), so a box always blank wore the emptied mark when one of those changed. A typed
   box of the board (its `data-bfld`) wears the short mark only where its own words were there before the change: a box
   with a hint by `alhemp` (the hinted-box rule is scoped to it), one with none by `alemp`; where it was emptied at an
   earlier amendment than its key's latest, that amendment's mark replaces the key's. Never emptied: neither class. */
const AL_ATTR=/ data-alc="\d+"(?: data-alo="1")? title="[^"]*"| data-alp="1" data-aln="\d+" title="[^"]*"/
export const alHemp=(path:any,v:any,hint:any)=>(hint&&emptyBoxMark(path,v,alAttr(path)).emp)?' alhemp':''
export function boxHTML(cls:any,attrs:any,v:any,ph:any){
  const fp=/data-bfld="([^"]+)"/.exec(String(attrs||'')), m=AL_ATTR.exec(String(attrs||''))
  if(fp&&m){const em=emptyBoxMark(fp[1],v,m[0])
    if(em.emp&&em.at!==m[0])attrs=String(attrs).replace(m[0],()=>em.at)
    cls=String(cls)+(em.emp?(ph?' alhemp':' alemp'):'')}
  else cls=String(cls)+alEmp(attrs,v,ph)
  const p=ph?` placeholder="${ph}"`:'';
  if(/(^|\s)(atm|tm)(\s|$)/.test(cls))return `<input class="${cls}" ${attrs} value="${esc(fmtHM(v))}"${p}>`;
  return `<textarea rows="1" class="${cls}" ${attrs}${p}>\n${esc(v||'')}</textarea>`;
}
/* a duty / sim / ground / programme remarks input, shown at ALL times now
   (owner, 16 Aug 26). It used to be hidden while empty on a phone with a "+"
   on the row's control strip to reveal one at a time (the RMKOPEN machinery,
   now retired) — but the owner asked every box to sit beside the pucks on
   their own row instead, where an empty one costs no extra line, so there is
   nothing to hide or reveal. The faded "Remarks" placeholder says what the
   empty box is. */
function sbRmk(path:any,v:any,pv:any){
  return sbTxt('ain rmkin',path,v,'Remarks',pv);
}
/* fyi (7th param): only the GROUND rows pass it — the ⓘ info-only toggle is a
   ground/Common-Programme thing (owner, 1 Sep 26), so the duty and sim rows
   sharing this builder never draw it. On a read-only surface the button gives
   way to a static ⓘ tag, so a reader still sees which items are FYI. */
function sbRowCtl(pv:any,o:any,addr:any,pre:any,what:any,mv?:any,fyi?:any){
  return pv?(fyi&&o&&o.info?`<span class="lctl"><span class="fyitag" title="Info only — not checked against the rules, and earns no OIL">ⓘ</span></span>`:'')
    :`<span class="lctl">`+(mv||'')
    +`<button class="mbtn${o.cx?' on':''}" data-${pre}cx="${addr}" title="${o.cx?'Restore '+what:'Cancel '+what+' (CX)'}">CX</button>`
    +(fyi?`<button class="mbtn nfo${o.info?' on':''}" data-${pre}info="${addr}" title="${o.info?'Info only — tap to check this item against the rules again':'Info only — show this item on the programme, never check it against the rules, and never earn OIL from it'}">ⓘ</button>`:'')
    +`<button class="mbtn red${o.flag?' on':''}" data-${pre}flag="${addr}" title="${o.flag?'Clear the red box':'Red box — flag for the next scheduler'}">■</button>`
    +`<button class="mbtn del" data-${pre}del="${addr}" title="Remove ${what}">✕</button></span>`;
}
/* ROLE, not Item (owner, 10 Aug 26) — a duty row names a job, and "Item" read
   as a generic list entry. The other c6r panels (sims, ground) keep Item:
   those rows genuinely are items, not roles, so this constant is duties-only
   and the shared one below stays as it was. */
const C6_DUTY=`<div class="sb-acols c6r"><span></span><span>Role</span><span>Start</span><span>End</span><span>People</span><span>Rmks</span><span></span></div>`;
const C6=`<div class="sb-acols c6r"><span></span><span>Item</span><span>Start</span><span>End</span><span>People</span><span>Rmks</span><span></span></div>`;
export function sbDutyPanel(d:any,di:any,pv?:any,ro?:any){
  const dws=d.dutywaves||[];
  let s=`<div class="sb-panel duty"><div class="sb-ph">Duties `
    +(ro?'':`<span class="gctl"><button class="mbtn add" data-dwadd="${di}" title="Add a duty block">+ Block</button></span>`)+`</div><div class="sb-pb">`;
  if(!dws.length)s+=`<div class="sb-empty">No duty blocks yet — “+ Block” adds one.</div>`;
  dws.forEach((dwv:any,wi:any)=>{
    s+=`<div class="sb-psub">`+sbTxt('ain',`dl:${di}.${wi}`,dwv.label,'WAVE 1 DUTIES',ro)
      +(ro?'':`<span class="gctl">${sbSortBtn(`d.${di}.${wi}`,ro)}<button class="mbtn add" data-dradd="${di}.${wi}" title="Add a duty row">+ Row</button>`
      +`<button class="mbtn del" data-dwdel="${di}.${wi}" title="Remove this block and its rows">✕ Block</button></span>`)+`</div>`;
    if((dwv.rows||[]).length)s+=C6_DUTY;
    /* MODEL order, not dutySort — an editor whose rows jump as a role is typed
       would be hostile, and the slot keys are model indices anyway */
    (dwv.rows||[]).forEach((r:any,ri:any)=>{
      const base=`d:${di}.${wi}.${ri}`, t=`dr:${di}.${wi}.${ri}`;
      oilRow(rowItemKey(r.rid));
      /* INSIDE THE MODE A DESK SHOWS THE PEOPLE IT CREDITS ([OIL-SEATS-CAN-EARN]
         step 7, register OIL8). A placeholder on the desk or under it opens into
         the men it stands for, each with his own puck, so one can be taken off
         the crowd; drawn as one inert body the row's whole switch was the only
         door, all of them or none. Step 5 made this desk EARN — a crowd being
         paid with no way to correct it is worse than one not paid at all. */
      const inner=oilModeOn(di)
        ? oilRowPeople(di,[r.id,...(r.more||[])],rowItemKey(r.rid),oilWin(r)).map((pid:any)=>sbSeat(di,base,pid,ro)).join('')
        : (PEOPLE[r.id]?sbSeat(di,base,r.id,ro):(r.id?`<span class="itxt">${esc(r.id)}</span>`:''))+sbMore(di,base,r,ro);
      /* NO PLACEHOLDERS ON A DUTY ROW (owner, 10 Aug 26). They read as typed
         text — an empty role box showed "SDO" and a blank block looked
         staffed. The column headings above already say Role / Start / End /
         Rmks, so the ghost words were saying it twice and lying once. The
         ROLE cell offers its pick-list on click instead (data-rolepick). */
      s+=`<div class="sb-arow c6r${rowCls(r)}"${rowMove(`mv:d.${di}.${wi}.${ri}`,ro)}>`+sbGrip(ro)
        +sbName(di,'ain',`${t}.role`,r.role,'',ro,ro?'':` data-rolepick="${di}.${wi}.${ri}"`)
        +sbTxt('atm',`${t}.str`,r.str,'',ro)+sbTxt('atm',`${t}.end`,r.end,'',ro)
        /* a desk an amendment left EMPTY keeps the mark of the man taken off it (D2980, D3010 — html.ts goneTail, the
           week's one body): its "+ add" box ready to fill, a small empty place read-only; a man taken off a desk that
           keeps another, a small place after him (D3011 — html.ts rowGone); not in OIL mode (D3019) */
        +((g:string[],all:boolean)=>`<div class="ppl"${ro?'':` data-fill="${base}.+"`}>${inner}${goneSpots(all?g.slice(1):g)}${goneTail(all?(g[0]||''):'',!ro)}</div>`)(
          oilModeOn(di)?[]:rowGone([[base,r.id]],[[base+'.x',r.more]]),!r.id&&!(r.more||[]).some(Boolean))
        +sbRmk(`${t}.rmks`,r.rmks,ro)
        +sbRowCtl(ro,r,`${di}.${wi}.${ri}`,'dr','this duty',sbNudge(`mv:d.${di}.${wi}.${ri}`,ro))+`</div>`;
    });
  });
  return s+sbNote(d,di,'dtn','dutynotes','e.g. SDO swapped — Bane has the PHA at 1700, Pike covers the last hour.',ro)+`</div></div>`;
}
/* D50 — A SIM ROW ALWAYS SHOWS ONE SPARE SEAT, EVEN WHEN IT IS FULL (owner,
   22 Sep 26, during the walk: "Keep one spare seat showing").
   Every other kind of row carries a thin drop strip under its people, so there
   is always somewhere that means "another body". The seat grid hides that strip
   on purpose (`.ppl.fcprcp .addz` in scheduler.css) and padded its seats to an
   EVEN count — which leaves a spare only when the count is ODD. A sim row
   holding an even number of people therefore had no door at all, and the drag a
   scheduler would naturally make landed on a seated man and replaced him with
   nothing on screen to say so. It costs one row of height on a full sim row; the
   owner was shown that cost and chose it over filing the gap.
   THE TEST IS "IS THERE AN EMPTY SEAT", not "is the count even": on a row whose
   own FCP or RCP is still empty that seat IS the door, so nothing is added and
   the height is only spent where it buys something. A pair is opened rather than
   a single slot because the grid is two columns wide and the pairing carries
   seat identity — a lone slot with a hole beside it reads as a gap, which is the
   same reason the odd-count padding exists at all.
   Read-only boards draw no empty seats at all, so they are left alone. */
function simSpare(cells:string,slot:(i:any)=>string,from:number,ro:any):string{
  return ro||/sb-slot empty/.test(cells)?cells:cells+slot(from)+slot(from+1);
}
export function sbSimRowsPanel(d:any,di:any,pv?:any,ro?:any){
  const sims=d.sims||{};
  let s=`<div class="sb-panel simr"><div class="sb-ph">Sims </div><div class="sb-pb">`;
  [['AMT','amt'],['OFT','oft']].forEach(([title,kind]:any)=>{
    const rows=sims[kind]||[];
    s+=`<div class="sb-psub"><span class="ntx">${title}</span>`
      +(ro?'':`<span class="gctl">${sbSortBtn(`s.${di}.${kind}`,ro)}${kind==='amt'?`<button class="mbtn add" data-sblkadd="${di}" title="Add an AMT block — BRIEF, BOX and DEBRIEF together">+ Block</button>`:''}<button class="mbtn add" data-sradd="${di}.${kind}" title="Add a ${title} row">+ Row</button></span>`)+`</div>`;
    if(!rows.length){s+=`<div class="sb-empty">No ${title} rows.</div>`;return;}
    s+=C6;
    rows.forEach((r:any,ri:any)=>{
      const base=`s:${di}.${kind}.${ri}`, t=`sr:${di}.${kind}.${ri}`;
      oilRow(rowItemKey(r.rid));
      /* A deleted pax HOLDS its index (slots.ts's pax branch splices nothing),
         so the hole must stay VISIBLE: render it as a droppable empty slot,
         not as nothing (owner, 8 Aug 26 — deleting one WSO from the AMT BOX
         visually collapsed the block upward, and there was no slot to drop
         the replacement back into). Same .sb-slot.empty[data-slot] shape as
         the flying line's seats, so boardArmClick's tap-to-arm and the drag
         machine's drop targeting cover it with no new wiring. ro (not pv
         alone, reviewer-found residual 9 Aug 26) — a frozen preview OR a
         read-only board both keep rendering nothing here.
         AMT IS A THREE-ROW BLOCK (BRIEF / BOX / DEBRIEF) and the crew rides the
         BOX row ONLY (owner, 13 Aug 26): BRIEF and DEBRIEF are times, so they
         show no seats. On the box the crew still sits front-seat left / rear-seat
         right, paired top-to-bottom (positions 1..n down) on a fixed two-column
         grid (.fcprcp) — so a removed puck leaves its own seat empty in place and
         the pairing never reshuffles. The visible FCP / RCP column WORDS were
         dropped (owner, 31 Aug 26 — "remove the FCP and RCP words in sims … it's
         not reflected elsewhere"): the two-column pairing carries the seat
         identity by POSITION now, so the labels were saying twice what the
         layout already says. The empty-seat tooltip still names the seat, which
         is the one place the word earns its keep once the header is gone. Not
         capped: the grid grows a pair at a time. OFT (and any other sim) keeps
         the plain wrap it always had. */
      const isAmt=kind==='amt', isBriefR=/^\s*BRIEF/i.test(r.label||''), isDebR=/DEBRIEF/i.test(r.label||'');
      /* a who-only row ("SIMS (149)", "ALL PILOTS") keeps its free text; the
         moment a real body sits in a seat the text yields, as it always has */
      const whoOnly=!!String(r.who||'').trim()&&!PEOPLE[r.p]&&!PEOPLE[r.w];
      let pplCell;
      /* [AL-LOOK] HIS D3011, D3010 (30 Nov 26): a man taken off a sim seat leaves the puck's corner mark on the dashed
         "+" box he leaves (`gap` — the box with its mark, html.ts goneAttr); read-only, where no such box is drawn, a
         small empty place (D3010). A place at the end of a list is trimmed away when emptied (engine/slots.ts), so the
         list is drawn on past its length while its next place still wears a mark (`upto`). Never in OIL mode, which
         draws its own list and marks nothing it did not mark before (D3019). An untouched row draws as before. */
      const oilOn=oilModeOn(di)
      const gapG=(k:string)=>oilOn?'':goneAttr(k)
      /* a real button, or an iPhone gives a finger's tap to the puck beside it (the same fault as a jet's lit store, html.ts;
         found by tapping every one, 23 Dec 26). Tab passes it by, as before */
      const gap=(k:string,cls:string,title:string)=>{const g=gapG(k)
        return ro?(g?`<span class="algone"${g}>${alSaid(g,true)}</span>`:''):`<button type="button" tabindex="-1" class="sb-slot empty${cls}${g?' algone':''}" data-slot="${k}"${g} title="${title}">+${alSaid(g,true)}</button>`}
      /* how many places to draw: the list, and on to the last place past it the book marks (bookTail — every one, not
         only up to the first unmarked, no limit: the fix list's item 7) */
      const upto=(pre:string,len:number)=>{let n=len;for(const i of bookTail(pre))if(i>=len&&gapG(pre+i))n=Math.max(n,i+1);return n}
      /* the extras of a row whose places are not drawn as boxes (sbMore skips an empty one): a small place each */
      const moreGone=()=>oilOn?'':goneSpots(rowGone([],[[base+'.x',r.more]]))
      if(isAmt&&(isBriefR||isDebR)){
        pplCell=`<div class="ppl"></div>`;
      }else if(Array.isArray(r.pax)){
        const np=upto(`${base}.pax.`,r.pax.length);
        if(isAmt){
          /* pad to an even count (>=2) so every pair is complete — the trailing
             slot of an odd crew is a droppable RCP, not a gap */
          const n=Math.max(2,np+(np%2));
          const paxSlot=(pi:any)=>{const k=`${base}.pax.${pi}`, id=r.pax[pi];
            return (id&&PEOPLE[id])?sbSeat(di,k,id,ro)
              :gap(k,' pax','Empty seat — tap or drop a puck to fill');};
          const cells=simSpare(Array.from({length:n},(_:any,pi:any)=>paxSlot(pi)).join(''),paxSlot,n,ro);
          pplCell=`<div class="ppl fcprcp"${ro?'':` data-fill="${base}.+"`}>${cells}${sbMore(di,base,r,ro)}${moreGone()}${ro?'':ADDZ}</div>`;
        }else{
          const seats=Array.from({length:np},(_:any,pi:any)=>{const id=r.pax[pi];
            const k=`${base}.pax.${pi}`;
            return (id&&PEOPLE[id])?sbSeat(di,k,id,ro)
              :gap(k,' pax','Empty seat — tap or drop a puck to fill');
          }).join('');
          pplCell=`<div class="ppl"${ro?'':` data-fill="${base}.+"`}>${seats+sbMore(di,base,r,ro)}${moreGone()}${ro?'':ADDZ}</div>`;
        }
      }else if(!whoOnly){
        /* THE SEAT GRID NOW COVERS THE OFT TOO (owner, 14 Aug 26 — "the OFT
           can only sit 2 people... anything additional are the instructors or
           observers"). The two REAL seats render first — FCP | RCP, empty ones
           droppable, and the seat-qual rules stay anchored on p/w exactly as
           before. Instructors/observers ride `more[]`, paired below on the
           same grid; a removed extra HOLDS its index (slots.ts trims trailing
           blanks only), so the hole renders as a droppable slot in place and
           the others never reshuffle — the AMT's own contract, which extras
           used to break by collapsing (sbMore skips empty ids). The engine
           checks extras for time clashes only, which is the whole point. */
        const seatCell=(k:any,id:any,lbl:any)=>PEOPLE[id]?sbSeat(di,k,id,ro)
          :gap(k,'',`${lbl} — tap or drop a puck to fill`);
        let cells=seatCell(`${base}.p`,r.p,'FCP')+seatCell(`${base}.w`,r.w,'RCP');
        const more=r.more||[], nx=upto(`${base}.x`,more.length), n=nx+(nx%2);
        const xSlot=(i:any)=>{const id=more[i];
          return (id&&PEOPLE[id])?sbSeat(di,`${base}.x${i}`,id,ro)
            :gap(`${base}.x${i}`,' pax','Instructor / observer — tap or drop a puck to fill');};
        for(let i=0;i<n;i++)cells+=xSlot(i);
        pplCell=`<div class="ppl fcprcp"${ro?'':` data-fill="${base}.+"`}>${simSpare(cells,xSlot,n,ro)}${ro?'':ADDZ}</div>`;
      }else{
        /* the typed crew name reads its row's label key's mark, the key it is filed under ([AL-LOOK] step 7); a man taken
           off its FCP or RCP leaves the small empty place after it that the week draws (html.ts goneSpots, D3011's rule)
           — this row draws no seat boxes to carry it */
        const seatGone=oilOn?'':goneSpots(rowGone([[base+'.p',r.p],[base+'.w',r.w]],[]))
        pplCell=`<div class="ppl"${ro?'':` data-fill="${base}.+"`}><span class="itxt"${alAttr(`${t}.label`)}>${esc(r.who)}</span>${seatGone}${sbMore(di,base,r,ro)}${moreGone()}${ro?'':ADDZ}</div>`;
      }
      /* INSIDE THE MODE THE SIM SHOWS THE PEOPLE IT CREDITS ([OIL-SEATS-CAN-EARN]
         step 7, register OIL8). The seat grid, the pairing and the empty drop
         slots are all about PLANNING the row, and planning is off in the mode —
         so the cell becomes the plain list of everyone the day credits from this
         row, with a placeholder opened into the men it stands for. Exactly the
         set the walk collects (seats, passengers, extras), so the screen cannot
         show one crowd while the credit pass credits another. */
      if(oilModeOn(di)){
        pplCell=`<div class="ppl">`
          +oilRowPeople(di,[r.p,r.w].concat(r.pax||[]).concat(r.more||[]),rowItemKey(r.rid),oilWin(r))
            .map((pid:any)=>sbSeat(di,base,pid,ro)).join('')
          +`</div>`;
      }
      s+=`<div class="sb-arow c6r${rowCls(r)}"${rowMove(`mv:s.${di}.${kind}.${ri}`,ro)}>`+sbGrip(ro)
        +sbName(di,'ain',`${t}.label`,r.label,'EP SIM',ro)+sbTxt('atm',`${t}.str`,r.str,'',ro)+sbTxt('atm',`${t}.end`,r.end,'',ro)
        +pplCell
        +sbRmk(`${t}.rmks`,r.rmks,ro)
        +sbRowCtl(ro,r,`${di}.${kind}.${ri}`,'sr','this sim',sbNudge(`mv:s.${di}.${kind}.${ri}`,ro))+`</div>`;
    });
  });
  return s+sbNote(d,di,'sn','simnotes','e.g. OFT 2 u/s Thu PM — 4-ship EP profile pushed to next week. Divot still owes an AMT EP.',ro)+`</div></div>`;
}
/* ONE ROW OF THE GROUND PROGRAMME on the board, wherever it is drawn — its own panel, or the Common Programme's (owner D955,
   html.ts onCommon / commonOrder). Its keys are its own (`g:` / `gr:`) in either place. */
function sbGrRowHTML(d:any,di:any,x:any,ri:any,ro:any,onCmn:boolean):string{
      /* (since the one-rule build an input is one row: the row of an input that holds several draws its people by
         the ONE answer — engine/grouprows.ts rowPeopleDrawn, A to Z then the placeholder) */
      const many=inputRowSeveral(x);
      const base=`g:${di}.${ri}`, t=`gr:${di}.${ri}`, id=whoId(x.who);
      /* a ground row that came from an accepted input is addressed by the INPUT,
         not the row — the row is deleted and recreated on every member edit
         ([OIL-AUTO-REMOVE] §7.4). */
      oilRow(groundItemKey(x));
      const inner=many?sbGroupPeople(d,di,ri,x,ro):oilModeOn(di)
        /* a row that came from an accepted REQUEST resolves its placeholder
           against the REQUEST's window, not its own times: an all-day request
           lands a row with no times at all ([OIL-SEATS-CAN-EARN] step 6). */
        ? oilRowPeople(di,[x.who,...(x.more||[])],groundItemKey(x),x.src?oilClaimWin(di,x.src):oilWin(x)).map((pid:any)=>sbSeat(di,base,pid,ro)).join('')
        : ((id&&PEOPLE[id])?sbSeat(di,base,id,ro):(x.who?`<span class="itxt">${esc(x.who)}</span>`:''))+sbMore(di,base,x,ro)
          /* a man taken off the row: a small place after the people left (D3011, html.ts rowGone — the board draws no
             dashed "+" box for a ground row's place) */
          +goneSpots(rowGone([[base,x.who]],[[base+'.x',x.more]]));
      /* drawn on the Common Programme (owner D955): no grip and no drag address there — its place is its time (D955 (1)) */
      return `<div class="sb-arow c6r${rowCls(x)}${lateRowCls(x)}"${lateRowTitle(x)}${onCmn?'':rowMove(`mv:g.${di}.${ri}`,ro)}>`+sbGrip(ro||onCmn)
        /* a row that came from a TITLED input says its kind under its name box (D717, html.ts rowKindTag). The row's grid
           places its cells by their order, so the label rides INSIDE the name's own cell — a wrapper drawn only for
           such a row; every other row keeps the bare box it always had. In OIL Earn too, where the name cell is the
           item's own switch: the kind is what decides OIL, and that is the mode in which the scheduler most needs to
           read it (the check's walk, walker C — W1: the first cut dropped the label there). */
        +(rowKindTag(x)?`<div class="sb-nmk">${sbName(di,'ain',`${t}.prog`,x.prog,'OCU PROGRESS REVIEW',ro)}${rowKindTag(x)}</div>`
          :sbName(di,'ain',`${t}.prog`,x.prog,'OCU PROGRESS REVIEW',ro))+sbTxt('atm',`${t}.str`,x.str,'',ro)+sbTxt('atm',`${t}.end`,x.end,'',ro)
        +`<div class="ppl"${ro?'':` data-fill="${base}.+"`}>${inner}${ro?'':ADDZ}</div>`
        /* a request's row: the box holds the typed words, the date grey after it (owner D949 Q3 — html.ts reqRmkParts),
           the pair ONE grid child as on Personal Inputs (the `rmkt` wrapper below) */
        +((rq=>rq&&!ro?(rq.till?`<span class="rmkt">${sbRmk(`${t}.rmks`,rq.typed,ro)}<span class="rk-till">${esc(rq.till)}</span></span>`:sbRmk(`${t}.rmks`,rq.typed,ro))
          :sbRmk(`${t}.rmks`,x.rmks,ro))(reqRmkParts(d,x)))
        +sbRowCtl(ro,x,`${di}.${ri}`,'gr','this item',sbNudge(`mv:g.${di}.${ri}`,ro),true)+`</div>`;
}
export function sbGroundPanel(d:any,di:any,pv?:any,ro?:any){
  const rows=d.ground||[];
  /* the rows it draws — an input filed for ALL / ALL AVAIL is drawn on the Common Programme (owner D955, html.ts onCommon) */
  const drawnG=drawnGround(d);
  /* + Inputs (owner, 19 Aug 26 — moved here from the Personal Inputs panel and
     renamed): a scheduler adds an activity input (Meeting, CSE…) FROM the
     ground programme, and it lands ON the ground programme — the dialog offers
     only ground-eligible types and commitNewInput accepts the new row straight
     onto this section (see interactions.ts / ui/inputedit.tsx). "+ Item" beside
     it stays the bare-row add for things that are not anybody's input. */
  let s=`<div class="sb-panel grnd"><div class="sb-ph">Ground Programme `
    +(ro?'':`<span class="gctl"><button class="sb-addinp" data-inpadd="${di}.g" title="Add a personal input (meeting, course…) — it goes straight onto the Ground Programme">+ Inputs</button>${sbSortBtn(`g.${di}`,ro,timesAstray(d))}<button class="mbtn add" data-gradd="${di}" title="Add a ground item">+ Item</button></span>`)+`</div><div class="sb-pb">`;
  /* the one line saying where an input on this list is taken off (D943, D947 — html.ts GP_TAKEOFF_NOTE, the week's twin) */
  /* (a row whose Reject stands under Personal Inputs: its input there and the row its own — a kept or orphaned row is not) */
  if(!ro&&drawnG.some(({row:x}:any)=>requestOfBox(d,x)))s+=`<div class="sb-pinote">${GP_TAKEOFF_NOTE}</div>`;
  if(!drawnG.length)s+=`<div class="sb-empty">No ground items yet — “+ Item” adds one.</div>`;
  else{
    s+=C6;
    /* A SHARED INPUT IS ONE ROW HERE TOO (owner D661, D743 — pictures 3 and 4; html.ts's ground loop is the week's twin,
       engine/grouprows.ts the one answer both read): the lead draws the one name box, the one pair of time boxes, the
       one remark box, the one set of row buttons and the one grip; the other members draw nothing. Every puck keeps
       its own row's key. */
    drawnG.forEach(({row:x,ri}:any)=>{s+=sbGrRowHTML(d,di,x,ri,ro,false);});
  }
  return s+sbNote(d,di,'gn','grndnotes','e.g. Two medicals already at 1030 — keep the next one clear of the wave brief.',ro)+`</div></div>`;
}
/* THE PUCKS OF AN INPUT'S ROW THAT HOLDS SEVERAL (engine/grouprows.ts rowPeopleDrawn — the named people A to Z, then
   ALL AVAIL / ALL, each on its own key of that ONE row; `drawnPeople` until the one-rule build). IN OIL EARN THE ROW
   HAS ONE OIL ADDRESS — the input's own, `i:<iid>` (owner D762: one answer for everyone in it; D18 and D470 as
   changed) — and every puck is its own switch under it. There is no switch for the whole row (the plan §4.9: a named
   request's name is not a switch). */
function sbGroupPeople(d:any,di:any,ri:any,row:any,ro:any){
  /* one row, one OIL address — the input's own (`i:<iid>`): every puck is its own switch under it (D762) */
  oilRow(groundItemKey(row));
  return rowPeopleDrawn(d,di,ri).map((p:any)=>sbSeat(di,p.key,p.id,ro)).join('');
}
/* AN INPUT ROW ON THE BOARD (owner, 10 Aug 26 — "on personal inputs and
   unavailable in schedule board, they can be editable in the same modality as
   ground programme").
   So a live board draws them as `sb-arow c6r` rows, which IS the ground
   programme's row: same seven tracks, same boxes, same register under the same
   header. Start, End and Rmks are ordinary fields; they carry `data-ifld`
   rather than the ground row's `data-bfld`, because an input has no funnel key
   and its write is not a schedule write — see setInpField in ui/inputedit.tsx.
   The TYPE keeps the dialog behind it: it is the one thing here that is a
   choice from a list rather than typed text, and delete rides with it.
   A READ-ONLY board (a preview, or a session that may not edit) keeps the old
   compact `.sbi-row`, which is also what the read-only bands panel below
   draws — nothing is gained by showing a scheduler's fields to someone who
   cannot use them, and the two panels stay legible at a glance. */
/* dt (6th param): NO LIVE CALLER any more (owner rework, 14 Aug 26) — SANS
   Availability rows used to draw through this function too, the one caller
   that ever passed dt, and it is what the sansBadge line just below reads.
   sbSansPanel now draws a card grid instead (sansCardsHTML in ui/html.ts),
   so a SANS-typed input never reaches sbInpRow any more — sbUnavailPanel and
   sbInputsGroupPanel both filter it out on the way in. Left in the signature
   rather than stripped: a badge nested INSIDE an existing grid child (never
   a new sibling, or every track after it misregisters the way the grip once
   did — see the c6r register comment further down) is a real, fiddly shape
   to re-derive, and the two rows below already carry it correctly for
   whichever future row type needs a badge like this again. */
/* `mates` (7th param — [GROUP-INPUT-ONE-ROW], owner D661, D743 pictures 5 and 6): the FACES of the line this row
   stands for, the first of them `inp` — under Personal Inputs a shared input is one line holding every man's puck
   (engine/inputs.ts facesDrawn — one frozen per-person view of the ONE record, A to Z then the placeholder; html.ts
   inGrp is the week's twin; `state/inputgroup.ts entryLines` until the one-rule build). Absent, or a line of one: the
   row it always was. */
function sbInpRow(di:any,inp:any,acc:any,pv:any,ro?:any,dt?:any,mates?:any[]){
  const RO=ro??pv;
  const line:any[]=mates&&mates.length>1?mates:[inp];
  const sb=isSansAvail(inp.type)&&dt?sansBadge(inp.person,dt):'';
  const sbt=sb?`<span class="sansb" title="SANS availability">${esc(sb)}</span>`:'';
  /* THE MODE HAS TO REACH A CLAIM WHEREVER IT IS SHOWN ([OIL-AUTO-REMOVE] §2.4,
     owner: "Overseas duty will show on unavailable on the schedule as OD … the
     mode must reach it there"). OVERSEAS DUTY IS THE CASE THAT FORCES THIS: it
     asks for OIL but NEVER lands on the ground programme, so the board's rows
     alone cannot offer it — and without this the one OIL-earning claim with no
     row of its own could not be taken off at all. The item address is the
     INPUT's own id, the same one its landed ground row uses, so the two
     switches drive one decision and can never disagree.
     Only a claim that actually asks for OIL is a switch; leave and medical are
     drawn exactly as before. */
  const oilItem=(oilModeOn(di)&&oilAsks(inp.type))?inputItemKey(inpId(inp)):'';
  /* the board's half of "even down to changing the puck" — see html.ts's
     inGrp for the week's twin and the full reasoning. `acc` true is the
     Personal Inputs panel (its own Accept control decides that row's fate
     already); `!acc` is Unavailable, the only panel this seat address opens
     on, and only when the row is actually live (not a read-only/preview
     board). */
  const seatable=!acc&&!RO&&!oilItem;
  /* one puck a man of the line — each by his OWN record: in the mode his switch is his own claim's, outside it his bar —
     and the seat's four marks, its dotted or dashed crew-rest ring too (D1013, D1017) */
  const pk=line.map((one:any)=>PEOPLE[one.person]
    ? (oilItem
      ? oilSeatHTML(di,one.person,inputItemKey(inpId(one)),(oil:any)=>puck(one.person,null,true,null,false,null,oil))
      /* outside the mode the claim's puck wears the man's day figure like every
         other puck he is on — which is the ONLY place an OD earner is visible.
         It is addressed by the claim's OWN item since O-1, so the figure shows
         here only when this claim is one of the things that earned it. */
      : (inner=>oilModeOn(di)
        /* a request that never asks the OIL question (leave, medical, Personal — D804, D778) cannot earn here: in the
           mode its man is inert like every other puck that cannot earn — the tap picks nobody and says why (D1783,
           D65; Astra's scenario 1, 8 Nov 26). Drawn as before; only the tap changes. */
        ? oilInertWrap(one.person,inputEarnsNoOilWhy(inp.type),inner)
        : `<span class="seat"${seatable?` data-inpseat="${esc(iuTail(one))}"`:''}>${inner}</span>`)
        ((m=>puck(one.person,m.sev,true,m.flag,m.dash,m.trace,oilSeatDeco(di,one.person,'',inputItemKey(inpId(one))).oil))(puckMarks(di,one.person))))
    : `<span class="itxt">${esc(one.person)}</span>`).join('');
  /* THE ROW'S ADDRESS FOR THE CHANGES WINDOW'S JUMP — the week's twin (html.ts, Astra DP-08): an absence line tapped while
     the board is open lands on the board's own Unavailable row ([DRAFT-PENDING], Fable P5 — it said "shown on the week,
     not on the board" about a row the board draws). Signed-in readers only, never the drag attribute. */
  const inprow=isMember()?` data-inprow="${esc(iuTail(inp))}"`:'';   // the Personal Inputs rows too (Fable F5)
  /* THE WAITING MARK ON AN UNAVAILABLE ROW (owner D1784, narrowed by his D4498 to the row whose own content changed — the
     week's twin, html.ts unavPendAtt): its name box outlined
     dotted in the colour of the amendment it will go out as, read-only board or not, as a Ground Programme box carries
     its mark either way (sbTxt). Unavailable only, never Personal Inputs (`acc`). In OIL Earn none, for either kind —
     an OIL claim's switch or a plain name — because there the Ground name wears none either: it is the item's switch
     (sbName → oilModeOn), not the marked box (Astra's scenario design, 8 Nov 26: mirror the Ground name, measured
     first — ui/unavmark.test.tsx). Once out, narrowed by his D3013: marked as any change of the last amendment at which
     this row changed, the pill keeping its own colours with the line (html.ts unavMarkAtt); once that amendment is older (his D3060)
     its words take the colour, no line, the pill keeping its own ground and edge (04-pucks-sections.css). */
  const pend=!acc&&!oilModeOn(di)?unavMarkAtt(di,inp):'';
  if(RO&&!oilItem){
    const t=inp.allday?'all day':`${hhmm(inp.s)} – ${hhmm(inp.e)}`;
    return `<div class="sbi-row${acc&&inp.acc&&inp.acc!=='r'?' accd':''}${acc?dormRowCls(inp):''}"${acc?dormRowTitle(inp):''}${inprow}><span class="sbi-t">${t}</span>${pk}`
      +sbiName(inpEditLabel(inp,false,inpLabel(inp),`sbi-ty ${inTypeCls(inp.type)}${inpCxCls(inp)}`,pend),inp)
      +sbiRmk(inp,dt)+`</div>`;
  }
  /* (one man's row of an input that holds several names its man — engine/inputs.ts iuTail — so a box typed on it
     changes HIS part: ui/inputedit.tsx setInpField) */
  const id=iuTail(inp);
  /* THE MODE IS READ-ONLY, AND THAT HAD TO REACH THIS ROW TOO (fix 5, hand pass
     §6 row 5). The read-only branch just above is deliberately SKIPPED for a
     claim carrying an OIL switch, because the switch has to be drawn — and the
     whole editable row came with it. So the Personal Inputs and Unavailable
     panels went on taking a typed time, a dropped puck and a tap on the late
     mark from inside the one screen that exists to stop exactly that, and all
     three change what a man earns. The switch and his puck stay live; every
     other control on the row is shut. `oilItem` is set only when the mode is on
     for this day AND this claim asks for OIL, which is precisely the set of
     rows that reach here read-only. */
  const modeRO=!!oilItem;
  const fld=(cls:any,f:any,v:any,ph:any)=>boxHTML(cls,`data-ifld="${esc(id)}.${f}"${modeRO?' disabled':''}`,v,ph);
  /* the GRIP's own track, kept even though an input row cannot be dragged.
     Every c6r template reserves a leading 18px track, and the phone rule
     (`display:none` on .sb-grip, three columns for the rest) is written
     against that element specifically — a bare <span> in its place is not
     hidden down there, so it ate the phone's 1fr ITEM column and pushed the
     type into a 46px stub. Same register lesson as finding #1 on 9 Aug 26,
     reached from the other side. */
  /* the LATE chip rides the ITEM cell, right of the type label (owner, 21 Aug
     26 — "show a late tag beside the applicable inputs … under each item").
     It cannot be its own grid child: a c6r row has exactly seven tracks and an
     eighth would walk every field one track left of its header (the register
     bug this file already documents). So on a LATE row the item cell becomes a
     wrapper holding the type label plus the chip; a non-late row keeps the bare
     label and is byte-identical to before. */
  /* the passive badge inside the mode: it still SAYS the input was late, it just cannot be turned off from here */
  const lc=modeRO?lateTag(inp):lateChip(inp);
  const itemCell=oilItem
    ? oilItemCellHTML(di,oilItem,inpLabel(inp),`sbi-ty inpty ${inTypeCls(inp.type)}${inpCxCls(inp)}`)
    : inpEditLabel(inp,true,inpLabel(inp),`sbi-ty inpty ${inTypeCls(inp.type)}${inpCxCls(inp)}`,pend);
  /* a cancelled input's red CX tag (D767 reading 3) rides the item cell too, ahead of the name — never a grid child of
     its own, for the reason the LATE chip is not (below) */
  const cxh=inpCxHTML(inp);
  /* ON A PHONE AN ACCEPTED INPUT'S REJECT SITS ON ITS PUCK'S LINE (owner D944, D947 — the words pass, round 1b): one line
     less a row. `accup` asks for it; the phone rule decides (scheduler/13-board-rows-responsive.css). Only a line of ONE
     puck — where an input holds more people there is no room beside them, and its button drops under them as before —
     and only the plain "Reject": "Reject · Tue" (its row on another day) is about 80px, which beside a 74px puck runs into
     the remark on a phone under ~400px wide (measured, scripts/handpass/words-r1b-measure.mjs), so it keeps its line. */
  const dj=acceptedDay(inp);
  const up=acc&&inp.acc&&inp.acc!=='r'&&line.length===1&&!modeRO&&!(inp.acc==='g'&&dj>=0&&dj!==+di&&DAYS[dj])?' accup':'';
  return `<div class="sb-arow c6r inprow${acc&&inp.acc&&inp.acc!=='r'?' accd':''}${up}${lateRowCls(inp)}${acc?dormRowCls(inp):''}"${lateRowTitle(inp)||(acc?dormRowTitle(inp):'')}${inprow}>`
    +sbGrip(true)
    /* a titled input's kind rides the same wrapper, for the same reason (D717 — html.ts inpKindTagHTML) */
    +(lc||cxh||inpKindTagHTML(inp)?`<span class="itemcell">${cxh}${itemCell}${inpKindTagHTML(inp)}${lc||''}</span>`:itemCell)
    +fld('atm','str',inpTimeText(inp,'str'),'all day')+fld('atm','end',inpTimeText(inp,'end'),'')
    +`<div class="ppl">${pk}${sbt}</div>`
    /* THE BOX HOLDS THE TYPED WORDS ONLY; "till <date>" STANDS AFTER IT IN GREY, from the input's dates (owner D948, 16 Oct
       26 — engine/inputs.ts tillOf). The pair is ONE grid child, the wrapper (`rmkt`) standing where the box stood, so no
       track moves (the c6r register lesson above). An input that prints no date keeps the bare box it always had. */
    +(tillOf(inp)?`<span class="rmkt">${fld('ain rmkin','rmks',remarksTyped(inp.remarks, inp),'remarks')}<span class="rk-till">${esc(tillOf(inp))}</span></span>`
      :fld('ain rmkin','rmks',remarksTyped(inp.remarks, inp),'remarks'))
    /* the Unavailable row of an activity input FILED there ('u') carries the Undo that takes it
       back out — its only door otherwise (→ Unavail) lives in the Personal Inputs panel, which
       drops a filed input ([HUMAN-RETEST] walk W4-F4, 24 Sep 26; html.ts inGrp is the week's twin) */
    +`<span class="lctl">${(acc||(inp.acc==='u'&&isPersonal(inp.type))||(isOD(inp.type)&&!odOut(inp)))&&!modeRO?accCtl(di,inp):''}</span></div>`;
}
/* ro (5th param, reviewer-found residual 9 Aug 26): accepting an input is a
   write — promotes it into the ground programme through the mutation funnel
   (interactions.ts's routeClick, shared with the week) — and this panel's
   Accept/Undo buttons were gated on pv alone, same gap as every other panel
   above. Defaults to pv when omitted so a caller that genuinely only has pv
   (there are none left after this pass, but the parameter is optional)
   still gets the original, narrower behaviour rather than silently always
   showing the buttons. */
export function sbInputsGroupPanel(d:any,di:any,pv?:any,day?:any,ro?:any){
  const rows=(day||inputsOn(d.dt)).filter((inp:any)=>listedPersonal(inp));
  /* a shared input is ONE line here (D661) — split by where each man's request is filed; the folded heading counts it once */
  const lines:any[][]=rows.map((r:any)=>facesDrawn(r)).filter((l:any[])=>l.length);
  const acRo=ro??pv;
  /* PERSONAL INPUTS folds to a one-line summary by default (owner, Aug 26 — the
     block is the faded audit echo now activity inputs auto-land on ground). The
     header is the toggle (data-pitog, routeClick). Only when editable; a
     read-only board keeps it open — there is nothing to fold away from. */
  const foldable=!acRo;
  if(foldable&&rows.length&&!PIOPEN.has(di)){
    const onG=lines.filter((l:any)=>l[0].acc==='g').length;
    return `<div class="sb-panel pinp"><div class="sb-ph pl-fold" data-pitog="${di}">Personal Inputs `
      +`<span class="sub">${lines.length} input${lines.length===1?'':'s'}${onG?` · ${onG} on programme`:''} ⌄</span></div></div>`;
  }
  /* THE BOARD'S PANEL NAMES CARRY NO SUBTITLE (owner D940, 16 Oct 26 — the words pass, round 1): each grey line only said
     what the name says, on a screen opened many times a day; the how-to half went with it (D938). An open Personal
     Inputs keeps the caret the week's heading shows, its one sign that it folds. */
  /* this panel's own + Add MOVED to the Ground Programme header as "+ Inputs"
     (owner, 19 Aug 26) — an activity input a scheduler adds belongs on the
     programme, so the button lives where the result lands */
  let s=`<div class="sb-panel pinp"><div class="sb-ph${foldable?' pl-fold':''}"${foldable?` data-pitog="${di}"`:''}>Personal Inputs ${foldable?'<span class="sub">⌃</span>':''}</div><div class="sb-pb">`;
  if(!rows.length)s+=`<div class="sb-empty">No personal inputs for this day.</div>`;
  else{
    /* Housekeeping reminder (owner, Aug 26; reworded 26 Aug 26 with the
       dormancy rule): a removed input no longer flags anything, so the note
       now says that, and keeps the delete pointer for clearing the list —
       tap its type to open the editor and Delete. Editable panel only. */
    if(!acRo)s+=`<div class="sb-pinote">A rejected input flags nothing until accepted again. Delete it here if it should go entirely.</div>`;
    if(!acRo)s+=C6;
  }
  lines.forEach((line:any[])=>{ s+=sbInpRow(di,line[0],true,acRo,acRo,undefined,line); });
  return s+`</div></div>`;
}
/* Leave, medical and overseas duty close a man's day on their own — nobody
   ACCEPTS them, so this panel carries no Accept control; its rows are as
   editable as the ones above since the owner asked for both (10 Aug 26). */
export function sbUnavailPanel(d:any,di:any,day?:any,ro?:any){
  // SANS Availability is an offer, not an absence — it reads isUnavail (no Accept controls) but does not belong in this panel
  /* a row a man, in the order they stand — a man cut out of a shared input keeps his row where it stood
     (engine/rowinput.ts unavailFaces; the week's list asks the same, ui/html.ts) */
  const rows=unavailFaces((day||inputsOn(d.dt)).filter((inp:any)=>listedUnavail(inp)));
  /* + Add stays here (owner, Aug 26; reworked 19 Aug 26): the dialog now
     offers only leave/medical/OD types and carries a DATE RANGE, whose till
     date lands in remarks the way the Inputs page's calendar writes it */
  const addBtn=ro?'':`<button class="sb-addinp" data-inpadd="${di}.u" title="Add an unavailability (leave, medical, overseas duty) — pick a date range in the dialog">+ Add</button>`;
  let s=`<div class="sb-panel unav"><div class="sb-ph">Unavailable ${addBtn}</div><div class="sb-pb">`;
  if(!rows.length)s+=`<div class="sb-empty">Nil — everybody is available today.</div>`;
  else if(!ro)s+=C6;
  rows.forEach((inp:any)=>{ s+=sbInpRow(di,inp,false,ro,ro); });
  return s+`</div></div>`;
}
/* SANS AVAILABILITY (owner, 14 Aug 26; card grid rework same day) — a
   POSITIVE record, so it earns its own panel rather than sitting inside
   Unavailable (isUnavail is true for it, which is what bought the
   no-Accept-controls shape above for free when this drew ordinary rows, but
   it is an offer, not an absence — see the guard in sbUnavailPanel).
   No longer modeled on that panel's row builder: sansCardsHTML (ui/html.ts)
   is the ONE grid the week's SANS group draws too, so a scheduler reads the
   identical cards whichever surface they open — no C6 header, no
   per-record row, just the grid or the empty state. The old subtitle ("times
   and remarks type in place, clear a time for all day") described the row
   shape this panel no longer draws; a card opens the input-edit dialog
   instead, so the hint now points at that. */
export function sbSansPanel(d:any,di:any,day?:any,ro?:any){
  /* (one card a man SANS that day — engine/inputs.ts sansFaceShown, D2341; the fresh Opus read's F1, chat 152) */
  const rows=(day||inputsOn(d.dt)).filter((inp:any)=>isSansAvail(inp.type)).flatMap((r:any)=>facesOf(r)).filter((f:any)=>sansFaceShown(f,d.dt));
  /* + Add (owner, 19 Aug 26 — SANS availability left the other panels' type
     lists, so it gets its own add HERE, "likewise"): opens the same dialog,
     locked to the SANS type and offering SANS aircrew only */
  const addBtn=ro?'':`<button class="sb-addinp" data-inpadd="${di}.s" title="Add a SANS availability for this day">+ Add</button>`;
  let s=`<div class="sb-panel sansav"><div class="sb-ph">SANS Avail ${addBtn}</div><div class="sb-pb">`;
  /* in OIL Earn a SANS offer is inert like every request that never asks the OIL question (D804, D1783, D65): its man
     is drawn as before, and a tap picks nobody and says why (the code read's finding 1, Astra and Sol 6.1, 8 Nov 26) */
  const inert=oilModeOn(di)?(inp:any,pk:string)=>oilInertWrap(inp.person,inputEarnsNoOilWhy(inp.type),pk):undefined;
  s+=rows.length?sansCardsHTML(rows,di,ro,inert):`<div class="sb-empty">No SANS availability filed for this day.</div>`;
  return s+`</div></div>`;
}
/* the board never carried the amendment marks the week view had — added with
   the AL preview (Aug 26) so a board edit shows what it will go out as.
   pv: no data-slot, no data-drag, no arm target — those keys are live keys. */
export function sbSlot(di:any,key:any,seat:any,id:any,pv?:any){
  /* THE MODE REACHES THE COCKPIT (owner, 21 Sep 26, found by hand). This is the
     ONLY builder for a flying seat — so every flying line and every SC shift —
     and it never asked whether OIL mode was on. The mode's whole gesture is
     "tap a puck to take this man off THIS event", and on a weekend schedule the
     flying lines and the SC shifts ARE most of the day: a scheduler could take a
     man off a duty desk or a ground row and off nothing else. Same root cause as
     the missing green strip, one level up — a surface that was never wired in.
     Empty seats stay as they are: there is nobody to take off one. */
  if(id&&PEOPLE[id]&&oilModeOn(di))
    return `<div class="sb-slot">${oilSeatHTML(di,id,oilItemOfKey(di,key),(oil:any)=>puck(id,null,true,null,false,null,oil))}</div>`;
  /* THE GREEN EDGE REACHES THE FLYING LINES TOO (owner, 21 Sep 26 — "Flying
     waves should be earning OIL", "SC MAIN should be earning OIL"). The week's
     one seat renderer carried the mark to every surface; the BOARD has its own
     builders, and this one — every cockpit seat, so every flying line and every
     SC shift — never asked for the decoration at all. The work was earning the
     whole time (the credit landed, the mode glowed); only the bar was missing,
     which is exactly the kind of hole a missing call site leaves and no unit
     test noticed. SPARE seats and AVALON/BB still earn nothing, because
     dayOilWork skips them — this changes what is DRAWN, never what is owed. */
  /* AN EXEMPT LINE'S SEAT RINGS FOR ITS OWN RULE ONLY, on the board as on the week (owner, 11 Aug 26; D94) — an SC
     SPARE, anything on AVALON or BB. html.ts exemptLineOwn is the one body both read; this seat used to read the man's
     whole-day marks, so it wore a clash he has elsewhere and kept it when every warning of THIS seat was hidden (the
     [WARN-HIDE-KEPT] walk, scenario 8, 1 Oct 26). undefined = a fully checked line: the day-wide marks, as before. */
  const ex=exemptLineOwn(di,key,id,pv);
  const m=puckMarks(di,id,pv)   // the week's four marks, dashed and dotted rings included (D94)
  if(id&&PEOPLE[id]){const al=alAttr(key)   // what a screen reader hears of its mark (html.ts alSaid, D3066)
    return `<div class="sb-slot"><span class="seat"${pv?'':` data-slot="${key}"`}${al}${pv?'':' data-drag="1"'}>${saidIn(ex===undefined?puck(id,m.sev,true,m.flag,m.dash,m.trace,oilSeatDeco(di,id,key).oil):puck(id,ex?'hard':null,true,ex,false,null,oilSeatDeco(di,id,key).oil),al)}</span></div>`;}
  /* [AL-LOOK] step 3a — A SEAT AN AMENDMENT EMPTIED KEEPS ITS MARK (his D2975, D3010): the puck's corner mark on the
     empty place, read-only ("— FCP empty —") or ready to fill ("+ FCP"); never in OIL mode, which marks only what it
     marked before (his D3019), and an emptied seat wore nothing there. An untouched seat draws as before. */
  const g=oilModeOn(di)?'':goneAttr(key), gc=g?' algone':''
  if(pv)return `<div class="sb-slot${gc}"${g}><span class="itxt">— ${seat==='p'?'FCP':'RCP'} empty —</span>${alSaid(g,true)}</div>`;
  return `<div class="sb-slot empty${gc}" data-slot="${key}"${g}>+ ${seat==='p'?'FCP':'RCP'}${alSaid(g,true)}</div>`;
}
/* wave title <-> label. night is set explicitly by choosing "Night wave". */
/* A STANDALONE WAVE ANSWERS WITH ITS OWN KIND, before `night` is consulted
   (owner-reported, 10 Aug 26). `makeStandalone` sets night:true for AVALON and
   BB, so this used to report an AVALON wave as "Night wave" — the board's Go
   dropdown showed the wrong name, and touching that dropdown then ran
   titleToLabel('Night wave') and overwrote w.label with 'NIGHT WAVE', leaving
   a wave that was still `standalone` with kind 'avalon' wearing a name that
   said otherwise. Both halves are fixed here: read the kind first, and let
   titleToLabel round-trip the two standalone titles back out. */
export const SA_TITLE:any={sc:'SC',avalon:'AVALON',bb:'BB'};
/* ONLY the canonical "WAVE N" label form ordinal-maps, and only the "Nth wave"
   title form maps back (26 Aug 26 bug pass). The old any-digit match read a
   fly-TEMPLATE's title as a wave number — "BFM 4-ship" showed on this dropdown
   as "4th wave" (indistinguishable from a real one, and disagreeing with the
   week's wl: cell), and a re-pick then ran titleToLabel('4th wave') and
   silently REWROTE the label to WAVE 4, destroying the template identity. A
   label that is not the canonical form now passes through VERBATIM both ways
   (no toUpperCase either — the week's wl: cell keeps typed case, so a re-pick
   must be a byte no-op). */
export function labelToTitle(w:any){ if(w.standalone&&SA_TITLE[w.kind])return SA_TITLE[w.kind]; if(w.night)return 'Night wave'; const m=String(w.label).match(/^\s*WAVE\s+(\d+)\s*$/i); return m?((ORD[+m[1]-1]||m[1]+'th')+' wave'):(w.label||'1st wave'); }
export function titleToLabel(v:any){ if(/night/i.test(v))return 'NIGHT WAVE'; const m=String(v).match(/^\s*(\d+)(?:st|nd|rd|th)\s+wave\s*$/i); return m?('WAVE '+m[1]):String(v).trim(); }
/* the kind a Go-dropdown title names, or '' for an ordinary wave */
export function titleToKind(v:any){ const k=Object.keys(SA_TITLE).find(x=>SA_TITLE[x]===String(v).toUpperCase()); return k||''; }
