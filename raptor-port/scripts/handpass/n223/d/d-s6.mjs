// d-s6 v1 - walker D: U29w (the waiting man), U30, U31 a-d, U35 (ONLY=<ids>)
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-s6 v1')
const nm = t => (t.match(/^[A-Z][a-z]+/) || [''])[0]
const bellLines = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].filter(l => l.getBoundingClientRect().height > 0).map((l, i) => ({ i, text: l.innerText.replace(/\s+/g, ' ').trim().slice(0, 160), cls: String(l.className).slice(0, 60), unread: l.matches('.unread, [data-unread="true"], .new') })))
async function bellOpen(s) { if (!(await s.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count())) { await s.page.locator('#notifyBell').click(); await s.page.waitForTimeout(600) } }
async function bellShow(s, num) {
  const c = s.page.locator('[data-testid="bell-show"] button').filter({ hasText: new RegExp('^' + num + '$') }).first()
  if (await c.count() && (await c.getAttribute('aria-pressed')) !== 'true') { await c.click(); await s.page.waitForTimeout(400) }
  return s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? ' on' : '')))
}
async function bellTap(s, re) {
  const all = await bellLines(s)
  const hit = all.find(x => re.test(x.text))
  say('  bellTap', String(re), '->', hit ? hit.i + ' ' + hit.text : 'NONE of ' + JSON.stringify(all.map(x => x.text)))
  if (!hit) return false
  await s.page.locator('[data-testid="bell-list"] .bl-line').nth(hit.i).click(); await s.page.waitForTimeout(2000)
  return true
}
/* the bell's list as drawn: the box around its visible lines, else the screen's top right */
async function picBell(s, name) {
  const b = await s.page.evaluate(() => { const ls = [...document.querySelectorAll('[data-testid="bell-list"] .bl-line, [data-testid="bell-show"]')].map(e => e.getBoundingClientRect()).filter(r => r.height > 0); if (!ls.length) return null; const x = Math.min(...ls.map(r => r.left)), y = Math.min(...ls.map(r => r.top)); return { x, y, w: Math.max(...ls.map(r => r.right)) - x, h: Math.max(...ls.map(r => r.bottom)) - y } })
  return L.shot(s, name, b || { x: 900, y: 40, w: 636, h: 500 })
}
async function roleTo(s, label) {
  const r = s.page.locator('#accEdRole')
  if ((await r.evaluate(e => e.tagName)) === 'SELECT') await r.selectOption({ label })
  else await r.locator('button, label').filter({ hasText: new RegExp('^' + label + '$') }).first().click()
  await s.page.waitForTimeout(300)
}
const landing = async s => { const u = await L.usersNow(s); return { bar: await L.barSq(s), page: await L.curPage(s), users: await s.page.locator('#accFind').isVisible().catch(() => false), folds: u.folds.map(f => f.head + ':' + f.exp), ring: (await H.ring(s)).map(r => ({ pid: r.pid, where: r.where, inView: r.inView })), bellOpen: await s.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count(), open: (await H.ed(s)).map(e => ({ pid: e.pid, short: e.short, lines: e.lines.map(l => l.u + ':' + l.picked) })) } }

/* U29 - the waiting man, made through the sign-in page's request */
await H.run('U29w', null, async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await P.fill('#luser', 'newman'); await P.fill('#lpass', 'x'); await P.click('#loginForm button[type=submit]'); await P.waitForTimeout(1500)
  await P.selectOption('#accSqn', { label: '142' }); await P.fill('#accCs', 'Newman'); await P.fill('#accIni', 'NW'); await P.selectOption('#accSeat', { label: 'Pilot' }).catch(() => P.selectOption('#accSeat', 'FCP'))
  const cats = await P.evaluate(() => [...document.querySelector('#accCat').options].map(o => o.value).filter(Boolean)); await P.selectOption('#accCat', cats[0])
  await P.locator('#accSend').click(); await P.waitForTimeout(1200)
  const after = (await P.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200)
  saw.push(`request sent: "${after}"`)
  await P.locator('button').filter({ hasText: /^Sign out$/ }).filter({ visible: true }).first().click().catch(() => {}); await P.waitForTimeout(1500)
  if (!(await P.locator('#luser').count())) { await P.goto(L.URL_); await P.waitForSelector('#luser') }
  s.who = null; await L.signIn(s, 'saber'); await H.users(s, '142')
  const w = (await P.locator('#page-admin').innerText()).match(/WAITING FOR ACCESS[\s\S]{0,160}?PEOPLE/i)?.[0]?.replace(/\s+/g, ' ')
  saw.push(`142's page: ${w}`)
  if (!/Newman/.test(w || '')) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' || no waiting man could be made', pics }
  await L.pick(s, '149'); await H.users(s); await H.pressFold(s, '142')
  const u = await L.usersNow(s); const has = u.folds[0].rows.some(r => /^Newman/.test(r.text))
  await H.find(s, 'Newman'); const u2 = await L.usersNow(s)
  pics.push(await H.picFolds(s, 'U29w-1-newman-not-listed'))
  saw.push(`149's page ▾142: "${u.folds[0].head}" rows ${u.folds[0].rows.length}, Newman listed ${has}; search "Newman": ${J(u2.folds.map(f => f.head + ' ' + f.rows.map(r => nm(r.text)).join('/')))} People ${J(u2.own.map(o => o.name))}`)
  if (has || u.folds[0].rows.length !== +u.folds[0].head.match(/· (\d+)/)[1] || u2.folds.some(f => f.rows.length)) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U30 - a Plan line on the bell lands in the man's fold */
await H.run('U30', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s); await H.pressFold(s, '150')
  await H.tap(s, H.rowIn(s, '150', 'Mako')); await H.pickLine(s, '149', 'plan'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  await H.tap(s, H.ownRow(s, 'Mako')); await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  saw.push(`set-up: Kestrel gave Mako Plan of 149, then ended it (View): under 150 "${(await H.rowIn(s, '150', 'Mako').innerText()).replace(/\s+/g, ' ')}"`)
  await L.as(s, 'saber'); await L.go(s, 'viewsched')
  await bellOpen(s); const chips = await bellShow(s, '149'); const lines = await bellLines(s)
  pics.push(await picBell(s, 'U30-0-bell'))
  saw.push(`Saber's bell: Show ${J(chips)}; lines ${J(lines.map(l => l.text))}`)
  const given = lines.find(l => /Mako/.test(l.text) && /Plan of 149/.test(l.text) && !/end/i.test(l.text))
  const ended = lines.find(l => /Mako/.test(l.text) && /Plan of 149/.test(l.text) && /end/i.test(l.text))
  if (!given || !ended) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' || the two Plan lines for Mako are not on Saber\'s bell', pics }
  await bellTap(s, new RegExp(given.text.slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); await P.waitForTimeout(500)
  const r1 = await landing(s), fl1 = await H.flashRead(s)
  pics.push(await L.shot(s, 'U30-1-given-landed', null))
  saw.push(`1 "${given.text}": ${J(r1)}; flash ${J(fl1)}`)
  if (r1.bar !== '149' || !r1.users || !r1.folds.some(f => / 150 .*:true/.test(f)) || !r1.ring.some(r => r.where === 'fold' && r.inView) || r1.bellOpen) ok = false
  await bellOpen(s); const l1 = await bellLines(s); saw.push(`   bell after: ${J(l1.filter(l => /Mako/.test(l.text)).map(l => l.text + ' [' + l.cls + ']'))}`)
  await bellTap(s, new RegExp(ended.text.slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); await P.waitForTimeout(500)
  const r2 = await landing(s)
  pics.push(await H.picFolds(s, 'U30-2-ended-landed'))
  saw.push(`2 "${ended.text}": ${J(r2)}`)
  if (r2.bar !== '149' || !r2.folds.some(f => / 150 .*:true/.test(f)) || !r2.ring.some(r => r.where === 'fold')) ok = false
  // 3. again with the fold open, then with the fold closed by hand
  await bellOpen(s); await bellTap(s, new RegExp(ended.text.slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); await P.waitForTimeout(500)
  const r3 = await landing(s)
  await H.pressFold(s, '150'); await bellOpen(s); await bellTap(s, new RegExp(ended.text.slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); await P.waitForTimeout(500)
  const r3b = await landing(s)
  saw.push(`3 again, fold open: ${J(r3)} || fold closed by hand first: ${J(r3b)}`)
  if (!r3.ring.length || !r3b.ring.length || !r3b.folds.some(f => / 150 .*:true/.test(f))) ok = false
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e4 = await H.ed(s)
  pics.push(await H.picEd(s, 'U30-4-ringed-row-open'))
  saw.push(`4 the ringed row opened: ${J(e4.map(e => e.lines.map(l => l.u + ':' + l.picked)))}`)
  if (e4[0]?.lines[0]?.picked !== 'view') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U31 - "made a master admin" lands; archived and deleted men open nothing; Hunter made a member */
for (const v of ['a', 'b', 'c', 'd']) {
  await H.run('U31' + v, 'saber', async s => {
    const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
    // the second admin of 150 (so 150 keeps one), then Mako given Plan of 149 by Kestrel
    await H.users(s, '150')
    await L.hit(s, '#accAddOpen', 600); await L.vis(s, '#accAddCs').first().click(); await P.keyboard.type('Wahoo'); await P.fill('#accAddIni', 'WH')
    await P.selectOption('#accAddSeat', 'FCP'); await P.waitForTimeout(200); await P.selectOption('#accAddCat', 'C').catch(() => {}); await P.fill('#accAddName', 'wahoo'); await P.waitForTimeout(300)
    await P.selectOption('#accAddRole', 'admin').catch(() => {}); await L.hit(s, '#accAdd', 1200)
    const wh = (await H.ownRow(s, 'Wahoo').innerText({ timeout: 3000 }).catch(() => 'no')).replace(/\s+/g, ' ')
    saw.push(`set-up: Wahoo added on 150 as a second admin: ${wh}`)
    if (!/Admin/i.test(wh)) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' || the second admin of 150 could not be made', pics }
    await L.as(s, 'kestrel'); await H.users(s); await H.pressFold(s, '150'); await H.tap(s, H.rowIn(s, '150', 'Mako')); await H.pickLine(s, '149', 'plan'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
    await L.as(s, 'saber')
    if (v === 'd') {
      await H.users(s, '142'); await H.tap(s, H.ownRow(s, 'Hunter')); await roleTo(s, 'Member'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
      saw.push(`(d) Hunter made a member: note ${J(await H.note(s))}; row "${(await H.ownRow(s, 'Hunter').innerText()).replace(/\s+/g, ' ')}"`)
    } else {
      await H.users(s, '150'); await H.tap(s, H.ownRow(s, 'Mako'))
      if (v === 'a') { await roleTo(s, 'Master admin'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900) }
      if (v === 'b') { await P.locator('#accEdArchive').click(); await P.waitForTimeout(900) }
      if (v === 'c') { await P.locator('#accEdDel').click(); await P.waitForTimeout(400); await P.locator('#accEdDel').click(); await P.waitForTimeout(900) }
      saw.push(`(${v}) done: note ${J(await H.note(s))}; Mako on 150's People ${await H.ownRow(s, 'Mako').count()}`)
    }
    const who = v === 'd' ? 'Hunter' : 'Mako'
    let landed = null
    for (const reader of ['kestrel', 'saber']) {
      await L.as(s, reader); await L.go(s, 'viewsched'); await bellOpen(s); if (reader === 'saber') await bellShow(s, '149')
      const lines = await bellLines(s); const mine = lines.filter(l => new RegExp(who).test(l.text))
      saw.push(`${reader}'s bell lines about ${who}: ${J(mine.map(l => l.text))}`)
      const pickL = mine.find(l => v === 'a' ? /master/i.test(l.text) : v === 'b' ? /archiv/i.test(l.text) : v === 'c' ? /delet/i.test(l.text) : /member/i.test(l.text)) || mine[0]
      if (!pickL) continue
      pics.push(await picBell(s, `U31${v}-0-bell-${reader}`))
      await bellTap(s, new RegExp(pickL.text.slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); await P.waitForTimeout(600)
      const r = await landing(s)
      pics.push(await L.shot(s, `U31${v}-1-tapped-${reader}`, null))
      saw.push(`${reader} tapped "${pickL.text}": ${J(r)}`)
      landed = landed || { reader, r }
      if (v === 'a' || v === 'd') {
        if (!r.ring.length) ok = false
        const ringRow = r.ring[0]
        if (ringRow) { const words = (await P.locator(`#page-admin .acc-row[data-person="${ringRow.pid}"]`).first().innerText()).replace(/\s+/g, ' '); saw.push(`   the ringed row reads "${words}"`) }
      } else {
        if (r.open.length || r.ring.length) ok = false
      }
      if (await P.locator('#accFind').isVisible().catch(() => false)) {
        await H.find(s, who); const u = await L.usersNow(s); const arch = await P.locator('#accArchToggle').count()
        let archList = []; if (arch) { await P.locator('#accArchToggle').click(); await P.waitForTimeout(300); archList = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row')].map(r => r.querySelector('.acc-name')?.textContent.trim())); await P.locator('#accArchToggle').click() }
        saw.push(`   on ${await L.barSq(s)}'s page, search "${who}": People ${J(u.own.map(o => o.name))} folds ${J(u.folds.map(f => f.head + ' ' + f.rows.map(x => nm(x.text)).join('/')))}; Archived ${J(archList)}`)
        if ((v === 'b' || v === 'c') && (await L.barSq(s)) === '149' && (archList.some(a => /Mako/.test(a)) || u.own.some(o => /Mako/.test(o.name)))) ok = false
        await H.find(s, '')
      }
    }
    if (v === 'b' || v === 'c') {
      await L.as(s, 'kestrel'); await H.users(s); await H.find(s, 'Mako'); const u = await L.usersNow(s)
      const arch = await P.locator('#accArchToggle').count(); let archList = []
      if (arch) { await P.locator('#accArchToggle').click(); await P.waitForTimeout(300); archList = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row')].map(r => r.querySelector('.acc-name')?.textContent.trim())) }
      await H.find(s, ''); if (!arch && await P.locator('#accArchToggle').count()) { await P.locator('#accArchToggle').click(); await P.waitForTimeout(300); archList = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row')].map(r => r.querySelector('.acc-name')?.textContent.trim())) }
      pics.push(await H.picFolds(s, `U31${v}-2-kestrel-149-search-mako`))
      saw.push(`Kestrel on 149, search "Mako": People ${J(u.own.map(o => o.name))} folds ${J(u.folds.map(f => f.head + ' ' + f.rows.map(x => nm(x.text)).join('/')))}; 149's Archived ${J(archList)}`)
      if (u.own.length || u.folds.some(f => f.rows.length) || archList.some(a => /Mako/.test(a))) ok = false
    }
    if (!landed) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' || no bell line found to tap', pics }
    return { ok, saw: saw.join(' || '), pics }
  })
}

/* U35 - keyboard and fit on the desktop */
await H.run('U35', 'saber', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  const act = () => P.evaluate(() => { const a = document.activeElement; const c = getComputedStyle(a); return { id: a.id, fold: a.dataset?.fold || null, text: (a.textContent || '').trim().slice(0, 30), cls: String(a.className).slice(0, 30), outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, shadow: c.boxShadow.slice(0, 50), vis: a.matches(':focus-visible') } })
  await L.vis(s, '#accFind').first().focus()
  let n = 0, a = await act()
  while (!a.fold && n < 120) { await P.keyboard.press('Tab'); n++; a = await act() }
  saw.push(`1 Tab x${n} to the first fold: ${J(a)}`)
  if (!a.fold || !a.vis || (a.outline.startsWith('none') && a.shadow === 'none')) ok = false
  const ex = () => P.evaluate(() => document.activeElement.getAttribute('aria-expanded'))
  await P.keyboard.press('Enter'); await P.waitForTimeout(300); const e1 = await ex(), a1 = await act()
  await P.keyboard.press('Space'); await P.waitForTimeout(300); const e2 = await ex(), a2 = await act()
  pics.push(await L.shotEl(s, 'U35-1-fold-focus', '[data-testid="acc-folds"] [data-fold]', 10))
  await P.keyboard.press('Tab'); await P.waitForTimeout(150); const b0 = await act()
  await P.keyboard.press('Enter'); await P.waitForTimeout(300); const e3 = await ex()
  await P.keyboard.press(' '); await P.waitForTimeout(300); const e4 = await ex()
  saw.push(`   Enter -> ${e1} (focus kept ${a1.fold === a.fold}, visible ${a1.vis}); Space -> ${e2}; Tab to next ${J(b0.fold)} Enter -> ${e3} Space -> ${e4}`)
  if (e1 !== 'true' || e2 !== 'false' || e3 !== 'true' || e4 !== 'false') ok = false
  // 2. the link by the keyboard: open 142, Tab to Ranger's row, Enter, Tab to the link, Enter
  await H.pressFold(s, '142'); await H.rowIn(s, '142', 'Ranger').locator('.acc-tap').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(400)
  let m = 0; a = await act(); while (a.id !== 'accEdEditOn' && m < 12) { await P.keyboard.press('Tab'); m++; a = await act() }
  saw.push(`2 Ranger's row opened by Enter; Tab x${m} to ${J(a)}`)
  if (a.id === 'accEdEditOn') {
    await P.keyboard.press('Enter'); await P.waitForTimeout(500); const rg = await H.ring(s); const e = await H.ed(s)
    pics.push(await H.picEd(s, 'U35-2-keyboard-landing', 50))
    saw.push(`   landed: bar ${await L.barSq(s)}, open ${J(e.map(x => ({ pid: x.pid, short: x.short })))}, ring ${J(rg.map(r => r.pid + ' ' + r.ringToName))}, focus ${J(await act())}`)
    if (await L.barSq(s) !== '142' || e.length !== 1 || e[0].short || !rg.length) ok = false
  } else ok = false
  // 3. Escape: the Filter, then a row
  await L.pick(s, '149'); await H.users(s)
  await P.locator('#accFilter').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(300); const fo = (await H.filterNow(s)).open
  await P.keyboard.press('Escape'); await P.waitForTimeout(300); const fc = (await H.filterNow(s)).open, fa = await act()
  if ((await L.usersNow(s)).folds[0].exp !== 'true') await H.pressFold(s, '142')
  await H.rowIn(s, '142', 'Ranger').locator('.acc-tap').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(300); const ro = (await H.ed(s)).length
  await P.keyboard.press('Escape'); await P.waitForTimeout(300); const rc = (await H.ed(s)).length, ra = await act()
  saw.push(`3 Filter by Enter open ${fo}, Escape -> open ${fc}, focus ${fa.id}; Ranger's row by Enter open ${ro}, Escape -> open ${rc}, focus "${ra.text}" ${ra.cls}`)
  if (!fo || fc || fa.id !== 'accFilter' || !ro || rc || !/Ranger/.test(ra.text)) ok = false
  // 4. + Add a person, then Cancel: one add button; boxes side by side one height
  await L.hit(s, '#accAddOpen', 500)
  const hs = await P.evaluate(() => { const h = id => Math.round(document.querySelector(id)?.getBoundingClientRect().height || 0); return { cs: h('#accAddCs'), ini: h('#accAddIni'), seat: h('#accAddSeat'), cat: h('#accAddCat'), name: h('#accAddName'), post: h('#accAddPostIn'), adds: [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().height > 0 && /Add (a )?person/.test(b.textContent)).map(b => b.textContent.trim()) } })
  pics.push(await H.picTop(s, 'U35-4-add-form', 460))
  await L.hit(s, '#accAddCancel', 300)
  saw.push(`4 add form heights ${J(hs)}`)
  if (hs.cs !== hs.ini || hs.seat !== hs.cat || hs.name !== hs.post || hs.adds.length !== 1) ok = false
  // 5. fit at three widths
  for (const [w, h, tag] of [[1536, 864, '1536'], [1920, 1080, '1920-zoomed-out'], [2560, 1300, '2560']]) {
    await P.setViewportSize({ width: w, height: h }); await P.waitForTimeout(500)
    if ((await L.usersNow(s)).folds[0].exp !== 'true') await H.pressFold(s, '142')
    await H.tap(s, H.rowIn(s, '142', 'Ranger'))
    const fit = await P.evaluate(() => {
      const r = id => document.querySelector(id)?.getBoundingClientRect()
      const heads = [...document.querySelectorAll('[data-testid="acc-folds"] [data-fold]')].map(b => { const x = b.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(b).lineHeight) || 20; return { t: b.textContent.trim(), w: Math.round(x.width), h: Math.round(x.height), lines: Math.round((x.height - parseFloat(getComputedStyle(b).paddingTop) - parseFloat(getComputedStyle(b).paddingBottom)) / lh) } })
      const c = r('#accEdCancel'), l = r('#accEdEditOn')
      return { scrollW: document.documentElement.scrollWidth, innerW: innerWidth, heads, overlap: c && l ? !(l.left >= c.right || l.top >= c.bottom || l.bottom <= c.top) : null, gap: c && l ? Math.round(l.left - c.right) : null }
    })
    // the top bar over the page on the way to the foot
    await P.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await P.waitForTimeout(300)
    const leak = await P.evaluate(() => { const tb = document.querySelector('.topbar'); const r = tb.getBoundingClientRect(); const pts = [0.3, 0.5, 0.7].map(f => document.elementFromPoint(r.width * f, r.height / 2)); return pts.every(p => p && tb.contains(p)) })
    pics.push(await H.picFolds(s, `U35-5-fit-${tag}`))
    await P.evaluate(() => window.scrollTo(0, 0))
    saw.push(`5 ${tag}: ${J(fit)}; top bar on top at the foot ${leak}`)
    if (fit.scrollW > fit.innerW || fit.overlap || fit.heads.some(x => x.lines > 1) || !leak) ok = false
    await P.locator('#accEdCancel').click().catch(() => {}); await P.waitForTimeout(200)
  }
  await P.setViewportSize({ width: 1536, height: 864 })
  // 6. measures beside the drawings (u6-d-folded-crop, s2-16-d-admin-opened-crop: drawn at 2x)
  const ms = await P.evaluate(() => {
    const b = document.querySelector('[data-testid="acc-folds"] [data-fold]').getBoundingClientRect(), c = getComputedStyle(document.querySelector('[data-testid="acc-folds"] [data-fold]'))
    const row = document.querySelector('[data-testid="acc-folds"] .acc-row')?.getBoundingClientRect()
    const nmE = document.querySelector('[data-testid="acc-folds"] .acc-name'), sub = document.querySelector('[data-testid="acc-folds"] .acc-sub')
    return { pill: { w: Math.round(b.width), h: Math.round(b.height), radius: c.borderRadius, font: c.fontSize + ' ' + c.fontWeight, bg: c.backgroundColor, border: c.borderColor }, row: row && { h: Math.round(row.height) }, name: nmE && getComputedStyle(nmE).fontSize + ' ' + getComputedStyle(nmE).fontWeight, sub: sub && getComputedStyle(sub).fontSize + ' ' + getComputedStyle(sub).color }
  })
  saw.push(`6 measures: ${J(ms)} (drawn at 2x: pill about 250 x 57 => 125 x 28.5, row pitch about 102 => 51)`)
  return { ok, saw: saw.join(' || '), pics }
})
await L.closeAll()
