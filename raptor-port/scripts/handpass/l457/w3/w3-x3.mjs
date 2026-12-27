// w3-x3 v1: Saber on 149 Leave War: open Kestrel's cell for a future day, find Post out
import { mk, done, closeAll, signIn, go, pick, vis, sleep, say, J, shot, hit } from './w3-lib.mjs'
say('w3-x3 v1')
const s = await mk({})
await signIn(s, 'ad')
await pick(s, '149')
await go(s, 'leavewar'); await sleep(1500)
const c = s.page.locator('[data-testid="cell-kes9-2026-12-21"]')
await c.scrollIntoViewIfNeeded()
await c.click(); await sleep(900)
await shot(s, 'x3-cell')
const btns = async () => s.page.evaluate(() => [...document.querySelectorAll('button, [role=dialog] *[data-testid]')].filter(b => b.getBoundingClientRect().width > 1 && b.closest('[role=dialog], .modal, .sheet, [class*=sheet], [class*=win]')).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 25)).slice(0, 60))
say(J(await btns()))
await done(s); await closeAll()
