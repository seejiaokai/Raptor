// f-s2 v1 - walker F: F-3 (F61, `world`), F-5 (F63), F-6 (F64), F-7 (F65, F67) on `cards`. Hunter, his PC.
import * as L from './f-lib.mjs'
import { toPage, search, jumpFrom, brief } from './f-jump.mjs'
import { postOut, sgToday } from './f-post.mjs'
const { say, J } = L
say('f-s2 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const P = s => s.page
const findVal = s => s.page.evaluate(() => document.querySelector('#accFind')?.value ?? null)
const filterLabel = s => s.page.evaluate(() => document.querySelector('#accFilter')?.textContent.replace(/\s+/g, ' ').trim() ?? null)
const addOpen = s => s.page.evaluate(() => { const e = document.getElementById('accAddBlock'); return !!e && e.getBoundingClientRect().height > 1 })

// ---- F61: a group truly empty (`world`, 142: nobody leaving or joining)
if (want('f61')) {
  const s = await L.open('world')
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    await L.assertWhole(s, { people: 'People · 61', n: 2 })
    const u0 = L.jstr(await L.jumps(s))
    await search(s, 'outlaw'); const u1 = L.jstr(await L.jumps(s))
    await toPage(s, 'Squadrons'); const p1 = L.jstr(await L.jumps(s))
    const c = await L.column(s); await L.shot(s, 'F61-1-world-squadrons-search', { x: c.x, y: c.y, w: c.w + 10, h: c.h })
    await L.adminCat(s, 'Users'); await search(s, ''); await toPage(s, 'Squadrons'); const p0 = L.jstr(await L.jumps(s))
    await L.shot(s, 'F61-2-world-squadrons-nosearch', { x: c.x, y: c.y, w: c.w + 10, h: c.h })
    say('F61 jumps: users no search:', u0, '| users "outlaw":', u1, '| Squadrons with "outlaw" left:', p1, '| Squadrons no search:', p0)
    // a man posted out on the Leave War, then straight to Admin (Squadrons was the last Admin page seen)
    const r = await postOut(s, 'Outlaw', 'overseas', '2027-03-01', sgToday())
    await L.go(s, 'admin'); await L.sleep(800)
    const landedOn = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1 && (b.classList.contains('on') || b.getAttribute('aria-current'))).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
    const usersShown = await s.page.evaluate(() => (document.getElementById('accPeopleHead')?.getBoundingClientRect().height || 0) > 0)
    const p2 = L.jstr(await L.jumps(s))
    await L.shot(s, 'F61-3-after-post-admin', { x: c.x, y: c.y, w: c.w + 10, h: c.h })
    let o = null
    if (!usersShown) o = await jumpFrom(s, 'outgoing', { pic: 'F61-4-outgoing', wantWhole: 'People · 60' })
    const m = L.compact(await L.map(s))
    say('F61 after post:', J({ posted: r, adminOpensOn: landedOn, usersShown, jumps: p2, jump: o && brief(o), map: m }))
    L.row('F61', (!u0.includes('outgoing') && !u0.includes('incoming') && p0 === u0.replace('*', '') && !usersShown && /outgoing:Outgoing 1/.test(p2) && o?.ok) ? 'PASS' : 'FAIL', { u0, u1, p1, p0, adminOpensOn: landedOn, usersShown, p2, jump: o && brief(o), map: m, errs: s.errs }, ['F61-1-world-squadrons-search.png', 'F61-2-world-squadrons-nosearch.png', 'F61-3-after-post-admin.png', 'F61-4-outgoing-stop.png'])
  } finally { await L.done(s) }
}

// ---- F63, F64, F65, F67 on `cards`
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
  if (want('f63')) {
    // a Filter tick left on, no search: Filter -> Pilots
    await L.pressAt(s, '#accFilter', 400)
    const ok = await s.page.evaluate(() => { const l = [...document.querySelectorAll('#accFilterPanel button')].find(l => /^\s*Pilots\s*$/.test(l.textContent)); if (!l) return false; l.setAttribute('data-fw', 'pil'); return true })
    if (ok) await L.pressAt(s, '[data-fw="pil"]', 500)
    await s.page.keyboard.press('Escape'); await L.sleep(400)
    const fl0 = await filterLabel(s), m0 = L.compact(await L.map(s)), j0 = L.jstr(await L.jumps(s))
    await L.shot(s, 'F63-1-users-pilots-tick')
    say('F63 users with Pilots:', fl0, '|', j0, '|', m0)
    const out = []
    for (const k of ['people', 'outgoing', 'incoming', 'others']) {
      await toPage(s, 'Squadrons')
      const jp = L.jstr(await L.jumps(s))
      const o = await jumpFrom(s, k, { pic: `F63-2-tick-${k}` })
      out.push({ k, onPage: jp, filter: await filterLabel(s), map: L.compact(await L.map(s)), r: brief(o) })
    }
    say('F63 tick only:', J(out))
    // a tick AND a search together
    await search(s, 'cinc'); const j1 = L.jstr(await L.jumps(s)); const m1 = L.compact(await L.map(s))
    await L.shot(s, 'F63-3-users-tick-and-cinc')
    await toPage(s, 'Squadrons'); const jp1 = L.jstr(await L.jumps(s))
    const o2 = await jumpFrom(s, 'incoming', { pic: 'F63-4-tick-cinc-incoming' })
    const both = { onUsers: j1, mapUsers: m1, onPage: jp1, after: brief(o2), filter: await filterLabel(s), map: L.compact(await L.map(s)) }
    say('F63 tick+search:', J(both))
    L.row('F63 (S4)', 'SHOW HIM', { tickOnly: out, tickAndSearch: both }, ['F63-1-users-pilots-tick.png', 'F63-2-tick-outgoing-stop.png', 'F63-2-tick-incoming-stop.png', 'F63-3-users-tick-and-cinc.png', 'F63-4-tick-cinc-incoming-stop.png'])
    // clear the tick for the next steps: Filter -> Clear all
    await L.pressAt(s, '#accFilter', 400)
    const ca = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /Clear all/.test(b.textContent)); if (!b) return false; b.setAttribute('data-fw', 'ca'); return true })
    if (ca) await L.pressAt(s, '[data-fw="ca"]', 400)
    await s.page.keyboard.press('Escape'); await L.sleep(300)
    say('F63 cleared:', await filterLabel(s))
  }
  if (want('f64')) {
    await search(s, '')
    // open a 142 man's row (Rune if he is on the page), pick an access choice not lit, never save
    let who = null
    for (const cs of ['Rune', 'Outlaw']) { if (await L.rowSel(s, cs)) { who = cs; break } }
    const sel = await L.rowSel(s, who)
    await L.bringAndPress(s, sel, 600)
    const r0 = await L.openRowInfo(s)
    const picked = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit [aria-label^="Access to"] button')].find(b => b.getBoundingClientRect().width > 1 && b.getAttribute('aria-pressed') !== 'true' && !b.disabled); if (!b) return null; b.setAttribute('data-fw', 'pick'); return (b.closest('[aria-label]').getAttribute('aria-label')) + ':' + (b.dataset.line || b.textContent.trim()) })
    if (picked) await L.bringAndPress(s, '[data-fw="pick"]', 500)
    const r1 = await L.openRowInfo(s)
    await L.shot(s, 'F64-1-row-open-unsaved')
    await L.typeFind(s, who.slice(0, 3).toLowerCase())
    const rs = await L.openRowInfo(s); const ms = L.compact(await L.map(s))
    await L.shot(s, 'F64-2-searched')
    await toPage(s, 'Squadron config')
    const note = await L.noteNow(s); const cur = await L.curPage(s)
    const onPage = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1 && (b.classList.contains('on') || b.getAttribute('aria-current'))).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
    await L.shot(s, 'F64-3-away-on-squadron-config')
    const o = await jumpFrom(s, 'incoming', { pic: 'F64-4-incoming' })
    const r2 = await L.openRowInfo(s)
    const inView = r2 ? await s.page.evaluate(t => t >= 0 && t < innerHeight, r2.top) : null
    say('F64', J({ who, picked, r0, r1, searched: rs, mapSearched: ms, guardNote: note, landedPage: onPage, jump: brief(o), rowAfter: r2, rowInView: inView }))
    L.row('F64 (S4)', 'SHOW HIM', { who, picked, unsavedBefore: r1?.unsaved, guardNote: note || '(none)', jump: brief(o), rowAfter: r2, rowInView: inView }, ['F64-1-row-open-unsaved.png', 'F64-2-searched.png', 'F64-3-away-on-squadron-config.png', 'F64-4-incoming-stop.png'])
    // put the row back: Cancel
    const cb = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!e) return false; e.setAttribute('data-fw', 'cancel'); return true })
    if (cb) await L.bringAndPress(s, '[data-fw="cancel"]', 500)
    say('F64 cancelled, row open now:', J(await L.openRowInfo(s)))
  }
  if (want('f65')) {
    await L.toTop(s); await search(s, '')
    await L.pressAt(s, '#accAddOpen', 600)
    const f = await s.page.evaluate(() => { const i = [...document.querySelectorAll('#accAddBlock input')].find(i => i.getBoundingClientRect().width > 1 && (i.type === 'text' || !i.type)); if (!i) return null; i.setAttribute('data-fw', 'add1'); return i.id || i.name || i.placeholder })
    if (f) { await L.pressAt(s, '[data-fw="add1"]', 200); await s.page.keyboard.type('Walkf', { delay: 30 }) }
    const addOpen0 = await addOpen(s); await L.shot(s, 'F65-1-add-half-typed')
    // the search with the form open
    let typed = null
    const fb = await L.boxOf(s, '#accFind')
    if (fb) { await L.typeFind(s, 'cinc'); typed = await findVal(s) }
    await L.shot(s, 'F65-2-add-plus-search')
    const jU = L.jstr(await L.jumps(s))
    await toPage(s, 'Data')
    const jp = L.jstr(await L.jumps(s))
    const o = await jumpFrom(s, 'outgoing', { pic: 'F65-3-outgoing' })
    const afterVal = await s.page.evaluate(() => document.querySelector('[data-fw="add1"]')?.value ?? [...document.querySelectorAll('#accAddBlock input')].map(i => i.value).join('|'))
    const m = L.compact(await L.map(s))
    say('F65', J({ field: f, addOpen0, searchTyped: typed, jumpsUsers: jU, jumpsPage: jp, jump: brief(o), addOpenAfter: await addOpen(s), formValue: afterVal, map: m }))
    L.row('F65', (await addOpen(s)) && /Walkf/.test(afterVal || '') ? 'RECORD' : 'FAIL', { field: f, searchTyped: typed, jumpsPage: jp, jump: brief(o), addOpenAfter: await addOpen(s), formValue: afterVal, map: m }, ['F65-1-add-half-typed.png', 'F65-2-add-plus-search.png', 'F65-3-outgoing-first.png', 'F65-3-outgoing-stop.png'])
    // close the form by its own Cancel
    const cb = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!e) return false; e.setAttribute('data-fw', 'acancel'); return true })
    if (cb) await L.bringAndPress(s, '[data-fw="acancel"]', 500)
    say('F65 add closed:', !(await addOpen(s)))
  }
  if (want('f67')) {
    await search(s, 'cinc')
    await toPage(s, 'Squadrons')
    const jp = L.jstr(await L.jumps(s))
    await L.adminCat(s, 'Users'); await L.sleep(500)
    const v = await findVal(s); const ju = L.jstr(await L.jumps(s)); const m = L.compact(await L.map(s))
    const c = await L.column(s)
    await L.shot(s, 'F67-1-users-entry-after-cinc')
    say('F67', J({ onSquadrons: jp, afterUsersEntry: { find: v, jumps: ju, map: m } }))
    L.row('F67 (S4)', 'SHOW HIM', { onSquadrons: jp, find: v, jumps: ju, map: m }, ['F67-1-users-entry-after-cinc.png'])
    await search(s, '')
  }
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
L.dump('f-s2-rows.json')
