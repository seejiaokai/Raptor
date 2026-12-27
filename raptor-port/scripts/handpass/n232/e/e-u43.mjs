// e-u43 - U43 (requests waiting, the Add form, "Nobody matches."), U44 (add, give a sign-in, change, suspend, enable - on
// each page), U45 (requests answered), U46 (archive, rename, restore, delete - on each page), desktop, walker E of U5.
// Worlds: fourout, world. node scripts/handpass/n232/e/e-u43.mjs [u43,u44,u45,u46]
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, row, dump, close, closeAll, openRow, noteNow, ORIGIN } from './e-lib.mjs'
import { st, layout, layoutText, logLayout, groups, G, setG, rowIn, pidByName, crop, panelPic, vis, mouseAt, addPerson, pickDate, tick, clearAll, filterOpen } from './e-more.mjs'
say('e-u43 v1')
const ONLY = (process.argv[2] || 'u43,u44,u45,u46').split(',')
const IMG = 'docs/img/handpass/2026-12-02-msq-s2-u5/e/'
const head = w => w.page.evaluate(() => document.querySelector('#page-admin .od-head h4')?.textContent.trim() ?? null)
const arch = w => w.page.evaluate(() => document.querySelector('#accArchToggle')?.textContent.trim() ?? null)
const top = w => w.page.evaluate(() => scrollTo(0, 0))
const setFind = async (w, s) => { await w.page.fill('#accFind', s); await sleep(500) }
const L = async w => layoutText(await layout(w))
const nm = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin .adm-note')].filter(e => e.getBoundingClientRect().width > 1 && e.textContent.trim() === 'Nobody matches.').length)
/* a request from the sign-in screen: an unused sign-in, its card, "Request access", then sign out */
async function request(w, user, cs, ini, sqn) {
  const p = w.page
  if (!(await p.locator('#luser:visible').count())) await p.goto(ORIGIN + '/')
  await p.fill('#luser', user); await p.fill('#lpass', 'x'); await p.click('#loginForm button[type=submit]'); await sleep(1800)
  if (!(await p.locator('#accForm:visible').count())) { const t = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200); say('  request: no card', t); return { ok: false, t } }
  if (await p.locator('#accSqn').count()) await p.selectOption('#accSqn', { label: String(sqn) })
  await p.fill('#accCs', cs); await p.fill('#accIni', ini)
  const sv = await p.evaluate(() => [...document.querySelector('#accSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await p.selectOption('#accSeat', sv)
  if (await p.locator('#accCat').count()) { const cv = await p.evaluate(() => [...document.querySelector('#accCat').options].map(o => o.value).filter(Boolean)[1] || [...document.querySelector('#accCat').options].map(o => o.value).filter(Boolean)[0]); await p.selectOption('#accCat', cv) }
  await p.click('#accSend'); await sleep(1500)
  const after = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200)
  await p.locator('#accOut:visible, #logout:visible').first().click().catch(() => {}); await sleep(1200)
  FACT('request', { user, cs, sqn, after })
  return { ok: true, after }
}

if (ONLY.includes('u43')) {
  const w = await world({ phone: false, state: st('fourout') })
  const p = w.page
  try {
    await signIn(w, 'ad9'); await users(w); await top(w)
    const base = await L(w)
    // 1
    await setFind(w, 'zzqq'); const l1 = await L(w); const nm1 = await nm(w)
    const p1 = await panelPic(w, 'U43-1-zzqq')
    await tap(w, '#accAddOpen', 600); const l1b = await L(w); const nm1b = await nm(w)
    const p1b = await panelPic(w, 'U43-1-zzqq-add')
    await tap(w, '#accAddCancel', 500)
    row('U43-1', l1.trim() === 'Nobody matches.' && nm1 === 1 && nm1b === 1 && /Add a person/.test(l1b) ? 'PASS' : 'FAIL', { zzqq: l1, withAdd: l1b, nobodyLines: [nm1, nm1b] }, [p1, p1b])
    await setFind(w, '')
    // 2 Nova waiting
    await signOut(w)
    const rq = await request(w, 'nova@mail', 'Nova', 'NV', 149)
    await signIn(w, 'ad9'); await users(w); await top(w)
    const l2 = await L(w)
    const p2 = await panelPic(w, 'U43-2-nova-waiting')
    row('U43-2', /Nova/.test(l2) && l2.replace(/^[\s\S]*?People · 5/, 'People · 5') === base.replace(/^[\s\S]*?People · 5/, 'People · 5') ? 'PASS' : 'FAIL', { request: rq, page: l2 }, [p2])
    // 3 rav
    await setFind(w, 'rav'); const l3 = await L(w); const p3 = await panelPic(w, 'U43-3-nova-rav')
    row('U43-3', /^Waiting for access/.test(l3) && /Nova/.test(l3) && /----\n▾ Outgoing · 4/.test(l3) && /Raven/.test(l3) && !/People ·/.test(l3) ? 'PASS' : 'FAIL', l3, [p3])
    // 4 zzqq, nova
    await setFind(w, 'zzqq'); const l4 = await L(w); const nm4 = await nm(w); const p4 = await panelPic(w, 'U43-4-nova-zzqq')
    await setFind(w, 'nova'); const l4b = await L(w); const nm4b = await nm(w); const p4b = await panelPic(w, 'U43-4-nova-nova')
    row('U43-4', nm4 === 1 && nm4b === 1 && !/Outgoing|Incoming|From other/.test(l4 + l4b) && /Nova/.test(l4) && /Nova/.test(l4b) ? 'PASS' : 'FAIL', { zzqq: l4, nova: l4b }, [p4, p4b])
    // 5 Add form typing kept across a search
    await setFind(w, '')
    await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Walktyped')
    await setFind(w, 'hun'); const l5 = await L(w); const kept = await p.inputValue('#accAddCs').catch(() => null)
    const p5 = await panelPic(w, 'U43-5-add-hun')
    row('U43-5', kept === 'Walktyped' && /From other squadrons · 3/.test(l5) && /Hunter/.test(l5) ? 'PASS' : 'FAIL', { kept, page: l5 }, [p5])
    // 6 Cancel, refuse Nova
    await tap(w, '#accAddCancel', 500); await setFind(w, '')
    await tap(w, '#page-admin [data-decline]', 900); const n6 = await noteNow(w)
    const l6 = await L(w); const p6 = await panelPic(w, 'U43-6-refused')
    row('U43-6', !/Nova/.test(l6) && /People · 5/.test(l6) && /Nobody is waiting/.test(l6) ? 'PASS' : 'FAIL', { note: n6, page: l6 }, [p6])
    row('U43-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
  } finally { await close(w) }
}

/* the everyday chain on one page, as one admin */
async function chain(w, who, num, tagName) {
  const p = w.page, out = { who, num }
  await signIn(w, who); if (num) await pick(w, num).catch(() => {}); await users(w); await top(w)
  const h0 = await head(w)
  await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Walkone'); await p.fill('#accAddIni', 'W1'); await tap(w, '#accAddCancel', 500)
  await tap(w, '#accAddOpen', 600); out.keptAfterCancel = { cs: await p.inputValue('#accAddCs'), ini: await p.inputValue('#accAddIni') }
  out.addNote = await addPerson(w, { cs: 'Walkone', ini: 'W1', seat: 'Pilot', cat: 'C' })
  if (await vis(w, '#accAddCancel').count()) await tap(w, '#accAddCancel', 400)
  const h1 = await head(w); const id = await pidByName(w, 'Walkone')
  const r1 = await p.evaluate(id => { const r = document.querySelector(`#page-admin [data-testid="acc-groups"] .acc-row[data-person="${id}"]`); return r ? { sub: r.querySelector('.acc-sub').textContent.trim(), dots: [...r.querySelectorAll(':scope > .od-c i')].map(i => i.className || 'grey').join('/') } : null }, id)
  out.add = { before: h0, after: h1, row: r1 }
  await crop(w, `U44-${tagName}-1-added`, [`#page-admin .acc-row[data-person="${id}"]`, '#page-admin .od-head'])
  // 2 sign-in
  await tap(w, rowIn(id, 'people'), 700)
  await tap(w, `#page-admin .acc-edit [data-testid="acc-roles"] summary`, 400); const fo = await p.locator('#page-admin .acc-edit [data-testid="acc-roles"]').getAttribute('open')
  await tap(w, `#page-admin .acc-edit [data-testid="acc-roles"] summary`, 400); const fc = await p.locator('#page-admin .acc-edit [data-testid="acc-roles"]').getAttribute('open')
  out.rolesFold = { opened: fo !== null, closed: fc === null }
  await p.fill('#accGiveName', 'wkone@mail'); await p.selectOption('#accGiveRole', 'main'); await tap(w, '#accGive', 1000)
  out.giveNote = await noteNow(w)
  await tap(w, rowIn(id, 'people'), 700); out.reopened = await p.inputValue('#accEdName').catch(() => null)
  // 3 change, cancel, re-open; change, save
  await p.fill('#accEdName', 'wkone2@mail'); await tap(w, '#accEdCancel', 400); await tap(w, rowIn(id, 'people'), 700)
  out.afterCancel = await p.inputValue('#accEdName')
  await p.fill('#accEdName', 'wkone3@mail'); await tap(w, '#accEdSave', 900); out.saveNote = await noteNow(w)
  await tap(w, rowIn(id, 'people'), 700); out.afterSave = await p.inputValue('#accEdName')
  // 4 suspend, sign in as him; enable
  const c4 = await head(w)
  await tap(w, '#accEdOnOff', 900); out.suspendNote = await noteNow(w); const c4b = await head(w)
  await crop(w, `U44-${tagName}-4-suspended`, [`#page-admin .acc-row[data-person="${id}"]`])
  await signOut(w)
  await p.fill('#luser', 'wkone3@mail'); await p.fill('#lpass', 'x'); await p.click('#loginForm button[type=submit]'); await sleep(2000)
  out.suspendedSignIn = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 220)
  await p.screenshot({ path: IMG + `U44-${tagName}-4-suspended-signin.png` })
  if (!(await p.locator('#luser:visible').count())) { await p.locator('#accOut:visible, #logout:visible').first().click().catch(() => {}); await sleep(1000); if (!(await p.locator('#luser:visible').count())) await p.goto(ORIGIN + '/') }
  await signIn(w, who); if (num) await pick(w, num).catch(() => {}); await users(w)
  await tap(w, rowIn(id, 'people'), 700); await tap(w, '#accEdOnOff', 900); out.enableNote = await noteNow(w)
  await signOut(w)
  await p.fill('#luser', 'wkone3@mail'); await p.fill('#lpass', 'x'); await p.click('#loginForm button[type=submit]'); await sleep(2000)
  out.enabledSignIn = { page: await p.evaluate(() => window.CURPAGE ?? null), text: (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160) }
  await p.screenshot({ path: IMG + `U44-${tagName}-4-enabled-signin.png`, clip: { x: 0, y: 0, width: 1536, height: 120 } })
  await p.locator('#logout:visible, #accOut:visible').first().click().catch(() => {}); await sleep(1000)
  if (!(await p.locator('#luser:visible').count())) await p.goto(ORIGIN + '/')
  await signIn(w, who); if (num) await pick(w, num).catch(() => {}); await users(w)
  out.counts = { beforeSuspend: c4, suspended: c4b, after: await head(w) }
  // 5 delete
  await tap(w, rowIn(id, 'people'), 700); await tap(w, '#accEdDel', 400); await tap(w, '#accEdDel', 1000); out.deleteNote = await noteNow(w)
  out.end = await head(w)
  await signOut(w)
  return out
}
if (ONLY.includes('u44')) {
  const res = []
  for (const [who, num, t] of [['ad2', 142, 'hunter142'], ['ad9', null, 'kestrel149'], ['mako', null, 'mako150'], ['ad', 149, 'saber149']]) {
    const w = await world({ phone: false, state: st('world') })
    try {
      const r = await chain(w, who, num, t)
      const ok = !r.keptAfterCancel.cs && !r.keptAfterCancel.ini && r.add.row && /no sign-in/.test(r.add.row.sub) && r.add.row.dots === 'grey/g' && r.rolesFold.opened && r.rolesFold.closed && r.reopened === 'wkone@mail' && r.afterCancel === 'wkone@mail' && r.afterSave === 'wkone3@mail'
        && /enabled-|viewsched|schedule/i.test(JSON.stringify(r.enabledSignIn)) !== null && r.counts.beforeSuspend === r.counts.suspended && r.end === r.add.before && !w.errs.length
      row(`U44-${t}`, ok ? 'PASS' : 'FAIL', { ...r, errs: w.errs }, [`U44-${t}-1-added.png`, `U44-${t}-4-suspended.png`, `U44-${t}-4-suspended-signin.png`, `U44-${t}-4-enabled-signin.png`])
    } catch (e) { row(`U44-${t}`, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 300)); await w.page.screenshot({ path: IMG + `U44-${t}-stopped.png` }).catch(() => {}) } finally { await close(w) }
  }
}

if (ONLY.includes('u45')) {
  for (const [who, num, sq, t] of [['ad9', null, 149, 'kestrel149'], ['mako', null, 150, 'mako150'], ['ad2', 142, 142, 'hunter142']]) {
    const w = await world({ phone: false, state: st('world') })
    const p = w.page
    try {
      await signIn(w, who); if (num) await pick(w, num); await users(w)
      await addPerson(w, { cs: 'Walkroster', ini: 'WR', seat: 'Pilot', cat: 'B' })
      if (await vis(w, '#accAddCancel').count()) await tap(w, '#accAddCancel', 400)
      const h0 = await head(w)
      await signOut(w)
      const rq = []
      for (const [u, cs, ini] of [['wkroster@mail', 'Walkroster', 'WR'], ['wknew@mail', 'Walknew', 'WN'], ['wkrefuse@mail', 'Walkrefuse', 'WF']]) rq.push(await request(w, u, cs, ini, sq))
      await signIn(w, who); if (num) await pick(w, num); await users(w); await top(w)
      // 1 zzqq + Personnel
      await setFind(w, 'zzqq'); await tick(w, 'seat:Personnel'); await filterOpen(w, false)
      const reqs1 = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].map(r => ({ name: r.querySelector('.acc-name')?.textContent.trim(), sub: r.querySelector('.acc-sub')?.textContent.trim(), give: !!r.querySelector('[data-approve]'), refuse: !!r.querySelector('[data-decline]') })))
      const nm1 = await nm(w)
      const p1 = await panelPic(w, `U45-${t}-1-zzqq-personnel`)
      row(`U45-${t}-1`, reqs1.length === 3 && reqs1.every(r => r.give && r.refuse) && nm1 === 1 ? 'PASS' : 'FAIL', { requests: rq.map(r => r.ok), reqs1, nobody: nm1 }, [p1])
      await clearAll(w); await setFind(w, '')
      // 2 Give access, switch modes, picker, cancel; then link to Walkroster
      const rid = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => /wkroster/.test(r.textContent))?.dataset.req)
      await tap(w, `[data-approve="${rid}"]`, 700)
      const mode0 = await p.evaluate(() => ({ roster: document.querySelector('#apvModeRoster')?.getAttribute('aria-pressed'), pid: document.querySelector('#apvPid')?.value, note: document.querySelector('#apvNote')?.textContent.trim() }))
      await tap(w, '#apvModeNew', 400); const hasPost = await p.locator('#apvPostIn').count(); await tap(w, '#apvModeRoster', 400)
      await p.locator('#apvPid').click(); await sleep(300); await p.keyboard.press('Escape'); await sleep(300)
      await tap(w, '#apvCancel', 500)
      await tap(w, `[data-approve="${rid}"]`, 700)
      const wrId = await pidByName(w, 'Walkroster')
      if ((await p.inputValue('#apvPid')) !== wrId) await p.selectOption('#apvPid', wrId)
      const p2a = await crop(w, `U45-${t}-2-give-roster`, ['#admWaiting'])
      await tap(w, '#apvGo', 1000); const n2 = await noteNow(w)
      const wr = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Walkroster').map(r => r.querySelector('.acc-sub').textContent.trim()))
      row(`U45-${t}-2`, wr.length === 1 && /wkroster@mail/.test(wr[0]) ? 'PASS' : 'FAIL', { opened: mode0, newHasPostIn: hasPost, note: n2, walkrosterRows: wr, head: await head(w), before: h0 }, [p2a])
      // 3 Walknew as New person, post in ahead
      const nid = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => /wknew/.test(r.textContent))?.dataset.req)
      await tap(w, `[data-approve="${nid}"]`, 700); await tap(w, '#apvModeNew', 400); await pickDate(w, '#apvPostIn', '2026-12-14')
      const p3a = await crop(w, `U45-${t}-3-give-new`, ['#admWaiting'])
      await tap(w, '#apvGo', 1000); const n3 = await noteNow(w); const g3 = await groups(w)
      const onPeople = await p.evaluate(() => !![...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Walknew'))
      const p3 = await panelPic(w, `U45-${t}-3-walknew-incoming`)
      row(`U45-${t}-3`, g3.inc?.rows.length === 1 && g3.inc.rows[0].name === 'Walknew' && !onPeople ? 'PASS' : 'FAIL', { note: n3, inc: g3.inc, onPeople }, [p3a, p3])
      // 4 refuse the third
      const fid = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => /wkrefuse/.test(r.textContent))?.dataset.req)
      const hb = await head(w)
      await tap(w, `[data-decline="${fid}"]`, 900); const n4 = await noteNow(w)
      const left = await p.evaluate(() => document.querySelectorAll('#admWaiting .acc-row.req').length)
      row(`U45-${t}-4`, left === 0 && (await head(w)) === hb ? 'PASS' : 'FAIL', { note: n4, requestsLeft: left, head: await head(w) }, [await panelPic(w, `U45-${t}-4-refused`)])
      row(`U45-${t}-5`, 'RECORD', { giveRoster: n2, giveNew: n3, refuse: n4 })
      row(`U45-${t}-errs`, w.errs.length ? 'FAIL' : 'PASS', w.errs)
    } catch (e) { row(`U45-${t}`, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 300)); await p.screenshot({ path: IMG + `U45-${t}-stopped.png` }).catch(() => {}) } finally { await close(w) }
  }
}

if (ONLY.includes('u46')) {
  for (const [who, num, t] of [['ad2', 142, 'hunter142'], ['ad9', null, 'kestrel149'], ['mako', null, 'mako150']]) {
    const w = await world({ phone: false, state: st('world') })
    const p = w.page
    try {
      await signIn(w, who); if (num) await pick(w, num); await users(w)
      await addPerson(w, { cs: 'Walkone', ini: 'W1', seat: 'Pilot', cat: 'C', name: 'wkone@mail', role: 'Member' })
      if (await vis(w, '#accAddCancel').count()) await tap(w, '#accAddCancel', 400)
      const id = await pidByName(w, 'Walkone'); const h0 = await head(w)
      // 1 archive
      await tap(w, rowIn(id, 'people'), 700); await tap(w, '#accEdArchive', 900); if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
      const n1 = await noteNow(w); await sleep(2500)
      const a1 = await arch(w); const h1 = await head(w)
      if ((await p.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
      await tap(w, rowIn(id, 'arch'), 700)
      const p1 = await crop(w, `U46-${t}-1-archived-open`, ['#accArchived'])
      // 2 rename
      await p.fill('#accArCs', 'Walkreturn'); await tap(w, '#accArSave', 900); const n2 = await noteNow(w)
      const a2 = await arch(w)
      const stillArch = await p.evaluate(id => !!document.querySelector(`#accArchList .acc-row[data-person="${id}"]`), id)
      // 3 restore as Walkback, post in ahead
      if (!(await vis(w, '#accArCs').count())) await tap(w, rowIn(id, 'arch'), 700)
      await p.fill('#accArCs', 'Walkback'); await pickDate(w, '#accArPostIn', '2026-12-14')
      const rb = await p.locator('#accArRestore').innerText()
      await tap(w, '#accArRestore', 1200); if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
      const n3 = await noteNow(w); const g3 = await groups(w); const a3 = await arch(w); const h3 = await head(w)
      const p3 = await panelPic(w, `U46-${t}-3-restored-incoming`)
      // sign in as him before the date
      await signOut(w)
      await p.fill('#luser', 'wkone@mail'); await p.fill('#lpass', 'x'); await p.click('#loginForm button[type=submit]'); await sleep(2000)
      const sIn = { page: await p.evaluate(() => window.CURPAGE ?? null), text: (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160) }
      await p.screenshot({ path: IMG + `U46-${t}-3-his-signin.png`, clip: { x: 0, y: 0, width: 1536, height: 200 } })
      await p.locator('#logout:visible, #accOut:visible').first().click().catch(() => {}); await sleep(1000); if (!(await p.locator('#luser:visible').count())) await p.goto(ORIGIN + '/')
      await signIn(w, who); if (num) await pick(w, num); await users(w)
      // 4 delete once, cancel; then two presses
      await tap(w, rowIn(id, 'inc'), 700); await tap(w, '#accEdDel', 400); await tap(w, '#accEdCancel', 400)
      const still = (await groups(w)).inc?.rows.length
      await tap(w, rowIn(id, 'inc'), 700); await tap(w, '#accEdDel', 400); await tap(w, '#accEdDel', 1000); const n4 = await noteNow(w)
      const g4 = await groups(w); const a4 = await arch(w)
      await signOut(w)
      await p.fill('#luser', 'wkone@mail'); await p.fill('#lpass', 'x'); await p.click('#loginForm button[type=submit]'); await sleep(2000)
      const sOut = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200)
      await p.screenshot({ path: IMG + `U46-${t}-4-after-delete-signin.png` })
      const ok = a1 && /Archived · 1/.test(a1) && h1 === h0.replace(/\d+$/, n => String(+n - 1)) && stillArch && /Restore as Walkback/.test(rb) && !a3 && g3.inc?.rows[0]?.name === 'Walkback' && h3 === h1 && still === 1 && !g4.inc && !a4
      row(`U46-${t}`, ok ? 'PASS' : 'FAIL', { head: [h0, h1, h3], archive: { note: n1, arch: a1 }, rename: { note: n2, arch: a2, stillArch }, restore: { button: rb, note: n3, inc: g3.inc?.rows, arch: a3 }, hisSignInBeforeDate: sIn, deleteCancelKept: still, delete: { note: n4, inc: g4.inc, arch: a4 }, afterDeleteSignIn: sOut, errs: w.errs }, [p1, p3, `U46-${t}-3-his-signin.png`, `U46-${t}-4-after-delete-signin.png`])
    } catch (e) { row(`U46-${t}`, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 300)); await p.screenshot({ path: IMG + `U46-${t}-stopped.png` }).catch(() => {}) } finally { await close(w) }
  }
}
dump('res-u43.json'); await closeAll()
