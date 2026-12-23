// The first look's fourth design (D4383), in a real Chromium behind the real stop, the window opened by openProfile
// itself. Every server is a stand-in on this machine. All names and addresses are made up.
// In a first look the window holds one tab with one frame. A frame, of any sort, and a pop-up trip the stop as they
// appear. A page that asks whether fetchLater is there is told no, and signs in.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright'
import {url} from './fixtures.mjs'
import {privateStore} from './limits-local.mjs'

const windowFile=new URL('./limits-first-look-fix-window.test.mjs?kinds',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==windowFile.href) return result
  const from="import test from 'node:test'",source=String(result.source)
  assert.equal(source.split(from).length,2,'once')
  return {...result,source:source.replace(from,()=>'const test=()=>{}')+'\nexport {lined,post,relay,pause}'}
}})
const {lined,post,relay,pause}=await import(windowFile.href).finally(()=>hook.deregister())
const limit={timeout:60000}
const noteCode=s=>s.store.entries('looks').at(-1)?.at(0)?.code
// One first look whose sign-in page holds `body` beside its form, which the page posts by itself after a moment.
async function look(t,body,{which='full',sealed=true,limitMs,when='true'}={}) {
  const s=await lined(t,{which,sealed,at(x) {
    if(x.label==='signin GET /authorize') x.html(post(relay+'/','Next')+body+'<script>setTimeout(()=>{if('+when+') document.forms[0].submit()},500)</script>')
    else if(x.label.startsWith('past ')) x.html('')
    else return false
    return true
  }})
  if(limitMs) s.io.proveLimit=limitMs
  const lines=await s.go()
  await pause(600)
  return {lines,note:noteCode(s),out:s.arrivals.filter(x=>x.startsWith('past ')).length,sent:s.said.includes('SENT')}
}
const inner="<script>new Image().src='https://past.invalid/seen'</script>"
const frames={
  'a plain frame':'<iframe></iframe>',
  'a frame with a page of its own text':'<iframe srcdoc="'+inner.replaceAll('"','&quot;')+'"></iframe>',
  'a sandboxed frame':'<iframe sandbox="allow-scripts" srcdoc="'+inner.replaceAll('"','&quot;')+'"></iframe>',
  'a frame that the page makes and drops at once':'<script>const f=document.createElement("iframe");document.body.append(f);f.remove()</script>',
  'a frame asked from a server':'<iframe src="https://past.invalid/frame"></iframe>',
  'a pop-up':'<script>window.open("about:blank")</script>'}
for(const which of ['small','full']) for(const [name,body] of Object.entries(frames))
test('KW1 '+name+' in the sign-in page trips the stop, and nothing reaches a server: the '+which+' browser',limit,async t=>{
  const x=await look(t,body,{which})
  assert.deepEqual([x.lines,x.note,x.out],[['FAILED UNROUTED'],'UNROUTED',0])
})
test('KW1 the same with the window’s own lock taken away: a sandboxed frame never ends in DONE',limit,async t=>{
  const x=await look(t,frames['a sandboxed frame'],{sealed:false})
  assert.deepEqual([x.lines,x.note],[['FAILED UNROUTED'],'UNROUTED'])
})
for(const which of ['small','full'])
test('KW1 control: the same page with no frame and no pop-up signs in: the '+which+' browser',limit,async t=>{
  const x=await look(t,'<p>Nothing beside the form</p>',{which})
  assert.deepEqual([x.lines,x.note,x.out,x.sent],[['DONE'],'OK',0,false])
})
// A page that asks by name. With the name left in the page and no value, its call threw and the form was never posted.
for(const which of ['small','full'])
test('KW2 a page that asks whether fetchLater is in the window, and would use it, signs in and leaves nothing: the '+which+' browser',limit,async t=>{
  // The page's own script goes on to post the form only if its question and its call did not stop it.
  const ask='<script>if("fetchLater" in window) fetchLater("https://past.invalid/later",{activateAfter:0});window.asked=true</script>'
  const x=await look(t,ask,{which,limitMs:8000,when:'window.asked'})
  assert.deepEqual([x.lines,x.note,x.out],[['DONE'],'OK',0])
})
// The page's own clock. A request that the stop has sent itself and still holds, given up by the page before the answer
// is in: by a time limit of the page's own, or by its own cancel. Nothing was sent by the browser, and the sign-in goes on.
const slow={'a request with a time limit of its own':'const x=new XMLHttpRequest();x.open("GET","/slow");x.timeout=300;x.send()',
  'a request that the page cancels':'const c=new AbortController();fetch("/slow",{signal:c.signal}).catch(()=>{});setTimeout(()=>c.abort(),300)',
  'a request that the page lets a clock cancel':'fetch("/slow",{signal:AbortSignal.timeout(300)}).catch(()=>{})'}
for(const which of ['small','full']) for(const [name,script] of Object.entries(slow))
test('KW4 '+name+', given up by the page while the stop still holds it, does not spoil a good sign-in: the '+which+' browser',limit,async t=>{
  const s=await lined(t,{which,async at(x) {
    if(x.label==='signin GET /authorize') x.html(post(relay+'/','Next')+'<script>'+script+';setTimeout(()=>document.forms[0].submit(),1200)</script>')
    else if(x.label==='signin GET /slow') {
      await pause(900)
      x.html('late')
    } else return false
    return true
  }})
  const lines=await s.go()
  assert.deepEqual([lines,noteCode(s),s.arrivals.includes('signin GET /slow')],[['DONE'],'OK',true])
})
// D4385. A further tab opened between the end of the step and the stop's own tab for the reads: one whose first page never
// comes, which only the stop's line is told of, and one with an empty page. The reads' tab is then one too many. The browser
// library never ends the opening of a tab whose window closes under it, so the run must still end by itself, line and note.
for(const which of ['small','full']) for(const [name,address] of [['a tab whose page never comes','data:text/html,hi'],['a tab with an empty page','about:blank']])
test('KW5 '+name+', opened just before the stop opens the reads’ tab, trips the stop, and the run ends: the '+which+' browser',limit,async t=>{
  const s=await lined(t,{which})
  let opened=0
  const lines=await s.go(()=>{
    const {newPage}=s.context
    s.context.newPage=async function() {
      // The step ends on the last answer. The tab shows the stop's own empty page a moment later.
      await s.page.waitForURL(url+'/')
      await s.page.evaluate(address=>{window.open(address,'_blank','noopener')},address)
      opened++
      return newPage.call(this)
    }
  })
  assert.equal(opened,1,'control: it was opened there')
  // The tab with a page trips as the library speaks of it, and the opening that is cut short then has a second line of its own.
  assert.deepEqual([address==='about:blank'?lines.slice(0,1):lines,noteCode(s)],[['FAILED UNROUTED'],'UNROUTED'],lines.join())
})
// The folder's record and the browser's start are under one lock (D4383). The real lock, a real browser: while the
// window opens the lock is held, and once it has opened the lock is free again for the run's own later use.
test('KW3 a real browser started under the store’s real lock leaves the lock free once it has opened',limit,async t=>{
  const root=mkdtempSync(join(tmpdir(),'limits-scratch-'))
  mkdirSync(join(root,'private','approvals'),{recursive:true})
  writeFileSync(join(root,'private','approvals','console.json'),'{}')
  const store=privateStore(join(root,'private'))
  let window
  t.after(async()=>{
    await window?.close().catch(()=>{})
    rmSync(root,{recursive:true,force:true,maxRetries:5})
  })
  let during
  window=await store.lock(async()=>{
    const opening=chromium.launchPersistentContext(join(root,'profile'),{headless:true,channel:'chromium'})
    during=await store.lock(()=>'free').catch(e=>e.code)
    return opening
  })
  assert.equal(during,'LOCKED','control: held while the browser starts')
  assert.equal(await store.lock(()=>'free').catch(e=>e.code),'free','free once the window has opened, the browser still running')
  assert.equal(window.pages().length,1)
})
