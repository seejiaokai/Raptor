// a-follow v1 - walker A (chat 218): follow-ups of the first runs - F-S24 on the phone (its Logout is in the ☰ menu,
// #drawerLogout - the first run pressed the desktop's), F-S22 with the bell's list pictured open (the first run pictured
// it after it closed). Saber's move PLANTED (host's call 1).
import * as L from './a-lib.mjs'
const { say, J, scen } = L
say('a-follow v1')
const W = await L.world()
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)

await scen('F-S24', 'p', { state: W }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  await L.midT(s)
  const nn = await L.noteNow(s)
  const t0 = Date.now()
  await L.tapShot(s, '#burger', 'F-S24-menu', 300)
  await L.tapShot(s, '#drawerLogout', 'F-S24-logout', 300)
  pics.push('F-S24-menu-press-p.png', 'F-S24-menu-p.png', 'F-S24-logout-press-p.png', 'F-S24-logout-p.png')
  await s.page.waitForSelector('#luser', { timeout: 15000 })
  const ms = Date.now() - t0
  const atCard = await L.noteNow(s)
  pics.push(await L.shot(s, 'F-S24-card'))
  await L.signIn(s, 'us', 'us')
  const atRanger = await L.noteNow(s)
  pics.push(await L.shot(s, 'F-S24-ranger'))
  const body = await s.page.evaluate(() => /Bandit/.test(document.body.innerText))
  await L.go(s, 'quals'); await s.page.waitForTimeout(800)
  const quals = await s.page.evaluate(() => /Bandit/.test(document.body.innerText))
  const ok = nn.text === L.N1() && !atCard.shown && !atRanger.shown && !body && !quals
  return { ok, pics, saw: `note before Logout ${J(nn.text)}; Logout pressed through the menu, sign-in card in ${ms} ms; on the card ${J(atCard)}; Ranger: note ${J(atRanger)}, "Bandit" on his screen ${body}, on Quals ${quals}` }
})

for (const d of ['d', 'p']) await scen('F-S22-bell', d, { state: W }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  await L.midT(s)
  const nn = await L.noteNow(s)
  if (s.phone) await L.tapShot(s, '.bellbtn', 'F-S22-bell-open', 700); else await L.hit(s, '.bellbtn', 700)
  const t = await s.page.evaluate(() => document.querySelector('[data-testid="bell-list"]')?.innerText.replace(/\s+/g, ' ').trim() || null)
  const bl = await L.boxOf(s, '[data-testid="bell-list"]')
  pics.push(await L.shot(s, 'F-S22-bell-open'))
  if (bl) pics.push(await L.shot(s, 'F-S22-bell-list', bl))
  return { ok: nn.text === L.N1() && !/Bandit/.test(t || ''), pics, saw: `note ${J(nn.text)}; the bell's list open: ${J(t)}` }
})
L.dumpRows('rows-follow.json')
await L.closeAll()
