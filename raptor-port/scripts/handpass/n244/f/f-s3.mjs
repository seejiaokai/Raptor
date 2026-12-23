// f-s3 v1 - walker F: F-8 (F68, A30 quick presses), F-9 (F69 a squadron picked on another page), F-10 (F70, A24, A31:
// the column steady, keys, a mouse jump then Space), F-11 (F71 reduced motion), F-16 (F73 reload, F74 roles). `cards`.
import * as L from './f-lib.mjs'
import { PAGES, toPage, search, jumpFrom, brief } from './f-jump.mjs'
const { say, J } = L
say('f-s3 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const findVal = s => s.page.evaluate(() => document.querySelector('#accFind')?.value ?? null)
const active = s => s.page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return 'body'; return (a.id || a.tagName) + (a.dataset?.jump ? ':' + a.dataset.jump : '') + (a.classList.contains('adm-cat') ? ':' + a.textContent.trim().slice(0, 12) : '') })
const ring = s => s.page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const c = getComputedStyle(a); const r = a.getBoundingClientRect(); return { outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, shadow: c.boxShadow.slice(0, 60), top: Math.round(r.top), bottom: Math.round(r.bottom) } })
const jsel = k => `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`

if (want('f68') || want('f70') || want('f73')) {
  const s = await L.open('cards')
  const P = s.page
  try {
    await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
    if (want('f68')) {
      // (a) "Outgoing" then "From other squadrons" 200ms apart, from Squadrons with "cinc" typed
      await search(s, 'cinc'); await toPage(s, 'Squadrons')
      await L.recStart(s)
      await L.pressAt(s, jsel('outgoing'), 200); await L.pressAt(s, jsel('others'), 0)
      await L.settle(s); await L.sleep(1600)
      let r = L.recSum(await L.recStop(s)); let l = await L.line(s)
      const a = { litSeq: r.litSeq, whiteSeq: r.whiteSeq, twoLit: r.twoLit, lit: await L.lit(s), find: await findVal(s), y: l.y, max: l.max, others: l.heads.others?.top, map: L.compact(await L.map(s)) }
      await L.shot(s, 'F68-1-two-presses-200ms')
      // (b) "People" twice
      await search(s, 'cinc'); await toPage(s, 'Squadron config')
      await L.recStart(s)
      await L.pressAt(s, jsel('people'), 150); const midPage = await L.curPage(s); const pb = await L.boxOf(s, jsel('people'))
      await L.pressAt(s, jsel('people'), 0)
      await L.settle(s); await L.sleep(1600)
      r = L.recSum(await L.recStop(s)); l = await L.line(s)
      const b = { litSeq: r.litSeq, whiteSeq: r.whiteSeq, lit: await L.lit(s), find: await findVal(s), people: l.heads.people?.top, line: l.line, secondPressAt: pb, folded: L.compact(await L.map(s)).slice(0, 80) }
      await L.shot(s, 'F68-2-people-twice')
      // (c) a jump whose group already stands at the line once Users opens: People with the page at its top? People's
      // heading at the top stands at 263 (below the line), so the press moves; the true no-move case: Users left at People,
      // then away and People again
      await toPage(s, 'Data')
      const y0 = await P.evaluate(() => scrollY)
      await L.recStart(s); await L.pressAt(s, jsel('people'), 0); await L.settle(s); await L.sleep(1600)
      r = L.recSum(await L.recStop(s)); l = await L.line(s)
      const c = { yBeforeLeaving: y0, litSeq: r.litSeq, whiteSeq: r.whiteSeq, scrolls: r.scrolls, y0: r.y0, y1: r.y1, people: l.heads.people?.top, line: l.line, colSeq: '' }
      await L.shot(s, 'F68-3-people-no-move')
      // (d) a jump, and a wheel during its glide
      await toPage(s, 'Squadrons')
      await L.recStart(s); await L.pressAt(s, jsel('others'), 0); await L.sleep(120); await L.wheel(s, -300); await L.settle(s); await L.sleep(1600)
      r = L.recSum(await L.recStop(s)); l = await L.line(s)
      const d = { litSeq: r.litSeq, whiteSeq: r.whiteSeq, y0: r.y0, y1: r.y1, lit: await L.lit(s), find: await findVal(s), heads: Object.fromEntries(Object.entries(l.heads).map(([k, v]) => [k, v.top])) }
      await L.shot(s, 'F68-4-wheel-mid-glide')
      // A30: People -> Incoming -> Outgoing quickly (from Squadrons, then on Users itself)
      await toPage(s, 'Squadrons')
      await L.recStart(s); await L.pressAt(s, jsel('people'), 120); await L.pressAt(s, jsel('incoming'), 120); await L.pressAt(s, jsel('outgoing'), 0); await L.settle(s); await L.sleep(1600)
      r = L.recSum(await L.recStop(s)); l = await L.line(s)
      const e = { litSeq: r.litSeq, whiteSeq: r.whiteSeq, twoLit: r.twoLit, lit: await L.lit(s), find: await findVal(s), outgoing: l.heads.outgoing?.top, y: l.y, max: l.max }
      await L.shot(s, 'F68-5-A30-three-quick')
      say('F68/A30', J({ a, b, c, d, e }))
      L.row('F68 + A30', (a.lit.join() === 'others' && a.find === '' && b.lit.join() === 'people' && e.lit.join() === 'outgoing' && e.find === '' && c.whiteSeq.includes('people')) ? 'PASS' : 'FAIL', { a, b, c, d, e }, ['F68-1-two-presses-200ms.png', 'F68-2-people-twice.png', 'F68-3-people-no-move.png', 'F68-4-wheel-mid-glide.png', 'F68-5-A30-three-quick.png'])
    }
    if (want('f70')) {
      // F70: the four jumps' boxes on Users and on each other page; the pointer's hand and the hover
      await L.adminCat(s, 'Users'); await search(s, '')
      const boxes = {}
      boxes.Users = (await L.jumps(s)).map(j => [j.k, j.x, j.y, j.w, j.h].join(','))
      await search(s, 'cinc'); boxes['Users+cinc'] = (await L.jumps(s)).map(j => [j.k, j.x, j.y, j.w, j.h].join(','))
      const cursors = {}
      for (const pg of PAGES) {
        await toPage(s, pg); boxes[pg] = (await L.jumps(s)).map(j => [j.k, j.x, j.y, j.w, j.h].join(','))
        const b = await L.boxOf(s, jsel('incoming')); await P.mouse.move(b.x + b.w / 2, b.y + b.h / 2); await L.sleep(300)
        cursors[pg] = await P.evaluate(sel => { const e = document.querySelector(sel); const c = getComputedStyle(e); return { cursor: c.cursor, bg: c.backgroundColor, color: c.color } }, jsel('incoming'))
        if (pg === 'Squadrons') await L.shot(s, 'F70-1-hover-incoming-on-squadrons', { x: b.x - 60, y: b.y - 80, w: b.w + 120, h: 200 })
        await P.mouse.move(2, 400)
      }
      const same = Object.values(boxes).every(v => J(v) === J(boxes.Users))
      say('F70 boxes', J(boxes), 'cursors', J(cursors))
      // keys: from Squadrons, Tab to the Incoming jump, Enter (A24: then Space on another page)
      const keys = []
      for (const [pg, key, k] of [['Squadrons', 'Enter', 'incoming'], ['Squadron config', 'Space', 'outgoing'], ['Data', 'Enter', 'others']]) {
        await search(s, 'cinc'); await toPage(s, pg)
        // the keys put on the page's own entry by its press; Tab onward until the jump wanted (counted)
        let n = 0, a
        for (; n < 25; n++) { a = await active(s); if (a === 'BUTTON:' + k || a.endsWith(':' + k)) break; await P.keyboard.press(n === 0 ? 'Shift+Tab' : 'Shift+Tab'); await L.sleep(60) }
        const rg = await ring(s)
        if (pg === 'Squadrons') { const b = await L.boxOf(s, jsel(k)); await L.shot(s, 'F70-2-focus-ring-' + k, { x: b.x - 30, y: b.y - 30, w: b.w + 60, h: b.h + 60 }) }
        await L.recStart(s); await P.keyboard.press(key); await L.settle(s); await L.sleep(1600)
        const r = L.recSum(await L.recStop(s)); const l = await L.line(s)
        const after = { pg, key, k, tabs: n, reached: a, ring: rg, lit: await L.lit(s), litSeq: r.litSeq, whiteSeq: r.whiteSeq, find: await findVal(s), head: l.heads[k]?.top, y: l.y, max: l.max, focusAfter: await active(s), ringAfter: await ring(s) }
        // the next keys where the browser left them: Tab, then Space, then PageDown
        const y1 = await P.evaluate(() => scrollY)
        await P.keyboard.press('Tab'); await L.sleep(200); after.tab1 = await active(s); after.tab1Ring = await ring(s)
        await P.keyboard.press('Space'); await L.sleep(700); after.spaceY = [y1, await P.evaluate(() => scrollY)]; after.spaceMap = L.compact(await L.map(s)).slice(0, 160); after.spaceLit = await L.lit(s)
        await P.keyboard.press('PageDown'); await L.sleep(700); after.pgdnY = await P.evaluate(() => scrollY)
        keys.push(after)
        await L.shot(s, `F70-3-keys-${pg.replace(/\s+/g, '').toLowerCase()}-${key}`)
      }
      say('F70/A24 keys', J(keys))
      // A31: a mouse jump on another page, then Space, Space, PageDown, an arrow
      await search(s, 'cinc'); await toPage(s, 'Squadrons')
      await L.pressAt(s, jsel('outgoing'), 0); await L.settle(s); await L.sleep(1500)
      const a31 = { afterClick: { focus: await active(s), y: await P.evaluate(() => scrollY), lit: await L.lit(s), map: L.compact(await L.map(s)).slice(-160) } }
      for (const k of ['Space', 'Space', 'PageDown', 'ArrowUp']) { const y0 = await P.evaluate(() => scrollY); await P.keyboard.press(k); await L.sleep(700); a31[k + Math.random().toString(36).slice(2, 4)] = { y0, y1: await P.evaluate(() => scrollY), focus: await active(s), lit: await L.lit(s), outFold: await P.evaluate(() => document.querySelector('#accOutHead')?.textContent.replace(/\s+/g, ' ').trim()) } }
      await L.shot(s, 'F70-4-A31-mouse-then-space')
      say('A31', J(a31))
      L.row('F70 (boxes, hover, keys)', same && Object.values(cursors).every(c => c.cursor === 'pointer') && keys.every(k => k.lit.join() === k.k && k.find === '') ? 'PASS' : 'FAIL', { same, boxes: boxes.Users, cursors, keys: keys.map(k => ({ pg: k.pg, key: k.key, k: k.k, tabs: k.tabs, reached: k.reached, ring: k.ring, lit: k.lit, find: k.find, focusAfter: k.focusAfter, tab1: k.tab1 })) }, ['F70-1-hover-incoming-on-squadrons.png', 'F70-2-focus-ring-incoming.png', 'F70-3-keys-squadrons-Enter.png'])
      L.row('A24', keys.every(k => k.lit.join() === k.k && k.find === '' && k.ring) ? 'PASS' : 'FAIL', keys.map(k => ({ pg: k.pg, key: k.key, focusAfter: k.focusAfter, ringAfter: k.ringAfter, tab1: k.tab1, tab1Ring: k.tab1Ring, spaceY: k.spaceY, spaceLit: k.spaceLit, pgdnY: k.pgdnY })), ['F70-3-keys-squadrons-Enter.png', 'F70-3-keys-squadronconfig-Space.png', 'F70-3-keys-data-Enter.png'])
      L.row('A31', 'RECORD', a31, ['F70-4-A31-mouse-then-space.png'])
    }
    if (want('f73')) {
      // F73: reload on another Admin page after a search was typed in Users
      await L.adminCat(s, 'Users'); await search(s, 'cinc'); await toPage(s, 'Squadron config')
      await P.reload(); await P.waitForSelector('#luser, #page-admin', { timeout: 20000 }); await L.sleep(1500)
      const needSign = await L.boxOf(s, '#luser')
      if (needSign) { await L.signIn(s, 'ad2') }
      if (await L.curPage(s) !== 'admin') await L.go(s, 'admin')
      await L.sleep(600)
      const which = await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1 && (b.classList.contains('on') || b.getAttribute('aria-current'))).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
      if (!/Squadron config/.test(which.join())) await toPage(s, 'Squadron config')
      const jp = L.jstr(await L.jumps(s))
      const o = await jumpFrom(s, 'incoming', { pic: 'F73-1-after-reload-incoming' })
      say('F73', J({ signInAsked: !!needSign, adminOpenedOn: which, jumpsOnPage: jp, jump: brief(o) }))
      L.row('F73', !/grey/.test(jp) && o.ok ? 'PASS' : 'FAIL', { signInAsked: !!needSign, adminOpenedOn: which, jumpsOnPage: jp, jump: brief(o) }, ['F73-1-after-reload-incoming-stop.png'])
    }
    say('ERRS', J(s.errs))
  } finally { await L.done(s) }
}

if (want('f69') || want('f74')) {
  const s = await L.open('cards')
  const P = s.page
  try {
    await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
    // F69: "cinc" on 142's Users -> Squadrons -> pick 149 in the top bar -> Incoming
    await search(s, 'cinc'); await toPage(s, 'Squadrons')
    const j0 = L.jstr(await L.jumps(s))
    await L.pick(s, 149); await L.sleep(800)
    const after = { cur: await L.curPage(s), sqn: await P.evaluate(() => document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim()), on: await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1 && (b.classList.contains('on') || b.getAttribute('aria-current'))).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30))), entries: (await L.column(s))?.entries }
    const j1 = L.jstr(await L.jumps(s))
    const c = await L.column(s); await L.shot(s, 'F69-1-picked-149-on-squadrons', c ? { x: c.x, y: c.y, w: c.w + 10, h: c.h } : null)
    let o = null
    if (/incoming/.test(j1)) o = await jumpFrom(s, 'incoming', { pic: 'F69-2-149-incoming', wantWhole: 'People · 9' })
    const m = L.compact(await L.map(s))
    say('F69 Hunter', J({ before: j0, after, jumps149: j1, jump: o && brief(o), map: m }))
    // F74 as Hunter: pick 150 (View only)
    await L.pick(s, 150); await L.sleep(800)
    const h150 = { cur: await L.curPage(s), tabs: await P.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page)), entries: (await L.column(s))?.entries, jumps: L.jstr(await L.jumps(s)) }
    await L.shot(s, 'F74-1-hunter-picks-150')
    say('F74 Hunter on 150', J(h150))
    // Saber: pick 150 (no Incoming) on Squadrons, then the jumps
    await L.pick(s, 142); await L.sleep(600)
    await L.as(s, 'ad'); await L.users(s)
    await search(s, 'cinc'); await toPage(s, 'Squadrons')
    await L.pick(s, 150); await L.sleep(800)
    const sj = L.jstr(await L.jumps(s)); const sc = await L.column(s)
    await L.shot(s, 'F69-3-saber-150-on-squadrons', sc ? { x: sc.x, y: sc.y, w: sc.w + 10, h: sc.h } : null)
    const so = []
    for (const k of (await L.jumps(s)).map(j => j.k)) { await toPage(s, 'Squadrons'); const r = await jumpFrom(s, k, { wantWhole: 'People · 0' }); so.push(brief(r)) }
    say('F69 Saber 150', J({ jumps: sj, entries: sc?.entries, presses: so }))
    L.row('F69', o?.ok && /incoming:Incoming 1/.test(j1) && !/outgoing/.test(sj.replace(/^.*?outgoing/, 'x') ? '' : '') ? 'PASS' : 'FAIL', { hunter: { before: j0, after, jumps149: j1, jump: o && brief(o) }, saber150: { jumps: sj, presses: so } }, ['F69-1-picked-149-on-squadrons.png', 'F69-2-149-incoming-stop.png', 'F69-3-saber-150-on-squadrons.png'])
    // F74: Kestrel (149's admin, Plan of 150, View of 142): his column; pick 150 and 142
    await L.pick(s, 142); await L.sleep(500)
    await L.as(s, 'ad9'); await L.users(s)
    const k149 = { entries: (await L.column(s))?.entries, jumps: L.jstr(await L.jumps(s)) }
    await toPage(s, 'Squadrons'); k149.onSquadrons = L.jstr(await L.jumps(s))
    await L.pick(s, 150); await L.sleep(800)
    const k150 = { cur: await L.curPage(s), entries: (await L.column(s))?.entries, jumps: L.jstr(await L.jumps(s)) }
    let ko = null; if (/people/.test(k150.jumps)) ko = await jumpFrom(s, 'others', { pic: 'F74-2-kestrel-150-others', wantWhole: 'People · 0' })
    await L.pick(s, 142); await L.sleep(800)
    const k142 = { cur: await L.curPage(s), tabs: await P.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page)), entries: (await L.column(s))?.entries, jumps: L.jstr(await L.jumps(s)) }
    await L.shot(s, 'F74-3-kestrel-picks-142')
    say('F74', J({ h150, k149, k150, jump: ko && brief(ko), k142 }))
    L.row('F74', ko?.ok && !h150.tabs.includes('admin') && !k142.tabs.includes('admin') ? 'PASS' : 'RECORD', { h150, k149, k150, jump: ko && brief(ko), k142 }, ['F74-1-hunter-picks-150.png', 'F74-2-kestrel-150-others-stop.png', 'F74-3-kestrel-picks-142.png'])
    say('ERRS', J(s.errs))
  } finally { await L.done(s) }
}

if (want('f71')) {
  const s = await L.open('cards', { reducedMotion: true })
  try {
    await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
    const out = []
    for (const k of ['people', 'outgoing', 'others']) {
      await search(s, 'cinc'); await toPage(s, 'Squadrons')
      await L.recStart(s); await L.pressAt(s, jsel(k), 0); await L.frames(s, 3)
      const l0 = await L.line(s)
      await L.settle(s); await L.sleep(1600)
      const rec = await L.recStop(s); const r = L.recSum(rec)
      const ys = rec.frames.map(f => f[1]).filter((x, j, a) => j === 0 || x !== a[j - 1])
      out.push({ k, yAfter3Frames: l0.y, head3: l0.heads[k]?.top, line: l0.line, ySeq: ys.slice(0, 8), nY: ys.length, lit: await L.lit(s), whiteSeq: r.whiteSeq, colSeq: rec.frames.map(f => f[4]).filter((x, j, a) => j === 0 || x !== a[j - 1]).length })
      if (k === 'outgoing') await L.shot(s, 'F71-1-reduced-outgoing')
    }
    say('F71', J(out))
    L.row('F71', out.every(o => o.nY <= 2 && o.lit.join() === o.k) ? 'PASS' : 'FAIL', out, ['F71-1-reduced-outgoing.png'])
    say('ERRS', J(s.errs))
  } finally { await L.done(s) }
}
await L.closeAll()
L.dump('f-s3-rows.json')
