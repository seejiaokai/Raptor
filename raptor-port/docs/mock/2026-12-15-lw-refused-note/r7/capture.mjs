
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
process.env.C379_BUILD='D:/raptor-work/409/build'
process.env.C379_PORT='4409'
const {newWorld,chromium,webkit,ORIGIN,gridTo,cellOf,foldManning,sleep}=await import('../r5/world.mjs')
const {LAUNCH,measureParts}=await import('../r5/ruler.mjs')
const mon='2026-02-09',tue='2026-02-10',wed='2026-02-11', r='bane', today='2026-01-05'
let p, phone, errors, sheet, device
const item=id=>p.getByTestId(id).filter({visible:true})
const press=async id=>{const e=typeof id==='string'?item(id):id; await (phone?e.tap():e.click())}
async function sign(admin=false){
 await p.goto(ORIGIN+'/')
 await p.locator('#luser').waitFor()

 await p.fill('#luser',admin?'ad':'us');await p.fill('#lpass',admin?'a':'us')
 await press(p.locator('#loginForm button[type=submit]'))
 await p.waitForSelector('#vWeek .day',{state:'attached'})

 const link=p.getByText('Leave War',{exact:true}).filter({visible:true})
 if(!await link.count())await press(p.locator('#burger'))
 await press(link.first())
 await item('cell-bane-'+tue).waitFor()
 await sleep(500)
 assert.equal(await item('lw-tab-approvals').count(),admin?1:0)
}
async function grid(){
 await foldManning(p)
 await gridTo(p,r,'2026-02-06')
}
async function open(date=tue){
 await press('cell-bane-'+date)
 await item('bid-LL').waitFor()
 await sleep(500)
}
async function setSecond(){
 const top=p.locator('#topnav a[data-page=admin]:visible')
 if(await top.count())await press(top)
 else {await press(p.locator('#burger'));await press(p.locator('#drawerNav a[data-page=admin]'))}
 if(!await p.locator('#accFind').isVisible())await press(p.locator('button.adm-cat:visible').filter({hasText:/Users/}).first())
 await p.fill('#accFind','Piston')
 const row=p.locator('.acc-row[data-person=pump] .acc-tap:visible')
 await press(row)
 assert.equal(await p.inputValue('#accGiveRole'),'main')
 await p.fill('#accGiveName','piston@example.invalid')
 await press(p.locator('#accGive'))
 await p.locator('[data-testid=dot-signin-pump][title="Can sign in"]').first().waitFor()
 console.log('member',await row.innerText())
 await sign(true)
 await press('lw-tab-balances')
 const cl=item('bal-CL-pump')
 await cl.waitFor()
 console.log('bal',await cl.evaluate(e=>e.outerHTML))
 await cl.fill('0');await cl.press('Enter')
 await press('lw-tab-grid');await grid()
 await press('cell-pump-'+tue)
 await item('bid-CL-left').waitFor()
 assert.equal(await item('bid-CL-left').innerText(),'−1')
 await press('bid-cancel');await sheet.waitFor({state:'hidden'})
}
async function drag(){
 const ids=['pump','bane'].map(i=>'cell-'+i+'-'+tue)
 await item(ids[0]).evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}))
 await sleep(300)
 const [a,b]=await p.evaluate(ids=>ids.map(id=>{
  const e=document.querySelector('[data-testid="'+id+'"]'),r=e.getBoundingClientRect()
  const x=r.x+r.width/2,y=r.y+r.height/2
  if(!e.contains(document.elementFromPoint(x,y)))throw Error('grid covered '+id+' '+x+' '+y)
  return {x,y}
 }),ids)
 
 await p.mouse.move(a.x,a.y);await p.mouse.down()
 await p.mouse.move(a.x+6,a.y)
 await p.mouse.move(b.x,b.y,{steps:6})
 await p.mouse.up()
 await item('select-sheet').waitFor()
 await sleep(450)
 console.log(await sheet.innerText())
}
async function scene(){
 await sign(true)
 await setSecond()
 await sign()
 await grid()
 const dates=[tue]
 assert.deepEqual(await cellOf(p,r,tue),[])
 await open()
 await press('bid-LL')
 await sheet.waitFor({state:'hidden'})
 await sleep(400)
 async function verify(state){
  for(const d of dates){
   const c=await cellOf(p,r,d)
   console.log(d,c)
   assert.equal(c.length,1)
   assert.match(c[0].cls,/k-ll/);assert(c[0].cls.includes('s-'+state))
   assert.match(c[0].cls,/whole/)
  }
 }
 await verify('w')
 await sign(true)
 await press('lw-tab-approvals')
 await item('approvals-page').waitFor()
 const line=item('appr-line-bane').filter({has:item('appr-dates').filter({hasText:/10 Feb/})})
 console.log('requested',await line.allInnerTexts())
 assert.equal(await line.count(),1)
 assert.match(await line.innerText(),/Ranger/);assert.match(await line.innerText(),/LL/)
 assert.match(await line.innerText(),/10 Feb ›[\s\S]*1 day/)
 await press(line.getByTestId('appr-refuse'))
 await sleep(400)
 await press('lw-tab-grid')
 await grid()
 await verify('r')
  assert.deepEqual(await cellOf(p,'pump',tue),[])
  await drag()
  assert.equal(await item('sel-who').innerText(),'Piston, Ranger')
  assert.equal(await item('sel-span').innerText(),'10 Feb · 1 day')
  assert.equal(await item('sel-approve-tick').getAttribute('aria-checked'),'true')
  const baseline=await measure()
  const before=await item('sel-CL').boundingBox()
  await press('sel-CL')
  assert.equal(await item('sel-note').innerText(),groupWarning)
  assert.deepEqual(await item('sel-CL').boundingBox(),before)
  await draw(baseline)
  await press('sel-CL')
  await sheet.waitFor({state:'hidden'})
  for(const who of ['pump',r]){
   const after=await cellOf(p,who,tue)
   console.log(who,after)
   assert(after.some(c=>c.text==='CL'&&c.cls.includes('s-a')))
  }
  return
}
import {warning,cases,groupWarning,base,withLoss} from '../r5/words.mjs'
let source,emptyRow
const results=fs.existsSync('current.json')?JSON.parse(fs.readFileSync('current.json','utf8')):{}
const words=id=>cases.find(c=>c[0]===id)[3]
async function settle(){
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
}
async function clean(){
 await sheet.evaluate(e=>{
  e.querySelector('[data-added]')?.remove()
  const msg=e.querySelector('[data-testid=span-note],[data-testid=sel-note]')
  if(msg)msg.style.removeProperty('display')
  e.querySelectorAll('[data-draw409]').forEach(n=>n.remove())
  e.querySelectorAll('[data-original409]').forEach(n=>{n.style.display=n.dataset.original409;delete n.dataset.original409})
  document.querySelector('#dim409')?.remove()
 })
}
async function prepare(){
 if(!phone)await p.mouse.move(1,1)
 await sheet.evaluate(e=>{
  document.activeElement?.blur()
  if(document.getElementById('dim409'))return
  const cover=document.createElement('div')
  cover.id='dim409'
  cover.style.cssText='position:fixed;inset:0;background:#080b0ff5;pointer-events:none;z-index:'+(Number(getComputedStyle(e).zIndex)-1)
  e.before(cover)
 })
 await sleep(100)
}
async function measure(){
 await settle()
 return sheet.evaluate(e=>{
  const rect=n=>{const {x,y,width,height}=n.getBoundingClientRect();return [x,y,width,height]}
  const part=s=>rect(e.querySelector(s))
  const all=s=>[...e.querySelectorAll(s)]
  const controls=Object.fromEntries(all('.bp-dur button,.lv-grid button,.bp-extra button').map(b=>{
   const [x,y,w,h]=rect(b)
   if(w<1||h<1)throw Error('empty '+b.outerHTML)
   return [b.dataset.testid||b.innerText,rect(b)]
  }))
  const covered=all('.bp-dur button,.lv-grid button,.bp-extra button').filter(b=>{
   const [x,y,w,h]=rect(b);return !b.contains(document.elementFromPoint(x+w/2,y+h/2))
  }).map(b=>b.dataset.testid||b.innerText)
  const msg=e.querySelector('[data-testid=replacement]')
  let note=null
  if(msg){
   const {color,fontSize,fontWeight,lineHeight}=getComputedStyle(msg.firstElementChild)
   const range=document.createRange();range.selectNodeContents(msg.firstElementChild)
   const lines=[...range.getClientRects()].filter(t=>t.width>0).map(t=>[t.left,t.top,t.right,t.bottom])
   const bb=msg.getBoundingClientRect()
   for(const [l,t,r,b] of lines){
    if(l<bb.left-1||r>bb.right+1||t<bb.top-1||b>bb.bottom+1||!msg.contains(document.elementFromPoint(l+2,t+4)))throw Error('note clipped')
   }
   note={box:rect(msg),text:msg.firstElementChild.innerText,color,fontSize,fontWeight,lineHeight,lines,gap:part('.lv-grid')[1]-bb.bottom}
  }
  return {placed:e.querySelector('.bp-placed')?rect(all('.bp-placed').find(n=>n.getBoundingClientRect().width>0)):null,viewport:[innerWidth,innerHeight,visualViewport.scale],sheet:rect(e),scroll:[e.scrollTop,e.scrollHeight,e.clientHeight],
   header:part('.bidsheet-hd'),actions:e.querySelector('.bp-acts')?part('.bp-acts'):null,remarks:e.querySelector('.bp-words')?part('.bp-words'):null,duration:part('.bp-dur'),leave:part('.lv-grid'),below:part('.bp-extra'),controls,covered,note}
 })
}
async function insert(text,below=false){
 await sheet.evaluate((e,{source,text,below})=>{
  e.querySelector('[data-added]')?.remove()
  const orig=e.querySelector('[data-testid=span-note],[data-testid=sel-note]')
  if(orig)orig.style.display='none'
  if(!text)return
  const temp=document.createElement('template');temp.innerHTML=source
  const msg=temp.content.firstElementChild
  msg.dataset.testid='replacement'
  const part=document.createElement('span');part.textContent=text
  msg.replaceChildren(part)
  Object.assign(msg.style,{display:'grid',width:'100%',position:'relative'})
  if(below){
   msg.dataset.added='note'
   e.querySelector('.lv-grid').before(msg)
  }else{
   const row=document.createElement('div')
   row.className='bidsheet-row';row.dataset.added='note'
   row.append(msg);e.querySelector('.bp-dur').before(row)
  }
 },{source,text,below})
}

const sel=id=>'[data-testid="'+id+'"]'
const save=()=>fs.writeFileSync('current.json',JSON.stringify(results,null,2))
async function photo(name,clip,spots=[]){
 const marks=await p.evaluate(({spots,clip})=>{
  const marks=[]
  for(const [s,kind] of spots){
   const nodes=[...document.querySelectorAll(s)].filter(n=>n.getBoundingClientRect().width>0)
   if(!nodes.length)throw Error('missing '+s)
   const a=nodes.map(n=>n.getBoundingClientRect())
   const x=Math.min(...a.map(r=>r.x)), y=Math.min(...a.map(r=>r.y)),right=Math.max(...a.map(r=>r.right)),bottom=Math.max(...a.map(r=>r.bottom))
   if(x<clip.x||y<clip.y||right>clip.x+clip.width||bottom>clip.y+clip.height)throw Error('outside '+JSON.stringify({s,x,y,right,bottom,clip}))
   const el=document.createElement('div')
   const pad=kind==='grid'?1:s.startsWith('.daylist')||s.startsWith('.bp-placedline')?1.5:3
   el.className='focus409'
   el.style.cssText='pointer-events:none;position:fixed;box-sizing:border-box;z-index:2147483646;border-radius:5px;border:2px '+(kind==='new'?'solid #ffd44f':'dashed #c5eafa')
   if(s.startsWith('.bp-placedline')||s.startsWith('.daylist'))el.style.borderWidth='1px'
   Object.assign(el.style,{left:x-pad+'px',top:y-pad+'px',width:right-x+2*pad+'px',height:bottom-y+2*pad+'px'})
   document.body.append(el)
   marks.push({s,kind,x,y,right,bottom})
  }
  return marks
 },{spots,clip})
 const file='now-'+name+'-'+device
 const png=await p.screenshot({clip,path:file+'.png'})
 assert.equal(png.readUInt32BE(16),clip.width*2);assert.equal(png.readUInt32BE(20),clip.height*2)
 await p.evaluate(()=>document.querySelectorAll('.focus409').forEach(n=>n.remove()))
 return {file,clip,marks}
}
function check(a,b,below=false){
 const dy=b.duration[1]-a.duration[1]
 if(!below)assert.equal(dy,0)
 else assert(dy<0)
 assert.deepEqual(b.duration,[a.duration[0],a.duration[1]+dy,...a.duration.slice(2)])
 assert.deepEqual(a.leave,b.leave)
 assert.deepEqual(a.below,b.below)
 assert.deepEqual(Object.keys(a.controls),Object.keys(b.controls))
 assert(Object.keys(a.controls).length>=12)
 for(const [key,v] of Object.entries(a.controls)){
  const diff=/portion-|span-range|scope-|span-day-|span-picker/.test(key)?dy:0
  assert.deepEqual(b.controls[key],[v[0],v[1]+diff,...v.slice(2)],key)
 }
 assert.equal(a.sheet[1]+a.sheet[3],b.sheet[1]+b.sheet[3])
 assert.deepEqual(b.covered,[])
 assert.equal(b.viewport[2],1)
 return {top:b.sheet[1]-a.sheet[1],duration:dy,leave:b.leave[1]-a.leave[1],bottom:b.below[1]-a.below[1]}
}
async function snap(name,spots){
 await settle()
 const b=await sheet.boundingBox()
 const y=Math.floor(b.y)-7
 const clip={x:phone?6:328,y,width:phone?390:574,height:p.viewportSize().height-8-y}
 results[name+'-'+device]={photo:await photo(name,clip,spots),after:await measure()}
 save()
}

async function draw(baseline){
 await prepare()
 const prior=JSON.parse(fs.readFileSync('../r6/current.json'))['group-lines-'+device].after
 check(baseline,prior)
 // Use the original alternative verbatim, putting the shared instruction on its own line.
 const message="Piston goes to −1 CL.\nRanger goes to −1 CL and loses his refused LL.\nTap CL again to go ahead."
 const original=fs.readFileSync('../r4/current.mjs','utf8')
 assert(original.includes(message.replace('.\nTap','. Tap').replace('\n','\\n')))
 source=await item('sel-note').evaluate(e=>e.outerHTML)
 await insert(message)
 await item('replacement').evaluate(e=>e.style.whiteSpace='pre-line')
 const after=await measure()
 check(prior,after)
 assert.equal(after.note.text,message)
 assert.equal(after.note.lines.length,3)
 assert.equal(after.note.color,prior.note.color)
 assert.equal(after.note.fontSize,prior.note.fontSize)
 assert.equal(after.note.lines[0][0],after.note.lines[1][0])
 assert(after.note.box[1]+after.note.box[3]<after.duration[1])
 assert.equal(await item('sel-note').count(),0)
 await snap('groupbalance-lines',[[sel('replacement')],[sel('sel-CL')]])
 assert.deepEqual(results['groupbalance-lines-'+device].after,after)
 console.log(device,after.note,check(prior,after))
 await clean()
}
let failures=0
for (device of (process.env.DEVICES||'phone desktop').split(' ')){
 source=null;phone=device==='phone'
 const browser=await (phone?webkit.launch():chromium.launch(LAUNCH))
 try{
 for(const kind of ['group']){
 if(!phone&&kind==='tall')continue
 console.log(device,kind)
 const w=await newWorld(browser,{phone,scale:2});p=w.page; errors=w.errors
 p.setDefaultTimeout(8000)
 p.on('pageerror',console.error); p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.clock.setFixedTime(new Date('2026-01-05T01:15:00Z'))
 sheet=p.locator('.bidsheet:visible')
 try{await scene();assert.deepEqual(errors,[])}
 catch(e){console.error(errors,(await p.locator('body').innerText()).slice(0,460),await sheet.allInnerTexts());console.error(e);failures++}
 finally{await w.context.close()}
 }
 }finally{await browser.close()}
}
assert.equal(failures,0)



