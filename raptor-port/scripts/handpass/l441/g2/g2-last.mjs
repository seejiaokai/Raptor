// g2-last v1 (chat 441 G2): A4 (View holder starting from own Inputs / Leave War / Tracker, then picking 149), A28b (restore after archive)
import { mk, done, closeAll, signIn, signOut, users, go, pick, hit, vis, sleep, say, J, shot, W, map, compact, rowTap, openRow, waitNote, curPage, badge, openPicker, offered, bellLines } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff, reload } from './g2-common.mjs'
say('g2-last v1')
const PHONE = process.env.PHONE === '1'; const T = PHONE ? 'p' : 'd'; const P0 = 'g2-last-' + T
const ONLY = process.env.G2ONLY || ''
const S = async (id, f) => { if (ONLY && ONLY !== id) return; const s = await mk({ state: W('g2m'), phone: PHONE }); try { await f(s) } catch (e) { say('ERROR', id, e.message.split('\n')[0].slice(0, 300)); await shot(s, `${P0}-${id}-error`).catch(() => {}) } say(id, 'errs', J(s.errs)); await done(s) }
await S('A4', async s => {
  for (const who of ['vandal', 'ace']) for (const pg of ['inputs', 'leavewar', 'tracker']) {
    await signIn(s, who); await go(s, pg); await sleep(900)
    const before = await fp(s)
    const on = await curPage(s)
    await pick(s, 149); await sleep(900)
    say(`A4 ${who} ${T}`, 'from', on, '-> picked 149 -> page', await curPage(s), 'badge', await badge(s), 'pages', J(await pagesOf(s))); await shot(s, `${P0}-A4-${who}-${pg}-149`)
    say(`A4 ${who} ${T}`, 'saved keys changed', J(fpDiff(before, await fp(s))))
    await pick(s, 142); await sleep(700)
    say(`A4 ${who} ${T}`, 'back on 142: page', await curPage(s), 'pages', J(await pagesOf(s)))
    await signOut(s)
  }
})
await S('A28b', async s => {
  const id = 'A28b ' + T
  await signIn(s, 'warden'); await users(s); await sleep(500); await rowTap(s, 'Hunter'); await hit(s, '#accEdArchive', 400); say(id, 'archive', J(await waitNote(s, 3000))); await sleep(700)
  await hit(s, '#accAddOpen', 600)
  await s.page.fill('#accAddCs', 'Hunter'); await s.page.fill('#accAddIni', 'HH'); await s.page.selectOption('#accAddSeat', { label: 'Pilot' }); await s.page.selectOption('#accAddCat', { index: 1 })
  await hit(s, '#accAdd', 600); say(id, 'someone else takes the callsign Hunter: note', J(await waitNote(s, 3000))); await sleep(600)
  if (await vis(s, '#accArchToggle').count()) await hit(s, '#accArchToggle', 500)
  await rowTap(s, 'Hunter', 'a'); await sleep(500)
  say(id, 'archived row', J(await s.page.evaluate(() => [...document.querySelectorAll('#accArchList input, #accArchList button, #accArchList select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.value || '') + '|' + b.textContent.trim().slice(0, 30) + (b.disabled ? '|off' : '')))), 'text', J(await s.page.evaluate(() => document.querySelector('#accArchList')?.innerText.replace(/\s+/g, ' ').slice(0, 400))))
  await shot(s, `${P0}-A28b-archived-row`)
  await hit(s, '#accArRestore', 500); say(id, 'Restore with the callsign taken ->', J(await waitNote(s, 3000)), 'screen text', J(await s.page.evaluate(() => document.querySelector('#accArchList')?.innerText.replace(/\s+/g, ' ').slice(0, 300)))); await shot(s, `${P0}-A28b-restore-refused`)
  say(id, 'inputs', J(await s.page.evaluate(() => [...document.querySelectorAll('#accArchList input')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.id + '|' + b.value))))
  const box = s.page.locator('#accArchList input[type=text], #accArchList input:not([type])').filter({ visible: true }).first()
  if (await box.count()) { await box.fill('Hunter9'); await sleep(300); say(id, 'restore button now', J(await s.page.locator('#accArRestore').textContent())); await hit(s, '#accArRestore', 600); say(id, 'Restore as Hunter9 ->', J(await waitNote(s, 3000))); await sleep(700) }
  await reload(s); await signIn(s, 'ad2')
  say(id, 'Hunter after restore: badge', await badge(s), 'pages', J(await pagesOf(s)), 'picker', J(await openPicker(s).then(async h => h ? await offered(s) : 'no picker'))); await s.page.keyboard.press('Escape').catch(() => {})
  say(id, 'Hunter bell', J(await bellLines(s)))
})
await closeAll()
