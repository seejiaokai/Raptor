import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks,createRequire} from 'node:module'
import {approve,url} from './fixtures.mjs'
import {outcome} from './limits-privacy.mjs'

const file='./fable-fixread-408.test.mjs'
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==new URL(file,import.meta.url).href) return r
  const s=String(r.source)
  return {...r,source:s.slice(0,s.indexOf('// F1'))+
    s.slice(s.indexOf('function certificate'),s.indexOf('// F2'))+
    s.slice(s.indexOf('const fullFields='),s.indexOf('for(const key of [\'tenant\''))+
    'export {chain,fullFields,revise}'}
}})
const {chain,fullFields,revise}=createRequire(import.meta.url)(file)
hook.deregister()

const result=p=>p.then(()=>'DONE',e=>e.code)
const posted=a=>a.some(x=>x[1]==='POST'&&x[2]===url+'/')

async function start(t,o={}){
  const s=await chain(t,false,o)
  await s.run('signin')
  await s.run('first-look')
  await s.run('signin-data')
  return s
}

test('an inapplicable first look cannot strand a bound profile',async t=>{
  const {run,w,arrivals}=await start(t)
  await approve(w)
  revise(w,'hosts',h=>h.fields=fullFields)
  await run('signin-data')
  await assert.rejects(run('first-look'),{code:'NO_BINDING'})
  arrivals.length=0
  const code=await result(run('signin-data'))
  assert.deepEqual([code,posted(arrivals)],['DONE',true])
})

test('the advertised retry can reach the owner after expiry',async t=>{
  const o={}, {run,w,arrivals}=await start(t,o)
  w.replies.more.value=[]
  o.expired='WhoAmI'
  await assert.rejects(run('before-record'),e=>{
    assert.match(outcome(e.status,e.code,e.letter),/same command with --signin/)
    return true
  })
  assert.equal(w.store.get('signins').A.data,undefined)
  arrivals.length=0
  Object.assign(o,{interactive:true,renew:true,probes:[]})
  const code=await result(run('before-record'))
  assert.deepEqual([code,!!o.waited,posted(arrivals)],['DONE',true,true])
})
