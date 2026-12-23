// A reader's proof, chat 528, in a real Chromium behind the real stop. 127.0.0.1 only. All names are made up.
// A page can send a small message of its own as it is left. Does the stop hold it, and if it goes out, is it heard?
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'

const file=new URL('./limits-first-look-fix-window.test.mjs?standin1',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==file.href) return r
  const from="import test from 'node:test'",source=String(r.source)
  assert.equal(source.split(from).length,2,'once')
  return {...r,source:source.replace(from,'const test=()=>{}')+'\nexport {lined,post,relay,pause}'}
}})
const {lined,post,relay,pause}=await import(file.href).finally(()=>hook.deregister())
const past='https://past.invalid'
const ways={beacon:'navigator.sendBeacon("'+past+'/left","x")',
  'kept fetch':'fetch("'+past+'/left",{method:"POST",body:"x",mode:"no-cors",keepalive:true}).catch(()=>{})'}
async function left(t,which,way,sealed) {
  // The made-up certificate is trusted for the whole browser. Otherwise a message sent as its page dies fails on it.
  const launch=chromium.launchPersistentContext.bind(chromium)
  const trusting=t.mock.method(chromium,'launchPersistentContext',(folder,options)=>
    launch(folder,{...options,args:[...options.args,'--ignore-certificate-errors']}))
  t.after(()=>trusting.mock.restore())
  const announced=[],s=await lined(t,{which,sealed,at(x) {
    if(x.label==='signin GET /authorize') x.html(post(relay+'/','Next')+'<script>addEventListener("pagehide",()=>{'+ways[way]+'})</script>')
    else if(x.label==='past POST /left') x.html('')
    else return false
    return true
  }})
  const lines=await s.go(async()=>{
    const button=s.page.getByText('Next')
    await button.waitFor()
    s.context.on('request',r=>{if(r.url().startsWith(past)) announced.push(r.url())})
    await button.click()
  })
  await pause(500)
  const seen={which,way,sealed,lines,wentOut:s.arrivals.filter(x=>x.startsWith('past ')).length,announced:announced.length,
    lineSaidSent:s.said.filter(x=>x==='SENT').length,refused:s.note().refused}
  console.log('LEFT '+JSON.stringify(seen))
  return seen
}
for(const which of ['small','full']) for(const way of Object.keys(ways)) {
  test('a '+way+' as the page is left, without the window’s own rules: held by the stop, or heard by it: '+which,{timeout:60000},async t=>{
    const s=await left(t,which,way,false)
    assert.ok(!s.wentOut||s.lines[0]==='FAILED UNROUTED','it went out, and the stop said '+s.lines)
  })
  test('control: the same '+way+' in the first look’s own window reaches nothing: '+which,{timeout:60000},async t=>{
    assert.equal((await left(t,which,way,true)).wentOut,0)
  })
}
