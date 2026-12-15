import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {rehearsal} from './limits-rehearsal.mjs'
import {addressKey,readPolicy} from './limits-guard-live.mjs'
import {prepare,sample,fixtures,values,gateRecord} from './limits-live-standin.mjs'

test('M1: a fast PC cannot move the collection deadline forward',async()=>{
  const rows=[],messages=[]
  const server=Date.parse('2026-12-15T09:00:00Z')
  const ahead=60000
  let pc=server+ahead
  const w=prepare(sample())
  w.now=()=>pc
  w.store.put('lookAddress',addressKey(w))
  const policy=readPolicy(w,'A')
  const page={url:()=>values.url,async evaluate(){
    const req={method:()=>'GET',url:()=>fixtures.WhoAmI.url,headers:()=>({}),postData:()=>null}
    await policy.reply(policy.check(req,false),{status:()=>200,headers:()=>({date:new Date(server).toUTCString()})})
    return w.replies.WhoAmI
  }}
  policy.dataSignin(page,values.url)
  await policy.database(page,fixtures.WhoAmI,'WhoAmI')
  const {observations:o}=await scripts.M1({event:'event',
    now:()=>pc,skewMs:policy.skew(),messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      row={...row,id:rows.length}
      rows.push(row)
      const at=server+(rows.length===151?30000:1000)
      messages.push({recipient:'C',text:row.data.title,at})
      return {status:'success',id:row.id,row,sentAt:pc,createdon:new Date(pc-ahead).toISOString()}
    },
    deliver(){pc+=2000},fresh:()=>rows[0],scan:()=>rows,reopen(){},flowEvidence(){}
  })
  assert.equal(o.delays[0],1000)
  assert.equal(messages.at(-1).at-(pc-ahead),28000)
  assert.deepEqual([o.delays.at(-1),o.deliveryTime,o.deliverySpread],
    ['unmeasured','unmeasured','unmeasured'])
})

test('M1: the save reply precedes the independent check of the saved row',async()=>{
  const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs']
    .map(n=>[n,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+n),'utf8')]))
  const manual={by:'Opus',date:'2026-12-15',who:'owner',
    captureUnreadable:{by:'Opus',date:'2026-12-15'},steps:['Select the test entry and remove it.']}
  const join=rehearsal('setup',gateRecord('A','the documented interface'),manual,false)
  const bind=join.bind
  let delayed=false
  join.bind=async(w,assigned)=>{
    await bind(w,assigned)
    w.alter=(name,value)=>{
      if(!delayed&&name==='practiceRows'&&value.value.some(r=>r.talon_title==='notice')){
        delayed=true
        for(let i=0;i<5000;i++) w.now()
      }
      return value
    }
  }
  const r=await simulate({source,scripts,makePage,join,interruptRemoval:true})
  assert.equal(r.code,'OK')
  assert.ok(delayed)
  const o=r.results.find(x=>x.id==='M1').observations
  assert.equal(o.delays[0],1)
  assert.ok(o.replyTimes[0]<5000,JSON.stringify([o.arrivals[0],o.replyTimes[0]]))
})
