import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {prepare,sample,gateRecord} from './limits-live-standin.mjs'
import {visit} from './limits-live.mjs'
import {Refusal} from './limits-lib.mjs'
import {rehearsal} from './limits-rehearsal.mjs'

const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs']
  .map(n=>[n,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+n,import.meta.url),'utf8')]))

test('M1 two creation seconds require incompatible clock differences',async()=>{
  const rows=[],messages=[]
  let pc=10900
  const {observations:o}=await scripts.M1({event:'event',
    messages,now:()=>pc,skewMs:{low:0,high:1000},
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      const createdon=['1970-01-01T00:00:10Z','1970-01-01T00:00:12Z'][rows.length]
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:pc+1100})
      pc+=100
      return {status:'success',id:row.id,row,sentAt,replyAt:sentAt+50,createdon}
    },
    fresh:()=>rows[0],reopen(){},scan:()=>rows,deliver(){pc+=2000},flowEvidence(){}
  })
  assert.deepEqual([o.deliveryTime,o.deliverySpread],['unmeasured','unmeasured'])
})

test('C3 cannot credit recovery with a duplicate signature in place of a missing one',async()=>{
  let changed=false
  const C3=(x,s)=>scripts.C3({...x,async scan(a,t,p){
    const rows=await x.scan(a,t,p)
    if(t===x.event&&p==='publish 1/'&&rows.some(r=>r.data.title===p+'finished')){
      rows.find(r=>r.data.title===p+' two').data.title=p+' one'
      changed=true
    }
    return rows
  }},s)
  const r=await simulate({source,makePage,scripts:{...scripts,C3},until:'C3'})
  assert.ok(changed)
  assert.equal(r.code,'ROW',JSON.stringify(r.results.at(-1)))
})

test('C3 switch-off error cannot replace an unconfirmed send',async()=>{
  const mark={by:'Opus',date:'2026-12-15'}
  const join=rehearsal('setup',gateRecord('A','the documented interface'),
    {...mark,who:'owner',captureUnreadable:mark,steps:['Remove test entry']})
  const run=join.run
  let sent=false,attempted=false
  join.run=(w,...args)=>{
    const flow=w.flow
    w.flow=async id=>{
      const f=await flow(id),off=f.service.switchOff
      f.service.switchOff=async()=>{
        if(!sent) return off()
        attempted=true
        throw Object.assign(new Refusal('DATA_SIGNIN_NEEDED'),{letter:'A'})
      }
      return f
    }
    return run(w,...args)
  }
  const C3=()=>{sent=true;throw new Refusal('SENT_UNCONFIRMED')}
  await assert.rejects(simulate({source,makePage,join,scripts:{...scripts,C3}}),e=>{
    assert.ok(sent&&attempted)
    assert.equal(e.cause.code,'SENT_UNCONFIRMED')
    assert.equal(e.cause.status,'FAILED')
    return true
  })
})

test('observe C must identify a missing prerequisite sign-in for A',async()=>{
  const w=prepare(sample())
  await assert.rejects(visit(w,new Map(),'observe','C',assert.fail),e=>{
    assert.equal(e.code,'SIGNIN_NEEDED')
    assert.equal(e.letter??'C','A')
    return true
  })
})
