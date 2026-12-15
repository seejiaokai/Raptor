import test from 'node:test'
import assert from 'node:assert/strict'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {addressKey,readPolicy} from './limits-guard-live.mjs'
import {prepare,sample,fixtures,values} from './limits-live-standin.mjs'

const start=Date.parse('2026-12-15T09:00:00Z')
async function timing(offset,delay) {
  const w=prepare(sample())
  let pc=start
  w.now=()=>pc
  w.store.put('lookAddress',addressKey(w))
  const p=readPolicy(w,'A')
  const page={url:()=>values.url,async evaluate(){
    const req={method:()=>'GET',url:()=>fixtures.WhoAmI.url,headers:()=>({}),postData:()=>null}
    const date=new Date(pc+offset).toUTCString()
    await p.reply(p.check(req,false),{status:()=>200,headers:()=>({date})})
    return w.replies.WhoAmI
  }}
  p.dataSignin(page,values.url)
  await p.database(page,fixtures.WhoAmI,'WhoAmI')
  assert.deepEqual(p.skew(),{low:offset,high:offset+1000})
  pc+=500
  await p.database(page,fixtures.WhoAmI,'WhoAmI')
  assert.deepEqual(p.skew(),{low:offset,high:offset+1000},'keep the first sample')
  pc=start
  const rows=[],messages=[]
  const r=await scripts.M1({event:'event',now:w.now,skewMs:p.skew(),messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      row={...row,id:rows.length}
      rows.push(row)
      const saved=pc+offset
      messages.push({recipient:'C',text:row.data.title,at:saved+delay})
      pc+=1000
      return {status:'success',id:row.id,row,createdon:new Date(saved).toISOString()}
    },
    fresh:()=>rows[0],deliver(){pc+=2000},
    reopen(){},scan:()=>rows,flowEvidence(){}})
  assert.equal((pc+offset)-(start+offset+150000),3000)
  return r.observations
}

test('M1 excludes the last arrival 87 seconds after collection on the database clock',async()=>{
  const zero=await timing(0,90000)
  assert.equal(zero.deliveryTime,'unmeasured')
  const o=await timing(-60000,90000)
  assert.deepEqual([o.delays.at(-1),o.deliveryTime,o.deliverySpread],Array(3).fill('unmeasured'))
})

test('M1 arrival offsets use the same clock as the start',async()=>{
  assert.deepEqual((await timing(0,2000)).arrivals[0],{low:1000,high:2000})
  const o=await timing(-60000,2000)
  assert.equal(o.deliveryTime,2000)
  assert.deepEqual(o.arrivals[0],{low:1000,high:2000})
})
