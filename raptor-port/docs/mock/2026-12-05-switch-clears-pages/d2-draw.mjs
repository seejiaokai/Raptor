// d2-draw — chat A278's drawing helper, 5 Dec 26: his D3316 ("every page's filter and search clear at a change of
// squadron, as Admin → Users' do") drawn on the real app, page by page, before and after, desktop and phone.
// Saber (a master admin) stages each page's filter and search on 142 BY THE APP'S OWN CONTROLS, then picks 149 with the
// squadron picker. "Today" is the frozen build as it is. "Proposed" is the same moment with the filter and search put
// back BY THE APP'S OWN CONTROLS (a box emptied, the page's own Clear, a switch pressed back) — nothing injected, nothing
// restyled. The amber rings are outlines drawn on the elements (no box moves — asserted).
// Run from raptor-port (so playwright resolves): P_OUT=D:/wt/a278-draw2 node D:/wt/a278-draw2/d2-draw.mjs [page] [phone|desktop|both]
//   page: inputs | quals | logic | balances | week | all
import { world, signIn, go, pick, shot, tap, sleep, say, FACT, closeAll, barSq } from './d2-lib.mjs'

const ONLY = process.argv[2] || 'all'
const DEV = process.argv[3] || 'both'

const sv = async (w, sel, v) => { await w.page.locator(sel).filter({ visible: true }).first().selectOption(v); await sleep(400) }
const fill = async (w, sel, v) => { await w.page.locator(sel).filter({ visible: true }).first().fill(v); await sleep(450) }
async function settle(w) {
  await w.page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0) })
  await sleep(500)
  if (w.phone) {
    const sc = await w.page.evaluate(() => window.visualViewport ? visualViewport.scale : 1)
    if (Math.abs(sc - 1) > 0.01) throw new Error('the phone is zoomed ' + sc)
  }
}
/* the amber ring ON each element (outline: no room taken); the squadron number always; asserted that no box moved */
async function mark(w, sels) {
  const r = await w.page.evaluate(sels => {
    const vis = sel => [...document.querySelectorAll(sel)].find(e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 })
    const els = [...sels.map(vis), vis('.topbar .mark, .drawer-sqn .mark')]
    const missing = sels.filter((s, i) => !els[i])
    const got = els.filter(Boolean)
    const before = got.map(e => JSON.stringify(e.getBoundingClientRect()))
    for (const e of got) { e.style.outline = '3px solid #ffb020'; e.style.outlineOffset = '2px' }
    return { missing, moved: got.filter((e, i) => JSON.stringify(e.getBoundingClientRect()) !== before[i]).length, n: got.length }
  }, sels)
  if (r.moved) throw new Error('a mark moved a box ' + JSON.stringify(r))
  if (r.missing.length) say('  mark: not on screen', r.missing)
  return r
}
const unmark = w => w.page.evaluate(() => { for (const e of document.querySelectorAll('[style*="outline"]')) { e.style.outline = ''; e.style.outlineOffset = '' } })
const clip = (w, dh, ph) => ({ x: 0, y: 0, w: w.page.viewportSize().width, h: w.phone ? ph : dh })
async function pic(w, name, sels, c) { await settle(w); await mark(w, sels); const f = await shot(w, name, c); await unmark(w); say('  PIC', f); return f }
const must = (ok, what, s) => { if (!ok) throw new Error('premise: ' + what + ' ' + JSON.stringify(s)) }

/* ---------- A. Inputs, the List ---------- */
const inRead = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const pg = document.querySelector('#page-inputs')
  const s = pg.querySelector('#inFPerson')
  const rows = [...pg.querySelectorAll('#inBody tr[data-iid], #inList [data-iid]')].filter(shown)
  return {
    sq: t([...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].find(shown)),
    range: t(pg.querySelector('#inRangeBtn')), person: s?.value, personShows: s ? (s.selectedIndex >= 0 ? s.options[s.selectedIndex].text : '(blank)') : null,
    type: pg.querySelector('#inFType')?.value, search: pg.querySelector('#inFSearch')?.value, btn: t(pg.querySelector('#inFiltersBtn')),
    summary: shown(pg.querySelector('#inFilterSummary')) ? t(pg.querySelector('#inFilterSummary')) : '',
    fieldsShown: shown(pg.querySelector('#inFPerson')), n: rows.length, rows: rows.slice(0, 6).map(r => t(r).slice(0, 60)),
    empty: shown(pg.querySelector('#inEmpty')) ? t(pg.querySelector('#inEmpty')) : '',
  }
})
async function inputs(w, tag) {
  const MARK = ['#page-inputs #inFPerson', '#page-inputs #inFType', '#page-inputs .inputs-search', '#page-inputs #inRangeBtn', '#page-inputs #inFilterSummary', '#page-inputs #inFiltersBtn']
  const C = clip(w, 420, 440)
  await go(w, 'inputs')
  await tap(w, '#page-inputs #inListBtn', 800)
  /* the window "All dates": this practice data holds its inputs in Jan–Jul, so the two weeks from today show none */
  await tap(w, '#page-inputs #inRangeBtn', 600); await tap(w, '#page-inputs #inRangeAll', 800)
  if (w.phone) await tap(w, '#page-inputs #inFiltersBtn', 600)
  await sv(w, '#page-inputs #inFPerson', 'bane')        // Ranger, a 142 man
  await sv(w, '#page-inputs #inFType', 'grp:leave')     // All leave
  await fill(w, '#page-inputs #inFSearch', 'Jan')
  await settle(w)
  const s1 = await inRead(w); FACT(tag + '.A.142', s1)
  must(s1.sq.startsWith('142') && s1.person === 'bane' && s1.type === 'grp:leave' && s1.search === 'Jan' && s1.n > 0 && s1.fieldsShown, '142 narrowed', s1)
  const out = [await pic(w, `${tag}-a1-142`, MARK, C)]
  if (!(await pick(w, 149))) throw new Error('no pick')
  await settle(w)
  const s2 = await inRead(w); FACT(tag + '.A.149.today', s2)
  /* the Person box itself falls back to "Everyone" (Ranger is no option of 149's), while the page still filters by him:
     the summary line says so, and the list is empty */
  must(s2.sq.startsWith('149') && /^Ranger · All leave · Search: Jan/.test(s2.summary) && s2.search === 'Jan' && s2.type === 'grp:leave' && s2.n === 0, 'today carries the filters', s2)
  out.push(await pic(w, `${tag}-a2-149-today`, MARK, C))
  /* proposed, step one: the page's own "Clear filters" */
  await tap(w, '#page-inputs #inFiltersClear', 700)
  if (w.phone && !(await inRead(w)).fieldsShown) await tap(w, '#page-inputs #inFiltersBtn', 600)
  await settle(w)
  const s3 = await inRead(w); FACT(tag + '.A.149.cleared-dates-kept', s3)
  must(s3.person === 'all' && s3.type === 'all' && s3.search === '' && !s3.summary && s3.range === 'All dates', 'filters cleared, dates kept', s3)
  out.push(await pic(w, `${tag}-a3-149-cleared-dates-kept`, MARK, C))
  /* proposed, step two: the dates button's own look-ahead button — the window 149 opens on */
  await tap(w, '#page-inputs #inRangeBtn', 600); await tap(w, '#page-inputs #inRangeDef', 800)
  if (w.phone && !(await inRead(w)).fieldsShown) await tap(w, '#page-inputs #inFiltersBtn', 600)
  await settle(w)
  const s4 = await inRead(w); FACT(tag + '.A.149.cleared-dates-reset', s4)
  must(s4.person === 'all' && s4.search === '' && s4.range !== 'All dates', 'dates re-seeded', s4)
  out.push(await pic(w, `${tag}-a4-149-cleared-dates-reset`, MARK, C))
  return out
}

/* ---------- B. Quals ---------- */
const qRead = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const pg = document.querySelector('#page-quals')
  const rows = [...pg.querySelectorAll('#qtbl tbody tr')].filter(shown)
  return {
    sq: t([...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].find(shown)),
    words: pg.querySelector('#qFilter')?.value, seat: t([...pg.querySelectorAll('#qViewP,#qViewW,#qViewG,#qViewA')].find(b => b.getAttribute('aria-pressed') === 'true')),
    group: t(rows[0]), names: rows.slice(1, 40).map(r => t(r.querySelector('td, th')).slice(0, 20)),
  }
})
async function quals(w, tag) {
  const WORDS = process.env.Q_WORDS ?? 'er'
  const MARK = ['#page-quals .searchbox', '#page-quals #qViewW', '#page-quals #qViewP']
  const C = clip(w, 420, 420)
  await go(w, 'quals')
  await fill(w, '#page-quals #qFilter', WORDS)
  await tap(w, '#page-quals #qViewW', 600)
  await settle(w)
  const s1 = await qRead(w); FACT(tag + '.B.142', s1)
  must(s1.sq.startsWith('142') && s1.words === WORDS && s1.seat === 'WSOs' && s1.names.length > 0, '142 narrowed', s1)
  const out = [await pic(w, `${tag}-b1-142`, MARK, C)]
  if (!(await pick(w, 149))) throw new Error('no pick')
  await settle(w)
  const s2 = await qRead(w); FACT(tag + '.B.149.today', s2)
  must(s2.sq.startsWith('149') && s2.words === WORDS && s2.seat === 'WSOs', 'today carries', s2)
  out.push(await pic(w, `${tag}-b2-149-today`, MARK, C))
  await fill(w, '#page-quals #qFilter', '')
  await tap(w, '#page-quals #qViewP', 600)
  await settle(w)
  const s3 = await qRead(w); FACT(tag + '.B.149.proposed', s3)
  must(s3.words === '' && s3.seat === 'Pilots', 'proposed', s3)
  out.push(await pic(w, `${tag}-b3-149-proposed`, MARK, C))
  return out
}

/* ---------- C. Logic ---------- */
const lRead = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const pg = document.querySelector('#page-logic')
  const rows = [...pg.querySelectorAll('.lgset, .lgchk')].filter(shown)
  return {
    sq: t([...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].find(shown)),
    words: pg.querySelector('#lgSearch')?.value, filter: t(pg.querySelector('#lgFilterBtn')),
    n: rows.length, rows: rows.slice(0, 6).map(r => t(r).slice(0, 70)), empty: t(pg.querySelector('.lgempty')),
  }
})
async function logic(w, tag) {
  const WORDS = process.env.LG_WORDS || 'rest'
  const MARK = ['#page-logic .lgbar .searchbox', '#page-logic #lgFilterBtn']
  const C = clip(w, 480, 420)
  await go(w, 'logic')
  await fill(w, '#page-logic #lgSearch', WORDS)
  await tap(w, '#page-logic #lgFilterBtn', 500); await tap(w, '#page-logic [data-lgf="hard"]', 600)
  await settle(w)
  const s1 = await lRead(w); FACT(tag + '.C.142', s1)
  must(s1.sq.startsWith('142') && s1.words === WORDS && s1.filter === 'Warnings', '142 narrowed', s1)
  const out = [await pic(w, `${tag}-c1-142`, MARK, C)]
  if (!(await pick(w, 149))) throw new Error('no pick')
  await settle(w)
  const s2 = await lRead(w); FACT(tag + '.C.149.today', s2)
  must(s2.sq.startsWith('149') && s2.words === WORDS && s2.filter === 'Warnings', 'today carries', s2)
  out.push(await pic(w, `${tag}-c2-149-today`, MARK, C))
  await fill(w, '#page-logic #lgSearch', '')
  await tap(w, '#page-logic #lgFilterBtn', 500); await tap(w, '#page-logic [data-lgf="all"]', 600)
  await settle(w)
  const s3 = await lRead(w); FACT(tag + '.C.149.proposed', s3)
  must(s3.words === '' && s3.filter === 'Filter', 'proposed', s3)
  out.push(await pic(w, `${tag}-c3-149-proposed`, MARK, C))
  return out
}

/* ---------- D. Leave War → Balances ---------- */
const bRead = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const pg = document.querySelector('#page-leavewar')
  const rows = [...pg.querySelectorAll('[data-testid^="bal-row-"]')].filter(shown)
  const box = pg.querySelector('[data-testid="bal-search"]')
  return {
    sq: t([...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].find(shown)),
    up: shown(pg.querySelector('[data-testid="balances-page"]')),
    words: box ? box.value : null, boxShown: shown(box),
    view: t([...pg.querySelectorAll('[data-testid="bal-view-bal"],[data-testid="bal-view-taken"]')].find(b => b.getAttribute('aria-pressed') === 'true')),
    n: rows.length, names: rows.slice(0, 8).map(r => t(r.querySelector('[data-testid^="bal-name-"]')).slice(0, 16)),
  }
})
async function balances(w, tag) {
  const WORDS = 'Ran'                                   // Ranger, a 142 man
  const MARK = ['#page-leavewar .bp-srch', '#page-leavewar [data-testid="bal-search-open"]', '#page-leavewar .bp-seg']
  const C = clip(w, 440, 560)
  await go(w, 'leavewar')
  await tap(w, '#page-leavewar [data-testid="lw-tab-balances"]', 900)
  await tap(w, '#page-leavewar [data-testid="bal-view-taken"]', 600)
  if (w.phone) await tap(w, '#page-leavewar [data-testid="bal-search-open"]', 600)
  await fill(w, '#page-leavewar [data-testid="bal-search"]', WORDS)
  await settle(w)
  const s1 = await bRead(w); FACT(tag + '.D.142', s1)
  must(s1.sq.startsWith('142') && s1.up && s1.words === WORDS && s1.view === 'Days taken' && s1.n > 0, '142 narrowed', s1)
  const out = [await pic(w, `${tag}-d1-142`, MARK, C)]
  if (!(await pick(w, 149))) throw new Error('no pick')
  await settle(w)
  const s2 = await bRead(w); FACT(tag + '.D.149.today', s2)
  must(s2.sq.startsWith('149') && s2.up && s2.words === WORDS && s2.view === 'Days taken', 'today carries', s2)
  out.push(await pic(w, `${tag}-d2-149-today`, MARK, C))
  /* proposed: the search taken off by its own control (desktop: the box emptied; phone: the magnifier, which empties
     and folds it); Balances / Days taken left as it is */
  if (w.phone) await tap(w, '#page-leavewar [data-testid="bal-search-open"]', 600)
  else await fill(w, '#page-leavewar [data-testid="bal-search"]', '')
  await settle(w)
  const s3 = await bRead(w); FACT(tag + '.D.149.proposed', s3)
  must((s3.words === '' || s3.words === null) && s3.view === 'Days taken' && s3.n > s2.n, 'proposed', s3)
  out.push(await pic(w, `${tag}-d3-149-proposed`, MARK, C))
  return out
}

/* ---------- E. Edit Schedule's week ---------- */
const eRead = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const pg = document.querySelector('#page-editsched')
  const lit = [...pg.querySelectorAll('.hl')].filter(shown)
  const inView = lit.filter(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })
  return {
    sq: t([...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].find(shown)),
    words: pg.querySelector('#searchE')?.value, lit: lit.length, litInView: inView.length, litNames: [...new Set(lit.map(e => t(e).slice(0, 14)))].slice(0, 8),
  }
})
async function week(w, tag) {
  const WORDS = process.env.WK_WORDS || 'ra'
  const MARK = ['#page-editsched #searchE']
  await go(w, 'editsched')
  await fill(w, '#page-editsched #searchE', WORDS)
  await settle(w)
  const s1 = await eRead(w); FACT(tag + '.E.142', s1)
  must(s1.sq.startsWith('142') && s1.words === WORDS && s1.lit > 0, '142 lit', s1)
  /* ring the search box's frame (an input draws no outline child) */
  const M = ['#page-editsched .right .searchbox']
  const C = clip(w, 864, 874)
  const out = [await pic(w, `${tag}-e1-142`, M, C)]
  if (!(await pick(w, 149))) throw new Error('no pick')
  await settle(w)
  const s2 = await eRead(w); FACT(tag + '.E.149.today', s2)
  must(s2.sq.startsWith('149') && s2.words === WORDS && s2.lit === 0, 'today: words kept, nothing lit', s2)
  out.push(await pic(w, `${tag}-e2-149-today`, M, C))
  /* what would light on 149 if the words still counted: typed again, read, then emptied (no picture of it) */
  await fill(w, '#page-editsched #searchE', ''); await fill(w, '#page-editsched #searchE', WORDS)
  FACT(tag + '.E.149.retyped', await eRead(w))
  await fill(w, '#page-editsched #searchE', '')
  await settle(w)
  const s3 = await eRead(w); FACT(tag + '.E.149.proposed', s3)
  must(s3.words === '' && s3.lit === 0, 'proposed', s3)
  out.push(await pic(w, `${tag}-e3-149-proposed`, M, C))
  return out
}

const PAGES = { inputs, quals, logic, balances, week }
const res = {}
for (const phone of DEV === 'both' ? [false, true] : [DEV === 'phone']) {
  for (const [k, f] of Object.entries(PAGES)) {
    if (ONLY !== 'all' && ONLY !== k) continue
    const tag = phone ? 'p' : 'd'
    const w = await world({ phone })
    try {
      await signIn(w, 'ad')
      res[tag + '.' + k] = await f(w, tag)
    } catch (e) { say('FAIL', tag, k, String(e).slice(0, 600)); res[tag + '.' + k] = 'FAIL ' + String(e).slice(0, 200) }
    if (w.errs.length) say('ERRORS', tag, k, w.errs)
    await w.ctx.close().catch(() => {})
  }
}
say('RESULT', res)
await closeAll()
