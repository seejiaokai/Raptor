// Security seat, chat 436, fix round 2. Proof only: each planted line below
// passes the live file's structure check at f770510e1e, and each would press
// or reach a press. Locator.check() presses a radio, such as a theme swatch in
// the Settings panel (his look); submit() presses a page button.
//   S1 the receivers the new check rule trusts can be pointed at a locator
//      (the look-run table, the token, the guard's slot);
//   S2 the new rule for plain calls inside sessionLook is passed by an
//      indirect callee;
//   S3 the press names are read only from plain member names, so a static
//      computed name or a descriptor passes.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { structure } from './limits-guard.mjs'

const file='limits-guard-live.mjs'
const source=readFileSync(new URL(file,import.meta.url),'utf8')
function plant(owner,line) {
  let start=source.indexOf('async function '+owner+'(')
  if(start<0) start=source.indexOf('function '+owner+'(')
  assert.ok(start>=0,'no '+owner)
  const at=source.indexOf('\n',start)
  return {line:source.slice(0,at).split('\n').length+1,text:source.slice(0,at)+'\n'+line+source.slice(at)}
}
const swatch="getByRole('radio',{name:'Dark',exact:true})"
for(const [id,owner,line] of [
  // The real keepLook then runs its own `const run=lookRuns.get(token)` and `run.check()`.
  ['S1a','keepLook','    lookRuns.set(token,Object.assign(looking.page.'+swatch+',{reading}))'],
  ['S1b','observe','    lookRuns.set(p,p.maker.'+swatch+')'],
  ['S1c','sessionLook','    {const token=page;const run=lookRuns.get(token);await run.check()}'],
  ['S1d','play','    p.guard=p.maker.'+swatch],
  ['S2a','sessionLook',"    await (0,submit)(page,null,false,{control:'publish'})"],
  ['S2b','sessionLook','    await new checkMaker(io,letter)'],
  ['S3a','observe','    {const swatch=p.maker.'+swatch+';await swatch[`check`]()}'],
  ['S3b','observe',"    {const swatch=p.maker."+swatch+";await swatch['che'+'ck']()}"],
  ['S3c','observe',"    {const swatch=p.maker."+swatch+";Object.assign(swatch,{tick:Object.getOwnPropertyDescriptor(Object.getPrototypeOf(swatch),'check').value});await swatch.tick()}"],
]) test('security-fix2-436 '+id+' structure refuses in '+owner+': '+line.trim(),()=>{
  assert.deepEqual(structure(file,source),[],'the real file must pass')
  const {line:n,text}=plant(owner,line)
  assert.ok(structure(file,text).includes(n),'the planted line passed the structure check')
})

// Controls: the direct spellings are refused today, so the planted lines above
// differ from them only in spelling.
for(const [owner,line] of [
  ['sessionLook',"    await submit(page,null,false,{control:'publish'})"],
  ['observe','    {const swatch=p.maker.'+swatch+';await swatch.check()}'],
  ['observe','    {const run=p.maker.'+swatch+';await run.check()}'],
]) test('security-fix2-436 control refused in '+owner+': '+line.trim(),()=>{
  const {line:n,text}=plant(owner,line)
  assert.ok(structure(file,text,null).includes(n))
})
