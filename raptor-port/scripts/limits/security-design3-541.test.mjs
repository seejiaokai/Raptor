// The security read of the first look's third design (chat 541). 127.0.0.1 only. All names and addresses are made up.
// 1 and 2, a real Chromium behind the real stop, the window opened by openProfile itself: a request the browser never
// announces, beside the tab's own line. As in W16 the window's own rules are taken away; the control keeps them.
// 3, no browser: a request whose answer the stop kept back, that the browser then reports as finished.
// D4383, the fourth design: in a first look a frame may not be there at all, so the page with the sandboxed frame
// now ends FAILED UNROUTED in both windows. It used to be expected to end DONE in the first look's own window.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'

const windowFile=new URL('./limits-first-look-fix-window.test.mjs?security541',import.meta.url)
const plainFile=new URL('./limits-first-look-fix.test.mjs?security541',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==windowFile.href&&u!==plainFile.href) return result
  const [from,to,names]=u===windowFile.href?["import test from 'node:test'",'const test=()=>{}','lined,post,relay,pause']:
    ["import test,{describe} from 'node:test'",'const test=()=>{},describe=()=>{}','stepping,upTo,next,soon']
  const source=String(result.source)
  assert.equal(source.split(from).length,2,'once')
  return {...result,source:source.replace(from,()=>to)+'\nexport {'+names+'}'}
}})
const {lined,post,relay,pause}=await import(windowFile.href)
const {stepping,upTo,next,soon}=await import(plainFile.href).finally(()=>hook.deregister())

const past='https://past.invalid',beacon="navigator.sendBeacon('"+past+"/left','x')"
const ways={
  // A frame with the sandbox word runs in a process, and on a line, of its own. It leaves a message as it goes.
  'a message a sandboxed frame leaves as the page is left':{body:'<iframe sandbox="allow-scripts" srcdoc="<script>addEventListener(\'pagehide\',()=>'+
    beacon.replaceAll("'",'&quot;')+')</script>"></iframe>',ends:'FAILED UNROUTED'},
  // The page's server names an address for reports. The browser sends them later by itself.
  'a report the page’s server asked the browser for':{body:'<img src="/logo.png">',headers:{
    'content-security-policy':"img-src 'none'; report-to a",'reporting-endpoints':'a="'+past+'/left"'}},
  'control: a message the tab’s own page leaves as it is left':{body:'<script>addEventListener("pagehide",()=>'+beacon+')</script>'}}
async function look(t,{body,headers},sealed) {
  // The made-up certificate is trusted for the whole browser, and a report is not kept back for a minute.
  const launch=chromium.launchPersistentContext.bind(chromium)
  const trusting=t.mock.method(chromium,'launchPersistentContext',(folder,options)=>
    launch(folder,{...options,args:[...options.args,'--ignore-certificate-errors','--short-reporting-delay']}))
  t.after(()=>trusting.mock.restore())
  const s=await lined(t,{which:'full',sealed,at(x) {
    if(x.label==='signin GET /authorize') {
      x.res.writeHead(200,{'content-type':'text/html',...headers})
      x.res.end('<link rel="icon" href="data:,">'+post(relay+'/','Next')+body)
    } else if(x.label.startsWith('past ')) x.html('')
    else return false
    return true
  }})
  const lines=await s.go(async()=>{
    const button=s.page.getByText('Next')
    await button.waitFor()
    await pause(600)
    await button.click()
  })
  await pause(1200)
  return {lines,out:s.arrivals.filter(x=>x.startsWith('past ')).length}
}
for(const [k,[name,way]] of Object.entries(ways).entries()) for(const sealed of [false,true])
test((k+1)+(sealed?' control, in the first look’s own window: ':' ')+name+' is never sent, or trips the stop',{timeout:60000},async t=>{
  const {lines,out}=await look(t,way,sealed)
  if(sealed) assert.deepEqual([lines,out],[[way.ends??'DONE'],0])
  else assert.ok(way.ends?lines[0]===way.ends:!out||lines[0]==='FAILED UNROUTED','it reached a server, and the run ended '+lines.join())
})

// A try he left is answered late. The stop approved and sent it, and refuses to hand its answer on.
for(const report of ['requestfinished','requestfailed'])
test('4 '+(report==='requestfailed'?'control: ':'')+'an answer the stop kept back, its request then reported as '+report.slice(7),async()=>{
  const r=await stepping('signin'),old=next.signin(r)
  let answer,aborted=0
  r.heard.request(old)
  const sent=r.send(old,{fetch:()=>new Promise(resolve=>{answer=resolve}),abort:async()=>{aborted++},fulfill:()=>assert.fail('handed on')})
  const again=next.signin(r)
  r.heard.request(again)
  await r.send(again,{fetch:async()=>r.res(200)})
  r.heard.requestfinished(again)
  assert.equal(r.g.failed(),undefined,'control: the try he is on was answered, handed on and finished')
  answer(r.res(200))
  await sent
  assert.deepEqual([aborted,r.g.reason()],[1,'HIS_CLICK'],'control: the late answer was refused')
  r.heard[report](old)
  if(report==='requestfailed') {
    await upTo('done',r)
    await r.g.leave(r.tab)
    assert.deepEqual(await soon(r.g.readStates),[])
  }
  assert.equal(r.g.failed(),report==='requestfailed'?undefined:'REQUEST_UNCERTAIN')
})
