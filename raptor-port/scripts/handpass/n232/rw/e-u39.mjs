// e-u39 - U39 (the first line under the top row; the 24px group gaps), U40 desktop half (the drawings' states made through
// the app, full-page pictures and crops for the host's drawing check), U41 (rows measured in every group), U53 (every new
// line of words, read as its reader), desktop, walker E of U5. Worlds: world, fourout, pu, out3, out2, u41, base2.
// node scripts/handpass/n232/e/e-u39.mjs [u39,u40,u41,u53]
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, row, dump, close, closeAll, openRow, lineBtn, PID, ORIGIN, foldUnit, foldSel } from './e-lib.mjs'
import { st, layout, layoutText, groups, G, setG, foldG, rowIn, pidByName, crop, panelPic, vis, tick, clearAll, filterOpen, addPerson } from './e-more.mjs'
say('e-u39 v1')
const ONLY = (process.argv[2] || 'u39,u40,u41,u53').split(',')
const IMG = 'docs/img/handpass/2026-12-02-msq-s2-u5/rw/d/'
const top = w => w.page.evaluate(() => scrollTo(0, 0))
const setFind = async (w, s) => { await w.page.fill('#accFind', s); await sleep(600) }
/* the first drawn thing under the top row, and its gap: the element's own box (the heading's box, not its letters) */
const firstGap = w => w.page.evaluate(() => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const topRow = document.querySelector('#accTop').getBoundingClientRect()
  const sel = '#accAddBlock, #accWaitHead, #accNoMatch, #page-admin .od-head, #accArchived, #accOutgoing, #accIncoming, #accOthers, [data-testid="acc-folds"] .od-arch, hr.adm-sep'
  const all = [...document.querySelectorAll(sel)].filter(e => e.tagName === 'HR' ? e.getBoundingClientRect().width > 1 : shown(e)).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
  const first = all.find(e => e.getBoundingClientRect().top >= topRow.bottom - 1)
  if (!first) return null
  const inner = first.matches('.od-head') ? first.querySelector('h4') : first.matches('#accOutgoing,#accIncoming,#accOthers') ? first.querySelector('.od-ghead') : first.matches('#accArchived') ? first.querySelector('#accArchToggle') : first.matches('.od-arch') ? first.querySelector('[data-fold]') : first
  const r = first.getBoundingClientRect(), ri = inner.getBoundingClientRect()
  return { what: (inner.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50), el: first.id || first.className, topRowBottom: Math.round(topRow.bottom * 10) / 10, box: Math.round((r.top - topRow.bottom) * 10) / 10, inner: Math.round((ri.top - topRow.bottom) * 10) / 10 }
})
const near = (v, t) => v != null && Math.abs(v - t) <= 1

if (ONLY.includes('u39')) {
  const res = []
  const one = async (w, tag, find, want, mode = 'gap') => {
    if (find != null) await setFind(w, find)
    const g = await firstGap(w)
    const pic = await crop(w, `U39-${tag}`, ['#accTop', '#accAddBlock', '#accWaitHead', '#admWaiting', '#accNoMatch', '#page-admin .od-head', '#accArchived', '#accOutgoing .od-ghead', '#accIncoming .od-ghead', '#accOthers .od-ghead', '[data-testid="acc-folds"] .od-arch:first-child'].map(s => s), 6)
    res.push({ tag, find, g, want, pic })
    if (find != null) await setFind(w, '')
    return g
  }
  // 149, Kestrel, world
  let w = await world({ phone: false, state: st('world') })
  try {
    await signIn(w, 'ad9'); await users(w); await top(w)
    await one(w, '149-none', null, 'Waiting for access')
    await one(w, '149-osprey', 'osprey', 'People')
    await one(w, '149-hun', 'hun', 'From other squadrons · 3')
    await one(w, '149-rang', 'rang', 'From other squadrons · 3 (View only open)')
    await one(w, '149-outlaw', 'outlaw', '142 · 61 people (clash 2)')
    await one(w, '149-zzqq', 'zzqq', 'Nobody matches.')
    await tick(w, 'seat:Pilots'); await filterOpen(w, false)
    await one(w, '149-pilots-hun', 'hun', 'From other squadrons · 3')
    await clearAll(w)
    // the Add form open + hun
    await tap(w, '#accAddOpen', 600); await setFind(w, 'hun')
    const addG = await w.page.evaluate(() => { const f = document.querySelector('#accAddBlock').getBoundingClientRect(); const t = document.querySelector('#accTop').getBoundingClientRect(); const hr = document.querySelector('#accAddBlock + hr, #accAddBlock ~ hr.adm-sep'); const h = hr?.getBoundingClientRect(); const o = document.querySelector('#accOthers .od-ghead')?.getBoundingClientRect(); return { formGap: Math.round((f.top - t.bottom) * 10) / 10, ruleUnderForm: h ? Math.round((h.top - f.bottom) * 10) / 10 : null, blockUnderRule: h && o ? Math.round((o.top - h.bottom) * 10) / 10 : null } })
    const pa = await panelPic(w, 'U39-149-add-hun')
    res.push({ tag: '149-add-hun', find: 'hun', g: addG, want: 'RECORD', pic: pa })
    await setFind(w, ''); await tap(w, '#accAddCancel', 400)
  } finally { await close(w) }
  // 142 Saber and 150 Mako, an own man
  w = await world({ phone: false, state: st('world') })
  try {
    await signIn(w, 'ad'); await users(w); await top(w)
    await one(w, '142-saber', 'saber', 'People')
    await signOut(w); await signIn(w, 'mako'); await users(w); await top(w)
    await one(w, '150-mako', 'mako', 'People')
  } finally { await close(w) }
  // fourout: rav, heron; the 24px group gaps; folded heading height
  w = await world({ phone: false, state: st('fourout') })
  try {
    await signIn(w, 'ad9'); await users(w); await top(w)
    await one(w, 'fourout-rav', 'rav', 'Outgoing')
    await one(w, 'fourout-heron', 'heron', 'Incoming')
    const gaps = await w.page.evaluate(() => {
      const out = []
      for (const id of ['#accOutgoing', '#accIncoming', '#accOthers']) {
        const g = document.querySelector(id); const h = g.querySelector('.od-ghead').getBoundingClientRect()
        let prev = g.previousElementSibling; while (prev && prev.getBoundingClientRect().height < 1) prev = prev.previousElementSibling
        const last = prev ? [...prev.querySelectorAll('.acc-row, .od-ghead, #accViewOnly')].filter(e => e.getBoundingClientRect().height > 1).pop() || prev : null
        const lb = last?.getBoundingClientRect()
        out.push({ id, heading: Math.round(h.height), gapToAbove: lb ? Math.round((h.top - lb.bottom) * 10) / 10 : null, above: (last?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30) })
      }
      return out
    })
    await foldG(w, G.out); const fh = await w.page.evaluate(() => Math.round(document.querySelector('#accOutHead').getBoundingClientRect().height * 10) / 10)
    const pg = await panelPic(w, 'U39-fourout-gaps')
    await foldG(w, G.out)
    res.push({ tag: 'fourout-gaps', g: { gaps, foldedHeadingHeight: fh }, want: '24px each; folded heading as j6-*-fold', pic: pg })
    // a request waiting + hun
    await signOut(w)
    const p = w.page
    await p.fill('#luser', 'nova@mail'); await p.fill('#lpass', 'x'); await p.click('#loginForm button[type=submit]'); await sleep(1800)
    if (await p.locator('#accSqn').count()) await p.selectOption('#accSqn', { label: '149' })
    await p.fill('#accCs', 'Nova'); await p.fill('#accIni', 'NV')
    await p.selectOption('#accSeat', await p.evaluate(() => [...document.querySelector('#accSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value))
    await p.selectOption('#accCat', await p.evaluate(() => [...document.querySelector('#accCat').options].map(o => o.value).filter(Boolean)[0]))
    await p.click('#accSend'); await sleep(1200); await p.locator('#accOut:visible').first().click().catch(() => {}); await sleep(1000)
    await signIn(w, 'ad9'); await users(w); await top(w)
    await setFind(w, 'hun')
    const rq = await p.evaluate(() => { const t = document.querySelector('#accTop').getBoundingClientRect(); const wh = document.querySelector('#accWaitHead').getBoundingClientRect(); const hr = [...document.querySelectorAll('hr.adm-sep')].find(h => h.getBoundingClientRect().width > 1)?.getBoundingClientRect(); const o = document.querySelector('#accOthers .od-ghead')?.getBoundingClientRect(); return { waitGap: Math.round((wh.top - t.bottom) * 10) / 10, ruleToBlock: hr && o ? Math.round((o.top - hr.bottom) * 10) / 10 : null } })
    const pr = await panelPic(w, 'U39-request-hun')
    res.push({ tag: 'request-hun', find: 'hun', g: rq, want: 'Waiting 18; RECORD rule->block', pic: pr })
  } finally { await close(w) }
  // pu: an archived man's callsign
  w = await world({ phone: false, state: st('pu') })
  try { await signIn(w, 'ad9'); await users(w); await top(w); await one(w, 'pu-merlin', 'merlin', 'Archived · 1') } finally { await close(w) }
  for (const r of res) {
    if (r.want === 'RECORD' || r.tag === 'request-hun' || r.tag === 'fourout-gaps') { row(`U39-${r.tag}`, 'RECORD', r.g, [r.pic]); continue }
    const v = r.g?.inner ?? r.g?.box
    const verdict = near(r.g?.box, 18) || near(r.g?.inner, 18) ? 'PASS' : 'FAIL'
    row(`U39-${r.tag}`, verdict, { find: r.find, want: r.want + ' at 18px', got: r.g }, [r.pic])
  }
}

if (ONLY.includes('u40')) {
  /* the scripted states (the host's drawing check), each a fresh context: full-page picture and a crop of the panel */
  const shots = []
  const state = async (from, name, fn) => {
    const w = await world({ phone: false, state: st(from) })
    try { await signIn(w, 'ad9'); await users(w); await top(w); await fn(w); const full = `U40-${name}-full.png`; await w.page.screenshot({ path: IMG + full, fullPage: true }); const c = await panelPic(w, `U40-${name}-crop`); shots.push({ name, from, full, crop: c, L: layoutText(await layout(w)).slice(0, 900) }) }
    catch (e) { shots.push({ name, from, err: String(e).slice(0, 200) }) } finally { await close(w) }
  }
  await state('out3', 'q57-rec1-d', async () => {})
  await state('out3', 'q59-rec-d', async w => { const u = await foldUnit(w, 142); await tap(w, foldSel(u), 600); await tap(w, rowIn(PID.ad2, u), 700); await tap(w, lineBtn(149, 'view'), 400); await setFind(w, 'Hun') })
  await state('out3', 'q59-rec2-d', async w => { const u = await foldUnit(w, 142); await tap(w, foldSel(u), 600); await tap(w, rowIn(PID.ad2, u), 700); await tap(w, lineBtn(149, 'view'), 400); await setFind(w, 'Hun'); await setFind(w, '') })
  await state('out2', 'q60-rec1-d', async w => { await tick(w, 'seat:Pilots'); await filterOpen(w, false) })
  await state('out3', 'q61-rec1-d', async w => { await foldG(w, G.out); await setFind(w, 'Rav') })
  // by eye
  await state('out3', 's2-23-d', async () => {})
  await state('base2', 's2-13-d-viewonly-open', async w => { await foldG(w, G.vo) })
  await state('base2', 's2-14-d-block-row-open', async w => { await tap(w, rowIn(PID.ad2, 'oth'), 700) })
  await state('base2', 's2-06-d-rang', async w => { await setFind(w, 'rang') })
  await state('world', 'j6-d-A-149', async () => {})
  const w = await world({ phone: false, state: st('world') })
  try {
    await signIn(w, 'ad'); await users(w); await top(w)
    await w.page.screenshot({ path: IMG + 'U40-s2-08-d-142-empty-block-full.png', fullPage: true }); await panelPic(w, 'U40-s2-08-d-142-empty-block-crop')
    await foldG(w, G.oth); await panelPic(w, 'U40-q00-empty-fold-d-crop')
    await foldG(w, G.oth)
    await pick(w, 149); await users(w); await top(w)
    await panelPic(w, 'U40-s2-37-d-saber-own-in-block-crop')
    shots.push({ name: 's2-08 / q00 / s2-37', full: 'U40-s2-08-d-142-empty-block-full.png' })
  } finally { await close(w) }
  row('U40-D', 'RECORD', shots.map(s => ({ name: s.name, from: s.from, full: s.full, crop: s.crop, err: s.err })), shots.flatMap(s => [s.full, s.crop]).filter(Boolean))
  FACT('u40.layouts', shots.map(s => ({ name: s.name, L: s.L })))
}

if (ONLY.includes('u41')) {
  const w = await world({ phone: false, state: st('u41') })
  const p = w.page
  try {
    await signIn(w, 'ad9'); await users(w); await top(w)
    await foldG(w, G.vo); const u = await foldUnit(w, 142); await tap(w, foldSel(u), 600)
    const m = await p.evaluate(() => {
      const heads = [...document.querySelectorAll('#accList .od-cols .od-c')].map(e => { const r = e.getBoundingClientRect(); return Math.round((r.left + r.width / 2) * 10) / 10 })
      const kind = r => r.closest('#accOutList') ? 'out' : r.closest('#accInList') ? 'inc' : r.closest('#accOtherList') ? 'block' : r.closest('#accViewList') ? 'viewonly' : r.closest('[data-testid="acc-folds"]') ? 'fold142' : 'people'
      return { heads, rows: [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => {
        const b = r.getBoundingClientRect(); const nm = r.querySelector('.acc-name').getBoundingClientRect(); const sub = r.querySelector('.acc-sub')?.getBoundingClientRect()
        const dots = [...r.querySelectorAll(':scope > .od-c')].map(d => { const q = d.getBoundingClientRect(); return Math.round((q.left + q.width / 2) * 10) / 10 })
        const badge = r.querySelector('.ub')?.getBoundingClientRect(); const sq = r.querySelector('.acc-sqn')?.getBoundingClientRect(); const tag = r.querySelector('.od-po')?.getBoundingClientRect(); const you = r.querySelector('.acc-tag.you')?.getBoundingClientRect()
        const firstDot = r.querySelector(':scope > .od-c')?.getBoundingClientRect()
        return { k: kind(r), cs: r.querySelector('.acc-name').childNodes[0].textContent.trim(), signedIn: !!r.querySelector('.ub'), h: Math.round(b.height * 10) / 10, nameL: Math.round(nm.left * 10) / 10, subL: sub ? Math.round(sub.left * 10) / 10 : null, dots, badgeR: badge ? Math.round(badge.right * 10) / 10 : null,
          sqnOnNameLine: sq ? Math.abs((sq.top + sq.height / 2) - (nm.top + nm.height / 2)) < 4 : null, tagRight: tag ? Math.round(tag.right) : null, youRight: you ? Math.round(you.right) : null, firstDotLeft: firstDot ? Math.round(firstDot.left) : null, wide: b.right > innerWidth }
      }) }
    })
    const rows = m.rows
    const byK = k => rows.filter(r => r.k === k)
    const nameLs = [...new Set(rows.map(r => r.nameL))], subLs = [...new Set(rows.filter(r => r.subL != null).map(r => r.subL))]
    const dotCols = rows.filter(r => r.dots.length).map(r => r.dots.join('/'))
    const dotsOk = dotCols.every(d => { const [a, b] = d.split('/').map(Number); return Math.abs(a - m.heads[0]) <= 1 && Math.abs(b - m.heads[1]) <= 1 })
    const hOf = (k, s) => [...new Set(byK(k).filter(r => r.signedIn === s).map(r => r.h))]
    const heights = { peopleNoSignIn: hOf('people', false), peopleSignIn: hOf('people', true), outNoSignIn: hOf('out', false), outSignIn: hOf('out', true), inc: hOf('inc', false), block: [...new Set(byK('block').map(r => r.h))], viewonly: [...new Set(byK('viewonly').map(r => r.h))], fold142: [...new Set(byK('fold142').map(r => r.h))].slice(0, 4) }
    const overDots = rows.filter(r => (r.tagRight && r.firstDotLeft && r.tagRight > r.firstDotLeft) || (r.youRight && r.firstDotLeft && r.youRight > r.firstDotLeft)).map(r => r.cs)
    const badgeRs = [...new Set(rows.filter(r => r.badgeR).map(r => r.badgeR))]
    const sqnLine = rows.filter(r => r.sqnOnNameLine === false).map(r => r.cs)
    const ok = nameLs.length === 1 && subLs.length === 1 && dotsOk && JSON.stringify(heights.outNoSignIn) === JSON.stringify(heights.peopleNoSignIn) && JSON.stringify(heights.outSignIn) === JSON.stringify(heights.peopleSignIn) && JSON.stringify(heights.inc) === JSON.stringify(heights.peopleNoSignIn) && !overDots.length && badgeRs.length <= 1 && !sqnLine.length && !rows.some(r => r.wide)
    const pics = [await crop(w, 'U41-people-out-inc', ['#page-admin [data-testid="acc-groups"]', '#accOutgoing', '#accIncoming']), await crop(w, 'U41-block-viewonly-142', ['#accOthers', '[data-testid="acc-folds"] .od-arch:first-child .acc-row:nth-child(-n+4)'])]
    row('U41', ok ? 'PASS' : 'FAIL', { colHeads: m.heads, nameLefts: nameLs, subLefts: subLs, dotsUnderHeads: dotsOk, heights, badgeRights: badgeRs, tagOrYouOverDots: overDots, sqnNotOnNameLine: sqnLine, rowsMeasured: rows.length, kinds: [...new Set(rows.map(r => r.k))] }, pics)
    row('U41-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
  } finally { await close(w) }
}

if (ONLY.includes('u53')) {
  const shots = []
  let w = await world({ phone: false, state: st('world') })
  const p = () => w.page
  try {
    for (const [u, tag] of [['ad2', 'hunter'], ['ad', 'saber']]) {
      await signIn(w, u); if (u === 'ad') await pick(w, 142); await users(w); await top(w)
      const words = await p().evaluate(() => ({ head: document.querySelector('#accOtherHead')?.textContent.trim(), line: document.querySelector('#accOtherNone')?.textContent.trim() }))
      shots.push({ reader: tag + ' on 142', words, pic: await crop(w, `U53-142-${tag}`, ['#accOthers', '#admNoWaiting']) })
      await foldG(w, G.oth); shots.push({ reader: tag + ' on 142, folded', words: await p().evaluate(() => document.querySelector('#accOtherHead')?.textContent.trim()), pic: await crop(w, `U53-142-${tag}-folded`, ['#accOthers']) }); await foldG(w, G.oth)
      await signOut(w)
    }
    await signIn(w, 'mako'); await users(w); await top(w); await foldG(w, G.vo)
    shots.push({ reader: 'Mako on 150', words: await p().evaluate(() => ({ head: document.querySelector('#accOtherHead')?.textContent.trim(), vo: document.querySelector('#accViewToggle')?.textContent.trim(), rows: [...document.querySelectorAll('#accViewList .acc-row')].map(r => r.textContent.replace(/\s+/g, ' ').trim()) })), pic: await crop(w, 'U53-150-mako', ['#accOthers']) })
    await signOut(w)
  } finally { await close(w) }
  w = await world({ phone: false, state: st('fourout') })
  try {
    await signIn(w, 'ad9'); await users(w); await top(w); await foldG(w, G.vo)
    shots.push({ reader: 'Kestrel on 149 (four-out)', words: await p().evaluate(() => ({ out: document.querySelector('#accOutHead')?.textContent.trim(), inc: document.querySelector('#accInHead')?.textContent.trim(), oth: document.querySelector('#accOtherHead')?.textContent.trim(), vo: document.querySelector('#accViewToggle')?.textContent.trim(), tags: [...document.querySelectorAll('.od-po')].map(t => t.textContent.trim()), waiting: document.querySelector('#admNoWaiting')?.textContent.trim() })), pic: await panelPic(w, 'U53-149-fourout') })
    await tick(w, 'seat:Personnel'); await filterOpen(w, false)
    shots.push({ reader: 'Kestrel, Personnel ticked', words: await p().evaluate(() => [...document.querySelectorAll('#page-admin .adm-note')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.closest('#accOutgoing,#accIncoming,#accOthers')?.id || e.id || 'page') + ': ' + e.textContent.trim())), pic: await panelPic(w, 'U53-149-personnel-nobody-matches') })
    await clearAll(w)
  } finally { await close(w) }
  row('U53', 'RECORD', shots.map(s => ({ reader: s.reader, words: s.words })), shots.map(s => s.pic))
}
dump('res-u39.json'); await closeAll()
