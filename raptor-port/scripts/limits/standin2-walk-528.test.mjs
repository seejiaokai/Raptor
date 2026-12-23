// A stand-in reader's walk, chat 528, 23 Dec 26. No browser. Made-up names, addresses and ids only.
// Every refusal on a request's way through the stop, and the five moves as built (3.7), pinned.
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
function made(options=proving) {
  const w=world(),policy=readPolicy(w,'A',options),tab=tabPage()
  // D4383. A request that the browser reports as failed carries a word, as in the real browser: the word of the stop's
  // own refusal, unless a test gives another.
  const req=(address,{method='GET',body=null,headers={},nav=true,from=tab}={})=>({url:()=>address,method:()=>method,postData:()=>body,
    isNavigationRequest:()=>nav,frame:()=>from.mainFrame(),headers:()=>({...(body===null?{}:form),...headers}),
    failure:()=>({errorText:'net::ERR_FAILED'})})
  const res=(status,location)=>({status:()=>status,headers:()=>location?{location}:{},
    headersArray:()=>location?[{name:'Location',value:location}]:[]})
  const code=act=>Promise.resolve().then(act).then(()=>'passed',e=>e.code)
  return {w,policy,tab,req,res,code,step:0}
}
const owed={root:[302,authorize],relay:[200],post:[302,url+'/'],last:[302,'/main.aspx']}
const next={start:r=>r.req(url+'/'),signin:r=>r.req(login+'/login',signinPost),relayed:r=>r.req(url+'/',rootPost),again:r=>r.req(url+'/')}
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
async function upTo(point,r) {
  assert.ok(steps.some(([name])=>name===point),point)
  while(steps[r.step-1]?.[0]!==point) await steps[r.step++][1](r)
  return r
}
function routed() {
  const r=made(),heard={}
  let handler,socket
  const context={on(name,fn) {heard[name]=fn},pages:()=>[r.tab],async close() {},
    async route(_,fn) {handler=fn},async routeWebSocket(_,fn) {socket=fn}}
  const g=guard({...r.w,policy:r.policy},'A')
  return Object.assign(r,{g,heard,attach:()=>g.attach(context),socket:s=>socket(s),
    send(request,{abort=async()=>{},fetch=()=>assert.fail('it was sent'),fulfill=async()=>{}}={}) {
      return handler({request:()=>request,abort,fetch,fulfill})
    }})
}
async function stepping(point,before=()=>{}) {
  const r=routed()
  before(r)
  await r.attach()
  r.g.hisClick('prove')
  return upTo(point,r)
}
const tick=()=>new Promise(resolve=>setTimeout(resolve,20))
const soon=act=>Promise.race([Promise.resolve().then(act),new Promise((_,no)=>setTimeout(()=>no(Error('it still waits')),1000).unref())])
const worded=(request,word)=>Object.assign(request,{failure:()=>({errorText:word})})

// 2. The five moves as built (the design's 3.7), pinned, not judged: a move comes back only when the cancel is told
// before another page request of the tab has asked the stop. Told after his new press has asked, it stays used.
for(const [order,passes] of [['before his new press asks',4],['after his new press has asked',3]])
test('S2 as built: the opened page’s cancel told '+order+', the new try has '+(passes+1)+' of the five moves',async()=>{
  const r=await stepping('signin')
  let fail
  r.tab.goto=a=>{r.tab.opened.push(a);return a.endsWith('/left')?new Promise((_,no)=>{fail=()=>no(Error('page.goto: net::ERR_ABORTED; maybe frame was detached?'))}):Promise.resolve()}
  const move=async(request,to)=>{
    r.heard.request(request)
    await r.send(request,{fetch:async()=>r.res(302,login+'/'+to)})
    r.heard.requestfailed(request)
  }
  await move(next.signin(r),'left')
  const gone=worded(r.req(login+'/left'),'net::ERR_ABORTED')
  const cancelled=async()=>{r.heard.request(gone);r.heard.requestfailed(gone);fail();await tick()}
  if(order.startsWith('before')) await cancelled()
  const press=next.signin(r)
  r.heard.request(press)
  const going=r.send(press,{fetch:async()=>{if(!order.startsWith('before')) await cancelled();return r.res(302,login+'/1')}})
  await going
  r.heard.requestfailed(press)
  assert.equal(r.g.failed(),undefined,'the cancelled page trips nothing')
  let passed=0
  for(let n=2;n<=6&&!r.policy.settled();n++) {
    await move(r.req(login+'/'+(n-1)),n)
    if(!r.policy.settled()) passed++
  }
  assert.equal(passed,passes)
  assert.equal(await r.code(()=>r.policy.stopped()),'FORM')
})

// 3. Every refusal on a request's way through the stop's route, in a first look: its code, nothing sent that should
// not be, and whether it ends the step.
const inner=r=>({page:()=>r.tab})
const rows=[
  // label, where the exchange stands, the request, how it is answered, [the stop's code, sends, the step's end]
  ['a file for a server not on the list','signin',r=>r.req('https://telemetry.invalid/x.png',{nav:false}),undefined,['HOST',0,'passed']],
  ['a page of the tab for a server not on the list','signin',r=>r.req('https://elsewhere.invalid/'),undefined,['HOST',0,'HOST']],
  ['a sign-in page before the database has sent him there','start',r=>r.req(authorize),undefined,['HIS_CLICK',0,'FORM']],
  ['a sign-in request from a frame inside the tab','signin',r=>Object.assign(r.req(login+'/x',{nav:false}),{frame:()=>inner(r)}),undefined,['HIS_CLICK',0,'passed']],
  ['the extra server asked by a plain page load','signin',r=>r.req(relay+'/'),undefined,['HIS_CLICK',0,'FORM']],
  ['the extra server asked for another path','signin',r=>r.req(relay+'/x',signinPost),undefined,['HIS_CLICK',0,'FORM']],
  ['the extra server asked a second time','relay',r=>r.req(relay+'/',signinPost),undefined,['HIS_CLICK',0,'FORM']],
  ['the database’s address out of its turn','signin',r=>r.req(url+'/'),undefined,['HIS_CLICK',0,'FORM']],
  ['another page of the database in the step','start',r=>r.req(url+'/main.aspx'),undefined,['DEST_NOT_CONFIRMED',0,'FORM']],
  ['a request that carries an override header','signin',r=>r.req(login+'/login',{...signinPost,headers:{origin:login,'x-http-method-override':'DELETE'}}),undefined,['REQUEST',0,'FORM']],
  ['a file answered by a redirect','signin',r=>r.req(login+'/poll',{nav:false}),r=>r.res(302,login+'/x'),['REDIRECT_ON_CHANGE',1,'passed']],
  ['a page sent on to a server not on the list','signin',r=>next.signin(r),r=>r.res(302,'https://elsewhere.invalid/'),['HOST',1,'HOST']],
  ['a page sent on with no address','signin',r=>next.signin(r),r=>r.res(302),['HOPS',1,'FORM']],
  ['the extra server answering anything but 200','signin',r=>r.req(relay+'/',signinPost),r=>r.res(500),['FORM',1,'FORM']],
  ['the database answering its own address by sending him elsewhere','start',r=>next.start(r),r=>r.res(302,'https://elsewhere.invalid/'),['ADDRESS',1,'ADDRESS']]]
for(const [label,point,ask,answer,expected] of rows)
test('S3 refused: '+label,async()=>{
  const r=await stepping(point),request=ask(r)
  let sent=0,handed=0,aborted=0
  r.heard.request(request)
  await r.send(request,{fetch:async()=>{sent++;return answer(r)},fulfill:async()=>{handed++},abort:async()=>{aborted++}})
  assert.deepEqual([r.g.reason(),sent,await r.code(()=>r.policy.stopped())],expected)
  assert.deepEqual([handed,aborted,r.tab.opened],[0,1,[]],'nothing handed to the browser, nothing opened, the request ended by the stop')
  assert.equal(r.g.failed(),undefined,'a refusal is not a trip')
  if(expected[2]==='passed') assert.deepEqual(await soon(r.g.readStates),[],'and nothing waits for it')
})
test('S3 refused: the answer to a try he replaced, a request after the limit, and one after an approval given again',async t=>{
  const replaced=await stepping('signin'),old=next.signin(replaced)
  let handed=0
  replaced.heard.request(old)
  await replaced.send(old,{fetch:async()=>{replaced.policy.check(next.signin(replaced),'prove');return replaced.res(200)},fulfill:async()=>{handed++}})
  assert.deepEqual([replaced.g.reason(),handed,replaced.policy.settled()],['HIS_CLICK',0,false])
  const real=Date.now
  let shift=0
  t.mock.method(Date,'now',()=>real()+shift)
  const late=await stepping('signin',r=>{r.w.proveLimit=60000})
  shift=60001
  const page=next.signin(late)
  late.heard.request(page)
  await late.send(page)
  assert.deepEqual([late.g.reason(),await late.code(()=>late.policy.stopped())],['SIGNIN_NEEDED','SIGNIN_NEEDED'])
  shift=0
  const again=await stepping('signin'),marks=again.w.store.get('lists')
  again.w.store.put('lists',{...marks,relay:{...marks.relay,date:'2026-12-22T01:00:00.001Z'}})
  const press=next.signin(again)
  again.heard.request(press)
  await again.send(press)
  assert.deepEqual([again.g.reason(),await again.code(()=>again.policy.stopped())],['FIRST_LOOK_CHANGED','FIRST_LOOK_CHANGED'])
})
test('S3 refused: after the step every page of the tab, a read nobody asked for, and every socket',async()=>{
  const r=await stepping('done')
  await r.g.leave(r.tab)
  const page=r.req(authorize)
  r.heard.request(page)
  await r.send(page)
  assert.equal(r.g.reason(),'INTERRUPTED')
  const other=tabPage(),read=r.req(url+'/api/data/v9.2/WhoAmI',{nav:false,from:other})
  r.heard.request(read)
  await r.send(read)
  assert.equal(r.g.reason(),'NOT_ON_READ_LIST')
  assert.deepEqual(await soon(r.g.readStates),['refused','refused'])
  let shut=0,joined=0
  await r.socket({url:()=>'wss://signin.invalid/live',close:async()=>{shut++},connectToServer() {joined++}})
  assert.deepEqual([shut,joined,r.g.reason()],[1,0,'OBSERVE_ONLY'])
  assert.equal(r.g.failed(),undefined)
})
test('S3 tripped: a request that is over before the stop is asked, and one the stop never judged that finished',async()=>{
  const over=await stepping('signin'),gone=worded(next.signin(over),'net::ERR_FAILED')
  over.heard.request(gone)
  over.heard.requestfailed(gone)
  assert.equal(over.g.failed(),'UNROUTED')
  let sent=0
  await over.send(gone,{fetch:async()=>{sent++;return over.res(200)}})
  assert.equal(sent,0,'and nothing is sent once it has tripped')
  const done=await stepping('signin'),file=done.req(login+'/logo.png',{nav:false})
  done.heard.request(file)
  done.heard.requestfinished(file)
  assert.equal(done.g.failed(),'UNROUTED')
})
