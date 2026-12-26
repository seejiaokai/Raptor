// p-s2 v1 - walker P (n244, his iPhone: WebKit 402x874 x3, touch). P2 the fold laid out on a phone (F40, A15, F55 at 402,
// beside c84-a-p.png; S1 the tag side by side), P3 a row opened half under the pinned rows (F82 phone, F88, A27 phone,
// F84's fully-in-view and last rows). World `cards`; the ruled example's Harrier posting (16 Jul 27, Overseas Sqn, the
// chip left as it opens) made by Kestrel's finger on the Leave War's one-day sheet, then Hunter signs in (one tab).
// The page moved only by the browser's own instant scroll (a hand's drag stand-in: WebKit takes no outside drag), every
// press a finger at its own measured place. ONLY=fold,slide.
import { open, signIn, say, J, closeAll, done, sleep, tapAt, boxOf, row, dump, shot, vis, TT, lwOpen, pidOf, cellTap, chips, litChips, sheetNow, users, band, map, compact, jumps, jstr, lit, line, settle, scrollToY, scrollBy, toTop, toFoot, openRowInfo, rowSel, at, pick, go, frames } from './p-lib.mjs'
say('p-s2 v3 (v2: the band read stuck, the row checked under the finger, the opened name read from the open row; v3: the band\'s foot = where a finger stops meeting it; v4: slide2, the fold\'s first row)')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
let s, P
async function signOut() { await tapAt(s, '#burger', null, 700); await tapAt(s, '#drawerLogout', null, 900); await P.waitForSelector('#luser:visible', { timeout: 15000 }); s.who = null }
async function pickDate(boxTestid, iso) {
  await tapAt(s, TT(boxTestid), null, 700)
  for (let i = 0; i < 30; i++) {
    const d = await boxOf(s, `.dcal-card [data-iso="${iso}"]`); if (d) { await tapAt(s, d, null, 700); return true }
    const nx = await boxOf(s, '.dcal-card .dcal-nav[aria-label="Next month"]'); if (!nx) break
    await tapAt(s, nx, null, 300)
  }
  return false
}
/* the fold read: its button, its parts' headings, each row's name, tag, boxes */
const foldRead = (unitNum) => P.evaluate(num => {
  const btn = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim()))
  if (!btn) return null
  const id = btn.dataset.fold
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => e.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const bx = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, r: Math.round(r.right * 10) / 10 } }
  const body = btn.closest('[data-testid="acc-folds"]') || document
  const parts = ['people', 'outgoing', 'incoming'].map(k => { const p = [...body.querySelectorAll(`[data-testid="acc-fold-${k}"]`)].find(e => e.closest('[data-fold-body], div') && shown(e) && (e.id === '' || e.id.endsWith(id) || true)); return p ? { k, el: p } : null }).filter(Boolean)
  const partOut = parts.map(({ k, el }) => {
    const head = el.querySelector('h4, .od-ghead, .adm-sub, button, [role="heading"]')
    const rows = [...el.querySelectorAll('.acc-row[data-person]')].filter(shown).map(r => {
      const nm = r.querySelector('.acc-name'), tag = r.querySelector('[data-testid^="po-tag-"]'), dot = r.querySelector('.acc-dot, [class*="dot"]')
      return { name: (nm?.childNodes[0]?.textContent || '').trim(), nameBox: nm ? bx(nm) : null, nameCut: nm ? nm.scrollWidth > nm.clientWidth + 1 : null, sub: t(r).slice(0, 90), tag: tag ? t(tag) : null, tagBox: tag ? bx(tag) : null, row: bx(r), dot: dot ? bx(dot) : null }
    })
    return { k, head: head ? t(head) : null, headBox: head ? bx(head) : null, n: rows.length, rows }
  })
  return { button: t(btn), expanded: btn.getAttribute('aria-expanded'), id, btnBox: bx(btn), parts: partOut, wide: document.documentElement.scrollWidth > innerWidth + 1 }
}, String(unitNum))

if (want('fold') || want('slide') || want('slide2')) {
  s = await open('cards'); P = s.page
  // the ruled example: Kestrel posts Harrier out of 149 on 16 Jul 27, the chip left as it opens
  await signIn(s, 'ad9'); await lwOpen(s)
  const hp = await pidOf(s, 'Harrier')
  await cellTap(s, hp, '2026-12-09', 'P2-00-harrier-day'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
  const c0 = await chips(s, 'po'); const ok = await pickDate('po-date', '2027-07-16'); const n0 = await sheetNow(s)
  await shot(s, 'P2-01-harrier-sheet')
  await tapAt(s, TT('po-confirm'), null, 1000); const n1 = await sheetNow(s)
  row('set-up: Kestrel posts Harrier out 16 Jul 27 by the one-day sheet, chip as it opens', litChips(c0) === 'overseas' && ok && n0.date === '2027-07-16' && !n1.sheet ? 'chk-PASS' : 'chk-FAIL', { lit: litChips(c0), date: n0.date, line: n0.words['po-line'], after: n1.sheet, errs: s.errs }, ['P2-01-harrier-sheet.png'])
  await signOut(); await signIn(s, 'ad2')
  await users(s)
  const js0 = await jumps(s); const m0 = await map(s)
  say('  142 Users', jstr(js0), compact(m0))
  row('world whole: cards · 142 as Hunter, after the posting', /People · 59/.test(J(m0.toks)) && js0.length === 4 ? 'chk-PASS' : 'chk-FAIL', { jumps: jstr(js0), map: compact(m0) })
}

if (want('fold')) {
  // F40 / A15 phone: to the foot, the 149 fold
  await toFoot(s); await sleep(300)
  let f = await foldRead(149); say('  fold closed', J(f && { button: f.button, expanded: f.expanded, box: f.btnBox }))
  const fb = `#page-admin [data-fold="${f.id}"]`
  const b = await band(s); const fbBox = await boxOf(s, fb)
  if (fbBox.y < (b.top?.b ?? 0) + 4) { await scrollBy(s, fbBox.y - (b.top?.b ?? 0) - 120) }
  const t = await tapAt(s, fb, 'P2-02-fold-149-tap', 800)
  // lay it as drawn: the fold's button just under the pinned rows
  const fb2 = await boxOf(s, fb); const b2 = await band(s)
  await scrollBy(s, fb2.y - (b2.top?.b ?? 0) - 4); await sleep(300)
  f = await foldRead(149)
  await shot(s, 'P2-03-fold-149-open-as-drawn')
  say('  fold open', J(f))
  const heads = f.parts.map(p => p.head)
  const out = f.parts.find(p => p.k === 'outgoing'), inn = f.parts.find(p => p.k === 'incoming'), ppl = f.parts.find(p => p.k === 'people')
  row('F40/A15 phone: "149 · 9 people" opens People · 8 / Outgoing · 1 (Harrier) / Incoming · 1 (Heron), in that order', /149 · 9 people/.test(f.button) && /People · 8/i.test(heads[0] || '') && /Outgoing · 1/i.test(heads[1] || '') && /Incoming · 1/i.test(heads[2] || '') && out?.rows[0]?.name === 'Harrier' && inn?.rows[0]?.name === 'Heron' && ppl?.n === 8 ? 'chk-PASS' : 'chk-FAIL',
    { button: f.button, heads, people: ppl?.rows.map(r => r.name), outgoing: out?.rows.map(r => r.name + ' [' + r.tag + ']'), incoming: inn?.rows.map(r => r.name + ' [' + r.tag + ']'), sideways: f.wide }, ['P2-02-fold-149-tap-tap.png', 'P2-03-fold-149-open-as-drawn.png'])
  // the lower half: Outgoing and Incoming in view
  const ob = out ? out.headBox : null
  if (ob) { await scrollBy(s, ob.y - 300); await sleep(250) }
  await shot(s, 'P2-04-fold-149-moving-parts')
  f = await foldRead(149)
  // F55: every row one line, name not cut unless ellipsed, tag inside the row, on the name line's right
  const rowsAll = f.parts.flatMap(p => p.rows.map(r => ({ part: p.k, ...r })))
  const hs = [...new Set(rowsAll.map(r => Math.round(r.row.h)))]
  const tagInside = rowsAll.filter(r => r.tagBox).map(r => ({ n: r.name, tagR: r.tagBox.r, rowR: r.row.r, inside: r.tagBox.r <= r.row.r + 0.5, tagText: r.tag }))
  row('F55 phone 402: the fold\'s rows measured (heights, tags inside, names)', 'RECORD', { heights: hs, rows: rowsAll.map(r => ({ part: r.part, n: r.name, h: r.row.h, nameW: r.nameBox?.w, cut: r.nameCut, tag: r.tag, tagBox: r.tagBox })), tagInside, headsBoxes: f.parts.map(p => ({ k: p.k, head: p.head, box: p.headBox })) }, ['P2-03-fold-149-open-as-drawn.png', 'P2-04-fold-149-moving-parts.png'])
  // S1: the tag in the fold vs Harrier's own page (Hunter holds Plan of 149: pick 149, its Users' Outgoing)
  const foldTags = { harrier: out?.rows[0]?.tag, heron: inn?.rows[0]?.tag }
  await pick(s, 149); await sleep(600); await users(s)
  const own = await P.evaluate(() => { const t = e => e.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); const f = cs => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); const tg = r?.querySelector('[data-testid^="po-tag-"]'); return tg ? t(tg) : null }; return { harrier: f('Harrier'), heron: f('Heron') } })
  const hb = await boxOf(s, '#accOutHead'); if (hb) { await scrollBy(s, hb.y - 260) }
  await shot(s, 'P2-05-149-own-page-outgoing-incoming')
  row('S1/F44 the tag in the fold and on 149\'s own page read alike', foldTags.harrier === own.harrier && foldTags.heron === own.heron ? 'chk-PASS' : 'chk-FAIL', { fold: foldTags, own }, ['P2-04-fold-149-moving-parts.png', 'P2-05-149-own-page-outgoing-incoming.png'])
  await pick(s, 142); await sleep(600); await users(s)
  say('errs', J(s.errs)); row('P2 errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
}

/* ---- P3: a row opened half under the pinned rows ---- */
/* v2: the band's foot read once it is STUCK (the page scrolled), the row laid so 45% of it stands under that foot, the
   finger on the middle of the part still showing, checked to be that row before the tap; the opened row's name read
   from the open row itself (the row is drawn again when it opens) */
const openName = () => P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const r = ed?.closest('.acc-row'); const nm = r?.querySelector('.acc-name'); if (!nm) return null; const b = nm.getBoundingClientRect(); return { name: (nm.childNodes[0]?.textContent || '').trim(), top: Math.round(b.top * 10) / 10, bottom: Math.round(b.bottom * 10) / 10, x: b.left, w: b.width } })
/* v3: the pinned rows' real foot - the first y (at the screen's middle) where what a finger meets is no longer in them */
const realFoot = () => P.evaluate(() => { for (let y = 60; y < 400; y++) { const e = document.elementFromPoint(201, y); if (e && !e.closest('#accTop, .od-jumps, .topbar, #shell > .topbar')) return y } return null })
const bandFoot = async () => (await realFoot()) ?? ((await band(s)).top?.b ?? 0)
async function halfUnder(cs, scope, tag) {
  await toTop(s); await scrollBy(s, 500)
  const foot = await bandFoot()
  const sel = await rowSel(s, cs, scope)
  if (!sel) return { none: cs }
  let rb = await boxOf(s, sel), want = 0
  for (let i = 0; i < 8; i++) { rb = await boxOf(s, sel); want = foot - rb.h * 0.45; if (Math.abs(rb.y - want) < 2) break; await scrollBy(s, rb.y - want) }
  rb = await boxOf(s, sel)
  const foot2 = await bandFoot()
  const y0 = await P.evaluate(() => scrollY), max = await P.evaluate(() => document.scrollingElement.scrollHeight - innerHeight)
  if (Math.abs(rb.y - (foot2 - rb.h * 0.45)) > 3) { await shot(s, `P3-${tag}-0-cannot`); return { cs, unreachable: true, rowTop: Math.round(rb.y), bandFoot: foot2, y: y0, max, why: 'the page ends before this row reaches the pinned rows' } }
  await shot(s, `P3-${tag}-0-before`)
  const px = rb.x + rb.w / 2, py = (foot2 + rb.y + rb.h) / 2
  const under = await at(s, px, py)
  if (under?.row !== cs) return { cs, miss: true, under }
  const tp = await tapAt(s, { x: px - 1, y: py - 1, w: 2, h: 2 }, `P3-${tag}-1-open`, 900)
  const y1 = await P.evaluate(() => scrollY)
  const o = await openName(); const foot3 = await bandFoot()
  const atNm = o ? await at(s, o.x + Math.min(o.w / 2, 20), (o.top + o.bottom) / 2) : null
  return { cs, before: { rowTop: Math.round(rb.y), rowH: Math.round(rb.h), bandFoot: foot2, y: y0 }, tapAt: [Math.round(px), Math.round(py)], underFinger: under, moved: Math.round(y1 - y0), opened: o, after: { bandFoot: foot3, clear: o ? o.top >= foot3 - 0.5 : null, atName: atNm }, pics: tp?.pics }
}
if (want('slide')) {
  if (!want('fold')) { /* (the world from the set-up above) */ }
  // the fold opened for the fold's rows (149), left open
  await toFoot(s); const fid = (await foldRead(149))?.id
  if (fid && (await P.getAttribute(`#page-admin [data-fold="${fid}"]`, 'aria-expanded')) !== 'true') await tapAt(s, `#page-admin [data-fold="${fid}"]`, null, 800)
  const cases = [['Rune', '#accList', 'people-Rune'], ['Cinch', '#page-admin', 'outgoing-Cinch'], ['Basher', '#page-admin', 'incoming-Basher'], ['Merlin', '[data-testid="acc-folds"]', 'fold-people-Merlin'], ['Harrier', '[data-testid="acc-folds"]', 'fold-outgoing-Harrier'], ['Heron', '[data-testid="acc-folds"]', 'fold-incoming-Heron']]
  for (const [cs, scope, tag] of cases) {
    const r = await halfUnder(cs, scope, tag)
    row(`F82/A27 phone: ${tag} opened by a finger on its visible part, half under the pinned rows -> his name shows below them`, r.none || r.miss ? 'NOT WALKED' : r.unreachable ? 'RECORD' : (r.opened?.name === cs && r.after.clear && r.underFinger?.row === cs ? 'chk-PASS' : 'chk-FAIL'), r, [r.unreachable ? `P3-${tag}-0-cannot.png` : `P3-${tag}-0-before.png`, ...(r.pics || [])])
    await settle(s)
    // close it again (its own Cancel, at its place, or the row's head)
    if (await boxOf(s, '#accEdCancel')) await tapAt(s, '#accEdCancel', null, 700)
  }
  // F84: a row fully in view - opening moves nothing
  await toTop(s); await scrollBy(s, 300)
  const selR = await rowSel(s, 'Saint', '#accList'); let rb = await boxOf(s, selR)
  await scrollBy(s, rb.y - 420); rb = await boxOf(s, selR)
  const y0 = await P.evaluate(() => scrollY); const tp = await tapAt(s, selR, 'P3-inview-Saint', 900); const y1 = await P.evaluate(() => scrollY)
  row('F84 phone: a row fully in view opens with nothing moved', y1 === y0 ? 'chk-PASS' : 'chk-FAIL', { rowTop: Math.round(rb.y), moved: y1 - y0, opened: (await openRowInfo(s))?.name }, tp?.pics)
  if (await boxOf(s, '#accEdCancel')) await tapAt(s, '#accEdCancel', null, 700)
  // F84: the last row of the page, half under the band, the page at its end
  await toFoot(s)
  const last = await P.evaluate(() => { const rows = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1); const r = rows.at(-1); return r ? (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() : null })
  say('  last row', last)
  const rL = await halfUnder(last, '#page-admin', 'last-' + last)
  row(`F84 phone: the page's last row (${last}) half under the pinned rows at the page's end -> opened, name shows`, rL.unreachable ? 'RECORD' : rL.opened?.name === last && rL.after.clear ? 'chk-PASS' : 'chk-FAIL', rL, [rL.unreachable ? `P3-last-${last}-0-cannot.png` : `P3-last-${last}-0-before.png`, ...(rL.pics || [])])
  // F88: the opened cut row's sign-in box tapped: below the band, Save reachable (no keyboard in this test browser)
  if (await boxOf(s, '#accEdCancel')) await tapAt(s, '#accEdCancel', null, 700)
  const rO = await halfUnder('Outlaw', '#accList', 'people-Outlaw-signin')
  const sb = await boxOf(s, '#accEdName'); let f88 = { row: rO }
  if (sb) {
    const tp2 = await tapAt(s, '#accEdName', 'P3-people-Outlaw-signin-box', 800)
    const sb2 = await boxOf(s, '#accEdName'); const b2 = await band(s); const sv = await boxOf(s, '#accEdSave')
    f88 = { ...f88, box: sb2, bandFoot: b2.top?.b, belowBand: sb2.y >= (b2.top?.b ?? 0), save: sv, saveOnScreen: sv ? sv.y + sv.h <= 874 : null, focus: await P.evaluate(() => document.activeElement?.id), pics: tp2?.pics }
  }
  row('F88 phone: the cut row opened by a finger, its sign-in box tapped -> below the pinned rows, Save on screen (the keys: his iPhone only)', f88.belowBand && f88.saveOnScreen ? 'chk-PASS' : 'chk-FAIL', f88, [`P3-people-Outlaw-signin-0-before.png`, ...(rO.pics || []), ...(f88.pics || [])])
  if (await boxOf(s, '#accEdCancel')) await tapAt(s, '#accEdCancel', null, 700)
  say('errs', J(s.errs)); row('P3 errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
}
/* v4: slide2 - the one fold row the page's end lets reach the pinned rows (Condor, the fold's first), the fold opened */
if (want('slide2')) {
  await toFoot(s); const fid = (await foldRead(149))?.id
  if (fid && (await P.getAttribute(`#page-admin [data-fold="${fid}"]`, 'aria-expanded')) !== 'true') await tapAt(s, `#page-admin [data-fold="${fid}"]`, null, 800)
  const r = await halfUnder('Condor', '[data-testid="acc-folds"]', 'fold-people-Condor')
  row('F82/A27 phone: fold-people-Condor (149\'s fold, its first row) opened by a finger half under the pinned rows -> his name shows below them', r.unreachable ? 'RECORD' : (r.opened?.name === 'Condor' && r.after.clear && r.underFinger?.row === 'Condor' ? 'chk-PASS' : 'chk-FAIL'), r, [r.unreachable ? 'P3-fold-people-Condor-0-cannot.png' : 'P3-fold-people-Condor-0-before.png', ...(r.pics || [])])
  say('errs', J(s.errs))
}
if (s) await done(s)
dump('p-s2-' + (ONLY || 'all') + '.json')
await closeAll()
