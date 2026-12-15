// A quick check of the loss wording and the two stationary rows from the browser measurements.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {base,withLoss,cases} from './words.mjs'
for(const [remark,count,label] of [[false,0,''],[true,0,'remarks'],[false,1,'Document'],[true,1,'remarks and Document'],[false,2,'Documents'],[true,2,'remarks and Documents']]){
 assert.equal(withLoss(base,remark,count),base+(label?". Its "+label+" won't carry over.":""))
}
for(const device of ['phone','desktop']){
 for(const [id,num,,words] of cases){
  const row=JSON.parse(fs.readFileSync(new URL('./measure/'+id+'-'+device+'-proposed.json',import.meta.url)))
  const {controls,lines,parts}=row
  const prefix=id.startsWith('group')?'sel-':''
  const d=controls[prefix+'portion-full'],cl=controls[(prefix||'bid-')+'CL']
  const n=parts.replacement
  assert.equal(n.text,words)
  console.log(device,num,'Whole day',d[1],'CL',cl[1],'rows of text',lines.text.length,'space',n.box.h,'wide',row.wide)
 }
}