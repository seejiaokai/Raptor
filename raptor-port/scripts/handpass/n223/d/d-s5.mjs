// d-s5 v1 - walker D: U27, U28, U29, U34, U06z (ONLY=<ids>)
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-s5 v1')
const nm = t => (t.match(/^[A-Z][a-z]+/) || [''])[0]
const navOf = s => s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 0).map(a => a.dataset.page))
/* the browser's own find (window.find, the engine behind Ctrl+F): hits counted from the top of the page */
const findHits = (s, q) => s.page.evaluate(q => { window.getSelection().removeAllRanges(); let n = 0; while (window.find(q, false, false, false, false, false, false) && n < 50) n++; window.getSelection().removeAllRanges(); return n }, q)
async function archiveRow(s, rowL) {
  await H.tap(s, rowL); await s.page.locator('#accEdArchive').click(); await s.page.waitForTimeout(800)
  // a confirm, where the app asks one
  const c = s.page.locator('#page-admin button').filter({ hasText: /^(Archive|Yes, archive|Confirm)/ }).filter({ visible: true })
  if (await s.page.locator('#accEdArchive').count() && await c.count()) { await c.last().click(); await s.page.waitForTimeout(800) }
  return H.note(s)
}

/* U27 - the security sweep */
await H.run('U27', 'mako', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  // 6 first: Mako before he has Plan of 149
  const o6 = await L.pickerOffers(s)
  saw.push(`6 Mako with nothing of 149: picker ${J(o6)}`); if (o6.includes('149')) ok = false
  await L.as(s, 'kestrel'); await H.users(s)
  await H.tap(s, H.ownRow(s, 'Merlin')); await P.locator('#accEdArchive').click(); await P.waitForTimeout(900)
  await H.pressFold(s, '142'); await H.pressFold(s, '150')
  if (await P.locator('#accArchToggle').count()) { await P.locator('#accArchToggle').click(); await P.waitForTimeout(300) }
  const foldTxt = await P.evaluate(() => {
    const box = document.querySelector('[data-testid="acc-folds"]')
    return { rows: [...box.querySelectorAll('.acc-row')].map(r => r.innerText.replace(/\s+/g, ' ')), html: box.innerHTML.length, has: { acct: box.querySelectorAll('[data-acct]').length, dots: box.querySelectorAll('.od-c, [data-testid^="dot-"]').length, po: box.querySelectorAll('.od-po').length, held: box.querySelectorAll('.acc-held').length, ub: box.querySelectorAll('.ub').length, mail: /@/.test(box.textContent), signins: (box.textContent.match(/\b(ad2|ad9|us9|mako|outlaw|hex)\b/g) || []) } }
  })
  const odd = foldTxt.rows.filter(r => !/^[A-Z][a-z]+ (Pilot|WSO|Personnel)( · CAT [A-Z]+)?( · (admin|master admin, full access))?( · also (views|plans) 149)?$/.test(r))
  saw.push(`1 ${foldTxt.rows.length} rows under 142 and 150; rows not of the shape callsign / seat / CAT / role / 149 access: ${J(odd)}; ${J(foldTxt.has)}`)
  if (odd.length || Object.values(foldTxt.has).some(v => (Array.isArray(v) ? v.length : v))) ok = false
  // every row opened in turn would be 60; open a sample: Ranger, Hunter, Saber, Bandit-less, Mako
  for (const [n, cs] of [['142', 'Ranger'], ['142', 'Hunter'], ['142', 'Saber'], ['142', 'Ace'], ['150', 'Mako']]) {
    await H.tap(s, H.rowIn(s, n, cs)); const e = await H.ed(s)
    const t = e.length ? (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ') : '(did not open)'
    saw.push(`   ${cs} opened: ${t} ${J(e.map(x => x.ids))}`)
    if (e.some(x => x.ids.some(i => /Name|Role|OnOff|Archive|Del|Restore|EditOn/.test(i)))) ok = false
    if (e.length) { await P.locator('#accEdCancel').click(); await P.waitForTimeout(250) }
  }
  pics.push(await H.picFolds(s, 'U27-1-all-open'))
  await H.find(s, 'a'); pics.push(await H.picFolds(s, 'U27-1-searched-a'))
  const hits = { ad2: await findHits(s, 'ad2'), us9_in_folds: null, mako_lower: await findHits(s, 'mako@'), outlaw: await findHits(s, 'outlaw') }
  await H.find(s, '')
  const hitsAll = { ad2: await findHits(s, 'ad2'), outlaw: await findHits(s, 'outlaw'), hex: await findHits(s, 'hex') }
  saw.push(`2 the browser's find, every fold open: with "a" searched ${J(hits)}; cleared ${J(hitsAll)}`)
  if (hitsAll.ad2 || hitsAll.outlaw || hitsAll.hex || hits.ad2) ok = false
  const o3 = await L.pickerOffers(s); saw.push(`3 Kestrel's picker ${J(o3)}`); if (o3.some(x => /142|150/.test(x))) ok = false
  await L.as(s, 'ranger')
  const r = []
  for (const n of ['142', '149', '150']) { if (await L.barSq(s) !== n) await L.pick(s, n); r.push(n + ':' + J(await navOf(s))) }
  await L.as(s, 'osprey'); r.push('Osprey ' + (await L.barSq(s)) + ':' + J(await navOf(s)))
  saw.push(`4 ${J(r)}`); if (r.some(x => /admin/.test(x))) ok = false
  await L.as(s, 'hunter'); await L.pick(s, '150'); const n5 = await navOf(s)
  saw.push(`5 Hunter on 150: ${J(n5)}`); if (n5.includes('admin')) ok = false
  pics.push(await L.shot(s, 'U27-5-hunter-150', { x: 0, y: 0, w: 1536, h: 60 }))
  return { ok, saw: saw.join(' || '), pics }
})

/* U28 - archived men belong only to their own squadron's page */
await H.run('U28', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s); const n0 = await archiveRow(s, H.ownRow(s, 'Osprey'))
  saw.push(`set-up: Kestrel archived Osprey: note ${J(n0)}; Archived ${await P.locator('#accArchToggle').innerText().catch(() => 'none')}`)
  await L.as(s, 'saber'); await H.users(s, '142'); const n1 = await archiveRow(s, H.ownRow(s, 'Ace'))
  saw.push(`set-up: Saber archived Ace (142): note ${J(n1)}`)
  await P.locator('#accArchToggle').click(); await P.waitForTimeout(400)
  const arch = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row')].map(r => r.querySelector('.acc-name')?.textContent.trim()))
  pics.push(await L.shotEl(s, 'U28-1-142-archived', '#accArchived', 8))
  saw.push(`1 142's Archived: ${J(arch)}`); if (!arch.some(a => /^Ace/.test(a)) || arch.some(a => /^Osprey/.test(a))) ok = false
  await H.pressFold(s, '149')
  const f149 = (await L.usersNow(s)).folds.find(f => / 149 /.test(f.head))
  for (const q of ['Osprey', 'us9']) {
    await H.find(s, q); const u = await L.usersNow(s)
    const any = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row')].filter(r => r.getBoundingClientRect().height > 0 && /Osprey/.test(r.textContent)).length)
    const restore = await P.locator('#accArRestore, #accArDel, #accArCs').count()
    saw.push(`2 search "${q}": Osprey rows ${any}; restore/delete/callsign boxes ${restore}; folds ${J(u.folds.map(f => f.head + ' ' + f.rows.length))}`)
    if (any || restore) ok = false
  }
  pics.push(await H.picFolds(s, 'U28-2-search-us9'))
  saw.push(`   ▾149 heading with the fold open: "${f149?.head}" rows ${f149?.rows.length}`)
  await H.find(s, '')
  await L.pick(s, '149'); await H.users(s)
  await P.locator('#accArchToggle').click(); await P.waitForTimeout(400)
  const a3 = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row')].map(r => r.querySelector('.acc-name')?.textContent.trim()))
  saw.push(`3 149's Archived: ${J(a3)}`); if (!a3.some(a => /^Osprey/.test(a))) ok = false
  await H.tap(s, P.locator('#accArchList .acc-row').filter({ hasText: 'Osprey' }).first())
  const ids = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button, #page-admin .acc-edit input')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.id))
  pics.push(await H.picEd(s, 'U28-4-osprey-archived-row'))
  saw.push(`4 Osprey's archived row: ${J(ids)}`); if (!['accArCs', 'accArRestore', 'accArDel'].every(i => ids.includes(i))) ok = false
  await P.locator('#accArCancel').click(); await P.waitForTimeout(300); await P.locator('#accArchToggle').click(); await P.waitForTimeout(300)
  saw.push(`5 closed: Archived "${await P.locator('#accArchToggle').innerText()}"`)
  await L.as(s, 'kestrel'); await H.users(s); await H.pressFold(s, '142')
  const u6 = await L.usersNow(s), has = u6.folds[0].rows.some(r => /^Ace/.test(r.text))
  saw.push(`6 Kestrel ▾142: "${u6.folds[0].head}" rows ${u6.folds[0].rows.length}, Ace listed ${has} (U01 read 61)`)
  if (has || !/· 60 people/.test(u6.folds[0].head) || u6.folds[0].rows.length !== 60) ok = false
  await H.find(s, 'Ace'); const u7 = await L.usersNow(s); const rest = await P.locator('#accArRestore').count()
  pics.push(await H.picFolds(s, 'U28-7-kestrel-search-ace'))
  saw.push(`7 "Ace": People ${J(u7.own.map(o => o.name))}; folds ${J(u7.folds.map(f => f.head + ' ' + f.rows.map(r => nm(r.text)).join('/')))}; Restore ${rest}`)
  if (u7.folds.some(f => f.rows.some(r => /^Ace/.test(r.text))) || rest) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U29 - the counts leave out men who do not belong */
await H.run('U29', 'saber', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s, '142')
  // Bandit, no sign-in
  await L.hit(s, '#accAddOpen', 600); await L.vis(s, '#accAddCs').first().click(); await P.keyboard.type('Bandit')
  await P.fill('#accAddIni', 'BD'); await P.selectOption('#accAddSeat', 'FCP'); await P.waitForTimeout(200); await P.selectOption('#accAddCat', 'C').catch(() => {})
  await L.hit(s, '#accAdd', 1200)
  // Ace archived
  await H.tap(s, H.ownRow(s, 'Ace')); await P.locator('#accEdArchive').click(); await P.waitForTimeout(900)
  // Anvil deleted (the delete arms, then a second press)
  await H.tap(s, H.ownRow(s, 'Anvil')); await P.locator('#accEdDel').click(); await P.waitForTimeout(400)
  const armed = await P.locator('#accEdDelNote').innerText().catch(() => '')
  await P.locator('#accEdDel').click(); await P.waitForTimeout(900)
  const anvil = await H.ownRow(s, 'Anvil').count()
  saw.push(`set-up: Bandit added; Ace archived; Anvil delete armed ("${armed.replace(/\s+/g, ' ')}") and pressed again -> on People ${anvil}`)
  // a man waiting for access: the sign-in page's request
  await L.signOut(s)
  const req = await P.evaluate(() => [...document.querySelectorAll('button, a')].filter(b => b.getBoundingClientRect().height > 0).map(b => b.textContent.trim()).filter(Boolean))
  await P.fill('#luser', 'newman'); await P.fill('#lpass', 'x'); await P.click('#loginForm button[type=submit]'); await P.waitForTimeout(1500)
  const after = (await P.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300)
  const reqBtn = P.locator('button').filter({ hasText: /request|ask for access|142/i }).filter({ visible: true })
  let waiting = 'could not make one'
  if (await reqBtn.count()) {
    const opts = await P.evaluate(() => [...document.querySelectorAll('select option')].map(o => o.textContent.trim()))
    const sel = P.locator('select').filter({ visible: true }).first(); if (await sel.count()) await sel.selectOption({ label: opts.find(o => /142/.test(o)) || opts[1] }).catch(() => {})
    const cs = P.locator('input').filter({ visible: true }); if (await cs.count()) { for (let i = 0; i < await cs.count(); i++) { const v = await cs.nth(i).inputValue().catch(() => 'x'); if (!v) await cs.nth(i).fill('Newman') } }
    await reqBtn.last().click(); await P.waitForTimeout(1200); waiting = (await P.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200)
  }
  saw.push(`set-up waiting man: sign-in page buttons ${J(req)}; "newman" -> "${after}"; request: ${waiting}`)
  if (await P.locator('#logout').filter({ visible: true }).count()) await L.signOut(s)
  if (!(await P.locator('#luser').count())) { await P.goto(L.URL_); await P.waitForSelector('#luser') }
  s.who = null; await L.signIn(s, 'saber'); await H.users(s, '142')
  const waitTxt = (await P.locator('#page-admin').innerText()).match(/WAITING FOR ACCESS[\s\S]{0,200}?PEOPLE/i)?.[0]?.replace(/\s+/g, ' ')
  saw.push(`142's Waiting for access: ${waitTxt}`)
  await L.pick(s, '149'); await H.users(s); await H.pressFold(s, '142')
  const u1 = await L.usersNow(s), names = u1.folds[0].rows.map(r => nm(r.text))
  pics.push(await H.picFolds(s, 'U29-1-149-142-open'))
  saw.push(`1 "${u1.folds[0].head}" rows ${names.length}; Ace ${names.includes('Ace')} Anvil ${names.includes('Anvil')} Bandit ${names.includes('Bandit')} Newman ${names.includes('Newman')} Ranger ${names.includes('Ranger')}`)
  if (names.includes('Ace') || names.includes('Anvil') || names.includes('Newman') || !names.includes('Bandit') || !names.includes('Ranger') || names.length !== +u1.folds[0].head.match(/· (\d+)/)[1]) ok = false
  await H.find(s, 'B'); const u2 = await L.usersNow(s); await H.tick(s, 'WSOs'); const u2b = await L.usersNow(s); await H.outside(s)
  saw.push(`2 search "B": "${u2.folds[0].head}" rows ${u2.folds[0].rows.length}; + WSOs: "${u2b.folds[0].head}" rows ${u2b.folds[0].rows.length}`)
  if (u2.folds[0].head.replace('▾', '') !== u1.folds[0].head.replace('▾', '') || u2b.folds[0].head.replace('▾', '') !== u1.folds[0].head.replace('▾', '')) ok = false
  await H.find(s, ''); await H.openFilter(s); await P.locator('#accFilterClear').click(); await H.outside(s)
  const u3 = await L.usersNow(s); saw.push(`3 cleared: rows ${u3.folds[0].rows.length}`); if (u3.folds[0].rows.length !== names.length) ok = false
  // 4. a squadron with nobody live: "+ New squadron" 151, first admin Hunter, nobody's home there
  await L.adminCat(s, 'Squadrons'); await L.hit(s, '#sqNew', 500); await P.fill('#sqNewNum', '151'); await P.selectOption('#sqNewAdmin', { label: 'Hunter · 142' }); await L.hit(s, '#sqNewSave', 1200)
  const sq = (await P.locator('#sqList').first().innerText()).replace(/\s+/g, ' ')
  const heads = {}
  for (const n of ['142', '149', '150', '151']) { await L.pick(s, n); await H.users(s); heads[n] = (await L.usersNow(s)).folds.map(f => f.head) }
  saw.push(`4 151 made with nobody live (${sq}); headings on each page ${J(heads)}`)
  if (Object.values(heads).some(h => h.some(x => / 151 /.test(x)))) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U34 - the folds he set are kept (149 given an Archived fold by Kestrel first, to compare) */
await H.run('U34', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; const P = s.page; let ok = true
  await H.users(s); await H.tap(s, H.ownRow(s, 'Merlin')); await P.locator('#accEdArchive').click(); await P.waitForTimeout(900)
  await L.as(s, 'hunter'); await L.pick(s, '149'); await H.users(s)
  await H.pressFold(s, '150'); await P.locator('#accArchToggle').click(); await P.waitForTimeout(300)
  const st = async () => { const u = await L.usersNow(s); const a = await P.locator('#accArchToggle').getAttribute('aria-expanded').catch(() => null); const drawn = await P.evaluate(() => document.querySelector('[data-testid="acc-folds"]')?.getBoundingClientRect().height > 0); return `folds ${u.folds.map(f => f.head.slice(0, 5) + ':' + f.exp).join(',')} archived:${a} drawn:${drawn}` }
  const rows = []
  rows.push('set: ' + await st())
  await L.adminCat(s, 'Squadrons'); await L.adminCat(s, 'Users'); rows.push('1 Squadrons and back: ' + await st())
  await L.pick(s, '142'); await L.pick(s, '149'); await H.users(s); rows.push('2 142 then 149: ' + await st())
  await L.reload(s); await L.pick(s, '149').catch(() => {}); await H.users(s); rows.push('3 reload: ' + await st())
  await H.pressFold(s, '150').catch(() => {}); await P.locator('#accArchToggle').click().catch(() => {}); await P.waitForTimeout(300); rows.push('   set again: ' + await st())
  await L.go(s, 'viewsched'); await L.pick(s, '142'); await L.sleep(2500); await L.pick(s, '149'); await L.go(s, 'admin'); await L.adminCat(s, 'Users'); rows.push('4 left Users, changed squadron, 2.5 s, back through Admin: ' + await st())
  pics.push(await H.picFolds(s, 'U34-4-after-round-trip'))
  for (const r of rows) saw.push(r)
  // the folds against the Archived fold, at each step
  for (const r of rows) { const m = r.match(/folds ▸ 142:false,(.) 150:(\w+) archived:(\w+)/); if (m && ((m[2] === 'true') !== (m[3] === 'true'))) { ok = false; saw.push('(differs from the Archived fold: ' + r + ')') } }
  saw.push('the bell-landing return: walked in U30 (its landing opens a fold of its own)')
  return { ok: ok ? null : false, saw: saw.join(' || '), pics }
})

/* U06z - a new sign-in name (run last, in a fresh copy of the world) */
await H.run('U06z', 'saber', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s, '142'); await H.tap(s, H.ownRow(s, 'Ranger'))
  await P.fill('#accEdName', 'zebra.quagga'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
  const r0 = (await H.ownRow(s, 'Ranger').innerText()).replace(/\s+/g, ' ')
  saw.push(`set-up: Ranger's row "${r0}", note ${J(await H.note(s))}`)
  if (!/zebra\.quagga/.test(r0)) { return { v: 'NOT WALKED', saw: saw.join(' || ') + ' || the new sign-in did not save', pics } }
  await L.as(s, 'kestrel'); await H.users(s)
  for (const q of ['zebra.quagga', 'zebra']) {
    await H.find(s, q); const u = await L.usersNow(s)
    saw.push(`1 "${q}": folds ${J(u.folds.map(f => f.head + ' ' + f.exp + ' ' + f.rows.map(r => nm(r.text)).join('/')))}; People ${J(u.own.map(o => o.name))}`)
    if (u.folds.some(f => f.exp === 'true' || f.rows.length)) ok = false
  }
  pics.push(await H.picFolds(s, 'U06z-1-zebra'))
  await H.find(s, 'Ranger'); const u2 = await L.usersNow(s)
  saw.push(`2 "Ranger": ${J(u2.folds.map(f => f.head + ' ' + f.rows.map(r => nm(r.text)).join('/')))}`)
  if (!u2.folds[0].rows.some(r => /^Ranger/.test(r.text))) ok = false
  await H.find(s, ''); await H.pressFold(s, '142'); await H.pressFold(s, '150')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); const h = await findHits(s, 'zebra')
  pics.push(await H.picEd(s, 'U06z-3-ranger-open-no-zebra'))
  saw.push(`3 the browser's find "zebra", every fold open and Ranger's row open: ${h} hits`)
  if (h) ok = false
  return { ok, saw: saw.join(' || '), pics }
})
await L.closeAll()
