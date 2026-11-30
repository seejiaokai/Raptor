// rd-walk v1 - walker RD (desktop 1536, Chromium started at 125%): U3's re-walk after fix rounds 1 and 2.
// Brief: docs/superpowers/briefs/2026-11-30-msq-s2-u3-rewalk-brief.md. Items B, C, D, E, A (U14, U13, U17), PU (1-6).
// ONLY=B,C,... to run some. Every world a fresh copy of the saved world (rd-world.mjs), every set-up by the app's controls.
import * as L from './rd-lib.mjs'
import * as H from './rd-help.mjs'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
const { say, J } = L
say('rd-walk v1', 'out', L.OUT)
const foldRow = async (s, num, cs) => (await H.rowIn(s, num, cs).innerText().catch(() => '(none)')).replace(/\s+/g, ' ')

/* the line under a row's name, as drawn: the visible words (text nodes with a width), and around every "·" the gap from
   the last letter before it and to the first letter after it, on the same line (px) */
const subLine = (s, sel) => s.page.evaluate(sel => {
  const el = document.querySelector(sel); if (!el) return null
  const chars = []
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n
  while ((n = tw.nextNode())) for (let i = 0; i < n.data.length; i++) {
    const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getClientRects()[0]
    chars.push({ c: n.data[i], l: b && b.width > 0 ? b.left : null, r: b && b.width > 0 ? b.right : null, t: b ? b.top : null, w: b ? b.width : 0, shown: !!(b && (b.width > 0 || /\s/.test(n.data[i]))) && !!n.parentElement.getClientRects().length })
  }
  const seen = chars.filter(c => c.shown).map(c => c.c).join('').replace(/\s+/g, ' ').trim()
  const gaps = []
  chars.forEach((c, i) => {
    if (c.c !== '·' || c.l == null) return
    let a = i - 1; while (a >= 0 && (c.l == null || /\s/.test(chars[a].c) || chars[a].r == null)) a--
    let z = i + 1; while (z < chars.length && (/\s/.test(chars[z].c) || chars[z].l == null)) z++
    gaps.push({ before: a >= 0 ? Math.round((c.l - chars[a].r) * 10) / 10 : null, after: z < chars.length ? Math.round((chars[z].l - c.r) * 10) / 10 : null, line: a >= 0 && Math.abs(chars[a].t - c.t) < 3 ? 'same' : 'wrapped' })
  })
  const rw = el.querySelector('.od-rw')
  return { seen, gaps, rwDisplay: rw ? getComputedStyle(rw).display : '(no .od-rw)', cls: el.className }
}, sel)
const act = s => s.page.evaluate(() => {
  const a = document.activeElement; if (!a || a === document.body) return { on: 'body (nothing)' }
  const row = a.closest('.acc-row'); const where = a.closest('[data-testid="acc-folds"]') ? 'fold ' + (a.closest('.acc-list')?.dataset.unit || a.dataset.fold || '') : a.closest('[data-testid="acc-groups"]') ? 'people' : a.closest('#accArchived') ? 'archived' : 'other'
  const c = getComputedStyle(a)
  const rw = row?.querySelector('.od-rw')
  return { rwColor: rw ? getComputedStyle(rw).color : undefined, sel: getSelection().type, on: a.id || a.dataset.fold || (a.className && String(a.className).slice(0, 30)) || a.tagName, fold: a.dataset.fold || null, text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40), person: row?.dataset.person || null, where, focusVisible: a.matches(':focus-visible'), outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, shadow: c.boxShadow.slice(0, 60) }
})
async function tabTo(s, id, max = 220) { let n = 0, a = await act(s); while (a.on !== id && n < max) { await s.page.keyboard.press('Tab'); n++; a = await act(s) } return { n, a } }
/* a picture round the element that holds the keys */
async function picFocus(s, name, pad = 16) {
  const box = await s.page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const r = a.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
  if (!box) return L.shot(s, name)
  return L.shot(s, name, { x: box.x - pad - 40, y: box.y - pad - 60, w: box.w + 2 * pad + 80, h: box.h + 2 * pad + 120 })
}

/* ---------------- B: the role words on the short rows ---------------- */
await H.run('B', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s); await H.pressFold(s, '142'); await H.pressFold(s, '150')
  const rows = await P.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].map(r => r.dataset.person + '@' + (r.closest('.acc-list')?.dataset.unit || '')))
  saw.push(`short rows drawn: ${rows.length}`)
  const all = []
  for (const k of rows) {
    const [pid, unit] = k.split('@')
    const sl = await subLine(s, `[data-testid="acc-folds"] .acc-list[data-unit="${unit}"] .acc-row[data-person="${pid}"] .acc-sub`)
    const name = await P.evaluate(([pid, unit]) => document.querySelector(`[data-testid="acc-folds"] .acc-list[data-unit="${unit}"] .acc-row[data-person="${pid}"] .acc-name`)?.childNodes[0]?.textContent.trim(), [pid, unit])
    all.push({ name, unit, ...sl })
  }
  const roleRows = all.filter(r => /· (admin|master admin, full access)/.test(r.seen))
  const gapsAll = all.flatMap(r => r.gaps)
  const befores = [...new Set(gapsAll.map(g => g.before))], afters = [...new Set(gapsAll.map(g => g.after))]
  const pick = n => all.find(r => r.name === n)
  saw.push(`Hunter "${pick('Hunter')?.seen}" gaps ${J(pick('Hunter')?.gaps)} | Saber "${pick('Saber')?.seen}" gaps ${J(pick('Saber')?.gaps)} | Ranger "${pick('Ranger')?.seen}" gaps ${J(pick('Ranger')?.gaps)} | Mako "${pick('Mako')?.seen}"`)
  saw.push(`rows with a role word shown: ${roleRows.map(r => r.name + ' (' + r.seen.replace(/^.*?CAT \S+/, '') + ')').join('; ')}`)
  saw.push(`every short row, gap before a dot: ${J(befores)} px, after: ${J(afters)} px (over ${gapsAll.length} dots); .od-rw display on short rows: ${J([...new Set(all.map(r => r.rwDisplay))])}`)
  saw.push(`rows whose role word is in the page but not shown: ${all.filter(r => r.rwDisplay === 'none').map(r => r.name).join(', ') || 'none'}`)
  if (!/· admin · also plans 149$/.test(pick('Hunter')?.seen || '')) ok = false
  if (!/· master admin, full access$/.test(pick('Saber')?.seen || '')) ok = false
  if (!/· also views 149$/.test(pick('Ranger')?.seen || '') || /admin/.test(pick('Ranger')?.seen || '')) ok = false
  if (Math.max(...befores) - Math.min(...befores) > 1.5 || Math.max(...afters) - Math.min(...afters) > 1.5) ok = false
  for (const n of ['Hunter', 'Saber', 'Ranger']) pics.push(await L.shotEl(s, `B-1-row-${n.toLowerCase()}`, H.rowIn(s, '142', n), 2))
  pics.push(await L.shotEl(s, 'B-1-row-mako-150', H.rowIn(s, '150', 'Mako'), 2))
  pics.push(await H.picFolds(s, 'B-2-folds-open'))
  // also: the whole rows on People (the other place .od-rw is drawn) - shown as before: the role in the badge column, the words hidden
  const people = []
  for (const cs of ['Kestrel', 'Osprey', 'Hunter']) {
    const pid = await H.ownRow(s, cs).getAttribute('data-person')
    const sl = await subLine(s, `[data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-sub`)
    const badge = await H.ownRow(s, cs).evaluate(r => [...r.querySelectorAll('*')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && /^(ADMIN|MEMBER|Admin|Member|Master admin|MASTER ADMIN)$/i.test(e.textContent.trim())).map(e => e.textContent.trim()))
    people.push({ cs, short: /od-ssub/.test(sl?.cls || ''), seen: sl?.seen, rwDisplay: sl?.rwDisplay, gaps: sl?.gaps, badge })
  }
  saw.push(`rows on People (Kestrel, Osprey whole rows; Hunter, a Plan holder from 142): ${J(people)}`)
  if (people.some(p => !p.short && p.rwDisplay !== 'none' && p.rwDisplay !== '(no .od-rw)')) { ok = false; saw.push('a whole row now shows the role words too (changed)') }
  await P.evaluate(() => window.scrollTo(0, 0)); await P.waitForTimeout(200)
  const g = await P.locator('[data-testid="acc-groups"]').first().boundingBox()
  await P.locator('[data-testid="acc-groups"]').first().scrollIntoViewIfNeeded(); await P.waitForTimeout(200)
  const g2 = await P.locator('[data-testid="acc-groups"]').first().boundingBox()
  pics.push(await L.shot(s, 'B-3-people-whole-rows', { x: g2.x - 10, y: Math.max(60, g2.y - 40), w: g2.width + 20, h: Math.min(700, g2.height + 50) }))
  saw.push(`admin categories: ${J(await P.evaluate(async () => { document.querySelector('.adm-back')?.click(); await new Promise(r => setTimeout(r, 500)); return [...document.querySelectorAll('#page-admin button.adm-cat')].map(b => b.childNodes[0]?.textContent.trim() || b.textContent.trim()) }))}`)
  return { ok, saw: saw.join(' || '), pics }
})

/* the drawings beside the rows: one page with the three rows (drawn at 1.25) and the drawings' crops (drawn at 2x),
   each shown at its CSS size, so one scale */
if (L.want('B') && existsSync(`${L.OUT}/B-1-row-hunter.png`)) {
  const b = await L.launch()
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 })
  const pg = await ctx.newPage()
  const img = async (f, scale) => { const buf = readFileSync(f); const { w, h } = await (async () => { const p2 = await ctx.newPage(); await p2.setContent(`<img id=i src="data:image/png;base64,${buf.toString('base64')}">`); const d = await p2.evaluate(() => ({ w: document.getElementById('i').naturalWidth, h: document.getElementById('i').naturalHeight })); await p2.close(); return d })(); return `<img src="data:image/png;base64,${buf.toString('base64')}" style="width:${Math.round(w / scale)}px;height:${Math.round(h / scale)}px;display:block;border:1px solid #ccc">` }
  const D = resolve(L.ROOT, 'docs/mock/2026-11-25-msq-pick-guard-q3/drawn')
  const html = `<body style="font:13px system-ui;margin:16px;display:flex;gap:28px;align-items:flex-start;background:#fff">
   <div><div style="font-weight:600;margin-bottom:6px">The built app (fix round 2), desktop 1536 at 125%</div>
    ${['hunter', 'saber', 'ranger'].map(n => '').join('')}
    ${await img(`${L.OUT}/B-1-row-hunter.png`, 1.25)}<div style="height:6px"></div>${await img(`${L.OUT}/B-1-row-saber.png`, 1.25)}<div style="height:6px"></div>${await img(`${L.OUT}/B-1-row-ranger.png`, 1.25)}</div>
   <div><div style="font-weight:600;margin-bottom:6px">Drawing u6-d-folded-crop</div>${await img(`${D}/u6-d-folded-crop.png`, 2)}
    <div style="font-weight:600;margin:12px 0 6px">Drawing s2-16-d-admin-opened-crop</div>${await img(`${D}/s2-16-d-admin-opened-crop.png`, 2)}</div></body>`
  await pg.setContent(html); await pg.waitForTimeout(300)
  const box = await pg.evaluate(() => { const r = document.body.getBoundingClientRect(); return { w: Math.ceil(document.body.scrollWidth + 20), h: Math.ceil(document.body.scrollHeight + 20) } })
  await pg.setViewportSize({ width: Math.min(1400, box.w), height: Math.min(1600, box.h) })
  await pg.screenshot({ path: `${L.OUT}/B-4-rows-beside-drawings.png`, fullPage: true })
  say('B-4-rows-beside-drawings.png written')
  await ctx.close()
}

/* ---------------- C: the search over an open, changed row (U10 step 4) ---------------- */
await H.run('C', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  await H.find(s, 'Ran'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pickLine(s, '149', 'none')
  const e1 = await H.ed(s), u1 = await L.usersNow(s)
  pics.push(await H.picFolds(s, 'C-1-ran-ranger-none'))
  saw.push(`1 "Ran", Ranger opened, None picked: row ${J(e1.map(e => ({ pid: e.pid, where: e.where, picked: e.lines[0]?.picked, unsaved: e.unsaved })))}, folds ${J(u1.folds.map(f => f.head + ' ' + f.exp + ' ' + f.rows.length))}`)
  if (e1.length !== 1 || e1[0].lines[0]?.picked !== 'none') ok = false
  await H.find(s, 'Osp')
  const e2 = await H.ed(s), u2 = await L.usersNow(s), n2 = await H.note(s)
  pics.push(await H.picFolds(s, 'C-2-osp-typed'))
  saw.push(`2 "Osp" typed in place of "Ran": search "${u2.find}", folds ${J(u2.folds.map(f => ({ h: f.head, exp: f.exp, rows: f.rows.map(r => r.text.match(/^[A-Z][a-z]+/)?.[0]) })))}, open rows drawn ${J(e2.map(e => ({ pid: e.pid, where: e.where, picked: e.lines[0]?.picked })))}, People ${J(u2.own.map(o => o.name))}, note ${J(n2)}`)
  const f142 = u2.folds.find(f => / 142 /.test(f.head))
  const c2 = { open142: f142?.exp === 'true', rowDrawn: e2.length === 1 && e2[0].pid === 'bane', none: e2[0]?.lines[0]?.picked === 'none' }
  saw.push(`  EXPECTED ▾142 drawn open ${c2.open142}; Ranger's row open ${c2.rowDrawn}; None picked ${c2.none}`)
  if (!c2.open142 || !c2.rowDrawn || !c2.none) ok = false
  s.c2 = c2
  await H.pressFold(s, '142')
  const e3 = await H.ed(s), u3 = await L.usersNow(s), n3 = await H.note(s)
  pics.push(await H.picFolds(s, 'C-3-142-pressed'))
  saw.push(`3 "▾ 142" pressed: folds ${J(u3.folds.map(f => f.head + ' ' + f.exp + ' ' + f.rows.length))}, open rows ${e3.length}, note ${J(n3)}`)
  if (e3.length || n3.length || u3.folds.find(f => / 142 /.test(f.head))?.exp !== 'false') ok = false
  await H.clearX(s)
  const u4 = await L.usersNow(s), e4 = await H.ed(s)
  pics.push(await H.picFolds(s, 'C-4-search-cleared'))
  saw.push(`4 search cleared by ✕: "${u4.find}", folds ${J(u4.folds.map(f => f.head + ' ' + f.exp + ' ' + f.rows.length))}, open rows ${e4.length}, note ${J(await H.note(s))}`)
  if (u4.folds.find(f => / 142 /.test(f.head))?.exp !== 'true') await H.pressFold(s, '142')
  const r5 = await foldRow(s, '142', 'Ranger')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e5 = await H.ed(s)
  pics.push(await H.picEd(s, 'C-5-ranger-reads-view'))
  saw.push(`5 Ranger's row "${r5}"; opened: picked ${e5[0]?.lines[0]?.picked}`)
  if (e5[0]?.lines[0]?.picked !== 'view' || !/views 149/.test(r5)) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* C2: the same, but after "Osp" the search is cleared (not the heading pressed) - is the held row and its None back? */
await H.run('C2', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true
  await H.users(s)
  await H.find(s, 'Ran'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pickLine(s, '149', 'none')
  await H.find(s, 'Osp')
  const e1 = await H.ed(s), u1 = await L.usersNow(s)
  saw.push(`1 "Ran", Ranger None, then "Osp": 142 ${u1.folds[0].head} exp ${u1.folds[0].exp} rows ${u1.folds[0].rows.length}; open rows drawn ${e1.length}`)
  await H.clearX(s)
  const e2 = await H.ed(s), u2 = await L.usersNow(s), n2 = await H.note(s)
  pics.push(await H.picEd(s, 'C2-1-osp-then-cleared-row-back'))
  saw.push(`2 search cleared by ✕: 142 exp ${u2.folds[0].exp}, open rows ${J(e2.map(e => ({ pid: e.pid, where: e.where, picked: e.lines[0]?.picked, unsaved: e.unsaved })))}, note ${J(n2)}`)
  if (e2.length !== 1 || e2[0].pid !== 'bane' || e2[0].lines[0]?.picked !== 'none' || n2.length) ok = false
  await s.page.locator('#accEdCancel').click(); await s.page.waitForTimeout(400)
  if ((await L.usersNow(s)).folds[0].exp !== 'true') await H.pressFold(s, '142')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e3 = await H.ed(s)
  saw.push(`3 Cancel, reopened: ${e3[0]?.lines[0]?.picked}`); if (e3[0]?.lines[0]?.picked !== 'view') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* ---------------- D: the CAT choices ---------------- */
await H.run('D', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  await H.openFilter(s); const f0 = await H.filterNow(s); await H.closeFilterBtn(s)
  const offered0 = f0.groups.find(g => g.g === 'CAT')?.ticks.map(t => t.replace(/\*$/, '')) || []
  await L.hit(s, '#accAddOpen', 600)
  await L.vis(s, '#accAddCs').first().click(); await P.keyboard.type('Finch')
  await P.fill('#accAddIni', 'FN'); await P.selectOption('#accAddSeat', 'FCP'); await P.waitForTimeout(250)
  const opts = await P.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value).filter(Boolean))
  const cat = opts.find(o => !offered0.includes(o))
  saw.push(`1 the Filter's CATs before: ${J(offered0)}; the form's CATs for a Pilot: ${J(opts)}; picked one nobody live holds: ${cat}`)
  if (!cat) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' - every CAT the form offers is already held', pics }
  await P.selectOption('#accAddCat', cat)
  pics.push(await H.picTop(s, 'D-1-add-finch', 460))
  await L.hit(s, '#accAdd', 1200)
  if (await L.vis(s, '#accAddCancel').count()) await L.hit(s, '#accAddCancel', 400)
  const fr = await H.ownRow(s, 'Finch')
  saw.push(`2 Finch added: on People ${await fr.count()} "${(await fr.innerText().catch(() => '')).replace(/\s+/g, ' ')}"`)
  if (!(await fr.count())) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' - Finch was not added', pics }
  await H.openFilter(s); const f1 = await H.filterNow(s); await H.closeFilterBtn(s)
  saw.push(`  CATs with Finch live: ${J(f1.groups.find(g => g.g === 'CAT')?.ticks)}`)
  await H.tap(s, fr)
  pics.push(await H.picEd(s, 'D-2-finch-row'))
  await L.hit(s, '#accEdArchive', 900)
  const after = await H.ed(s), n2 = await H.note(s)
  saw.push(`3 Archive pressed: open rows ${J(after.map(e => ({ pid: e.pid, where: e.where, ids: e.ids })))}, note ${J(n2)}, Finch on People ${await H.ownRow(s, 'Finch').count()}`)
  if (await H.ownRow(s, 'Finch').count()) return { v: 'NOT WALKED', saw: saw.join(' || ') + ' - Finch was not archived', pics }
  await H.openFilter(s); const f3 = await H.filterNow(s)
  const ticks3 = f3.groups.find(g => g.g === 'CAT')?.ticks.map(t => t.replace(/\*$/, '')) || []
  pics.push(await H.picTop(s, 'D-3-filter-cat-offered', 420))
  saw.push(`4 Finch archived, the Filter's CATs: ${J(ticks3)} - ${cat} offered ${ticks3.includes(cat)}`)
  if (!ticks3.includes(cat)) ok = false
  if (ticks3.includes(cat)) {
    await H.tick(s, cat); await H.closeFilterBtn(s)
    if ((await P.locator('#accArchToggle').getAttribute('aria-expanded')) !== 'true') await L.hit(s, '#accArchToggle', 400)
    const arch = await P.evaluate(() => [...document.querySelectorAll('#accArchived .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.querySelector('.acc-name')?.textContent.trim()))
    const f4 = await H.filterNow(s)
    await P.locator('#accArchived').scrollIntoViewIfNeeded()
    pics.push(await L.shotEl(s, 'D-4-ticked-archived-shows-finch', '#accArchived', 8))
    saw.push(`5 ${cat} ticked: button "${f4.btn}", showing "${f4.showing}", People ${await H.peopleN(s)}, Archived fold rows ${J(arch)}`)
    if (!arch.some(a => /^Finch/.test(a))) ok = false
  }
  // 142's page (a master admin - Kestrel cannot reach 142): the same CAT is not offered for 149's archived man
  await L.as(s, 'saber'); await H.users(s, '142')
  await H.openFilter(s); const f5 = await H.filterNow(s)
  const ticks5 = f5.groups.find(g => g.g === 'CAT')?.ticks.map(t => t.replace(/\*$/, '')) || []
  pics.push(await H.picTop(s, 'D-5-saber-142-filter', 420))
  saw.push(`6 Saber on 142's page, the Filter's CATs: ${J(ticks5)} - ${cat} offered ${ticks5.includes(cat)}`)
  if (ticks5.includes(cat)) ok = false
  await H.closeFilterBtn(s)
  await H.users(s, '150'); await H.openFilter(s); const f6 = await H.filterNow(s)
  const ticks6 = f6.groups.find(g => g.g === 'CAT')?.ticks.map(t => t.replace(/\*$/, '')) || []
  saw.push(`7 and on 150's page: ${J(ticks6)} - ${cat} offered ${ticks6.includes(cat)}`)
  if (ticks6.includes(cat)) ok = false
  await H.closeFilterBtn(s)
  await H.users(s, '149'); await H.openFilter(s); const f7 = await H.filterNow(s)
  saw.push(`8 Saber on 149's page: ${cat} offered ${J(f7.groups.find(g => g.g === 'CAT')?.ticks.map(t => t.replace(/\*$/, '')).includes(cat))}`)
  return { ok, saw: saw.join(' || '), pics }
})

/* ---------------- E: Escape (keyboard), fix round 1 E and fix round 2 R2-2 ---------------- */
await H.run('E', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  // 1. 142 opened by the keyboard; Hunter's row under 142 by Enter; Tab to Cancel; Escape
  await L.vis(s, '#accFind').first().focus()
  let t = await tabTo(s, 'u142'); if (t.a.fold !== 'u142') { const f = await H.foldBtn(s, '142').getAttribute('data-fold'); t = await tabTo(s, f) }
  saw.push(`1 Tab x${t.n} from the search to ${J(t.a)}`)
  await P.keyboard.press('Enter'); await P.waitForTimeout(400)
  await H.rowIn(s, '142', 'Hunter').locator('.acc-tap').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(500)
  const e1 = await H.ed(s)
  const c1 = await tabTo(s, 'accEdCancel', 20)
  saw.push(`  Hunter opened by Enter: ${J(e1.map(e => ({ pid: e.pid, where: e.where })))}; Tab x${c1.n} to ${c1.a.on}`)
  pics.push(await picFocus(s, 'E-1-hunter-142-keys-on-cancel'))
  await P.keyboard.press('Escape'); await P.waitForTimeout(400)
  const a1 = await act(s), e1b = await H.ed(s)
  pics.push(await picFocus(s, 'E-2-after-escape-keys-on-142-row'))
  saw.push(`  Escape: open rows ${e1b.length}; keys on ${J(a1)}`)
  if (e1b.length || a1.person !== 'prowler' || !/^fold/.test(a1.where) || !a1.focusVisible) ok = false
  // 2. his People copy: Enter, Tab to Cancel, Escape
  await H.ownRow(s, 'Hunter').locator('.acc-tap').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(500)
  const e2 = await H.ed(s); const c2 = await tabTo(s, 'accEdCancel', 20)
  await P.keyboard.press('Escape'); await P.waitForTimeout(400)
  const a2 = await act(s)
  pics.push(await picFocus(s, 'E-3-people-copy-escape'))
  saw.push(`2 People copy opened ${J(e2.map(e => e.where))}, Tab x${c2.n} to ${c2.a.on}, Escape: keys on ${J(a2)}`)
  if (a2.person !== 'prowler' || a2.where !== 'people' || !a2.focusVisible) ok = false
  // close 142 by the keyboard (as he left it: folded) for the next road
  await H.foldBtn(s, '142').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(400)
  saw.push(`  142 folded again: ${(await H.foldBtn(s, '142').getAttribute('aria-expanded'))}`)
  // 3. round 2's road: the search opened 142; Hunter's row under 142 opened; the search cleared (142 stands open only
  //    for the row); Tab to Cancel; Escape -> the row closes, 142 folds back, the keys on the 142 heading
  for (const [cs, q, pid] of [['Hunter', 'Hunt', 'prowler'], ['Ranger', 'Ran', 'bane']]) {
    const tag = cs.toLowerCase()
    await H.find(s, q)
    await H.rowIn(s, '142', cs).locator('.acc-tap').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(500)
    const eo = await H.ed(s)
    await H.clearKeys(s)
    const uc = await L.usersNow(s), ec = await H.ed(s)
    const cc = await tabTo(s, 'accEdCancel', 220)
    pics.push(await picFocus(s, `E-4-${tag}-search-cleared-keys-on-cancel`))
    await P.keyboard.press('Escape'); await P.waitForTimeout(450)
    const ae = await act(s), ue = await L.usersNow(s), ee = await H.ed(s)
    pics.push(await picFocus(s, `E-5-${tag}-after-escape-keys-on-142-heading`, 20))
    saw.push(`3 ${cs}: "${q}" opened his row ${J(eo.map(e => e.where))}; search cleared by keys -> 142 ${uc.folds.find(f => / 142 /.test(f.head))?.exp} with ${uc.folds.find(f => / 142 /.test(f.head))?.rows.length} rows, row still open ${ec.length}; Tab x${cc.n} to ${cc.a.on}; Escape: open rows ${ee.length}, 142 "${ue.folds.find(f => / 142 /.test(f.head))?.head}" exp ${ue.folds.find(f => / 142 /.test(f.head))?.exp}, keys on ${J(ae)}`)
    if (ee.length || ae.fold !== 'u142' || !ae.focusVisible || ue.folds.find(f => / 142 /.test(f.head))?.exp !== 'false') ok = false
    // R4: a further search typed and cleared leaves 142 folded
    await H.find(s, 'Osp'); await H.find(s, '')
    const ur = await L.usersNow(s)
    saw.push(`  then "Osp" typed and cleared: 142 exp ${ur.folds.find(f => / 142 /.test(f.head))?.exp}`)
    if (ur.folds.find(f => / 142 /.test(f.head))?.exp !== 'false') ok = false
  }
  // 4. a pin: 142 tapped open by him, a row opened by a search that is then cleared - Escape keeps 142 open, keys on the row
  await H.pressFold(s, '142'); await H.find(s, 'Ran')
  await H.rowIn(s, '142', 'Ranger').locator('.acc-tap').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(500)
  await H.clearKeys(s); await tabTo(s, 'accEdCancel', 220)
  await P.keyboard.press('Escape'); await P.waitForTimeout(450)
  const ap = await act(s), up = await L.usersNow(s)
  pics.push(await picFocus(s, 'E-6-pin-142-open-by-hand-keys-on-row'))
  saw.push(`4 pin, 142 opened by hand first: Escape -> 142 exp ${up.folds.find(f => / 142 /.test(f.head))?.exp}, keys on ${J(ap)}`)
  if (ap.person !== 'bane' || up.folds.find(f => / 142 /.test(f.head))?.exp !== 'true') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* ---------------- A: U14, U13, U17 end to end ---------------- */
await H.run('A-U14', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s); await H.pressFold(s, '142')
  await H.tap(s, H.ownRow(s, 'Hunter')); await H.pickLine(s, '149', 'view')
  const e1 = await H.ed(s); pics.push(await H.picEd(s, 'A-U14-1-people-view-unsaved'))
  await H.tap(s, H.rowIn(s, '142', 'Hunter')); const e2 = await H.ed(s), n2 = await H.note(s)
  pics.push(await H.picEd(s, 'A-U14-2-fold-row-open'))
  saw.push(`1 People: ${J(e1.map(e => ({ where: e.where, picked: e.lines[0]?.picked, unsaved: e.unsaved })))} || 2 fold row pressed: ${J(e2.map(e => ({ where: e.where, picked: e.lines[0]?.picked, unsaved: e.unsaved })))} note ${J(n2)}`)
  if (e2.length !== 1 || !/fold/.test(e2[0].where) || e2[0].lines[0].picked !== 'plan' || n2.length) ok = false
  await H.pickLine(s, '149', 'none'); await H.tap(s, H.ownRow(s, 'Hunter')); const e3 = await H.ed(s)
  pics.push(await H.picEd(s, 'A-U14-3-people-row-open'))
  saw.push(`3 People pressed: ${J(e3.map(e => ({ where: e.where, picked: e.lines[0]?.picked })))}`)
  if (e3.length !== 1 || e3[0].where !== 'people' || e3[0].lines[0].picked !== 'plan') ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(400)
  const a = (await H.ownRow(s, 'Hunter').innerText()).replace(/\s+/g, ' '), b = await foldRow(s, '142', 'Hunter')
  saw.push(`4 Cancel: open ${(await H.ed(s)).length}; People "${a}" fold "${b}"`)
  if ((await H.ed(s)).length || !/plans 149/.test(a) || !/plans 149/.test(b)) ok = false
  await H.tap(s, H.rowIn(s, '142', 'Hunter')); await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
  const a5 = (await H.ownRow(s, 'Hunter').count()) ? (await H.ownRow(s, 'Hunter').innerText()).replace(/\s+/g, ' ') : '(not on People)', b5 = await foldRow(s, '142', 'Hunter')
  const n5 = await H.note(s)
  pics.push(await H.picFolds(s, 'A-U14-5-view-saved'))
  saw.push(`5 View saved from the fold: People "${a5}" fold "${b5}" note ${J(n5)}`)
  if (!/views 149/.test(b5) || a5 !== '(not on People)') ok = false
  await H.tap(s, H.rowIn(s, '142', 'Hunter')); await H.pickLine(s, '149', 'plan'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
  const b6 = await foldRow(s, '142', 'Hunter'), a6 = await H.ownRow(s, 'Hunter').count()
  saw.push(`6 Plan given back: fold "${b6}", on People again ${a6}`)
  if (!/plans 149/.test(b6) || !a6) ok = false
  return { ok, saw: saw.join(' || '), pics }
})
await H.run('A-U13', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.pressFold(s, '150'); await H.tap(s, H.rowIn(s, '150', 'Mako'))
  const e1 = await H.ed(s); const t1 = (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ')
  pics.push(await H.picEd(s, 'A-U13-1-mako-plan-greyed'))
  saw.push(`1 Mako's row: ${J(e1.map(e => ({ lines: e.lines, ids: e.ids })))}; words "${t1}"`)
  if (e1[0]?.lines.length !== 1 || !/plan\(off\)/.test(J(e1[0].lines[0].btns))) ok = false
  await P.locator('[data-testid="acc-sq"] button[data-line="plan"]').first().click({ force: true }).catch(e => saw.push('press refused by browser: ' + String(e).slice(0, 60)))
  await P.waitForTimeout(300); const e2 = await H.ed(s)
  saw.push(`2 pressed Plan: picked ${e2[0]?.lines[0]?.picked}`); if (e2[0]?.lines[0]?.picked === 'plan') ok = false
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(900)
  const n3 = await H.note(s)
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e3 = await H.ed(s)
  pics.push(await H.picEd(s, 'A-U13-3-mako-view-saved'))
  saw.push(`3 View saved (note ${J(n3)}), reopened: ${e3[0]?.lines[0]?.picked}`); if (e3[0]?.lines[0]?.picked !== 'view') ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  const e4 = await H.ed(s), t4 = (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ')
  pics.push(await H.picEd(s, 'A-U13-4-ranger-plan-admins-only'))
  saw.push(`4 Ranger: ${J(e4.map(e => e.lines))}; words "${t4}"`)
  if (!/plan\(off\)/.test(J(e4[0]?.lines[0]?.btns)) || !/Plan is for admins only\./.test(t4)) ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  await H.tap(s, H.ownRow(s, 'Kestrel')); const e5 = await H.ed(s)
  const nameBox = await P.evaluate(() => { const i = document.querySelector('#accEdName'); return i ? { val: i.value, dis: i.disabled, ro: i.readOnly } : null })
  const t5 = (await P.locator('#page-admin .acc-edit').first().innerText()).replace(/\s+/g, ' ')
  pics.push(await H.picEd(s, 'A-U13-5-kestrel-signin-greyed'))
  saw.push(`5 Kestrel's whole row: ${J(e5.map(e => ({ short: e.short, ids: e.ids })))}; sign-in box ${J(nameBox)}; words "${t5}"`)
  if (!nameBox || !(nameBox.dis || nameBox.ro) || !(t5.includes('Only 149’s own admins or a master admin can change a 149 admin’s sign-in.') || t5.includes("Only 149's own admins or a master admin can change a 149 admin's sign-in."))) ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  const r6 = (await H.ownRow(s, 'Kestrel').innerText()).replace(/\s+/g, ' ')
  saw.push(`6 Cancel: Kestrel's row "${r6}", open rows ${(await H.ed(s)).length}`); if (!/ad9/.test(r6)) ok = false
  return { ok, saw: saw.join(' || '), pics }
})
await H.run('A-U17', 'hunter', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await L.pick(s, '149'); await H.users(s)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pickLine(s, '149', 'none')
  await H.pressFold(s, '150'); const e1 = await H.ed(s), u1 = await L.usersNow(s)
  pics.push(await H.picFolds(s, 'A-U17-1-150-pressed-row-kept'))
  saw.push(`1 ▸150 pressed: 150 ${u1.folds[1].exp}; row ${J(e1.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked, unsaved: e.unsaved })))}`)
  if (e1.length !== 1 || e1[0].lines[0].picked !== 'none' || u1.folds[1].exp !== 'true') ok = false
  await H.pressFold(s, '142'); const e2 = await H.ed(s), u2 = await L.usersNow(s), n2 = await H.note(s)
  pics.push(await H.picFolds(s, 'A-U17-2-142-folded'))
  saw.push(`2 ▾142 pressed: 142 ${u2.folds[0].exp}; open rows ${e2.length}; note ${J(n2)}`)
  if (e2.length || u2.folds[0].exp !== 'false' || n2.length) ok = false
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e3 = await H.ed(s)
  saw.push(`3 reopened: ${e3[0]?.lines[0]?.picked}`); if (e3[0]?.lines[0]?.picked !== 'view') ok = false
  await L.pick(s, '150'); const n4 = await H.note(s)
  saw.push(`4 picked 150 with the row open, unchanged: bar ${await L.barSq(s)}, note ${J(n4)}`)
  if (await L.barSq(s) !== '150' || n4.some(x => /Blocked/.test(x))) ok = false
  await L.pick(s, '149'); await H.users(s)
  if ((await L.usersNow(s)).folds[0].exp !== 'true') await H.pressFold(s, '142')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); await H.pressFold(s, '142'); const e5 = await H.ed(s), u5 = await L.usersNow(s)
  pics.push(await H.picFolds(s, 'A-U17-5-unchanged-folded'))
  saw.push(`5 unchanged row, ▾142 pressed: 142 ${u5.folds[0].exp}; open rows ${e5.length}; note ${J(await H.note(s))}`)
  if (e5.length || u5.folds[0].exp !== 'false') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* ---------------- PU-D, steps 1-6 ---------------- */
await H.run('PU', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  await P.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await P.waitForTimeout(400)
  const leak = await P.evaluate(() => { const tb = document.querySelector('.topbar'); const r = tb.getBoundingClientRect(); return [0.3, 0.5, 0.7].map(f => document.elementFromPoint(r.width * f, r.height / 2)).every(p => p && tb.contains(p)) })
  const sw = await P.evaluate(() => document.documentElement.scrollWidth)
  saw.push(`1 foot: page width ${sw}, top bar on top ${leak}`)
  if (sw > 1536 || !leak) ok = false
  pics.push(await H.picFolds(s, 'PU-1-foot'))
  for (const n of ['142', '150']) {
    await H.pressFold(s, n); const a = (await L.usersNow(s)).folds.find(f => f.head.includes(` ${n} `))
    pics.push(await H.picFolds(s, `PU-${n === '142' ? 2 : 3}-${n}-open`))
    await H.pressFold(s, n); const b = (await L.usersNow(s)).folds.find(f => f.head.includes(` ${n} `))
    saw.push(`${n === '142' ? 2 : 3} ${n}: open "${a.head}" ${a.rows.length} rows -> closed "${b.head}" ${b.rows.length} rows`)
    if (a.exp !== 'true' || !a.rows.length || b.exp !== 'false' || b.rows.length) ok = false
  }
  await H.openFilter(s); const f1 = await H.filterNow(s); pics.push(await H.picTop(s, 'PU-4-filter-open'))
  await P.locator('#accFilter').click(); await P.waitForTimeout(350); const f2 = await H.filterNow(s)
  await H.openFilter(s); await H.outside(s); const f3 = await H.filterNow(s)
  saw.push(`4 Filter: open ${f1.open} -> by its button ${f2.open} -> reopened, a press outside ${f3.open}`)
  if (!f1.open || f2.open || f3.open) ok = false
  await H.find(s, 'Ranger'); const u5 = await L.usersNow(s); pics.push(await H.picFolds(s, 'PU-5-search-ranger'))
  const cx = await H.clearX(s); const u5b = await L.usersNow(s)
  saw.push(`5 "Ranger": folds ${J(u5.folds.map(f => f.head + ':' + f.rows.map(r => r.text.split(' ')[0]).join('/')))}; ✕ -> "${cx.val}", folds ${J(u5b.folds.map(f => f.head + ' ' + f.exp + ':' + f.rows.length))}`)
  if (cx.val !== '' || u5b.folds.some(f => f.rows.length)) ok = false
  await H.pressFold(s, '150')
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e6 = await H.ed(s); pics.push(await H.picEd(s, 'PU-6-mako-open'))
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdCancel').click(); await P.waitForTimeout(400)
  const e6b = await H.ed(s)
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e6c = await H.ed(s)
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  const e6d = await H.ed(s); const n6 = await H.note(s)
  const mrow = await H.rowIn(s, '150', 'Mako').innerText().catch(() => '?')
  pics.push(await H.picFolds(s, 'PU-6-mako-saved'))
  saw.push(`6 Mako: opened ${J(e6.map(e => ({ short: e.short, lines: e.lines.map(l => l.u + ':' + l.picked), ids: e.ids })))}; View + Cancel -> open rows ${e6b.length}; reopened picked ${e6c[0]?.lines[0]?.picked}; View + Save -> open rows ${e6d.length}, row "${mrow.replace(/\s+/g, ' ')}", note ${J(n6)}`)
  if (e6b.length || e6c[0]?.lines[0]?.picked !== 'none' || e6d.length || !/views 149/.test(mrow)) ok = false
  return { ok, saw: saw.join(' || '), pics }
})
await L.closeAll()
