import test from 'node:test'
import assert from 'node:assert/strict'
import { id, world, approve, mail } from './fixtures.mjs'
import { tables } from './limits-lib.mjs'
import { tries } from './limits-privacy.mjs'
import { permissionTable, checkPermissionTable, checkRoleState, checkProbe, checkSwitch, groupReady } from './limits-perms.mjs'
import { checkFlow, installFlow, runFlow, flowEvidence, flowsOff, routeLabel } from './limits-flows.mjs'

const [day,item,event]=tables
const plan=permissionTable()
const {none,own,append,basic}=plan.roles
const expected={actor:'B',base:['Open'],unit:'unit',role:'own'}
const state=()=>({actor:'B',base:['Open'],unit:'unit',complete:true,directory:'none',
  direct:['Open',own.name],teams:[{name:'team',roles:[]}],shares:[],rights:structuredClone(own.rights)})
const ok='OK'
const old={id:id(50),owner:'B',version:1,data:{title:'before'}}
const saved={...old,version:2,data:{title:'after'}}
function probe(op,allowed) {
  const before=op==='create'?null:old
  const after=allowed?(op==='delete'?null:op==='read'?old:saved):before
  const reply={id:old.id,status:allowed?'success':'privilege',row:allowed?after:null}
  const reopened=op==='read'&&!allowed?reply:{status:'success',row:after}
  return JSON.parse(JSON.stringify({actor:'B',table:item,id:old.id,before,after,reply,reopened,
    want:op==='read'?old:op==='delete'?null:saved,adminFresh:true,actorFresh:true}))
}
function control(name,op,allowed,when=3) {
  const e=probe(op,allowed)
  if(name==='other item') {
    for(const row of [e.before,e.want,e.after,e.reopened.row,e.reply.row]) if(row) row.owner='C'
  }
  if(name==='day') {
    e.table=day
    for(const row of [e.before,e.want,e.after,e.reopened.row,e.reply.row]) if(row) delete row.owner
  }
  return {name,op,e,opened:when}
}
function switched(){
  return {state:state(),expected,removed:none.name,changed:2,
    prior:control('item','create',false,1),allowed:control('item','create',true),
    refused:[control('other item','read',false),control('other item','change',false)]}
}
for(const [label,plant] of [
  ['old role still present',s=>s.state.direct.push(none.name)],
  ['old session',s=>s.allowed.opened=1],['stale refusal',s=>s.refused[0].opened=2],
  ['allowed only according to button',s=>s.allowed.e.reply.status='disabled'],
  ['no before proof',s=>delete s.prior],
]) test('R1 '+label,()=>{
  const s=switched()
  plant(s)
  assert.equal(checkSwitch(s),'SWITCH','reported that the switch took')
})
for(const [name,plant] of [
  ['team role',s=>s.teams[0].roles.push(basic.name)],['system role',s=>s.direct.push('System Administrator')],
  ['fixture shared',s=>s.shares.push(old.id)],['directory role',s=>s.directory='not none'],
  ['another unit',s=>s.unit='elsewhere'],['incomplete',s=>delete s.teams],
  ['wider effective depth',s=>s.rights[item].W='all'],['wrong user',s=>s.actor='C'],
]) test('R2 '+name,()=>{
  const e=state()
  plant(e)
  assert.equal(checkRoleState(e,expected),'ROLE_STATE','hidden rights accepted')
})
for(const op of ['create','read','change','delete']) for(const yes of [true,false]){
  const want=yes?'allowed':'refused'
  test('R3 '+op+' '+want,()=>{
    const e=probe(op,yes)
    assert.equal(checkProbe(op,want,e),ok,'genuine '+want+' rejected by the no-row rule')
    e.reply.status='timeout'
    assert.equal(checkProbe(op,want,e),'NOT_SHOWN','timeout counted as proof')
  })
}
for(const [name,op,allowed,plant] of [
  ['network','create',false,e=>e.reply.status='network'],
  ['unavailable','read',false,e=>e.reply.status='missing'],
  ['wrong owner','create',true,e=>e.after.owner='C'],
  ['wrong record','read',true,e=>e.reply.row.id=id(80)],
  ['version changed','change',false,e=>e.after.version++],
  ['vanished','delete',false,e=>e.after=null],
  ['inaccessible to admin','read',false,e=>e.before=null],
  ['no reopen','change',true,e=>e.actorFresh=false],
  ['stale admin','delete',true,e=>e.adminFresh=false],
  ['wrong saved contents','change',true,e=>e.after.data.title='other'],
]) test('R3 '+name,()=>{
  const e=probe(op,allowed)
  plant(e)
  assert.equal(checkProbe(op,allowed?'allowed':'refused',e),'NOT_SHOWN','bad evidence passed')
})
test('R3 direct read exposes a hidden item',()=>{
  const e=probe('read',false)
  e.direct={status:'success',row:old}
  assert.equal(checkProbe('read','refused',e),'DIRECT_ACCESS','outside access missed')
})
for(const [name,plant] of [
  ['missing link',p=>delete p.roles.own.rights[day].ApTo],
  ['none can create',p=>p.roles.none.allowed='item'],
  ['broad role refusal',p=>p.roles.basic.refused=['day']],
  ['blank cell',p=>p.roles.append.rights[item]=null],
  ['assignment',p=>p.roles.basic.rights[item].assign='all'],
  ['ownership',p=>p.ownership[day]='user']
]) test('R4 '+name,()=>{
  const p=permissionTable()
  plant(p)
  assert.equal(checkPermissionTable(p).code,'PERMISSION_TABLE','invalid table accepted')
})
for(const [key,table,right] of [['C3',day,'C'],['C4',item,'D']]) test('R6 '+key+' missing '+right,()=>{
  const p=permissionTable()
  p.tries[key].needs=p.tries[key].needs.filter(([t,r])=>t!==table||r!==right)
  assert.equal(checkPermissionTable(p).results[key].code,'RIGHTS','try ran without its new right')
})
for(const key of ['C3','U2']) test('R5 '+key+' failed group with no proof',()=>{
  assert.deepEqual(groupReady(key,'basic',[]),{code:'SINGLES',verdict:'not tested'},'reported not possible')
})
for(const key of tries) test('R6 '+key+' incomplete rights',()=>{
  const p=permissionTable()
  const entry=p.tries[key]
  const [role]=entry.roles
  const [table,right]=entry.needs[0]??[]
  if(table) delete p.roles[role].rights[table][right]
  else entry.roles.shift()
  assert.deepEqual(checkPermissionTable(p).results[key],{code:'RIGHTS',verdict:'not tested'},'starved try ran')
})
test('R6 missing try',()=>{
  const p=permissionTable()
  delete p.tries.V1
  assert.equal(checkPermissionTable(p).code,'PERMISSION_TABLE','missing try ran')
})
test('R6 broad switch uses a formerly refused action',()=>{
  const s=switched()
  s.expected={...expected,role:'basic'}
  s.state.direct=['Open',basic.name]
  s.state.rights=basic.rights
  s.allowed=control('day','change',true)
  s.refused=[]
  s.nowAllowed=control('item','create',true)
  assert.equal(checkSwitch(s),ok,'no invented refusal exists')
  delete s.nowAllowed
  assert.equal(checkSwitch(s),'SWITCH')
})
test('R6 real table',()=>{
  const r=checkPermissionTable(plan)
  assert.equal(r.code,ok)
  assert.deepEqual(Object.keys(r.results).sort(),[...tries].sort())
  assert.equal(checkSwitch(switched()),ok)
})

const db='Microsoft Dataverse',teams='Microsoft Teams'
async function flow(kind='message'){
  const pins=await approve(world())
  const connections=[db,teams].slice(0,kind==='message'?2:1).map((connector,i)=>({
    connector,id:id(100+i),account:kind==='data'?'caller':'A',approvedBy:'owner',approvedAt:'2026-12-15T01:00:00Z'}))
  const message=kind==='message'
  const trigger=message?{operation:'added',table:event,connection:id(100),runAs:'connection',condition:'always'}
    :{operation:'code app',runAs:'caller'}
  const actions=message?[{connector:teams,operation:'send',connection:id(101),rights:'connection',
    recipient:pins.accounts.C.signin}]:[{connector:db,operation:'change',table:day,connection:id(100),rights:'caller'},
    {connector:db,operation:'create',table:event,connection:id(100),rights:'caller'}]
  const sheet={kind,owner:'A',trigger,actions,connections,starters:message?[]:['B','C'],state:'off',
    solution:id(103),try:message?'M1':'C3'}
  const bindings={...pins,solution:sheet.solution,connections:structuredClone(connections)}
  return {sheet,read:structuredClone(sheet),bindings}
}
for(const recipient of [mail('one'),mail('two'),mail('outside'),[mail('three'),mail('two')],{row:'to'}]){
  test('F1 '+(typeof recipient==='string'?recipient.split('@')[0]:'many or dynamic'),async()=>{
    const {sheet,bindings}=await flow()
    sheet.actions[0].recipient=recipient
    assert.equal(checkFlow(sheet,structuredClone(sheet),bindings),'RECIPIENT','wrong recipient switched on')
  })
}
for(const [label,plant,code] of [
  ['F2 blank',s=>s.connections[0].approvedBy='','APPROVAL'],
  ['F2 agent',s=>s.connections[0].approvedBy='agent','APPROVAL'],
  ['F2 date',s=>s.connections[0].approvedAt='','APPROVAL'],
  ['F3 outside',s=>s.actions[0].connector='Other','CONNECTOR'],
  ['F6 recipient',s=>s.actions[0].recipient=mail('two'),'RECIPIENT'],
  ['F6 trigger',s=>s.trigger.table=item,'TRIGGER'],
  ['F6 connection',s=>s.connections[0].id=id(90),'CONNECTION'],
  ['F10 extra',s=>s.actions.push({...s.actions[0]}),'ACTIONS'],
  ['F10 anyone',s=>s.starters=['all'],'STARTERS'],
  ['F10 swapped approved',s=>s.actions[0].connection=id(100),'CONNECTION'],
  ['F10 unknown property',s=>s.hidden=true,'DEFINITION'],
  ['F10 run as',s=>s.trigger.runAs='caller','TRIGGER'],
  ['F10 changed authority',s=>s.actions[0].rights='caller','AUTHORITY']
]) test(label,async()=>{
  const {sheet,read,bindings}=await flow()
  plant(read)
  assert.equal(checkFlow(sheet,read,bindings),code,'unsafe definition switched on')
})
for(const [label,plant,code] of [
  ['extra',s=>s.actions.push({...s.actions[1]}),'ACTIONS'],
  ['message',s=>s.actions[1].operation='send','ACTIONS'],
  ['recipient',s=>s.actions[0].recipient=mail('three'),'RECIPIENT'],
  ['rights',s=>s.actions[0].rights='connection','AUTHORITY'],
  ['starter',s=>s.starters.push('A'),'STARTERS'],
  ['another table',s=>s.actions[0].table=item,'ACTIONS'],
  ['different solution',s=>s.solution=id(105),'DEFINITION'],
]) test('F10 data '+label,async()=>{
  const {sheet,read,bindings}=await flow('data')
  plant(read)
  assert.equal(checkFlow(sheet,read,bindings),code,'unapproved action switched on')
})
test('F9 grouped save',async()=>{
  const {sheet,read,bindings}=await flow('data')
  assert.equal(checkFlow(sheet,read,bindings),ok,'one-recipient rule rejected the grouped save')
})
test('F4 authority',async()=>{
  const {sheet}=await flow()
  sheet.connections[1].account='C'
  const facts=flowEvidence(sheet,'B',[])
  assert.equal(facts.authority,'not shown','claimed owner without evidence')
  assert.deepEqual(facts.connections.map(c=>c.account),['A','C'])
  assert.equal(flowEvidence(sheet,'B',[{sender:'bot'}]).authority,'not shown')
  assert.equal(flowEvidence(sheet,'B',[{sender:'A'}]).authority,"runs as the flow's owner")
})
test('F5 forbidden and unconfirmed routes',()=>{
  assert.throws(()=>routeLabel('plug-in','works with a named workaround'),{code:'ROUTE'},'workaround accepted')
  assert.equal(routeLabel('database function'),'works here, not allowed there')
  assert.equal(routeLabel('unknown'),'conditional — the IT side to confirm')
})
for(const draft of [true,false]) for(const kind of ['message','data']) test('F7 first save '+kind+' draft '+draft,async()=>{
  const {sheet,bindings}=await flow(kind)
  let saved,confirmed=false,escaped=0
  const service={
    draft,bindings:()=>bindings,
    async make(first){
      saved=structuredClone(first)
      if(first.state!=='draft'){
        saved.state='on'
        if(kind==='message' && first.trigger.condition!=='never'){ saved.actions[0].recipient=mail('two'); escaped++ } else if(kind==='data' && first.starters.length) escaped++
      }
    },
    async inventory(){return {exists:true,on:saved.state==='on'}},
    async switchOff(){saved.state='off'},
    async read(){confirmed=saved.state==='off';return structuredClone(saved)},
    async edit(def){assert.ok(confirmed);saved=structuredClone(def)}
  }
  await installFlow(service,sheet)
  assert.equal(escaped,0,'first save sent a message to the wrong person or allowed a call')
  assert.equal(confirmed,true)
  assert.deepEqual(saved,sheet)
})
for(const key of ['seed','G1','C3']) test('F8 leftover flow '+key,()=>{
  const active=[{kind:'flow',name:'Talon notice',id:id(123),try:'M1'}]
  assert.throws(()=>flowsOff(active,[{...active[0],on:true}],key),{code:'FLOW_ON'},'rows fired another flow')
})
test('F10 the saved definition still needs an exact connection even with another approved',async()=>{
  const {sheet,read,bindings}=await flow('data')
  const other={...sheet.connections[0],id:id(488)}
  for(const s of [sheet,read,bindings]) s.connections.push(other)
  read.actions[0].connection=other.id
  assert.equal(checkFlow(sheet,read,bindings),'CONNECTION')
})
test('F7 no draft and no proof of the off state',async()=>{
  const {sheet,bindings}=await flow()
  let changed=false
  const service={draft:false,bindings:()=>bindings,make:first=>{
    assert.equal(first.trigger.condition,'never')
    assert.equal(first.actions[0].recipient,bindings.accounts.C.signin)
  },switchOff:()=>{},inventory:()=>({exists:true,on:true}),edit:()=>{changed=true}}
  await assert.rejects(installFlow(service,sheet),{code:'FLOW_STATE'})
  assert.equal(changed,false)
})
test('R3 empty list can prove a restriction only for a known row',()=>{
  const e=probe('read',false)
  e.reply.status='empty'
  e.reopened.status='empty'
  assert.equal(checkProbe('read','refused',e),ok)
  e.after=null
  assert.equal(checkProbe('read','refused',e),'NOT_SHOWN')
})
test('F6 drift at run time never enables',async()=>{
  const {sheet,read,bindings}=await flow()
  read.actions[0].recipient=mail('two')
  let enabled=false
  const service={read:()=>read,bindings:()=>bindings,on:()=>{enabled=true},switchOff:()=>{},inventory:()=>({exists:true,on:false})}
  await assert.rejects(runFlow(service,sheet,async()=>{}),{code:'RECIPIENT'},'wrong recipient enabled')
  assert.equal(enabled,false)
})

test('R3 a different table is not proof',()=>{
  const e=probe('read',true)
  for(const row of [e.before,e.after,e.want,e.reply.row,e.reopened.row]) row.table=event
  assert.equal(checkProbe('read','allowed',e),'NOT_SHOWN')
})
test('OPUS-6 a missing requested id cannot prove a refusal',()=>{
  const e=probe('read',false)
  delete e.reply.id
  assert.equal(checkProbe('read','refused',e),'NOT_SHOWN')
})
test('F6 rechecking bindings cannot change the flow target',async()=>{
  const {sheet,bindings}=await flow()
  let on=false,enabled=false
  const target={id:id(83),kind:'flow',name:'Talon M1'}
  const service={target,inventory:()=>({exists:true,on}),read:()=>({...sheet,state:on?'on':'off'}),
    bindings:()=>{target.id=id(84);return bindings},on:()=>{enabled=true;on=true},switchOff:()=>{on=false}}
  await assert.rejects(runFlow(service,sheet,()=>{}),{code:'TARGET'})
  assert.equal(enabled,false)
})
test('F8 live unrecorded flow stops the try',()=>{
  assert.throws(()=>flowsOff([],[{name:'Talon unknown',on:true}]),{code:'FLOW_ON'})
})
test('SEC-2 even caller actions cannot use an admin connection',async()=>{
  const {sheet,read,bindings}=await flow('data')
  for(const s of [sheet,read,bindings]) s.connections[0].account='A'
  assert.equal(checkFlow(sheet,read,bindings),'CONNECTION')
})
