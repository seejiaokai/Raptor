// f-s1 v2 - walker F: F-1 (F59, A23), F-2 (F60), F-4 (F62). Hunter on 142, `cards`, his PC (Chromium started at 1.25,
// 1536x730). Each search typed on Users, each other Admin page read off the column, each of the four jumps pressed there.
import * as L from './f-lib.mjs'
import { PAGES, toPage, search, jumpFrom, brief } from './f-jump.mjs'
const { say, J } = L
say("f-s1 v2 (v2: a missing semicolon fixed; ONLY=f62 runs F62 alone)")
const s = await L.open('cards')
const P = s.page
try {
  await L.signIn(s, 'ad2')
  await L.users(s)
  await L.assertWhole(s)
  if (process.env.ONLY !== 'f62') {
  const KS = ['people', 'outgoing', 'incoming', 'others']
  const SEARCHES = [['cinc', 'F59/A23 cinc (Outgoing only)'], ['zzzz', 'F60 zzzz (nobody)'], ['   ', 'F60 spaces only'], ['heron', 'A23 heron (a foreign fold man)']]
  const all = []
  for (const [str, label] of SEARCHES) {
    const tag = str.trim() || 'spaces'
    for (const page of PAGES) {
      const ptag = page.replace(/\s+/g, '').toLowerCase()
      for (const k of KS) {
        await search(s, str)
        const onUsers = L.jstr(await L.jumps(s))
        const mapU = L.compact(await L.map(s))
        await toPage(s, page)
        const onPage = await L.jumps(s)
        const first = k === 'people'
        if (first) { const c = await L.column(s); await L.shot(s, `F59-${tag}-${ptag}-0-column`, { x: c.x, y: c.y, w: c.w + 10, h: c.h }) }
        const o = await jumpFrom(s, k, { pic: (str === 'cinc' || page === 'Squadrons') ? `F59-${tag}-${ptag}-${k}` : null })
        o.search = str; o.page = page; o.onUsers = onUsers; o.mapU = first ? mapU : undefined; o.onPage = L.jstr(onPage)
        all.push(o)
        say(`  [${label}] ${page} -> ${brief(o)} | on page: ${o.onPage} | on Users before: ${onUsers}`)
        if (first) say('    Users with search:', mapU)
      }
    }
  }
  const bad = all.filter(o => !o.ok)
  L.row('F59 + A23 (cinc, heron; 3 pages x 4 jumps)', all.filter(o => ['cinc', 'heron'].includes(o.search)).every(o => o.ok) ? 'PASS' : 'FAIL', all.filter(o => ['cinc', 'heron'].includes(o.search)).filter(o => !o.ok).map(brief).join(' ; ') || '24 of 24 ok')
  L.row('F60 (zzzz, spaces; 3 pages x 4 jumps)', all.filter(o => ['zzzz', '   '].includes(o.search)).every(o => o.ok) ? 'PASS' : 'FAIL', all.filter(o => ['zzzz', '   '].includes(o.search)).filter(o => !o.ok).map(brief).join(' ; ') || '24 of 24 ok')
  ;(await import('node:fs')).writeFileSync(L.TMP + '/f-s1-all.json', J(all, null, 1))
  } // end of the F59/F60 loop (skipped with ONLY=f62)
  // F-4 / F62 - on Users itself: "cinc" typed, the grey jumps press nothing; the lit one as today
  await search(s, 'cinc'); await L.settle(s)
  const y0 = await P.evaluate(() => scrollY)
  const js0 = await L.jumps(s)
  const c = await L.column(s); await L.shot(s, 'F62-1-users-cinc-column', { x: c.x, y: c.y, w: c.w + 10, h: c.h })
  const f62 = []
  for (const k of ['people', 'incoming', 'others']) {
    await L.pressAt(s, `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`, 0)
    await L.sleep(900)
    const after = { k, y: await P.evaluate(() => scrollY), find: await P.evaluate(() => document.querySelector('#accFind')?.value), active: await P.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.tagName) + (a.dataset?.jump ? ':' + a.dataset.jump : '') : null }), jumps: L.jstr(await L.jumps(s)) }
    await P.keyboard.type('x', { delay: 30 }); await L.sleep(300)
    after.findAfterKey = await P.evaluate(() => document.querySelector('#accFind')?.value)
    after.yAfterKey = await P.evaluate(() => scrollY)
    if (after.findAfterKey !== after.find) { await P.keyboard.press('Backspace'); await L.sleep(300) }
    f62.push(after)
  }
  await L.shot(s, 'F62-2-after-grey-presses')
  say('F62', J({ y0, js0: L.jstr(js0), f62 }))
  // the calibration of jumpFrom's read: the lit Outgoing pressed ON Users (search kept by design of Users) must read NOT ok
  const cal = await jumpFrom(s, 'outgoing', { pic: 'F62-3-users-lit-outgoing' })
  say('F62 lit on Users (calibration: expected NOT ok, search kept):', brief(cal))
  L.row('F62', f62.every(x => x.y === y0 && x.find === 'cinc' && x.jumps.includes('people:People 59(grey)')) ? 'PASS' : 'FAIL', { y0, f62, litOnUsers: brief(cal) }, ['F62-1-users-cinc-column.png', 'F62-2-after-grey-presses.png', 'F62-3-users-lit-outgoing-stop.png'])
  say('ERRS', J(s.errs))
  L.dump('f-s1-rows.json')
} finally { await L.done(s); await L.closeAll() }
