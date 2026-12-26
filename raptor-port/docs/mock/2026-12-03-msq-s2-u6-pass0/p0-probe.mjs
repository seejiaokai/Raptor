// p0-probe - U6 Pass 0's first look: is the desk browser really his PC (1536x730 CSS px at a STARTED 1.25), and the
// staged world (jump142, the questions kit's) still reads on this build. node docs/mock/2026-12-03-msq-s2-u6-pass0/p0-probe.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, adminCat, say, FACT, close, closeAll, DRAWTMP, usersRead } from './p0-lib.mjs'
const st = n => JSON.parse(readFileSync(resolve(DRAWTMP, n + '.json'), 'utf8'))
for (const size of (process.argv[2] || 'desk,phone,se,side').split(',')) {
  const w = await world({ size, state: st('jump142') })
  try {
    await signIn(w, 'ad2')
    await users(w)
    const m = await w.page.evaluate(() => ({ dpr: devicePixelRatio, iw: innerWidth, ih: innerHeight, bar: getComputedStyle(document.documentElement).getPropertyValue('--topbar-h'),
      font: getComputedStyle(document.body).fontFamily, phoneHook: window.matchMedia('(max-width:820px)').matches }))
    FACT(`probe.${size}`, m)
    const r = await usersRead(w)
    FACT(`heads.${size}`, { head: r.head, people: r.people.length, folds: r.folds.map(f => f.words) })
    FACT(`groups.${size}`, await w.page.evaluate(() => [...document.querySelectorAll('#page-admin #admUsers h4.adm-sub')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())))
  } finally { await close(w) }
}
await closeAll()
