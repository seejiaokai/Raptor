// n300 host-world v1 (6 Dec 26, chat A300's KR FULL check) - THE SHARED WORLD, made by Saber's presses on the frozen build:
// Hunter (prowler, 142 admin) given Plan of 149 and View of 150; Ranger (us, 142 member) given View of 149 and View of 150.
// Saved as .tmp/n300-worlds/base.json, which every walker lays into its own fresh context. Then proved: Hunter and Ranger
// each sign in on that world and read the squadron picker's rows.
import * as K from './kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
say('host-world v1')
const s = await K.open(null)
const { page } = s
await K.signIn(s, 'ad')
await K.adminCat(s, 'Squadrons'); await sleep(600)
say('squadrons:', (await page.locator('#sqList').first().innerText().catch(() => '(no #sqList)')).replace(/\s+/g, ' ').slice(0, 300))
// v2: the seed on this branch holds 142 and 149 only, so 150 is made by Saber's "+ New squadron" (first admin Kestrel)
await pressAt(s, '#sqNew', 600)
await page.fill('#sqNewNum', '150')
const adm = await page.evaluate(() => [...document.querySelectorAll('#sqNewAdmin option')].map(o => o.value + '=' + o.textContent))
say('first-admin choices', JSON.stringify(adm).slice(0, 400))
const kes = await page.evaluate(() => { const o = [...document.querySelectorAll('#sqNewAdmin option')].find(o => /Kestrel/.test(o.textContent)); return o ? o.value : null })
if (kes) await page.selectOption('#sqNewAdmin', kes)
await pressAt(s, '#sqNewSave', 1200)
say('squadrons after:', (await page.locator('#sqList').first().innerText().catch(() => '(no #sqList)')).replace(/\s+/g, ' ').slice(0, 300))
await K.shot(s, 'world-squadrons')
async function give(pid, grants) {
  await K.users(s)
  const r = page.locator(`[data-person="${pid}"] .acc-tap`).first()
  if (!(await r.count())) { say('NO ROW for', pid); return }
  await r.scrollIntoViewIfNeeded(); await r.click()
  await page.waitForSelector('[data-testid="acc-sq"]', { timeout: 8000 }); await sleep(400)
  const lines = await page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-sq"] [aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + ': ' + [...g.querySelectorAll('button[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' ')))
  say(pid, 'access groups before:', JSON.stringify(lines))
  for (const [sq, line] of grants) {
    const b = page.locator(`[data-testid="acc-sq"] [aria-label="Access to ${sq}"] button[data-line="${line}"]`)
    if (!(await b.count())) { say('  no button', sq, line); continue }
    if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click()
    await sleep(250)
  }
  await K.shot(s, `world-${pid}-row`)
  await page.locator('#accEdSave').click(); await sleep(1000)
  say(pid, 'row after save:', (await page.locator(`[data-person="${pid}"]`).first().innerText()).replace(/\s+/g, ' ').slice(0, 240))
}
await give('prowler', [['149', 'plan'], ['150', 'view']])
const rangerPid = 'bane'   // Ranger's person id (src/engine/people.ts)
say('Ranger pid', rangerPid)
if (rangerPid) await give(rangerPid, [['149', 'view'], ['150', 'view']])
await K.go(s, 'viewsched'); await sleep(800)
say('saved keys', await K.saveWorld(s, 'base'))
say('errs', JSON.stringify(s.errs))
await K.done(s)
for (const who of ['ad2', 'us']) {
  const t = await K.open('base')
  await K.signIn(t, who)
  const has = await vis(t, '#sqnMenuBtn').count()
  if (has) { await pressAt(t, '#sqnMenuBtn', 500) }
  const rows = await t.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  say(who, 'picker:', has ? JSON.stringify(rows) : '(no picker)', 'page', await K.curPage(t))
  await K.shot(t, `world-${who}-picker`)
  say(who, 'errs', JSON.stringify(t.errs))
  await K.done(t)
}
await K.closeAll()
