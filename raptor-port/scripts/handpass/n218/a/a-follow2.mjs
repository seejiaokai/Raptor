// a-follow2 v1 - walker A (chat 218): second follow-ups. F-S30's bell line (the first run tapped the bell's own "149" Show
// chip - Saber's bell held no line about another squadron; here a stranger asks to join 149 first, through the sign-in
// card's Request access, so a real line exists), F-S30's member view on the phone (its switch is in the ☰ menu,
// #drawerRole) and F-S28's ☰ menu left open on the phone (the first run's roster check pressed the picker under the menu).
import * as L from './a-lib.mjs'
const { say, J, scen } = L
say('a-follow2 v1')
const W = await L.world()

async function request149(s) {
  const { page } = s
  await page.fill('#luser', 'visitor9'); await page.fill('#lpass', 'x'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#accForm', { timeout: 15000 })
  await page.selectOption('#accSqn', 'u149')
  await page.fill('#accCs', 'Visitor'); await page.fill('#accIni', 'VI'); await page.selectOption('#accSeat', 'FCP')
  const c = await page.evaluate(() => [...document.querySelector('#accCat').options].map(o => o.value).filter(Boolean)); await page.selectOption('#accCat', c[0])
  await page.click('#accSend'); await page.waitForTimeout(1200)
  const so = page.getByRole('button', { name: /sign out/i }).first(); if (s.phone) await so.tap(); else await so.click()
  await page.waitForSelector('#luser', { timeout: 15000 }); await page.waitForTimeout(600)
}
async function typed(s) { await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit') }
async function afterMid(s, id, pre0) {
  const pics = []
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s)
  pics.push(await L.shot(s, `${id}-after`))
  await s.page.waitForTimeout(5000)
  const log = L.saidAny((await L.noteLog(s)).slice(pre))
  return { nn, log, pics }
}

for (const d of ['d', 'p']) await scen('F-S30-bell', d, { state: W, user: null }, async s => {
  await request149(s)
  await L.signIn(s, 'ad', 'a')
  await typed(s)
  const pre0 = (await L.noteLog(s)).length
  if (s.phone) await L.tapShot(s, '.bellbtn', 'F-S30-bell-open', 700); else await L.hit(s, '.bellbtn', 700)
  /* the bell shows one squadron's lines at a time (its Show chips): 149's chip first */
  const chip = s.page.locator('[data-testid="bell-list"] .fchip').filter({ hasText: /^149$/ }).first()
  if (await chip.count()) { if (s.phone) await chip.tap(); else await chip.click(); await s.page.waitForTimeout(500) }
  const lines = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] [role=menuitem], [data-testid="bell-list"] .bl-row, [data-testid="bell-list"] button')].map((e, i) => ({ i, cls: e.className, t: e.innerText.replace(/\s+/g, ' ').slice(0, 90) })))
  const bl = await L.boxOf(s, '[data-testid="bell-list"]')
  const pics = [await L.shot(s, 'F-S30-bell-list', bl)]
  const l = lines.find(x => /Visitor|visitor9/.test(x.t))
  if (!l) return { ok: 'NE', pics, saw: 'no bell line for the 149 request: ' + J(lines) }
  const el = s.page.locator('[data-testid="bell-list"] [role=menuitem], [data-testid="bell-list"] .bl-row, [data-testid="bell-list"] button').nth(l.i)
  if (s.phone) await el.tap(); else await el.click()
  await s.page.waitForTimeout(900)
  const atAct = { note: await L.noteNow(s), bar: await L.barSq(s), page: await L.curPage(s), form: (await L.formNow(s)).open }
  pics.push(await L.shot(s, 'F-S30-bell-act'))
  const m = await afterMid(s, 'F-S30-bell', pre0)
  const refused = /^Blocked/.test(atAct.note.text)
  return { ok: refused ? null : (m.log.length === 0), pics: pics.concat(m.pics), saw: `tapped the bell line "${l.t}"; at the tap: ${J(atAct)}${refused ? ' [KR: the guard rail\'s refusal, still built - not counted]' : ''}; at midnight: note ${J(m.nn.text)}; log ${J(m.log)}` }
})

await scen('F-S30-member', 'p', { state: W }, async s => {
  await typed(s)
  await L.tapShot(s, '#burger', 'F-S30-member-menu', 500)
  await L.tapShot(s, '#drawerRole', 'F-S30-member-switch', 800)
  const atAct = { note: await L.noteNow(s), bar: await L.barSq(s), badge: await L.badge(s), page: await L.curPage(s), form: (await L.formNow(s)).open }
  const pics = ['F-S30-member-menu-press-p.png', 'F-S30-member-menu-p.png', 'F-S30-member-switch-press-p.png', 'F-S30-member-switch-p.png']
  if (await L.vis(s, '#drawerLogout').count()) await s.page.keyboard.press('Escape')
  const m = await afterMid(s, 'F-S30-member', 0)
  const refused = /^Blocked/.test(atAct.note.text)
  return { ok: refused ? null : m.log.length === 0, pics: pics.concat(m.pics), saw: `at the switch: ${J(atAct)}${refused ? ' [KR]' : ''}; at midnight: note ${J(m.nn.text)}; log ${J(m.log)}` }
})

await scen('F-S28-menu', 'p', { state: W }, async s => {
  await typed(s)
  await L.tapShot(s, '#burger', 'F-S28-menu-open', 500)
  const pics = ['F-S28-menu-open-press-p.png', 'F-S28-menu-open-p.png']
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s), f1 = await L.formNow(s)
  const drawer = await s.page.evaluate(() => ({ open: !![...document.querySelectorAll('#drawerNav, .drawer')].find(e => e.getBoundingClientRect().width > 50 && getComputedStyle(e).visibility !== 'hidden'), head: document.querySelector('.drawer-sqn')?.innerText.replace(/\s+/g, ' ').slice(0, 60) || null }))
  pics.push(await L.shot(s, 'F-S28-menu-after'))
  await s.page.waitForTimeout(5000)
  const log = (await L.noteLog(s)).slice(pre)
  await s.page.keyboard.press('Escape').catch(() => {}); await s.page.waitForTimeout(400)
  if (await L.vis(s, '#drawerLogout').count()) { await s.page.mouse.click(380, 400); await s.page.waitForTimeout(500) }
  const wf = await L.whereFound(s, 'Bandit', ['150', '142']).catch(e => ({ err: String(e).slice(0, 80) }))
  return { ok: nn.text === L.N1() && L.saidCount(log, L.N1()) === 1 && !f1.open, pics, saw: `☰ menu open at the wake ${J(drawer)}; first frame: note ${J(nn)}; form open ${f1.open}; log ${J(L.saidAny(log))}; Bandit ${J(wf)}` }
})
L.dumpRows('rows-follow2.json')
await L.closeAll()
