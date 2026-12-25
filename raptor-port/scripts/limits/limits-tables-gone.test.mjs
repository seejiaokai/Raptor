// When a thing of ours is there, absent or not settled: the one board of what the lists said (the design, section 2b; chat
// 592, 25 Dec 26), for a making and a removal alike. Against the one stand-in of limits-tables-run.test.mjs. No browser,
// nothing is sent anywhere, and nobody waits. All names and ids are made up. The proofs of the second reader of Astra's
// cure stand in here: A in G1, B in G2, C in G3, D in G4, E in G5. The fifth case, which the designer found: G6. The
// making's half: G7 and G8. The search, every place at which a thing can land and a reading can slip: G9 and G10.
import test from 'node:test'
import assert from 'node:assert/strict'
import {liveReads} from './limits-live.mjs'
import {Refusal} from './limits-lib.mjs'
import {busy,done,failed,Microsoft,minute,no,standing,stopped,upTo} from './limits-tables-run.test.mjs'

const lists=['publisherList','solutionList','tableList'],nameOf=x=>x.uniquename??x.LogicalName
const live=m=>m.things.filter(x=>x.from<=m.now&&!(x.until<=m.now))
const five=m=>live(m).filter(x=>['publisher','solution','table'].includes(x.kind)).map(x=>x.name)
const byItsName=n=>'by its name alone '+n,open=n=>'sent without a clear answer '+n

test('G1 a removal: one slip just after a list had shown a thing that landed late: it is not gone, and goes',async()=>{
  for(const slip of [false,true]) {
    const m=standing(new Microsoft(),upTo(5)),its=m.things.find(x=>x.name==='talon_event'),row=n=>m.ledger.find(x=>x.name===n)
    its.from=Infinity
    let shown=0,lacked=0
    const x=await m.run('remove',{at:{read(name,{value}) {
      if(row('talon_event').removed) its.from=Math.min(its.from,Date.now()-1)
      if(name!=='tableList'||!value.some(y=>y.MetadataId===its.id)) return
      // The lists after the day's delete show it. Then the first one of its own new turn may slip, and only that one.
      if(!row('talon_day').removed) shown++
      if(!row('talon_day').removed||!slip||lacked) return
      lacked++
      return value.filter(y=>y.MetadataId!==its.id)
    }}})
    assert.deepEqual([x.said,x.sent,x.told,five(m),lacked],[done,[4,3,5,2,1],['on record, and not there 5'],[],+slip],String(slip))
    assert.ok(shown>1,'control')
  }
})
test('G2 a removal: a table that landed late goes before the next one, also if the next one’s own list is the first to show it',async()=>{
  for(const name of ['talon_item','talon_event']) for(const links of [false,true]) {
    const m=standing(new Microsoft(),upTo(links?8:5)),its=m.things.filter(x=>x.name===name||x.table===name),row=()=>m.ledger.find(x=>x.name===name)
    for(const x of its) x.from=Infinity
    // It lands the moment its row is marked: the very next list, before any other delete, shows it.
    const {put}=m.w.store
    m.w.store.put=(key,value)=>{
      put(key,value)
      if(key==='ledger'&&row().removed) for(const y of its) y.from=Math.min(y.from,Date.now())
    }
    const x=await m.run('remove')
    assert.deepEqual([x.said,x.sent,five(m)],[done,[4,5,3,2,1],[]],name+' '+links)
  }
})
test('G3 a making: a thing on record that its list shows under another name is gone at once; there is nothing to wait for',async()=>{
  for(const [n,list] of [[2,'solutionList'],[1,'publisherList'],[4,'tableList']]) {
    const m=standing(new Microsoft(),{...upTo(8),[n]:['made',1]}),{name}=m.step(n)
    const x=await m.run('make',{at:{read(key,{value}) {
      if(key===list) return value.map(y=>nameOf(y)===name?{...y,[y.uniquename?'uniquename':'LogicalName']:'renamed'}:y)
    },pause() {if(m.s.ahead>45*minute) m.s.close()}}})
    assert.deepEqual([x.said,x.sent,x.told,m.waits],[failed('TABLE_MISMATCH'),[],['gone '+n],0],name)
  }
  // The control: taken away. Two readings, and the same end.
  const m=standing(new Microsoft(),upTo(8))
  m.things.find(x=>x.kind==='solution').until=m.now
  const x=await m.run('make')
  assert.deepEqual([x.said,x.told,m.waits],[failed('TABLE_MISMATCH'),['gone 2'],1])
})
// Reads that lack one name for so many seconds from the first list that would have shown it.
const lacking=(name,seconds)=>{
  let from
  return (key,{value})=>{
    if(!lists.includes(key)||!value.some(y=>nameOf(y)===name)) return
    from??=Date.now()
    if(Date.now()-from<seconds*1000) return value.filter(y=>nameOf(y)!==name)
  }
}
test('G4 a removal: a name with a sending still open is absent only by two readings, 15 seconds apart: what stands there is told of, and goes with the word again',async()=>{
  for(const n of [1,2,3]) for(const seconds of [0,8]) {
    const m=standing(new Microsoft(),{...upTo(n-1),[n]:['sent',30,true]}),x=await m.run('remove',{at:{read:lacking(m.step(n).name,seconds)}}),why=n+' '+seconds
    assert.deepEqual([x.said,x.sent,x.told],[stopped('SENT_UNCONFIRMED'),[],[byItsName(n)]],why)
    const again=await m.run('remove')
    assert.deepEqual([again.said,again.told,five(m)],[done,[open(n)],[]],why)
  }
  // Nothing there: 15 seconds more for that name, once; a name with nothing open is read as before.
  const none=standing(new Microsoft(),{1:['sent',30]}),x=await none.run('remove'),plain=standing(new Microsoft(),{1:['not sent']}),y=await plain.run('remove')
  assert.deepEqual([x.said,x.told,none.waits,y.said,plain.waits],[done,[open(1)],1,done,0])
})
test('G5 a removal: after a refused or busy delete a second reading that is not known leaves that ending, never FORM',async()=>{
  for(const [code,end,word] of [[no,failed('ROUTE_NO_SWITCH'),'delete refused 4'],[busy,stopped('REMOVAL_INTERRUPTED'),'busy 4']]) {
    const m=standing(new Microsoft(),upTo(5))
    let k=0
    const x=await m.run('remove',{at:{step:()=>({status:400,code}),read(name,{value}) {
      if(name==='tableList'&&m.arrived.length) return ++k===1?value.slice(0,1):500
    }}})
    assert.deepEqual([x.said,x.told,k],[end,[word],2],code)
  }
})
test('G6 a removal: a table sent with no answer that lands after its turn, and that a later table’s list shows, has its turn again: told by its name alone in mid-deleting, what went stays gone, and the word again ends it',async()=>{
  for(const [n,name,before,after] of [[5,'talon_event',[4],[5,3,2,1]],[4,'talon_item',[],[4,3,2,1]]]) {
    const m=standing(new Microsoft(),{...upTo(n-1),[n]:['sent',30,true]}),its=m.things.find(x=>x.name===name)
    its.from=Infinity
    // It lands right after the list of its own turn, so that the day's own list is the first to show it.
    let lists=0,shown
    const x=await m.run('remove',{at:{read(key,{value}) {
      if(key!=='tableList') return
      if(value.some(y=>nameOf(y)===name)) shown??=m.arrived.map(y=>y.n)
      if(++lists===(n===5?8:4)) its.from=Date.now()
    }}})
    assert.deepEqual([shown,x.said,x.sent,x.told],[before,stopped('SENT_UNCONFIRMED'),before,[byItsName(n)]],name)
    assert.ok(five(m).includes('talon_day')&&!m.journal.closed)
    const again=await m.run('remove')
    assert.deepEqual([again.said,again.sent,five(m)],[done,after,[]],name)
  }
})
test('G7 a making: a name with a sending still open that its list lacks for some seconds is not empty: nothing is sent again, and it goes on with what stands there',async()=>{
  for(const n of [1,2,3,6,8]) for(const seconds of [0,8]) {
    const m=standing(new Microsoft(),{...upTo(n-1),[n]:['sent',30,true]}),{name,kind,table}=m.step(n)
    let from
    const x=await m.run('make',{at:{step:k=>k===1?{twice:true}:undefined,read(list,{value,logical}) {
      const its=y=>[y.uniquename,y.LogicalName,y.SchemaName].includes(name)
      if(!value?.some(its)||(logical??null)!==(table??null)) return
      from??=Date.now()
      if(Date.now()-from<seconds*1000) return value.filter(y=>!its(y))
    }}})
    assert.deepEqual([x.said,x.sent.includes(n),live(m).filter(y=>y.name===name&&y.kind===kind).length],[done,false,1],n+' '+seconds)
  }
})
test('G8 a making: the running number refused with an earlier sending open, there at the comparison, and one reading that lacks it: it is looked for once more, and taken',async()=>{
  for(const slip of [false,true]) {
    const m=standing(new Microsoft(),{...upTo(7),8:['refused',30,true,true]})
    let lacked=0
    const x=await m.run('make',{at:{read(list,{value,logical}) {
      if(list==='columnList'&&logical==='talon_event'&&slip&&!lacked++) return value.filter(y=>y.LogicalName!=='talon_serial')
    }}})
    assert.deepEqual([x.said,x.sent,m.stage(8).state,x.told.filter(y=>!y.endsWith('read back'))],[done,[],'made',[open(8)]],String(slip))
  }
})

// The search. A removal of the three tables, with their folder and name tag. One thing may land late: no list shows it
// until one chosen reading of its own list, which is the first. And one or two readings slip: each lacks one name of ours
// that stands there. What must hold: DONE only with nothing of ours left; the day is never asked to go unless the item and
// the event are absent by two readings; nothing is sent twice; and what stops the run is right, and the word again ends it.
//
// The shorter way to the same run, as P24 of limits-tables-run-make goes: the window's own door of a look, without the
// command, the made-up browser and the printer. What the command does after the run is done by hand: the journal closed, or
// "he was told" saved when that stop is what he sees. G9 holds both ways to the same.
async function shorter(m,options={}) {
  m.window++
  m.trail.length=0
  Object.assign(m,{count:{},points:[],dead:false,open:false,waits:0,at:{},cut:undefined},options)
  const before=new Set(m.w.store.entries('looks').map(x=>JSON.stringify(x))),real=Date.now
  m.s={ahead:0}
  let free,mark,said
  Date.now=()=>m.now+m.s.ahead
  try {
    const {proveLook}=liveReads({store:m.w.store,readPrivate:m.w.readPrivate,details() {},ask:m.ask,tableRead:m.tableRead,tableStep:m.tableStep,pause:m.pause})
    try {
      const {end}=await proveLook({word:'tables',part:'remove',letter:'A'},{keep(x) {free=x},alive() {},told(x) {mark=x}})
      end()
      said=done
    } catch(error) {
      if(!(error instanceof Refusal)) throw error
      if(error.code==='SENT_UNCONFIRMED') mark?.()
      said=(error.status==='FAILED'?failed:stopped)(error.code)
    }
    await free?.()
  } finally {
    Date.now=real
  }
  m.now+=m.s.ahead
  assert.deepEqual(m.broken,[],'the order of the doors')
  return {said,sent:m.arrived.filter(y=>y.window===m.window).map(y=>y.n),
    told:m.w.store.entries('looks').filter(x=>!before.has(JSON.stringify(x))).flat().filter(y=>y.stage==='remove').map(y=>y.detail+(y.step?' '+y.step:''))}
}
const typed=(m,options)=>m.run('remove',options)
// All five on record; or the event, the item or the name tag sent half an hour ago with no answer, its thing standing.
const families=[[()=>standing(new Microsoft(),upTo(8)),['talon_item','talon_event','talon_day','talon_practice','talon_publisher']],
  [()=>standing(new Microsoft(),{...upTo(4),5:['sent',30,true]}),['talon_event']],[()=>standing(new Microsoft(),{...upTo(3),4:['sent',30,true]}),['talon_item']],
  [()=>standing(new Microsoft(),{1:['sent',30,true]}),['talon_publisher']]]
const listOf=name=>name==='talon_publisher'?'publisherList':name==='talon_practice'?'solutionList':'tableList'
// One removal. `land`: {name,at}: that thing, and what hangs on it, is there only from reading number `at` of its own list,
// which shows it. `slips`: [k,name] each: reading number k, counted over the three lists, lacks that name.
async function tried(run,start,land,slips) {
  const m=start(),trail=[],its=land?m.things.filter(x=>x.name===land.name||x.table===land.name):[]
  for(const x of its) x.from=Infinity
  let own=0,early,shown=!land
  // The judge's own board, kept apart from the program's: since when the lists that the run got lack the item and the event.
  const gap=new Map(),absent=y=>gap.has(y)&&gap.get(y)[1]-gap.get(y)[0]>=15000
  const x=await run(m,{at:{step(n) {
    if(n===3) early??=['talon_item','talon_event'].find(y=>!absent(y))
  },read(name,{logical,value}) {
    if(!lists.includes(name)) return
    let rows=value
    if(land&&name===listOf(land.name)&&++own===land.at) {
      for(const y of its) y.from=Date.now()
      rows=m.rows(name,logical)
    }
    const present=rows.map(nameOf).filter(y=>y.startsWith('talon')),lacked=slips.filter(([k,y])=>k===trail.length+1&&present.includes(y)).map(([,y])=>y)
    trail.push({name,present})
    const got=rows.filter(y=>!lacked.includes(nameOf(y))),names=got.map(nameOf)
    if(names.includes(land?.name)) shown=true
    if(name==='tableList') for(const y of ['talon_item','talon_event']) {
      if(names.includes(y)) gap.delete(y)
      else gap.set(y,[gap.get(y)?.[0]??Date.now(),Date.now()])
    }
    return got
  }}})
  return {m,x,trail,early,shown,land,slips,landed:!land||own>=land.at}
}
// What became of it: 'right'; or why not. A stop that tells him of what is ours by its name alone is right, if the word
// again clears it all. Not the program's fault, and no harm: a delete that Microsoft refuses because a slip hid a thing that
// had just landed ('refused'), if the word again clears it all; and what no reading ever showed the run ('never shown'): the
// design's row 15. And the one kind that the rule leaves open: DONE, with a thing left that both of the last two readings
// of its list had lacked by a slip ('two slips at the last'). Anything else is wrong.
async function verdict(run,{m,x,trail,early,shown,land,slips}) {
  if(early) return 'the day asked to go, and not absent by two readings: '+early
  if(new Set(x.sent).size!==x.sent.length) return 'sent twice: '+x.sent
  const left=five(m),[line]=x.said
  if(line===done[0]) {
    if(!left.length) return 'right'
    // What is left and could not be known: the run's note must have said that it may still come.
    if(!m.journal.stages.some(({n})=>m.step(n).name===left[0]&&x.told.some(y=>y===open(n)||y==='on record, and not there '+n))) return 'DONE, and untold: '+left
    if(!shown&&left.join()===land.name) return 'never shown'
    const [name,...more]=left,last=trail.map((y,i)=>y.name===listOf(name)?i+1:0).filter(Boolean).slice(-2)
    return !more.length&&slips.length===2&&slips.every(([k,y],i)=>y===name&&k===last[i])?'two slips at the last':'DONE, and ours left: '+left
  }
  const told=line===stopped('SENT_UNCONFIRMED')[0]&&x.told.at(-1)?.startsWith('by its name alone')
  const refused=line===failed('ROUTE_NO_SWITCH')[0]&&/^delete refused [13]$/.test(x.told.at(-1))&&slips.length
  if(!told&&!refused) return line+' '+x.told.join(', ')
  const again=await run(m)
  return again.said[0]!==done[0]||five(m).length?'the word again: '+again.said+' '+five(m):told?'right':'refused'
}
test('G9 the shorter way to a run says, sends and notes what the typed command does',async()=>{
  let asked=0
  for(const [start,landers] of families) for(const land of [null,...landers.flatMap(name=>[1,3,6,9,13].map(at=>({name,at})))]) {
    const plain=await tried(shorter,start,land,[])
    if(!plain.landed) continue
    for(const slips of [[],...plain.trail.flatMap(({present:[name]},i)=>i%7||!name?[]:[[[i+1,name]]])]) {
      const both=[]
      for(const run of [typed,shorter]) {
        const one=await tried(run,start,land,slips)
        both.push([one.x.said,one.x.sent,one.x.told,one.trail,await verdict(run,one)])
      }
      assert.deepEqual(both[1],both[0],JSON.stringify([land,slips]))
      asked++
    }
  }
  assert.ok(asked>100,'control: '+asked)
})
test('G10 a removal, whatever lands late and wherever a reading slips: every landing with every one slip, and every fifth landing with every two',async()=>{
  const found={},wrong=[]
  let landings=0
  const judge=async(start,land,slips)=>{
    const one=await tried(shorter,start,land,slips)
    if(!one.landed) return one
    const said=await verdict(shorter,one),key=slips.length+' '+said
    found[key]=(found[key]??0)+1
    if(!['right',...slips.length?['refused','never shown']:[],...slips.length>1?['two slips at the last']:[]].includes(said)) wrong.push(JSON.stringify([land,slips])+': '+said)
    return one
  }
  for(const [start,landers] of families) for(const land of [null,...landers.flatMap(name=>Array.from({length:40},(_,i)=>({name,at:i+1})))]) {
    const plain=await judge(start,land,[])
    if(!plain.landed) continue
    const pairs=landings++%5===0
    for(const [i,{present}] of plain.trail.entries()) for(const name of present) {
      const {trail}=await judge(start,land,[[i+1,name]])
      if(pairs) for(let k=i;k<trail.length;k++) for(const other of trail[k].present) if(k>i||other>name) await judge(start,land,[[i+1,name],[k+1,other]])
    }
  }
  assert.deepEqual([wrong.length,wrong.slice(0,5)],[0,[]],JSON.stringify(found))
  // The search is worth something only if it met it all.
  assert.ok(landings>60&&found['1 right']>1000&&found['2 right']>2000&&found['2 refused']&&found['2 never shown']&&found['2 two slips at the last'],landings+' '+JSON.stringify(found))
  console.log('landings '+landings+' '+JSON.stringify(found))
})
