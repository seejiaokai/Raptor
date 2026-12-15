import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {rehearsal} from './limits-rehearsal.mjs'
import {gateRecord} from './limits-live-standin.mjs'
import {need,Refusal} from './limits-lib.mjs'
import {outcome} from './limits-privacy.mjs'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs']
  .map(f=>[f,read('file:///D:/raptor-work/398-db-limits/harness-src/'+f)]))

async function timing(back=false){
  const rows=[],messages=[]
  let pc=10000
  return (await scripts.M1({event:'event',now:()=>pc,skewMs:{low:0,high:1000},messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc,i=rows.length
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:pc+950})
      const createdon=i<2?new Date(pc+(i?850:50)).toISOString():undefined
      pc+=back&&!i?-10:50
      return {status:'success',id:row.id,row,sentAt,replyAt:pc,createdon}
    },
    deliver(){pc+=1000},fresh:()=>rows[0],scan:()=>rows,reopen(){},flowEvidence(){}
  })).observations
}

test('M1 needs one offset for both creation stamps',async()=>{
  const o=await timing()
  assert.deepEqual([o.deliveryTime,o.deliverySpread],['unmeasured','unmeasured'])
})

test('M1 cannot reply before the run starts',async()=>{
  const o=await timing(true)
  assert.equal(o.replyTimes[0],'unmeasured')
})

test('C3 cannot credit repair with a wrong signature in the final read',async()=>{
  let scans=0
  const C3=(x,f)=>scripts.C3({...x,async scan(a,t,p){
    const rows=await x.scan(a,t,p)
    if(t===x.event&&p==='publish 1/'&&++scans===2)
      rows.find(r=>r.data.title===p+' one').data.title=p+' wrong'
    return rows
  }},f)
  const r=await simulate({source,makePage,scripts:{...scripts,C3},until:'C3'})
  assert.equal(scans,2)
  assert.equal(r.code,'ROW',JSON.stringify(r.results.at(-1)))
})

function joined(setup){
  const mark={by:'Opus',date:'2026-12-15'}
  const join=rehearsal('setup',gateRecord('A','the documented interface'),
    {...mark,who:'owner',captureUnreadable:mark,steps:['Remove test entry']})
  const run=join.run
  join.run=(w,...args)=>{setup(w);return run(w,...args)}
  return simulate({source,makePage,scripts,join,interruptRemoval:true})
}

test('C3 duration includes work before approval',async()=>{
  let spent=0
  const r=await joined(w=>{
    const now=w.now,probe=w.probe
    w.now=()=>now()+spent
    w.probe=(...args)=>{
      if(!spent&&w.store.get('driver')?.results?.at(-1)?.id==='C1') spent=10000
      return probe(...args)
    }
  })
  assert.equal(spent,10000)
  const c=r.report.find(t=>t.id==='C3')
  assert.ok(c.duration>=spent,JSON.stringify(c))
})

test('C3 switch-off error cannot erase an unconfirmed send',async()=>{
  let failed=false,closed=false
  await assert.rejects(joined(w=>{
    const flow=w.flow
    w.flow=async id=>{
      const f=await flow(id)
      if(id==='C3'&&!f.service.wrapped){
        f.service.wrapped=true
        const off=f.service.switchOff
        f.service.switchOff=async()=>{
          await off()
          if(failed){closed=true;throw new Refusal('HIS_CLICK')}
        }
      }
      return f
    }
    w.scripts={...scripts,C3(){
      failed=true
      throw Object.assign(new Refusal('SENT_UNCONFIRMED'),{status:'FAILED'})
    }}
  }),e=>{
    assert.ok(failed&&closed)
    assert.equal(e.cause.code,'SENT_UNCONFIRMED')
    return true
  })
})

test('observe C missing the required A sign-in names A',async()=>{
  const src=read('./limits-live.mjs')
  const body=src.slice(src.indexOf('const personalSteps='),src.indexOf('// 6b records'))
    .replace('export async function visit','async function visit')
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  const noop=()=>{},store={get:noop}
  let line
  await runInNewContext('(async()=>{'+body+'})()',{
    process:{argv:['node','test','observe','C']},need,Refusal,outcome,log:v=>line=v,
    practiceStore:()=>store,diskInputs:noop,liveIO:()=>({store,signinOption:noop}),
    fixture:()=>({}),localRemoval:()=>({}),profileAt:noop,waitForOwner:noop,approvedList:()=>({})
  })
  assert.equal(line,'STOPPED SIGNIN_NEEDED A 0 results/')
})
