# [RULES-LOAD-CHECK] — the by-hand scan to start from (chat 479, 19 Dec 26)

For each app file, the rulings its own text names that are stated on one area page only, where the file does not load
that page. Copy the code to a `.mjs` file and run it from the repo root. On 19 Dec 26 it named 26 files with three or
more such rulings before [AREA-PATHS-FIX] and 11 after, each of the 11 left on purpose.

```js
// [RULES-LOAD-CHECK]: the by-hand scan of 19 Dec 26 (chat 479). Copy to a .mjs file and run from the repo root: node <it> 3 [--tests]
// app files (not tests) whose own text names rulings stated only on a page they do not load
import { readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
const RL = await import(pathToFileURL(process.cwd() + '/raptor-port/scripts/docsize-rulings.mjs').href)
const D = '.claude/rules/decisions/'
const pages = readdirSync(D).filter(f => f !== 'how-we-work.md')
const text = Object.fromEntries(pages.map(p => [p, readFileSync(D + p, 'utf8')]))
const globs = Object.fromEntries(pages.map(p => [p, RL.pathsOf(text[p]).map(RL.globRe)]))
const where = new Map()
for (const p of pages) for (const l of text[p].split('\n')) {
  if (/^- (?:The |People and|How we|Inputs|OIL)[^:]{0,220}'s? ?[^:]*\([^)]*\): D/.test(l)) continue // "From other areas" pointer lines
  for (const d of l.match(/\bD\d+\b/g) || []) (where.get(d) || where.set(d, new Set()).get(d)).add(p)
}
const tests = process.argv.includes('--tests')
const files = execFileSync('git', ['ls-files', 'raptor-port/src', 'raptor-port/e2e'], { encoding: 'utf8' }).split('\n').filter(f => /\.(tsx?|css|jsx?)$/.test(f) && (tests || !/\.(test|spec)\./.test(f)))
const out = {}
for (const f of files) {
  const has = pages.filter(p => globs[p].some(r => r.test(f)))
  const miss = {}
  for (const d of new Set(readFileSync(f, 'utf8').match(/\bD\d+\b/g) || [])) {
    const w = where.get(d)
    if (w && w.size === 1) { const p = [...w][0]; if (!has.includes(p)) (miss[p] ||= []).push(d) }
  }
  for (const p in miss) (out[p] ||= []).push([f.replace('raptor-port/', ''), miss[p]])
}
const min = +(process.argv.find(a => /^\d+$/.test(a)) || 2)
for (const p in out) { const l = out[p].filter(x => x[1].length >= min).sort((a, b) => b[1].length - a[1].length); console.log(`\n${p}: ${l.length} files name ${min}+ of its rulings and do not load it (${out[p].length} name any)`); for (const [f, ds] of l.slice(0, 30)) console.log('  ', String(ds.length).padStart(2), f, ds.slice(0, 7).join(' ')) }
```
