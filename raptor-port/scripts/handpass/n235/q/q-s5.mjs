// q-s5 v1 - walker Q: the SE200 / PC200 parts. J54 SE200 (a cleared search brings the open row into view: Backspace,
// the box's x, select-all + space; the row taller than the room - which end shows, Save in sight?), J17 SE200 (the Add
// form stays open while jumping), J35 SE200 (states the sweep never had: Add open, Filter open then stuck, a row open
// under the band, a search typed), J38 iP and SE200 (the "Not saved" band while pinned, the ?savefail switch - his D1666
// test switch, a stand-in), J11 PC200 (a folded group reached by its jump, mouse presses). ONLY env.
import { open, signIn, go, users, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollToY, toTop, toFoot, frames, row, dump, mark, boxOf, rowSel, openRowInfo, typeFind, clearFind, map, compact, noteNow, recStart, recStop, recSum } from './q-lib.mjs'
say('q-s5 v2')
const ONLY = process.env.ONLY || 'j54,j17,j35,j38,j11'
const want = k => ONLY.split(',').includes(k)
let s, P, Y
async function fresh(world, who, PR, suffix = '') { s = await open(world, { P: PR, suffix }); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10); await signIn(s, who); await go(s, 'admin'); await users(s) }
// SE200's rows are 150-210px tall and the page re-draws while it scrolls (a mark set on a row can be lost): a part is found
// afresh on every step by what it says, brought into sight by the browser's own scroll (a finger's stand-in), then pressed
// at its place - its first line (the name), as a person presses a tall row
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
    await P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), bx.y < ln ? bx.y - ln - 20 : Math.min(600, bx.y + bx.h - vh + 20)); await settle(s)
  }
  return null
}
const cancelRow = async () => { if (await openRowInfo(s)) await bringPress('btn', '^Cancel$', '#page-admin .acc-edit button', null, 500) }
const openFold2 = async num => { const f = await findBox('fold', String(num)); if (f && f.open !== 'true') await bringPress('fold', String(num), null, null, 600) }
const foldSel = async num => P.evaluate(num => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-pwf', num); return { sel: `[data-pwf="${num}"]`, open: b.getAttribute('aria-expanded') === 'true' } }, String(num))
async function openFold(num) { const f = await foldSel(num); if (f && !f.open) await bringAndTap(s, f.sel, null, 600); return f }
const lineBtn = (num, v) => `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`
const inView = async () => { const o = await openRowInfo(s); if (!o) return null; const foot = (await band(s)).top?.b; const vh = await P.evaluate(() => innerHeight); const save = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save/.test(b.textContent.trim())); if (!b) return null; const r = b.getBoundingClientRect(); return { y: Math.round(r.top), b: Math.round(r.bottom) } }); return { name: o.name, top: o.top, bottom: o.bottom, h: o.bottom - o.top, bandFoot: foot, vh, room: vh - foot, topClear: o.top >= foot - 0.5, inScreen: o.top < vh && o.bottom > foot, wholeFits: o.top >= foot && o.bottom <= vh, save, saveInSight: !!save && save.y >= foot && save.b <= vh, pressed: o.pressed } }

if (want('j54')) {
  await fresh('jump142', 'ad2', 'SE200'); await assertWhole(s)
  const out = []
  for (const how of ['backspace', 'x', 'space']) {
    await openFold2(149)
    await bringPress('row', 'Kestrel', '[data-testid="acc-folds"]', null, 700)
    const vb = await boxOf(s, lineBtn(142, 'view')); if (vb) await bringPress('sel', lineBtn(142, 'view'), null, null, 400)
    const p0 = (await openRowInfo(s))?.pressed
    await toTop(s); await typeFind(s, 'kes'); const w = await inView()
    const y0 = await Y()
    if (how === 'backspace') { for (let i = 0; i < 3; i++) await P.keyboard.press('Backspace') }
    if (how === 'x') { const xb = await P.evaluate(() => { const b = [...document.querySelectorAll('.od-find button, .searchbox button, #accFindClear')].find(b => b.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-pw', 'fx'); return b.getAttribute('aria-label') || b.textContent.trim() }); if (xb) await tapAt(s, '[data-pw="fx"]', null, 0); else { const fb = await boxOf(s, '#accFind'); await P.touchscreen.tap(fb.x + fb.w - 8, fb.y + fb.h / 2) } }
    if (how === 'space') { await P.keyboard.press('Meta+A'); await P.keyboard.type(' ') }
    await frames(s, 2); const yA = await Y(); await settle(s); await sleep(300)
    const v = await inView(); await shot(s, `J54-SE200-${how}`, null, 'css')
    out.push({ how, pickBefore: p0, whileSearching: w && { top: w.top }, find: await P.evaluate(() => JSON.stringify(document.querySelector('#accFind').value)), y0, yTwoFrames: yA, yRest: await Y(), after: v })
    await P.evaluate(() => document.activeElement?.blur()); await cancelRow(); if (await P.evaluate(() => document.querySelector('#accFind').value)) await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  }
  say('J54', J(out))
  const ok = out.every(x => x.after && x.after.inScreen && x.after.topClear && J(x.after.pressed) === J(x.pickBefore))
  row('J54 SE200 (1, 3)', ok ? (out.some(x => x.after && !x.after.wholeFits) ? 'RECORD' : 'PASS') : 'FAIL', out, out.map(x => `J54-SE200-${x.how}.png`))
  // a whole row (Outlaw, People) open, `outl`, cleared - the tall editor at SE200
  await scrollToY(s, 1200); await bringPress('row', 'Outlaw', null, null, 700)
  const big = await inView(); await toTop(s); await typeFind(s, 'outl'); await clearFind(s); await settle(s); await sleep(300)
  const bigAfter = await inView(); await shot(s, 'J54-SE200-whole-row-cleared', null, 'css')
  row('J54 SE200 (3) a whole row', 'RECORD', { opened: big, afterClear: bigAfter }, ['J54-SE200-whole-row-cleared.png'])
  await cancelRow(); await done(s)
}

if (want('j17')) {
  await fresh('jump142', 'ad2', 'SE200'); await assertWhole(s)
  const out = {}
  // mid-list with Incoming held, "+ Add a person" - it scrolled away on a phone: the page to its top by a hand (stand-in)
  await toTop(s); await tapAt(s, '.od-jumps > button.od-jump[data-jump="incoming"]', null, 900); await settle(s)
  out.held = (await lit(s)).join('+'); out.heldY = await Y()
  await toTop(s); await sleep(200); out.afterTopLit = (await lit(s)).join('+')
  const ta = await bringPress('sel', '#accAddOpen', null, 'J17-SE200-1-add', 700)
  out.form = await P.evaluate(() => { const jr = document.querySelector('.od-jumps').getBoundingClientRect(), f = document.querySelector('#accAddBlock')?.getBoundingClientRect(); return f ? { gap: Math.round((f.top - jr.bottom) * 10) / 10, focus: document.activeElement?.id, opener: !!document.querySelector('#accAddOpen') } : null })
  await tapAt(s, '#accAddCs', null, 200); await P.keyboard.type('Walkqq', { delay: 25 }); await P.evaluate(() => document.activeElement?.blur())
  const bandH0 = (await band(s)).top?.h
  const presses = []
  for (const k of ['outgoing', 'incoming', 'others', 'people']) {
    const t = await tapAt(s, `.od-jumps > button.od-jump[data-jump="${k}"]`, k === 'others' ? 'J17-SE200-2-jump-others' : null, 0); await settle(s); await sleep(250)
    const ln = await line(s); presses.push({ k, off: ln.heads[k] ? Math.round((ln.heads[k].top - ln.line) * 10) / 10 : null, line: ln.line, band: ln.band, formOpen: !!(await boxOf(s, '#accAddBlock')), cs: await P.evaluate(() => document.querySelector('#accAddCs')?.value), foot: ln.y >= ln.max })
  }
  out.presses = presses; out.bandH0 = bandH0
  await toTop(s); await bringPress('btn', '^Cancel$', '#accAddBlock button', 'J17-SE200-3-cancel', 600)
  out.afterCancel = { opener: await boxOf(s, '#accAddOpen'), band: (await band(s)).top, head: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()) }
  const ok = out.form?.gap === 10 && presses.every(p => p.formOpen && p.cs === 'Walkqq' && (Math.abs(p.off) <= 1 || p.foot)) && /59/.test(out.afterCancel.head || '')
  row('J17 SE200', ok ? 'PASS' : 'FAIL', out, [...(ta?.pics || []), 'J17-SE200-2-jump-others-tap.png', 'J17-SE200-2-jump-others.png', 'J17-SE200-3-cancel-tap.png', 'J17-SE200-3-cancel.png'])
  await done(s)
}

const leak = () => P.evaluate(() => {
  const top = document.getElementById('accTop'), wrap = document.querySelector('#accTop > .od-topwrap'); if (!wrap) return { none: true }
  const w = wrap.getBoundingClientRect(), bar = document.querySelector('#shell > .topbar, .topbar').getBoundingClientRect().bottom
  const fr = document.querySelector('.od-findrow').getBoundingClientRect(), jr = document.querySelector('.od-jumps').getBoundingClientRect()
  const pts = []
  for (let x = 2; x < innerWidth; x += 6) { for (let y = bar + 0.5; y < w.top; y += 2) pts.push([x, y, 'above']); for (let y = fr.bottom + 0.5; y < jr.top; y += 2) pts.push([x, y, 'between']); for (let y = w.bottom + 0.5; y < w.bottom + 11; y += 2) pts.push([x, y, 'foot']) }
  for (let y = w.top; y < w.bottom; y += 4) { for (let x = 1; x < w.left; x += 3) pts.push([x, y, 'left']); for (let x = w.right + 1; x < innerWidth; x += 3) pts.push([x, y, 'right']) }
  const bs = [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.getBoundingClientRect())
  for (let x = jr.left + 1; x < jr.right; x += 3) for (let y = jr.top + 0.5; y < jr.bottom; y += 2) if (!bs.some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) pts.push([x, y, 'jumpgap'])
  const hits = []
  for (const [x, y, where] of pts) { const e = document.elementFromPoint(x, y); if (!e) continue; if (!e.closest('#accTop') && !e.closest('.topbar') && !e.closest('#accFilterPanel') && e.closest('#admUsers')) hits.push(where + '@' + Math.round(x) + ',' + Math.round(y) + ':' + (e.id || e.className || e.tagName).toString().slice(0, 30)) }
  return { stuck: top.hasAttribute('data-stuck'), n: pts.length, hits: hits.slice(0, 6), nHits: hits.length }
})
async function slowLeak(tag, from, to, step = 8) {
  await scrollToY(s, from); const bad = []; let n = 0, stuckN = 0
  for (let y = from; y <= to; y += step) { await P.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y); await frames(s, 2); const lk = await leak(); n++; if (lk.stuck) { stuckN++; if (lk.nHits) bad.push({ y, ...lk }) } }
  return { tag, reads: n, stuckReads: stuckN, leaks: bad.length, first: bad.slice(0, 2) }
}
if (want('j35')) {
  await fresh('jump142', 'ad2', 'SE200'); await assertWhole(s)
  const L = []
  await toTop(s); await bringPress('sel', '#accAddOpen', null, null, 600); await P.evaluate(() => document.activeElement?.blur()); L.push(await slowLeak('a-addOpen', 0, 500)); await shot(s, 'J35-SE200-a-add-stuck', null, 'css')
  await toTop(s); await bringPress('btn', '^Cancel$', '#accAddBlock button', null, 500)
  await toTop(s); await tapAt(s, '#accFilter', null, 500); L.push(await slowLeak('b-filterOpen', 0, 300)); await shot(s, 'J35-SE200-b-filter-stuck', null, 'css'); L.at(-1).panel = await boxOf(s, '#accFilterPanel')
  if (await boxOf(s, '#accFilterPanel')) await tapAt(s, '#accFilter', null, 400)
  await toTop(s); await typeFind(s, 'hun'); await P.evaluate(() => document.activeElement?.blur()); const mx = await P.evaluate(() => document.scrollingElement.scrollHeight - innerHeight); L.push(await slowLeak('e-search-hun', 0, Math.min(500, mx))); L.at(-1).max = mx; await shot(s, 'J35-SE200-e-search', null, 'css')
  await toTop(s); await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  await scrollToY(s, 1200); await bringPress('row', 'Outlaw', null, null, 700)
  const ri = await openRowInfo(s); const ln = await line(s)
  if (!ri) { say('  J35 c: no row open'); L.push({ tag: 'c-rowOpen', none: true }) } else
  L.push(await slowLeak('c-rowOpen', Math.max(0, ln.y + ri.top - ln.line - 150), ln.y + ri.top - ln.line + 400)); await shot(s, 'J35-SE200-c-row-under-band', null, 'css')
  await cancelRow()
  // (f) the one-to-a-row look's own gaps were read in every pass above (the jumps' gap points)
  say('LEAK', J(L))
  row('J35 SE200', L.every(x => x.leaks === 0 && x.stuckReads > 0) ? 'PASS' : 'FAIL', L, ['J35-SE200-a-add-stuck.png', 'J35-SE200-b-filter-stuck.png', 'J35-SE200-e-search.png', 'J35-SE200-c-row-under-band.png'])
  await done(s)
}

if (want('j38')) for (const PR of ['iP', 'SE200']) {
  await fresh('jump142', 'ad2', PR, '?savefail'); await assertWhole(s)
  const out = {}
  await scrollToY(s, 1500); const b0 = await band(s); const ln0 = await line(s); out.before = { bar: b0.bar, top: b0.top, line: ln0.line, spt: ln0.spt }
  // a small real change: Outlaw's row, a Seat or Role changed and Saved (whatever the row offers first), by taps
  await bringPress('row', 'Outlaw', null, null, 700)
  const sel = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const sl = [...ed.querySelectorAll('select')].find(x => x.getBoundingClientRect().width > 1 && x.options.length > 1); if (!sl) return null; sl.setAttribute('data-pw', 'chg'); return { id: sl.id, v: sl.value, opts: [...sl.options].map(o => o.value) } })
  out.changed = sel
  if (sel) { const nv = sel.opts.find(v => v !== sel.v); await P.locator('[data-pw="chg"]').selectOption(nv) }
  await bringPress('btn', '^Save', '#page-admin .acc-edit button', null, 0)
  await recStart(s); await frames(s, 1)
  const f1 = await band(s); const ln1 = await line(s); await shot(s, `J38-${PR}-1-not-saved-first`, null, 'css')
  await sleep(900); await settle(s)
  const f2 = await band(s); const ln2 = await line(s); recSum(await recStop(s))
  out.firstFrame = { bar: f1.bar, top: f1.top?.y, line: ln1.line, spt: ln1.spt }; out.settled = { bar: f2.bar, top: f2.top?.y, line: ln2.line, spt: ln2.spt, y: ln2.y }
  out.bandText = await P.evaluate(() => { const e = [...document.querySelectorAll('.topbar *, #saveFail, .savefail, [data-savefail]')].find(e => /Not saved/.test(e.textContent) && e.getBoundingClientRect().width > 1); return e ? e.closest('div')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : null })
  await shot(s, `J38-${PR}-2-not-saved`, null, 'css')
  // the gap between the taller bar and the pinned rows: anything of the list showing there?
  out.gapLeak = await leak()
  // People pressed -> stops under the taller bar
  await tapAt(s, '.od-jumps > button.od-jump[data-jump="people"]', null, 0); await settle(s); await sleep(250)
  const lp = await line(s); out.people = { head: lp.heads.people?.top, line: lp.line, off: lp.heads.people ? Math.round((lp.heads.people.top - lp.line) * 10) / 10 : null }
  await shot(s, `J38-${PR}-3-people-under-taller-bar`, null, 'css')
  // Retry: the failure stays while the switch is on
  const rt = await mark(s, 'button', '^Retry', 'rt'); if (rt) { await tapAt(s, rt, `J38-${PR}-4-retry`, 900); out.afterRetry = await P.evaluate(() => [...document.querySelectorAll('body *')].some(e => e.children.length === 0 && /Not saved/.test(e.textContent) && e.getBoundingClientRect().width > 1)) }
  out.errs = s.errs
  const ok = out.bandText && Math.abs(out.firstFrame.top - (out.firstFrame.bar)) <= 1 && Math.abs(out.people.off) <= 1 && out.afterRetry !== false && out.gapLeak.nHits === 0
  row(`J38 ${PR}`, ok ? 'PASS' : 'RECORD', out, [`J38-${PR}-1-not-saved-first.png`, `J38-${PR}-2-not-saved.png`, `J38-${PR}-3-people-under-taller-bar.png`, `J38-${PR}-4-retry-tap.png`, `J38-${PR}-4-retry.png`])
  await done(s)
}

if (want('j11')) {
  await fresh('jump142', 'ad2', 'PC200'); await assertWhole(s)
  const out = []
  // fold Outgoing by its heading, then press its jump
  const og = await P.evaluate(() => { const h = document.querySelector('#accOutHead'); const b = h?.querySelector('button, [data-fold]') || h; b?.setAttribute('data-pw', 'oh'); return h ? h.textContent.replace(/\s+/g, ' ').trim() : null })
  await bringAndTap(s, '[data-pw="oh"]', null, 600)
  const folded = await P.evaluate(() => document.querySelector('#accOutHead')?.textContent.replace(/\s+/g, ' ').trim())
  const jo = jstr(await jumps(s))
  await toTop(s)
  const jb0 = await boxOf(s, '.od-jumps > button.od-jump[data-jump="outgoing"]')
  await recStart(s)
  const t = await tapAt(s, '.od-jumps > button.od-jump[data-jump="outgoing"]', 'J11-PC200-1-press-outgoing', 0)
  const jb1 = await boxOf(s, '.od-jumps > button.od-jump[data-jump="outgoing"]')
  await settle(s); await sleep(300); const rs = recSum(await recStop(s))
  const jb2 = await boxOf(s, '.od-jumps > button.od-jump[data-jump="outgoing"]')
  const opened = await P.evaluate(() => document.querySelector('#accOutHead')?.textContent.replace(/\s+/g, ' ').trim())
  const ln = await line(s); await shot(s, 'J11-PC200-2-outgoing-opened', null, 'css')
  // press again while open -> stays open
  await tapAt(s, '.od-jumps > button.od-jump[data-jump="outgoing"]', null, 0); await settle(s); await sleep(300)
  const again = await P.evaluate(() => document.querySelector('#accOutHead')?.textContent.replace(/\s+/g, ' ').trim())
  out.push({ before: og, folded, jumpsWhileFolded: jo, opened, again, run: rs, head: ln.heads.outgoing, line: ln.line, jumpBox: [jb0 && Math.round(jb0.y), jb1 && Math.round(jb1.y), jb2 && Math.round(jb2.y)] })
  // From other squadrons folded, then its jump: the block opens, View only stays folded
  await toFoot(s)
  await P.evaluate(() => { const h = document.querySelector('#accOtherHead'); const b = h?.querySelector('button, [data-fold]') || h; b?.setAttribute('data-pw', 'xh') })
  await bringAndTap(s, '[data-pw="xh"]', null, 600)
  const xf = await P.evaluate(() => document.querySelector('#accOtherHead')?.textContent.replace(/\s+/g, ' ').trim())
  await toTop(s); await tapAt(s, '.od-jumps > button.od-jump[data-jump="others"]', 'J11-PC200-3-press-others', 0); await settle(s); await sleep(300)
  const xo = await P.evaluate(() => ({ head: document.querySelector('#accOtherHead')?.textContent.replace(/\s+/g, ' ').trim(), vo: document.querySelector('#accViewToggle')?.textContent.replace(/\s+/g, ' ').trim() }))
  await shot(s, 'J11-PC200-4-others-opened', null, 'css')
  out.push({ othersFolded: xf, afterJump: xo })
  const ok = /▸/.test(out[0].folded) && /▾/.test(out[0].opened) && /▾/.test(out[0].again) && /Outgoing 1/.test(jo) && /▸/.test(xf) && /▾/.test(xo.head) && /▸/.test(xo.vo || '') && out[0].jumpBox[0] === out[0].jumpBox[1]
  row('J11 PC200', ok ? 'PASS' : 'FAIL', { out, errs: s.errs }, [...(t?.pics || []), 'J11-PC200-2-outgoing-opened.png', 'J11-PC200-3-press-others-tap.png', 'J11-PC200-3-press-others.png', 'J11-PC200-4-others-opened.png'])
  await done(s)
}
dump('q-s5.json'); await closeAll()
