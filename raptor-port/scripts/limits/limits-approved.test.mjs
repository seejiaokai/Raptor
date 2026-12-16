// The live file is approved one top-level declaration at a time, by exact text
// (limits-guard.mjs · structure, its table for limits-guard-live.mjs). Text only:
// nothing here opens a browser or reaches any address.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseAst } from 'rolldown/parseAst'
import { fingerprint } from './limits-lib.mjs'
import { structure } from './limits-guard.mjs'

const file='limits-guard-live.mjs'
const source=readFileSync(new URL(file,import.meta.url),'utf8')
const lineOf=(text,at)=>text.slice(0,at).split('\n').length
function plant(owner,line) {
  let start=source.indexOf('async function '+owner+'(')
  if(start<0) start=source.indexOf('function '+owner+'(')
  assert.ok(start>=0,'no '+owner)
  const at=source.indexOf('\n',start)
  return {line:lineOf(source,at)+1,text:source.slice(0,at)+'\n'+line+source.slice(at)}
}
function swap(from,to) {
  const at=source.indexOf(from)
  assert.ok(at>=0&&source.indexOf(from,at+1)<0,'the anchor must occur once: '+from)
  return {line:lineOf(source,at),text:source.slice(0,at)+to+source.slice(at+from.length)}
}
// This test's own split of a text into entries, written apart from the guard's. It is also the
// table a builder would write after a change: every entry renewed.
function entries(text) {
  const nameOf=n=>n.type==='ImportDeclaration'?'import '+n.source.value:
    n.type==='ExportNamedDeclaration'?nameOf(n.declaration):
    n.type==='FunctionDeclaration'?n.id.name:n.declarations.map(d=>d.id.name).join(',')
  let from=0
  return parseAst(text).body.map(n=>{
    const part=text.slice(from,n.end).replaceAll('\r\n','\n')
    from=n.end
    return [nameOf(n),fingerprint(part).slice(0,16),lineOf(text,n.start),lineOf(text,n.end)]
  })
}
const renewed=text=>Object.fromEntries(entries(text))

test('T1 the real live file is its approved text, entry for entry',()=>{
  const lines=structure(file,source)
  // On a failure this names each entry to renew, with its new value.
  assert.deepEqual(lines,[],entries(source).filter(([,,first,last])=>lines.some(n=>n>=first&&n<=last))
    .map(([key,mark])=>key+":'"+mark+"'").join(', '))
  // Control: the lists alone pass it too, and this test's own table changes nothing.
  assert.deepEqual(structure(file,source,null),[])
  assert.deepEqual(structure(file,source,renewed(source)),[])
  assert.equal(entries(source).length,new Set(entries(source).map(([key])=>key)).size)
})

// T2. Each line below passes the lists at f770510e1e. None names a press.
for(const [owner,line] of [
  ['observe',"    (0,eval)('1')"],
  ['observe',"    globalThis.eval('1')"],
  ['observe',"    Function('1')()"],
  ['submit',"  await fetch('https://elsewhere.invalid/?'+page.url())"],
  ['observe',"    await process.getBuiltinModule('node:https').get('https://elsewhere.invalid/')"],
  ['observe',"    {const f=fetch;await f('https://elsewhere.invalid/')}"],
  ['submit',"  await page.evaluate(()=>document.querySelector('[role=radio]').click())"],
  ['observe',"    {const r=p.maker.getByRole('radio');const k='hov'+'er';const o={...r,count:r[k]};await o.count()}"],
]) test('T2 a planted line the lists cannot name is refused in '+owner+': '+line.trim(),()=>{
  const {line:n,text}=plant(owner,line)
  assert.deepEqual(structure(file,text,null),[],'control: the lists alone pass this line')
  assert.ok(structure(file,text).includes(n),'the planted line passed')
})

// T3. No line is added and no pinned call text changes: the receiver of a pinned press is re-pointed.
for(const [title,from,to] of [
  ['the gear press goes to a theme swatch',"const settings=named(within?page.getByRole('banner'):page,press[0])",
    "const settings=page.getByRole('radio',{name:'Dark',exact:true})"],
  ['the helper ignores the approved word',"const named=(root,{role,name})=>root.getByRole(role,{name,exact:true})",
    "const named=(root,{role,name})=>root.getByRole('button',{name:'Copy details',exact:true})"],
  ['the panel is another control',"return page.getByRole('dialog',settings).or(page.getByRole('complementary',settings))",
    "return page.getByRole('radio',settings).or(page.getByRole('complementary',settings))"],
]) test('T3 a changed line that names no new press is refused: '+title,()=>{
  const {line,text}=swap(from,to)
  assert.deepEqual(structure(file,text,null),[],'control: the lists alone pass this change')
  assert.ok(structure(file,text).includes(line),'the changed line passed')
})

test('T4 a top-level statement outside the table is refused at its own line only; a removed one is refused',()=>{
  const last=source.split('\n').length+1
  for(const added of ['if(globalThis.x) x()','export default 1',"export * from './limits-lib.mjs'",
    'export { need as wanted }',"import { need as again } from './limits-lib.mjs'",'const spare=1','function spare(){}',
    '// only a note'])
    assert.deepEqual(structure(file,source+'\n'+added),[last],added)
  const from=source.indexOf('async function hisSurface('),to=source.indexOf('\n}\n',from)+3
  assert.ok(from>=0&&to>from)
  assert.notDeepEqual(structure(file,source.slice(0,from)+source.slice(to)),[])
})

test('T5 only the line endings are free: a note above a declaration or inside one changes its entry',()=>{
  assert.deepEqual(structure(file,source.replaceAll('\n','\r\n')),[])
  const at=source.indexOf('export async function sessionLook(')
  const above=structure(file,source.slice(0,at)+'// a note above the look\n'+source.slice(at))
  assert.ok(above.includes(lineOf(source,at)))
  const {line,text}=plant('sessionLook','  // a note inside the look')
  assert.ok(structure(file,text).includes(line))
})

// T6. Renewing an entry is not a pass: the lists still read the new text. Each line is one the
// lists refuse today (D27, the security and Fable seats' earlier proofs).
for(const [owner,line] of [
  ['sessionLook','    item.focus()'],
  ['sessionLook','    await helper(page)'],
  ['observe',"    page.getByText('x').dispatchEvent('click')"],
  ['observe',"    {const run=page.getByRole('radio',{name:'Dark',exact:true});await run.check()}"],
  ['play',"    await p.guard.check.call(page.getByRole('radio'))"],
  ['submit',"  await page.getByRole('radio').first().click()"],
]) test('T6 with every entry renewed the lists still refuse in '+owner+': '+line.trim(),()=>{
  const {line:n,text}=plant(owner,line)
  assert.deepEqual(structure(file,text,renewed(text)),[n])
})

test('T7 a spare or a stale entry in the table is refused',()=>{
  assert.notDeepEqual(structure(file,source,{...renewed(source),spare:'0'.repeat(16)}),[])
  assert.notDeepEqual(structure(file,source,{...renewed(source),sessionLook:'0'.repeat(16)}),[])
  assert.notDeepEqual(structure(file,source,{}),[])
})
