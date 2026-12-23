import { chromium,webkit } from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const root='D:/raptor-work/483/'
async function check(mobile){
 const slug=mobile?'iphone':'desktop',width=mobile?402:1536,height=mobile?874:864
 const b=mobile?await webkit.launch():await chromium.launch({args:['--force-device-scale-factor=1.25']})
 try{
 const page=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:2})
 page.setDefaultTimeout(3500)
 const failures=[]
 page.on('pageerror',e=>failures.push(e.message))
 page.on('requestfailed',r=>failures.push(r.url()))
 await page.goto(pathToFileURL(root+'qpage/index.html').href)
 await page.evaluate(()=>Promise.all(Array.from(document.images).filter(i=>i.hasAttribute('src')).map(i=>i.decode())))
 assert.equal(await page.title(),'Four small questions')
 const press=async l=>mobile?l.tap():l.click()
 const shape=()=>page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('nav a'),a=>a.offsetHeight)])
 console.log(slug,await shape())
 assert.equal((await shape())[1],width)
 const urls=await page.locator('.pic img').evaluateAll(a=>a.map(e=>e.getAttribute('src')))
 assert.equal(new Set(urls).size,12)
 const shots=[]
 await page.screenshot({path:root+'walks/'+slug+'-top.png',scale:'css'})
 for(const a of await page.locator('nav a').all()){
 const link=await a.getAttribute('href')
 await press(a);await page.waitForFunction(h=>location.hash===h,link)
 const article=page.locator(link)
 assert((await article.boundingBox()).y<height)
 await article.screenshot({path:root+'walks/'+slug+'-'+link.slice(1)+'.png',scale:'css'})
 for(const button of await article.locator('.pic').all()){
 const src=await button.locator('img').getAttribute('src')
 const caption=await button.locator('..').locator('figcaption').innerText()
 assert.equal(caption,await button.locator('img').getAttribute('alt'))
 assert(caption.startsWith('Real app'))
 await press(button)
 const big=page.locator('dialog[open] #large')
 await big.waitFor();await big.evaluate(e=>e.decode())
 assert.equal(await big.evaluate(e=>e.src),new URL(src,page.url()).href)
 const r=await big.boundingBox()
 assert(r.x>=-1&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,JSON.stringify(r))
 shots.push((await big.screenshot({scale:'css'})).toString('base64'))
 await press(big);await page.locator('#large.zoom').waitFor()
 if(!mobile&&shots.length%2===0)await page.keyboard.press('Escape')
 else await press(page.locator('#close'))
 await page.locator('dialog').waitFor({state:'hidden'})
 }
 }
 assert.equal(shots.length,12)
 console.log(slug,await page.locator('figcaption,h3').evaluateAll(a=>a.filter(e=>e.offsetHeight>parseFloat(getComputedStyle(e).lineHeight)+1).map(e=>e.textContent)))
 if(!mobile){
 for(const x of [320,375,700,820,1024]){await page.setViewportSize({width:x,height});assert.equal((await shape())[1],x)}
 }
 const sheet=await b.newPage({viewport:{width:1152,height:900}})
 await sheet.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;background:#384458}img{width:100%;align-self:center}</style>'+shots.map(x=>'<img src="data:image/png;base64,'+x+'">').join(''))
 await sheet.evaluate(()=>Promise.all(Array.from(document.images).map(i=>i.decode().then(()=>{
 const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight
 const ctx=c.getContext('2d');ctx.drawImage(i,0,0);const px=ctx.getImageData(0,0,c.width,c.height).data
 let red=0;for(let j=0;j<px.length;j+=4)if(px[j]>204&&px[j+1]<113&&px[j+2]<113)red++
 if(red<100)throw Error('mark missing '+red)
 }))))
 await sheet.screenshot({path:root+'walks/'+slug+'-open.png',fullPage:true})
 assert.deepEqual(failures,[])
 console.log(slug,'PASS 4 links, 12 inline captions, opened 12 images, red marks, zoom, close, fit')
 }finally{await b.close()}
}
for(const r of await Promise.allSettled([check(false),check(true)]))if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
