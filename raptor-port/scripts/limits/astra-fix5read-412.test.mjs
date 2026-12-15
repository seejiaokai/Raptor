import test from 'node:test'
import assert from 'node:assert/strict'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {addressKey,readPolicy} from './limits-guard-live.mjs'
import {prepare,sample,fixtures,values} from './limits-live-standin.mjs'

async function measure(fraction,delay=0) {
  const w=prepare(sample()),p=readPolicy(w,'A')
  let pc=Date.parse('2026-12-15T09:00:00Z')+fraction
  w.now=()=>pc
  w.store.put('lookAddress',addressKey(w))
  const page={url:()=>values.url,async evaluate(){
    const req={method:()=>'GET',url:()=>fixtures.WhoAmI.url,headers:()=>({}),postData:()=>null}
    const date=new Date(pc).toUTCString()
    await p.reply(p.check(req,false),{status:()=>200,headers:()=>({date})})
    return w.replies.WhoAmI
  }}
  p.dataSignin(page,values.url)
  await p.database(page,fixtures.WhoAmI,'WhoAmI')
  pc=Date.parse('2026-12-15T09:00:05Z')
  const rows=[],messages=[]
  const {observations:o}=await scripts.M1({now:w.now,skewMs:p.skew(),messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      messages.push({recipient:'C',text:row.data.title,at:sentAt+delay})
      rows.push(row)
      pc+=1000
      const createdon=delay?new Date(sentAt).toISOString():undefined
      return {status:'success',row,sentAt,replyAt:pc,createdon}
    },
    fresh:()=>rows[0],deliver(){pc+=delay},reopen(){},scan:()=>rows,flowEvidence(){}})
  return o
}

test('M1: matching clocks and simultaneous timestamps cannot prove delivery',async()=>{
  assert.equal((await measure(0)).deliveryTime,'unmeasured')
  assert.equal((await measure(900)).deliveryTime,'unmeasured')
})

test('M1: the sample fraction must not inflate a known two-second arrival',async()=>{
  const o=await measure(900,2000)
  assert.equal(o.deliveryTime,2000)
  assert.ok([2000,'unmeasured'].includes(o.arrivals[0]),String(o.arrivals[0]))
})
