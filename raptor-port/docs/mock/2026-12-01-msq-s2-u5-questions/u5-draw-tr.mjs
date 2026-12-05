// u5-draw-tr - question 56 redrawn with a man coming from ANOTHER squadron (chat 230's coordinator, 1 Dec 26).
// World tr.json (u5-stage-tr): base2 + Viper, a 142 Pilot CAT B with the sign-in "viper", Member, no access to 149;
// Heron never restored, so no man of 149's own is incoming. Kestrel on 149's Admin → Users.
// Incoming holds Viper's block short row (his row in "▸ 142", the grey "142" added as the block's rows wear it) and the
// app's own amber tag "posting in 14 Dec" - Heron's tag from the out3 world's page, its markup read there.
//   rec: Viper's opened short row (opened by a press in "▸ 142": "149 None View Plan", None picked, Save, Cancel)
//        cloned under Incoming, the fold's copy closed again by a press. alt: his Incoming row closed and plain.
// node docs/mock/2026-12-01-msq-s2-u5-questions/u5-draw-tr.mjs [d|p|d,p]   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, OUT, shot, foldUnit, foldSel, rowSel, pidOf } from './u5-lib.mjs'
import { mark } from './u5-draw-lib.mjs'
import { build, listing, stash, keepOpen } from './u5-build.mjs'
say('u5-draw-tr v1')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const DEV = (process.argv[2] || 'd,p').split(',')
const LAST = '#admUsers [data-testid="acc-folds"] > .od-arch'

async function frame(w, topSel, bottomSel, ctx) {
  return w.page.evaluate(([topSel, bottomSel, ctx]) => {
    const vis = s => [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); if (r.height <= 0) return false; for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).display === 'none') return false; return true })
    let bar = 0; for (const x of [innerWidth / 2, 20]) { let e = document.elementFromPoint(x, 2); while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { bar = Math.max(bar, e.getBoundingClientRect().bottom); break } e = e.parentElement } }
    const T = vis(topSel)[0], B = vis(bottomSel).pop()
    const sec = document.querySelector('#admUsers').getBoundingClientRect()
    const y = T.getBoundingClientRect().top - ctx + scrollY, yb = B.getBoundingClientRect().bottom + 12 + scrollY
    const room = innerHeight - bar - 16
    window.scrollTo(0, (yb - y > room ? yb - room : y) - (bar + 8))
    return { x: Math.round(sec.left + scrollX - 18), y: Math.round(y), w: Math.round(sec.width + 36), h: Math.round(yb - y) }
  }, [topSel, bottomSel, ctx])
}
async function pics(w, name, topSel, bottomSel, ctx) {
  if (!w.phone) await w.page.mouse.move(8, w.page.viewportSize().height - 8)
  const c = await frame(w, topSel, bottomSel, ctx)
  await sleep(300)
  const lst = await w.page.evaluate(listing)
  writeFileSync(resolve(OUT, name + '.txt'), lst.join('\n') + '\n')
  await shot(w, name)
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  await w.page.screenshot({ path: resolve(OUT, name + '-crop.png'), scale: 'device', fullPage: true, clip: { x: c.x, y: c.y, width: c.w, height: c.h } })
  if (!(await w.page.evaluate(() => document.querySelectorAll('[data-u5-drawn]').length))) throw new Error('drawing lost ' + name)
  FACT('pic.' + name, c)
}

for (const d of DEV) {
  /* Heron's tag as the app draws it, from the out3 world (Heron restored with post-in 14 Dec) */
  let tagHtml
  {
    const w = await world({ phone: d === 'p', state: st('out3') })
    try { await signIn(w, 'ad9'); await users(w); tagHtml = await w.page.evaluate(() => document.querySelector('[data-testid="po-tag-her9"]')?.outerHTML ?? null) } finally { await close(w) }
    FACT('tag', tagHtml)
    if (!tagHtml) throw new Error('no Heron tag')
  }
  for (const k of ['rec', 'alt']) {
    const w = await world({ phone: d === 'p', state: st('tr') })
    try {
      await signIn(w, 'ad9'); await users(w)
      const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
      await tap(w, foldSel(u142), 700); await tap(w, foldSel(u150), 600)
      const viper = await pidOf(w, 'Viper'), mako = await pidOf(w, 'Mako')
      FACT('pids', { viper, mako, stash: await w.page.evaluate(stash, ['stiff', 'bane', 'prowler', mako, viper]) })
      if (k === 'rec') {
        await tap(w, rowSel(viper, u142), 800)
        FACT('opened', await w.page.evaluate(keepOpen))
        FACT('opened.line', await w.page.evaluate(() => [...document.querySelectorAll('#admUsers .acc-edit button[data-line]')].map(b => b.dataset.line + ':' + b.getAttribute('aria-pressed'))))
        await tap(w, rowSel(viper, u142), 700)
        FACT('closed', await w.page.evaluate(() => !document.querySelector('#admUsers .acc-edit')))
      }
      await tap(w, foldSel(u142), 600); await tap(w, foldSel(u150), 500)
      FACT('build', await w.page.evaluate(build, { leavePeople: ['prowler'], groups: [
        { id: 'in', label: 'Incoming · 1', open: true, rows: [{ pid: viper, chip: '142', open: k === 'rec', tagHtml }] },
        { id: 'other', label: 'From other squadrons · 4', open: true, rows: [{ pid: 'prowler', chip: '142' }, { pid: 'stiff', chip: '142' }], view: { label: 'View only · 2 people', open: false } }] }))
      await mark(w, '#u5g-in .acc-row')
      await pics(w, `q56t-${k}-${d}`, '#admUsers [data-testid="acc-groups"] .acc-row[data-person="shr9"]', LAST, 16)
      say('  errs', JSON.stringify(w.errs))
    } finally { await close(w) }
  }
}
await closeAll()
