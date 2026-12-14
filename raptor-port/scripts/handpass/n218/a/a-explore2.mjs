// a-explore2 v1 - walker A: prove the request route (a stranger's Request access), Ranger's row and Give access on screen
import * as L from './a-lib.mjs'
const { say } = L
const W = await L.world()
const s = await L.mk({ state: W })
const { page } = s
await page.fill('#luser', 'newface'); await page.fill('#lpass', 'x'); await page.click('#loginForm button[type=submit]')
await page.waitForTimeout(2500)
say('after stranger sign-in:', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300))
say('sqn opts', JSON.stringify(await page.evaluate(() => [...(document.querySelector('#accSqn')?.options || [])].map(o => o.value + ':' + o.textContent))))
await L.shot(s, 'x-explore2-request')
await L.closeAll()
