// g1-c v1: A7 restore; F20/A5 passing Plan on (Ghost); F30 Undo across squadrons; F24 made a member while holding Plan
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, map, compact, W, row, barSq, badge, rowTap, waitNote, bellLines } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, pressLine, setRole, press1, toastAll, undoState, saveWorld, topPages } from './g1-util.mjs'
say('g1-c v1')
const s = await mk({ state: W('g1') })
const obs = (id, what, pics = []) => row(id, 'OBS', what, pics)
const reload = async who => { await s.page.reload(); await sleep(1500); if (await vis(s, '#luser').count()) await signIn(s, who) }
const sq = async n => { await pick(s, n); await users(s); await sleep(500) }
const dumpUndo = async id => obs(id, J(await undoState(s)))
try {
  // A7 restore
  await signIn(s, 'hunter'); await sq(149)
  const tg = vis(s, '#accArchToggle').first(); if (await tg.count()) await hit(s, tg, 500)
  await openRowCtl(s, 'Merlin', 'a'); const rs = await press1(s, 'accArRestore'); await shot(s, 'c-h-merlin-restored'); obs('A7.H.restore', J({ rs, after: await toastAll(s) }))
  await reload('hunter'); await sq(149); const m = await openRowCtl(s, 'Merlin'); obs('A7.H.restore-after-reload', J({ role: m.c?.role?.v, mail: m.c?.mail, lines: m.c?.lines })); await cancelRow(s)
  await as(s, 'mer9', 'x'); obs('A7.merlin.signin-after-restore', J({ badge: await badge(s), pages: await topPages(s) }))
  // Kestrel sees Ghost (142, no sign-in) in the 142 fold
  await as(s, 'kestrel'); await users(s); await sleep(500)
  obs('F20.K.users', compact(await map(s)))
  const f = await (async () => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: /^[▸▾]\s*142/ }).first(); if (await b.count()) { await hit(s, b, 500); return 'opened' } return 'nofold' })()
  const g0 = await openRowCtl(s, 'Ghost', 'f'); obs('F20.K.ghost-nosignin', J({ f, r: g0.r, c: g0.c })); await shot(s, 'c-k-ghost-nosignin'); await cancelRow(s)
  // Saber gives Ghost a sign-in as a 142 admin
  await as(s, 'saber'); await users(s); await sleep(500); await openRowCtl(s, 'Ghost')
  await s.page.fill('#accGiveName', 'gh1'); await s.page.selectOption('#accGiveRole', 'admin'); const gv = await press1(s, 'accGive'); obs('FIX.ghost.give', J(gv)); await cancelRow(s)
  // Hunter on 142: gives Ghost View of 149, tries Plan
  await as(s, 'hunter'); await users(s); await sleep(500)
  const g1 = await openRowCtl(s, 'Ghost'); obs('A5.H.ghost-open', J(g1.c)); await shot(s, 'c-h-ghost-open')
  const v1 = await pressLine(s, 149, 'view'); const sv = await press1(s, 'accEdSave'); obs('A5.H.give-view', J({ v1, sv }))
  await cancelRow(s); await openRowCtl(s, 'Ghost'); const pp = await pressLine(s, 149, 'plan'); obs('A5.H.raise-to-plan', J({ pp, c: (await ctl(s))?.lines, text: (await ctl(s))?.text })); await shot(s, 'c-h-ghost-plan-grey')
  const sv2 = pp === 'pressed' ? await press1(s, 'accEdSave') : null; obs('A5.H.raise-save', J(sv2)); await cancelRow(s)
  // F30: Undo across squadrons. 142 change just made (Ghost View of 149)
  obs('F30.H.undo-on-142', J(await undoState(s)))
  await pick(s, 149); await sleep(800); obs('F30.H.undo-on-149', J(await undoState(s))); await shot(s, 'c-h-undo-on-149')
  const uc = await hit(s, '#undoBtn', 800).then(() => 'pressed').catch(e => 'cannot press (disabled)'); obs('F30.H.undo-press-149', J({ uc, note: await waitNote(s, 1500) }))
  await pick(s, 142); await users(s); await sleep(500); obs('F30.H.back-on-142', J(await undoState(s))); await shot(s, 'c-h-undo-back-142')
  await openRowCtl(s, 'Ghost'); obs('F30.ghost-lines-still', J((await ctl(s))?.lines)); await cancelRow(s)
  // Hunter's change stays: reload + check
  await reload('hunter'); await users(s); const g2 = await openRowCtl(s, 'Ghost'); obs('A5.H.after-reload', J(g2.c?.lines)); await cancelRow(s)
  // Kestrel: raise Ghost to Plan of 149 (via 142 fold)
  await as(s, 'kestrel'); await users(s); await sleep(500)
  const b = vis(s, '#page-admin [data-fold]').filter({ hasText: /^[▸▾]\s*142/ }).first(); if (await b.count()) await hit(s, b, 500)
  const g3 = await openRowCtl(s, 'Ghost', 'f'); obs('F20.K.ghost-open', J(g3.c)); await shot(s, 'c-k-ghost-open')
  const pk = await pressLine(s, 149, 'plan'); const sk = await press1(s, 'accEdSave'); await shot(s, 'c-k-ghost-plan-saved'); obs('F20.K.give-plan', J({ pk, sk, after: await toastAll(s) })); await cancelRow(s)
  const ran = await openRowCtl(s, 'Ranger', 'f'); const prr = await pressLine(s, 149, 'plan'); obs('F20.K.plan-for-member', J({ prr, text: ran.c?.text, lines: ran.c?.lines })); await shot(s, 'c-k-ranger-plan-grey'); await cancelRow(s)
  await reload('kestrel'); await users(s); const b2 = vis(s, '#page-admin [data-fold]').filter({ hasText: /^[▸▾]\s*142/ }).first(); if (await b2.count()) await hit(s, b2, 500)
  const g4 = await openRowCtl(s, 'Ghost', 'f'); obs('F20.K.after-reload', J(g4.c?.lines)); await cancelRow(s)
  // bells: Merlin (149 admin), Ghost, Kestrel
  await as(s, 'mer9', 'x'); obs('F20.bell.merlin', J(await bellLines(s)))
  await as(s, 'gh1', 'x'); obs('F20.bell.ghost', J(await bellLines(s)))
  await as(s, 'kestrel'); obs('F20.bell.kestrel', J(await bellLines(s)))
  await as(s, 'hunter'); obs('F20.bell.hunter', J(await bellLines(s)))
  // Hunter tries to end / lower Ghost's Plan
  await users(s); await sleep(500); const g5 = await openRowCtl(s, 'Ghost'); const n0 = await pressLine(s, 149, 'none'); const v0 = await pressLine(s, 149, 'view'); obs('F20.H.end-plan', J({ n0, v0, lines: (await ctl(s))?.lines, text: (await ctl(s))?.text })); await shot(s, 'c-h-ghost-plan-locked'); await cancelRow(s)
  // F24: Hunter (142 admin) makes Ghost (holding Plan of 149) a member; Undo
  await openRowCtl(s, 'Ghost'); const r1 = await setRole(s, 'main'); const sm = await press1(s, 'accEdSave'); await shot(s, 'c-h-ghost-member'); obs('F24.H.demote', J({ r1, sm, after: await toastAll(s) })); await cancelRow(s)
  obs('F24.H.undo-state', J(await undoState(s)))
  await hit(s, '#undoBtn', 1000).catch(() => {}); obs('F24.H.undo-result', J({ note: await waitNote(s, 2500), all: await toastAll(s), undo: await undoState(s) })); await shot(s, 'c-h-ghost-undo')
  await reload('hunter'); await users(s); const g6 = await openRowCtl(s, 'Ghost'); obs('F24.H.after-reload', J({ role: g6.c?.role?.v, lines: g6.c?.lines })); await cancelRow(s)
  await as(s, 'kestrel'); obs('F24.bell.kestrel', J(await bellLines(s)))
  await as(s, 'mer9', 'x'); obs('F24.bell.merlin', J(await bellLines(s)))
  await as(s, 'gh1', 'x'); obs('F24.bell.ghost', J(await bellLines(s)))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'c-error').catch(() => {}) } finally { await done(s); await closeAll() }
