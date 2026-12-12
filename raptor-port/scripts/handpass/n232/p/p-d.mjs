// p-d - walker P (chat 232, U5): section F on the phone - U20, U26, U27, U28, U29. ONLY=U20 runs a part.
// node scripts/handpass/n232/p/p-d.mjs (from raptor-port/)
import { fresh, as, H, rowIn, sqFold, rowInFold, tp, L, RI, cshot, typeIn, clearFind, groups, shot, tap, sleep, say, FACT, noteNow, lineBtn, close, peopleCount, foldsState, filterOpen, filterClose, showing, ticks, clearAll, users } from './p-walk.mjs'
import { closeAll, dump, loc, go as goPage } from './p-lib.mjs'
say('p-d v1')
const ONLY = (process.env.ONLY || 'U20,U26,U27,U28,U29').split(',')
const on = id => ONLY.includes(id)
const OPEN = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) !== 'true') await tap(w, sel, 600) }
const SHUT = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) === 'true') await tap(w, sel, 600) }
const top0 = async w => { await w.page.evaluate(() => scrollTo(0, 0)); await sleep(250) }
const first = w => w.page.evaluate(() => {
  const top = document.querySelector('#accTop').getBoundingClientRect()
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
  const c = [...document.querySelectorAll('#admUsers > *')].filter(e => e.id !== 'accTop' && shown(e) && e.getBoundingClientRect().top >= top.bottom - 1)
  c.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
  const e = c[0]; if (!e) return null
  const r = e.getBoundingClientRect()
  return { el: (e.id || e.tagName + '.' + e.className).slice(0, 40), words: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50), gap: Math.round((r.top - top.bottom) * 10) / 10 }
})
const S = async (w, tag) => { const r = { find: await w.page.inputValue('#accFind'), first: await first(w), people: await peopleCount(w), showing: await showing(w), folds: await foldsState(w), g: await groups(w), open: (await RI(w, 'x'))?.pid ?? null, note: await noteNow(w), undo: await w.page.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? (b.disabled ? 'off' : 'on') + ':' + (b.title || b.getAttribute('aria-label') || '') : null }) }; const l = await L(w, tag + '.L'); FACT(tag, r); return { ...r, L: l.b } }
async function tickBy(w, re) { await filterOpen(w); const b = w.page.locator('[data-ftick]').filter({ visible: true }).filter({ hasText: re }).first(); if (!(await b.count())) { say('  no tick', String(re)); return false } await tap(w, b, 500); return true }
/* one row measured: dots' centres against People's Sign-in and Roster heads; tag box; row height */
const rowGeom = (w, pid) => w.page.evaluate(pid => {
  const heads = [...document.querySelectorAll('#accList .od-cols .od-c')].map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), cx: Math.round((r.left + r.width / 2) * 10) / 10 } })
  const rows = [...document.querySelectorAll(`#admUsers .acc-row[data-person="${pid}"]`)].filter(r => r.getBoundingClientRect().height > 1)
  return rows.map(row => {
    const rr = row.getBoundingClientRect()
    const dots = [...row.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width >= 5 && r.width <= 16 && Math.abs(r.width - r.height) < 1.5 && (parseFloat(c.borderRadius) >= r.width / 2 - 1 || /50%/.test(c.borderRadius)) }).map(e => { const r = e.getBoundingClientRect(); return { cls: e.className, cx: Math.round((r.left + r.width / 2) * 10) / 10, cy: Math.round(r.top + r.height / 2 - rr.top), bg: getComputedStyle(e).backgroundColor } })
    const tag = row.querySelector('.od-po'); const tr = tag?.getBoundingClientRect()
    const name = row.querySelector('.acc-name').getBoundingClientRect(), sub = row.querySelector('.acc-sub')?.getBoundingClientRect()
    return { in: row.closest('[id^="acc"]')?.id, h: Math.round(rr.height * 10) / 10, nameX: Math.round(name.left * 10) / 10, subX: sub ? Math.round(sub.left * 10) / 10 : null, nameTop: Math.round(name.top - rr.top), subTop: sub ? Math.round(sub.top - rr.top) : null, tag: tag ? { words: tag.textContent.trim(), x: Math.round(tr.left), right: Math.round(tr.right), top: Math.round(tr.top - rr.top), w: Math.round(tr.width), sw: tag.scrollWidth, cw: tag.clientWidth } : null, dots, sqn: row.querySelector('.acc-sqn')?.textContent.trim() ?? null, words: row.querySelector('.acc-main')?.textContent.replace(/\s+/g, ' ').trim(), right: Math.round(rr.right), vw: innerWidth }
  }).concat([{ heads }])
}, pid)

if (on('U20')) {
  const w = await fresh('four', 'ad9')
  try {
    const s = await S(w, 'U20.1'); await top0(w); await shot(w, 'U20-1-top')
    await w.page.locator('#accOutgoing').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U20-1-out-in')
    await cshot(w, 'U20-1-out-in-crop', ['#accOutgoing', '#accIncoming'])
    for (const pid of ['osp9', 'har9', 'rav9', 'shr9', 'mer9', 'her9']) FACT('U20.2.geom.' + pid, await rowGeom(w, pid))
    FACT('U20.2.cols-over-groups', await w.page.evaluate(() => [...document.querySelectorAll('#accOutgoing .od-cols, #accIncoming .od-cols')].filter(e => e.getBoundingClientRect().height > 1).length))
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U20-1-block', ['#accOthers'])
    await as(w, 'ad', 142)
    const f149 = await sqFold(w, 149); await OPEN(w, f149)
    await S(w, 'U20.4.142')
    FACT('U20.4.raven', await w.page.evaluate(sel => document.querySelector(sel)?.closest('.acc-row')?.textContent.replace(/\s+/g, ' ').trim(), await rowInFold(w, 'rav9', 149)))
    await w.page.locator(f149).scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U20-4-142-fold-149')
    /* 6: the Leave War's manning for today and ALL AVAIL, read by Kestrel */
    await as(w, 'ad9')
    await goPage(w, 'leavewar'); await sleep(2000)
    await shot(w, 'U20-6-leavewar')
    FACT('U20.6.lw', await w.page.evaluate(() => { const t = document.body.innerText.replace(/\s+/g, ' '); const i = t.search(/ALL AVAIL|AVAIL/i); return { avail: i >= 0 ? t.slice(Math.max(0, i - 120), i + 160) : null, persons: [...document.querySelectorAll('[data-testid^="person-"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.trim().split(/\s/)[0]) } }))
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U26')) {
  const w = await fresh('four', 'ad9')
  try {
    await tickBy(w, /Pilot/); await filterClose(w); await S(w, 'U26.1'); await top0(w); await shot(w, 'U26-1-pilots')
    await w.page.locator('#accOutgoing').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U26-1-pilots-groups')
    await tickBy(w, /Pilot/); await tickBy(w, /WSO/); await filterClose(w); await S(w, 'U26.2'); await top0(w); await shot(w, 'U26-2-wsos')
    await w.page.locator('#accOutgoing').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U26-2-wsos-groups')
    await tickBy(w, /WSO/); await tickBy(w, /Personnel/); await filterClose(w); await S(w, 'U26.3'); await top0(w); await shot(w, 'U26-3-personnel')
    await w.page.locator('#accOutgoing').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U26-3-personnel-groups')
    const f142 = await sqFold(w, 142); await OPEN(w, f142); await S(w, 'U26.3.142')
    await SHUT(w, f142)
    await tp(w, H.out, 'U26-4-fold-out', 700); await S(w, 'U26.4.folded'); await cshot(w, 'U26-4-folded-crop', ['#accOutgoing', '#accIncoming'])
    await tp(w, H.out, 'U26-4-unfold-out', 700)
    await tickBy(w, /Personnel/); await tickBy(w, /^\s*Member\s*$/); await filterClose(w); await S(w, 'U26.5'); await top0(w); await shot(w, 'U26-5-member')
    await w.page.locator('#accOutgoing').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U26-5-member-groups')
    await cshot(w, 'U26-5-member-block', ['#accOthers'])
    await tickBy(w, /^\s*Member\s*$/); await tickBy(w, /Pilot/); await filterClose(w)
    await typeIn(w, 'heron'); await top0(w); await S(w, 'U26.6.heron'); await shot(w, 'U26-6-pilots-heron')
    await clearFind(w); await clearAll(w); await S(w, 'U26.6.cleared')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U27')) {
  const w = await fresh('fourc', 'ad9')
  try {
    await S(w, 'U27.0')
    for (const h of [H.out, H.inc, H.oth]) await SHUT(w, h)
    await SHUT(w, H.arch)
    await S(w, 'U27.1.allfolded'); await top0(w); await shot(w, 'U27-1-allfolded')
    for (const [k, s] of [['1', 'rav'], ['2a', 'heron'], ['2b', 'hun'], ['2c', 'condor']]) {
      await typeIn(w, s); await top0(w); await S(w, `U27.${k}.${s}`); await shot(w, `U27-${k}-${s}`)
      await clearFind(w); await S(w, `U27.${k}.cleared`)
    }
    await typeIn(w, 'rav'); await tp(w, H.out, 'U27-3-fold-in-search', 700); await S(w, 'U27.3.folded')
    await w.page.locator('#accFind').tap(); await w.page.keyboard.press('End'); await w.page.keyboard.type('e', { delay: 30 }); await sleep(600)
    await top0(w); await S(w, 'U27.3.rave'); await shot(w, 'U27-3-rave')
    await clearFind(w); await S(w, 'U27.3.cleared')
    for (const h of [H.out, H.inc, H.oth, H.arch]) await OPEN(w, h)
    await S(w, 'U27.4.allopen')
    await typeIn(w, 'zzqq'); await top0(w); await S(w, 'U27.4.zzqq'); await shot(w, 'U27-4-zzqq')
    await clearFind(w); await S(w, 'U27.4.cleared')
    await SHUT(w, H.inc)
    await typeIn(w, 'osprey'); await top0(w); await S(w, 'U27.5.osprey'); await shot(w, 'U27-5-osprey')
    await clearFind(w); await S(w, 'U27.5.cleared')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U28')) {
  const w = await fresh('u28', 'ad9')
  try {
    await S(w, 'U28.0')
    for (const [k, s] of [['1a', 'rav'], ['1b', 'us9'], ['1c', 'heron'], ['2', 'er']]) {
      await typeIn(w, s); await top0(w); await S(w, `U28.${k}.${s}`); await shot(w, `U28-${k}-${s}`)
      if (k === '2') { await w.page.locator('[data-testid="acc-folds"]').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U28-2-er-lower') }
      await clearFind(w)
    }
    /* 3 */
    await tap(w, rowIn('osp9', 'out'), 700)
    await w.page.locator('#accEdRole').selectOption({ label: 'Admin' }); await sleep(400)
    await RI(w, 'U28.3.changed')
    await typeIn(w, 'rav'); await top0(w); await S(w, 'U28.3.rav'); await shot(w, 'U28-3-rav-held')
    await clearFind(w); await S(w, 'U28.3.cleared'); await RI(w, 'U28.3.cleared.row')
    await w.page.locator('#accOutgoing').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U28-3-cleared-row')
    await typeIn(w, 'rav'); await w.page.locator('#accFind').tap(); await w.page.keyboard.press('Control+A'); await w.page.keyboard.type('us9', { delay: 30 }); await sleep(600)
    await S(w, 'U28.3.us9'); await RI(w, 'U28.3.us9.row'); await top0(w); await shot(w, 'U28-3-us9')
    await clearFind(w); if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500)
    await as(w, 'ad', 142)
    for (const s of ['rav', 'heron']) { await typeIn(w, s); await top0(w); await S(w, `U28.4.${s}`); await shot(w, `U28-4-142-${s}`); await clearFind(w) }
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U29')) {
  const w = await fresh('four29', 'ad9')
  try {
    await S(w, 'U29.0')
    await tap(w, rowIn('osp9', 'out'), 700); await w.page.locator('#accEdRole').selectOption({ label: 'Admin' }); await sleep(400); await RI(w, 'U29.1.changed')
    await tp(w, H.out, 'U29-1-fold-out', 700); await S(w, 'U29.1.folded')
    await tp(w, H.out, 'U29-1-unfold-out', 700); await tap(w, rowIn('osp9', 'out'), 700); await RI(w, 'U29.1.reopened'); await tap(w, '#accEdCancel', 500)
    await tap(w, rowIn('her9', 'inc'), 700); await RI(w, 'U29.2.open')
    const nb = w.page.locator('#accEdName, #accGiveName').filter({ visible: true }).first()
    if (await nb.count()) { await nb.tap(); await w.page.keyboard.type('wkheron@mail', { delay: 20 }); await sleep(400) } else FACT('U29.2', 'no sign-in box')
    await RI(w, 'U29.2.typed')
    await tp(w, H.inc, 'U29-2-fold-in', 700); await S(w, 'U29.2.folded')
    await tp(w, H.inc, 'U29-2-unfold-in', 700); await tap(w, rowIn('her9', 'inc'), 700); await RI(w, 'U29.2.reopened'); await tap(w, '#accEdCancel', 500)
    await OPEN(w, H.arch); await tap(w, '#accArchList .acc-row[data-person="con9"] .acc-tap', 700)
    await w.page.locator('#accArCs').fill(''); await w.page.locator('#accArCs').tap(); await w.page.keyboard.type('Walkrename', { delay: 20 }); await sleep(300)
    await RI(w, 'U29.3.typed')
    await tp(w, H.arch, 'U29-3-fold-arch', 700); await S(w, 'U29.3.folded')
    await tp(w, H.arch, 'U29-3-unfold-arch', 700); await RI(w, 'U29.3.reopened'); await shot(w, 'U29-3-reopened')
    if (await w.page.locator('#accArCancel:visible').count()) await tap(w, '#accArCancel', 500)
    await S(w, 'U29.end')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}
await closeAll()
dump('p-d.json')
