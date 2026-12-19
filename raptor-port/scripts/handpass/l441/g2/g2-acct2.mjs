// g2-acct2 v1 (chat 441 G2): F26 (Warden suspends/archives Ace, who holds View of 149), A28 (same for Hunter, who plans 149)
// PHONE=1 for the phone pass. After each change: reload, the man tries to sign in, the screen's words are read.
import { mk, done, closeAll, signIn, signOut, users, go, pick, hit, vis, sleep, say, J, shot, W, map, compact, rowTap, openRow, waitNote, curPage, badge, bellLines, openPicker, offered, foldTap, folds, WHO, PASS } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff, reload } from './g2-common.mjs'
say('g2-acct2 v1')
const PHONE = process.env.PHONE === '1'; const T = PHONE ? 'p' : 'd'; const P0 = 'g2-acct2-' + T
const ONLY = process.env.G2ONLY || ''
const S = async (id, f) => { if (ONLY && ONLY !== id) return; const s = await mk({ state: W('g2m'), phone: PHONE }); try { await f(s) } catch (e) { say('ERROR', id, e.message.split('\n')[0].slice(0, 300)); await shot(s, `${P0}-${id}-error`).catch(() => {}) } say(id, 'errs', J(s.errs)); await done(s) }
/* try to sign in as who after a reload; return what the screen says */
async function tryIn(s, who, tag) {
  await reload(s); who = WHO[who] || who
  await s.page.fill('#luser', who); await s.page.fill('#lpass', PASS[who] ?? 'x'); await hit(s, '#loginForm button[type=submit]', 1500)
  const words = await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 300))
  const inApp = !(await s.page.locator('#luser:visible').count())
  say('  tryIn', who, tag, 'in app:', inApp, 'screen:', J(words)); await shot(s, `${P0}-${tag}`)
  return inApp
}
async function manPage(s, cs, where = 'p') { await users(s); await sleep(500); return rowTap(s, cs, where) }
async function life(s, id, admin, cs, user) {
  const tag = id + '-' + cs
  await signIn(s, admin); await manPage(s, cs)
  say(id, 'open row', J(await openRow(s)))
  await hit(s, '#accEdOnOff', 400); say(id, cs, 'Suspend note', J(await waitNote(s, 3000))); await sleep(700); await shot(s, `${P0}-${tag}-suspended`)
  await reload(s)
  let ok = await tryIn(s, user, tag + '-susp-signin')
  say(id, cs, 'signed in while suspended?', ok)
  await reload(s); await signIn(s, admin); await manPage(s, cs)
  const sus = await openRow(s); say(id, cs, 'row while suspended', J(sus && sus.btns))
  await hit(s, '#accEdOnOff', 400); say(id, cs, 'Enable note', J(await waitNote(s, 3000))); await sleep(700); await shot(s, `${P0}-${tag}-enabled`)
  await reload(s); await signIn(s, user)
  say(id, cs, 'after Enable: badge', await badge(s), 'pages', J(await pagesOf(s)), 'picker', J(await openPicker(s).then(async h => h ? await offered(s) : 'no picker'))); await s.page.keyboard.press('Escape').catch(() => {}); await shot(s, `${P0}-${tag}-enabled-signin`)
  await reload(s); await signIn(s, admin); await manPage(s, cs)
  await hit(s, '#accEdArchive', 400); say(id, cs, 'Archive note', J(await waitNote(s, 3000))); await sleep(700); await shot(s, `${P0}-${tag}-archived`)
  const m = await map(s); say(id, cs, 'users after archive', compact(m))
  await reload(s)
  ok = await tryIn(s, user, tag + '-arch-signin'); say(id, cs, 'signed in while archived?', ok)
}
await S('F26', async s => {
  await life(s, 'F26', 'warden', 'Ace', 'ace')
  // Restore
  await reload(s); await signIn(s, 'warden'); await users(s); await sleep(500)
  say('F26', 'folds', J(await folds(s)))
  if (await vis(s, '#accArchToggle').count()) await hit(s, '#accArchToggle', 500)
  const pid = await rowTap(s, 'Ace', 'a'); await sleep(500)
  say('F26', 'archived row', J(await openRow(s))); await shot(s, `${P0}-F26-archived-row`)
  const btns = await s.page.evaluate(() => [...document.querySelectorAll('#accArchList button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + '|' + b.textContent.trim() + (b.disabled ? '|off' : '')))
  say('F26', 'archived buttons', J(btns))
  const rb = s.page.locator('#accArchList button').filter({ hasText: /^Restore/ }).filter({ visible: true }).first()
  if (await rb.count()) { await hit(s, rb, 500); say('F26', 'Restore note', J(await waitNote(s, 3000))); await sleep(700); await shot(s, `${P0}-F26-restored`) }
  await reload(s); await signIn(s, 'ace')
  say('F26', 'after Restore: badge', await badge(s), 'pages', J(await pagesOf(s)), 'picker', J(await openPicker(s).then(async h => h ? await offered(s) : 'no picker'))); await s.page.keyboard.press('Escape').catch(() => {})
  say('F26', 'Ace bell', J(await bellLines(s))); await shot(s, `${P0}-F26-after-restore`)
})
await S('A28', async s => {
  await life(s, 'A28', 'warden', 'Hunter', 'hunter')
  await reload(s); await signIn(s, 'kestrel'); say('A28', 'Kestrel bell', J(await bellLines(s))); await shot(s, `${P0}-A28-kestrel-bell`)
  await users(s); say('A28', 'Kestrel 149 Users', compact(await map(s)))
})
await closeAll()
