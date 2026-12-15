// Fix read by a fresh Astra session, chat 408, of commit 3b5c91c36 — its four proof tests, copied from its report
// (D:/raptor-work/408/fixread-astra.md); only the paths changed for this folder. Made-up values only.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {simulate} from './limits-standin.mjs'

const source=Object.fromEntries(
  ['index.html','page.mjs','tries.mjs','driver.mjs','page.test.mjs']
    .map(f=>[f,readFileSync('D:/raptor-work/398-db-limits/harness-src/'+f,'utf8')]))
const run=(patch={},until)=>simulate({
  scripts:{...scripts,...patch},makePage,source,until
})

test('ASTRAFIX408 K1 needs two reads of the same free version',async()=>{
  const r=await run({K1:x=>scripts.K1({...x,async read(a,t,id){
    const reply=await x.read(a,t,id)
    if(a==='C'&&reply.row.data.title==='free')
      return {...reply,row:{...reply.row,version:reply.row.version+2}}
    return reply
  }})},'K1')
  assert.equal(r.results.at(-1).id,'K1')
  assert.notEqual(r.results.at(-1).verdict,'works as today')
})

const done=run()
test('ASTRAFIX408 V1 reaches a later search page at every size',async()=>{
  const r=await done
  assert.equal(r.code,'OK')
  const {samples}=r.results.find(x=>x.id==='V1').observations
  assert.ok(samples.every(s=>s.screens.search.pages>1),
    JSON.stringify(samples.map(s=>s.screens.search.pages)))
})

test('ASTRAFIX408 M1 summary preserves the untried burst',async()=>{
  const r=await done
  assert.equal(r.code,'OK')
  assert.equal(r.results.find(x=>x.id==='M1').observations.burst,'not tested')
  const m=r.report.find(x=>x.id==='M1')
  assert.ok(m.verdict!=='works as today'||m.burst==='not tested')
})

test('ASTRAFIX408 M1 a simultaneous timestamp cannot prove delivery after a slow save',async()=>{
  const saved=[],messages=[]
  let now=0
  function save(r){
    now+=10
    const row={...r,id:saved.length}
    saved.push(row)
    messages.push({recipient:'C',text:r.data.title,at:now})
    return row
  }
  const r=await scripts.M1({event:'event',skewMs:0,now:()=>now,messages,
    create:(table,title)=>({table,data:{title}}),
    write:(a,r)=>({status:'success',id:saved.length,row:save(r),sentAt:now}),
    fresh:()=>saved[0],burst:rows=>rows.map(save),
    reopen(){},scan:()=>saved,flowEvidence(){}})
  assert.equal(r.observations.creationTime,1510)
  assert.equal(r.observations.deliveryTime,'unmeasured')
})

test('6a5 M1 pairs out-of-order delivery and names missing arrival times',async()=>{
  for(const missing of [false,true]){
    const messages=[],saved=[]
    let clock=0
    const save=r=>{
      const row={...r,id:saved.length}
      saved.push(row)
      clock+=10
      messages.unshift({recipient:'C',text:r.data.title,at:missing&&!row.id?undefined:clock+row.id+1})
      return row
    }
    const r=await scripts.M1({event:'event',skewMs:0,now:()=>clock,messages,create:(table,title)=>({table,data:{title}}),
      write:(a,r)=>({status:'success',id:saved.length,row:save(r),sentAt:clock}),fresh:()=>saved[0],
      deliver(){clock+=151},burst:rows=>rows.map(save),scan:()=>saved,reopen(){},flowEvidence(){}})
    const o=r.observations
    assert.equal(o.deliveryTime,missing?'unmeasured':151)
    assert.equal(o.deliverySpread,missing?'unmeasured':150)
    assert.deepEqual(o.delays,saved.map(r=>missing&&!r.id?'unmeasured':r.id+1))
  }
})

test('6a6 M1 never treats a reply or unrelated clock as the save',async()=>{
  for(const sentAt of [undefined,-1000,Number.NaN]){
    const messages=[],rows=[]
    let now=0
    const result=await scripts.M1({event:'event',skewMs:0,messages,now:()=>now,create:(table,title)=>({table,data:{title}}),
      write(a,row){
        row={...row,id:rows.length}
        rows.push(row)
        messages.push({recipient:'C',text:row.data.title,at:++now})
        return {status:'success',id:row.id,row,sentAt}
      },fresh:()=>rows[0],scan:()=>rows,reopen(){},flowEvidence(){}})
    assert.equal(result.observations.deliveryTime,'unmeasured')
    assert.equal(result.observations.replyTimes.length,151)
    assert.match(result.observations.clocks,/PC.*message/)
  }
})

test('6a6 K1 equal versions cannot decide a double',async()=>{
  let doubles=0
  const r=await run({K1:x=>scripts.K1({...x,capabilities:{conditional:false},async race(...args){
    const replies=await x.race(...args)
    assert.ok(replies.every(r=>r.status==='success'))
    doubles++
    const version=Math.max(...replies.map(r=>r.row.version))
    return replies.map(r=>({...r,row:{...r.row,version}}))
  }})},'K1')
  assert.equal(doubles,1)
  assert.equal(r.results.at(-1).observations.code,'ROW')
})
