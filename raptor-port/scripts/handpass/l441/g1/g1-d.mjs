// g1-d v1: F30/A32 Undo and squadron (142 mail change vs a 149 grant); A10 150 gets its own admin; Data page dump (F36/A31); Ranger/View holder on Admin
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, map, compact, W, row, barSq, badge, rowTap, waitNote, bellLines, adminCat, curPage } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, pressLine, setRole, press1, toastAll, undoState, saveWorld, topPages } from './g1-util.mjs'
say('g1-d v1')
const s = await mk({ state: W('g1') })
const obs = (id, what, pics = []) => row(id, 'OBS', what, pics)
const reload = async who => { await s.page.reload(); await sleep(1500); if (await vis(s, '#luser').count()) await signIn(s, who) }
const sq = async n => { await pick(s, n); await users(s); await sleep(500) }
const rs = async () => J({ undo: await undoState(s), redo: await s.page.evaluate(() => { const r = document.querySelector('#redoBtn'); return r ? { dis: r.disabled, title: r.title } : null }) })
try {
  await signIn(s, 'hunter'); await sq(142)
  // 142 item: Ghost's sign-in mail gh1 -> gh2
  await openRowCtl(s, 'Ghost'); await s.page.fill('#accEdName', 'gh2'); const sv = await press1(s, 'accEdSave'); obs('F30.H.142-mail-change', J(sv)); await cancelRow(s)
  obs('F30.H.on142-after', await rs())
  await pick(s, 149); await sleep(800); obs('F30.H.on149', await rs()); await shot(s, 'd-h-undo-149-greyed')
  const u1 = await hit(s, '#undoBtn', 700).then(() => 'pressed').catch(() => 'cannot press'); obs('F30.H.on149-press', J({ u1, note: await noteSafe() }))
  // a 149 step: give Ghost View of 149 from 149's Users (via the fold of 142)
  await users(s); await sleep(500)
  const b = vis(s, '#page-admin [data-fold]').filter({ hasText: /^[▸▾]\s*142/ }).first(); if (await b.count()) await hit(s, b, 500)
  const g = await openRowCtl(s, 'Ghost', 'f'); obs('A32.H.ghost-in-149-fold', J(g.c)); const pv = await pressLine(s, 149, 'view'); const sv2 = await press1(s, 'accEdSave'); obs('A32.H.give-view-149', J({ pv, sv2 })); await cancelRow(s)
  obs('A32.H.on149-after-grant', await rs())
  await pick(s, 142); await sleep(800); obs('A32.H.on142-after-grant', await rs())
  const u2 = await hit(s, '#undoBtn', 900).then(() => 'pressed').catch(() => 'cannot press'); obs('A32.H.142-undo', J({ u2, note: await noteSafe() }))
  obs('A32.H.after-142-undo', await rs())
  await users(s); await openRowCtl(s, 'Ghost'); obs('A32.H.ghost-mail-after-undo', J({ mail: (await ctl(s))?.mail, lines: (await ctl(s))?.lines })); await cancelRow(s)
  const r1 = await hit(s, '#redoBtn', 900).then(() => 'pressed').catch(() => 'cannot press'); obs('A32.H.142-redo', J({ r1, note: await noteSafe() })); obs('A32.H.after-142-redo', await rs())
  await users(s); await openRowCtl(s, 'Ghost'); obs('A32.H.ghost-mail-after-redo', J({ mail: (await ctl(s))?.mail })); await cancelRow(s)
  await pick(s, 149); await sleep(800); obs('A32.H.on149-late', await rs())
  const r2 = await hit(s, '#undoBtn', 900).then(() => 'pressed').catch(() => 'cannot press'); obs('A32.H.149-undo', J({ r2, note: await noteSafe() }))
  // sign out and in: undo list clears
  await as(s, 'hunter'); obs('A32.H.after-signin', await rs())
  // Data page on 149 for Hunter
  await sq(149); await adminCat(s, 'Data'); await sleep(700); await shot(s, 'd-h-data149')
  obs('F36.H.data-149', J(await s.page.evaluate(() => ({ text: document.querySelector('#page-admin').innerText.replace(/\s+/g, ' ').slice(-1500), ctl: [...document.querySelectorAll('#page-admin button, #page-admin select, #page-admin input')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + (b.id || '') + '|' + (b.value || '').toString().slice(0, 12) + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).slice(8) }))))
  // Ranger (member) and Ghost with View of 149 on 149
  await as(s, 'ranger'); obs('A31.ranger.pages', J({ pages: await topPages(s), page: await curPage(s) }))
  await as(s, 'ghost2');
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'd-error').catch(() => {}) } finally { await done(s); await closeAll() }
async function noteSafe() { return await waitNote(s, 1500) }
