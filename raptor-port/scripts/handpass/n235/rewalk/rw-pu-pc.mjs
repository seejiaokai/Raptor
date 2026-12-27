// rw-pu-pc v1 - U6 re-walk, step 1 (D1557): the plain-user round on his PC (Chromium STARTED at 1.25, 1536x730 by
// default, no emulation; walker D's library, D_DIST/D_BUNDLE/D_OUT/D_LOG set by the runner; RW_W/RW_H for another
// window). Admin -> Users end to end as Hunter (142's admin) on jump142: Users from the column, the list scrolled by the
// wheel, each jump pressed at its own place, a row opened and closed, a search typed and emptied by the keys, a Filter
// tick on and off, "+ Add a person" opened (mid-list) and closed, the stuck top row and the column looked at mid-list with a
// leak grid, another Admin page and back to Users.
import { open, signIn, users, adminCat, lit, line, topRow, column, map, compact, shot, say, J, closeAll, done, settle, assertWhole, sleep, pressAt, wheel, toTop, toFoot, toY, rowSel, openRowInfo, boxOf, row, dump, typeFind, clearFind, vis } from '../d/d-lib.mjs'
import { LEAK } from './rw-util.mjs'
say('rw-pu-pc v1')
const W = +(process.env.RW_W || 1536), H = +(process.env.RW_H || 730), TAG = process.env.RW_TAG || 'PUd'
const s = await open('jump142', { w: W, h: H }); const P = s.page
const Y = () => P.evaluate(() => Math.round(scrollY))
const jumpsD = () => P.evaluate(() => [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump + ':' + b.textContent.replace(/\s+/g, ' ').trim() + (b.classList.contains('on') ? '*' : '') + (b.classList.contains('off') ? '(grey)' : '')).join(' | '))
try {
  await signIn(s, 'ad2')
  await users(s)
  await shot(s, `${TAG}-01-users`)
  await assertWhole(s).catch(async e => { const j = await jumpsD(); if (!/People/.test(j)) throw e })
  const j0 = await jumpsD()
  row(`${TAG} 1 Users opened`, /people:.*\*/.test(j0) && j0.split('|').length === 4 ? 'PASS' : 'FAIL', { jumps: j0, column: await column(s), top: await topRow(s), map: compact(await map(s)) }, [`${TAG}-01-users.png`])
  // the list scrolled by the wheel to the foot, the lit jump by place
  const seen = []
  for (let i = 0; i < 60; i++) {
    const [y, m] = await P.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight])
    if (y >= m - 1) break
    await wheel(s, 300); await settle(s)
    const l = (await lit(s)).join('+'); if (seen.at(-1)?.lit !== l) seen.push({ y: await Y(), lit: l })
    if (i === 4) {
      await shot(s, `${TAG}-02-mid-list`)
      const lk = await P.evaluate(LEAK)
      row(`${TAG} 2 mid-list: the stuck top row and the column, leak grid`, lk.leaks.length || lk.colLeaks.length ? 'FAIL' : 'PASS', { ...lk, top: await topRow(s), column: await column(s) }, [`${TAG}-02-mid-list.png`])
    }
  }
  await shot(s, `${TAG}-03-foot`)
  row(`${TAG} 3 the wheel to the foot`, seen.length >= 2 && seen.every(x => x.lit && !x.lit.includes('+')) ? 'PASS' : 'FAIL', { litByPlace: seen, y: await Y() }, [`${TAG}-03-foot.png`])
  // each jump pressed at its own place
  for (const k of ['people', 'outgoing', 'incoming', 'others', 'people']) {
    const y0 = await Y()
    await pressAt(s, `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`, 150)
    await settle(s); await sleep(250)
    await shot(s, `${TAG}-04-jump-${k}-from-${y0}`)
    const l = await line(s), L = await lit(s), head = l.heads[k]
    const at = head ? Math.round((head.top - l.line) * 10) / 10 : null
    const atEnd = l.y >= l.max - 1
    const focus = await P.evaluate(() => document.activeElement === document.body ? 'body' : (document.activeElement?.id || document.activeElement?.tagName))
    row(`${TAG} 4 jump ${k}`, L.join('+') === k && head && (Math.abs(at) <= 2 || (atEnd && at > 0) || (k === 'people' && l.y === 0)) ? 'PASS' : 'FAIL', { from: y0, lit: L, headTop: head?.top, line: l.line, offset: at, y: l.y, max: l.max, white: head?.white, keys: focus }, [`${TAG}-04-jump-${k}-from-${y0}.png`])
  }
  // a row opened and closed
  await toY(s, 900)
  const nm = await P.evaluate(() => { const cs = getComputedStyle(document.documentElement); const ln = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) + 8; const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().top > ln + 10 && r.getBoundingClientRect().bottom < innerHeight - 250); return r ? (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() : null })
  const rsel = await rowSel(s, nm)
  const y1 = await Y(), rt1 = (await boxOf(s, rsel))?.y
  await pressAt(s, rsel, 600); await shot(s, `${TAG}-05-row-open-${nm}`)
  const oi = await openRowInfo(s)
  row(`${TAG} 5 a row opened (${nm})`, oi && oi.name === nm && Math.abs((await Y()) - y1) < 2 ? 'PASS' : 'FAIL', { before: { y: y1, rowTop: rt1 }, after: { y: await Y(), open: oi } }, [`${TAG}-05-row-open-${nm}.png`])
  await pressAt(s, await rowSel(s, nm), 600); await shot(s, `${TAG}-06-row-closed`)
  row(`${TAG} 6 the row closed`, !(await openRowInfo(s)) ? 'PASS' : 'FAIL', { y: await Y() }, [`${TAG}-06-row-closed.png`])
  // the search typed in the stuck box mid-list, then emptied by the keys
  const y2 = await Y()
  await typeFind(s, 'cinc'); await shot(s, `${TAG}-07-search-cinc`)
  const m1 = compact(await map(s))
  row(`${TAG} 7 search "cinc" in the stuck box`, /Cinch/.test(m1) ? 'PASS' : 'FAIL', { yBefore: y2, y: await Y(), map: m1, jumps: await jumpsD() }, [`${TAG}-07-search-cinc.png`])
  await clearFind(s); await settle(s); await shot(s, `${TAG}-08-search-cleared`)
  const j8 = await jumpsD()
  row(`${TAG} 8 search emptied by the keys`, !/grey/.test(j8) && (await P.evaluate(() => document.querySelector('#accFind').value)) === '' ? 'PASS' : 'FAIL', { y: await Y(), jumps: j8 }, [`${TAG}-08-search-cleared.png`])
  // a Filter tick on and off, mid-list
  await toY(s, 1200)
  const y3 = await Y()
  await pressAt(s, '#accFilter', 500); await shot(s, `${TAG}-09-filter-open`)
  const pan = await P.evaluate(() => { const p = document.getElementById('accFilterPanel'); if (!p) return null; const r = p.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), maxH: p.style.maxHeight, sh: p.scrollHeight, ch: p.clientHeight, vh: innerHeight, ticks: [...p.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick) } })
  row(`${TAG} 9 Filter opened mid-list`, pan && pan.bottom <= pan.vh && Math.abs((await Y()) - y3) < 2 ? 'PASS' : 'FAIL', { yBefore: y3, y: await Y(), panel: pan }, [`${TAG}-09-filter-open.png`])
  const tick = pan?.ticks.find(t => /^seat:WSO/.test(t)) || pan?.ticks[0]
  await pressAt(s, `#accFilterPanel [data-ftick="${tick}"]`, 500); await settle(s); await shot(s, `${TAG}-10-tick-on`)
  row(`${TAG} 10 tick ${tick} on`, /Filter · 1/.test(await P.evaluate(() => document.getElementById('accFilter').textContent)) ? 'PASS' : 'FAIL', { y: await Y(), jumps: await jumpsD(), map: compact(await map(s)) }, [`${TAG}-10-tick-on.png`])
  await pressAt(s, `#accFilterPanel [data-ftick="${tick}"]`, 500); await settle(s); await shot(s, `${TAG}-11-tick-off`)
  row(`${TAG} 11 tick ${tick} off`, (await P.evaluate(() => document.getElementById('accFilter').textContent.trim())) === 'Filter' ? 'PASS' : 'FAIL', { y: await Y(), jumps: await jumpsD() }, [`${TAG}-11-tick-off.png`])
  await pressAt(s, '#accFilter', 400); await shot(s, `${TAG}-12-filter-closed`)
  row(`${TAG} 12 Filter closed`, !(await P.evaluate(() => !!document.getElementById('accFilterPanel'))) ? 'PASS' : 'FAIL', { y: await Y() }, [`${TAG}-12-filter-closed.png`])
  // "+ Add a person" from mid-list (fix round 1 F6: the page to its top, the keys in Callsign), then Cancel
  await toY(s, 1500)
  const y4 = await Y()
  await pressAt(s, '#accAddOpen', 800); await settle(s); await shot(s, `${TAG}-13-add-open`)
  const add = await P.evaluate(() => { const f = document.getElementById('accAddBlock'); if (!f) return null; const r = f.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), focus: document.activeElement?.id, y: Math.round(scrollY) } })
  row(`${TAG} 13 "+ Add a person" from mid-list`, add && add.y === 0 && add.focus === 'accAddName' ? 'PASS' : 'FAIL', { from: y4, ...add }, [`${TAG}-13-add-open.png`])
  await pressAt(s, '#accAddCancel', 600); await shot(s, `${TAG}-14-add-cancel`)
  row(`${TAG} 14 the form closed by Cancel`, !(await P.evaluate(() => !!document.getElementById('accAddBlock'))) && (await vis(s, '#accAddOpen').count()) ? 'PASS' : 'FAIL', { y: await Y(), top: await topRow(s) }, [`${TAG}-14-add-cancel.png`])
  // the foot: leak grid again; then another Admin page and back to Users from the column
  await toFoot(s)
  const lk2 = await P.evaluate(LEAK)
  await shot(s, `${TAG}-15-foot`)
  row(`${TAG} 15 foot: leak grid`, lk2.leaks.length || lk2.colLeaks.length ? 'FAIL' : 'PASS', lk2, [`${TAG}-15-foot.png`])
  await adminCat(s, 'Squadrons'); await settle(s); await shot(s, `${TAG}-16-squadrons`)
  const jsq = await jumpsD()
  row(`${TAG} 16 Squadrons: the jumps still listed under Users`, jsq.split('|').length === 4 ? 'PASS' : 'FAIL', { jumps: jsq, y: await Y(), column: await column(s) }, [`${TAG}-16-squadrons.png`])
  await users(s); await shot(s, `${TAG}-17-users-again`)
  row(`${TAG} 17 back to Users`, /people:.*\*/.test(await jumpsD()) ? 'PASS' : 'FAIL', { jumps: await jumpsD(), y: await Y() }, [`${TAG}-17-users-again.png`])
} catch (e) { say('ERROR', String(e.stack || e).slice(0, 600)); row(`${TAG} error`, 'NOT REACHED', String(e).slice(0, 300)); await shot(s, `${TAG}-error`).catch(() => {}) }
say('errs', J(s.errs)); row(`${TAG} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump(`rw-${TAG}.json`); await done(s); await closeAll()
