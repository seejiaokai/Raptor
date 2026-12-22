// The first look's correction after its four reads (D4351, D4323), on made-up requests. No browser.
// The guard's own calls are made by hand, in its order. All names, addresses and ids are made up.
import test,{describe} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {url,id} from './fixtures.mjs'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import {guard,openProfile,profileOptions} from './limits-guard.mjs'
import {proofHosts,readPolicy} from './limits-guard-live.mjs'
import {fingerprint} from './limits-lib.mjs'
import {shape} from './limits-shapes.mjs'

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
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),relay:{by:'owner',date:'2026-12-22',digest:fingerprint(relay)}})
  return w
}
function made(options=proving) {
  const w=world(),policy=readPolicy(w,'A',options),tab=tabPage()
  const req=(address,{method='GET',body=null,headers={},nav=true,from=tab}={})=>({url:()=>address,method:()=>method,postData:()=>body,
    isNavigationRequest:()=>nav,frame:()=>from.mainFrame(),headers:()=>({...(body===null?{}:form),...headers})})
  const res=(status,location)=>({status:()=>status,headers:()=>location?{location}:{},
    headersArray:()=>location?[{name:'Location',value:location}]:[]})
  const code=act=>Promise.resolve().then(act).then(()=>'passed',e=>e.code)
  return {w,policy,tab,req,res,code,step:0}
}
// The exchange by hand. Each step leaves the policy where its name says, and r.info is the answer still owed there.
const owed={root:[302,authorize],relay:[200],post:[302,url+'/'],last:[302,'/main.aspx']}
const next={start:r=>r.req(url+'/'),root:r=>r.req(authorize),signin:r=>r.req(login+'/login',signinPost),relay:r=>r.req(url+'/',rootPost),
  relayed:r=>r.req(url+'/',rootPost),post:r=>r.req(url+'/'),again:r=>r.req(url+'/'),last:r=>r.req(url+'/')}
const settle=async (r,point)=>{await r.policy.reply(r.info,r.res(...owed[point]));r.info=undefined}
const steps=[
  ['start',r=>{r.policy.proveStart(r.tab)}],
  ['root',r=>{r.info=r.policy.check(next.start(r),'prove')}],
  ['signin',async r=>{await settle(r,'root');r.policy.check(r.req(authorize),'prove');r.tab.at=authorize}],
  ['relay',r=>{r.info=r.policy.check(r.req(relay+'/',signinPost),'prove')}],
  ['relayed',async r=>{await settle(r,'relay');r.tab.at=relay+'/'}],
  ['post',r=>{r.info=r.policy.check(next.relayed(r),'prove')}],
  ['again',r=>settle(r,'post')],
  ['last',r=>{r.info=r.policy.check(next.again(r),'prove')}],
  ['done',r=>settle(r,'last')]]
async function upTo(point,r=made()) {
  assert.ok(steps.some(([name])=>name===point),point)
  while(steps[r.step-1]?.[0]!==point) await steps[r.step++][1](r)
  return r
}
function stageOf(r) {
  let row
  const {put}=r.w.store
  r.w.store.put=(key,value)=>{if(key.startsWith('looks:')) [row]=value;else put(key,value)}
  r.policy.note('SIGNIN_NEEDED')
  r.w.store.put=put
  return row.stage
}
function clock(t) {
  const real=Date.now,at={shift:0,frozen:undefined}
  t.mock.method(Date,'now',()=>at.frozen??real()+at.shift)
  return at
}

// 1. The limit belongs to the policy.
for(const point of Object.keys(next))
test('F1 the limit runs out at '+point+': nothing more passes, the owed answer is refused, and the stage stays',async t=>{
  const at=clock(t),r=made()
  r.w.proveLimit=60000
  await upTo(point,r)
  assert.equal(r.policy.settled(),false,'control: in time, it is still open')
  at.shift=60001
  if(r.info) assert.equal(await r.code(()=>r.policy.reply(r.info,r.res(...owed[point]))),'SIGNIN_NEEDED','the late answer')
  else assert.equal(await r.code(()=>r.policy.check(next[point](r),'prove')),'SIGNIN_NEEDED','the late request')
  assert.equal(r.policy.settled(),true)
  assert.equal(await r.code(()=>r.policy.proved()),'SIGNIN_NEEDED')
  assert.equal(stageOf(r),point,'the note says where it stood')
  at.shift=0
  assert.equal(await r.code(()=>r.policy.check(next[point](r),'prove')),'SIGNIN_NEEDED','it is final, whatever the clock says later')
})
test('F1 the limit is over once the last answer is in, and whoever waits sees it run out with no request at all',async t=>{
  const at=clock(t),done=made()
  done.w.proveLimit=60000
  await upTo('done',done)
  at.shift=60001
  assert.equal(done.policy.settled(),true)
  assert.equal(await done.code(()=>done.policy.proved()),'passed')
  at.shift=0
  const waiting=made()
  waiting.w.proveLimit=60000
  await upTo('signin',waiting)
  at.shift=60001
  assert.equal(waiting.policy.settled(),true,'no request and no answer came, and it still ends')
  assert.equal(await waiting.code(()=>waiting.policy.stopped()),'SIGNIN_NEEDED')
})
test('F1 the last moment is already too late, to the millisecond',async t=>{
  const at=clock(t)
  at.frozen=1_800_000_000_000
  const r=made()
  r.w.proveLimit=60000
  await upTo('signin',r)
  at.frozen+=59999
  assert.equal(r.policy.settled(),false)
  at.frozen++
  assert.equal(r.policy.settled(),true)
})
test('F1 the limit is read again after the approvals, straight before the send',async t=>{
  const at=clock(t),r=made()
  r.w.proveLimit=60000
  await upTo('signin',r)
  const request=r.req(relay+'/',signinPost)
  request.url=()=>{at.shift=60001;return relay+'/'}
  assert.equal(await r.code(()=>r.policy.check(request,'prove')),'SIGNIN_NEEDED')
  assert.equal(stageOf(r),'signin','the stage was not taken')
})

// 2. Every approval the first look reads is in the comparison, and it is made again after the address check.
const renew=(w,key)=>{const marks=w.store.get('lists');w.store.put('lists',{...marks,[key]:{...marks[key],date:'2026-12-23'}})}
for(const key of ['firstLook','vocabulary','relay'])
test('F2 the mark of '+key+' renewed in mid-air stops the next request',async()=>{
  const w=world(),before=proofHosts(w)
  renew(w,key)
  assert.notEqual(proofHosts(w),before)
  const r=await upTo('signin')
  renew(r.w,key)
  assert.equal(await r.code(()=>r.policy.check(next.signin(r),'prove')),'FIRST_LOOK_CHANGED')
})
test('F2 an approval renewed while a request is being judged stops that request',async()=>{
  const r=await upTo('signin'),request=r.req(relay+'/',signinPost)
  request.url=()=>{renew(r.w,'firstLook');return relay+'/'}
  assert.equal(await r.code(()=>r.policy.check(request,'prove')),'FIRST_LOOK_CHANGED')
  assert.equal(stageOf(r),'signin','the stage was not taken')
})

// 7. A try he replaced, once or twice, ends nothing. The page he is on still does.
test('F7 a sign-in try replaced twice: neither old try can end the step or be opened over the page he is on',async()=>{
  const r=await upTo('signin'),{policy,req,res,code}=r
  const first=next.signin(r),one=policy.check(first,'prove')
  const second=next.signin(r),two=policy.check(second,'prove')
  const three=policy.check(req(authorize),'prove')
  policy.refused(first,'REQUEST',true)
  policy.refused(second,'REQUEST',true)
  assert.equal(policy.settled(),false,'two lost answers of pages he has left')
  assert.equal(await code(()=>policy.reply(one,res(302,login+'/again'))),'HIS_CLICK','an old redirect is not opened')
  assert.equal(await code(()=>policy.reply(two,res(200))),'HIS_CLICK','an old page is not handed over')
  policy.refused(first,'HIS_CLICK',false)
  policy.refused(second,'HOPS',false)
  assert.equal(policy.settled(),false)
  assert.equal(await code(()=>policy.reply(three,res(200))),'passed','the page he is on is answered as before')
  assert.deepEqual(policy.check(req(relay+'/',signinPost),'prove'),{relay:true},'and the sign-in goes on')
})
test('F7 the page he is on still ends the step when its own answer is lost, and so does a request the policy never saw',async()=>{
  const r=await upTo('signin'),{policy}=r
  policy.check(next.signin(r),'prove')
  const now=next.signin(r)
  policy.check(now,'prove')
  policy.refused(now,'REQUEST',true)
  assert.equal(await r.code(()=>policy.proved()),'NO_REPLY')
  const unseen=await upTo('signin')
  unseen.policy.refused(unseen.req(login+'/x'),'REQUEST',false)
  assert.equal(await unseen.code(()=>unseen.policy.proved()),'FORM')
})
test('F7 once the last answer is in, a late answer of the exchange is refused and undoes nothing',async()=>{
  const r=await upTo('signin'),{policy}=r
  const own=policy.check(r.req(login+'/poll',{nav:false}),'prove'),page=policy.check(r.req(authorize),'prove')
  await upTo('done',r)
  for(const info of [own,page]) for(const reply of [r.res(200),r.res(302,login+'/again')])
    assert.equal(await r.code(()=>policy.reply(info,reply)),'HIS_CLICK')
  assert.equal(await r.code(()=>policy.proved()),'passed')
  assert.equal(stageOf(r),'done')
})

// 8. The reason is told once.
test('F8 a lost answer already told stays when he then closes the window; untold, the closing is named',async()=>{
  const r=await upTo('last')
  r.policy.refused(r.req(url+'/'),'REQUEST',true)
  assert.equal(await r.code(()=>r.policy.stopped()),'NO_REPLY')
  r.tab.closed=true
  assert.equal(await r.code(()=>r.policy.stopped()),'NO_REPLY')
  assert.equal(await r.code(()=>r.policy.proved()),'NO_REPLY')
  const early=await upTo('last')
  early.policy.refused(early.req(url+'/'),'REQUEST',true)
  early.tab.closed=true
  assert.equal(await early.code(()=>early.policy.stopped()),'INTERRUPTED')
  early.tab.closed=false
  assert.equal(await early.code(()=>early.policy.stopped()),'INTERRUPTED','and that stays too')
})

// 9. The page's own clock can run out just before the guard's.
test('F9 a first read whose page gives up before the guard does is NO_REPLY, not the test’s own failure',async()=>{
  const {policy,req,code}=await upTo('done'),page=tabPage(),request=shape('WhoAmI',{url})
  policy.proved()
  const ask=req(request.url,{from:page,headers:{...request.headers}})
  page.goto=async()=>{
    assert.deepEqual(policy.check(ask,false),{data:true})
    throw Object.assign(Error('page.goto: Timeout 30000ms exceeded.'),{name:'TimeoutError'})
  }
  assert.equal(await code(()=>policy.database(page,request,'WhoAmI',{})),'NO_REPLY')
})

// 3. The stop's own waiting.
function routed(options) {
  const r=made(options),heard={}
  let handler
  const context={on(name,fn) {heard[name]=fn},pages:()=>[r.tab],async close() {},
    async route(_,fn) {handler=fn},async routeWebSocket() {}}
  const g=guard({...r.w,policy:r.policy},'A')
  return Object.assign(r,{g,heard,file:()=>r.req('https://telemetry.invalid/x.png',{nav:false}),attach:()=>g.attach(context),
    send(request,{abort=async()=>{},fetch=()=>assert.fail('it was sent'),fulfill=async()=>{}}={}) {
      return handler({request:()=>request,abort,fetch,fulfill})
    }})
}
async function stepping(point) {
  const r=routed()
  await r.attach()
  r.g.hisClick('prove')
  return upTo(point,r)
}
const uncertain={code:'REQUEST_UNCERTAIN',status:'FAILED'}
const never=()=>new Promise(()=>{})
const soon=act=>Promise.race([Promise.resolve().then(act),new Promise((_,no)=>setTimeout(()=>no(Error('it still waits')),1000).unref())])
test('F3 a file refused unsent in the first look’s step is settled there, also when the browser reports it later',async()=>{
  const r=await stepping('start'),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  assert.deepEqual(await soon(r.g.readStates),[])
  r.heard.requestfailed(picture)
  assert.deepEqual(await soon(r.g.readStates),[])
  assert.equal(r.g.failed(),undefined,'the late report trips nothing')
})
test('F3 a file refused unsent just after the step, its page gone, is settled as refused',async()=>{
  const r=await stepping('done')
  await r.g.leave(r.tab)
  const picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  assert.deepEqual(await soon(r.g.readStates),['refused'])
  assert.equal(r.g.failed(),undefined)
})
test('F3 a request of the sign-in page that was answered is settled when the answer is handed back, or cannot be',async()=>{
  for(const fulfill of [async()=>{},async()=>{throw Error('its page is gone')}]) {
    const r=await stepping('signin'),own=r.req(login+'/poll',{nav:false})
    r.heard.request(own)
    let sent=0
    await r.send(own,{fetch:async()=>{sent++;return r.res(200)},fulfill})
    assert.equal(sent,1,'control: it was let through')
    assert.deepEqual(await soon(r.g.readStates),[])
    assert.equal(r.policy.settled(),false)
  }
})
test('F3 a request sent to a sign-in server is not waited for, before, during or after the step ends',async()=>{
  const r=await stepping('signin'),own=r.req(login+'/poll',{nav:false}),old=next.signin(r)
  let sent=0
  for(const request of [own,old]) {
    r.heard.request(request)
    void r.send(request,{fetch:()=>{sent++;return never()}})
  }
  await new Promise(resolve=>setTimeout(resolve,20))
  assert.equal(sent,2,'control: both were sent')
  assert.deepEqual(await soon(r.g.readStates),[])
  await upTo('done',r)
  await r.g.leave(r.tab)
  assert.deepEqual(await soon(r.g.readStates),[])
  assert.equal(r.g.failed(),undefined)
})
// Each of these sits through the stop's own ten seconds, so they wait side by side.
describe('F3 what the stop still waits for',{concurrency:true},()=>{
for(const [label,point,ask] of [['the database’s own address','start',r=>r.req(url+'/')],['the extra server','signin',r=>r.req(relay+'/',signinPost)]])
test('F3 a request sent to '+label+' and never answered still fails the run',{timeout:60000},async()=>{
  const r=await stepping(point),request=ask(r)
  r.heard.request(request)
  let sent=0
  void r.send(request,{fetch:()=>{sent++;return never()}})
  await new Promise(resolve=>setTimeout(resolve,20))
  assert.equal(sent,1,'control')
  await assert.rejects(r.g.readStates(),uncertain)
})
test('F3 a refusal the browser did not take, and a request the stop never dealt with, still fail the run',{timeout:60000},async()=>{
  const stuck=await stepping('start'),picture=stuck.file()
  stuck.heard.request(picture)
  await stuck.send(picture,{abort:async()=>{throw Error('the browser did not take it')}})
  const unseen=await stepping('signin')
  unseen.heard.request(unseen.req(login+'/poll',{nav:false}))
  await Promise.all([stuck,unseen].map(r=>assert.rejects(r.g.readStates(),uncertain)))
})
test('F3 in every other window the old rule stands',{timeout:60000},async()=>{
  const plain=routed({first:true,mode:'observe'})
  await plain.attach()
  plain.g.hisClick('signin')
  const picture=plain.file()
  plain.heard.request(picture)
  await plain.send(picture)
  await assert.rejects(plain.g.readStates(),uncertain)
})
})
test('F3 a second call for one request sends nothing and leaves the first one alone',async()=>{
  const r=await stepping('signin'),request=next.signin(r)
  let sent=0,aborts=0,handed=0,answer
  const how={abort:async()=>{aborts++},fulfill:async()=>{handed++},fetch:()=>{sent++;return new Promise(resolve=>{answer=resolve})}}
  r.heard.request(request)
  const first=r.send(request,how)
  await new Promise(resolve=>setTimeout(resolve,20))
  await soon(()=>r.send(request,how))
  assert.deepEqual([sent,aborts],[1,0])
  assert.equal(r.g.failed(),undefined)
  answer(r.res(200))
  await first
  assert.deepEqual([sent,aborts,handed],[1,0,1])
  assert.equal(r.policy.settled(),false)
})
test('F7 a redirect whose try he replaces while it is being let go is not opened',async()=>{
  const r=await stepping('signin'),old=next.signin(r)
  r.heard.request(old)
  await r.send(old,{fetch:async()=>r.res(302,login+'/again'),abort:async()=>{r.policy.check(next.signin(r),'prove')}})
  assert.deepEqual(r.tab.opened,[])
  assert.equal(r.policy.settled(),false)
  const now=next.signin(r)
  r.heard.request(now)
  await r.send(now,{fetch:async()=>r.res(302,login+'/again')})
  assert.deepEqual(r.tab.opened,[login+'/again'],'control: the try he is on is opened')
})

// 1 of the corrections. The first look's window has no way out of its own. Every other window opens as before.
test('F10 only the first look’s window is opened with no way out of its own',async t=>{
  const seen=[]
  t.mock.method(chromium,'launchPersistentContext',async(_,options)=>{seen.push(options);throw Error('stopped')})
  for(const options of [proving,{first:true,mode:'observe'},proving,{first:false,mode:'act'}]) {
    const w=world()
    delete w.standIn
    w.madeHere=()=>{}
    w.policy=readPolicy(w,'A',options)
    await assert.rejects(openProfile(w,'A','D:/raptor-work/398-db-limits/example/profile-A'),/stopped/)
  }
  const usual={...profileOptions(),headless:false},[one,plain,again,acting]=seen
  assert.deepEqual(plain,usual)
  assert.deepEqual(acting,usual)
  const closed={...usual,args:[...usual.args,'--host-resolver-rules=MAP * ~NOTFOUND','--proxy-server=http://127.0.0.1:9',
    '--proxy-bypass-list=<-loopback>','--force-webrtc-ip-handling-policy=disable_non_proxied_udp']}
  assert.deepEqual(one,closed)
  assert.deepEqual(again,closed)
})
