import {webkit,chromium} from './world.mjs'
import {LAUNCH} from './ruler.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const stats=JSON.parse(fs.readFileSync('results.json'))
const {cases}=await import('./words.mjs')
const {cases:old}=await import('../words.mjs')
assert.equal(cases.length,13)
for(const [id,n,,note] of cases){
 const expected=old.find(a=>a[0]===id)[3].replace('Tap CL again.','Tap CL again to go ahead.')
 assert.equal(note,expected)
 for(const d of ['phone','desktop']){
  const s=stats[id+'-'+d]
  assert.equal(s.after.note?.text||'',expected)
  const prev=JSON.parse(fs.readFileSync('../measure/'+id+'-'+d+'-today.json'))
  for(const [k,rect] of Object.entries(prev.controls)){
   assert.deepEqual(s.today.controls[k],rect,n+' '+d+' '+k)
  }
  for(const f of s.frames){
   if(f.below)assert(f.change.duration<0)
   else assert.equal(f.change.duration,0)
   for(const [k,rect] of Object.entries(s.before.controls)){
    if(!f.below||!/^((sel-)?portion-|span-range|scope-)/.test(k))assert.deepEqual(f.after.controls[k],rect)
   }
   assert.equal(f.after.covered.length,0)
  }
 }
}
for(const d of ['phone','desktop']){
 for(const [from,to] of [['separate','overlap'],['skip','reach'],['open','morning'],['all','tuesday'],['calendar','calendarbalance'],['open','balance'],['group','groupbalance']]){
  assert.deepEqual(stats[from+'-'+d].after.controls,stats[to+'-'+d].after.controls)
 }
}
const latest=JSON.parse(fs.readFileSync('current.json'))
const files=fs.readdirSync('.').filter(n=>n.endsWith('.png'))
const expectedNow=files.filter(n=>n.startsWith('now-')&&!n.includes('document-two')).sort()
assert.equal(expectedNow.length,22)
for(const d of ['phone','desktop']){
 for(const [id,,,note] of cases){
   const s=latest[id+'-'+d]
   if(!s){assert(['group','groupbalance','skip','reach'].includes(id));continue}
   assert.equal(s.after.note?.text||'',note)
   for(const f of s.frames){
    assert.deepEqual(f.after.controls,s.before.controls)
    assert(f.photo.marks.some(m=>m.s.includes('named')))
    assert.equal(f.change.leave,0)
    assert.equal(f.change.duration,0)
   }
 }
 for(const [from,to] of [['separate','overlap'],['open','morning'],['all','tuesday'],['calendar','calendarbalance'],['open','balance']]){
   assert.deepEqual(latest[from+'-'+d].after.controls,latest[to+'-'+d].after.controls)
 }
}
for(const historical of [false,true])
for(const engine of [webkit,chromium]){
 const isMobile=engine===webkit, b=await engine.launch(isMobile?{}:LAUNCH)
 try{
 const p=await b.newPage({viewport:isMobile?{width:402,height:874}:{width:1229,height:740},deviceScaleFactor:2,isMobile,hasTouch:isMobile})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(new URL(historical?'five.html':'../index.html',import.meta.url).href)
 p.setDefaultTimeout(4500)
 const press=async locator=>isMobile?locator.tap():locator.click()
 assert.equal(await p.locator('section.case').count(),13)
 assert.equal(await p.locator('nav a').count(),historical?5:2)
 const info=await p.evaluate(async ()=>{
  const imgs=[...document.querySelectorAll('figure img')]
  await Promise.all(imgs.map(i=>i.decode()))
  const text=document.querySelector('main').textContent
  return {sources:[...new Set(imgs.map(i=>i.getAttribute('src').split('/').pop()))].sort(),roles:text.match(/(?:Piston|Ranger|Saber)(?! \((?:member|admin)\))/g),anchors:[...document.links].filter(a=>!document.querySelector(a.hash)).length}
 })
 if(historical)assert.deepEqual(info.sources,files.filter(s=>!s.startsWith('now-')).sort())
 else {assert.deepEqual(info.sources.filter(s=>s.startsWith('now-')),expectedNow);assert.equal(await p.locator('#q1,#q2,#q3').count(),0);assert(!info.sources.some(s=>s.includes('balance-B')||s.includes('linesB')))}
 assert.match(await p.locator('#q4').textContent(),/Hold the empty day/)
 assert.equal(info.roles,null)
 assert.equal(info.anchors,0)
 const widths=isMobile?[402,375,320,402]:[1229,740,900,1536,1229]
 for(const width of widths){
  await p.setViewportSize({width,height:isMobile?874:740})
  for(const dev of ['phone','desktop']){
   await p.evaluate(dev=>document.querySelector('#q4 [data-view='+dev+']').click(),dev)
   const fail=await p.evaluate(()=>{
    const nodes=[...document.querySelectorAll('figure,section,.choice,.head,nav a,main,figcaption,figure img,.modes,summary,h2,h3')]
    return nodes.filter(n=>n.clientWidth&&(n.scrollWidth>n.clientWidth+1||n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left<0)).map(n=>[n.tagName,n.className,n.textContent.slice(0,25)])
   })
   assert.deepEqual(fail,[],JSON.stringify({width,dev,fail}))
  }
 }
 await p.reload()
 assert.equal(await p.locator('main').getAttribute('data-viewing'),'phone')
 for(let i=historical?1:4;i<=5;i++){
  await press(p.locator('nav a[href="#q'+i+'"]'))
  await p.waitForFunction(i=>location.hash==='#q'+i,i)
  if(i<5){
   for(const d of ['desktop','phone']){
    await press(p.locator('#q'+i+' [data-view='+d+']'))
    assert(await p.locator('#q'+i+' .choice figure.'+d).first().isVisible())
    assert(!await p.locator('#q'+i+' .choice figure.'+(d==='phone'?'desktop':'phone')).first().isVisible())
   }
  }
 }
 await press(p.locator('#q5 a'))
 await press(p.locator('#open figure.phone button').first())
 await p.locator('#ovimg').waitFor()
 await press(p.locator('#zoom'))
 assert(await p.locator('#ovimg.large').isVisible())
 await press(p.locator('#zoom'))
 if(isMobile)await press(p.locator('#ovclose'));else await p.keyboard.press('Escape')
 await p.locator('#ov').waitFor({state:'hidden'})
 assert.deepEqual(errors,[])
 console.log(engine.name(),historical?'five':'current',info.sources.length,'pictures, 13 cases, links, widths, both modes, zoom OK')
 }finally{await b.close()}
}