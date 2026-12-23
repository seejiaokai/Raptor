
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
async function attachInvite(){
 const pick=p.waitForEvent('filechooser')
 await press(sheet.locator('.docbtn:visible'))
 await (await pick).setFiles('D:/raptor-work/405/page/wedding-invite.png')
 await sheet.locator('.docchip .docname:visible').waitFor()
 assert.equal(await sheet.locator('.docchip .docname:visible').innerText(),'wedding-invite.png')
}
async function scene(kind,wholeOnly=false){
 if(kind==='calendar')kind='plain'
 if(kind==='group'){await sign(true);await setSecond()}
 if(kind==='range'){
  await sign(true)
  await press('lw-tab-approvals')
  await item('approvals-page').waitFor()
  const adjacent=item('appr-line-bane').filter({hasText:/12.*13 Feb/})
  await press(adjacent.getByTestId('appr-approve'))
  await sleep(500)
  await press('lw-tab-grid')
  assert.match((await cellOf(p,r,'2026-02-12'))[0].cls,/s-a/)
 }
 await sign()
 await grid()
 const dates=kind==='range'?[mon,tue,wed]:[tue]
 for(const d of dates)assert.deepEqual(await cellOf(p,r,d),[])
 await open(dates[0])
 assert.equal(await sheet.locator('.when').innerText(),kind==='range'?'Mon 9 Feb':'Tue 10 Feb')
 assert(await sheet.locator('[data-testid=bid-rmk-row] input[type=checkbox]').isChecked())
 emptyRow=await item('bid-rmk-row').evaluate(e=>e.outerHTML)
 if(!source){
  const flat=await sheet.boundingBox()
  assert.equal(await item('replacement').count(),0)
  assert.deepEqual(await sheet.boundingBox(),flat)
  await press('bid-CL')
  assert.equal(await item('span-note').innerText(),warning)
  source=await item('span-note').evaluate(e=>e.outerHTML)
  await press('bid-cancel');await sheet.waitFor({state:'hidden'})
  await open(dates[0])
 }

 if((kind==='pm'||kind==='skip'||kind==='two'||kind==='tall'))await press('portion-pm')
 if(kind==='range'){
   await press('span-range')
   await press('span-day-'+wed)
   if(await item('span-picker').isVisible())await press('span-range')
   console.log('range',await sheet.innerText())
 }
 if(kind==='newOL'){
  await press('bid-OL');await sheet.waitFor({state:'hidden'});await open()
  assert.equal(await item('bid-remarks').inputValue(),'')
  assert.equal(await sheet.locator('.docchip:visible').count(),0)
  await prepare()
  await sheet.evaluate(e=>{
   const cell=document.querySelector('[data-testid=cell-bane-2026-02-10] .c.k-ol')
   const chip=document.createElement('span')
   const css=getComputedStyle(cell)
   chip.textContent=cell.innerText.trim()
   Object.assign(chip.style,{color:css.color,background:css.backgroundColor,border:'1px dashed currentColor',padding:'0 3px',borderRadius:'3px',fontSize:'11px',fontWeight:'700'})
   e.querySelector('.bp-placedline').prepend(chip,' · ')
  })
  assert.match(await item('bid-placed').innerText(),/^OL · Placed/)
  await snap('cleared',[[sel('bid-rmk-row')],[sel('bid-OL')]])
  return
 }
 if(kind==='file'){
  await item('bid-remarks').fill('Wedding')
  if(!phone)await attachInvite()
  assert.equal(await item('bid-remarks').inputValue(),'Wedding')
 }
 await press('bid-LL')
 await sheet.waitFor({state:'hidden'})
 await sleep(400)
 async function verify(state){
  for(const d of dates){
   const c=await cellOf(p,r,d)
   console.log(d,c)
   assert.equal(c.length,1)
   assert.match(c[0].cls,/k-ll/);assert(c[0].cls.includes('s-'+state))
   assert.match(c[0].cls,(kind==='pm'||kind==='skip'||kind==='two'||kind==='tall')?/\bbot\b/:/whole/)
  }
 }
 await verify('w')
 await sign(true)
 await press('lw-tab-approvals')
 await item('approvals-page').waitFor()
 const line=item('appr-line-bane').filter({has:item('appr-dates').filter({hasText:kind==='range'?/9.*11 Feb/:/10 Feb/})})
 console.log('requested',await line.allInnerTexts())
 assert.equal(await line.count(),1)
 assert.match(await line.innerText(),/Ranger/);assert.match(await line.innerText(),/LL/)
 assert.match(await line.innerText(),(kind==='pm'||kind==='skip'||kind==='two'||kind==='tall')?/10 Feb,? PM[\s\S]*0\.5 day/:kind==='range'?/9.*11 Feb[\s\S]*3 days/:/10 Feb ›[\s\S]*1 day/)
 await press(line.getByTestId('appr-refuse'))
 await sleep(400)
 await press('lw-tab-grid')
 await grid()
 await verify('r')
 if(kind==='group'){
  assert.deepEqual(await cellOf(p,'pump',tue),[])
  await drag()
  assert.equal(await item('sel-who').innerText(),'Piston, Ranger')
  assert.equal(await item('sel-span').innerText(),'10 Feb · 1 day')
  assert.equal(await item('sel-approve-tick').getAttribute('aria-checked'),'true')
  await pair('group')
  const before=await item('sel-CL').boundingBox()
  await press('sel-CL')
  assert.equal(await item('sel-note').innerText(),groupWarning)
  assert.deepEqual(await item('sel-CL').boundingBox(),before)
  await pair('groupbalance')
  await press('sel-CL')
  await sheet.waitFor({state:'hidden'})
  for(const who of ['pump',r]){
   const after=await cellOf(p,who,tue)
   console.log(who,after)
   assert(after.some(c=>c.text==='CL'&&c.cls.includes('s-a')))
  }
  return
 }
 if(kind==='two'){
  await sign();await grid();await open()
  const model=await item('bid-placed').evaluate(n=>n.outerHTML)
  await press('portion-am');await press('bid-LL');await sheet.waitFor({state:'hidden'})
  console.log('two bids',await cellOf(p,r,tue))
  await p.clock.setFixedTime(new Date('2026-01-08T00:40:00Z'))
  await sign(true);await press('lw-tab-approvals');await item('approvals-page').waitFor()
  const am=item('appr-line-bane').filter({hasText:/10 Feb,? AM/})
  console.log('two pending',await item('appr-line-bane').allInnerTexts())
  await press(am.getByTestId('appr-approve'))
  await sleep(450);await sign();await grid()
  const both=await cellOf(p,r,tue)
  await gridPic('two',['cell-bane-'+tue])
  await press('cell-bane-'+tue);await sheet.waitFor();await sleep(500)
  console.log('two',await sheet.innerText(),await sheet.locator('.bp-placed').evaluateAll(ns=>ns.map(n=>n.outerHTML)))
  assert(both.some(x=>x.cls.includes('s-a top')&&x.text==='LL'))
  assert(both.some(x=>x.cls.includes('s-r bot')&&x.text==='LL'))
  await twoLines(model)
  return
 }
 if(kind==='plain'){
  await open()
  assert.equal(await item('bid-approve-tick').getAttribute('aria-checked'),'true')
  assert.equal(await item('decide-refuse').getAttribute('aria-pressed'),'true')
  if(!process.env.BALANCE_ONLY)await pair('admin')
 }
 await sign()
 await grid()
 await verify('r')

 
 await open()

 assert.equal(await item('bid-approve-tick').count(),0)
 if(kind==='plain'){
  if(!process.env.BALANCE_ONLY)await pair('open')
  await press('portion-am');if(!process.env.BALANCE_ONLY)await pair('morning')
  await press('bid-cancel');await sheet.waitFor({state:'hidden'})
  await open()
  if(!phone)await p.setViewportSize({width:1229,height:900})
  await press('span-range')
  await item('span-picker').waitFor()
  await sleep(380)
  await pair('calendar')
  await press('bid-CL')
  assert.equal(await item('span-note').innerText(),warning)
  assert(await item('span-picker').isVisible())
  await pair('calendarbalance')
  await press('bid-cancel');await sheet.waitFor({state:'hidden'})
  if(!phone)await p.setViewportSize({width:1229,height:584})
  await open()
  const before=await item('bid-CL').boundingBox()
  await press('bid-CL')
  assert.equal(await item('span-note').innerText(),warning)
  assert.deepEqual(await item('bid-CL').boundingBox(),before)
  await pair('balance')
  await press('bid-CL'); await sheet.waitFor({state:'hidden'})
  const result=await cellOf(p,r,tue)
  console.log('After second tap',result)
  assert(result.some(e=>e.text==='CL'&&e.cls.includes('s-w')))
 }
 if(kind==='file'){
  if(phone){
   // In the phone test browser the file was unavailable after switching sign-ins.
   // Attach it to the refused request, then close and reopen that day before drawing.
   assert.equal(await item('bid-remarks').inputValue(),'Wedding')
   assert.match(await item('bid-placed').innerText(),/Ranger.*Refused.*Saber/s)
   await attachInvite()
   await press('bid-cancel');await sheet.waitFor({state:'hidden'})
   await verify('r')
   await open()
  }
  console.log('Attachment save messages',await p.locator('#toastEl').allTextContents())
  await p.waitForFunction(()=>{const t=document.getElementById('toastEl');return !t||Number(getComputedStyle(t).opacity)===0})
  await pair('document')
 }
 if(kind==='pm'){
  await prepare()
  await clean()
  await press('portion-am');await pair('separate')
  await press('portion-full');await pair('overlap')
  await press('portion-am');await settle()
  assert.deepEqual((await measure()).controls,results['separate-A-'+device].after.controls)
  
 }
 
 if(kind==='range'){
  assert.equal(await item('scope-all').getAttribute('aria-pressed'),'true')
  assert.equal(await sheet.locator('.when').innerText(),'9–11 Feb')
  assert.equal(await item('scope-day').innerText(),'Tue 10')
  await pair('all');await press('scope-day');await pair('tuesday')
 }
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
async function gridPic(kind,ids){
 if(!phone)await p.mouse.move(1,1)
 const b=await item(ids.at(-1)).boundingBox()
 const c=await item(ids[0]).boundingBox()
 const x=phone?6:Math.max(0,Math.floor(b.x)-330)
 const y=Math.max(0,Math.floor(Math.min(c.y,b.y))-45)
 const width=phone?390:574,height=Math.ceil(Math.max(c.y+c.height,b.y+b.height)-y)+16
 if(y+height>(phone?874:584))throw Error('grid edge '+JSON.stringify({b,c}))
 results['grid-'+kind+'-'+device]=await photo('grid-'+kind,{x,y,width,height},[[ids.map(sel).join(','),'grid']])
 save()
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
function extras(e,{id,variant,emptyRow,clipIcon}){
 const copy=s=>{const t=document.createElement('template');t.innerHTML=s;return t.content.firstElementChild}
 function hide(orig){orig.dataset.original409=orig.style.display;orig.style.display='none'}
 const orig=e.querySelector('[data-testid=bid-rmk-row]')
 const placed=e.querySelector('[data-testid=bid-placed]')
 if(placed){
  const clone=placed.cloneNode(true)
  clone.dataset.draw409='named';clone.removeAttribute('data-testid')
  const no=clone.querySelector('.bp-no');if(!no)throw Error('no refusal')
  const refused=document.querySelector('[data-testid=cell-bane-2026-02-10] .c.s-r')
  const chip=document.createElement('span'),css=getComputedStyle(refused)
  chip.textContent='LL'
  Object.assign(chip.style,{display:'inline-block',color:css.color,background:css.backgroundColor,border:'1px solid '+css.color,borderRadius:'3px',fontWeight:'700',fontSize:'11px',lineHeight:'14px',padding:'0 3px',textDecoration:'line-through'})
  chip.style.color='var(--ink-2)'
  chip.style.borderColor='var(--ink-3)'
  const line=clone.querySelector('.bp-placedline')
  const prefix=document.createElement('span');prefix.className='prefix';prefix.style.whiteSpace='nowrap'
  // The old inline-block's border increased the first line's ascent/descent.
  if(variant!=='reproduce')Object.assign(chip.style,{display:'inline',lineHeight:'inherit',border:'none',boxShadow:'inset 0 0 0 1px var(--ink-3)',padding:'0 4px'})
  prefix.append(chip)
  if(['separate','overlap'].includes(id)&&variant==='A')prefix.append(' (PM)')
  line.prepend(prefix,' · ')
  if(!line.innerText && !line.textContent.startsWith('LL'))throw Error('prefix missing')
  hide(placed);placed.before(clone)
 }
 if(id==='tuesday'){
  const row=orig.cloneNode(true);row.dataset.draw409='empty'
  row.querySelector('[data-testid=bid-tilldate]').textContent='till 10 Feb'
  hide(orig);orig.before(row)
 }
 if(id!=='document')return
 const row=copy(emptyRow)
 row.dataset.draw409='draft'
 for(const el of [row,...row.querySelectorAll('[data-testid]')]){
  el.dataset.testid=el.dataset.testid.replace(/^bid-/,'draft-')
  if(el.id)el.id='draft-'+el.id
 }
 row.querySelector('input[type=checkbox]').checked=true
 if(variant==='two'){
  const label=title=>{
   const line=placed.cloneNode(false);line.style.removeProperty('display');line.removeAttribute('data-original409')
   line.removeAttribute('data-testid');line.dataset.draw409='heading'
   Object.assign(line.style,{alignItems:'flex-start',marginTop:'6px'})
   const strong=document.createElement('b');strong.textContent=title;line.append(strong)
   return line
  }
  orig.before(label('Refused bid'));orig.after(label('New bid'),row)
 }else{
  const quiet=placed.cloneNode(false);quiet.style.removeProperty('display');quiet.removeAttribute('data-original409')
  quiet.removeAttribute('data-testid');quiet.dataset.draw409='old'
  Object.assign(quiet.style,{flexDirection:'row',alignItems:'center',gap:'6px',marginTop:'3px'})
  const desc=document.createElement('span');desc.textContent='Refused bid’s remarks: “'+orig.querySelector('textarea').value+'”'
  const add=row.querySelector('.docbtn')
  const width=e.querySelector('[data-testid=span-range]').getBoundingClientRect().width+'px'
  add.querySelector('span').textContent='Add'
  Object.assign(add.style,{flex:'0 0 auto',width,height:'30px',minHeight:'30px',padding:'0',justifyContent:'center'})
  const view=add.cloneNode(true)
  view.removeAttribute('data-testid');view.classList.add('has','ro');view.innerHTML=clipIcon+'<span>1</span>'
  view.style.cssText='width:'+width+';margin-left:auto;border:1px solid rgba(87,201,122,.55);border-radius:8px;padding:2px 10px;min-height:28px;background:transparent;color:var(--ok);display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-weight:600;flex:0 0 auto'
  view.onclick=()=>orig.querySelector('.docname').click()
  quiet.append(desc,view);placed.after(quiet)
  hide(orig);orig.before(row)
 }
}
const clipIcon=fs.readFileSync('D:/raptor-work/chats/Raptor/dazzling-thompson-eff239/raptor-port/docs/mock/2026-12-02-documents-everywhere/draw-one.mjs','utf8').match(/const CLIP_SVG = '([^']+)'/)[1]
async function snap(name,spots){
 await settle()
 const b=await sheet.boundingBox()
 const y=Math.floor(b.y)-7
 const clip={x:phone?6:328,y,width:phone?390:574,height:p.viewportSize().height-8-y}
 results[name+'-'+device]={photo:await photo(name,clip,spots),after:await measure()}
 save()
}
const old=JSON.parse(fs.readFileSync('../r5/current.json','utf8'))
async function pair(id){
 if(!['open','balance','calendarbalance','separate','overlap','document','all','group'].includes(id))return
 await prepare()
 const today=await measure()
 const reference=old[id+'-'+device]
 assert.deepEqual(today.controls,reference.today.controls)
 const isBalance=id.endsWith('balance')
 if(isBalance)assert.equal(await item('span-note').innerText(),warning)
 const text=isBalance?words('balance'):words(id)
 const prefix='[data-draw409=named] .prefix'
 const note=sel('replacement')
 const boxes=sel('bid-rmk-row')
 const variants={document:['two','before'],all:['blank','named'],open:['range','am'],separate:['A'],overlap:['A'],group:['lines'],balance:['B'],calendarbalance:['B']}
 for(const variant of variants[id]){
  await clean();await prepare()
  if(!['blank','before'].includes(variant))await sheet.evaluate(extras,{id,variant,emptyRow,clipIcon})
  if(variant==='before'){
    await sheet.evaluate(extras,{id:'open',variant,emptyRow,clipIcon})
  }
  const msg=id==='group'?"Piston has no refused bid to replace.\nPlacing leave replaces Ranger's refused LL":text
  await insert(msg,isBalance)
  if(id==='group')await item('replacement').evaluate(n=>n.style.whiteSpace='pre-line')
  const after=await measure()
  const delta=check(reference.before,after,isBalance)
  if(!isBalance&&['separate','overlap','open','all'].includes(id))assert.equal(after.sheet[3],reference.after.sheet[3])
  if(variant==='A')assert.deepEqual(after,reference.after)
  if(variant==='two')assert.equal(await item('draft-remarks').inputValue(),'')
  const spots=isBalance?[[note],[sel('bid-CL')]]:id==='open'?[[sel(variant==='am'?'portion-am':'span-range')]]:id==='all'?[[variant==='named'?prefix:sel('bid-placed')]]:id==='group'?[[note],[sel('sel-CL')]]:id==='document'?(variant==='two'?[['[data-draw409=heading],[data-draw409=draft],'+boxes]]:[[boxes],[sel('bid-OL')]]):[[prefix],[sel(id==='separate'?'portion-am':'portion-full')],...(text?[[note]]:[])]
  await snap(id+'-'+variant,spots)
  console.log(device,id,variant,delta)
 }
 await clean()
}
async function twoLines(model){
 await prepare()
 const list=item('daylist')
 const rows=await list.locator('li').allInnerTexts()
 assert.equal(rows.length,2)
 assert.match(rows[0],/LL[\s\S]*AM · approved[\s\S]*Placed Ranger.*Approved Saber/)
 assert.match(rows[1],/LL[\s\S]*PM · refused[\s\S]*Placed Ranger.*Refused Saber/)
 const shot=async(name,spots)=>{
  await settle()
  const b=await sheet.boundingBox()
  return photo(name,{x:phone?6:328,y:Math.floor(b.y)-7,width:phone?390:574,height:Math.ceil(b.height)+13},spots)
 }
 
 const facts=await sheet.evaluate((e,model)=>{
  const list=e.querySelector('.daylist')
  const tmp=document.createElement('template');tmp.innerHTML=model
  const lines=tmp.content.firstElementChild
  lines.replaceChildren()
  const facts=[]
  for(const [i,line] of [...list.querySelectorAll('.bp-placedline')].entries()){
   const part=i?'PM':'AM'
   const mark=document.querySelector('[data-testid=cell-bane-2026-02-10] .c.'+(i?'bot':'top'))
   const css=getComputedStyle(mark)
   const prefix=document.createElement('span'),chip=document.createElement('span')
   prefix.className='prefix';prefix.style.whiteSpace='nowrap'
   Object.assign(chip.style,{color:i?'var(--ink-2)':css.color,background:css.backgroundColor,boxShadow:i?'inset 0 0 0 1px var(--ink-3)':'none',borderRadius:'3px',fontSize:'11px',fontWeight:'700',padding:'0 4px',textDecoration:i?'line-through':'none'})
   chip.textContent=mark.innerText.trim();prefix.append(chip,' ('+part+')')
   const copy=line.cloneNode(true);copy.prepend(prefix,' · ');lines.append(copy)
   facts.push(copy.textContent)
  }
  list.before(lines);list.style.display='none'
  return facts
 },model)
 assert.match(facts[0],/^LL \(AM\) · Placed Ranger .*Approved Saber/)
 assert.match(facts[1],/^LL \(PM\) · Placed Ranger .*Refused Saber/)
 const drawn=await shot('two-lines',[['.bp-placedline:first-child .prefix'],['.bp-placedline:nth-child(2) .prefix']])
 await sheet.evaluate(e=>{
   const [first,second]=e.querySelectorAll('.bp-placed:not([style*="display: none"]) .bp-placedline')
   for(const line of [first,second]){
     const prefix=line.querySelector('.prefix')
     const chip=prefix.firstChild
     prefix.nextSibling.remove()
     prefix.remove()
     if(line===second)line.querySelector('.bp-no').after(' ',chip,' ·')
   }
 })
 const without=await shot('refusal-only',[['.bp-placedline:first-child'],['.bp-placedline:nth-child(2)']])
 results['two-'+device]={facts,drawn,without};save()
}
let failures=0
for (device of (process.env.DEVICES||'phone desktop').split(' ')){
 source=null;phone=device==='phone'
 const browser=await (phone?webkit.launch():chromium.launch(LAUNCH))
 try{
 for(const kind of (process.env.CASES||'plain two file newOL group range pm').split(' ')){
 if(!phone&&kind==='tall')continue
 console.log(device,kind)
 const w=await newWorld(browser,{phone,scale:2});p=w.page; errors=w.errors
 p.setDefaultTimeout(8000)
 p.on('pageerror',console.error); p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.clock.setFixedTime(new Date('2026-01-05T01:15:00Z'))
 sheet=p.locator('.bidsheet:visible')
 try{await scene(kind==='skipWhole'?'skip':kind,kind==='skipWhole');assert.deepEqual(errors,[])}
 catch(e){console.error(errors,(await p.locator('body').innerText()).slice(0,460),await sheet.allInnerTexts());console.error(e);failures++}
 finally{await w.context.close()}
 }
 }finally{await browser.close()}
}
assert.equal(failures,0)


