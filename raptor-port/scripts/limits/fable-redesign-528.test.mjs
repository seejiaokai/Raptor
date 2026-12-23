// A reader's proofs for the first look's redesign (chat 528, 23 Dec 26; D4352, D4380).
// The first two open a real Chromium behind the real stop; the last two open no browser.
// Every server is a stand-in on this machine. All names, addresses and ids are made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {url} from './fixtures.mjs'

// Borrow the redesign's own window (opened as the command opens it, with a second line beside the stop's) and its
// made-up requests. Their own tests do not run here.
const windowFile=new URL('./limits-first-look-fix-window.test.mjs?fable528',import.meta.url)
const plainFile=new URL('./limits-first-look-fix.test.mjs?fable528',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==windowFile.href&&u!==plainFile.href) return result
  const [from,to,names]=u===windowFile.href?
    ["import test from 'node:test'",'const test=()=>{}','lined,until,post,auto,pause,past,busy']:
    ["import test,{describe} from 'node:test'",'const test=()=>{},describe=()=>{}','stepping,upTo,uncertain,soon']
  const source=String(result.source)
  assert.equal(source.split(from).length,2,'once')
  return {...result,source:source.replace(from,()=>to)+'\nexport {'+names+'}'}
}})
const {lined,until,post,auto,pause,past,busy}=await import(windowFile.href)
const {stepping,upTo,uncertain,soon}=await import(plainFile.href).finally(()=>hook.deregister())
const limit={timeout:150000}
// The stop's own outcome, also when the stand-in's own check says that something left the browser.
async function outcome(s) {
  let lines
  try {lines=await s.go()} catch(error) {
    if(!/it left the browser/.test(error.message)) throw error
    lines=s.error?[s.error,...s.error.later??[]].map(x=>(x.status??'STOPPED')+' '+x.code):['DONE']
  }
  await pause(300)
  await s.context.close().catch(()=>{})
  return lines
}

// 1. D4380, the addendum's alarm. The design says the stop's line hears every request of the tab's own page that the
// browser sends itself. The files a busy page starts while it is being replaced get past the stop when the window has
// a way out (the reason the first look's window was closed, D4351). They arrive at a server. The browser says nothing
// of them on the line, the stop does not trip, and the run ends DONE.
test('1 with a way out, no file that a busy page asks for as it is replaced leaves past the stop',limit,async t=>{
  const rows=[]
  for(let n=0;n<4;n++) {
    const s=await lined(t,{which:'small',sealed:false,at(x) {
      if(x.label==='relay POST /') x.html(post(url+'/')+busy+auto)
      else if(/^telemetry /.test(x.label)) x.html('')
      else return false
      return true
    }})
    const lines=await outcome(s)
    rows.push({left:s.arrivals.filter(x=>x.startsWith('telemetry ')).length,saidSent:s.said.filter(x=>x==='SENT').length,
      lines:lines.join(' + '),tripped:s.profiles.get('A')?.failed()??null})
  }
  console.log('1: '+JSON.stringify(rows))
  // D4382. The stop's own hold refuses what the browser never announces. Without it files left in most rounds.
  assert.deepEqual(rows.filter(x=>x.left>0),[],'no file left the browser')
})
test('1 control: a file let past the stop by a rule of the tab’s own, received and then cancelled by the page, is heard and trips it',limit,async t=>{
  const s=await lined(t,{which:'small',sealed:false,past,async at(x) {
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
  const lines=await outcome(s)
  assert.ok(s.arrivals.includes('past GET /held'),'control: it went out, and the stop was never asked about it')
  assert.ok(s.said.includes('SENT'),'the browser said that it sent it')
  assert.equal(lines[0],'FAILED UNROUTED')
})

// 2. D4352, rule 2. The stop's half and the browser's half of a request's end are read together only for requests
// asked outside the sign-in step. In the step, a file the stop refused that the browser then reports as finished
// (so the refusal did not hold) is read by nothing, and the run goes on to its reads.
test('2 a file the stop refused in the sign-in step that the browser then reports as finished does not let the run go on',{timeout:60000},async()=>{
  const r=await stepping('signin'),picture=r.file()
  r.heard.request(picture)
  await r.send(picture)
  r.heard.requestfinished(picture)
  await upTo('done',r)
  // As built the step is left, the wait finds nothing, and the three reads would follow.
  const left=await r.g.leave(r.tab).then(()=>soon(r.g.readStates)).then(()=>'went on',e=>e.code)
  assert.equal(r.g.failed(),'REQUEST_UNCERTAIN','it tripped: '+r.g.failed()+', '+left)
})
test('2 control: the same file asked after the step fails the run, and one the browser reports as failed does not',{timeout:60000},async()=>{
  const after=await stepping('done')
  await after.g.leave(after.tab)
  const picture=after.file()
  after.heard.request(picture)
  await after.send(picture)
  after.heard.requestfinished(picture)
  await assert.rejects(soon(after.g.readStates),uncertain)
  const held=await stepping('signin'),other=held.file()
  held.heard.request(other)
  await held.send(other)
  held.heard.requestfailed(other)
  await upTo('done',held)
  await held.g.leave(held.tab)
  assert.deepEqual(await soon(held.g.readStates),[])
})
