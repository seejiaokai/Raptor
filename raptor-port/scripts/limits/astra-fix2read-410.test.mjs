import test from 'node:test'
import assert from 'node:assert/strict'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {world,approve,id,pair,tables} from './fixtures.mjs'
import {practiceDriver,practicePage} from './limits-acting.mjs'
import {readFileSync} from 'node:fs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'

test('M1 times delivery from the known save, not the later reply',async()=>{
  const w=world()
  await approve(w)
  w.pages={B:practicePage(()=>{},()=>{})}
  await w.pages.B.start()
  w.store.put('ledger',[{kind:'row',name:tables[0],fixture:true,owner:'A',id:id(20)}])
  let now=0
  w.now=()=>now
  const driver=practiceDriver(w,{step(a,op,t,c){
    const sentAt=now+100
    now=sentAt
    driver.noteDispatch(a)
    now+=30
    return {success:true,data:{...c.data,talon_eventid:id(now),
      versionnumber:1,_createdby_value:pair(a).user,_ownerid_value:pair(a).user,
      _talon_dayid_value:id(20)}}
  }})
  await driver.begin('M1')
  const x=driver.api()
  const rows=[],messages=[]
  const r=await scripts.M1({...x,skewMs:0,messages,async write(a,c){
    const reply=await x.write(a,c)
    rows.push(reply.row)
    messages.push({recipient:'C',text:c.data.title,at:now+20})
    return reply
  },fresh:()=>rows[0],deliver(){now+=20},scan:()=>rows,reopen(){},flowEvidence(){}})
  assert.equal(r.observations.deliveryTime,50)
  assert.equal(r.observations.replyTimes[0],130)
  assert.equal(r.observations.delayClocks[0],'PC')
})

const source=Object.fromEntries(['index.html','page.mjs','tries.mjs','driver.mjs','page.test.mjs']
  .map(f=>[f,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+f),'utf8')]))
test('K1 must establish which day the other person holds',async()=>{
  let changed=0
  const r=await simulate({makePage,source,until:'K1',scripts:{...scripts,
    K1:x=>scripts.K1({...x,async read(...args){
      const reply=await x.read(...args)
      if(reply.row.data.title==='C'){
        changed++
        return {...reply,row:{...reply.row,data:{title:'free'}}}
      }
      return reply
    }})}})
  assert.equal(changed,1)
  const last=r.results.at(-1)
  assert.equal(last.observations.code,'ROW',JSON.stringify([changed,last.id,last.verdict]))
})
test('V1 must confirm the last search hit is the last seeded row',async()=>{
  let changed=0,first
  const r=await simulate({makePage,source,until:'V1',scripts:{...scripts,
    V1:x=>scripts.V1({...x,async pageOf(view,token){
      const p=await x.pageOf(view,token)
      if(view==='search'){
        if(!token) first=p.rows[0]
        if(p.next===null){
          changed++
          const last=p.rows.at(-1)
          last.id=first.id
          last.data.title=first.data.title
        }
      }
      return p
    }})}})
  assert.ok(changed>0)
  const last=r.results.at(-1)
  assert.equal(last.observations.code,'ROW',JSON.stringify([changed,last.id,last.verdict]))
})
