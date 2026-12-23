// A stand-in reader's proof, chat 528 (23 Dec 26), in a real Chromium behind the real stop, the window
// opened by openProfile itself. Every server is a stand-in on this machine. All names, addresses and ids are made up.
// D4380, the addendum: "a request the browser sends itself now trips the stop, by the browser's own report", also
// "a request the browser never held for the stop, that went out". The one known way past the stop is the busy page
// that was W11's control until this change: with the window's own launch rules taken away, its files reach the
// made-up server and the stop is never asked. If the alarm hears what it says it hears, every such run trips.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'
import {url} from './fixtures.mjs'
import {openProfile} from './limits-guard.mjs'

const file=new URL('./limits-first-look-window.test.mjs?standin2alarm',import.meta.url)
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
  return {...result,source:source+'\nexport {setup,post,auto}'}
}})
const {setup,post,auto}=await import(file.href).finally(()=>hook.deregister())
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const full={channel:'chromium',headless:true}
const seal=/^--(?:host-resolver-rules|proxy-server|proxy-bypass-list)=/
const busy='<script>let i=0;const go=()=>{new Image().src="https://telemetry.invalid/p"+i++};'+
  'for(let k=0;k<20;k++) go();setInterval(go,1)</script>'
const rounds=Number(process.env.STANDIN2_ROUNDS??6)

// One first look on the busy page. `sealed` keeps the window's own launch rules; without them a file can get out.
async function tried(t,sealed,{second=true,silenced=false}={}) {
  const heard=second?{announced:0,sent:0}:{}
  const s=await setup(t,{at(x) {
    if(x.label==='relay POST /') x.html(post(url+'/')+busy+auto)
    else if(/^telemetry /.test(x.label)) x.html('')
    else return false
    return true
  }})
  const launch=chromium.launchPersistentContext.bind(chromium),proxy=await s.transport.proxy('A')
  const mocked=t.mock.method(chromium,'launchPersistentContext',async(_,options)=>{
    const args=sealed?options.args:options.args.filter(x=>!seal.test(x))
    const context=await launch('',{...options,args,...full,proxy,ignoreHTTPSErrors:true})
    t.after(()=>context.close().catch(()=>{}))
    // A second line beside the stop's own, opened before the stop is attached. It only writes down.
    if(second) {
      const [page]=context.pages(),line=await context.newCDPSession(page)
      line.on('Network.requestWillBeSent',e=>{if(e.request.url.includes('telemetry')) heard.announced++})
      line.on('Network.requestWillBeSentExtraInfo',()=>{heard.sent++})
      await line.send('Network.enable')
    }
    // The stop as it was before the addendum: its own line is never told to listen to the network.
    // The stop's lines are locked to everything but the stop, so the stop is handed a line that goes nowhere.
    if(silenced) context.newCDPSession=async()=>({on() {},async send() {}})
    s.window=context
    return context
  })
  for(const key of ['paths','realpath']) s.io[key]=s.w[key]
  s.io.madeHere=()=>{}
  let lines
  try {
    lines=await s.run(undefined,async(letter,wanted)=>{
      const handle=await openProfile(s.io.profileIO(letter,wanted),letter,'D:/raptor-work/398-db-limits/example/profile-A')
        .catch(error=>{console.log('STANDIN2 the window did not open: '+(error?.code??'')+' '+String(error?.message).slice(0,300)+' '+String(error?.cause?.message??'').slice(0,300));throw error})
      s.profiles.set(letter,handle)
      s.keys.splice(0,s.keys.length,...s.keys.filter(x=>!['ledger','local'].includes(x)))
      return handle
    })
  } catch(error) {
    // The borrowed window's own check that nothing reached a made-up server. The run's own lines stand behind it.
    if(!/it left the browser/.test(error.message)) throw error
    lines=s.error?[s.error,...s.error.later??[]].map(x=>(x.status??'STOPPED')+' '+x.code):['DONE']
  }
  mocked.mock.restore()
  await pause(300)
  await s.window?.close().catch(()=>{})
  const left=s.arrivals.filter(x=>x.startsWith('telemetry ')).length
  return {lines:lines.join(' + '),left,tripped:s.profiles.get('A')?.failed()??null,...heard}
}

test('control: in the first look’s own window the busy page’s files reach nothing, and the sign-in goes through',{timeout:120000},async t=>{
  const {lines,left,tripped}=await tried(t,true)
  assert.deepEqual([lines,left,tripped],['DONE',0,null])
})
test('a file that got past the stop and reached a server trips the stop, by the browser’s own report (D4380, the addendum 2.3 and 5)',{timeout:170000},async t=>{
  // In turn: the stop as it was before the addendum (its line told nothing of the network), and the stop as built,
  // with no second line beside it. (With a second line beside the built stop: 6 runs, none got out, 23 Dec 26.)
  const before=[],alone=[]
  for(let n=0;n<rounds;n++) {
    before.push(await tried(t,false,{second:false,silenced:true}))
    alone.push(await tried(t,false,{second:false}))
  }
  console.log('STANDIN2 as before the addendum: '+JSON.stringify(before))
  console.log('STANDIN2 with the alarm as built: '+JSON.stringify(alone))
  assert.ok(before.some(x=>x.left>0),'control: without the listening a file gets out past the stop in at least one run')
  // Every run of the built stop in which a file reached the made-up server must have tripped, and has no DONE.
  for(const run of alone.filter(x=>x.left>0))
    assert.deepEqual([run.tripped,run.lines.startsWith('FAILED UNROUTED')],['UNROUTED',true],JSON.stringify(run))
})
