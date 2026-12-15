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
  const result=await scripts.K1({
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
  })
  assert.notEqual(result.before,'works as today')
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
