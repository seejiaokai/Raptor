// e-08 v1 - walker E: E2's F41 (`world`), E14 roles and E15 (`cards`), E11 jumps (`cards` as Kestrel, `mix` as Hunter),
// E12 a fold at the page's end and H2's baseline (`mix`). Steps by ONLY=E2,E14,E11,E12,H2.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, sleep, say, shot, openFold, foldRead, heads, lit, pick, rest, TMP, vis, press, pressHere, noteNow, foldUnit, scrollYOf, boxOf, curPage } from './e-lib.mjs'
say('e-08 v1')
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null
const on = k => !ONLY || ONLY.includes(k)
const facts = {}
const P = fr => fr ? (fr.flat ? ['FLAT(' + fr.flat.length + '):' + fr.flat.map(r => r.cs + (r.tag ? '(' + r.tag + ')' : '')).join(',')] : fr.parts.map(p => p.head + '(' + p.rows.length + ')' + (p.rows.length < 4 ? '{' + p.rows.map(r => r.cs + (r.tag ? '(' + r.tag + ')' : '')).join(',') + '}' : ''))) : null
const fy = (s, u) => s.page.evaluate(u => { const b = [...document.querySelectorAll(`#page-admin [data-fold="${u}"]`)].find(x => x.getBoundingClientRect().width > 1); return b ? +b.getBoundingClientRect().top.toFixed(1) : null }, u)
const top = (s, sel) => s.page.evaluate(sel => { const e = document.querySelector(sel); return e && e.getBoundingClientRect().height > 0 ? +e.getBoundingClientRect().top.toFixed(1) : null }, sel)
const pinFoot = s => s.page.evaluate(() => Math.max(0, ...['#accTop', '.topbar', '#topbar', 'header'].map(q => document.querySelector(q)).filter(x => x && x.getBoundingClientRect().height > 0 && x.getBoundingClientRect().top < 200).map(x => x.getBoundingClientRect().bottom)))
const toEnd = async s => { await s.page.mouse.move(1100, 500); for (let i = 0; i < 40; i++) { await s.page.mouse.wheel(0, 1200); await sleep(60) } await rest(s) }
const firstPaint = async (s, x, y) => s.page.evaluate(([x, y]) => new Promise(r => { const y0 = scrollY; const t0 = performance.now(); document.elementFromPoint(x, y)?.click(); requestAnimationFrame(() => r({ y0, y1: scrollY, dt: performance.now() - t0 })) }), [x, y])

/* E2 — nobody moving: one list */
if (on('E2')) {
  const s = await open('world')
  try {
    await signIn(s, 'ad2'); await users(s); await sleep(700)
    const r = { heads: await heads(s) }
    for (const n of [149, 150]) { const u = await openFold(s, n); r[n] = P(await foldRead(s, u)) }
    const u = await foldUnit(s, 149); await s.page.evaluate(u => document.querySelector(`#page-admin [data-fold="${u}"]`).scrollIntoView({ block: 'start' }), u); await s.page.evaluate(() => window.scrollBy(0, -140)); await rest(s)
    await shot(s, 'E2-1-world-149-one-list')
    await toEnd(s); await shot(s, 'E2-2-world-150-one-list-foot')
    r.errs = s.errs; facts.E2 = r
  } finally { await done(s) }
}
/* E14 + E15 — who sees which folds; archived / held men never under Outgoing (`cards`) */
if (on('E14')) {
  const s = await open('cards')
  try {
    const r = {}
    for (const who of ['ad9', 'mako', 'ad2']) {
      await signIn(s, who); await users(s); await sleep(700)
      const h = await heads(s); const folds = h.filter(x => /^[▸▾] \d{3}/.test(x))
      const rr = { heads: h, folds: {} }
      for (const f of folds) { const n = f.match(/\d{3}/)[0]; const u = await openFold(s, n); rr.folds[n] = P(await foldRead(s, u)) }
      /* a row in another squadron's fold, pressed: what it opens (his rights there) */
      const any = s.page.locator('#page-admin [data-testid="acc-folds"] .acc-row[data-person] .acc-tap').filter({ visible: true }).first()
      if (await any.count()) { await press(s, any, 800); rr.rowOpens = await s.page.evaluate(() => { const e = document.querySelector('#page-admin .acc-edit'); return e ? e.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : null }); if (await vis(s, '#accEdCancel').count()) await press(s, '#accEdCancel', 500) }
      r[who] = rr
      await signOut(s)
    }
    /* Saber picking each squadron in turn */
    await signIn(s, 'ad'); r.ad = {}
    for (const n of [142, 149, 150]) { await pick(s, n); await users(s); await sleep(600); r.ad[n] = (await heads(s)).filter(x => /^[▸▾] \d{3}|^People/.test(x)) }
    await signOut(s)
    /* a member: Admin's Users */
    await signIn(s, 'us'); r.us = { adminTab: !!(await vis(s, '#topnav a[data-page="admin"]').count()) }
    if (r.us.adminTab) { await press(s, '#topnav a[data-page="admin"]', 1000); r.us.cats = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].map(b => b.textContent.trim().slice(0, 30))) }
    await signOut(s)
    /* E15: 142's fold seen from 149 - Torch (posted out 13 Jan, held), archived men */
    await signIn(s, 'ad9'); await users(s); await sleep(600)
    const u = await openFold(s, 142); const f = await foldRead(s, u)
    r.E15 = { torch: f.parts.flatMap(p => p.rows.filter(x => x.cs === 'Torch').map(x => p.head + ' | ' + x.sub + ' | tag ' + x.tag)), parts: P(f) }
    await s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-folds"] .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() === 'Torch'); r?.scrollIntoView({ block: 'center' }) }); await rest(s)
    await shot(s, 'E15-1-torch-in-142-fold-on-149')
    await signOut(s); await signIn(s, 'ad'); await users(s); await sleep(600)
    r.E15.archived142 = await s.page.evaluate(() => { const b = document.getElementById('accArchToggle'); return b ? b.textContent.trim() : null })
    if (r.E15.archived142) { await press(s, '#accArchToggle', 700); r.E15.archivedNames = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.closest('#accArch, .od-arch') && !r.closest('[data-testid="acc-folds"]')).map(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim())) }
    r.errs = s.errs; facts.E14 = r
  } finally { await done(s) }
}
/* E11 — the jumps never take the fold's headings for the page's own */
if (on('E11')) {
  const r = {}
  {
    const s = await open('cards')
    try {
      await signIn(s, 'ad9'); await users(s); await sleep(700)
      r.k0 = await lit(s)
      const u = await openFold(s, 142); await openFold(s, 150)
      r.k1 = await lit(s)
      const og = s.page.locator('#page-admin .adm-jumps button.adm-jump[data-jump="outgoing"]').filter({ visible: true })
      r.kOutgoing = await og.count() ? { cls: await og.first().getAttribute('class'), dis: await og.first().getAttribute('aria-disabled') } : 'no Outgoing jump'
      if (await og.count()) { const y0 = await scrollYOf(s); await pressHere(s, og.first(), 1200); await rest(s); r.kOutPress = { y0, y1: await scrollYOf(s), lit: await lit(s) } }
      await s.page.evaluate(() => window.scrollTo(0, 0)); await rest(s); await shot(s, 'E11-1-kestrel-149-jumps-142-150-folds-open')
      /* the fold's Outgoing heading at the stopping line */
      const pf = await pinFoot(s); const h = await top(s, `#accFOut-${u} h4`)
      if (h != null) { await s.page.evaluate(d => window.scrollBy(0, d), Math.round(h - pf - 4)); await rest(s); r.kAtLine = { pinFoot: pf, headTop: await top(s, `#accFOut-${u} h4`), lit: await lit(s) }; await shot(s, 'E11-2-fold-outgoing-at-stopping-line') }
      r.errsK = s.errs
    } finally { await done(s) }
  }
  {
    const s = await open('mix')
    try {
      await signIn(s, 'ad2'); await users(s); await sleep(700)
      const u = await openFold(s, 149)
      r.h0 = await lit(s)
      for (const j of ['outgoing', 'incoming', 'others', 'people']) {
        await s.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await rest(s)
        await pressHere(s, `#page-admin .adm-jumps button.adm-jump[data-jump="${j}"]`, 1400); await rest(s)
        r['h-' + j] = { lit: await lit(s), own: await top(s, { outgoing: '#accOutHead', incoming: '#accInHead', others: '#accOtherHead', people: '#accPeopleHead' }[j]), foldOut: await top(s, `#accFOut-${u} h4`), foldIn: await top(s, `#accFIn-${u} h4`), pinFoot: await pinFoot(s), white: await s.page.evaluate(() => [...document.querySelectorAll('[data-jumpwhite]')].map(e => e.id || e.tagName)) }
        if (j === 'outgoing') await shot(s, 'E11-3-hunter-outgoing-jump-with-149-open')
      }
      r.errsH = s.errs
    } finally { await done(s) }
  }
  facts.E11 = r
}
/* E12 — a fold opened and shut at the page's end; H2's baseline (an unsaved pick, the whole fold shut) */
if (on('E12')) {
  const s = await open('mix')
  const r = {}
  try {
    await signIn(s, 'ad'); await users(s); await sleep(700)
    const u150 = await foldUnit(s, 150), u149 = await foldUnit(s, 149)
    await toEnd(s)
    const b0 = await fy(s, u150); r.open150 = { before: b0, y0: await scrollYOf(s) }
    await pressHere(s, `#page-admin [data-fold="${u150}"]`, 900); await rest(s)
    r.open150.after = await fy(s, u150); r.open150.y1 = await scrollYOf(s); r.open150.wide = await s.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    await shot(s, 'E12-1-150-opened-at-foot')
    await toEnd(s); const b1 = await fy(s, u150); r.shut150 = { before: b1, y0: await scrollYOf(s) }
    await pressHere(s, `#page-admin [data-fold="${u150}"]`, 900); await rest(s); r.shut150.after = await fy(s, u150); r.shut150.y1 = await scrollYOf(s)
    await shot(s, 'E12-2-150-shut-at-foot')
    /* 149 opened, scrolled deep into it, then its button (now above, off screen) — pressed where it stands after scrolling it back into view would move it; so fold by the button scrolled to just under the pinned rows */
    await openFold(s, 149); await toEnd(s)
    const out = await s.page.evaluate(u => document.querySelector(`#accFOut-${u} h4 button`) ? 1 : 0, u149)
    if (out) { const t = await top(s, `#accFOut-${u149} h4 button`); r.partAtFoot = { before: t, y0: await scrollYOf(s) }; await pressHere(s, `#accFOut-${u149} h4 button`, 900); await rest(s); r.partAtFoot.after = await top(s, `#accFOut-${u149} h4 button`); r.partAtFoot.y1 = await scrollYOf(s); await shot(s, 'E12-3-part-folded-at-foot') ; await pressHere(s, `#accFOut-${u149} h4 button`, 700) }
    /* the same at the page's own "▾ From other squadrons" (U6 - as before this change): scrolled so it is near the foot */
    const oh = '#accOtherHead button'
    if (await s.page.evaluate(sel => !!document.querySelector(sel), oh)) {
      await openFold(s, 149, false); await openFold(s, 150, false); await toEnd(s)
      const t = await top(s, oh); r.othersAtFoot = { before: t, y0: await scrollYOf(s) }
      await pressHere(s, oh, 900); await rest(s); r.othersAtFoot.after = await top(s, oh); r.othersAtFoot.y1 = await scrollYOf(s)
      await shot(s, 'E12-4-own-others-folded-at-foot'); await pressHere(s, oh, 700)
    }
    /* H2 baseline: Kestrel's row in the fold's People, an unsaved pick, the whole fold shut; notes cleared first */
    await openFold(s, 149); await sleep(6500)
    const kr = s.page.locator('[data-testid="acc-fold-people"] .acc-row[data-person]').filter({ has: s.page.locator('.acc-name', { hasText: /^Kestrel/ }) }).first()
    if (await kr.count()) {
      await press(s, kr.locator('.acc-tap').first(), 900)
      const nb = s.page.locator('#page-admin .acc-edit [data-line="none"]').first(); await press(s, nb, 500)
      r.h2 = { noteBefore: await noteNow(s) }
      await press(s, `#page-admin [data-fold="${u149}"]`, 700)
      r.h2.note = await noteNow(s); r.h2.open = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.od-row-on')].map(r => r.dataset.person))
      await shot(s, 'E12-5-h2-baseline-fold-shut-with-unsaved-pick')
    }
    r.errs = s.errs
  } catch (e) { say('  STOPPED', String(e).slice(0, 300)); r.stopped = String(e).slice(0, 300) } finally { await done(s) }
  facts.E12 = r
}
await closeAll()
writeFileSync(resolve(TMP, `e-08${ONLY ? '-' + ONLY.join('') : ''}.json`), JSON.stringify(facts, null, 1))
for (const k of Object.keys(facts)) say(k, JSON.stringify(facts[k]))
