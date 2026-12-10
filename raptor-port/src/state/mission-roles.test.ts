/* MIX1 MIX7 MIX8 MIX9 MIX10 MIX11 MIX13 MIX14 — applicable behavioural watches; see Insights build register. */
// @vitest-environment jsdom
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { addDayTpl, dayTplReset, dayTplSave, dayTplLoad, DAYTPL_CFG } from '../engine/daytpl'
import { pickDayTpl, askCx, cxCommit } from '../ui/board'
import { DAYS } from '../engine/data'
import { SCHED, setSign, dayApproved, dayCurVer } from '../engine/publish'
import { computeInsights } from '../engine/insights'
import { HOOKS } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import * as idMint from '../engine/newid'
import { CURWEEK } from '../engine/waves'
import { dayIso } from '../engine/verid'
import { missionContext, encodeRoleId } from '../engine/mission-role'
import { insightsLoad, setMissionTracking, missionTracking } from '../engine/insights-config'
import { store, storeBackend } from '../engine/hooks'
import { initStore, writeText, loadWeek } from './store'
import { ELOG } from '../engine/editlog'
import { schedBaselineClean, resyncSchedBaseline, schedWrite, SCHED_TYPES, commitSetDayApproved, commitPublishALDay, commitUnpublish } from './sched-commit'
import { setSession } from './auth'
import { setPage, setDayPreview, DPREV } from './view'
import { roleStore, roleTarget, setMissionRole, hydrateRoles, readRole, roleReader, sameQuestion } from './mission-roles'
import { commandStream, commit, isOk, authorize, deriveActor } from '../command'
import { setMe, DEFAULT_ME } from './auth'
import { commitAs } from '../command/commit'
import { installGlobalUndo } from './undo-wire'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
const before = JSON.stringify(DAYS)
beforeEach(() => {
  const mem:Record<string,string>={}
  storeBackend.impl={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v},keys:()=>Object.keys(mem)}
  DAYS.splice(0, DAYS.length, ...JSON.parse(before))
  DAYS.forEach(d=>{d.waves=[]})
  DAYS[0].waves = [{ label:'1',night:false,intimes:[],formations:[{rid:'role-test',cs:'VIPER',msn:'ACM',to:'09:00',ld:'10:00',br:'08:00',area:'',aircraft:[{p:'bane',w:'',area:'',opts:[],rmks:'DS for EAGLE'}]}]}] as any
  Object.assign(SCHED,{pending:{},changes:{},added:{},als:[],al:0,dayOK:{},sign:{},orig:{},cur:{},retired:{},signBind:{},drafts:{},curDraft:{},correcting:{}})
  setSession({user:'ad',role:'admin'}); setPage('editsched'); DPREV.clear()
  initStore(); hydrateRoles([]); store.set('insights',{trackBlueRedSorties:true}); insightsLoad()
  schedBaselineClean(); _resetTimeline(); installGlobalUndo()
})
afterEach(() => {_resetTimeline(); DAYS.splice(0,DAYS.length,...JSON.parse(before)); hydrateRoles([]);storeBackend.impl=null;insightsLoad()})
it('real answer intent writes one annotation, keeps the programme byte-for-byte, and round-trips live Undo', () => {
  const target=roleTarget(0,'role-test')!; const day=JSON.stringify(DAYS), book=JSON.stringify(SCHED)
  const seq=commandStream().length
  expect(isOk(setMissionRole(target,'red'))).toBe(true)
  const env=commandStream().slice(seq).find(e=>e.type==='insights.role.set')!
  expect(env.scope).toEqual({module:'insights',weekId:CURWEEK})
  expect(env.changes.map(c=>c.collection)).toEqual(['insights.role'])
  expect(readRole(target.id)?.side).toBe('red')
  expect(JSON.stringify(DAYS)).toBe(day); expect(JSON.stringify(SCHED)).toBe(book)
  expect(globalUndo().ok).toBe(true); expect(readRole(target.id)).toBeUndefined()
  expect(globalRedo().ok).toBe(true); expect(readRole(target.id)?.side).toBe('red')
  expect(JSON.stringify(DAYS)).toBe(day); expect(JSON.stringify(SCHED)).toBe(book)
})
it('same side makes no envelope; stale context and a forged member intent refuse without touching the answer', () => {
  const t=roleTarget(0,'role-test')!; expect(isOk(setMissionRole(t,'blue'))).toBe(true)
  const n=commandStream().length; expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'blue'))).toBe(true)
  expect(commandStream().length).toBe(n)
  DAYS[0].waves[0].formations[0].msn='DS-2'
  expect(isOk(setMissionRole(t,'red'))).toBe(false)
  setSession({user:'bane',role:'main',pid:'bane'})
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red'))).toBe(false)
  expect(readRole(t.id)?.side).toBe('blue')
})
it('tracking defaults Off on absent/malformed records and toggles through real settings Undo', () => {
  store.set('insights',null); insightsLoad(); expect(missionTracking()).toBe(false)
  store.set('insights',{trackBlueRedSorties:'yes'}); insightsLoad(); expect(missionTracking()).toBe(false)
  setMissionTracking(true); expect(missionTracking()).toBe(true)
  globalUndo(); expect(missionTracking()).toBe(false)
  globalRedo(); expect(missionTracking()).toBe(true)
})
it('resetting hydration clears old in-memory answers; read/write clone; a failing multi-store transaction rolls back', () => {
  const t=roleTarget(0,'role-test')!; setMissionRole(t,'red')
  const v=readRole(t.id)!; v.side='blue'; expect(readRole(t.id)?.side).toBe('red')
  const indexed=roleReader()(t.weekKey,t.dayISO,t.formationRid,t.context) as any
  indexed.side='blue';expect(readRole(t.id)?.side).toBe('red')
  let ran=false
  expect(isOk(commit({type:'people.edit',scope:{module:'insights',weekId:CURWEEK},apply(txn){ran=true;txn.enlist(roleStore); roleStore.write!([{collection:'insights.role',id:t.id,value:{...v,side:'blue'}}]); throw new Error('rollback probe')}}))).toBe(false)
  expect(ran).toBe(true)
  expect(readRole(t.id)?.side).toBe('red')
  hydrateRoles([]); expect(readRole(t.id)).toBeUndefined()
})
const signAll=()=>{for(const [role,person] of [['cur','ignite'],['sked','bane'],['plan','stiff'],['appr','pump']]) schedWrite(SCHED_TYPES.sign,()=>{setSign(0,role!,person!);HOOKS.histPush()})}
const crewMix=()=>computeInsights().flyers.find((f:any)=>f.id==='bane')!.roleMix
it('published A and pending B have independent immediate answers, preserved through AL and withdrawal',()=>{
  signAll();expect(isOk(commitSetDayApproved(0,true))).toBe(true);expect(dayApproved(0)).toBe(true)
  const ver=dayCurVer(0)!, issued=JSON.stringify(SCHED.orig)
  writeText('fr:0.0.0.0','DS FROM VIPER')
  const b=roleTarget(0,'role-test')!;expect(isOk(setMissionRole(b,'blue'))).toBe(true)
  expect(crewMix().unresolved).toBeGreaterThan(0)
  setDayPreview(0,ver)
  const a=roleTarget(0,'role-test')!;expect(a.id).not.toBe(b.id)
  const book=JSON.stringify(SCHED),day=JSON.stringify(DAYS)
  expect(isOk(setMissionRole(a,'red'))).toBe(true)
  expect(JSON.stringify(SCHED)).toBe(book);expect(JSON.stringify(DAYS)).toBe(day);expect(JSON.stringify(SCHED.orig)).toBe(issued)
  expect(crewMix().red).toBeGreaterThan(0);expect(crewMix().blue).toBe(0)
  setDayPreview(0,null);const rows=roleStore.signature!()
  signAll();commitPublishALDay(0);expect(dayCurVer(0)).not.toBe(ver)
  expect(crewMix().blue).toBeGreaterThan(0);expect(roleStore.signature!()).toBe(rows)
  commitUnpublish(0);expect(crewMix().red).toBeGreaterThan(0);expect(roleStore.signature!()).toBe(rows)
})
it('answer/text Undo and Redo select retained contexts without changing text on an answer restore',()=>{
  const a=roleTarget(0,'role-test')!;setMissionRole(a,'red')
  writeText('fr:0.0.0.0','DS FROM VIPER');const b=roleTarget(0,'role-test')!;setMissionRole(b,'blue')
  expect(globalUndo().ok).toBe(true);expect(readRole(b.id)).toBeUndefined();expect(DAYS[0].waves[0].formations[0].aircraft[0].rmks).toBe('DS FROM VIPER')
  expect(globalUndo().ok).toBe(true);expect(roleTarget(0,'role-test')!.id).toBe(a.id);expect(readRole(a.id)?.side).toBe('red')
  expect(globalRedo().ok).toBe(true);expect(roleTarget(0,'role-test')!.id).toBe(b.id);expect(readRole(b.id)).toBeUndefined()
  expect(globalRedo().ok).toBe(true);expect(readRole(b.id)?.side).toBe('blue')
})
it('a same-label withdrawn/reissued Original rejects the old question token',()=>{
  signAll();commitSetDayApproved(0,true);const ver=dayCurVer(0)!
  setDayPreview(0,ver);const old=roleTarget(0,'role-test')!;setDayPreview(0,null)
  commitUnpublish(0);signAll();commitSetDayApproved(0,true);expect(dayCurVer(0)).toBe(ver)
  setDayPreview(0,ver);expect(roleTarget(0,'role-test')!.origin).not.toBe(old.origin)
  expect(isOk(setMissionRole(old,'red'))).toBe(false)
})
it('an otherwise allowed member command cannot smuggle an annotation write',()=>{
  const t=roleTarget(0,'role-test')!;setMissionRole(t,'red');const v=readRole(t.id)!
  setSession({user:'bane',role:'main',pid:'bane'});let ran=false
  const result=commit({type:'people.edit',scope:{module:'people'},meta:{owner:'bane'},apply(txn){ran=true;txn.enlist(roleStore);roleStore.write!([{collection:'insights.role',id:t.id,value:{...v,side:'blue'}}])}})
  expect(ran).toBe(true);expect(isOk(result)).toBe(false);expect(readRole(t.id)?.side).toBe('red')
})
it('role identities are week/date/context records, outside ordinary settings capture', () => {
  const f=DAYS[0].waves[0].formations[0]
  const id=encodeRoleId({weekKey:CURWEEK,dayISO:dayIso(CURWEEK,0),formationRid:f.rid!,context:missionContext(f)})
  expect(roleTarget(0,'role-test')!.id).toBe(id)
  setMissionRole(roleTarget(0,'role-test')!,'blue')
  expect(roleStore.records().get('insights.role/'+id)?.value).toEqual(readRole(id))
  expect(()=>store.set('missionrole:'+id,readRole(id))).toThrow()
})
it('the actual day-template route copies validated seeds to fresh blank-crew rows and one Undo restores both',()=>{
  dayTplReset();const source=roleTarget(0,'role-test')!;setMissionRole(source,'red')
  const t=addDayTpl(0)!;dayTplSave();dayTplLoad()
  expect(DAYTPL_CFG[0]!.missionRoleSeeds?.seeds[0]?.side).toBe('red')
  expect(JSON.stringify(t.d)).not.toContain('role-test')
  const destination=JSON.stringify(DAYS[1]),n=commandStream().length
  expect(pickDayTpl(1,t.id)).toBe('applied')
  const f=DAYS[1].waves[0]!.formations[0]!,target=roleTarget(1,f.rid!)!
  expect(f.rid).not.toBe(source.formationRid);expect(f.aircraft[0]!.p).toBe('');expect(readRole(target.id)?.side).toBe('red')
  expect(readRole(source.id)?.side).toBe('red')
  const changes=commandStream().slice(n).flatMap(e=>e.changes)
  expect(changes.some(c=>c.collection==='days')).toBe(true);expect(changes.some(c=>c.collection==='insights.role')).toBe(true)
  expect(globalUndo().ok).toBe(true);expect(JSON.stringify(DAYS[1])).toBe(destination);expect(readRole(target.id)).toBeUndefined();expect(readRole(source.id)?.side).toBe('red')
  expect(globalRedo().ok).toBe(true);expect(readRole(target.id)?.side).toBe('red')
  dayTplReset()
})
it('a late seed-copy failure rolls the template day and first answer back, then a valid application still works',()=>{
  dayTplReset();const f=DAYS[0].waves[0]!.formations[0]!
  DAYS[0].waves[0]!.formations.push({...JSON.parse(JSON.stringify(f)),rid:'role-second',cs:'EAGLE'})
  DAYS[0].waves[0]!.formations[1]!.aircraft[0]!.rid='role-second-aircraft'
  resyncSchedBaseline();setMissionRole(roleTarget(0,'role-test')!,'red');setMissionRole(roleTarget(0,'role-second')!,'blue')
  const t=addDayTpl(0)!,day=JSON.stringify(DAYS),book=JSON.stringify(SCHED),roles=roleStore.signature!(),n=commandStream().length
  const original=roleStore.write!
  const spy=vi.spyOn(roleStore,'write').mockImplementation((entries,opts)=>{original([entries[0]!],opts);throw new Error('late second-seed refusal')})
  try {expect(pickDayTpl(1,t.id)).toBe('noop')}finally{spy.mockRestore()}
  expect(JSON.stringify(DAYS)).toBe(day);expect(JSON.stringify(SCHED)).toBe(book);expect(roleStore.signature!()).toBe(roles);expect(commandStream().length).toBe(n)
  expect(pickDayTpl(1,t.id)).toBe('applied');expect(DAYS[1].waves[0]!.formations).toHaveLength(2)
  dayTplReset()
})
it('D525/D530 answer/correction history names actor, date and sides, while no-op/refusal creates no role line',()=>{
  const t=roleTarget(0,'role-test')!,n=ELOG.rows.length
  setMissionRole(t,'blue');setMissionRole(roleTarget(0,'role-test')!,'red')
  const lines=ELOG.rows.slice(n).filter((r:any)=>r.fld==='mission-role')
  expect(lines).toHaveLength(2);expect(lines.map((r:any)=>[r.from,r.to])).toEqual([['Unresolved','Blue'],['Blue','Red']])
  expect(lines.every((r:any)=>r.who&&r.date===t.dayISO&&r.lbl.includes('VIPER'))).toBe(true)
  const after=ELOG.rows.length;setMissionRole(roleTarget(0,'role-test')!,'red');setMissionRole(t,'red')
  expect(ELOG.rows.length).toBe(after);globalUndo();expect(ELOG.rows.at(-1)?.lbl).toContain('Undo')
})
it('MIX11 fresh template identity collision refuses atomically through the actual apply route',()=>{
  dayTplReset();setMissionRole(roleTarget(0,'role-test')!,'red');const tpl=addDayTpl(0)!,days=JSON.stringify(DAYS),roles=roleStore.signature!(),n=commandStream().length
  const mint=vi.spyOn(idMint,'newId').mockReturnValue('role-test')
  try{expect(pickDayTpl(1,tpl.id)).toBe('noop')}finally{mint.mockRestore()}
  expect(JSON.stringify(DAYS)).toBe(days);expect(roleStore.signature!()).toBe(roles);expect(commandStream().length).toBe(n)
  expect(pickDayTpl(1,tpl.id)).toBe('applied');dayTplReset()
})
it.each(['missing','future','changed'])('MIX11 template %s seed remains valid unanswered data through library reload and apply',kind=>{
  dayTplReset();const source=roleTarget(0,'role-test')!;setMissionRole(source,'red');const tpl=addDayTpl(0)!
  if(kind==='missing')delete tpl.missionRoleSeeds
  else if(kind==='future')(tpl.missionRoleSeeds as any).format=2
  else tpl.missionRoleSeeds!.seeds[0]!.context='[1,"ACM",["DS FROM RU"]]'
  dayTplSave();dayTplLoad();expect(pickDayTpl(1,tpl.id)).toBe('applied');const target=roleTarget(1,DAYS[1].waves[0]!.formations[0]!.rid!)!
  expect(readRole(target.id)).toBeUndefined();expect(readRole(source.id)?.side).toBe('red');dayTplReset()
})
/* the guest (gone with the guest view, D2239) stood here as a reader without access: a person waiting takes his place */
it('D524/D530 the actual command refuses a person waiting, pending, member and tracking-Off writes',()=>{
  const t=roleTarget(0,'role-test')!,rows=roleStore.signature!()
  for(const [user,role] of [['viewer','main'],['principal:w@mail','pending'],['viewer','pending'],['viewer','off']]){setSession({user,role});const n=commandStream().length;expect(isOk(setMissionRole(t,'red'))).toBe(false);expect(commandStream().length).toBe(n)}
  setSession({user:'ad',role:'admin'});setMissionTracking(false);const n=commandStream().length
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red'))).toBe(false);expect(commandStream().length).toBe(n);expect(roleStore.signature!()).toBe(rows)
})
it('D529/D530 off-week global Undo and Redo land on the answer week and preserve programme rows',()=>{
  const week=CURWEEK,t=roleTarget(0,'role-test')!;setMissionRole(t,'red');loadWeek('20/07/2026')
  expect(CURWEEK).not.toBe(week);expect(globalUndo()).toMatchObject({ok:true});expect(CURWEEK).toBe(week);expect(readRole(t.id)).toBeUndefined()
  const day=JSON.stringify(DAYS),book=JSON.stringify(SCHED);expect(globalRedo()).toMatchObject({ok:true});expect(readRole(t.id)?.side).toBe('red');expect(JSON.stringify(DAYS)).toBe(day);expect(JSON.stringify(SCHED)).toBe(book)
})
it('MIX14 same-key competing actor blocks the old answer and own Undo, while a different context does not',()=>{
  const old=roleTarget(0,'role-test')!;setMissionRole(old,'red');const stale=roleTarget(0,'role-test')!,v=readRole(old.id)!
  const external=(id:string,value:any)=>commitAs({type:'insights.role.set',scope:{module:'insights',weekId:CURWEEK},apply(txn){txn.enlist(roleStore);roleStore.write!([{collection:'insights.role',id,value}])}},{actor:{id:'other-admin',role:'admin',personId:'stiff',session:{}},origin:'remote'})
  expect(isOk(external(old.id,{...v,side:'blue'}))).toBe(true);const n=commandStream().length,history=ELOG.rows.length
  const refused=setMissionRole(stale,'red');expect(isOk(refused)).toBe(false);expect(JSON.stringify(refused)).toContain(PEOPLE.stiff!.cs);expect(commandStream().length).toBe(n);expect(ELOG.rows.length).toBe(history)
  const undo=globalUndo();expect(undo).toMatchObject({ok:false});expect(JSON.stringify(undo)).toContain(PEOPLE.stiff!.cs)
  _resetTimeline();installGlobalUndo();setMissionRole(roleTarget(0,'role-test')!,'red')
  const otherContext='[1,"ACM",["DS FROM RU"]]',otherId=encodeRoleId({...old,context:otherContext});expect(isOk(external(otherId,{...v,context:otherContext,side:'red'}))).toBe(true)
  expect(globalUndo()).toMatchObject({ok:true});expect(readRole(old.id)?.side).toBe('blue');expect(readRole(otherId)?.side).toBe('red')
})
it('MIX3 MIX4 MIX5 unrelated own text/crew/stores/reorder and cancellation keep the applicable answer with no answer-history write',()=>{
  const t=roleTarget(0,'role-test')!;setMissionRole(t,'red');const annotations=roleStore.signature!(),roleLines=()=>JSON.stringify(ELOG.rows.filter((r:any)=>r.fld==='mission-role')),history=roleLines()
  writeText('ff:0.0.0.to','09:15');writeText('fa:0.0.0.0','AREA 1')
  schedWrite(SCHED_TYPES.mutate,()=>{const f=DAYS[0].waves[0]!.formations[0]!;f.aircraft[0]!.p='stiff';f.aircraft[0]!.w='bane';f.aircraft[0]!.opts=['AAM'];f.aircraft[0]!.flag=true;f.aircraft.push({...f.aircraft[0]!,rid:undefined});f.aircraft.reverse()})
  expect(roleTarget(0,'role-test')!.id).toBe(t.id);expect(roleStore.signature!()).toBe(annotations);expect(roleLines()).toBe(history)
  const aircraft=DAYS[0].waves[0]!.formations[0]!.aircraft[0]!
  askCx(aircraft,'cx:0.0.0.0','VIPER');cxCommit(true,'weather');expect(aircraft.cx).toBe(true);expect(roleStore.signature!()).toBe(annotations)
  askCx(aircraft,'cx:0.0.0.0','VIPER');cxCommit(false,'');expect(aircraft.cx).toBeFalsy();expect(roleTarget(0,'role-test')!.id).toBe(t.id);expect(readRole(t.id)?.side).toBe('red');expect(roleLines()).toBe(history)
})
/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */
it('D527 — correcting a chosen answer never rewrites the remarks or mission words',()=>{
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'blue')),'Blue chosen first').toBe(true)
  const day=JSON.stringify(DAYS)
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red')),'the correction to Red').toBe(true)
  expect(readRole(roleTarget(0,'role-test')!.id)?.side,'the correction landed').toBe('red')
  expect(JSON.stringify(DAYS),'the correction leaves the remarks and mission words byte-for-byte').toBe(day)
})
it('D530 — an answer counts in Insights at once on a day not yet published: his one sortie moves from waiting to red, nothing else done',()=>{
  expect(dayApproved(0),'set-up: the day is not published').toBe(false)
  expect(crewMix(),'set-up: his one sortie waits for an answer').toEqual({blue:0,red:0,unresolved:1,standby:0})
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red'))).toBe(true)
  expect(crewMix(),'the answer counts at once: exactly one red sortie, none waiting').toEqual({blue:0,red:1,unresolved:0,standby:0})
})
it('D530 — an answer on a published day leaves nothing waiting to go out on the day, and its four sign-offs exactly as they were',async()=>{
  const {signOf,dayShownPendCount}=await import('../engine/publish')
  signAll();expect(isOk(commitSetDayApproved(0,true))).toBe(true)
  /* the four sign it again after it goes out — the sign-offs a change to the day would clear */
  signAll();const signs=JSON.stringify(signOf(0))
  expect(Object.values(signOf(0)).filter(Boolean),'set-up: four sign-offs on the published day').toHaveLength(4)
  expect(dayShownPendCount(0),'set-up: nothing waiting on the published day').toBe(0)
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red'))).toBe(true)
  expect(crewMix().red,'set-up: the answer counted').toBe(1)
  expect(dayShownPendCount(0),'the answer needs no amendment: nothing is waiting to go out on the day').toBe(0)
  expect(JSON.stringify(signOf(0)),'the day’s four sign-offs are exactly as they were').toBe(signs)
})
it('D530 — a Mission wording change on a published day does not move Insights until its amendment goes out, even once the new wording is answered',()=>{
  signAll();expect(isOk(commitSetDayApproved(0,true))).toBe(true)
  const ver=dayCurVer(0)!
  setDayPreview(0,ver);expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red'))).toBe(true);setDayPreview(0,null)
  const before=crewMix()
  expect(before,'set-up: the published day counts red').toEqual({blue:0,red:1,unresolved:0,standby:0})
  writeText('ff:0.0.0.msn','DS-2')
  expect(DAYS[0].waves[0]!.formations[0]!.msn,'set-up: the working copy’s Mission changed').toBe('DS-2')
  const b=roleTarget(0,'role-test')!;expect(isOk(setMissionRole(b,'blue'))).toBe(true)
  expect(crewMix(),'the Mission change waits for its amendment: Insights still counts the published day').toEqual(before)
})
/* The rescue round (chat A279, 5 Dec 26 — Astra 1, Opus 2): the full rows of D526, D527, D530 and D535, claim by claim */
const rmks=()=>DAYS[0].waves[0]!.formations[0]!.aircraft[0]!.rmks
it('D526 D530 — a later blue/red answer is its own Undo step: one Undo takes the answer back and leaves the saved Remarks wording as it was',()=>{
  writeText('fr:0.0.0.0','DS FROM VIPER')
  expect(rmks(),'set-up: the new wording is saved').toBe('DS FROM VIPER')
  const t=roleTarget(0,'role-test')!
  expect(readRole(t.id),'set-up: the new wording is unanswered').toBeUndefined()
  expect(isOk(setMissionRole(t,'blue')),'set-up: Blue answered later').toBe(true)
  expect(globalUndo().ok,'set-up: one Undo').toBe(true)
  expect(readRole(t.id),'the one Undo takes back the answer').toBeUndefined()
  expect(rmks(),'the earlier saved wording stays as it was').toBe('DS FROM VIPER')
})
it('D526 — a day template that creates a line with DS wording and no blue/red answer is applied and saved: creating it needs no answer first',()=>{
  dayTplReset()
  try {
    const source=roleTarget(0,'role-test')!
    expect(readRole(source.id),'set-up: the source line is unanswered').toBeUndefined()
    const tpl=addDayTpl(0)!
    expect(pickDayTpl(1,tpl.id),'the new line is created with no answer: the template applies').toBe('applied')
    const f=DAYS[1].waves[0]?.formations[0]
    expect(f?.aircraft[0]?.rmks,'the new line carries the DS wording').toBe('DS for EAGLE')
    const t=roleTarget(1,f!.rid!)
    expect(!!t&&readRole(t.id)===undefined,'the new line is saved unanswered').toBe(true)
  } finally { dayTplReset() }
})
it('D526 — nothing blocks publishing a day while a blue/red role on it is unanswered',()=>{
  const t=roleTarget(0,'role-test')!
  expect(!!t&&readRole(t.id)===undefined,'set-up: the day carries an unanswered role').toBe(true)
  signAll()
  expect(isOk(commitSetDayApproved(0,true)),'the publish is not refused').toBe(true)
  expect(dayApproved(0),'the day is published with its role unanswered').toBe(true)
})
it('D527 — a member, who may not edit the schedule, can neither answer a blue/red role nor correct one already chosen',()=>{
  setSession({user:'bane',role:'main',pid:'bane'})
  /* three independent locks refuse a member; the end-to-end refusals below see only that all of them hold. Two are
     held alone here: the question's own check (what the screen's button relies on — no question, no button) and the
     permission table. The third, the commit gate's ownership check (perms.ts ownershipViolation), is not asserted alone. */
  expect(sameQuestion(roleTarget(0,'role-test')!),'the question’s own check gives a member no question').toBeNull()
  expect(authorize('insights.role.set',deriveActor()),'the permission table refuses a member the mission-role write').toBe(false)
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red')),'a member’s answer is refused').toBe(false)
  expect(readRole(roleTarget(0,'role-test')!.id),'a member’s answer leaves the role unanswered').toBeUndefined()
  setSession({user:'ad',role:'admin'})
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'blue')),'set-up: an admin answers Blue').toBe(true)
  setSession({user:'bane',role:'main',pid:'bane'})
  expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red')),'a member’s correction is refused').toBe(false)
  expect(readRole(roleTarget(0,'role-test')!.id)?.side,'a member’s correction leaves the admin’s Blue').toBe('blue')
})
it('D530 — a blue/red answer shows in the change history with who made it',()=>{
  /* signed in as a named admin who does NOT fly on the line: the default person (bane) is also the line's only pilot, so a
     history line naming the line's pilot could not be told from one naming the person who answered */
  setSession({user:'stiff',role:'admin',pid:'stiff'}); setMe('stiff')
  try {
    const n=ELOG.rows.length,who=HOOKS.whoami()
    expect(who,'set-up: the signed-in admin is the named person who answers').toBe(PEOPLE.stiff!.cs)
    expect(who,'set-up: the person answering is not on the line').not.toBe(PEOPLE.bane!.cs)
    expect(isOk(setMissionRole(roleTarget(0,'role-test')!,'red')),'set-up: Red answered').toBe(true)
    const lines=ELOG.rows.slice(n).filter((r:any)=>r.fld==='mission-role')
    expect(lines.map((r:any)=>[r.from,r.to]),'the answer is in the change history').toEqual([['Unresolved','Red']])
    expect(lines[0]?.who,'the history line names who made the answer').toBe(who)
  } finally { setMe(DEFAULT_ME) }
})
it('D535 — an answer pressed for a formation that has since gone is refused, and nothing is saved',()=>{
  const t=roleTarget(0,'role-test')!
  schedWrite(SCHED_TYPES.mutate,()=>{DAYS[0].waves[0]!.formations.splice(0,1)})
  expect(DAYS[0].waves[0]!.formations.some((f:any)=>f.rid==='role-test'),'set-up: the formation is gone').toBe(false)
  expect(isOk(setMissionRole(t,'red')),'not the same formation any more: the answer is refused').toBe(false)
  expect(readRole(t.id),'nothing is saved for the formation that went').toBeUndefined()
})
it('D535 — an answer pressed after the formation’s wording changed is refused, and neither wording gets it',()=>{
  const t=roleTarget(0,'role-test')!
  /* the screen renews an open question through sameQuestion (reconcileAsking); the wording's own check must end it there
     too, or a renewed question would carry fresh revisions past the refusal below */
  expect(sameQuestion(t),'set-up: the question is open before the wording changes').not.toBeNull()
  writeText('fr:0.0.0.0','DS FROM VIPER')
  const now=roleTarget(0,'role-test')!
  expect(now.id,'set-up: the wording changed').not.toBe(t.id)
  expect(sameQuestion(t),'changed wording ends the original question').toBeNull()
  expect(isOk(setMissionRole(t,'red')),'not the same wording: the answer is refused').toBe(false)
  expect(readRole(t.id),'the old wording gets no answer').toBeUndefined()
  expect(readRole(now.id),'the new wording gets no answer').toBeUndefined()
})
it('D535 — an answer pressed after he moved to another page and back is refused',()=>{
  const t=roleTarget(0,'role-test')!
  setPage('logic');setPage('editsched')
  expect(isOk(setMissionRole(t,'red')),'not the same view: the answer is refused').toBe(false)
  expect(readRole(t.id),'nothing is saved').toBeUndefined()
})
it('D535 — an answer pressed after a new sign-in, even of the same admin, is refused',()=>{
  const t=roleTarget(0,'role-test')!
  setSession({user:'ad',role:'admin'})
  expect(isOk(setMissionRole(t,'red')),'not the same sign-in: the answer is refused').toBe(false)
  expect(readRole(t.id),'nothing is saved').toBeUndefined()
})
it('D535 — an answer pressed after someone else answered the same formation is refused, and the other person’s answer stands',()=>{
  const t=roleTarget(0,'role-test')!
  /* as the wording case: the screen's renewal path (sameQuestion) must end the question once another answer lands */
  expect(sameQuestion(t),'set-up: the question is open before the other answer').not.toBeNull()
  const other=commitAs({type:'insights.role.set',scope:{module:'insights',weekId:CURWEEK},apply(txn){txn.enlist(roleStore);roleStore.write!([{collection:'insights.role',id:t.id,value:{format:1,contextVersion:1,weekKey:t.weekKey,dayISO:t.dayISO,formationRid:t.formationRid,context:t.context,side:'blue'}}])}},{actor:{id:'other-admin',role:'admin',personId:'stiff',session:{}},origin:'remote'})
  expect(isOk(other),'set-up: the other person’s Blue landed').toBe(true)
  expect(sameQuestion(t),'another person’s answer ends the original question').toBeNull()
  const r=setMissionRole(t,'red')
  expect(isOk(r),'someone else answered in between: the answer is refused').toBe(false)
  expect(readRole(t.id)?.side,'the other person’s Blue stands').toBe('blue')
  /* the scheduler is told why: that someone changed this role, not a bare "no longer current" */
  expect(JSON.stringify(r),'the refusal says the role was changed by someone').toMatch(/changed this mission role/)
})
