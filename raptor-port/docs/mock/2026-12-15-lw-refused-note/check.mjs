import fs from 'node:fs'
import assert from 'node:assert/strict'
import {cases,warning,groupWarning} from './words.mjs'
import {createRequire} from 'node:module'
const {chromium,webkit}=createRequire('D:/raptor-work/chats/Raptor/dazzling-thompson-eff239/raptor-port/package.json')('playwright')
const url=new URL('./index.html',import.meta.url).href
const problems=[]
const list=[]
const load=(id,device,phase='proposed')=>JSON.parse(fs.readFileSync('measure/'+id+'-'+device+'-'+phase+'.json'))
for(const device of ['desktop','phone'])for(const [id,num,title,note] of cases)for(const phase of ['today','proposed']){
 const name=id+'-'+device+'-'+phase
 const src='img/'+name+'.png',img=fs.readFileSync(src)
 const record=JSON.parse(fs.readFileSync('measure/'+name+'.json'))
 const {viewport,dpr,parts,lines}=record
 const phone=device==='phone'
 assert.deepEqual([viewport.w,viewport.h,dpr],phone?[402,874,3]:[1229,584,2.5])
 assert.equal(img.readUInt32BE(16),dpr*record.clip.width)
 assert.equal(img.readUInt32BE(20),dpr*record.clip.height)
 const m=parts.replacement
 if(phase==='proposed'){
  assert.equal(m.text,note)
  assert.equal(lines.text.length>0,!!note)
  // The ruler records box heights to a tenth of a pixel.
  assert(Number(record.wide.toFixed(1))>=m.box.h)
  assert.equal(m.count,1)
  assert(!img.equals(fs.readFileSync(src.replace('proposed','today'))),name)
  const orig=load(id,device,'today')
  if(id==='document'){
   for(const part of ['am','pm','full'])assert.deepEqual(record.visits[part],record.controls)
   assert(parts['bid-rmk-row'].found&&parts['draft-rmk-row'].found)
   assert(parts['bid-rmk-row'].box.y+parts['bid-rmk-row'].box.h<parts['draft-rmk-row'].box.y)
   assert(parts['draft-rmk-row'].box.y+parts['draft-rmk-row'].box.h<record.controls['portion-full'][1])
  }
  if(id==='groupbalance')for(const [,top,right,bottom] of lines.text){
   if(bottom>lines.tag.y&&top<lines.tag.bottom)assert(lines.tag.x-right>=16)
  }
  for(const [button,rect] of Object.entries(record.controls))if(/^(sel|bid)-[A-Z]+$/.test(button))assert.deepEqual(rect,orig.controls[button])
  console.log(name,lines.text.length,'lines',m.box.h,'high',record.wide,'wide test')
 }else assert(!m.found)
 for(const [k,field,words] of [['balance','span-note',warning],['groupbalance','sel-note',groupWarning]]){
  if(id===k&&phase==='today')assert.equal(parts[field].text,words)
  else assert(!parts[field].found)
 }
 list.push(src)
}
assert.equal(fs.readdirSync('img').length,cases.length*4)
for(const device of ['desktop','phone']){
 for(const [a,b] of [['open','morning'],['open','balance'],['separate','overlap'],['all','tuesday'],['skip','reach'],['group','groupbalance']]){
  const x=load(a,device),y=load(b,device)
  assert.equal(x.wide,y.wide)
  assert.deepEqual(x.parts.replacement.box,y.parts.replacement.box)
  assert.equal(Object.keys(x.controls).filter(k=>k.includes('portion-')).length,3)
  assert.equal(Object.keys(x.controls).filter(k=>/^(sel|bid)-[A-Z]+$/.test(k)).length,8)
  assert.deepEqual(x.controls,y.controls,device+' '+a+' '+b)
  console.log('Stationary',device,a,b, Object.keys(x.controls).length)
 }
}
for(const phone of [false,true]){
 const device=phone?'phone':'desktop', size=phone?{width:402,height:874}:{width:1229,height:584}
 const browser=await (phone?webkit:chromium).launch()
 try{
 const p=await browser.newPage({viewport:size,deviceScaleFactor:phone?3:2.5,hasTouch:phone,isMobile:phone,colorScheme:phone?'light':'dark'})
 p.on('pageerror',e=>problems.push(e.message))
 p.on('console',e=>{if(e.type()==='error')problems.push(e.text())})
 p.setDefaultTimeout(6000)
 const hit=async e=>await(phone?e.tap():e.click())
 const snap=async name=>p.screenshot({path:'checks/'+device+'-'+name+'.png',scale:'css'})
 await p.goto(url)
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('main img')).every(e=>e.complete&&e.naturalWidth===Number(e.getAttribute('width'))&&e.naturalHeight===Number(e.getAttribute('height'))))
 const inventory=await p.locator('figure img').evaluateAll(es=>es.map(e=>e.getAttribute('src')))
 assert.deepEqual(inventory.sort(),list.slice().sort())
 assert.equal(await p.locator('.pics.'+device+':visible').count(),cases.length)
 const noSpill=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]),[size.width,size.width])
 await noSpill()
 for(const id of ['document','skip']){
  await hit(p.locator('.lede a[href="#'+id+'"]'))
  await p.waitForFunction(id=>Math.abs(document.getElementById(id).getBoundingClientRect().top-8)<2,id)
  await snap(id)
  if(phone){
   await p.locator('#'+id+' .pics:visible figure:last-child').evaluate(e=>e.scrollIntoView({block:'start'}))
   await snap(id+'-proposed')
  }
 }
 await hit(p.locator('.lede a[href="#first-note"]'))
 await p.waitForFunction(()=>Math.abs(document.getElementById('first-note').getBoundingClientRect().top-10)<2)
 assert.equal(await p.locator('#first-note img').getAttribute('src'),'img/open-'+device+'-proposed.png')
 await snap('jump')
 await p.evaluate(()=>scrollTo(0,0))
 for(const theme of ['dark','light']){
  await p.evaluate(t=>document.documentElement.dataset.theme=t,theme)
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),theme)
  await noSpill()
  await snap(theme)
 }
 await p.evaluate(()=>delete document.documentElement.dataset.theme)
 for(const style of [device,phone?'desktop':'phone']){
  await hit(p.locator('[data-view='+style+']').first())
  await noSpill()
  await hit(p.locator('#admin [data-view='+style+']'))
  const figs=p.locator('figure:visible')
  assert.equal(await figs.count(),cases.length*2)
  for(let i=0;i<cases.length*2;i++){
   const fig=figs.nth(i),btn=fig.locator('button'),img=fig.locator('img')
   const path=await img.getAttribute('src')
   const psize=await img.boundingBox()
   const record=JSON.parse(fs.readFileSync(path.replace('img/','measure/').replace('.png','.json')))
   const room=psize.height/psize.width*record.clip.width
   assert(room>record.sheet.height+10,path+' header clipped')
   await hit(btn)
   await p.locator('#ov.on').waitFor()
   await p.waitForFunction(()=>document.querySelector('#ovimg').naturalWidth>0)
   const big=p.locator('#ovimg'),b=await big.boundingBox()
   assert.equal(await big.getAttribute('src'),new URL(path,url).href)
   const extra=i%2&&!cases[Math.floor(i/2)][3]?' · New space only':''
   assert.equal(await p.locator('#ovcap').innerText(),(style==='phone'?'Phone':'Desktop')+' · '+(i%2?'Proposed · Drawing on the real app':'Today · Real app')+extra)
   assert.ok(b.width>psize.width,JSON.stringify({b,psize,path}))
   assert.ok(b.x>=-1&&b.y>=0&&b.y+b.height<=size.height+1&&b.x+b.width<=size.width+1,path)
   if(i===cases.length*2-1){
    await snap('overlay-'+style)
    await hit(big)
    assert((await big.boundingBox()).width>b.width)
    assert((await p.locator('#ovclose').boundingBox()).y>=0)
   }
   if(i%4===1&&!phone)await p.keyboard.press('Escape')
   else await hit(p.locator('#ovclose'))
   assert.equal(await p.locator('#ov').isVisible(),false)
   assert(await btn.evaluate(e=>e===document.activeElement))
  }
  console.log(device,style,cases.length*2,'overlay checks')
 }
 await noSpill()
 if(!phone){
  for(const style of ['desktop','phone']){
   const w=style==='desktop'?574:390
   await p.setViewportSize({width:2*w+8,height:3*414+100})
   for(let n=0;n<cases.length;n+=3){
    const group=cases.slice(n,n+3)
    const body=group.flatMap(c=>['today','proposed'].map(x=>'<img width="'+w+'" src="img/'+c[0]+'-'+style+'-'+x+'.png">')).join('')
    await p.setContent('<!DOCTYPE html><style>body{display:grid;margin:0;grid-template-columns:1fr 1fr;gap:8px;background:#667}</style>'+body)
    await p.waitForFunction(()=>Array.from(document.images).every(e=>e.complete&&e.naturalWidth))
    await p.screenshot({path:'checks/'+style+n+'.png',scale:'css',clip:{x:0,y:0,width:2*w+8,height:await p.locator('body').evaluate(e=>e.scrollHeight)}})
   }
  }
 }
 }finally{await browser.close()}
}
assert.deepEqual(problems,[])
console.log('PASS')
