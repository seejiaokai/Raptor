import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {fixtures} from './limits-live-standin.mjs'

// The committed fixture, unchanged, as a private copy whose own tests are not registered again.
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==new URL('./fable-fixread-408.test.mjs?astrafix1',import.meta.url).href) return r
  return {...r,source:String(r.source).replace("import test from 'node:test'",'const test=()=>{}')+
    '\nexport {checkedTabs,trace}'}
}})
const fixture=import('./fable-fixread-408.test.mjs?astrafix1').finally(()=>hook.deregister())

test('astra fix1 fresh look after a failed record read',async t=>{
  const {checkedTabs,trace}=await fixture
  const {w,g,page,player,arrivals}=await checkedTabs(t)
  const before=await trace(page)
  arrivals.length=0
  const get=w.store.get
  w.store.get=k=>{if(k==='pins') throw Error('read failed');return get(k)}
  try {await assert.rejects(g.check(player),/read failed/)}
  finally {w.store.get=get}
  assert.equal(arrivals.length,0)
  assert.deepEqual(await trace(page),before)
  await g.check(player)
  assert.equal(arrivals.filter(x=>x[2]===fixtures.WhoAmI.url).length,1)
  assert.deepEqual(await trace(page),{
    clicks:[...before.clicks,'Settings','Session details'],
    keys:[...before.keys,'Escape','Escape'],copies:0})
})
