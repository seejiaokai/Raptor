import { VCONF } from './rules'
/* =====================================================================
   Squadron Flying Programme — prototype (single file, vanilla JS)
   Qual ladder: OCU → D → C → B → A → IW → IP → IR → FI
   CI ("C-cat instructor") was removed from the ladder (owner, Aug 5): every
   pilot who held it also carried the IP flag, so the instructor half was
   already recorded, and the six who held it became I.
   The generic I tier and the standalone `ip` flag are gone too (owner,
   Aug 5 '26): instructor-ness now lives solely in CAT, as four categories —
     IW  instructor WSO (IWSO) — WSO-only, sits RCP only
     IP  instructor pilot      — may fly FCP or RCP
     IR  instrument rating examiner — pilot only, seats like an IP; the old
         IR ("instr rating exmr") holders keep the letters, new meaning
     FI  fighter wing instructor — pilot or WSO; a pilot FI seats like an IP,
         a WSO FI like an IW
   Every I-or-ip holder was migrated: FCP → IP, RCP → IW (Bane dropped his A
   for IP — a CAT can only be one value). That also retired a latent bug: the
   quals-grid IP tick wrote p.quals.instr while every rule read p.ip.
   ===================================================================== */

/* ---- qual system ---- */
export const QCHIP:any={OCU:'O',D:'D',C:'C',B:'B',A:'A',IW:'IW',IP:'IP',IR:'IR',FI:'FI'};        // chip text — letters, not ship numbers
export const QCLASS:any={OCU:'q-ocu',D:'q-d',C:'q-c',B:'q-b',A:'q-a',IW:'q-ins',IP:'q-ins',IR:'q-ins',FI:'q-ins'};
// white-text CAT chips deepened to clear the 4.5:1 AA floor (owner, 15 Aug 26); C/B keep pale fills (dark text, already pass). Mirror in scheduler.css --q-* and refwin.ts remap.
export const QCOLOR:any={OCU:'#7F65BF',D:'#3673DD',C:'#3BC6E8',B:'#E5A83B',A:'#CA4750',IW:'#9F4ADF',IP:'#9F4ADF',IR:'#9F4ADF',FI:'#9F4ADF'};
export const LEVELNAME:any={OCU:'OCU (ab-initio)',D:'D · wingman',C:'C · ops wingman',B:'B · 2-ship FL',A:'A · 4-ship FL',IW:'IW · instructor WSO',IP:'IP · instructor pilot',IR:'IR · instrument rating exmr',FI:'FI · fighter wing instructor'};
export const isLead=(q:any)=>q==='A'||q==='B';
export const isInstr=(q:any)=>q==='IW'||q==='IP'||q==='IR'||q==='FI';
/* the instructor-pilot CATs — IP, IR, FI. IW is deliberately absent (a WSO-only
   category) and a WSO FI never reaches this test — it is asked about pilots
   alone. It once drove the rear-seat "only an instructor may fly RCP" bar; that
   bar was removed 7 Sep 26 (owner: any pilot may ride the back). It now feeds
   the AAR back-seat supervision rule and the crew combination matrix (an
   instructor in either seat clears the matrix). */
export const isInstrPilot=(q:any)=>q==='IP'||q==='IR'||q==='FI';
export const isOcu=(q:any)=>q==='OCU';
export const QORDER:any={OCU:0,D:1,C:2,B:3,A:4,IW:5,IP:6,IR:7,FI:8};
/* seat reading order for a mixed crew list: pilots (front) before WSOs (rear)
   before ground crew. */
export const SEATRANK:any={FCP:0,RCP:1,GND:2};

/* ---- people ----
   Demo roster. Every DISPLAY callsign here is FICTIONAL — invented for the
   public demo so no real squadron callsign is shipped (owner, 21 Aug 26, the
   sensitivity scrub). The lowercase ids are opaque internal keys, shown to
   nobody; they are kept stable so the id-pinned tests and e2e selectors do not
   move. `people.ts` is the single source of truth for the names — the parity
   reference is renamed to match it by id in testing/refwin.ts:recs(). */
/* seat: FCP=pilot RCP=wso · q=level · flight · sxo/opsSup extra quals · dt=downchit chip */
export const PEOPLE:any={
  // ---- pilots (FCP) ----
  bane:{cs:'Ranger',seat:'FCP',q:'IP',sxo:true},
  stiff:{cs:'Saber',seat:'FCP',q:'IP',sxo:true},
  slipway:{cs:'Drifter',seat:'FCP',q:'A',sxo:true},
  dj:{cs:'Ace',seat:'FCP',q:'A'},
  nact:{cs:'Warden',seat:'FCP',q:'IP',sxo:true},
  prowler:{cs:'Hunter',seat:'FCP',q:'IP'},
  pump:{cs:'Piston',seat:'FCP',q:'IP',sxo:true},
  slash:{cs:'Blade',seat:'FCP',q:'IP'},
  harpoon:{cs:'Trident',seat:'FCP',q:'IP'},
  snap:{cs:'Cinch',seat:'FCP',q:'IP',sxo:true},
  taipan:{cs:'Cobra',seat:'FCP',q:'IP'},
  mamba:{cs:'Sidewinder',seat:'FCP',q:'IP',sxo:true},
  shaft:{cs:'Anvil',seat:'FCP',q:'IP',sxo:true},
  chaps:{cs:'Forge',seat:'FCP',q:'IP'},
  boosh:{cs:'Havoc',seat:'FCP',q:'IP'},
  beams:{cs:'Comet',seat:'FCP',q:'IP'},
  dice:{cs:'Reaper',seat:'FCP',q:'IR',sxo:true},
  split:{cs:'Vandal',seat:'FCP',q:'IP'},
  ignite:{cs:'Torch',seat:'FCP',q:'C'},
  bruise:{cs:'Gambit',seat:'FCP',q:'C'},
  casper:{cs:'Outlaw',seat:'FCP',q:'C'},
  razer:{cs:'Ridge',seat:'FCP',q:'C',sxo:true},
  vinci:{cs:'Zenith',seat:'FCP',q:'C'},
  yeti:{cs:'Bolt',seat:'FCP',q:'C'},
  pike:{cs:'Nomad',seat:'FCP',q:'C'},
  romeo:{cs:'Rebel',seat:'FCP',q:'B'},
  salsa:{cs:'Saint',seat:'FCP',q:'B'},
  ipman:{cs:'Jester',seat:'FCP',q:'B'},
  fantom:{cs:'Diesel',seat:'FCP',q:'D'},
  vegas:{cs:'Vapor',seat:'FCP',q:'D'},
  krait:{cs:'Kraken',seat:'FCP',q:'D'},
  bapster:{cs:'Wildcard',seat:'FCP',q:'OCU'},
  haowen:{cs:'Talisman',seat:'FCP',q:'OCU'},
  prism:{cs:'Recon',seat:'FCP',q:'OCU'},
  // ---- WSOs (RCP) ----
  freak:{cs:'Echo',seat:'RCP',q:'IW',sxo:true},
  wolf:{cs:'Static',seat:'RCP',q:'IW'},
  dirty:{cs:'Relay',seat:'RCP',q:'IW'},
  stuff:{cs:'Scope',seat:'RCP',q:'IW'},
  glass:{cs:'Basher',seat:'RCP',q:'IW',sxo:true},
  drill:{cs:'Ledger',seat:'RCP',q:'IW'},
  nasty:{cs:'Quill',seat:'RCP',q:'IW'},
  pain:{cs:'Rune',seat:'RCP',q:'B'},
  ammo:{cs:'Cinder',seat:'RCP',q:'B'},
  rocky:{cs:'Hex',seat:'RCP',q:'C'},
  divot:{cs:'Vector',seat:'RCP',q:'C'},
  spaceman:{cs:'Dash',seat:'RCP',q:'C'},
  riddler:{cs:'Ghost',seat:'RCP',q:'C'},
  shrek:{cs:'Wisp',seat:'RCP',q:'C'},
  xray:{cs:'Ryder',seat:'RCP',q:'C'},
  psy:{cs:'Cutter',seat:'RCP',q:'C'},
  plasma:{cs:'Fable',seat:'RCP',q:'C'},
  sufa:{cs:'Grit',seat:'RCP',q:'C'},
  cards:{cs:'Marlin',seat:'RCP',q:'A'},
  wrangler:{cs:'Otter',seat:'RCP',q:'D'},
  badger:{cs:'Pixel',seat:'RCP',q:'D'},
  waldo:{cs:'Scribe',seat:'RCP',q:'D'},
  nick:{cs:'Tally',seat:'RCP',q:'OCU'},
  bullet:{cs:'Zulu',seat:'RCP',q:'OCU'},
  /* ---- personnel (ground crew, non-flying) ----
     Squadron ground crew who hold no flying qualification. `pers:true` is the
     semantic flag every personnel branch reads; `seat:'GND'` (a third seat
     value) keeps them out of the Pilots/WSOs seat logic and gives them their
     own palette column and quals table; `q:''` means no CAT, so deriveQuals
     grants them nothing. They may be planned into ground work and a REAR
     cockpit (an incentive ride) only — never a front seat — and carry only the
     conflict, long-workday and 7-day-run checks; every flying-specific rule
     (crew rest, seat/qual, the pairing matrix, AAR, SC/AVALON currency) is off
     for them. A rear-seat ride raises the crew-pairing CP advisory. `remarks`
     is a per-person free-text note, editable on the Personnel quals table.
     They are roster entries only — never placed in the seed schedule — so none
     of this fires on the reference's seed week. See docs/engine-rules.md
     §Personnel. */
  torque:{cs:'Ratchet',seat:'GND',pers:true,q:'',initials:'RCH',flight:'Maint',remarks:''},
  spanner:{cs:'Cotter',seat:'GND',pers:true,q:'',initials:'CTR',flight:'Maint',remarks:''},
  gizmo:{cs:'Widget',seat:'GND',pers:true,q:'',initials:'WGT',flight:'Line',remarks:''},
  /* ---- sentinel bodies: not real aircrew. `special` keeps them out of every
     validation / availability path; `archived` keeps them out of every roster
     column, quals table and view-as list. They still resolve through PEOPLE[id]
     so puck(), lSeat(), slotVal() and setSlotVal() work unchanged. ---- */
  allavail:{cs:'ALL AVAIL',seat:'FCP',q:'A',special:true,archived:true},
  /* ALL (owner, 28 Aug 26) — a second sentinel, byte-for-byte the same
     semantics as ALL AVAIL: "only those available will attend". It raises no
     warning anywhere (isSpecial excludes it from every validation and
     availability path) and, on a weekend/PH Common-Programme or ground row,
     the OIL pass expands it to everyone available for the event's window. */
  all:{cs:'ALL',seat:'FCP',q:'A',special:true,archived:true},
};

/* derive LoX qualification flags from level (editable later) */
export function deriveQuals(p:any){
  /* Personnel (ground crew) hold no flying qualification: no CAT, so nothing
     derives. Give them an empty quals object and stop before the ladder lookup
     — QORDER[''] is undefined, which would poison every o>=1 flag. */
  if(p.pers){p.quals={};return;}
  const q=p.q, o=QORDER[q];
  p.quals=Object.assign({
    sxo:!!p.sxo,
    imc:o>=1, nvg:o>=1,
    /* TF (terrain following) is granted, never derived — it arrived as a new
       qualification with nobody signed off for it (owner, 5 Aug 26), so it
       starts false for everyone and is ticked by hand on the Quals page.
       `dnif` was here; it went with its column — a downchit is an INPUT with
       dates (isDownchit), which is what every rule actually reads. */
    tf:!!p.tf, san:!!p.san,
    /* Scheduler is an APPOINTMENT, not a flying qualification — it is ticked on
       the Quals page and it is what puts someone in the SKED CK, PLANNED BY and
       APPROVED BY drop-downs. Nothing derives it; it is granted. */
    sched:!!p.sched,
    /* SC currency, granted not derived. SC DAY may be planned on an SC shift
       that sits wholly inside 07:00–19:00; SC NIGHT covers any SC shift that
       reaches outside it. Someone can hold both. */
    scDay:!!p.scDay, scNight:!!p.scNight,
    /* Air-to-air refuelling, front seat only — a WSO holds no AAR currency at
       all. NAAR cannot be held without DAAR: night is signed off after day. */
    daar:!!p.daar, naar:!!p.naar
  }, p.quals||{});
  /* THE INSTRUCTOR MARK CANNOT OUTLIVE THE CAT THAT EARNED IT (owner,
     10 Aug 26). This function is also the CAT-change handler — the Quals
     page's dropdown calls it — and the merge above deliberately keeps
     whatever was already set, which is right for a re-render and WRONG for a
     demotion: an IP dropped to CAT C would keep his 'I' while the cell
     renders a plain tick (the page only offers the third state to instructor
     pilots), so the privilege would go on suppressing a red warning with
     nothing on screen to show for it. Demote to a plain tick rather than
     removing it: losing the instructor CAT does not cost him his currency.
     The night rung is re-checked here for the same reason. */
  const q2=p.quals;
  if(!(p.seat==='FCP'&&isInstrPilot(p.q))){
    if(q2.daar==='I')q2.daar=true;
    if(q2.naar==='I')q2.naar=true;
  }
  if(q2.naar==='I'&&q2.daar!=='I')q2.naar=true;
}
/* ---- SANS (Staff-Assigned & NS aircrew) ----
   SANS fly to a different requirement from active aircrew (everyone else):
     • 3 sorties / quarter  → earn Flying Allowance
     • 6 sorties / quarter  → maintain Proficiency
   Carry-over rules:
     • a SHORTFALL rolls forward: fly 3 this qtr (3 short of 6) → need 6+3 = 9 next qtr
     • EXCESS does NOT roll: fly 7 this qtr → still need 6 next qtr (extra is lost)
     • miss proficiency for MORE THAN 2 quarters → taken OFF flying  (MOST SEVERE)
   Demo per-person quarter data lives in p.sanQ = {flown, carry} (carry = shortfall
   brought in from last qtr, missedQtrs = consecutive quarters proficiency missed). */
export const SANS_IDS=['vinci','yeti','ipman','romeo','nick','waldo','bullet','cards','badger','wrangler','krait'];
SANS_IDS.forEach((id:any)=>{ if(PEOPLE[id]){PEOPLE[id].san=true; PEOPLE[id].sanQ=PEOPLE[id].sanQ||{flown:0,carry:0,missedQtrs:0}; } });
/* demo quarter progress (flown this qtr, shortfall carried in, consecutive missed qtrs) */
Object.assign((PEOPLE.nick.sanQ),   {flown:5,carry:0,missedQtrs:0});
Object.assign((PEOPLE.waldo.sanQ),  {flown:2,carry:3,missedQtrs:1});   // needs 6+3=9, at 2 → short
Object.assign((PEOPLE.bullet.sanQ), {flown:7,carry:0,missedQtrs:0});   // excess doesn't roll
Object.assign((PEOPLE.cards.sanQ),  {flown:1,carry:6,missedQtrs:2});   // >2 qtrs short if misses again → OUT
Object.assign((PEOPLE.badger.sanQ), {flown:3,carry:0,missedQtrs:0});   // allowance met, proficiency not
Object.assign((PEOPLE.vinci.sanQ),  {flown:6,carry:0,missedQtrs:0});
Object.assign((PEOPLE.yeti.sanQ),   {flown:0,carry:0,missedQtrs:1});

/* THE ONE crew-reading-order comparator (owner, 24 Aug 26). A mixed crew list
   reads pilots-then-WSOs, each block in CAT-ladder order highest-first (QORDER
   descending), with callsign breaking a tie; ground crew (no CAT) sink to the
   end in callsign order. Shared by the availability panel (ui/html.ts) and the
   add-people picker (ui/InputsCal.tsx) so the two orderings cannot drift — the
   picker pre-splits into seat groups, where the seat term simply ties and the
   CAT ladder decides. */
export const byCrew=(a:any,b:any)=>
  (SEATRANK[PEOPLE[a].seat]??3)-(SEATRANK[PEOPLE[b].seat]??3)
  ||(QORDER[PEOPLE[b].q]??-1)-(QORDER[PEOPLE[a].q]??-1)
  ||PEOPLE[a].cs.localeCompare(PEOPLE[b].cs);
/* ---- SANS BY DATE (owner D2313, 22 Nov 26 — "A man counts as SANS only from the date his SANS starts, on every screen,
   and days before it are untouched"; D283: "on the posting-out date he becomes SANS") ----
   `san` is the tick as it stands TODAY. WHEN he was SANS is kept beside it: `sanFrom`, the first day (ISO) of the SANS he
   holds now — absent, from always (every tick older than this rule, the demo's SANS men); and `sanWas`, each earlier
   stretch that has ended, `[first day, the day it ended]` (ended that morning — the end day is NOT a SANS day; a first
   day of '' is "from always"). A posting writes its own date (leavewar/sync.ts runPoOutcomes); a tick put on or taken off
   by hand counts from the day it is made (state/quals-write.ts), so a day before it reads as it did.
   EVERY READER THAT IS ABOUT A DAY ASKS `sansOn` WITH THAT DAY — the ALL AVAIL crowd, the crew list, a puck on a day, the
   SANS availability checks, what a published day froze. Only a reader about the man as he is now (the Quals tick itself,
   the Leave War's row — D283, D321, D1692) reads `p.san`; who may be filed for SANS availability goes by the day filed
   (D2340 — sansFiler below for a door with no day yet). No date → today's tick. */
/* A SANS POSTING SET AHEAD IS READ BY THE DAY (owner D2329, 22 Nov 26 — "on 18 jul … if hes planned like briefing, hes
   going to be counted in the all avail"; "whenever that day is looked at" the agent's reading, told to him). His tick
   starts only when the posting RUNS on its date (leavewar/sync.ts runPoOutcomes), so a day past the date looked at before
   then read him as a regular — and a day published meanwhile turned pending the moment the posting ran. The posting lives
   in the Leave War's store, so the war's link installs the answer here (leavewar/sync.ts wireLeaveWarSync): the first
   day of a SANS posting that has not run yet, or null. A question about a DAY only — the tick as it stands today
   (`sansOnP` with no date, `p.san`) is unchanged. */
let SANS_AHEAD:((p:any,iso?:string)=>string|null)|null=null;
export function setSansAhead(fn:((p:any,iso?:string)=>string|null)|null):void{SANS_AHEAD=fn;}
export function sansOnP(p:any,iso?:any):boolean{
  if(!p)return false;
  if(!iso)return !!p.san;
  const d=String(iso);
  if(p.san&&(!p.sanFrom||d>=String(p.sanFrom)))return true;
  if(SANS_AHEAD){const f=SANS_AHEAD(p,d); if(f&&d>=f)return true;}
  const was=Array.isArray(p.sanWas)?p.sanWas:[];
  return was.some((s:any)=>Array.isArray(s)&&d>=String(s[0]||'')&&d<String(s[1]||''));}
export const sansOn=(id:any,iso?:any):boolean=>sansOnP(PEOPLE[id],iso);
/* MAY HE BE FILED FOR SANS AVAILABILITY AT ALL — SANS today, or by a SANS posting saved for a date ahead (owner D2340,
   23 Nov 26 — "a SANS man may file SANS availability ahead, as soon as his SANS posting is saved, for days from its date";
   filing goes by the day filed, which each day's own question, sansOnP with that day, answers). The doors that open
   before a day is known ask this (the SANS calendar's add, its people list with no day); the save asks the day. */
export function sansFiler(p:any):boolean{return !!p&&(!!p.san||(!!SANS_AHEAD&&!!SANS_AHEAD(p)));}
/* THE DAY FROM WHICH EVERY LATER DAY IS SANS FOR HIM, or null — his tick with no end (from its date), or a SANS posting
   saved ahead (from its date), the earlier (chat 155, the fresh Opus re-read 2's F3): a walk over a filing's days asks
   sansOnP of each, and stops here, every day on being his — so an "until further notice" filing is not walked to 9999. */
export function sansOpenFrom(p:any):string|null{if(!p)return null;
  const a=p.san?String(p.sanFrom||'0000-01-01'):null, b=SANS_AHEAD?SANS_AHEAD(p):null;
  return a&&b?(a<b?a:b):(a||b||null);}
/* THE FIRST DAY OF HIS SANS POSTING NOT YET RUN, or null (owner D2343, D2346 — the SANS calendar fades his own days before it). */
export function sansAheadDate(p:any):string|null{return p&&SANS_AHEAD?SANS_AHEAD(p):null;}
/* IS THIS DAY SANS FOR HIM ONLY BY A POSTING NOT YET RUN — AND FROM WHAT DATE? (owner D2338, 22 Nov 26 — "Should it say no
   availability filed, await for 17 Jul for SANs availability to be filed"). The first day of that posting, or null: a day
   his tick or an ended stretch already makes SANS is not one (sansOnP's own order). He may be filed for on such a day
   from the moment the posting is saved (D2340, narrowing D2327) — the crew list says where. */
export function sansAheadFrom(p:any,iso?:any):string|null{
  if(!p||!iso||!SANS_AHEAD)return null;
  const d=String(iso);
  if(p.san&&(!p.sanFrom||d>=String(p.sanFrom)))return null;
  const was=Array.isArray(p.sanWas)?p.sanWas:[];
  if(was.some((s:any)=>Array.isArray(s)&&d>=String(s[0]||'')&&d<String(s[1]||'')))return null;
  const f=SANS_AHEAD(p,d); return f&&d>=f?f:null;}
const sansQ=(p:any)=>{ p.quals=p.quals||{}; p.quals.san=!!p.san; if(p.san)p.sanQ=p.sanQ||{flown:0,carry:0,missedQtrs:0}; };
/* SANS FROM `from` ON. An earlier stretch that reaches `from` — ended on it or after it — is one stretch with this one,
   which then starts where that one did: so a tick taken off and put back the same day leaves no gap, and a hand re-tick
   after a SANS posting, handed the posting's date, is SANS from that date again (D2313 (b)). */
export function sansStart(p:any,from:string,apart?:boolean):void{
  let f=String(from||'');
  /* `apart` — a POSTING's start: his earlier stretches are left as they stand, never folded into this one, so the
     posting's take-back (sansErase) removes the posting's days only and the SANS days he held by hand before it stay */
  if(apart){ p.san=true; if(f)p.sanFrom=f; else delete p.sanFrom; sansQ(p); return; }
  const keep:any[]=[];
  (Array.isArray(p.sanWas)?p.sanWas:[]).forEach((s:any)=>{ if(!Array.isArray(s))return;
    if(String(s[1]||'')>=f){ if(String(s[0]||'')<f)f=String(s[0]||''); } else keep.push(s); });
  if(keep.length)p.sanWas=keep; else delete p.sanWas;
  p.san=true; if(f)p.sanFrom=f; else delete p.sanFrom;
  sansQ(p);}
/* SANS ENDS ON `day` — he is a regular from that day on, and SANS on every day he was (D2313 (a): a tick taken off by
   hand counts from the day it is made). A stretch that began that same day, or later, was never a SANS day: nothing kept. */
export function sansStop(p:any,day:string):void{
  if(p.san){ const f=String(p.sanFrom||''), t=String(day||'');
    if(t&&f<t)p.sanWas=(Array.isArray(p.sanWas)?p.sanWas:[]).concat([[f,t]]); }
  p.san=false; delete p.sanFrom;
  sansQ(p);}
/* THE SANS HE HOLDS NOW NEVER WAS — a posting taken back takes its SANS days with it (leavewar/sync.ts takeBack: "Undo
   post out", a posting moved to a later date or given another outcome). Earlier stretches, ended by hand, stay. */
export function sansErase(p:any):void{ p.san=false; delete p.sanFrom; sansQ(p); }
/* WHO IS SANS AND FROM WHEN, AS ONE STRING — for a drawing kept by a key (the next-week preview, ui/peek.ts peekKey): a
   tick put on or taken off, a posting run or taken back, changes it, so a preview already drawn is drawn again. Only the
   men who are or were SANS are in it. */
export function sansSig():string{
  let s='';
  /* …and a SANS posting set ahead (D2329 — round 4b's reads, 22 Nov 26): saved, moved or taken back, it changes what a day
     reads without touching the tick, so a preview drawn before it is drawn again */
  for(const id in PEOPLE){ const p=PEOPLE[id]; const f=p&&SANS_AHEAD?SANS_AHEAD(p):null;
    if(p&&(p.san||p.sanWas||f))s+=id+(p.san?'+':'-')+(p.sanFrom||'')+(p.sanWas?JSON.stringify(p.sanWas):'')+(f?'>'+f:'')+';'; }
  return s;}
/* Proficiency status for a SANS member. Deliberately unwired: the rule is
   recorded and regression-tested so the highlighting can be switched on when
   the squadron asks for it, but nothing calls it yet. Not dead code — parked. */
export function sanStatus(id:any){
  const p=PEOPLE[id]; if(!p||!p.san)return null;
  const q=p.sanQ||{flown:0,carry:0,missedQtrs:0};
  const needProf=6+(q.carry||0), needAllow=3+(q.carry||0), flown=q.flown||0;
  const allowanceMet=flown>=needAllow, proficiencyMet=flown>=needProf;
  const missed=(q.missedQtrs||0)+(proficiencyMet?0:1);      // this qtr counts if not yet met
  const outOfFlying=missed>2;                                // >2 consecutive missed → off flying
  const sev = outOfFlying?'out' : (!proficiencyMet?(!allowanceMet?'hard':'warn'):'ok');
  return {flown,needProf,needAllow,allowanceMet,proficiencyMet,missedQtrs:missed,outOfFlying,sev};
}
Object.values(PEOPLE).forEach(deriveQuals);
/* Who is currently appointed to the scheduling cell. Everyone SXO-qualified,
   plus the flight leads who run the board. Tick or untick anyone on the Quals
   page — the Scheduler column — and the sign-off drop-downs follow. */
['bane','stiff','harpoon','razer','yeti','pump','wolf','glass','snap','chaps']
  .forEach((id:any)=>{if(PEOPLE[id])PEOPLE[id].quals.sched=true;});
Object.keys(PEOPLE).forEach((id:any)=>{if(PEOPLE[id].quals&&PEOPLE[id].quals.sxo)PEOPLE[id].quals.sched=true;});
/* SC currency as it stands today: the experienced hands hold both, the rest hold
   day only, and OCU hold neither until they are signed off. Tick or untick on the
   Quals page — SC DAY / SC NIGHT. */
Object.keys(PEOPLE).forEach((id:any)=>{const p=PEOPLE[id]; if(p.special||p.pers||!p.quals)return;
  if(isOcu(p.q))return;
  p.quals.scDay=true;
  if(isInstr(p.q)||p.q==='A'||p.q==='B')p.quals.scNight=true;});
/* AAR currency as it stands: front seat only, day first and night after — the
   more experienced hands hold both, the C and D pilots hold day only. */
Object.keys(PEOPLE).forEach((id:any)=>{const p=PEOPLE[id]; if(p.special||!p.quals)return;
  if(p.seat!=='FCP'||isOcu(p.q))return;
  p.quals.daar=true;
  if(isInstr(p.q)||p.q==='A'||p.q==='B')p.quals.naar=true;});
/* the invariants, enforced once at boot as well as on every tick: night is
   signed off after day, never before it — for AAR and for SC alike */
/* and the same ladder one rung up: the INSTRUCTOR mark ('I' — see aarInstrOK)
   follows day-before-night too, but a night mark that outruns its day one is
   DEMOTED rather than removed. He is still night current; he is just not
   cleared to teach it, which is a different sentence from "he has no NAAR". */
Object.keys(PEOPLE).forEach((id:any)=>{const q=PEOPLE[id].quals; if(!q)return;
  if(q.naar&&!q.daar)q.naar=false;
  if(q.naar==='I'&&q.daar!=='I')q.naar=true;
  if(q.scNight&&!q.scDay)q.scNight=false;});
/* THE CALLSIGN INDEX — a typed callsign means the man ON THE ROSTER, never an archived one ([POST-OUT-OUTCOMES],
   owner D286, 26 Sep 26: "an archived man's callsign may be given to a new person" — reading (2), "a typed callsign
   finds the person on the roster, never the archived one"; Astra's plan read A3 took it literally). So the index holds
   the roster and the ALL / ALL AVAIL placeholders only: an archived man's callsign is FREE (a new person may take it,
   and it resolves to nobody until someone does), and a deleted man (D287, D290 — kept underneath, archived) is never in
   it. A stored ID still resolves to its own man (whoId is id-first) — every schedule row keeps pointing at the man it
   held. ONE body builds it — boot, the stored roster's load (state/persist.ts), every roster command's finish
   (state/people-settings-commit.ts advancePeople — archive, restore, rename, add, the posting pass, a delete) and the
   undo/rollback rebuilds — so no writer can keep an archived man in it. */
export const onRosterBody=(p:any)=>!!p&&!p.deleted&&(!p.archived||!!p.special);
export const ID_BY_CS:any={};
export function indexCallsigns(){for(const k of Object.keys(ID_BY_CS))delete ID_BY_CS[k];
  Object.keys(PEOPLE).forEach((id:any)=>{const p=PEOPLE[id]; if(onRosterBody(p)&&typeof p.cs==='string')ID_BY_CS[p.cs.toLowerCase()]=id;});}
indexCallsigns();
/* the ARCHIVED men who hold a callsign (not deleted, not a placeholder) — many may: each was archived holding it, and
   a new person may take it meanwhile (D286). What the approve note and Restore / Rename read (never a typed lookup). */
export function archivedHolders(cs:any):string[]{const k=String(cs??'').trim().toLowerCase(); if(!k)return [];
  return Object.keys(PEOPLE).filter((id:any)=>{const p=PEOPLE[id]; return p&&p.archived&&!p.special&&!p.deleted&&String(p.cs||'').toLowerCase()===k;});}
/* who a callsign is TAKEN by, other than `exceptId`: a man on the roster or a placeholder holding it, or any person —
   deleted included, ids are never reused — whose ID it equals (nameToId is id-tolerant, so a callsign equal to an id
   would cross every row that stores that id — PID-01). An archived-only holder does not take it (D286). */
export function callsignTakenBy(cs:any,exceptId?:any):string|null{const s=String(cs??'').trim(); if(!s)return null;
  const k=s.toLowerCase(); const h=ID_BY_CS[k]; if(h&&h!==exceptId)return h;
  const idHit=PEOPLE[s]?s:(PEOPLE[k]?k:null); if(idHit&&idHit!==exceptId)return idHit;
  return null;}
/* sentinel bodies (ALL AVAIL) occupy slots but are not people: no conflicts,
   no crew rest, no qual rules, never counted as busy or engaged. */
export function isSpecial(id:any){return !!(PEOPLE[id]&&PEOPLE[id].special);}
/* Personnel (ground crew): a real roster body with no flying qualification.
   Unlike `special`, personnel stay in the roster, pickers and inputs — they
   only drop out of the flying rules and the Pilots/WSOs seat logic. */
export function isPersonnel(id:any){return !!(PEOPLE[id]&&PEOPLE[id].pers);}
export function realP(id:any){const p=PEOPLE[id];return (p&&!p.special)?p:null;}
export const SPECIALS=Object.keys(PEOPLE).filter((id:any)=>PEOPLE[id].special);
/* Resolve a who-string to a person id. A callsign wins (ID_BY_CS); failing that
   a value that is ALREADY an id resolves to itself — the seed stores lowercase
   ids in ground/programme `who` fields (they used to double as the callsign
   lowercased, until the callsigns were rewritten for the demo scrub, 21 Aug 26),
   and so do several tests. Id-tolerance keeps every one of those resolving. */
export function nameToId(nm:any){const k=(nm||'').toLowerCase().trim();return ID_BY_CS[k]||(PEOPLE[nm]?nm:(PEOPLE[k]?k:undefined));}
/* RESOLVE A PERSON-REFERENCE FIELD, id-FIRST (ARCH-STACK 1C, who→personId, 14 Sep
   26). Since 1C, ground/programme `who` store the stable PEOPLE id, so an id must
   win: a stored id resolves to ITSELF even when some other person's CALLSIGN has
   since been made equal to it. `nameToId` alone resolves the callsign first
   (ID_BY_CS), so `nameToId('bane')` would return whoever later took the callsign
   "Bane" — crossing every row that seats the person whose id is `bane` (the
   Codex/Claude red-team's PID-01). `whoId` checks PEOPLE[v] first and falls back
   to `nameToId` only for a legacy callsign string. This is the ONE resolver every
   ground/programme who-consumer shares, so the sites cannot drift. The add/rename
   guards (people uniqueness) still refuse a callsign that collides with an id, so
   this is belt-and-suspenders — both, per the red-team. Free text ("EXT SQN") and
   an empty string resolve to undefined, unchanged. */
export function whoId(v:any){return (v!=null&&v!==''&&PEOPLE[v])?v:nameToId(v);}
/* IS THIS MAN DELETED, AND FROM WHICH DAY? (the look-back's R1-3, 28 Dec 26 — D299, D321, D4491). The date is his delete's,
   never his row's last day: a man posted out on 1 Jul and deleted on 15 Jul may still be given OIL for 10 Jul. Asked by the
   schedule's boards (state/plan.ts deletedOn) and the Leave War's awards (sync.ts hands deletedSince to its store). Two checks
   behind them compare the same day by themselves: the save check (state/perms.ts deletedAwardViolation) off the rows as saved and
   as the same command leaves them, never from memory, and the Undo check (state/person-delete.ts deletedRestoreProblem). */
export function deletedSince(pid:any):string|null{const p=PEOPLE[pid];return p&&p.deleted?String(p.deletedFrom||''):null;}
export function deletedOn(pid:any,iso:any):boolean{const d=deletedSince(pid);return d!=null&&String(iso)>=d;}
/* ---------------------------------------------------------------------------
   AAR from the remarks
   A line's remarks say whether it is refuelling. Remarks are written in seat
   segments — "1A: …" or "A: …" is the FRONT seat, "1B:" / "B:" the rear — and
   the leading digit is that line's own aircraft number, so only the letter is
   read. A rear-seat segment is ignored outright: a WSO holds no AAR currency.
     AAR   → day or night decided by the clock (see below)
     DAAR  → day
     NAAR  → night
     NO AAR / NO DAAR / NO NAAR (with or without a seat tag) → nothing required
   A bare "AAR" is NIGHT if the wave is a night wave or the sortie runs past
   19:00 from take-off to landing, otherwise DAY.
   --------------------------------------------------------------------------- */
export function aarNeed(rmks:any,night:any){
  const t=String(rmks||'').toUpperCase();
  if(!/AAR/.test(t))return null;
  /* split into seat segments; anything before the first tag belongs to the
     front seat, since AAR only ever concerns the pilot */
  const segs:any[]=[]; const re=/(\d*)\s*([AB])\s*:/g;
  let last=0,seat=null,m;
  while((m=re.exec(t))){segs.push({seat,txt:t.slice(last,m.index)});seat=m[2];last=re.lastIndex;}
  segs.push({seat,txt:t.slice(last)});
  let need:any=null;
  segs.forEach((sg:any)=>{
    if(sg.seat==='B')return;                                   // rear seat — no AAR currency exists
    /* strike out the negated mentions first, so "NO DAAR / NAAR" still asks
       for NAAR rather than being dismissed wholesale */
    const txt=sg.txt.replace(/\bNO\s*[-–]?\s*[DN]?AAR\b/g,' ');
    if(!/AAR/.test(txt))return;
    if(/\bNAAR\b/.test(txt))need='NAAR';
    else if(/\bDAAR\b/.test(txt)){if(need!=='NAAR')need='DAAR';}
    else if(/\bAAR\b/.test(txt)){const w2=night?'NAAR':'DAAR'; if(need!=='NAAR')need=w2;}
  });
  return need;
}
export function aarOK(id:any,need:any){
  const p=PEOPLE[id]; if(!p||!p.quals||!need)return true;
  return need==='NAAR'?!!p.quals.naar:!!p.quals.daar;
}
/* CLEARED TO INSTRUCT AAR FROM THE BACK SEAT (owner, 10 Aug 26).
   An instructor pilot is not automatically cleared to TEACH air-to-air
   refuelling from the rear cockpit — that is a separate sign-off, and the
   Quals page records it by promoting the DAAR / NAAR tick to an 'I'.
   The state is the string 'I', deliberately TRUTHY, so aarOK above and every
   other reader that asks "does he hold this?" keeps working untouched and
   keeps the right answer: a man cleared to teach AAR is by definition current
   on it. Only this function asks the sharper question. */
export function aarInstrOK(id:any,need:any){
  const p=PEOPLE[id]; if(!p||!p.quals||!need)return false;
  return p.quals[need==='NAAR'?'naar':'daar']==='I';
}
/* [SC-BLANK-SHIFT-QUAL]: a cleared shift time reaches here as NaN, not null — no day or night to tell, so no kind (no
   currency asked, no clock printed) */
export function scShiftKind(s:any,e:any){
  if(s==null||e==null||!isFinite(s)||!isFinite(e))return null;
  return (s>=VCONF.scDayFrom&&e<=VCONF.scDayTo)?'day':'night';
}
export function scQualOK(id:any,kind:any){
  const p=PEOPLE[id]; if(!p||!p.quals||!kind)return true;
  return kind==='day'?!!p.quals.scDay:!!p.quals.scNight;
}
export function isScheduler(id:any){const p=PEOPLE[id];return !!(p&&p.quals&&p.quals.sched);}
/* THE COLUMNS OF THE QUALS PAGE THE SCHEDULE PRINTS OR CHECKS (his D4204 — a change to one of these is under "Affects
   schedule" in All changes, every other tick under "Everything" alone; engine/histclass.ts). Printed on a published day:
   CAT, the seat, ground crew, SANS, SXO, posted out (publish.ts attrsOf). Checked: DAAR and NAAR, their instructor mark
   with them, and the two SC currencies, by the functions above.
   A check that starts to read another column adds it here in the same change — histclass.test.ts reads the checks' own
   code and fails until it is; a column the squadron adds itself is read by no check. */
export const QUALS_THE_SCHEDULE_READS:ReadonlySet<string>=new Set(['q','seat','pers','san','sxo','archived','daar','naar','scDay','scNight']);
/* THE DEMO ROSTER, FROZEN ([DB-READINESS] group A, phase 5 — Fable F2-05 (a)): PEOPLE as a fresh import holds it — the
   demo literal after every load-time derivation above — kept as JSON, which nothing can change, so a boot can put the
   demo roster back after a blank boot in the same page life, or keep only the two placeholder pucks (state/seeds.ts).
   Read by nothing else. */
export const PEOPLE_SEED_SNAP=JSON.stringify(PEOPLE);
