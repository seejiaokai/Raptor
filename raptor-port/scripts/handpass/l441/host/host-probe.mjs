// host-probe v1 (chat 441, 16 Dec 26) - the host's own short run on the shared driver before the walkers start
// (walk-scripts.md section 1): each seeded sign-in, where it lands, which page names its top bar offers, what the
// squadron picker offers; Saber on Admin -> Users; desktop and phone.
//   SC_ORIGIN=http://localhost:<p> SC_DIST=D:/raptor-work/441/build-4a3c1370c9 SC_OUT=D:/raptor-work/441/walks/host node scripts/handpass/l441/host/host-probe.mjs
import { mk, done, closeAll, signIn, signOut, vis, sleep, say, J, shot, users, offered, openPicker, closeBurger, openBurger } from './host-lib.mjs'
say('host-probe v1 (chat 441)')
const names = async s => s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page], #drawerNav a[data-page]')].filter(a => a.offsetParent).map(a => a.dataset.page))
for (const phone of [false, true]) {
  for (const u of ['ad', 'ad2', 'ad9', 'us', 'us9']) {
    const s = await mk({ phone })
    try {
      await signIn(s, u)
      const page = await s.page.evaluate(() => window.CURPAGE ?? null)
      if (phone) await openBurger(s)
      const pages = await names(s)
      if (phone) await closeBurger(s)
      const how = await openPicker(s)
      const off = how ? await offered(s).catch(e => 'offered failed: ' + e.message) : 'no picker'
      await s.page.keyboard.press('Escape').catch(() => {}); if (phone) await closeBurger(s)
      say(phone ? 'PHONE' : 'DESK', u, 'lands', page, 'pages', J(pages), 'picker', J(off))
      await shot(s, `${phone ? 'p' : 'd'}-${u}-landing`)
      if (u === 'ad') { const ok = await users(s); await sleep(800); say('  users card', ok); await shot(s, `${phone ? 'p' : 'd'}-ad-users`) }
      await signOut(s)
    } catch (e) { say('ERROR', phone, u, e.message.split('\n')[0]); await shot(s, `${phone ? 'p' : 'd'}-${u}-error`).catch(() => {}) }
    await done(s)
  }
}
await closeAll()
say('host-probe done')
