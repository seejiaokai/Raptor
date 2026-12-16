import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {url} from './fixtures.mjs'

const file='./fable-fixread-408.test.mjs?seat2'
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==new URL(file,import.meta.url).href) return r
  return {...r,source:String(r.source).replace("import test from 'node:test'",'const test=()=>{}')+
    '\nexport {chain}'}
}})
const fixture=import(file).finally(()=>hook.deregister())

async function member(t) {
  const {chain}=await fixture
  const o={}
  const s=await chain(t,false,o)
  await s.run('signin')
  await s.run('first-look')
  await s.run('signin-data')
  const users=s.w.replies.more.value
  s.w.replies.more.value=[]
  await s.run('before-record')
  s.w.replies.more.value=users
  await s.run('signin','B')
  return {...s,o,store:s.w.store}
}

test('B assisted retry stops as interrupted if A closes during the prompt',async t=>{
  const {run,o,store,open,opened,arrivals}=await member(t)
  await run('signin-data','B')
  const stamps=store.get('signins')
  delete stamps.B.data
  store.put('signins',stamps)
  opened.length=arrivals.length=0
  let closing
  o.interactive=true
  Object.defineProperty(o,'waited',{set(){closing=open.admin().context.close()}})
  const error=await run('observe','B').catch(e=>e)
  assert.ok(closing)
  await closing
  assert.ok(open.admin().page.isClosed())
  assert.deepEqual(opened,['A','B'])
  assert.ok(arrivals.some(([a,m,u])=>a==='B'&&m==='POST'&&u===url+'/'))
  assert.deepEqual(store.get('signins'),stamps)
  assert.equal(store.get('observations')?.B,undefined)
  assert.deepEqual([error.code,error.letter],['INTERRUPTED','A'],error.message)
})

