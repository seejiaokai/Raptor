// Check the local question sheet, exercising every link and picture.
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const url=pathToFileURL('D:/raptor-work/452/qpage/index.html').href
console.log('qp-check 2')
for(const phone of [true,false]){
 const br=phone?await webkit.launch():await chromium.launch({args:['--force-device-scale-factor=1.25']})
 try {
 const tab=await br.newPage({viewport:phone?{width:402,height:874}:{width:1536,height:864},deviceScaleFactor:2,isMobile:phone,hasTouch:phone})
 const errors=[]
 tab.on('pageerror',e=>errors.push(e.message))
 tab.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 tab.setDefaultTimeout(4500)
 await tab.goto(url)
 const press=l=>phone?l.tap():l.click()
 assert.equal(await tab.locator('.photo').count(),10)
 assert.equal(await tab.locator('article').count(),5)
 assert(await tab.evaluate(()=>document.body.scrollWidth<=innerWidth&&[...document.querySelectorAll('nav a span,nav strong')].every(e=>e.offsetHeight<27)))
 let count=0
 for(let i=1;i<=5;i++){
 await press(tab.locator('nav a').nth(i-1))
 await tab.waitForFunction(i=>location.hash==='#p'+i,i)
 const card=tab.locator('article:target')
 assert((await card.boundingBox()).y<100)
 for(const pic of await card.locator('.photo').all()){
 await press(pic)
 await tab.waitForSelector('dialog[open]')
 const img=tab.locator('#big')
 await img.evaluate(e=>e.decode())
 assert.equal(await img.getAttribute('src'),await pic.locator('img').evaluate(e=>e.src))
 const bounds=await img.boundingBox()
 assert(await img.evaluate(el=>el.naturalWidth>0&&el.naturalHeight>0))
 assert(bounds.width>300&&bounds.height>40&&bounds.y+bounds.height<=tab.viewportSize().height+1)
 assert((await tab.locator('#closePic').boundingBox()).height>=44)
 if(i===5){
 if(phone){
 // Test the viewer's pinch calculations with two touch points, independent of hardware.
 await tab.locator('#pan').evaluate(e=>{
 const send=(t,coords)=>{let evt=new Event(t,{bubbles:true,cancelable:true});Object.defineProperty(evt,'touches',{value:coords.map(clientX=>({clientX,clientY:440}))});e.dispatchEvent(evt)}
 send('touchstart',[160,240]);send('touchmove',[60,340]);send('touchend',[])
 })
 }else{await press(tab.locator('#more'));await press(tab.locator('#more'))}
 assert((await img.boundingBox()).width>bounds.width*2)
 const moved=await tab.locator('#pan').evaluate(e=>{e.scrollTo(90,110);return [e.scrollLeft,e.scrollTop]})
 assert(moved[0]>0&&moved[1]>0)
 await press(tab.locator('#less'))
 }
 if(count%2)await tab.keyboard.press('Escape')
 else await press(tab.locator('#closePic'))
 await tab.locator('dialog').waitFor({state:'hidden'})
 count++
 }
 }
 assert.equal(count,10)
 assert.deepEqual(errors,[])
 console.log(phone?'WebKit 402':'Chromium 1536',count,'pictures opened and closed, 5 links, zoom + scroll OK')
 }finally{await br.close()}
}
