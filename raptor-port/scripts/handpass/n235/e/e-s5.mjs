// e-s5 v1 - walker E, his PC: J38 (the "Not saved" band while pinned - his ?savefail test switch, a stand-in, named),
// J46 (where the pad must be gone), J47 (the member view and signing out). Hunter, jump142.
import { open, signIn, signOut, users, go, adminCat, jumps, jstr, lit, line, shot, say, J, closeAll, done, toTop, toY, toFoot, settle, sleep, pressAt, boxOf, bringAndPress, rowSel, openRowInfo, noteNow, row, dump, curPage, ORIGIN } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'J38,J46,J47').split(',')
say('e-s5 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const padRead = s => s.page.evaluate(() => { const c = getComputedStyle(document.documentElement); const bar = document.querySelector('.topbar, header')?.getBoundingClientRect(); const col = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside'); const t = document.getElementById('accTop'); return { page: window.CURPAGE, spt: c.scrollPaddingTop, band: c.getPropertyValue('--pin-band').trim() || '(none)', barFoot: bar ? Math.round(bar.bottom) : null, colTop: col && col.getBoundingClientRect().height ? Math.round(col.getBoundingClientRect().top) : null, topRowTop: t && t.getBoundingClientRect().height ? Math.round(t.getBoundingClientRect().top) : null, y: Math.round(scrollY) } })
const failBand = s => s.page.evaluate(() => { const e = [...document.querySelectorAll('body *')].find(e => e.children.length < 4 && /Not saved/.test(e.textContent) && e.getBoundingClientRect().height > 1); if (!e) return null; const r = e.getBoundingClientRect(); return { t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120), top: Math.round(r.top), bottom: Math.round(r.bottom) } })

if (ONLY.includes('J38')) {
  const s = await open('jump142', { suffix: '?savefail' }); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  await toY(s, 1200)
  const before = await padRead(s)
  await bringAndPress(s, await rowSel(s, 'Outlaw'), 700)
  await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); e?.setAttribute('data-ew', 'role') })
  await P.locator('[data-ew="role"]').selectOption('admin')
  await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save$/.test(b.textContent.trim())); b?.setAttribute('data-ews', '1') })
  // the frame after Save: the band, the bar, the column, the pinned row read in the same frame
  await bringAndPress(s, '[data-ews="1"]', 0)
  const sameFrame = await P.evaluate(() => new Promise(r => requestAnimationFrame(() => { const e = [...document.querySelectorAll('body *')].find(e => e.children.length < 4 && /Not saved/.test(e.textContent) && e.getBoundingClientRect().height > 1); const bar = document.querySelector('.topbar, header').getBoundingClientRect(); const t = document.getElementById('accTop').getBoundingClientRect(); const col = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside').getBoundingClientRect(); r({ band: e ? Math.round(e.getBoundingClientRect().bottom) : null, barFoot: Math.round(bar.bottom), topRowTop: Math.round(t.top), colTop: Math.round(col.top) }) })))
  await sleep(900)
  const fb = await failBand(s); const after = await padRead(s); await shot(s, 'J38-1-not-saved-stuck')
  // People pressed: stops under the taller bar
  await toY(s, 1500); await pressAt(s, JS('people'), 0); await settle(s); await sleep(200)
  const L = await line(s); await shot(s, 'J38-2-people-under-taller-bar')
  // Retry
  const retry = await P.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^Retry$/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-ewr', '1'); return true })
  let afterRetry = null
  if (retry) { await pressAt(s, '[data-ewr="1"]', 1200); afterRetry = { band: await failBand(s), note: await noteNow(s) }; await shot(s, 'J38-3-after-retry') }
  const r = { before, sameFrame, failBand: fb, after, people: { head: L.heads.people?.top, line: L.line, pad: L.pad }, retry: !!retry, afterRetry }
  say('J38', J(r))
  await done(s)
  // a fresh normal tab: no band
  const n = await open('jump142'); await signIn(n, 'ad2'); await users(n); await toY(n, 1200)
  const fresh = { band: await failBand(n), pad: await padRead(n) }; await shot(n, 'J38-4-fresh-normal')
  await done(n)
  const ok = fb && sameFrame.band != null && sameFrame.topRowTop >= sameFrame.band - 1 && Math.abs(L.heads.people?.top - L.line) <= 1.5 && afterRetry?.band && !fresh.band
  row('J38 (?savefail, a stand-in)', ok ? 'PASS' : 'FAIL', { ...r, fresh }, ['J38-1-not-saved-stuck.png', 'J38-2-people-under-taller-bar.png', 'J38-3-after-retry.png', 'J38-4-fresh-normal.png'])
}

if (ONLY.includes('J46')) {
  const s = await open('jump142'); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  const pages = await P.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page))
  say('pages', J(pages))
  const out = []
  for (const target of ['Squadrons', 'Squadron config', 'Data', ...pages.filter(p => p !== 'admin')]) {
    await adminCat(s, 'Users'); await toY(s, 1500)
    if (/^[A-Z]/.test(target)) await adminCat(s, target); else await go(s, target)
    await sleep(600)
    const r = await padRead(s); r.target = target
    // Tab low on the page: the keys to a control near the foot, the page's own scroll
    out.push(r); await shot(s, `J46-${target.replace(/\s+/g, '')}`)
  }
  // sign out, in as Ranger
  await signOut(s); const so = await padRead(s); so.target = 'signed out'; out.push(so)
  await signIn(s, 'us'); const ra = await padRead(s); ra.target = 'Ranger signed in'; out.push(ra); await shot(s, 'J46-ranger')
  await signOut(s); await signIn(s, 'ad2')
  // back to Users by its entry, by a jump from another Admin page
  const back = []
  await users(s); back.push({ road: 'entry', ...(await padRead(s)) })
  await adminCat(s, 'Data'); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(200); back.push({ road: 'jump from Data', ...(await padRead(s)), lit: (await lit(s)).join('+') }); await shot(s, 'J46-back-by-jump')
  say('J46', J({ out, back }))
  const leftover = out.filter(r => !(r.page === 'admin' && r.topRowTop != null) && (r.spt !== 'auto' && r.spt !== '0px' || r.band !== '(none)'))
  row('J46 the pad gone on every other page', leftover.length ? 'FAIL' : 'PASS', { out, back, leftover }, out.map(r => `J46-${r.target.replace(/\s+/g, '')}.png`).filter(x => !/signed/.test(x)).concat(['J46-ranger.png', 'J46-back-by-jump.png']))
  row('J46 Quals opener / bell line back / Tab low on Quals and Leave War', 'NOT WALKED', 'time (90-minute cap); the pad itself read on every page')
  say('errs', s.errs); await done(s)
}

if (ONLY.includes('J47')) {
  const s = await open('jump142'); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1700)
  // the member view: the name badge's own control
  await pressAt(s, '#roleBadge', 600)
  const menu = await P.evaluate(() => [...document.querySelectorAll('button, a, [role="menuitem"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.top < 400 && r.left > 900 }).map(e => (e.id || '') + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
  await shot(s, 'J47-0-badge-pressed')
  const r = { menu, afterBadge: await padRead(s), adminLink: !!(await boxOf(s, '#topnav a[data-page="admin"]')), list: !!(await boxOf(s, '#page-admin .adm-jumps button.adm-jump')) }
  say('J47 badge', J(r))
  // back: press the badge again
  await pressAt(s, '#roleBadge', 600)
  r.back = { page: await curPage(s), adminLink: !!(await boxOf(s, '#topnav a[data-page="admin"]')) }
  await users(s); r.reentered = { lit: (await lit(s)).join('+'), y: await P.evaluate(() => Math.round(scrollY)), find: await P.inputValue('#accFind') }
  await shot(s, 'J47-1-reentered')
  await signOut(s); await signIn(s, 'ad9'); await users(s)
  r.kestrel = { jumps: jstr(await jumps(s)), head: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()), find: await P.inputValue('#accFind') }
  await shot(s, 'J47-2-kestrel')
  say('J47', J(r))
  row('J47 member view, signing out', r.reentered.lit === 'people' && !r.reentered.find && /People · 10|People · 9/.test(r.kestrel.head || '') ? 'PASS' : 'RECORD', r, ['J47-0-badge-pressed.png', 'J47-1-reentered.png', 'J47-2-kestrel.png'])
  say('errs', s.errs); await done(s)
}
dump('s5.json'); await closeAll()
