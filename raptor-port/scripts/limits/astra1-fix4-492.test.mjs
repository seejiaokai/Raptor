// On 077aeb1a4d both checks failed. A trip during close now cancels the retry advice,
// and X2 moves whole declarations even on a Windows checkout.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {after,need,Refusal} from './limits-lib.mjs'
import {outcome} from './limits-privacy.mjs'
const read=f=>readFileSync(new URL('./'+f,import.meta.url),'utf8')

test('a trip during close must cancel the retry instruction',async()=>{
  const s=read('limits-live.mjs'),lines=[],noop=()=>{}
  const body=s.slice(s.indexOf('async function command(argv)'),s.indexOf('// 6b records'))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  const process={argv:['node','test','before-record']}
  let trip
  const handle={letter:'A',failed:()=>trip,async close(){trip='UNROUTED'}}
  await runInNewContext('(async()=>{'+body+'})()',{
    process,need,Refusal,after,outcome,log:x=>lines.push(x),personalSteps:[],visits:['before-record'],
    practiceStore:()=>({}),diskInputs:noop,profileFolder:noop,waitForOwner:noop,localRemoval:()=>({}),
    liveIO:(_,profiles)=>({profiles,profileIO:noop,signinOption:noop}),profileAt:(io,a)=>io.profiles.get(a),
    fixture:()=>({openProfile:()=>handle}),
    async visit(io,p,op,a,open){await open(a);throw new Refusal('DATA_SIGNIN_NEEDED',a)}
  })
  assert.equal(process.exitCode,1)
  assert.ok(lines.some(x=>x.startsWith('FAILED UNROUTED A')))
  assert.ok(lines.some(x=>x.includes('DATA_SIGNIN_NEEDED A')))
  assert.doesNotMatch(lines.join('\n'),/run the same command/)
})

test('X2 moves complete parts on Windows',()=>{
  const s=read('security-fix3-456.test.mjs')
  const body=s.slice(s.indexOf('  const source=',s.indexOf("test('X2 ")),s.indexOf('  assert.equal(swapped.length'))
  const raw=read('limits-guard-live.mjs').replace(/\r?\n/g,'\r\n')
  const moved=runInNewContext(body.replace('import.meta.url',"'file:///test.mjs'")+'\nswapped',
    {assert,URL,readFileSync:()=>raw})
  assert.equal(moved.replaceAll('\r\n','\n').includes('\r'),false)
})
