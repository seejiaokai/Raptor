// u5-tree - the structure of Admin → Users (rows summarised), to name the nodes the drawings clone. Copied from u4-tree.
// node docs/mock/2026-12-01-msq-s2-u5-questions/u5-tree.mjs [d|p] [state]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, say, close, closeAll, TMP, foldUnit, foldSel } from './u5-lib.mjs'
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const tree = w => w.page.evaluate(() => {
  const out = []
  let rows = 0
  const walk = (e, d) => {
    if (d > 8) return
    const r = e.getBoundingClientRect()
    const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').slice(0, 40)
    const cs = getComputedStyle(e)
    out.push('  '.repeat(d) + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '') + [...e.attributes].filter(a => a.name.startsWith('data-') || a.name.startsWith('aria-')).map(a => `[${a.name}=${a.value}]`).join('') + ` (${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}x${Math.round(r.height)} ${cs.fontSize} mt${cs.marginTop} mb${cs.marginBottom} pt${cs.paddingTop} pb${cs.paddingBottom}) ${own}`)
    if (e.matches('svg, select')) return
    if (e.matches('.acc-row')) { rows++; if (rows > 4 && !e.matches('.acc-short, [data-short]')) { out[out.length - 1] += ' …'; return } }
    for (const c of e.children) walk(c, d + 1)
  }
  walk(document.querySelector('#admUsers'), 0)
  return out.join('\n')
})
const w = await world({ phone: process.argv[2] === 'p', state: st(process.argv[3] || 'out3') })
try { await signIn(w, 'ad9'); await users(w); const u = await foldUnit(w, 142); await tap(w, foldSel(u), 800); say('=== tree\n' + await tree(w)) } finally { await close(w); await closeAll() }
