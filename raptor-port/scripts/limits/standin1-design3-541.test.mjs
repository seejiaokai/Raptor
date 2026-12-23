// Seat standin1, the read of the first look's third design (chat 541). No browser and no network: the browser's launch
// is replaced. All names, addresses and ids are made up. Each numbered test fails on the code as read; its control passes.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {existsSync,mkdirSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright'
import {openProfile} from './limits-guard.mjs'
import {readPolicy} from './limits-guard-live.mjs'
import {abandonLocal} from './limits-live.mjs'
import {privateStore,profileFolders} from './limits-local.mjs'

// Borrow the build's own whole command as it is typed, and its made-up approvals. Since D4383 the list's own harness
// takes a changed world to start from and hands back the notes, so nothing of it is rewritten here any more.
const file=new URL('./limits-first-look-list.test.mjs',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const m=next(u,c)
  return u===file.href?{...m,source:String(m.source)+'\nexport {whole,world}'}:m
}})
const {whole,world}=await import(file.href).finally(()=>hook.deregister())
const notes=x=>x.notes
const other='fa000000-0000-4000-8000-0000000000ff'

// 1. `abandon-local`, typed in another console while a first look opens its window.
function opening(t) {
  const root=join(realpathSync.native(tmpdir()),'limits-scratch-'+randomBytes(5).toString('hex')),folder=join(root,'profiles','A')
  mkdirSync(join(root,'private','approvals'),{recursive:true})
  writeFileSync(join(root,'private','approvals','console.json'),'{}')
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const real=privateStore(join(root,'private')),disk=profileFolders(real,root),w=world(),{get,put}=w.store
  // The folder's own records and the lock are the real ones, on disk. The made-up approvals stay in memory.
  const kept=['madeHere','profileIds','console']
  Object.assign(w.store,{lock:real.lock,get:key=>(kept.includes(key)?real.get:get)(key),put:(key,value)=>(kept.includes(key)?real.put:put)(key,value)})
  delete w.standIn
  w.madeHere=()=>disk.madeHere('A',folder)
  w.policy=readPolicy(w,'A',{first:true,mode:'observe',prove:true})
  const typed=()=>abandonLocal({store:w.store,profilesLocal:disk}).then(x=>x.line,e=>'STOPPED '+e.code)
  return {folder,typed,open:()=>openProfile(w,'A','D:/raptor-work/398-db-limits/example/profile-A'),
    // What every later first look does with the folder before its window.
    again:()=>real.lock(()=>disk.madeHere('A',folder)).then(()=>'ok',e=>'STOPPED '+e.code)}
}
for(const [label,beside] of [['control: typed after it has ended',false],['1 typed while the window opens',true]])
test(label+', abandon-local leaves a folder that the next first look can use',async t=>{
  const s=opening(t)
  let said
  t.mock.method(chromium,'launchPersistentContext',async()=>{
    if(beside) said=await s.typed()
    // The browser makes its folder itself where there is none, as the real one did in my probe.
    mkdirSync(s.folder,{recursive:true})
    throw Error('stopped here')
  })
  await assert.rejects(s.open(),/stopped here/)
  if(!beside) said=await s.typed()
  const next=await s.again(),cleared=await s.typed()
  assert.deepEqual([next,cleared,existsSync(s.folder)],['ok','Local profiles removed. Nothing made yet.',false],'abandon-local had said: '+said)
})

// 2. His private file changed after the last question. The last check reads the file again, but does not compare five of its values.
for(const [label,key,value] of [['control: his test admin','PA_ADMIN_OBJECT_ID',other],['2 the hosting app','LT_HOSTING_APP_ID',other],
  ['2 the second account’s sign-in','LT_B_SIGNIN','zz@contoso.onmicrosoft.com']])
test(label+' changed in his private file before the run’s last reading of it: never DONE alone',async()=>{
  const {trace,lines}=await whole(()=>{}),last=trace.lastIndexOf('file private')+1,from=trace.lastIndexOf('body')+1,ends=[]
  assert.deepEqual([lines,from<last],[['DONE OK'],true])
  for(let at=from;at<last;at++) {
    const x=await whole(s=>{s.w.privateValues[key]=value},at)
    if(x.lines.join()==='DONE OK') ends.push(at+' '+x.fired.kind)
  }
  assert.deepEqual(ends,[],ends.length+' of '+(last-from)+' moments')
})

// 3 and 4. The browser says that it sent a request itself, straight after each reading from the last answer to the closing.
const sent=s=>s.heard['Network.requestWillBeSentExtraInfo']({requestId:'1'})
async function late(base) {
  const {trace}=await whole(()=>{},0,base),seen=[]
  for(let at=trace.lastIndexOf('body')+1;at<=trace.length;at++) {
    const x=await whole(sent,at,base)
    if(!x.fired.shut) seen.push({at,kind:x.fired.kind,lines:x.lines,notes:notes(x),tripped:x.tripped})
  }
  assert.ok(seen.length>9&&seen.every(x=>x.tripped==='UNROUTED'),'control: it tripped each time')
  return seen
}
for(const [label,base] of [['control: a run that ends DONE',undefined],['3 a run that stops for a reason',s=>{s.w.replies.WhoAmI.UserId=other}]])
test(label+': a trip before the window is closed is printed, whenever it comes',async()=>{
  const lost=(await late(base)).filter(x=>!x.lines.includes('FAILED UNROUTED'))
  assert.deepEqual(lost.map(x=>x.at+' '+x.kind+': '+x.lines),[])
})
for(const [label,base] of [['control: a run that stops for a reason',s=>{s.w.replies.WhoAmI.UserId=other}],['4 a run that ends DONE',undefined]])
// 4 stands as to do: a trip just as the note is written still ends FAILED alone, beside a note that says OK. The change that
// joins the two would print a DONE where none stands today, so it is not built (the fourth design, the host's decision 2).
test(label+': the one note holds the code of the line printed first',
  {todo:base?false:'not built: it would print a DONE where none stands today. The printed lines count, not the note'},async()=>{
  const apart=(await late(base)).filter(x=>x.notes.join()!==x.lines[0].split(' ')[1])
  assert.deepEqual(apart.map(x=>x.at+' '+x.kind+': '+x.lines+', the note '+x.notes),[])
})
