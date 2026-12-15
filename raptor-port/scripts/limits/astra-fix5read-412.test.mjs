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
  const {observations:o}=await scripts.M1({event:'event',now:w.now,skewMs:p.skew(),messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      messages.push({recipient:'C',text:row.data.title,at:sentAt+delay})
      row={...row,id:rows.length}
      rows.push(row)
      pc+=1000
      const createdon=delay?new Date(sentAt).toISOString():undefined
      return {status:'success',id:row.id,row,sentAt,replyAt:pc,createdon}
    },
    fresh:()=>rows[0],deliver(){pc+=delay},reopen(){},scan:()=>rows,flowEvidence(){}})
  return o
}

test('M1: matching clocks and simultaneous timestamps cannot prove delivery',async()=>{
  assert.equal((await measure(0)).deliveryTime,'unmeasured')
  assert.deepEqual((await measure(900)).deliveryTime,{low:0,high:900})
})

test('M1: the sample fraction must not inflate a known two-second arrival',async()=>{
  const o=await measure(900,2000)
  assert.equal(o.deliveryTime,2000)
  // The exact creation matches dispatch, so the shared offset cannot exceed zero.
  assert.deepEqual(o.arrivals[0],{low:2000,high:2900})
})

test('6a9 the first identity sample spans both the trip and the whole second',async()=>{
  for(const [sent,received,want] of [[10900,11150,{low:-1150,high:100}],[NaN,11000,NaN],
    [10000,NaN,NaN],[11000,10000,NaN],[undefined,11000,NaN]]) {
    const w=prepare(sample()),p=readPolicy(w,'A')
    let pc=sent
    w.now=()=>pc
    w.store.put('lookAddress',addressKey(w))
    const page={url:()=>values.url,async evaluate(){
      const req={method:()=>'GET',url:()=>fixtures.WhoAmI.url,headers:()=>({}),postData:()=>null}
      const info=p.check(req,false)
      pc=received
      await p.reply(info,{status:()=>200,headers:()=>({date:new Date(10000).toUTCString()})})
      return w.replies.WhoAmI
    }}
    p.dataSignin(page,values.url)
    await p.database(page,fixtures.WhoAmI,'WhoAmI')
    assert.deepEqual(p.skew(),want)
    pc=received
    await p.database(page,fixtures.WhoAmI,'WhoAmI')
    assert.deepEqual(p.skew(),want)
  }
})

test('6a9 same clock shift for all 151 saves, including mixed sources',async()=>{
  for(const mode of ['dispatch','mixed','early','late']) {
    const rows=[],messages=[]
    let pc=10000
    const {observations:o}=await scripts.M1({event:'event',now:()=>pc,skewMs:{low:-900,high:100},messages,
      create:(table,title)=>({table,data:{title}}),
      write(a,row){
        const sentAt=pc
        row={...row,id:rows.length}
        rows.push(row)
        const exact=mode==='mixed'&&rows.length===1
        const delay=exact?2200:mode==='early'?-901:mode==='late'?3100:2000
        messages.unshift({recipient:'C',text:row.data.title,at:pc+delay})
        pc+=3000
        return {status:'success',id:row.id,row,sentAt,createdon:exact?new Date(sentAt).toISOString():undefined}
      },
      fresh:()=>rows[0],reopen(){},scan:()=>rows,flowEvidence:(active,actor,[m])=>m.text})
    assert.deepEqual(o.evidence,rows.map(r=>r.data.title))
    assert.deepEqual(o.arrivals[0],mode==='mixed'?{low:2200,high:3100}:
      mode==='early'||mode==='late'?'unmeasured':{low:1900,high:2900})
    if(mode==='early'||mode==='late') {
      assert.match(o.clocks,/inconsistent/i)
      assert.deepEqual(o.timestamps.map(x=>x.arrival),messages.slice().reverse().map(m=>m.at))
      assert.deepEqual(o.arrivals,Array(151).fill('unmeasured'))
      assert.deepEqual(o.delays,Array(151).fill('unmeasured'))
      assert.deepEqual([o.delays.at(-1),o.deliveryTime,o.deliverySpread],Array(3).fill('unmeasured'))
    } else {
      // Only the mixed run has the creation stamp that rules out positive offsets.
      assert.deepEqual(o.delays.at(-1),{low:mode==='mixed'?2000:1900,high:2900})
      assert.deepEqual(o.deliveryTime,{low:mode==='mixed'?2200:1900,high:2900})
      assert.deepEqual(o.deliverySpread,mode==='mixed'?{low:0,high:700}:0)
    }
  }
})

test('6a10 equal Microsoft timestamps cannot prove a positive delay',async()=>{
  const rows=[],messages=[],pc=10000
  const {observations:o}=await scripts.M1({event:'event',now:()=>pc,skewMs:{low:-900,high:100},messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:pc})
      return {status:'success',id:row.id,row,createdon:new Date(pc).toISOString()}
    },
    fresh:()=>rows[0],reopen(){},scan:()=>rows,flowEvidence(){}})
  assert.deepEqual(o.delays,Array(151).fill('unmeasured'))
  assert.deepEqual([o.deliveryTime,o.deliverySpread],['unmeasured','unmeasured'])
})
