import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {practiceDriver,practicePage} from './limits-acting.mjs'
import {compete} from './limits-tries.mjs'
import {world,approve,app,pair,id} from './fixtures.mjs'

test('M1 cannot receive a message before dispatch even with a creation stamp',async()=>{
  const rows=[],messages=[]
  let pc=10900
  const {observations:o}=await scripts.M1({event:'event',
    now:()=>pc,skewMs:{low:0,high:1000},messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      row={...row,id:rows.length}
      rows.push(row)
      const at=pc+(rows.length===1?-100:50)
      messages.push({recipient:'C',text:row.data.title,at})
      const createdon=new Date(pc-900).toISOString().replace('.000Z','Z')
      pc+=1000
      return {status:'success',id:row.id,row,sentAt,replyAt:pc,createdon}
    },
    fresh:()=>rows[0],scan:()=>rows,reopen(){},flowEvidence(){}
  })
  assert.deepEqual([o.arrivals[0],o.deliveryTime,o.deliverySpread],Array(3).fill('unmeasured'))
})

test('a paired read and save count once per person and operation',async()=>{
  const w=world(),calls=[]
  await approve(w)
  w.store.put('state',{pin:app.id})
  w.pages={}
  for(const a of ['B','C']){
    w.pages[a]=practicePage(()=>{},()=>{})
    await w.pages[a].start()
  }
  const x=practiceDriver(w,{step(a,op){
    calls.push([a,op])
    return {success:false,error:{status:op==='read'?404:409}}
  }}).api()
  await compete({...w,outside:pair,signal(){}},['B','C'],
    a=>x.read(a,x.day,id(77)),a=>x.write(a,{...x.create(x.day,a),id:id(77)}))
  assert.equal(calls.length,4)
  assert.equal(w.pages.B.count()+w.pages.C.count(),calls.length)
})

const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs']
  .map(n=>[n,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+n,import.meta.url),'utf8')]))
const run=(key,fn)=>simulate({source,makePage,until:key,scripts:{...scripts,[key]:fn}})

test('C1 needs a changed winner after reopening',async()=>{
  let attempts=0
  const r=await run('C1',x=>scripts.C1({...x,async write(a,row){
    if(!row.data.expected) return x.write(a,row)
    attempts++
    if(a==='C') return {status:'stale'}
    return x.read(a,row.table,row.id)
  }}))
  assert.ok(attempts)
  assert.notEqual(r.results.find(t=>t.id==='C1')?.verdict,'works as today')
})

test('U2 must reach the halfway state before claiming interrupted undo',async()=>{
  let refusals=0
  const r=await run('U2',x=>scripts.U2({...x,write(a,row){
    if(row.action==='change'&&row.data.title.startsWith('undo interrupted/')&&
       !row.data.title.endsWith(' approved')&&refusals<2){
      refusals++
      return {status:'privilege',row:null}
    }
    return x.write(a,row)
  }}))
  assert.equal(refusals,2)
  assert.notEqual(r.results.find(t=>t.id==='U2')?.observations.interrupted,true)
})

test('E1 cannot credit C with an email lookup only A performed',async()=>{
  const {liveReads}=await import('./limits-live.mjs')
  const {prepare,sample}=await import('./limits-live-standin.mjs')
  const w=prepare(sample()),io=liveReads(w)
  await io.firstLook()
  await approve(w)
  const ask=w.ask.bind(w),actors=[]
  w.ask=(a,name,...rest)=>{
    if(name==='systemusers'){
      actors.push(a)
      if(a==='C') return {value:[]}
    }
    return ask(a,name,...rest)
  }
  io.reopen=()=>{}
  const x=practiceDriver(io,{identity:()=>w.privateValues.LT_C_SIGNIN}).api()
  const r=await scripts.E1(x)
  assert.equal(r.observations.context,'sign-in')
  assert.equal(r.verdict,'not tested',JSON.stringify([actors,r]))
})

test('C1 gaps include the wait before the actual dispatch',async()=>{
  const r=await run('C1',x=>scripts.C1({...x,async write(a,row){
    if(row.action!=='change') return x.write(a,row)
    for(let i=0;i<100;i++) x.now()
    const sentAt=x.now()
    return {...await x.write(a,row),sentAt}
  }}))
  const {trials}=r.results.find(t=>t.id==='C1').observations
  const gaps=trials.flatMap(t=>t.gaps)
  assert.equal(gaps.length,8)
  assert.ok(gaps.every(ms=>ms>=100),JSON.stringify(gaps))
})

test('an unexplained inventory change keeps its reason in the outcome',async()=>{
  const {difference}=await import('./limits-guard-live.mjs')
  const {outcome}=await import('./limits-privacy.mjs')
  let error
  try {difference({app:[]},{app:[app]},[])} catch(e){error=e}
  assert.equal(error.code,'UNEXPLAINED_DIFFERENCE')
  assert.equal(outcome('STOPPED',error.code),'STOPPED UNEXPLAINED_DIFFERENCE A 0 results/')
})
