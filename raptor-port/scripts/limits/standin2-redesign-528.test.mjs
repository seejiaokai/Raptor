// A stand-in reader's proof, chat 528, 23 Dec 26. No browser. Made-up names, addresses and ids only.
// A page the stop opened that never started is a lost answer, whatever its address looks like.
// The browser library puts the address into its own sentence for a page-open that ran out of time or was cut in on
// by another page. The stop looks for the browser's cancel word anywhere in that sentence, so an address that
// carries those characters turns "never started" into "the browser cancelled it": nothing ends, a move is given back.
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
function tabPage() {
  const page={at:'about:blank',closed:false,opened:[],url:()=>page.at,isClosed:()=>page.closed,on() {},
    goto:async address=>{page.opened.push(address)}},frame={page:()=>page}
  page.mainFrame=()=>frame
  return page
}
// The first look's stop on a made-up window, taken by hand to the sign-in page: the database has sent him there.
async function atSignin() {
  const w=prepare(sample()),list=w.store.get('firstLook')
  list.hosts.push({origin:relay,kind:'relay'})
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  const policy=readPolicy(w,'A',{prove:true,first:true,mode:'observe'}),tab=tabPage(),heard={}
  // D4383. A request that the browser reports as failed carries a word, as in the real browser: here the word of the
  // stop's own refusal.
  const req=(address,{method='GET',body=null,headers={}}={})=>({url:()=>address,method:()=>method,postData:()=>body,
    isNavigationRequest:()=>true,frame:()=>tab.mainFrame(),headers:()=>({...(body===null?{}:form),...headers}),
    failure:()=>({errorText:'net::ERR_FAILED'})})
  const res=(status,location)=>({status:()=>status,headers:()=>location?{location}:{},
    headersArray:()=>location?[{name:'Location',value:location}]:[]})
  let handler
  const context={on(name,fn) {heard[name]=fn},pages:()=>[tab],async close() {},async route(_,fn) {handler=fn},async routeWebSocket() {}}
  const g=guard({...w,policy},'A')
  await g.attach(context)
  g.hisClick('prove')
  policy.proveStart(tab)
  await policy.reply(policy.check(req(url+'/'),'prove'),res(302,authorize))
  policy.check(req(authorize),'prove')
  tab.at=authorize
  const send=(request,fetch)=>handler({request:()=>request,fetch,abort:async()=>{},fulfill:async()=>{}})
  return {policy,tab,heard,req,res,send,g}
}
// He presses, the sign-in server sends him on to `address`, the stop opens that page itself, and the page-open fails.
async function openedPage(address,failure) {
  const r=await atSignin(),press=r.req(login+'/login',{method:'POST',body:'a=b',headers:{origin:login}})
  let fail
  r.tab.goto=a=>{r.tab.opened.push(a);return new Promise((_,no)=>{fail=()=>no(failure(a))})}
  r.heard.request(press)
  await r.send(press,async()=>r.res(302,address))
  r.heard.requestfailed(press)
  assert.deepEqual(r.tab.opened,[address],'control: the stop opened the redirect itself')
  fail()
  await new Promise(resolve=>setTimeout(resolve,20))
  return r
}
const end=r=>Promise.resolve().then(()=>r.policy.stopped()).then(()=>'passed',e=>e.code)
// The browser library's own two sentences (playwright-core 1.62.1): the call log names the address, and so does the cut-in.
const ranOut=address=>Object.assign(Error('page.goto: Timeout 30000ms exceeded.\nCall log:\n  - navigating to "'+address+'", waiting until "load"\n'),{name:'TimeoutError'})
const cutIn=address=>Error('page.goto: Navigation to "'+address+'" is interrupted by another navigation to "chrome-error://chromewebdata/"')
const plain=login+'/again',carries=login+'/again?error=net::ERR_ABORTED'

for(const [label,failure] of [['ran out of time',ranOut],['was cut in on by another page',cutIn]]) {
  test('control: a page the stop opened that '+label+' before it asked the stop is a lost answer',async()=>{
    const r=await openedPage(plain,failure)
    assert.equal(r.policy.settled(),true)
    assert.equal(await end(r),'NO_REPLY')
  })
  test('a page the stop opened that '+label+' is still a lost answer when its address carries the browser’s cancel word',{todo:'accepted fault 5'},async()=>{
    const r=await openedPage(carries,failure)
    assert.equal(r.policy.settled(),true,'it never started, and the step must end')
    assert.equal(await end(r),'NO_REPLY')
  })
}
test('control: the browser’s own two cancel sentences for that page still end nothing, whatever the address',async()=>{
  for(const address of [plain,carries])
    for(const sentence of ['page.goto: net::ERR_ABORTED; maybe frame was detached?','page.goto: net::ERR_ABORTED at '+address]) {
      const r=await openedPage(address,()=>Error(sentence))
      assert.equal(r.policy.settled(),false,sentence)
      assert.equal(r.g.failed(),undefined)
    }
})
