// q-s7 v1 - walker Q: (a) J38 again, every frame from Save to rest - the bar's foot, the pinned rows' top, the gap between
// (iP, SE200; the ?savefail switch, a stand-in); (b) J11 PC200 from mid-list (the band already stuck): Outgoing folded by
// its heading, then its jump pressed - does the jump move under the pointer?; (c) J54 SE200 (1d) select all (Control+A),
// one space, and (1e) Escape with the keys in the box. ONLY env: j38,j11,j54.
import { open, signIn, go, users, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, scrollToY, toTop, toFoot, frames, row, dump, boxOf, openRowInfo, typeFind, clearFind, recStart, recStop, recSum } from './q-lib.mjs'
say('q-s7 v2')
const ONLY = process.env.ONLY || 'j38,j11,j54'
const want = k => ONLY.split(',').includes(k)
let s, P
async function fresh(world, who, PR, suffix = '') { s = await open(world, { P: PR, suffix }); P = s.page; await signIn(s, who); await go(s, 'admin'); await users(s) }
async function findBox(kind, a, b) {
  return P.evaluate(([kind, a, b]) => {
    let e = null
    if (kind === 'row') { const rows = [...document.querySelectorAll((b || '#page-admin') + ' .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1); const r = rows.find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === a); e = r?.querySelector('.acc-tap .acc-name') || r?.querySelector('.acc-tap') }
    if (kind === 'fold') e = [...document.querySelectorAll('#page-admin [data-fold]')].find(x => new RegExp('^[▸▾]\\s*' + a + '\\b').test(x.textContent.trim()))
    if (kind === 'btn') e = [...document.querySelectorAll(b)].find(x => x.getBoundingClientRect().width > 1 && new RegExp(a).test(x.textContent.replace(/\s+/g, ' ').trim()))
    if (kind === 'sel') e = [...document.querySelectorAll(a)].find(x => x.getBoundingClientRect().width > 1)
    if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: Math.min(r.height, 40), open: e.getAttribute?.('aria-expanded') }
  }, [kind, a, b])
}
async function bringPress(kind, a, b, name = null, ms = 600) {
  for (let i = 0; i < 60; i++) {
    const bx = await findBox(kind, a, b); if (!bx) { say('  bringPress: not drawn', kind, a); return null }
    const [vh, ln] = await P.evaluate(() => { const cs = getComputedStyle(document.documentElement); return [innerHeight, (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) + 8] })
    if (bx.y >= ln && bx.y + bx.h <= vh - 4) return tapAt(s, bx, name, ms)
    await P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), bx.y < ln ? bx.y - ln - 20 : Math.min(600, bx.y + bx.h - vh + 60)); await settle(s)
  }
  return null
}
const cancelRow = async () => { if (await openRowInfo(s)) await bringPress('btn', '^Cancel$', '#page-admin .acc-edit button', null, 500) }

if (want('j38')) for (const PR of ['iP', 'SE200']) {
  await fresh('jump142', 'ad2', PR, '?savefail'); await assertWhole(s)
  await scrollToY(s, 1500)
  await bringPress('row', 'Outlaw', null, null, 700)
  await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const sl = [...ed.querySelectorAll('select')].find(x => x.getBoundingClientRect().width > 1 && x.options.length > 1); sl?.setAttribute('data-pw', 'chg') })
  const opts = await P.evaluate(() => { const sl = document.querySelector('[data-pw="chg"]'); return sl ? [sl.value, ...[...sl.options].map(o => o.value)] : null })
  if (opts) await P.locator('[data-pw="chg"]').selectOption(opts.slice(1).find(v => v !== opts[0]))
  // every frame from the Save press: bar foot, the pinned wrap's top, the hairline's place, what stands in the gap
  await P.evaluate(() => { const out = []; let on = true; const f = () => { if (!on) return; const bar = document.querySelector('#shell > .topbar, .topbar').getBoundingClientRect().bottom; const w = document.querySelector('#accTop .od-topwrap')?.getBoundingClientRect(); let gapHit = null; if (w && w.top - bar > 0.5) { for (let x = 4; x < innerWidth; x += 10) { const e = document.elementFromPoint(x, bar + (w.top - bar) / 2); if (e && !e.closest('#accTop') && !e.closest('.topbar') && e.closest('#admUsers')) { gapHit = (e.className || e.tagName).toString().slice(0, 24); break } } } out.push([Math.round(performance.now()), Math.round(bar * 10) / 10, w ? Math.round(w.top * 10) / 10 : null, Math.round(scrollY), gapHit]); requestAnimationFrame(f) }; requestAnimationFrame(f); window.__f38 = { stop: () => { on = false; return out } } })
  await bringPress('btn', '^Save', '#page-admin .acc-edit button', `J38b-${PR}-save`, 0)
  await sleep(1500); await settle(s)
  const fr = await P.evaluate(() => window.__f38.stop())
  const diffs = fr.map(x => x[2] == null ? null : Math.round((x[2] - x[1]) * 10) / 10)
  const seq = fr.filter((x, i) => i === 0 || x[1] !== fr[i - 1][1] || x[2] !== fr[i - 1][2]).map(x => `${x[0] - fr[0][0]}ms bar${x[1]} top${x[2]} y${x[3]}${x[4] ? ' GAP:' + x[4] : ''}`)
  await shot(s, `J38b-${PR}-settled`, null, 'css')
  const bad = fr.filter(x => x[4] || (x[2] != null && (x[2] - x[1] < -0.5 || x[2] - x[1] > 10.5)))
  row(`J38 ${PR} (frames)`, bad.length ? 'FAIL' : 'PASS', { frames: fr.length, gaps: [...new Set(diffs)], changes: seq.slice(0, 12), bad: bad.slice(0, 5), errs: s.errs }, [`J38b-${PR}-save-tap.png`, `J38b-${PR}-save.png`, `J38b-${PR}-settled.png`])
  await done(s)
}

if (want('j11')) {
  await fresh('jump142', 'ad2', 'PC200'); await assertWhole(s)
  // fold Outgoing by its heading (brought into sight by the wheel), then from mid-list (stuck) press its jump
  await P.evaluate(() => { const h = document.querySelector('#accOutHead'); (h?.querySelector('button, [data-fold]') || h)?.setAttribute('data-pw', 'oh') })
  // (v2) the heading brought to the window's middle by the browser's own scroll (the wheel's stand-in), found afresh, pressed
  { const b = await boxOf(s, '#accOutHead'); await P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), b.y - 230); await settle(s) }
  const hb = await P.evaluate(() => { const h = document.querySelector('#accOutHead'); const t = h.querySelector('button, [data-fold]') || h; const r = t.getBoundingClientRect(); return { x: r.left, y: r.top, w: Math.min(r.width, 200), h: r.height, tag: t.tagName } })
  say('  heading box', J(hb)); await tapAt(s, hb, 'J11b-PC200-1-fold-outgoing', 600)
  const folded = await P.evaluate(() => document.querySelector('#accOutHead')?.textContent.replace(/\s+/g, ' ').trim())
  await scrollToY(s, 1200)
  const sel = '.od-jumps > button.od-jump[data-jump="outgoing"]'
  const b0 = await boxOf(s, sel)
  await P.evaluate(sel => { const out = []; let on = true; const f = () => { if (!on) return; const b = document.querySelector(sel).getBoundingClientRect(); out.push([Math.round(b.top * 10) / 10, Math.round(scrollY)]); requestAnimationFrame(f) }; requestAnimationFrame(f); window.__jb = { stop: () => { on = false; return out } } }, sel)
  const t = await tapAt(s, sel, 'J11b-PC200-2-press-outgoing', 0); await settle(s); await sleep(300)
  const fr = await P.evaluate(() => window.__jb.stop())
  const opened = await P.evaluate(() => document.querySelector('#accOutHead')?.textContent.replace(/\s+/g, ' ').trim())
  const ln = await line(s); await shot(s, 'J11b-PC200-3-opened', null, 'css')
  const tops = [...new Set(fr.map(x => x[0]))]
  // compare: the heading itself pressed near the foot (fold it again, open it by its heading)
  row('J11 PC200 (mid-list)', /▸/.test(folded) && /▾/.test(opened) && tops.length === 1 ? 'PASS' : 'FAIL', { folded, opened, jumpTopsEveryFrame: tops, before: b0 && Math.round(b0.y * 10) / 10, runFrom: fr[0]?.[1], runTo: fr.at(-1)?.[1], head: ln.heads.outgoing, line: ln.line, errs: s.errs }, ['J11b-PC200-1-fold-outgoing-tap.png', 'J11b-PC200-1-fold-outgoing.png', ...(t?.pics || []), 'J11b-PC200-3-opened.png'])
  await done(s)
}

if (want('j54')) {
  await fresh('jump142', 'ad2', 'SE200'); await assertWhole(s)
  const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
  const setup = async () => { const f = await findBox('fold', '149'); if (f && f.open !== 'true') await bringPress('fold', '149', null, null, 600); await bringPress('row', 'Kestrel', '[data-testid="acc-folds"]', null, 700); if (await boxOf(s, lineBtn(142, 'view'))) await bringPress('sel', lineBtn(142, 'view'), null, null, 400); return (await openRowInfo(s))?.pressed }
  const view = async () => { const o = await openRowInfo(s); if (!o) return null; const foot = (await band(s)).top?.b; return { top: o.top, bottom: o.bottom, foot, vh: await P.evaluate(() => innerHeight), pressed: o.pressed, y: await P.evaluate(() => Math.round(scrollY)) } }
  const p0 = await setup(); await toTop(s); await typeFind(s, 'kes')
  await P.keyboard.press('Control+A'); await P.keyboard.type(' '); await frames(s, 2); await settle(s); await sleep(300)
  const sp = { find: await P.evaluate(() => JSON.stringify(document.querySelector('#accFind').value)), after: await view(), pickBefore: p0 }
  await shot(s, 'J54b-SE200-1d-space', null, 'css')
  await P.evaluate(() => document.activeElement?.blur()); await cancelRow(); await toTop(s); await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  const p1 = await setup(); await toTop(s); await typeFind(s, 'kes'); await P.keyboard.press('Escape'); await sleep(500); await settle(s)
  const es = { find: await P.evaluate(() => document.querySelector('#accFind').value), after: await view(), pickBefore: p1 }
  await shot(s, 'J54b-SE200-1e-escape', null, 'css')
  // the box's own clear control at SE200: is one drawn?
  const xc = await P.evaluate(() => { const f = document.querySelector('#accFind'); const r = f.getBoundingClientRect(); const wrap = f.parentElement.getBoundingClientRect(); return { boxW: Math.round(r.width), wrapW: Math.round(wrap.width), clear: [...f.parentElement.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.getAttribute('aria-label') || b.textContent.trim()) } })
  row('J54 SE200 (1d, 1e)', 'RECORD', { space: sp, escape: es, clearControl: xc }, ['J54b-SE200-1d-space.png', 'J54b-SE200-1e-escape.png'])
  await done(s)
}
dump('q-s7.json'); await closeAll()
