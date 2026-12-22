// A reader's proofs for the first look's correction (chat 523, 22 Dec 26). No browser. All names and addresses are made up.
// The guard's own calls are made by hand, in its order, as limits-first-look-fix.test.mjs makes them.
import test from 'node:test'
import assert from 'node:assert/strict'
import {url,id} from './fixtures.mjs'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import {guard} from './limits-guard.mjs'
import {readPolicy} from './limits-guard-live.mjs'
import {fingerprint} from './limits-lib.mjs'

const relay='https://relay.example.invalid',login='https://signin.invalid'
const authorize=login+'/'+id(2)+'/authorize?response_mode=form_post&redirect_uri='+encodeURIComponent(relay+'/')
const form={'content-type':'application/x-www-form-urlencoded'}
const signinPost={method:'POST',body:'a=b',headers:{origin:login}},rootPost={method:'POST',body:'a=b',headers:{origin:relay}}
const proving={prove:true,first:true,mode:'observe'}
function tabPage() {
  const page={at:'about:blank',closed:false,opened:[],url:()=>page.at,isClosed:()=>page.closed,on() {},
    goto:async address=>{page.opened.push(address)}},frame={page:()=>page}
  page.mainFrame=()=>frame
  return page
}
function world() {
  const w=prepare(sample()),list=w.store.get('firstLook')
  list.hosts.push({origin:relay,kind:'relay'})
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  return w
}
function routed(options=proving) {
  const w=world(),policy=readPolicy(w,'A',options),tab=tabPage(),heard={}
  const req=(address,{method='GET',body=null,headers={},nav=true,from=tab,failure='net::ERR_ABORTED'}={})=>({url:()=>address,method:()=>method,
    postData:()=>body,isNavigationRequest:()=>nav,frame:()=>from.mainFrame(),headers:()=>({...(body===null?{}:form),...headers}),
    // What the browser says of a request it gave up.
    failure:()=>({errorText:failure})})
  const res=(status,location)=>({status:()=>status,headers:()=>location?{location}:{},
    headersArray:()=>location?[{name:'Location',value:location}]:[]})
  let handler
  const context={on(name,fn) {heard[name]=fn},pages:()=>[tab],async close() {},
    async route(_,fn) {handler=fn},async routeWebSocket() {}}
  const g=guard({...w,policy},'A')
  return {w,policy,tab,req,res,g,heard,attach:()=>g.attach(context),file:()=>req('https://telemetry.invalid/x.png',{nav:false}),
    send(request,{abort=async()=>{},fetch=()=>assert.fail('it was sent'),fulfill=async()=>{}}={}) {
      return handler({request:()=>request,abort,fetch,fulfill})
    }}
}
// The whole exchange by hand, then the step is left: the window is where the three reads begin.
async function afterTheStep() {
  const r=routed(),{policy,tab,req,res}=r
  await r.attach()
  r.g.hisClick('prove')
  policy.proveStart(tab)
  await policy.reply(policy.check(req(url+'/'),'prove'),res(302,authorize))
  policy.check(req(authorize),'prove')
  tab.at=authorize
  await policy.reply(policy.check(req(relay+'/',signinPost),'prove'),res(200))
  tab.at=relay+'/'
  await policy.reply(policy.check(req(url+'/',rootPost),'prove'),res(302,url+'/'))
  await policy.reply(policy.check(req(url+'/'),'prove'),res(302,'/main.aspx'))
  assert.equal(policy.settled(),true,'control: the last answer is in')
  await r.g.leave(tab)
  return r
}
// In the step, on Microsoft's sign-in page, where he presses the button.
async function onTheSigninPage() {
  const r=routed(),{policy,tab,req,res}=r
  await r.attach()
  r.g.hisClick('prove')
  policy.proveStart(tab)
  await policy.reply(policy.check(req(url+'/'),'prove'),res(302,authorize))
  policy.check(req(authorize),'prove')
  tab.at=authorize
  return r
}
const tick=()=>new Promise(resolve=>setTimeout(resolve,20))
const never=()=>new Promise(()=>{})

// 1. A try he replaced before the browser had asked the stop about it.
// Playwright 1.62.1 reports a request that failed before it could be held for the stop as `request` and then
// `requestfailed`, with no route call between them (coreBundle.js, _onLoadingFailed: the request that was only
// announced is reported at once, with no route). The stop reads that as a request it never judged.
test('1 control: a sign-in try he replaced after the stop had judged it trips nothing, and the sign-in goes on',async()=>{
  const r=await onTheSigninPage(),old=r.req(login+'/login',signinPost),now=r.req(login+'/login',signinPost)
  r.heard.request(old)
  void r.send(old,{fetch:never})
  await tick()
  r.heard.request(now)
  r.heard.requestfailed(old)
  await r.send(now,{fetch:async()=>r.res(200)})
  assert.equal(r.g.failed(),undefined)
  assert.equal(r.policy.settled(),false)
  assert.deepEqual(r.policy.check(r.req(relay+'/',signinPost),'prove'),{relay:true})
})
test('1 control: a request the stop never judged that the browser reports as FINISHED trips the stop, as before',async()=>{
  const r=await onTheSigninPage(),unseen=r.req(login+'/poll',{nav:false})
  r.heard.request(unseen)
  r.heard.requestfinished(unseen)
  assert.equal(r.g.failed(),'UNROUTED')
})
test('1 a sign-in try he replaced before the browser had asked the stop about it does not end the run',async()=>{
  const r=await onTheSigninPage(),old=r.req(login+'/login',signinPost),now=r.req(login+'/login',signinPost)
  // He presses twice. The browser gives the first try up before it was held for the stop: never sent, never judged.
  r.heard.request(old)
  r.heard.requestfailed(old)
  r.heard.request(now)
  await r.send(now,{fetch:async()=>r.res(200)})
  assert.equal(r.g.failed(),undefined,'the stop tripped, and the run ends FAILED UNROUTED')
  assert.equal(r.policy.settled(),false)
  assert.deepEqual(r.policy.check(r.req(relay+'/',signinPost),'prove'),{relay:true},'and the sign-in goes on')
})

// The same door, by the page itself: the browser refuses a picture under the page's own content rules, before the
// stop is asked. In a real Chromium the browser's word for it is `csp`, and the run ends FAILED UNROUTED (my X4).
test('1 a file the browser itself refuses under the sign-in page’s own rules does not end the run',async()=>{
  const r=await onTheSigninPage(),picture=r.req(login+'/logo.png',{nav:false,failure:'csp'})
  r.heard.request(picture)
  r.heard.requestfailed(picture)
  assert.equal(r.g.failed(),undefined,'the stop tripped, and the run ends FAILED UNROUTED')
  assert.deepEqual(r.policy.check(r.req(relay+'/',signinPost),'prove'),{relay:true},'and the sign-in goes on')
})
test('1 control: a request the stop never judged that fails on the network trips the stop, as before',async()=>{
  const r=await onTheSigninPage(),unseen=r.req(login+'/poll',{nav:false,failure:'net::ERR_PROXY_CONNECTION_FAILED'})
  r.heard.request(unseen)
  r.heard.requestfailed(unseen)
  assert.equal(r.g.failed(),'UNROUTED')
})

const uncertain={code:'REQUEST_UNCERTAIN',status:'FAILED'}
const soon=act=>Promise.race([Promise.resolve().then(act),new Promise((_,no)=>setTimeout(()=>no(Error('it still waits')),1000).unref())])

// 2. A refusal that did not hold.
test('2 control: in a first look’s window a file refused unsent, which the browser then reports as failed, is refused and trips nothing',async()=>{
  const r=await afterTheStep(),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  r.heard.requestfailed(picture)
  assert.deepEqual(await soon(r.g.readStates),['refused'])
  assert.equal(r.g.failed(),undefined)
})
test('2 control: in any other window a request the stop refused, which the browser then reports as FINISHED, fails the run',async()=>{
  const plain=routed({first:true,mode:'observe'})
  await plain.attach()
  const picture=plain.file()
  plain.heard.request(picture)
  await plain.send(picture)
  plain.heard.requestfinished(picture)
  await assert.rejects(soon(plain.g.readStates),uncertain)
  assert.equal(plain.g.failed(),'REQUEST_UNCERTAIN')
})
test('2 in a first look’s window a request the stop refused, which the browser then reports as FINISHED, still fails the run',async()=>{
  const r=await afterTheStep(),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  // The browser says the request ran to its end: the refusal did not hold.
  r.heard.requestfinished(picture)
  await assert.rejects(soon(r.g.readStates),uncertain,'a refused request that finished is counted as refused')
})
