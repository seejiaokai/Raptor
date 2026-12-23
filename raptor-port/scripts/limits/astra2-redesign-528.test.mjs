import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {setImmediate as turn} from 'node:timers/promises'
import {visit,liveReads} from './limits-live.mjs'
import {keepProfile,proofHosts} from './limits-guard-live.mjs'

const file=new URL('./limits-first-look-fix.test.mjs',import.meta.url)
const hook=registerHooks({load(u,c,nextLoad){
  const m=nextLoad(u,c)
  if(u!==file.href) return m
  return {...m,source:String(m.source)
    .replace("import test,{describe} from 'node:test'","const test=()=>{},describe=()=>{}")
    .replace('const w=world(),policy=', 'const w=shared??world(),policy=')
    +'\nlet shared; export {stepping,next,login,renew,world}; export function make(w,o,line){shared=w;return routed(o,line)}'}
}})
const {stepping,next,login,renew,world,make}=await import(file.href)
hook.deregister()

for(const when of ['steady','opening','last read','failed','finished','closed','live'])
test(when,async()=>{
  const w=world(),io=liveReads(w),ask=io.proveDatabase,before=proofHosts(w)
  const line={heard:{},asked:[]}
  let r,sent=0
  const open=async(a,o)=>{
    if(when==='opening') renew(w,'firstLook')
    r=make(w,o,line)
    await r.attach()
    r.tab.goto=async address=>{
      const q=r.req(address)
      r.heard.request(q)
      await r.send(q,{fetch:async()=>{sent++;return r.res(302,'/home')}})
      r.heard.requestfinished(q)
    }
    return keepProfile({...w,policy:r.policy},a,{pages:()=>r.tab.closed?[]:[r.tab]},r.g)
  }
  io.proveDatabase=async()=>{
    if(['closed','live'].includes(when)){
      r.tab.closed=when==='closed'
      line.next=async()=>{throw Error('session unavailable')}
      line.heard.close()
      await turn()
    }
    await ask()
    if(when==='last read'){
      const read=io.readPrivate
      let n=0
      io.readPrivate=()=>{n++;return read()}
      proofHosts(io)
      io.readPrivate=()=>{if(!--n) renew(w,'firstLook');return read()}
    }
    if(['failed','finished'].includes(when)){
      const q=r.file()
      r.heard.request(q)
      await r.send(q)
      assert.deepEqual(await r.g.readStates(),['refused'])
      r.heard['request'+when](q)
    }
  }
  const end=await visit(io,new Map(),'prove','A',open).then(()=>'DONE',e=>e.code)
  const changed=['opening','last read'].includes(when)
  assert.equal(proofHosts(w)!==before,changed)
  const trip=when==='finished'?'REQUEST_UNCERTAIN':when==='live'?'UNROUTED':undefined
  assert.deepEqual([end,sent,r.g.failed()],
    [changed?'FIRST_LOOK_CHANGED':trip??'DONE',when==='opening'?0:1,trip])
})

async function move(r,q,to){
  r.heard.request(q)
  await r.send(q,{fetch:async()=>r.res(302,login+'/'+to)})
  r.heard.requestfailed(q)
}
for(const late of [false,true]) test('cancel late='+late,{todo:late&&'accepted fault 6'},async()=>{
  const r=await stepping('signin'),p=Promise.withResolvers()
  r.tab.goto=()=>p.promise
  await move(r,next.signin(r),'old')
  r.tab.goto=async()=>{}
  const old=Object.assign(r.req(login+'/old'),{failure:()=>({errorText:'net::ERR_ABORTED'})})
  r.heard.request(old)
  r.heard.requestfailed(old)
  const press=()=>move(r,next.signin(r),1)
  if(late) await press()
  p.reject(Error('page.goto: net::ERR_ABORTED'))
  await turn()
  if(!late) await press()
  for(let i=1;i<5;i++) await move(r,r.req(login+'/'+i),i+1)
  assert.equal(await r.code(()=>r.policy.stopped()),'passed')
  await move(r,r.req(login+'/5'),6)
  assert.equal(await r.code(()=>r.policy.stopped()),'FORM')
})
for(const path of ['next','net::ERR_ABORTED']) test('timeout '+path,{todo:path!=='next'&&'accepted fault 5'},async()=>{
  const r=await stepping('signin')
  r.tab.goto=async url=>{throw Error('page.goto: Timeout 30000ms exceeded.\nCall log:\n - navigating to "'+url+'"')}
  await move(r,next.signin(r),path)
  await turn()
  assert.equal(await r.code(()=>r.policy.stopped()),'NO_REPLY')
})
