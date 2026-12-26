// g3-explore12 v2 - the + Input window as a member and as an admin
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit } from './g3-lib.mjs'
say('g3-explore12 v2')
const s = await mk({})
for (const u of ['us', 'ad2']) {
  await signIn(s, u); await go(s, 'inputs'); await sleep(1000)
  await hit(s, '#inListBtn', 700); await hit(s, '#inNew', 1000)
  await shot(s, 'x12-new-' + u)
  say(u, 'WINDOW', await s.page.evaluate(() => { const w = [...document.querySelectorAll('[role=dialog],.bidsheet,.modal,.inwin,#inWin,[id^=inw]')].filter(e => e.getBoundingClientRect().width > 1); return w.map(e => (e.id || e.className.slice(0, 30)) + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 500)).join(' || ') }))
  say(u, 'CTL', await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog] *, .bidsheet *, .inwin *')].filter(e => ['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(e.tagName) && e.getBoundingClientRect().width > 1).map(e => e.tagName[0] + '#' + (e.id || e.dataset.testid || '') + '|' + (e.textContent || e.value || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 22)).slice(0, 70).join(' ; ')))
  await s.page.keyboard.press('Escape'); await sleep(500)
  await signOut(s).catch(async () => { await s.page.keyboard.press('Escape'); await sleep(500); await signOut(s) })
}
await done(s); await closeAll()
