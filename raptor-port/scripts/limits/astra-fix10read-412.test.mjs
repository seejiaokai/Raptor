import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {Refusal} from './limits-lib.mjs'

const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs']
  .map(n=>[n,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+n,import.meta.url),'utf8')]))

test('T1 reports C when its dates disagree',async()=>{
  const r=await simulate({source,makePage,scripts,fault:'different date'})
  assert.equal(r.started.at(-1),'T1')
  assert.equal(r.code,'ROW')
  assert.equal(r.letter??'A','C')
})

test('C3 keeps an unconfirmed send when recording it fails',async()=>{
  let attempted=false
  const C3=()=>{throw new Refusal('SENT_UNCONFIRMED','B')}
  const r=await simulate({source,makePage,scripts:{...scripts,C3},record(row){
    if(row.id==='C3'&&row.status==='FAILED'){
      attempted=true
      throw Error('disk full')
    }
  }})
  assert.ok(attempted)
  assert.deepEqual([r.code,r.letter,r.failed],['SENT_UNCONFIRMED','B',true])
})

test('M1 one offset limits the spread to one reply window',async()=>{
  let pc=10000
  const rows=[],messages=[]
  const {observations:o}=await scripts.M1({event:'event',now:()=>pc,skewMs:{low:0,high:1000},messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc,createdon=new Date(pc).toISOString().replace('.000Z','Z')
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:pc+2000})
      pc+=1000
      return {status:'success',id:row.id,row,createdon,sentAt,replyAt:sentAt+100}
    },
    deliver(){pc+=2000},fresh:()=>rows[0],scan:()=>rows,reopen(){},flowEvidence(){}})
  assert.deepEqual(o.inconsistentSaves,[])
  assert.deepEqual(o.deliverySpread,{low:0,high:100})
})
