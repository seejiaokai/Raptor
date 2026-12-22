// No browser. Use the real guard on events and the real visit on stand-in pages.
import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {world,approve,pair,url,app} from './fixtures.mjs'
import {maker,home,prepare,sample} from './limits-live-standin.mjs'
import {guard} from './limits-guard.mjs'
import {after,followedBy,need,Refusal,fingerprint,withLater} from './limits-lib.mjs'
import {addressKey,beforeKey,complete,keepProfile,readPolicy} from './limits-guard-live.mjs'
import {visit} from './limits-live.mjs'
import {outcome} from './limits-privacy.mjs'

const closed='page.goto: Target page, context or browser has been closed'
const detached='page.goto: net::ERR_ABORTED; maybe frame was detached?'
async function attached() {
  const w=world()
  await approve(w)
  w.store.put('state',{pin:app.id})
  Object.assign(w,{hosts:{maker,data:url,signin:'https://signin.invalid',app:url,flow:maker},
    observe:()=>({...pair('A'),surface:'work',settled:true}),list:()=>({}),evidence(){}})
  const page=new EventEmitter(),context=new EventEmitter()
  let route,closes=0
  page.url=()=>maker+home
  Object.assign(context,{pages:()=>[page],route:async(_,fn)=>{route=fn},
    routeWebSocket:async()=>{},close:async()=>{closes++}})
  const g=guard(w,'A')
  await g.attach(context)
  function request(address,fetch) {
    const req={url:()=>address,method:()=>'GET',postData:()=>null,headers:()=>({}),
      frame:()=>({page:()=>page}),isNavigationRequest:()=>false}
    context.emit('request',req)
    const done=route({request:()=>req,fetch,abort:async()=>{},fulfill:async()=>{}})
    return {req,done}
  }
  async function hold() {
    const started=Promise.withResolvers(),reply=Promise.withResolvers()
    const load=request(maker+home+'/picture',()=>{started.resolve();return reply.promise})
    await Promise.race([started.promise,load.done.then(()=>assert.fail('load was not held'))])
    return {...load,abort:()=>reply.reject(Error(closed))}
  }
  return {g,context,hold,request,closes:()=>closes}
}

test('M1a an ordinary refusal leaves no mark and a dying load cannot overwrite the first trip',async()=>{
  const {g,context,hold,request,closes}=await attached()
  assert.equal(g.failed(),undefined)
  await request('https://elsewhere.invalid/x',()=>assert.fail('sent')).done
  assert.deepEqual([g.reason(),g.failed(),closes()],['HOST',undefined,0])
  const load=await hold()
  assert.throws(()=>context.browser,{code:'UNROUTED'})
  assert.deepEqual([g.failed(),g.reason(),closes()],['UNROUTED','UNROUTED',1])
  load.abort()
  await load.done
  assert.deepEqual([g.reason(),g.failed()],['REQUEST','UNROUTED'])
  context.emit('requestfailed',load.req)
  assert.throws(()=>g.requestStates(),{code:'REQUEST_UNCERTAIN',status:'FAILED'})
  assert.deepEqual([g.reason(),g.failed(),closes()],['REQUEST_UNCERTAIN','UNROUTED',1])
})

test('M1b uncertain requests record their own cause even if another trip follows',async()=>{
  const {g,context,hold,closes}=await attached()
  await hold()
  assert.throws(()=>g.requestStates(),{code:'REQUEST_UNCERTAIN',status:'FAILED'})
  assert.deepEqual([g.failed(),closes()],['REQUEST_UNCERTAIN',1])
  assert.throws(()=>context.browser,{code:'UNROUTED'})
  assert.equal(g.failed(),'REQUEST_UNCERTAIN')
})

for(const [number,first] of [['c',false],['d',true]])
test('M1'+number+' drain timeout with earlier trip='+first,{timeout:20000},async()=>{
  const {g,context,hold,closes}=await attached()
  await hold()
  if(first) assert.throws(()=>context.browser,{code:'UNROUTED'})
  await assert.rejects(g.readStates(),{code:'REQUEST_UNCERTAIN',status:'FAILED'})
  assert.deepEqual([g.failed(),g.reason(),closes()],[first?'UNROUTED':'REQUEST_UNCERTAIN','REQUEST_UNCERTAIN',1])
})

// Keep a second page so checking just the number of pages cannot pass.
function windowFor(w,letter,options,calls,drain,leave) {
  const source=Object.assign(Object.create(w),{policy:readPolicy(w,letter,options)})
  const context={pages:()=>list.slice(),newPage:async()=>tab()}
  const tab=()=>({goto:async()=>{calls.push('goto')},context:()=>context,close:async()=>{}})
  const list=[tab(),tab()]
  const state={shut(){list.shift()},trip(code='UNROUTED'){state.code=code}}
  state.handle=keepProfile(source,letter,context,{hisClick(){},failed:()=>state.code,
    readStates:async()=>{calls.push('drain');await drain?.()},leave:async()=>{calls.push('look');await leave()}})
  return state
}
function signin() {
  const w=prepare(sample()),saved={A:{maker:'old',data:'old'}},calls=[]
  w.store.put('signins',saved)
  const s=windowFor(w,'A',undefined,calls,null,()=>s.leave?.())
  w.signinOption=prompt=>{s.prompt=prompt}
  const run=(wait,flags=[])=>visit(w,new Map(),'signin','A',()=>s.handle,async a=>{
    assert.equal(a,'A')
    calls.push('prompt')
    await wait?.()
  },flags).then(()=>null,e=>e)
  return Object.assign(s,{run,calls,store:w.store,saved})
}
function check(error,code,letter='A',status=undefined,later=[]) {
  assert.ok(error instanceof Refusal,error?.message??'command finished')
  assert.deepEqual([error.code,error.letter,error.status,(error.later??[]).map(x=>x.code+' '+x.letter)],
    [code,letter,status,later])
}

test('M2 the frozen handle reports the original page and the guard independently',async()=>{
  const s=signin(),h=s.handle
  assert.equal(await s.run(),null)
  assert.deepEqual(s.calls,['goto','prompt','drain','look'])
  assert.notDeepEqual(s.store.get('signins'),s.saved)
  assert.deepEqual(Object.keys(h).sort(),['close','compareInventory','failed','hisClick','letter','open','readStates','reason'])
  assert.ok(Object.isFrozen(h))
  assert.deepEqual([h.open(),h.failed()],[true,undefined])
  s.shut()
  assert.deepEqual([h.open(),h.failed()],[false,undefined])
  s.trip()
  assert.deepEqual([h.open(),h.failed()],[false,'UNROUTED'])
})

test('V0 sound windows pass through the very same error',async()=>{
  const stop=Object.freeze(Object.assign(new Refusal('LOOK_BOX','A'),{later:[new Refusal('INTERNAL','A')]}))
  for(const error of [stop,Error(closed),Error('other')]) {
    const s=signin()
    s.leave=()=>{throw error}
    assert.equal(await s.run(),error)
    assert.deepEqual(s.store.get('signins'),s.saved)
  }
})

test('V1 a prompt stops before a drain, a look or a stamp',async()=>{
  for(const code of [undefined,'UNROUTED','REQUEST_UNCERTAIN']) {
    const s=signin()
    const error=await s.run(()=>{
      if(code) s.trip(code)
      if(code!=='REQUEST_UNCERTAIN') s.shut()
    })
    check(error,code??'INTERRUPTED','A',code?'FAILED':undefined)
    assert.deepEqual(s.calls,['goto','prompt'])
    assert.deepEqual(s.store.get('signins'),s.saved)
  }
})

test('V2 a prompt error is preserved, even when a window closes',async()=>{
  const failure=Error('cancelled'),open=signin(),gone=signin(),refused=signin()
  assert.equal(await open.run(()=>{throw failure}),failure)
  const error=await gone.run(()=>{gone.shut();throw failure})
  check(error,'INTERNAL','A',undefined,['INTERRUPTED A'])
  assert.equal(error.cause,failure)
  const stop=await refused.run(()=>{refused.shut();throw new Refusal('HIS_CLICK')})
  assert.deepEqual([stop.code,stop.letter,stop.status,stop.later.map(x=>x.code+' '+x.letter)],
    ['HIS_CLICK',undefined,undefined,['INTERRUPTED A']])
})

test('V3 an unexplained difference survives a close or trip, a repeated interruption appears once',async()=>{
  for(const trip of [false,true]) {
    const s=signin(),difference=Object.freeze(new Refusal('UNEXPLAINED_DIFFERENCE','A'))
    s.leave=()=>{s.shut();if(trip) s.trip();throw difference}
    const error=await s.run()
    if(trip) check(error,'UNROUTED','A','FAILED',['UNEXPLAINED_DIFFERENCE A'])
    else check(error,'UNEXPLAINED_DIFFERENCE','A',undefined,['INTERRUPTED A'])
    assert.equal(error.cause,difference)
  }
  const s=signin()
  s.leave=()=>{s.shut();throw new Refusal('INTERRUPTED','A')}
  check(await s.run(),'INTERRUPTED')
})

test('V4 a renewal prompt stop survives translation inside the account check',async()=>{
  const s=signin(),control=signin()
  let renewal=false,caught
  s.leave=async()=>{
    renewal=true
    try {await s.prompt('A')} catch(error) {caught=error;throw new Refusal('ACCOUNT','B')}
  }
  check(await s.run(()=>{if(renewal) s.shut()},['--signin']),'INTERRUPTED')
  check(caught,'INTERRUPTED')
  control.leave=()=>{throw new Refusal('ACCOUNT','B')}
  check(await control.run(),'ACCOUNT','B')
})

// Only the browser's own two sentences are a closed window's word. Anything else with no code of
// its own stays on the line as INTERNAL, before the closed window.
const wrap=error=>withLater(error,[],'A')
test('V5 the browser’s two closing sentences are left to the closed window, also inside INTERNAL',async()=>{
  for(const failure of [Error(closed),Error(detached),wrap(Error(closed)),wrap(wrap(Error(detached)))]) {
    const s=signin()
    s.leave=()=>{s.shut();throw failure}
    const error=await s.run()
    check(error,'INTERRUPTED')
    assert.equal(error.cause,failure)
    const tripped=signin()
    tripped.leave=()=>{tripped.shut();tripped.trip();throw failure}
    check(await tripped.run(),'UNROUTED','A','FAILED')
  }
})
test('V5b any other wording, or none, keeps INTERNAL on the line',async()=>{
  for(const failure of [Error('other'),new Refusal('INTERNAL','A'),wrap(Error('other')),'text',undefined,
    Object.assign(new Refusal('INTERNAL','A'),{message:closed})]) {
    const s=signin()
    s.leave=()=>{s.shut();throw failure}
    const error=await s.run()
    check(error,'INTERNAL','A',undefined,['INTERRUPTED A'])
    assert.equal(error.cause,failure)
    assert.deepEqual(s.store.get('signins'),s.saved)
    const tripped=signin()
    tripped.leave=()=>{tripped.shut();tripped.trip();throw failure}
    check(await tripped.run(),'UNROUTED','A','FAILED',['INTERNAL A'])
  }
})

// Build the failure as limits-guard-live.mjs · ask does: a read that threw, then a drain that failed too.
const uncertain=()=>{throw Object.assign(new Refusal('REQUEST_UNCERTAIN','A'),{status:'FAILED'})}
test('V6 a drain failure after a closed read appears once, another wording keeps INTERNAL',async()=>{
  for(const [wording,later] of [[closed,[]],[detached,[]],['other',['INTERNAL A']]]) {
    const s=signin(),failure=await followedBy(()=>{throw Error(wording)},uncertain,'A').catch(e=>e)
    assert.deepEqual([failure.code,failure.later.map(x=>x.code)],['INTERNAL',['REQUEST_UNCERTAIN']])
    s.leave=()=>{s.shut();s.trip('REQUEST_UNCERTAIN');throw failure}
    check(await s.run(),'REQUEST_UNCERTAIN','A','FAILED',later)
  }
  // A failed status the stop carried is never lost to the plain INTERNAL of the same letter.
  const s=signin(),failure=await followedBy(()=>{throw Error('other')},()=>{throw Error('drain')},'A').catch(e=>e)
  s.leave=()=>{s.shut();throw failure}
  check(await s.run(),'INTERNAL','A','FAILED',['INTERRUPTED A'])
})

test('V7 first trip, then the command failure, then its other failures',async()=>{
  const s=signin(),later=[Object.assign(new Refusal('INTERNAL','A'),{status:'FAILED'})]
  s.leave=()=>{s.shut();s.trip();throw Object.assign(new Refusal('REQUEST_UNCERTAIN','A'),{status:'FAILED',later})}
  check(await s.run(),'UNROUTED','A','FAILED',['REQUEST_UNCERTAIN A','INTERNAL A'])
})

test('V8 a trip at the last step prevents earning the stamp',async()=>{
  const s=signin()
  s.leave=()=>s.trip()
  const error=await s.run()
  assert.deepEqual(s.calls,['goto','prompt','drain','look'])
  assert.deepEqual(s.store.get('signins'),s.saved)
  check(error,'UNROUTED','A','FAILED')
})

test('V9 after saving, only a trip changes success to failure',async()=>{
  for(const trip of [true,false]) {
    const s=signin(),put=s.store.put
    s.store.put=(key,value)=>{put(key,value);if(key==='signins') trip?s.trip():s.shut()}
    const error=await s.run()
    assert.notDeepEqual(s.store.get('signins'),s.saved)
    if(trip) check(error,'UNROUTED','A','FAILED')
    else assert.equal(error,null)
  }
})

// B needs a database stamp. The prompt therefore has both A and B to check.
async function two(prompt,drain) {
  const w=prepare(sample()),key=addressKey(w),windows={},calls=[]
  const stamp=a=>fingerprint([key,a,pair(a).directory,undefined])
  const prior={A:{maker:stamp('A'),data:stamp('A')},B:{maker:stamp('B')}}
  w.store.put('signins',prior)
  w.store.put('lookAddress',key)
  w.store.put('cBefore',{settings:beforeKey(complete(w)),added:false})
  let asked=false
  const open=(a,options)=>{
    windows[a]=windowFor(w,a,options,calls,()=>{if(asked) return drain?.(windows)})
    return windows[a].handle
  }
  const error=await visit(w,new Map(),'observe','B',open,async a=>{
    assert.equal(a,'B')
    assert.deepEqual(Object.keys(windows),['A','B'])
    asked=true
    prompt?.(windows)
  },['--signin']).catch(e=>e)
  assert.ok(asked)
  assert.deepEqual(w.store.get('signins'),prior)
  assert.equal(w.store.get('observations'),undefined)
  return error
}
test('V10 a prompt hears both windows, trips first and then in opening order',async()=>{
  check(await two(({A,B})=>{A.trip();B.shut()}),'UNROUTED','A','FAILED',['INTERRUPTED B'])
  check(await two(({A,B})=>{A.shut();B.trip('REQUEST_UNCERTAIN')}),'REQUEST_UNCERTAIN','B','FAILED',['INTERRUPTED A'])
  check(await two(({A,B})=>{B.trip('REQUEST_UNCERTAIN');A.trip()}),'UNROUTED','A','FAILED',['REQUEST_UNCERTAIN B'])
  check(await two(({A})=>A.shut()),'INTERRUPTED')
  check(await two(({B})=>B.shut()),'INTERRUPTED','B')
  check(await two(({A,B})=>{B.shut();A.shut()}),'INTERRUPTED','A',undefined,['INTERRUPTED B'])
})
test('V11 after a prompt a mismatch survives, each closed window has its own letter',async()=>{
  const mismatch=()=>{throw new Refusal('BINDING_MISMATCH','B')}
  check(await two(null,({B})=>{B.shut();mismatch()}),'BINDING_MISMATCH','B',undefined,['INTERRUPTED B'])
  check(await two(null,mismatch),'BINDING_MISMATCH','B')
  check(await two(null,({A,B})=>{A.shut();B.shut();throw Error(closed)}),'INTERRUPTED','A',undefined,['INTERRUPTED B'])
  check(await two(null,({B})=>{B.shut();throw Error(closed)}),'INTERRUPTED','B')
  check(await two(null,({A,B})=>{A.shut();B.trip();mismatch()}),'UNROUTED','B','FAILED',['BINDING_MISMATCH B','INTERRUPTED A'])
})

test('V12 a save the disk refuses is still named when the window was closed too',async()=>{
  for(const gone of [false,true]) {
    const s=signin(),put=s.store.put,failure=Error('EPERM: rename')
    s.store.put=(key,value)=>{if(key==='signins') throw failure;put(key,value)}
    s.leave=()=>{if(gone) s.shut()}
    const error=await s.run()
    if(gone) {
      check(error,'INTERNAL','A',undefined,['INTERRUPTED A'])
      assert.equal(error.cause,failure)
    } else assert.equal(error,failure)
    assert.deepEqual(s.store.get('signins'),s.saved)
  }
})

// As `two`, but B's window fails to open for its assisted sign-in. No handle exists to answer for it.
async function opening(failure,act) {
  const w=prepare(sample()),key=addressKey(w),windows={}
  const stamp=a=>fingerprint([key,a,pair(a).directory,undefined])
  const prior={A:{maker:stamp('A'),data:stamp('A')},B:{maker:stamp('B')}}
  w.store.put('signins',prior)
  w.store.put('lookAddress',key)
  w.store.put('cBefore',{settings:beforeKey(complete(w)),added:false})
  let tried=0
  const open=(a,options)=>{
    if(a==='A') return (windows.A=windowFor(w,a,options,[])).handle
    tried++
    act?.(windows.A)
    throw failure
  }
  const error=await visit(w,new Map(),'observe','B',open,()=>assert.fail('prompted'),['--signin']).catch(e=>e)
  assert.equal(tried,1)
  assert.deepEqual(w.store.get('signins'),prior)
  return error
}
test('V13 a window that fails to open is named under its own letter, whatever the wording',async()=>{
  const raw=Error('browserContext.route: Target page, context or browser has been closed')
  assert.equal(await opening(raw),raw,'control: with A sound the very same error comes out')
  for(const failure of [raw,Error('other'),new Refusal('INTERNAL')]) {
    check(await opening(failure,A=>A.shut()),'INTERNAL','B',undefined,['INTERRUPTED A'])
    check(await opening(failure,A=>A.trip()),'UNROUTED','A','FAILED',['INTERNAL B'])
  }
  const tripped=Object.assign(new Refusal('UNROUTED','B'),{status:'FAILED'})
  check(await opening(tripped,A=>A.shut()),'UNROUTED','B','FAILED',['INTERRUPTED A'])
})

// The real process entry and printer, cut from the file as 6a10 cuts them. A visit command opens A
// and throws `stop`. Any other command opens A and meets `stop` at its first account check.
// `closing` runs while the command closes A: it returns a guard's code or throws a close error. It is handed the
// command's own io, whose list of failed closings a stop that trips writes in too.
async function printed(stop,closing,words=['signin','A']) {
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records'))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  const lines=[],process={argv:['node','test',...words]},noop=()=>{}
  let code
  const io={signinOption:noop,profileIO:noop,session(){throw stop}}
  const handle={letter:'A',failed:()=>code,async close(){
    await Promise.resolve()
    code=closing?.(io)
  }}
  await runInNewContext('(async()=>{'+body+'})()',{
    process,need,Refusal,after,outcome,log:line=>lines.push(line),personalSteps:['signin'],visits:['signin','first-look'],
    practiceStore:()=>({get:noop}),diskInputs:noop,liveIO:(_,profiles)=>Object.assign(io,{profiles}),
    profileAt:(_,a)=>io.profiles.get(a),profileFolder:noop,localRemoval:()=>({}),waitForOwner:noop,tellOwner:noop,
    current:noop,openWork:noop,fixture:()=>({openProfile:()=>handle}),
    async visit(_,profiles,op,a,open) {
      await open(a)
      if(stop) throw stop
    }
  })
  return [...lines,process.exitCode]
}
const row=(status,code,letter='A')=>status+' '+code+' '+letter+' 0 results/'
const retry='STOPPED DATA_SIGNIN_NEEDED A — run the same command with --signin.'
const needsData=()=>Object.assign(new Refusal('DATA_SIGNIN_NEEDED','A'),{status:'STOPPED'})
const shutWindow=a=>new Refusal('INTERRUPTED',a)

test('P1 an instruction to retry is printed only on a line that stands alone',async()=>{
  assert.deepEqual(await printed(needsData()),[retry,1],'control: alone, it is printed')
  const beside=[row('FAILED','UNROUTED'),row('STOPPED','DATA_SIGNIN_NEEDED'),1]
  assert.deepEqual(await printed(needsData(),()=>'UNROUTED'),beside)
  assert.deepEqual(await printed(Object.freeze(needsData()),()=>'UNROUTED'),beside)
  assert.deepEqual(await printed(needsData(),()=>{throw Error('private')}),
    [row('FAILED','INTERNAL'),row('STOPPED','DATA_SIGNIN_NEEDED'),1])
  assert.deepEqual(await printed(Object.assign(needsData(),{later:[shutWindow('B')]})),
    [row('STOPPED','DATA_SIGNIN_NEEDED'),row('STOPPED','INTERRUPTED','B'),1])
  assert.deepEqual(await printed(new Refusal('LOOK_BOX','A'),()=>'UNROUTED'),
    [row('FAILED','UNROUTED'),row('STOPPED','LOOK_BOX'),1],'a plain stop keeps its own line after what closing found')
})

test('P2 in the commands that only read, each further line keeps its own status',async()=>{
  assert.deepEqual(await printed(Object.assign(shutWindow('A'),{later:[shutWindow('B')]})),
    [row('STOPPED','INTERRUPTED'),row('STOPPED','INTERRUPTED','B'),1])
  assert.deepEqual(await printed(Object.assign(new Refusal('UNEXPLAINED_DIFFERENCE','A'),{later:[shutWindow('A')]})),
    [row('STOPPED','UNEXPLAINED_DIFFERENCE'),row('STOPPED','INTERRUPTED'),1])
  const failed=(code,a)=>Object.assign(new Refusal(code,a),{status:'FAILED'})
  assert.deepEqual(await printed(Object.assign(failed('UNROUTED','A'),
    {later:[new Refusal('UNEXPLAINED_DIFFERENCE','A'),failed('INTERNAL','A'),shutWindow('B')]})),
    [row('FAILED','UNROUTED'),row('STOPPED','UNEXPLAINED_DIFFERENCE'),row('FAILED','INTERNAL'),row('STOPPED','INTERRUPTED','B'),1])
  // The line of V13, as he would read it.
  const stop=await opening(Error(closed),A=>A.shut())
  assert.deepEqual(await printed(stop,null,['signin','B']),[row('STOPPED','INTERNAL','B'),row('STOPPED','INTERRUPTED'),1])
})

test('P3 the commands that act keep FAILED on every further line and lose only the retry beside another line',async()=>{
  const act=['readings']
  assert.deepEqual(await printed(Object.assign(new Refusal('TARGET','A'),{later:[shutWindow('B'),new Refusal('ROW','A')]}),null,act),
    [row('STOPPED','TARGET'),row('FAILED','INTERRUPTED','B'),row('FAILED','ROW'),1])
  assert.deepEqual(await printed(needsData(),null,act),[retry,1])
  assert.deepEqual(await printed(needsData(),()=>'UNROUTED',act),[row('FAILED','UNROUTED'),row('STOPPED','DATA_SIGNIN_NEEDED'),1])
  assert.deepEqual(await printed(Object.assign(needsData(),{later:[new Refusal('ROW','A')]}),null,act),
    [row('STOPPED','DATA_SIGNIN_NEEDED'),row('FAILED','ROW'),1])
})

// D4352. One closing of one window that failed is written down by the stop that tripped and by the command at its end.
// Only a first look prints it once, after its reason. Every other command prints as it did before: both lines, first.
test('P4 one failed closing that two hands wrote down is one line in a first look, and still two in every other command',async()=>{
  const twice=io=>{
    const error=Error('private')
    after(()=>{throw error},'A',io.closeFailures)
    throw error
  }
  const failed=row('FAILED','INTERNAL'),stopped=row('STOPPED','LOOK_BOX'),done=row('DONE','OK')
  const stop=()=>new Refusal('LOOK_BOX','A')
  for(const words of [['signin','A'],['readings']])
    assert.deepEqual(await printed(stop(),twice,words),[failed,failed,stopped,1],words[0])
  assert.deepEqual(await printed(undefined,twice),[done,failed,failed,1],'signin, finished')
  assert.deepEqual(await printed(stop(),twice,['first-look']),[stopped,failed,1])
  assert.deepEqual(await printed(undefined,twice,['first-look']),[done,failed,1],'a finished first look: DONE leads')
})

// Use the real process entry and printer, with the same isolation as 6a10.
// The handle stays readable after close removes it from the command's map.
test('Case 5 a new trip while closing follows DONE and sets exit 1, an earlier trip prints once',async()=>{
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records'))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  for(const timing of ['during','before','never']) {
    const lines=[],process={argv:['node','test','signin','A']},noop=()=>{}
    let code,closes=0
    const io={signinOption:noop,profileIO:noop}
    const handle={letter:'A',failed:()=>code,async close(){
      await Promise.resolve()
      closes++
      if(timing==='during') code='UNROUTED'
    }}
    await runInNewContext('(async()=>{'+body+'})()',{
      process,need,Refusal,after,outcome,log:line=>lines.push(line),personalSteps:['signin'],visits:['signin'],
      practiceStore:()=>({get:noop}),diskInputs:noop,liveIO:(_,profiles)=>Object.assign(io,{profiles}),
      profileAt:(_,a)=>io.profiles.get(a),profileFolder:noop,localRemoval:()=>({}),waitForOwner:noop,
      fixture:()=>({openProfile:()=>handle}),
      async visit(_,profiles,op,a,open) {
        await open(a)
        if(timing==='before') {
          code='UNROUTED'
          throw Object.assign(new Refusal(code,a),{status:'FAILED'})
        }
      }
    })
    assert.equal(closes,1)
    const done='DONE OK A 0 results/',failed='FAILED UNROUTED A 0 results/'
    assert.deepEqual([lines,process.exitCode],timing==='never'?[[done],0]:[timing==='before'?[failed]:[done,failed],1])
  }
})

for(const [closing,tripped] of [['A','B'],['B','A']])
test('Case 5 '+tripped+' trips while '+closing+' closes',async()=>{
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records'))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  const lines=[],process={argv:['node','test','signin','A']},noop=()=>{}
  const io={signinOption:noop,profileIO:noop},codes={},closes=[]
  await runInNewContext('(async()=>{'+body+'})()',{
    process,need,Refusal,after,outcome,log:line=>lines.push(line),personalSteps:['signin'],visits:['signin'],
    practiceStore:()=>({get:noop}),diskInputs:noop,liveIO:(_,profiles)=>Object.assign(io,{profiles}),
    profileAt:(_,a)=>io.profiles.get(a),profileFolder:noop,localRemoval:()=>({}),waitForOwner:noop,
    fixture:()=>({openProfile:(_,letter)=>({letter,failed:()=>codes[letter],async close(){
      await Promise.resolve()
      if(letter===closing) codes[tripped]='UNROUTED'
      closes.push(letter)
    }})}),
    async visit(_,profiles,op,a,open) {
      await open('A')
      await open('B')
    }
  })
  assert.deepEqual(closes,['A','B'])
  assert.deepEqual([lines,process.exitCode],[['DONE OK A 0 results/','FAILED UNROUTED '+tripped+' 0 results/'],1])
})
