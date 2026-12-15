import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {boxed} from './limits-kit-fixture.mjs'
import {after,need} from './limits-lib.mjs'
import {keepProfile,readPolicy,makerReadings,profileAt} from './limits-guard-live.mjs'
import {lifetime} from './limits-readings.mjs'

function dispatcher(io,extra) {
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=src.slice(src.indexOf('async function command(argv)'),src.indexOf('if(import.meta.main)'))
    .replaceAll('await import(','await fixture(')
  const noop=()=>{}
  return runInNewContext('('+body+')',{
    after,visits:['bind'],personalSteps:[],need,matches:assert.ok,
    practiceStore:()=>io.store,diskInputs:noop,liveIO:()=>io,
    current:()=>({accounts:{A:{user:1}},destination:{organisation:2}}),
    fixture:()=>({}),profileAt,localRemoval:()=>({}),checkMaker:noop,
    makerReadings,...extra
  })
}

test('readings cannot finish successfully without a single reading',async t=>{
  const w=await boxed(t)
  const io={store:w.store,signinOption(){},session:()=>({user:1,organisation:2})}
  io.policy=readPolicy(io,'A')
  t.mock.timers.enable({apis:['setTimeout']})
  const guard={async readings(page){
    const service=await w.b.g.readings(page)
    t.mock.timers.tick(lifetime)
    return service
  }}
  const h=keepProfile(io,'A',{pages:()=>[w.b.page],close(){}},guard)
  t.after(()=>h.close())
  const result=await dispatcher(io,{})(['readings']).catch(e=>e)
  assert.equal(w.store.get('readings').spent,true)
  assert.deepEqual(w.trace,[])
  assert.equal(result.code,'NO_READING')
})

test('bind closes B and C even if closing A fails',async()=>{
  const closed=[],failure=Error('close A')
  const io={store:{},signinOption(){},profileIO(){}}
  const run=dispatcher(io,{
    profileFolder:a=>a,waitForOwner(){},
    fixture:()=>({openProfile:(_,a)=>({async close(){
      closed.push(a)
      if(a==='A') throw failure
    }})}),
    visit:async(_,profiles,op,a,open)=>{
      io.profiles=profiles
      for(const letter of 'ABC') await open(letter,{})
    },
    profileAt:(_,a)=>io.profiles.get(a)
  })
  await assert.rejects(run(['bind']),e=>e===failure)
  assert.deepEqual(closed,['A','B','C'])
})

test('observe reports an unexplained inventory change by name',async()=>{
  const {difference}=await import('./limits-guard-live.mjs')
  const {outcome}=await import('./limits-privacy.mjs')
  assert.throws(()=>difference([],['new'],[]),e=>{
    assert.equal(e.code,'UNEXPLAINED_DIFFERENCE')
    assert.equal(outcome('STOPPED',e.code),'STOPPED UNEXPLAINED_DIFFERENCE A 0 results/')
    return true
  })
})
