/* THE DELETE QUESTION CARRIES THE AMBER LINE IT STANDS OVER (find 1 of docs/handpass/2026-12-28-admin-for-150.md), and the small things put
   beside it. From raptor-port, the build served:
   PICS=<folder>/ WALK_PORT=<p> node --import ./scripts/pc-browser.mjs docs/mock/2026-12-28-delete-over-line/draw.mjs <part> phone|desktop
   THE BUILD PICTURED is a throwaway join of this job's branch and claude/lookback-accounts (pull request 1090), which has built the dark card
   with big buttons and the red Delete he approved (D4346, D4660), with ONE thing added: in ui/AskCard.tsx, under the grey line,
     <span class="askcard-warn">the sheet's amber line, word for word</span>
     .askcard-warn{font-size:12px;font-weight:500;line-height:1.4;color:#F2C879;margin-top:-4px}
   given by BidPicker.tsx (the one-day window's poAmber, the saved sheet's amber). window.__OLD leaves it out: the "without" pictures.
   Every state is reached by the app's own controls. */
import * as L from '../2026-12-28-no-admin-v2/lib.mjs'
import { mark } from '../2026-12-28-no-admin-v2/words.mjs'
const [part, kind] = process.argv.slice(2), phone = kind === 'phone', MAN = 'Magpie'
const { browser, page } = await L.open(kind)
const W = phone ? 402 : 1536, H = phone ? 874 : 864
const V = q => page.locator(`[data-testid="${q}"]:visible`)
const day = n => page.evaluate(n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA') }, n)
const rectOf = q => page.evaluate(q => { const e = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop(); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height } }, q)
async function shot(name, y0, y1, x0 = 0, x1 = W) {
  const c = { x: Math.max(0, x0), y: Math.max(0, y0) }; c.width = Math.min(W, x1) - c.x; c.height = Math.min(H, y1) - c.y
  await page.screenshot({ path: `${L.PICS}${name}-${kind}.png`, clip: c }); console.log('PIC', `${name}-${kind}.png`, JSON.stringify(c))
}
const calm = async () => {
  if (!phone) await page.mouse.move(1500, 850)
  await page.waitForFunction(() => { const t = document.getElementById('toastEl'); return (!t || getComputedStyle(t).opacity === '0') && !document.querySelector('.acc-ring') }, null, { timeout: 12000 }); await L.wait(page, 250)
}
const words = async (what, q) => console.log(what, JSON.stringify(await page.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).map(e => e.innerText.replaceAll('\n', ' | ')), q)))
const toSquadron = async num => { await page.click('#sqnMenuBtn'); await L.wait(page, 400); await page.locator('#sqnMenu .sqm-row').filter({ hasText: num }).first().click(); await L.wait(page, 1200) }
const calDay = async (box, iso) => {
  await V(box).click(); await L.wait(page, 500)
  for (let i = 0; i < 8; i++) { const m = await V('dcal').getAttribute('data-month'); if (m === iso.slice(0, 7)) break; await V(m < iso.slice(0, 7) ? 'dcal-next' : 'dcal-prev').click(); await L.wait(page, 300) }
  await V(`dcal-day-${iso}`).click(); await L.wait(page, 700)
}
const openPost = async iso => { await L.warDay(page, iso, 'bane'); await V('bid-more').click(); await L.wait(page, 500); await V('bid-postout').click(); await L.wait(page, 700) }
const old = v => page.evaluate(v => { window.__OLD = v }, v)
/* the card, the amber line behind it, what of each is in sight; a card off the screen or off its sheet is no picture */
const measure = async what => {
  const r = await page.evaluate(() => {
    const vis = q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop()
    const c = vis('.askcard'), n = c && c.querySelector('.askcard-warn'), s = c && c.closest('.bidsheet'), R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(v => Math.round(v * 10) / 10) }
    const line = vis('[data-testid="po-blocked"],[data-testid="postout-blocked"]')
    return { card: c && R(c), cls: c && c.className, sheet: s && R(s), news: n && n.innerText, newsBox: n && R(n), lines: n && Math.round(n.getBoundingClientRect().height / parseFloat(getComputedStyle(n).lineHeight)), behind: line && line.innerText, behindBox: line && R(line), buttons: c && [...c.querySelectorAll('button')].map(b => b.innerText + ' ' + R(b)), h: innerHeight }
  })
  console.log(what, JSON.stringify(r))
  if (r.card && (r.card[0] < 0 || r.card[1] < 0 || r.card[2] > W || r.card[3] > r.h)) throw new Error('the card leaves the screen')
  if (r.news && r.news !== r.behind) throw new Error('the two amber lines differ')
  return r
}
const cutSheet = async name => {
  const s = await rectOf('.bidsheet'), c = await page.locator('.askcard').isVisible().catch(() => false) ? await rectOf('.askcard') : s
  await shot(name, Math.min(s.y, c.y) - 8, Math.max(s.b, c.b) + 8, phone ? 0 : Math.min(s.x, c.x) - 10, phone ? W : Math.max(s.r, c.r) + 10)
}
const addMagpie = async signIn => {
  await toSquadron('150'); await L.admin(page, 'Users'); await page.locator('#accAddOpen').click(); await L.wait(page, 400)
  await page.fill('#accAddCs', MAN); await page.fill('#accAddIni', 'MGP'); await page.selectOption('#accAddSeat', { label: 'Pilot' }); await L.wait(page, 300)
  await page.selectOption('#accAddCat', { label: 'A' }); if (signIn) await page.fill('#accAddName', 'magpie')
  await page.click('#accAdd'); await L.wait(page, 900); await L.said(page, 'added ' + MAN)
  if (await page.locator('#accAddCancel').isVisible()) { await page.click('#accAddCancel'); await L.wait(page, 400) }
}
/* Ranger's words under his name: the pink box round them */
const markPlan = async off => { const h = await L.rowOf(page, 'Ranger').elementHandle(); await h.evaluate((r, off) => { const e = r.querySelector('.acc-sub') || r.querySelector('.acc-tap'); e.style.outline = off ? '' : '2px solid #ff5fa2'; e.style.outlineOffset = off ? '' : '0px' }, !!off) }
const at = async (who, y) => { await L.rowOf(page, who).evaluate((e, y) => window.scrollBy(0, e.getBoundingClientRect().top - y), y); await L.wait(page, 400) }
const rowPic = async (name, who, foot) => { const r = await L.rowOf(page, who).boundingBox(); const b = foot ? (await rectOf(foot)).b : r.y + r.height; await shot(name, r.y - 6, b + 10) }

const PARTS = {
  /* THE CARD: Ranger's Delete posting saved ahead, then its date moved to today; and the first window's own question */
  async card() {
    const t3 = await day(3), t0 = await day(0)
    await openPost(t3); await V('po-delete').click(); await L.wait(page, 400); await words('LINE, FIRST WINDOW', '[data-testid="po-blocked"]')
    await calm(); await cutSheet('5-first-window')
    await V('po-confirm').click(); await L.wait(page, 600); await measure('FIRST WINDOW ASKED'); await mark(page, '.askcard-warn', 2); await cutSheet('6-first-asked-new'); await mark(page, null)
    await V('po-delete-go').click(); await L.wait(page, 900)
    await L.warDay(page, t3, 'bane'); await calm(); await words('SAVED SHEET', '.bidsheet'); await mark(page, '[data-testid="postout-date"]', 2); await cutSheet('1-saved-sheet'); await mark(page, null)
    await old(true); await calDay('postout-date', t0); await calm(); await measure('WITHOUT'); await mark(page, '.askcard', 1); await cutSheet('2-asked-without'); await mark(page, null)
    await V('postout-delete-cancel').click(); await L.wait(page, 500); await old(false)
    await calDay('postout-date', t0); await calm(); await measure('WITH'); await mark(page, '.askcard-warn', 2); await cutSheet('3-asked-new'); await mark(page, null)
    /* Delete pressed: what is on the screen then, whatever it is */
    await V('postout-delete-go').click()
    for (const ms of [250, 900]) { await L.wait(page, ms); console.log('AFTER DELETE', JSON.stringify(await page.evaluate(() => { const t = document.getElementById('toastEl'); return { note: t && getComputedStyle(t).opacity !== '0' ? t.textContent : null, sheet: !!document.querySelector('.bidsheet') } }))) }
    /* two pink boxes on the still screen: his row, and the foot, where the app's notes stand (none came: read twice above) */
    await page.evaluate(t => {
      const c = [...document.querySelectorAll(`[data-testid="cell-bane-${t}"]`)].filter(e => e.getClientRects().length)[0].getBoundingClientRect()
      const box = css => { const b = document.createElement('div'); b.dataset.box = '1'; b.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;box-sizing:border-box;border:2px solid #ff5fa2;border-radius:8px;left:8px;right:8px;' + css; document.body.append(b) }
      box(`top:${c.top - 3}px;height:${c.height + 6}px`); box('bottom:12px;height:44px')
    }, t0)
    await shot('4-after-delete', 0, H); await page.evaluate(() => document.querySelectorAll('[data-box]').forEach(e => e.remove()))
    await calm(); await L.admin(page, 'Squadrons'); await calm(); await words('150 ROW AFTER', '#sqList .acc-row:nth-child(3)')
    { const r = await rectOf('#sqList .acc-row:nth-child(3)'), x = await rectOf('.adm-pane'); await mark(page, '#sqList .acc-row:nth-child(3)'); await shot('15-reminder-row', r.y - 10, r.b + 10, phone ? 0 : x.x - 8, phone ? W : x.r + 8); await mark(page, null) }
  },
  /* A 150 PERSON WITH NO SIGN-IN, opened by Hunter from 142's Users */
  async nosignin() {
    await addMagpie(false); await L.signout(page); await L.login(page, 'hunter'); await L.admin(page, 'Users')
    const fold = page.locator('[data-fold]').filter({ hasText: '150' }).first(); await fold.scrollIntoViewIfNeeded(); await fold.click(); await L.wait(page, 500)
    await L.rowOf(page, MAN).locator('.acc-tap').click(); await page.waitForSelector('#accEdNoSignIn'); await at(MAN, 330); await calm(); await words('THE LINE TODAY', '#accEdNoSignIn')
    await mark(page, '#accEdNoSignIn', 3); await rowPic('7-nosignin-today', MAN); await mark(page, null)
    for (const [n, w] of [['8-nosignin-new', 'No sign-in. Ask a master admin or an admin who plans 150 to give him one first.'], ['9-nosignin-new-nobody', 'No sign-in. Ask a master admin to give him one first.']]) {
      await page.evaluate(w => { document.getElementById('accEdNoSignIn').textContent = w }, w); await mark(page, '#accEdNoSignIn', 3); await rowPic(n, MAN); await mark(page, null)
    }
  },
  /* 150's ONLY ADMIN IS SUSPENDED: Saber suspends Magpie, a member, then makes him admin */
  async suspended() {
    await addMagpie(true); await L.openRow(page, MAN); await words('BUTTONS', '.od-row-on .acc-acts'); await page.locator('.od-row-on button', { hasText: 'Suspend' }).click(); await L.wait(page, 900); await L.said(page, 'suspended')
    await L.openRow(page, MAN); await page.selectOption('#accEdRole', 'admin'); await L.save(page, 'Magpie -> Admin, suspended')
    await page.evaluate(() => scrollTo(0, 0)); await calm(); await words('150 USERS', '#admUsers .acc-row')
    await mark(page, `#accList .acc-row[data-person]`); { const r = await L.rowOf(page, MAN).boundingBox(); await shot('10-suspended-users', 0, r.y + r.height + 60) } await mark(page, null)
    await L.admin(page, 'Squadrons'); await calm(); await words('150 ROW', '#sqList .acc-row:nth-child(3)')
    { const r = await rectOf('#sqList .acc-row:nth-child(3)'); await mark(page, '#sqList .acc-row:nth-child(3)'); await shot('11-suspended-row', r.y - 10, r.b + 10) }
  },
  /* A SLIP: Ranger posted overseas from today, then "Undo post out" */
  async slip() {
    const t0 = await day(0); await L.admin(page, 'Users'); await calm(); await at('Ranger', 330); await mark(page, null); await markPlan(); await rowPic('12-slip-before', 'Ranger'); await markPlan(true); await words('RANGER BEFORE', '.acc-row:has(.acc-tap)')
    await openPost(t0); await V('po-overseas').click(); await L.wait(page, 400); await words('SHEET', '[data-testid="po-blocked"]'); await V('po-confirm').click(); await L.wait(page, 1200)
    await L.warDay(page, t0, 'bane'); await V('postout-undo').click(); await L.wait(page, 1200); await L.said(page, 'undo post out')
    await L.admin(page, 'Users'); await calm(); await at('Ranger', 330); await markPlan(); await rowPic('13-slip-after', 'Ranger'); console.log('RANGER AFTER', await L.rowOf(page, 'Ranger').innerText())
  },
  /* PLAN GIVEN TO A MAN ALREADY POSTED OUT ON A LATER DATE */
  async later() {
    const t3 = await day(3); await openPost(t3); await V('po-overseas').click(); await L.wait(page, 400); await words('SHEET', '[data-testid="po-blocked"]'); await V('po-confirm').click(); await L.wait(page, 1200)
    await L.admin(page, 'Users')
    for (const line of ['none', 'plan']) { await L.openRow(page, 'Ranger'); await words('LINES', '[aria-label="Access to 150"]'); await page.locator(`[aria-label="Access to 150"] [data-line="${line}"]`).click(); await L.wait(page, 300); if (line === 'none') { await L.save(page, 'Plan taken'); await calm() } }
    await at('Ranger', 300); await L.save(page, 'Plan given to a man posted out later'); await at('Ranger', 610); await words('ROW', '.acc-row:has(.acc-tap)')
    await mark(page, '#toastEl'); await rowPic('14-later-plan', 'Ranger', '#toastEl')
  },
}
try { await L.setup(page); await PARTS[part]() } catch (e) { console.log('ERR', e.message.slice(0, 1200)); await page.screenshot({ path: `${L.PICS}err-${part}-${kind}.png` }) }
await browser.close()
