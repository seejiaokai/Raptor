/* The pictures. From raptor-port, the build served: WALK_PORT=<p> node --import ./scripts/pc-browser.mjs docs/mock/2026-12-28-no-admin-v2/draw.mjs phone|desktop
   HOW EACH STATE IS REACHED, all by the app's own controls: Saber makes Ranger an admin of 142, makes 150 with him ("+ New squadron"),
   and adds Magpie on 150's Admin → Users as a member with a sign-in ("Osprey", the design's name, is refused: 149 has one). Ranger signs in and picks 150.
   Saber opens Ranger's posting (Mon 4 Jan). Saber makes Magpie 150's admin, a real save. Then Hunter makes Ranger a member: with Magpie
   150's admin that save really goes through, so 142's page looks as it will, and only the note's words are put in. */
import * as L from './lib.mjs'
import { WORDS, newSqnForm, row150, topLine, note, postingLine, mark } from './words.mjs'
const kind = process.argv[2], phone = kind === 'phone', MAN = 'Magpie'
const { browser, page } = await L.open(kind)
const W = phone ? 402 : 1536, H = phone ? 874 : 864
const rectOf = q => page.evaluate(q => { const e = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop(); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height } }, q)
async function shot(name, y0, y1, x0 = 0, x1 = W) {
  const c = { x: Math.max(0, x0), y: Math.max(0, y0) }; c.width = Math.min(W, x1) - c.x; c.height = Math.min(H, y1) - c.y
  await page.screenshot({ path: `${L.PICS}${name}-${kind}.png`, clip: c })
  console.log('PIC', `${name}-${kind}.png`, JSON.stringify(c))
}
const calm = async () => {
  if (!phone) await page.mouse.move(1500, 850)
  await page.evaluate(() => document.activeElement?.blur())
  await page.waitForFunction(() => { const t = document.getElementById('toastEl'); return (!t || getComputedStyle(t).opacity === '0') && !document.querySelector('.acc-ring') }, null, { timeout: 12000 })
  await L.wait(page, 250)
}
const top = () => page.evaluate(() => scrollTo(0, 0))
async function toSquadron(num) {
  await page.click('#sqnMenuBtn'); await L.wait(page, 400)
  await page.locator('#sqnMenu .sqm-row').filter({ hasText: num }).first().click(); await L.wait(page, 1200)
}
const words = async (what, q) => console.log(what, JSON.stringify(await page.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).map(e => e.innerText.replaceAll('\n', ' | ')), q)))
/* 150's Admin → Users, cut from the top bar (which names the squadron) to under the row named */
async function usersCut(name, last) {
  const e = await (last ? L.rowOf(page, last) : page.locator('#accOtherList')).first().boundingBox()
  if (phone) return shot(name, 0, e.y + e.height + 12)
  const b = await rectOf('.adm-pane'); await shot(name, b.y - 8, e.y + e.height + 12, b.x - 8, b.r + 8)
}
const day0 = await page.evaluate(() => new Date().toLocaleDateString('en-CA')); console.log('TODAY IS', day0)
try {
  await L.login(page, 'saber'); await L.admin(page, 'Users')
  await L.openRow(page, 'Ranger'); await page.fill('#accEdName', 'ranger'); await page.selectOption('#accEdRole', 'admin'); await L.save(page, 'Ranger -> Admin, his sign-in renamed so the demo one is on no picture')
  /* 1 · "+ New squadron" */
  await L.admin(page, 'Squadrons'); await page.click('#sqNew'); await page.fill('#sqNewNum', '150'); await page.selectOption('#sqNewAdmin', { label: 'Ranger · 142' }); await calm()
  await words('FORM TODAY', '[data-new-sqn]')
  const cutForm = async name => { const f = await rectOf('[data-new-sqn]'); const p = await rectOf('.adm-pane'); await shot(name, f.y - 8, f.b + 8, phone ? 0 : p.x - 8, phone ? W : p.r + 8) }
  const FORM = [['label[for="sqNewAdmin"]', 1], '#sqNewNote']
  /* the PC's copy of Safari cuts the foot off the g in "Ranger" in this list box; the letters get their room in the picture, the box itself unmoved */
  await page.evaluate(() => { const e = document.getElementById('sqNewAdmin'); e.style.paddingTop = e.style.paddingBottom = '4px' })
  await mark(page, FORM, 3); await cutForm('1a-today-newsqn')
  const keep = await page.evaluate(() => [document.querySelector('label[for="sqNewAdmin"]').textContent, document.getElementById('sqNewNote').textContent])
  await newSqnForm(page); await cutForm('1b-new-newsqn'); await mark(page, null)
  await page.evaluate(k => { document.querySelector('label[for="sqNewAdmin"]').textContent = k[0]; document.getElementById('sqNewNote').textContent = k[1] }, keep)
  await page.click('#sqNewSave'); await L.wait(page, 900); await L.said(page, '+ New squadron 150')
  /* the member of 150 */
  await toSquadron('150'); await L.admin(page, 'Users'); await page.locator('#accAddOpen').click(); await L.wait(page, 400)
  await page.fill('#accAddCs', MAN); await page.fill('#accAddIni', 'MGP'); await page.selectOption('#accAddSeat', { label: 'Pilot' }); await L.wait(page, 300)
  await page.selectOption('#accAddCat', { label: 'A' }); await page.fill('#accAddName', 'magpie'); await L.wait(page, 300)
  await words('ROLE BOX, Saber', '#accAddRole'); await words('ITS NOTE', '#accAddRoleNote')
  await page.click('#accAdd'); await L.wait(page, 900); await L.said(page, 'added ' + MAN); await words('150 ROWS', '#admUsers .acc-row')
  if (await page.locator('#accAddCancel').isVisible()) { await page.click('#accAddCancel'); await L.wait(page, 400) }  /* the form stays open after an add */
  /* 2 · 150's row */
  await L.admin(page, 'Squadrons'); await top(); await calm()
  const cutList = async (name, one) => {
    const p = await rectOf('.adm-pane'), a = await rectOf('#sqList .acc-row:nth-child(2)'), r = await rectOf('#sqList .acc-row:nth-child(3)'), n = await rectOf('#sqNew')
    const x0 = phone ? 0 : p.x - 8, x1 = phone ? W : p.r + 8
    if (one) await shot(name, a.y - 6, r.b + 10, x0, x1); else await shot(name, p.y - 8, n.b + 14, x0, x1)
  }
  await words('150 ROW TODAY', '#sqList .acc-row:nth-child(3)')
  await mark(page, '#sqList .acc-row:nth-child(3)', 3); await cutList('q1b-row-today', true)
  await row150(page); await cutList('q1a-row-reminder', true); await mark(page, null)
  await mark(page, '#sqList .acc-row:nth-child(3)', 3); await cutList('2-new-row'); await mark(page, null)
  await row150(page, WORDS.rowNobody); await cutList('check-row-long', true)
  await page.evaluate(() => document.querySelectorAll('#sqList [data-drawn]').forEach(e => e.remove()))
  /* 3 · 150's Admin → Users, Saber */
  await L.admin(page, 'Users'); await top(); await calm(); await topLine(page, WORDS.topMaster); await mark(page, '#admUsers > [data-drawn]', 4)
  await usersCut('3-new-users-saber', 'Saber'); await mark(page, null)
  /* does the line stand clear when the page scrolls: a tall page is made by unfolding 142, the row sticks under the bar */
  await page.locator('[data-fold]').first().click(); await L.wait(page, 500)
  for (const y of [0, 20, 40, 60, 120, 400]) {
    await page.evaluate(y => scrollTo(0, y), y); await L.wait(page, 250)
    console.log('SCROLL', y, JSON.stringify(await page.evaluate(() => { const r = q => { const b = document.querySelector(q).getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)] }; return { line: r('#admUsers > [data-drawn]'), search: r('.od-findrow'), stuckLook: 'stuck' in document.getElementById('accTop').dataset } })))
    if (y === 40) await shot('check-scroll', 0, 300)
  }
  await top(); await page.locator('[data-fold]').first().click(); await page.evaluate(() => document.querySelectorAll('#admUsers > [data-drawn]').forEach(e => e.remove()))
  if (phone) {
    /* 7 · the posting sheet */
    await toSquadron('142')
    const ahead = '2027-01-04'
    await L.warDay(page, day0); await page.click('[data-testid="bid-more"]'); await L.wait(page, 500)
    await page.locator('[data-testid="bid-postout"]:visible').click(); await L.wait(page, 700)
    await page.locator('[data-testid="po-overseas"]:visible').click(); await L.wait(page, 400)
    await page.locator('[data-testid="po-date"]:visible').click(); await L.wait(page, 500)
    for (let i = 0; i < 6 && (await page.locator('[data-testid="dcal"]').getAttribute('data-month')) !== ahead.slice(0, 7); i++) { await page.locator('[data-testid="dcal-next"]').click(); await L.wait(page, 300) }
    await page.locator(`[data-testid="dcal-day-${ahead}"]`).click(); await L.wait(page, 600)
    await words('SHEET TODAY', '[data-testid="bid-picker"]'); await calm()
    await postingLine(page, WORDS.masterPosting('Mon 4 Jan')); await mark(page, '[data-testid="po-blocked"]', 4)
    const b = await rectOf('[data-testid="bid-picker"]'); await shot('7-new-posting', b.y - 10, b.b + 10); await mark(page, null)
    await page.reload(); await L.wait(page, 1500)
    /* 4 · the same page, Ranger */
    if (!(await page.locator('#luser').isVisible().catch(() => false))) await L.signout(page)
    await L.login(page, 'ranger'); await toSquadron('150'); await L.admin(page, 'Users'); await top(); await calm(); await words('RANGER ON 150', '#admUsers')
    await topLine(page, WORDS.topPlan); await mark(page, '#admUsers > [data-drawn]', 4); await usersCut('4-new-users-ranger', 'Saber'); await mark(page, null)
    await page.evaluate(() => document.querySelectorAll('#admUsers > [data-drawn]').forEach(e => e.remove()))
    /* 5 · Saber makes Magpie 150's admin */
    await L.signout(page); await L.login(page, 'saber'); await toSquadron('150'); await L.admin(page, 'Users')
    await L.openRow(page, MAN); await page.selectOption('#accEdRole', 'admin'); await calm(); await words('MAGPIE OPEN', `#admUsers .od-row-on`)
    await mark(page, '#accEdRole', 0); { const r = await L.rowOf(page, MAN).boundingBox(); await shot('5a-today-role', r.y - 8, r.y + r.height + 8) } await mark(page, null)
    await L.save(page, MAN + ' -> Admin'); await top(); await calm(); await words('150 ROWS', '#admUsers .acc-row')
    await mark(page, `#admUsers .acc-row[data-person]:has(.acc-tap)`.replace('.acc-row', '#accList .acc-row')); await usersCut('5b-today-made', 'Saber'); await mark(page, null)
    /* 6 · Hunter makes Ranger a member */
    await L.signout(page); await L.login(page, 'hunter'); await L.admin(page, 'Users')
    const pid = await L.rowOf(page, 'Ranger').getAttribute('data-person')
    const at = async y => { await L.rowOf(page, 'Ranger').evaluate((e, y) => window.scrollBy(0, e.getBoundingClientRect().top - y), y); await L.wait(page, 400) }
    await at(610); await calm(); await words('RANGER BEFORE', `.acc-row[data-person="${pid}"]`)
    { const r = await L.rowOf(page, 'Ranger').boundingBox(); await mark(page, `.acc-row[data-person="${pid}"]`); await shot('6a-today-ranger', r.y - 6, r.y + r.height + 8); await mark(page, null) }
    await L.openRow(page, 'Ranger'); await page.selectOption('#accEdRole', { label: 'Member' }); await L.save(page, 'Hunter: Ranger -> Member (really saved, Magpie being 150\'s admin)')
    await at(610); await calm(); await words('RANGER AFTER', `.acc-row[data-person="${pid}"]`)
    await note(page, WORDS.hunterSave); await mark(page, '#toastEl')
    { const r = await L.rowOf(page, 'Ranger').boundingBox(), t = await rectOf('#toastEl'); await shot('6b-new-hunter-note', r.y - 6, t.b + 12) }
  }
} catch (e) { console.log('ERR', e.message.slice(0, 1200)); await page.screenshot({ path: `${L.PICS}err-${kind}.png` }) }
await browser.close()
