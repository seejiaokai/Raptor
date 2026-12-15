import test from 'node:test'
import assert from 'node:assert/strict'
import {staged} from './fixtures.mjs'
import {ready} from './limits-kit-fixture.mjs'
import {Refusal} from './limits-lib.mjs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'

test('send keeps a refusal when its note cannot be recorded',async()=>{
  const w=await staged()
  w.discover=()=>null
  w.save=()=>{throw Error('disk full')}
  const r=await w.command('push','--first')
  assert.equal(w.sends.length,0)
  assert.equal(r.code,'DISCOVERY')
  assert.match(w.logs.at(-1),/^FAILED INTERNAL A /)
})

test('send keeps a timeout if the follow-up inventory fails',async()=>{
  const w=await staged()
  w.before=()=>{
    w.apps=()=>{throw new Refusal('INVENTORY','A')}
    return {status:1,timedOut:true}
  }
  const r=await w.command('push','--first')
  assert.equal(w.sends.length,1)
  assert.equal(r.code,'SEND_FAILED')
  assert.match(w.logs.at(-1),/^FAILED INVENTORY A /)
})

test('kit keeps an interrupted installation if recording the inventory fails',async()=>{
  const w=await ready(),put=w.store.put.bind(w.store)
  w.effect=()=>{throw Error('interrupted')}
  w.store.put=(k,v)=>{if(k==='after') throw Error('disk full');return put(k,v)}
  const r=await w.k.run(['make'],w.token)
  assert.equal(w.store.get('installation').status,'started')
  assert.equal(r.code,'INSTALL_INTERRUPTED')
  assert.match(w.logs.at(-1),/^FAILED INTERNAL A /)
})

test('C1 both dispatch gaps survive replies in reverse order',async()=>{
  let pc=0,row,id=0
  const x={day:'day',capabilities:{conditional:true},now:()=>++pc,
    create:(table,title)=>({table,action:'create',data:{title}}),
    read:()=>({status:'success',row}),fresh:()=>row,
    async write(a,cmd){
      const sentAt=++pc
      row={table:'day',id:cmd.id??++id,data:cmd.data,version:++pc}
      const reply={status:'success',row,id:row.id,sentAt}
      if(cmd.action==='change'&&a==='B') await new Promise(r=>setImmediate(r))
      return reply
    },
    async race(order,read,save){
      const before=await Promise.all(order.map(read))
      return Promise.all(order.map((a,i)=>save(a,before[i])))
    }}
  const {observations:o}=await scripts.C1(x)
  const t=o.trials[0]
  assert.deepEqual(t.gaps,t.readings.map(r=>r.sentAt-r.checked))
})

test('closing the kit readings keeps a cancelled confirmation',async t=>{
  const {boxed,modes}=await import('./limits-kit-fixture.mjs')
  const {consoleRun}=await import('./limits-kit.mjs')
  const w=await boxed(t)
  await w.open()
  const get=w.store.get.bind(w.store)
  let closing=false
  w.confirmKey=()=>{closing=true;return false}
  w.store.get=k=>{
    if(closing&&k==='readings'){closing=false;throw Error('disk offline')}
    return get(k)
  }
  const r=await consoleRun(['signin',modes.make],w)
  assert.equal(w.calls.length,0)
  assert.equal(r.code,'CONSOLE')
  assert.match(w.logs.at(-1),/^FAILED INTERNAL A /)
})

test('C2 names the refused writer when the other reply is a duplicate',async()=>{
  const row={table:'item',id:'trial',owner:'B',data:{title:'chosen'}}
  let raced=false
  await assert.rejects(scripts.C2({item:'item',chosen:p=>p[0]==='trial'?'trial':'next',
    create:(table,title)=>({table,data:{title}}),
    write:()=>({status:'success',id:row.id,row}),scan:()=>[row],fresh:()=>row,
    race(){
      raced=true
      return [{status:'duplicate',id:'next'},{status:'privilege',id:'next'}]
    }}),{code:'ROW',letter:'C'})
  assert.ok(raced)
})

test('T1 an out-of-range server time is a bad reading from C',async()=>{
  const day='2026-12-16'
  await assert.rejects(scripts.T1({time:()=>({day,server:1e16}),dateIn:()=>day}),
    {code:'ROW',letter:'C'})
})

test('the committed C2 substitution proof reaches the independent scan',async()=>{
  const {readFileSync}=await import('node:fs')
  const src=readFileSync(new URL('./astra-read-408.test.mjs',import.meta.url),'utf8')
  const i=src.indexOf("test('408 C2 ")
  let scanned=false
  const watch={C2:x=>scripts.C2({...x,scan(...a){scanned=true;return x.scan(...a)}})}
  await Function('test','scripts','assert','return '+src.slice(i,src.indexOf('\ntest(',i)))(
    (_,fn)=>fn(),watch,assert)
  assert.ok(scanned)
})
