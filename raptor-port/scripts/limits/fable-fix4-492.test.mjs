// On 077aeb1a4d F1 disagreed with the draft notes and F2 failed. H1–H4 held.
// F1 now pins the retained order, F2 checks both interruptions, and H1–H4 remain controls.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {pair} from './fixtures.mjs'
import {prepare,sample} from './limits-live-standin.mjs'
import {after,need,Refusal,fingerprint} from './limits-lib.mjs'
import {addressKey,beforeKey,complete,keepProfile,readPolicy} from './limits-guard-live.mjs'
import {structure} from './limits-guard.mjs'
import {visit} from './limits-live.mjs'
import {outcome} from './limits-privacy.mjs'

// The real process entry and printer, cut from the file as limits-outcome.test.mjs · Case 5 cuts them.
// `visiting` stands in for visit; `closing` runs while the command closes window A.
async function printed(visiting,closing) {
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records'))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  const lines=[],process={argv:['node','test','signin','A']},noop=()=>{}
  let code
  const io={signinOption:noop,profileIO:noop}
  const handle={letter:'A',failed:()=>code,async close(){
    await Promise.resolve()
    code=closing?.()
  }}
  await runInNewContext('(async()=>{'+body+'})()',{
    process,need,Refusal,after,outcome,log:line=>lines.push(line),personalSteps:['signin'],visits:['signin'],
    practiceStore:()=>({get:noop}),diskInputs:noop,liveIO:(_,profiles)=>Object.assign(io,{profiles}),
    profileAt:(_,a)=>io.profiles.get(a),profileFolder:noop,localRemoval:()=>({}),waitForOwner:noop,
    fixture:()=>({openProfile:()=>handle}),
    async visit(_,profiles,op,a,open) {
      await open(a)
      await visiting?.()
    }
  })
  return {lines,exit:process.exitCode}
}

// Two stand-in windows through the real visit, as limits-outcome.test.mjs · two. B needs a database stamp,
// so its prompt has both A and B to ask. Every touch of a window is logged with its letter.
function windowFor(w,letter,options,calls) {
  const source=Object.assign(Object.create(w),{policy:readPolicy(w,letter,options)})
  const context={pages:()=>list.slice(),newPage:async()=>tab()}
  const tab=()=>({goto:async()=>{calls.push(letter+' goto')},context:()=>context,close:async()=>{}})
  const list=[tab(),tab()]
  const state={shut(){list.shift()},trip(code='UNROUTED'){state.code=code}}
  state.handle=keepProfile(source,letter,context,{hisClick(){},failed:()=>state.code,
    readStates:async()=>{calls.push(letter+' drain')},leave:async()=>{calls.push(letter+' look')}})
  return state
}
async function two(prompt) {
  const w=prepare(sample()),key=addressKey(w),windows={},calls=[]
  const stamp=a=>fingerprint([key,a,pair(a).directory,undefined])
  const prior={A:{maker:stamp('A'),data:stamp('A')},B:{maker:stamp('B')}}
  w.store.put('signins',prior)
  w.store.put('lookAddress',key)
  w.store.put('cBefore',{settings:beforeKey(complete(w)),added:false})
  let at
  const open=(a,options)=>(windows[a]=windowFor(w,a,options,calls)).handle
  const error=await visit(w,new Map(),'observe','B',open,async a=>{
    assert.equal(a,'B')
    prompt(windows)
    at=calls.length
  },['--signin']).catch(e=>e)
  assert.ok(at>0,'the prompt was reached')
  assert.deepEqual(w.store.get('signins'),prior,'control: no stamp was earned')
  return {error,after:calls.slice(at)}
}

// Closing failures lead a refusal but follow a finished command.
test('fable-fix4-492 F1 a trip while a stopped command closes its window is printed before the stop',async()=>{
  const control=await printed(()=>{throw new Refusal('LOOK_BOX','A')})
  assert.deepEqual([control.lines,control.exit],[['STOPPED LOOK_BOX A 0 results/'],1],'control: no trip, one line')
  const done=await printed(null,()=>'UNROUTED')
  assert.deepEqual(done.lines,['DONE OK A 0 results/','FAILED UNROUTED A 0 results/'],'control: a finished command prints its result first')
  const {lines,exit}=await printed(()=>{throw new Refusal('LOOK_BOX','A')},()=>'UNROUTED')
  assert.equal(exit,1)
  assert.deepEqual(lines,['FAILED UNROUTED A 0 results/','STOPPED LOOK_BOX A 0 results/'],
    'the trip must come before the stop: '+lines.join(' | '))
})

// A second window closed at the prompt used to read FAILED even though no guard tripped.
test('fable-fix4-492 F2 a window he closed himself never prints FAILED',async()=>{
  const {error,after}=await two(({A,B})=>{A.shut();B.shut()})
  assert.deepEqual([error.code,error.letter,error.status,error.later.map(x=>[x.code,x.letter,x.status])],
    ['INTERRUPTED','A',undefined,[['INTERRUPTED','B',undefined]]],'control: visit itself marks neither window FAILED')
  assert.deepEqual(after,[],'control: nothing touched a window after the prompt')
  const {lines}=await printed(()=>{throw error})
  assert.equal(lines.at(0),'STOPPED INTERRUPTED A 0 results/')
  assert.deepEqual(lines.filter(line=>line.startsWith('FAILED')),[],'his own close reads as a failure: '+lines.join(' | '))
})

// H1 (holds) — the nearest variant of P1/V10: A's stop trips at B's prompt while B stays open and sound.
// The line is A's FAILED alone, and by the stand-in's own log nothing touches B (no drain, no look) afterwards.
test('fable-fix4-492 H1 after A trips at B’s prompt nothing touches B’s open window',async()=>{
  const {error,after}=await two(({A})=>A.trip())
  assert.deepEqual([error.code,error.letter,error.status,error.later],['UNROUTED','A','FAILED',[]])
  assert.deepEqual(after,[])
})

// H2 (holds) — the nearest variant of P2: B is closed at its own prompt while A stays open. A is not touched.
test('fable-fix4-492 H2 after B is closed at its own prompt nothing touches A’s open window',async()=>{
  const {error,after}=await two(({B})=>B.shut())
  assert.deepEqual([error.code,error.letter,error.status,error.later],['INTERRUPTED','B',undefined,[]])
  assert.deepEqual(after,[])
})

// H4 (holds) — the nearest variant of P3: round 2's spelling planted in other parts of the guard's own file,
// the parts round 4 itself renewed (fail, readStates) among them, and in a top-level function.
const guardFile='limits-guard.mjs'
const guardSource=readFileSync(new URL(guardFile,import.meta.url),'utf8').replaceAll('\r\n','\n')
for(const owner of ['  function fail(','  async function readStates(','  async function route(','  async function attach(',
  'export async function openProfile(','export async function removeMade(']) test('fable-fix4-492 H4 the table refuses a planted line in '+owner.trim(),()=>{
  const start=guardSource.indexOf('\n'+owner)+1
  assert.ok(start>0,'no '+owner)
  const at=guardSource.indexOf('\n',start)
  const line=guardSource.slice(0,at).split('\n').length+1
  const text=guardSource.slice(0,at)+"\n    (0,eval)('1')"+guardSource.slice(at)
  assert.deepEqual(structure(guardFile,guardSource),[],'control: the real file passes')
  assert.deepEqual(structure(guardFile,text,null),[],'control: the lists alone pass this line')
  assert.ok(structure(guardFile,text).includes(line))
})

// H3 (holds) — the control for both: with both windows sound the command goes on past the prompt.
test('fable-fix4-492 H3 control: with both windows sound the command goes on to B’s drain',async()=>{
  const {after}=await two(()=>{})
  assert.equal(after.at(0),'B drain')
})
