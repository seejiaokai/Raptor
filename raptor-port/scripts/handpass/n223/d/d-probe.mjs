// d-probe v1 - read Admin -> Users on 149's page as Kestrel: the foot, the folds, the Filter's markup, a short row's markup
import * as L from './d-lib.mjs'
import { resolve } from 'node:path'
const { say, J } = L
say('d-probe v1')
const s = await L.mk({ state: resolve(L.TMP, 'state-world.json') })
const { page } = s
await L.signIn(s, 'kestrel')
say('badge', await L.badge(s), 'bar', await L.barSq(s))
await L.adminCat(s, 'Users')
say('users', J(await L.usersNow(s)))
const filt = await page.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => /Filter/.test(b.textContent)).map(b => b.outerHTML.slice(0, 300)))
say('filter btn', J(filt))
const foot = await page.evaluate(() => document.querySelector('[data-testid="acc-folds"]')?.outerHTML.slice(0, 1500))
say('folds html', foot)
const arch = await page.evaluate(() => document.querySelector('#accArchived')?.outerHTML.slice(0, 600))
say('archived html', arch)
await page.locator('[data-testid="acc-folds"] [data-fold]').first().click(); await page.waitForTimeout(500)
const list = await page.evaluate(() => document.querySelector('[data-testid="acc-folds"] .acc-list')?.outerHTML.slice(0, 2500))
say('opened list html', list)
await s.ctx.close(); await L.closeAll()
