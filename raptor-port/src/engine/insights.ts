import { PEOPLE } from './people'
import { validate, issuedWorld, workSpan } from './validate'
import { shownWarns } from './warnhide'
import { LINE_NOTES } from './reporting'
import { isStandalone, saFlies, saSeated } from './waves'
import { CURWEEK } from './waves'
import { HOOKS } from './hooks'
import { resolveMissionRole, encodeRoleId } from './mission-role'
import { dayIso } from './verid'
/* =====================================================================
   WEEK INSIGHTS — make sense of the week (load, coverage, conflicts)
   ===================================================================== */
/* WHICH SCHEDULE IT COUNTS (owner D477, D478, 1 Oct 26 — "It should show the latest copy, so if working copy is the only
   copy then it will use that, unless its published then use Original, if theres an AL1 then use AL1 etc."): day by day,
   a published day at its LATEST PUBLISHED version, a day not yet published as the working copy — on every page, for
   every figure below. So the days, the events and the warnings all come from ONE world (validate.ts issuedWorld — what
   View-only Sched draws), never from the working globals: a change waiting on a published day (a seat, a leave, a
   hidden warning) moves nothing here until its amendment is out. Pins: ui/insights-published.test.tsx. */
/* …and the three notes about how an In-time line is typed are in none of its figures, for a scheduler either: View-only
   Sched does not show them (D4476), and one week has one count, on every page (D478). */
const counted=(warns:any)=>shownWarns(warns).filter((w:any)=>!LINE_NOTES.has(w.code));
export function computeInsights(){
  validate();
  const {days:DAYS, evd:EVD, warn:WARN, roster:ROSTER}=issuedWorld();
  let sorties=0,forms=0; const fc:any={}, dayStats:any[]=[];
  const tracking=HOOKS.missionRoleEnabled(), readRole=HOOKS.missionRoleReader(), mixes:any={};
  /* WORK HOURS (owner, 20 Aug 26 — "perhaps have a section to show everyone's
     work hours in the insights for the week"). Summed off the SAME per-person
     day span the long-work-day note is raised from (`workSpan`, validate.ts),
     read out of EVD, which the `validate()` above has just rebuilt. One
     definition, two readers: a week total that disagreed with the note saying
     a day was long would be the drift-seam docs/feature-impact.md warns about.
     What that span means is worth stating, because it is not "hours airborne":
     it is REPORT → last landing + debrief for a flying day, and start → end
     for anything else, which is the day the squadron actually owes the man. */
  const wm:any={}, wd:any={};
  DAYS.forEach((d:any,di:any)=>{
    let ds=0,df=0;
    /* waves.ts dayCount() is the precedent for what counts as "the day's flying":
       a standalone wave (SC/AVALON/BB) is a handover of the SAME jets across
       shifts, not extra sorties, and a cancelled formation/aircraft never flew.
       Before this, sorties/forms/fc (and idle, which is derived from fc) counted
       both while dayStats.warns/hard — read straight off WARN, which already
       skips cancelled and exempt lines — did not: one object, two rules. */
    /* A STANDBY ROW THAT FLIES IS A SORTIE ([STANDBY-FLIES], D1042, D1045 — "SPARE rows included"): each row with
       somebody seated (D1062) counts one, and its shift one formation; the rows that only stand by count nothing, as
       before. A standby line has no mission, so its sortie joins no blue / red count — the man's bar splits on his other
       sorties, the standby ones left plain (the agent's call: there is no question to answer for them). */
    (d.waves||[]).forEach((w:any)=>{if(!isStandalone(w))return;(w.formations||[]).forEach((f:any)=>{
      const fl=(f.aircraft||[]).filter((a:any)=>saFlies(w,f,a)&&saSeated(a)); if(!fl.length)return; forms++;df++;
      fl.forEach((a:any)=>{sorties++;ds++;[a.p,a.w].forEach((id:any)=>{if(id&&PEOPLE[id]&&!PEOPLE[id].special){fc[id]=(fc[id]||0)+1;
        /* its own plain part of the split bar (the read's F3) — never 'unresolved', which would hold back the split */
        if(tracking){const mix=mixes[id]||(mixes[id]={blue:0,red:0,unresolved:0,standby:0});mix.standby=(mix.standby||0)+1;}}});});});});
    (d.waves||[]).forEach((w:any)=>{if(isStandalone(w))return;w.formations.forEach((f:any)=>{if(f.cx)return;forms++;df++;
      const source=tracking?resolveMissionRole(f,context=>{
        const date=dayIso(CURWEEK,di);let id:string;
        try{id=encodeRoleId({weekKey:CURWEEK,dayISO:date,formationRid:f.rid,context});}catch{return null;}
        return {id,answer:readRole(CURWEEK,date,f.rid,context)};
      }):null;
      const role=source?.role;
      f.aircraft.forEach((a:any)=>{if(a.cx)return;sorties++;ds++;[a.p,a.w].forEach((id:any)=>{if(id){fc[id]=(fc[id]||0)+1;
        if(tracking){const mix=mixes[id]||(mixes[id]={blue:0,red:0,unresolved:0,standby:0});mix[role||'unresolved']++;}
      }});});});});
    const ev=EVD[di]||{};
    Object.keys(ev).forEach((id:any)=>{
      const w=workSpan(ev[id]); if(!w)return;
      wm[id]=(wm[id]||0)+w.span; wd[id]=(wd[id]||0)+1;
    });
    const dw=counted(WARN.byDay[di]&&WARN.byDay[di].warns);   /* a hidden warning is not counted (owner D472, 1 Oct 26) — by the hides that version went out with (D477) */
    dayStats.push({dow:d.dow,ac:ds,forms:df,warns:dw.length,hard:dw.filter((x:any)=>x.sev==='hard').length});
  });
  const flyerName=(id:any)=>PEOPLE[id]?.cs||String(id);
  const flyers=Object.keys(fc).map((id:any)=>({id,n:fc[id],...(tracking?{roleMix:mixes[id]}:{})})).sort((a:any,b:any)=>b.n-a.n||flyerName(a.id).localeCompare(flyerName(b.id)));
  /* who is NOT flying, out of the roster those days went out with — never today's list of people: a man added or
     archived since a week was published does not move it (issuedWorld's roster; PEOPLE gives the label only) */
  const idle=ROSTER.filter((id:any)=>PEOPLE[id]&&!fc[id]).sort((a:any,b:any)=>PEOPLE[a].cs.localeCompare(PEOPLE[b].cs));
  const shown=counted(WARN.all), byType:any={}; shown.forEach((w:any)=>byType[w.code]=(byType[w.code]||0)+1);
  /* EVERYONE who has a scheduled hour, longest first — a load picture, so the
     name at the top is the one to look at. `PEOPLE[id]` is guarded because EVD
     is keyed by whatever the day's events carry; the flying list beside it
     makes the same assumption on ids that come from crewed seats. */
  const csOf=(id:any)=>PEOPLE[id]?PEOPLE[id].cs:String(id);
  const hours=Object.keys(wm).map((id:any)=>({id,mins:wm[id],days:wd[id]}))
    .sort((a:any,b:any)=>b.mins-a.mins||csOf(a.id).localeCompare(csOf(b.id)));
  /* the week's two totals, for the window's tile — counted here so the tile and the lists read one world */
  return {sorties,forms,flyers,idle,byType,dayStats,hours,tracking,issues:shown.length,hard:shown.filter((w:any)=>w.sev==='hard').length};
}
