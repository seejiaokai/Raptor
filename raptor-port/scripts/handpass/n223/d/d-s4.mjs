// d-s4 v1 - walker D: U19 (and 19b), U20, U21, U22, U23, U24 (ONLY=<ids>)
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-s4 v1')
const nm = t => (t.match(/^[A-Z][a-z]+/) || [''])[0]
const navOf = s => s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 0).map(a => a.dataset.page))
/* a pick through the top bar's picker with the flash watched */
async function pickW(s, num) {
  await L.hit(s, '#sqnMenuBtn', 500)
  const row = L.vis(s, '#sqnMenu .sqm-row').filter({ has: s.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  await H.flashArm(s); await row.click(); await s.page.waitForTimeout(1600)
  return H.flashRead(s)
}
/* every note on screen, with where it stands against the squadron button */
const notesAt = s => s.page.evaluate(() => {
  const btn = document.querySelector('#sqnMenuBtn')?.getBoundingClientRect()
  const out = []
  for (const t of document.querySelectorAll('body *')) {
    if (t.children.length > 2) continue
    const x = (t.textContent || '').replace(/\s+/g, ' ').trim()
    if (!/^(Blocked|Not |Nothing|.*changed while it was open)/.test(x) || x.length > 300) continue
    const c = getComputedStyle(t), r = t.getBoundingClientRect()
    if (c.display === 'none' || c.visibility === 'hidden' || parseFloat(c.opacity) < 0.05 || r.height < 2) continue
    out.push({ text: x, id: t.id, cls: String(t.className).slice(0, 30), box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], underBtn: btn ? Math.round(r.top - btn.bottom) : null })
  }
  return out
})

/* U19 - an ordinary squadron pick keeps the search and the Filter; 19b with Hunter's unsaved pick */
await H.run('U19', 'saber', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.tick(s, 'Pilots'); await H.tick(s, 'C'); await H.outside(s)
  await H.find(s, 'a')
  const u0 = await L.usersNow(s)
  saw.push(`set-up on 149: Pilots + CAT C, search "a": People ${J(u0.own.map(o => nm(o.name)))}; folds ${J(u0.folds.map(f => f.head.slice(0, 6) + ' ' + f.exp + ' ' + f.rows.map(r => nm(r.text)).join('/')))}`)
  await H.tap(s, H.ownRow(s, 'Harrier')); const e0 = await H.ed(s)
  saw.push(`opened Harrier (149's own, nothing changed): ${J(e0.map(e => ({ pid: e.pid, short: e.short })))}`)
  const fl = await pickW(s, '150'); await H.users(s)
  const u1 = await L.usersNow(s), f1 = await H.filterNow(s), e1 = await H.ed(s)
  pics.push(await H.picTop(s, 'U19-1-on-150-kept', 520)); pics.push(await H.picFolds(s, 'U19-1-on-150-folds'))
  saw.push(`1 picked 150: bar ${await L.barSq(s)}; flash ${J(fl)}; search "${u1.find}", filter "${f1.btn}", showing "${f1.showing}"; People ${J(u1.own.map(o => nm(o.name)))}; folds ${J(u1.folds.map(f => f.head.slice(0, 6) + ' ' + f.exp + ' ' + f.rows.map(r => nm(r.text)).join('/')))}; open rows ${J(e1.map(e => ({ pid: e.pid, where: e.where, short: e.short })))}`)
  if (u1.find !== 'a' || !/Filter · 2/.test(f1.btn) || e1.some(e => e.pid === e0[0]?.pid && e.where === 'people')) ok = false
  const twice = fl.filter(f => /150/.test(f.text)).some(f => f.iters === 2)
  saw.push(`   the number's flash: ${twice ? 'two iterations' : 'not read as twice (RECORD what was read)'}`)
  if (!twice) ok = false
  await H.find(s, ''); await H.openFilter(s); await P.locator('#accFilterClear').click(); await P.waitForTimeout(300); await H.outside(s)
  const u2 = await L.usersNow(s)
  const whole = await P.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row')].map(r => r.querySelectorAll('.od-c').length))
  pics.push(await H.picFolds(s, 'U19-2-150-cleared'))
  saw.push(`2 cleared: People ${J(u2.own.map(o => nm(o.name)))} dots/row ${J(whole)}; folds ${J(u2.folds.map(f => f.head + ' ' + f.exp))}`)
  if (u2.folds.some(f => f.exp !== 'false') || J(u2.folds.map(f => f.head.match(/ (\d{3}) /)[1])) !== J(['142', '149'])) ok = false
  // 19b - Hunter
  await L.as(s, 'hunter'); await L.pick(s, '149'); await H.users(s)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pickLine(s, '149', 'none')
  await L.hit(s, '#sqnMenuBtn', 500)
  const row150 = L.vis(s, '#sqnMenu .sqm-row').filter({ has: P.locator('.sqm-num', { hasText: /^150$/ }) }).first()
  await row150.click(); await P.waitForTimeout(500)
  const nb = await notesAt(s), bar = await L.barSq(s), eb = await H.ed(s)
  pics.push(await L.shot(s, 'U19b-1-blocked-note', { x: 0, y: 0, w: 900, h: 220 }))
  saw.push(`19b RECORD (changes at KR): bar ${bar}; notes ${J(nb)}; row ${J(eb.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked })))}`)
  await P.keyboard.press('Escape').catch(() => {}); await P.waitForTimeout(200)
  if (await L.vis(s, '#sqnMenu .sqm-row').count()) { await H.outside(s) }
  if ((await H.ed(s)).length) { await P.locator('#accEdCancel').click(); await P.waitForTimeout(300) }
  await L.pick(s, '150'); const nav = await navOf(s)
  let adm = 'no Admin tab'
  if (nav.includes('admin')) { await L.go(s, 'admin'); adm = (await P.locator('#page-admin').innerText()).replace(/\s+/g, ' ').slice(0, 200) }
  pics.push(await L.shot(s, 'U19b-2-hunter-on-150', { x: 0, y: 0, w: 1536, h: 300 }))
  saw.push(`19b without the pick: bar ${await L.barSq(s)}; tabs ${J(nav)}; RECORD Admin shows: ${adm}`)
  if (nav.includes('admin')) ok = false
  await L.pick(s, '149'); await H.users(s); const ub = await L.usersNow(s)
  saw.push(`19b back on 149: RECORD folds ${J(ub.folds.map(f => f.head + ' ' + f.exp))}`)
  return { ok, saw: saw.join(' || '), pics }
})

/* U20 - who sees the link, and his own row */
await H.run('U20', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  const geom = () => P.evaluate(() => {
    const g = id => { const e = document.querySelector(id); if (!e || e.getBoundingClientRect().height < 1) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }
    return { save: g('#accEdSave'), cancel: g('#accEdCancel'), link: g('#accEdEditOn'), linkColor: (e => e && getComputedStyle(e).color)(document.querySelector('#accEdEditOn')) }
  })
  const look = async (who, where, num, cs, tag) => {
    if (where === 'people') await H.tap(s, H.ownRow(s, cs)); else { if ((await L.usersNow(s)).folds.find(f => f.head.includes(` ${num} `))?.exp !== 'true') await H.pressFold(s, num); await H.tap(s, H.rowIn(s, num, cs)) }
    const e = await H.ed(s), g = await geom()
    if (tag) pics.push(await H.picEd(s, `U20-${tag}`))
    const r = { who, cs, where: e[0]?.where, short: e[0]?.short, link: e[0]?.editOn ?? null, geom: g }
    if (e.length) { await P.locator('#accEdCancel').click(); await P.waitForTimeout(300) }
    return r
  }
  const T = []
  await L.pick(s, '149'); await H.users(s)
  const h1 = await look('Hunter', 'fold', '142', 'Ranger', '1-hunter-ranger'); T.push(h1)
  if (h1.link !== 'Edit on 142 →' || !h1.short || !(h1.geom.link && h1.geom.cancel && h1.geom.link[0] > h1.geom.cancel[2] && Math.abs(h1.geom.link[1] - h1.geom.cancel[1]) < 12)) ok = false
  const h3 = await look('Hunter', 'fold', '150', 'Mako', '3-hunter-mako'); T.push(h3); if (h3.link) ok = false
  // 6. Hunter's own row, both places
  for (const where of ['people', 'fold']) {
    const before = (await H.ed(s)).length
    const rl = where === 'people' ? H.ownRow(s, 'Hunter') : H.rowIn(s, '142', 'Hunter')
    const hasTap = await rl.locator('.acc-tap').count(), tapDis = hasTap ? await rl.locator('.acc-tap').first().isDisabled() : null
    const rowHtml = (await rl.evaluate(e => e.outerHTML)).slice(0, 260)
    await rl.scrollIntoViewIfNeeded(); await rl.locator('.acc-name').first().click({ force: true, timeout: 5000 }).catch(e => saw.push('own row press: ' + String(e).slice(0, 80)))
    await P.waitForTimeout(500)
    saw.push(`own row (${where}): tap button ${hasTap} disabled ${tapDis}; markup ${rowHtml}`)
    const e = await H.ed(s); const t = await P.evaluate(() => document.activeElement?.outerHTML.slice(0, 120))
    pics.push(await H.picFolds(s, `U20-6-hunter-own-${where}`))
    T.push({ who: 'Hunter', cs: 'Hunter (own row)', where, opened: e.length > before, ed: e.map(x => ({ where: x.where, short: x.short, link: x.editOn })), RECORD_focus: t, notes: await H.note(s) })
    if (e.length) { ok = false; await P.locator('#accEdCancel').click(); await P.waitForTimeout(300) }
  }
  await L.as(s, 'saber'); await L.pick(s, '149'); await H.users(s)
  const s1 = await look('Saber', 'fold', '142', 'Ranger', '1-saber-ranger'); T.push(s1); if (s1.link !== 'Edit on 142 →') ok = false
  const s4 = await look('Saber', 'fold', '150', 'Mako', '4-saber-mako'); T.push(s4); if (s4.link !== 'Edit on 150 →') ok = false
  { const rl = H.rowIn(s, '142', 'Saber'); saw.push('Saber own row markup ' + (await rl.evaluate(e => e.outerHTML)).slice(0, 260)); await rl.locator('.acc-name').first().click({ force: true, timeout: 5000 }).catch(() => {}); await P.waitForTimeout(500) }
  const es = await H.ed(s)
  T.push({ who: 'Saber', cs: 'Saber (own row)', where: 'fold', opened: es.length > 0, ed: es.map(x => ({ short: x.short, link: x.editOn })), notes: await H.note(s) })
  pics.push(await H.picFolds(s, 'U20-6-saber-own'))
  if (es.length) { ok = false; await P.locator('#accEdCancel').click(); await P.waitForTimeout(300) }
  await L.as(s, 'kestrel'); await H.users(s)
  const k = await look('Kestrel', 'fold', '142', 'Ranger', '2-kestrel-ranger'); T.push(k); if (k.link) ok = false
  // Kestrel gives Mako Plan of 149, then Mako looks
  await H.pressFold(s, '150'); await H.tap(s, H.rowIn(s, '150', 'Mako')); await H.pickLine(s, '149', 'plan'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  await L.as(s, 'mako'); await L.pick(s, '149'); await H.users(s)
  const m = await look('Mako', 'fold', '142', 'Ranger', '2-mako-ranger'); T.push(m); if (m.link) ok = false
  saw.push('table ' + J(T))
  return { ok, saw: saw.join(' || '), pics }
})

/* U21 - pressing the link: the landing */
await H.run('U21', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.tick(s, 'Pilots'); await H.outside(s)
  await H.find(s, 'Ranger'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  pics.push(await H.picEd(s, 'U21-0-before-link'))
  await H.flashArm(s); await P.locator('#accEdEditOn').click(); await P.waitForTimeout(300)
  const rg0 = await H.ring(s); await P.waitForTimeout(900)
  const fl = await H.flashRead(s), bar = await L.barSq(s), e1 = await H.ed(s), rg = await H.ring(s), n1 = await H.note(s)
  const panel = await P.evaluate(() => document.querySelector('#page-admin .adm-cat.on, #page-admin [aria-current="page"]')?.textContent.trim().slice(0, 30) || (document.querySelector('#accFind') ? 'Users (search box shown)' : '?'))
  pics.push(await L.shot(s, 'U21-1-landed-whole', null))
  pics.push(await H.picEd(s, 'U21-1-landed-ring', 50))
  saw.push(`1 bar ${bar}, flash ${J(fl)}, panel ${panel}; open ${J(e1.map(e => ({ pid: e.pid, short: e.short, where: e.where, ids: e.ids, lines: e.lines.map(l => l.u + ':' + l.picked) })))}; ring at 300ms ${J(rg0)}; ring at 1.2s ${J(rg)}; note ${J(n1)}`)
  if (bar !== '142' || e1.length !== 1 || e1[0].short || !rg0.length || rg0[0].ringToName !== 8 || n1.length) ok = false
  if (!fl.some(f => /142/.test(f.text) && f.iters === 2)) { saw.push('(flash not read as twice)'); ok = false }
  const fs = await H.filterNow(s); saw.push(`   142's page on landing: search "${(await L.usersNow(s)).find}", filter "${fs.btn}"`)
  // 2. his View of 150: Hunter holds only View of 150, so the line is greyed for him - RECORD, and the walk changes
  //    the 149 line instead (Hunter holds Plan of 149)
  const l150 = e1[0]?.lines.find(l => l.u === '150'); const w150 = (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ')
  saw.push(`2 RECORD the 150 line for Hunter: ${J(l150)}; words "${w150.slice(0, 400)}"`)
  const ln = l150 && !l150.btns.includes('none(off)') ? '150' : '149'
  await H.pickLine(s, ln, 'none'); await P.locator('#accEdCancel').click(); await P.waitForTimeout(400)
  await H.tap(s, H.ownRow(s, 'Ranger')); const e2 = await H.ed(s)
  saw.push(`2 line ${ln} None, Cancel, opened again: ${J(e2[0]?.lines.map(l => l.u + ':' + l.picked))}`)
  if (e2[0]?.lines.find(l => l.u === ln)?.picked !== 'view') ok = false
  await H.pickLine(s, ln, 'none'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
  saw.push('reload: ' + await L.reload(s)); await L.pick(s, '142').catch(() => {}); await H.users(s, '142')
  await H.tap(s, H.ownRow(s, 'Ranger')); const e3 = await H.ed(s)
  saw.push(`3 line ${ln} None saved, reloaded: ${J(e3[0]?.lines.map(l => l.u + ':' + l.picked))}`)
  const other = ln === '150' ? '149' : '150'
  if (e3[0]?.lines.find(l => l.u === ln)?.picked !== 'none' || e3[0]?.lines.find(l => l.u === other)?.picked !== 'view') ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  saw.push('4 RECORD: the reload above cleared the page state, so the "back to 149" read is taken in the run below')
  return { ok, saw: saw.join(' || '), pics }
})
/* U21 step 4 alone: back to 149 straight after a landing, no reload */
await H.run('U21-4', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.tick(s, 'Pilots'); await H.outside(s); await H.find(s, 'Ranger'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  await P.locator('#accEdEditOn').click(); await P.waitForTimeout(1200)
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  await L.pick(s, '149'); await H.users(s)
  const u = await L.usersNow(s), f = await H.filterNow(s)
  pics.push(await H.picTop(s, 'U21-4-back-on-149', 420))
  saw.push(`RECORD back on 149: search "${u.find}", filter "${f.btn}", showing "${f.showing}", folds ${J(u.folds.map(x => x.head + ' ' + x.exp))}`)
  return { ok: null, saw: saw.join(' || '), pics }
})

/* U22 - the link clears a Filter that could hide where it lands; pressed from every place */
await H.run('U22', 'saber', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.tick(s, 'Plans 149'); await H.tick(s, 'IP'); await H.outside(s); await H.find(s, 'Hunter')
  const u0 = await L.usersNow(s)
  saw.push(`set-up: People ${J(u0.own.map(o => nm(o.name)))}, filter "${(await H.filterNow(s)).btn}"`)
  await H.tap(s, H.ownRow(s, 'Hunter')); const e0 = await H.ed(s)
  saw.push(`Hunter on 149's People: ${J(e0.map(e => ({ short: e.short, link: e.editOn })))}`)
  await P.locator('#accEdEditOn').click(); await P.waitForTimeout(400)
  const rg = await H.ring(s); await P.waitForTimeout(800)
  const u1 = await L.usersNow(s), f1 = await H.filterNow(s), e1 = await H.ed(s)
  pics.push(await H.picTop(s, 'U22-1-landed-142-top', 420)); pics.push(await H.picEd(s, 'U22-1-landed-hunter', 50))
  saw.push(`1 bar ${await L.barSq(s)}; search "${u1.find}", filter "${f1.btn}" lit ${f1.on}, People "${await H.peopleN(s)}" rows ${u1.own.length}; open ${J(e1.map(e => ({ pid: e.pid, short: e.short })))}; ring ${J(rg.map(r => ({ pid: r.pid, ringToName: r.ringToName, inView: r.inView })))}`)
  if (await L.barSq(s) !== '142' || u1.find !== '' || f1.on || f1.btn !== 'Filter' || e1.length !== 1 || e1[0].short || !rg.length || rg[0].pid !== 'prowler') ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  const u2 = await L.usersNow(s)
  saw.push(`2 Cancel: People rows ${u2.own.length} (${await H.peopleN(s)}), showing ${(await H.filterNow(s)).showing}`)
  if ((await H.filterNow(s)).showing) ok = false
  const land = async (from, num, cs, tag) => {
    await L.pick(s, from); await H.users(s)
    await H.tick(s, 'WSOs'); await H.outside(s)
    if ((await L.usersNow(s)).folds.find(f => f.head.includes(` ${num} `))?.exp !== 'true') await H.pressFold(s, num)
    const row = H.rowIn(s, num, cs)
    if (!(await row.count())) { await H.openFilter(s); await P.locator('#accFilterClear').click(); await H.outside(s); }
    await H.find(s, cs); await H.tap(s, H.rowIn(s, num, cs))
    const link = (await H.ed(s))[0]?.editOn
    await P.locator('#accEdEditOn').click(); await P.waitForTimeout(400); const r = await H.ring(s); await P.waitForTimeout(700)
    const u = await L.usersNow(s), f = await H.filterNow(s), e = await H.ed(s)
    pics.push(await H.picEd(s, `U22-3-${tag}`, 50))
    const res = { from, cs, link, bar: await L.barSq(s), search: u.find, filter: f.btn, lit: f.on, open: e.map(x => ({ pid: x.pid, short: x.short })), ring: r.map(x => x.pid) }
    saw.push('3 ' + J(res))
    if (res.bar !== num || res.search !== '' || res.lit || e.length !== 1 || e[0].short || !r.length) ok = false
    await P.locator('#accEdCancel').click().catch(() => {}); await P.waitForTimeout(300)
  }
  await land('150', '142', 'Hunter', 'from150-hunter')
  await land('142', '149', 'Osprey', 'from142-osprey')
  await land('142', '150', 'Mako', 'from142-mako')
  // 4. Undo
  const undoT = await P.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? { title: b.title, dis: b.disabled, aria: b.getAttribute('aria-label') } : null })
  await P.locator('#undoBtn').click().catch(() => {}); await P.waitForTimeout(600)
  const n4 = await H.note(s)
  pics.push(await L.shot(s, 'U22-4-undo', { x: 0, y: 0, w: 1536, h: 864 }))
  saw.push(`4 RECORD Undo on ${await L.barSq(s)}: button ${J(undoT)}; said ${J(n4)}`)
  return { ok, saw: saw.join(' || '), pics }
})

/* U23 - the link with an unsaved pick on the row (RECORD only) */
await H.run('U23', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pickLine(s, '149', 'none')
  await P.locator('#accEdEditOn').click(); await P.waitForTimeout(500)
  const nb = await notesAt(s), e1 = await H.ed(s), rg = await H.ring(s)
  pics.push(await L.shot(s, 'U23-1-refused', { x: 0, y: 0, w: 1536, h: 864 }))
  saw.push(`1 RECORD: bar ${await L.barSq(s)}; notes ${J(nb)}; row ${J(e1.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked, short: e.short })))}; ring ${J(rg)}`)
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e2 = await H.ed(s)
  saw.push(`2 Cancel, reopened: ${e2[0]?.lines[0]?.picked}`)
  return { ok: e2[0]?.lines[0]?.picked === 'view' ? null : false, saw: saw.join(' || '), pics }
})

/* U24 - the link while the Tracker holds an unsaved chart change */
await H.run('U24', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; const P = s.page
  await L.pick(s, '149'); await L.go(s, 'tracker'); await P.waitForTimeout(1500)
  const tb = await P.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height > 0 && b.getBoundingClientRect().top < 140).map(b => `${b.id}|${b.title}|${b.textContent.trim().slice(0, 20)}|${b.getAttribute('aria-label') || ''}`))
  await P.locator('#sylMenuBtn').click(); await P.waitForTimeout(500)
  const menu = await P.evaluate(() => [...document.querySelectorAll('button, [role="menuitem"], a')].filter(b => b.getBoundingClientRect().height > 0 && /layout|chart/i.test(b.textContent)).map(b => `${b.id}|${b.textContent.trim().slice(0, 40)}`))
  saw.push('syllabus menu: ' + J(menu))
  const item = P.locator('button, [role="menuitem"]').filter({ hasText: /chart layout/i }).filter({ visible: true }).first()
  if (!(await item.count())) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' || no "chart layout" item found', pics }
  await item.click(); await P.waitForTimeout(900)
  pics.push(await L.shot(s, 'U24-0-layout-mode', { x: 0, y: 0, w: 1536, h: 500 }))
  // drag one event box by 60px
  const node = P.locator('svg g[data-id], .node, [data-node], g.ev').filter({ visible: true }).first()
  const nb = await node.boundingBox().catch(() => null)
  saw.push('a box to drag: ' + J(nb))
  if (!nb) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' || no event box found to drag in Edit chart layout', pics }
  await P.mouse.move(nb.x + nb.width / 2, nb.y + nb.height / 2); await P.mouse.down(); await P.mouse.move(nb.x + nb.width / 2 + 30, nb.y + nb.height / 2 + 10, { steps: 5 }); await P.mouse.move(nb.x + nb.width / 2 + 80, nb.y + nb.height / 2 + 20, { steps: 5 }); await P.mouse.up(); await P.waitForTimeout(600)
  const bar0 = await P.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height > 0 && /save|cancel|done|discard/i.test(b.textContent)).map(b => `${b.id}|${b.textContent.trim().slice(0, 30)}`))
  pics.push(await L.shot(s, 'U24-0-dragged', { x: 0, y: 0, w: 1536, h: 500 }))
  saw.push('after the drag, save/cancel controls: ' + J(bar0))
  await L.go(s, 'admin'); await P.waitForTimeout(600)
  const q0 = await P.evaluate(() => [...document.querySelectorAll('[role="dialog"], .modal, .ask, dialog')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 200)))
  saw.push(`going to Admin: page ${await L.curPage(s)}, a question ${J(q0)}`)
  if (q0.length) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' || the Tracker asked on leaving its page, so Users with an unsaved chart change could not be reached this way', pics }
  await H.users(s); await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  await P.locator('#accEdEditOn').click(); await P.waitForTimeout(700)
  const q1 = await P.evaluate(() => [...document.querySelectorAll('[role="dialog"], .modal, dialog, [role="alertdialog"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => ({ t: e.innerText.replace(/\s+/g, ' ').slice(0, 300), btns: [...e.querySelectorAll('button')].map(b => b.textContent.trim()) })))
  pics.push(await L.shot(s, 'U24-1-question', null))
  saw.push(`1 link pressed: bar ${await L.barSq(s)}, question ${J(q1)}`)
  if (!q1.length) return { v: 'FAIL', saw: saw.join(' || ') + ' || no Tracker question before the pick', pics }
  const cancel = P.locator('[role="dialog"] button, dialog button, [role="alertdialog"] button').filter({ hasText: /cancel|stay|keep editing/i }).first()
  await cancel.click(); await P.waitForTimeout(500)
  const e2 = await H.ed(s), rg2 = await H.ring(s)
  saw.push(`2 Cancel: bar ${await L.barSq(s)}, row ${J(e2.map(e => ({ pid: e.pid, short: e.short })))}, ring ${rg2.length}`)
  let ok = (await L.barSq(s)) === '149' && e2.length === 1 && e2[0].short && !rg2.length
  await P.locator('#accEdEditOn').click(); await P.waitForTimeout(600)
  const disc = P.locator('[role="dialog"] button, dialog button, [role="alertdialog"] button').filter({ hasText: /discard|don.t save|leave/i }).first()
  const dtxt = await disc.innerText().catch(() => '?'); await disc.click().catch(() => {}); await P.waitForTimeout(1200)
  const e3 = await H.ed(s), rg3 = await H.ring(s)
  pics.push(await H.picEd(s, 'U24-3-discard-landed', 50))
  saw.push(`3 "${dtxt}": bar ${await L.barSq(s)}, row ${J(e3.map(e => ({ pid: e.pid, short: e.short })))}, ring ${J(rg3.map(r => r.pid))}`)
  if ((await L.barSq(s)) !== '142' || e3.length !== 1 || e3[0].short || !rg3.length) ok = false
  saw.push('4 the Save choice: not walked in a second set-up (left for the phone walker / tests)')
  return { ok, saw: saw.join(' || '), pics }
})
await L.closeAll()
