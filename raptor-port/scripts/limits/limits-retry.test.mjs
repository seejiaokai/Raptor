// Local Chromium and the existing made-up maker and database servers only.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {approve,pair,url} from './fixtures.mjs'
import {fixtures,mark} from './limits-live-standin.mjs'

// Keep this copy independent of the order in which the directory loads its tests.
const file='./fable-fixread-408.test.mjs?retry'
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==new URL(file,import.meta.url).href) return result
  return {...result,source:String(result.source).replace("import test from 'node:test'",'const test=()=>{}')+
    '\nexport {chain,revise,fullFields}'}
}})
const fixture=import(file).finally(()=>hook.deregister())
const signedIn=arrivals=>arrivals.filter(([,method,address])=>method==='POST'&&address===url+'/').map(([a])=>a)
const identities=(arrivals,letter)=>arrivals.filter(([a,,address])=>a===letter&&address===fixtures.WhoAmI.url).length

async function start(t) {
  const {chain}=await fixture
  const options={}
  const s=await chain(t,false,options)
  await s.run('signin')
  await s.run('first-look')
  await s.run('signin-data')
  const more=s.w.replies.more
  const users=more.value
  more.value=[]
  return {...s,store:s.w.store,options,async before(){
    await s.run('before-record')
    more.value=users
  }}
}

// Keep the original stamps for comparison, including every other profile.
function retire(store,letter) {
  const original=store.get('signins')
  assert.ok(original[letter].data)
  store.put('signins',{...original,[letter]:{maker:original[letter].maker}})
  return original
}

async function expire(s) {
  const {maker,data}=s.store.get('signins').A
  assert.ok(data)
  s.options.expired='WhoAmI'
  await assert.rejects(s.run('before-record'),{code:'DATA_SIGNIN_NEEDED'})
  assert.deepEqual(s.store.get('signins').A,{maker})
  return {maker,data}
}

function clear(s) {
  s.arrivals.length=0
  s.opened.length=0
  s.options.waited=false
}
async function stopped(s,code) {
  clear(s)
  await assert.rejects(s.run('before-record'),{code})
  assert.deepEqual([s.arrivals,s.opened,s.options.waited],[[],[],false])
}

test('fix2 R1 ordinary retry still stops before opening a window',async t=>{
  const s=await start(t)
  const {maker}=await expire(s)
  s.options.expired=null
  await stopped(s,'SIGNIN_NEEDED')
  assert.deepEqual(s.store.get('signins').A,{maker})
})

test('fix2 R2 the wrong account earns no stamp even after assisted sign-in',async t=>{
  const s=await start(t)
  const {maker}=await expire(s)
  clear(s)
  Object.assign(s.options,{interactive:true,renew:true,swap:true,probes:[]})
  await assert.rejects(s.run('before-record'),{code:'BINDING_MISMATCH'})
  assert.deepEqual(signedIn(s.arrivals),['A'])
  assert.ok(identities(s.arrivals,'A')>0)
  assert.deepEqual(s.store.get('signins').A,{maker})
  Object.assign(s.options,{interactive:false,renew:false,wrong:false,swap:false})
  await stopped(s,'SIGNIN_NEEDED')
})

test('fix2 R3 retry after a completed renewal and a second expiry',async t=>{
  const s=await start(t)
  clear(s)
  Object.assign(s.options,{interactive:true,renew:true,repeat:true,probes:[]})
  const original=await expire(s)
  assert.deepEqual(signedIn(s.arrivals),['A'])
  clear(s)
  s.options.repeat=false
  await s.run('before-record')
  assert.deepEqual(signedIn(s.arrivals),['A'])
  assert.ok(identities(s.arrivals,'A')>0)
  assert.deepEqual(s.store.get('signins').A,original)
})

test('fix2 R4 no assisted prompt without both maker sign-in and address confirmation',async t=>{
  const s=await start(t)
  s.options.interactive=true
  retire(s.store,'A')
  const address=s.store.get('lookAddress')
  s.store.put('lookAddress',null)
  await stopped(s,'DEST_NOT_CONFIRMED')
  s.store.put('lookAddress',address)
  s.store.put('signins',{})
  await stopped(s,'SIGNIN_NEEDED')
  assert.deepEqual(s.store.get('signins'),{})
})

async function signMember(s,letter) {
  await s.run('signin',letter)
  await s.run('signin-data',letter)
}
for(const [id,letter,windows] of [['R5','B',['A','B']],['R7','A',['A']]]) {
  test('fix2 '+id+' observe '+letter+' --signin uses one window per profile',async t=>{
    const s=await start(t)
    await s.before()
    if(letter==='B') await signMember(s,letter)
    const original=retire(s.store,letter)
    clear(s)
    await assert.rejects(s.run('observe',letter),{code:'SIGNIN_NEEDED'})
    assert.deepEqual(signedIn(s.arrivals),[])
    clear(s)
    s.options.interactive=true
    const result=await s.run('observe',letter)
    assert.equal(result.difference,'unchanged')
    assert.deepEqual(s.opened,windows)
    assert.deepEqual(signedIn(s.arrivals),[letter])
    assert.deepEqual(s.store.get('signins'),original)
  })
}

test('fix2 R6 a first look after binding stops without opening or writing',async t=>{
  const s=await start(t)
  await approve(s.w)
  const address=s.store.get('lookAddress')
  assert.ok(address)
  clear(s)
  s.keys.length=0
  await assert.rejects(s.run('first-look'),{code:'NO_BINDING'})
  assert.deepEqual([s.arrivals,s.opened,s.keys,s.store.get('lookAddress')],[[],[],[],address])
})

// Use the proposal from the unassisted run so the retry must still satisfy
// the normal approval and recheck of all three identities.
for(const letter of ['B','C']) test('fix2 R8 bind --signin restores only '+letter,async t=>{
  const s=await start(t)
  await s.before()
  for(const a of ['B','C']) await signMember(s,a)
  await assert.rejects(s.run('bind'),{code:'NOT_APPROVED'})
  const [proposal]=s.store.entries('pending').filter(row=>row.kind==='bindings')
  const approval=mark(proposal)
  s.store.put('given:'+approval.digest,approval)
  const original=retire(s.store,letter)
  clear(s)
  s.options.interactive=true
  await s.run('bind')
  assert.deepEqual(s.opened,['A','B','C'])
  assert.deepEqual(signedIn(s.arrivals),[letter])
  assert.ok(s.options.waited)
  assert.deepEqual(s.store.get('signins'),original)
  const pins=s.store.get('pins')
  assert.deepEqual(pins,proposal.value)
  for(const a of ['A','B','C']) {
    assert.ok(identities(s.arrivals,a)>0)
    assert.equal(pins.accounts[a].user,pair(a).user)
  }
})

test('fix2 R9 bound retry checks the maker before restoring the data stamp',async t=>{
  const s=await start(t)
  await s.before()
  await approve(s.w)
  const {revise,fullFields}=await fixture
  revise(s.w,'hosts',list=>list.fields=fullFields)
  const pins=s.store.get('pins')
  const original=retire(s.store,'A')
  clear(s)
  s.options.interactive=true
  // Session and the bound maker check each ask the server before the
  // stamp is saved. Later reads from observe cannot satisfy this check.
  const atWrite=[]
  const put=s.store.put
  s.store.put=(key,value)=>{
    if(key==='signins'&&value.A.data) atWrite.push(identities(s.arrivals,'A'))
    put(key,value)
  }
  const result=await s.run('observe','A')
  assert.equal(result.difference,'unchanged')
  assert.deepEqual(s.opened,['A'])
  assert.deepEqual(signedIn(s.arrivals),['A'])
  assert.deepEqual(atWrite,[2])
  assert.deepEqual(s.store.get('signins'),original)
  assert.deepEqual(s.store.get('pins'),pins)
})
