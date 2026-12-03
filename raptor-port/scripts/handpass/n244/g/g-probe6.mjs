// g-probe6 v1 - walker G, A38's lead: with `?savefail` (D1666), Saber gives Outlaw View of 149 on Admin -> Users and presses
// Save - the passing note and the band, on the NEW build and then on the OLD build (is the "Saved" note new?).
import * as G from './g-lib.mjs'
const { say, sleep, J } = G
say('g-probe6 v1')
for (const old of [false, true]) {
  const t = await G.open('cards', { old, suffix: '?savefail' }); await G.signIn(t, 'ad')
  await G.users(t)
  await t.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person="casper"]')].find(r => r.getBoundingClientRect().height > 1); r.setAttribute('data-gr', '1') })
  await G.bring(t, '.acc-row[data-gr="1"] .acc-tap', 900)
  await G.pressAt(t, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]', 500)
  await t.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save/.test(b.textContent.trim())); b.setAttribute('data-gsave', '1') })
  await G.pressAt(t, '[data-gsave="1"]', 700)
  const note = await G.noteNow(t)
  const band = await t.page.evaluate(() => !![...document.querySelectorAll('body *')].find(e => e.children.length <= 2 && /^Not saved/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1))
  await G.shot(t, `G14-5-${old ? 'OLD' : 'NEW'}-access-save-note`, { x: 0, y: 0, w: 1536, h: 730 })
  say('ACCESS', old ? 'OLD' : 'NEW', J({ note, band, errs: t.errs }))
  await G.done(t)
}
await G.closeAll()
