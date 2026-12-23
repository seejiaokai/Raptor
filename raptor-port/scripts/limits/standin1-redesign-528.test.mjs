// A reader's proof, chat 528. No browser. All names, addresses and ids are made up.
// His approvals change while one page request is being judged. The run stops, but it must stop for that reason.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {mark} from './limits-live-standin.mjs'

const file=new URL('./limits-first-look-fix.test.mjs?standin1',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const r=next(u,c)
  if(u!==file.href) return r
  return {...r,source:String(r.source).replace("import test,{describe} from 'node:test'",
    'const test=()=>{},describe=()=>{}')+'\nexport {upTo,next,login}'}
}})
const {upTo,next,login}=await import(file.href).finally(()=>hook.deregister())

// Another list, with its new mark, written just before the nth reading of his approvals.
async function changedAt(n) {
  const r=await upTo('signin'),{store}=r.w,{get}=store
  let reads=0,fired=false
  store.get=key=>{
    if(!fired&&['lists','firstLook'].includes(key)&&++reads===n) {
      fired=true
      const list=get('firstLook')
      list.hosts.push({origin:'https://more.invalid',kind:'signin'})
      store.put('firstLook',list)
      store.put('lists',{...get('lists'),firstLook:mark(list)})
    }
    return get(key)
  }
  await r.code(()=>r.policy.check(next.signin(r),'prove'))
  return fired&&r.code(()=>r.policy.stopped())
}
test('another list approved at any reading inside one check of a page request ends FIRST_LOOK_CHANGED, never HOST',{todo:'accepted fault 11'},async()=>{
  const ends=[]
  for(let n=1,end;(end=await changedAt(n));n++) ends.push(end)
  assert.ok(ends.length>9,'control: the check reads his approvals many times')
  assert.deepEqual([...new Set(ends)],['FIRST_LOOK_CHANGED'],ends.join(' '))
})
test('control: approved before the check it is FIRST_LOOK_CHANGED, and a page on no list, with nothing changed, is still HOST',async()=>{
  assert.equal(await changedAt(1),'FIRST_LOOK_CHANGED')
  const r=await upTo('signin')
  await r.code(()=>r.policy.check(r.req('https://elsewhere.invalid/'),'prove'))
  assert.equal(await r.code(()=>r.policy.stopped()),'HOST')
  assert.ok(login)
})
