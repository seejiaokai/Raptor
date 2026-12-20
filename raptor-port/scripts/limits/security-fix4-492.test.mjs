// On 077aeb1a4d S1 and S2 failed and H1 held. P3 now tests the lists alone,
// a failed save precedes the interruption, and H1 still checks the unchanged guard.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {structure} from './limits-guard.mjs'
import {prepare,sample} from './limits-live-standin.mjs'
import {keepProfile,readPolicy} from './limits-guard-live.mjs'
import {visit} from './limits-live.mjs'

// S1 (low) - fable-fix3-456 P3's control "the plain press is refused" used to ask structure with the table, which
// now covers limits-guard.mjs. Run P3 against a guard whose lists never look: its control must notice.
test('S1 the P3 control fails when the lists are switched off',async()=>{
  const guard=new URL('./limits-guard.mjs?sec492',import.meta.url),proofs=new URL('./fable-fix3-456.test.mjs?sec492',import.meta.url)
  const swap=(text,from,to)=>{assert.equal(text.split(from).length,2,from);return text.replace(from,()=>to)}
  const collected=globalThis.sec492=[]
  const hook=registerHooks({load(u,c,next){
    const r=next(u,c)
    if(u!==guard.href&&u!==proofs.href) return r
    const source=String(r.source).replaceAll('\r\n','\n')
    if(u===guard.href) return {...r,source:swap(source,'\n  walk(ast)\n','\n')}
    return {...r,source:swap(swap(source,"import test from 'node:test'\nimport assert",
      'const test=(name,options,run)=>globalThis.sec492.push([name,run??options])\nimport assert'),
      "import { structure } from './limits-guard.mjs'","import { structure } from './limits-guard.mjs?sec492'")}
  }})
  await import(proofs.href).finally(()=>hook.deregister())
  const p3=collected.filter(([name])=>name.startsWith('fable-fix3-456 P3 '))
  assert.equal(p3.length,5)
  for(const [name,run] of p3) assert.throws(run,{message:'control: the plain press is refused'},name)
})

// S2 (low) - limits-live.mjs, visit, line(): a fault with no code of its own used to be dropped once any window was
// closed. Here the disk refuses the save after he has closed the window.
test('S2 a failed save is still named when the window was closed too',async()=>{
  const w=prepare(sample()),pages=[{goto:async()=>{}}],put=w.store.put
  w.store.put=(key,value)=>{if(key==='signins') throw Error('EPERM: rename');put(key,value)}
  const source=Object.assign(Object.create(w),{policy:readPolicy(w,'A')})
  const handle=keepProfile(source,'A',{pages:()=>pages.slice()},
    {hisClick(){},failed(){},readStates:async()=>{},leave:async()=>{pages.length=0}})
  const error=await visit(w,new Map(),'signin','A',()=>handle,async()=>{}).catch(e=>e)
  assert.equal(error.cause?.message,'EPERM: rename','control: the save was refused')
  assert.deepEqual([error,...error.later].map(x=>x.code+' '+x.letter),['INTERNAL A','INTERRUPTED A'])
})

// H1 (holds) - changes to what createGuard does, each with no entry renewed.
test('H1 no change to the guard passes with the table as it stands',()=>{
  const file='limits-guard.mjs',source=readFileSync(new URL(file,import.meta.url),'utf8').replaceAll('\r\n','\n')
  const ls=String.fromCharCode(0x2028),end='failed:()=>failure}\n',comment='// The code this guard closed'
  assert.deepEqual(structure(file,source),[])
  for(const [from,to] of [
    ['',String.fromCharCode(0xfeff)],[comment,'//'+ls+'closed=false'+ls+comment],['let failure\n','let\u00a0failure\n'],
    [end,end+'  function fail(){}\n'],[end,end+'  var fail=1\n'],[end+'}\n',end+'};\n'],
    ["page.on('worker',fail)","page.on('worker',fail);fail=()=>{}"],
    ['  async function readStates() {','  failure=undefined\n  async function readStates() {'],
    ['function createGuard(io,letter,policy) {','function createGuard(io,letter,policy=0) {']
  ]) {
    const at=source.indexOf(from)
    assert.ok(at>=0,from)
    assert.notDeepEqual(structure(file,source.slice(0,at)+to+source.slice(at+from.length)),[],to)
  }
})
