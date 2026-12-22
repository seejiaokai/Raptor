import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {keepProfile,proofHosts} from './limits-guard-live.mjs'
import {visit,liveReads} from './limits-live.mjs'

const file=new URL('./limits-first-look-fix.test.mjs',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==file.href) return r
  return {...r,source:String(r.source).replace("import test,{describe} from 'node:test'",
    "const test=()=>{},describe=()=>{}")+'\nexport {stepping,routed,next,renew,login}'}
}})
const {stepping,routed,next,renew,login}=await import(file.href)
hook.deregister()

function renewAt(w,n){
  const {get}=w.store
  w.store.get=k=>{
    if(k==='lists'&&--n===0) renew(w,'firstLook')
    return get(k)
  }
}
test('approval renewal inside the last check must stop sending and completion',async()=>{
  const s=await stepping('signin'),q=next.signin(s)
  s.heard.request(q)
  let sent=0
  const beforeSend=proofHosts(s.w)
  renewAt(s.w,8)
  await s.send(q,{fetch:async()=>{sent++;return s.res(200)}})
  assert.notEqual(proofHosts(s.w),beforeSend)
  const r=routed(),{w,tab,policy,g}=r
  const io=liveReads(w),before=proofHosts(w),ask=io.proveDatabase
  await r.attach()
  tab.goto=async address=>{
    const req=r.req(address)
    r.heard.request(req)
    await r.send(req,{fetch:async()=>r.res(302,'/home')})
    r.heard.requestfinished(req)
  }
  io.proveDatabase=async()=>{
    await ask()
    renewAt(w,3)
  }
  const open=async()=>keepProfile({...w,policy},'A',{pages:()=>[tab]},g)
  const end=await visit(io,new Map(),'prove','A',open).then(()=>'DONE',e=>e.code)
  assert.notEqual(proofHosts(w),before)
  assert.deepEqual([sent,end],[0,'FIRST_LOOK_CHANGED'])
})

test('last answer held while the browser is slow to take it',async()=>{
  const r=await stepping('again'),req=next.again(r)
  const held=Promise.withResolvers(),started=Promise.withResolvers()
  r.heard.request(req)
  const route=r.send(req,{fetch:async()=>r.res(302,'/home'),
    fulfill:()=>{started.resolve();return held.promise}})
  await started.promise
  await r.g.leave(r.tab)
  try {assert.deepEqual(await r.g.readStates(),[])}
  finally {held.resolve();await route}
})

test('one replaced redirect does not consume a hop',async()=>{
  async function chain(replace){
    const r=await stepping('signin')
    async function hop(i){
      const req=i>1?r.req(login+'/'+(i-1)):next.signin(r)
      r.heard.request(req)
      await r.send(req,{fetch:async()=>r.res(302,login+'/'+i),
        abort:async()=>{if(i===0) await hop(1)}})
      r.heard.requestfailed(req)
    }
    await hop(replace?0:1)
    for(let i=2;i<=5;i++) await hop(i)
    return [r.g.reason(),r.tab.opened.length]
  }
  assert.deepEqual(await chain(false),[undefined,5])
  assert.deepEqual(await chain(true),[undefined,5])
})
