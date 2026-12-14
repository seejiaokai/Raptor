// sc-susp v1 (chat A278's helper, 5 Dec 26) - the host's reproduction of walker P's lead: on the phone (WebKit), Saber's
// sign-in sometimes lands on "Your access is suspended". Each try: a fresh context on the saved world, the stored keys
// counted before the sign-in, the sign-in pressed (TAP or CLICK), the screen read; a suspended try dumps the account
// and person keys the page holds. SC_ORIGIN=… SC_DIST=… [SUSP_N=6] [SUSP_CLOCK=1] node scripts/handpass/n278/sc-susp.mjs
import { mk, done, closeAll, sleep, say, J, W, shot, vis } from './sc-lib.mjs'
say('sc-susp v1')
const N = Number(process.env.SUSP_N || 6)
const day = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' }))
const iso = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
const res = { tap: [], click: [] }
for (const how of ['tap', 'click']) for (let i = 0; i < N; i++) {
  const s = await mk({ phone: true, state: W('lines'), clock: process.env.SUSP_CLOCK ? new Date(`${iso}T23:59:20+08:00`) : null })
  try {
    const keys0 = await s.page.evaluate(() => localStorage.length)
    await s.page.fill('#luser', 'ad'); await s.page.fill('#lpass', 'a')
    const b = vis(s, '#loginForm button[type=submit]').first()
    if (how === 'tap') await b.tap(); else await b.click()
    await sleep(2500)
    const txt = await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 160))
    const susp = /suspended/i.test(txt)
    let dump = null
    if (susp) {
      dump = await s.page.evaluate(() => { const k = Object.keys(localStorage); return { n: k.length, acct: k.filter(x => /acc|user|sess|people|person/i.test(x)).slice(0, 20) } })
      await shot(s, `susp-${how}-${i}`)
    }
    res[how].push(susp ? 1 : 0)
    say(`  ${how} ${i}: keys before ${keys0}; ${susp ? 'SUSPENDED' : 'ok'} — ${txt.slice(0, 90)}`, dump ? J(dump) : '')
  } finally { await done(s) }
}
say('RESULT', J({ tap: res.tap.join(''), click: res.click.join('') }))
await closeAll()
