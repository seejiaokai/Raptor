import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {Refusal} from './limits-lib.mjs'

const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs']
  .map(n=>[n,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+n,import.meta.url),'utf8')]))
const run=(id,fn)=>simulate({source,makePage,until:id,scripts:{...scripts,[id]:fn}})

test('C3 grouped save needs the issued copy in the item table',async()=>{
  let moved=0
  const r=await run('C3',(x,f)=>scripts.C3({...x,grouped(a,rows,mode,bad){
    if(mode==='group'&&bad===undefined){
      rows=structuredClone(rows)
      rows[1].table=x.event
      moved++
    }
    return x.grouped(a,rows,mode,bad)
  }},f))
  assert.equal(moved,1)
  assert.equal(r.code,'ROW',r.results.at(-1).verdict)
})

test('P2 one issue returned four times is not four issues',async()=>{
  let first
  const r=await run('P2',x=>scripts.P2({...x,write(a,row){
    if(row.action==='create') return first??=x.write(a,row)
    return x.write(a,row)
  }}))
  assert.ok(first)
  assert.equal(r.code,'ROW',JSON.stringify(r.results.at(-1).observations))
})

test('P2 unexpected answer to C names C',async()=>{
  const r=await run('P2',x=>scripts.P2({...x,write:(a,row)=>
    a==='C'?{status:'missing'}:x.write(a,row)}))
  assert.equal(r.code,'ROW')
  assert.equal(r.letter??'A','C')
})

test('switch-off line retains the number of recorded results',async()=>{
  const r=await run('C3',()=>{
    throw Object.assign(new Refusal('SENT_UNCONFIRMED','B'),
      {switchOffFailure:new Refusal('HIS_CLICK','C')})
  })
  assert.equal(r.results.length,4)
  assert.match(r.cleanupLine,/^FAILED HIS_CLICK C 4 /)
})

test('M1 second sequential reply cannot precede the first',async()=>{
  let pc=10000
  const rows=[],messages=[]
  const {observations:o}=await scripts.M1({event:'event',now:()=>pc,skewMs:0,messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:sentAt+500})
      pc+=rows.length===1?100:10
      return {status:'success',id:row.id,row,sentAt,replyAt:pc}
    },
    fresh(){pc-=90;return rows[0]},reopen(){},scan:()=>rows,deliver(){pc+=500},flowEvidence(){}})
  assert.equal(o.replyTimes[0],100)
  assert.equal(o.replyTimes[1],'unmeasured')
})

test('M1 equal arrival and pinned creation cannot prove a zero delay',async()=>{
  const rows=[],messages=[],pc=10500
  const {observations:o}=await scripts.M1({event:'event',now:()=>pc,skewMs:0,messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:pc})
      return {status:'success',id:row.id,row,sentAt:pc,replyAt:pc,createdon:'1970-01-01T00:00:10Z'}
    },
    fresh:()=>rows[0],reopen(){},scan:()=>rows,flowEvidence(){}})
  assert.equal(o.deliveryTime,'unmeasured')
})

test('G1 does not keep a negative sample in the rate calculation',async()=>{
  let n=0
  const r=await run('G1',x=>scripts.G1({...x,now:()=>++n===1?10:n}))
  const g=r.results.at(-1)
  assert.equal(g.id,'G1')
  assert.ok(!g.observations.durations?.some(d=>d<0),JSON.stringify(g.observations.durations))
})
