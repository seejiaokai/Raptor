// Real guard, made-up pages and answers. Reopen the private store to check each command's effects.
import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pair,url} from './fixtures.mjs'
import {prepare,sample,mark,maker,home,makerPage} from './limits-live-standin.mjs'
import {guard} from './limits-guard.mjs'
import {addressKey,beforeKey,complete,keepProfile,readPolicy} from './limits-guard-live.mjs'
import {fingerprint,Refusal} from './limits-lib.mjs'
import {visit,liveIO,liveReads} from './limits-live.mjs'
import {privateStore} from './limits-local.mjs'
import {lookStep} from './limits-shapes.mjs'

function records(t,w) {
  const folder=mkdtempSync(join(tmpdir(),'limits-saves-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const disk=privateStore(folder),{get,put}=w.store
  // Keep the fixture's proposal list and fictional by-hand approvals. Only command records
  // use the disk. Reads of receipts must use the same store as writes on a retry.
  const onDisk=k=>/^(pins|cBefore|observations|signins|base|lookAddress|used|pending)(:|$)/.test(k)
  w.store.get=k=>onDisk(k)?disk.get(k):get(k)
  w.store.put=(k,v)=>{
    if(onDisk(k)) disk.put(k,v)
    put(k,v)
  }
  w.store.lock=disk.lock
  const entries=w.store.entries
  w.store.entries=k=>k==='used'?disk.entries(k):entries(k)
  return ()=>privateStore(folder)
}

// Stand in for the two dialogs and the database tab. Each reply still goes through the
// real read policy. A test can expire a read or trip another window after that reply.
async function windowFor(source,a,hooks,counts) {
  const {policy}=source,page=new EventEmitter(),context=new EventEmitter(),pages=[page]
  let panel=false,box=false
  function role(kind,{name}={}) {
    return {getByRole:role,or(){return this},waitFor(){},isEnabled:()=>true,isVisible:()=>true,
      count:()=>kind!=='dialog'?1:name==='Settings'?+panel:name==='Session details'?+box:+panel+box,
      click(){if(name==='Settings') panel=true;else box=true},
      press(){if(box) box=false;else panel=false},
      innerText:()=>makerPage(a).split('<pre>')[1].split('</pre>')[0]}
  }
  Object.assign(page,{getByRole:role,url:()=>maker+home,context:()=>context,goto:async()=>{}})
  async function read(path) {
    const info=policy.check({method:()=>'GET',headers:()=>({}),postData:()=>null,url:()=>path},false)
    const name=path.endsWith('WhoAmI')?'WhoAmI':path.includes('Organization')?'RetrieveCurrentOrganization':
      path.endsWith('=more')?'more':'systemusers'
    const key=a+' '+name,n=counts[key]=(counts[key]??0)+1
    const result=structuredClone(hooks.replies[name])
    if(name==='WhoAmI') result.UserId=pair(a).user
    await policy.reply(info,{status:()=>hooks.expire?.(a,name,n)?401:200})
    hooks.reply?.(a,name,n)
    return result
  }
  context.newPage=async()=>{
    let address='about:blank'
    return {context:()=>context,url:()=>address,close:async()=>{},evaluate:(_,path)=>read(path),
      async goto(dest) {
        address=dest
        if(dest===url+'/') return policy.reply({root:true,post:true},{status:()=>200})
        const body=await read(dest)
        return {status:()=>200,json:()=>body}
      }}
  }
  Object.assign(context,{pages:()=>pages.slice(),route:async()=>{},routeWebSocket:async()=>{},
    async close(){if(pages.pop()) page.emit('close')}})
  const g=guard(source,a)
  await g.attach(context)
  return {trip:()=>page.emit('worker',{}),handle:keepProfile(source,a,context,g)}
}

function setup(t,before=true) {
  const w=prepare(sample()),{store}=w,reopen=records(t,w),key=addressKey(w)
  const stamps={}
  for(const a of 'ABC') {
    const data=fingerprint([key,a,pair(a).directory,undefined])
    stamps[a]={maker:data,data}
  }
  store.put('signins',stamps)
  store.put('lookAddress',key)
  if(before) store.put('cBefore',{settings:beforeKey(complete(w)),added:false})
  const hosts=store.get('hosts')
  hosts.fields={maker:{look:lookStep},player:{commit:'abc',matched:'xyz'}}
  store.put('hosts',hosts)
  store.put('lists',{...store.get('lists'),hosts:mark(hosts)})
  delete w.standIn
  const profiles=new Map(),io=liveIO(w,profiles),windows={},hooks={replies:w.replies}
  async function run(op='bind',wait) {
    const counts={}
    async function open(a,options) {
      windows[a]=await windowFor(io.profileIO(a,options),a,hooks,counts)
      profiles.set(a,windows[a].handle)
      return windows[a].handle
    }
    try {
      await visit(io,profiles,op,'A',open,wait,wait?['--signin']:[])
      return ['DONE']
    } catch(error) {
      if(!(error instanceof Refusal)) throw error
      return [error.status??'STOPPED',error.code,error.letter,...(error.later??[])]
    } finally {
      for(const h of profiles.values()) await h.close()
      profiles.clear()
    }
  }
  async function give(attempt) {
    assert.deepEqual(await run(),['STOPPED','NOT_APPROVED',undefined])
    const proposal=store.entries('pending').find(x=>x.kind==='bindings'&&x.attempt===attempt)
    assert.ok(proposal)
    const approval=mark(proposal)
    assert.deepEqual(reopen().get('pending:'+approval.digest),proposal)
    store.put('given:'+approval.digest,approval)
    return proposal.value
  }
  function saved() {
    const disk=reopen()
    return [disk.get('pins'),!!disk.get('cBefore'),disk.get('signins'),disk.entries('used').length]
  }
  return {hooks,windows,run,give,saved,stamps}
}

for(const [number,read,spent] of [[1,2,1],[2,1,0]])
test('S'+number+' trip in C’s identity read '+read+' leaves no binding and '+spent+' spent approval(s)',async t=>{
  const {hooks,windows,run,give,saved,stamps}=setup(t)
  const proposed=await give(0)
  hooks.reply=(a,key,n)=>{if(a==='C'&&key==='WhoAmI'&&n===read) windows.B.trip()}
  assert.deepEqual([await run(),saved()],[['FAILED','UNROUTED','B'],[undefined,true,stamps,spent]])
  hooks.reply=undefined
  if(spent) {
    assert.deepEqual(await give(1),proposed)
    assert.deepEqual(saved(),[undefined,true,stamps,1])
  }
  assert.deepEqual(await run(),['DONE'])
  assert.deepEqual(saved(),[proposed,true,stamps,spent+1])
})

test('S3 no one-time record after a trip, a clean retry writes it',async t=>{
  const {hooks,windows,run,saved,stamps}=setup(t,false)
  hooks.replies.more.value=[]
  hooks.reply=(a,key,n)=>{if(key==='more'&&n===3) windows.A.trip()}
  assert.deepEqual([await run('before-record'),saved()],[['FAILED','UNROUTED','A'],[undefined,false,stamps,0]])
  hooks.reply=undefined
  assert.deepEqual(await run('before-record'),['DONE'])
  assert.deepEqual(saved(),[undefined,true,stamps,0])
})

test('S4 the first look cannot confirm an address after a trip',async t=>{
  const w=prepare(sample()),reopen=records(t,w),page={}
  let code
  keepProfile(Object.assign(Object.create(w),{policy:readPolicy(w,'A')}),'A',{pages:()=>[page]},
    {hisClick(){},failed:()=>code})
  const view=liveReads(w)
  w.confirm=()=>{code='UNROUTED'}
  const error=await view.confirmAddress().catch(e=>e)
  assert.equal(reopen().get('lookAddress'),undefined)
  assert.ok(error instanceof Refusal)
  assert.deepEqual([error.code,error.letter,error.status],['UNROUTED','A','FAILED'])
  code=undefined
  w.confirm=()=>{}
  await view.confirmAddress()
  assert.equal(reopen().get('lookAddress'),addressKey(w))
})

test('S5 only a sound renewal returns B’s database stamp to disk',async t=>{
  for(const trip of [false,true]) {
    const {hooks,windows,run,give,saved,stamps}=setup(t)
    const pins=await give(0)
    assert.deepEqual(await run(),['DONE'])
    let prompts=0
    hooks.expire=(a,key,n)=>a==='B'&&key==='WhoAmI'&&n===1
    hooks.reply=(a,key)=>{if(trip&&prompts&&a==='B'&&key==='WhoAmI') windows.C.trip()}
    const result=await run('bind',a=>{assert.equal(a,'B');prompts++})
    assert.equal(prompts,1)
    if(trip) delete stamps.B.data
    assert.deepEqual([result,saved()],[trip?['FAILED','UNROUTED','C']:['STOPPED','NOT_APPROVED',undefined],
      [pins,true,stamps,1]])
  }
})

test('S6 synchronous checks directly precede each success and spending approval',()=>{
  const lines=file=>readFileSync(new URL(file,import.meta.url),'utf8').split('\n').map(x=>x.trim())
  const live=lines('limits-live.mjs'),lib=lines('limits-lib.mjs')
  const prior=(source,start)=>source.flatMap((line,i)=>line.startsWith(start)?[source[i-1]]:[])
  for(const save of ["store.put('lookAddress',addressKey(io))","store.put('cBefore',","visitStore.put('observations',"])
    assert.deepEqual(prior(live,save),['unfailed(io)'],save)
  assert.deepEqual(prior(live,'stamps[letter]={maker,data:held.get(p)}'),['unfailed(disk)'])
  const stamps=prior(live,"visitStore.put('signins',prior)")
  assert.equal(stamps.length,2)
  assert.equal(stamps[1],'unfailed(io)')
  assert.ok(live.includes("return bindAccounts(io,await bind(io,await establish(io)),{approve:io.approveBindings,before:()=>unfailed(io)})"))
  for(const save of ["if (!previous || replace) io.store.put('pins',proposed)","need(typeof approve === 'function' && await approve("])
    assert.deepEqual(prior(lib,save),['before?.()'],save)
})
