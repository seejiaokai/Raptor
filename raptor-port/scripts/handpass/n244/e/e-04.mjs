// e-04 v2 (v2: the Filter's seat ticks read "Pilots" / "WSOs") - walker E on `mix` (149: People Kestrel, Osprey; Outgoing Condor 20 Dec, Falcon 20 Dec, Merlin 4 Jan,
// Raven 1 Feb Delete, Gannet 1 Mar SANS, Harrier 16 Jul, Shrike 16 Jul; Incoming Heron 14 Dec). Steps (ONLY=E3,E4,...):
//  E3  F43/A17  Hunter on 142, "▸ 149" opened: order by real date, A-Z within a date; People A-Z; counts.
//  E4  F44/S1   Saber: 149's own page beside 142's fold of 149 - the same men, headings, order and tag words.
//  E8  F50/A20/A21 (S2) search with the fold: heron, HeRoN, spaces, kes, mako, ad9 (Kestrel's sign-in), zzqq, clear.
//  E9  F51/A21 (S2) Filter ticks with the fold: Seat Pilot (Incoming emptied), Seat WSO (People emptied), role ticks.
//  E10 F52/H2   the small headings as controls: fold Outgoing, a row open then fold, search into a folded part, clear,
//               a squadron pick and back, keys (Tab order), the People heading's pointer.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, adminCat, sleep, say, shot, sgToday, openFold, foldRead, ownRead, heads, lit, pick, rest, TMP, vis, press, pressHere, typeSearch, clearSearch, scrollYOf, boxOf, ring, unmark, noteNow } from './e-lib.mjs'
say('e-04 v3')
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null
const on = k => !ONLY || ONLY.includes(k)
const facts = {}
const band = s => s.page.evaluate(() => Math.max(0, ...['#accTop', '#page-admin .od-jumps', '.topbar', '#topbar'].map(q => document.querySelector(q)).filter(x => x && x.getBoundingClientRect().height > 0).map(x => x.getBoundingClientRect().bottom)))
async function under(s, sel, gap = 10) {
  for (let i = 0; i < 3; i++) {
    const m = await s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().height > 0); return e ? e.getBoundingClientRect().top : null }, sel)
    if (m == null) return false
    const b = await band(s)
    await s.page.evaluate(d => window.scrollBy(0, d), Math.round(m - b - gap)); await sleep(300)
  }
  await rest(s); return true
}
const foldSel = u => `#page-admin [data-fold="${u}"]`
async function foldPic(s, u, name) { await under(s, foldSel(u)); return shot(s, name) }
const tick = async (s, label) => { if (!(await vis(s, '#accFilterPanel').count())) await press(s, '#accFilter', 500); const b = s.page.locator('#accFilterPanel button').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*(✓\\s*)?' + label + '\\s*$') /* v3: a lit tick reads "✓ Pilots" */ }).first(); if (!(await b.count())) { say('  no tick', label); return false } await press(s, b, 700); return true }
const closeFilter = async s => { if (await vis(s, '#accFilterPanel').count()) { await s.page.keyboard.press('Escape'); await sleep(400) } }

const s = await open('mix')
try {
  await signIn(s, 'ad2'); await users(s); await sleep(800)
  facts.heads0 = await heads(s); facts.lit0 = await lit(s)
  if (!facts.heads0.some(h => /149 · 9 people/.test(h))) throw new Error('world not whole: ' + facts.heads0.join(' | '))
  const u = await openFold(s, 149)

  if (on('E3')) {
    facts.E3 = await foldRead(s, u)
    await foldPic(s, u, 'E3-1-fold149-order-top')
    await under(s, `#accFOut-${u} h4`); await shot(s, 'E3-2-fold149-outgoing-order')
    await under(s, `#accFIn-${u} h4`, 200); await shot(s, 'E3-3-fold149-incoming')
  }
  if (on('E8')) {
    const r = {}
    for (const q of ['heron', 'HeRoN', '  heron  ', 'kes', 'mako', 'ad9', 'zzqq', 'harr']) {
      await typeSearch(s, q)
      r[q] = { heads: await heads(s), lit: await lit(s), fold: await foldRead(s, u), showing: await s.page.evaluate(() => document.getElementById('accShowing')?.textContent || null), others: await s.page.evaluate(() => [...document.querySelectorAll('#accOthers .acc-row[data-person]')].map(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim())) }
      if (q === 'heron' || q === 'kes' || q === 'zzqq' || q === 'ad9') { await s.page.evaluate(() => window.scrollTo(0, 0)); await rest(s); await shot(s, `E8-${q.trim()}-search`) }
      if (q === 'heron') { if (await under(s, foldSel(u))) await shot(s, 'E8-heron-fold') }
    }
    await clearSearch(s); r.cleared = { heads: await heads(s), fold: await foldRead(s, u) }
    facts.E8 = r
  }
  if (on('E9')) {
    const r = {}
    await s.page.evaluate(() => window.scrollTo(0, 0)); await rest(s)
    await tick(s, 'Pilots'); r.pilot = { btn: await s.page.evaluate(() => document.getElementById('accFilter')?.textContent.trim()), heads: await heads(s), fold: await foldRead(s, u) }
    await shot(s, 'E9-1-filter-pilot-panel'); await closeFilter(s)
    await under(s, `#accFIn-${u} h4`, 200); await shot(s, 'E9-2-filter-pilot-incoming-emptied')
    await s.page.evaluate(() => window.scrollTo(0, 0)); await rest(s)
    await tick(s, 'Pilots'); await tick(s, 'WSOs'); r.wso = { btn: await s.page.evaluate(() => document.getElementById('accFilter')?.textContent.trim()), heads: await heads(s), fold: await foldRead(s, u) }
    await closeFilter(s); await under(s, foldSel(u)); await shot(s, 'E9-3-filter-wso-people-emptied')
    await s.page.evaluate(() => window.scrollTo(0, 0)); await rest(s)
    await tick(s, 'WSOs')
    r.roleTicks = await s.page.evaluate(() => [...document.querySelectorAll('#accFilterPanel button')].map(b => b.textContent.trim()))
    for (const t of r.roleTicks.filter(t => /Plans|Views|Admin|admin|Member|Guest/.test(t)).slice(0, 4)) { await tick(s, t); r['role:' + t] = { btn: await s.page.evaluate(() => document.getElementById('accFilter')?.textContent.trim()), heads: await heads(s), fold: await foldRead(s, u) }; await tick(s, t) }
    await tick(s, 'Pilots'); await typeSearch(s, 'heron'); r.pilotPlusHeron = { heads: await heads(s), fold: await foldRead(s, u) }
    await clearSearch(s); await s.page.evaluate(() => window.scrollTo(0, 0)); await rest(s)
    if (await vis(s, '#accFilterPanel').count() === 0) await press(s, '#accFilter', 500)
    await press(s, '#accFilterClear', 600); await closeFilter(s)
    r.cleared = { btn: await s.page.evaluate(() => document.getElementById('accFilter')?.textContent.trim()), heads: await heads(s) }
    facts.E9 = r
  }
  if (on('E10')) {
    const r = {}
    await under(s, `#accFOut-${u} h4`, 120)
    const hb = await s.page.evaluate(u => { const h = document.querySelector(`#accFOut-${u} h4`); const b = h.querySelector('button'); const p = document.querySelector('[data-testid="acc-fold-people"] h4'); return { tag: b ? 'button' : 'h4', cursor: getComputedStyle(b || h).cursor, peopleCursor: p ? getComputedStyle(p).cursor : null, peopleHasButton: !!p?.querySelector('button'), peopleTab: p?.tabIndex } }, u)
    r.heads = hb
    const y0 = await scrollYOf(s), hb0 = await boxOf(s, `#accFOut-${u} h4 button`)
    await pressHere(s, `#accFOut-${u} h4 button`, 700); await rest(s)
    r.folded = { fold: await foldRead(s, u), y: [y0, await scrollYOf(s)], headTop: [hb0?.y, (await boxOf(s, `#accFOut-${u} h4 button`))?.y] }
    await shot(s, 'E10-1-outgoing-folded')
    await pressHere(s, `#accFOut-${u} h4 button`, 700); await rest(s)
    r.reopened = (await foldRead(s, u)).parts.map(p => p.head + ':' + p.rows.length)
    /* a row open inside Outgoing (Harrier), then the part folded */
    const hr = s.page.locator(`#accFOut-${u} .acc-row[data-person] .acc-tap`).filter({ hasText: 'Harrier' }).first()
    if (await hr.count()) {
      await press(s, hr, 900); r.rowOpen = (await foldRead(s, u)).parts.find(p => /Outgoing/.test(p.head))?.rows.filter(x => x.open).map(x => x.cs)
      await shot(s, 'E10-2-harrier-row-open')
      await pressHere(s, `#accFOut-${u} h4 button`, 800); await rest(s)
      r.foldWithRowOpen = { fold: await foldRead(s, u), note: await noteNow(s), anyOpen: await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.od-row-on')].map(r => r.dataset.person)) }
      await shot(s, 'E10-3-folded-with-row-open')
    } else r.rowOpen = 'no Harrier tap'
    /* folded Outgoing, then a search matching a man in it */
    const st = (await foldRead(s, u)).parts.find(p => /Outgoing/.test(p.head))?.expanded
    if (st === 'true') await pressHere(s, `#accFOut-${u} h4 button`, 700)
    r.beforeSearch = (await foldRead(s, u)).parts.map(p => p.head + ':' + p.expanded)
    await typeSearch(s, 'harr'); r.searchHarr = await foldRead(s, u)
    await under(s, foldSel(u)); await shot(s, 'E10-4-search-into-folded-outgoing')
    await clearSearch(s); r.afterClear = (await foldRead(s, u)).parts.map(p => p.head + ':' + p.expanded)
    await under(s, foldSel(u)); await shot(s, 'E10-5-cleared-back-as-left')
    /* kept across a squadron pick and back (Hunter has Plan of 149) */
    await pick(s, 149); await rest(s); await pick(s, 142); await rest(s); await sleep(600)
    r.afterPick = { foldOpen: await s.page.evaluate(u => document.querySelector(`#page-admin [data-fold="${u}"]`)?.getAttribute('aria-expanded'), u) }
    const u2 = await openFold(s, 149); r.afterPick.parts = (await foldRead(s, u2)).parts.map(p => p.head + ':' + p.expanded)
    /* keys: Tab from the fold's button through the parts */
    const fb = await boxOf(s, foldSel(u2)); await under(s, foldSel(u2), 140)
    await s.page.focus(foldSel(u2))
    const order = []
    for (let i = 0; i < 14; i++) { await s.page.keyboard.press('Tab'); await sleep(120); order.push(await s.page.evaluate(() => { const a = document.activeElement; const r = a.closest('.acc-row'); return (a.closest('h4') ? 'H:' + a.textContent.trim() : r ? 'R:' + r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() : a.tagName + ':' + (a.id || a.textContent.trim().slice(0, 20))) })) }
    r.tabOrder = order
    await shot(s, 'E10-6-keys-after-tabs')
    facts.E10 = r
  }
  if (on('E4')) {
    await signOut(s); await signIn(s, 'ad'); await pick(s, 149); await users(s); await sleep(800)
    facts.E4 = { own: await ownRead(s) }
    await under(s, '#accOutHead', 10); await shot(s, 'E4-1-saber-149-own-outgoing')
    await under(s, '#accInHead', 200); await shot(s, 'E4-2-saber-149-own-incoming')
    await pick(s, 142); await users(s); await sleep(800)
    const u3 = await openFold(s, 149)
    facts.E4.fold = await foldRead(s, u3)
    await under(s, `#accFOut-${u3} h4`, 10); await shot(s, 'E4-3-saber-142-fold149-outgoing')
    await under(s, `#accFIn-${u3} h4`, 200); await shot(s, 'E4-4-saber-142-fold149-incoming')
    await adminCat(s, 'Squadrons'); await sleep(500)
    facts.E4.squadrons = (await s.page.locator('#page-admin').innerText()).split('\n').filter(x => /people|person/.test(x))
  }
  facts.errs = s.errs
} catch (e) { say('  STOPPED', String(e).slice(0, 400)); facts.stopped = String(e).slice(0, 400) } finally { await done(s); await closeAll() }
writeFileSync(resolve(TMP, `e-04${ONLY ? '-' + ONLY.join('') : ''}.json`), JSON.stringify(facts, null, 1))
say('done', Object.keys(facts))
