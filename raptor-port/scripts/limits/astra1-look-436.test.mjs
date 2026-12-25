import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {openWork} from './limits-guard-live.mjs'
import {approve,url} from './fixtures.mjs'
import {fixtures,mark} from './limits-live-standin.mjs'

// Import just the existing local server and its setup, unchanged.
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==new URL('./fable-fixread-408.test.mjs?fixture',import.meta.url).href) return r
  const s=String(r.source)
  return {...r,source:s.slice(0,s.indexOf('// F1'))+
    s.slice(s.indexOf('function certificate'),s.indexOf('// F2'))+'export {chain}'}
}})
const fixture=import('./fable-fixread-408.test.mjs?fixture')
  .finally(()=>hook.deregister())
async function start(t,o={}){
  const {chain}=await fixture
  const s=await chain(t,false,o)
  await s.run('signin')
  await s.run('first-look')
  return s
}

test('a failed repeat look retires the address',async t=>{
  const o={}, {run,arrivals}=await start(t,o)
  o.reading={address:'https://another.invalid'}
  await assert.rejects(run('first-look'),{code:'BINDING_MISMATCH'})
  arrivals.length=0
  const code=await run('signin-data').then(()=> 'DONE',e=>e.code)
  assert.deepEqual([code,arrivals.filter(x=>x[2].startsWith(url+'/'))],
    ['DEST_NOT_CONFIRMED',[]])
})

test('a wrong account on renewal retires the data stamp',async t=>{
  const o={}, {run,w,arrivals}=await start(t,o)
  w.replies.more.value=[]
  await run('signin-data')
  Object.assign(o,{expired:'RetrieveCurrentOrganization',renew:true,probes:[],silent:true,swap:true})
  arrivals.length=0
  await assert.rejects(run('before-record'),{code:'BINDING_MISMATCH'})
  assert.ok(arrivals.some(x=>x[1]==='POST'&&x[2]===url+'/'))
  arrivals.length=0
  const code=await run('before-record').then(()=> 'DONE',e=>e.code)
  assert.deepEqual([code,arrivals.some(x=>x[2]===fixtures.WhoAmI.url)],
    ['SIGNIN_NEEDED',false])
})

test('an unopened box cannot prove a missing label',async t=>{
  const o={}, {run,w}=await start(t,o)
  o.fault='disabled'
  await assert.rejects(run('first-look'),{code:'LOOK_CONTROL'})
  const row=w.store.entries('looks').flat().at(-1)
  assert.equal(row.stage,'settings')
  assert.ok(!Object.values(row.labels??{}).includes('missing'))
})

test('a refusal without a shape still counts',async t=>{
  const o={}, {io,w,arrivals,open,source}=await start(t,o)
  o.endpoint='https://signin.invalid/reply'
  await open('A',{})
  const {page}=open.admin()
  // The made-up page asks for its environment by itself as it loads, and the stop refuses that too. On a busy PC that
  // refusal came only once the look had begun, and was counted in it (2, not 1). So the look waits until it is over: what
  // is counted then is the look's own request, once, and nothing else.
  const ofThePage=page.waitForEvent('requestfailed',r=>r.url()===fixtures.environment.url)
  await openWork(io,'A')
  await ofThePage
  const failed=page.waitForEvent('requestfailed',r=>r.url()===o.endpoint)
  await assert.rejects(source.details('A'),{code:'LOOK_BOX'})
  await failed
  assert.deepEqual(await page.evaluate(()=>trace.clicks),['Settings','Session details'])
  assert.ok(!arrivals.some(x=>x[2]===o.endpoint))
  assert.equal(w.store.entries('looks').flat().at(-1).refused,1)
})

test('B18 rejects approved old host fields before launch',async t=>{
  const {run,w,opened}=await start(t)
  await approve(w)
  const h=w.store.get('hosts')
  h.fields={maker:{directory:'#d',control:'#c',environment:'#e',tenant:'#t',work:'#w'},player:{}}
  w.store.put('hosts',h)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(h)})
  opened.length=0
  const code=await run('signin').then(()=> 'DONE',e=>e.code)
  assert.deepEqual([code,opened],['HOSTS_CHANGED',[]])
})

test('one look cannot leave two outcomes after a write error',async t=>{
  const {w,io,open,source}=await start(t)
  await open('A',{})
  await openWork(io,'A')
  const save=w.store.put
  w.store.put=(k,v)=>{
    if(k.startsWith('looks:')) {w.store.put=save;throw Error('write failed')}
    save(k,v)
  }
  const n=w.store.entries('looks').flat().length
  await assert.rejects(source.details('A'))
  const clicks=await open.admin().page.evaluate(()=>trace.clicks)
  assert.deepEqual(clicks,['Settings','Session details'])
  assert.ok(w.store.entries('looks').flat().length-n<=1)
})
