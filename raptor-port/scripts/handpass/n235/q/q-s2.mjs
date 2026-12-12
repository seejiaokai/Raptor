// q-s2 v1 - walker Q: J03 (a phone's other Admin pages, iP and PC200: Squadrons' place form, a template window, a Data
// period's calendar - each opener and closer pressed; no jumps, no stopping pad), J46 (iP: where the pad must be gone, and
// back), J47 (iP: the member view and signing out). ONLY env: j03,j46,j47.
import { open, signIn, go, users, adminEntries, adminCat, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollToY, toTop, toFoot, frames, row, dump, mark, boxOf, vis, curPage, map, compact } from './q-lib.mjs'
say('q-s2 v1')
const ONLY = process.env.ONLY || 'j03,j46,j47'
const want = k => ONLY.split(',').includes(k)
const pad = s => s.page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return { spt: cs.scrollPaddingTop, band: cs.getPropertyValue('--pin-band') || '', jumps: [...document.querySelectorAll('.od-jumps > button.od-jump, .adm-jumps button.adm-jump')].filter(b => b.getBoundingClientRect().width > 1).length, top: !!document.querySelector('#accTop .od-topwrap') && document.querySelector('#accTop .od-topwrap').getBoundingClientRect().width > 1 } })
const openPanels = s => s.page.evaluate(() => [...document.querySelectorAll('.modal, .sheet, [role=dialog], .dbox-pop, .cal, .datepop, .rp-pop, .tplwin, .ovl')].filter(e => e.getBoundingClientRect().width > 1 && getComputedStyle(e).display !== 'none').map(e => (e.id || e.className).toString().slice(0, 40)))
async function closeDrawer(s) { for (let i = 0; i < 3 && await vis(s, '#drawerNav').count(); i++) { await s.page.keyboard.press('Escape').catch(() => {}); await sleep(300); if (await vis(s, '#drawerNav').count()) { const vw = await s.page.evaluate(() => innerWidth); await s.page.touchscreen?.tap(vw - 8, 300).catch(() => {}); await sleep(500) } } }

if (want('j03')) for (const P of ['iP', 'PC200']) {
  const s = await open('jump142', { P }); const vw = s.S.w, vh = s.S.h
  try {
    await signIn(s, 'ad2'); await go(s, 'admin'); await sleep(400)
    const first = await adminEntries(s); const p0 = await pad(s); await shot(s, `J03-${P}-0-first-screen`, null, 'css')
    const out = { first, firstPad: p0 }
    // Squadrons: open 142, its place list, + New place, Cancel
    await adminCat(s, 'Squadrons', `J03-${P}-1-squadrons`); out.sq = await pad(s)
    const sq = await mark(s, '#page-admin button.acc-main', '^142', 'sq142')
    if (sq) { const t = await tapAt(s, sq, `J03-${P}-2-sq142-open`, 700); out.sqOpen = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 28))) }
    const np = await mark(s, '#page-admin button', 'New place', 'np')
    if (np) {
      await bringAndTap(s, np, `J03-${P}-3-new-place`, 700)
      out.placeForm = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin input, #page-admin button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.placeholder || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24)))
      const cx = await mark(s, '#page-admin button', '^Cancel$', 'npcx'); if (cx) { await bringAndTap(s, cx, `J03-${P}-4-new-place-cancel`, 600); out.placeCancelled = !(await mark(s, '#page-admin button', '^Cancel$', 'npcx2')) }
    } else out.placeForm = 'no "+ New place" button seen'
    out.sqAfter = await pad(s)
    // back (‹), Squadron config: Day templates… then its Done
    await toTop(s); await adminCat(s, 'Squadron config', `J03-${P}-5-config`); out.cfg = await pad(s)
    const dt = '#admDayTpl'
    if (await boxOf(s, dt)) {
      await bringAndTap(s, dt, `J03-${P}-6-day-templates-open`, 800)
      const y0 = await s.page.evaluate(() => scrollY)
      out.tplOpen = await s.page.evaluate(() => { const d = [...document.querySelectorAll('[role=dialog], .modal, .tplwin, .sheet, .ovl, dialog')].find(e => e.getBoundingClientRect().width > 1); return d ? { cls: (d.id || d.className).toString().slice(0, 40), top: Math.round(d.getBoundingClientRect().top), h: Math.round(d.getBoundingClientRect().height), btns: [...d.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 16)).slice(0, 14) } : null })
      const dn = await mark(s, '[role=dialog] button, .modal button, dialog button, .sheet button, .ovl button', '^Done$', 'tpldone') || await mark(s, 'button', '^Done$', 'tpldone')
      if (dn) { await tapAt(s, dn, `J03-${P}-7-day-templates-done`, 700) }
      out.tplClosed = !(await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, .tplwin, .sheet, .ovl, dialog')].some(e => e.getBoundingClientRect().width > 1)))
      out.tplPageMoved = (await s.page.evaluate(() => scrollY)) - y0
    }
    out.cfgAfter = await pad(s)
    // Data: "A specific date" (the select picked by the driver - an iPhone's picker wheel cannot be driven), its calendar
    await toTop(s); await adminCat(s, 'Data', `J03-${P}-8-data`); out.data = await pad(s)
    await s.page.selectOption('#admWipeMode', { index: 1 }).catch(e => say('  select', String(e).slice(0, 80)))
    await sleep(400)
    const dbox = '#admWipeDate'
    if (await boxOf(s, dbox)) {
      const b0 = await boxOf(s, dbox)
      await bringAndTap(s, dbox, `J03-${P}-9-data-calendar-open`, 700)
      out.calOpen = await s.page.evaluate(() => { const c = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 150 && r.height > 150 && /cal|pop|pick/i.test(String(e.className)) }).map(e => ({ cls: String(e.className).slice(0, 40), top: Math.round(e.getBoundingClientRect().top), h: Math.round(e.getBoundingClientRect().height) })); return c.slice(0, 3) })
      out.dateboxTop = [Math.round(b0.y), Math.round((await boxOf(s, dbox))?.y ?? -1)]
      // close: the datebox again
      await tapAt(s, dbox, `J03-${P}-10-data-calendar-close`, 600)
      out.calAfterClose = await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 150 && r.height > 150 && /cal|pop|pick/i.test(String(e.className)) }).length)
      out.wipeMode = await s.page.evaluate(() => document.querySelector('#admWipeMode').selectedOptions[0]?.textContent)
    }
    out.dataAfter = await pad(s)
    // back to the first screen
    await toTop(s); const bk = await boxOf(s, '#page-admin .adm-back'); if (bk) await tapAt(s, '#page-admin .adm-back', `J03-${P}-11-back-first`, 600)
    out.backFirst = { entries: await adminEntries(s), pad: await pad(s) }
    const noJumps = [out.firstPad, out.sq, out.sqAfter, out.cfg, out.cfgAfter, out.data, out.dataAfter, out.backFirst.pad].every(p => p.jumps === 0 && !p.top && (p.spt === 'auto' || p.spt === '0px') && !p.band.trim())
    row(`J03 ${P}`, out.first.length !== 4 ? 'NOT REACHED' : noJumps && s.errs.length === 0 ? 'PASS' : 'FAIL', { ...out, errs: s.errs }, [`J03-${P}-0-first-screen.png`, `J03-${P}-1-squadrons.png`, `J03-${P}-2-sq142-open.png`, `J03-${P}-3-new-place.png`, `J03-${P}-4-new-place-cancel.png`, `J03-${P}-6-day-templates-open.png`, `J03-${P}-7-day-templates-done.png`, `J03-${P}-9-data-calendar-open.png`, `J03-${P}-10-data-calendar-close.png`, `J03-${P}-11-back-first.png`])
  } catch (e) { say('ERROR J03', P, String(e).slice(0, 400)); row(`J03 ${P}`, 'ERROR', String(e)) }
  await done(s)
}

if (want('j46') || want('j47')) {
  const s = await open('jump142', { P: 'iP' })
  try {
    await signIn(s, 'ad2'); await go(s, 'admin'); await users(s); await assertWhole(s)
    const P = s.page
    if (want('j46')) {
      const out = []
      const visit = async (name, fn) => { await scrollToY(s, 1500); const stuck = (await band(s)).stuck; await fn(); await sleep(500); const p = await pad(s); await shot(s, `J46-iP-${name}`, null, 'css'); out.push({ name, fromStuck: stuck, page: await curPage(s), ...p }); await go(s, 'admin'); await users(s) }
      await visit('admin-first', async () => { await toTop(s); await tapAt(s, '#page-admin .adm-back', null, 600) })
      // stuck users -> back arrow is scrolled away: the drawer's Admin link to the first screen is the road from mid-list
      for (const c of ['Squadrons', 'Squadron config', 'Data']) await visit(c.replace(' ', '-'), async () => { await adminCat(s, c) })
      for (const pg of ['editsched', 'viewsched', 'inputs', 'quals', 'logic', 'leavewar', 'tracker', 'help']) await visit(pg, async () => { await go(s, pg) })
      // back to Users by its entry (from Data) - the pad back once, the first frame
      await adminCat(s, 'Data'); await sleep(300)
      await adminCat(s, 'Users', 'J46-iP-back-users'); await frames(s, 1)
      const back = await pad(s); const ln = await line(s)
      const okGone = out.every(o => o.jumps === 0 && !o.top && (o.spt === 'auto' || o.spt === '0px') && !o.band.trim())
      row('J46 iP', okGone && back.jumps === 4 && ln.line === 150 ? 'PASS' : 'FAIL', { gone: out.map(o => `${o.name}:${o.page}:${o.spt}|${o.band.trim() || '-'}|j${o.jumps}`), back: { ...back, line: ln.line, spt: ln.spt, band: ln.band } }, [...out.map(o => `J46-iP-${o.name}.png`), 'J46-iP-back-users-tap.png', 'J46-iP-back-users.png'])
    }
    if (want('j47')) {
      // Incoming held mid-list, then the member view
      await toTop(s); await tapAt(s, '.od-jumps > button.od-jump[data-jump="incoming"]', 'J47-iP-1-incoming', 900); await settle(s)
      const held = (await lit(s)).join('+')
      await P.evaluate(() => { const f = document.querySelector('#accFind'); }) // (no search typed: the brief's "no old search" read below)
      await tapAt(s, '#burger', 'J47-iP-2-drawer', 700)
      await tapAt(s, '#drawerRole', 'J47-iP-3-member-view', 1200)
      const m1 = { page: await curPage(s), adminLink: await P.evaluate(() => !![...document.querySelectorAll('#drawerNav a[data-page="admin"]')].find(a => a.getBoundingClientRect().width > 1)), list: await P.evaluate(() => [...document.querySelectorAll('.od-jumps > button.od-jump, .adm-jumps button.adm-jump, #admUsers')].filter(e => e.getBoundingClientRect().width > 1).length) }
      await tapAt(s, '#burger', 'J47-iP-4-drawer-member', 700)
      m1.drawerAdmin = await P.evaluate(() => !![...document.querySelectorAll('#drawerNav a[data-page="admin"]')].find(a => a.getBoundingClientRect().width > 1))
      m1.roleBtn = await P.evaluate(() => document.querySelector('#drawerRole')?.textContent.trim())
      await tapAt(s, '#drawerRole', 'J47-iP-5-back-admin-view', 1200)
      const m2 = { page: await curPage(s) }
      await go(s, 'admin'); await sleep(300)
      m2.first = await adminEntries(s); m2.jumpsOnFirst = (await jumps(s)).length
      await adminCat(s, 'Users', 'J47-iP-6-users-fresh'); await settle(s)
      const b = await band(s); m2.users = { y: b.y, lit: (await lit(s)).join('+'), find: await P.evaluate(() => document.querySelector('#accFind')?.value) }
      // sign out, in as Kestrel
      await tapAt(s, '#burger', null, 700); await tapAt(s, '#drawerLogout', 'J47-iP-7-logout', 1200)
      await signIn(s, 'ad9'); await go(s, 'admin'); await sleep(300)
      const k = { first: await adminEntries(s), jumps: (await jumps(s)).length }
      await adminCat(s, 'Users', 'J47-iP-8-kestrel-users'); await settle(s)
      k.users = { head: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()), jumps: jstr(await jumps(s)), y: (await band(s)).y, map: compact(await map(s)).slice(0, 300) }
      const ok = held === 'incoming' && m1.page === 'viewsched' && !m1.drawerAdmin && m2.page === 'viewsched' && m2.jumpsOnFirst === 0 && m2.users.y === 0 && m2.users.lit === 'people' && !m2.users.find && k.jumps === 0 && /People · 10/.test(k.users.head || '') && !/Cinch|Basher/.test(k.users.map)
      row('J47 iP', ok ? 'PASS' : 'RECORD', { held, m1, m2, k, errs: s.errs }, ['J47-iP-1-incoming.png', 'J47-iP-3-member-view.png', 'J47-iP-4-drawer-member.png', 'J47-iP-5-back-admin-view.png', 'J47-iP-6-users-fresh.png', 'J47-iP-8-kestrel-users.png'])
    }
  } catch (e) { say('ERROR J46/47', String(e).slice(0, 400)); row('J46/J47 iP', 'ERROR', String(e)) }
  await done(s)
}
dump('q-s2.json'); await closeAll()
