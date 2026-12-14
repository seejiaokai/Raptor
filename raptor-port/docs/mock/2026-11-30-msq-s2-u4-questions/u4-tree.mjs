// u4-tree - the structure of Admin → Users (depth 4, rows summarised) in a few states, to name the transforms' nodes.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, say, close, closeAll, TMP } from './u4-lib.mjs'
import { setVal } from './u4-draw-lib.mjs'
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const tree = w => w.page.evaluate(() => {
  const out = []
  const walk = (e, d) => {
    if (d > 5) return
    if (e.matches('.acc-row')) { out.push('  '.repeat(d) + 'ROW ' + (e.querySelector('.acc-name')?.childNodes[0]?.textContent || e.textContent).trim().slice(0, 20)); return }
    const r = e.getBoundingClientRect()
    const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').slice(0, 40)
    out.push('  '.repeat(d) + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '') + [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}=${a.value}]`).join('') + ` (${Math.round(r.top)},${Math.round(r.height)}) ${own}`)
    if (e.matches('svg, select, button')) return
    for (const c of e.children) walk(c, d + 1)
  }
  walk(document.querySelector('#admUsers'), 0)
  return out.join('\n')
})
async function at(name, fn) { const w = await world({ phone: false, state: st(name) }); try { await signIn(w, 'ad9'); await users(w); await fn(w) } finally { await close(w) } }
await at('wait', async w => { await setVal(w, '#accFind', 'Viper'); say('=== Q1 viper\n' + await tree(w)) })
await at('arch', async w => { await setVal(w, '#accFind', 'Merlin'); say('=== Q2 merlin\n' + await tree(w)) })
await at('world', async w => { await tap(w, '#accAddOpen', 700); await setVal(w, '#accFind', 'Viper'); say('=== Q4 viper\n' + await tree(w)) })
await closeAll()
