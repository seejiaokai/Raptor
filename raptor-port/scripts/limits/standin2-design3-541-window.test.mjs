// A stand-in reader's proof on the third design (chat 541, 23 Dec 26), in a real Chromium behind the real stop, the
// window opened by openProfile itself. Every server is a stand-in on this machine. All names are made up.
// D4383, the fourth design: in a first look a frame may not be there at all. The sandboxed frame trips the stop as it
// appears, in both windows. The last test used to expect that it does not spoil a good sign-in (DONE). With the lock
// taken away the stop cannot promise that nothing of such a frame arrives, only that the run never ends DONE.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'
import {openProfile} from './limits-guard.mjs'

const file=new URL('./limits-first-look-window.test.mjs?standin2design3',import.meta.url)
const hook=registerHooks({load(u,c,next) {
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
  return {...result,source:source+'\nexport {setup,post}'}
}})
const {setup,post}=await import(file.href).finally(()=>hook.deregister())
const seal=/^--(?:host-resolver-rules|proxy-server|proxy-bypass-list)=/
// One first look whose sign-in page runs `script`, then posts its form. `sealed`: with the window's own lock.
async function look(t,script,{sealed=true}={}) {
  const s=await setup(t,{at(x) {
    if(x.label==='signin GET /authorize') x.html(post('/login','Next')+'<script>'+script+';setTimeout(()=>document.forms[0].submit(),700)</script>')
    else if(/^past /.test(x.label)) x.html('')
    else return false
    return true
  }})
  const launch=chromium.launchPersistentContext.bind(chromium),proxy=await s.transport.proxy('A')
  let window
  const mocked=t.mock.method(chromium,'launchPersistentContext',async(_,options)=>{
    const args=sealed?options.args:options.args.filter(x=>!seal.test(x))
    window=await launch('',{...options,args,channel:'chromium',headless:true,proxy,ignoreHTTPSErrors:true})
    t.after(()=>window.close().catch(()=>{}))
    return window
  })
  for(const key of ['paths','realpath']) s.io[key]=s.w[key]
  s.io.madeHere=()=>{}
  const lines=await s.run(undefined,async(letter,wanted)=>{
    const handle=await openProfile(s.io.profileIO(letter,wanted),letter,'D:/raptor-work/398-db-limits/example/profile-A')
    s.profiles.set(letter,handle)
    s.keys.splice(0,s.keys.length,...s.keys.filter(x=>!['ledger','local'].includes(x)))
    return handle
  })
  mocked.mock.restore()
  await window.close().catch(()=>{})
  return {lines:lines.join(),arrived:s.arrivals.filter(x=>x.startsWith('past ')).length}
}
// A message left for later, only when the page can. In the tab's own page, or in a sandboxed frame, which the browser
// runs in a process of its own.
const later="if(typeof fetchLater==='function') for(let i=0;i<3;i++) fetchLater('https://past.invalid/'+i,{method:'POST',mode:'no-cors',body:'x',activateAfter:0})"
const frame='const f=document.createElement("iframe");f.sandbox="allow-scripts";f.srcdoc="<script>'+later+'<\\/script>";document.body.append(f)'
test('control: lock taken away, a message for later from the tab’s own page reaches no server, and the sign-in is DONE',{timeout:60000},async t=>{
  assert.deepEqual(await look(t,later,{sealed:false}),{lines:'DONE',arrived:0})
})
test('lock taken away, a sandboxed frame that leaves a message for later never ends in DONE',{timeout:90000},async t=>{
  const seen=[]
  for(let n=0;n<4;n++) seen.push(await look(t,frame,{sealed:false}))
  t.diagnostic('STANDIN2 '+JSON.stringify(seen))
  assert.deepEqual(seen.filter(x=>x.lines!=='FAILED UNROUTED'),[],'the stop did not trip on the frame')
})
test('in the first look’s own window a sandboxed frame trips the stop, and nothing of it arrives',{timeout:90000},async t=>{
  const seen=[]
  for(let n=0;n<6;n++) seen.push(await look(t,frame))
  assert.deepEqual(seen.filter(x=>x.lines!=='FAILED UNROUTED'||x.arrived),[])
})
