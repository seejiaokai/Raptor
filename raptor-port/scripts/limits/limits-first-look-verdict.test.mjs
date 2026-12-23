// The first look's verdict (chat 528, the second design; D4351, D4352, D4380). No browser. All names, addresses
// and ids are made up. The end of a run is one moment: whatever can still turn DONE into a stop is read in it,
// his approvals last, and nothing gets a turn between the last wait and the note.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {visit,liveReads} from './limits-live.mjs'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {keepProfile,profileAt} from './limits-guard-live.mjs'
import {Refusal,need,after} from './limits-lib.mjs'
import {outcome} from './limits-privacy.mjs'

// Borrow the made-up window of the first look's own test file. Its tests do not run here.
const file=new URL('./limits-first-look-fix.test.mjs?verdict',import.meta.url)
const hook=registerHooks({load(u,c,nextLoad) {
  const m=nextLoad(u,c)
  if(u!==file.href) return m
  const from="import test,{describe} from 'node:test'",head='const w=world(),policy=',source=String(m.source)
  assert.equal(source.split(from).length,2,'once')
  assert.equal(source.split(head).length,2,'once')
  return {...m,source:source.replace(from,()=>'const test=()=>{},describe=()=>{}').replace(head,()=>'const w=shared??world(),policy=')+
    '\nlet shared; export {stepping,upTo,renew,world,soon,uncertain}; export function make(w,o,line){shared=w;try {return routed(o,line)} finally {shared=undefined}}'}
}})
const {stepping,upTo,renew,world,soon,uncertain,make}=await import(file.href).finally(()=>hook.deregister())
const turn=()=>new Promise(resolve=>setImmediate(resolve))

// One whole first look on a made-up window, through the real visit, policy and stop. `after` runs once the three
// questions are answered, before the run goes on to its end.
async function look({after=()=>{},wrap=h=>h,line={heard:{},asked:[]}}={}) {
  const w=world(),io=liveReads(w),ask=io.proveDatabase,notes=[]
  let r,sent=0
  const {put}=w.store
  w.store.put=(key,value)=>{
    if(key.startsWith('looks:')) notes.push(value[0].code)
    return put(key,value)
  }
  const open=async(a,o)=>{
    r=make(w,o,line)
    await r.attach()
    r.tab.goto=async address=>{
      const q=r.req(address)
      r.heard.request(q)
      await r.send(q,{fetch:async()=>{sent++;return r.res(302,'/home')}})
      r.heard.requestfinished(q)
    }
    return wrap(keepProfile({...w,policy:r.policy},a,{pages:()=>r.tab.closed?[]:[r.tab]},r.g))
  }
  io.proveDatabase=async()=>{
    await turn()
    await ask()
    await after({w,io,r:()=>r,line})
  }
  const end=await visit(io,new Map(),'prove','A',open).then(()=>'DONE',e=>e.code)
  return {end,sent,notes,tripped:r.g.failed(),w}
}

test('V0 control: a good first look ends DONE, with one request sent and the note OK',async()=>{
  const {end,sent,notes,tripped}=await look()
  assert.deepEqual([end,sent,notes,tripped],['DONE',1,['OK'],undefined])
})

// 1. His approvals. From the last question on, at every reading of anything of his (the marks, the list, his
// private file), an approval given again just before that reading ends the run FIRST_LOOK_CHANGED. The marks are
// the last thing read: there is no reading after which a new approval could still fall inside the run.
for(const key of ['firstLook','vocabulary','relay'])
test('V1 after the last question, the mark of '+key+' renewed before any reading of his files ends FIRST_LOOK_CHANGED',async()=>{
  const ends=[]
  for(let n=1;;n++) {
    let fired=false,reads=0
    const seen=await look({after({w}) {
      const {get}=w.store,read=w.readPrivate
      const count=()=>{
        if(!fired&&++reads===n) {
          fired=true
          renew(w,key)
        }
      }
      w.store.get=name=>{
        if(['lists','firstLook'].includes(name)) count()
        return get(name)
      }
      w.readPrivate=()=>{count();return read()}
    }})
    if(!fired) {
      assert.deepEqual([seen.end,seen.notes],['DONE',['OK']],'control: with nothing renewed the same run ends DONE')
      break
    }
    ends.push(seen.end+' '+seen.notes.join())
    assert.ok(n<60,'the readings end')
  }
  assert.ok(ends.length>7,'control: the last check reads his files many times: '+ends.length)
  assert.deepEqual([...new Set(ends)],['FIRST_LOOK_CHANGED FIRST_LOOK_CHANGED'],ends.join(' | '))
})

// 2. One moment. Between the end of the last wait for the window's requests and the note, nothing else gets a turn:
// no report of the browser can fall between two looks.
for(const [label,which,turned] of [['the last wait',2,false],['control: the wait before the three questions',1,true]])
test('V2 between '+label+' and the note, '+(turned?'other work gets a turn':'nothing else gets a turn'),async()=>{
  let waits=0,other=false,atNote
  const seen=await look({wrap:h=>Object.freeze({...h,async readStates() {
    const result=await h.readStates()
    if(++waits===which) setImmediate(()=>{other=true})
    return result
  }}),after({w}) {
    const {put}=w.store
    w.store.put=(key,value)=>{
      if(key.startsWith('looks:')) atNote=other
      return put(key,value)
    }
  }})
  if(!turned) assert.equal(waits,2,'the window’s requests are waited for once more after the three questions')
  assert.deepEqual([seen.end,atNote],['DONE',turned])
})

// 3. A request the stop judged and did not approve cannot finish. Said to have finished, the stop trips at that
// moment, wherever the run is.
test('V3 in the sign-in step, a file the stop refused that the browser reports as finished trips the stop at once',async()=>{
  const r=await stepping('signin'),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  assert.equal(r.g.failed(),undefined,'control: refused, it trips nothing')
  r.heard.requestfinished(picture)
  assert.equal(r.g.failed(),'REQUEST_UNCERTAIN')
})
test('V3 control: in the step, the same file reported as failed trips nothing, and the step goes on to its end',async()=>{
  const r=await stepping('signin'),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  r.heard.requestfailed(picture)
  await upTo('done',r)
  await r.g.leave(r.tab)
  assert.deepEqual(await soon(r.g.readStates),[])
  assert.equal(r.g.failed(),undefined)
})
for(const [label,report,end] of [['finished','requestfinished','REQUEST_UNCERTAIN'],['control: failed','requestfailed','DONE']])
test('V3 after the last question, a refused file reported as '+label+' ends '+end,async()=>{
  const seen=await look({async after({r}) {
    const picture=r().file()
    r().heard.request(picture)
    await r().send(picture)
    assert.deepEqual(await r().g.readStates(),['refused'])
    r().heard[report](picture)
  }})
  assert.deepEqual([seen.end,seen.notes,seen.tripped],end==='DONE'?['DONE',['OK'],undefined]:[end,[end],end])
})
test('V3 control: a request the stop approved and answered is reported as finished, and trips nothing',async()=>{
  const {end,tripped}=await look()
  assert.deepEqual([end,tripped],['DONE',undefined])
  assert.ok(uncertain)
})

// 4. The stop's line. Lost while the tab is still there, the stop is deaf, whether or not the browser gives it a new
// line: no DONE. Lost with the tab, as before.
for(const [label,closed,given,end] of [['and no new line given',false,false,'UNROUTED'],['and a new line given',false,true,'UNROUTED'],
  ['control: with the tab gone',true,false,'DONE']])
test('V4 after the last question, the line lost with the tab still there '+label+' ends '+end,async()=>{
  const seen=await look({async after({r,line}) {
    r().tab.closed=closed
    line.next=given?async()=>({on() {},async send() {}}):async()=>{throw Error('session unavailable')}
    line.heard.close()
    await turn()
  }})
  assert.deepEqual([seen.end,seen.tripped],[end,end==='DONE'?undefined:end])
})

// 5. After the verdict only a trip can still come, and a trip is always printed. The whole command as it is typed: the
// first look, then the command's own closing and the printer. From the last question on, the stop trips just after
// each look that anything takes at whether it tripped. Only the trip after the very last look, taken with the window
// closed, is after the run.
async function typed(at=0) {
  const w=world(),io=liveReads(w),ask=io.proveDatabase,lines=[],line={heard:{},asked:[]},process={argv:['node','test','first-look']}
  let r,looks=0,counting=false
  Object.assign(io,{signinOption() {},profileIO:(a,options)=>options,async proveDatabase() {
    await turn()
    await ask()
    counting=true
  }})
  async function openProfile(o,a) {
    r=make(w,o,line)
    await r.attach()
    r.tab.goto=async address=>{
      const q=r.req(address)
      r.heard.request(q)
      await r.send(q,{fetch:async()=>r.res(302,'/home')})
      r.heard.requestfinished(q)
    }
    const failed=()=>{
      const code=r.g.failed()
      if(counting&&++looks===at) line.heard['Network.requestWillBeSentExtraInfo']({requestId:'1'})
      return code
    }
    return keepProfile({...w,policy:r.policy},a,{pages:()=>r.tab.closed?[]:[r.tab],async close() {r.tab.closed=true}},{...r.g,failed})
  }
  const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const body=source.slice(source.indexOf('const parked='),source.indexOf('export async function visit'))+
    source.slice(source.indexOf('async function command(argv)'),source.indexOf('// 6b records'))
      .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
      .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  await runInNewContext('(async()=>{'+body+'})()',{process,need,after,Refusal,outcome,visit,profileAt,
    log:x=>lines.push(x.split(' ').slice(0,2).join(' ')),practiceStore:()=>w.store,diskInputs:()=>w,
    fixture:()=>({openProfile}),tellOwner() {},localRemoval:()=>({}),profileFolder() {},liveIO:()=>io})
  return {lines,looks,exit:process.exitCode,tripped:r.g.failed()}
}
test('V5 control: the whole command on a good first look prints DONE alone and ends 0',async()=>{
  const seen=await typed()
  assert.deepEqual([seen.lines,seen.exit,seen.tripped],[['DONE OK'],0,undefined])
  assert.ok(seen.looks>=3,'the run, and then its closing twice, look at whether the stop tripped: '+seen.looks)
})
test('V5 from the last question on, a trip just after any look at the stop is printed, also after DONE, and the command ends 1',async()=>{
  const {looks}=await typed(),ends=[]
  for(let at=1;at<looks;at++) {
    const seen=await typed(at)
    assert.equal(seen.tripped,'UNROUTED','control: it tripped, at look '+at)
    ends.push(seen.lines.join(', ')+' / '+seen.exit)
    assert.ok(seen.lines.includes('FAILED UNROUTED')&&seen.exit===1&&seen.lines.at(-1)!=='DONE OK','look '+at+' of '+looks+': '+ends.at(-1))
  }
  assert.ok(ends.includes('DONE OK, FAILED UNROUTED / 1'),'control: one of them falls after DONE: '+ends.join(' | '))
})
test('V5 control: a trip after the last look of all, taken with the window closed, is after the run',async()=>{
  const {looks}=await typed(),seen=await typed(looks)
  assert.deepEqual([seen.lines,seen.exit,seen.tripped],[['DONE OK'],0,'UNROUTED'])
})
