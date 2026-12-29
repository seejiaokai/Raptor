/* The pictures added after the page's first review, phone. From raptor-port, the build served:
   WALK_PORT=<p> node --import ./scripts/pc-browser.mjs docs/mock/2026-12-28-no-admin-v2/draw-more.mjs
   HOW EACH STATE IS REACHED, by the app's own controls: Saber makes Ranger an admin of 142, makes 150 with him and adds Magpie on it
   as a member (as draw.mjs). q1c, q1d: Saber on 150's Admin → Users, with the reminder and as it is. 6r: Hunter saves Ranger as Member and
   the app refuses. 8: Kestrel (149's admin) is then given Plan of 150, so that the same save really goes through; Saber opens
   Admin → Squadrons, and the row's words are put in. Last, pressed for the page's second reading: every other admin of 142 made a member. */
import * as L from './lib.mjs'
import { WORDS, row150, topLine, mark } from './words.mjs'
const MAN = 'Magpie', W = 402, H = 874
const { browser, page } = await L.open('phone')
const rectOf = q => page.evaluate(q => { const e = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop(); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height } }, q)
async function shot(name, y0, y1) {
  const y = Math.max(0, y0), clip = { x: 0, y, width: W, height: Math.min(H, y1) - y }
  await page.screenshot({ path: `${L.PICS}${name}-phone.png`, clip }); console.log('PIC', name, JSON.stringify(clip))
}
const calm = async () => {
  await page.evaluate(() => document.activeElement?.blur())
  await page.waitForFunction(() => { const t = document.getElementById('toastEl'); return (!t || getComputedStyle(t).opacity === '0') && !document.querySelector('.acc-ring') }, null, { timeout: 12000 }); await L.wait(page, 250)
}
const top = () => page.evaluate(() => scrollTo(0, 0))
async function toSquadron(num) {
  await page.click('#sqnMenuBtn'); await L.wait(page, 400)
  await page.locator('#sqnMenu .sqm-row').filter({ hasText: num }).first().click(); await L.wait(page, 1200)
}
const words = async (what, q) => console.log(what, JSON.stringify(await page.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).map(e => e.innerText.replaceAll('\n', ' | ')), q)))
const at = async (who, y) => { await L.rowOf(page, who).evaluate((e, y) => window.scrollBy(0, e.getBoundingClientRect().top - y), y); await L.wait(page, 400) }
const as = async who => { await L.signout(page); await L.login(page, who) }
const hunterSaves = async note => {
  await L.admin(page, 'Users'); await L.openRow(page, 'Ranger'); await page.selectOption('#accEdRole', { label: 'Member' }); await calm(); await at('Ranger', 330)
  return L.save(page, note)
}
try {
  await L.login(page, 'saber'); await L.admin(page, 'Users')
  await L.openRow(page, 'Ranger'); await page.fill('#accEdName', 'ranger'); await page.selectOption('#accEdRole', 'admin'); await L.save(page, 'Ranger -> Admin, his sign-in renamed so the demo one is on no picture')
  await L.newSquadron(page); await toSquadron('150'); await L.admin(page, 'Users'); await page.locator('#accAddOpen').click(); await L.wait(page, 400)
  await page.fill('#accAddCs', MAN); await page.fill('#accAddIni', 'MGP'); await page.selectOption('#accAddSeat', { label: 'Pilot' }); await L.wait(page, 300)
  await page.selectOption('#accAddCat', { label: 'A' }); await page.fill('#accAddName', 'magpie'); await page.click('#accAdd'); await L.wait(page, 900); await L.said(page, 'added ' + MAN)
  if (await page.locator('#accAddCancel').isVisible()) { await page.click('#accAddCancel'); await L.wait(page, 400) }
  /* boxes A and B: the top of 150's Admin → Users, down to Magpie's row */
  await top(); await calm(); await words('150 ROWS', '#admUsers .acc-row')
  const cut = async name => { const r = await L.rowOf(page, MAN).boundingBox(); await shot(name, 0, r.y + r.height + 10) }
  await mark(page, '#admUsers .od-findrow', 3); await cut('q1d-users-today'); await mark(page, null)
  await topLine(page, WORDS.topMaster); await mark(page, '#admUsers > [data-drawn]', 4); await cut('q1c-users-reminder'); await mark(page, null)
  await page.evaluate(() => document.querySelectorAll('#admUsers > [data-drawn]').forEach(e => e.remove()))
  /* 6 · today: refused */
  await as('hunter'); const no = await hunterSaves('TODAY, Hunter: Ranger -> Member')
  if (!no.open || !/last admin/.test(no.note)) throw new Error('not the refusal')
  await words('THE ROW, STILL OPEN', '#admUsers .od-row-on'); await mark(page, '#toastEl')
  { const r = await L.rowOf(page, 'Ranger').boundingBox(), t = await rectOf('#toastEl'); await shot('6r-today-refused', r.y - 6, t.b + 12) } await mark(page, null)
  await page.click('#accEdCancel'); await L.wait(page, 300)
  /* 8 · 150's row once nobody holding Plan of it can sign in */
  await as('saber'); await toSquadron('149'); await L.admin(page, 'Users'); await L.openRow(page, 'Kestrel'); await L.plan(page, '150', 'plan'); await L.save(page, 'Kestrel given Plan of 150')
  await as('hunter'); const yes = await hunterSaves('Hunter: Ranger -> Member (really saved, Kestrel holding Plan)'); if (yes.open) throw new Error('not saved')
  await as('saber'); await L.admin(page, 'Squadrons'); await top(); await calm(); await words('150 ROW TODAY', '#sqList .acc-row:nth-child(3)')
  await row150(page, WORDS.rowNobody); await mark(page, '#sqList .acc-row:nth-child(3)', 3)
  { const a = await rectOf('#sqList .acc-row:nth-child(2)'), r = await rectOf('#sqList .acc-row:nth-child(3)'); await shot('8-new-row-nobody', a.y - 6, r.b + 10) } await mark(page, null)
  await page.evaluate(() => document.querySelectorAll('#sqList [data-drawn]').forEach(e => e.remove()))
  /* the second reading, pressed */
  await toSquadron('142'); await L.admin(page, 'Users')
  console.log("142'S ADMINS", JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#accList .acc-row')].map(e => e.innerText.replaceAll('\n', ' ')).filter(t => /admin/i.test(t)))))
  await L.openRow(page, 'Hunter'); await page.selectOption('#accEdRole', { label: 'Member' }); await L.save(page, 'Saber: Hunter -> Member')
  console.log("142'S ADMINS AFTER", JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#accList .acc-row')].map(e => e.innerText.replaceAll('\n', ' ')).filter(t => /admin/i.test(t)))))
} catch (e) { console.log('ERR', e.message.slice(0, 1200)); await page.screenshot({ path: `${L.PICS}err-more.png` }) }
await browser.close()
