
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
async function sign(admin=false,third=false){
 await p.goto(ORIGIN+'/')
 await p.locator('#luser').waitFor()

 await p.fill('#luser',admin?'ad':third?'cinch@example.invalid':'us');await p.fill('#lpass',admin?'a':'us')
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
async function addMember(third=false){
 const top=p.locator('#topnav a[data-page=admin]:visible')
 if(await top.count())await press(top)
 else {await press(p.locator('#burger'));await press(p.locator('#drawerNav a[data-page=admin]'))}
 if(!await p.locator('#accFind').isVisible())await press(p.locator('button.adm-cat:visible').filter({hasText:/Users/}).first())
 const id=third?'snap':'pump'
 await p.fill('#accFind',third?'Cinch':'Piston')
 const row=p.locator('.acc-row[data-person='+id+'] .acc-tap:visible')
 await press(row)
 assert.equal(await p.inputValue('#accGiveRole'),'main')
 await p.fill('#accGiveName',third?'cinch@example.invalid':'piston@example.invalid')
 await press(p.locator('#accGive'))
 await p.locator('[data-testid=dot-signin-'+id+'][title="Can sign in"]').first().waitFor()
 console.log('member',await row.innerText())
 await sign(true)
 if(third)return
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
async function drag(third=false){
 const ids=[third?'snap':'pump','bane'].map(i=>'cell-'+i+'-'+tue)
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
import {cases,groupWarning} from '../r5/words.mjs'
const old=JSON.parse(fs.readFileSync('../r5/current.json'))
const results={}
let source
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

async function captureToday(one){
 await prepare()
 const e=one?item('bid-placed'):item('sel-who')
 const bb=await sheet.boundingBox(),spot=await e.boundingBox()
 const actions=await sheet.locator('.bp-acts').boundingBox()
 const y=Math.floor(bb.y)-7
 const clip={x:phone?6:328,y,width:phone?390:574,height:Math.ceil(actions.y+actions.height+5)-y}
 const file='now-'+(one?'one':'two')+'-today-'+device+'.png'
 const css=await e.evaluate(n=>{const saved=n.style.cssText;n.style.outline='1.5px dashed #c5eafa';n.style.outlineOffset='1px';return saved})
 assert.deepEqual(await e.boundingBox(),spot)
 const png=await p.screenshot({clip,path:file})
 assert.equal(png.readUInt32BE(16),clip.width*2);assert.equal(png.readUInt32BE(20),clip.height*2)
 results[file]={clip,spot,text:await sheet.innerText()}
 await e.evaluate((n,css)=>n.style.cssText=css,css)
 await clean()
}
async function closeGroup(){
 await clean();await press('sel-cancel');await sheet.waitFor({state:'hidden'})
}
async function refused(id,name,kind,half){
 await sign(false,half);await grid()
 const key='cell-'+id+'-'+tue
 assert.deepEqual(await cellOf(p,id,tue),[])
 await press(key);await item('bid-OL').waitFor()
 if(half)await press('portion-pm')
 await press('bid-'+kind)
 await sheet.waitFor({state:'hidden'})
 const verify=async state=>{
   const cells=await cellOf(p,id,tue)
   console.log(name,cells)
   assert.equal(cells.length,1);assert.equal(cells[0].text,kind)
   assert.match(cells[0].cls,half?/\bbot\b/:/whole/)
   assert(cells[0].cls.includes('s-'+state))
 }
 await verify('w')
 await sign(true);await press('lw-tab-approvals')
 const row=item('appr-line-'+id).filter({hasText:/10 Feb/})
 await row.waitFor()
 const t=await row.innerText()
 assert(t.includes(name)&&t.includes(kind))
 assert.match(t,half?/10 Feb,? PM[\s\S]*0\.5 day/:/10 Feb ›[\s\S]*1 day/)
 await press(row.getByTestId('appr-refuse'))
 await press('lw-tab-grid');await grid()
 await verify('r')
 await press(key);await item('bid-placed').waitFor();await settle()
 const text=await item('bid-placed').innerText()
 console.log('One person',text)
 assert.equal(text,'Placed '+name+' · Mon 5 Jan, 09:15 · Refused Saber · Mon 5 Jan, 09:15')
 if(!half)await captureToday(true)
 const html=await item('bid-placed').evaluate(e=>e.outerHTML)
 await press('bid-cancel');await sheet.waitFor({state:'hidden'})
 return {id,name,kind,half,html,text}
}
async function selection(third=false){
 await drag(third)
 const names=await item('sel-who').innerText()
 assert.equal(names,third?'Cinch, Piston, Ranger':'Piston, Ranger')
 assert.equal(await item('sel-span').innerText(),'10 Feb · 1 day')
 assert.equal(await item('sel-approve-tick').getAttribute('aria-checked'),'true')
 assert.equal(await item('sel-portion-full').getAttribute('aria-pressed'),'true')
 assert(!/Placed|Refused/i.test(await sheet.innerText()))
 assert.equal(await sheet.locator('.bp-placedline').count(),0)
 return measure()
}
async function draw(name,base,rows,text){
 await prepare()
 await insert(text)
 if(name==='three')await item('replacement').evaluate(n=>n.style.textWrap='balance')
 const noteOnly=await measure()
 check(base,noteOnly)
 if(name!=='three'){
   const q4=old[(name==='pair'?'group':'groupbalance')+'-'+device].after
   check(q4,noteOnly)
   assert.deepEqual(q4.note,noteOnly.note)
 }
 await sheet.evaluate((e,{rows,tue})=>{
   let wrapper
   for(const {html,id,kind,half} of rows){
     const tmp=document.createElement('template')
     tmp.innerHTML=html
     const original=tmp.content.firstElementChild
     if(!wrapper){
       wrapper=original.cloneNode(false)
       wrapper.removeAttribute('data-testid')
       wrapper.dataset.draw409='refusals'
       wrapper.style.marginBottom='6px'
       e.querySelector('.bidsheet-hd').after(wrapper)
     }
     const line=original.querySelector('.bp-placedline')
     const cell=document.querySelector('[data-testid=cell-'+id+'-'+tue+'] .c.s-r')
     if(!cell||cell.innerText.trim()!==kind)throw Error('missing refusal '+id)
     const chip=document.createElement('span'),prefix=document.createElement('span')
     chip.textContent=kind
     Object.assign(chip.style,{display:'inline',color:'var(--ink-2)',background:getComputedStyle(cell).backgroundColor,borderRadius:'3px',fontWeight:'700',fontSize:'11px',lineHeight:'inherit',boxShadow:'inset 0 0 0 1px var(--ink-3)',padding:'0 4px',textDecoration:'line-through'})
     prefix.style.whiteSpace='nowrap';prefix.append(chip)
     if(half)prefix.append(' (PM)')
     line.prepend(prefix,' · ');wrapper.append(line)
   }
 },{rows,tue})
 const after=await measure(),delta=check(noteOnly,after)
 check(base,after)
 assert(delta.top<0)
 assert.equal(after.note.text,text)
 assert(after.note.box[1]+after.note.box[3]<after.duration[1])
 assert.equal(after.scroll[0],0);assert.equal(after.scroll[1],after.scroll[2])
 assert.equal(await sheet.locator('.note.warn:visible').count(),1)
 const lines=await sheet.locator('.bp-placedline').allInnerTexts()
 assert.deepEqual(lines,rows.map(r=>r.kind+(r.half?' (PM)':'')+' · '+r.text))
 const marks=await sheet.evaluate((e,multiple)=>{
   const a=e.querySelector('.bp-placed')
   const rect=x=>{const {x:left,y,width,height}=x.getBoundingClientRect();return [left,y,width,height]}
   const list=[a,e.querySelector('[data-testid=replacement]')]
   if(!multiple)list.push(e.querySelector('[data-testid=sel-CL]'))
   const boxes=list.map(rect)
   for(const [i,n] of list.entries()){
     n.style.outline=(i===0?'1px':'2px')+' dashed #c5eafa'
     n.style.outlineOffset='1px'
     if(i<2)n.style.borderRadius='4px'
     if(String(rect(n))!==String(boxes[i]))throw Error('moved')
   }
   if(a.getBoundingClientRect().top<e.querySelector('.bidsheet-hd').getBoundingClientRect().bottom||a.getBoundingClientRect().bottom>a.nextElementSibling.getBoundingClientRect().top)throw Error('overlap')
   for(const span of a.querySelectorAll('.bp-placedline')){
     if(span.scrollWidth>span.clientWidth+1||!span.querySelector('.bp-no'))throw Error('line clipped')
   }
   return boxes
 },name==='three')
 assert.deepEqual(after,await measure())
 const y=Math.floor(after.sheet[1])-7
 const clip={x:phone?6:328,y,width:phone?390:574,height:p.viewportSize().height-8-y}
 assert(y>0)
 const file='now-'+name+'-'+device+'.png'
 const png=await p.screenshot({clip,path:file})
 assert.equal(png.readUInt32BE(16),clip.width*2);assert.equal(png.readUInt32BE(20),clip.height*2)
 results[name+'-'+device]={base,noteOnly,after,lines,delta,file,clip,marks}
 console.log(file,lines,delta)
 save()
 await clean()
}
async function scene(){
 await sign(true)
 await addMember()
 const ranger=await refused('bane','Ranger','LL',false)
 assert.deepEqual(await cellOf(p,'pump',tue),[])
 const base=await selection()
 await captureToday(false)
 // Take the real warning as a template, then reopen the selection before the first picture.
 await press('sel-CL');assert.equal(await item('sel-note').innerText(),groupWarning)
 source=await item('sel-note').evaluate(e=>e.outerHTML)
 await closeGroup()
 check(base,await selection())
 await draw('pair',base,[ranger],words('group'))
 await press('sel-CL');assert.equal(await item('sel-note').innerText(),groupWarning)
 await draw('both',base,[ranger],words('groupbalance'))
 await closeGroup()
 await addMember(true)
 const cinch=await refused('snap','Cinch','OL',true)
 assert.deepEqual(await cellOf(p,'pump',tue),[])
 const three=await selection(true)
 check(base,three)
 await draw('three',three,[cinch,ranger],"Placing leave replaces Cinch's refused OL (PM) and Ranger's refused LL")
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




