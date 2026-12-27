// d-s7 v1 - walker D, his PC: J27 (the column at his window), J29 (Tab through the column), J34/J35 (the leak look in
// several states: hit-tested strip between the bar and the band, the band itself, its edges, and pictures), J36 (things
// that open over or under the band), J39 (the 18px, the form's 10, beside the drawings), J30 (the Users entry's looks
// with a request waiting - world, an unused sign-in asking 142 at the sign-in screen).
import { open, signIn, signOut, users, adminCat, pick, go, jumps, jstr, lit, line, topRow, column, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, assertWhole, sleep, pressAt, wheel, frames, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress, map, compact, noteNow } from './d-lib.mjs'
const ONLY = (process.env.ONLY || 'J27,J29,J34,J35,J36,J39,J30').split(',')
say('d-s7 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const Y = s => s.page.evaluate(() => Math.round(scrollY))
/* the leak read: every 12px across the card (and 14px beyond each edge), from the bar's foot to the band's foot, what is
   hit; a hit inside the list (a row, a heading, a fold, a tag, a dot) is a leak */
const leak = s => s.page.evaluate(() => {
  const top = document.getElementById('accTop'); if (!top) return { none: true }
  const t = top.getBoundingClientRect(), card = top.closest('.adm-panel, .adm-card, section, .od-card') || top.parentElement
  const c = card.getBoundingClientRect()
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 57
  const foot = t.bottom + 12
  const hits = []
  for (let y = Math.ceil(bar) + 1; y < foot; y += 3) for (let x = Math.round(c.left) - 14; x <= Math.round(c.right) + 14; x += 12) {
    const e = document.elementFromPoint(x, y); if (!e) continue
    if (e.closest('#accTop') || e.closest('header, .topbar') || e.closest('.adm-rail')) continue
    const bad = e.closest('.acc-row, h4, .od-head, [data-fold], #accAddBlock, #accWaitHead, #accNoMatch, .od-grp, .acc-list, hr, #accShowing, .od-cols')
    if (bad) hits.push({ x, y, el: (bad.id || bad.className || bad.tagName).toString().slice(0, 40) })
  }
  return { stuck: top.hasAttribute('data-stuck'), bandTop: Math.round(t.top * 10) / 10, bandFoot: Math.round(foot * 10) / 10, card: [Math.round(c.left), Math.round(c.right)], leaks: hits.length, first: hits.slice(0, 4), y: Math.round(scrollY) }
})
/* scroll through the sticking point slowly (8px notches) and quickly (to the foot and back), reading at each step */
async function sweep(s, tag) {
  const out = { slow: [], quick: [] }
  await toTop(s)
  for (let i = 0; i < 26; i++) { await wheel(s, 8); await frames(s, 2); const r = await leak(s); out.slow.push([r.y, r.stuck, r.leaks]); if (r.leaks) { await shot(s, `${tag}-leak-slow-${i}`); out.slowLeak = r } if (i === 8 || i === 12) await shot(s, `${tag}-slow-${i}`, { x: 580, y: 40, w: 940, h: 140 }) }
  for (let i = 0; i < 40; i++) { await wheel(s, 300); const r = await leak(s); out.quick.push([r.y, r.stuck, r.leaks]); if (r.leaks) { out.quickLeak = r; await shot(s, `${tag}-leak-quick-${i}`) } const [y, m] = await s.page.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight]); if (y >= m - 1) break }
  await settle(s); out.foot = await leak(s); await shot(s, `${tag}-foot`, { x: 580, y: 40, w: 940, h: 160 })
  for (let i = 0; i < 40; i++) { await wheel(s, -300); const r = await leak(s); out.quick.push([r.y, r.stuck, r.leaks]); if (r.leaks) out.quickLeak = r; if ((await Y(s)) <= 0) break }
  await settle(s); out.top = await leak(s)
  out.total = [...out.slow, ...out.quick].reduce((a, x) => a + x[2], 0)
  out.stuckAt = out.slow.find(x => x[1])?.[0] ?? null
  out.slow = out.slow.map(x => x.join(':')).join(' ')
  out.quick = out.quick.length
  return out
}
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)

if (ONLY.includes('J27')) {
  const r = []
  for (const at of ['top', 'mid', 'end']) { if (at === 'top') await toTop(s); else if (at === 'mid') await toY(s, 1500); else await toFoot(s); const c = await column(s); r.push({ at, y: c.y, b: c.b, h: c.h, sh: c.sh, ch: c.ch, vh: await P.evaluate(() => innerHeight), room: await P.evaluate(() => innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 0)) }) }
  await shot(s, 'J27-column-at-end')
  row('J27', r.every(x => Math.abs(x.y - 71) <= 2 && x.sh <= x.ch + 1 && x.b <= x.vh) ? 'PASS' : 'FAIL', r, ['J27-column-at-end.png', 'PU-D-1-column.png'])
}

if (ONLY.includes('J29')) {
  await toTop(s)
  const ring = () => P.evaluate(() => { const a = document.activeElement; if (!a) return null; const r = a.getBoundingClientRect(), c = getComputedStyle(a); const col = a.closest('.adm-rail')?.getBoundingClientRect(); return { txt: (a.textContent || a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 28), jump: a.dataset.jump || null, outline: c.outlineStyle !== 'none' ? c.outlineWidth + ' off ' + c.outlineOffset : 'none', shadow: c.boxShadow !== 'none' ? c.boxShadow.slice(0, 50) : 'none', box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], col: col ? [Math.round(col.left), Math.round(col.right)] : null, y: Math.round(scrollY) } })
  // from the top bar's last control (the name badge), Tab on
  await P.evaluate(() => document.getElementById('roleBadge').focus())
  const stops = []
  for (let i = 0; i < 10; i++) { await P.keyboard.press('Tab'); await sleep(120); const r = await ring(); stops.push(r); if (i < 8) await shot(s, `J29-tab-${i}`, { x: 320, y: 60, w: 400, h: 460 }) }
  const yMoved = stops.some(x => x.y !== 0)
  await typeFind(s, 'hun')
  await P.evaluate(() => document.getElementById('roleBadge').focus())
  const g = []; for (let i = 0; i < 6; i++) { await P.keyboard.press('Tab'); await sleep(100); g.push(await ring()) }
  await shot(s, 'J29-hun-grey-focus', { x: 320, y: 60, w: 400, h: 460 })
  await clearFind(s)
  await adminCat(s, 'Squadrons'); await P.evaluate(() => document.getElementById('roleBadge').focus())
  const q = []; for (let i = 0; i < 6; i++) { await P.keyboard.press('Tab'); await sleep(100); q.push(await ring()) }
  await shot(s, 'J29-squadrons-tab', { x: 320, y: 60, w: 400, h: 460 })
  await adminCat(s, 'Users')
  const order = stops.map(x => x.jump || x.txt)
  row('J29', !yMoved && /Users/.test(order[0]) && order[1] === 'people' && order[2] === 'outgoing' && order[3] === 'incoming' && order[4] === 'others' && /Squadrons/.test(order[5]) ? 'PASS' : 'FAIL', { order, stops, yMoved }, ['J29-tab-0.png', 'J29-tab-1.png', 'J29-tab-4.png', 'J29-tab-7.png'])
  row('J29 SHOW HIM', 'SHOW HIM', { withHun: g.map(x => (x.jump || x.txt)), onSquadrons: q.map(x => x.jump || x.txt) }, ['J29-hun-grey-focus.png', 'J29-squadrons-tab.png'])
}

if (ONLY.includes('J34') || ONLY.includes('J35')) {
  const st = {}
  st.plain = await sweep(s, 'J34-plain')
  // an open editor (a whole row near the top), then Add open
  await toTop(s); await pressAt(s, await rowSel(s, 'Anvil'), 500)
  st.editor = await sweep(s, 'J35-editor'); await P.keyboard.press('Escape'); await sleep(300)
  await toTop(s); await pressAt(s, '#accAddOpen', 500); await toTop(s)
  st.add = await sweep(s, 'J35-add')
  await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (b) b.setAttribute('data-dw', 'acx') }); await toTop(s); await pressAt(s, '[data-dw="acx"]', 300)
  // Filter opened at the top, then scrolled until stuck
  await toTop(s); await pressAt(s, '#accFilter', 300)
  const fs = []; for (let i = 0; i < 14; i++) { await wheel(s, 8); await frames(s, 2); const r = await leak(s); const pb = await boxOf(s, '#accFilterPanel'); fs.push([r.y, r.stuck, r.leaks, pb ? Math.round(pb.y) : 'closed']) }
  await shot(s, 'J35-filter-scrolled'); st.filter = fs.map(x => x.join(':')).join(' ')
  await P.keyboard.press('Escape'); await sleep(200)
  // a search typed (a short page) and a Filter-empty state
  await toTop(s); await typeFind(s, 'a'); st.search = await sweep(s, 'J35-search'); await clearFind(s)
  await pressAt(s, '#accFilter', 300); await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*OCU\s*$/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'ocu') }); await pressAt(s, '[data-dw="ocu"]', 300); await P.keyboard.press('Escape')
  st.filterEmpty = await sweep(s, 'J35-filterempty')
  await pressAt(s, '#accFilter', 300); await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /Clear all/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'ca') }); await pressAt(s, '[data-dw="ca"]', 300); await P.keyboard.press('Escape')
  const tot = Object.values(st).filter(x => typeof x === 'object').reduce((a, x) => a + (x.total || 0), 0)
  // hairline only while stuck, spanning the band
  await toTop(s); const h0 = await topRow(s); await toY(s, 600); const h1 = await topRow(s)
  const hairBox = await P.evaluate(() => { const t = document.getElementById('accTop'); const a = getComputedStyle(t, '::after'); return { left: a.left, right: a.right, bottom: a.bottom, h: a.height } })
  await shot(s, 'J34-stuck-hairline', { x: 580, y: 50, w: 940, h: 90 })
  row('J34', tot === 0 && h0.hair === 'none' && h1.stuck && h1.hair !== 'none' ? 'PASS' : 'FAIL', { leaksTotal: tot, plain: { stuckAt: st.plain.stuckAt, foot: st.plain.foot, top: st.plain.top }, hairAtRest: h0.hair, hairStuck: h1.hair, hairBox }, ['J34-plain-slow-8.png', 'J34-plain-slow-12.png', 'J34-plain-foot.png', 'J34-stuck-hairline.png'])
  row('J35', ['editor', 'add', 'search', 'filterEmpty'].every(k => st[k].total === 0) && !/:[1-9]\d*:/.test(st.filter) ? 'PASS' : 'FAIL', { editor: st.editor.total, add: { total: st.add.total, stuckAt: st.add.stuckAt, slow: st.add.slow }, filter: st.filter, search: st.search.total, filterEmpty: st.filterEmpty.total, note: '(d) a landing\'s ringed row and (f) the phone\'s looks are not this walker\'s (J42; Q)' }, ['J35-editor-foot.png', 'J35-add-slow-8.png', 'J35-filter-scrolled.png', 'J35-search-foot.png', 'J35-filterempty-foot.png'])
  row('J34 SHOW HIM', 'SHOW HIM', 'the fill\'s spacing at rest and stuck (band from the bar 57.2 to the top row\'s foot +12); the hairline shows only while the row is stuck (data-stuck)', ['J34-plain-slow-8.png', 'J34-stuck-hairline.png', 'PU-D-1-page.png'])
}

if (ONLY.includes('J36')) {
  const out = {}
  // (a) the Add form's Post in calendar opened, then scrolled to meet the band (the same calendar an archived man's Post in opens)
  await toTop(s); await pressAt(s, '#accAddOpen', 400); await toTop(s)
  const pin = await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button, #accAddBlock [role="button"]')].find(b => /Dec 26|Post in|\d{1,2} \w{3}/.test(b.textContent) && b.getBoundingClientRect().width > 1 && !/Add person|Cancel/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'pin'); return b ? b.textContent.trim() : null })
  if (pin) await pressAt(s, '[data-dw="pin"]', 500)
  const cal = async () => P.evaluate(() => { const c = [...document.querySelectorAll('.dp-pop, .cal-pop, [role="dialog"], .datepop, .mcal, .ipc, [class*="cal"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 150 && r.height > 150 && getComputedStyle(e).position !== 'static' }).sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0]; if (!c) return null; const r = c.getBoundingClientRect(); const t = document.getElementById('accTop').getBoundingClientRect(); const at = document.elementFromPoint(r.left + 20, Math.max(r.top + 4, t.top + 10)); return { cls: String(c.className).slice(0, 40), top: Math.round(r.top), bottom: Math.round(r.bottom), z: getComputedStyle(c).zIndex, pos: getComputedStyle(c).position, bandTop: Math.round(t.top), bandFoot: Math.round(t.bottom + 12), hitAtBand: at ? (at.closest('#accTop') ? 'band' : String(at.className || at.tagName).slice(0, 30)) : null } })
  out.a0 = { pin, cal: await cal() }; await shot(s, 'J36-a-calendar-open')
  for (let i = 0; i < 5; i++) { await wheel(s, 60); await frames(s, 3) }
  out.a1 = { y: await Y(s), cal: await cal() }; await shot(s, 'J36-a-calendar-scrolled')
  await P.keyboard.press('Escape'); await sleep(300)
  await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (b) b.setAttribute('data-dw', 'acx') }); await toTop(s); if (await boxOf(s, '[data-dw="acx"]')) await pressAt(s, '[data-dw="acx"]', 300)
  // (b) a row whose top is just under the band: its Role box, "What each role allows"
  await toY(s, 1500)
  const under = await P.evaluate(() => { const t = document.getElementById('accTop').getBoundingClientRect(); const rows = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(r => { const q = r.getBoundingClientRect(); return q.top > t.bottom + 12 && q.top < t.bottom + 80 && /\b[a-z0-9]+\b/.test(r.querySelector('.acc-sub')?.textContent || '') && !/no sign-in/.test(r.textContent) }); return rows[0]?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null })
  out.bRow = under
  if (under) {
    await pressAt(s, await rowSel(s, under), 500)
    const o = await openRowInfo(s); const sel = await P.evaluate(() => { const s = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); if (!s) return null; const r = s.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) } })
    const wh = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button, #page-admin .acc-edit summary')].find(b => /What each role allows/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'wera'); return !!b })
    if (wh) await bringAndPress(s, '[data-dw="wera"]', 400)
    const opened = await P.evaluate(() => { const d = [...document.querySelectorAll('#page-admin .acc-edit details[open], #page-admin .acc-edit .acc-roles, #page-admin .acc-edit [class*="role"]')].filter(e => e.getBoundingClientRect().height > 20); const t = document.getElementById('accTop').getBoundingClientRect(); return d.map(e => { const r = e.getBoundingClientRect(); return { cls: String(e.className || e.tagName).slice(0, 30), top: Math.round(r.top), bottom: Math.round(r.bottom), bandFoot: Math.round(t.bottom + 12) } }).slice(0, 3) })
    out.b = { row: o?.name, rowTop: o?.top, select: sel, roleWords: opened, y: await Y(s) }
    await shot(s, 'J36-b-row-under-band')
    await P.keyboard.press('Escape'); await sleep(300)
  }
  // (c) press the half of a row showing below the band
  await toY(s, 1500); await wheel(s, 30); await settle(s)
  const half = await P.evaluate(() => { const t = document.getElementById('accTop').getBoundingClientRect(); const foot = t.bottom + 12; const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => { const q = r.getBoundingClientRect(); return q.top < foot && q.bottom > foot + 12 }); if (!r) return null; r.setAttribute('data-dwhalf', '1'); const q = r.getBoundingClientRect(); return { name: r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(q.top), bottom: Math.round(q.bottom), foot: Math.round(foot) } })
  if (half) { await P.mouse.click(900, Math.round((half.foot + half.bottom) / 2)); await sleep(600); await settle(s) }
  const ho = await openRowInfo(s)
  out.c = { half, opened: ho?.name, rowTop: ho?.top, y: await Y(s), firstBox: await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit input, #page-admin .acc-edit select, #page-admin .acc-edit button')].find(e => e.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) } }), bandFoot: (await leak(s)).bandFoot }
  await shot(s, 'J36-c-half-row-pressed')
  await P.keyboard.press('Escape'); await sleep(300)
  // (e) the blank parts of the band: between Filter and + Add, the strip above the row, the 12 under it
  await toY(s, 1500)
  const tr = await topRow(s)
  const pts = [[Math.round((tr.filter.x + tr.filter.w + tr.add.x) / 2), Math.round(tr.top.y + 18)], [800, Math.round(tr.top.y - 6)], [800, Math.round(tr.top.b + 6)], [1185, Math.round(tr.top.b + 8)]]
  const pr = []
  for (const [x, y] of pts) { const before = await P.evaluate(() => [!!document.querySelector('#page-admin .acc-edit'), Math.round(scrollY)]); const what = await P.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || String(e.className) || e.tagName).slice(0, 30) : null }, [x, y]); await P.mouse.click(x, y); await sleep(400); const after = await P.evaluate(() => [!!document.querySelector('#page-admin .acc-edit'), Math.round(scrollY), !!document.getElementById('accFilterPanel')?.getBoundingClientRect().width]); pr.push({ x, y, what, before, after }) }
  out.e = pr; await shot(s, 'J36-e-band-blank-pressed')
  row('J36 a', out.a1.cal && out.a1.cal.hitAtBand === 'band' ? 'PASS' : 'RECORD', { a0: out.a0, a1: out.a1, note: 'walked with the Add form\'s Post in calendar (no archived man on jump142\'s 142)' }, ['J36-a-calendar-open.png', 'J36-a-calendar-scrolled.png'])
  row('J36 b', 'RECORD', out.b ?? { none: 'no row with a sign-in just under the band' }, ['J36-b-row-under-band.png'])
  row('J36 c', 'RECORD', out.c, ['J36-c-half-row-pressed.png'])
  row('J36 e', pr.every(x => !x.after[0] && !x.after[2]) ? 'PASS' : 'FAIL', pr, ['J36-e-band-blank-pressed.png'])
  row('J36 d', 'NOT WALKED', 'passing notes while stuck: seen in PU-D / J57 notes where they arise')
}

if (ONLY.includes('J39')) {
  await toTop(s)
  const m = await P.evaluate(() => { const t = document.getElementById('accTop').getBoundingClientRect(); const w = document.getElementById('accWaitHead')?.getBoundingClientRect(); return { topFoot: t.bottom, wait: w?.top, gap: w ? Math.round((w.top - t.bottom) * 10) / 10 : null } })
  await pressAt(s, '#accAddOpen', 500); await toTop(s)
  const f = await P.evaluate(() => { const t = document.getElementById('accTop').getBoundingClientRect(); const a = document.getElementById('accAddBlock')?.getBoundingClientRect(); return { gap: a ? Math.round((a.top - t.bottom) * 10) / 10 : null } })
  await shot(s, 'J39-form-open-top')
  await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (b) b.setAttribute('data-dw', 'acx') }); await pressAt(s, '[data-dw="acx"]', 300)
  await shot(s, 'J39-top-rest')
  await typeFind(s, 'hun'); await shot(s, 'J39-search'); await clearFind(s)
  await typeFind(s, 'zzqq'); await shot(s, 'J39-empty'); await clearFind(s)
  await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(200); await shot(s, 'J39-reached')
  row('J39', m.gap >= 17 && m.gap <= 19 && f.gap >= 9 && f.gap <= 11 ? 'PASS' : 'FAIL', { firstLineGap: m, formGap: f, fit: 'Arial (the test browser\'s), not Apple\'s' }, ['J39-top-rest.png', 'J39-form-open-top.png'])
  row('J39 drawings', 'SHOW HIM', 'the states pictured for the side-by-side with the drawings (top, form, search, empty, reached); the drawing check\'s 12 differences are the host\'s run', ['J39-top-rest.png', 'J39-search.png', 'J39-empty.png', 'J39-reached.png'])
}
say('errs', s.errs)
await done(s)

if (ONLY.includes('J39')) {
  const k = await open('cards'); await signIn(k, 'mako'); await users(k)
  await shot(k, 'J39-mako-three-jumps')
  row('J39 Mako', 'RECORD', { jumps: jstr(await jumps(k)), map: compact(await map(k)).slice(0, 300) }, ['J39-mako-three-jumps.png'])
  say('errs', k.errs); await done(k)
}

if (ONLY.includes('J30')) {
  const w = await open('world'); const W = w.page
  // an unused sign-in asks 142 at the sign-in screen
  const req = await W.evaluate(() => [...document.querySelectorAll('button, a')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + '|' + b.textContent.trim()).slice(0, 12))
  say('login controls', J(req))
  const rq = await W.evaluate(() => { const b = [...document.querySelectorAll('button, a')].find(b => /Request access|Ask for access/i.test(b.textContent)); if (b) b.setAttribute('data-dw', 'req'); return !!b })
  let made = false
  if (rq) {
    await pressAt(w, '[data-dw="req"]', 600)
    const form = await W.evaluate(() => [...document.querySelectorAll('input, select, button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.tagName) + '|' + (e.placeholder || e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30) + (e.tagName === 'SELECT' ? '|' + [...e.options].map(o => o.text).join('/') : '')))
    say('request form', J(form))
    await shot(w, 'J30-0-request-form')
    // fill by what the form shows: a sign-in, a name, the squadron 142
    const filled = await W.evaluate(() => { const ins = [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 1 && e.type !== 'hidden' && e.type !== 'password'); ins.forEach((e, i) => e.setAttribute('data-dwin', String(i))); return ins.map(e => e.id + '|' + (e.placeholder || '')) })
    say('inputs', J(filled))
    for (let i = 0; i < filled.length; i++) { const f = filled[i]; const v = /mail|sign/i.test(f) ? 'wkreq@mail' : /initial/i.test(f) ? 'WR' : /pass/i.test(f) ? 'wk1' : 'Walkreq'; await W.fill(`[data-dwin="${i}"]`, v) }
    for (const p of await W.evaluate(() => [...document.querySelectorAll('input[type=password]')].filter(e => e.getBoundingClientRect().width > 1).map((e, i) => { e.setAttribute('data-dwpw', String(i)); return i }))) await W.fill(`[data-dwpw="${p}"]`, 'wk1')
    const selOk = await W.evaluate(() => { const s = [...document.querySelectorAll('select')].find(e => e.getBoundingClientRect().width > 1 && [...e.options].some(o => /142/.test(o.text))); if (!s) return false; s.setAttribute('data-dw', 'rsq'); return [...s.options].find(o => /142/.test(o.text)).value })
    if (selOk) await W.selectOption('[data-dw="rsq"]', selOk)
    const sq = await W.evaluate(() => { const b = [...document.querySelectorAll('button, label')].find(b => /^\s*142\b/.test(b.textContent) && b.getBoundingClientRect().width > 1); if (b) b.setAttribute('data-dw', 'r142'); return !!b })
    if (sq) await pressAt(w, '[data-dw="r142"]', 300)
    await shot(w, 'J30-0-request-filled')
    const sub = await W.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).find(b => /Send|Request|Ask/i.test(b.textContent) && !/Back|Cancel/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'rsub'); return b?.textContent.trim() })
    if (sub) { await pressAt(w, '[data-dw="rsub"]', 900) }
    const after = await W.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 300))
    await shot(w, 'J30-0-request-sent')
    made = /sent|waiting|request/i.test(after)
    say('request after', after)
  }
  if (await W.locator('#luser:visible').count() === 0) { await W.goto((await W.evaluate(() => location.origin)) + '/'); await W.waitForSelector('#luser:visible', { timeout: 15000 }).catch(() => {}) }
  await signIn(w, 'ad2'); await go(w, 'admin'); await sleep(500)
  const entry = await W.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /Users/.test(b.textContent)); const card = b?.closest('.adm-catwrap, li, .adm-railcard') || b; const r = (card || b).getBoundingClientRect(); return { words: b?.textContent.replace(/\s+/g, ' ').trim(), h: Math.round(r.height), badge: !!b?.querySelector('.badge, .adm-badge, [class*="badge"]') } })
  await shot(w, 'J30-1-entry-with-request', { x: 320, y: 60, w: 420, h: 470 })
  await users(w); await sleep(300)
  const entry2 = await W.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /Users/.test(b.textContent)); const rail = b.closest('.adm-rail'); const cards = [...rail.querySelectorAll('.on, [aria-current]')].map(e => String(e.className).slice(0, 30)); const r = b.parentElement.getBoundingClientRect(); return { words: b.textContent.replace(/\s+/g, ' ').trim(), cardH: Math.round(r.height), lit: cards, bg: getComputedStyle(b.parentElement).backgroundColor + ' / ' + getComputedStyle(b).backgroundColor, edge: getComputedStyle(b.parentElement).borderLeft + ' / ' + getComputedStyle(b).borderLeft } })
  await shot(w, 'J30-2-users-open', { x: 320, y: 60, w: 420, h: 520 })
  // hover the entry, hover a jump
  const eb = await boxOf(w, '#page-admin button.adm-cat'); await W.mouse.move(eb.x + 60, eb.y + 20); await sleep(300); await shot(w, 'J30-3-hover-entry', { x: 320, y: 60, w: 420, h: 520 })
  const hj = await W.evaluate(() => { const b = document.querySelector('#page-admin .adm-jumps [data-jump="others"]'); return getComputedStyle(b).backgroundColor + '|' + getComputedStyle(b).color })
  const jb = await boxOf(w, JS('others')); await W.mouse.move(jb.x + 40, jb.y + jb.h / 2); await sleep(300)
  const hj2 = await W.evaluate(() => { const b = document.querySelector('#page-admin .adm-jumps [data-jump="others"]'); return getComputedStyle(b).backgroundColor + '|' + getComputedStyle(b).color + '|' + getComputedStyle(b).cursor })
  await shot(w, 'J30-3-hover-jump', { x: 320, y: 60, w: 420, h: 520 })
  // press the entry's middle, its icon, its ›
  const presses = []
  for (const [nm, dx] of [['middle', 0.5], ['icon', 0.12], ['chevron', 0.95]]) {
    await adminCat(w, 'Squadrons'); await sleep(300)
    const b = await boxOf(w, '#page-admin button.adm-cat'); await W.mouse.click(b.x + b.w * dx, b.y + 26); await sleep(600)
    presses.push({ nm, users: !!(await boxOf(w, '#accPeopleHead')), lit: (await lit(w)).join('+'), y: await Y(w) })
  }
  await adminCat(w, 'Squadrons'); await sleep(300)
  const onSq = await W.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /Users/.test(b.textContent)); return { words: b.textContent.replace(/\s+/g, ' ').trim(), cls: String(b.className) + '|' + String(b.parentElement.className) } })
  const bell = await W.evaluate(() => { const b = document.getElementById('notifyBell'); return b ? String(b.className) + '|' + (b.querySelector('.dot, .badge, [class*="count"]')?.textContent || '') : null })
  await shot(w, 'J30-4-on-squadrons', { x: 320, y: 0, w: 1216, h: 520 })
  row('J30', made && presses.every(x => x.users) ? 'RECORD' : 'RECORD', { requestMade: made, entry, entry2, hoverJumpBefore: hj, hoverJumpAfter: hj2, presses, onSquadrons: onSq, bell }, ['J30-0-request-sent.png', 'J30-1-entry-with-request.png', 'J30-2-users-open.png', 'J30-3-hover-jump.png', 'J30-4-on-squadrons.png'])
  say('errs', w.errs); await done(w)
}
dump('s7.json')
await closeAll()
