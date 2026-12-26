// rw-pu-phone v1 - U6 re-walk, step 1 (D1557, D1281): the plain-user round on his iPhone (WebKit 402x874 x3, touch;
// walker P's library, P_DIST/P_BUNDLE/P_OUT/P_LOG set by the runner). Admin -> Users end to end, as Hunter (142's admin)
// on jump142: the first Admin screen, Users, the list scrolled, each jump tapped, a row opened and closed, a search typed
// and emptied by the keys, a Filter tick on and off, "+ Add a person" opened and closed, the pinned rows looked at mid-list
// (and a leak grid from the screen's top to their foot). A picture right after each tap's lift and the settled one.
import { open, signIn, go, users, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, scrollBy, toTop, toFoot, rowSel, openRowInfo, boxOf, row, dump, typeFind, clearFind, vis, curPage } from '../p/p-lib.mjs'
import { LEAK } from './rw-util.mjs'
say('rw-pu-phone v2')
const W = +(process.env.RW_W || 402), H = +(process.env.RW_H || 874), TAG = process.env.RW_TAG || 'PUp'
const s = await open('jump142', { w: W, h: H }); const P = s.page
const Y = () => P.evaluate(() => Math.round(scrollY))
try {
  await signIn(s, 'ad2')
  await go(s, 'admin'); await sleep(400)
  await shot(s, `${TAG}-01-admin-first`)
  const ent = await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
  row(`${TAG} 1 first Admin screen`, ent.some(e => /^Users/.test(e)) ? 'PASS' : 'FAIL', { entries: ent, jumpsOnFirst: (await jumps(s)).length }, [`${TAG}-01-admin-first.png`])
  await users(s, `${TAG}-02-users`)
  const js0 = await assertWhole(s)
  const b0 = await band(s), l0 = await line(s)
  row(`${TAG} 2 Users opened`, js0.length === 4 && (await lit(s)).join('+') === 'people' ? 'PASS' : 'FAIL', { jumps: jstr(js0), band: b0, line: l0.line, map: compact(await map(s)) }, [`${TAG}-02-users-tap.png`, `${TAG}-02-users.png`])
  // the list scrolled, a step at a time (the drag's stand-in: the browser's own scroll)
  const seen = []
  for (let i = 0; i < 40; i++) {
    const [y, m] = await P.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight])
    if (y >= m - 1) break
    await scrollBy(s, 300)
    const l = (await lit(s)).join('+'); if (seen.at(-1)?.lit !== l) seen.push({ y: await Y(), lit: l })
    if (i === 4) { await shot(s, `${TAG}-03-mid-list`); const lk = await P.evaluate(LEAK); row(`${TAG} 3 mid-list pinned rows, leak grid`, lk.leaks.length ? 'FAIL' : 'PASS', { ...lk, band: await band(s) }, [`${TAG}-03-mid-list.png`]) }
  }
  await shot(s, `${TAG}-04-foot`)
  row(`${TAG} 4 scrolled to the foot`, seen.length >= 2 && seen.every(x => x.lit && !x.lit.includes('+')) ? 'PASS' : 'FAIL', { litByPlace: seen, y: await Y() }, [`${TAG}-04-foot.png`])
  // each jump tapped, from the foot first, then from where the last left it
  for (const k of ['people', 'outgoing', 'incoming', 'others', 'people']) {
    const sel = `.od-jumps > button.od-jump[data-jump="${k}"]`
    const t = await tapAt(s, sel, `${TAG}-05-jump-${k}-${await Y()}`, 300)
    await settle(s); await sleep(250)
    const l = await line(s), L = await lit(s)
    const head = l.heads[k]
    const at = head ? Math.round((head.top - l.line) * 10) / 10 : null
    const atEnd = l.y >= l.max - 1
    row(`${TAG} 5 jump ${k}`, L.join('+') === k && head && (Math.abs(at) <= 2 || (atEnd && at > 0) || (k === 'people' && l.y === 0)) ? 'PASS' : 'FAIL', { lit: L, headTop: head?.top, line: l.line, offset: at, y: l.y, max: l.max, white: head?.white }, t?.pics || [])
  }
  // a row opened and closed (the first People row under the line)
  await toTop(s)
  await scrollBy(s, 600)
  const nm = await P.evaluate(() => { const ln = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pin-band')) || 0) + 8; const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().top > ln + 10 && r.getBoundingClientRect().bottom < innerHeight - 200); return r ? (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() : null })
  const rsel = await rowSel(s, nm)
  const y1 = await Y(), rt1 = (await boxOf(s, rsel))?.y
  const t1 = await tapAt(s, rsel, `${TAG}-06-row-open-${nm}`, 600)
  const oi = await openRowInfo(s)
  row(`${TAG} 6 a row opened (${nm})`, oi && oi.name === nm && Math.abs((await Y()) - y1) < 2 ? 'PASS' : 'FAIL', { before: { y: y1, rowTop: rt1 }, after: { y: await Y(), open: oi } }, t1?.pics || [])
  const rsel2 = await rowSel(s, nm)
  const t2 = await tapAt(s, rsel2, `${TAG}-07-row-close-${nm}`, 600)
  const oi2 = await openRowInfo(s)
  row(`${TAG} 7 the row closed`, !oi2 ? 'PASS' : 'FAIL', { y: await Y(), open: oi2 }, t2?.pics || [])
  // a search typed and emptied by the keys, mid-list
  const y2 = await Y()
  await typeFind(s, 'cinc', `${TAG}-08-search-tap`)
  await shot(s, `${TAG}-08-search-cinc`)
  const m1 = compact(await map(s))
  row(`${TAG} 8 search "cinc"`, /Cinch/.test(m1) ? 'PASS' : 'FAIL', { yBefore: y2, y: await Y(), map: m1, jumps: jstr(await jumps(s)) }, [`${TAG}-08-search-tap-tap.png`, `${TAG}-08-search-cinc.png`])
  await clearFind(s, `${TAG}-09-clear-tap`)
  await P.evaluate(() => document.activeElement?.blur?.())
  await settle(s); await shot(s, `${TAG}-09-search-cleared`)
  const js9 = await jumps(s)
  row(`${TAG} 9 search emptied by the keys`, js9.length === 4 && /People 59/.test(jstr(js9)) ? 'PASS' : 'FAIL', { y: await Y(), jumps: jstr(js9), lit: await lit(s), find: await P.evaluate(() => document.querySelector('#accFind').value) }, [`${TAG}-09-clear-tap-tap.png`, `${TAG}-09-search-cleared.png`])
  // a Filter tick on and off
  await scrollBy(s, 400)
  const y3 = await Y()
  const tf = await tapAt(s, '#accFilter', `${TAG}-10-filter-open`, 500)
  const pan = await P.evaluate(() => { const p = document.getElementById('accFilterPanel'); if (!p) return null; const r = p.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), maxH: p.style.maxHeight, sh: p.scrollHeight, ch: p.clientHeight, vh: innerHeight, ticks: [...p.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick) } })
  row(`${TAG} 10 Filter opened`, pan && pan.bottom <= pan.vh ? 'PASS' : 'FAIL', { y: await Y(), yBefore: y3, panel: pan }, tf?.pics || [])
  const tick = pan?.ticks.find(t => /^seat:/.test(t)) || pan?.ticks[0]
  const tt = await tapAt(s, `#accFilterPanel [data-ftick="${tick}"]`, `${TAG}-11-tick-on`, 500)
  const m2 = await map(s)
  row(`${TAG} 11 tick ${tick} on`, (await P.evaluate(t => document.querySelector(`[data-ftick="${t}"]`)?.getAttribute('aria-pressed'), tick)) === 'true' ? 'PASS' : 'FAIL', { y: await Y(), filterBtn: await P.evaluate(() => document.getElementById('accFilter').textContent), jumps: jstr(await jumps(s)), lit: await lit(s), map: compact(m2) }, tt?.pics || [])
  const tu = await tapAt(s, `#accFilterPanel [data-ftick="${tick}"]`, `${TAG}-12-tick-off`, 500)
  row(`${TAG} 12 tick ${tick} off`, (await P.evaluate(() => document.getElementById('accFilter').textContent.trim())) === 'Filter' ? 'PASS' : 'FAIL', { y: await Y(), jumps: jstr(await jumps(s)), lit: await lit(s) }, tu?.pics || [])
  const tc = await tapAt(s, '#accFilter', `${TAG}-13-filter-closed`, 500)
  row(`${TAG} 13 Filter closed`, !(await P.evaluate(() => !!document.getElementById('accFilterPanel'))) ? 'PASS' : 'FAIL', { y: await Y() }, tc?.pics || [])
  // "+ Add a person" opened and closed (v2: on the phone it is not pinned — it scrolls away with the page, so the page is
  // brought to its top by the browser's own scroll first)
  await toTop(s)
  const ta = await tapAt(s, '#accAddOpen', `${TAG}-14-add-open`, 700)
  await settle(s)
  const add = await P.evaluate(() => { const f = document.getElementById('accAddBlock'); if (!f) return null; const r = f.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), focus: document.activeElement?.id, y: Math.round(scrollY) } })
  row(`${TAG} 14 "+ Add a person" opened`, add && add.top >= 0 && add.top < H ? 'PASS' : 'FAIL', add, ta?.pics || [])
  const tx = await tapAt(s, '#accAddCancel', `${TAG}-15-add-cancel`, 600)
  row(`${TAG} 15 the form closed by Cancel`, !(await P.evaluate(() => !!document.getElementById('accAddBlock'))) && (await vis(s, '#accAddOpen').count()) ? 'PASS' : 'FAIL', { y: await Y(), band: await band(s) }, tx?.pics || [])
  // the pinned rows looked at once more at the foot, and the leak grid there
  await toFoot(s)
  await shot(s, `${TAG}-16-foot-pinned`, { x: 0, y: 0, w: W, h: Math.round((await band(s)).top?.b || 200) + 40 })
  const lk2 = await P.evaluate(LEAK)
  row(`${TAG} 16 foot: pinned rows, leak grid`, lk2.leaks.length ? 'FAIL' : 'PASS', lk2, [`${TAG}-16-foot-pinned.png`])
  // back to Admin's first screen (v2: "< Users" scrolls away with the page — the page brought to its top first)
  await toTop(s)
  const tb = await tapAt(s, '.adm-back', `${TAG}-17-back`, 600)
  row(`${TAG} 17 "< Users" back to Admin's first screen`, (await jumps(s)).length === 0 && await curPage(s) === 'admin' ? 'PASS' : 'FAIL', { entries: await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).length) }, tb?.pics || [])
} catch (e) { say('ERROR', String(e.stack || e).slice(0, 600)); row(`${TAG} error`, 'NOT REACHED', String(e).slice(0, 300)); await shot(s, `${TAG}-error`).catch(() => {}) }
say('errs', J(s.errs)); row(`${TAG} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump(`rw-${TAG}.json`); await done(s); await closeAll()
