// q-s6 v1 - walker Q, his iPhone (iP): his answered leads and the viewers on a phone. J64 (each viewer's own page and
// jumps), J63 (a squadron picked while scrolled), J55 ("People · 0"), J56 (counts as of today; the tag's gap), J66 (the
// fold's tag as Mako; heron from 150), J53 (the Plan line's words wrap inside the row), J25 (the day passing - the test
// browser's clock moved with the page open, a STAND-IN, named), J48 (iP: a request unseen while the first Admin screen
// stands), J24 (the top bar's Undo on an archive - what it offers). ONLY env.
import { open, signIn, go, users, adminCat, adminEntries, pick, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollToY, toTop, toFoot, frames, row, dump, mark, boxOf, map, compact, typeFind, clearFind, noteNow, openRowInfo, curPage, vis } from './q-lib.mjs'
say('q-s6 v1')
const ONLY = process.env.ONLY || 'j64,j63,j55,j56,j66,j53,j25,j48,j24'
const want = k => ONLY.split(',').includes(k)
let s, P
const head = () => P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())
const L = () => P.evaluate(() => { const bs = [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1); return bs.map(b => Math.round(b.getBoundingClientRect().width * 10) / 10) })
async function fresh(world, who, opts = {}) { s = await open(world, { P: 'iP', ...opts }); P = s.page; await signIn(s, who) }
async function findBox(kind, a, b) {
  return P.evaluate(([kind, a, b]) => {
    let e = null
    if (kind === 'row') { const rows = [...document.querySelectorAll((b || '#page-admin') + ' .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1); const r = rows.find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === a); e = r?.querySelector('.acc-tap .acc-name') || r?.querySelector('.acc-tap') }
    if (kind === 'fold') e = [...document.querySelectorAll('#page-admin [data-fold]')].find(x => new RegExp('^[▸▾]\\s*' + a + '\\b').test(x.textContent.trim()))
    if (kind === 'btn') e = [...document.querySelectorAll(b)].find(x => x.getBoundingClientRect().width > 1 && new RegExp(a).test(x.textContent.replace(/\s+/g, ' ').trim()))
    if (kind === 'sel') e = [...document.querySelectorAll(a)].find(x => x.getBoundingClientRect().width > 1)
    if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: Math.min(r.height, 40), open: e.getAttribute?.('aria-expanded') }
  }, [kind, a, b])
}
async function bringPress(kind, a, b, name = null, ms = 600) {
  for (let i = 0; i < 60; i++) {
    const bx = await findBox(kind, a, b); if (!bx) { say('  bringPress: not drawn', kind, a); return null }
    const [vh, ln] = await P.evaluate(() => { const cs = getComputedStyle(document.documentElement); return [innerHeight, (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) + 8] })
    if (bx.y >= ln && bx.y + bx.h <= vh - 4) return tapAt(s, bx, name, ms)
    await P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), bx.y < ln ? bx.y - ln - 20 : Math.min(600, bx.y + bx.h - vh + 60)); await settle(s)
  }
  return null
}
const openFold = async num => { const f = await findBox('fold', String(num)); if (f && f.open !== 'true') await bringPress('fold', String(num), null, null, 600) }
const cancelRow = async () => { if (await openRowInfo(s)) await bringPress('btn', '^Cancel$', '#page-admin .acc-edit button', null, 500) }
const toUsers = async () => { await go(s, 'admin'); await sleep(300); return adminCat(s, 'Users').then(async r => { await settle(s); return r }) }
const top = (name) => shot(s, name, { x: 0, y: 0, w: 402, h: 300 })

if (want('j64')) {
  const out = []
  for (const [who, picks] of [['ad2', [null, 149, 150]], ['ad9', [null, 150, 142]], ['mako', [null]], ['ad', [null, 149, 150]], ['us', [null]], ['us9', [null]]]) {
    await fresh('cards', who)
    for (const p of picks) {
      if (p) await pick(s, p)
      await go(s, 'admin'); await sleep(400)
      const pg = await curPage(s)
      const adminLink = await P.evaluate(() => !!document.querySelector('#drawerNav a[data-page="admin"]'))
      let rec = { who, pick: p, page: pg }
      if (pg === 'admin') {
        await adminCat(s, 'Users'); await settle(s); await sleep(300)
        rec = { ...rec, head: await head(), jumps: jstr(await jumps(s)), widths: await L(), sqLabel: await P.evaluate(() => document.querySelector('#sqnMenuBtn')?.textContent.trim()) }
        await top(`J64-iP-${who}-${p || 'home'}`)
      } else { rec.noAdmin = true; await shot(s, `J64-iP-${who}-${p || 'home'}`, null, 'css') }
      out.push(rec)
      if (pg === 'admin') { await toTop(s); if (await boxOf(s, '#page-admin .adm-back')) await tapAt(s, '#page-admin .adm-back', null, 500) }
    }
    await done(s)
  }
  say('J64', J(out))
  const mako = out.find(o => o.who === 'mako')
  row('J64 iP', 'RECORD', out, out.map(o => `J64-iP-${o.who}-${o.pick || 'home'}.png`))
}

if (want('j63')) {
  await fresh('cards', 'ad2'); await toUsers()
  await toFoot(s); const before = { lit: (await lit(s)).join('+'), y: (await line(s)).y }
  await pick(s, 149); await sleep(500)
  const after149 = { page: await curPage(s), head: await head(), jumps: jstr(await jumps(s)), widths: await L(), lit: (await lit(s)).join('+'), y: (await line(s)).y, max: (await line(s)).max }
  await shot(s, 'J63-iP-1-hunter-pick-149', null, 'css')
  await pick(s, 150); await sleep(500)
  const after150 = { page: await curPage(s), head: await head(), title: await P.evaluate(() => document.querySelector('#page-admin .adm-title, #page-admin h2, #page-admin h3')?.textContent.trim()), jumps: jstr(await jumps(s)) }
  await shot(s, 'J63-iP-2-hunter-pick-150', null, 'css')
  await done(s)
  await fresh('cards', 'ad'); await toUsers(); await scrollToY(s, 1500)
  await pick(s, 150); await sleep(500)
  const saber150 = { page: await curPage(s), head: await head(), jumps: jstr(await jumps(s)), widths: await L(), lit: (await lit(s)).join('+'), y: (await line(s)).y, map: compact(await map(s)).slice(0, 260) }
  await shot(s, 'J63-iP-3-saber-pick-150', null, 'css')
  await done(s)
  row('J63 iP', 'RECORD', { before, after149, after150, saber150 }, ['J63-iP-1-hunter-pick-149.png', 'J63-iP-2-hunter-pick-150.png', 'J63-iP-3-saber-pick-150.png'])
}

if (want('j55')) {
  await fresh('cards', 'mako'); await toUsers()
  const m = await P.evaluate(() => {
    const g = e => e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null, gb = e => e ? Math.round(e.getBoundingClientRect().bottom * 10) / 10 : null
    const ph = document.getElementById('accPeopleHead'), oh = document.getElementById('accOutHead')
    const heads = [...document.querySelectorAll('#admUsers .od-cols, #admUsers .od-colheads, #admUsers [class*="colhead"]')].filter(e => e.getBoundingClientRect().height > 1)
    const nm = [...document.querySelectorAll('#admUsers *')].filter(e => e.children.length === 0 && /Nobody matches/.test(e.textContent) && e.getBoundingClientRect().height > 1).length
    return { people: ph?.textContent.replace(/\s+/g, ' ').trim(), peopleTop: g(ph), colHeads: heads.map(h => ({ t: h.textContent.replace(/\s+/g, ' ').trim().slice(0, 30), top: g(h), foot: gb(h) })), outTop: g(oh), out: oh?.textContent.replace(/\s+/g, ' ').trim(), nobody: nm }
  })
  await top('J55-iP-1-mako-150')
  await tapAt(s, '#accFilter', null, 500); const pil = await mark(s, '#accFilterPanel button, #accFilterPanel label', '^Pilots$', 'pil'); if (pil) await tapAt(s, pil, null, 400)
  await tapAt(s, '#accFilter', null, 400)
  const tick = await P.evaluate(() => [...document.querySelectorAll('#admUsers *')].filter(e => e.children.length === 0 && /Nobody matches/.test(e.textContent) && e.getBoundingClientRect().height > 1).map(e => Math.round(e.getBoundingClientRect().top)))
  await top('J55-iP-2-tick-pilots')
  await tapAt(s, '#accFilter', null, 500); const ca = await mark(s, '#accFilterPanel button', 'Clear all', 'ca'); if (ca) await tapAt(s, ca, null, 400); await tapAt(s, '#accFilter', null, 400)
  await typeFind(s, 'zzqq'); await P.evaluate(() => document.activeElement?.blur()); await sleep(300)
  const zz = { map: compact(await map(s)), jumps: jstr(await jumps(s)) }; await top('J55-iP-3-zzqq')
  await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  await toFoot(s); await tapAt(s, '.od-jumps > button.od-jump[data-jump="people"]', null, 0); await settle(s); await sleep(300)
  const ln = await line(s); await top('J55-iP-4-people0-pressed')
  row('J55 iP', 'RECORD', { m, gapHeadsToOutgoing: m.colHeads.length ? Math.round((m.outTop - m.colHeads.at(-1).foot) * 10) / 10 : null, tickNobodyAt: tick, zz, people0: { head: ln.heads.people, line: ln.line, y: ln.y } }, ['J55-iP-1-mako-150.png', 'J55-iP-2-tick-pilots.png', 'J55-iP-3-zzqq.png', 'J55-iP-4-people0-pressed.png'])
  await done(s)
}

const tagRead = () => P.evaluate(() => {
  const rows = [...document.querySelectorAll('#page-admin [data-testid="acc-folds"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1)
  return rows.map(r => { const nm = r.querySelector('.acc-name'); const tag = [...r.querySelectorAll('span, i, em, b')].find(e => /posting/i.test(e.textContent) && e.children.length === 0); const n0 = nm?.childNodes[0]; let nameRight = null; if (n0) { const rg = document.createRange(); rg.selectNodeContents(n0); nameRight = Math.round(rg.getBoundingClientRect().right * 10) / 10 } return { name: n0?.textContent.trim(), tag: tag ? tag.textContent.trim() : null, tagLeft: tag ? Math.round(tag.getBoundingClientRect().left * 10) / 10 : null, tagTop: tag ? Math.round(tag.getBoundingClientRect().top) : null, nameRight, nameTop: n0 ? Math.round(nm.getBoundingClientRect().top) : null, color: tag ? getComputedStyle(tag).color : null } }).filter(x => x.tag || x.name === 'Heron')
})
if (want('j56') || want('j66')) {
  // Saber on 142: the foot's 149 fold; heron; Squadrons
  await fresh('cards', 'ad'); await toUsers()
  const foldsTxt = await P.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))
  await openFold(149); await sleep(300)
  const t142 = await tagRead(); const hb = await findBox('row', 'Heron', '[data-testid="acc-folds"]')
  if (hb) { await P.evaluate(y => window.scrollBy({ top: y, behavior: 'instant' }), hb.y - 400); await settle(s) }
  await shot(s, 'J56-iP-1-142-fold-149-heron', null, 'css')
  await toTop(s); await typeFind(s, 'heron'); await P.evaluate(() => document.activeElement?.blur()); await sleep(300)
  const hn = { folds: await P.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent.replace(/\s+/g, ' ').trim())), tags: await tagRead() }
  await shot(s, 'J56-iP-2-heron-search', null, 'css'); await clearFind(s); await P.evaluate(() => document.activeElement?.blur())
  await adminCat(s, 'Squadrons'); await sleep(400)
  const sq = await P.evaluate(() => [...document.querySelectorAll('#page-admin button.acc-main')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()))
  await shot(s, 'J56-iP-3-squadrons', null, 'css')
  await done(s)
  // Kestrel's own 149
  await fresh('cards', 'ad9'); await toUsers(); const k149 = { head: await head(), jumps: jstr(await jumps(s)), map: compact(await map(s)).slice(0, 200) }; await top('J56-iP-4-kestrel-149'); await done(s)
  row('J56 iP', 'RECORD', { folds142: foldsTxt, heronTag142: t142, heronSearch: hn, squadrons: sq, kestrel149: k149 }, ['J56-iP-1-142-fold-149-heron.png', 'J56-iP-2-heron-search.png', 'J56-iP-3-squadrons.png', 'J56-iP-4-kestrel-149.png'])
  // J66: Mako's 150 page - 149's fold opened, Heron tagged; heron from 150; 142's foot Mako in "▾ 150" (Saber) - no tag
  await fresh('cards', 'mako'); await toUsers()
  const mf = await P.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))
  await openFold(149); await sleep(300); const mt = await tagRead()
  const hb2 = await findBox('row', 'Heron', '[data-testid="acc-folds"]'); if (hb2) { await P.evaluate(y => window.scrollBy({ top: y, behavior: 'instant' }), hb2.y - 400); await settle(s) }
  await shot(s, 'J66-iP-1-mako-150-fold-149', null, 'css')
  // Heron's short row as Mako (no right over 149): what does it show?
  let heronRow = null
  if (hb2) { await bringPress('row', 'Heron', '[data-testid="acc-folds"]', 'J66-iP-2-mako-heron-row', 700); const o = await openRowInfo(s); heronRow = o && { ...o, text: await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1)?.innerText.replace(/\s+/g, ' ').slice(0, 300)) }; await cancelRow() }
  await toTop(s); await typeFind(s, 'heron'); await P.evaluate(() => document.activeElement?.blur()); await sleep(300)
  const mh = { folds: await P.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent.replace(/\s+/g, ' ').trim())), tags: await tagRead(), map: compact(await map(s)).slice(0, 200) }
  await shot(s, 'J66-iP-3-mako-heron-search', null, 'css')
  await done(s)
  await fresh('cards', 'ad2'); await toUsers(); await openFold(150); await sleep(300)
  const h150 = await P.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-folds"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.innerText.replace(/\s+/g, ' ').trim().slice(0, 80)))
  const mb = await findBox('row', 'Mako', '[data-testid="acc-folds"]'); if (mb) { await P.evaluate(y => window.scrollBy({ top: y, behavior: 'instant' }), mb.y - 400); await settle(s) }
  await shot(s, 'J66-iP-4-hunter-142-fold-150-mako', null, 'css')
  await toTop(s); await typeFind(s, 'ad2'); await P.evaluate(() => document.activeElement?.blur()); await sleep(300); const ad2 = compact(await map(s)).slice(0, 160); await clearFind(s)
  await done(s)
  row('J66 iP', 'SHOW HIM', { makoFolds: mf, makoSeesHeronTag: mt, heronShortRowAsMako: heronRow, makoHeronSearch: mh, hunter142Fold150: h150, ad2OnHome142: ad2 }, ['J66-iP-1-mako-150-fold-149.png', 'J66-iP-2-mako-heron-row-tap.png', 'J66-iP-2-mako-heron-row.png', 'J66-iP-3-mako-heron-search.png', 'J66-iP-4-hunter-142-fold-150-mako.png'])
}

if (want('j53')) {
  await fresh('world', 'ad'); await toUsers()
  const out = []
  for (const [fold, who, sq] of [[149, 'Kestrel', 142]]) {
    await openFold(fold); await bringPress('row', who, '[data-testid="acc-folds"]', null, 700)
    const plan = `#page-admin .acc-edit [aria-label="Access to ${sq}"] button[data-line="plan"]`
    if (await boxOf(s, plan)) await bringPress('sel', plan, null, null, 500)
    const w = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const ln = [...ed.querySelectorAll('*')].find(e => e.children.length === 0 && /^Full access to/.test(e.textContent.trim())); if (!ln) return { none: true, text: ed.innerText.replace(/\s+/g, ' ').slice(0, 300) }; const r = ln.getBoundingClientRect(), er = ed.getBoundingClientRect(); return { text: ln.textContent.trim(), top: Math.round(r.top), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height), lines: Math.round(r.height / parseFloat(getComputedStyle(ln).lineHeight || 18)), edLeft: Math.round(er.left), edRight: Math.round(er.right), overflow: ln.scrollWidth > ln.clientWidth + 1, wide: document.documentElement.scrollWidth > innerWidth + 1 } })
    if (!w.none) await P.evaluate(t => window.scrollBy({ top: t - 300, behavior: 'instant' }), w.top); await settle(s)
    await shot(s, `J53-iP-${who}-plan-line`, null, 'css')
    out.push({ who, sq, ...w })
    await cancelRow()
  }
  row('J53 iP', out.every(o => !o.none && o.text === 'Full access to 142, every page, except making its admins, changing their sign-ins or who has Plan.' && !o.overflow && !o.wide && o.left >= o.edLeft && o.right <= o.edRight) ? 'PASS' : 'RECORD', out, out.map(o => `J53-iP-${o.who}-plan-line.png`))
  await done(s)
}

if (want('j25')) {
  // the clock installed at the real now; Incoming pressed; then 14 Dec 00:00:01 with the page left open, and 4 Jan 27
  await fresh('jump142', 'ad2', { clock: Date.now() }); await toUsers(); await assertWhole(s)
  await tapAt(s, '.od-jumps > button.od-jump[data-jump="incoming"]', null, 900); await settle(s)
  const held = (await lit(s)).join('+')
  const newDay = async iso => { await s.ctx.clock.setSystemTime(new Date(iso)); await s.ctx.clock.runFor(70000); await P.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')) }); await s.ctx.clock.runFor(5000); await sleep(800) }
  await newDay('2026-12-13T16:00:01Z')
  const d14 = { head: await head(), jumps: jstr(await jumps(s)), widths: await L(), lit: (await lit(s)).join('+'), map: compact(await map(s)).slice(0, 220), y: (await line(s)).y }
  await shot(s, 'J25-iP-1-14dec', null, 'css'); await toTop(s); await top('J25-iP-1b-14dec-top')
  await newDay('2027-01-03T16:00:01Z')
  const j4 = { head: await head(), jumps: jstr(await jumps(s)), widths: await L(), lit: (await lit(s)).join('+'), map: compact(await map(s)).slice(0, 260) }
  await top('J25-iP-2-4jan')
  row('J25 iP (1-2)', /People · 60/.test(d14.head || '') && !/incoming/.test(d14.jumps) && !/outgoing/.test(j4.jumps) ? 'PASS' : 'RECORD', { held, d14, j4, errs: s.errs }, ['J25-iP-1-14dec.png', 'J25-iP-1b-14dec-top.png', 'J25-iP-2-4jan.png'])
  await done(s)
  // 3-4: cards, Kestrel on his 149's Users, then 14 Dec; then Saber 150 past 4 Jan
  await fresh('cards', 'ad9', { clock: Date.now() }); await toUsers()
  const k0 = { head: await head(), jumps: jstr(await jumps(s)) }
  await newDay('2026-12-13T16:00:01Z')
  const k1 = { head: await head(), jumps: jstr(await jumps(s)), widths: await L(), map: compact(await map(s)).slice(0, 200) }
  await top('J25-iP-3-kestrel-149-14dec')
  await done(s)
  await fresh('cards', 'ad', { clock: Date.now() }); await pick(s, 150); await toUsers()
  const s0 = { head: await head(), jumps: jstr(await jumps(s)) }
  await newDay('2027-01-03T16:00:01Z')
  const s1 = { head: await head(), jumps: jstr(await jumps(s)), map: compact(await map(s)).slice(0, 240), note: await noteNow(s) }
  await shot(s, 'J25-iP-4-saber-150-4jan', null, 'css')
  await done(s)
  row('J25 iP (3-4)', 'RECORD', { kestrelBefore: k0, kestrel14Dec: k1, saber150Before: s0, saber150After4Jan: s1 }, ['J25-iP-3-kestrel-149-14dec.png', 'J25-iP-4-saber-150-4jan.png'])
}

if (want('j48')) {
  // a request to 142 from the sign-in screen, then Hunter stays on the first Admin screen, waits past the white's and ring's lifetimes
  s = await open('cards', { P: 'iP' }); P = s.page
  const ra = await P.evaluate(() => [...document.querySelectorAll('button, a')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()).filter(Boolean).slice(0, 12))
  say('sign-in screen', J(ra))
  const rq = await mark(s, 'button, a', 'Request access', 'rq')
  let req = null
  if (rq) {
    await tapAt(s, rq, 'J48-iP-0-request', 700)
    req = await P.evaluate(() => [...document.querySelectorAll('input, select, button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.name || e.tagName) + ':' + (e.placeholder || e.textContent || '').trim().slice(0, 20)))
  }
  row('J48 iP (set-up)', 'RECORD', { signInButtons: ra, requestForm: req }, rq ? ['J48-iP-0-request-tap.png', 'J48-iP-0-request.png'] : [])
  await done(s)
}

if (want('j24')) {
  await fresh('jump142', 'ad2'); await toUsers()
  await bringPress('row', 'Ace', null, null, 700)
  const ab = await findBox('btn', '^Archive', '#page-admin .acc-edit button')
  let after = null
  if (ab) { await bringPress('btn', '^Archive', '#page-admin .acc-edit button', null, 700); const again = await findBox('btn', 'again|^Archive', '#page-admin button'); if (again) await bringPress('btn', 'again|^Archive', '#page-admin button', null, 800); after = { note: await noteNow(s), undo: await P.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true', title: (b.getAttribute('title') || b.getAttribute('aria-label') || '').slice(0, 200) } : null }) } }
  await toTop(s); await shot(s, 'J24-iP-1-after-archive', { x: 0, y: 0, w: 402, h: 160 })
  row('J24 iP', 'RECORD', after, ['J24-iP-1-after-archive.png'])
  await done(s)
}
dump('q-s6.json'); await closeAll()
