// A stand-in reader's proof on the third design (chat 541, 23 Dec 26). No browser. All names, addresses and ids
// are made up. D4382: a request the stop refused that the browser then reports as finished trips the stop. The build
// asks only whether the stop had approved the request for sending. It also refuses an answer it already holds (a try he
// replaced) and lets a redirect go, and a request it has approved may still be unanswered. None of the three was
// ever handed to the browser, so none can finish there.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const file=new URL('./limits-first-look-fix.test.mjs?standin2design3',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const m=next(u,c)
  if(u!==file.href) return m
  const from="import test,{describe} from 'node:test'",source=String(m.source)
  assert.equal(source.split(from).length,2,'once')
  return {...m,source:source.replace(from,()=>'const test=()=>{},describe=()=>{}')+'\nexport {stepping,upTo,soon,login,signinPost}'}
}})
const {stepping,upTo,soon,login,signinPost}=await import(file.href).finally(()=>hook.deregister())
const tick=()=>new Promise(resolve=>setTimeout(resolve,20))

// He presses, and presses again. The first try's answer comes late, and the stop refuses to hand it over. `report` is
// what the browser then says of that first request.
async function late(report,answer=r=>r.res(200)) {
  const r=await stepping('signin'),old=r.req(login+'/login',signinPost),now=r.req(login+'/login',signinPost)
  const held=Promise.withResolvers()
  let aborted=0,handed=0
  const how={abort:async()=>{aborted++},fulfill:async()=>{handed++}}
  r.heard.request(old)
  const first=r.send(old,{...how,fetch:()=>held.promise})
  await tick()
  r.heard.request(now)
  await r.send(now,{fetch:async()=>r.res(200)})
  r.heard.requestfinished(now)
  held.resolve(answer(r))
  await first
  assert.deepEqual([aborted,handed],[1,0],'control: the late answer was refused, not handed over')
  r.heard[report](old)
  const tripped=r.g.failed()
  if(tripped) return tripped
  // The step goes on to its end and the stop has nothing left to say: this run prints DONE.
  await upTo('done',r)
  await r.g.leave(r.tab)
  assert.deepEqual(await soon(r.g.readStates),[])
  return r.g.failed()??'DONE'
}
test('control: the late answer refused, and the browser says that the request failed: nothing trips',async()=>{
  assert.equal(await late('requestfailed'),'DONE')
})
test('the late answer to a try he replaced is refused, and the browser says that the request finished: the stop trips',async()=>{
  assert.equal(await late('requestfinished'),'REQUEST_UNCERTAIN')
})
test('a redirect the stop let go, and the browser says that the request finished: the stop trips',async()=>{
  const r=await stepping('signin'),page=r.req(login+'/login',signinPost)
  r.heard.request(page)
  await r.send(page,{fetch:async()=>r.res(302,login+'/again')})
  assert.deepEqual(r.tab.opened,[login+'/again'],'control: the stop let it go and opened the next page itself')
  assert.equal(r.g.failed(),undefined,'control')
  r.heard.requestfinished(page)
  assert.equal(r.g.failed(),'REQUEST_UNCERTAIN')
})
test('a request the stop has sent and has no answer to, and the browser says that it finished: the stop trips',async()=>{
  const r=await stepping('signin'),own=r.req(login+'/poll',{nav:false})
  r.heard.request(own)
  void r.send(own,{fetch:()=>new Promise(()=>{})})
  await tick()
  assert.equal(r.g.failed(),undefined,'control')
  r.heard.requestfinished(own)
  assert.equal(r.g.failed(),'REQUEST_UNCERTAIN')
})
test('control: an answer the stop did hand over finishes, and nothing trips',async()=>{
  const r=await stepping('signin'),own=r.req(login+'/poll',{nav:false})
  r.heard.request(own)
  await r.send(own,{fetch:async()=>r.res(200)})
  r.heard.requestfinished(own)
  assert.equal(r.g.failed(),undefined)
})
