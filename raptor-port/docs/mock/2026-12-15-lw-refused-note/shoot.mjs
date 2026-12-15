import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
process.env.C379_BUILD='D:/raptor-work/409/build'
process.env.C379_PORT='4409'
const {newWorld,chromium,webkit,ORIGIN,gridTo,cellOf,foldManning,sleep}=await import('./world.mjs')
const {LAUNCH,measureParts}=await import('./ruler.mjs')
const mon='2026-02-09',tue='2026-02-10',wed='2026-02-11', r='bane', today='2026-01-05'
let p, phone, errors, sheet, device
const item=id=>p.getByTestId(id).filter({visible:true})
const press=async id=>{const e=typeof id==='string'?item(id):id; await (phone?e.tap():e.click())}
async function sign(admin=false){
 await p.goto(ORIGIN+'/')
 await p.locator('#luser').waitFor()
 await p.evaluate(t=>window.lwSetMemberToday(t),today)
 await p.fill('#luser',admin?'ad':'us');await p.fill('#lpass',admin?'a':'us')
 await press(p.locator('#loginForm button[type=submit]'))
 await p.waitForSelector('#vWeek .day',{state:'attached'})
 await p.evaluate(t=>window.lwSetMemberToday(t),today)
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
 emptyRow=await item('bid-rmk-row').evaluate(e=>e.outerHTML)
 if(!source){
  const flat=await sheet.boundingBox()
  await sheet.evaluate(drawWarning,{samples:variants('empty')})
  assert.equal(await item('replacement').count(),0)
  assert.deepEqual(await sheet.boundingBox(),flat)
  await press('bid-CL')
  assert.equal(await item('span-note').innerText(),warning)
  source=await item('span-note').evaluate(e=>e.outerHTML)
  await press('bid-cancel');await sheet.waitFor({state:'hidden'})
  await open(dates[0])
 }

 if((kind==='pm'||kind==='skip'))await press('portion-pm')
 if(kind==='range'){
   await press('span-range')
   await press('span-day-'+wed)
   if(await item('span-picker').isVisible())await press('span-range')
   console.log('range',await sheet.innerText())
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
   assert.match(c[0].cls,(kind==='pm'||kind==='skip')?/\bbot\b/:/whole/)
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
 assert.match(await line.innerText(),(kind==='pm'||kind==='skip')?/10 Feb,? PM[\s\S]*0\.5 day/:kind==='range'?/9.*11 Feb[\s\S]*3 days/:/10 Feb ›[\s\S]*1 day/)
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
 if(kind==='skip'){
  await open()
  await press('portion-am')
  assert.equal(await item('bid-approve-tick').getAttribute('aria-checked'),'true')
  await press('bid-OL');await sheet.waitFor({state:'hidden'})
  await sign();await grid()
  const held=await cellOf(p,r,tue)
  console.log('held',held)
  assert(held.some(c=>/k-ol/.test(c.cls)&&/s-a/.test(c.cls)&&/top/.test(c.cls)))
  assert(held.some(c=>/k-ll/.test(c.cls)&&/s-r/.test(c.cls)&&/bot/.test(c.cls)))
  for(const d of [mon,wed])assert.deepEqual(await cellOf(p,r,d),[])
  await open(mon)
  await press('span-range');await press('span-day-'+wed)
  if(await item('span-picker').isVisible())await press('span-range')
  await sleep(420)
  console.log('range before',await sheet.innerText(),await sheet.boundingBox())
  if(!wholeOnly){
   await pair('skip')
   await press('portion-pm')
   await pair('reach')
   await press('bid-OL')
   await sheet.waitFor({state:'hidden'})
   for(const d of [mon,tue,wed]){
    const after=await cellOf(p,r,d)
    console.log('PM placed',d,after)
    if(d!==tue)assert(after.some(c=>c.cls.includes('k-ol')&&c.cls.includes('s-w')&&c.cls.includes('bot')))
    else{
     assert(after.some(c=>c.cls.includes('k-ol')&&c.cls.includes('s-a')&&c.cls.includes('top')))
     // The grid summarises busy days. Check the two halves in Tuesday's own list.
     await press('cell-bane-'+tue)
     const list=item('daylist')
     await list.waitFor()
     const lines=await list.locator('li').allInnerTexts()
     console.log('Tuesday entries',lines)
     assert(lines.some(v=>/\bOL\b[\s\S]*(AM|Morning).*approved/i.test(v)))
     assert(lines.some(v=>/\bOL\b[\s\S]*(PM|Afternoon).*pending/i.test(v)))
    }
   }
   return
  }
  await press('bid-OL')
  await item('span-note').waitFor()
  console.log('range after',await sheet.innerText(),await cellOf(p,r,tue))
  assert.match(await item('span-note').innerText(),/^2 days written\. 1 skipped: .*already holding leave or a medical\.$/)
  for(const d of [mon,wed])assert((await cellOf(p,r,d)).some(c=>c.cls.includes('k-ol')&&c.cls.includes('s-w')))
  assert.deepEqual(await cellOf(p,r,tue),held)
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
  await press('portion-am');await pair('separate')
  await press('portion-full');await pair('overlap')
 }
 if(kind==='range'){
  assert.equal(await item('scope-all').getAttribute('aria-pressed'),'true')
  assert.equal(await sheet.locator('.when').innerText(),'9–11 Feb')
  assert.equal(await item('scope-day').innerText(),'Tue 10')
  await pair('all');await press('scope-day');await pair('tuesday')
 }
}

import {warning,cases,groupWarning,variants,base,withLoss} from './words.mjs'
let source,emptyRow
for(const dir of ['img','measure','checks'])fs.mkdirSync(dir,{recursive:true})
function drawWarning(e,{source,emptyRow,note,id,amber,balance,samples}){
   if(!samples.length)return
   const copy=s=>{
    const t=document.createElement('template');t.innerHTML=s
    return t.content.firstElementChild.cloneNode(true)
   }
   function hide(orig){
    orig.dataset.original409=orig.style.display
    orig.style.display='none'
   }
   if(id==='document'){
    const orig=e.querySelector('[data-testid=bid-rmk-row]')
    const row=copy(emptyRow)
    row.dataset.draw409='draft'
    for(const el of [row,...row.querySelectorAll('[data-testid]')]){
     el.dataset.testid=el.dataset.testid.replace(/^bid-/,'draft-')
     if(el.id)el.id='draft-'+el.id
    }
    row.querySelector('input[type=checkbox]').checked=true
    const label=title=>{
     const line=e.querySelector('[data-testid=bid-placed]').cloneNode(false)
     line.removeAttribute('data-testid')
     line.dataset.draw409='heading'
     Object.assign(line.style,{alignItems:'flex-start',marginTop:'6px'})
     const strong=document.createElement('b')
     strong.textContent=title
     line.append(strong)
     return line
    }
    orig.before(label('Refused bid'))
    orig.after(label('New bid'),row)
   }
   if(id==='tuesday'){
    const orig=e.querySelector('[data-testid=bid-rmk-row]')
    const row=orig.cloneNode(true)
    row.querySelector('[data-testid=bid-tilldate]').textContent='till 10 Feb'
    row.dataset.draw409='empty'
    hide(orig);orig.before(row)
   }
   if(balance)hide(e.querySelector('[data-testid='+amber+']'))
   const msg=copy(source)
   msg.dataset.testid='replacement';msg.dataset.draw409='message'
   msg.replaceChildren()
   Object.assign(msg.style,{display:'grid',alignItems:'end',width:'100%',position:'relative'})
   for(const [i,line] of [note,...samples].entries()){
    const part=document.createElement('span')
    part.style.gridArea='1 / 1'
    part.textContent=line
    if(i)part.style.visibility='hidden'
    msg.append(part)
   }
   e.querySelector('[data-testid=bid-leave-grid]').parentElement.prepend(msg)

}
async function pair(id){
 const words=cases.find(x=>x[0]===id)[3]
 if(id==='document')assert.equal(words,withLoss(base,!!await item('bid-remarks').inputValue(),await sheet.locator('.docchip:visible').count()))
 const group=id.startsWith('group'),skip=id==='skip'||id==='reach', multi=id==='all'||id==='tuesday'
 const balance=id.endsWith('balance')
 const amber=group?'sel-note':'span-note'
 if(!phone)await p.mouse.move(1,1)
 else if(!group)await sheet.locator('.who').first().tap()
 await sheet.evaluate(e=>{
  document.activeElement?.blur()
  const cover=document.createElement('div')
  cover.id='dim409'
  cover.style.cssText='position:fixed;inset:0;background:#080b0ff5;pointer-events:none;z-index:'+(Number(getComputedStyle(e).zIndex)-1)
  e.before(cover)
 })
 await sleep(320)
 let original
 const extra=id==='document'?(phone?100:88):0
 const clip=phone?{x:6,y:460-extra,width:390,height:406+extra}:{x:328,y:170-extra,width:574,height:406+extra}
 for(const phase of ['today','proposed']){
  const proposed=phase==='proposed', name=id+'-'+device+'-'+phase
  const note=proposed?words:''
  const hasFile=id==='document'
  if(proposed)await sheet.evaluate(drawWarning,{source,emptyRow,note,id,amber,balance,samples:variants(id)})
  const b=await sheet.boundingBox()
  console.log(name,b)
  assert(b.x>=clip.x&&b.y>=clip.y&&b.x+b.width<=clip.x+clip.width&&b.y+b.height<=clip.y+clip.height)
  assert.equal(await p.evaluate(()=>visualViewport.scale),1)
  const entries=await cellOf(p,r,tue)
  const half=skip||id==='separate'||id==='overlap'
  assert.equal(entries.length,skip?2:1)
  assert(entries.some(c=>c.text==='LL'&&c.cls.includes('s-r')&&c.cls.includes(half?'bot':'whole')))
  if(group){
   assert.deepEqual(await cellOf(p,'pump',tue),[])
   assert.equal(await item('sel-who').innerText(),'Piston, Ranger')
   assert.equal(await item('sel-span').innerText(),'10 Feb · 1 day')
   assert.equal(await item('sel-approve-tick').getAttribute('aria-checked'),'true')
  }else{
   if(id==='admin'){
    assert.equal(await item('bid-approve-tick').getAttribute('aria-checked'),'true')
    assert.equal(await item('decide-refuse').getAttribute('aria-pressed'),'true')
   }else assert.equal(await item('bid-approve-tick').count(),0)
   if(skip){
    assert(entries.some(c=>c.text==='OL'&&c.cls.includes('s-a')&&c.cls.includes('top')))
    for(const d of [mon,wed])assert.deepEqual(await cellOf(p,r,d),[])
    assert.equal(await item('span-range').innerText(),'9 Feb 26 – 11 Feb 26')
    assert.match(await sheet.innerText(),/^Ranger/)
   }else assert.match(await item('bid-placed').innerText(),/Ranger.*Refused.*Saber/s)
   assert.equal(await sheet.locator('.when').innerText(),id==='all'?'9–11 Feb':skip?'Mon 9 Feb':'Tue 10 Feb')
   assert.equal(await item('bid-remarks').inputValue(),hasFile?'Wedding':'')
   assert.equal(await sheet.locator('.docchip:visible').count(),hasFile?1:0)
   if(hasFile){
    assert(await item('bid-remarks').isEditable())
    assert(await sheet.locator('.docchip .docname:visible').isEnabled())
    assert.equal(await sheet.locator('.docchip .docname:visible').innerText(),'wedding-invite.png')
    assert.equal(await item('draft-remarks').count(),proposed?1:0)
    if(proposed){
     assert.deepEqual(await sheet.locator('[data-draw409=heading]').allInnerTexts(),['Refused bid','New bid'])
     assert.equal(await item('draft-remarks').inputValue(),'')
     assert(await item('draft-remarks').isEditable())
     assert(await item('draft-till').isChecked())
     assert.equal(await item('draft-tilldate').innerText(),'till 10 Feb')
     assert.equal(await item('draft-doc-row').innerText(),'Document')
     assert.equal(await item('draft-doc-row').locator('.docchip').count(),0)
     for(const control of [item('bid-remarks'),sheet.locator('.docname:visible'),item('draft-remarks'),item('draft-doc-row')]){
      assert(await control.evaluate(e=>{
       const r=e.getBoundingClientRect()
       return r.width>0&&r.height>0&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }))
     }
    }
   }
   if(multi){
    for(const d of [mon,wed])assert((await cellOf(p,r,d)).some(c=>c.text==='LL'&&c.cls.includes('s-r')&&c.cls.includes('whole')))
    assert.equal(await item(id==='tuesday'?'scope-day':'scope-all').getAttribute('aria-pressed'),'true')
    assert.equal(await item('bid-tilldate').innerText(),id==='tuesday'&&proposed?'till 10 Feb':'till 11 Feb')
   }
  }
  assert.equal(await item(group?'sel-portion-full':id==='reach'?'portion-pm':['morning','separate'].includes(id)?'portion-am':'portion-full').getAttribute('aria-pressed'),'true')
  assert.equal(await item(amber).count(),balance&&!proposed?1:0)
  if(balance&&!proposed)assert.equal(await item(amber).innerText(),group?groupWarning:warning)
  assert.equal(await item('replacement').count(),proposed?1:0)
  const controls=await sheet.evaluate(e=>Object.fromEntries([...e.querySelectorAll('.bp-dur button,.lv-grid button')].map(b=>{
   const {x,y,width,height}=b.getBoundingClientRect()
   if(!width||!height||!b.contains(document.elementFromPoint(x+width/2,y+height/2)))throw Error('button obscured '+b.outerHTML)
   return [b.dataset.testid,[x,y,width,height]]
  })))
  const cl=await item(group?'sel-CL':'bid-CL').boundingBox()
  if(!proposed)original=cl
  else assert.deepEqual(cl,original)
  const measures=await p.evaluate(measureParts,['bid-picker','select-sheet','bid-placed','bid-rmk-row','draft-rmk-row','replacement','span-note','sel-note','bid-leave-grid','bid-LL','bid-CL','sel-LL','sel-CL'].map(name=>({name,sel:'[data-testid='+name+']'})))
  if(proposed){
   assert.equal(measures.parts.replacement.text,note)
   const metrics=await item('replacement').evaluate((e,id)=>{
    const bounds=n=>n.getBoundingClientRect()
    const lines=()=>{let r=new Range();r.selectNodeContents(e.firstElementChild);return [...r.getClientRects()].filter(t=>t.width).map(t=>[t.left,t.top,t.right,t.bottom])}
    const before=JSON.stringify(bounds(e)),text=lines()
    const tag=document.createElement('span');tag.dataset.drawmarkTag='';tag.textContent='New'
    tag.style.cssText='position:absolute;right:0;top:0;background:#ffd400;color:#080b0f;padding:0 5px;border-radius:3px;font:bold 11px/16px Arial;pointer-events:none'
    e.style.outline='2px solid #ffd400';e.style.outlineOffset='2px';e.append(tag)
    if(id==='groupbalance'){tag.style.top='auto';tag.style.bottom='0'}
    const collision=()=>text.some(a=>a[2]>bounds(tag).left-(id==='groupbalance'?16:2)&&a[3]>bounds(tag).top&&a[1]<bounds(tag).bottom)
    if(collision()){tag.style.top='auto';tag.style.bottom='0'}
    if(collision()){tag.style.bottom='calc(100% + 4px)';tag.style.right='40%'}
    const t=bounds(tag)
    if(collision()||!e.closest(".bidsheet").contains(document.elementFromPoint(t.x+4,t.y+6)))throw Error('mark on text '+JSON.stringify({text,t}))
    if([...e.closest('.bidsheet').querySelectorAll('button')].some(b=>{const r=bounds(b);return t.top<r.bottom&&t.bottom>r.top&&t.left<r.right&&t.right>r.left}))throw Error('mark on control')
    if(before!==JSON.stringify(bounds(e))||JSON.stringify(text)!==JSON.stringify(lines()))throw Error('mark changed note')
    for(let n=e;n;n=n.parentElement){
      const r=bounds(n)
      if(getComputedStyle(n).overflow!=='visible'&&(t.left<r.left||t.top<r.top||t.right>r.right||t.bottom>r.bottom))throw Error('clipped')
    }
    if(bounds(e.parentElement.querySelector('.lv-grid')).top<bounds(e).bottom+4)throw Error('not enough gap')
    for(const [l,y,r,b] of text){
     if(l<bounds(e).left-1||r>bounds(e).right+1||y<bounds(e).top-1||b>bounds(e).bottom+1||!e.contains(document.elementFromPoint(l+3,y+5)))throw Error('covered or clipped '+JSON.stringify({text,box:bounds(e)}))
    }
    return {text,tag:t.toJSON()}
   },id)
   if(balance){
    const prev=JSON.parse(fs.readFileSync('measure/'+id+'-'+device+'-today.json'))
    assert(Math.abs(prev.parts[amber].ink.x-metrics.text[0][0])<=.5)
   }
   measures.lines=metrics
  }
  if(proposed)assert.equal(measures.lines.text.length>0,!!note)
  if(hasFile)assert(await p.evaluate(()=>{const t=document.getElementById('toastEl');return !t||Number(getComputedStyle(t).opacity)===0}))
  await p.screenshot({path:'img/'+name+'.png',clip})
  if(proposed&&hasFile){
   const visits={}
   for(const part of ['am','pm','full']){
    await press('portion-'+part)
    assert.equal(await item('portion-'+part).getAttribute('aria-pressed'),'true')
    const message=part==='full'?note:withLoss((part==='am'?"An AM":"A PM")+" bid replaces Ranger's refused LL for the whole day",true,1)
    await item('replacement').evaluate((e,t)=>{e.firstElementChild.textContent=t},message)
    assert.equal(await item('bid-remarks').inputValue(),'Wedding')
    assert.equal(await item('draft-remarks').inputValue(),'')
    assert.equal(await sheet.locator('.docchip:visible').count(),1)
    const current=await sheet.evaluate(e=>Object.fromEntries([...e.querySelectorAll('.bp-dur button,.lv-grid button')].map(b=>{
     const {x,y,width,height}=b.getBoundingClientRect()
     if(!b.contains(document.elementFromPoint(x+width/2,y+height/2)))throw Error('control covered')
     return [b.dataset.testid,[x,y,width,height]]
    })))
    assert.deepEqual(current,controls)
    visits[part]=current
   }
   measures.visits=visits
  }
  if(proposed){
   measures.wide=await item('replacement').evaluate(e=>{
    e.lastElementChild.style.display='none'
    for(const sample of [...e.children].slice(0,-1)){
     if(!sample.textContent)continue
     const r=new Range();r.selectNodeContents(sample)
     const width=[...r.getClientRects()].reduce((a,b)=>a+b.width,0)
     sample.style.letterSpacing=width/7/sample.textContent.length+'px'
    }
    if(e.scrollWidth>e.clientWidth+1||e.closest('.bidsheet').scrollHeight>e.closest('.bidsheet').clientHeight+1)throw Error('wider text clipped')
    return e.getBoundingClientRect().height
   })
  }
  fs.writeFileSync('measure/'+name+'.json',JSON.stringify({clip,sheet:b,controls,...measures},null,2))
 }
 if(id==='document'){
  await press(item('bid-remarks'))
  assert(await item('bid-remarks').evaluate(e=>e===document.activeElement))
  await press(sheet.locator('.docchip .docname:visible'))
  await p.waitForFunction(()=>document.querySelector('.docview-img')?.naturalWidth>0)
  assert.equal(await p.locator('.docview-img').getAttribute('alt'),'wedding-invite.png')
  console.log('Refused remark focus and file open checked',device)
 }
 await sheet.evaluate(e=>{
  document.querySelector('#dim409').remove()
  e.querySelectorAll('[data-draw409]').forEach(n=>n.remove())
  e.querySelectorAll('[data-original409]').forEach(orig=>{orig.style.display=orig.dataset.original409;delete orig.dataset.original409})
 })
}

let failures=0
for (device of (process.env.DEVICES||'desktop phone').split(' ')){
 source=null;phone=device==='phone'
 const browser=await (phone?webkit.launch():chromium.launch(LAUNCH))
 try{
 for(const kind of (process.env.CASES||'file skip skipWhole group plain pm range').split(' ')){
 console.log(device,kind)
 const w=await newWorld(browser,{phone});p=w.page; errors=w.errors
 p.setDefaultTimeout(18000)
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
