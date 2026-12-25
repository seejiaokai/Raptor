// Who waits for the window to close (D4526, H8 of the rehearsal). When the stop trips it begins the closing itself, and the
// real browser answers a second closing at once, while the first still runs. So the command waits for the one the stop
// began. Whole typed runs of a first look and of `bind`, behind the made-up browser of limits-first-look-list.test.mjs, whose
// closing answers here as the real one does. All names and ids are made up. The tables' runs, in a real browser:
// limits-tables-rehearsal-window.test.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {today,world} from './limits-looks.test.mjs'
import {typedRun} from './limits-first-look-list.test.mjs'

const trip=s=>void s.heard['Network.requestWillBeSentExtraInfo']({requestId:'1'}),nothing=()=>{}
const turns=async n=>{for(;n;n--) await new Promise(done=>setImmediate(done))}
// How the first closing goes. The second and any later one is answered at once, whatever the first does.
const ways={
  slow:async real=>{
    await turns(8)
    return real()
  },
  never:()=>new Promise(()=>{}),
  fails:async()=>{
    await turns(8)
    throw Error('close')
  },
}
// One typed run. `mid` trips the stop before its last look of the run; `late` as the command's own closing is under way.
async function run(word,way,{mid=false,late=false}={}) {
  const go=(fire,at,way)=>{
    const seen={closings:0}
    return typedRun(fire,at,s=>{
      let context
      Object.defineProperty(s,'context',{enumerable:true,get:()=>context,set(c) {
        context=c
        const real=c.close
        c.close=()=>{
          if(seen.closings++) return Promise.resolve()
          seen.ahead=s.ahead
          if(late) void Promise.resolve().then(()=>trip(s))
          return ways[way](real)
        }
      }})
    },{words:[word],day:today,world:()=>world(word==='bind'?{}:{looks:null,pin:false})}).then(x=>({...x,shut:x.s.shut,waited:x.s.ahead-seen.ahead,closings:seen.closings}))
  }
  if(!mid) return go(nothing,0,way)
  const {trace}=await go(nothing,0,'slow'),x=await go(trip,trace.lastIndexOf('stop',trace.indexOf('save looks')),way)
  assert.equal(x.fired.tripped,'UNROUTED','control')
  return x
}
const unrouted='FAILED UNROUTED A 0 results/',internal='FAILED INTERNAL A 0 results/',done='DONE OK A 0 results/'
for(const word of ['first-look','bind']) {
test('C1 '+word+': the stop trips and closes the window: the command ends only once it is closed, with the same one line and the same note',async()=>{
  const x=await run(word,'slow',{mid:true})
  assert.deepEqual([x.said,x.exit,x.note.code],[[unrouted],1,'UNROUTED'])
  assert.equal(x.shut,true,'closed before the command ended')
  assert.equal(x.closings,2,'control: the command asked too')
})
test('C2 '+word+': a closing of the stop’s that never ends is waited for half a minute, and then the run ends in the same words',{timeout:20000},async()=>{
  const x=await run(word,'never',{mid:true})
  assert.deepEqual([x.said,x.exit,x.note.code,x.shut],[[unrouted],1,'UNROUTED',false])
  assert.ok(x.waited>=30000&&x.waited<=45000,'waited '+x.waited)
})
test('C3 '+word+': a closing of the stop’s that fails is told, in the words a failed closing has',async()=>{
  const x=await run(word,'fails',{mid:true})
  assert.deepEqual([x.said,x.exit,x.note.code],[[unrouted,internal],1,'UNROUTED'])
})
test('C4 '+word+': a trip while the command’s own closing is under way: told as before, once that closing has ended',async()=>{
  const x=await run(word,'slow',{late:true})
  assert.deepEqual([x.said,x.exit,x.shut,x.note.code],[word==='bind'?[unrouted]:[done,unrouted],1,true,'OK'])
  assert.equal(x.waited,0,'the command waits for its own closing alone')
})
test('C5 '+word+': a good run closes once and waits for nothing beside it',async()=>{
  const x=await run(word,'slow')
  assert.deepEqual([x.said,x.exit,x.shut,x.closings,x.waited],[[done],0,true,1,0])
})
}
