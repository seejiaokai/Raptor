import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const original=fs.readFileSync('../index-r8.html','utf8')
assert.equal(createHash('sha256').update(original).digest('hex'),'903799daba919e8677e1b2d96735a4810985644db9795c3327515dfd3210b29e')
const old='The line starts with LL. It shows that Ranger (member) placed it and Saber (admin) refused it.'
const caption='The name comes first so you can see whose bid it is even if an admin placed it. Here Ranger (member) placed his own LL and Saber (admin) refused it.'
const before=original.indexOf('<section class="question" id="q7">')
const end=original.indexOf('<section class="question" id="q6">')
assert(before>0&&end>before)
const q7=original.slice(before,end)
assert.equal(q7.split(old).length,5)
const data=JSON.parse(fs.readFileSync('current.json'))
let count=0
const next=q7.replaceAll(old,caption).replace(/r8\/(now-(pair|both|three)-(phone|desktop)\.png)" width="(\d+)" height="(\d+)"/g,(_,file,state,device,w,h)=>{
 const png=fs.readFileSync(file), frame=data[state+'-'+device]
 assert.equal(frame.file,file)
 assert.equal(png.readUInt32BE(16),+w)
 assert.equal(png.readUInt32BE(20),+h)
 assert.deepEqual(frame.after.controls,data['pair-'+device].base.controls)
 assert.deepEqual(frame.after.covered,[])
 count++
 return 'r9/'+file+'" width="'+w+'" height="'+h+'"'
})
assert.equal(count,6)
const page=original.slice(0,before)+next+original.slice(end)
assert.equal(page.replaceAll(caption,old).replaceAll('r9/now-','r8/now-'),original)
assert([original,page].includes(fs.readFileSync('../index.html','utf8')))
fs.writeFileSync('../index.html',page)