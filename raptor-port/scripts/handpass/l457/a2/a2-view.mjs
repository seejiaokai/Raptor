import fs from 'node:fs'
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright')
const [dir,name,...numbers]=process.argv.slice(2)
console.log('a2-view v1',dir,name,numbers)
const folder='D:/raptor-work/457/walks/a2/'+dir+'/'
const files=fs.readdirSync(folder)
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:1536,height:452*Math.ceil(numbers.length/2)}})
 let rows=''
 for(const number of numbers){
 const path=files.find(f=>f.startsWith(number.padStart(3,'0')+'-')&&f.endsWith('.png'))
 if(!path)throw Error(number)
 rows+='<section>'+path+'<br><img width=768 src="data:image/png;base64,'+fs.readFileSync(folder+path).toString('base64')+'"></section>'
 }
 await page.setContent('<style>body{margin:0;display:grid;grid-template-columns:768px 768px;font:16px/20px Arial}img{display:block}</style>'+rows)
 await page.screenshot({path:folder+'view-'+name+'.png'})
}finally{await browser.close()}
