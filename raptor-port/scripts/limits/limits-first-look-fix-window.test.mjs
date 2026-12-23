// The first look's correction after its four reads (D4351, D4323), in a real Chromium behind the real guard.
// Every server is a stand-in on this machine. All names, addresses and ids are made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createSocket} from 'node:dgram'
import {mkdtempSync,rmSync} from 'node:fs'
import {createServer} from 'node:http'
import {registerHooks} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright'
import {approve,url} from './fixtures.mjs'
import {openProfile} from './limits-guard.mjs'
import {readPolicy} from './limits-guard-live.mjs'
import {visit} from './limits-live.mjs'

// Borrow the first look's own window and stand-ins. Its tests do not run here.
const file=new URL('./limits-first-look-window.test.mjs?fix',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==file.href) return result
  let source=String(result.source)
  for(const [from,to] of [["import test,{after} from 'node:test'","import {after} from 'node:test'\nconst test=()=>{}"],
    ['const s={w,io,arrivals,keys,store:w.store}','const s={w,io,arrivals,keys,store:w.store,profiles,transport}'],
    ['s.run=async wait=>{','s.run=async (wait,opener=open)=>{'],
    ["await visit(io,profiles,'prove','A',open,wait??(()=>{}))","await visit(io,profiles,'prove','A',opener,wait??(()=>{}))"]]) {
    assert.equal(source.split(from).length,2,'once: '+from)
    source=source.replace(from,()=>to)
  }
  return {...result,source:source+'\nexport {setup,loaded,until,noise,post,auto,relay,exchange,reads,who,browser}'}
}})
const {setup,loaded,until,noise,post,auto,relay,exchange,reads,who,browser}=await import(file.href).finally(()=>hook.deregister())
// The browser's own way to open a line to a tab, kept from before any stop is attached: the stop locks the window's own.
const spare=await browser.newContext(),openLine=spare.newCDPSession
await spare.close()
const limit={timeout:60000}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const noteCode=s=>s.store.entries('looks').at(-1)?.at(0)?.code

for(const [label,nth,stage] of [['practice GET /',1,'root'],['signin GET /authorize',1,'signin'],['signin POST /login',1,'signin'],
  ['relay POST /',1,'relay'],['practice POST /',1,'post'],['practice GET /',2,'last']])
test('W1 the limit runs out while '+label+', time '+nth+', is on its way',limit,async t=>{
  const real=Date.now
  let shift=0
  t.mock.method(Date,'now',()=>real()+shift)
  const s=await setup(t,{at(x) {
    if(x.label===label&&x.count===nth) shift=900001
    return false
  }})
  assert.deepEqual(await s.run(),['STOPPED SIGNIN_NEEDED'])
  assert.equal(s.arrivals.at(-1),label,'nothing was sent after it')
  assert.deepEqual([s.note().code,s.note().stage],['SIGNIN_NEEDED',stage])
})
test('W2 the list’s mark renewed during the last read ends in FIRST_LOOK_CHANGED, never DONE',limit,async t=>{
  const s=await setup(t,{at({address}) {
    if(!address.endsWith('=more')) return
    const marks=s.store.get('lists')
    s.store.put('lists',{...marks,firstLook:{...marks.firstLook,date:'2026-12-23T01:00:00.000Z'}})
    assert.equal(s.keys.pop(),'lists')
  }})
  assert.deepEqual(await s.run(),['STOPPED FIRST_LOOK_CHANGED'])
  assert.equal(noteCode(s),'FIRST_LOOK_CHANGED')
})
for(const [label,answered] of [['answered after its page has moved on',true],['never answered',false]])
test('W3 a request of the sign-in page’s own server, '+label+', does not spoil a good sign-in',limit,async t=>{
  const s=await setup(t,{async at(x) {
    // The page moves on only once its own request has reached the server, so the stop has judged that one first. It
    // learns of the arrival by a second request, which the server answers only then (mended with D4352: under load
    // the post could be judged first, and the test died in its own set-up).
    if(x.label==='signin POST /login') x.html(noise+post(relay+'/')+
      '<script>fetch("/own").catch(()=>{});fetch("/gate").then(()=>document.forms[0].submit())</script>')
    else if(x.label==='signin GET /own') {
      if(!answered) return true
      await pause(200)
      x.html('late')
    } else if(x.label==='signin GET /gate') {
      await until(()=>s.arrivals.includes('signin GET /own'))
      x.html('go')
    } else return false
    return true
  }})
  s.io.closeFailures=[]
  assert.deepEqual(await s.run(),['DONE'])
  assert.deepEqual(s.arrivals.filter(x=>!['signin GET /own','signin GET /gate'].includes(x)),[...exchange,...reads])
  assert.equal(noteCode(s),'OK')
  // The command prints whatever goes wrong while the window closes. A request cut off by it prints nothing.
  await s.handle.close()
  await pause(500)
  assert.deepEqual(s.io.closeFailures.map(x=>x.status+' '+x.code),[])
  assert.equal(s.handle.failed(),undefined)
})
test('W4 a first look after binding stops NO_BINDING, opens nothing and writes nothing',limit,async t=>{
  const s=await setup(t)
  await approve(s.w)
  const before=s.store.get('lookAddress')
  assert.ok(s.store.get('pins')&&before)
  s.keys.length=0
  await assert.rejects(visit(s.io,new Map(),'prove','A',()=>assert.fail('opened')),{code:'NO_BINDING'})
  assert.deepEqual([s.keys,s.arrivals,s.store.get('lookAddress')],[[],[],before])
})
test('W5 a note that fails once is not written again, and there is no DONE',limit,async t=>{
  const s=await setup(t,{kept:true}),{put}=s.store
  let tries=0
  s.store.put=(key,value)=>{
    if(key.startsWith('looks:')&&++tries===1) throw Error('EPERM: rename')
    put(key,value)
  }
  assert.deepEqual(await s.run(),['STOPPED INTERNAL','FAILED INTERNAL'])
  assert.equal(tries,1)
})
test('W5 the note carries the line that is printed first',limit,async t=>{
  const s=await setup(t,{kept:true,async at({label}) {
    if(label===who) await s.context.close()
  }})
  const [first]=await s.run()
  assert.equal(first,'FAILED REQUEST_UNCERTAIN')
  assert.equal(noteCode(s),'REQUEST_UNCERTAIN')
})
test('W6 one code with two statuses keeps both its lines',limit,async t=>{
  const s=await setup(t,{kept:true}),{put}=s.store
  s.store.put=(key,value)=>{
    if(!key.startsWith('looks:')) return put(key,value)
    // The window closes just as the note is refused.
    s.context.pages=()=>[]
    throw Error('EPERM: rename')
  }
  assert.deepEqual((await s.run()).sort(),['FAILED INTERNAL','STOPPED INTERNAL','STOPPED INTERRUPTED'])
})
test('W7 a sign-in try pressed three times: the two he left answer late, one by a redirect and one not at all',limit,async t=>{
  const held=[]
  const s=await setup(t,{byHand:true,async at(x) {
    if(x.label==='signin POST /login'&&x.count===1) held.push(()=>x.go('/again'))
    else if(x.label==='signin POST /login'&&x.count===2) held.push(()=>x.req.socket.destroy())
    else if(x.label==='relay POST /') {
      for(const late of held) late()
      await pause(400)
      return false
    } else return false
    return true
  }})
  assert.deepEqual(await s.run(async()=>{
    await loaded(s)
    await s.page.evaluate(()=>{
      const form=document.forms[0]
      form.submit()
      setTimeout(()=>form.submit(),60)
      setTimeout(()=>form.submit(),120)
    })
  }),['DONE'])
  assert.equal(held.length,2,'control: both old tries were still waiting')
  assert.deepEqual(s.arrivals.filter(x=>!x.startsWith('practice')),
    ['signin GET /authorize','signin POST /login','signin POST /login','signin POST /login','relay POST /'])
})
// A known limit, pinned so that it is not a surprise: the guard's fetch shares the window's cookies, so the late
// answer to a try he left is thrown away as a page but can still change a cookie. It moves no stage. If the
// database then knows another account, the reads stop. The folder is cleared after every try (D4326).
test('W7 the late answer to a try he left can still change a cookie, and nothing else',limit,async t=>{
  const color=(x,value)=>x.res.setHeader('set-cookie','color='+value+'; Path=/; Secure; SameSite=None')
  let release,asked
  const s=await setup(t,{byHand:true,async at(x) {
    if(x.label==='signin POST /login'&&x.count===1) release=()=>{color(x,'old');x.html('Old')}
    else if(x.label==='signin POST /login') {
      color(x,'new')
      x.html(post('/third')+'<script>setTimeout(()=>document.forms[0].submit(),600)</script>')
      setTimeout(release,200)
    } else if(x.label==='signin POST /third') {
      asked=/color=(\w+)/.exec(x.req.headers.cookie)?.[1]
      x.html(post(relay+'/')+auto)
    } else return false
    return true
  }})
  assert.deepEqual(await s.run(async()=>{
    await loaded(s)
    await s.page.evaluate(()=>{
      const form=document.forms[0]
      form.submit()
      setTimeout(()=>form.submit(),100)
    })
  }),['DONE'])
  assert.equal(asked,'old')
  assert.deepEqual(s.arrivals.slice(-8),['signin POST /third',...exchange.slice(3),...reads])
})
test('W8 the whole window closed while a sign-in answer is on its way names the closing, with or without the stop’s own line',limit,async t=>{
  for(let n=0;n<8;n++) {
    const s=await setup(t,{async at(x) {
      if(x.label!=='signin POST /login') return false
      setTimeout(()=>s.context.close().catch(()=>{}),20)
      await pause(300)
      return true
    }})
    assert.deepEqual((await s.run()).filter(x=>x!=='FAILED UNROUTED'),['STOPPED INTERRUPTED'],String(n))
  }
})
test('W8 a lost answer told before he closes the window stays the reason',limit,async t=>{
  const s=await setup(t,{at({req}) {req.socket.destroy();return true}})
  assert.deepEqual(await s.run(async()=>{
    assert.throws(()=>s.policy.stopped(),{code:'NO_REPLY'})
    await s.page.close()
  }),['STOPPED NO_REPLY','STOPPED INTERRUPTED'])
})
test('W9 a first read the database never answers is a lost reply, not the test’s own failure',{timeout:90000},async t=>{
  const s=await setup(t,{kept:true,at(x) {return x.label===who}})
  assert.deepEqual(await s.run(),['FAILED REQUEST_UNCERTAIN','STOPPED NO_REPLY'])
  assert.equal(noteCode(s),'REQUEST_UNCERTAIN','the note carries the line printed first')
})
test('W9 a read lost after he closed only the first tab is still a lost reply',limit,async t=>{
  const s=await setup(t,{kept:true,async at({label,req}) {
    if(label!==who) return
    await s.page.close()
    assert.equal(s.context.pages().length,1,'control')
    req.socket.destroy()
    return true
  }})
  assert.deepEqual(await s.run(),['FAILED REQUEST_UNCERTAIN','STOPPED NO_REPLY'])
})
for(const name of ['WhoAmI','RetrieveCurrentOrganization'])
test('W10 a single answer of '+name+' that is also a collection is refused',limit,async t=>{
  const s=await setup(t,{kept:true})
  s.w.replies[name].value=[]
  assert.deepEqual(await s.run(),['STOPPED FORM'])
  assert.equal(noteCode(s),'FORM')
})

// The window as the command opens it, by openProfile itself. Only the stand-ins are joined on: the guard's own sends
// go to them through a ready local proxy, which the browser is told of too.
// It is the full browser he will see, only unseen: Playwright's usual headless browser is a smaller one, which knows
// a switch by another name (found 22 Dec 26, in a visible window).
// The busy page's files got past the stop without these rules in most tries, not in all, so that control could make
// this test red by chance (D4352). What gets out without the rules is now shown by ways out that get out every time:
// W12, W13 (security-w11-control-523-window.test.mjs) and W14.
const full={channel:'chromium',headless:true}
const busy='<script>let i=0;const go=()=>{new Image().src="https://telemetry.invalid/p"+i++};'+
  'for(let k=0;k<20;k++) go();setInterval(go,1)</script>'
async function opened(t) {
  const s=await setup(t,{at(x) {
    if(x.label==='relay POST /') x.html(post(url+'/')+busy+auto)
    else if(/^telemetry /.test(x.label)) x.html('')
    else return false
    return true
  }})
  const launch=chromium.launchPersistentContext.bind(chromium),proxy=await s.transport.proxy('A')
  const mocked=t.mock.method(chromium,'launchPersistentContext',async(_,options)=>{
    const context=await launch('',{...options,...full,proxy,ignoreHTTPSErrors:true})
    t.after(()=>context.close())
    return context
  })
  // What the command's own disk inputs carry.
  for(const key of ['paths','realpath']) s.io[key]=s.w[key]
  s.io.madeHere=()=>{}
  const lines=await s.run(undefined,async(letter,wanted)=>{
    const handle=await openProfile(s.io.profileIO(letter,wanted),letter,'D:/raptor-work/398-db-limits/example/profile-A')
    s.profiles.set(letter,handle)
    // The folder's own record is openProfile's, not the first look's.
    s.keys.splice(0,s.keys.length,...s.keys.filter(x=>!['ledger','local'].includes(x)))
    return handle
  }).catch(error=>{
    if(!/it left the browser/.test(error.message)) throw error
    return ['LEFT']
  })
  mocked.mock.restore()
  await pause(100)
  return {s,lines,left:s.arrivals.filter(x=>x.startsWith('telemetry ')).length}
}
test('W11 from the first look’s own window nothing leaves past the stop, and the sign-in still goes through',{timeout:120000},async t=>{
  for(let n=0;n<3;n++) {
    const {s,lines,left}=await opened(t)
    assert.equal(left,0)
    assert.deepEqual(lines,['DONE'])
    assert.deepEqual(s.arrivals,[...exchange,...reads])
  }
})
test('W12 the first look’s own launch rules also stop a peer connection, with no page rule to help',limit,async t=>{
  const launch=chromium.launchPersistentContext.bind(chromium),s=await setup(t)
  let own
  t.mock.method(chromium,'launchPersistentContext',async(_,options)=>{own=options;throw Error('stopped')})
  for(const key of ['paths','realpath']) s.io[key]=s.w[key]
  s.io.madeHere=()=>{}
  s.io.policy=readPolicy(s.io,'A',{first:true,mode:'observe',prove:true})
  await assert.rejects(openProfile(s.io,'A','D:/raptor-work/398-db-limits/example/profile-A'),/stopped/)
  const arrived=async args=>{
    let packets=0
    const socket=createSocket('udp4').on('message',()=>packets++)
    await new Promise(resolve=>socket.bind(0,'127.0.0.1',resolve))
    const context=await launch('',{...own,args,...full})
    try {
      await context.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<p>Made up</p>'}))
      const [page]=context.pages()
      await page.goto('https://page.invalid/')
      await page.evaluate(async port=>{
        const peer=new RTCPeerConnection({iceServers:[{urls:'stun:127.0.0.1:'+port}]})
        peer.createDataChannel('x')
        await peer.setLocalDescription(await peer.createOffer())
        await new Promise(resolve=>setTimeout(resolve,2500))
      },socket.address().port)
      return packets
    } finally {
      await context.close()
      socket.close()
    }
  }
  const [closed,control]=await Promise.all([arrived(own.args),arrived(['--disable-shared-workers'])])
  assert.ok(control>0,'control: without the rules it does get out')
  assert.equal(closed,0)
})
// D4380. The browser has one word, net::ERR_ABORTED, for a page load it cancelled unsent and for one it cancelled after
// sending it. The stop cannot tell them apart by the word. What tells them apart is this window: a page load that got
// past the stop, here let through on purpose, reaches nothing from it, left alone or cancelled. Left alone it fails
// with a word of the network, and that word trips the stop. Without the rules it gets out, every time.
test('W14 a page load let past the stop in the first look’s own window reaches nothing, left alone or cancelled',limit,async t=>{
  const launch=chromium.launchPersistentContext.bind(chromium),s=await setup(t)
  let own
  t.mock.method(chromium,'launchPersistentContext',async(_,options)=>{own=options;throw Error('stopped')})
  for(const key of ['paths','realpath']) s.io[key]=s.w[key]
  s.io.madeHere=()=>{}
  s.io.policy=readPolicy(s.io,'A',{first:true,mode:'observe',prove:true})
  await assert.rejects(openProfile(s.io,'A','D:/raptor-work/398-db-limits/example/profile-A'),/stopped/)
  const tried=async args=>{
    const arrived=[],words={}
    const server=createServer((req,res)=>{
      arrived.push(req.url)
      if(req.url!=='/held') res.end('<p>Made up</p>')
    })
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    const base='http://127.0.0.1:'+server.address().port
    const context=await launch('',{...own,args,...full})
    try {
      context.on('requestfailed',r=>{words[new URL(r.url()).pathname]=r.failure()?.errorText})
      // A stop that was got past: everything for the made-up server is let through.
      await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():
        route.fulfill({contentType:'text/html',body:'<p>Made up</p>'}))
      const [page]=context.pages()
      await page.goto('https://page.invalid/')
      await page.goto(base+'/alone').catch(()=>{})
      await pause(700)
      await page.goto('https://page.invalid/').catch(()=>{})
      // Let through, and replaced at once by another page load.
      void page.goto(base+'/held').catch(()=>{})
      await page.goto('https://page.invalid/next').catch(()=>{})
      await pause(1000)
      return {arrived,words}
    } finally {
      await context.close()
      server.closeAllConnections()
      server.close()
    }
  }
  const [closed,control]=await Promise.all([tried(own.args),tried(['--disable-shared-workers'])])
  assert.ok(control.arrived.includes('/alone'),'control: without the rules it does get out')
  assert.deepEqual(closed.arrived,[])
  assert.match(closed.words['/alone'],/^net::ERR_(?!ABORTED$)/,'left alone it fails on the network, with a word that trips the stop')
  assert.match(closed.words['/held'],/^net::ERR_/,'cancelled or failed, it reached nothing')
})

// D4380, the addendum. The stop's own line to the browser. The first look's window sends nothing itself, so the
// browser must never say on that line that it sends a request of the tab's page. If it does, the stop trips.
// Each test opens the window as the command does, in the small browser or the full one, and puts a second line to the
// tab beside the stop's: it only writes down what the browser announces, and what it says it sends itself.
const browsers={small:{headless:true},full}
const seal=/^--(?:host-resolver-rules|proxy-server|proxy-bypass-list)=/
// Waits, for a while only, until the stop has asked the browser for a second line.
const asked=async(lines,ms=3000)=>{for(const end=Date.now()+ms;lines.length<2&&Date.now()<end;) await pause(20)}
async function lined(t,{which='full',folder='',sealed=true,at,past,lines}={}) {
  const s=await setup(t,{at})
  const launch=chromium.launchPersistentContext.bind(chromium),proxy=await s.transport.proxy('A'),said=[]
  const mocked=t.mock.method(chromium,'launchPersistentContext',async(_,options)=>{
    const args=sealed?options.args:options.args.filter(x=>!seal.test(x))
    const context=await launch(folder,{...options,args,...browsers[which],proxy,ignoreHTTPSErrors:true})
    t.after(()=>context.close().catch(()=>{}))
    const [page]=context.pages(),line=await context.newCDPSession(page)
    line.on('Network.requestWillBeSent',()=>said.push('announced'))
    line.on('Network.requestWillBeSentExtraInfo',()=>said.push('SENT'))
    await line.send('Network.enable')
    // A stop that was got past: a rule of the tab's own, set before the stop is attached, lets every request for one
    // made-up server through. A tab's own rule is asked before the window's, so the stop is never asked.
    if(past) await page.route(past+'/**',route=>route.continue())
    // The lines the stop itself opens, in order. One the browser would not give is written down as nothing.
    if(lines) context.newCDPSession=async target=>{
      try {
        const own=await openLine.call(context,target)
        lines.push(own)
        return own
      } catch(error) {
        lines.push(null)
        throw error
      }
    }
    Object.assign(s,{context,page})
    return context
  })
  // What the command's own disk inputs carry.
  for(const key of ['paths','realpath']) s.io[key]=s.w[key]
  s.io.madeHere=()=>{}
  s.go=wait=>s.run(wait,async(letter,wanted)=>{
    const handle=await openProfile(s.io.profileIO(letter,wanted),letter,'D:/raptor-work/398-db-limits/example/profile-A')
    s.profiles.set(letter,handle)
    // The folder's own record is openProfile's, not the first look's.
    s.keys.splice(0,s.keys.length,...s.keys.filter(x=>!['ledger','local'].includes(x)))
    return handle
  }).finally(()=>mocked.mock.restore())
  return Object.assign(s,{said})
}
// One good sign-in with everything a page does beside it: files the stop refuses, a picture the page's own rules
// forbid, a form posted twice in one instant, pages the stop opens again, the three reads.
const forbidden=x=>{
  if(x.label!=='signin POST /login') return false
  x.res.writeHead(200,{'content-type':'text/html','content-security-policy':"img-src 'none'"})
  x.res.end('<link rel="icon" href="data:,"><img src="/logo.png">'+noise+post(relay+'/')+
    '<script>document.forms[0].submit();document.forms[0].submit()</script>')
  return true
}
for(const which of ['small','full'])
test('W15 from its opening to its close the first look’s window never says that it sends a request itself: the '+which+' browser, the folder kept',{timeout:120000},async t=>{
  const folder=mkdtempSync(join(tmpdir(),'first-look-'))
  t.after(()=>{try {rmSync(folder,{recursive:true,force:true,maxRetries:5})} catch { /* the browser may still hold a file */ }})
  for(const run of ['a new folder','the folder kept']) {
    const lines=[]
    const s=await lined(t,{which,folder,lines,at:forbidden})
    assert.deepEqual(await s.go(),['DONE'],run)
    await s.context.close()
    assert.ok(s.said.filter(x=>x==='announced').length>=8,'control: the second line hears the tab’s requests')
    assert.deepEqual(s.said.filter(x=>x==='SENT'),[],run)
    // Closing the window takes the stop's line with it. A new line the stop then asks for is not given, and
    // nothing trips after the end.
    await asked(lines,1000)
    assert.ok(lines.length<2||lines[1]===null,run)
    assert.equal(s.profiles.get('A').failed(),undefined,run)
  }
})
const past='https://past.invalid'
for(const which of ['small','full'])
test('W16 a page load that got past the stop and that the browser itself sent trips the stop, cancelled at once or not: the '+which+' browser',limit,async t=>{
  // The window's own rules are taken away here: with them nothing can be sent at all (the control, next).
  // The page posts its form once that load has arrived, which it learns by a second request, and the browser then
  // cancels the load it had sent. A press from here would wait for that load to end, and so would never come.
  const s=await lined(t,{which,sealed:false,past,async at(x) {
    if(x.label==='signin GET /authorize') x.html(post('/login','Next')+'<script>location.href="'+past+'/held";'+
      'fetch("/gate").then(()=>document.forms[0].submit())</script>')
    else if(x.label==='signin GET /gate') {
      await until(()=>s.arrivals.includes('past GET /held'))
      x.html('go')
    // Received, and never answered.
    } else if(x.label!=='past GET /held') return false
    return true
  }})
  const lines=await s.go()
  assert.ok(s.arrivals.includes('past GET /held'),'control: it went out, and the stop was never asked about it')
  assert.ok(s.said.includes('SENT'),'control: the browser said that it sent it')
  assert.equal(lines[0],'FAILED UNROUTED')
})
test('W16 control: in the first look’s own window the same page load is sent nowhere, cancelled at once or left alone, and the browser says nothing',{timeout:120000},async t=>{
  const seen={}
  for(const gap of [0,1,3,40]) {
    const s=await lined(t,{past,at(x) {
      if(x.label!=='signin GET /authorize') return false
      x.html(post('/login','Next')+'<script>location.href="'+past+'/held";setTimeout(()=>document.forms[0].submit(),'+gap+')</script>')
      return true
    }})
    const lines=await s.go()
    await s.context.close().catch(()=>{})
    assert.ok(!s.arrivals.some(x=>x.startsWith('past ')),'it reached nothing')
    assert.deepEqual(s.said.filter(x=>x==='SENT'),[],'and the browser never said that it sent it')
    // Cancelled before the dead way out had failed, it ends nothing. Left to fail there, its word trips the stop.
    assert.ok(lines.join()==='DONE'||lines[0]==='FAILED UNROUTED',lines.join())
    seen[gap+' ms: '+lines[0]]=(seen[gap+' ms: '+lines[0]]??0)+1
  }
  console.log('W16 control: '+JSON.stringify(seen))
})
test('W17 the stop’s own line lost while the tab is still there trips the stop',limit,async t=>{
  const lines=[]
  const s=await lined(t,{lines,at(x) {
    if(x.label!=='signin GET /authorize') return false
    x.html(post('/login','Next'))
    return true
  }})
  const printed=await s.go(async()=>{
    await s.page.getByText('Next').waitFor()
    assert.equal(lines.length,1,'control: the stop opened one line')
    await lines[0].detach()
    await asked(lines)
    await s.page.getByText('Next').click({timeout:2000}).catch(()=>{})
  })
  assert.equal(printed[0],'FAILED UNROUTED')
})
for(const [label,whole] of [['the tab',false],['the whole window',true]])
test('W17 the stop’s own line lost because he closed '+label+' trips nothing',limit,async t=>{
  const lines=[]
  const s=await lined(t,{lines,at(x) {
    if(x.label!=='signin GET /authorize') return false
    x.html(post('/login','Next'))
    return true
  }})
  const printed=await s.go(async()=>{
    await s.page.getByText('Next').waitFor()
    await (whole?s.context:s.page).close()
    await asked(lines)
  })
  assert.equal(lines[1],null,'control: the stop asked for a new line, and the browser gave none')
  assert.deepEqual(printed,['STOPPED INTERRUPTED'])
  assert.equal(s.profiles.get('A').failed(),undefined)
})

// D4382. The browser's cancel word now also counts for a file of the tab's own page, in the step. So a file that was
// really sent must be heard on the stop's own line, whatever the page then does with it. The window's own rules are
// taken away here, as in W16: with them nothing can be sent at all.
for(const which of ['small','full'])
test('W18 a file that got past the stop and that the browser itself sent trips the stop, though the page then cancels it: the '+which+' browser',limit,async t=>{
  const s=await lined(t,{which,sealed:false,past,async at(x) {
    if(x.label==='signin GET /authorize') x.html(post('/login','Next')+'<script>const c=new AbortController();'+
      'fetch("'+past+'/held",{mode:"no-cors",signal:c.signal}).catch(()=>{});'+
      'fetch("/gate").then(()=>{c.abort();setTimeout(()=>document.forms[0].submit(),300)})</script>')
    else if(x.label==='signin GET /gate') {
      await until(()=>s.arrivals.includes('past GET /held'))
      x.html('go')
    // Received, and never answered.
    } else if(x.label!=='past GET /held') return false
    return true
  }})
  const lines=await s.go()
  assert.ok(s.arrivals.includes('past GET /held'),'control: it went out, and the stop was never asked about it')
  assert.ok(s.said.includes('SENT'),'control: the browser said that it sent it')
  assert.equal(lines[0],'FAILED UNROUTED')
})
// D4382. In a first look the page has no fetchLater. A page that leaves a message for later only when it can signs in
// all the same, and nothing is asked for.
for(const which of ['small','full'])
test('W19 a sign-in page that would use fetchLater when it is there signs in all the same, and asks for nothing: the '+which+' browser',limit,async t=>{
  const s=await lined(t,{which,at(x) {
    if(x.label!=='signin GET /authorize') return false
    x.html(post('/login','Next')+'<script>if(typeof fetchLater==="function") fetchLater("/later",{method:"POST",body:"typed=made-up",activateAfter:0});'+
      'setTimeout(()=>document.forms[0].submit(),300)</script>')
    return true
  }})
  assert.deepEqual(await s.go(),['DONE'])
  assert.ok(!s.arrivals.some(x=>x.includes('/later')),'nothing arrived')
  assert.deepEqual(s.said.filter(x=>x==='SENT'),[],'and the browser never said that it sent anything')
})
