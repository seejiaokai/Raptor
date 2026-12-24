// The practice tables by instruction, part 4 (D4526): the real waits. A clock that a test sets does not move the browser library's
// own limit, so these answers are really slow. The set-up is that of limits-tables-step-window.test.mjs; its tests do not run here.
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {id} from './fixtures.mjs'

const file=new URL('./limits-tables-step-window.test.mjs?slow',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==file.href) return result
  const from="import test,{after} from 'node:test'\nimport assert",source=String(result.source)
  assert.equal(source.split(from).length,2,'once')
  return {...result,source:source.replace(from,()=>'const test=()=>{},after=globalThis.slowAfter\nimport assert')+'\nexport {codeOf,itemId,journalAt}'}
}})
globalThis.slowAfter=after
const {ready,codeOf,itemId,journalAt}=await import(file.href).finally(()=>hook.deregister())

const limit={timeout:300000},slow=ms=>new Promise(done=>setTimeout(done,ms))
test('T1 an instruction and a read of the tables whose answers take 33 seconds pass',limit,async t=>{
  let got
  const s=await ready(t,'make',async({make,read})=>{
    got=[await make(3),(await read()).status]
  },{journal:journalAt(3),answer:()=>slow(33000)})
  assert.deepEqual(await s.run(),['DONE'])
  assert.deepEqual([got,s.seen.length],[[{status:204,code:undefined,id:itemId(1)},200],2])
})
test('T2 a delete that takes 33 seconds passes; a read of the tables is given up after a minute, and trips the stop',limit,async t=>{
  let got,took
  const s=await ready(t,'remove',async({remove,read})=>{
    got=await remove(3)
    const from=performance.now()
    await read().finally(()=>{took=performance.now()-from})
  },{journal:journalAt(9),async answer(x) {
    if(x.method==='GET') return null
    await slow(33000)
  }})
  assert.deepEqual(await s.run(),['FAILED REQUEST_UNCERTAIN','STOPPED NO_REPLY'])
  assert.equal(got.status,204)
  assert.ok(took>59000&&took<75000,String(took))
})
test('T3 in a first look and in bind an answer is still given up after half a minute',limit,async t=>{
  for(const look of [null,{word:'bind',letter:'A'}]) {
    let took,waiting=false
    const s=await ready(t,'make',async({ask})=>{
      await ask('WhoAmI')
      waiting=true
      const from=performance.now()
      await ask('WhoAmI').finally(()=>{took=performance.now()-from})
    },{look,at:x=>waiting&&x.label==='practice GET /api/data/v9.2/WhoAmI'})
    assert.deepEqual(await s.run(),['FAILED REQUEST_UNCERTAIN','STOPPED NO_REPLY'])
    assert.ok(took>29000&&took<45000,String(took))
  }
})
