// q-u40 - U40, the phone half: every state the drawings are compared with, made through the app on the phone (WebKit
// 402 x 874 at 3x), a full-page picture and its crop each (2x crops for his look). Worlds: base, base2, out3, out2.
// node scripts/handpass/n232/q/q-u40.mjs [states]
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, pick, tap, sleep, say, FACT, lay, laySay, layShort, openRow, close, closeAll, TMP, OUT, shot, folder, row, dump, rowIn, foldUnit, foldSel, lineBtn, setFind, typeFind, GH } from './q-lib.mjs'
say('q-u40 v1')
folder('U40')
const ONLY = process.argv[2] ? process.argv[2].split(',') : null
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
async function pics(w, name, fromSel, toSel) {
  const p = w.page
  const full = `U40/${name}-full.png`
  await p.screenshot({ path: resolve(OUT, full), fullPage: true, scale: 'css' })
  const r = await p.evaluate(([a, b]) => {
    const q = s => [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().height > 0)
    const A = q(a), B = q(b) || A
    if (!A) return null
    const ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect()
    return { y: Math.round(Math.min(ra.top, rb.top) + scrollY) - 10, h: Math.round(Math.max(ra.bottom, rb.bottom) - Math.min(ra.top, rb.top)) + 20 }
  }, [fromSel, toSel])
  let crop = null
  if (r) { crop = `U40/${name}-crop.png`; await p.screenshot({ path: resolve(OUT, crop), fullPage: true, scale: 'device', clip: { x: 0, y: Math.max(0, r.y), width: 402, height: r.h } }) }
  return [full, crop].filter(Boolean)
}
async function state(name, base, u, fn, from, to, sq = null) {
  if (ONLY && !ONLY.includes(name)) return
  const w = await world({ phone: true, state: st(base) })
  try {
    await signIn(w, u); if (sq) await pick(w, sq); await users(w)
    await fn(w)
    const L = await lay(w)
    const ps = await pics(w, name, from, to)
    row(`U40 ${name}`, 'LOOK', { world: base, by: u, page: layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO' && !i.open)) }).slice(0, 400), wide: L.wide }, ps)
    say('ERRS', name, JSON.stringify(w.errs))
  } catch (e) { say('STATE FAILED', name, String(e).slice(0, 300)) } finally { await close(w) }
}
const PEOPLE_HEAD = '#page-admin .od-head'
const LAST = '#page-admin [data-testid="acc-folds"]'
await state('q57-rec1-p', 'out3', 'ad9', async () => {}, PEOPLE_HEAD, '#accOthers')
await state('q59-rec-p', 'out3', 'ad9', async w => {
  const u = await foldUnit(w, 142); await tap(w, foldSel(u), 700)
  await tap(w, rowIn('prowler', u), 800); await tap(w, lineBtn(149, 'view'), 400)
  await typeFind(w, 'Hun')
}, '#accTop', '#accOthers')
await state('q59-rec2-p', 'out3', 'ad9', async w => {
  const u = await foldUnit(w, 142); await tap(w, foldSel(u), 700)
  await tap(w, rowIn('prowler', u), 800); await tap(w, lineBtn(149, 'view'), 400)
  await typeFind(w, 'Hun'); await setFind(w, '')
  await w.page.locator('#page-admin .acc-edit').scrollIntoViewIfNeeded()
}, '#page-admin .acc-edit', '#page-admin .acc-edit')
await state('q60-rec1-p', 'out2', 'ad9', async w => {
  await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Pilots"]', 500); await tap(w, '#accFilter', 500)
}, '#accTop', '#accOthers')
await state('q61-rec1-p', 'out3', 'ad9', async w => { await tap(w, GH.OUT, 500); await typeFind(w, 'Rav') }, '#accTop', '#accOutgoing')
await state('s2-23-p', 'out3', 'ad9', async () => {}, '#accOutgoing', '#accIncoming')
await state('s2-08-p', 'world', 'ad', async () => {}, '#accOthers', LAST, 142)
await state('q00-empty-fold-p', 'world', 'ad', async w => { await tap(w, GH.OTH, 500) }, '#accOthers', LAST, 142)
await state('s2-13-p', 'world', 'ad9', async w => { await tap(w, GH.VO, 600) }, '#accOthers', '#accOthers')
await state('s2-14-p', 'world', 'ad9', async w => { await tap(w, rowIn('prowler', 'OTH'), 800) }, '#accOthers', '#accOthers')
await state('s2-37-p', 'world', 'ad2', async () => {}, '#accOthers', '#accOthers', 149)
await state('s2-06-p', 'world', 'ad9', async w => { await typeFind(w, 'rang') }, '#accTop', '#accOthers')
await state('s2-09-p', 'world', 'ad9', async () => {}, PEOPLE_HEAD, LAST)
await state('j6-p-149', 'world', 'ad9', async () => {}, '#accTop', LAST)
await state('j6-p-142', 'world', 'ad', async () => {}, '#accOthers', LAST, 142)
await state('j6-p-fold', 'world', 'ad9', async w => { const u = await foldUnit(w, 150); await tap(w, foldSel(u), 600) }, '#accOthers', LAST)
dump('q-u40.json')
await closeAll()
