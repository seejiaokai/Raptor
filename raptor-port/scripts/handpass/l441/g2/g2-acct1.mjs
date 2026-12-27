// g2-acct1 v1 (chat 441 G2): F9/A3 (plain admin and 149), F22/A9 (own row, a master admin's row). Warden = "Eagle",
// plain 142 admin; Saber/Wildcard master admins; Hunter Plan-of-149 admin. PHONE=1 for the phone pass.
import { mk, done, closeAll, signIn, signOut, as, users, go, pick, hit, vis, sleep, say, J, shot, W, press, map, compact, rowTap, foldTap, folds, openRow, noteNow, waitNote, curPage, badge, bellLines, openPicker, offered, row, pf } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff, toast, reload } from './g2-common.mjs'
say('g2-acct1 v1')
const PHONE = process.env.PHONE === '1'; const T = PHONE ? 'p' : 'd'; const P0 = 'g2-acct1-' + T
const S = async (id, f) => { const s = await mk({ state: W('g2m'), phone: PHONE }); try { await f(s) } catch (e) { say('ERROR', id, e.message.split('\n')[0].slice(0, 300)); await shot(s, `${P0}-${id}-error`).catch(() => {}) } say(id, 'errs', J(s.errs)); await done(s) }
const ownTip = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row .acc-tap')].filter(b => b.disabled).map(b => (b.closest('.acc-row').querySelector('.acc-name')?.childNodes[0]?.textContent || '') + ' | title=' + (b.title || '') + ' | aria=' + (b.getAttribute('aria-label') || '') + ' | rowtext=' + b.closest('.acc-row').innerText.replace(/\s+/g, ' ').slice(0, 120)))

/* ---- F9 / A3: Warden (plain admin) and 149 ---- */
await S('F9', async s => {
  await signIn(s, 'warden')
  const id = 'F9 Warden ' + T
  say(id, 'pages', J(await pagesOf(s)), 'bar', J(await openPicker(s).then(async h => h ? await offered(s) : 'no picker'))); await s.page.keyboard.press('Escape').catch(() => {})
  await shot(s, `${P0}-F9-home`)
  await users(s); await sleep(700)
  let m = await map(s); say(id, 'users', compact(m)); await shot(s, `${P0}-F9-users`)
  say(id, 'folds', J(await folds(s)))
  await foldTap(s, '149'); await sleep(600)
  m = await map(s); say(id, 'users after fold', compact(m)); await shot(s, `${P0}-F9-fold`)
  const pid = await rowTap(s, 'Osprey', '149'); await sleep(600)
  const o = await openRow(s); say(id, 'Osprey row (149)', J(o)); await shot(s, `${P0}-F9-osprey-row`)
  // search for Osprey
  const before = await fp(s)
  // give Osprey View of 142 and save (A3 saved)
  const b = vis(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]').first()
  say(id, 'access-to-142 View button count', await vis(s, '#page-admin .acc-edit button[data-line]').count())
  if (await b.count()) { await hit(s, b, 300); await hit(s, '#accEdSave', 300); say(id, 'save note', await waitNote(s, 3000)); await sleep(700) }
  await shot(s, `${P0}-F9-saved`)
  say(id, 'saved keys changed by that save', J(fpDiff(before, await fp(s))))
  await reload(s)
  // Osprey now picks 142 View only
  await signIn(s, 'us9'); say(id, 'Osprey picker', J(await openPicker(s).then(async h => h ? await offered(s) : 'no picker'))); await s.page.keyboard.press('Escape').catch(() => {})
  await pick(s, 142); await sleep(800)
  say(id, 'Osprey on 142', J({ badge: await badge(s), pages: await pagesOf(s) })); await shot(s, `${P0}-F9-osprey-142`)
})

/* ---- F22 / A9: own row, a master admin's row ---- */
await S('F22', async s => {
  const id = 'F22 ' + T
  for (const who of ['warden', 'hunter', 'saber', 'wildcard']) {
    await signIn(s, who); await users(s); await sleep(600)
    const cs = { warden: 'Warden', hunter: 'Hunter', saber: 'Saber', wildcard: 'Wildcard' }[who]
    say(id, who, 'disabled taps', J(await ownTip(s)))
    const r = await rowTap(s, cs); say(id, who, 'own row tap ->', r, 'open?', J(await openRow(s)), 'toast', await waitNote(s, 800)); await shot(s, `${P0}-F22-own-${who}`)
    await signOut(s)
  }
  // Warden on Saber's row
  await signIn(s, 'warden'); await users(s); await sleep(600)
  await rowTap(s, 'Saber'); await sleep(500)
  const o = await openRow(s); say(id, 'Warden on Saber row', J(o)); await shot(s, `${P0}-F22-warden-saber`)
  const before = await fp(s)
  for (const sel of ['#accEdOnOff', '#accEdArchive', '#accEdDel']) { const l = vis(s, sel).first(); say(id, sel, 'count', await l.count(), 'disabled', await l.count() ? await l.isDisabled() : null) }
  const mail = vis(s, '#accEdName').first(); say(id, 'mail box readonly/disabled', await mail.count() ? J({ ro: await mail.getAttribute('readonly'), dis: await mail.isDisabled(), v: await mail.inputValue() }) : 'none')
  const role = vis(s, '#accEdRole').first(); say(id, 'role box', await role.count() ? J({ dis: await role.isDisabled(), v: await role.inputValue() }) : 'none')
  if (await role.count() && !(await role.isDisabled())) {
    await role.selectOption({ label: 'Member' }); await hit(s, '#accEdSave', 300); say(id, 'warden: Saber -> Member note', J(await waitNote(s, 3000))); await shot(s, `${P0}-F22-warden-saber-member`)
  }
  // Warden presses Suspend, then Archive, then Delete (twice) on Saber's row, each after tapping away and back; the words are read
  for (const [sel, nm] of [['#accEdOnOff', 'Suspend'], ['#accEdArchive', 'Archive'], ['#accEdDel', 'Delete']]) {
    await hit(s, sel, 400)
    if (nm === 'Delete') { say(id, 'delete label after 1st press', await vis(s, '#accEdDel').first().textContent(), 'note', J(await s.page.locator('#accEdDelNote').allTextContents())); await hit(s, '#accEdDel', 400) }
    say(id, nm, 'on Saber -> toast', J(await waitNote(s, 2500)), 'row text', J((await s.page.evaluate(() => document.querySelector('#page-admin .acc-edit')?.closest('.acc-row')?.innerText.replace(/\s+/g, ' ').slice(0, 80) || 'closed'))))
    await shot(s, `${P0}-F22-warden-saber-${nm}`)
    if (!(await vis(s, '.acc-edit').count())) { await rowTap(s, 'Saber'); await sleep(400) }
  }
  if (!(await vis(s, '#accEdName').count())) { await rowTap(s, 'Saber'); await sleep(400) }
  await vis(s, '#accEdName').first().fill('sabx'); await hit(s, '#accEdSave', 400)
  say(id, 'Warden types a new sign-in for Saber and presses Save -> toast', J(await waitNote(s, 2500))); await shot(s, `${P0}-F22-warden-saber-mail`)
  say(id, 'saved keys changed', J(fpDiff(before, await fp(s))))
  await reload(s)
  // Saber -> Wildcard to Member, restore
  await signIn(s, 'saber'); await users(s); await sleep(600)
  await rowTap(s, 'Wildcard'); await sleep(500)
  say(id, 'Saber on Wildcard', J(await openRow(s)))
  const rl = vis(s, '#accEdRole').first(); say(id, 'role options', J(await rl.locator('option').allTextContents()), 'del disabled', await vis(s, '#accEdDel').first().isDisabled())
  await rl.selectOption({ label: 'Member' }); await shot(s, `${P0}-F22-wildcard-member-picked`); await hit(s, '#accEdSave', 300); say(id, 'Saber: Wildcard -> Member note', J(await waitNote(s, 3000))); await sleep(800)
  await reload(s); await signIn(s, 'saber'); await users(s); await rowTap(s, 'Wildcard'); await sleep(400)
  const after = await openRow(s); say(id, 'Wildcard row after reload', J(after && after.text.slice(0, 120)), 'role', await vis(s, '#accEdRole').first().inputValue()); await shot(s, `${P0}-F22-wildcard-after`)
  await signOut(s)
  await signIn(s, 'wildcard'); say(id, 'Wildcard (now Member) badge/pages', J({ badge: await badge(s), pages: await pagesOf(s) })); await shot(s, `${P0}-F22-wildcard-menu`)
  say(id, 'Wildcard bell', J(await bellLines(s)))
  await signOut(s)
  await signIn(s, 'saber'); await users(s); await rowTap(s, 'Wildcard'); await sleep(400)
  await vis(s, '#accEdRole').first().selectOption({ label: 'Master admin' }); await hit(s, '#accEdSave', 300); say(id, 'Saber restores Master admin note', J(await waitNote(s, 3000))); await sleep(700)
  await signOut(s); await signIn(s, 'wildcard'); say(id, 'Wildcard restored badge/pages', J({ badge: await badge(s), pages: await pagesOf(s) }))
})
await closeAll()
