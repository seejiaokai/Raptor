
import {webkit,chromium} from './ruler.mjs'
import {LAUNCH} from './ruler.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const stats=JSON.parse(fs.readFileSync('current.json'))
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
const latest=stats
const files=fs.readdirSync('.').filter(n=>n.endsWith('.png')&&n.startsWith('now-'))
for(const d of ['phone','desktop']){
 const sample=key=>stats[key+'-'+d]
 assert.equal(sample('height').diff,d==='phone'?2:1)
 for(const f of sample('separate').frames)assert.deepEqual(f.after,sample('separate').today)
 for(const id of ['separate','overlap']){
  assert.deepEqual(sample(id).frames.map(f=>f.variant),['A','B'])
  for(const f of sample(id).frames)assert.equal(f.photo.marks.filter(m=>m.kind==='new').length,f.variant==='A'?1:0)
 }
 assert.equal(sample('two').facts.length,2)
 for(const id of ['balance','calendarbalance']){
  const {note,controls}=sample(id).after
  const cl=controls['bid-CL'][1]-note.box[1]-note.box[3]
  console.log(d,id,'first row',note.gap,'CL',cl)
  if(d==='phone'){
    assert.equal(Math.round(note.gap),id==='balance'?40:417)
    assert.equal(Math.round(cl),id==='balance'?74:451)
  }
 }
 assert.equal(sample('separate').today.sheet[3],323)
 for(const key of ['calendar','calendarbalance',...cases.map(c=>c[0])]){
  const s=sample(key)
  assert.deepEqual(s.before.controls,s.after.controls)
  assert.deepEqual(s.after.covered,[])
  if(s.after.note)assert(s.after.note.box[1]+s.after.note.box[3]<=s.after.duration[1])
  else assert.deepEqual(s.after,s.today)
  if(!['skip','reach','group','groupbalance'].includes(key))assert(s.after.placed)
  assert(s.real)
 }
}
assert.equal(stats.tall.full.scroll[0]-stats.tall.am.scroll[0],23)
assert.deepEqual(stats.tall.full.controls,stats.tall.am.controls)
assert.deepEqual(stats.tall.back,{top:0,duration:0,leave:0,bottom:0})
for(const engine of [webkit,chromium]){
 const isMobile=engine===webkit, b=await engine.launch(isMobile?{}:LAUNCH)
 try{
 const p=await b.newPage({viewport:isMobile?{width:402,height:874}:{width:1229,height:740},deviceScaleFactor:2,isMobile,hasTouch:isMobile})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(new URL('../index.html',import.meta.url).href)
 p.setDefaultTimeout(4500)
 const press=async locator=>isMobile?locator.tap():locator.click()
 assert.equal(await p.locator('section.case').count(),13)
 assert.equal(await p.locator('nav a').count(),6)
 const info=await p.evaluate(async ()=>{
  const imgs=[...document.querySelectorAll('figure img')]
  await Promise.all(imgs.map(i=>i.decode()))
  const text=document.querySelector('main').textContent
  return {sources:[...new Set(imgs.map(i=>i.getAttribute('src').split('/').pop()))].sort(),roles:text.match(/(?:Piston|Ranger|Saber)(?! \((?:member|admin)\))/g),anchors:[...document.links].filter(a=>!document.querySelector(a.hash)).length}
 })
 const listed=files.filter(f=>!/^now-calendar(balance)?-today-/.test(f)&&!/^now-tall-.*desktop/.test(f)).sort()
 assert.deepEqual(info.sources,listed)
 assert.equal(await p.locator('#q6 .choice').count(),2)
 assert.equal(await p.locator('nav.answered a').count(),4)
 const body=await p.locator('main').textContent()
 assert(!/losing a bid|without a window|D[0-9]{4}|five\.html/.test(body))
 assert.match(body,/40 px.*417 px/)
 assert.match(body,/till 10 Feb” starts ticked/)
 assert.match(body,/Only the person whose refused bid is replaced/)
 assert.equal(info.roles,null)
 assert.equal(info.anchors,0)
 const widths=isMobile?[402,375,320,402]:[1229,740,900,1536,1229]
 for(const width of widths){
  await p.setViewportSize({width,height:isMobile?874:740})
  for(const dev of ['phone','desktop']){
   await p.evaluate(dev=>document.querySelector('#q6 [data-view='+dev+']').click(),dev)
   const fail=await p.evaluate(()=>{
    const nodes=[...document.querySelectorAll('figure,section,.choice,.head,nav a,main,figcaption,figure img,.modes,summary,h2,h3')]
    return nodes.filter(n=>n.clientWidth&&(n.scrollWidth>n.clientWidth+1||n.getBoundingClientRect().right>innerWidth+1||n.getBoundingClientRect().left<0)).map(n=>[n.tagName,n.className,n.textContent.slice(0,25)])
   })
   assert.deepEqual(fail,[],JSON.stringify({width,dev,fail}))
  }
 }
 await p.reload()
 await p.evaluate(()=>scrollTo(0,0))
 const lines=await p.locator('nav a').evaluateAll(links=>links.map(a=>Math.round((a.clientHeight-parseFloat(getComputedStyle(a).paddingTop)-parseFloat(getComputedStyle(a).paddingBottom))/parseFloat(getComputedStyle(a).lineHeight))))
 console.log('lines',lines)
 if(!isMobile) await press(p.locator('#q6 [data-view=desktop]'))
 for(const spot of ['top','q6','both']){
  const loc=spot==='top'?'main':spot==='both'?'#both':'#q6 .choices'
  await p.locator(loc).evaluate(e=>e.scrollIntoView({block:'start'}))
  await p.screenshot({path:'check-'+spot+'-'+(isMobile?'phone':'desktop')+'.png',scale:'device'})
 }
 await p.evaluate(()=>scrollTo(0,0))
 if(!isMobile) await press(p.locator('#q6 [data-view=phone]'))
 assert.deepEqual(lines,[1,1,1,1,1,1])
 assert.equal(await p.locator('main').getAttribute('data-viewing'),'phone')
 for(const id of ['q6','q5','balance','both','document','group']){
   await press(p.locator('nav a[href="#'+id+'"]'))
   await p.waitForFunction(id=>location.hash==='#'+id,id)
   assert(Math.abs((await p.locator('#'+id).boundingBox()).y)<3)
   if(id==='q5')continue
   for(const d of ['desktop','phone']){
    await press(p.locator('#'+id+' [data-view='+d+']'))
    const area=p.locator('#'+id)
    assert(await area.locator('figure.'+d).first().isVisible())
    assert(!await area.locator('figure.'+(d==='phone'?'desktop':'phone')).first().isVisible())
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
 console.log(engine.name(),'current',info.sources.length,'pictures, 13 cases, links, widths, both modes, zoom OK')
 }finally{await b.close()}
}
