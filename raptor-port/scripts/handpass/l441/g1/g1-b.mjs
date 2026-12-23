// g1-b v1: F21 role-member refusals redone; fixtures (Merlin admin of 149, Ghost admin of 142 by Saber); F19/A8 demote + Undo; A7 enable/restore
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, map, compact, W, row, barSq, badge, rowTap, waitNote } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, pressLine, setRole, press1, toastAll, undoState, saveWorld, topPages } from './g1-util.mjs'
say('g1-b v1')
const s = await mk({ state: W('g1') })
const obs = (id, what, pics = []) => row(id, 'OBS', what, pics)
const reload = async who => { await s.page.reload(); await sleep(1500); if (await vis(s, '#luser').count()) await signIn(s, who) }
const to149 = async () => { await pick(s, 149); await users(s); await sleep(500) }
try {
  for (const who of []) {
    await as(s, who); await to149(); await openRowCtl(s, 'Kestrel')
    const r1 = await setRole(s, 'main'); const p = r1 === 'set' ? await press1(s, 'accEdSave') : null
    await shot(s, 'b-' + who + '-kestrel-member'); obs('F21.' + who + '.role-member', J({ r1, p, after: await toastAll(s) }))
    await cancelRow(s); await reload(who); await to149(); const k = await openRowCtl(s, 'Kestrel'); obs('F21.' + who + '.role-after-reload', J({ role: k.c.role?.v, lines: k.c.lines })); await cancelRow(s)
  }
  // fixtures by Saber: Merlin admin of 149 with a sign-in
  await as(s, 'saber'); await to149(); await openRowCtl(s, 'Merlin')
  const mer0 = await ctl(s); obs('FIX.merlin.before', J(mer0))
  await s.page.fill('#accGiveName', 'mer9'); await s.page.selectOption('#accGiveRole', 'admin'); const p2 = await press1(s, 'accGive'); obs('FIX.merlin.give', J({ p2 })); await cancelRow(s)
  await reload('saber'); await to149(); const mer1 = await openRowCtl(s, 'Merlin'); obs('FIX.merlin.after', J({ mail: mer1.c.mail, role: mer1.c.role?.v })); await cancelRow(s)
  // F19: Hunter demotes Merlin; Undo
  await as(s, 'hunter'); await to149(); await openRowCtl(s, 'Merlin')
  obs('F19.H.merlin-open', J(await ctl(s)))
  const r3 = await setRole(s, 'main'); const p3 = await press1(s, 'accEdSave'); await shot(s, 'b-h-merlin-demoted'); obs('F19.H.demote', J({ r3, p3, after: await toastAll(s) })); await cancelRow(s)
  const u0 = await undoState(s); obs('F19.H.undo-state-before', J(u0))
  await hit(s, '#undoBtn', 1200).catch(e => obs('F19.H.undo-press', 'cannot press: ' + e.message.split('\n')[0]))
  const nUndo = await waitNote(s, 3000); await shot(s, 'b-h-undo'); obs('F19.H.undo-result', J({ nUndo, all: await toastAll(s), undo: await undoState(s) }))
  await reload('hunter'); await to149(); const m2 = await openRowCtl(s, 'Merlin'); obs('F19.H.merlin-after-reload', J({ role: m2.c.role?.v, mail: m2.c.mail })); await shot(s, 'b-h-merlin-after'); await cancelRow(s)
  // Kestrel restores Merlin as admin
  await as(s, 'kestrel'); await users(s); await sleep(500)
  obs('A8.K.users', compact(await map(s)))
  await openRowCtl(s, 'Merlin'); const r4 = await setRole(s, 'admin'); const p4 = await press1(s, 'accEdSave'); await shot(s, 'b-k-merlin-restored'); obs('A8.K.promote', J({ r4, p4 })); await cancelRow(s)
  await reload('kestrel'); await users(s); const m3 = await openRowCtl(s, 'Merlin'); obs('A8.K.after-reload', J({ role: m3.c.role?.v })); await cancelRow(s)
  // Merlin signs in: his rights
  await as(s, 'mer9', 'x'); obs('A8.merlin.signin', J({ page: await s.page.evaluate(() => window.CURPAGE), badge: await badge(s), pages: await topPages(s) }))
  // A7: Kestrel suspends Merlin; Hunter tries sign-in box and Enable
  await as(s, 'kestrel'); await users(s); await openRowCtl(s, 'Merlin'); const sp = await press1(s, 'accEdOnOff'); obs('A7.K.suspend', J(sp)); await cancelRow(s)
  await as(s, 'hunter'); await to149(); const m4 = await openRowCtl(s, 'Merlin'); obs('A7.H.suspended-merlin', J(m4.c)); await shot(s, 'b-h-merlin-suspended')
  const ty = await vis(s, '#accEdName').first().fill('mx9', { timeout: 1500 }).then(() => 'typed').catch(() => 'cannot type')
  const en = await press1(s, 'accEdOnOff'); await shot(s, 'b-h-merlin-enabled'); obs('A7.H.enable', J({ ty, en, after: await toastAll(s) })); await cancelRow(s)
  await reload('hunter'); await to149(); const m5 = await openRowCtl(s, 'Merlin'); obs('A7.H.after-enable-reload', J({ role: m5.c.role?.v, mail: m5.c.mail, btns: m5.c.btns })); await cancelRow(s)
  // archive by Kestrel, Restore by Hunter
  await as(s, 'kestrel'); await users(s); await openRowCtl(s, 'Merlin'); const ar = await press1(s, 'accEdArchive'); obs('A7.K.archive', J(ar)); await sleep(500)
  await as(s, 'hunter'); await to149(); const tg = vis(s, '#accArchToggle').first(); if (await tg.count()) await hit(s, tg, 500)
  obs('A7.H.arch-list', compact(await map(s)))
  const a1 = await openRowCtl(s, 'Merlin', 'a'); obs('A7.H.archived-merlin', J(a1.c)); await shot(s, 'b-h-merlin-archived')
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'b-error').catch(() => {}) } finally { await done(s); await closeAll() }
