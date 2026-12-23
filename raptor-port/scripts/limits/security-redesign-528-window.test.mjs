// The security read of the first look's redesign (chat 528), in a real Chromium behind the real stop. All made up.
// D4380: a request the stop never checked that went out still sets off the alarm. The window's own rules are taken
// away, as in W16: with them nothing can be sent at all.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

// Borrow the window file's helpers. Its tests do not run here.
const file=new URL('./limits-first-look-fix-window.test.mjs?security',import.meta.url),from="import test from 'node:test'"
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==file.href) return result
  const source=String(result.source)
  assert.equal(source.split(from).length,2)
  return {...result,source:source.replace(from,()=>'const test=()=>{}')+'\nexport {lined,post,auto,url,busy}'}
}})
const {lined,post,auto,url,busy}=await import(file.href).finally(()=>hook.deregister())

const body='{method:"POST",body:"typed=made-up"'
for(const which of ['small','full']) for(const [label,ask,control] of [
  ['one asked for with fetchLater','fetchLater("/later",'+body+',activateAfter:0})',false],
  ['control: one asked for with fetch','fetch("/later",'+body+'}).catch(()=>{})',true]])
test('a request of the sign-in page comes to the stop, or is never sent, or trips it: '+label+', the '+which+' browser',{timeout:60000},async t=>{
  let asked=false
  const s=await lined(t,{which,sealed:false,at(x) {
    if(x.label==='signin GET /authorize') {
      s.context.on('request',r=>{asked||=r.url().endsWith('/later')})
      x.html(post('/login','Next')+'<script>try {'+ask+'} catch {}setTimeout(()=>document.forms[0].submit(),700)</script>')
    } else if(x.label==='signin POST /later') x.html('')
    else return false
    return true
  }})
  const lines=await s.go(),received=s.arrivals.includes('signin POST /later')
  if(control) assert.deepEqual([asked,received,lines],[true,true,['DONE']])
  assert.ok(asked||!received||lines[0]==='FAILED UNROUTED','the server received it, the stop was never asked, and the run ended '+lines.join())
})
for(const sealed of [false,true])
test((sealed?'control: in the first look’s own window ':'')+'the files a busy page asks for as it is left are never sent, or trip the stop',{timeout:60000},async t=>{
  for(let n=0;n<3;n++) {
    const s=await lined(t,{which:'small',sealed,at(x) {
      if(x.label==='relay POST /') x.html(post(url+'/')+busy+auto)
      else if(/^telemetry /.test(x.label)) x.html('')
      else return false
      return true
    }})
    // The borrowed run itself refuses a stray arrival. It is counted here instead.
    await s.go().catch(error=>{if(!/it left the browser/.test(error.message)) throw error})
    const left=s.arrivals.filter(x=>/^telemetry /.test(x)).length
    assert.ok(!left||s.profiles.get('A').failed()==='UNROUTED',left+' files reached a server past the stop, and it heard none')
    await s.context.close()
  }
})
