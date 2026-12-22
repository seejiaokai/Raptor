import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import {Refusal,need,after,fingerprint} from './limits-lib.mjs'
import {outcome} from './limits-privacy.mjs'
import {guard} from './limits-guard.mjs'
import {keepProfile,profileAt} from './limits-guard-live.mjs'
import {liveIO,visit} from './limits-live.mjs'

async function run(mode) {
  const {store,readPrivate}=prepare(sample())
  const list=store.get('firstLook'),origin='https://relay.example.invalid'
  list.hosts.push({origin,kind:'relay'})
  store.put('firstLook',list)
  store.put('lists',{...store.get('lists'),firstLook:mark(list),
    relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(origin)}})
  const lines=[],on={},noop=()=>{},process={argv:['node','test','first-look']}
  const root=['held','quick'].includes(mode)
  let route,closing,held=false
  async function openProfile(io,a) {
    const g=guard(io,a)
    const page={on:noop,isClosed:()=>false,url:()=>'about:blank',mainFrame:()=>frame,
      async goto(url) {
        if(mode==='trip') return on.serviceworker()
        if(!root) throw Error('no answer')
        const req={url:()=>url,frame:()=>frame,isNavigationRequest:()=>true,
          method:()=>'GET',headers:()=>({}),postData:()=>null}
        on.request(req)
        void route({request:()=>req,abort:noop,fetch:async()=>({status:()=>302,
          headersArray:()=>[{name:'Location',value:'/home'}]}),
          fulfill:()=>{held=true;if(mode==='held')return new Promise(()=>{})}})
        await new Promise(resolve=>setImmediate(resolve))
        throw Error("navigation timed out")
      }}
    const frame={page:()=>page}
    const ctx={pages:()=>[page],on:(k,v)=>on[k]=v,route:(_,fn)=>route=fn,routeWebSocket:noop,
      close:()=>closing??=(root?Promise.resolve():Promise.reject(Error('close')))}
    await g.attach(ctx)
    return keepProfile(io,a,ctx,g)
  }
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=src.slice(src.indexOf('const parked='),src.indexOf('export async function visit'))+
    src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records'))
      .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
      .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  await runInNewContext('(async()=>{'+body+'})()',{process,need,after,Refusal,outcome,visit,profileAt,
    log:x=>lines.push(x.split(' ').slice(0,2).join(' ')),practiceStore:()=>store,
    diskInputs:()=>({store,readPrivate}),fixture:()=>({openProfile}),tellOwner:noop,
    localRemoval:()=>({}),profileFolder:noop,liveIO:(d,p)=>Object.assign(liveIO(d,p),
      {proveDatabase:async()=>{throw new Refusal('ACCOUNT','A')}})})
  if(root) assert.ok(held)
  return [store.entries('looks').flat().map(x=>x.code),lines]
}
test('reason before close',async()=>assert.deepEqual(await run('close'),
  [['NO_REPLY'],['STOPPED NO_REPLY','FAILED INTERNAL']]))
test('one failed close reported once',async()=>assert.deepEqual(await run('trip'),
  [['UNROUTED'],['FAILED UNROUTED','FAILED INTERNAL']]))
for(const mode of ['quick','held'])
test(mode+' handoff reaches the next check',async()=>assert.deepEqual(await run(mode),
  [['ACCOUNT'],['STOPPED ACCOUNT']]))
