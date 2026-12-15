import test from 'node:test'
import {after} from './limits-lib.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'

test('M1 needs one possible clock difference for the batch',async()=>{
  let pc=10000
  const rows=[],messages=[]
  const {observations:o}=await scripts.M1({event:'event',
    now:()=>pc,skewMs:{low:0,high:1000},messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:pc+(rows.length===1?100:900)})
      pc+=100
      return {status:'success',id:row.id,row,sentAt,replyAt:pc}
    },
    fresh:()=>rows[0],reopen(){},scan:()=>rows,flowEvidence(){}
  })
  assert.equal(messages[0].at-10000,100)
  assert.equal(messages.at(-1).at-pc,800)
  assert.deepEqual([o.deliveryTime,o.deliverySpread],['unmeasured','unmeasured'])
})

for(const [op,arg] of [['send','check'],['kit','make']])
  test(op+' waits for the last inventory read before closing A',async()=>{
    const events=[]
    const run=async()=>{
      await new Promise(resolve=>setImmediate(resolve))
      events.push('inventory')
      return 'done'
    }
    const noop=()=>{}
    const io={signinOption:noop,profileIO:noop,paths:{},session:()=>({user:1,organisation:2})}
    const handle={close(){events.push('close')}}
    let opened=false
    // Exercise the private command dispatcher with offline dependencies only.
    const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
    const body=src.slice(src.indexOf('async function command(argv)'),src.indexOf('if(import.meta.main)'))
      .replaceAll('await import(','await fixture(')
    const command=runInNewContext('('+body+')',{
      after,visits:[],personalSteps:[],need:assert.ok,matches:assert.ok,
      practiceStore:()=>({get:noop}),diskInputs:noop,liveIO:()=>io,
      current:()=>({accounts:{A:{user:1}},destination:{organisation:2}}),
      profileAt:(_,a)=>opened&&a==='A'?handle:undefined,
      fixture:()=>({openProfile(){opened=true;return handle},run,kit:()=>({run}),diskKit:noop}),
      profileFolder:noop,openWork:noop,checkMaker:noop,localRemoval:()=>({}),
      sendServices:noop,requireSend:noop,log:noop,results:null,discover:noop
    })
    assert.equal(await command([op,arg]),'done')
    assert.deepEqual(events,['inventory','close'])
  })

test('makerReadings returns just the completion result',async t=>{
  const {boxed}=await import('./limits-kit-fixture.mjs')
  const {keepProfile,makerReadings}=await import('./limits-guard-live.mjs')
  const w=await boxed(t)
  const guard={...w.b.g,async readings(page){
    const service=await w.b.g.readings(page)
    await service.close()
    return service
  }}
  const {readPolicy}=await import('./limits-guard-live.mjs')
  const io={store:w.store}
  io.policy=readPolicy(io,'A')
  const handle=keepProfile(io,'A',{pages:()=>[w.b.page],close(){}},guard)
  t.after(()=>handle.close())
  const result=await makerReadings(io,'A')
  assert.equal(typeof result?.close,'undefined')
  // An explicit shutdown without the exchange is also incomplete (6a.11).
  assert.equal(result,'NO_READING')
})
