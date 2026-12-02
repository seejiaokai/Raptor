// p0-foot - what stands under the Admin card at the page's end (the room the questions kit saw on the phone, and that
// pushes a stuck left column up at the page's end on a phone on its side). node .../p0-foot.mjs [desk|side|phone]
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, FACT, close, closeAll, DRAWTMP } from './p0-lib.mjs'
const st = n => JSON.parse(readFileSync(resolve(DRAWTMP, n + '.json'), 'utf8'))
for (const size of (process.argv[2] || 'desk,side,phone').split(',')) {
  const w = await world({ size, state: st('jump142') })
  try {
    await signIn(w, 'ad2'); await users(w)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await w.page.waitForTimeout(300)
    FACT(`foot.${size}`, await w.page.evaluate(() => {
      const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) } }
      const chain = []
      for (let e = document.querySelector('#page-admin .adm-shell'); e && e !== document.documentElement; e = e.parentElement) {
        const c = getComputedStyle(e); const b = e.getBoundingClientRect()
        chain.push(`${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''} bottom ${Math.round(b.bottom)} pb ${c.paddingBottom} mb ${c.marginBottom} minH ${c.minHeight}`)
      }
      return { ih: innerHeight, y: Math.round(scrollY), docH: document.documentElement.scrollHeight, shell: r('#page-admin .adm-shell'), chain }
    }))
  } finally { await close(w) }
}
await closeAll()
