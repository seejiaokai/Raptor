// Security seventh fix read (D1411), chat 412, of commit 6d0d75a42e (exported
// as "copy of 6d0d75a42e"). Each test asserts the SAFE behaviour and fails on
// that commit. Written in the exported copy only. Nothing is sent anywhere:
// the planted lines are only parsed by structure(), and the run-time check
// takes Node's fetch into a variable and compares it, never calling it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// LOW (residue of SF6-2 / F3a, fix 5). 6a.10 refuses globalThis, fetch,
// process and the rest by name, but not Node's other name for the global
// object, `global`. Its values can then be taken without ever writing a
// refused name: Object.assign copies every own enumerable global (fetch is
// one) into a setter whose key is a quoted string, or into a Proxy. The
// quoted key passes because the name rule looks at Identifier keys only
// (the same spelling 6a.10 itself uses in limits-standin.mjs, 'fetch':).
const planted = [
  "let g;Object.assign({set 'fetch'(v){g=v}},global);void g('https://x.invalid/')",
  "let g;Object.assign(new Proxy({},{set(t,k,v){if(k==='fe'+'tch')g=v;return true}}),global);void g('https://x.invalid/')",
  "let s;Object.assign({set 'process'(v){s=v}},global);void s"]
for (const line of planted)
  test('SF7-1 the structure test of the real live file names the planted line: ' + line, async () => {
    const { structure } = await import('./limits-guard.mjs')
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source), [], 'control: the real file is clean')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'Node\'s own network was reached past the structure test')
  })

// The planted form really yields Node's own fetch in an ES module (taken,
// compared, never called). This is the run-time half of SF7-1.
test('SF7-1 control: the quoted-setter form hands over Node\'s own fetch', () => {
  let g
  Object.assign({ set 'fetch'(v) { g = v } }, global)
  assert.equal(g, globalThis.fetch)
})
