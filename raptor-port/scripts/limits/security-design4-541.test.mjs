// The security read of the first look's fourth design (chat 541). 127.0.0.1 only. All names and addresses are made up.
// "One tab" is kept by the browser library's word "page". That word never comes for a tab whose first page never comes
// (S1), nor for a tab that is there already when the stop is attached (S2). The run then ends DONE with a second tab.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'

const file=new URL('./limits-first-look-fix-window.test.mjs?security4',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const m=next(u,c)
  if(u!==file.href) return m
  const from="import test from 'node:test'",source=String(m.source)
  assert.equal(source.split(from).length,2,'once')
  return {...m,source:source.replace(from,()=>'const test=()=>{}')+'\nexport {lined,post,relay,pause}'}
}})
const {lined,post,relay,pause}=await import(file.href).finally(()=>hook.deregister())
const launch=chromium.launchPersistentContext.bind(chromium)

// One first look in the window that openProfile itself opens. `script` runs in the sign-in page. `early` acts on the
// window while it is still coming up. The browser itself counts the tabs, on a line of the test's own.
async function look(t,{script='',early=async()=>{},sealed=true,which='full'}={}) {
  let line,tabs=0
  t.mock.method(chromium,'launchPersistentContext',async(folder,options)=>{
    const context=await launch(folder,options)
    line=await context.newCDPSession(context.pages()[0])
    await early(context)
    return context
  })
  const s=await lined(t,{which,sealed,at(x) {
    if(x.label==='signin GET /authorize') x.html(post(relay+'/','Next')+'<script>'+script+'</script>')
    else if(x.label.startsWith('past ')) x.html('')
    else return false
    return true
  }})
  const lines=await s.go(async()=>{
    const button=s.page.getByText('Next')
    await button.waitFor().catch(()=>{})
    await pause(400)
    await line.send('Target.getTargets').then(x=>{tabs=x.targetInfos.filter(y=>y.type==='page').length},()=>{})
    await pause(800)
    await button.click({timeout:5000}).catch(()=>{})
  }).catch(error=>{
    // The harness counts the opening's own records as saved when the stop ends the opening itself.
    if(!/nothing else is saved/.test(error.message)) throw error
    return ['STOPPED INTERNAL']
  })
  await pause(600)
  const x={lines,tabs,out:s.arrivals.filter(y=>y.startsWith('past ')).length}
  t.diagnostic(JSON.stringify(x))
  return x
}
const limit={timeout:60000},never="'data:text/html,hi','_blank'"

test('S1 a pop-up whose page never comes trips the stop',limit,async t=>{
  const {lines,tabs}=await look(t,{script:'window.open('+never+",'noopener')"})
  assert.deepEqual(lines,['FAILED UNROUTED'],'the sign-in ended DONE with '+tabs+' tabs in the window')
})
test('S1 the sign-in page uses such a pop-up to leave a message, the window’s own lock taken away: it stays in, or the stop trips',limit,async t=>{
  const {lines,out}=await look(t,{sealed:false,script:'const w=window.open('+never+");w.addEventListener('pagehide',()=>"+
    "w.navigator.sendBeacon('https://past.invalid/left','x'));setTimeout(()=>w.close(),700)"})
  assert.ok(!out||lines[0]==='FAILED UNROUTED','it reached a server, and the run ended '+lines)
})
test('S1 control: the same pop-up with an empty page trips the stop',limit,async t=>{
  assert.deepEqual((await look(t,{script:"window.open('about:blank','_blank','noopener')"})).lines,['FAILED UNROUTED'])
})
test('S2 a second tab opened while the window comes up never ends in DONE',limit,async t=>{
  const {lines,tabs}=await look(t,{early:context=>context.newPage()})
  assert.notDeepEqual(lines,['DONE'],'the sign-in ended DONE with '+tabs+' tabs in the window')
})
for(const which of ['full','small'])
test('S1 and S2 control: the one tab alone signs in: the '+which+' browser',limit,async t=>{
  assert.deepEqual(await look(t,{which}),{lines:['DONE'],tabs:1,out:0})
})
