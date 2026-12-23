// The first look's correction after its four reads (D4351, D4323), on made-up requests. No browser.
// The guard's own calls are made by hand, in its order. All names, addresses and ids are made up.
import test,{describe} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {url,id} from './fixtures.mjs'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import {guard,openProfile,profileOptions} from './limits-guard.mjs'
import {proofHosts,readPolicy,states} from './limits-guard-live.mjs'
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
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  return w
}
function made(options=proving) {
  const w=world(),policy=readPolicy(w,'A',options),tab=tabPage()
  // A request that the browser reports as failed carries a word, as in the real browser. Unless a test gives another
  // (`worded`), it is the word of the stop's own refusal.
  const req=(address,{method='GET',body=null,headers={},nav=true,from=tab}={})=>({url:()=>address,method:()=>method,postData:()=>body,
    isNavigationRequest:()=>nav,frame:()=>from.mainFrame(),headers:()=>({...(body===null?{}:form),...headers}),
    failure:()=>({errorText:'net::ERR_FAILED'})})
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
const renew=(w,key)=>{const marks=w.store.get('lists');w.store.put('lists',{...marks,[key]:{...marks[key],date:'2026-12-23T01:00:00.000Z'}})}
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
function routed(options,line) {
  const r=made(options),heard={}
  let handler
  const context={on(name,fn) {heard[name]=fn},pages:()=>[r.tab],async close() {},
    async route(_,fn) {handler=fn},async routeWebSocket() {}}
  // The stop's own line to the browser, where a test gives one: what it was asked, and what it listens for.
  if(line) context.newCDPSession=async page=>{
    assert.equal(page,r.tab)
    return line.next?.()??{on(name,fn) {line.heard[name]=fn},async send(method,sent) {line.asked.push(method);line.sent?.push([method,sent]);await line.answer?.(method)}}
  }
  const g=guard({...r.w,policy:r.policy},'A')
  return Object.assign(r,{g,heard,file:()=>r.req('https://telemetry.invalid/x.png',{nav:false}),attach:()=>g.attach(context),
    send(request,{abort=async()=>{},fetch=()=>assert.fail('it was sent'),fulfill=async()=>{}}={}) {
      return handler({request:()=>request,abort,fetch,fulfill})
    }})
}
async function stepping(point,line) {
  const r=routed(undefined,line)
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
    '--proxy-bypass-list=<-loopback>','--webrtc-ip-handling-policy=disable_non_proxied_udp']}
  assert.deepEqual(one,closed)
  assert.deepEqual(again,closed)
})

// The correction's own five reads (chats 523 and 528; D4352, D4380): findings 1, 2, 5, 6, 8 and 9 of
// 2026-12-22-db-limits-first-look-fix-reads.md, each beside what must still stop the run or trip the stop.
const tick=()=>new Promise(resolve=>setTimeout(resolve,20))
const worded=(request,word)=>Object.assign(request,{failure:()=>({errorText:word})})

// 1. An answer the stop holds is waited for no longer from the moment it has it, whatever the browser does next.
for(const [label,point,ask,reply] of [
  ['the database’s kept answer','start',r=>r.req(url+'/'),r=>r.res(302,'/home')],
  ['the answer to the second GET','again',r=>r.req(url+'/'),r=>r.res(302,'/home')],
  ['the extra server’s page','signin',r=>r.req(relay+'/',signinPost),r=>r.res(200)],
  ['an answer the policy then refuses','signin',r=>r.req(relay+'/',signinPost),r=>r.res(500)]])
test('H1 '+label+' is settled the moment it arrives, while the browser is still taking it',async()=>{
  const r=await stepping(point),request=ask(r),taking=Promise.withResolvers(),held=Promise.withResolvers()
  const slow=()=>{taking.resolve();return held.promise}
  r.heard.request(request)
  const route=r.send(request,{fetch:async()=>reply(r),fulfill:slow,abort:slow})
  await taking.promise
  try {assert.deepEqual(await soon(r.g.readStates),[])}
  finally {held.resolve();await route}
})
test('H1 control: a read, asked outside the step, is still waited for until the browser itself reports its end',async()=>{
  const r=await stepping('done'),page=tabPage(),request=shape('WhoAmI',{url})
  await r.g.leave(r.tab)
  const ask=r.req(request.url,{from:page,headers:{...request.headers}})
  page.goto=async()=>{
    r.heard.request(ask)
    await r.send(ask,{fetch:async()=>r.res(200)})
    return {status:()=>200,json:async()=>({})}
  }
  await r.policy.database(page,request,'WhoAmI',{})
  // Answered, and handed on. Were it settled by that, the wait would end at once and call it uncertain.
  const waited=r.g.readStates()
  setTimeout(()=>r.heard.requestfinished(ask),200)
  assert.deepEqual(await waited,['confirmed'])
})

// 2 and 9. An approval given again is seen wherever in the check it lands, the same list on the same day included.
const again=(w,key,moment)=>{const marks=w.store.get('lists');w.store.put('lists',{...marks,[key]:{...marks[key],date:moment}})}
// The nth reading of the marks from now on: given again just before it is read, or just after.
function givenAt(w,n,key,after) {
  const {get}=w.store,state={fired:false,reads:0}
  w.store.get=k=>{
    if(k!=='lists') return get(k)
    state.reads++
    if(state.reads===n&&!after) {state.fired=true;w.store.get=get;again(w,key,'2026-12-22T01:00:00.001Z');w.store.get=state.counting}
    const value=get(k)
    if(state.reads===n&&after) {state.fired=true;w.store.get=get;again(w,key,'2026-12-22T01:00:00.001Z');w.store.get=state.counting}
    return value
  }
  state.counting=w.store.get
  state.stop=()=>{w.store.get=get}
  return state
}
for(const key of ['firstLook','vocabulary','relay'])
test('H2 the mark of '+key+' given again at any reading inside one check, the same list on the same day: that check stops, or the next one does',()=>{
  const count=world(),counting=givenAt(count,0,key)
  proofHosts(count)
  counting.stop()
  const last=counting.reads
  assert.ok(last>=2,'control: the check reads the marks first and once more last')
  for(const after of [false,true]) for(let n=1;n<=last;n++) {
    const w=world(),before=proofHosts(w),state=givenAt(w,n,key,after)
    let now
    try {now=proofHosts(w)} catch(e) {now=e.code}
    state.stop()
    assert.ok(state.fired,'control: it was given again inside the check')
    // Only one given again after the check's very last reading can leave this check as it was. The next one sees it.
    if(after&&n===last) assert.equal(now,before,'control: it landed after the last reading')
    else assert.ok(now==='FIRST_LOOK_CHANGED'||now!==before&&/^[a-f0-9]{64}$/.test(now),n+': '+now)
    assert.notEqual(proofHosts(w),before,'and every later check sees it')
  }
})
test('H2 an approval given again at any reading while a request is being judged: that request is not sent, or the next is not',async()=>{
  const probe=await upTo('signin'),counting=givenAt(probe.w,0,'firstLook')
  probe.policy.check(next.signin(probe),'prove')
  counting.stop()
  const last=counting.reads
  for(const after of [false,true]) for(let n=1;n<=last;n++) {
    const r=await upTo('signin'),state=givenAt(r.w,n,'firstLook',after)
    const first=await r.code(()=>r.policy.check(next.signin(r),'prove'))
    state.stop()
    assert.ok(state.fired,'control')
    if(after&&n===last) assert.equal(first,'passed','control: it landed after the last reading before the send')
    else assert.equal(first,'FIRST_LOOK_CHANGED',String(n))
    assert.equal(await r.code(()=>r.policy.check(next.signin(r),'prove')),'FIRST_LOOK_CHANGED','nothing after it passes')
  }
})
test('H9 a mark with no moment could not show that it was given again, and is refused before any window',()=>{
  const fine=world()
  assert.match(proofHosts(fine),/^[a-f0-9]{64}$/,'control')
  for(const key of ['firstLook','vocabulary','relay'])
    for(const moment of ['2026-12-22','2026-12-22T01:00:00Z','2026-12-22T01:00:00.000+08:00','2026-12-22t01:00:00.000z','2026-13-45T01:00:00.000Z',20261222,' 2026-12-22T01:00:00.000Z']) {
      const w=world()
      again(w,key,moment)
      assert.throws(()=>proofHosts(w),{code:'NOT_APPROVED'},key+' '+moment)
      assert.throws(()=>readPolicy(w,'A',proving),{code:'NOT_APPROVED'},'no proving policy, so no window')
    }
})

// 5. A try he replaced uses up none of the next try's five moves.
for(const [how,label] of [['none','control: with no try replaced, five moves pass and the sixth in a row is refused'],
  ['chain','control: in a chain every page that asked the stop and was sent on fails with the browser’s cancel word, and gives nothing back'],
  ['let go','a try he replaced while its redirect was let go uses up none of the five'],
  ['opened','a try he replaced after the stop had opened its page uses up none of the five']])
test('H5 '+label,async()=>{
  async function row() {
    const r=await stepping('signin')
    let cancel=how==='opened'
    const sentOn=[]
    r.tab.goto=async address=>{
      r.tab.opened.push(address)
      if(cancel) {cancel=false;throw Error('page.goto: net::ERR_ABORTED; maybe frame was detached?')}
      // In a real chain the page-open before this one fails only now, with the same word (seen 23 Dec 26, 4 of 5 hops).
      if(how==='chain') return new Promise((_,no)=>{sentOn.push(()=>no(Error('page.goto: net::ERR_ABORTED at '+address)))})
    }
    const move=async(request,to,abort=async()=>{})=>{
      r.heard.request(request)
      await r.send(request,{fetch:async()=>r.res(302,login+'/'+to),abort})
      r.heard.requestfailed(request)
      if(sentOn.length>1) {sentOn.shift()();await tick()}
    }
    const press=(to,abort)=>move(next.signin(r),to,abort),follow=n=>move(r.req(login+'/'+(n-1)),n)
    // The try he replaces: while the stop lets its redirect go, or once the stop has opened its page.
    if(how==='let go') await press(1,()=>press(1))
    else if(how==='opened') {await press(1);await tick();await press(1)}
    else await press(1)
    for(let n=2;n<=5;n++) await follow(n)
    const five=[r.g.reason(),r.tab.opened.filter(x=>x!==login+'/1').length,r.policy.settled()]
    await follow(6)
    return [...five,r.g.reason(),await r.code(()=>r.policy.stopped())]
  }
  assert.deepEqual(await row(),[undefined,4,false,'HOPS','FORM'],'five moves pass, and the sixth in a row is still refused')
})

// 8. A request the browser itself gave up before it had asked the stop. Two reports count, word for word, in the step.
const givenUp=(r,request)=>{r.heard.request(request);r.heard.requestfailed(request);return r.g.failed()}
test('H8 a page load he replaced before the stop was asked, a file the page itself cancelled, and a file the page’s own rules forbid, end nothing',async()=>{
  const r=await stepping('signin')
  assert.equal(givenUp(r,worded(next.signin(r),'net::ERR_ABORTED')),undefined)
  assert.equal(givenUp(r,worded(r.req(login+'/poll',{nav:false}),'net::ERR_ABORTED')),undefined)
  assert.equal(givenUp(r,worded(r.req(login+'/logo.png',{nav:false}),'csp')),undefined)
  assert.deepEqual(await soon(r.g.readStates),[],'and nothing waits for either')
  assert.equal(r.policy.settled(),false)
  assert.deepEqual(r.policy.check(r.req(relay+'/',signinPost),'prove'),{relay:true},'the sign-in goes on')
})
test('H8 every other report of a request the stop never judged still trips it',async()=>{
  const other=tabPage(),inner={page:()=>undefined}
  const cases=[
    ['a cancelled file of a frame inside the tab',r=>Object.assign(worded(r.req(login+'/poll',{nav:false}),'net::ERR_ABORTED'),{frame:()=>inner})],
    ['a cancelled file of another tab',r=>worded(r.req(login+'/poll',{nav:false,from:other}),'net::ERR_ABORTED')],
    ['a cancelled file whose frame cannot be told',r=>Object.assign(worded(r.req(login+'/poll',{nav:false}),'net::ERR_ABORTED'),{frame() {throw Error('no frame')}})],
    ['a page load of a frame inside the tab',r=>Object.assign(worded(r.req(login+'/frame'),'net::ERR_ABORTED'),{frame:()=>inner})],
    ['a forbidden file of a frame inside the tab',r=>Object.assign(worded(r.req(login+'/logo.png',{nav:false}),'csp'),{frame:()=>inner})],
    ['a page load of another tab',r=>worded(r.req(login+'/login',{from:other}),'net::ERR_ABORTED')],
    ['a forbidden file of another tab',r=>worded(r.req(login+'/logo.png',{nav:false,from:other}),'csp')],
    ['a page load with no report of why',r=>Object.assign(r.req(login+'/login'),{failure:()=>null})],
    ['a page load whose frame cannot be told',r=>Object.assign(worded(r.req(login+'/login'),'net::ERR_ABORTED'),{frame() {throw Error('no frame')}})],
    ...['','net::ERR_FAILED','net::ERR_PROXY_CONNECTION_FAILED','net::ERR_NAME_NOT_RESOLVED','net::ERR_CONNECTION_REFUSED','net::ERR_CONNECTION_RESET',
      'net::ERR_TIMED_OUT','net::ERR_BLOCKED_BY_CLIENT','net::ERR_BLOCKED_BY_CSP','net::ERR_ABORTED; maybe frame was detached?','NET::ERR_ABORTED',
      ' net::ERR_ABORTED','CSP','csp ','other','inspector','mixed-content','origin','subresource-filter','content-type','corp-not-same-origin']
      .flatMap(word=>[['a page load that failed with “'+word+'”',r=>worded(r.req(login+'/login',signinPost),word)],
        ['a file that failed with “'+word+'”',r=>worded(r.req(login+'/logo.png',{nav:false}),word)]])]
  for(const [label,make] of cases) {
    const r=await stepping('signin')
    assert.equal(givenUp(r,make(r)),'UNROUTED',label)
  }
  const finished=await stepping('signin'),done=worded(next.signin(finished),'net::ERR_ABORTED')
  finished.heard.request(done)
  finished.heard.requestfinished(done)
  assert.equal(finished.g.failed(),'UNROUTED','a page load that finished, whatever else is said of it')
})
test('H8 outside the sign-in step, and in every other window, both reports still trip the stop',async()=>{
  for(const make of [r=>worded(r.req(url+'/'),'net::ERR_ABORTED'),r=>worded(r.req(url+'/logo.png',{nav:false}),'csp'),
    r=>worded(r.req(url+'/poll',{nav:false}),'net::ERR_ABORTED')]) {
    const before=routed()
    await before.attach()
    assert.equal(givenUp(before,make(before)),'UNROUTED','before the step')
    const after=await stepping('done')
    await after.g.leave(after.tab)
    assert.equal(givenUp(after,make(after)),'UNROUTED','after the step, during the reads')
    const plain=routed({first:true,mode:'observe'})
    await plain.attach()
    plain.g.hisClick('signin')
    assert.equal(givenUp(plain,make(plain)),'UNROUTED','an old sign-in window')
  }
})
test('H8 a background script of the page trips the stop when it starts, so no request of one is ever weighed',async()=>{
  for(const start of ['worker','serviceworker']) {
    const r=routed(),on={}
    r.tab.on=(name,fn)=>{on[name]=fn}
    await r.attach()
    r.g.hisClick('prove')
    await upTo('signin',r)
    assert.equal(r.g.failed(),undefined,'control')
    ;(on[start]??r.heard[start])()
    assert.equal(r.g.failed(),'UNROUTED',start)
  }
})
test('H8 a file the page cancelled that comes to the stop after all trips it',async()=>{
  const r=await stepping('signin'),request=worded(r.req(login+'/poll',{nav:false}),'net::ERR_ABORTED')
  assert.equal(givenUp(r,request),undefined,'control')
  let sent=0
  await r.send(request,{fetch:async()=>{sent++;return r.res(200)}})
  assert.deepEqual([sent,r.g.failed()],[0,'UNROUTED'])
})
test('H8 a request the browser gave up that comes to the stop after all trips it',async()=>{
  const r=await stepping('signin'),request=worded(next.signin(r),'net::ERR_ABORTED')
  assert.equal(givenUp(r,request),undefined,'control')
  let sent=0
  await r.send(request,{fetch:async()=>{sent++;return r.res(200)}})
  assert.deepEqual([sent,r.g.failed()],[0,'UNROUTED'])
})
// The same event seen from the page the stop opened: its own failure is not a page that never started.
const again302=login+'/again'
for(const [word,lost] of [['page.goto: net::ERR_ABORTED; maybe frame was detached?',false],['page.goto: net::ERR_ABORTED at '+again302,false],
  ['page.goto: Navigation to "'+again302+'" is interrupted by another navigation to "chrome-error://chromewebdata/"',true],
  ['page.goto: Timeout 30000ms exceeded.',true],['page.goto: net::ERR_FAILED at '+again302,true],['page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL',true]])
for(const reportFirst of word.includes('net::ERR_ABORTED')?[true,false]:[true])
test('H8 '+(lost?'control: ':'')+'the page the stop opened fails with “'+word.slice(11,60)+'”'+
  (word.includes('net::ERR_ABORTED')?', '+(reportFirst?'after':'before')+' the browser’s own report':'')+': '+(lost?'still a lost answer':'it ends nothing'),async()=>{
  const r=await stepping('signin'),old=next.signin(r),opened=worded(r.req(again302),'net::ERR_ABORTED')
  let fail
  r.tab.goto=address=>{r.tab.opened.push(address);return new Promise((_,no)=>{fail=()=>no(Error(word))})}
  r.heard.request(old)
  await r.send(old,{fetch:async()=>r.res(302,again302)})
  r.heard.requestfailed(old)
  assert.deepEqual(r.tab.opened,[again302],'control: the stop opened the redirect itself')
  const cancelled=word.includes('net::ERR_ABORTED')
  // He pressed again: the browser gave the opened page up before it asked the stop.
  if(cancelled&&reportFirst) assert.equal(givenUp(r,opened),undefined)
  fail()
  await tick()
  if(cancelled&&!reportFirst) assert.equal(givenUp(r,opened),undefined)
  assert.equal(r.policy.settled(),lost,word)
  if(lost) return assert.equal(await r.code(()=>r.policy.stopped()),'NO_REPLY')
  // Cut in on, its own request still comes to the stop. Cancelled, his new press does.
  const now=cancelled?next.signin(r):r.req(again302)
  r.heard.request(now)
  await r.send(now,{fetch:async()=>r.res(200)})
  assert.equal(r.g.failed(),undefined)
  assert.deepEqual(r.policy.check(r.req(relay+'/',signinPost),'prove'),{relay:true},'and the sign-in goes on')
})

// Three guards that no test held (found by a reader, chat 523): a reason, or the limit, once met is not renamed by a later loss.
test('H7 after the limit a lost answer, or an opened page that never starts, names nothing new',async t=>{
  const at=clock(t)
  for(const lose of [r=>{const page=next.signin(r);r.policy.check(page,'prove');return()=>r.policy.refused(page,'REQUEST',true)},
    r=>{const token=r.policy.reopened(r.tab);return()=>r.policy.lost(r.tab,token)}]) {
    at.shift=0
    const control=made()
    await upTo('signin',control)
    lose(control)()
    assert.equal(await control.code(()=>control.policy.stopped()),'NO_REPLY','control: in time, it is a lost answer')
    const r=made()
    r.w.proveLimit=60000
    await upTo('signin',r)
    const late=lose(r)
    at.shift=60001
    late()
    assert.equal(await r.code(()=>r.policy.stopped()),'SIGNIN_NEEDED')
    assert.equal(await r.code(()=>r.policy.proved()),'SIGNIN_NEEDED')
  }
})

// 6. The stop writes only its own half of a request's end. Every check of the requests reads both halves in one place.
test('H6 a request refused unsent counts as refused while the browser is silent or says it failed, never when it says it finished',()=>{
  const refused={aborted:true,settled:'refused'}
  assert.deepEqual(states([{...refused,open:true}],'A'),['refused'])
  assert.deepEqual(states([{...refused,open:false,failed:true}],'A'),['refused'])
  assert.throws(()=>states([{...refused,open:false}],'A'),uncertain,'the refusal did not hold')
  // Control: without the stop's own word, as in every other window.
  assert.throws(()=>states([{aborted:true,open:true}],'A'),uncertain)
  assert.deepEqual(states([{aborted:true,open:false,failed:true}],'A'),['refused'])
  for(const settled of ['answered','signin',true]) assert.throws(()=>states([{aborted:true,settled,open:true}],'A'),uncertain,String(settled))
})
test('H6 the comparison of the lists reads a refused request as the wait does',async()=>{
  const r=await stepping('done')
  await r.g.leave(r.tab)
  const picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  assert.equal(await soon(()=>r.g.compareInventory([],[])),'unchanged')
  r.heard.requestfinished(picture)
  await assert.rejects(soon(()=>r.g.compareInventory([],[])),uncertain)
})

// One writer. In a first look the stop's last word on a request is written in settle and nowhere else, so no wait
// can read a mark that another place has yet to write. A second writer turns this red before it makes a run wrong.
test('H0 only settle writes that the stop is done with a request',async()=>{
  const {readFileSync}=await import('node:fs')
  const source=readFileSync(new URL('./limits-guard.mjs',import.meta.url),'utf8')
  const from=source.indexOf('function createGuard('),body=source.slice(from)
  assert.ok(from>0,'control')
  assert.deepEqual([...body.matchAll(/[.]settled\s*(?:[?]{2}=|=(?!=))/g)].map(x=>x[0]),['.settled??='])
  assert.ok(!/Object[.]assign[(]event,[^)]*settled/.test(body),'nor as a field handed to the request’s record')
  assert.ok(body.includes('function settle(event,why) {\n    if(policy?.prove&&event) event.settled??=why\n  }'.replaceAll('\n',source.includes('\r\n')?'\r\n':'\n')))
})

// D4380, the addendum. The first look's window sends nothing itself. On the stop's own line to the browser, the
// browser saying that it sends a request of the tab's page on a connection of its own trips the stop, whenever it is
// said. Only a first look listens. A line lost while the tab is there trips; lost with the tab, it does not.
const sending='Network.requestWillBeSentExtraInfo'
const lined=()=>({heard:{},asked:[]})
for(const point of ['start','signin','done'])
test('H10 the browser saying on the stop’s line that it sends a request itself trips the stop, at '+point,async()=>{
  const line=lined(),r=await stepping(point,line)
  assert.deepEqual(line.asked,['Target.setDiscoverTargets','Network.enable','Fetch.enable'])
  if(point==='done') await r.g.leave(r.tab)
  assert.equal(r.g.failed(),undefined,'control: silent, it trips nothing')
  line.heard[sending]({requestId:'1'})
  assert.equal(r.g.failed(),'UNROUTED')
})
test('H10 a page load the browser gave up and then says it had sent trips after all',async()=>{
  const line=lined(),r=await stepping('signin',line)
  assert.equal(givenUp(r,worded(next.signin(r),'net::ERR_ABORTED')),undefined,'control: by the word alone it ends nothing')
  line.heard[sending]({requestId:'1'})
  assert.equal(r.g.failed(),'UNROUTED')
})
test('H10 control: no other window asks the browser for its own sends or listens for them',async()=>{
  const line=lined(),r=routed({first:true,mode:'observe'},line)
  await r.attach()
  assert.deepEqual(line.asked,['Target.setDiscoverTargets'])
  assert.deepEqual(Object.keys(line.heard),['Target.targetCreated','Target.targetInfoChanged'])
})
for(const refused of ['Network.enable','Fetch.enable'])
test('H10 a line the browser will not turn on opens no first look: '+refused,async()=>{
  const line=lined()
  line.answer=method=>{if(method===refused) throw Error('made up')}
  await assert.rejects(routed(undefined,line).attach(),/made up/)
})
// D4382. The stop holds every request of the tab on its own line too. One the browser announced goes on to the route.
// One it never announced is refused there, unsent, and trips nothing.
test('H11 on its own line the stop lets an announced request go on to the route and refuses one the browser never announced',async()=>{
  const line=lined()
  line.sent=[]
  const r=await stepping('signin',line)
  assert.deepEqual(line.sent.at(-1),['Fetch.enable',{patterns:[{urlPattern:'*'}]}],'control: every request of the tab is held')
  line.sent.length=0
  line.heard['Fetch.requestPaused']({requestId:'a',networkId:'7'})
  line.heard['Fetch.requestPaused']({requestId:'b'})
  line.heard['Fetch.requestPaused']({requestId:'c',networkId:''})
  await tick()
  assert.deepEqual(line.sent,[['Fetch.continueRequest',{requestId:'a'}],['Fetch.failRequest',{requestId:'b',errorReason:'BlockedByClient'}],
    ['Fetch.failRequest',{requestId:'c',errorReason:'BlockedByClient'}]])
  assert.equal(r.g.failed(),undefined,'refused, not a trip')
  assert.deepEqual(await soon(r.g.readStates),[],'and nothing waits for it')
})
test('H11 a held request the line will not let go, or will not refuse, trips nothing by itself',async()=>{
  const line=lined(),r=await stepping('signin',line)
  line.answer=()=>{throw Error('made up')}
  line.heard['Fetch.requestPaused']({requestId:'a',networkId:'7'})
  line.heard['Fetch.requestPaused']({requestId:'b'})
  await tick()
  assert.equal(r.g.failed(),undefined)
})
for(const [label,alive,trips] of [['while the tab is still there trips the stop',true,'UNROUTED'],['with the tab does not',false,undefined]])
test('H10 the line lost '+label,async()=>{
  const line=lined(),r=await stepping('signin',line)
  line.next=()=>alive?Promise.resolve({}):Promise.reject(Error('Target page, context or browser has been closed'))
  line.heard.close()
  await tick()
  assert.equal(r.g.failed(),trips)
  // Deaf, the stop takes neither of the browser's two reports on trust any more.
  if(!alive) assert.equal(givenUp(r,worded(next.signin(r),'net::ERR_ABORTED')),'UNROUTED')
})
test('H10 with the line lost, a file the page cancelled is not taken on trust either',async()=>{
  const line=lined(),r=await stepping('signin',line)
  line.next=()=>Promise.reject(Error('Target page, context or browser has been closed'))
  line.heard.close()
  await tick()
  assert.equal(r.g.failed(),undefined,'control: the tab is gone, and nothing tripped')
  assert.equal(givenUp(r,worded(r.req(login+'/poll',{nav:false}),'net::ERR_ABORTED')),'UNROUTED')
})
