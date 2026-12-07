// @vitest-environment jsdom
import { beforeEach, afterEach, expect, it } from 'vitest'
import { proofSkip } from '../testing/proof-helper'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { storeBackend } from '../engine/hooks'
import { initStore } from '../state/store'
import { setSession } from '../state/auth'
import { setPage, DPREV } from '../state/view'
import { setMissionTracking } from '../engine/insights-config'
import { schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { hydrateRoles } from '../state/mission-roles'
import { roleTarget, setMissionRole } from '../state/mission-roles'
import { allows, T } from '../state/perms'
import { resetSched } from '../engine/publish'
import { setInsights, setInsightsAll } from './pops'
import { insightsHTML } from './insights-html'
const day=JSON.stringify(DAYS),people=JSON.stringify(PEOPLE)
const html=()=>{const el=document.createElement('div');el.innerHTML=insightsHTML();return el}
function flyers(n:number,msn='ACM'){
  const ids=Object.keys(PEOPLE).filter(id=>!PEOPLE[id].special).slice(0,n)
  schedWrite(SCHED_TYPES.mutate,()=>{DAYS.forEach(d=>{d.waves=[]});DAYS[0].waves=[{label:'1',formations:ids.map((id,i)=>({cs:'VIPER '+i,msn,to:'0900',ld:'1000',aircraft:[{p:id,w:'',rmks:'',opts:[],area:''}]}))}] as any})
  return ids
}
beforeEach(()=>{const mem:Record<string,string>={};storeBackend.impl={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v},keys:()=>Object.keys(mem)};resetSched();DAYS.splice(0,DAYS.length,...JSON.parse(day));setSession({user:'ad',role:'admin'});setPage('editsched');DPREV.clear();initStore();hydrateRoles([]);setMissionTracking(true);setInsights(false);setInsights(true)})
afterEach(()=>{DAYS.splice(0,DAYS.length,...JSON.parse(day));Object.keys(PEOPLE).forEach(k=>delete PEOPLE[k]);Object.assign(PEOPLE,JSON.parse(people));storeBackend.impl=null;resetSched();setInsights(false)})
it('MIX15 D512/D513/D516/D523 initial twelve/all/reset and 0/12/13/many use the actual shared renderer',()=>{
  for(const n of [0,12,13,20]){flyers(n);setInsightsAll(false);const el=html();expect(el.querySelectorAll('.mission-mix-row')).toHaveLength(Math.min(12,n));expect(!!el.querySelector('[data-insights-all]')).toBe(n>12);setInsightsAll(true);expect(html().querySelectorAll('.mission-mix-row')).toHaveLength(n)}
  setInsights(false);setInsights(true);expect(html().querySelectorAll('.mission-mix-row')).toHaveLength(12)
})
/* (a guest's read matched the admin's here too until the guest view went, D2239: the guest role now reads nothing) */
it('MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; a member\'s read matches admin, the retired guest role reads nothing',(ctx)=>{ proofSkip(ctx);
  const ids=flyers(1),id=ids[0]!
  schedWrite(SCHED_TYPES.mutate,()=>{const w=DAYS[0].waves[0]!;const f=w.formations[0]!;f.aircraft[0]!.w=id;w.formations.push({...JSON.parse(JSON.stringify(f)),rid:undefined,msn:'RED'});})
  let el=html(),r=el.querySelector('.mission-mix-row')!;expect(r.querySelector('.v')?.textContent).toBe('4');expect(r.textContent).toContain('2');expect(r.querySelector('.mix-segments')).not.toBeNull()
  schedWrite(SCHED_TYPES.mutate,()=>{DAYS[0].waves[0]!.formations[0]!.aircraft[0]!.rmks='DS FOR VL'})
  expect(html().querySelector('.mix-segments')).toBeNull();setMissionRole(roleTarget(0,DAYS[0].waves[0]!.formations[0]!.rid!)!,'blue');const admin=insightsHTML()
  setSession({user:'viewer',role:'main'});expect(allows('member',T.missionrole,'R')).toBe(true);expect(insightsHTML()).toBe(admin)
  expect(allows('guest' as any,T.missionrole,'R')).toBe(false)
})
it('MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total',()=>{
  const ids=flyers(13);PEOPLE[ids[0]!]!.cs='<a long callsign &>';const f=DAYS[0].waves[0]!.formations[0]!
  schedWrite(SCHED_TYPES.mutate,()=>{f.aircraft[0]!.rmks='DS FOR EAGLE';f.aircraft.push({p:'missing-person',w:'',rmks:'',opts:[],area:''} as any)})
  setInsightsAll(true);const el=html(),row=[...el.querySelectorAll('.mission-mix-row')].find(r=>r.querySelector('.nm')?.textContent==='<a long callsign &>')!
  expect(row.querySelector('.fill')).not.toBeNull();expect(row.querySelector('.mix-segments')).toBeNull();expect(row.querySelector('.v')?.textContent).toBe('1');expect(el.querySelector('.nm a')).toBeNull();expect(el.textContent).toContain('missing-person')
  setMissionTracking(false);expect(html().querySelector('.insights-legend')).toBeNull();expect(html().querySelectorAll('.ibar')).not.toHaveLength(0)
})
/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */
/* the flying list's rows: the bars between the "Flying load" heading and the next heading (work hours draw .ibar rows too) */
const loadRows=(el:HTMLElement)=>{const out:Element[]=[];let n=el.querySelector('.isec-h')?.nextElementSibling;while(n&&!n.classList.contains('isec-h')){if(n.classList.contains('ibar'))out.push(n);n=n.nextElementSibling}return out}
it('D512 D523 — a mixed bar draws both a blue part and a red part, each its share of his sorties, each count shown',()=>{
  const id=flyers(1)[0]!
  /* Astra 4: an UNEQUAL split — two ACM (blue) and one RED — so a share drawn the wrong way round, or a count beside the
     wrong colour, cannot pass as an even half and half */
  schedWrite(SCHED_TYPES.mutate,()=>{const w=DAYS[0].waves[0]!;const f0=w.formations[0]!;w.formations.push({...structuredClone(f0),rid:undefined},{...structuredClone(f0),rid:undefined,msn:'RED'})})
  const row=[...html().querySelectorAll('.mission-mix-row')].find(r=>r.querySelector('.nm')?.textContent===PEOPLE[id]!.cs)!
  /* What a unit test can hold here: the parts' markup, their order, their inline width shares, and which count sits beside
     which colour. What it cannot: that they are VISIBLE — jsdom loads no stylesheet and lays nothing out, so a part hidden
     or given no colour by the stylesheet passes here; that needs a browser case (its drawn rectangles, colours and
     proportions — Astra 4's fix, steps 2–4). */
  const parts=[...row.querySelectorAll<HTMLElement>('.mix-segments > span')]
  expect(parts.map(p=>p.className),'set-up: the bar is drawn in parts, blue first, then red').toEqual(['mix-blue','mix-red'])
  expect(parseFloat(parts[0]!.style.width),'the blue part is drawn, two thirds of his bar').toBeCloseTo(200/3,6)
  expect(parseFloat(parts[1]!.style.width),'the red part is drawn, one third of his bar').toBeCloseTo(100/3,6)
  expect(row.querySelector('.mix-count-blue')?.textContent,'his blue count is shown').toBe('2')
  expect(row.querySelector('.mix-count-red')?.textContent,'his red count is shown').toBe('1')
  /* the numbers beside the bar, in their order: blue's count, red's count, his total */
  expect([...row.querySelectorAll('.mix-numbers > span')].map(n=>[n.className,n.textContent]),'each count shown beside its own colour, then his total').toEqual([['mix-count-blue','2'],['mix-count-red','1'],['v','3']])
})
it('D521 D524 — with tracking Off a flyer with answered blue and red sorties keeps a plain bar: no coloured parts, no blue/red counts',()=>{
  const id=flyers(1)[0]!
  schedWrite(SCHED_TYPES.mutate,()=>{const w=DAYS[0].waves[0]!;w.formations.push({...structuredClone(w.formations[0]!),rid:undefined,msn:'RED'})})
  setMissionTracking(false)
  const row=loadRows(html()).find(r=>r.querySelector('.nm')?.textContent===PEOPLE[id]!.cs)!
  expect(row.querySelector('.fill'),'his bar is the plain fill').not.toBeNull()
  expect(row.querySelectorAll('.mix-segments,.mix-blue,.mix-red,.mix-standby,.mix-count-blue,.mix-count-red'),'no coloured part and no blue/red count with tracking Off').toHaveLength(0)
})
it('D523 D526 D530 — once his only unanswered role is chosen, his bar splits at once: blue and red drawn and counted, nothing left unresolved',async()=>{
  const id=flyers(1)[0]!
  /* formation 0: ACM with a DS cue (asks); formation 1: a plain ACM (blue, automatic) */
  schedWrite(SCHED_TYPES.mutate,()=>{const w=DAYS[0].waves[0]!;w.formations.push(structuredClone(w.formations[0]!));w.formations[1]!.rid=undefined;w.formations[0]!.aircraft[0]!.rmks='DS FOR VL'})
  const row=()=>[...html().querySelectorAll('.mission-mix-row')].find(r=>r.querySelector('.nm')?.textContent===PEOPLE[id]!.cs)!
  expect(row().querySelector('.mix-segments'),'unanswered: no split yet').toBeNull()
  setMissionRole(roleTarget(0,DAYS[0].waves[0]!.formations[0]!.rid!)!,'red')
  expect(row().querySelector('.mix-segments'),'answered: his bar splits').not.toBeNull()
  expect(row().querySelector('.mix-count-blue')?.textContent,'answered: blue count 1 (the plain ACM)').toBe('1')
  expect(row().querySelector('.mix-count-red')?.textContent,'answered: red count 1 (the formation answered Red)').toBe('1')
  /* the engine's figures behind the bar (computeInsights is loaded already through insights-html; no import line added) */
  const { computeInsights } = await import('../engine/insights')
  expect(computeInsights().flyers.find((f:any)=>f.id===id)?.roleMix,'the engine counts the answer at once, nothing unresolved').toEqual({blue:1,red:1,unresolved:0,standby:0})
})
it('D513 — with 13 flying the control under the list reads exactly "Show all 13 ↓"',()=>{
  flyers(13);setInsightsAll(false)
  expect(html().querySelector('[data-insights-all]')?.textContent,'the Show all word, with the number of flyers').toBe('Show all 13 ↓')
})
it('D513 — the flying list is ordered most sorties first, a tie by callsign',()=>{
  const five=flyers(5)
  /* A tie of THREE (third read, both readers: with a tied pair, any tie-break that happened to reverse it — id
     descending, last written first — passed). The case's own callsigns (Astra 9, Opus F12 — no demo name leaned on; the
     afterEach puts the roster back). The three tied are chosen by their hidden ids, ascending, and named Echo, Bravo,
     Charlie in that id order; their first sorties are written in that same order. So callsign order (Bravo, Charlie,
     Echo) is neither id order up (Echo, Bravo, Charlie) nor down (Charlie, Bravo, Echo), nor the order written, nor
     its reverse — only a tie broken by callsign gives it. Zulu flies 3, each of the three 2, Yankee 1. */
  const [echo,bravo,charlie]=five.slice(0,3).sort((a,b)=>String(a).localeCompare(String(b))) as [string,string,string]
  const [zulu,yankee]=five.filter(id=>![echo,bravo,charlie].includes(id)) as [string,string]
  expect(String(echo).localeCompare(String(bravo))<0&&String(bravo).localeCompare(String(charlie))<0,"guard: the three tied men's ids run strictly up — Echo's, Bravo's, Charlie's").toBe(true)
  for(const [id,cs] of [[zulu,'Zulu'],[yankee,'Yankee'],[echo,'Echo'],[bravo,'Bravo'],[charlie,'Charlie']] as const) PEOPLE[id]!.cs=cs
  expect([echo,bravo,charlie,zulu,yankee].map(id=>PEOPLE[id]!.cs),'guard: the callsigns were set as intended').toEqual(['Echo','Bravo','Charlie','Zulu','Yankee'])
  /* every sortie written here, in order: first appearances Echo, Bravo, Charlie, then Zulu, Yankee */
  const one=(p:string,i:number)=>({cs:'VIPER '+i,msn:'ACM',to:'0900',ld:'1000',aircraft:[{p,w:'',rmks:'',opts:[],area:''}]})
  schedWrite(SCHED_TYPES.mutate,()=>{DAYS[0].waves=[{label:'1',formations:[echo,bravo,charlie,zulu,yankee,echo,bravo,charlie,zulu,zulu].map(one)}] as any})
  const rows=loadRows(html())
  expect(rows.map(r=>r.querySelector('.v')?.textContent),'most sorties first').toEqual(['3','2','2','2','1'])
  expect(rows.map(r=>r.querySelector('.nm')?.textContent),'the tie at 2 ordered by callsign, Bravo, Charlie, Echo').toEqual(['Zulu','Bravo','Charlie','Echo','Yankee'])
})
it('D513 — a rostered man with no sortie is not in the flying list',()=>{
  /* the case's own callsigns (Astra 9, Opus F12): three who fly, and a fourth man on the roster who flies nothing */
  const ids=Object.keys(PEOPLE).filter(id=>!PEOPLE[id]!.special).slice(0,4)
  flyers(3)
  for(const [id,cs] of [[ids[0]!,'Charlie'],[ids[1]!,'Alpha'],[ids[2]!,'Bravo'],[ids[3]!,'Delta']] as const) PEOPLE[id]!.cs=cs
  const names=loadRows(html()).map(r=>r.querySelector('.nm')?.textContent)
  expect(names,'only the three who fly are listed; Delta, rostered with no sortie, is not').toEqual(['Alpha','Bravo','Charlie'])
})
it('D513 — with tracking Off the flying list still shows the first twelve and the Show all control',()=>{
  setMissionTracking(false);flyers(13);setInsightsAll(false)
  const el=html()
  expect(loadRows(el),'twelve plain bars at first').toHaveLength(12)
  expect(el.querySelectorAll('[data-insights-all]'),'the Show all control is there').toHaveLength(1)
})
it('D517 — a Red answer counts every aircraft of the formation red, front and back seats, though the cue is in one aircraft only',async()=>{
  const [p1,w1,p2,w2]=flyers(4) as [string,string,string,string]
  /* one ACM of two aircraft, both seats crewed; the DS cue sits in aircraft 1's remarks only */
  schedWrite(SCHED_TYPES.mutate,()=>{const w=DAYS[0].waves[0]!;const f=w.formations[0]!;f.aircraft=[{p:p1,w:w1,rmks:'DS FOR VL',opts:[],area:''},{p:p2,w:w2,rmks:'',opts:[],area:''}] as any;w.formations.length=1})
  setMissionRole(roleTarget(0,DAYS[0].waves[0]!.formations[0]!.rid!)!,'red')
  const { computeInsights } = await import('../engine/insights')
  const mix=(id:string)=>computeInsights().flyers.find((f:any)=>f.id===id)?.roleMix
  expect(mix(p1),'aircraft 1 (the cued one), front seat: red').toEqual({blue:0,red:1,unresolved:0,standby:0})
  expect(mix(w1),'aircraft 1, back seat: red').toEqual({blue:0,red:1,unresolved:0,standby:0})
  expect(mix(p2),'aircraft 2 (no cue), front seat: red').toEqual({blue:0,red:1,unresolved:0,standby:0})
  expect(mix(w2),'aircraft 2 (no cue), back seat: red').toEqual({blue:0,red:1,unresolved:0,standby:0})
})
it('D523 — one unanswered role among answered blue and red ones: no split for him, his ordinary total bar',()=>{
  const id=flyers(1)[0]!
  /* three formations for the one man: a plain ACM (blue, automatic), an exact RED (red, automatic) and an ACM that will
     carry a DS cue in its remarks (asks, unanswered) */
  schedWrite(SCHED_TYPES.mutate,()=>{const w=DAYS[0].waves[0]!;const f0=w.formations[0]!;w.formations.push({...structuredClone(f0),rid:undefined,msn:'RED'},{...structuredClone(f0),rid:undefined})})
  const row=()=>loadRows(html()).find(r=>r.querySelector('.nm')?.textContent===PEOPLE[id]!.cs)!
  expect(row().querySelector('.mix-segments'),'set-up: with all three answered (none unanswered) his bar splits').not.toBeNull()
  schedWrite(SCHED_TYPES.mutate,()=>{DAYS[0].waves[0]!.formations[2]!.aircraft[0]!.rmks='DS FOR VL'})
  expect(row().querySelector('.v')?.textContent,'set-up: his total is still his three sorties').toBe('3')
  expect(row().querySelector('.mix-segments'),'one unanswered among answered blue and red: no split').toBeNull()
  expect(row().querySelector('.fill'),'one unanswered among answered blue and red: his ordinary total bar').not.toBeNull()
})
