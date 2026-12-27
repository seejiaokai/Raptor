// g1-a v1: F21 / A10 last-admin refusals (Hunter, Saber), F19/A6 greyed controls on 149 (Hunter), A5 (Hunter gives View)
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, map, compact, W, row, barSq, badge, rowTap } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, pressLine, setRole, press1, toastAll, undoState, saveWorld, topPages } from './g1-util.mjs'
say('g1-a v1')
const s = await mk({ state: W('g1') })
const obs = async (id, what, pics = []) => row(id, 'OBS', what, pics)
async function reread(who, num, cs) { await as(s, who); if (num) await pick(s, num); await users(s); await sleep(500); const m = await map(s); const r = await openRowCtl(s, cs, 'p'); const c = r.c; await cancelRow(s); return c }
try {
  // ---- Hunter on 149: Kestrel is 149's sole own admin
  await signIn(s, 'hunter'); await pick(s, 149); await users(s); await sleep(600)
  const k0 = await openRowCtl(s, 'Kestrel'); await shot(s, 'a-h-kestrel-open'); obs('F21.H.open', J(k0.c))
  for (const act of ['role', 'suspend', 'archive', 'delete']) {
    await cancelRow(s); await openRowCtl(s, 'Kestrel')
    let res
    if (act === 'role') { const r1 = await setRole(s, 'member'); res = { setRole: r1 }; if (r1 === 'set') { const p = await press1(s, 'accEdSave'); res.save = p; res.after = await toastAll(s) } }
    else if (act === 'suspend') res = await press1(s, 'accEdOnOff')
    else if (act === 'archive') res = await press1(s, 'accEdArchive')
    else { res = await press1(s, 'accEdDel'); res.after = await toastAll(s); const again = await press1(s, 'accEdDel'); res.second = again }
    await shot(s, 'a-h-kestrel-' + act); obs('F21.H.' + act, J(res) + ' | text ' + J((await ctl(s))?.text))
    await sleep(400)
  }
  await cancelRow(s)
  await s.page.reload(); await sleep(1500)
  if (await vis(s, '#luser').count()) await signIn(s, 'hunter')
  await pick(s, 149); await users(s); await sleep(500)
  const k1 = await openRowCtl(s, 'Kestrel'); obs('F21.H.afterreload', J(k1.c)); await cancelRow(s)
  // ---- Saber on 149
  await as(s, 'saber'); await pick(s, 149); await users(s); await sleep(600)
  await openRowCtl(s, 'Kestrel')
  for (const act of ['role', 'suspend', 'archive', 'delete']) {
    await cancelRow(s); await openRowCtl(s, 'Kestrel')
    let res
    if (act === 'role') { const r1 = await setRole(s, 'member'); res = { setRole: r1 }; if (r1 === 'set') { const p = await press1(s, 'accEdSave'); res.save = p; res.after = await toastAll(s) } }
    else if (act === 'suspend') res = await press1(s, 'accEdOnOff')
    else if (act === 'archive') res = await press1(s, 'accEdArchive')
    else { res = await press1(s, 'accEdDel'); res.after = await toastAll(s); res.second = await press1(s, 'accEdDel') }
    await shot(s, 'a-s-kestrel-' + act); obs('F21.S.' + act, J(res) + ' | text ' + J((await ctl(s))?.text))
    await sleep(400)
  }
  await cancelRow(s)
  await s.page.reload(); await sleep(1500); if (await vis(s, '#luser').count()) await signIn(s, 'saber')
  await pick(s, 149); await users(s); await sleep(500)
  const k2 = await openRowCtl(s, 'Kestrel'); obs('F21.S.afterreload', J(k2.c)); await cancelRow(s)
  // ---- A10: 150 has Kestrel as Plan holder only: Saber tries to end that Plan
  await pick(s, 150); await users(s); await sleep(500); obs('A10.150.users', compact(await map(s)))
  await pick(s, 149); await users(s)
  const k3 = await openRowCtl(s, 'Kestrel'); obs('A10.kestrel.lines', J(k3.c.lines))
  const pl = await pressLine(s, 150, 'none'); const sv = await press1(s, 'accEdSave'); await shot(s, 'a-s-150plan-end'); obs('A10.S.end-Plan-150', J({ pl, sv, after: await toastAll(s) }))
  await cancelRow(s)
  await s.page.reload(); await sleep(1500); if (await vis(s, '#luser').count()) await signIn(s, 'saber')
  await pick(s, 149); await users(s); const k4 = await openRowCtl(s, 'Kestrel'); obs('A10.after-reload.lines', J(k4.c.lines)); await cancelRow(s)
  // ---- Hunter, greyed controls on 149 (F19/A6/A5)
  await as(s, 'hunter'); await pick(s, 149); await users(s); await sleep(500)
  for (const nm of ['Condor', 'Osprey']) { const r = await openRowCtl(s, nm); obs('F19.H.member-' + nm, J(r.c)); await shot(s, 'a-h-member-' + nm); await cancelRow(s) }
  const km = await openRowCtl(s, 'Kestrel'); obs('F19.H.admin-mail', J(km.c)); await shot(s, 'a-h-kestrel-mail')
  // try to type in the mail box and save
  const mailBox = vis(s, '#accEdName').first()
  const typed = await mailBox.fill('hijack9', { timeout: 2000 }).then(() => 'typed').catch(e => 'cannot type: ' + e.message.split('\n')[0])
  const sv2 = typed === 'typed' ? await press1(s, 'accEdSave') : null
  obs('F19.H.admin-mail-type', J({ typed, sv2, after: await toastAll(s) })); await cancelRow(s)
  // + Add a person on 149 (Home squadron): what the form offers
  if (await vis(s, '#accAddOpen').count()) { await hit(s, '#accAddOpen', 600); await shot(s, 'a-h-add149'); obs('A6.H.addform', J(await s.page.evaluate(() => { const f = document.querySelector('#accAddBlock'); return { text: f.innerText.replace(/\s+/g, ' ').slice(0, 500), ctl: [...f.querySelectorAll('input,select,button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + (b.id || '') + '|' + (b.value || '').toString().slice(0, 15) + (b.disabled ? '|DIS' : '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)) } }))) ; await s.page.keyboard.press('Escape') }
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a-error').catch(() => {}) } finally { await done(s); await closeAll() }
