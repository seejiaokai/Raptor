// g2-acct3 v1 (chat 441 G2): F27/A11 (a home admin changes a Plan holder's sign-in), F23/A13 (Plan taken away),
// F3/A14 (member view), A28b (restore after archive). G2ONLY=<id>; PHONE=1 for the phone pass (F3, A14).
import { mk, done, closeAll, signIn, signOut, users, go, pick, hit, vis, sleep, say, J, shot, W, map, compact, rowTap, openRow, waitNote, curPage, badge, bellLines, openPicker, offered, foldTap, WHO, PASS, lineBtn, openBurger, closeBurger } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff, reload, toast } from './g2-common.mjs'
say('g2-acct3 v1')
const PHONE = process.env.PHONE === '1'; const T = PHONE ? 'p' : 'd'; const P0 = 'g2-acct3-' + T
const ONLY = process.env.G2ONLY || ''
const S = async (id, f) => { if (ONLY && ONLY !== id) return; const s = await mk({ state: W('g2m'), phone: PHONE }); try { await f(s) } catch (e) { say('ERROR', id, e.message.split('\n')[0].slice(0, 300)); await shot(s, `${P0}-${id}-error`).catch(() => {}) } say(id, 'errs', J(s.errs)); await done(s) }
async function tryIn(s, who, pw) {
  await reload(s); await s.page.fill('#luser', who); await s.page.fill('#lpass', pw); await hit(s, '#loginForm button[type=submit]', 1500)
  const inApp = !(await s.page.locator('#luser:visible').count())
  const words = await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 160))
  return { inApp, words }
}
async function badgeTap(s) { if (s.phone) { await openBurger(s); await hit(s, '#drawerRole', 900); await closeBurger(s) } else await hit(s, '#roleBadge', 900) }
const manPage =async (s, cs, where = 'p') => { await users(s); await sleep(500); return rowTap(s, cs, where) }

await S('F27', async s => {
  const id = 'F27 ' + T
  await signIn(s, 'warden'); await manPage(s, 'Hunter')
  const o = await openRow(s); const nm = vis(s, '#accEdName').first()
  say(id, 'Hunter row as Warden: mail box', J({ ro: await nm.getAttribute('readonly'), dis: await nm.isDisabled(), v: await nm.inputValue() }), 'note under it', J(await s.page.locator('#accEdNameNote').allTextContents()), 'role disabled', await vis(s, '#accEdRole').first().isDisabled())
  await shot(s, `${P0}-F27-row`)
  await nm.fill('hunter2'); await hit(s, '#accEdSave', 400); say(id, 'Save note', J(await waitNote(s, 3000))); await sleep(700); await shot(s, `${P0}-F27-saved`)
  say(id, 'old mail ad2/a2:', J(await tryIn(s, 'ad2', 'a2')))
  say(id, 'new mail hunter2/x:', J(await tryIn(s, 'hunter2', 'a2')))
  say(id, 'Hunter(new mail) badge', await badge(s), 'picker', J(await openPicker(s).then(async h => h ? await offered(s) : 'no picker'))); await s.page.keyboard.press('Escape').catch(() => {}); await shot(s, `${P0}-F27-hunter-new`)
  await signOut(s)
  await signIn(s, 'kestrel'); say(id, 'Kestrel bell', J(await bellLines(s)))
  await users(s); await foldTap(s, '142'); await sleep(400)
  await rowTap(s, 'Hunter', '142'); say(id, 'Hunter short row (Kestrel)', J(await openRow(s))); await shot(s, `${P0}-F27-kestrel-short`)
})

await S('F23', async s => {
  const id = 'F23 ' + T
  await signIn(s, 'hunter'); await pick(s, 149); await sleep(600)
  say(id, 'Hunter on 149 before:', J({ badge: await badge(s), pages: await pagesOf(s) })); await shot(s, `${P0}-F23-hunter-before`)
  await users(s); say(id, 'Hunter on 149 Users', compact(await map(s)))
  await signOut(s)
  await signIn(s, 'kestrel'); await users(s); await foldTap(s, '142'); await sleep(400)
  await rowTap(s, 'Hunter', '142'); say(id, 'Kestrel on Hunter short row', J(await openRow(s)))
  const none = vis(s, lineBtn(149, 'none')).first(); say(id, 'line buttons for 149', await vis(s, '#page-admin .acc-edit button[data-line]').count())
  const b = vis(s, '#page-admin .acc-edit button[data-line="none"]').first()
  if (await b.count()) { await hit(s, b, 300); await hit(s, '#accEdSave', 300); say(id, 'Kestrel ends Plan: note', J(await waitNote(s, 3000))) }
  await sleep(700); await shot(s, `${P0}-F23-kestrel-ended`)
  await signOut(s)
  await signIn(s, 'hunter')
  say(id, 'Hunter returns:', J({ badge: await badge(s), pages: await pagesOf(s), picker: await openPicker(s).then(async h => h ? await offered(s) : 'no picker') })); await s.page.keyboard.press('Escape').catch(() => {})
  say(id, 'Hunter bell', J(await bellLines(s))); await shot(s, `${P0}-F23-hunter-after`)
  await signOut(s); await signIn(s, 'kestrel'); say(id, 'Kestrel bell', J(await bellLines(s))); await signOut(s); await signIn(s, 'merlin'); say(id, 'Merlin (second 149 admin) bell', J(await bellLines(s)))
})

await S('F3', async s => {
  const id = 'F3 ' + T
  const memberView = async who => {
    await signIn(s, who); const home = { badge: await badge(s), pages: await pagesOf(s) }
    await users(s); await sleep(500)
    await badgeTap(s); await sleep(500)
    const mv = { badge: await badge(s), page: await curPage(s), pages: await pagesOf(s) }
    say(id, who, 'home', J(home), 'after tapping the name badge', J(mv)); await shot(s, `${P0}-F3-${who}-member-view`)
    return mv
  }
  // Warden: make an admin change that can be undone (a Users Save), then member view, then Undo
  await signIn(s, 'warden'); await users(s); await sleep(500); await foldTap(s, '149'); await sleep(300)
  await rowTap(s, 'Osprey', '149'); await vis(s, '#page-admin .acc-edit button[data-line="view"]').first().click().catch(() => {}); await hit(s, '#accEdSave', 300); say(id, 'admin change note', J(await waitNote(s, 3000)))
  const ud = await s.page.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? { dis: b.disabled, title: b.title } : null }); say(id, 'Undo button before member view', J(ud))
  await badgeTap(s); await sleep(500)
  say(id, 'Warden member view', J({ badge: await badge(s), page: await curPage(s), pages: await pagesOf(s) })); await shot(s, `${P0}-F3-warden-member`)
  const ud2 = await s.page.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? { dis: b.disabled, title: b.title } : null }); say(id, 'Undo button in member view', J(ud2))
  const u = vis(s, '#undoBtn').first(); if (await u.count()) { await hit(s, u, 500); say(id, 'Undo pressed in member view -> toast', J(await waitNote(s, 2500))); await shot(s, `${P0}-F3-warden-undo`) }
  await badgeTap(s); say(id, 'Warden back', J({ badge: await badge(s), pages: await pagesOf(s) }))
  await reload(s)
  await signIn(s, 'warden'); await users(s); await sleep(500); await foldTap(s, '149'); await rowTap(s, 'Osprey', '149')
  say(id, 'Raven line after reload', J((await openRow(s))?.lines))
  await signOut(s)
  // Hunter and Saber on 149 in member view
  for (const who of ['hunter', 'saber']) {
    await signIn(s, who); await pick(s, 149); await sleep(700)
    say(id, who, '149 before', J({ badge: await badge(s), pages: await pagesOf(s) }))
    await badgeTap(s); await sleep(500)
    say(id, who, '149 after tapping the badge', J({ badge: await badge(s), page: await curPage(s), pages: await pagesOf(s), bar: await openPicker(s).then(async h => h ? await offered(s) : 'no picker') })); await s.page.keyboard.press('Escape').catch(() => {}); await shot(s, `${P0}-F3-${who}-149-member`)
    await badgeTap(s); say(id, who, 'tapped again', J({ badge: await badge(s), pages: await pagesOf(s) }))
    await signOut(s)
  }
})

await S('A28b', async s => {
  const id = 'A28b ' + T
  await signIn(s, 'warden'); await manPage(s, 'Hunter'); await hit(s, '#accEdArchive', 400); say(id, 'archive', J(await waitNote(s, 3000))); await sleep(700)
  // add a person with Hunter's old callsign
  await hit(s, '#accAddOpen', 600); await shot(s, `${P0}-A28b-addform`)
  say(id, 'add form', J(await s.page.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select, #accAddBlock button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.tagName + '#' + e.id + '|' + (e.placeholder || '') + '|' + e.textContent.trim().slice(0, 20)))))
})
await closeAll()
