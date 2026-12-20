// Proofs for the blind read of fix round 2 (seat astra1, chat 436). Made-up values only.
// Local Chromium and the existing made-up maker and database servers only.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {id,url} from './fixtures.mjs'
import {mark} from './limits-live-standin.mjs'
import {structure} from './limits-guard.mjs'

// A private copy of the fixture, independent of the order the directory loads its tests.
const file='./fable-fixread-408.test.mjs?astra1-fix2'
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==new URL(file,import.meta.url).href) return result
  return {...result,source:String(result.source).replace("import test from 'node:test'",'const test=()=>{}')+
    '\nexport {chain}'}
}})
const fixture=import(file).finally(()=>hook.deregister())
const signedIn=arrivals=>arrivals.filter(([,method,address])=>method==='POST'&&address===url+'/').map(([a])=>a)

async function start(t) {
  const {chain}=await fixture
  const options={}
  const s=await chain(t,false,options)
  await s.run('signin')
  await s.run('first-look')
  await s.run('signin-data')
  const users=s.w.replies.more.value
  s.w.replies.more.value=[]
  await s.run('before-record')
  s.w.replies.more.value=users
  for(const a of ['B','C']) {await s.run('signin',a);await s.run('signin-data',a)}
  return {...s,store:s.w.store,options}
}

// From here on the database answers only this letter as part of another organisation.
function foreign(s,letter) {
  const base=s.w.replies.WhoAmI
  Object.defineProperty(s.w.replies,'WhoAmI',{configurable:true,
    get:()=>s.arrivals.at(-1)?.[0]===letter?{...base,OrganizationId:id(99)}:base})
}

// R5 and R8 assert that B's or C's stamp comes back, but nothing in them needs the member's own
// database account check to have passed first: with the member's session() removed from the
// assisted sign-in, all of R1-R9 still pass. Here the member's database answers for another
// organisation, so the assisted retry must stop and must not put the member's stamp back.
for(const [op,letter] of [['observe','B'],['bind','C']]) {
  test('astra1-fix2 1 '+op+' --signin earns no '+letter+' stamp when '+letter+"'s database account is wrong",async t=>{
    const s=await start(t)
    if(op==='bind') {
      await assert.rejects(s.run('bind'),{code:'NOT_APPROVED'})
      const [proposal]=s.store.entries('pending').filter(row=>row.kind==='bindings')
      const approval=mark(proposal)
      s.store.put('given:'+approval.digest,approval)
    }
    const original=s.store.get('signins')
    const {maker}=original[letter]
    s.store.put('signins',{...original,[letter]:{maker}})
    foreign(s,letter)
    s.arrivals.length=0
    s.options.interactive=true
    await assert.rejects(op==='bind'?s.run('bind'):s.run(op,letter),{code:'BINDING_MISMATCH'})
    assert.deepEqual(signedIn(s.arrivals),[letter],'control: the assisted sign-in itself ran')
    assert.deepEqual(s.store.get('signins'),{...original,[letter]:{maker}},
      'the stamp of '+letter+' came back although its database account check failed')
    assert.equal(s.store.get('pins'),undefined)
  })
}

// The fix's new sessionLook rule refuses helper(page) but not the same call spelled indirectly.
const live='limits-guard-live.mjs'
for(const planted of ['await (0,helper)(page)','await new helper(page)','await helper`page`',
  'await (0,submit)(page,null,false,{})']) test('astra1-fix2 2 sessionLook refuses '+planted,()=>{
  const source=readFileSync(new URL(live,import.meta.url),'utf8')
  const start=source.indexOf('async function sessionLook(')
  assert.ok(start>=0)
  const at=source.indexOf('\n',start)
  const line=source.slice(0,at).split('\n').length+1
  assert.ok(structure(live,source.slice(0,at)+'\n    await helper(page)'+source.slice(at),null).includes(line),
    'control: the direct call is refused')
  assert.ok(structure(live,source.slice(0,at)+'\n    '+planted+source.slice(at)).includes(line),planted+' passes')
})
