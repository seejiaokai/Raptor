// d-s2 v1 - walker D: U05, U06, U08, U09, U10, U11 (ONLY=<ids>)
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-s2 v1')
const foldsBrief = async s => (await L.usersNow(s)).folds.map(f => `${f.head}[${f.rows.map(r => r.text.match(/^[A-Z][a-z]+/)?.[0]).join(',')}]`)
const ownNames = async s => (await L.usersNow(s)).own.map(o => o.name.match(/^[A-Z][a-z]+/)?.[0])

/* U05 - a CAT only another squadron has (the world already holds one: no 149 man has CAT D or IR) */
await H.run('U05', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  const own149 = await P.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row')].map(r => r.querySelector('.acc-sub')?.textContent.trim()))
  saw.push('149 People subs ' + J(own149))
  // which CAT: the rarest one 142 holds and 149 does not (read by opening the fold once in a scratch tab? no - read by the filter)
  await H.openFilter(s); const f1 = await H.filterNow(s)
  const cats = (f1.groups.find(g => g.g === 'CAT') || {}).ticks || []
  const has149 = c => own149.some(x => new RegExp(`CAT ${c}\\b`).test(x || ''))
  const cand = cats.filter(c => !has149(c))
  saw.push(`1 CAT ticks offered ${J(cats)}; not held in 149: ${J(cand)}; 142 never opened: ${(await L.usersNow(s)).folds[0].exp}`)
  if (!cand.length) ok = false
  pics.push(await H.picTop(s, 'U05-1-cat-offered', 420))
  const c = cand.includes('IR') ? 'IR' : cand[0]
  await H.tick(s, c)
  const u2 = await L.usersNow(s)
  const empty = await P.evaluate(() => [...document.querySelectorAll('#accNoMatch, #accShowing')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
  saw.push(`2 ticked CAT ${c}: People rows ${u2.own.length} ${J(u2.own.map(o => o.name))}; RECORD empty words ${J(empty)}; RECORD ▸142 ${u2.folds[0].head} exp ${u2.folds[0].exp} rows ${u2.folds[0].rows.length}`)
  if (u2.own.length) ok = false
  pics.push(await H.picTop(s, 'U05-2-ticked-people-empty', 520))
  pics.push(await H.picFolds(s, 'U05-2-folds-after-tick'))
  await H.closeFilterBtn(s)
  if (u2.folds[0].exp !== 'true') await H.pressFold(s, '142')
  const u3 = await L.usersNow(s)
  saw.push(`3 ▾142 with CAT ${c}: "${u3.folds[0].head}" rows ${J(u3.folds[0].rows.map(r => r.text))}`)
  if (!u3.folds[0].rows.length || u3.folds[0].rows.some(r => !new RegExp(`CAT ${c}\\b`).test(r.text))) ok = false
  pics.push(await H.picFolds(s, 'U05-3-only-that-cat'))
  await H.openFilter(s); await P.locator('#accFilterClear').click(); await P.waitForTimeout(400); await H.outside(s)
  const u4 = await L.usersNow(s)
  saw.push(`4 cleared: "${u4.folds[0].head}" rows ${u4.folds[0].rows.length}; heading never changed: ${u4.folds[0].head.replace('▾', '') === u3.folds[0].head.replace('▾', '')}`)
  if (u4.folds[0].rows.length !== +u4.folds[0].head.match(/· (\d+)/)[1] || u4.folds[0].head.match(/· (\d+)/)[1] !== u3.folds[0].head.match(/· (\d+)/)[1]) ok = false
  return { ok, saw: saw.join(' || ') + ` || (set-up: no Quals change needed - 142 already has men with CAT ${c} and no 149 man holds it; the step "give one 142 man a CAT" was not pressed)`, pics }
})

/* U06 - callsign only, across squadrons */
await H.run('U06', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true
  await H.users(s)
  const look = async (q, n) => { await H.find(s, q); const u = await L.usersNow(s); const r = { q, own: u.own.map(o => o.name.match(/^[A-Z][a-z]+/)?.[0]), folds: u.folds.map(f => ({ h: f.head, exp: f.exp, rows: f.rows.map(x => x.text.match(/^[A-Z][a-z]+/)?.[0]) })) }; pics.push(await H.picFolds(s, `U06-${n}-${q.replace(/\W/g, '_')}`)); saw.push(`"${q}": People ${J(r.own)} folds ${J(r.folds)}`); await H.find(s, ''); return r }
  const a = await look('Rang', 1)
  if (a.folds[0].exp !== 'true' || J(a.folds[0].rows) !== J(['Ranger']) || !/61 people/.test(a.folds[0].h)) ok = false
  const b = await look('us', 2)
  if (!b.own.includes('Osprey') || b.folds.some(f => f.rows.includes('Ranger'))) ok = false
  const c1 = await look('us9', 3), c2 = await look('osp', 3)
  if (!c1.own.includes('Osprey') || !c2.own.includes('Osprey')) ok = false
  const d = await look('ad2', 4)
  if (d.own.includes('Hunter') || d.folds.some(f => f.rows.includes('Hunter'))) ok = false
  const e = await look('Hunt', 5)
  if (!e.own.includes('Hunter') || !e.folds[0].rows.includes('Hunter') || e.folds[0].exp !== 'true') ok = false
  const f = await look('ad', 6)
  if (f.folds.some(x => x.rows.includes('Saber'))) ok = false
  saw.push(`6 Kestrel himself matched by "ad": ${f.own.includes('Kestrel')}`)
  const u = await L.usersNow(s)
  saw.push(`7 cleared: ${J(u.folds.map(x => x.head + ' ' + x.exp + ' ' + x.rows.length))}`)
  if (u.folds.some(x => x.exp !== 'false' || x.rows.length) || !/^▸ 142 · 61 people$/.test(u.folds[0].head)) ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U08 - clearing the search puts back the folds he set */
await H.run('U08', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  const st = async () => { const u = await L.usersNow(s); return u.folds.map(f => `${f.head.slice(0, 5)} ${f.exp} ${f.rows.length}`) }
  await H.pressFold(s, '150')
  await H.find(s, 'Ranger'); const a = await st(); pics.push(await H.picFolds(s, 'U08-1-ranger-150-open'))
  saw.push(`1 150 open by hand, "Ranger": ${J(a)} (RECORD 150)`)
  if (!/true 1$/.test(a[0])) ok = false
  const cx = await H.clearX(s); const b = await st()
  const focus = await P.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)
  pics.push(await H.picFolds(s, 'U08-2-cleared-x'))
  saw.push(`2 ✕ (value "${cx.val}"): ${J(b)}; RECORD focus on ${focus}`)
  if (b[0] !== '▸ 142 false 0' || b[1] !== '▾ 150 true 1') ok = false
  await H.find(s, 'Ranger'); await H.clearKeys(s); const c = await st()
  saw.push(`3 deleting letters: ${J(c)}`)
  if (J(c) !== J(b)) ok = false
  // 4. reversed: 142 open by hand, 150 closed; a 150 man searched
  await H.pressFold(s, '150'); await H.pressFold(s, '142')
  await H.find(s, 'Mako'); const d = await st(); pics.push(await H.picFolds(s, 'U08-4-mako-142-open'))
  await H.clearX(s); const e = await st()
  await H.find(s, 'Mako'); await H.clearKeys(s); const e2 = await st()
  saw.push(`4 142 open by hand, "Mako": ${J(d)}; ✕: ${J(e)}; letters: ${J(e2)}`)
  if (e[0] !== '▾ 142 true 61' || e[1] !== '▸ 150 false 0' || J(e2) !== J(e)) ok = false
  if (a[0] !== '▾ 142 true 1') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U09 - pressing a heading the search opened */
await H.run('U09', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true
  await H.users(s)
  const st = async () => (await L.usersNow(s)).folds.map(f => `${f.head.slice(0, 5)} ${f.exp} ${f.rows.map(r => r.text.match(/^[A-Z][a-z]+/)?.[0]).join('/')}`)
  await H.find(s, 'Ran'); const a = await st(); pics.push(await H.picFolds(s, 'U09-1-ran'))
  await H.pressFold(s, '142'); const b = await st(); pics.push(await H.picFolds(s, 'U09-2-pressed-closed'))
  await L.sleep(1200); const b2 = await st()
  await L.vis(s, '#accFind').first().press('End'); await s.page.keyboard.type('g'); await s.page.waitForTimeout(500); const c = await st(); pics.push(await H.picFolds(s, 'U09-3-rang'))
  await H.clearX(s); const d = await st(); pics.push(await H.picFolds(s, 'U09-4-cleared'))
  saw.push(`"Ran" ${J(a)} | pressed ▾142 ${J(b)} | 1.2 s later ${J(b2)} | "Rang" ${J(c)} | cleared ${J(d)}`)
  if (a[0] !== '▾ 142 true Ranger' || b[0] !== '▸ 142 false ' || J(b2) !== J(b) || c[0] !== '▾ 142 true Ranger' || d[0] !== '▸ 142 false ') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U10 - clearing the search keeps an open row and his pick (Kestrel) */
await H.run('U10', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  await H.find(s, 'Ran'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  const e1 = await H.ed(s); pics.push(await H.picEd(s, 'U10-1-ranger-open'))
  saw.push(`1 lines ${J(e1.map(e => e.lines.map(l => l.u + ':' + l.picked)))}`)
  if (e1.length !== 1 || e1[0].lines.length !== 1 || e1[0].lines[0].u !== '149') ok = false
  await H.pickLine(s, '149', 'none')
  await H.clearX(s)
  const e3 = await H.ed(s), u3 = await L.usersNow(s), n3 = await H.note(s)
  pics.push(await H.picFolds(s, 'U10-3-cleared-row-kept'))
  saw.push(`3 cleared: search "${u3.find}", folds ${J(u3.folds.map(f => f.head.slice(0, 5) + ' ' + f.exp + ' ' + f.rows.length))}, row ${J(e3.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked, unsaved: e.unsaved })))}, note ${J(n3)}`)
  if (u3.find !== '' || u3.folds[0].exp !== 'true' || e3.length !== 1 || e3[0].lines[0].picked !== 'none' || n3.length) ok = false
  await H.find(s, 'Osp'); const e4 = await H.ed(s), u4 = await L.usersNow(s)
  pics.push(await H.picFolds(s, 'U10-4-osp'))
  saw.push(`4 RECORD "Osp": row ${J(e4.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked })))} folds ${J(u4.folds.map(f => f.head.slice(0, 5) + ' ' + f.exp + ' ' + f.rows.map(r => r.text.match(/^[A-Z][a-z]+/)?.[0]).join('/')))} People ${J(u4.own.map(o => o.name))}`)
  if (e4.length) {
    await P.locator('#accEdCancel').click(); await P.waitForTimeout(500)
    const u5 = await L.usersNow(s)
    saw.push(`5 RECORD fold after Cancel: ${J(u5.folds.map(f => f.head.slice(0, 5) + ' ' + f.exp + ' ' + f.rows.length))}`)
  } else saw.push('5 no open row left to press Cancel on (the "Osp" search took it away, the pick with it)')
  await H.find(s, ''); await P.waitForTimeout(300)
  const e5a = await H.ed(s), u5a = await L.usersNow(s)
  saw.push(`5 search cleared after "Osp": open rows ${J(e5a.map(e => ({ pid: e.pid, picked: e.lines[0]?.picked, unsaved: e.unsaved })))}, folds ${J(u5a.folds.map(f => f.head.slice(0, 5) + ' ' + f.exp + ' ' + f.rows.length))}`)
  pics.push(await H.picFolds(s, 'U10-5-after-osp-cleared'))
  if (e5a.length) { await P.locator('#accEdCancel').click(); await P.waitForTimeout(500); saw.push(`5 Cancel -> folds ${J((await L.usersNow(s)).folds.map(f => f.head.slice(0, 5) + ' ' + f.exp))}`) }
  if ((await L.usersNow(s)).folds[0].exp !== 'true') await H.pressFold(s, '142')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e5 = await H.ed(s)
  saw.push(`5 reopened: ${e5[0]?.lines[0]?.picked}`)
  if (e5[0]?.lines[0]?.picked !== 'view') ok = false
  return { ok, saw: saw.join(' || '), pics }
})

/* U11 - change a member's View, then check what he can reach */
await H.run('U11', 'kestrel', async s => {
  const saw = s.saw = [], pics = s.pics = []; let ok = true; const P = s.page
  await H.users(s)
  await H.find(s, 'Ranger'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  await H.pickLine(s, '149', 'none'); await P.locator('#accEdCancel').click(); await P.waitForTimeout(400)
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e1 = await H.ed(s)
  saw.push(`1 after Cancel: ${e1[0]?.lines[0]?.picked}`); if (e1[0]?.lines[0]?.picked !== 'view') ok = false
  await H.pickLine(s, '149', 'none'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  const r2 = (await H.rowIn(s, '142', 'Ranger').innerText()).replace(/\s+/g, ' ')
  await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e2 = await H.ed(s); pics.push(await H.picEd(s, 'U11-2-none-saved'))
  saw.push(`2 saved None: summary "${r2}", line ${e2[0]?.lines[0]?.picked}, note ${J(await H.note(s))}`)
  if (e2[0]?.lines[0]?.picked !== 'none' || /views 149/.test(r2)) ok = false
  saw.push('reload: ' + await L.reload(s))
  await H.users(s); await H.find(s, 'Ranger'); await H.tap(s, H.rowIn(s, '142', 'Ranger')); const e3 = await H.ed(s)
  saw.push(`3 after reload: ${e3[0]?.lines[0]?.picked}`); if (e3[0]?.lines[0]?.picked !== 'none') ok = false
  await L.as(s, 'ranger'); const o4 = await L.pickerOffers(s)
  saw.push(`4 Ranger's picker ${J(o4)}`); if (o4.includes('149') || !o4.includes('150')) ok = false
  await L.hit(s, '#sqnMenuBtn', 500); pics.push(await L.shotEl(s, 'U11-4-ranger-picker', '#sqnMenu', 10)); await P.keyboard.press('Escape'); await P.waitForTimeout(300)
  await L.as(s, 'kestrel'); await H.users(s); await H.find(s, 'Ranger'); await H.tap(s, H.rowIn(s, '142', 'Ranger'))
  await H.pickLine(s, '149', 'view'); await P.locator('#accEdSave').click(); await P.waitForTimeout(800)
  await L.as(s, 'ranger'); await L.pick(s, '149')
  const nav = await P.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 0).map(a => a.dataset.page))
  const bar = await L.barSq(s), page = await L.curPage(s)
  pics.push(await L.shot(s, 'U11-6-ranger-on-149', { x: 0, y: 0, w: 1536, h: 60 }))
  saw.push(`6 Ranger on ${bar}: page ${page}, tabs ${J(nav)}`)
  if (bar !== '149' || nav.includes('admin') || !nav.includes('viewsched')) ok = false
  return { ok, saw: saw.join(' || '), pics }
})
await L.closeAll()
