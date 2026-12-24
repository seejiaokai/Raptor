// The looks (D4522) in a real Chromium, behind the real guard, each typed as a whole command. Every server is a stand-in on
// this machine, borrowed from the first look's window tests, and what arrived at each is the proof. All names, addresses
// and ids are made up.
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'
import {mail,pair} from './fixtures.mjs'
import {userRows} from './limits-live-standin.mjs'
import {guard,mayLook,profileOptions} from './limits-guard.mjs'
import {keepProfile} from './limits-guard-live.mjs'
import {firstSettings,withLater} from './limits-lib.mjs'
import {code,moment,pinOf,setMark,today,typed} from './limits-looks.test.mjs'
import {saved} from './limits-looks-run.test.mjs'

// The stand-in servers and what a good first look asks of them. The file's own tests and browser do not run here.
const file=new URL('./limits-first-look-window.test.mjs?looks',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==file.href) return result
  let source=String(result.source)
  for(const [from,to] of [["import test,{after} from 'node:test'",'const test=()=>{},after=()=>{}'],
    ["const browser=await chromium.launch({",'const browser=await (async()=>({}))({'],
    ['const s={w,io,arrivals,keys,store:w.store}','const s={w,io,arrivals,keys,store:w.store,transport}']]) {
    assert.equal(source.split(from).length,2,'once: '+from)
    source=source.replace(from,()=>to)
  }
  return {...result,source:source+'\nexport {setup,exchange,reads}'}
}})
const {setup,exchange,reads}=await import(file.href).finally(()=>hook.deregister())
const browser=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
after(()=>browser.close())

const limit={timeout:60000}
async function ready(t,change=()=>{},options={}) {
  const real=Date.now,shift=today-real()
  t.mock.method(Date,'now',()=>real()+shift)
  const s=await setup(t,options),{w}=s
  w.store.put('base',pinOf(w.privateValues))
  setMark(w)
  change(w)
  s.keys.length=0
  // One typed command. Its window is a real one, made as the first look's window tests make theirs.
  s.type=async (...words)=>{
    s.opened=[]
    s.told=[]
    s.arrivals.length=0
    s.keys.length=0
    const x=await typed(words,w,{more:{withLater,tellOwner:(...a)=>{s.told.push(a)},fixture:()=>({mayLook,async openProfile(source,letter) {
      s.opened.push(letter)
      const g=guard(source,letter),context=await browser.newContext({...profileOptions(),proxy:await s.transport.proxy(letter),ignoreHTTPSErrors:true})
      t.after(()=>context.close())
      const page=await context.newPage()
      page.setDefaultTimeout(5000)
      await g.attach(context)
      s.context=context
      return keepProfile(source,letter,context,g)
    }})}})
    assert.deepEqual(browser.contexts(),[],'the window is closed')
    assert.equal(w.store.get('lookAddress'),null,'nothing of an earlier pass survives')
    for(const stray of s.arrivals) assert.doesNotMatch(stray,/^(?:maker|telemetry|elsewhere|login|api) /,'it left the browser')
    w.privateValues.PA_ADMIN_SIGNIN=mail('another')
    assert.equal(code(()=>firstSettings(w)),'BASE_CHANGED','the base values are let go')
    w.privateValues.PA_ADMIN_SIGNIN=mail('one')
    return x
  }
  s.last=()=>w.store.entries('looks').at(-1).at(-1)
  return s
}
const good='A enabled B enabled C enabled email file'
test('W1 bind with a binding on file: one window, the exchange, three questions, compared, nothing saved but the note',limit,async t=>{
  const s=await ready(t,w=>w.store.put('pins',saved(w.privateValues))),binding=s.w.store.get('pins')
  const x=await s.type('bind')
  assert.deepEqual([x.lines,x.exit,s.opened,s.told.map(([a,look])=>[a,look.word])],[['DONE OK A 0 results/'],0,['A'],[['A','bind']]])
  assert.deepEqual(s.arrivals,[...exchange,...reads])
  assert.deepEqual([s.last().code,s.last().detail,s.last().letter],['OK',good+' compared','A'])
  assert.deepEqual([s.w.store.get('pins'),[...new Set(s.keys)].sort()],[binding,['lookAddress','looks']])
})
test('W2 the first bind: before the third account is there it stops at C; with it, it saves the binding once the window is closed',limit,async t=>{
  const s=await ready(t,w=>{w.replies.more.value=[]}),{put}=s.w.store
  let open
  s.w.store.put=(key,value)=>{
    if(key==='pins') open=browser.contexts().length
    put(key,value)
  }
  const before=await s.type('bind')
  assert.deepEqual([before.lines,s.last().detail,s.w.store.get('pins')],[['STOPPED ACCOUNT C 0 results/'],'A enabled B enabled C absent',undefined])
  assert.deepEqual(s.arrivals,[...exchange,...reads])
  s.w.replies.more.value=userRows.slice(2)
  const x=await s.type('bind')
  // The stand-in database knows him from the first sign-in and does not send him to the sign-in page again.
  assert.deepEqual([x.lines,s.opened,s.arrivals,open],[['DONE OK A 0 results/'],['A'],[exchange[0],...reads],0])
  assert.deepEqual({...s.w.store.get('pins'),saved:0},{...saved(s.w.privateValues),saved:0})
  assert.ok(s.w.store.get('pins').saved>moment(today))
  assert.equal((await s.type('bind')).lines[0],'DONE OK A 0 results/')
  assert.equal(s.last().detail,good+' compared')
})
for(const letter of ['B','C'])
test('W4 signin '+letter+': one window of its own, the exchange, then exactly one question; another user in it is told by that letter',limit,async t=>{
  const s=await ready(t,w=>{
    w.store.put('pins',saved(w.privateValues))
    w.replies.WhoAmI.UserId=pair(letter).user
  }),binding=s.w.store.get('pins')
  const x=await s.type('signin',letter)
  assert.deepEqual([x.lines,x.exit,s.opened,s.told.map(([a,look])=>[a,look.word])],[['DONE OK '+letter+' 0 results/'],0,[letter],[[letter,'signin']]])
  assert.deepEqual(s.arrivals,[...exchange,reads[0]])
  assert.deepEqual([s.last().letter,s.last().code,s.last().saved],[letter,'OK',binding.saved])
  s.w.replies.WhoAmI.UserId=pair('A').user
  const y=await s.type('signin',letter)
  assert.deepEqual([y.lines,s.last().detail,s.last().letter],[['STOPPED ACCOUNT '+letter+' 0 results/'],'other',letter])
  assert.deepEqual([s.arrivals,s.w.store.get('pins')],[[exchange[0],reads[0]],binding])
})
test('W3 his mark taken back while the last answer is on its way: stopped, nothing saved',limit,async t=>{
  let w
  const s=await ready(t,x=>{w=x},{at({address}) {
    if(address.endsWith('=more')) {
      const {looks:_,...lists}=w.store.get('lists')
      w.store.put('lists',lists)
    }
    return false
  }})
  const x=await s.type('bind')
  assert.deepEqual([x.lines,s.w.store.get('pins')],[['STOPPED FIRST_LOOK_CHANGED A 0 results/'],undefined])
})
