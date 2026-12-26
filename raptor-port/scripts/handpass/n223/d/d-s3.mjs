// d-s3 v1 - walker D: U12 (with U02 inside it, after Mako holds Plan), U13, U14, U15, U16, U17, U18 (ONLY=<ids>)
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-s3 v1')
const nm = t => (t.match(/^[A-Z][a-z]+/) || [''])[0]
const navOf = s => s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 0).map(a => a.dataset.page))
const foldRow = async (s, num, cs) => (await H.rowIn(s, num, cs).innerText().catch(() => '(none)')).replace(/\s+/g, ' ')

/* U12 + U02 */
await H.run('U12', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  await H.pressFold(s, '150'); await H.tap(s, H.rowIn(s, '150', 'Mako'))
  const e1 = await H.ed(s); pics.push(await H.picEd(s, 'U12-1-mako-opened'))
  const txt1 = await P.locator('#page-admin .acc-edit').first().innerText()
  saw.push(`1 ${J(e1.map(e => ({ where: e.where, short: e.short, lines: e.lines, ids: e.ids, editOn: e.editOn })))} text "${txt1.replace(/\s+/g, ' ')}"`)
  if (e1.length !== 1 || !e1[0].short || e1[0].lines.length !== 1 || e1[0].lines[0].u !== '149' || J(e1[0].lines[0].btns) !== J(['none', 'view', 'plan']) || J(e1[0].ids) !== J(['accEdSave', 'accEdCancel'])) ok = false
  const head0 = (await L.usersNow(s)).folds[1].head
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  const e2 = await H.ed(s), r2 = await foldRow(s, '150', 'Mako'), u2 = await L.usersNow(s)
  pics.push(await H.picFolds(s, 'U12-2-view-saved'))
  saw.push(`2 View saved: open rows ${e2.length}; RECORD summary "${r2}"; fold "${u2.folds[1].head}" exp ${u2.folds[1].exp}; note ${J(await H.note(s))}`)
  if (e2.length || u2.folds[1].exp !== 'true' || u2.folds[1].head !== head0) ok = false
  await H.tap(s, H.rowIn(s, '150', 'Mako')); await H.pickLine(s, '149', 'plan')
  const e3 = await H.ed(s); const t3 = (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ')
  pics.push(await H.picEd(s, 'U12-3-plan-picked'))
  saw.push(`3 Plan picked: ${e3[0]?.lines[0]?.picked}; words "${t3}"`)
  if (e3[0]?.lines[0]?.picked !== 'plan') ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(400)
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e4 = await H.ed(s)
  saw.push(`4 after Cancel: ${e4[0]?.lines[0]?.picked}`); if (e4[0]?.lines[0]?.picked !== 'view') ok = false
  await H.pickLine(s, '149', 'view'); const e5a = await H.ed(s)
  await P.locator('#accEdSave').click(); await P.waitForTimeout(800); const e5 = await H.ed(s), n5 = await H.note(s)
  saw.push(`5 same value again: picked ${e5a[0]?.lines[0]?.picked} unsaved ${e5a[0]?.unsaved}; Save -> open rows ${e5.length}, note ${J(n5)}, summary "${await foldRow(s, '150', 'Mako')}"`)
  await H.tap(s, H.rowIn(s, '150', 'Mako')); await H.pickLine(s, '149', 'plan'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
  const u6 = await L.usersNow(s), r6 = await foldRow(s, '150', 'Mako'), onPeople = u6.own.some(o => /^Mako/.test(o.name))
  pics.push(await H.picFolds(s, 'U12-6-plan-saved'))
  const f150 = u6.folds.find(f => / 150 /.test(f.head))
  saw.push(`6 Plan saved: summary "${r6}"; on People ${onPeople}; 150 "${f150.head}" rows ${f150.rows.length}; note ${J(await H.note(s))}`)
  if (!/plans 149/.test(r6) || !onPeople || f150.rows.length !== +f150.head.match(/· (\d+)/)[1]) ok = false
  // 7. Mako picks 149
  await L.as(s, 'mako'); const offers = await L.pickerOffers(s); await L.pick(s, '149')
  const nav7 = await navOf(s); let usersOk = false
  if (nav7.includes('admin')) { await H.users(s); usersOk = await P.locator('#accFind').isVisible() }
  saw.push(`7 Mako: picker ${J(offers)}, on ${await L.barSq(s)} tabs ${J(nav7)}, Admin -> Users reached ${usersOk}`)
  if (!usersOk) ok = false
  // ---- U02 inside: Mako (Plan of 149) on 149's page
  {
    const u = await L.usersNow(s); const h = u.folds.map(f => f.head)
    pics.push(await H.picFolds(s, 'U02-1-mako-149-foot'))
    await H.pressFold(s, '150'); await H.pressFold(s, '142'); const u2 = await L.usersNow(s)
    const grey = await P.evaluate(() => document.querySelectorAll('[data-testid="acc-folds"] .acc-sqn').length)
    pics.push(await H.picFolds(s, 'U02-2-both-open'))
    await H.pressFold(s, '150'); await H.pressFold(s, '142'); await H.pressFold(s, '150'); await H.pressFold(s, '142'); const u3 = await L.usersNow(s)
    const v = h[0]?.includes(' 150 ') && h[1]?.includes(' 142 ') && grey === 0 && J(u3.folds.map(f => f.head)) === J(u2.folds.map(f => f.head))
    const mine150 = u2.folds[0].rows.map(r => nm(r.text)), n142 = u2.folds[1].rows.length
    let saw2 = `Mako on 149: ${J(h)}; opened 150 ${J(mine150)} and 142 ${n142} rows, grey numbers ${grey}; again ${J(u3.folds.map(f => f.head + ' ' + f.rows.length))}`
    // Saber
    await L.as(s, 'saber'); await L.pick(s, '150'); await H.users(s); const a = (await L.usersNow(s)).folds.map(f => f.head)
    await L.pick(s, '142'); await H.users(s); const b = (await L.usersNow(s)).folds.map(f => f.head), own142 = (await L.usersNow(s)).own.length
    pics.push(await H.picFolds(s, 'U02-5-saber-142-foot'))
    saw2 += ` || Saber on 150: ${J(a)} || Saber on 142: ${J(b)} (People rows ${own142})`
    const v2 = v && a[0]?.includes(' 142 ') && a[1]?.includes(' 149 ') && b[0]?.includes(' 149 ') && b[1]?.includes(' 150 ')
    L.row('U02', v2 ? 'PASS' : 'FAIL', saw2 + (s.errs.length ? ' | ERRS ' + J(s.errs) : ''), ['U02-1-mako-149-foot.png', 'U02-2-both-open.png', 'U02-5-saber-142-foot.png'])
  }
  // 8. Kestrel ends Mako's Plan (to View)
  await L.as(s, 'kestrel'); await H.users(s)
  await H.tap(s, H.ownRow(s, 'Mako')); const e8a = await H.ed(s)
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
  const u8 = await L.usersNow(s); const onP8 = u8.own.some(o => /^Mako/.test(o.name))
  if ((await L.usersNow(s)).folds.find(f => / 150 /.test(f.head)).exp !== 'true') await H.pressFold(s, '150')
  const r8 = await foldRow(s, '150', 'Mako'); pics.push(await H.picFolds(s, 'U12-8-plan-to-view'))
  saw.push(`8 Kestrel opened Mako on People (${J(e8a.map(e => ({ where: e.where, short: e.short })))}), View saved: on People ${onP8}; under 150 "${r8}"`)
  if (onP8 || !/views 149/.test(r8)) ok = false
  await L.as(s, 'mako'); await L.pick(s, '149'); const nav9 = await navOf(s)
  pics.push(await L.shot(s, 'U12-9-mako-on-149', { x: 0, y: 0, w: 1536, h: 60 }))
  saw.push(`9 Mako on ${await L.barSq(s)}: tabs ${J(nav9)}`)
  if (J(nav9.filter(x => x !== 'insights')) !== J(['viewsched', 'help'])) { if (nav9.includes('admin')) ok = false; saw.push('(tabs other than View-only Sched and Help)') }
  return { ok, saw: saw.join(' || '), pics }
})

/* U13 - a Plan holder may give View, never Plan; and the sign-in box he may not change */
await H.run('U13', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.pressFold(s, '150'); await H.tap(s, H.rowIn(s, '150', 'Mako'))
  const e1 = await H.ed(s); const t1 = (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ')
  const why = await P.evaluate(() => { const b = document.querySelector('[data-testid="acc-sq"] button[data-line="plan"]'); return b ? { title: b.title, aria: b.getAttribute('aria-disabled'), dis: b.disabled, desc: b.getAttribute('aria-describedby') && document.getElementById(b.getAttribute('aria-describedby'))?.textContent } : null })
  pics.push(await H.picEd(s, 'U13-1-mako-plan-greyed'))
  saw.push(`1 Mako's row: ${J(e1.map(e => ({ lines: e.lines, ids: e.ids })))}; words "${t1}"; Plan button ${J(why)}`)
  if (e1[0]?.lines.length !== 1 || !/plan\(off\)/.test(J(e1[0].lines[0].btns))) ok = false
  await P.locator('[data-testid="acc-sq"] button[data-line="plan"]').first().click({ force: true }).catch(e => saw.push('press refused by browser: ' + String(e).slice(0, 60)))
  await P.waitForTimeout(300); const e2 = await H.ed(s)
  saw.push(`2 pressed Plan: picked ${e2[0]?.lines[0]?.picked}`); if (e2[0]?.lines[0]?.picked === 'plan') ok = false
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e3 = await H.ed(s)
  saw.push(`3 reopened: ${e3[0]?.lines[0]?.picked}`); if (e3[0]?.lines[0]?.picked !== 'view') ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  const e4 = await H.ed(s), t4 = (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ')
  pics.push(await H.picEd(s, 'U13-4-ranger-plan-admins-only'))
  saw.push(`4 Ranger: ${J(e4.map(e => e.lines))}; words "${t4}"`)
  if (!/plan\(off\)/.test(J(e4[0]?.lines[0]?.btns)) || !/Plan is for admins only\./.test(t4)) ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  await H.tap(s, H.ownRow(s, 'Kestrel')); const e5 = await H.ed(s)
  const nameBox = await P.evaluate(() => { const i = document.querySelector('#accEdName'); return i ? { val: i.value, dis: i.disabled, ro: i.readOnly } : null })
  const t5 = (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ')
  pics.push(await H.picEd(s, 'U13-5-kestrel-signin-greyed'))
  saw.push(`5 Kestrel's whole row: ${J(e5.map(e => ({ short: e.short, ids: e.ids })))}; sign-in box ${J(nameBox)}; words "${t5}"`)
  if (!nameBox || !(nameBox.dis || nameBox.ro) || !t5.includes('Only 149’s own admins or a master admin can change a 149 admin’s sign-in.') && !t5.includes("Only 149's own admins or a master admin can change a 149 admin's sign-in.")) ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  const r6 = (await H.ownRow(s, 'Kestrel').innerText()).replace(/\s+/g, ' ')
  saw.push(`6 Cancel: Kestrel's row "${r6}"`); if (!/ad9/.test(r6)) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U14 - one Plan holder in two places, one open row */
await H.run('U14', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s); await H.pressFold(s, '142')
  await H.tap(s, H.ownRow(s, 'Hunter')); await H.pickLine(s, '149', 'view')
  const e1 = await H.ed(s); pics.push(await H.picEd(s, 'U14-1-people-view-unsaved'))
  await H.tap(s, H.rowIn(s, '142', 'Hunter')); const e2 = await H.ed(s), n2 = await H.note(s)
  pics.push(await H.picEd(s, 'U14-2-fold-row-open'))
  saw.push(`1 People: ${J(e1.map(e => ({ where: e.where, picked: e.lines[0]?.picked, unsaved: e.unsaved })))} || 2 fold row pressed: ${J(e2.map(e => ({ where: e.where, picked: e.lines[0]?.picked, unsaved: e.unsaved })))} note ${J(n2)}`)
  if (e2.length !== 1 || !/fold/.test(e2[0].where) || e2[0].lines[0].picked !== 'plan' || n2.length) ok = false
  await H.pickLine(s, '149', 'none'); await H.tap(s, H.ownRow(s, 'Hunter')); const e3 = await H.ed(s)
  saw.push(`3 People pressed: ${J(e3.map(e => ({ where: e.where, picked: e.lines[0]?.picked })))}`)
  if (e3.length !== 1 || e3[0].where !== 'people' || e3[0].lines[0].picked !== 'plan') ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(400)
  const a = (await H.ownRow(s, 'Hunter').innerText()).replace(/\s+/g, ' '), b = await foldRow(s, '142', 'Hunter')
  saw.push(`4 Cancel: open ${(await H.ed(s)).length}; People "${a}" fold "${b}"`)
  await H.tap(s, H.rowIn(s, '142', 'Hunter')); await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
  const a5 = (await H.ownRow(s, 'Hunter').innerText().catch(() => '(not on People)')).replace(/\s+/g, ' '), b5 = await foldRow(s, '142', 'Hunter')
  pics.push(await H.picFolds(s, 'U14-5-view-saved'))
  saw.push(`5 View saved from the fold: People "${a5}" fold "${b5}"`)
  if (!/views 149/.test(b5)) ok = false
  if (a5 !== '(not on People)' && a5.replace(/142/, '') !== b5) { saw.push('(the two rows read differently)'); ok = false }
  await H.tap(s, H.rowIn(s, '142', 'Hunter')); await H.pickLine(s, '149', 'plan'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  saw.push(`6 Plan given back: fold "${await foldRow(s, '142', 'Hunter')}"`)
  return { ok, saw: saw.join(' || '), pics }
})

/* U15 - a row open, another man's row pressed, across folds */
await H.run('U15', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s); await H.pressFold(s, '142'); await H.pressFold(s, '150')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pickLine(s, '149', 'none')
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e2 = await H.ed(s), n2 = await H.note(s)
  pics.push(await H.picEd(s, 'U15-2-mako-open'))
  saw.push(`2 Mako pressed: ${J(e2.map(e => ({ pid: e.pid, where: e.where, picked: e.lines[0]?.picked })))} note ${J(n2)}`)
  if (e2.length !== 1 || !/fold/.test(e2[0].where) || n2.length) ok = false
  await H.tap(s, H.ownRow(s, 'Osprey')); const e3 = await H.ed(s)
  pics.push(await H.picEd(s, 'U15-3-osprey-whole'))
  saw.push(`3 Osprey: ${J(e3.map(e => ({ where: e.where, short: e.short, ids: e.ids })))}`)
  if (e3.length !== 1 || e3[0].short || !e3[0].ids.some(i => /accEdName/.test(i)) || !e3[0].ids.some(i => /accEdRole/.test(i)) || !e3[0].ids.some(i => /accEdArchive/.test(i))) ok = false
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e4 = await H.ed(s)
  saw.push(`4 Ranger again: ${e4[0]?.lines[0]?.picked}`); if (e4[0]?.lines[0]?.picked !== 'view') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U16 - a man with no sign-in, in a fold */
await H.run('U16', 'saber', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s, '142')
  await L.hit(s, '#accAddOpen', 600)
  await L.vis(s, '#accAddCs').first().click(); await P.keyboard.type('Bandit')
  await P.fill('#accAddIni', 'BD'); await P.selectOption('#accAddSeat', 'FCP'); await P.waitForTimeout(200)
  await P.selectOption('#accAddCat', 'C').catch(() => {})
  await L.hit(s, '#accAdd', 1200)
  saw.push(`set-up Bandit added (no sign-in): on 142's People ${await H.ownRow(s, 'Bandit').count()}, note ${J(await H.note(s))}`)
  await L.as(s, 'kestrel'); await H.users(s); await H.pressFold(s, '142')
  const r1 = await foldRow(s, '142', 'Bandit')
  await H.tap(s, H.rowIn(s, '142', 'Bandit')); const e1 = await H.ed(s)
  pics.push(await H.picEd(s, 'U16-1-kestrel-bandit'))
  saw.push(`1 Kestrel: row "${r1}"; opened ${J(e1.map(e => ({ short: e.short, ids: e.ids, notes: e.notes, editOn: e.editOn })))}`)
  if (e1.length !== 1 || !e1[0].short || J(e1[0].ids) !== J(['accEdCancel']) || !e1[0].notes.some(n => /No sign-in/.test(n))) ok = false
  await L.as(s, 'hunter'); await L.pick(s, '149'); await H.users(s); await H.pressFold(s, '142')
  await H.tap(s, H.rowIn(s, '142', 'Bandit')); const e2 = await H.ed(s)
  pics.push(await H.picEd(s, 'U16-2-hunter-bandit'))
  saw.push(`2 Hunter: ${J(e2.map(e => ({ short: e.short, ids: e.ids, notes: e.notes, editOn: e.editOn })))}`)
  if (e2.length !== 1 || e2[0].editOn !== 'Edit on 142 →' || !e2[0].notes.some(n => /No sign-in/.test(n))) ok = false
  await P.locator('#accEdEditOn').click(); await P.waitForTimeout(1300)
  const e3 = await H.ed(s), rg = await H.ring(s)
  pics.push(await H.picEd(s, 'U16-3-landed-bandit', 60))
  saw.push(`3 landed on ${await L.barSq(s)}: ${J(e3.map(e => ({ pid: e.pid, short: e.short, where: e.where, ids: e.ids })))}; ring ${J(rg)}`)
  if (await L.barSq(s) !== '142' || e3.length !== 1 || e3[0].short || !e3[0].ids.some(i => /accGive|accEdName/.test(i))) ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(400)
  const r4 = (await H.ownRow(s, 'Bandit').innerText()).replace(/\s+/g, ' ')
  saw.push(`4 Cancel: "${r4}"`); if (!/no sign-in/.test(r4)) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U17 - folding the heading over a changed row works as Cancel */
await H.run('U17', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pickLine(s, '149', 'none')
  await H.pressFold(s, '150'); const e1 = await H.ed(s), u1 = await L.usersNow(s)
  pics.push(await H.picFolds(s, 'U17-1-150-pressed-row-kept'))
  saw.push(`1 ▸150 pressed: 150 ${u1.folds[1].exp}; row ${J(e1.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked, unsaved: e.unsaved })))}`)
  if (e1.length !== 1 || e1[0].lines[0].picked !== 'none' || u1.folds[1].exp !== 'true') ok = false
  await H.pressFold(s, '142'); const e2 = await H.ed(s), u2 = await L.usersNow(s), n2 = await H.note(s)
  pics.push(await H.picFolds(s, 'U17-2-142-folded'))
  saw.push(`2 ▾142 pressed: 142 ${u2.folds[0].exp}; open rows ${e2.length}; note ${J(n2)}`)
  if (e2.length || u2.folds[0].exp !== 'false' || n2.length) ok = false
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e3 = await H.ed(s)
  saw.push(`3 reopened: ${e3[0]?.lines[0]?.picked}`); if (e3[0]?.lines[0]?.picked !== 'view') ok = false
  await L.pick(s, '150'); const n4 = await H.note(s)
  saw.push(`4 picked 150 with the row open, unchanged: bar ${await L.barSq(s)}, note ${J(n4)}`)
  if (await L.barSq(s) !== '150' || n4.some(x => /Blocked/.test(x))) ok = false
  await L.pick(s, '149'); await H.users(s)
  if ((await L.usersNow(s)).folds[0].exp !== 'true') await H.pressFold(s, '142')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pressFold(s, '142'); const e5 = await H.ed(s), u5 = await L.usersNow(s)
  saw.push(`5 unchanged row, ▾142 pressed: 142 ${u5.folds[0].exp}; open rows ${e5.length}; note ${J(await H.note(s))}`)
  if (e5.length || u5.folds[0].exp !== 'false') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U18 - other controls with a fold's row open and changed (149 given an Archived fold first: Kestrel archives Merlin) */
await H.run('U18', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  await H.tap(s, H.ownRow(s, 'Merlin')); await P.locator('#accEdArchive').click(); await P.waitForTimeout(900)
  const ask = await P.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().height > 0 && /Archive/.test(b.textContent)).map(b => b.id + ':' + b.textContent.trim()))
  if (await P.locator('#accArchToggle').count() === 0 && ask.length) { await P.locator('#page-admin button').filter({ hasText: /^Archive/ }).last().click(); await P.waitForTimeout(900) }
  saw.push(`set-up: Merlin archived by Kestrel -> Archived fold ${await P.locator('#accArchToggle').innerText().catch(() => 'none')}`)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pickLine(s, '149', 'none')
  await P.locator('#accArchToggle').click(); await P.waitForTimeout(400); const a1 = await P.locator('#accArchToggle').innerText()
  await P.locator('#accArchToggle').click(); await P.waitForTimeout(400)
  await H.openFilter(s); await H.closeFilterBtn(s)
  const e1 = await H.ed(s)
  pics.push(await H.picFolds(s, 'U18-1-row-untouched'))
  saw.push(`1 Archived opened ("${a1}") and closed, Filter opened and closed: row ${J(e1.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked, unsaved: e.unsaved })))}`)
  if (e1.length !== 1 || e1[0].lines[0].picked !== 'none') ok = false
  await L.hit(s, '#accAddOpen', 600); const e2 = await H.ed(s), n2 = await H.note(s)
  pics.push(await H.picTop(s, 'U18-2-add-open', 420))
  saw.push(`2 RECORD + Add a person: form ${await P.locator('#accAddBlock').isVisible()}; open rows ${J(e2.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked })))}; note ${J(n2)}`)
  await L.hit(s, '#accAddCancel', 400)
  if ((await L.usersNow(s)).folds[0].exp !== 'true') await H.pressFold(s, '142')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); saw.push(`   Ranger after: ${(await H.ed(s))[0]?.lines[0]?.picked}`)
  return { ok, saw: saw.join(' || '), pics }
})
await L.closeAll()
