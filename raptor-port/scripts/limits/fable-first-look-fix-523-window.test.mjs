// A reader's proofs for the first look's correction (chat 523, 22 Dec 26), in a real Chromium behind the real guard.
// Every server is a stand-in on this machine. All names, addresses and ids are made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

// Borrow the first look's own window and stand-ins, as its correction's own test does. Its tests do not run here.
const file=new URL('./limits-first-look-window.test.mjs?fable523',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==file.href) return result
  let source=String(result.source)
  const from="import test,{after} from 'node:test'"
  assert.equal(source.split(from).length,2,'once')
  source=source.replace(from,()=>"import {after} from 'node:test'\nconst test=()=>{}")
  return {...result,source:source+'\nexport {setup,loaded,until,noise,post,auto,relay,exchange,reads,who}'}
}})
const {setup,loaded,until,noise,post,auto,relay,exchange,reads,who}=await import(file.href).finally(()=>hook.deregister())
const limit={timeout:60000}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const noteCode=s=>s.store.entries('looks').at(-1)?.at(0)?.code

// What is still on its way when the sign-in is through: two tries he left and a request of the page's own server.
// Their answers come while the database is being asked who is signed in, or never.
for(const [label,release] of [['answer during the first read',true],['never answer',false]])
test('X1 two tries he left and the page’s own request '+label+': DONE alone, and closing prints nothing',limit,async t=>{
  const held=[]
  let asked=0
  const s=await setup(t,{byHand:true,async at(x) {
    if(x.label==='signin POST /login'&&x.count===1) held.push(()=>x.go('/again'))
    else if(x.label==='signin POST /login'&&x.count===2) held.push(()=>x.html('An old page'+post(relay+'/')+auto))
    else if(x.label==='signin POST /login') x.html(noise+post(relay+'/')+
      '<script>fetch("/own").catch(()=>{});fetch("/gate").then(()=>document.forms[0].submit())</script>')
    else if(x.label==='signin GET /own') held.push(()=>x.html('late'))
    // The page moves on only once its own request has reached the server, as in W3 of the fix's own window tests. Under
    // load the post could be judged first, and the test died in its own set-up.
    else if(x.label==='signin GET /gate') {
      await until(()=>s.arrivals.includes('signin GET /own'))
      x.html('go')
    } else if(x.label==='relay POST /') {
      await until(()=>s.arrivals.includes('signin GET /own'))
      return false
    } else if(x.label===who&&!asked++) {
      if(release) for(const late of held) late()
      await pause(600)
      return false
    } else return false
    return true
  }})
  s.io.closeFailures=[]
  assert.deepEqual(await s.run(async()=>{
    await loaded(s)
    await s.page.evaluate(()=>{
      const form=document.forms[0]
      form.submit()
      setTimeout(()=>form.submit(),60)
      setTimeout(()=>form.submit(),120)
    })
  }),['DONE'])
  assert.equal(held.length,3,'control: all three were still waiting when the sign-in went through')
  assert.equal(asked,1,'control: the first read was reached')
  assert.deepEqual(s.arrivals.filter(x=>!['signin GET /own','signin GET /gate'].includes(x)),
    [...exchange.slice(0,2),'signin POST /login','signin POST /login','signin POST /login',...exchange.slice(3),...reads])
  assert.ok(!s.arrivals.includes('signin GET /again'),'the old redirect was not opened')
  assert.equal(noteCode(s),'OK')
  assert.equal(s.handle.failed(),undefined)
  await s.handle.close()
  await pause(500)
  assert.deepEqual(s.io.closeFailures.map(x=>x.status+' '+x.code),[])
  assert.equal(s.handle.failed(),undefined)
})
// The stop trips by itself, and so closes the window itself, while a sign-in answer is on its way. He closed nothing.
const trip=s=>assert.throws(()=>s.context.browser,{code:'UNROUTED'})
test('X3 control: the stop trips while he is only reading the sign-in page: one line',limit,async t=>{
  const s=await setup(t,{byHand:true})
  assert.deepEqual(await s.run(async()=>{await loaded(s);trip(s)}),['FAILED UNROUTED'])
})
test('X3 the stop trips by itself while a sign-in answer is on its way: his closing of the window is never named',{timeout:120000},async t=>{
  const seen=[]
  for(let n=0;n<8;n++) {
    const s=await setup(t,{async at(x) {
      if(x.label!=='signin POST /login') return false
      trip(s)
      await pause(300)
      return true
    }})
    seen.push((await s.run()).join(' + '))
  }
  console.log('X3 lines seen: '+JSON.stringify(seen))
  assert.deepEqual([...new Set(seen)],['FAILED UNROUTED'])
})
// What a page can do by itself that makes the browser give a request up before the stop is asked about it.
const double='<script>document.forms[0].submit();document.forms[0].submit()</script>'
const cancelled='<script>{const c=new AbortController();fetch("/poll",{signal:c.signal}).catch(()=>{});c.abort()}</script>'
for(const [label,page] of [
  ['posts its form twice in one instant',x=>x.html(noise+post(relay+'/')+double)],
  ['cancels a request of its own at once',x=>x.html(noise+cancelled+post(relay+'/')+auto)],
  ['asks for a picture that its own rules forbid',x=>{
    x.res.writeHead(200,{'content-type':'text/html','content-security-policy':"img-src 'none'"})
    x.res.end('<link rel="icon" href="data:,"><img src="/logo.png">'+post(relay+'/')+auto)
  }]])
test('X4 the sign-in page '+label+': the sign-in still goes through',limit,async t=>{
  const s=await setup(t,{at(x) {
    if(x.label!=='signin POST /login') return false
    page(x)
    return true
  }})
  const lines=await s.run()
  console.log('X4 '+label+': '+JSON.stringify(lines)+' '+JSON.stringify(s.arrivals.filter(x=>!x.startsWith('practice'))))
  assert.deepEqual(lines,['DONE'])
})
// The limit is over once the last answer is in: it cannot cut the three reads short, and it cannot be met twice.
test('X2 the limit runs out during the reads, after the last answer: still DONE',limit,async t=>{
  // The limit starts before the first request, so it has passed once 4.3 seconds lie behind that request's arrival.
  let started,waited=0
  const s=await setup(t,{async at(x) {
    if(x.label==='practice GET /') started??=Date.now()
    if(x.label!==who) return false
    waited=Math.max(0,4300-(Date.now()-started))
    await pause(waited)
    return false
  }})
  s.io.proveLimit=4000
  const lines=await s.run()
  assert.ok(waited>0&&Date.now()-started>4300,'control: the sign-in was through in time, and the limit then passed during the first read')
  assert.deepEqual(lines,['DONE'])
  assert.equal(noteCode(s),'OK')
})
