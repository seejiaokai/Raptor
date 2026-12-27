// rd-world v1 (copy of d-world) - THE WORLD, made by the app's own controls (no developer tools, nothing planted):
//  Saber: Admin -> Squadrons -> "+ New squadron" 150, Home base, first admin Hunter (Plan of 150);
//  Saber picks 150 -> Users -> "+ Add a person": Mako, MK, Pilot, a CAT, sign-in "mako", role Admin -> home 150;
//  Saber picks 142 -> Users -> Hunter's whole row: 149 Plan, 150 View -> Save; Ranger's: 149 View, 150 View -> Save.
//  Then Mako signs in (an admin-added account takes any password) and is checked as 150's admin.
//  The saved storage goes to .tmp/n223-d/state-world.json (FILE env to name another).
import * as L from './rd-lib.mjs'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const { say, J } = L
say('rd-world v1 (copy of d-world)')
const FILE = resolve(L.TMP, process.env.FILE || 'state-world.json')
const s = await L.mk()
const { page } = s
await L.signIn(s, 'saber')
await L.adminCat(s, 'Squadrons')
await L.hit(s, '#sqNew', 500)
await page.fill('#sqNewNum', '150')
await page.selectOption('#sqNewAdmin', { label: 'Hunter · 142' })
say('note:', (await page.locator('#sqNewNote').innerText().catch(() => '')).trim())
await L.hit(s, '#sqNewSave', 1200)
say('squadrons:', (await page.locator('#sqList').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200))

await L.pick(s, '150')
say('bar after pick 150:', await L.barSq(s))
await L.adminCat(s, 'Users')
await L.hit(s, '#accAddOpen', 700)
await vclick('#accAddCs'); await page.keyboard.type('Mako')
await page.fill('#accAddIni', 'MK')
await page.selectOption('#accAddSeat', 'FCP'); await page.waitForTimeout(200)
const cats = await page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value).filter(Boolean))
await page.selectOption('#accAddCat', cats.includes('C') ? 'C' : cats[0])
await page.fill('#accAddName', 'mako'); await page.waitForTimeout(400)
const roleSel = await page.evaluate(() => { const r = document.querySelector('#accAddRole'); return r ? [...r.options].map(o => o.value + '=' + o.text) : null })
say('role select:', J(roleSel))
if (roleSel) { const v = roleSel.find(x => /admin/i.test(x)); if (v) await page.selectOption('#accAddRole', v.split('=')[0]) }
await L.shot(s, 'x-world-add-mako')
await L.hit(s, '#accAdd', 1200)
const mk = await page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(e => /Mako/.test(e.textContent)).map(e => e.dataset.person + ': ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)))
say('Mako on 150 page:', J(mk))

async function vclick(sel) { const l = L.vis(s, sel).first(); await l.scrollIntoViewIfNeeded(); await l.click() }
async function lines(pid, want) {
  const r = page.locator(`[data-testid="acc-groups"] [data-person="${pid}"] .acc-tap`).first()
  await r.scrollIntoViewIfNeeded(); await r.click()
  await page.waitForSelector('[data-testid="acc-sq"]', { timeout: 8000 }); await page.waitForTimeout(300)
  for (const [u, v] of Object.entries(want)) {
    const b = page.locator(`[data-testid="acc-sq"] [aria-label="Access to ${u}"] button[data-line="${v}"]`).first()
    if (!(await b.count())) { say(`  no ${v} button for ${u} on ${pid}`); continue }
    if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click()
    await page.waitForTimeout(200)
  }
  await page.locator('#accEdSave').click(); await page.waitForTimeout(1000)
  const t = await page.locator(`[data-testid="acc-groups"] [data-person="${pid}"]`).first().innerText()
  say(`  ${pid}:`, t.replace(/\s+/g, ' ').slice(0, 160))
  await r.click(); await page.waitForSelector('[data-testid="acc-sq"]', { timeout: 8000 }); await page.waitForTimeout(300)
  const got = await page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-sq"] [aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + '=' + ([...g.querySelectorAll('button')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line)))
  say(`  ${pid} lines now:`, JSON.stringify(got))
  const c = page.locator('#accEdCancel').first(); if (await c.count()) await c.click(); else await r.click()
  await page.waitForTimeout(500)
}
await L.pick(s, '142')
await L.adminCat(s, 'Users')
await lines('prowler', { 149: 'plan', 150: 'view' })
await lines('bane', { 149: 'view', 150: 'view' })
say('errs', J(s.errs))
await L.signOut(s)
await L.signIn(s, 'mako')
say('Mako: badge', await L.badge(s), 'bar', await L.barSq(s), 'picker', J(await L.pickerOffers(s)))
await L.signOut(s)
writeFileSync(FILE, J(await s.ctx.storageState()))
say('world saved', FILE, 'errs', J(s.errs))
await s.ctx.close(); await L.closeAll()
