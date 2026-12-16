// D4160, D4180. Made-up values only. The expected words are independent of the declaration.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import * as shapes from './limits-shapes.mjs'
import * as live from './limits-guard-live.mjs'
import { guard, structure, profileOptions } from './limits-guard.mjs'
import { outcome, sweep } from './limits-privacy.mjs'
import { id, url, pair } from './fixtures.mjs'
import { prepare, sample, mark, home } from './limits-live-standin.mjs'
import { firstSettings } from './limits-lib.mjs'
import * as standin from './limits-live-standin.mjs'

test('D4160 fixture puts all thirteen lines behind the seven-link Settings panel',()=>{
  const w=prepare(sample())
  assert.deepEqual(w.store.get('firstLook').fields,{look:declaration},'the fixture still offers page selectors')
  const html=standin.makerPage('A')
  const names=['Admin center','Plan(s)','Advanced settings','Session details',
    'Developer resources','Power Apps settings','Set preferred solution']
  assert.deepEqual([...html.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map(m=>m[1]),names)
  assert.match(html,/Themes/)
  assert.deepEqual([...html.matchAll(/^([A-Za-z ]+): /gm)].map(m=>m[1]),
    ['Timestamp','Session ID','Tenant ID','Object ID','Build name','Organization ID','Unique name','Instance url',
      'Environment ID','Cluster environment','Cluster category','Cluster geo name','Cluster URI suffix'])
})

const declaration={
  host:'maker',within:'banner',
  press:[{role:'button',name:'Settings'},{role:'link',name:'Session details'}],
  box:{role:'dialog',name:'Session details'},close:'Escape',
  labels:{tenant:'Tenant ID',environment:'Environment ID',directory:'Object ID',
    address:'Instance url',organisation:'Organization ID'}
}
const ids={tenant:id(2),directory:id(3),environment:id(1),organisation:id(7),address:url}
const lines=Object.entries(declaration.labels).map(([k,label])=>label+': '+ids[k])
const valid=['Session ID: '+id(19),...lines].join('\n')
const failure=fn=>{
  try {fn()} catch(e) {return e}
}

test('B13 reads only the five whole labels on their own lines and refuses ambiguous values',()=>{
  assert.deepEqual(shapes.readSession?.(valid),ids,'the five labelled values were not read')
  assert.deepEqual(shapes.readSession(valid.replace(url,url+'/').replace(id(3),id(3).toUpperCase()).replace('Tenant','TENANT')),ids)
  for(const line of lines) {
    const [label,value]=line.split(': ')
    for(const replacement of ['',line+'\n'+line,label+': junk',label+':\n'+value,
      label+' (home): '+value,label+': '+value+' extra',label+'\n'+line]) {
      const e=failure(()=>shapes.readSession(valid.replace(line,replacement)))
      assert.equal(e?.code,'LOOK_LABEL',label+' must match once and have a valid value on that line')
      assert.equal(e.message,'LOOK_LABEL')
    }
  }
  for(const value of [url+'/path',url+':443',url+':8888',url+'?',url+'#',url+'//',url+'/..',
    url.replace('https','http'),url.replace('//','//name@'),url.replace('//','//@'),url+'\\', 'https://']) {
    assert.throws(()=>shapes.readSession(valid.replace(url,value)),{code:'LOOK_LABEL',message:'LOOK_LABEL'})
  }
  assert.throws(()=>shapes.readSession(valid.replace(id(2),id(3).toUpperCase())),{code:'LOOK_LABEL'})
  for(const code of ['LOOK_CONTROL','LOOK_LABEL','LOOK_BOX'])
    assert.equal(outcome('STOPPED',code),'STOPPED '+code+' A 0 results/')
})

const altered=[
  x=>x.press[0].name='Delete',x=>x.press[1].name='Delete',x=>x.press[0].role='link',
  x=>x.press[1].role='tab',x=>x.within='main',x=>x.host='player',x=>x.box.role='alertdialog',
  x=>x.box.name='Settings',x=>x.close='Enter',x=>x.other=true,x=>x.press[1].extra=true,
  x=>x.labels.address='Other',x=>delete x.labels.organisation,x=>x.labels.extra='More',
  x=>x.press.push(x.press[0])
]
test('B18 declaration pins every word and allows only the listed roles and scope',()=>{
  assert.deepEqual(shapes.lookStep,declaration,'the approved step was not declared')
  const step=shapes.lookStep
  for(const part of [step,step.press,...step.press,step.box,step.labels]) assert.ok(Object.isFrozen(part))
  for(const within of [null,'banner']) for(const gear of ['button','menuitem'])
    for(const second of ['link','button','menuitem']) {
      const look=structuredClone({...declaration,within})
      look.press[0].role=gear
      look.press[1].role=second
      shapes.checkLook(look)
    }
  for(const change of altered) {
    const look=structuredClone(declaration)
    change(look)
    assert.throws(()=>shapes.checkLook(look),{code:'FIRST_LOOK_CHANGED'})
  }
})

import { createServer } from 'node:http'
import { once } from 'node:events'
import { approve } from './fixtures.mjs'

function replaceList(w,key,change) {
  const list=w.store.get(key)
  change(list)
  w.store.put(key,list)
  w.store.put('lists',{...w.store.get('lists'),[key]:mark(list)})
}
test('B18 approved lists refuse the old selectors, altered words, roles and extra keys before opening a page',()=>{
  const old={directory:'#d',environment:'#e',tenant:'#t',control:'#c',work:'#w'}
  for(const change of [f=>f.fields=old,f=>f.fields.more=true,...altered.map(edit=>f=>edit(f.fields.look))]) {
    const w=prepare(sample())
    replaceList(w,'firstLook',change)
    assert.throws(()=>live.approvedList(w),{code:'FIRST_LOOK_CHANGED'},'an approved but invalid first look passed')
  }
  const fields={maker:{look:declaration,selected:'#row'},player:{commit:'#commit',matched:'#matched'}}
  for(const change of [f=>f.maker=old,f=>f.player=old,f=>f.extra=true,f=>f.maker.look.within=null,
    f=>f.player.more=true,f=>f.maker.selected='',f=>delete f.player.matched]) {
    const w=prepare(sample())
    replaceList(w,'hosts',list=>list.fields=structuredClone(fields))
    live.approvedList(w,false)
    replaceList(w,'hosts',list=>change(list.fields))
    assert.throws(()=>live.approvedList(w,false),{code:'HOSTS_CHANGED'})
  }
})

const file='limits-guard-live.mjs'
test('D27 only the two exact clicks and two exact Escape calls pass, once each',()=>{
  const source=readFileSync(new URL(file,import.meta.url),'utf8')
  const calls=['settings.click({timeout:10000})','item.click({timeout:10000})',
    "box.press('Escape',{timeout:10000})","panel.press('Escape',{timeout:10000})"]
  const start=source.indexOf('async function sessionLook(')
  assert.ok(start>=0,'no sessionLook owns the pinned calls')
  assert.deepEqual(structure(file,source),[])
  for(const call of calls) assert.ok(source.includes(call),call)
  for(const planted of [...calls,'settings.click()','item.click()', "box.press('Escape')", "panel.press('Escape')",
    "box.press('Enter')",'other.click()', "item.fill('x')",
    "page.keyboard.press('Escape')",'const keys=page.keyboard',"page.locator('a').click()"]) {
    const n=source.indexOf('\n',source.indexOf(calls.at(-1),start))
    const line=source.slice(0,n).split('\n').length+1
    assert.ok(structure(file,source.slice(0,n)+'\n  '+planted+source.slice(n),null).includes(line),planted)
  }
  assert.deepEqual(structure(file,source+'\nfunction elsewhere(){settings.click()}',null),[source.split('\n').length+1])
})

for(const [owner,planted] of [
  ['sessionLook','item.focus()'],
  ['sessionLook',"box.filter({hasText:'x'}).first().click()"],
  ['sessionLook',"box.filter({hasText:'x'}).first()"],
  ['sessionLook','settings.hover()'],
  ['observe',"page.getByText('x').dispatchEvent('click')"],
  ['observe',"const swatch=page.getByRole('radio');await Reflect.apply(swatch.check,swatch,[])"],
  ['observe',"const {check:c}=page.getByRole('radio');await c()"],
  ['observe',"await (async run=>run.check())(page.getByRole('radio'))"],
  ['play',"await p.guard.check.call(page.getByRole('radio'))"],
  ['sessionLook','await helper(page)'],
  ['observe','await p.guard.check(page)'],
]) test('D27 refuses '+planted+' in '+owner,()=>{
  const source=readFileSync(new URL(file,import.meta.url),'utf8')
  const start=source.indexOf('async function '+owner+'(')
  assert.ok(start>=0)
  const at=source.indexOf('\n',start)
  const line=source.slice(0,at).split('\n').length+1
  assert.ok(structure(file,source.slice(0,at)+'\n    '+planted+source.slice(at),null).includes(line))
})

async function listener(t,body) {
  const arrivals=[]
  const server=createServer((req,res)=>{
    arrivals.push(req.method+' '+req.url)
    res.setHeader('Content-Type','text/html')
    res.end(body())
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.closeAllConnections();server.close()})
  return {origin:'http://127.0.0.1:'+server.address().port,arrivals}
}
async function setup(t,{acting=false,silent=false}={}) {
  let options={}
  const main=await listener(t,()=>standin.makerPage('A',options))
  const api=await listener(t,()=>'unexpected')
  const other=await listener(t,()=>standin.makerPage('A'))
  const w=prepare(sample(),main.origin)
  for(const key of ['firstLook','hosts']) replaceList(w,key,list=>{
    list.hosts.find(x=>x.kind==='api').origin=api.origin
    if(key==='hosts') list.hosts.push({kind:'maker',origin:other.origin})
  })
  if(acting) await approve(w)
  firstSettings(w)
  const browser=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>browser.close())
  const context=await browser.newContext({serviceWorkers:'block'})
  const page=await context.newPage()
  const policy=w.policy=live.readPolicy(w,'A',acting?{mode:'act',first:false}:{})
  const g=guard(w,'A')
  await g.attach(context)
  let busy=false
  // D26 can also force a busy interval between requests.
  live.keepProfile(w,'A',context,{...g,busy:()=>busy||g.busy?.()===true})
  if(!silent) policy.resume()
  const open=async (opts={},address=main.origin+home)=>{
    options={...opts,endpoint:opts.request?api.origin+'/sample':''}
    await page.goto(address)
    await g.readStates()
  }
  const writes=[]
  const save=w.store.put
  w.store.put=(key,value)=>{writes.push([key,structuredClone(value)]);save(key,value)}
  const look=async (target=page,step=declaration)=>{
    try {
      const value=await live.sessionLook(target,'A',step,policy)
      return {value,code:'OK'}
    } catch(error) {return {error,code:error.code}}
  }
  return {w,policy,g,context,page,open,look,main,api,other,writes,setBusy:value=>busy=value,
    trace:(target=page)=>target.evaluate(()=>window.trace)}
}
const expected={...ids,profile:'A',surface:'work',settled:true}
const clicked=['Settings','Session details']
const none={clicks:[],keys:[],copies:0}

test('B9 Chromium reads the five values behind Settings and retains them only until expiry',async t=>{
  const s=await setup(t)
  for(const opts of [{},{panel:'complementary'},{keep:false}]) {
    await s.open(opts)
    const result=await s.look()
    assert.equal(result.code,'OK','a well formed maker page stopped at the first look')
    assert.deepEqual(result.value,expected)
    assert.deepEqual(s.policy.lookNow(),expected)
    s.policy.expire()
    assert.equal(s.policy.lookNow(),undefined)
  }
})
test('B10 Chromium presses just Settings and Session details, then Escape once or twice, never Copy or Close',async t=>{
  const s=await setup(t)
  for(const keep of [true,false]) {
    await s.open({keep})
    const result=await s.look()
    assert.deepEqual(await s.trace(),{clicks:clicked,keys:keep?['Escape','Escape']:['Escape'],copies:0})
    assert.equal(result.code,'OK')
    assert.equal(await s.page.getByRole('dialog').count(),0)
  }
  for(const fault of ['duplicate','other','alert','panels','stuck','panel-stuck']) {
    await s.open({fault})
    assert.equal((await s.look()).code,'LOOK_BOX',fault)
    assert.equal(s.policy.lookNow(),undefined)
    const trace=await s.trace()
    assert.deepEqual(trace.clicks,clicked)
    assert.ok(trace.keys.length<=2&&trace.keys.every(k=>k==='Escape'))
  }
})
test('B11 missing, doubled or disabled controls stop before the next click or a reading',async t=>{
  const s=await setup(t)
  for(const fault of ['rename','double','disabled','missing','twice','unavailable']) {
    await s.open({fault})
    assert.equal((await s.look()).code,'LOOK_CONTROL',fault)
    assert.deepEqual(await s.trace(),['missing','twice','unavailable'].includes(fault)?
      {clicks:['Settings'],keys:['Escape'],copies:0}:none)
    assert.equal(s.policy.lookNow(),undefined)
  }
})
test('B12 leave refuses ACCOUNT and a full check needs HIS_CLICK for a pre-existing dialog, without input',async t=>{
  const s=await setup(t)
  for(const fault of ['welcome','consent']) {
    await s.open({fault})
    const result=await s.look()
    assert.equal(result.value?.surface,'his','the existing dialog was not left to its owner')
    assert.throws(()=>live.limitedLeave(s.w,'A',s.page.url(),result.value),{code:'ACCOUNT'})
    assert.deepEqual(await s.trace(),none)
  }
  const a=await setup(t,{acting:true})
  await a.open({fault:'consent'})
  // Supply the existing full check with its other, already verified inputs.
  a.w.observe=async()=>({...pair('A'),...(await a.look()).value})
  await assert.rejects(a.g.check(a.page),{code:'HIS_CLICK'})
  assert.deepEqual(await a.trace(),none)
})
test('B15 the server never receives the unapproved read or post, a required read and navigation stop the look',async t=>{
  const s=await setup(t)
  for(const fault of ['read','post','needed','navigate']) {
    await s.open({fault,request:fault!=='navigate'})
    const n=s.policy.observed().length
    const result=await s.look()
    await s.g.readStates()
    assert.equal(result.code,({needed:'LOOK_LABEL',navigate:'LOOK_BOX'})[fault]??'OK',fault)
    assert.deepEqual(s.api.arrivals,[])
    if(fault!=='navigate') {
      const records=s.policy.observed().slice(n)
      assert.deepEqual(records.map(r=>[r.host,r.method]),[['api',fault==='post'?'POST':'GET']])
      assert.equal(s.w.store.entries('looks')[0].at(-1).refused,1)
    }
    if(result.error) assert.equal(s.policy.lookNow(),undefined)
  }
  assert.deepEqual(s.main.arrivals,Array(4).fill('GET '+home))
})


test('D26 no press on other tabs, maker origins, environments, or during capture, connection or an operation',async t=>{
  const s=await setup(t,{acting:true})
  await s.open()
  const refused=async (page=s.page,step=declaration,code='NO_SHAPE')=>{
    assert.equal((await s.look(page,step)).code,code,'outside the approved step')
    assert.deepEqual(await s.trace(page),none)
  }
  for(const tab of ['player','data']) {
    const page=await s.context.newPage()
    await page.goto(s.main.origin+home)
    await page.evaluate(name=>window.name=name,tab)
    await refused(page)
  }
  await s.open({},s.other.origin+home)
  await refused()
  await s.open()
  await s.page.evaluate(path=>history.pushState({},'',path),home.replace(id(1),id(55)))
  await refused(s.page,declaration,'ENVIRONMENT')
  await s.open()
  await refused(s.page,{...declaration,within:null},'FIRST_LOOK_CHANGED')
  s.setBusy(true)
  await refused()
  s.setBusy(false)
  s.policy.connection(s.page)
  await refused()
  s.policy.endConnection()
  let during
  await assert.rejects(s.policy.captureOne({},async()=>{during=await s.look()},s.page),{code:'NO_SHAPE'})
  assert.equal(during.code,'NO_SHAPE')
  assert.deepEqual(await s.trace(),none)
  assert.equal((await s.look()).code,'OK')
  s.policy.silence()
  assert.equal(s.policy.lookNow(),undefined)
})
test('D26 only the reader can retain a look and an expired run cannot publish one',async t=>{
  const s=await setup(t)
  await s.open()
  const token=s.policy.lookStart(s.page,'A',declaration)
  assert.throws(()=>s.policy.keepLook(token,expected),{code:'LOOK_BOX'},'an unread box was kept')
  s.policy.expire()
  assert.throws(()=>s.policy.keepLook(token,expected),{code:'LOOK_BOX'})
  assert.equal(s.policy.lookNow(),undefined)
  assert.deepEqual(await s.trace(),none)
})
test('P12 every look outcome, key, record and error omits the session, names, address and identifiers',async t=>{
  const s=await setup(t)
  const secrets=['SamplePrivateName','SampleBuild','SampleGeo','SampleCluster','SampleCategory',id(19),...Object.values(ids)]
  for(const [fault,code] of [['','OK'],['double','LOOK_CONTROL'],['twice','LOOK_CONTROL'],['other','LOOK_BOX'],
    ['welcome','ACCOUNT'],['consent','ACCOUNT'],['disabled','LOOK_CONTROL'],['unavailable','LOOK_CONTROL'],
    ['label','LOOK_LABEL'],['needed','LOOK_LABEL'],['navigate','LOOK_BOX'],['post','OK'],['read','OK'],
    ['tenant','ACCOUNT'],['directory','ACCOUNT'],['environment','ACCOUNT']]) {
    const mismatch=['tenant','directory','environment'].includes(fault)
    await s.open({fault,request:['read','post','needed'].includes(fault),reading:mismatch?{[fault]:id(17)}:{}})
    const r=await s.look()
    const err=r.value?failure(()=>live.limitedLeave(s.w,'A',s.page.url(),r.value)):r.error
    const line=outcome(err?'STOPPED':'DONE',err?.code??r.code)
    const records=s.w.store.entries('looks').flat()
    assert.equal(records.at(-1)?.code,mismatch?'OK':code,'missing fixed-word record for '+fault)
    assert.equal(records.at(-1).letter,'A')
    assert.ok(line.includes(' '+code+' '))
    if(err) assert.equal(err.message,code)
    const text=JSON.stringify([s.writes.map(([,value])=>value),line,err,err?.stack,s.w.logs,s.w.results])
    assert.deepEqual(sweep({evidence:text},{refuse:secrets}),[])
    for(const [key] of s.writes) {
      assert.match(key,/^(looks|shapes|outlines):[a-f0-9]{64}$/)
      assert.ok(secrets.every(v=>!key.includes(v)))
    }
    if(fault==='label') assert.equal(records.at(-1).labels.tenant,'doubled')
    if(!fault) assert.deepEqual(records.at(-1).labels,Object.fromEntries(Object.keys(ids).map(k=>[k,'read'])))
  }
})
test('P13 the sign-in look reads the box with no look, shape or outline written',async t=>{
  const s=await setup(t,{silent:true})
  s.g.hisClick()
  await s.open({fault:'read',request:true})
  const r=await s.look()
  assert.equal(r.code,'OK','the sign-in look did not read the box')
  assert.deepEqual(r.value,expected)
  await s.policy.outline(s.page)
  await s.g.readStates()
  assert.deepEqual(s.api.arrivals,[])
  assert.deepEqual(s.writes,[])
  for(const key of ['looks','shapes','outlines']) assert.deepEqual(s.w.store.entries(key),[])
})
