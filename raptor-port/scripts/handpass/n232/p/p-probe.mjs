// p-probe - walker P (chat 232): read-only look at 149's Admin -> Users skeleton (ids, classes, buttons) for the walk's
// selectors. node scripts/handpass/n232/p/p-probe.mjs (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, say, close, closeAll, TMP, tap, sleep, foldUnit, foldSel } from './p-lib.mjs'
say('p-probe v1')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
try {
  await signIn(w, 'ad9'); await users(w); await sleep(800)
  await tap(w, '#accViewToggle', 500)
  await tap(w, '#page-admin .acc-row[data-person="prowler"] .acc-tap', 600)
  const sk = await w.page.evaluate(() => {
    const out = []
    const walk = (n, d) => {
      if (d > 9) return
      for (const c of n.children) {
        const r = c.getBoundingClientRect()
        if (r.width < 1 && r.height < 1) continue
        if (c.matches('.acc-row[data-person]') && !c.querySelector('.acc-edit')) { out.push(' '.repeat(d) + 'ROW ' + c.dataset.person + ' ' + c.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)); continue }
        const own = [...c.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent.trim()).join(' ').slice(0, 50)
        out.push(' '.repeat(d) + c.tagName.toLowerCase() + (c.id ? '#' + c.id : '') + (c.className && typeof c.className === 'string' ? '.' + c.className.trim().split(/\s+/).join('.') : '') + [...c.attributes].filter(a => /^(data-|aria-)/.test(a.name)).map(a => `[${a.name}=${a.value}]`).join('') + ` y${Math.round(r.top + scrollY)} h${Math.round(r.height)}` + (own ? ' "' + own + '"' : ''))
        walk(c, d + 1)
      }
    }
    walk(document.querySelector('#admUsers'), 0)
    return out.join('\n')
  })
  writeFileSync(resolve(TMP, 'probe-149.txt'), sk)
  say('written probe-149.txt', sk.length)
} finally { await close(w); await closeAll() }
