// q-r2 v1 - walker Q: F-Q1's neighbours. Mid-list at 1200 (People), at iP150 and SE150: (a) "Showing … · Clear" line
// instead of "Clear all"; (b) the tick removed by pressing it again (untick); (c) a search typed that shrinks the page
// (`zzqq`), then emptied by the keys. Where does the page land, and what stands under the band?
import { open, signIn, go, users, shot, say, J, closeAll, done, settle, sleep, tapAt, scrollToY, frames, mark, boxOf, lit, typeFind, clearFind } from './q-lib.mjs'
say('q-r2 v1')
const res = []
for (const PR of (process.env.PROFILES || 'iP150,SE150').split(',')) {
  const s = await open('jump142', { P: PR }); const P = s.page
  await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
  const st = async () => { const r = await P.evaluate(() => { const cs = getComputedStyle(document.documentElement); const ln = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0); const items = [...document.querySelectorAll('#admUsers .acc-row[data-person], #admUsers .od-head, #admUsers h4.od-ghead, #admUsers [data-fold]')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 1 && r.bottom > ln && r.top < innerHeight }).slice(0, 2); return { y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight), under: items.map(e => (e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || e.textContent.replace(/\s+/g, ' ').trim().slice(0, 22))).join(' | ') } }); r.lit = (await lit(s)).join('+'); return r }
  const tickMaster = async () => { await tapAt(s, '#accFilter', null, 600); await P.evaluate(() => { const e = document.querySelector('#accFilterPanel'); e.scrollTo({ top: e.scrollHeight, behavior: 'instant' }) }); await frames(s, 3); const m = await mark(s, '#accFilterPanel button, #accFilterPanel label', '^.?\\s*Master admin$', 'ma'); await tapAt(s, m, null, 600) }
  // (b) untick by the same chip
  await scrollToY(s, 1200); const b0 = await st(); await tickMaster(); const b1 = await st()
  const m2 = await mark(s, '#accFilterPanel button, #accFilterPanel label', 'Master admin', 'ma2'); await tapAt(s, m2, `R2-${PR}-b-untick`, 600); const b2 = await st()
  await tapAt(s, '#accFilter', null, 500); const b3 = await st()
  res.push({ PR, how: 'untick the chip', before: b0, ticked: b1, unticked: b2, closed: b3 })
  // (a) the "Showing … · Clear" line
  await scrollToY(s, 1200); const a0 = await st(); await tickMaster(); await tapAt(s, '#accFilter', null, 500); const a1 = await st()
  const sh = await P.evaluate(() => { const e = document.querySelector('#accShowing'); if (!e) return null; const b = [...e.querySelectorAll('button, a')].find(x => x.getBoundingClientRect().width > 1); b?.setAttribute('data-pw', 'shc'); const r = (b || e).getBoundingClientRect(); return { t: e.textContent.replace(/\s+/g, ' ').trim(), y: Math.round(r.top) } })
  let a2 = null; if (sh) { await tapAt(s, '[data-pw="shc"]', `R2-${PR}-a-showing-clear`, 600); a2 = await st() }
  res.push({ PR, how: 'the Showing line\'s Clear', before: a0, ticked: a1, showing: sh, cleared: a2 })
  // (c) a search that shrinks the page, emptied by the keys
  await scrollToY(s, 1200); const c0 = await st(); await typeFind(s, 'zzqq'); const c1 = await st(); await clearFind(s); await P.evaluate(() => document.activeElement?.blur()); await settle(s); await sleep(300); const c2 = await st()
  await shot(s, `R2-${PR}-c-search-cleared`, null, 'css')
  res.push({ PR, how: 'zzqq typed then emptied', before: c0, typed: c1, cleared: c2 })
  await done(s)
}
say('R2', J(res)); await closeAll()
