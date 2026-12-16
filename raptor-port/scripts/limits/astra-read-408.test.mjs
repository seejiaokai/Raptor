// Blind Astra read, chat 408, of commit 546e7ddf9 — its three proof tests, copied whole from its report
// (D:/raptor-work/408/read-astra.md); only the harness import path changed for this folder. Made-up values only.
import test from 'node:test'
import assert from 'node:assert/strict'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {
  practiceDriver,practicePage,practiceReply
} from './limits-acting.mjs'
import {
  world,approve,tables
} from './fixtures.mjs'

test('ASTRA408-K1 must agree with the saved winner',async()=>{
  const rows=new Map()
  const ok=row=>({status:'success',row,id:row.id})
  await assert.rejects(scripts.K1({
    day:'day',capabilities:{conditional:true},
    create:(table,title)=>({
      table,id:rows.size,data:{title},version:1
    }),
    write(a,r){
      if(a==='C') return {status:'stale'}
      if(a==='A'){rows.set(r.id,r);return ok(r)}
      rows.set(r.id,{...r,data:{title:'C'},version:2})
      return ok({...r,version:2})
    },
    read:(a,t,id)=>ok(rows.get(id)),
    fresh:(a,t,id)=>rows.get(id),
    async race(order,read,save){
      const both=await Promise.all(order.map(read))
      return Promise.all(order.map((a,i)=>save(a,both[i])))
    }
  }),{code:'ROW'})
})

test('ASTRA408-C3 must stop on an unrelated refusal',async()=>{
  let calls=0
  const x={
    day:tables[0],item:tables[1],event:tables[2],
    create:(table,title)=>({table,data:{title}}),
    grouped(){
      if(++calls===8) throw Error('reached positive control')
      return practiceReply(
        'grouped save',
        {success:false,error:{status:403}},
        tables[0],{}
      )
    },
    interrupt(){},reopen(){},scan:()=>[]
  }
  await assert.rejects(scripts.C3(x))
  assert.equal(calls,1)
})

test('ASTRA408-V1 grid and search need distinct workloads',async()=>{
  const w=world(),seen=[]
  await approve(w)
  w.pages={B:practicePage(()=>{},()=>{})}
  await w.pages.B.start()
  const x=practiceDriver(w,{
    step:async(a,op,t,c)=>{
      seen.push(c.options)
      return {success:true,data:[]}
    }
  }).api()
  for(const view of ['grid','search']) await x.pageOf(view,0)
  assert.notDeepEqual(...seen)
})

test('408 C1 compares afresh and reports the remaining gap without running a flow',async()=>{
  let serial=0,now=0,reads=0
  const rows=new Map()
  const x={day:'day',capabilities:{conditional:false},now:()=>++now,
    create:(table,title)=>({id:++serial,table,data:{title}}),
    async write(a,r) {
      await Promise.resolve()
      now+=10
      const row={...r,version:1+(rows.get(r.id)?.version??0)}
      rows.set(r.id,row)
      return {status:'success',row,id:r.id}
    },
    fresh:(a,t,id)=>rows.get(id),
    read:(a,t,id)=>{reads++;return {status:'success',row:rows.get(id)}},
    async race(order,read,save) {
      const values=await Promise.all(order.map(read))
      return Promise.all(order.map((a,i)=>save(a,values[i])))
    }}
  const r=await scripts.C1(x)
  assert.equal(reads,12)
  assert.equal(r.observations.trials.find(x=>x.method==='compare').gaps.length,4)
  assert.ok(r.observations.trials.find(x=>x.method==='compare').gaps.every(n=>n>=10))
  assert.equal(r.observations.code,'C1_FLOW_NOT_READY')
  assert.equal(r.verdict,'not tested')
})
test('408 C2 an unaccounted substitution is a failure',async()=>{
  let scanned=false
  const row={table:'item',owner:'B',data:{title:'chosen'},id:2}
  await assert.rejects(scripts.C2({item:'item',chosen:()=>1,create:(table,title)=>({table,data:{title}}),
    write:()=>({status:'success',id:row.id,row}),
    fresh:()=>null,scan:()=>{scanned=true;return []}}),{code:'ROW'})
  assert.ok(scanned)
})
test('408 M1 successive saves cannot establish a burst',async()=>{
  const messages=[],saved=[]
  let clock=0
  const save=r=>{
    const row={...r,id:saved.length}
    saved.push(row)
    messages.push({text:row.data.title,recipient:'C',at:++clock+1})
    return row
  }
  const r=await scripts.M1({event:'event',skewMs:0,now:()=>clock,messages,
    create:(table,title)=>({table,data:{title}}),
    write:(a,r)=>({status:'success',id:saved.length,row:save(r),sentAt:clock}),fresh:()=>saved[0],
    deliver(){clock++},burst:rows=>rows.map(save),scan:()=>saved,reopen(){},flowEvidence(){}})
  assert.equal(r.observations.burst,'not tested')
  assert.equal(r.observations.arrivals.length,151)
  assert.equal(r.observations.arrivals.at(-1),152)
  assert.equal(r.observations.deliveryTime,1)
  assert.equal(r.observations.deliverySpread,0)
  assert.ok(r.observations.creationTime>0&&r.observations.deliveryTime>=0)
})
test('408 only a live role with the ledger identity can resume',async()=>{
  const {resumeRole}=await import('./limits-tries.mjs')
  const role={kind:'role',id:'one',name:'Talon own'}
  assert.equal(resumeRole([role],[role],role),'one')
  assert.throws(()=>resumeRole([role],[],role),{code:'EXISTS'})
  assert.throws(()=>resumeRole([role],[{...role,id:'two'}],role),{code:'INVENTORY_MOVED'})
})
