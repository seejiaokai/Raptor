// g-e v1 - walker G, world `cards`, his PC: G12 (F35, A10 roles), G13 (F15, A11 the last admin), G14 (A38 a failed save,
// `?savefail` - his D1666 test switch, a stand-in named so). ONLY=g12|g13|g14.
import * as G from './g-lib.mjs'
const { say, sleep, TT, J } = G
say('g-e v2 (only the pages drawn counted)')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const opened = async s => ({ kind: await G.sheetOpen(s), ids: await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bid-"], [data-testid^="postout-"], [data-testid^="po-"], [data-testid^="sel-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid).filter((x, i, a) => a.indexOf(x) === i).slice(0, 40)) })
const menuOf = async s => { if (!(await G.boxOf(s, TT('bid-more')))) return 'no ⋯'; await G.pressAt(s, TT('bid-more'), 500); const m = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bid-"]')].filter(e => e.getBoundingClientRect().width > 1 && e.tagName === 'BUTTON').map(e => e.dataset.testid + '"' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 20) + '"')); return m }
const band = s => s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length <= 3 && /Not saved|Not kept|Retry/.test(e.textContent) && e.getBoundingClientRect().width > 1 && e.textContent.length < 120).map(e => (e.id || e.className || e.tagName) + ':' + e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 6))

if (want('g12')) {
  const s = await G.open('cards'); const o = {}
  // Ranger - 142 member, View of 149 and 150
  await G.signIn(s, 'us')
  o.rangerPages = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page))
  await G.dayOf(s, 'Ranger', '2026-12-10'); o.rangerOwn = await opened(s); o.rangerOwnMenu = await menuOf(s); await G.shot(s, 'G12-1-ranger-own-day', (await G.sheetBox(s)) || null)
  await s.page.keyboard.press('Escape'); await sleep(400); await s.page.keyboard.press('Escape'); await sleep(300)
  await G.dayOf(s, 'Outlaw', '2026-12-10'); o.rangerOther = await opened(s); o.rangerOtherMenu = await menuOf(s); await G.shot(s, 'G12-2-ranger-other-day', (await G.sheetBox(s)) || null)
  await s.page.keyboard.press('Escape'); await sleep(400); await s.page.keyboard.press('Escape'); await sleep(300)
  await G.dayOf(s, 'Cinch', '2027-01-04'); o.rangerCinchPosted = await opened(s); o.rangerCinchSheet = await G.sheet(s, 'exist'); await G.shot(s, 'G12-3-ranger-cinch-posted-day', (await G.sheetBox(s)) || null)
  await s.page.keyboard.press('Escape'); await sleep(400)
  o.rangerPick149 = await G.pick(s, 149)
  o.ranger149Pages = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page))
  if (o.ranger149Pages.includes('leavewar')) { await G.dayOf(s, 'Falcon', '2026-12-10'); o.ranger149Day = await opened(s); o.ranger149Menu = await menuOf(s); await G.shot(s, 'G12-4-ranger-149-day', (await G.sheetBox(s)) || null); await s.page.keyboard.press('Escape'); await sleep(300); await s.page.keyboard.press('Escape') }
  // Hunter - 142 admin, Plan of 149, View of 150
  await G.pick(s, 142).catch(() => {})
  await G.as(s, 'ad2')
  await G.pick(s, 149)
  o.hunter149Pages = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page))
  const d = await G.oneDay(s, 'Falcon', '2026-12-10')
  o.hunter149 = d?.menu ? { menu: d.menu } : await G.sheet(s, 'one'); await G.shot(s, 'G12-5-hunter-149-postout-opens', await G.sheetBox(s))
  if (!d?.menu) { await G.pickDate(s, TT('po-date'), '2027-02-01'); await G.pressAt(s, TT('po-confirm'), 1200); o.hunterPosted = await G.noteNow(s); if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(300) } ; await G.users(s); o.hunterFalconTag = await G.tagOf(s, 'fal9') }
  await G.pick(s, 150)
  o.hunter150Pages = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page))
  await G.shot(s, 'G12-6-hunter-150-view', { x: 0, y: 0, w: 1536, h: 120 })
  G.row('G12 / F35 A10 roles', 'CHECK', { ...o, errs: s.errs }, ['G12-1-ranger-own-day.png', 'G12-2-ranger-other-day.png', 'G12-3-ranger-cinch-posted-day.png', 'G12-4-ranger-149-day.png', 'G12-5-hunter-149-postout-opens.png', 'G12-6-hunter-150-view.png'])
  await G.done(s)
}
if (want('g13')) {
  const s = await G.open('cards'); await G.signIn(s, 'ad'); const o = {}
  await G.pick(s, 150)
  // F15: the one-day door on Mako (150's only admin), today
  const d = await G.oneDay(s, 'Mako', '2026-12-10')
  o.f15open = d?.menu ? { menu: d.menu } : await G.sheet(s, 'one')
  if (!d?.menu) {
    await G.pickDate(s, TT('po-date'), '2026-12-04'); o.f15today = { ...(await G.sheet(s, 'one')), blocked: await G.textOf(s, 'po-blocked') }; await G.shot(s, 'G13-1-mako-oneday-today', await G.sheetBox(s))
    await s.page.keyboard.press('Escape'); await sleep(400); if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(300) }
  }
  // A11: his existing posting (4 Jan 27, Overseas) moved to today
  await G.dayOf(s, 'Mako', '2027-01-04')
  o.exist = await G.sheet(s, 'exist'); await G.shot(s, 'G13-2-mako-existing', await G.sheetBox(s))
  await G.pickDate(s, TT('postout-date'), '2026-12-04')
  o.existToday = { ...(await G.sheet(s, 'exist')), note: await G.noteNow(s) }; await G.shot(s, 'G13-3-mako-existing-today', await G.sheetBox(s))
  if (await G.boxOf(s, TT('postout-delete-go'))) { o.askDate = await G.textOf(s, 'postout-delete-ask'); await G.pressAt(s, TT('postout-delete-cancel'), 500) }
  if (await G.boxOf(s, TT('postout-cancel'))) await G.pressAt(s, TT('postout-cancel'), 500)
  await G.users(s); o.users150 = G.compact(await G.map(s)); o.makoRow = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && /Mako/.test(r.textContent)).map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)))
  await G.shot(s, 'G13-4-users150-held', { x: 700, y: 300, w: 836, h: 260 })
  // Delete on the held posting
  await G.dayOf(s, 'Mako', '2026-12-04')
  o.existAgain = { kind: await G.sheetOpen(s), ...(await G.sheet(s, 'exist')) }
  if (o.existAgain.kind === 'exist') {
    await G.pressAt(s, TT('postout-delete'), 800); o.delAsk = await G.textOf(s, 'postout-delete-ask'); o.delArmed = await G.sheet(s, 'exist'); await G.shot(s, 'G13-5-mako-delete-card', { x: 0, y: 0, w: 1536, h: 730 })
    await G.pressAt(s, TT('postout-delete-go'), 1000); o.delAfter = { kind: await G.sheetOpen(s), note: await G.noteNow(s), ...(await G.sheet(s, 'exist')) }; await G.shot(s, 'G13-6-mako-after-delete-press')
    if (await G.boxOf(s, TT('postout-cancel'))) await G.pressAt(s, TT('postout-cancel'), 500)
  }
  await G.users(s); o.users150afterDel = G.compact(await G.map(s)); o.makoRow2 = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && /Mako/.test(r.textContent)).map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)))
  // a second admin of 150: Kestrel's row on 150's page, his access to 150 made admin, saved
  const k = await s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person="kes9"]')].find(r => r.getBoundingClientRect().height > 1); if (!r) return null; r.setAttribute('data-gk', '1'); return true })
  if (k) {
    await G.bring(s, '.acc-row[data-gk="1"] .acc-tap', 900)
    o.kesEdit = await s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? [...ed.querySelectorAll('[aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + ':' + [...g.querySelectorAll('button[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(',')) : null })
    await G.shot(s, 'G13-7-kestrel-row-open')
    const adminBtn = '#page-admin .acc-edit [aria-label="Access to 150"] button[data-line="admin"]'
    if (await G.boxOf(s, adminBtn)) {
      await G.pressAt(s, adminBtn, 600)
      const save = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-gsave', '1'); return b.textContent.trim() })
      o.save = save; if (save) await G.pressAt(s, '[data-gsave="1"]', 1500)
      o.afterSaveNote = await G.noteNow(s)
    } else o.kesAdmin = 'no admin line for 150 on his row'
  } else o.kes = 'Kestrel not on 150 page'
  await sleep(1500)
  await G.adminCat(s, 'Squadrons'); await sleep(600); await G.users(s)
  o.users150afterAdmin = G.compact(await G.map(s)); await G.shot(s, 'G13-8-users150-after-second-admin')
  o.bell = await (async () => { await G.pressAt(s, '#notifyBell', 800); const l = await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /Posted out|held|waits|deleted|archived/i.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())); await s.page.keyboard.press('Escape'); return l })()
  G.row('G13 / F15 A11 last admin', 'CHECK', { ...o, errs: s.errs }, ['G13-1-mako-oneday-today.png', 'G13-2-mako-existing.png', 'G13-3-mako-existing-today.png', 'G13-4-users150-held.png', 'G13-5-mako-delete-card.png', 'G13-6-mako-after-delete-press.png', 'G13-7-kestrel-row-open.png', 'G13-8-users150-after-second-admin.png'])
  await G.done(s)
}
if (want('g14')) {
  // Kestrel (149's admin, Plan of 150) with the app opened at ?savefail: a valid posting saved
  const s = await G.open('cards', { suffix: '?savefail' }); await G.signIn(s, 'ad9'); const o = {}
  const d = await G.oneDay(s, 'Harrier', '2026-12-10')
  if (d && !d.menu) {
    await G.pickDate(s, TT('po-date'), '2027-02-01'); o.before = await G.sheet(s, 'one')
    await G.pressAt(s, TT('po-confirm'), 1500)
    o.after = { kind: await G.sheetOpen(s), note: await G.noteNow(s), band: await band(s), sheet: await G.sheet(s, 'one') }
    await G.shot(s, 'G14-1-posting-savefail')
    if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(400) }
  } else o.d = d
  await G.users(s); o.harrierTag = await G.tagOf(s, 'har9'); o.band2 = await band(s); await G.shot(s, 'G14-2-users-under-band', { x: 0, y: 0, w: 1536, h: 330 })
  // a squadron pick while the save has failed
  o.pick = await G.pick(s, 150); o.pickNote = await G.noteNow(s); o.afterPickPage = await s.page.evaluate(() => document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim()); await G.shot(s, 'G14-3-pick-while-failed')
  await s.page.keyboard.press('Escape'); await sleep(300)
  // Retry (the band's own button) - in this one tab every save is refused (D1666), so it can only fail again
  const retry = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^Retry/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-gretry', '1'); return b.textContent.trim() })
  o.retry = retry; if (retry) { await G.pressAt(s, '[data-gretry="1"]', 1500); o.afterRetry = { band: await band(s), note: await G.noteNow(s) } }
  G.row('G14 / A38 failed save (Kestrel posting)', 'CHECK', { ...o, errs: s.errs }, ['G14-1-posting-savefail.png', 'G14-2-users-under-band.png', 'G14-3-pick-while-failed.png'])
  await G.done(s)
  // Saber: an access change on Users at ?savefail
  const t = await G.open('cards', { suffix: '?savefail' }); await G.signIn(t, 'ad'); const p = {}
  await G.users(t)
  const r = await t.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person="casper"]')].find(r => r.getBoundingClientRect().height > 1); if (!r) return null; r.setAttribute('data-gr', '1'); return true })
  if (r) {
    await G.bring(t, '.acc-row[data-gr="1"] .acc-tap', 900)
    p.lines = await t.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? [...ed.querySelectorAll('[aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + ':' + [...g.querySelectorAll('button[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(',')) : null })
    const vb = '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]'
    if (await G.boxOf(t, vb)) {
      await G.pressAt(t, vb, 500)
      const save = await t.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-gsave', '1'); return b.textContent.trim() })
      if (save) await G.pressAt(t, '[data-gsave="1"]', 1500)
      p.after = { band: await band(t), note: await G.noteNow(t) }
      await G.shot(t, 'G14-4-access-save-savefail')
      p.topRow = await t.page.evaluate(() => { const a = document.getElementById('accTop')?.getBoundingClientRect(); const bs = [...document.querySelectorAll('body *')].filter(e => /Not saved/.test(e.textContent) && e.children.length < 4 && e.getBoundingClientRect().width > 1).map(e => e.getBoundingClientRect()).map(r => [Math.round(r.top), Math.round(r.bottom)]); return { accTop: a ? [Math.round(a.top), Math.round(a.bottom)] : null, band: bs } })
    } else p.view = 'no view line for 149'
  }
  G.row('G14 / A38 failed save (Saber access)', 'CHECK', { ...p, errs: t.errs }, ['G14-4-access-save-savefail.png'])
  await G.done(t)
}
G.dump('g-e' + (ONLY ? '-' + ONLY.replace(/,/g, '') : '') + '.json')
await G.closeAll()
