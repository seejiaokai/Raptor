// Security seat, chat 436, fix round 1. Proof only: the live file's structure
// check now refuses Playwright's check() by its receiver's spelling. A locator
// held under the name `run`, or check taken as a reference and called through
// .call, still passes, inside sessionLook and outside it. check() presses a
// radio or checkbox, such as a theme swatch in the Settings panel.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { structure } from './limits-guard.mjs'

const file='limits-guard-live.mjs'
const source=readFileSync(new URL(file,import.meta.url),'utf8')
function plant(owner,lines) {
  const start=source.indexOf('async function '+owner+'(')
  assert.ok(start>=0,'no '+owner)
  const at=source.indexOf('\n',start)
  const line=source.slice(0,at).split('\n').length+1
  return {line,text:source.slice(0,at)+'\n'+lines.join('\n')+source.slice(at)}
}
for(const [owner,lines] of [
  ['sessionLook',["    {const run=page.getByRole('radio',{name:'Dark',exact:true});await run.check()}"]],
  ['observe',["    {const run=page.getByRole('radio',{name:'Dark',exact:true});await run.check()}"]],
  ['observe',["    {const swatch=page.getByRole('radio',{name:'Dark',exact:true});const press=swatch.check;await press.call(swatch)}"]],
]) test('security-fix1-436 structure refuses a planted check() in '+owner+': '+lines[0].trim(),()=>{
  assert.deepEqual(structure(file,source),[],'the real file must pass')
  const {line,text}=plant(owner,lines)
  assert.ok(structure(file,text,null).includes(line),'a planted check() press passed the structure check')
})
