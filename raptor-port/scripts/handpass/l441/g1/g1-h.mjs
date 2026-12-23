// g1-h v1: A12 (stale form after own Undo, via the sign-in name) + F31/A33 (half-typed Add a person form: pick / bell line / member view), desktop or phone (PHONE=1)
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, press, map, compact, W, row, barSq, badge, waitNote, adminCat, curPage, bellOpen, bellClose, openBurger, closeBurger, openPicker, pickRow, offered } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, pressLine, setRole, press1, toastAll, undoState, saveWorld, topPages } from './g1-util.mjs'
const PHONE = process.env.PHONE === '1'
say('g1-h v1', PHONE ? 'PHONE' : 'DESK')
const s = await mk({ state: W('g1'), phone: PHONE })
const T = PHONE ? 'P' : 'D'
const obs = (id, what, pics = []) => row(T + '.' + id, 'OBS', what, pics)
const sq = async n => { await pick(s, n); await users(s); await sleep(500) }
const reload = async who => { await s.page.reload(); await sleep(1500); if (await vis(s, '#luser').count()) await signIn(s, who) }
const dlg = () => s.page.evaluate(() => { const d = [...document.querySelectorAll('[role=dialog], [role=alertdialog], .modal, .dlg, .confirm, [data-testid*=discard]')].filter(e => e.getBoundingClientRect().height > 1); return d.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300) + ' [' + [...e.querySelectorAll('button')].map(b => b.textContent.trim()).join('|') + ']').join(' || ') })
const fill2 = async (a, b) => { await vis(s, '#accAddOpen').count() && !(await vis(s, '#accAddCs').count()) && await hit(s, '#accAddOpen', 500); await s.page.fill('#accAddCs', a); await s.page.fill('#accAddIni', b); await sleep(300) }
const formState = () => s.page.evaluate(() => ({ cs: document.querySelector('#accAddCs')?.value ?? null, ini: document.querySelector('#accAddIni')?.value ?? null, open: !!document.querySelector('#accAddBlock') && document.querySelector('#accAddBlock').getBoundingClientRect().height > 1 }))
try {
  if (!PHONE && process.env.SKIPA12 !== '1') {
    // ---- A12
    await signIn(s, 'kestrel'); await users(s); await openRowCtl(s, 'Osprey')
    await s.page.fill('#accEdName', 'us9b'); const a = await press1(s, 'accEdSave'); obs('A12.step1-mail', J(a)); await cancelRow(s)
    await openRowCtl(s, 'Osprey'); obs('A12.form-open', J((await ctl(s))?.mail))
    await hit(s, '#undoBtn', 900); obs('A12.undo', J({ note: await waitNote(s, 2000), undo: await undoState(s), formMail: (await ctl(s))?.mail }))
    await s.page.fill('#accEdName', 'us9c'); const b = await press1(s, 'accEdSave', 3000); await shot(s, 'h-k-osprey-stale'); obs('A12.stale-save', J({ b, all: await toastAll(s), text: (await ctl(s))?.text }))
    await cancelRow(s); await reload('kestrel'); await users(s); const o = await openRowCtl(s, 'Osprey'); obs('A12.after-reload', J(o.c?.mail)); await cancelRow(s)
    await signOut(s)
  }
  // ---- F31/A33
  await signIn(s, 'hunter'); await sq(142)
  await fill2('Probe1', 'PB'); obs('F31.form-typed', J(await formState())); await shot(s, 'h-' + T + '-form-typed')
  await pick(s, 149, { name: 'h-' + T + '-pick-with-form' }); await sleep(600)
  obs('F31.pick-result', J({ dlg: await dlg(), bar: await barSq(s), form: await formState() })); await shot(s, 'h-' + T + '-pick-question')
  say('  buttons', J(await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()).filter(t => /keep|discard|stay|cancel/i.test(t)))))
  // Keep editing
  const keep = vis(s, 'button').filter({ hasText: /^(Keep editing|Stay|Keep)/i }).first()
  if (await keep.count()) { await press(s, keep, 'h-' + T + '-keep'); obs('F31.keep', J({ bar: await barSq(s), form: await formState(), page: await curPage(s) })) } else obs('F31.keep', 'no Keep editing button found')
  // pick again, Discard
  await pick(s, 149); await sleep(600)
  const dis = vis(s, 'button').filter({ hasText: /^Discard/i }).first()
  if (await dis.count()) { await press(s, dis, 'h-' + T + '-discard'); await sleep(900); obs('F31.discard', J({ bar: await barSq(s), form: await formState(), page: await curPage(s) })) } else obs('F31.discard', 'no Discard button: ' + J({ bar: await barSq(s) }))
  await sq(149); const m = await map(s); obs('F31.149-users-after', J({ addForm: m.toks.includes('ADDFORM'), rows: m.toks.filter(k => /Probe1/.test(k)) }))
  await sq(142); const m2 = await map(s); obs('F31.142-users-after', J({ addForm: m2.toks.includes('ADDFORM'), rows: m2.toks.filter(k => /Probe1/.test(k)) }))
  // A33: bell line on 149 with the form half-typed
  await fill2('Probe2', 'PC')
  await bellOpen(s); const lines = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 80))); obs('A33.bell-lines', J(lines))
  const l149 = vis(s, '[data-testid="bell-list"] .bl-line').filter({ hasText: /149/ }).first()
  if (await l149.count()) { await press(s, l149, 'h-' + T + '-bell149', 900); obs('A33.bell-result', J({ dlg: await dlg(), bar: await barSq(s), page: await curPage(s), form: await formState() })); await shot(s, 'h-' + T + '-bell-question') } else obs('A33.bell-result', 'no 149 bell line')
  const keep2 = vis(s, 'button').filter({ hasText: /^(Keep editing|Stay|Keep)/i }).first(); if (await keep2.count()) { await hit(s, keep2, 600); obs('A33.bell-keep', J({ bar: await barSq(s), form: await formState() })) }
  await bellClose(s)
  // member view with the form half-typed
  if (PHONE) await openBurger(s)
  await press(s, vis(s, '#roleBadge').first(), 'h-' + T + '-badge', 900)
  obs('A33.member-view', J({ dlg: await dlg(), badge: await badge(s), form: await formState() })); await shot(s, 'h-' + T + '-member-view-question')
  const keep3 = vis(s, 'button').filter({ hasText: /^(Keep editing|Stay|Keep)/i }).first(); if (await keep3.count()) { await hit(s, keep3, 600); obs('A33.member-keep', J({ badge: await badge(s), form: await formState() })) }
  if (PHONE) await closeBurger(s)
  await s.page.keyboard.press('Escape')
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'h-' + T + '-error').catch(() => {}) } finally { if (!PHONE) { try { await signOut(s); await saveWorld(s) } catch {} } await done(s); await closeAll() }
