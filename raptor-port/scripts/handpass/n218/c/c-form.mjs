// c-form v1 - walker C, chat 218 (29 Nov 26): NO MOVE, no midnight - the add form's routes in and out and its
// neighbours. F-S29; A-S19, A-S20, A-S21, A-S22, A-S24, A-S25, A-S26, A-S28, A-S35.
// Each scenario a fresh browser on the base world (Saber's presses), clock 15 Jul 26 21:00 Singapore, left RUNNING.
// Run: node scripts/handpass/n218/c/c-form.mjs  (ONLY=id,id)
import { resolve } from 'node:path'
import * as L from './c-lib.mjs'
const { world, signIn, signOut, adminCat, openAdd, form, fillPerson, typeCs, setSeat, setCat, shot, say, sleep, tap, close, closeAll, noteNow, noteDrawn, noteMark, saidSince, pickPostIn, row, dump, whereIs, pressPic, go, curPage, roster, boxOf, calOpen, requestAccess, controls, drawnWord } = L
say('c-form v1')
const BASE = await L.baseWorld(resolve(L.ROOT, '.tmp/n218c/world.json'))
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const want = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(o + ':'))
const ADDED = cs => `${cs} added to the roster — set flight and quals on the Quals page`
const NOW = '2026-07-15T21:00:00'
const nrm = L.nrm
async function scn(id, opts, fn) {
  if (!want(id)) return
  say('=== ' + id, JSON.stringify(opts))
  let w
  try { w = await world({ state: BASE, now: NOW, ...opts }); await fn(w) }
  catch (e) { say('  ERROR', String(e).split('\n')[0]); row(id, opts.phone ? 'p' : 'd', 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 300)); if (w) await shot(w, id.replace(/:/g, '-') + '-error').catch(() => {}) }
  finally { if (w) { if (w.errs.length) say('  errs', w.errs); L.results.push({ id, dev: w.P, errs: w.errs }); await close(w) } }
}
const P = (id, n) => `${id.replace(/:/g, '-')}-${n}`
const firstRow = '#page-admin .acc-row[data-person]'
const measure = async w => ({ find: await boxOf(w, '#accFind'), filter: await boxOf(w, '#accFilter'), first: await boxOf(w, firstRow), opener: await boxOf(w, '#accAddOpen') })
const same = (a, b) => ['find', 'filter', 'first', 'opener'].every(k => JSON.stringify(a[k]) === JSON.stringify(b[k]))
const fmt = m => ['find', 'filter', 'first', 'opener'].map(k => `${k}:${m[k] ? `${m[k].x},${m[k].y} ${m[k].w}x${m[k].h}` : 'none'}`).join(' ')
const shown = (w, sel) => w.page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }, sel)

/* ---- F-S29: every way the form closes; the list's measures before, while open, after ---- */
for (const phone of [false, true]) await scn('F-S29', { phone }, async w => {
  const id = 'F-S29'
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  const m0 = await measure(w); const p0 = await shot(w, P(id, 'before'))
  const ways = phone ? ['cancel', 'cal-outside', 'add'] : ['cancel', 'escape', 'cal-escape', 'add']
  for (const way of ways) {
    const [t1, t2] = await pressPic(w, '#accAddOpen', P(id, way + '-open'))
    const inView = await w.page.evaluate(() => { const r = document.querySelector('#accAddCs').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })
    const mo = await measure(w)
    await fillPerson(w, { cs: way === 'add' ? 'Closer' + (phone ? 'p' : 'd') : 'Bandit' })
    let note = ''
    if (way === 'cancel') await tap(w, '#accAddCancel', 500)
    if (way === 'escape') { await w.page.locator('#accAddCs').focus(); await w.page.keyboard.press('Escape'); await sleep(500) }
    if (way === 'cal-escape' || way === 'cal-outside') {
      await tap(w, '#accAddPostIn', 600)
      const c1 = await calOpen(w)
      if (way === 'cal-escape') await w.page.keyboard.press('Escape')
      else await w.page.touchscreen.tap(195, 30)
      await sleep(500)
      const fc = await form(w); const c2 = await calOpen(w); const pc = await shot(w, P(id, way + '-first'))
      row(`F-S29 (${way}: calendar first)`, w.P, c1 && !c2 && fc.open && fc.cs === 'Bandit' ? 'PASS' : 'FAIL', `calendar open ${c1} -> ${c2}; form still open ${fc.open} cs=${fc.cs}`, [pc])
      if (way === 'cal-escape') { await w.page.keyboard.press('Escape'); await sleep(500) } else await tap(w, '#accAddCancel', 500)
    }
    if (way === 'add') { const mk = await noteMark(w); await tap(w, '#accAdd', 600); note = (await saidSince(w, mk)).join(' | ') }
    const f = await form(w); const mc = await measure(w); const pc = await shot(w, P(id, way + '-closed'))
    const focus = await w.page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)
    if (way === 'add') row(`F-S29 (successful Add)`, w.P, f.open && f.cs === '' && /added to the roster/.test(note) ? 'PASS' : 'FAIL', `note "${note}"; form stays open=${f.open}, cs='${f.cs}'`, [t1, t2, pc])
    else row(`F-S29 (${way})`, w.P, !f.open && f.opener && same(m0, mc) && inView ? 'PASS' : 'FAIL', `form in view on opening ${inView}; closed ${!f.open}, opener ${f.opener}, keys on ${focus}; before ${fmt(m0)} | open ${fmt(mo)} | after ${fmt(mc)}`, [p0, t1, t2, pc])
    if (way === 'add') { await tap(w, '#accAddCancel', 500); const mz = await measure(w); row('F-S29 (after Add, Cancel: layout as before)', w.P, same(m0, mz) ? 'PASS' : 'FAIL', `before ${fmt(m0)} | after ${fmt(mz)}`) }
  }
})

/* ---- A-S19: Quals' "+ Add person" opens and re-opens the same work (decision j) ---- */
for (const phone of [false, true]) for (const user of ['ad', 'ad2']) await scn(`A-S19:${user}`, { phone }, async w => {
  const id = `A-S19-${user === 'ad' ? 'saber' : 'hunter'}`
  await signIn(w, user); await go(w, 'quals')
  const [t1, t2] = await pressPic(w, '#qAddToggle', P(id, 'quals-open'), 1000)
  const where = await curPage(w)
  const vis = await w.page.evaluate(() => { const e = document.querySelector('#accAddCs'); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), inside: r.top >= 0 && r.bottom <= innerHeight, focus: document.activeElement === e } })
  await pickPostIn(w, '2026-07-18')
  await fillPerson(w, { cs: 'Bandit', ini: 'BD', seat: /^WSO/i, cat: 'B', sign: 'bandit9', role: user === 'ad' ? 'admin' : null })
  const f0 = await form(w); const p0 = await shot(w, P(id, 'filled'))
  await go(w, 'quals'); await tap(w, '#qAddToggle', 1000)
  const f1 = await form(w); const forms = await w.page.locator('#accAddBlock').count()
  const p1 = await shot(w, P(id, 'second-visit'))
  const keep = JSON.stringify(f0) === JSON.stringify(f1)
  row(`A-S19 (${L.CS[user]}: Quals opener, then again with the form typed)`, w.P, where === 'admin' && vis?.inside && keep && forms === 1 && !f1.opener ? 'PASS' : 'FAIL', `lands on ${where}; callsign box ${JSON.stringify(vis)}; filled ${JSON.stringify(f0)}; second visit ${JSON.stringify(f1)}; forms on page ${forms}`, [t1, t2, p0, p1])
  await tap(w, '#accAddCancel', 500); await go(w, 'quals'); await tap(w, '#qAddToggle', 1000)
  const f2 = await form(w); const p2 = await shot(w, P(id, 'after-cancel'))
  row(`A-S19 (${L.CS[user]}: after Cancel the opener gives an empty form)`, w.P, f2.open && f2.cs === '' && f2.seat === '' && f2.sign === '' && f2.postIn === '2026-07-15' ? 'PASS' : 'FAIL', JSON.stringify(f2), [p2])
})

/* ---- A-S20: Cancel, Escape and the topmost popup ---- */
for (const phone of [false, true]) await scn('A-S20', { phone }, async w => {
  const id = 'A-S20'
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  await openAdd(w); await pickPostIn(w, '2026-07-20'); await fillPerson(w, { cs: 'Bandit', sign: 'bandit9', role: 'admin' })
  await tap(w, '#accAddCancel', 500); await openAdd(w)
  const f1 = await form(w); const p1 = await shot(w, P(id, 'cancel-reopen'))
  row('A-S20 (Cancel, reopen: empty)', w.P, f1.open && f1.cs === '' && f1.sign === '' && f1.role === '(hidden)' && f1.postIn === '2026-07-15' ? 'PASS' : 'FAIL', JSON.stringify(f1), [p1])
  if (!phone) {
    await fillPerson(w, { cs: 'Bandit' }); await w.page.keyboard.press('Escape'); await sleep(500)
    const fe = await form(w); const foc = await w.page.evaluate(() => document.activeElement?.id)
    await openAdd(w); const fr = await form(w)
    row('A-S20 (Escape closes, keys back on the opener; reopen empty)', 'd', !fe.open && foc === 'accAddOpen' && fr.cs === '' ? 'PASS' : 'FAIL', `closed ${!fe.open}; keys on #${foc}; reopened cs='${fr.cs}'`)
  }
  await fillPerson(w, { cs: 'Bandit' })
  await tap(w, '#accAddPostIn', 600)
  const c1 = await calOpen(w)
  if (!phone) await w.page.keyboard.press('Escape'); else await w.page.touchscreen.tap(195, 30)
  await sleep(500)
  const fc = await form(w); const pc = await shot(w, P(id, 'calendar-closed'))
  const foc2 = await w.page.evaluate(() => document.activeElement?.id)
  row(`A-S20 (calendar over the form, ${phone ? 'tap outside' : 'Escape'})`, w.P, c1 && !(await calOpen(w)) && fc.open && fc.cs === 'Bandit' ? 'PASS' : 'FAIL', `calendar was open ${c1}; form kept open=${fc.open} cs=${fc.cs}; keys on #${foc2}`, [pc])
  await tap(w, '#accFilter', 500)
  const fl = await shown(w, '#accFilterClear')
  if (!phone) await w.page.keyboard.press('Escape'); else await tap(w, '#accFilter', 500)
  await sleep(400)
  const ff = await form(w); const pf = await shot(w, P(id, 'filter-closed'))
  row(`A-S20 (Filter over the form, ${phone ? 'its button' : 'Escape'})`, w.P, fl && !(await shown(w, '#accFilterClear')) && ff.open && ff.cs === 'Bandit' ? 'PASS' : 'FAIL', `filter was open ${fl}; now closed ${!(await shown(w, '#accFilterClear'))}; form kept open=${ff.open} cs=${ff.cs}`, [pf])
  /* the add form typed, then Ranger's row opened over it */
  await tap(w, w.page.locator('[data-person="bane"] .acc-tap').first(), 700)
  const both = { add: (await form(w)).open, row: await shown(w, '#accEdSave') }
  const pb = await shot(w, P(id, 'row-and-add'))
  if (!phone) { await w.page.keyboard.press('Escape'); await sleep(500) } else await tap(w, '#accEdCancel', 500)
  const after1 = { add: (await form(w)), row: await shown(w, '#accEdSave') }
  if (!phone) { await w.page.keyboard.press('Escape'); await sleep(500) }
  const after2 = { add: (await form(w)).open, row: await shown(w, '#accEdSave') }
  const pa = await shot(w, P(id, 'after-closing'))
  row(`A-S20 (row opened after the typed add form; ${phone ? 'Cancel' : 'Escape'} closes the most recent)`, w.P, both.add && both.row && !after1.row && after1.add.open && after1.add.cs === 'Bandit' ? 'PASS' : 'FAIL', `both open ${JSON.stringify(both)}; after the first close: row ${after1.row}, add open ${after1.add.open} cs=${after1.add.cs}; after a second Escape ${JSON.stringify(after2)}`, [pb, pa])
  /* the other order: a row open, then the add form */
  await tap(w, w.page.locator('[data-person="bane"] .acc-tap').first(), 700)
  await w.page.selectOption('#accEdRole', 'admin'); await sleep(200)
  if (!(await form(w)).open) await openAdd(w)
  await typeCs(w, 'Cobra2')
  const both2 = { add: (await form(w)).open, row: await shown(w, '#accEdSave'), role: await w.page.locator('#accEdRole').inputValue().catch(() => null) }
  const pb2 = await shot(w, P(id, 'row-then-add'))
  if (!phone) { await w.page.keyboard.press('Escape'); await sleep(500) } else await tap(w, '#accAddCancel', 500)
  const af = { add: (await form(w)).open, row: await shown(w, '#accEdSave'), role: await w.page.locator('#accEdRole').inputValue().catch(() => null) }
  const pa2 = await shot(w, P(id, 'row-then-add-closed'))
  row(`A-S20 (row open first, then the add form; ${phone ? 'Cancel' : 'Escape'})`, w.P, 'RECORD', `both ${JSON.stringify(both2)}; after: ${JSON.stringify(af)} (EXPECTED: the most recent closes first, the other piece kept)`, [pb2, pa2])
})

/* ---- A-S21: repeated successful adds; the button's words; nothing leaks forward ---- */
for (const phone of [false, true]) await scn('A-S21', { phone }, async w => {
  const id = 'A-S21', sfx = phone ? 'p' : 'd'
  await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w)
  const cases = [
    { cs: 'Alfa' + sfx, ini: 'AF', seat: /^Pilot/i, cat: 'C' },
    { cs: 'Bravo' + sfx, ini: '', seat: /^WSO/i, cat: 'B', sign: 'bravo' + sfx, role: 'member' },
    { cs: 'Charl' + sfx, ini: 'CH', seat: /^Personnel/i, cat: null },
    { cs: 'Delta' + sfx, ini: 'DL', seat: /^Pilot/i, cat: 'A', sign: 'delta' + sfx, role: 'admin' },
  ]
  for (const c of cases) {
    await fillPerson(w, c)
    const f0 = await form(w)
    const mk = await noteMark(w)
    const [t1, t2] = await pressPic(w, '#accAdd', P(id, c.cs + '-add'), 700)
    const said = await saidSince(w, mk); const f1 = await form(w); const at = await whereIs(w, c.cs)
    const expBtn = c.sign ? 'Add person and sign-in' : 'Add person'
    const ok = f0.btn === expBtn && said.length === 1 && (c.sign ? new RegExp(c.sign + '.*can sign in now|can sign in now').test(said[0]) : said[0] === ADDED(c.cs)) && at.length === 1 && f1.open && f1.cs === '' && f1.ini === '' && f1.seat === '' && f1.sign === '' && f1.role === '(hidden)' && f1.postIn === '2026-07-15'
    row(`A-S21 (${c.cs}: ${c.sign ? 'with sign-in ' + c.role : 'no sign-in'}${c.cat ? '' : ', no CAT'}${c.ini ? '' : ', no initials'})`, w.P, ok ? 'PASS' : 'FAIL', `button "${f0.btn}"; said ${JSON.stringify(said)}; saved ${JSON.stringify(at)}; form after ${JSON.stringify(f1)}`, [t1, t2])
  }
  await tap(w, '#accAddCancel', 400)
  const lines = await w.page.evaluate(sfx => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 0 && /^(Alfa|Bravo|Charl|Delta)/.test(r.innerText.trim())).map(r => r.innerText.replace(/\s+/g, ' ').trim()), sfx)
  await w.page.locator('#page-admin .acc-row[data-person]').filter({ hasText: 'Bravo' + sfx }).first().scrollIntoViewIfNeeded()
  const pl = await shot(w, P(id, 'list'))
  row('A-S21 (the four on the list)', w.P, lines.length === 4 ? 'PASS' : 'FAIL', JSON.stringify(lines), [pl])
  await signOut(w); await signIn(w, 'bravo' + sfx, 'anything')
  const b = await L.badge(w); const pp = await shot(w, P(id, 'bravo-signed-in'))
  row('A-S21 (the new member signs in)', w.P, /bravo/i.test(b) && /member/i.test(b) ? 'PASS' : 'FAIL', `badge "${b}"`, [pp])
})

/* ---- A-S22: refusals keep the form; the corrected add goes once ---- */
for (const [user, phone] of [['ad', false], ['ad2', false], ['ad', true]]) await scn(`A-S22:${user}`, { phone }, async w => {
  const id = `A-S22-${user === 'ad' ? 'saber' : 'hunter'}`
  await signIn(w, user); await adminCat(w, 'Users'); await openAdd(w)
  const tries = [
    ['empty callsign', { cs: '', seat: /^Pilot/i, cat: 'C' }],
    ['missing seat', { cs: 'Bandit', seat: null, cat: null }],
    ['missing CAT', { cs: 'Bandit', seat: /^Pilot/i, cat: null }],
    ['taken callsign', { cs: 'Zulu', seat: /^Pilot/i, cat: 'C' }],
    ['15 letters', { cs: 'Abcdefghijklmno', seat: /^Pilot/i, cat: 'C' }],
    ['taken sign-in', { cs: 'Bandit', seat: /^Pilot/i, cat: 'C', sign: 'us' }],
  ]
  for (const [k, c] of tries) {
    await tap(w, '#accAddCancel', 300); await openAdd(w)
    await fillPerson(w, { ...c, ini: '' })
    const f0 = await form(w); const long = await w.page.locator('#accAddCsLong').filter({ visible: true }).innerText().catch(() => '')
    const mk = await noteMark(w)
    await tap(w, '#accAdd', 500)
    const said = await saidSince(w, mk); const inl = await w.page.locator('#accAddNote').filter({ visible: true }).innerText().catch(() => '')
    const f1 = await form(w); const pk = await shot(w, P(id, k.replace(/ /g, '-')))
    const people = c.cs ? await whereIs(w, c.cs) : []
    const created = c.cs === 'Zulu' ? people.length > 1 : people.length > 0
    row(`A-S22 (${L.CS[user]}: ${k})`, w.P, (said.length || inl) && f1.open && f1.cs === f0.cs && !created ? 'PASS' : 'FAIL', `said ${JSON.stringify(said)}; inline "${nrm(inl)}"; long-name line "${nrm(long)}"; form kept open=${f1.open} cs=${f1.cs}; people with that callsign ${people.length}`, [pk])
  }
  await tap(w, '#accAddCancel', 300); await openAdd(w)
  await fillPerson(w, { cs: 'Abcdefghijklmn', ini: '', seat: /^Pilot/i, cat: 'C' })
  const mk = await noteMark(w); await tap(w, '#accAdd', 600)
  const said = await saidSince(w, mk); const at = await whereIs(w, 'Abcdefghijklmn'); const p14 = await shot(w, P(id, '14-letters'))
  row(`A-S22 (${L.CS[user]}: 14 letters goes, once)`, w.P, said[0] === ADDED('Abcdefghijklmn') && at.length === 1 ? 'PASS' : 'FAIL', `said ${JSON.stringify(said)}; saved ${at.length}`, [p14])
})

/* ---- A-S24: search, filters and folds beside a typed add form; and with a row open ---- */
for (const phone of [false, true]) await scn('A-S24', { phone }, async w => {
  const id = 'A-S24'
  await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w)
  await fillPerson(w, { cs: 'Bandit', ini: 'BD', seat: /^WSO/i, cat: 'B' })
  const f0 = await form(w)
  const find = loc => w.page.fill('#accFind', loc)
  await find('Zul'); await sleep(500); const r1 = (await roster(w)).map(r => r.name); const ps1 = await shot(w, P(id, 'search-zul'))
  await find('qqqq'); await sleep(500); const nm = await w.page.locator('#accNoMatch').filter({ visible: true }).innerText().catch(() => ''); const ps2 = await shot(w, P(id, 'search-none'))
  await find(''); await sleep(500)
  await tap(w, '#accFilter', 500)
  await tap(w, w.page.locator('#page-admin .fchip').filter({ hasText: /^Pilots$/ }).first(), 400)
  const pil = (await roster(w)).length
  const pf = await shot(w, P(id, 'filter-pilots'))
  await tap(w, '#accFilterClear', 400); const all = (await roster(w)).length
  await tap(w, '#accFilter', 400)
  const f1 = await form(w)
  row('A-S24 (search and Filter beside the typed form)', w.P, r1.length >= 1 && r1.every(n => /zul/i.test(n)) && /Nobody matches/.test(nm) && pil > 0 && pil < all && JSON.stringify(f0) === JSON.stringify(f1) ? 'PASS' : 'FAIL', `"Zul" -> ${JSON.stringify(r1)}; nonsense -> "${nrm(nm)}"; Pilots ${pil} of ${all}; form before ${JSON.stringify(f0)} after ${JSON.stringify(f1)}`, [ps1, ps2, pf])
  /* with Ranger's row open and changed */
  await tap(w, w.page.locator('[data-person="bane"] .acc-tap').first(), 700)
  await w.page.selectOption('#accEdRole', 'admin'); await sleep(200)
  await find('Ran'); await sleep(500)
  const rowOpen = await shown(w, '#accEdSave'); const rv = await w.page.locator('#accEdRole').inputValue().catch(() => null)
  await find(''); await sleep(500)
  const f2 = await form(w); const pr = await shot(w, P(id, 'row-open'))
  row('A-S24 (search with a row open beside the form)', w.P, 'RECORD', `row still open after search ${rowOpen} role=${rv}; add form ${JSON.stringify(f2)}`, [pr])
})

/* ---- A-S25: each neighbouring action leaves the add independent ---- */
for (const k of ['row-save', 'give', 'refuse', 'add', 'replace-row']) await scn(`A-S25:${k}`, { phone: false }, async w => {
  const id = `A-S25-${k}`
  await requestAccess(w, 'newface', { cs: 'Newface' })
  await requestAccess(w, 'other1', { cs: 'Otherone' })
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  await tap(w, w.page.locator('[data-person="bane"] .acc-tap').first(), 700)
  await w.page.selectOption('#accEdRole', 'admin'); await sleep(200)
  const give = w.page.locator('#admWaiting .acc-row, #admWaiting li, #admWaiting > *').filter({ hasText: 'Newface' }).locator('button').filter({ hasText: /give access/i }).first()
  await tap(w, give, 700)
  await w.page.selectOption('#apvCat', 'B').catch(() => {})
  await openAdd(w); await fillPerson(w, { cs: 'Bandit' })
  const before = { add: await form(w), row: await w.page.locator('#accEdRole').inputValue().catch(() => null), give: await w.page.locator('#apvCat').inputValue().catch(() => null) }
  const p0 = await shot(w, P(id, 'three-open'))
  const mk = await noteMark(w)
  if (k === 'row-save') await tap(w, '#accEdSave', 800)
  if (k === 'give') await tap(w, '#apvGo', 900)
  if (k === 'refuse') await tap(w, w.page.locator('#admWaiting > *, #admWaiting li').filter({ hasText: 'Otherone' }).locator('button').filter({ hasText: /refuse/i }).first(), 900)
  if (k === 'add') await tap(w, '#accAdd', 800)
  if (k === 'replace-row') await tap(w, w.page.locator('[data-person="prowler"] .acc-tap').first(), 700)
  const said = await saidSince(w, mk)
  const after = { add: await form(w), row: await shown(w, '#accEdSave') ? await w.page.locator('#accEdRole').inputValue().catch(() => null) : '(closed)', rowName: await w.page.locator('#accEdName').inputValue().catch(() => null), give: await shown(w, '#apvGo') ? await w.page.locator('#apvCat').inputValue().catch(() => null) : '(closed)' }
  const p1 = await shot(w, P(id, 'after'))
  const rangerRole = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person="bane"]')].map(r => r.innerText.replace(/\s+/g, ' ').trim().slice(0, 60))[0])
  const keepAdd = k === 'add' ? after.add.cs === '' : after.add.cs === 'Bandit'
  row(`A-S25 (${k})`, 'd', keepAdd && said.length >= 1 ? 'PASS' : 'FAIL', `said ${JSON.stringify(said)}; before ${JSON.stringify({ add: before.add.cs, row: before.row, give: before.give })}; after add cs='${after.add.cs}' open=${after.add.open}, row ${after.row} (${after.rowName}), give ${after.give}; Ranger's line now "${rangerRole}"`, [p0, p1])
})

/* ---- A-S26: Undo / Redo of an unrelated saved change with the form open; an add's Undo ---- */
await scn('A-S26', { phone: false }, async w => {
  const id = 'A-S26'
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  const hexPid = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => /^Hex/.test(r.innerText.trim()))?.getAttribute('data-person'))
  const g = await L.givePlan(w, hexPid, '149', 'view')
  const line0 = await w.page.locator(`[data-person="${hexPid}"]`).first().innerText()
  await openAdd(w); await fillPerson(w, { cs: 'Bandit' })
  const f0 = await form(w); const mk = await noteMark(w)
  await tap(w, '#undoBtn', 900)
  const said = await saidSince(w, mk); const line1 = await w.page.locator(`[data-person="${hexPid}"]`).first().innerText(); const f1 = await form(w)
  const pu = await shot(w, P(id, 'after-undo'))
  await tap(w, '#redoBtn', 900); const line2 = await w.page.locator(`[data-person="${hexPid}"]`).first().innerText(); const f2 = await form(w)
  row('A-S26 (Undo/Redo of Hex’s View of 149 with Bandit typed)', 'd', f1.cs === 'Bandit' && f2.cs === 'Bandit' && !said.some(s => /150|not added/.test(s)) && nrm(line0) !== nrm(line1) && nrm(line2) === nrm(line0) ? 'PASS' : 'FAIL', `save said "${g}"; line saved "${nrm(line0)}" -> undo "${nrm(line1)}" -> redo "${nrm(line2)}"; said at undo ${JSON.stringify(said)}; form kept ${f1.cs}/${f2.cs}`, [pu])
  await tap(w, '#accAdd', 800)
  const ud = await w.page.evaluate(() => { const b = document.querySelector('#undoBtn'); return { disabled: b.disabled, title: b.title, aria: b.getAttribute('aria-label') } })
  await w.page.locator('#undoBtn').hover(); await sleep(700)
  const pa = await shot(w, P(id, 'undo-after-add'))
  const mk2 = await noteMark(w)
  await w.page.locator('#undoBtn').click({ force: true }).catch(() => {}); await sleep(800)
  const s2 = await saidSince(w, mk2); const still = await whereIs(w, 'Bandit')
  row('A-S26 (after an add: the top bar’s Undo)', 'd', still.length === 1 ? 'RECORD' : 'FAIL', `Undo button ${JSON.stringify(ud)}; pressed -> said ${JSON.stringify(s2)}; Bandit still saved ${still.length} (D350: an add is not undone by the top bar)`, [pa])
})

/* ---- A-S28: sign-out and the next person ---- */
for (const phone of [false, true]) await scn('A-S28', { phone }, async w => {
  const id = 'A-S28'
  await requestAccess(w, 'newface', { cs: 'Newface' })
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  await tap(w, w.page.locator('[data-person="bane"] .acc-tap').first(), 700); await w.page.selectOption('#accEdRole', 'admin')
  const give = w.page.locator('#admWaiting button').filter({ hasText: /give access/i }).first(); await tap(w, give, 700)
  await openAdd(w); await fillPerson(w, { cs: 'Bandit' })
  await tap(w, '#accAdd', 100).catch(() => {})
  await openAdd(w).catch(() => {}); await fillPerson(w, { cs: 'Zulu' }); await tap(w, '#accAdd', 200)
  const n0 = await noteNow(w)
  await signOut(w)
  const nCard = await noteNow(w); const pc = await shot(w, P(id, 'card'))
  await signIn(w, 'ad2'); await adminCat(w, 'Users')
  const fH = await form(w); const nH = await noteNow(w); const pH = await shot(w, P(id, 'hunter'))
  await signOut(w); await signIn(w, 'us')
  /* the drawn Admin tab only (the phone's side menu keeps its links in the page while shut - the first run counted one) */
  if (w.phone) { await tap(w, '#burger', 600) }
  const admin = await w.page.locator('#topnav a[data-page="admin"], #drawerNav a[data-page="admin"]').filter({ visible: true }).count()
  if (w.phone) { await w.page.keyboard.press('Escape').catch(() => {}); await tap(w, '#burger', 600).catch(() => {}) }
  const nR = await noteNow(w); const pR = await shot(w, P(id, 'ranger'))
  await signOut(w); await signIn(w, 'ad'); await adminCat(w, 'Users')
  const fS = await form(w); const rangerLine = nrm(await w.page.locator('#page-admin .acc-row[data-person="bane"]').filter({ visible: true }).first().innerText()); const wait = nrm(await w.page.locator('#admWaiting').innerText().catch(() => ''))
  const pS = await shot(w, P(id, 'saber-again'))
  const bandit = await whereIs(w, 'Bandit')
  row('A-S28 (sign-out with three pieces open and a note up)', w.P, !nCard && !fH.open && !nH && !admin && !nR && !fS.open && /Member/i.test(rangerLine) && /Newface/.test(wait) ? 'PASS' : 'FAIL', `note before sign-out "${n0}"; on the card "${nCard}"; Hunter: form open ${fH.open}, note "${nH}"; Ranger: Admin links ${admin}, note "${nR}"; Saber again: form open ${fS.open}, Ranger "${rangerLine}", waiting "${wait.slice(0, 60)}"; Bandit saved ${bandit.length} (one Add was pressed before the sign-out)`, [pc, pH, pR, pS])
})

/* ---- A-S35: what survives a reload ---- */
await scn('A-S35', { phone: false }, async w => {
  const id = 'A-S35'
  await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w)
  await fillPerson(w, { cs: 'Keeper', sign: 'keeper1', role: 'member' }); await tap(w, '#accAdd', 700)
  await fillPerson(w, { cs: 'Dropper' }); await tap(w, '#accAddCancel', 400)
  await openAdd(w); await fillPerson(w, { cs: 'Zulu' }); await tap(w, '#accAdd', 500)
  await sleep(2500)
  await w.page.reload(); await w.page.waitForSelector('#luser', { timeout: 20000 }); await sleep(800)
  const nAfter = await noteNow(w)
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  const f = await form(w); const names = (await roster(w)).map(r => r.name)
  const k = await whereIs(w, 'Keeper'), d = await whereIs(w, 'Dropper'), z = await whereIs(w, 'Zulu')
  const p1 = await shot(w, P(id, 'reloaded'))
  await signOut(w); await signIn(w, 'keeper1', 'whatever'); const b = await L.badge(w); const p2 = await shot(w, P(id, 'keeper-signed-in'))
  row('A-S35 (reload)', 'd', k.length === 1 && k[0].from === '2026-07-15' && !d.length && z.length === 1 && !f.open && !nAfter && /keeper/i.test(b) ? 'PASS' : 'FAIL', `Keeper ${JSON.stringify(k)}; Dropper ${d.length}; Zulu ${z.length}; form open after reload ${f.open}; note after reload "${nAfter}"; Keeper signs in: "${b}"; on the list Keeper ${names.includes('Keeper')} Dropper ${names.includes('Dropper')}`, [p1, p2])
})

dump('c-form-results.json')
await closeAll()
say('c-form done')
