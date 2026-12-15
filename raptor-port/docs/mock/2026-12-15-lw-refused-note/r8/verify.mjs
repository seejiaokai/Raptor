import {webkit,chromium,LAUNCH} from '../r5/ruler.mjs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
assert.equal(createHash('sha256').update(fs.readFileSync('../index-r5.html')).digest('hex'),'c41b4eca53df2fe9d35150a2cc5a3ea8d6e99dd53115532aef6ad28fb608949b')
const chosen={q1:'A',q2:'B',q2b:'B',q3:'B',q4:'A'}
const live=JSON.parse(fs.readFileSync('../r6/current.json'))
const prev=JSON.parse(fs.readFileSync('../r5/current.json'))
const {cases}=await import('../r5/words.mjs')
for(const d of ['phone','desktop']){
 for(const [id,,,note] of cases){
  const data=prev[id+'-'+d]
  for(const f of data.frames){
   assert.equal(f.text,note)
   assert.deepEqual(data.before.controls,f.after.controls)
   assert.deepEqual(f.after.covered,[])
   if(note)assert(f.after.note.box[1]+f.after.note.box[3]<=f.after.duration[1])
  }
 }
 for(const id of ['balance','calendarbalance']){
  const a=prev[id+'-'+d],other=live[id+'-B-'+d].after
  assert.deepEqual(a.after.controls['bid-CL'],other.controls['bid-CL'])
  assert(a.after.duration[1]>other.duration[1])
  console.log(id,d,'rise',a.after.duration[1]-other.duration[1],'gap',a.after.note.gap,'to CL',a.after.controls['bid-CL'][1]-a.after.note.box[1]-a.after.note.box[3])
 }
 assert.deepEqual(live['two-'+d].facts,prev['two-'+d].facts)
}
const url=new URL('../index.html',import.meta.url).href
for (const mobile of [false,true]){
 const engine=mobile?webkit:chromium, name=mobile?'phone':'desktop'
 const b=await engine.launch(mobile?{}:LAUNCH)
 try{
 const p=await b.newPage({viewport:{width:mobile?402:1229,height:mobile?874:780},deviceScaleFactor:2,hasTouch:mobile,isMobile:mobile,colorScheme:'dark'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>errors.push(r.url()))
 await p.goto(url)
 p.setDefaultTimeout(5500)
 const click=async l=>mobile?l.tap():l.click()
 const check=await p.evaluate(async()=>{
   const images=[...document.querySelectorAll('figure img')]
   await Promise.all(images.map(i=>i.decode()))
   const sources=[...new Set(images.map(i=>i.getAttribute('src')))]
   return {sources,roles:document.querySelector('main').textContent.match(/(?:Ranger|Piston|Saber|Cinch)(?! \((admin|member)\))/g),missing:[...document.links].filter(a=>!document.querySelector(a.hash)).length,dup:[...document.querySelectorAll('[id]')].filter(e=>document.querySelectorAll('#'+e.id).length>1).map(e=>e.id),order:[...document.querySelectorAll('nav a')].map(a=>a.hash),bad:images.filter(i=>!i.naturalWidth||!i.alt||i.getAttribute('width')!=i.naturalWidth||i.getAttribute('height')!=i.naturalHeight).length}
 })
 assert.deepEqual(check.order,['#q7','#q6','#q5','#q4','#q3','#q2','#q1'])
 assert.deepEqual(check.dup,[]);assert(!check.roles&&!check.missing&&!check.bad)
 assert.equal(await p.locator('section.case').count(),13)
 for(const n of ['q1','q2','q2b','q3','q4','q5','q6','q7']){
   const h=p.locator('#'+n+' > .head')
   assert.equal(await h.locator('.status').innerText(),chosen[n]?'Answered: '+(n.startsWith('q2')?'yes':chosen[n]):'Open')
   const opts=p.locator('#'+n+' > .choices')
   assert.equal(await opts.count(),['q1','q2'].includes(n)?2:1)
   for(const block of await opts.all()){
    assert.equal(await block.locator('.choice').count(),n==='q3'?3:2)
    if(chosen[n])assert.equal(await block.locator('.chosen h3 b').innerText(),chosen[n])
    else assert.equal(await block.locator('.chosen').count(),0)
    for(const opt of await block.locator('.choice').all()){
     assert(await opt.locator('figure.phone').count()&&await opt.locator('figure.desktop').count())
    }
   }
 }
 const files=check.sources.sort()
assert.equal(files.length,116)
const tags=await p.locator('figure').evaluateAll(fs=>fs.map(f=>[f.querySelector('img').getAttribute('src'),f.querySelector('.tag').textContent,!!f.querySelector('.credit'),f.querySelector('img').naturalWidth]))
assert.equal(tags.length,164)
for(const [src,tag,credit,w] of tags){
 const real=src.includes('grid-')||src.includes('-today-')||src.includes('tall-am-')
 assert.equal(tag,real?'Today’s app':'Proposed',src); assert.equal(credit,!real); assert.equal(w,src.endsWith('-phone.png')?780:1148)
}
for(const d of ['phone','desktop']){
 const ab=await p.locator('#q4 .choice figure.'+d+' img').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src')))
 assert.equal(ab[1],'r5/now-groupbalance-A-'+d+'.png')
 assert.equal(ab[3],'r7/now-groupbalance-lines-'+d+'.png')
 assert(!fs.readFileSync('../'+ab[1]).equals(fs.readFileSync('../'+ab[3])))
 const snap=JSON.parse(fs.readFileSync('../r7/current.json'))['groupbalance-lines-'+d].after
 assert.deepEqual(snap.controls,live['group-lines-'+d].after.controls)
 assert.equal(snap.note.lines.length,3)
 assert.equal(await p.locator('#document figure.'+d+' img[src*=document-one]').count(),1)
}
console.log('labels',tags.filter(t=>t[1]==='Proposed').length,'proposed and',tags.filter(t=>t[1]==='Today’s app').length,'today')
 console.log(name,files.length,files.filter(f=>f.startsWith('r8/')).length,'new')
 assert.deepEqual(files.filter(f=>f.startsWith('r6/')),fs.readdirSync('../r6').filter(f=>/^now-.*png$/.test(f)).map(f=>'r6/'+f).sort())
 if(!mobile){
  const g=await b.newPage({viewport:{width:1410,height:800}})
  await g.goto(url)
  for(let j=0;j<files.length;j+=9){
   const group=files.slice(j,j+9)
   await g.evaluate(async group=>{
    document.body.innerHTML='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:5px;background:#303944;color:white">'+group.map(src=>'<div style="background:#090b0d;font-size:15px;text-align:center">'+src+'<img style="display:block;width:100%;height:auto" src="'+src+'"></div>').join('')+'</div>'
    await Promise.all([...document.images].map(i=>i.decode()))
   },group)
   await g.screenshot({path:'sheet-'+(j/9)+'.png',fullPage:true})
  }
  await g.close()
 }
 const size=async width=>p.setViewportSize({width,height:mobile?874:780})
 for(const w of (mobile?[320,360,375,390,402]:[740,800,1024,1536,1229])){
  await size(w)
  for(const d of ['phone','desktop']){
   await p.locator('#q7 [data-view='+d+']').evaluate(b=>b.click())
   const result=await p.evaluate(()=>{
    const nodes=[...document.querySelectorAll('section,main,.choice,.head,nav a,figure,figcaption,.modes,h2,h3,span.status,header')]
    const overflow=nodes.filter(e=>e.clientWidth>0&&(e.getBoundingClientRect().left<0||e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+1)).map(e=>[e.tagName,e.innerText.slice(0,30)])
    const rows=[...document.querySelectorAll('nav a')].map(e=>Math.max(...[...e.children].map(c=>Math.round(c.clientHeight/parseFloat(getComputedStyle(c).lineHeight))||0)))
    for(const a of document.querySelectorAll('nav a')){
      const centers=[...a.children].filter(c=>c.clientWidth).map(c=>c.offsetTop+c.offsetHeight/2)
      if(Math.max(...centers)-Math.min(...centers)>3)overflow.push(['split row',a.innerText])
    }
    if(innerWidth>=740){
     const [a,b]=[...document.querySelectorAll('#q7 .choices .choice')].map(c=>[...c.querySelectorAll('figure:not([hidden]) img')].map(i=>i.getBoundingClientRect().bottom))
     if(a.some((x,i)=>Math.abs(x-b[i])>1))overflow.push(['unaligned',a,b])
    }
    return {overflow,rows}
   })
   if(result.overflow.length||Math.max(...result.rows)>1)console.log('LAYOUT',w,d,result)
   assert.deepEqual(result.overflow,[])
   assert(Math.max(...result.rows)<=1)
  }
 }
 await p.reload();await p.evaluate(()=>scrollTo(0,0))
 if(!mobile)await click(p.locator('#q7 [data-view=desktop]'))
 
 for(const hash of check.order){
  await click(p.locator('nav a[href="'+hash+'"]'))
  await p.waitForFunction(h=>location.hash===h,hash)
  assert(Math.abs((await p.locator(hash).boundingBox()).y)<4)
  for(const d of ['desktop','phone']){
   await click(p.locator(hash+' > .head [data-view='+d+']'))
   assert(await p.locator(hash+' figure.'+d).first().isVisible())
   assert(!await p.locator(hash+' figure.'+(d==='phone'?'desktop':'phone')).first().isVisible())
  }
  await click(p.locator(hash+' > .back'))
 }
 if(!mobile)await click(p.locator('#q3 [data-view=desktop]'))
 await p.locator(mobile?'#q2b':'#q3 > .choices').evaluate(e=>e.scrollIntoView())
 
 await click(p.locator('#q3 .chosen figure.'+name+' button'))
 await p.locator('#ovimg').waitFor()
 await click(p.locator('#zoom'));assert(await p.locator('#ovimg.large').isVisible())
 await click(p.locator('#zoom'))
 if(mobile)await click(p.locator('#ovclose'));else await p.keyboard.press('Escape')
 await p.locator('#ov').waitFor({state:'hidden'})

 const choices=await p.locator('#q7 figure.'+name).all()
 assert.equal(choices.length,7)
 for(const f of choices){
  await f.evaluate(f=>f.scrollIntoView({block:'center'}))
  await click(f.locator('button')); await p.locator('#ovimg').evaluate(i=>i.decode())
  assert.equal(await p.locator('#ovimg').evaluate(i=>i.src),await f.locator('img').evaluate(i=>i.src))
  await click(p.locator('#zoom'));assert(await p.locator('#ovimg.large').isVisible())
  if(mobile)await click(p.locator('#ovclose'));else await p.keyboard.press('Escape')
  await p.locator('#ov').waitFor({state:'hidden'})
 }
 const preview=await b.newPage({viewport:{width:mobile?402:1229,height:mobile?874:780},colorScheme:'dark'})
 await preview.goto(url)
 if(!mobile)await preview.locator('#q7 [data-view=desktop]').click()
 await preview.evaluate(()=>{document.querySelectorAll('main>section:not(#q7)').forEach(s=>s.remove());scrollTo(0,0)})
 await preview.screenshot({path:'q7-'+name+'.png',fullPage:true})
 await preview.close()
 assert.deepEqual(errors,[])
 console.log(name,'OK')
 }finally{await b.close()}
}

