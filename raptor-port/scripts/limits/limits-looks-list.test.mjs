// The list for the looks (D4522): each run of the sitting, with every event of the first look's list
// (limits-first-look-list.test.mjs says what they are) and the events that only a look has, each fired straight after
// every single reading. The limits-looks-list-<run>-N test files hold the rows between them. No browser. All names,
// addresses and ids are made up.
//
// A look goes on after its window has closed: the stop's word, everything of his once more, then the saves. So the last
// readings of his files, and the last save, stand at the very end of the run and not before the note.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {id} from './fixtures.mjs'
import {fingerprint} from './limits-lib.mjs'
import {moment,setMark,today} from './limits-looks.test.mjs'
import {runs} from './limits-looks-run.test.mjs'
import {agrees,events,typedRun as whole} from './limits-first-look-list.test.mjs'

const nothing=()=>{}
const last=(trace,which)=>trace.findLastIndex(which)+1
// His marks are read last of all: from the last reading of anything of his on. Another file: from its own last reading on.
const since=kind=>(x,{trace})=>x.at>=last(trace,k=>k===kind)
const read=(x,{trace})=>x.at>=last(trace,k=>k.startsWith('file '))
const own=[
  ['his mark for the looks is taken back',s=>{
    const {looks:_,...lists}=s.w.store.get('lists')
    s.w.store.put('lists',lists)
  }],
  ['his mark for the looks has ended',s=>setMark(s.w,{until:moment(today-1)})],
  ['his mark for the looks is given again',s=>setMark(s.w,{date:'2026-12-28T01:00:00.001Z'})],
  ['he asks for a new record',s=>setMark(s.w,{again:moment(today-1)})],
  ['the pin of the base values is changed',s=>s.w.store.put('base',fingerprint('moved')),since('file base')],
  ['something is made at Microsoft',s=>s.w.store.put('ledger',[{kind:'table',id:id(30),name:'Talon',operation:'made'}]),since('file ledger')],
].map(([name,fire,where=read])=>[name,s=>void fire(s),where])
export const rows=[...events,...own]
// Where an event may leave the usual end as it is, if that is another place in a look than in a first look.
const places={
  // The last save of all: the binding's, when there is one to save.
  'the note cannot be saved':(x,{trace})=>x.at>=last(trace,k=>k.startsWith('save ')),
}
// A look that stops for a reason has found it with the database's last answer. Then only his private file is read again.
const settled=since('file lists')
const stopping=new Set([...own.filter(([,,where])=>where===read).map(([name])=>name),...['firstLook','vocabulary','relay'].map(key=>'the mark of '+key+' is given again'),
  'the list is changed and marked again','his mark on the extra server is taken back'])
// The note's code is that of the line printed first, but for section 6's second table: OK may stand beside one other line,
// and nothing is saved then. A trip from the stop's last look before the note on; a window that will not close; something
// of his changed after his files were last read before the note; and a save that fails after the note's. A refusal that the
// browser would not take is kept with what the closing finds, whenever it was: a first look tells it after DONE, a look
// instead of DONE.
const untaken='a refusal that the browser would not take'
function noted(x,{trace},name) {
  if(agrees(x)) return true
  const save=trace.indexOf('save looks')+1,before=kind=>trace.lastIndexOf(kind,save-1)+1,[line]=x.lines,{at}=x.fired
  return x.lines.length===1&&x.notes.join()==='OK'&&(line==='FAILED '+x.tripped&&at>=before('stop')||
    line==='FAILED INTERNAL'&&(x.s.broken.close===true||name===untaken)||line==='STOPPED FIRST_LOOK_CHANGED'&&at>=before('file firstLook')||
    line==='STOPPED PRIVATE'&&x.s.broken.save===true&&at>=save)
}
const saves=x=>x.trace.filter(k=>/^save (?:pins|base)$/.test(k)).join()
// How many files hold the rows of one run between them.
export const parts={before:5,saving:5,comparing:5,signinB:4,signinC:4}
export function part(n,run) {
const {[run]:how}=runs,{usual}=how
test('V7 '+run+' control: with nothing fired it ends as it must, each time after the same readings',async()=>{
  const good=await whole(nothing,0,undefined,how),{trace}=good
  assert.deepEqual([good.lines.join(),good.tripped,saves(good)],[usual,undefined,run==='saving'?'save pins':''])
  assert.deepEqual((await whole(nothing,0,undefined,how)).trace,trace,'the readings are the same in every such run')
  if(!usual.startsWith('DONE')) return
  // The window is closed; the stop is asked by its own handle; his files are read; the marks are the last of them.
  const end=trace.slice(trace.lastIndexOf('close')+1),files=end.filter(k=>k.startsWith('file '))
  assert.deepEqual([end.slice(0,3),files.at(-1),end.filter(k=>!/^(?:file |save |stop$|clock$)/.test(k))],[['stop','stop','file lists'],'file lists',[]],end.join(', '))
  for(const key of ['pins','base','private','firstLook','ledger']) assert.ok(files.includes('file '+key),key+' is read after the closing')
})
const {[run]:count}=parts
for(const [k,[name,fire,where,base]] of rows.entries()) if(k%count===n-1)
test('V7 '+run+' '+(k+1)+' '+name+', straight after any reading: never '+(base?'the reason':usual)+' alone',async t=>{
  const good=await whole(nothing,0,base,how),end=good.lines.join(),ends=end.startsWith('DONE'),alone=[],unsaid=[],lost=[],apart=[],kept=[]
  const {[name]:other=where}=places,may=!ends&&stopping.has(name)?settled:other
  let fired=0,early=0,after=0
  for(let at=1;;at++) {
    const x=await whole(fire,at,base,how)
    if(!x.fired) break
    if(x.fired.early) {early++;continue}
    fired++
    const place=at+' ('+x.fired.kind+', '+x.fired.phase+') '
    if(x.lines.join()===end) {
      if(may(x.fired,good)) after++
      else alone.push(place)
    } else if(x.exit!==1||!x.lines.some(line=>line!=='DONE OK')) unsaid.push(place+x.lines)
    if(x.tripped&&!x.fired.shut&&x.fired.phase!=='opening'&&!x.lines.includes('FAILED '+x.tripped)) lost.push(place+x.lines)
    if(!(ends?noted(x,good,name):agrees(x))) apart.push(place+x.lines+', the note '+x.notes)
    // The binding is saved only by a run whose one line is DONE, and nothing follows DONE.
    if(x.lines.includes('DONE OK')?x.lines.length>1||saves(x)!==saves(good):saves(x)) kept.push(place+x.lines+' '+saves(x))
  }
  t.diagnostic('fired after '+fired+' readings, before the window can say it '+early+', the usual end where it may be '+after)
  assert.deepEqual(end,base?'STOPPED ACCOUNT':usual,'control: with nothing fired')
  assert.ok(good.trace.length>99&&fired+early>=good.trace.length,'control: every reading had its turn: '+fired+' and '+early+' of '+good.trace.length)
  assert.ok(fired>after,'control: it was fired where it must be told')
  assert.deepEqual(unsaid,[],'whatever is not the usual end is printed, and the command ends 1')
  assert.deepEqual(alone,[],alone.length+' of '+fired+' moments end as if nothing had happened')
  assert.deepEqual(lost,[],lost.length+' of '+fired+' trips have no line')
  assert.deepEqual(apart,[],apart.length+' of '+fired+' notes do not hold what they must')
  assert.deepEqual(kept,[],kept.length+' of '+fired+' saved something without DONE alone')
})
}
if(import.meta.main) {
test('V7 the part files hold every row of every look between them, each exactly once',()=>{
  const here=new URL('.',import.meta.url),calls=readdirSync(here).filter(x=>/^limits-looks-list-.*\.test\.mjs$/.test(x))
    .flatMap(x=>[...readFileSync(new URL(x,here),'utf8').matchAll(/^part\((\d+),'(\w+)'\)$/gm)].map(([,n,run])=>run+' '+n)).sort()
  assert.deepEqual(Object.keys(parts),Object.keys(runs))
  assert.deepEqual(calls,Object.entries(parts).flatMap(([run,count])=>Array.from({length:count},(_,n)=>run+' '+(n+1))).sort())
  assert.deepEqual([rows.length,new Set(rows.map(([name])=>name)).size],[56,56])
  const names=new Set(rows.map(([name])=>name))
  for(const name of [...Object.keys(places),...stopping,untaken]) assert.ok(names.has(name),name)
})
}
