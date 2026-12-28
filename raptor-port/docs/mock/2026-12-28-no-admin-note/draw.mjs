/* The pictures. From raptor-port, the build served: WALK_PORT=<p> node --import ./scripts/pc-browser.mjs docs/mock/2026-12-28-no-admin-note/draw.mjs phone|desktop [parts]
   HOW EACH STATE IS REACHED: today the app refuses to leave 150 with nobody, so for the "new" pictures Kestrel (149's admin) is
   given Plan of 150 first. The same press then really goes through, 142's Users page looks as it will, and only the note's
   words are put in. */
import * as L from './lib.mjs'
import { WORDS, note, postingLine, bellLine, mark } from './words.mjs'
const kind = process.argv[2], phone = kind === 'phone'
const parts = process.argv.slice(3), want = p => !parts.length || parts.includes(p)
const { browser, page } = await L.open(kind)
const rectOf = q => page.evaluate(q => { const e = [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).pop(); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height } }, q)
async function shot(name, clip) {
  const c = clip && { x: Math.max(0, clip.x), y: Math.max(0, clip.y), width: clip.w, height: clip.h }
  await page.screenshot({ path: `${L.PICS}${name}-${kind}.png`, ...(c ? { clip: c } : {}) })
  await page.screenshot({ path: `${L.PICS}full-${name}-${kind}.png` })
  console.log('PIC', `${name}-${kind}.png`, JSON.stringify(c || 'whole'))
}
/* nothing left hovered or lit by the last press */
const calm = async () => { if (!phone) await page.mouse.move(1480, 800); await page.evaluate(() => document.activeElement?.blur()); await L.wait(page, 250) }
/* Ranger's row brought to stand `gap` above the foot of the screen (a scroll, as a finger does) */
const rowAt = async y => { await L.rowOf(page, 'Ranger').evaluate((e, y) => {
  let s = e.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement
  const d = e.getBoundingClientRect().top - y; if (s) s.scrollBy(0, d); else window.scrollBy(0, d)
}, y); await L.wait(page, 400) }
/* the cut: from the row's top to under the note, as wide as the list or the note */
async function cutUsers(name) {
  const row = await L.rowOf(page, 'Ranger').boundingBox(), t = await rectOf('#toastEl')
  const x = phone ? 0 : Math.min(row.x, t.x) - 14, r = phone ? 402 : Math.max(row.x + row.width, t.r) + 14
  await shot(name, { x, y: row.y - 4, w: r - x, h: Math.min(phone ? 874 : 864, t.b + 14) - row.y + 4 })
}
async function newNote(name, words) {
  await L.wait(page, 200); await rowAt(phone ? 610 : 660); await calm()
  await note(page, words); await mark(page, '#toastEl'); await L.wait(page, 200)
  console.log('ROW', (await L.rowOf(page, 'Ranger').innerText()).replaceAll('\n', ' | '))
  await cutUsers(name); await mark(page, null)
}
async function toSquadron(num) {
  await page.click('#sqnMenuBtn'); await L.wait(page, 400)
  await page.locator('#sqnMenu .sqm-row').filter({ hasText: num }).first().click(); await L.wait(page, 1200)
}
async function kestrelPlan(line) {
  await toSquadron('149'); await L.admin(page, 'Users'); await L.openRow(page, 'Kestrel'); await L.plan(page, '150', line); await L.save(page, 'Kestrel 150 ' + line)
  await toSquadron('142'); await L.admin(page, 'Users')
}
const day0 = await page.evaluate(() => new Date().toLocaleDateString('en-CA'))
const dayWords = iso => { const d = new Date(iso + 'T00:00:00Z'); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] }
console.log('TODAY IS', day0)
try {
  await L.setup(page)
  /* 1 · today: the refusal */
  if (want('1')) {
    await L.openRow(page, 'Ranger'); await rowAt(phone ? 430 : 400); await L.plan(page, '150', 'none'); await calm()
    const n = await L.save(page, '1 today: Ranger, Plan of 150 off')
    if (n.note !== "Ranger is 150's last admin. Make another admin of 150 first.") throw new Error('not the refusal')
    await calm(); await mark(page, '#toastEl'); await cutUsers('1-today-refused'); await mark(page, null); await L.closeRow(page)
  }
  /* 5 · the posting sheet, his posting set ahead */
  if (want('5')) {
    const ahead = '2027-01-04'
    await L.warDay(page, day0); await page.click('[data-testid="bid-more"]'); await L.wait(page, 500)
    await page.locator('[data-testid="bid-postout"]:visible').click(); await L.wait(page, 700)
    await page.locator('[data-testid="po-overseas"]:visible').click(); await L.wait(page, 400)
    await page.locator('[data-testid="po-date"]:visible').click(); await L.wait(page, 500)
    for (let i = 0; i < 6 && (await page.locator('[data-testid="dcal"]').getAttribute('data-month')) !== ahead.slice(0, 7); i++) { await page.locator('[data-testid="dcal-next"]').click(); await L.wait(page, 300) }
    await page.locator(`[data-testid="dcal-day-${ahead}"]`).click(); await L.wait(page, 600)
    console.log('SHEET TODAY', JSON.stringify(await page.evaluate(() => Object.fromEntries(['po-date', 'po-line', 'po-blocked', 'po-confirm'].map(k => { const e = [...document.querySelectorAll(`[data-testid="${k}"]`)].find(e => e.getClientRects().length); return [k, e && e.textContent + (e.disabled ? ' [dim]' : '')] })))))
    await calm()
    const cutSheet = async name => { const b = await rectOf('[data-testid="bid-picker"]'); await mark(page, '[data-testid="po-blocked"]', 4); await shot(name, { x: phone ? 0 : b.x - 10, y: b.y - 10, w: phone ? 402 : b.w + 20, h: Math.min(b.h + 20, (phone ? 874 : 864) - b.y + 10) }) }
    await cutSheet('5a-today-posting')
    await postingLine(page, WORDS.masterPosting(dayWords(ahead))); await cutSheet('5b-new-posting'); await mark(page, null)
    await page.reload(); await L.wait(page, 1500)
    if (await page.locator('#luser').isVisible().catch(() => false)) await L.login(page, 'saber')
    await L.admin(page, 'Users')
  }
  if (want('3') || want('4') || want('2') || want('6')) await kestrelPlan('plan')
  /* 3 · Saber takes Plan of 150 off Ranger */
  if (want('3') || want('4')) {
    await L.openRow(page, 'Ranger'); await L.plan(page, '150', 'none'); await L.save(page, '3 Saber: Plan off Ranger (really saved, Kestrel holding Plan too)')
    await newNote('3-new-saber-note', WORDS.masterSave)
    /* 4 · he gives it to him again, then Undo */
    await L.openRow(page, 'Ranger'); await L.plan(page, '150', 'plan'); await L.save(page, '4 Saber: Plan given to Ranger')
    const u = page.locator('button[title*="ndo"]:visible').first(); console.log('UNDO BUTTON', await u.getAttribute('title')); await u.click(); await L.wait(page, 800)
    const n = await L.said(page, "4 the app's own Undo note")
    if (!WORDS.masterUndo.startsWith(String(n.note))) console.log('DIFFERS: the Undo note today is', n.note)
    await newNote('4-new-saber-undo', WORDS.masterUndo)
    await L.openRow(page, 'Ranger'); await L.plan(page, '150', 'plan'); await L.save(page, 'Plan given to Ranger again')
  }
  /* 2 · Hunter makes Ranger a member */
  if (want('2') || want('6')) {
    await L.signout(page); await L.login(page, 'hunter'); await L.admin(page, 'Users')
    await L.openRow(page, 'Ranger')
    console.log('HUNTER SEES', JSON.stringify(await page.evaluate(() => document.querySelector('[data-testid="acc-sq"]')?.innerText)))
    await page.selectOption('#accEdRole', { label: 'Member' }); await L.save(page, '2 Hunter: Ranger made a member (really saved, Kestrel holding Plan too)')
    await newNote('2-new-hunter-note', WORDS.hunterSave)
  }
  /* 6 · Saber's bell, 150 off under Show; a line of 142's own first, from Hunter posting Vapor out today */
  if (want('6')) {
    await L.wait(page, 500)
    await L.warDay(page, day0, 'vegas'); await page.click('[data-testid="bid-more"]'); await L.wait(page, 500)
    await page.locator('[data-testid="bid-postout"]:visible').click(); await L.wait(page, 700)
    await page.locator('[data-testid="po-overseas"]:visible').click(); await L.wait(page, 400)
    await page.locator('[data-testid="po-confirm"]:visible').click(); await L.wait(page, 1500)
    await L.said(page, 'Hunter posts Vapor out today')
    await L.signout(page); await L.login(page, 'saber'); await L.go(page, 'edit'); await L.wait(page, 600)
    console.log('SABER BELL, 150 OFF', JSON.stringify(await L.bell(page), null, 1))
    await calm()
    const cutBell = async name => { const b = await rectOf('[data-testid="bell-list"]'); await shot(name, phone ? { x: 0, y: 0, w: 402, h: b.b + 14 } : { x: b.x - 14, y: 0, w: 1536 - b.x + 14, h: b.b + 14 }) }
    await cutBell('6b-bell-without')
    await bellLine(page, dayWords(day0), WORDS.bellWhat); await mark(page, '[data-testid="bell-line-new"]', -2); await cutBell('6a-bell-with'); await mark(page, null)
    await page.evaluate(() => document.querySelector('[data-testid="bell-line-new"]').remove())
    /* the check: 150 on under Show, Saber did not press */
    await page.locator('[data-testid="bell-show"] button', { hasText: '150' }).click(); await L.wait(page, 500)
    console.log('SABER BELL, 150 ON', JSON.stringify(await L.bellText(page), null, 1)); await shot('check-150-on')
  }
} catch (e) { console.log('ERR', e.message.slice(0, 1200)); await page.screenshot({ path: `${L.PICS}err-${kind}.png` }) }
await browser.close()
