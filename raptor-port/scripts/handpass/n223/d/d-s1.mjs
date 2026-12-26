// d-s1 v1 - walker D: PU-D, U01, U03, U04 (ONLY=<ids> to run some). Pictures to docs/img/handpass/2026-11-30-msq-s2-u3/d/
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-s1 v1')
const topLeak = s => s.page.evaluate(() => {
  // the top bar: is it opaque where the page scrolls under it?
  const tb = document.querySelector('.topbar, header'); if (!tb) return 'no top bar'
  const r = tb.getBoundingClientRect(), c = getComputedStyle(tb)
  const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return { bg: c.backgroundColor, backdrop: c.backdropFilter, h: Math.round(r.height), top: Math.round(r.top), hitInBar: !!at && tb.contains(at), pos: c.position }
})

/* ---------------- PU-D: the plain-user round ---------------- */
await H.run('PU-D', 'kestrel', async s => {
  const saw = [], pics = []; let ok = true
  const P = s.page
  await H.users(s)
  // 1. the foot
  await P.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await P.waitForTimeout(400)
  const leak = await topLeak(s)
  saw.push('1 foot: scrollW ' + (await P.evaluate(() => document.documentElement.scrollWidth)) + ' topbar ' + J(leak))
  if ((await P.evaluate(() => document.documentElement.scrollWidth)) > 1536) ok = false
  pics.push(await H.picFolds(s, 'PU-1-foot'))
  // 2-3. each fold opens and closes
  for (const n of ['142', '150']) {
    await H.pressFold(s, n); const a = (await L.usersNow(s)).folds.find(f => f.head.includes(` ${n} `))
    pics.push(await H.picFolds(s, `PU-2-${n}-open`))
    await H.pressFold(s, n); const b = (await L.usersNow(s)).folds.find(f => f.head.includes(` ${n} `))
    saw.push(`${n}: open "${a.head}" ${a.rows.length} rows -> closed "${b.head}" ${b.rows.length} rows`)
    if (a.exp !== 'true' || !a.rows.length || b.exp !== 'false' || b.rows.length) ok = false
  }
  // 4. the Filter: closed by its button, then by a press outside
  await H.openFilter(s); const f1 = await H.filterNow(s); pics.push(await H.picTop(s, 'PU-4-filter-open'))
  await P.locator('#accFilter').click(); await P.waitForTimeout(350); const f2 = await H.filterNow(s)
  await H.openFilter(s); await H.outside(s); const f3 = await H.filterNow(s)
  saw.push(`4 filter: open ${f1.open} -> by button ${f2.open} -> reopened, outside ${f3.open}`)
  if (!f1.open || f2.open || f3.open) ok = false
  // 5. search, then its ✕
  await H.find(s, 'Ranger'); const u5 = await L.usersNow(s); pics.push(await H.picFolds(s, 'PU-5-search-ranger'))
  const cx = await H.clearX(s); const u5b = await L.usersNow(s)
  saw.push(`5 "Ranger": folds ${J(u5.folds.map(f => f.head + ':' + f.rows.map(r => r.text.split(' ')[0]).join('/')))}; ✕ -> value "${cx.val}" folds ${J(u5b.folds.map(f => f.head + ':' + f.rows.length))}`)
  if (cx.val !== '' || u5b.folds.some(f => f.rows.length)) ok = false
  // 6. Mako's short row: View, Cancel; View, Save
  await H.pressFold(s, '150')
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e6 = await H.ed(s); pics.push(await H.picEd(s, 'PU-6-mako-open'))
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdCancel').click(); await P.waitForTimeout(400)
  const e6b = await H.ed(s)
  await H.tap(s, H.rowIn(s, '150', 'Mako')); const e6c = await H.ed(s)
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  const e6d = await H.ed(s); const n6 = await H.note(s)
  const mrow = await H.rowIn(s, '150', 'Mako').innerText().catch(() => '?')
  pics.push(await H.picFolds(s, 'PU-6-mako-saved'))
  saw.push(`6 Mako: opened ${J(e6)}; Cancel -> editors ${e6b.length}; reopened picked ${e6c[0]?.lines[0]?.picked}; Save -> editors ${e6d.length}, row "${mrow.replace(/\s+/g, ' ')}", note ${J(n6)}`)
  if (e6b.length || e6c[0]?.lines[0]?.picked !== 'none' || e6d.length || !/views 149/.test(mrow)) ok = false
  // 7. Archived: there only if someone is archived on 149
  const arch = await P.locator('#accArchToggle').count()
  saw.push(`7 Archived fold on 149: ${arch ? 'present' : 'NOT DRAWN - nobody archived on 149 in this world (opened/closed in U28 instead)'}`)
  if (arch) { await P.locator('#accArchToggle').click(); await P.waitForTimeout(300); await P.locator('#accArchToggle').click(); await P.waitForTimeout(300) }
  // 8. + Add a person, then Cancel
  await L.hit(s, '#accAddOpen', 500); const a8 = await P.locator('#accAddBlock').isVisible()
  pics.push(await H.picTop(s, 'PU-8-add-open', 420))
  await L.hit(s, '#accAddCancel', 400); const a8b = await P.locator('#accAddBlock').count()
  saw.push(`8 add form open ${a8} -> Cancel, form on page ${a8b}, opener back ${await P.locator('#accAddOpen').isVisible()}`)
  if (!a8 || a8b) ok = false
  // Hunter: 9-10
  await L.as(s, 'hunter'); await L.pick(s, '149'); await H.users(s)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  const e9 = await H.ed(s); pics.push(await H.picEd(s, 'PU-9-ranger-short-hunter'))
  await P.locator('#accEdEditOn').click(); await P.waitForTimeout(1200)
  const bar9 = await L.barSq(s), e9b = await H.ed(s)
  pics.push(await H.picEd(s, 'PU-9-landed-142', 60))
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(500)
  const e10 = await H.ed(s)
  saw.push(`9 Hunter on 149, Ranger's short row ${J(e9.map(e => ({ short: e.short, lines: e.lines.map(l => l.u + ':' + l.picked), editOn: e.editOn })))}; pressed -> bar ${bar9}, open ${J(e9b.map(e => ({ pid: e.pid, short: e.short, where: e.where, ids: e.ids })))}; 10 Cancel -> editors ${e10.length}`)
  if (bar9 !== '142' || !e9b.length || e9b[0].short || e10.length) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* ---------------- U01: the headings ---------------- */
await H.run('U01', 'kestrel', async s => {
  const saw = [], pics = []; let ok = true
  const P = s.page
  for (const who of ['kestrel', 'hunter', 'saber']) {
    if (who !== 'kestrel') { await L.as(s, who); await L.pick(s, '149') }
    await H.users(s)
    const u = await L.usersNow(s)
    const order = await P.evaluate(() => {
      const shown = e => e && e.getBoundingClientRect().height > 1
      const mark = (sel, name) => { const e = document.querySelector(sel); return shown(e) ? { name, y: Math.round(e.getBoundingClientRect().top + scrollY) } : null }
      const subs = [...document.querySelectorAll('#page-admin h4.adm-sub')].filter(shown).map(h => ({ name: h.textContent.trim(), y: Math.round(h.getBoundingClientRect().top + scrollY) }))
      return [mark('#accTop', 'search row'), ...subs, mark('#accArchToggle', 'Archived'), ...[...document.querySelectorAll('[data-testid="acc-folds"] [data-fold]')].map(b => ({ name: b.textContent.trim(), y: Math.round(b.getBoundingClientRect().top + scrollY) }))].filter(Boolean).sort((a, b) => a.y - b.y).map(x => x.name)
    })
    saw.push(`${who}: order ${J(order)}`)
    const heads = u.folds.map(f => f.head)
    if (heads.length !== 2 || !/^▸ 142 · \d+ people$/.test(heads[0]) || heads[1] !== '▸ 150 · 1 person') ok = false
    if (await P.locator('text=From other squadrons').count()) { ok = false; saw.push('a "From other squadrons" block') }
    pics.push(await H.picFolds(s, `U01-1-foot-${who}`))
  }
  // as Saber still on 149 — then Kestrel's own presses, the measure of each
  await L.as(s, 'kestrel'); await H.users(s)
  const pos = async () => (await L.usersNow(s)).folds.map(f => ({ h: f.head, yDoc: null, y: f.y, rows: f.rows.length, exp: f.exp }))
  const docY = async () => P.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] [data-fold]')].map(b => Math.round(b.getBoundingClientRect().top + scrollY)))
  const y0 = await docY(); const before = await pos()
  await H.pressFold(s, '142'); const y1 = await docY(); const u1 = await L.usersNow(s)
  const f142 = u1.folds[0]
  const names = f142.rows.map(r => r.text)
  const az = await P.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-list')][0] ? [...[...document.querySelectorAll('[data-testid="acc-folds"] .acc-list')][0].querySelectorAll('.acc-name')].map(n => n.childNodes[0]?.textContent.trim()) : [])
  const sorted = [...az].sort((a, b) => a.localeCompare(b))
  const N = +(f142.head.match(/· (\d+)/) || [])[1]
  const bad = await P.evaluate(() => {
    const box = document.querySelector('[data-testid="acc-folds"]')
    return { sqn: box.querySelectorAll('.acc-sqn').length, dots: box.querySelectorAll('[data-testid^="dot-"], .od-c').length, po: box.querySelectorAll('.od-po, [data-testid^="po-tag"]').length, held: box.querySelectorAll('.acc-held').length, ub: box.querySelectorAll('.ub').length }
  })
  const signins = /(^|\W)(ad|ad2|ad9|us|us9|mako|outlaw|hex)(\W|$)|@/
  const withSignin = names.filter(n => signins.test(n.replace(/^\S+/, '')))
  const hunterRow = names.find(n => /^Hunter/.test(n)), saberRow = names.find(n => /^Saber/.test(n))
  const hunterPeople = await H.ownRow(s, 'Hunter').count()
  saw.push(`Kestrel ▸142: before ${J(before)}; after "${f142.head}" exp ${f142.exp}, rows ${f142.rows.length} vs N ${N}; A-Z ${J(az) === J(sorted)}; none-of ${J(bad)}; sign-in words on rows ${J(withSignin)}; RECORD Hunter "${hunterRow}" Saber "${saberRow}"; Hunter on People ${hunterPeople}`)
  if (f142.exp !== 'true' || f142.rows.length !== N || J(az) !== J(sorted) || Object.values(bad).some(Boolean) || withSignin.length || !hunterRow || !hunterPeople) ok = false
  if (before[0].h.replace('▸', '▾') !== f142.head) ok = false
  // the columns of a Pilot row and a WSO row, and each CAT (lesson 9)
  const cols = await P.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row')].slice(0, 12).map(r => { const n = r.querySelector('.acc-name').getBoundingClientRect(), b = r.querySelector('.acc-sub')?.getBoundingClientRect(); return `${r.querySelector('.acc-name').textContent.trim()}:name x${Math.round(n.left)} sub x${b ? Math.round(b.left) : '-'} h${Math.round(r.getBoundingClientRect().height)}` }))
  saw.push('columns ' + J(cols))
  pics.push(await H.picFolds(s, 'U01-2-142-open'))
  const yOpen142 = y1
  // 3. 150 too
  await H.pressFold(s, '150'); const u3 = await L.usersNow(s); const y3 = await docY()
  saw.push(`▸150 -> ${J(u3.folds.map(f => f.head + ' exp ' + f.exp + ' rows ' + f.rows.length + ' ' + f.rows.map(r => r.text).join('/')))}`)
  if (u3.folds[0].exp !== 'true' || u3.folds[1].exp !== 'true' || u3.folds[1].rows.length !== 1) ok = false
  pics.push(await H.picFolds(s, 'U01-3-150-open'))
  // 4. each again
  await H.pressFold(s, '142'); const y4a = await docY(); await H.pressFold(s, '150'); const u4 = await L.usersNow(s); const y4b = await docY()
  saw.push(`again: ${J(u4.folds.map(f => f.head + ' rows ' + f.rows.length))}`)
  if (u4.folds.some(f => f.rows.length || f.exp !== 'false')) ok = false
  if (u4.folds[0].head !== before[0].h || u4.folds[1].head !== before[1].h) ok = false
  // 5. the measure: page Y of each heading after each press
  saw.push(`docY: start ${J(y0)} open142 ${J(yOpen142)} open150 ${J(y3)} close142 ${J(y4a)} close150 ${J(y4b)}; 142's list height ${yOpen142[1] - y0[1]}`)
  if (y0[0] !== yOpen142[0] || yOpen142[1] <= y0[1] || y3[1] !== yOpen142[1] || J(y4b) !== J(y0)) ok = false
  pics.push(await H.picFolds(s, 'U01-4-closed-again'))
  return { ok, saw: saw.join(' || '), pics }
})

/* ---------------- U03: a master admin - no Squadron ticks ---------------- */
await H.run('U03', 'saber', async s => {
  const saw = [], pics = []; let ok = true
  const P = s.page
  await H.users(s, '142')
  await H.openFilter(s); const f = await H.filterNow(s); pics.push(await H.picTop(s, 'U03-1-filter-saber-142', 420))
  saw.push(`142 Filter: ${J(f.groups)} panel "${f.panelText}"`)
  const labels = (f.groups || []).map(g => g.g)
  if (J(labels) !== J(['Seat', 'CAT', 'Role'])) ok = false
  if (/All squadrons|Showing both squadrons|Squadron/.test(f.panelText || '')) ok = false
  await H.outside(s); const f2 = await H.filterNow(s); saw.push(`outside -> open ${f2.open}`); if (f2.open) ok = false
  for (const [n, folds] of [['149', ['142', '150']], ['150', ['142', '149']]]) {
    await L.pick(s, n); await H.users(s)
    const u = await L.usersNow(s)
    const whole = await P.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row')].slice(0, 3).map(r => ({ n: r.querySelector('.acc-name')?.textContent.trim(), dots: r.querySelectorAll('.od-c').length, role: r.querySelector('.ub')?.textContent.trim() || null })))
    saw.push(`on ${n}: People rows (first 3) ${J(whole)}; folds ${J(u.folds.map(x => x.head))}`)
    if (J(u.folds.map(x => x.head.match(/ (\d{3}) /)[1])) !== J(folds)) ok = false
    if (!whole.length || whole.some(w => w.dots < 2)) ok = false
    pics.push(await H.picFolds(s, `U03-${n}-page`))
  }
  // 5. a fold's man: still short for a master admin (on 150's page, 142's Ranger)
  await H.pressFold(s, '142'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  const e = await H.ed(s); pics.push(await H.picEd(s, 'U03-5-short-for-master'))
  saw.push(`150 page, Ranger under 142: ${J(e.map(x => ({ short: x.short, lines: x.lines.map(l => l.u + ':' + l.picked), ids: x.ids, editOn: x.editOn })))}`)
  if (!e.length || !e[0].short || e[0].ids.some(i => /Archive|OnOff|Del|Name/.test(i))) ok = false
  await P.locator('#accEdCancel').click(); await P.waitForTimeout(300)
  // 6. Kestrel's Filter
  await L.as(s, 'kestrel'); await H.users(s); await H.openFilter(s); const fk = await H.filterNow(s)
  saw.push(`Kestrel 149 Filter: ${J(fk.groups)}`)
  pics.push(await H.picTop(s, 'U03-6-filter-kestrel', 420))
  if (J((fk.groups || []).map(g => g.g)) !== J(['Seat', 'CAT', 'Role']) || /Squadron/.test(fk.panelText || '')) ok = false
  const plans = (fk.groups || []).find(g => g.g === 'Role')?.ticks || []
  saw.push(`Role ticks on 149: ${J(plans)} (Plans 149 there: ${plans.some(t => /Plans 149/.test(t))})`)
  if (!plans.some(t => /Plans 149/.test(t))) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* ---------------- U04: ticks inside an open fold ---------------- */
await H.run('U04', 'kestrel', async s => {
  const saw = [], pics = []; let ok = true
  const P = s.page
  await H.users(s)
  await H.pressFold(s, '142')
  const st = async () => { const u = await L.usersNow(s); const f = await H.filterNow(s); return { people: await H.peopleN(s), showing: f.showing, btn: f.btn, on: f.on, bg: f.btnBg, fold: u.folds[0].head, foldRows: u.folds[0].rows.map(r => r.text), own: u.own.length, fb: f.btnBox, sb: f.findBox } }
  const s0 = await st()
  saw.push(`start: ${s0.people}, showing ${s0.showing}, fold "${s0.fold}" ${s0.foldRows.length} rows, own ${s0.own}`)
  await P.locator('#accFilter').click(); await P.waitForTimeout(350)
  const f1 = await H.filterNow(s); pics.push(await H.picTop(s, 'U04-1-filter-open', 420))
  saw.push(`1 panel open ${f1.open}; panel/btn ${J(f1.btnBox)} find ${J(f1.findBox)}`)
  const seat = (f1.groups.find(g => g.g === 'Seat') || {}).ticks || []
  saw.push(`seat ticks ${J(seat)}`)
  const pil = seat.find(t => /^Pilot/.test(t)), wso = seat.find(t => /^WSO/.test(t))
  await H.tick(s, pil); const s2 = await st()
  const wsoLeft = s2.foldRows.filter(r => /WSO/.test(r)).length, ownW = await P.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row')].filter(r => r.getBoundingClientRect().height > 0 && /WSO/.test(r.textContent)).length)
  pics.push(await H.picTop(s, 'U04-2-pilots-top', 420)); pics.push(await H.picFolds(s, 'U04-2-pilots-fold'))
  saw.push(`2 Pilots: btn "${s2.btn}" on ${s2.on} bg ${s2.bg}; ${s2.people}; showing "${s2.showing}"; fold "${s2.fold}" rows ${s2.foldRows.length} (WSO left ${wsoLeft}); People WSO rows ${ownW}; own rows ${s2.own}`)
  if (wsoLeft || ownW || s2.fold !== s0.fold || s2.people !== s0.people || !/Filter · 1/.test(s2.btn) || !s2.on) ok = false
  const shownOf = (s2.showing || '').match(/Showing (\d+) of (\d+)/)
  if (!shownOf || +shownOf[1] !== s2.own || +shownOf[2] !== s0.own) { saw.push('(Showing does not count 149 own list only)'); ok = false }
  saw.push(`(RECORD: "Showing ${shownOf && shownOf[2]}" counts the People list's ${s0.own} rows, Hunter the Plan holder among them, while the heading reads "${s0.people}")`)
  await H.tick(s, wso); const s3 = await st()
  saw.push(`3 +WSO: fold rows ${s3.foldRows.length} (WSO ${s3.foldRows.filter(r => /WSO/.test(r)).length}, Pilot ${s3.foldRows.filter(r => /Pilot/.test(r)).length}) showing "${s3.showing}"`)
  if (!s3.foldRows.some(r => /WSO/.test(r)) || !s3.foldRows.some(r => /Pilot/.test(r))) ok = false
  const cats = ((await H.filterNow(s)).groups.find(g => g.g === 'CAT') || {}).ticks || []
  await H.tick(s, 'C'); const s4 = await st()
  const notC = s4.foldRows.filter(r => !/CAT C\b/.test(r))
  saw.push(`4 CAT ticks offered ${J(cats)}; +C: fold rows ${s4.foldRows.length}, not CAT C ${J(notC)}; showing "${s4.showing}"`)
  if (notC.length || !s4.foldRows.length) ok = false
  pics.push(await H.picFolds(s, 'U04-4-cat-c'))
  await P.locator('#accFilter').click(); await P.waitForTimeout(350); const c1 = await H.filterNow(s)
  await P.locator('#accFilter').click(); await P.waitForTimeout(350); const c2 = await H.filterNow(s)
  await H.outside(s); const c3 = await H.filterNow(s); const s5 = await st()
  saw.push(`5 by button open ${c1.open}; again ${c2.open}; outside ${c3.open}; ticks kept "${s5.btn}" fold rows ${s5.foldRows.length}`)
  if (c1.open || !c2.open || c3.open || s5.foldRows.length !== s4.foldRows.length) ok = false
  await H.openFilter(s); await P.locator('#accFilterClear').click(); await P.waitForTimeout(400); await H.outside(s)
  const s6 = await st()
  const az = s6.foldRows.map(r => r.split(' ')[0]); const azok = J(az) === J([...az].sort((a, b) => a.localeCompare(b)))
  saw.push(`6 Clear all: btn "${s6.btn}", fold "${s6.fold}" rows ${s6.foldRows.length} A-Z ${azok}, ${s6.people}, showing ${s6.showing}`)
  if (s6.foldRows.length !== s0.foldRows.length || !azok || s6.showing) ok = false
  // 7. the button and the search box never moved
  const moved = [s2, s3, s4, s5, s6].filter(x => J(x.fb) !== J(s0.fb) || J(x.sb) !== J(s0.sb)).length
  saw.push(`7 filter/search boxes moved in ${moved} of 5 reads (start ${J(s0.fb)} ${J(s0.sb)}; reads ${J([s2, s3, s4, s5, s6].map(x => [x.fb, x.sb]))})`)
  if (moved) ok = false
  pics.push(await H.picFolds(s, 'U04-6-cleared'))
  return { ok, saw: saw.join(' || '), pics }
})
await L.closeAll()
