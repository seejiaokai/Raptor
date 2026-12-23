// The first look's two kinds (D4383). No browser. All names, addresses and ids are made up.
//
// Kind 2. In a first look only the stop gives the browser anything for a request: an answer, or a refusal. So what the
// browser may say of a request follows from what the stop last did with it. The table below is the rule, in this file's
// own words. Every cell is a test, made from the table by itself: each state a request can be in, brought about on the
// real stop, with each report the browser can make of it. The stop's own table must be this one, cell by cell.
//
// Kind 4. In a first look the window holds one tab with one frame, and after the step the stop's own tab for the
// reads. Anything else that appears trips the stop as it appears.
// D4385. The stop is told of a tab twice over: by the browser library, and by the browser itself on the stop's own line.
import test,{describe} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as stop from './limits-guard.mjs'
import {url} from './fixtures.mjs'

// Borrow the made-up window of the first look's own test file. Its tests do not run here.
const file=new URL('./limits-first-look-fix.test.mjs?kinds',import.meta.url)
const hook=registerHooks({load(u,c,nextLoad) {
  const m=nextLoad(u,c)
  if(u!==file.href) return m
  const from="import test,{describe} from 'node:test'",source=String(m.source)
  assert.equal(source.split(from).length,2,'once')
  return {...m,source:source.replace(from,()=>'const test=()=>{},describe=()=>{}')+'\nexport {stepping,routed,upTo,soon,made,login,relay,signinPost,next}'}
}})
const {stepping,routed,upTo,soon,made,login,relay,signinPost,next}=await import(file.href).finally(()=>hook.deregister())
const tick=()=>new Promise(resolve=>setTimeout(resolve,20))

// ---- Kind 2: the table ----
const U='UNROUTED',Q='REQUEST_UNCERTAIN',fine=true
// What the stop says to each report, by what it last did. 'fenced': nothing inside D4382's four fences, UNROUTED outside.
const table={
  unjudged:{answered:U,finished:U,cancelled:'fenced',forbidden:'fenced',dropped:U,failed:U},
  held:{answered:Q,finished:Q,cancelled:fine,forbidden:fine,dropped:Q,failed:Q},
  refused:{answered:Q,finished:Q,cancelled:fine,forbidden:fine,dropped:fine,failed:Q},
  handed:{answered:fine,finished:fine,cancelled:fine,forbidden:fine,dropped:fine,failed:fine}}
// Every word the browser can fail a request with, by its column. Any word not named here is 'failed'.
const words={cancelled:['net::ERR_ABORTED'],forbidden:['csp'],dropped:['net::ERR_FAILED'],
  failed:['net::ERR_PROXY_CONNECTION_FAILED','net::ERR_NAME_NOT_RESOLVED','net::ERR_CONNECTION_REFUSED','net::ERR_CONNECTION_RESET',
    'net::ERR_TIMED_OUT','net::ERR_INTERNET_DISCONNECTED','net::ERR_BLOCKED_BY_CLIENT','net::ERR_BLOCKED_BY_RESPONSE',
    'net::ERR_ABORTED; maybe frame was detached?','NET::ERR_ABORTED',' net::ERR_ABORTED','CSP','csp ','net::ERR_FAILED ','inspector',
    'mixed-content','origin','other','',null,undefined]}
const worded=(request,word)=>Object.assign(request,{failure:word===undefined?undefined:()=>word===null?null:{errorText:word}})
const poll=r=>r.req(login+'/poll',{nav:false})
const hang=()=>new Promise(()=>{})
// Every state a request can be in, how the real stop is brought there, the deed it stands under, and whether a wait
// still waits for it when the browser never says anything more.
const states=[
  ['announced, and never brought to the stop','unjudged',true,async r=>{const q=poll(r);r.heard.request(q);return q}],
  ['never announced, and never brought to the stop','unjudged',false,async r=>poll(r)],
  ['refused unsent','refused',false,async r=>{const q=r.file();r.heard.request(q);await r.send(q);return q}],
  ['refused unsent, and the browser would not take the refusal','refused',true,async r=>{
    const q=r.file()
    r.heard.request(q)
    await r.send(q,{abort:async()=>{throw Error('the browser did not take it')}})
    return q
  }],
  ['sent by the stop to a sign-in server, no answer yet','held',false,async r=>{const q=poll(r);r.heard.request(q);void r.send(q,{fetch:hang});await tick();return q}],
  ['sent by the stop to the extra server, no answer yet','held',true,async r=>{
    const q=r.req(relay+'/',signinPost)
    r.heard.request(q)
    void r.send(q,{fetch:hang})
    await tick()
    return q
  }],
  ['sent by the stop, and the send failed','refused',false,async r=>{const q=poll(r);r.heard.request(q);await r.send(q,{fetch:async()=>{throw Error('no connection')}});return q}],
  ['answered, the answer kept back: a try he replaced','refused',false,async r=>{
    const old=next.signin(r),now=next.signin(r),held=Promise.withResolvers()
    let aborted=0
    r.heard.request(old)
    const first=r.send(old,{fetch:()=>held.promise,abort:async()=>{aborted++},fulfill:()=>assert.fail('handed over')})
    await tick()
    r.heard.request(now)
    await r.send(now,{fetch:async()=>r.res(200)})
    r.heard.requestfinished(now)
    held.resolve(r.res(200))
    await first
    assert.equal(aborted,1,'control: the late answer was kept back')
    return old
  }],
  ['answered by a redirect, let go, the next page opened by the stop','refused',false,async r=>{
    const q=next.signin(r)
    r.heard.request(q)
    await r.send(q,{fetch:async()=>r.res(302,login+'/again')})
    assert.deepEqual(r.tab.opened,[login+'/again'],'control: the stop opened the next page itself')
    return q
  }],
  ['answered, the server’s answer handed over','handed',false,async r=>{const q=poll(r);r.heard.request(q);await r.send(q,{fetch:async()=>r.res(200)});return q}],
  ['answered, the hand-over under way','handed',false,async r=>{const q=poll(r);r.heard.request(q);void r.send(q,{fetch:async()=>r.res(200),fulfill:hang});await tick();return q}],
  ['answered, the stop’s own blank page handed over','handed',false,async r=>{
    const q=r.req(url+'/')
    let handed
    r.heard.request(q)
    await r.send(q,{fetch:async()=>r.res(302,'/home'),fulfill:async x=>{handed=x}})
    assert.deepEqual([handed.status,handed.response],[200,undefined],'control: its own page, not the server’s')
    return q
  },'start'],
  ['answered, and the hand-over failed','refused',false,async r=>{
    const q=poll(r)
    r.heard.request(q)
    await r.send(q,{fetch:async()=>r.res(200),fulfill:async()=>{throw Error('its page is gone')}})
    return q
  }],
  ['handed over, and brought to the stop a second time','handed',false,async r=>{
    const q=poll(r)
    r.heard.request(q)
    await r.send(q,{fetch:async()=>r.res(200)})
    await r.send(q,{fetch:()=>assert.fail('sent twice'),abort:()=>assert.fail('refused'),fulfill:()=>assert.fail('handed twice')})
    return q
  }],
  ['refused unsent, and brought to the stop a second time','refused',false,async r=>{
    const q=r.file()
    r.heard.request(q)
    await r.send(q)
    await r.send(q,{abort:()=>assert.fail('refused twice')})
    return q
  }]]
const reports=[
  ['answered',(r,q)=>r.heard.response?.({request:()=>q})],
  ['finished',(r,q)=>r.heard.requestfinished(q)],
  ...Object.entries(words).flatMap(([column,list])=>list.map(word=>
    [column,(r,q)=>r.heard.requestfailed(worded(q,word)),'failed with “'+word+'”']))]
const says=cell=>cell===fine||cell==='fenced'?undefined:cell

test('K2 the stop’s own table is this table, cell by cell, and has no other cell',()=>{
  assert.equal(typeof stop.browserMay,'function')
  for(const [deed,row] of Object.entries(table)) {
    assert.deepEqual(Object.keys(row),Object.keys(table.unjudged),deed)
    for(const [column,cell] of Object.entries(row)) assert.equal(stop.browserMay(deed,column),cell,deed+', '+column)
  }
  // The table as it is written in the stop's own text: these cells, no other, and nobody can change one.
  const source=readFileSync(new URL('./limits-guard.mjs',import.meta.url),'utf8'),head='=>cells[deed]?.[report])',from=source.indexOf(head)
  assert.ok(from>0&&source.indexOf(head,from+1)<0,'control: the table is written once')
  const written=runInNewContext(source.slice(from+head.length,source.indexOf('function createGuard(')))
  assert.deepEqual(JSON.parse(JSON.stringify(written)),table)
  assert.ok(Object.isFrozen(written)&&Object.values(written).every(Object.isFrozen))
  assert.deepEqual([stop.browserMay('handed','other'),stop.browserMay('other','answered')],[undefined,undefined],'a cell that is not there is no leave')
  assert.deepEqual([...new Set(states.map(x=>x[1]))].toSorted(),Object.keys(table).toSorted(),'every deed has a state here')
})
for(const [state,deed,waits,bring,point='signin'] of states) describe('K2 '+state+' ('+deed+')',{concurrency:true},()=>{
  for(const [column,say,label=column] of reports)
  test('K2 '+state+', and the browser says '+label+': '+(says(table[deed][column])??'nothing'),async()=>{
    const r=await stepping(point),q=await bring(r)
    assert.equal(r.g.failed(),undefined,'control: brought there, the stop has not tripped')
    say(r,q)
    assert.equal(r.g.failed(),says(table[deed][column]))
  })
  test('K2 '+state+', and the browser announces a request that it redirected itself from this one: UNROUTED',async()=>{
    const r=await stepping(point),q=await bring(r)
    r.heard.request(Object.assign(poll(r),{redirectedFrom:()=>q}))
    assert.equal(r.g.failed(),U)
  })
  test('K2 '+state+', and the browser never says anything more: '+(waits?'the wait waits for it':'nothing waits for it'),async()=>{
    const r=await stepping(point),q=await bring(r)
    assert.ok(q)
    const end=await soon(r.g.readStates).then(()=>'passed',e=>e.message)
    assert.equal(end,waits?'it still waits':'passed')
    assert.equal(r.g.failed(),undefined,'and it has not tripped within a second')
  })
})
// The fences of D4382 stand around the two own words of a request the stop never judged, and around nothing else.
for(const [column,list] of [['cancelled',words.cancelled],['forbidden',words.forbidden]]) for(const word of list)
test('K2 a request the stop never judged that failed with “'+word+'”: nothing inside the four fences, UNROUTED outside each',async()=>{
  const report=(r,q)=>{r.heard.request(q);r.heard.requestfailed(worded(q,word));return r.g.failed()}
  assert.equal(table.unjudged[column],'fenced')
  const inside=await stepping('signin')
  assert.equal(report(inside,poll(inside)),undefined,'the tab’s own page, in the step, the line alive')
  const frame=await stepping('signin')
  assert.equal(report(frame,Object.assign(poll(frame),{frame:()=>({page:()=>frame.tab})})),U,'a frame')
  const before=routed()
  await before.attach()
  assert.equal(report(before,poll(before)),U,'before the step')
  const after=await stepping('done')
  await after.g.leave(after.tab)
  assert.equal(report(after,poll(after)),U,'after the step')
  const line={heard:{},asked:[]},deaf=await stepping('signin',line)
  line.next=()=>Promise.reject(Error('Target page, context or browser has been closed'))
  line.heard.close()
  await tick()
  assert.equal(report(deaf,poll(deaf)),U,'the line lost')
})
test('K2 control: in every other window a report is read as before: no table, and nobody listens for “answered”',async()=>{
  const plain=routed({first:true,mode:'observe'})
  await plain.attach()
  plain.g.hisClick('signin')
  assert.equal(plain.heard.response,undefined)
  const refused=plain.file()
  plain.heard.request(refused)
  await plain.send(refused)
  plain.heard.requestfailed(worded(refused,'net::ERR_PROXY_CONNECTION_FAILED'))
  plain.heard.requestfinished(refused)
  assert.equal(plain.g.failed(),undefined)
  const unjudged=plain.file()
  plain.heard.request(unjudged)
  plain.heard.requestfailed(worded(unjudged,'net::ERR_ABORTED'))
  assert.equal(plain.g.failed(),U)
})
// One writer, one reader. A second place that decides what a report means turns this red before it makes a run wrong.
test('K2 only `did` writes what the stop last did, and only one place reads the table',()=>{
  const source=readFileSync(new URL('./limits-guard.mjs',import.meta.url),'utf8').replaceAll('\r\n','\n')
  const body=source.slice(source.indexOf('function createGuard('),source.indexOf('export async function removeMade('))
  assert.deepEqual([...body.matchAll(/[.]deed\s*(?:[?]{2}=|=(?!=))/g)].map(x=>x[0]),['.deed='])
  assert.ok(body.includes('function did(event,deed) {\n    if(policy?.prove&&event) event.deed=deed\n  }'))
  assert.equal(body.split('browserMay(').length,2,'one reader')
  assert.equal(body.split("c.on('request").length,4,'control: the three listeners for a request and its end')
  assert.ok(!/routed[.]has[(]r[)]&&!events[.]get[(]r[)][?][.]approved/.test(body),'the old question is gone')
})

// ---- Kind 4: what may exist beside the tab ----
// A made-up window whose tabs keep what the stop listens for.
async function windowed(options) {
  const r=routed(options),on={},tab=r.tab
  tab.on=(name,fn)=>{on[name]=fn}
  await r.attach()
  const opened=()=>{
    const page=made().tab,heard={}
    page.on=(name,fn)=>{heard[name]=fn}
    r.heard.page(page)
    return heard
  }
  return Object.assign(r,{on,opened})
}
const moments=[['before the step',async r=>r],['in the step',async r=>{r.g.hisClick('prove');return upTo('signin',r)}],
  ['after the step',async r=>{r.g.hisClick('prove');await upTo('done',r);await r.g.leave(r.tab);return r}]]
for(const [when,reach] of moments) {
  test('K4 a frame that appears in the sign-in tab trips the stop, '+when,async()=>{
    const r=await reach(await windowed())
    assert.equal(r.g.failed(),undefined,'control')
    r.on.frameattached?.({})
    assert.equal(r.g.failed(),U)
  })
  if(when!=='after the step') test('K4 a second tab or a pop-up that appears trips the stop, '+when,async()=>{
    const r=await reach(await windowed())
    r.opened()
    assert.equal(r.g.failed(),U)
  })
}
test('K4 after the step the stop’s own tab for the reads trips nothing; a frame in it does, and so does any further tab',async()=>{
  const [,reach]=moments[2]
  const reads=await reach(await windowed())
  reads.opened()
  assert.equal(reads.g.failed(),undefined,'the one tab the stop opens itself')
  const framed=await reach(await windowed())
  framed.opened().frameattached?.({})
  assert.equal(framed.g.failed(),U,'a frame in the reads’ tab')
  const third=await reach(await windowed())
  third.opened()
  third.opened()
  assert.equal(third.g.failed(),U,'a third tab')
})
// D4385. The browser's own word. The library keeps its word back until a tab's first page has come, and never gives it for
// a tab that is there already. So in these tests the library says nothing, but for the reads' own tab.
// `there` is what the browser holds when the stop asks it.
async function overheard(there=['first'],options) {
  const line={heard:{},asked:[]},r=routed(options,line)
  const says=(event,targetId,type='page')=>line.heard['Target.'+event]?.({targetInfo:{type,targetId}})
  line.answer=method=>{if(method==='Target.setDiscoverTargets') for(const x of there) says('targetCreated',...[x].flat())}
  await r.attach()
  // The one tab, told again each time its page changes.
  says('targetInfoChanged','first')
  return Object.assign(r,{says,reads() {
    says('targetCreated','reads')
    says('targetInfoChanged','reads')
    r.heard.page(made().tab)
    says('targetInfoChanged','reads')
  }})
}
for(const [when,reach] of moments) for(const event of ['targetCreated','targetInfoChanged'])
  if(when!=='after the step') test('K4 a second tab that only the line is told of trips the stop, '+when+': '+event,async()=>{
    const r=await reach(await overheard())
    assert.equal(r.g.failed(),undefined,'control: the one tab, told more than once')
    r.says(event,'second')
    assert.equal(r.g.failed(),U)
  })
for(const there of [['first','second'],['second','first']])
test('K4 a second tab that is there already when the stop asks trips it: '+there.join(', '),async()=>{
  assert.equal((await overheard(there)).g.failed(),U)
})
test('K4 a tab of the step that is closed and another in its place trips the stop',async()=>{
  const r=await moments[1][1](await overheard())
  r.says('targetDestroyed','first')
  r.says('targetCreated','second')
  assert.equal(r.g.failed(),U)
})
test('K4 after the step the reads’ own tab, told by the line and by the library, trips nothing; a tab only the line is told of does, before it or after it',async()=>{
  const [,reach]=moments[2]
  const reads=await reach(await overheard())
  reads.reads()
  assert.equal(reads.g.failed(),undefined,'the one tab the stop opens itself')
  reads.says('targetCreated','third')
  assert.equal(reads.g.failed(),U,'after it')
  const before=await reach(await overheard())
  before.says('targetCreated','third')
  before.reads()
  assert.equal(before.g.failed(),U,'before it: at the latest as the reads’ tab opens')
})
// Between the step's last answer and the moment the step is left, the order is done but the reads' own tab is not yet due.
for(const [who,start,second] of [['the line',overheard,r=>r.says('targetCreated','second')],['the library',windowed,r=>r.opened()]])
test('K4 a second tab trips the stop when the last answer is in and the step is not yet left, told by '+who,async()=>{
  const reach=async()=>{const r=await start();r.g.hisClick('prove');await upTo('done',r);assert.equal(r.g.failed(),undefined,'control: the one tab');return r}
  const early=await reach()
  second(early)
  assert.equal(early.g.failed(),U)
  const left=await reach()
  await left.g.leave(left.tab)
  second(left)
  assert.equal(left.g.failed(),undefined,'control: once it is left, one more tab is the reads’ own')
})
test('K4 control: what is no tab trips nothing, and in every other window neither does a further tab on the line',async()=>{
  const r=await moments[1][1](await overheard(['first',['browser','browser'],['own','other']]))
  r.says('targetInfoChanged','own','other')
  assert.equal(r.g.failed(),undefined)
  const plain=await overheard(['first','second'],{first:true,mode:'observe'})
  plain.says('targetCreated','third')
  assert.equal(plain.g.failed(),undefined)
  plain.says('targetCreated','shared','shared_worker')
  assert.equal(plain.g.failed(),U,'control: the line is heard')
})
test('K4 a step that the limit ended leaves no room for a further tab',async t=>{
  const real=Date.now
  let shift=0
  t.mock.method(Date,'now',()=>real()+shift)
  const r=await windowed()
  r.w.proveLimit=60000
  r.g.hisClick('prove')
  await upTo('signin',r)
  shift=60001
  r.opened()
  assert.equal(r.g.failed(),U)
})
test('K4 control: in every other window a frame and a further tab trip nothing, as before',async()=>{
  const plain=await windowed({first:true,mode:'observe'})
  plain.on.frameattached?.({})
  plain.opened().frameattached?.({})
  assert.equal(plain.g.failed(),undefined)
})
// The browser's own network part answers to no tab's line. A server orders its reports by three headers of an answer.
const ordering={'reporting-endpoints':'a="https://past.invalid/left"','report-to':'{"group":"a","max_age":9,"endpoints":[{"url":"https://past.invalid/left"}]}',
  nel:'{"report_to":"a","max_age":9}'}
const kept={'content-type':'text/html','set-cookie':'a=b\nc=d','content-security-policy':"img-src 'none'; report-to a",'x-other':'1'}
test('K4 an answer the stop hands over in a first look carries no order for the browser to send reports, and every other header as it came',async()=>{
  const r=await stepping('signin'),q=poll(r),answer={...r.res(200),headers:()=>({...kept,...ordering})}
  let handed
  r.heard.request(q)
  await r.send(q,{fetch:async()=>answer,fulfill:async x=>{handed=x}})
  assert.equal(handed.response,answer,'control: the server’s own answer')
  assert.deepEqual(handed.headers,kept)
})
test('K4 control: in every other window the answer is handed over whole',async()=>{
  const plain=routed({first:true,mode:'observe'}),answer={...plain.res(200),headers:()=>({...kept,...ordering})}
  await plain.attach()
  plain.g.hisClick('signin')
  const q=poll(plain)
  let handed
  plain.heard.request(q)
  await plain.send(q,{fetch:async()=>answer,fulfill:async x=>{handed=x}})
  assert.deepEqual(handed,{response:answer})
})
// fetchLater (D4382, part 3a): a first look's page has none, whichever way the page asks.
async function startScripts(options) {
  const r=made(options),scripts=[]
  r.tab.frames=()=>[]
  const context={on() {},pages:()=>[r.tab],async close() {},async route() {},async routeWebSocket() {},
    async addInitScript(fn) {scripts.push(fn)}}
  await stop.guard({...r.w,policy:r.policy},'A').attach(context)
  return scripts
}
const pageAfter=(scripts,ask,own=true)=>{
  const window={Worker:function() {},SharedWorker:function() {},RTCPeerConnection:function() {},webkitRTCPeerConnection:function() {},WebTransport:function() {}}
  if(own) window.fetchLater=()=>'left for later'
  return runInNewContext(scripts.map(fn=>'('+fn+')();').join('')+ask,window)
}
test('K4 after the stop’s start-up scripts a first look’s page has no fetchLater, whichever way the page asks',async()=>{
  const scripts=await startScripts()
  assert.equal(scripts.length,2,'control: the first look adds its own script')
  assert.equal(pageAfter(scripts,'typeof fetchLater'),'undefined')
  assert.equal(pageAfter(scripts,'"fetchLater" in globalThis'),false)
  assert.equal(pageAfter(scripts,'"fetchLater" in globalThis?fetchLater():"runs on"'),'runs on')
  assert.equal(pageAfter(scripts,'"fetchLater" in globalThis',false),false,'a browser that has none')
})
test('K4 control: no other window touches fetchLater',async()=>{
  const scripts=await startScripts({first:true,mode:'observe'})
  assert.equal(scripts.length,1)
  assert.equal(pageAfter(scripts,'fetchLater()'),'left for later')
})
