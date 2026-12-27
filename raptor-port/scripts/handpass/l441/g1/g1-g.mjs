// g1-g v1: A10 (150 gets its own admin), A6 (other routes to an admin), A12 (stale Users form after the Undo)
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, map, compact, W, row, barSq, badge, waitNote, adminCat, curPage, rowTap, offered, openPicker } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, pressLine, setRole, press1, toastAll, undoState, saveWorld, topPages } from './g1-util.mjs'
say('g1-g v1')
const s = await mk({ state: W('g1') })
const obs = (id, what, pics = []) => row(id, 'OBS', what, pics)
const sq = async n => { await pick(s, n); await users(s); await sleep(500) }
const reload = async who => { await s.page.reload(); await sleep(1500); if (await vis(s, '#luser').count()) await signIn(s, who) }
const addForm = async (cs, ini, seat, cat, mail) => {
  await hit(s, '#accAddOpen', 500); await s.page.fill('#accAddCs', cs); await s.page.fill('#accAddIni', ini); await s.page.selectOption('#accAddSeat', { label: seat }).catch(() => s.page.selectOption('#accAddSeat', seat))
  const opts = await s.page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value + ':' + o.textContent)); await s.page.selectOption('#accAddCat', { index: 1 })
  if (mail) await s.page.fill('#accAddName', mail)
  return opts
}
try {
  // ---- A10: Saber adds a 150 person with a sign-in, makes him 150's admin
  await signIn(s, 'saber'); await sq(150)
  const opts = await addForm('Talon', 'TL', 'Pilot', null, 'tl150'); obs('A10.S.addform-150', J({ opts, text: await s.page.evaluate(() => document.querySelector('#accAddBlock').innerText.replace(/\s+/g, ' ').slice(0, 400)) })); await shot(s, 'g-s-add150')
  await hit(s, '#accAdd', 900); obs('A10.S.add-result', J({ note: await waitNote(s, 2500) }))
  await users(s); obs('A10.S.150-users', compact(await map(s)))
  const t0 = await openRowCtl(s, 'Talon'); obs('A10.S.talon-open', J(t0.c))
  const r1 = await setRole(s, 'admin'); const p1 = await press1(s, 'accEdSave'); obs('A10.S.talon-admin', J({ r1, p1 })); await shot(s, 'g-s-talon-admin'); await cancelRow(s)
  // now 150 has its own admin: Kestrel's Plan of 150 may end
  await sq(149); await openRowCtl(s, 'Kestrel'); const pl = await pressLine(s, 150, 'none'); const sv = await press1(s, 'accEdSave'); obs('A10.S.end-kestrel-plan-150-now', J({ pl, sv, lines: (await ctl(s))?.lines })); await cancelRow(s)
  // Hunter: 150 offered as View only
  await as(s, 'hunter'); await openPicker(s); obs('A10.H.picker', J(await offered(s))); await shot(s, 'g-h-picker'); await s.page.keyboard.press('Escape')
  await pick(s, 150); obs('A10.H.on150', J({ pages: await topPages(s), badge: await badge(s), bar: await barSq(s) })); await shot(s, 'g-h-150')
  // ---- A6: other routes for Hunter on 149
  await sq(149)
  const co = await openRowCtl(s, 'Condor'); obs('A6.H.condor-giveform', J(co.c))
  await hit(s, '#accGive', 500).catch(() => {})
  obs('A6.H.givesignin-roles', J(await s.page.evaluate(() => { const r = document.querySelector('#accGiveRole'); return r ? [...r.options].map(o => o.value + (o.disabled ? '(DIS)' : '')) : 'no role select' })))
  await shot(s, 'g-h-condor-give'); await cancelRow(s)
  await as(s, 'kestrel'); await users(s); await openRowCtl(s, 'Condor')
  obs('A6.K.givesignin-roles', J(await s.page.evaluate(() => { const r = document.querySelector('#accGiveRole'); return r ? [...r.options].map(o => o.value + (o.disabled ? '(DIS)' : '')) : 'no role select' })))
  await s.page.fill('#accGiveName', 'con9'); await s.page.selectOption('#accGiveRole', 'admin'); const gk = await press1(s, 'accGive'); obs('A6.K.give-admin', J(gk)); await cancelRow(s)
  await reload('kestrel'); await users(s); const c2 = await openRowCtl(s, 'Condor'); obs('A6.K.condor-after-reload', J({ mail: c2.c?.mail, role: c2.c?.role?.v })); await cancelRow(s)
  await as(s, 'con9', 'x'); obs('A6.condor.signin', J({ badge: await badge(s), pages: await topPages(s) })); obs('A6.condor.bell', J((await (await import('./g1-lib.mjs')).bellLines(s))))
  // ---- A12: stale Users form after the actor's own Undo
  await as(s, 'kestrel'); await users(s); await openRowCtl(s, 'Osprey')
  const o150 = await pressLine(s, 150, 'view'); const so = o150 === 'pressed' ? await press1(s, 'accEdSave') : null; obs('A12.K.step1-grant-150', J({ o150, so, lines: (await ctl(s))?.lines })); await cancelRow(s)
  await openRowCtl(s, 'Osprey'); obs('A12.K.form-open', J((await ctl(s))?.lines))
  await hit(s, '#undoBtn', 900).catch(e => obs('A12.K.undo-cannot', e.message.split('\n')[0])); obs('A12.K.undo-note', J({ note: await waitNote(s, 2000), undo: await undoState(s) }))
  await shot(s, 'g-k-osprey-stale')
  const m = await ctl(s); obs('A12.K.form-after-undo', J({ lines: m?.lines, mail: m?.mail }))
  await s.page.fill('#accEdName', 'us9').catch(() => {}); await pressLine(s, 150, 'none')
  const ss = await press1(s, 'accEdSave', 3000); await shot(s, 'g-k-osprey-stale-save'); obs('A12.K.stale-save', J({ ss, all: await toastAll(s) })); await cancelRow(s)
  await reload('kestrel'); await users(s); const o2 = await openRowCtl(s, 'Osprey'); obs('A12.K.after-reload', J({ lines: o2.c?.lines, mail: o2.c?.mail })); await cancelRow(s)
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'g-error').catch(() => {}) } finally { await done(s); await closeAll() }
