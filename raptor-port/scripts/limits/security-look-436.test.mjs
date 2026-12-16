// Security seat, chat 436. Proof only: the structure check claims to refuse every
// other press in the live file, but a planted press on the box's Copy details
// control (or a second gear press) passes when it is not spelled .click().
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { structure } from './limits-guard.mjs'

const file='limits-guard-live.mjs'
const source=readFileSync(new URL(file,import.meta.url),'utf8')
const anchor='await item.click('

for(const planted of [
  "await box.getByText('Copy details').dispatchEvent('click')",
  "await item.dispatchEvent('click')",
  'await settings.dblclick()',
  'await item.tap()',
]) test('security-look-436 structure refuses a planted press: '+planted,()=>{
  const at=source.indexOf(anchor)
  assert.ok(at>0,'sessionLook no longer has its pinned item press')
  const line=source.slice(0,at).split('\n').length
  const text=source.slice(0,at)+planted+'\n      '+source.slice(at)
  assert.deepEqual(structure(file,source),[],'the real file must pass')
  assert.ok(structure(file,text,null).includes(line),'a press other than the two pinned clicks and two Escapes passed the structure check')
})
