import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Refusal,after} from './limits-lib.mjs'
import {staged} from './fixtures.mjs'
import {simulate} from './limits-standin.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {scripts,timing} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {rehearsal} from './limits-rehearsal.mjs'
import {gateRecord} from './limits-live-standin.mjs'

test('a failed tool note keeps the application prerequisite',async()=>{
  const w=await staged('bring-in')
  w.before=()=>({status:1,requiresApp:true})
  assert.equal((await w.command('add-table','talon_day')).code,'APP_REQUIRED')
  const v=await staged('bring-in')
  v.before=()=>({status:1,requiresApp:true})
  let notes=0
  v.save=()=>{if(++notes===1) throw Error('disk')}
  const r=await v.command('add-table','talon_day')
  assert.deepEqual(r.later.map(x=>x.code),['INTERNAL'])
  assert.equal(r.code,'APP_REQUIRED')
})

test('a sent change keeps both its inventory and receipt errors',async()=>{
  const source=readFileSync(new URL('./limits-guard.test.mjs',import.meta.url),'utf8')
  const rig=source.slice(source.indexOf('import { EventEmitter'),source.indexOf('async function refuses'))
    .replace("import { chromium } from 'playwright'",'')
    .replaceAll("from './","from '"+new URL('.',import.meta.url).href)
  const {browser,id,maker,base,permissionTable}=await import('data:text/javascript,'+
    encodeURIComponent(rig+'export {browser,id,maker,base,permissionTable}'))
  const w=await browser(),target={kind:'role',name:'Talon none',data:permissionTable().roles.none.rights}
  w.reply={id:id(81)}
  await assert.rejects(w.g.operate(w.page,'make role',target,async()=>{
    await w.request({method:'POST',url:maker+base+'/role',
      body:{environment:id(1),organisation:id(7),name:target.name,data:target.data}})
    w.list=()=>{throw new Refusal('INVENTORY','A')}
    w.store.put=()=>{throw Error('disk')}
  }),e=>{
    assert.equal(w.sent.length,1)
    assert.equal(e.code,'SENT_UNCONFIRMED')
    assert.deepEqual(e.later.map(x=>x.code),['INVENTORY','INTERNAL'])
    return true
  })
})

test('a sign-in stop at the checkpoint keeps the count on the first line',async()=>{
  const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs','timing.mjs']
    .map(n=>[n,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+n,import.meta.url),'utf8')]))
  const join=rehearsal('setup',gateRecord('A','the documented interface'),
    {by:'Opus',date:'2026-12-15',who:'owner',captureUnreadable:{by:'Opus',date:'2026-12-15'},steps:['Select the test entry and remove it.']})
  const bind=join.bind,lines=[]
  join.bind=async(w,...args)=>{
    await bind(w,...args)
    w.log=line=>lines.push(line)
    const record=w.record
    w.record=async row=>{
      await record(row)
      if(row.id==='G1') w.inventoryNow=()=>{throw new Refusal('DATA_SIGNIN_NEEDED','A')}
    }
  }
  await assert.rejects(simulate({source,scripts,makePage,join}),e=>e.cause?.code==='DATA_SIGNIN_NEEDED')
  assert.match(lines.at(-1),/^FAILED DATA_SIGNIN_NEEDED A 1 /)
  assert.match(lines.at(-2),/^FAILED DATA_SIGNIN_NEEDED A 1 /)
})

test('an unexpected round startup error comes before a closing failure',async()=>{
  const src=readFileSync(new URL('./limits-live.test.mjs',import.meta.url),'utf8')
  const fixture=src.slice(src.indexOf('async function runWithProfiles'),src.indexOf("test('6a12 a close"))
    .replace('driverIO:()=>io','driverIO:()=>{throw Error("startup")}')
  const run=Function('after','readFileSync','base',fixture.replaceAll('import.meta.url','base')+';return runWithProfiles')(after,readFileSync,import.meta.url)
  const {events}=await run(['round'],undefined,new Refusal('ACCOUNT','B'))
  assert.deepEqual(events,['STOPPED INTERNAL A 0 results/','FAILED ACCOUNT B 0 results/'])
})

test('unsupported precision does not mean contradictory clocks',()=>{
  const tick=timing.clock()
  const r=timing.delivery(0,tick(10000),tick(10020),[
    {sentAt:10000,dispatch:10000,reply:10010,createdon:'1970-01-01T00:00:10.0045Z',arrival:10012}])
  assert.equal(r.delays[0],'unmeasured')
  assert.deepEqual(r.inconsistentSaves,[])
  assert.doesNotMatch(r.clocks,/inconsistent/i)
})
