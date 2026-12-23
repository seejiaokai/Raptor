import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
const file=new URL('./astra1-first-look-fix-523.test.mjs',import.meta.url)
const hook=registerHooks({load(u,c,next){
  if(u!==file.href)return next(u,c)
  let s=String(next(u,c).source).split("test('reason before close'")[0]
  s=s.replace('async function run(mode) {',`export async function run(at) {
    const mode='quick'
    let closed=false,sent=0,n=0,file,g,lost
    function renew(){
      const m=store.get('lists')
      m.relay.date='2026-12-22T02:00:00.000Z'
      store.put('lists',m)
    }`)
    .replace('liveIO,visit','liveIO,visit,liveReads')
    .replace('const {store,readPrivate}=prepare(sample())','const w=prepare(sample()),{store,readPrivate}=w')
    .replace('const lines=[]',`
      if(at==='relay'||at==='firstLook'){
        const m=store.get('lists')
        delete m[at].date
        store.put('lists',m)
      }
      const lines=[]`)
    .replace('const g=guard','if(at==="after")renew(); g=guard')
    .replace('on.request(req)',"file={...req,isNavigationRequest:()=>false,url:()=>url+'picture'}; on.request(req)")
    .replace('fetch:async()=>(', 'fetch:async()=> (++sent,')
    .replace('await g.attach(ctx)',`
      ctx.newCDPSession=async()=>{
        if(lost&&at==='offline')throw Error('connection lost')
        return {send:noop,on(k,f){if(k==='close')lost=f}}
      }
      await g.attach(ctx)`)
    .replace('pages:()=>[page]','pages:()=>closed?[]:[page]')
    .replace("if(root) assert.ok(held)","lines.push(sent)")
    .replace("return [store.entries","return [!!g,store.entries")
    .replace("throw new Refusal('ACCOUNT','A')",`
      await liveReads(w).proveDatabase()
      if(at==='early'||at==='late'){
        on.request(file)
        await route({request:()=>file,abort:noop,fetch:()=>{sent++}})
        if(at==='early')on.requestfinished(file)
        await g.readStates()
        if(at==='late')on.requestfinished(file)
      }
      if(at==='online'||at==='offline'){
        lost()
        await new Promise(r=>setImmediate(r))
      }
      d.readPrivate=()=>{if(++n===at)renew();return readPrivate()}
      if(typeof at==='boolean'){
        const put=store.put
        store.put=(k,v)=>{
          if(k.startsWith('looks:')){closed=at;throw Error('rename')}
          return put(k,v)
        }
      }`)
    .replace('liveIO:(d,p)=>Object.assign(liveIO(d,p),',`liveIO:(d,p)=>{
      const io=liveIO(d,p), profile=io.profileIO
      io.profileIO=(...a)=>{if(at==='before')renew();return profile(...a)}
      return Object.assign(io,`)
    .replace('}})})','}})}})')
  return {format:'module',source:s,shortCircuit:true}
}})
const {run}=await import(file.href).finally(()=>hook.deregister())
for(const at of ['after','before',3,4,false,true,'early','late','online','offline','relay','firstLook'])
test(String(at),{todo:{true:'accepted fault 7',firstLook:'accepted fault 8'}[at]},async()=>{
  const want=['relay','firstLook'].includes(at)
    ?[[],['STOPPED NOT_APPROVED',0]]
    :['online','offline'].includes(at)
    ?[['UNROUTED'],['FAILED UNROUTED',1]]
    :['early','late'].includes(at)
    ?[['REQUEST_UNCERTAIN'],['FAILED REQUEST_UNCERTAIN',1]]
    :typeof at==='boolean'
    ?[[],['STOPPED INTERNAL','FAILED INTERNAL',...(at?['STOPPED INTERRUPTED']:[]),1]]
    :[['FIRST_LOOK_CHANGED'],['STOPPED FIRST_LOOK_CHANGED',typeof at==='string'?0:1]]
  const [opened,...got]=await run(at)
  if(at==='before'&&!opened)want[0]=[]
  assert.deepEqual(got,want)
})
