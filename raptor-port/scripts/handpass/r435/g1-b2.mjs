// g1-b2 v1 (walker G1) — repro of G1-07 (c)/(d) from a fresh sign-in, and the refused bid's paperclip (G1-05c), one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-b2 v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`b2-${sz}`, 'g1-b2 v1')
const s = await G.mk(sz)
const N = x => `${sz}-${x}`
const cellAt = async d => { await press(s, T(d >= 100 ? 'month-MAR' : 'month-FEB'), null, 500); return G.cell(s, d) }
const recsOf = async () => (await G.recs(s, s.pid)).filter(r => r.date >= '2026-02-14' && r.date < '2026-02-20').map(r => `${r.date} ${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 12) + '"' : ''} docs${(r.docIds || []).length}`)
const textNow = async () => { const w = await G.snap(s); return w ? w.text.slice(60, 420) : null }
const passing = () => s.page.evaluate(() => { const t = document.getElementById('toastEl'); const r = t && t.getBoundingClientRect(); return t && r.width > 1 ? t.textContent.trim() : null })
await G.signInWar(s, 'us')
await G.openDay(s, 17, N('w-open')); await G.setRemarks(s, 'Wedding'); await G.blurRemarks(s); await G.attach(s, 'a1')
await G.pickRange(s, 16, 18, N('w-range')); await G.bid(s, 'LL', N('w-bid'), 1300)
await G.swapTo(s, 'ad')
await G.openDay(s, 17, N('s-open')); if (await G.shown(s, T('decide-refuse'))) await press(s, T('decide-refuse'), N('s-refuse'), 1000); await G.closeWin(s)
await G.swapTo(s, 'us')
const base = await recsOf(); say('  base', J(base))
async function reset() { await G.closeWin(s); const now = await recsOf(); if (J(now) !== J(base)) { await press(s, '#undoBtn', null, 1300); say('  reset by Undo, now', J(await recsOf())) } }
/* (d) arm CL on "All 3 days", then press OL */
await G.openDay(s, 17, N('d-open'))
await G.bid(s, 'CL', N('d-CL1'), 700); const d1 = await textNow()
await G.bid(s, 'OL', N('d-OL'), 1300); const d2 = await recsOf(); const dn = await passing(); const dTxt = await textNow()
row(N('G1-07d REPRO armed CL on All 3 days, then OL pressed'), 'RECORD', { afterCL1: d1, afterOL: d2, windowTextAfterOL: dTxt, passingNote: dn, up: await G.shown(s, T('bid-OL')) })
await shot(s, N('G1-07d-after-OL'))
await reset()
/* (d2) arm CL on All 3 days, then press OL twice */
await G.openDay(s, 17, N('d2-open'))
await G.bid(s, 'CL', null, 700); await G.bid(s, 'OL', null, 900); const e1 = await textNow(); await G.bid(s, 'OL', N('d2-OL2'), 1300); const e2 = await recsOf()
row(N('G1-07d2 REPRO armed CL, OL pressed twice'), 'RECORD', { afterOL1: e1, afterOL2: e2 })
await reset()
/* (c) arm CL on All, switch to Tue, press CL once more */
await G.openDay(s, 17, N('c-open'))
await G.bid(s, 'CL', N('c-CL1'), 700)
await G.pressText(s, '^Tue', N('c-switch'), 700); const c1 = await textNow()
await G.bid(s, 'CL', N('c-CL2'), 800); const c2 = await textNow(); const cr = await recsOf()
row(N('G1-07c REPRO armed CL on All 3 days, switched to Tue 17, CL pressed once more'), 'RECORD', { afterSwitch: c1, afterCL2Text: c2, recs: cr, up: await G.shown(s, T('bid-CL')) })
await shot(s, N('G1-07c-after-CL2'))
await reset()
/* (c2) arm CL on All, switch to Tue, press OL */
await G.openDay(s, 17, N('c2-open'))
await G.bid(s, 'CL', null, 700); await G.pressText(s, '^Tue', null, 700); await G.bid(s, 'OL', N('c2-OL'), 1300)
row(N('G1-07c2 REPRO armed CL, switched to Tue, OL pressed'), 'RECORD', { recs: await recsOf(), text: await textNow() })
await reset()
/* paperclip of the refused bid: find the button by its count */
await G.openDay(s, 17, N('pc-open'))
const pcs = await s.page.evaluate(() => { const root = document.querySelector('[data-testid="bid-picker"]'); return [...root.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => ({ t: b.textContent.trim(), id: b.dataset.testid || null, aria: b.getAttribute('aria-label'), svg: !!b.querySelector('svg') })).filter(b => b.svg || /^\d+$/.test(b.t)) })
say('  paperclip candidates', J(pcs))
const sel = await s.page.evaluate(() => { const root = document.querySelector('[data-testid="bid-picker"]'); const b = [...root.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^\s*\d+\s*$/.test(b.textContent) && b.querySelector('svg')); if (!b) return null; b.setAttribute('data-g1pc', '1'); return true })
if (sel) {
  await press(s, '[data-g1pc="1"]', N('pc-press'), 1200)
  const view = await s.page.evaluate(() => { const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }; return { imgs: [...document.querySelectorAll('img')].filter(vis).map(i => ({ w: i.naturalWidth, h: i.naturalHeight, ok: i.complete })), frames: [...document.querySelectorAll('iframe,embed,object,canvas')].filter(vis).length, ids: [...document.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid).filter(t => /view|doc|file|lightbox/i.test(t)) } })
  await shot(s, N('G1-05c-viewer'))
  row(N('G1-05c refused bid paperclip opens its real file (day 17)'), view.imgs.some(i => i.w > 0) || view.frames ? 'PASS' : 'RECORD', view)
  const btns = await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()).filter(t => /Remove|Add|Close|✕|Edit/.test(t)))
  row(N('G1-04 viewer offers Remove / Add? (RECORD)'), 'RECORD', { buttonsOnPage: btns })
  await s.page.keyboard.press('Escape'); await sleep(600)
  row(N('G1-04 after Escape: viewer closed, bid window still under it'), 'RECORD', { windowUp: await G.shown(s, T('bid-picker')), viewerImgs: await s.page.evaluate(() => [...document.querySelectorAll('img')].filter(i => i.getBoundingClientRect().width > 1).length) })
  await G.shot(s, N('G1-04-after-escape'))
} else row(N('G1-05c paperclip'), 'NOT WALKED', { why: 'no paperclip button found', pcs })
await G.finish()
