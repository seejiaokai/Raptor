/* [PLAN-BANNER-IN-USE] D3175 walk, walker W1 (4 Dec 26) — shared helpers over tf-walk-B-lib.mjs (the host's br-route.mjs
   recipe). Settings: ALW_URL (the frozen build on 4197), ALW_OUT (W1's picture folder), TFB_LOG/TFB_RES (W1 scratch).
   Every write goes through the app's own controls; reads (measures) use p.evaluate. */
process.env.ALW_URL ||= 'http://localhost:4197/'
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-04-banner-row/W1'
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/698995723786/scratchpad/w1'
process.env.TFB_LOG ||= SCR + '/brw1.log'
process.env.TFB_RES ||= SCR + '/brw1.jsonl'
const { mkdirSync } = await import('node:fs')
mkdirSync(process.env.ALW_OUT, { recursive: true }); mkdirSync(SCR, { recursive: true })
export const T = await import('./tf-walk-B-lib.mjs')
export const { L, log } = T
export const OUT = process.env.ALW_OUT
export const PUB = 0, UNP = 6

/* a world at size: 'D' 1536, 'P' 402 WebKit, 'P375', or {w,h} desktop Chromium at 1.25 */
export async function world(size) {
  if (size === 'P375') { L.SIZES.P.opts.viewport = { width: 375, height: 812 }; const r = await L.world('P'); r.p.size = 'P375'; r.p.phone = true; return r }
  if (size === 'P') { L.SIZES.P.opts.viewport = { width: 402, height: 874 }; const r = await L.world('P'); r.p.size = 'P402'; r.p.phone = true; return r }
  if (typeof size === 'object') { L.SIZES.D.opts.viewport = { width: size.w, height: size.h }; const r = await L.world('D'); r.p.size = 'D' + size.w; L.SIZES.D.opts.viewport = { width: 1536, height: 864 }; return r }
  L.SIZES.D.opts.viewport = { width: 1536, height: 864 }
  const r = await L.world('D'); r.p.size = 'D1536'; return r
}

/* plans A and B on Sunday through the app's own controls (br-route.mjs (3)); returns {g1, plans} */
export async function makePlans(p, di = UNP) {
  await L.go(p, 'editsched')
  await L.openBoard(p, di); const g1 = await T.addWave(p, di); const t1 = await T.setTraffic(p, di, g1, ['PLAN A ONE']); await L.closeBoard(p)
  await T.planMenu(p, di)
  await p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first().click(); await L.wait(p, 700)
  const t2 = await T.setTraffic(p, di, g1, ['PLAN B ONE'])
  const plans = await drafts(p, di)
  log('makePlans', { g1, t1, t2, plans })
  return { g1, plans }
}
export const drafts = (p, di = UNP) => p.evaluate(di => window.dayDrafts(di).map(t => ({ id: t.id, name: t.name, live: t.id === window.curDraftId(di) })), di)

export async function signOutIn(p, u, pw) {
  await p.keyboard.press('Escape').catch(() => {})
  const lo = p.locator('#logout')
  if (await lo.isVisible().catch(() => false)) await lo.click()
  else { const bg = p.locator('#burger'); if (await bg.isVisible().catch(() => false)) { await bg.click(); await L.wait(p, 500); await p.locator('#drawerLogout').click() } else await p.evaluate(() => document.getElementById('logout').click()) }
  await L.wait(p, 900)
  const c = p.locator('[role="dialog"] button, [role="alertdialog"] button').filter({ hasText: /^(Log ?out|Yes|Confirm|Sign out)/ }).filter({ visible: true }).first()
  if (await c.count()) { await c.click(); await L.wait(p, 600) }
  await p.waitForSelector('#luser', { state: 'visible', timeout: 15000 })
  await p.fill('#luser', u); await p.fill('#lpass', pw); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 })
  await p.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await L.wait(p, 700)
  return p.evaluate(() => window.CURPAGE)
}

/* the banner measure: lines of the words, each sentence's rows, the eye against the first sentence, buttons vs words,
   sideways scroll, the bar against its day column, the widest gap between two words on one row */
export const measure = (p, sel) => p.evaluate(sel => {
  const bar = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)
  if (!bar) return { shown: false }
  const R = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, r: Math.round(r.right * 10) / 10, b: Math.round(r.bottom * 10) / 10 } }
  const rowsOf = el => { const rg = document.createRange(); rg.selectNodeContents(el); const tops = []; for (const r of rg.getClientRects()) { if (r.width < 1) continue; const t = Math.round(r.top); if (!tops.some(x => Math.abs(x - t) < 4)) tops.push(t) } return tops.sort((a, b) => a - b) }
  const txt = bar.querySelector('.dprev-txt')
  const sents = [...bar.querySelectorAll('.dprev-s')]
  const eye = bar.querySelector('.pveye')
  const btns = [...bar.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0)
  const day = bar.closest('section.day') || bar.closest('#schedBoard') || bar.parentElement
  /* word gaps: each word's box by a Range over the text nodes; gaps between neighbours on one row */
  const words = []
  const tw = document.createTreeWalker(txt || bar, NodeFilter.SHOW_TEXT)
  let n; while ((n = tw.nextNode())) {
    const s = n.textContent; const re = /\S+/g; let m
    while ((m = re.exec(s))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const rs = [...rg.getClientRects()].filter(r => r.width > 0); if (rs.length) words.push({ w: m[0], l: rs[0].left, r: rs[rs.length - 1].right, t: Math.round(rs[0].top), split: rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 3 }) }
  }
  let maxGap = 0, gapAt = ''
  for (let i = 1; i < words.length; i++) if (Math.abs(words[i].t - words[i - 1].t) < 4) { const g = words[i].l - words[i - 1].r; if (g > maxGap) { maxGap = g; gapAt = words[i - 1].w + '|' + words[i].w } }
  /* where each row starts: the first word of each row */
  const rowStarts = []; for (let i = 0; i < words.length; i++) if (i === 0 || Math.abs(words[i].t - words[i - 1].t) >= 4) rowStarts.push(words[i].w)
  const rowEnds = []; for (let i = 0; i < words.length; i++) if (i === words.length - 1 || Math.abs(words[i + 1].t - words[i].t) >= 4) rowEnds.push(words[i].w)
  const cs = txt ? getComputedStyle(txt) : null
  const fs = cs ? parseFloat(cs.fontSize) : 0
  const tb = txt ? R(txt) : null
  const overlaps = btns.map(b => { const a = b.getBoundingClientRect(), t = txt ? txt.getBoundingClientRect() : null; return t ? !(a.right <= t.left || a.left >= t.right || a.bottom <= t.top || a.top >= t.bottom) : null })
  const bs = getComputedStyle(bar)
  const se = document.scrollingElement
  return {
    shown: true,
    text: bar.innerText.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(),
    tc: bar.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim(),
    cls: bar.className,
    border: bs.borderTopStyle + ' ' + bs.borderTopColor + ' ' + bs.borderTopWidth,
    color: cs ? cs.color + ' ' + cs.fontWeight : null,
    bar: R(bar), day: day ? R(day) : null,
    barWiderThanDay: day ? bar.getBoundingClientRect().width > day.getBoundingClientRect().width + 0.5 : null,
    barPastDayRight: day ? bar.getBoundingClientRect().right > day.getBoundingClientRect().right + 0.5 : null,
    txt: tb, txtLines: txt ? rowsOf(txt).length : null, lineH: cs ? cs.lineHeight : null, fontSize: fs, textAlign: cs ? cs.textAlign : null, wordSpacing: cs ? cs.wordSpacing : null,
    sents: sents.map(s => ({ t: s.textContent.replace(/\u00a0/g, ' '), rows: rowsOf(s), top: Math.round(s.getBoundingClientRect().top), w: Math.round(s.getBoundingClientRect().width), disp: getComputedStyle(s).display })),
    eye: eye ? { ...R(eye), vis: getComputedStyle(eye).display !== 'none' } : null,
    eyeVsFirst: eye && sents[0] ? Math.round(((eye.getBoundingClientRect().top + eye.getBoundingClientRect().bottom) / 2 - (rowsOf(sents[0])[0] + (parseFloat(getComputedStyle(sents[0]).lineHeight) || fs * 1.4) / 2)) * 10) / 10 : null,
    /* the eye's middle against the middle of the first sentence's first row of letters (its first text box) */
    eyeVsInk: eye && sents[0] ? (() => { const rg = document.createRange(); rg.selectNodeContents(sents[0]); const r0 = [...rg.getClientRects()].find(r => r.width > 0); const e = eye.getBoundingClientRect(); return r0 ? Math.round(((e.top + e.bottom) / 2 - (r0.top + r0.bottom) / 2) * 10) / 10 : null })() : null,
    eyeAlone: eye && txt ? eye.getBoundingClientRect().bottom <= txt.getBoundingClientRect().top + 1 : null,
    btns: btns.map((b, i) => ({ t: b.textContent.trim(), ...R(b), overlapsText: overlaps[i] })),
    order: [...bar.querySelectorAll('button, .pveye, .dprev-s')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.classList.contains('pveye') ? 'EYE' : e.tagName === 'BUTTON' ? 'BTN:' + e.textContent.trim() : 'S'),
    rowsOfBar: (() => { const tops = []; for (const e of bar.querySelectorAll('button, .pveye, .dprev-s')) { const r = e.getBoundingClientRect(); if (r.width < 1) continue; const t = Math.round(r.top); if (!tops.some(x => Math.abs(x - t) < 4)) tops.push(t) } return tops.length })(),
    maxGap: Math.round(maxGap * 10) / 10, gapAt, spaceW: (() => { const c = document.createElement('canvas').getContext('2d'); c.font = cs ? cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily : ''; return Math.round(c.measureText(' ').width * 10) / 10 })(),
    splitWords: words.filter(w => w.split).map(w => w.w), rowStarts, rowEnds,
    hscroll: se.scrollWidth > se.clientWidth + 1 ? se.scrollWidth + '>' + se.clientWidth : false,
    clipped: txt ? txt.scrollWidth > txt.clientWidth + 1 : null,
  }
}, sel)

/* a picture of the day's head + banner (scrolled into view), or of the banner alone with pad */
const cnt = {}
export async function shot(p, scen, what, barSel, headSel = null, pad = 12) {
  const k = scen + p.size; cnt[k] = (cnt[k] || 0) + 1
  const name = `${scen}-${p.size}-${cnt[k]}-${what}.png`
  const loc = p.locator(barSel).filter({ visible: true }).first()
  const vw = p.viewportSize()
  if (await loc.count()) {
    await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(250)
    const bb = await loc.boundingBox()
    let hb = headSel ? await p.locator(headSel).filter({ visible: true }).first().boundingBox().catch(() => null) : null
    if (!hb || hb.y > bb.y) hb = bb
    const x = Math.max(0, Math.min(hb.x, bb.x) - pad), y = Math.max(0, hb.y - pad)
    const w = Math.min(vw.width - x, Math.max(hb.x + hb.width, bb.x + bb.width) - x + pad), h = Math.min(vw.height - y, bb.y + bb.height - y + pad)
    await p.screenshot({ path: `${OUT}/${name}`, clip: { x, y, width: w, height: Math.max(h, 10) } })
  } else {
    const hl = headSel ? p.locator(headSel).filter({ visible: true }).first() : null
    if (hl && await hl.count()) { await hl.scrollIntoViewIfNeeded(); const hb = await hl.boundingBox(); const x = Math.max(0, hb.x - pad), y = Math.max(0, hb.y - pad); await p.screenshot({ path: `${OUT}/${name}`, clip: { x, y, width: Math.min(vw.width - x, hb.width + 2 * pad), height: Math.min(vw.height - y, Math.min(hb.height, 320) + 2 * pad) } }) }
    else await p.screenshot({ path: `${OUT}/${name}` })
  }
  return name
}
export const vbar = di => `#vWeek section.day[data-day="${di}"] .dprev-bar`
export const vday = di => `#vWeek section.day[data-day="${di}"]`
export const ebar = di => `#eWeek section.day[data-day="${di}"] .dprev-bar`
export const eday = di => `#eWeek section.day[data-day="${di}"]`
export const sbar = '#schedBoard .dprev-bar'
export const res = (p, id, verdict, what, seen, pics) => T.res(p, id, verdict, what, seen, pics)
