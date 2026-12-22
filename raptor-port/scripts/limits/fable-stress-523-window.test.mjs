// A reader's count (chat 523): how often a sign-in try he replaces ends the run, by how fast he presses.
// Real Chromium, the real guard (this folder's copy only prints why it tripped). Stand-ins only, all names made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const file=new URL('./limits-first-look-window.test.mjs?fablestress',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==file.href) return result
  let source=String(result.source)
  const from="import test,{after} from 'node:test'"
  assert.equal(source.split(from).length,2,'once')
  source=source.replace(from,()=>"import {after} from 'node:test'\nconst test=()=>{}")
  return {...result,source:source+'\nexport {setup,loaded,until,noise,post,auto,relay,exchange,reads,who}'}
}})
const {setup,loaded,noise,post,auto,relay}=await import(file.href).finally(()=>hook.deregister())
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const rounds=Number(process.env.FABLE_ROUNDS??8)

for(const spacing of [60,10,0])
test('S three presses '+spacing+' ms apart: the two tries he left never end the run',{timeout:170000},async t=>{
  const seen={}
  for(let n=0;n<rounds;n++) {
    const held=[]
    const s=await setup(t,{byHand:true,async at(x) {
      if(x.label==='signin POST /login') {
        // Only the last press is answered at once. The two before it answer late, or not at all.
        if(new URL(x.address).searchParams.get('n')==='3') return false
        held.push(held.length?()=>x.req.socket.destroy():()=>x.go('/again'))
      } else if(x.label==='relay POST /') {
        for(const late of held) late()
        await pause(300)
        return false
      } else return false
      return true
    }})
    s.io.proveLimit=15000
    const lines=await s.run(async()=>{
      await loaded(s)
      await s.page.evaluate(ms=>{
        const form=document.forms[0],go=n=>{form.action='/login?n='+n;form.submit()}
        go(1)
        setTimeout(()=>go(2),ms)
        setTimeout(()=>go(3),2*ms)
      },spacing)
    })
    const key=lines.join(' + ')+' ('+s.arrivals.filter(x=>x==='signin POST /login').length+' reached the server)'
    seen[key]=(seen[key]??0)+1
  }
  console.log('S '+spacing+' ms: '+JSON.stringify(seen))
  assert.deepEqual(Object.keys(seen).filter(x=>!x.startsWith('DONE ')),[])
})
