// The practice tables by instruction, part 3 (D4526): the window's reads, in a real Chromium behind the real guard. Every
// server is a stand-in on this machine, borrowed from the first look's window tests, and what arrived at each is the proof.
// All names, addresses and ids are made up. No word opens such a window yet, so the run is given its look here.
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'
import {id,url} from './fixtures.mjs'
import {profileOptions} from './limits-guard.mjs'
import {browserSource,proofHosts} from './limits-guard-live.mjs'
import {Refusal} from './limits-lib.mjs'
import {foundIn,listMark,rows,shape,tableReads} from './limits-shapes.mjs'
import {boundTo,pinOf,setMark,today} from './limits-looks.test.mjs'

// The stand-in servers and what a good sign-in asks of them. The file's own tests and browser do not run here.
const file=new URL('./limits-first-look-window.test.mjs?tables',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==file.href) return result
  let source=String(result.source)
  for(const [from,to] of [["import test,{after} from 'node:test'",'const test=()=>{},after=()=>{}'],
    ['const browser=await chromium.launch({','const browser=globalThis.tablesBrowser??await (async()=>({}))({'],
    ["await visit(io,profiles,'prove','A',open,wait??(()=>{}))","await visit(io,profiles,'prove','A',open,wait??(()=>{}),[],options.look,options.approved(io))"],
    ['const s={w,io,arrivals,keys,store:w.store}','const s={w,io,arrivals,keys,store:w.store,profiles}']]) {
    assert.equal(source.split(from).length,2,'once: '+from)
    source=source.replace(from,()=>to)
  }
  return {...result,source:source+'\nexport {setup,exchange,reads}'}
}})
const browser=globalThis.tablesBrowser=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
after(()=>browser.close())
const {setup,exchange,reads}=await import(file.href).finally(()=>hook.deregister())

const limit={timeout:60000},root=url+'/api/data/v9.2/',minute=60000
const names=Object.keys(tableReads),strong=names.filter(name=>tableReads[name].strong)
const slotsOf=name=>tableReads[name].slots.length?{logical:'talon_event'}:{}
// The address each read must have, written out from its form.
const addressOf=name=>root+tableReads[name].path.replace('{logical}','talon_event')
const list=(...value)=>({value})
const publisher={publisherid:id(61),uniquename:'talon_publisher',customizationprefix:'talon'}

// One window for a tables run, another look, or a first look (null). `asks` is what the run does once he is signed in. `answer` answers a read:
// {status,body}, body being an object or bare text. Every read is kept as it arrived.
async function ready(t,part,asks,{answer=()=>({}),look={word:'tables',part,letter:'A'},...options}={}) {
  const real=Date.now,clock={shift:today-real()}
  t.mock.method(Date,'now',()=>real()+clock.shift)
  const seen=[]
  const s=await setup(t,{...options,look:look??undefined,approved:io=>look?proofHosts(io,look,'A'):undefined,async at(x) {
    if(await options.at?.(x)) return true
    // The two answers every run asks first come from the borrowed stand-in, as they stand.
    if(!x.address.startsWith(root)||reads.some(y=>y===x.label)) return false
    seen.push({address:x.address,consistency:x.req.headers.consistency,cookie:/\blast=one\b/.test(x.req.headers.cookie??'')})
    const {status=200,body=list(),location}=await answer(x,seen.length)??{}
    if(location) {
      x.go(location)
      return true
    }
    x.res.writeHead(status,{'content-type':'application/json'})
    x.res.end(typeof body==='string'?body:JSON.stringify(body))
    return true
  }}),{w}=s
  w.store.put('base',pinOf(w.privateValues))
  if(look?.word==='tables') {
    const lists=w.store.get('lists')
    w.store.put('lists',{...lists,tables:{by:'owner',date:'2026-12-28T01:00:00.000Z',until:'2027-02-06T15:59:59.999Z',list:listMark('whole'),
      firstLook:lists.firstLook.digest,relay:lists.relay.digest}})
    w.store.put('pins',boundTo(w.privateValues))
  } else if(look) setMark(w)
  s.keys.length=0
  const door=browserSource(s.io,s.profiles)
  const ask=name=>door.ask('A',name,shape(name,{url}),{})
  const read=(name,slots=slotsOf(name))=>door.tableRead(name,slots)
  s.io.proveLook=s.io.proveDatabase=async()=>{
    await asks({ask,read,door,clock,s})
    return {}
  }
  s.seen=seen
  return s
}
const codeOf=promise=>promise.then(()=>'passed',e=>e instanceof Refusal?e.code:'the page’s own')

test('X1 a making: the ten reads arrive in their exact form, the definitions asking for the newest, and each answer comes back whole',limit,async t=>{
  const answers=new Map()
  const s=await ready(t,'make',async({ask,read})=>{
    await ask('WhoAmI')
    for(const name of names) answers.set(name,await read(name))
    await ask('RetrieveCurrentOrganization')
    await ask('systemusers')
    answers.set('again',await read('columnList',{logical:'talon_day'}))
  },{answer:({address})=>({body:list({address})})})
  assert.deepEqual(await s.run(),['DONE'])
  const day=addressOf('columnList').replace('talon_event','talon_day')
  assert.deepEqual(s.seen,[...names.map(name=>({address:addressOf(name),consistency:strong.includes(name)?'Strong':undefined,cookie:true})),
    {address:day,consistency:'Strong',cookie:true}])
  assert.equal(strong.length,7,'control')
  for(const name of names) assert.deepEqual(answers.get(name),{status:200,body:list({address:addressOf(name)})},name)
  assert.deepEqual(answers.get('again').body,list({address:day}))
  assert.equal(s.arrivals.length,exchange.length+3+names.length+1,'nothing else arrived')
})
test('X2 a removal reads its three lists and who is signed in; no other read, and never the list of users',limit,async t=>{
  const may=['publisherList','solutionList','tableList'],said=new Map()
  const s=await ready(t,'remove',async({ask,read})=>{
    await ask('WhoAmI')
    await ask('RetrieveCurrentOrganization')
    said.set('systemusers',await codeOf(ask('systemusers')))
    for(const name of names) said.set(name,await codeOf(read(name)))
  })
  assert.deepEqual(await s.run(),['DONE'])
  assert.deepEqual(s.seen.map(x=>x.address),may.map(addressOf))
  for(const [name,code] of said) assert.equal(code,may.includes(name)?'passed':'NOT_ON_READ_LIST',name)
  assert.equal(s.arrivals.length,exchange.length+2+may.length,'nothing else arrived')
})
test('X3 a read that is not listed, of another table, or with anything beside its slots: refused, nothing sent',limit,async t=>{
  const said=[]
  const s=await ready(t,'make',async({ask,door})=>{
    said.push(await codeOf(door.tableRead('publisherList',{})))
    await ask('WhoAmI')
    for(const [name,slots] of [['systemusers',{}],['WhoAmI',{}],['tables',{}],['constructor',{}],['__proto__',{}],['',{}],[undefined,{}],
      ['columnList',{}],['columnList',{logical:'account'}],['columnList',{logical:"talon_day')/x"}],['columnList',{logical:'talon_day',url:'https://elsewhere.invalid'}],
      ['publisherList',{logical:'talon_day'}],['columnList',undefined]]) said.push(await codeOf(door.tableRead(name,slots)))
  })
  assert.deepEqual(await s.run(),['DONE'])
  assert.deepEqual(said,['DEST_NOT_CONFIRMED',...Array(7).fill('NOT_ON_READ_LIST'),...Array(6).fill('TABLE')])
  assert.deepEqual(s.seen,[])
})
test('X4 what the page sends must be what the stop built: one changed character, a header gone, changed or added, or another method is refused unsent',limit,async t=>{
  for(const [name,change] of [['one character',([address,o])=>[address.replace('publisherid','publisherie'),o]],
    ['one more character',([address,o])=>[address+'&',o]],
    ['no Consistency',([address,{headers:_,...o}])=>[address,o],'tableList'],
    ['another Consistency',([address,o])=>[address,{...o,headers:{Consistency:'Eventual'}}],'tableList'],
    ['Consistency where none belongs',([address,o])=>[address,{...o,headers:{Consistency:'Strong'}}]],
    ['one header more',([address,o])=>[address,{...o,headers:{...o.headers,Prefer:'odata.maxpagesize=1'}}],'tableList'],
    ['a change',([address,o])=>[address,{...o,method:'DELETE'}]]].map(([a,b,c='publisherList'])=>[a+' ('+c+')',b,c])) {
    const [wanted]=name.match(/(?<=\()\w+/)
    let said,control
    const s=await ready(t,'make',async({ask,read,s})=>{
      await ask('WhoAmI')
      control=await codeOf(read(wanted))
      const page=s.context.pages().at(-1)
      await page.evaluate(text=>{
        const change=eval(text),real=window.fetch
        window.fetch=(...given)=>real(...change(given))
      },'('+change+')')
      said=await codeOf(read(wanted))
    })
    const lines=await s.run()
    assert.deepEqual([control,s.seen.length],['passed',1],name+': only the control arrived')
    assert.notEqual(said,'passed',name)
    assert.ok(s.arrivals.every(x=>!x.startsWith('practice DELETE')),name)
    assert.ok(lines.length,name)
  }
})
test('X5 any answer that is not a whole list is not known, and stops nothing: the next read passes',limit,async t=>{
  const bad=[['404',{status:404,body:{error:{code:'0x80060888'}}}],['500',{status:500,body:'broken'}],['429',{status:429,body:{}}],['503',{status:503,body:list()}],
    ['201',{status:201,body:list(publisher)}],['no JSON',{body:'<html>'}],['nothing',{body:''}],['null',{body:'null'}],['a bare list',{body:'[]'}],['no list',{body:{publisherid:id(61)}}],
    ['an error beside a list',{body:{...list(),error:{code:'x'}}}],['a row that is no thing',{body:list(null)}]]
  const got=[]
  const s=await ready(t,'make',async({ask,read})=>{
    await ask('WhoAmI')
    for(const [name] of bad) got.push([name,await read('publisherList')])
    got.push(['whole',await read('publisherList')],['empty',await read('publisherList')])
  },{answer:(_,n)=>bad[n-1]?.[1]??{body:n===bad.length+1?list(publisher):list()}})
  assert.deepEqual(await s.run(),['DONE'])
  const stateOf=name=>foundIn('publisher',got.find(([x])=>x===name)[1],'talon_publisher').state
  for(const [name,{status=200}] of bad.filter(([x])=>x!=='a row that is no thing'))
    assert.deepEqual(got.find(([x])=>x===name)[1],{status},name+': the number alone')
  for(const [name] of bad) assert.equal(stateOf(name),'not known',name)
  assert.deepEqual([stateOf('whole'),stateOf('empty')],['there','absent'])
  assert.deepEqual(['404','500','429','503'].map(name=>got.find(([x])=>x===name)[1].status),[404,500,429,503],'the number is told')
})
test('X6 pages: the next one is followed as the same read, and only a list read to its end can say absent',limit,async t=>{
  const other=n=>({publisherid:id(70+n),uniquename:'other'+n}),more=addressOf('publisherList')+'&$skiptoken=page',next=x=>({'@odata.nextLink':x})
  const cases=[
    ['two pages',[{body:{...list(other(1)),...next(more+'2')}},{body:list(publisher)}],'there',2],
    ['two pages, on the first',[{body:{...list(publisher),...next(more+'2')}},{body:list(other(2))}],'there',2],
    ['two pages without it',[{body:{...list(other(1)),...next(more+'2')}},{body:list(other(2))}],'absent',2],
    ['the second is a 500',[{body:{...list(publisher),...next(more+'2')}},{status:500}],'not known',2],
    ['the second is no list',[{body:{...list(other(1)),...next(more+'2')}},{body:{}}],'not known',2],
    ['the second has an error',[{body:{...list(other(1)),...next(more+'2')}},{body:{...list(),error:{}}}],'not known',2],
    ...[['of another read',addressOf('solutionList')+'&$skiptoken=page2'],['of another server','https://elsewhere.invalid/x'],['with more behind it',more+'2&$filter=x'],
      ['that is no text',7],['that is empty','']].map(([name,x])=>['a next page '+name,[{body:{...list(other(1)),...next(x)}}],'not known',1]),
    ['pages without end',Array.from({length:99},()=>({body:{...list(other(1)),...next(more+'2')}})),'not known',21]]
  for(const [name,answers,state,sent] of cases) {
    let got
    const s=await ready(t,'remove',async({ask,read})=>{
      await ask('WhoAmI')
      got=await read('publisherList')
    },{answer:(_,n)=>answers[n-1]})
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual([foundIn('publisher',got,'talon_publisher').state,s.seen.length],[state,sent],name)
    assert.ok(s.seen.every((x,i)=>x.address===(i?more+'2':addressOf('publisherList'))),name)
  }
})
test('X7 a 401, a 403 or a redirect ends the run as it does today, and the note names the read',limit,async t=>{
  for(const [detail,answer] of [['401',{status:401}],['403',{status:403,body:{error:{code:'0x80040220'}}}],['redirect',{location:'/error.aspx'}]]) {
    let after='not reached'
    const s=await ready(t,'make',async({ask,read})=>{
      await ask('WhoAmI')
      await read('tableList')
      after='reached'
    },{answer:()=>answer})
    assert.deepEqual(await s.run(),['STOPPED ACCOUNT'],detail)
    assert.deepEqual([s.note().detail,s.note().read,after,s.seen.length],[detail,'tableList','not reached',1])
  }
})
test('X8 a tables run may read for 45 minutes in all; an accounts’ look keeps its two',limit,async t=>{
  const run=async(late,options={})=>{
    const said=[]
    const s=await ready(t,'make',async({ask,read,clock})=>{
      await ask('WhoAmI')
      clock.shift+=late
      said.push(await codeOf(options.look?ask('RetrieveCurrentOrganization'):read('publisherList')))
      if(said[0]!=='passed') throw new Refusal(said[0],'A')
    },options)
    return [await s.run(),said,s.seen.length]
  }
  assert.deepEqual(await run(44*minute),[['DONE'],['passed'],1])
  assert.deepEqual(await run(45*minute+1000),[['STOPPED FORM'],['FORM'],0])
  const bind={look:{word:'bind',letter:'A'}}
  assert.deepEqual(await run(minute,bind),[['DONE'],['passed'],0])
  assert.deepEqual(await run(2*minute+1000,bind),[['STOPPED FORM'],['FORM'],0])
})
test('X9 a first look, bind and signin have no such read, by the new door or by the old one',limit,async t=>{
  for(const look of [null,{word:'bind',letter:'A'}]) {
    const said=[]
    const s=await ready(t,'make',async({ask,read,door})=>{
      await ask('WhoAmI')
      for(const name of names) {
        said.push(await codeOf(read(name)))
        said.push(await codeOf(door.ask('A',name,{url:addressOf(name),method:'GET',headers:{},body:null},slotsOf(name))))
      }
    },{look})
    // The stand-in's own ends (which keys were saved, and the rest) are a first look's.
    assert.deepEqual(await s.run(),['DONE'])
    assert.deepEqual([new Set(said),s.seen],[new Set(['NOT_ON_READ_LIST']),[]])
  }
  for(const name of names) assert.equal(Object.hasOwn(rows,name),false,name+' is in no other list')
})
test('X10 one question at a time; an answer that never comes, a mark taken back, and a window he closes',limit,async t=>{
  const both=[]
  const two=await ready(t,'make',async({ask,read})=>{
    await ask('WhoAmI')
    both.push(...await Promise.all([codeOf(read('publisherList')),codeOf(read('solutionList'))]))
  })
  await two.run()
  assert.deepEqual([both.filter(x=>x==='passed').length,two.seen.length],[1,1],'the second is refused unsent')
  const lost=await ready(t,'make',async({ask,read})=>{
    await ask('WhoAmI')
    await read('publisherList')
  },{at(x) {
    if(x.label!=='practice GET /api/data/v9.2/publishers') return false
    x.req.socket.destroy()
    return true
  }})
  assert.deepEqual(await lost.run(),['FAILED REQUEST_UNCERTAIN','STOPPED NO_REPLY'])
  const back=await ready(t,'make',async({ask,read,s})=>{
    await ask('WhoAmI')
    await read('publisherList')
    const {tables:_,...lists}=s.w.store.get('lists')
    s.w.store.put('lists',lists)
    s.keys.length=0
    await read('solutionList')
  })
  assert.deepEqual(await back.run(),['STOPPED FIRST_LOOK_CHANGED'])
  assert.equal(back.seen.length,1)
  const shut=await ready(t,'make',async({ask,read})=>{
    await ask('WhoAmI')
    await read('publisherList')
  },{async at(x) {
    if(x.label==='practice GET /api/data/v9.2/publishers') await shut.context.close()
    return false
  }})
  assert.equal((await shut.run())[0],'FAILED REQUEST_UNCERTAIN')
})
