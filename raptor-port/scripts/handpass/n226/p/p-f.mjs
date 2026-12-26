// p-f - walker P, U4: U41, U42, U43 (+ U46's phone measures). ONLY=U41,...
import { say, close, closeAll, sleep, tap, signIn, signOut, users, pick, openRow, rowSel, foldSel, foldUnit, PID, shot, dump, barSq, go, curPage, adminCat } from './p-lib.mjs'
import { open, tree, typeFind, clearX, shotU, pressU, ck, rec, noteNow, shownCount, setTicks, clearAllTicks, filterWords, zoom, active, boxes, chips, filterOpen, filterClose } from './p-more.mjs'
say('p-f v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const short = t => t.replace(/([PFA])\[([^\]]*)\]/g, (m, k, x) => { const a = x.split(','); return a.length > 6 ? `${k}[${a.length} rows]` : m })
const NOMATCH = 'TOP | NOMATCH'
const state = async w => ({ bar: await barSq(w), page: await curPage(w), find: await w.page.inputValue('#accFind').catch(() => null), filter: await filterWords(w).catch(() => null), tree: short(await tree(w).catch(() => '')) })
const agrees = s => s.find ? !/HEAD:People · \d+ \| COLS \| P\[\d+ rows\]/.test(s.tree) && !/nowait/.test(s.tree) : !/^TOP \| NOMATCH$/.test(s.tree)
/* the top bar: is it opaque where the page scrolls under it (elementFromPoint inside the bar is the bar) */
const barOpaque = w => w.page.evaluate(() => { const b = document.querySelector('.topbar'); if (!b) return null; const r = b.getBoundingClientRect(); const pts = [[20, r.bottom - 4], [200, r.bottom - 4], [380, r.bottom - 4]]; const bg = getComputedStyle(b).backgroundColor; return { bottom: Math.round(r.bottom), bg, hits: pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return !!(e && b.contains(e)) }) } })

/* ---------------- U41 */
if (run('U41')) {
  const w = await open('world', 'ad', 149)
  try {
    const u150 = await foldUnit(w, 150), u142 = await foldUnit(w, 142)
    await tap(w, foldSel(u150), 400); await typeFind(w, 'Ranger'); await tap(w, foldSel(u142), 400); await setTicks(w, ['seat:Pilots'])
    const s0 = await state(w); const p0 = await shotU(w, 'U41-0-setup-149')
    await pick(w, 142); await users(w); const s1 = await state(w); const p1 = await shotU(w, 'U41-1-picked-142')
    rec('U41.1 a squadron pick (149 → 142): are the search and ticks kept? the page worked out afresh', { before: s0, after: s1 }, [p0, p1])
    ck('U41.1 the page agrees with the box after the pick', agrees(s1), s1)
    await clearAllTicks(w); await pick(w, 149); await users(w); await typeFind(w, 'ad2'); const a = short(await tree(w)); await pick(w, 142); await users(w); const b = short(await tree(w)); const fb = await w.page.inputValue('#accFind'); await pick(w, 149); await users(w); const c = short(await tree(w))
    ck('U41.1 "ad2": on 149 no Hunter; pick 142 → Hunter by his home sign-in; back to 149 → gone', a === NOMATCH && (fb !== 'ad2' || b === 'TOP | HEAD:People · 61 | COLS | P[Hunter]') && c === NOMATCH, { on149: a, on142: b, findOn142: fb, back: c })
    await typeFind(w, 'Ranger')
    const trips = {}; const pics = []
    await adminCat(w, 'Squadron'); trips.config = await curPage(w); await users(w); trips.afterConfig = await state(w); pics.push(await shotU(w, 'U41-2a-back-from-config'))
    await go(w, 'viewsched'); await go(w, 'admin'); await users(w); trips.afterSchedule = await state(w); pics.push(await shotU(w, 'U41-2b-back-from-schedule'))
    const other = await w.ctx.newPage(); await other.goto('about:blank'); await other.bringToFront(); await sleep(800); await w.page.bringToFront(); await sleep(60)
    pics.push(await shot(w, 'U41-2c-first-frame-from-background', { x: 0, y: 0, w: 386, h: 500 })); await other.close(); await sleep(500); trips.afterBackground = await state(w)
    ck('U41.2 after Squadron config, the Schedule and the background: the page agrees with the box each time', agrees(trips.afterConfig) && agrees(trips.afterSchedule) && agrees(trips.afterBackground), trips, pics)
    rec('U41.2 the search and folds after each trip', trips)
    rec('U41.3 a callsign changed on Quals while Users is hidden', 'NOT WALKED on P: the Quals rename route was not scripted in this run; the background-and-back step above is walked')
    await signOut(w); await signIn(w, 'ad2'); await pick(w, 149); await users(w); const s4 = await state(w); const p4 = await shotU(w, 'U41-4-hunter-fresh')
    ck('U41.4 sign out; Hunter on 149: an empty box, every fold closed, the page whole', s4.find === '' && !/FOLD:▾/.test(s4.tree) && /HEAD:People · 10/.test(s4.tree), s4, [p4])
    rec('U41.5 with unfinished work', 'NOT WALKED here: as U26 (walker Q\'s)')
  } finally { done(w); await close(w) }
}

/* ---------------- U42 */
if (run('U42')) {
  const w = await open('arch', 'ad', 142)
  try {
    const H = () => w.page.evaluate(() => ({ sy: Math.round(scrollY), docH: document.documentElement.scrollHeight, vh: innerHeight }))
    await w.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(500); const h0 = await H(); const b0 = await barOpaque(w); const p0 = await shot(w, 'U42-1a-foot', { x: 0, y: 0, w: 386, h: 860 })
    await w.page.evaluate(() => scrollTo(0, 400)); await sleep(300)
    await typeFind(w, 'zzqq'); await sleep(400); const h1 = await H(); const b1 = await barOpaque(w); const t1 = await tree(w); const p1 = await shot(w, 'U42-1b-zzqq-after-scroll', { x: 0, y: 0, w: 386, h: 860 })
    ck('U42.1 from the foot, "zzqq": the page shrinks to one line; no blank scrolled space; the top bar whole and opaque', t1 === NOMATCH && h1.sy <= Math.max(0, h1.docH - h1.vh) && b1.hits.every(Boolean), { before: h0, after: h1, bar: b1, barAtFoot: b0 }, [p0, p1])
    await clearX(w); await sleep(300)
    const cols = await w.page.evaluate(() => {
      const mid = e => { const r = e.getBoundingClientRect(); return Math.round(r.left + r.width / 2) }
      const heads = [...document.querySelectorAll('[data-testid="acc-groups"] .od-cols .od-c')].map(mid)
      const rows = [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].map(r => ({ name: (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(), own: !!r.querySelector('.acc-tag.you'), dots: [...r.querySelectorAll('.od-c')].map(mid) }))
      return { heads, own: rows.find(r => r.own), sample: rows.slice(0, 3), offs: rows.filter(r => r.dots.length && r.dots.some((d, i) => Math.abs(d - heads[i]) > 2)).map(r => r.name) }
    })
    await tap(w, '#accArchToggle', 400).catch(() => {})
    const archCols = await w.page.evaluate(() => { const mid = e => { const r = e.getBoundingClientRect(); return Math.round(r.left + r.width / 2) }; return { heads: [...document.querySelectorAll('#accArchList .od-cols .od-c')].map(mid), rows: [...document.querySelectorAll('#accArchList .acc-row')].map(r => [...r.querySelectorAll('.od-c')].map(mid)) } })
    const p2 = await shotU(w, 'U42-2-heads-over-dots', { top: false })
    ck('U42.2 "SIGN-IN" and "ROSTER" heads stand over their dots on every row (own man included; archived fold too)', cols.heads.length === 2 && !cols.offs.length && cols.own?.dots.length === 2 && archCols.rows.every(r => r.every((d, i) => Math.abs(d - archCols.heads[i]) <= 2)), { cols, archCols }, [p2])
    rec('U42.2 a Plan holder\'s row on 142\'s page', 'none on 142\'s own People in this world (Plan holders of 142: none); on 149\'s page Hunter, a Plan holder, has no dots by design (short row)')
    const flick = []
    for (const q of ['rl', '']) {
      await typeFind(w, q)
      await w.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(400); const a = { ...(await H()), bar: (await barOpaque(w)).hits }
      const pa = await shot(w, `U42-3-${q || 'none'}-foot`, { x: 0, y: 0, w: 386, h: 860 })
      await w.page.evaluate(() => scrollTo(0, 0)); await sleep(400); const b = { ...(await H()), bar: (await barOpaque(w)).hits }
      flick.push({ q, foot: a, top: b, pic: pa })
    }
    ck('U42.3 to the very foot and back, with "rl" and with no search: the top bar stays opaque, the page reaches both ends (a stand-in: WebKit touches drive no browser scroll — real flicks are his iPhone\'s)', flick.every(f => f.foot.bar.every(Boolean) && f.top.sy === 0), flick, flick.map(f => f.pic))
    await typeFind(w, 'Osprey'); const t4 = await tree(w); const nc = await shownCount(w, '.od-cols'); const p4 = await shotU(w, 'U42-4-osprey-short-rows')
    ck('U42.4 "Osprey": ▾149 short rows; no column heads anywhere while People is hidden', t4 === 'TOP | FOLD:▾ 149 · 9 people | F[Osprey]' && nc === 0, { t4, cols: nc }, [p4])
  } finally { done(w); await close(w) }
}

/* ---------------- U43 */
if (run('U43')) {
  const w = await open('world')
  try {
    const font = await w.page.evaluate(() => getComputedStyle(document.querySelector('#accFind')).fontSize)
    const p1 = await pressU(w, '#accFind', 'U43-1-tap-search'); const z1 = await zoom(w); const f1 = await active(w)
    await w.page.keyboard.type('zzqq', { delay: 40 }); await sleep(400); const t1 = await tree(w); const nm = await w.page.evaluate(() => { const r = document.querySelector('#accNoMatch').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vvH: Math.round(visualViewport.height) } })
    const p1b = await shotU(w, 'U43-1b-zzqq')
    ck('U43.1 tap the search box: focus, no page zoom (box font ≥ 16px); "zzqq" → "Nobody matches." in view', f1 === 'accFind' && z1.scale === 1 && parseFloat(font) >= 16 && t1 === NOMATCH && nm.bottom < nm.vvH, { font, zoom: z1, focus: f1, line: nm }, [...p1, p1b])
    const x = await clearX(w, 'U43-2-clear-x'); const f2 = await active(w); const t2 = await tree(w)
    ck('U43.2 ✕: the page is back', x.cleared && /HEAD:People · 10/.test(t2), { x, t2: short(t2) }, x.pics)
    rec('U43.2 does the keyboard stay after ✕? (emulated: whether the box keeps the focus)', { focusAfterX: f2 })
    await typeFind(w, 'Ranger'); const p3 = await pressU(w, '#accFilter', 'U43-3-filter-with-search')
    const pb = await w.page.evaluate(() => { const r = document.querySelector('#accFilterPanel').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), vw: innerWidth, vh: innerHeight } })
    await tap(w, '#accFilterPanel [data-ftick="seat:Pilots"]', 400); await tap(w, '#accFilter', 400); const t3 = await tree(w); const fw = await filterWords(w)
    ck('U43.3 Filter with a search typed: the panel opens fully on screen; Pilots; closes', pb.top >= 0 && pb.bottom <= pb.vh && pb.left >= 0 && pb.right <= pb.vw && !(await shownCount(w, '#accFilterPanel')) && /Filter · 1/.test(fw), { panel: pb, t3, fw }, p3)
    rec('U43.4 his iPhone only: the keyboard\'s push of the page, Apple\'s letters in the top row at 402', 'NOT WALKED: emulated WebKit has no on-screen keyboard and no Apple font — his iPhone look')
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-f-results.json')
await closeAll()
