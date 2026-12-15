import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scripts,timing} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {practiceDriver} from './limits-acting.mjs'
import {world,tables} from './fixtures.mjs'
import {Refusal} from './limits-lib.mjs'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs','timing.mjs']
  .map(n=>[n,read('file:///D:/raptor-work/398-db-limits/harness-src/'+n)]))
const run=(id,fn)=>simulate({source,makePage,until:id,scripts:{...scripts,[id]:fn}})

test('C3 first cut needs the changed day before repair',async()=>{
  let pending,seen
  const r=await run('C3',(x,f)=>scripts.C3({...x,async write(a,c){
    if(c.data.title==='publish 1/day'){
      pending=c
      return {status:'success',id:c.id,row:{table:c.table,id:c.id,data:c.data,version:2,maker:a}}
    }
    if(pending){
      await x.write(a,pending)
      pending=null
    }
    return x.write(a,c)
  },async interrupt(a){
    await x.interrupt(a)
    if(pending) seen=(await x.fresh('C',x.day,pending.id)).data.title
  }},f))
  assert.equal(seen,'publish 1/')
  assert.equal(r.code,'ROW',r.results.at(-1).verdict)
})

test('a later failure by B cannot hide an unconfirmed send by C',async()=>{
  const w=world(),d=practiceDriver(w,{})
  w.store.put('ledger',[{kind:'row',name:tables[0],fixture:true,owner:'A',id:1}])
  await d.begin('C1')
  await assert.rejects(d.raceRelease(['B','C'],()=>[
    new Promise((_,reject)=>setImmediate(()=>reject(new Refusal('PAIRING','B')))),
    Promise.reject(new Refusal('SENT_UNCONFIRMED','C'))
  ]),{code:'SENT_UNCONFIRMED',letter:'C'})
})

test('C1 later dispatch can finish first',async()=>{
  let pc=0,row,id=0,release
  const r=await scripts.C1({day:'d',capabilities:{},now:()=>++pc,
    create:(table,title)=>({table,data:{title}}),
    async write(a,c){
      row={...c,id:c.id??++id,version:(row?.version??0)+1}
      const reply={status:'success',row,id:row.id,sentAt:++pc}
      if(a==='B') await new Promise(done=>{release=done})
      if(a==='C') setImmediate(()=>release())
      return reply
    },
    fresh:()=>row,read:()=>({status:'success',row}),
    async race(order,read,save){
      const before=await Promise.all(order.map(read))
      return Promise.all(order.map((a,i)=>save(a,before[i])))
    }})
  const t=r.observations.trials[0]
  assert.deepEqual(t.gaps,t.readings.map(v=>v.sentAt-v.checked))
})

test('P2 each individual lookup must return its own issue',async()=>{
  const rows=[]
  await assert.rejects(scripts.P2({event:'e',create:(table,title)=>({table,data:{title}}),
    write(a,c){
      if(c.action) return {status:'privilege'}
      const row={...c,id:rows.length}
      rows.push(row)
      return {status:'success',id:row.id,row}
    },
    fresh:(a,t,id)=>rows[a==='C'?(id+1)%4:id]}),{code:'ROW',letter:'C'})
})

test('M1 creation cannot follow the reply even without dispatch',()=>{
  const tick=timing.clock()
  const o=timing.delivery(0,tick(10000),tick(12000),[
    {reply:10100,createdon:new Date(11000).toISOString(),arrival:11200}])
  assert.equal(o.delays[0],'unmeasured')
})

test('C2 unexpected privilege reply from C names C',async()=>{
  const row={table:'i',id:1,owner:'B',data:{title:'chosen'}}
  await assert.rejects(scripts.C2({item:'i',chosen:p=>p[0]==='trial'?1:2,
    create:()=>row,write:()=>({status:'success',id:1,row}),scan:()=>[row],fresh:()=>row,
    race:()=>[{status:'duplicate',id:2},{status:'privilege'}]}),{code:'ROW',letter:'C'})
})

test('408 C2 substitution proof must reach the empty scan',async()=>{
  let scanned=false
  const block=read('./astra-read-408.test.mjs').split("test('408 C2 ")[1].split('\n})')[0]
  const check=new (async()=>{}).constructor('scripts','assert',block.slice(block.indexOf('{')+1))
  await check({C2:x=>scripts.C2({...x,scan(...a){scanned=true;return x.scan(...a)}})},assert)
  assert.ok(scanned)
})

test('6a7 late arrival case must have valid PC evidence',async()=>{
  const body=read('./limits-acting.test.mjs').split("test('6a7 M1 pairs")[1]
    .split('  let pc=')[1].split('  assert.deepEqual(o.delayClocks')[0]
  const check=new (async()=>{}).constructor('scripts','now','rows','messages',
    'let pc='+body+'return o')
  const o=await check(scripts,Date.parse('2026-12-15T09:00:01Z'),[],[])
  assert.equal(o.inconsistentSaves.includes(1),false)
})

test('V1 cannot give an unqualified pass for a negative week time',async()=>{
  let n=0
  const r=await run('V1',x=>scripts.V1({...x,now:()=>++n===4?1:n,tick:timing.clock()}))
  const v=r.results.at(-1)
  assert.equal(v.id,'V1')
  assert.notEqual(v.verdict,'works as today',JSON.stringify(v.observations.samples?.[0].timings))
})

test('M1 preserves the fraction or declines to time it',()=>{
  const tick=timing.clock()
  const o=timing.delivery(0,tick(10000),tick(10002),[
    {dispatch:10000,sentAt:10000,reply:10001,createdon:'1970-01-01T00:00:10.0005Z',arrival:10001}])
  const d=o.delays[0]
  assert.ok(d==='unmeasured'||d===0.5||d.low<=0.5&&d.high>=0.5,JSON.stringify(d))
})
