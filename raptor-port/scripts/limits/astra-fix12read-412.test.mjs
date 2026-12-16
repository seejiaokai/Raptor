import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {world,staged,approve,id,trial} from './fixtures.mjs'
import {Refusal,followedBy,groups,tables} from './limits-lib.mjs'
import {abandonLocal,liveReads} from './limits-live.mjs'
import {guard,removeMade} from './limits-guard.mjs'

import {timing} from 'file:///D:/raptor-work/398-db-limits/harness-src/timing.mjs'
import {beforeKey} from './limits-guard-live.mjs'
import {prepare,sample,mark,answers} from './limits-live-standin.mjs'

let drains=0
const read=()=>followedBy(()=>{throw new Refusal('FORM','A')},
  ()=>{drains++;throw new Refusal('REQUEST_UNCERTAIN','A')})
const codes=e=>{
  assert.equal(drains,1)
  drains=0
  return e.later?.map(x=>x.code)
}

test('local refusal keeps its stop status',async()=>{
  const w=world()
  w.store.put('madeHere',['B'])
  w.profilesLocal={list:()=>['B'],remove(){throw new Refusal('NOT_MADE_HERE','B')}}
  await assert.rejects(abandonLocal(w),e=>{
    assert.equal(e.code,'NOT_MADE_HERE')
    assert.equal(e.letter,'B')
    assert.equal(e.status??'STOPPED','STOPPED')
    return true
  })
})

test('reconciliation keeps the failed drain',async()=>{
  const w=await staged()
  w.before=()=>({status:1,timedOut:true})
  assert.equal((await w.command('push','--first')).code,'SEND_FAILED')
  w.apps=read
  const r=await w.command('reconcile')
  assert.equal(r.code,'PUBLISH_OUTSTANDING')
  assert.deepEqual(codes(r),['REQUEST_UNCERTAIN'])
})

test('account recheck keeps the failed drain',async()=>{
  const w=world(),page=new EventEmitter(),context=new EventEmitter()
  await approve(w)
  w.hosts={maker:'https://maker.invalid'}
  page.url=()=>w.hosts.maker+'/environments/'+id(1)+'/home'
  Object.assign(context,{pages:()=>[page],route(){},routeWebSocket(){}})
  w.observe=read
  const g=guard(w,'A')
  await g.attach(context)
  await assert.rejects(g.check(page),e=>{
    assert.equal(e.code,'ACCOUNT')
    assert.deepEqual(codes(e),['REQUEST_UNCERTAIN'])
    return true
  })
})

test('interrupted removal keeps the failed drain',async()=>{
  const w=world(),role={kind:'role',name:'Talon own',id:id(71),operation:'make role'}
  await approve(w)
  w.store.put('initial',w.inventory)
  w.store.put('ledger',[role])
  w.inventoryNow=()=>({...Object.fromEntries(groups.map(k=>[k,[]])),role:[role],app:w.inventory})
  w.remove=read
  await assert.rejects(removeMade(w),e=>{
    assert.equal(e.code,'REMOVAL_INTERRUPTED')
    assert.deepEqual(codes(e),['REQUEST_UNCERTAIN'])
    return true
  })
})

test('rights check keeps the failed drain',async()=>{
  const w=prepare(sample()),io=liveReads(w)
  await io.firstLook()
  await approve(w)
  w.store.put('cBefore',{settings:beforeKey(trial),added:false})
  const roleFacts={base:['Open'],unit:id(9),directory:{B:'none'}}
  const hosts={...w.store.get('hosts'),roleFacts}
  w.store.put('hosts',hosts)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(hosts)})
  w.store.put('ledger',[...tables.map((name,i)=>({kind:'table',id:id(61+i),name})),
    ...[0,1,1,2,2].map((j,i)=>({kind:'row',fixture:true,id:id(71+i),name:tables[j]}))])
  const ask=w.ask.bind(w)
  w.ask=(a,n,r,s)=>{
    if(n==='RetrieveUserPrivilegeByPrivilegeId') return read()
    if(n==='EntityDefinitions') return {...answers[n],MetadataId:s.table,LogicalName:s.logical,
      Privileges:[{PrivilegeType:'Create',PrivilegeId:id(100)}]}
    return answers[n]??ask(a,n,r,s)
  }
  await assert.rejects(io.roleState('B'),e=>{
    assert.equal(e.code,'RIGHTS_INCOMPLETE')
    assert.deepEqual(codes(e),['REQUEST_UNCERTAIN'])
    return true
  })
})

test('unsupported precision is not contradictory evidence',()=>{
  const tick=timing.clock()
  const o=timing.delivery(0,tick(9000),tick(12000),[{
    dispatch:10000,sentAt:10000,createdon:'1970-01-01T00:00:10.0005Z',
    reply:10001,arrival:11000}])
  assert.equal(o.delays[0],'unmeasured')
  assert.deepEqual(o.inconsistentSaves,[],o.clocks)
})

