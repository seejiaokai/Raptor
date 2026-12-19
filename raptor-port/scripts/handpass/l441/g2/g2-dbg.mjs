// g2-dbg v2: where is the name badge on the phone
import { mk, done, closeAll, signIn, openBurger, vis, sleep, say, J, shot, W } from './g2-lib.mjs'
say('g2-dbg v2')
const s = await mk({ state: W('g2m'), phone: true })
await signIn(s, 'warden'); await openBurger(s); await sleep(500)
say(J(await s.page.evaluate(() => [...document.querySelectorAll('button, a')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.className.toString().slice(0, 30) + '|' + e.textContent.trim().slice(0, 30)))))
await shot(s, 'dbg-phone-menu')
await done(s); await closeAll()
