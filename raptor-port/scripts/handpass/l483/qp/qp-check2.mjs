import { chromium,webkit } from 'playwright'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root='D:/raptor-work/483/',out=root+'walks/qp2/'
async function check(mobile){
 const slug=mobile?'phone':'desktop',width=mobile?402:1536,height=mobile?874:864
 const b=mobile?await webkit.launch():await chromium.launch({args:['--force-device-scale-factor=1.25']})
 try{
 const page=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:2})
 page.setDefaultTimeout(4200)
 const failures=[]
 page.on('pageerror',e=>failures.push(e.message))
 page.on('requestfailed',r=>failures.push(r.url()))
 await page.goto(pathToFileURL(root+'qpage2/index.html').href)
 await page.evaluate(()=>Promise.all(Array.from(document.images).filter(i=>i.hasAttribute('src')).map(i=>i.decode())))
 assert.equal(await page.title(),'Undo, Refresh and postings')
 assert.equal(await page.locator('title + meta[name="claude:search"]').count(),1)
 const press=async l=>mobile?l.tap():l.click()
 const shape=()=>page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('nav a'),a=>a.offsetHeight)])
 console.log(slug,await shape())
 assert.equal((await shape())[1],width)
 const urls=await page.locator('.pic img').evaluateAll(a=>a.map(e=>e.getAttribute('src')))
 assert.equal(new Set(urls).size,22)
 const links=await page.locator('nav a').evaluateAll(a=>a.map(l=>l.hash))
 assert.deepEqual(links,['#c1','#b6','#b7','#b9','#b10','#part2'])
 assert.deepEqual(await page.locator('#part2 article').evaluateAll(a=>a.map(e=>[e.id,e.querySelectorAll('figure').length,e.querySelectorAll('section').length])),[['b8',1,0],['b11',0,0],['c2',1,0],['c3',1,0],['c4',1,0]])
 const shots=[]
 await page.screenshot({path:out+slug+'-top.png',scale:'css'})
 for(const link of links){
 await press(page.locator('nav a[href="'+link+'"]'));await page.waitForFunction(h=>location.hash===h,link)
 const article=page.locator(link)
 assert((await article.boundingBox()).y<height)
 await article.screenshot({path:out+slug+'-'+link.slice(1)+'.png',scale:'css'})
 if(link==='#part2')await page.locator('#c2').screenshot({path:out+slug+'-c2.png',scale:'css'})
 for(const button of await article.locator('.pic').all()){
 const src=await button.locator('img').getAttribute('src')
 const caption=await button.locator('..').locator('figcaption').innerText()
 assert.equal(caption,await button.locator('img').getAttribute('alt'))
 assert(/^Real app( with a drawn change)? · /.test(caption))
 await press(button)
 const big=page.locator('dialog[open] #large')
 await big.waitFor();await big.evaluate(e=>e.decode())
 assert.equal(await big.evaluate(e=>e.src),new URL(src,page.url()).href)
 const r=await big.boundingBox()
 assert(r.x>=-1&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,src+JSON.stringify(r))
 assert(await big.evaluate(e=>Math.abs(e.offsetWidth/e.offsetHeight-e.naturalWidth/e.naturalHeight)<.08))
 const shot=await big.screenshot({scale:'css'})
 shots.push({src,caption,shot})
 await press(big);await page.locator('#large.zoom').waitFor()
 if(!mobile&&shots.length%2===0)await page.keyboard.press('Escape')
 else await press(page.locator('#close'))
 await page.locator('dialog').waitFor({state:'hidden'})
 }
 }
 assert.equal(shots.length,22)
 if(!mobile){
 for(const x of [320,375,700,820,1024]){await page.setViewportSize({width:x,height});assert.equal((await shape())[1],x)}
 }
 const sheet=await b.newPage({viewport:{width:1160,height:600}})
 for(let i=0;i<shots.length;i+=12){
 await sheet.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;background:#384458;font:15px system-ui;color:white}figure{background:#12161e;margin:0;padding:6px}img{width:100%;display:block;max-height:460px;object-fit:contain;margin-bottom:8px}</style>'+shots.slice(i,i+12).map(({shot,caption})=>'<figure><img src="data:image/png;base64,'+shot.toString('base64')+'"><figcaption>'+caption+'</figcaption></figure>').join(''))
 await sheet.evaluate(()=>Promise.all(Array.from(document.images).map(i=>i.decode().then(()=>{
 const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight
 const ctx=c.getContext('2d');ctx.drawImage(i,0,0);const px=ctx.getImageData(0,0,c.width,c.height).data
 let red=0;for(let j=0;j<px.length;j+=4)if(px[j]>204&&px[j+1]<113&&px[j+2]<113)red++
 if(red<70)throw Error('mark missing '+i.nextElementSibling.textContent+' '+red)
 }))))
 await sheet.screenshot({path:out+slug+'-open'+i+'.png',fullPage:true})
 }
 assert.deepEqual(failures,[])
 const result={slug,width,height,links,opened:shots.map(({src,caption})=>[src,caption]),failures}
 writeFileSync(out+slug+'-checks.json',JSON.stringify(result,null,2))
 console.log(slug,'PASS 6 links, 22 captions, 22 pictures, marks, zoom, close, fit')
 }finally{await b.close()}
}
for(const r of await Promise.allSettled([check(false),check(true)]))if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
