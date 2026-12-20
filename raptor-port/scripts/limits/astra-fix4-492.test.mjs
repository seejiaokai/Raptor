// On 077aeb1a4d both checks failed. A trip during close now leaves the stop without a retry,
// and a failure opening C is reported before A's interruption.
import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {pair} from './fixtures.mjs'
import {prepare,sample} from './limits-live-standin.mjs'
import {guard} from './limits-guard.mjs'
import {addressKey,beforeKey,complete,keepProfile,profileAt,readPolicy} from './limits-guard-live.mjs'
import {after,need,Refusal,fingerprint,withLater} from './limits-lib.mjs'
import {visit} from './limits-live.mjs'
import {outcome} from './limits-privacy.mjs'

function setup(mode) {
  const w=prepare(sample()),key=addressKey(w),pages={},guards={},stamps={}
  for(const a of 'ABC') {
    const data=fingerprint([key,a,pair(a).directory,undefined])
    stamps[a]={maker:data,data}
  }
  w.store.put('signins',stamps)
  w.store.put('lookAddress',key)
  if(mode==='open'||mode==='gone') w.store.put('cBefore',{settings:beforeKey(complete(w)),added:false})
  async function open(a,options) {
    const src={...w,policy:readPolicy(w,a,options)},g=guards[a]=guard(src,a)
    const c=new EventEmitter(),page=Object.assign(new EventEmitter(),{async goto(){}})
    pages[a]=[page]
    c.pages=()=>pages[a]
    function lostLoad() {
      const req={}
      c.emit('request',req)
      c.emit('requestfailed',req)
    }
    c.close=async()=>{
      if(mode==='closing'&&!g.failed()) lostLoad()
      pages[a].pop()?.emit('close')
    }
    c.routeWebSocket=async()=>{}
    c.route=async()=>{
      if(a!=='C') return
      if(mode==='gone') pages.A.pop().emit('close')
      lostLoad()
      if(!pages.C.length) throw Error('Context closed during attach')
    }
    await g.attach(c)
    return keepProfile(src,a,c,g)
  }
  return {w,open,guards}
}

test('a shutdown trip cancels the retry instruction, not the original stop',async()=>{
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records'))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  for(const mode of ['quiet','closing']) {
    const {w,open,guards}=setup(mode),lines=[],process={argv:['node','test','before-record']}
    const noop=()=>{}
    w.signinOption=w.profileIO=noop
    w.firstLook=()=>{throw Object.assign(new Refusal('DATA_SIGNIN_NEEDED','A'),{status:'STOPPED'})}
    await runInNewContext('(async()=>{'+body+'})()',{
      process,need,Refusal,after,withLater,outcome,visit,profileAt,log:x=>lines.push(x),
      practiceStore:()=>w.store,diskInputs:noop,liveIO:()=>w,localRemoval:()=>({}),
      personalSteps:[],visits:['before-record'],profileFolder:noop,waitForOwner:noop,
      fixture:()=>({openProfile:(_,a)=>open(a)})
    })
    assert.equal(process.exitCode,1)
    assert.ok(lines.some(x=>x.includes('DATA_SIGNIN_NEEDED A')))
    if(mode==='quiet') assert.match(lines.join(' '),/--signin/)
    else {
      assert.equal(guards.A.failed(),'UNROUTED')
      assert.ok(lines.some(x=>x.startsWith('FAILED UNROUTED A')))
      assert.doesNotMatch(lines.join(' '),/--signin/)
    }
  }
})

test('closing A cannot hide a failure opening C',async()=>{
  for(const mode of ['open','gone']) {
    const {w,open,guards}=setup(mode)
    const e=await visit(w,new Map(),'bind','A',open).catch(e=>e)
    assert.equal(guards.C.failed(),'UNROUTED')
    assert.equal(w.store.get('pins'),undefined)
    if(mode==='open') assert.match(e.message,/closed during attach/)
    else assert.deepEqual([e.code,e.letter,e.later?.map(x=>x.code+' '+x.letter)],
      ['INTERNAL','C',['INTERRUPTED A']])
  }
})
