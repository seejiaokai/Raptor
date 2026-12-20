// Check both files that hold a browser. All planted lines are text, never executed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseAst } from 'rolldown/parseAst'
import { fingerprint } from './limits-lib.mjs'
import { structure } from './limits-guard.mjs'

const file='limits-guard-live.mjs',guardFile='limits-guard.mjs'
const raw=readFileSync(new URL(file,import.meta.url),'utf8')
const guardRaw=readFileSync(new URL(guardFile,import.meta.url),'utf8')
// Keep the checkout for T1 and G1. Edit only LF copies so the anchors also work on Windows.
const lf=text=>text.replaceAll('\r\n','\n')
const source=lf(raw),guardSource=lf(guardRaw)
const lineOf=(text,at)=>text.slice(0,at).split('\n').length
const mark=text=>fingerprint(lf(text)).slice(0,16)
function plant(owner,line,text=source) {
  const start=text.indexOf('function '+owner+'(')
  assert.ok(start>=0,'no '+owner)
  const at=text.indexOf('\n',start)
  return {line:lineOf(text,at)+1,text:text.slice(0,at)+'\n'+line+text.slice(at)}
}
function swap(from,to,text=source) {
  const at=text.indexOf(from)
  assert.ok(at>=0&&text.indexOf(from,at+1)<0,'the anchor must occur once: '+from)
  return {line:lineOf(text,at),text:text.slice(0,at)+to+text.slice(at+from.length)}
}

// Count independently of approvedParts. Keep the ranges too, to name the changed entries.
function entries(text,split=false) {
  const rows=[]
  let at=0
  function add(table,key,end,path='') {
    const part=text.slice(at,end)
    const first=lineOf(text,end-part.trimStart().length),last=lineOf(text,end)
    table[key]=mark(part)
    rows.push({key:path+key,value:table[key],first,last})
    at=end
  }
  function nameOf(n) {
    switch(n.type) {
      case 'ImportDeclaration': return 'import '+n.source.value
      case 'ExportNamedDeclaration': return 'export '+n.specifiers.map(s=>s.exported.name).join(',')
      case 'FunctionDeclaration': return n.id.name
      case 'VariableDeclaration':
        if(n.declarations.every(d=>d.id.type==='Identifier')) return n.declarations.map(d=>d.id.name).join(',')
    }
  }
  function next(table,name) {
    let key=name,count=1
    while(Object.hasOwn(table,key)) key=name+' #'+(++count)
    return key
  }
  const table=Object.create(null)
  for(const statement of parseAst(text).body) {
    const node=statement.declaration??statement
    const name=nameOf(node)
    assert.ok(name,'unexpected statement '+node.type)
    const key=next(table,name)
    if(split&&key==='createGuard') {
      const inner=table[key]=Object.create(null),path=key+' / '
      add(inner,'(head)',node.body.start+1,path)
      for(const child of node.body.body) {
        const part=nameOf(child)
        if(part) add(inner,next(inner,part),child.end,path)
      }
      add(inner,'(end)',statement.end,path)
    } else add(table,key,statement.end)
  }
  return {table,rows}
}
const renewed=(text,split)=>entries(text,split).table
const live=entries(source),guard=entries(guardSource,true)
function real(name,text,split) {
  const lines=structure(name,text)
  const {rows}=entries(text,split)
  assert.deepEqual(lines,[],rows.filter(r=>lines.some(n=>n>=r.first&&n<=r.last))
    .map(r=>r.key+":'"+r.value+"'").join(', '))
}
for(const [id,name,text,clean,split,expected] of [
  ['T1',file,raw,source,false,live],['G1',guardFile,guardRaw,guardSource,true,guard]
]) {
  test(id+' the real '+name+' is its approved text, entry for entry',()=>real(name,text,split))
  test(id+'a the lists alone accept '+name,()=>assert.deepEqual(structure(name,text,null),[]))
  test(id+'b the independently counted table accepts '+name,()=>assert.deepEqual(structure(name,text,expected.table),[]))
  test(id+'c every entry has a distinct key in '+name,()=>{
    assert.equal(new Set(expected.rows.map(r=>r.key)).size,expected.rows.length)
  })
  test(id+'d LF passes in '+name,()=>assert.deepEqual(structure(name,clean),[]))
  if(split) test('G1e CRLF passes in the guard',()=>assert.deepEqual(structure(name,clean.replaceAll('\n','\r\n')),[]))
}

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

// The earlier Windows proof runs exactly T1, T4 and T5. Give the other cases their own suffixes.
test('T4 removing a whole declaration points to line 1',()=>{
  const from=source.indexOf('async function hisSurface('),to=source.indexOf('\n}\n',from)+3
  assert.ok(from>=0&&to>from)
  assert.deepEqual(structure(file,source.slice(0,from)+source.slice(to)),[1])
})
for(const added of ['if(globalThis.x) x()','export default 1',"export * from './limits-lib.mjs'",
  'export { need as wanted }',"export { need as wanted } from './limits-lib.mjs'",
  "import { need as again } from './limits-lib.mjs'",'const spare=1','function spare(){}','// only a note'])
  test('T4a refused at its own line only: '+added,()=>{
    assert.deepEqual(structure(file,source+'\n'+added),[source.split('\n').length+1])
  })

test('T5 converting the live file to CRLF changes no entry',()=>{
  assert.deepEqual(structure(file,source.replaceAll('\n','\r\n')),[])
})
test('T5a a note above a declaration changes its entry',()=>{
  const at=source.indexOf('export async function sessionLook(')
  assert.ok(at>=0)
  const above=structure(file,source.slice(0,at)+'// a note above the look\n'+source.slice(at))
  assert.ok(above.includes(lineOf(source,at)))
})
test('T5b a note inside a declaration changes its entry',()=>{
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

for(const [label,change] of [
  ['spare',{...live.table,spare:'0'.repeat(16)}],
  ['stale',{...live.table,sessionLook:'0'.repeat(16)}],
  ['empty',{}]
]) test('T7 refused live table: '+label,()=>assert.notDeepEqual(structure(file,source,change),[]))

// T8. Exchange complete neighbours, including the whitespace belonging to each.
for(const [title,name,text,first,second,after] of [
  ['top level',file,source,'\nfunction profile(io,letter) {','\nexport function profileAt(','\nexport function keepProfile('],
  ['inside createGuard',guardFile,guardSource,'\n  async function finishPersonal(','\n  async function leave(','\n  async function inventory('],
  ['repeated imports',guardFile,guardSource,"\nimport { limitedLeave, hostKind, states, difference }",
    '\n\nimport {wireOf,submit,keepProfile,requirePolicy,whichPage}','\nimport {documentedRequest,byRoute,routeGate}']
]) test('T8 refuse a swap: '+title,()=>{
  const a=text.indexOf(first),b=text.indexOf(second),c=text.indexOf(after)
  assert.ok(a>=0&&a<b&&b<c)
  const moved=text.slice(0,a)+text.slice(b,c)+text.slice(a,b)+text.slice(c)
  assert.equal(moved.length,text.length)
  assert.deepEqual(structure(name,moved,null),[],'the lists alone pass the swap')
  assert.notDeepEqual(structure(name,moved),[])
})

const swatch="page.getByRole('radio',{name:'Dark',exact:true})"
const range=(first,last)=>Array.from({length:last-first+1},(_,i)=>first+i)
for(const line of [
  '{const swatch='+swatch+';await swatch[`check`]()}',
  "{const swatch="+swatch+";await swatch['che'+'ck']()}",
  "{const out=page.getByRole('button',{name:'Sign out',exact:true});const k='cli'+'ck';await out[k]()}",
  "await submit(page,null,false,{control:'publish'})","(0,eval)('1')","globalThis.eval('1')","Function('1')()"
]) test('G2 only leave is flagged for '+line,()=>{
  const {line:n,text}=plant('leave','    '+line,guardSource)
  assert.deepEqual(structure(guardFile,text,null),[],'the lists alone pass this line')
  const {first,last}=entries(text,true).rows.find(r=>r.key==='createGuard / leave')
  assert.ok(first<=n&&n<=last)
  assert.deepEqual(structure(guardFile,text),range(first,last))
})

const leave=guard.rows.find(r=>r.key==='createGuard / leave')
const beforeLeave=line=>swap('  async function leave(',line+'\n  async function leave(',guardSource)
for(const added of ['  function spare(){}','  const spare=1','  function fail(){}','  let closed'])
  test('G3 new declaration refused on its own line: '+added,()=>{
    const {line,text}=beforeLeave(added)
    assert.deepEqual(structure(guardFile,text),[line])
  })
for(const added of ['  void 0','  // only a note'])
  test('G3 the next declaration includes '+added,()=>{
    const {line,text}=beforeLeave(added)
    assert.deepEqual(structure(guardFile,text),range(line,leave.last+1))
  })
for(const [label,from,to] of [
  ['head','function createGuard(io,letter,policy) {','function createGuard(io,letter,policy,more) {'],
  ['end','checkedHops:()=>hops','checkedHops:()=>hops,context:()=>context'],
  ['first line of leave','async function leave(page) {','async function leave(page,extra) {'],
  ['last line of leave','  }\n  async function inventory(','   }\n  async function inventory('],
  ['import',"import { chromium } from 'playwright'","import {chromium} from 'playwright'"]
]) test('G3 changing the '+label+' flags exactly its own part',()=>{
  const {line,text}=swap(from,to,guardSource)
  const {first,last}=guard.rows.find(r=>line>=r.first&&line<=r.last)
  assert.deepEqual(structure(guardFile,text),range(first,last))
})
const startGuard=lineOf(guardSource,guardSource.indexOf('function createGuard('))
for(const [label,first,after,line] of [
  ['inventory','\n  async function inventory(','\n  const hisClick=',startGuard],
  ['createGuard','\nfunction createGuard(','\n\n// Delete by immutable identity',1]
]) test('G3 removing '+label+' points at its owner',()=>{
  const a=guardSource.indexOf(first),b=guardSource.indexOf(after)
  assert.ok(a>0&&b>a)
  assert.deepEqual(structure(guardFile,guardSource.slice(0,a)+guardSource.slice(b)),[line])
})

for(const added of ["import {submit as again} from './limits-guard-live.mjs'",'export {createGuard}',
  "export {need} from './limits-lib.mjs'",'export {createGuard as checkedInventory2,remember as remember2}'])
  test('G4 extra statement refused at its own line: '+added,()=>{
    assert.deepEqual(structure(guardFile,guardSource+'\n'+added),[guardSource.split('\n').length+1])
  })
for(const key of ['import ./limits-guard-live.mjs','import ./limits-guard-live.mjs #2','import ./limits-flows.mjs #2',
  'export checkedInventory,remember','createGuard / (head)','createGuard / route','createGuard / (end)'])
  test('G4 counted separately: '+key,()=>assert.ok(guard.rows.some(r=>r.key===key)))

for(const [owner,line] of [['leave','    await '+swatch+'.check()'],['leave',"    await page.keyboard.press('Enter')"],
  ['attach','    await c.newPage()']]) test('G5 the lists still refuse in '+owner+' after renewal: '+line.trim(),()=>{
  const {line:n,text}=plant(owner,line,guardSource)
  assert.deepEqual(structure(guardFile,text,renewed(text,true)),[n])
})

const table=guard.table
const inner=change=>structure(guardFile,guardSource,{...table,createGuard:change({...table.createGuard})})
test('G6 a spare inner entry points to the first line of createGuard',()=>{
  assert.deepEqual(inner(t=>({...t,spare:'0'.repeat(16)})),[startGuard])
})
test('G6 a stale inner entry flags only route',()=>{
  const {first,last}=guard.rows.find(r=>r.key==='createGuard / route')
  assert.deepEqual(inner(t=>({...t,route:'0'.repeat(16)})),range(first,last))
})
test('G6 no end entry flags the end',()=>{
  const {first,last}=guard.rows.find(r=>r.key==='createGuard / (end)')
  assert.deepEqual(inner(t=>{delete t['(end)'];return t}),range(first,last))
})
test('G6 an empty inner table flags each part',()=>{
  const rows=guard.rows.filter(r=>r.key.startsWith('createGuard / '))
  assert.deepEqual(inner(()=>({})),rows.flatMap(r=>range(r.first,r.last)))
})
test('G6 a single fingerprint for a whole function still works',()=>{
  assert.deepEqual(structure(guardFile,guardSource,renewed(guardSource)),[])
})
test('G6 a constant cannot have a table',()=>{
  const row=guard.rows.find(r=>r.key==='rows')
  assert.deepEqual(structure(guardFile,guardSource,{...table,rows:{'(head)':'0'.repeat(16)}}),range(row.first,row.last))
})
test('G6 a second level is refused even with matching fingerprints',()=>{
  const body=parseAst(guardSource).body.find(n=>n.id?.name==='createGuard').body.body
  const at=body.findIndex(n=>n.id?.name==='watch'),watch=body[at],from=body[at-1].end
  assert.equal(table.createGuard.watch,mark(guardSource.slice(from,watch.end)))
  const second={'(head)':mark(guardSource.slice(from,watch.body.start+1)),'(end)':mark(guardSource.slice(watch.body.start+1,watch.end))}
  const {first,last}=guard.rows.find(r=>r.key==='createGuard / watch')
  assert.deepEqual(inner(t=>({...t,watch:second})),range(first,last))
})

// Short examples keep the individual rules observable even without the on-disk tables.
for(const [label,parts] of [
  ['plain and exported declarations',[['a,b','const a=1,b=2'],['c,d','\nexport let c=3,d=4'],
    ['f','\nfunction f(){}'],['g','\nexport function g(){}']]],
  ['exported names',[['a,b','let a,b'],['export x,y','\nexport {a as x,b as y}']]],
  ['import occurrences',[['import ./a.mjs',"import './a.mjs'"],['import ./a.mjs #2',"\nimport './a.mjs'"],
    ['import ./a.mjs #3',"\nimport './a.mjs'"]]]
]) test('K1 accept '+label,()=>{
  const text=parts.map(([,part])=>part).join('')
  assert.deepEqual(structure(guardFile,text,Object.fromEntries(parts.map(([key,part])=>[key,mark(part)]))),[])
})
for(const [key,text] of [['null','void 0'],['','const {x}=item'],['','const [x]=item'],['x,','let x,{y}=item'],
  ['f','export default function f(){}'],['X','class X {}']])
  test('K2 no key can approve '+text,()=>{
    const first='const a=0'
    // The invented key is missing (line 1) and cannot approve the statement (line 2).
    assert.deepEqual(structure(guardFile,first+'\n'+text,{a:mark(first),[key]:mark('\n'+text)}),[1,2])
  })
test('K3 a parse error on a later line returns line 1',()=>{
  assert.deepEqual(structure(guardFile,'let n\nfunction {',{}),[1])
})
test('K4 trailing white space is free',()=>assert.deepEqual(structure(file,source+' \t\n'),[]))
test('K4 a trailing comment flags just its nonblank range',()=>{
  assert.deepEqual(structure(guardFile,'let n\n\n /* extra\n text */\n\n',{n:mark('let n')}),[3,4])
})
const head='// leading note\nexport function f(){',a='\n  void 0\n  var a=1',b='\n  var a=2',end='\n  return a\n}'
const parts={'(head)':mark(head),a:mark(a),'a #2':mark(b),'(end)':mark(end)}
const check=(body,entries=parts)=>structure(guardFile,head+body+end,{f:entries})
test('K5 include statements with the next declaration and number repeated inner names',()=>{
  assert.deepEqual(check(a+b),[])
})
test('K5 missing inner entry points to the function, excluding its leading note',()=>{
  assert.deepEqual(check(a),[2])
})
test('K5 a change before the first declaration belongs to that declaration',()=>{
  assert.deepEqual(check(a.replace('0','1')+b),[3,4])
})
test('K5 an inner statement after the last declaration belongs to the end',()=>{
  assert.deepEqual(check(a+b+'\n  void 0'),[6,7,8])
})
test('K5 an ordinary inner function can have a table only at the top level',()=>{
  const child='\n  function g(){}'
  assert.deepEqual(check(child,{'(head)':mark(head),g:mark(child),'(end)':mark(end)}),[])
})
test('K6 a swap inside an otherwise unchanged table fails on the out-of-order part',()=>{
  const c='\n  let c=1'
  assert.deepEqual(check(c+a,{'(head)':mark(head),a:mark(a),c:mark(c),'(end)':mark(end)}),[4,5])
})
test('K6 a late entry does not reset the furthest position seen',()=>{
  const one='\nvar a=1;',two='\nvar b=2;',three='var c=3;'
  assert.deepEqual(structure(guardFile,three+one+two,{a:mark(one),b:mark(two),c:mark(three)}),[2,3])
})
test('K7 a changed 16th character is refused',()=>{
  const text='let n',value=mark(text)
  assert.deepEqual(structure(guardFile,text,{n:value.slice(0,15)+(value.endsWith('0')?'1':'0')}),[1])
})

// Inspect syntax, including duplicate keys that would disappear on import.
const data=()=>readFileSync(new URL('limits-approved.mjs',import.meta.url),'utf8')
test('D1 only a frozen data export with null prototypes and 16-digit fingerprints',()=>{
  const text=data(),code=node=>text.slice(node.start,node.end)
  const body=parseAst(text).body
  assert.equal(body.length,1)
  const decl=body[0].declaration
  assert.equal(body[0].type,'ExportNamedDeclaration')
  assert.equal(decl.kind,'const')
  assert.equal(decl.declarations.length,1)
  const [{id,init}]=decl.declarations
  assert.equal(code(id),'approvedTexts')
  function read(node) {
    assert.equal(node.type,'CallExpression')
    assert.equal(code(node.callee),'Object.freeze')
    assert.equal(node.arguments.length,1)
    const [object]=node.arguments
    assert.equal(object.type,'ObjectExpression')
    const [proto,...rows]=object.properties
    assert.equal(code(proto),'__proto__:null')
    const result=Object.create(null)
    for(const row of rows) {
      assert.ok(row.type==='Property'&&row.kind==='init'&&!row.computed&&!row.method&&!row.shorthand)
      const name=row.key.name??row.key.value
      assert.ok(typeof name==='string'&&!Object.hasOwn(result,name),name)
      if(row.value.type==='Literal') {
        assert.match(row.value.value,/^[0-9a-f]{16}$/)
        result[name]=row.value.value
      } else result[name]=read(row.value)
    }
    return result
  }
  assert.deepEqual(Object.keys(read(init)),[file,guardFile])
})
for(const [name,expected] of [[file,live.table],[guardFile,guard.table]]) test('D2 exact ordered data for '+name,async()=>{
  const {approvedTexts}=await import('./limits-approved.mjs')
  assert.equal(JSON.stringify(approvedTexts[name]),JSON.stringify(expected))
})
test('D3 the data file passes the restricted lists',()=>assert.deepEqual(structure('limits-approved.mjs',data()),[]))
