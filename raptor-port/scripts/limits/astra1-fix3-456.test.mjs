import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

test('T4 and T5 work on a clean Windows checkout',async()=>{
  const file=new URL('./limits-approved.test.mjs?crlf',import.meta.url)
  const hook=registerHooks({load(url,context,next){
    const r=next(url,context)
    if(url!==file.href) return r
    const source=String(r.source)
      .replace("import test from 'node:test'",
        "export const checks=[]\nconst test=(name,fn)=>checks.push([name,fn])")
      .replace("readFileSync(new URL(file,import.meta.url),'utf8')",
        "$&.replace(/\\r?\\n/g,'\\r\\n')")
    assert.ok(source.includes(".replace(/\\r?\\n/g,'\\r\\n')"))
    return {...r,source}
  }})
  const {checks}=await import(file.href).finally(()=>hook.deregister())
  const passed=[]
  for(const [name,fn] of checks) if(/^T[145] /.test(name)){
    try {fn();passed.push(name.slice(0,2))} catch(e){assert.equal(e.code,'ERR_ASSERTION')}
  }
  assert.deepEqual(passed,['T1','T4','T5'])
})
