// a289-help-look v1 (chat A289, 5 Dec 26) — the LOOK of D3339: Help's line above the bug-report form, desktop and phone,
// for a member (us) and a master admin (ad). Uses chat A283's walk library (a283-lib.mjs): pass --dist <built folder> and
// --out <folder>. Each lot a fresh profile; checks the line's words and that it sits on its own lines inside the card.
import * as L from '../a283/a283-lib.mjs'
const { lot, profile, win, gotoApp, as, go, shot, check, finish, DESK, PHONE, sleep } = L

const WANT = 'Spotted something wrong, or something that could work better? Only the master admins see your report.'
const read = s => s.page.evaluate(() => {
  const p = document.querySelector('#bugFile .help-lead'); const card = document.getElementById('bugFile')
  if (!p || !card) return null
  const r = p.getBoundingClientRect(), c = card.getBoundingClientRect()
  return { text: p.textContent, inside: r.left >= c.left - 0.5 && r.right <= c.right + 0.5, w: Math.round(r.width), h: Math.round(r.height) }
})

for (const [name, size] of [['desk', DESK], ['phone', PHONE]]) {
  for (const who of ['us', 'ad']) {
    lot(`${name}-${who}`, 'a289-help-look v1')
    const p = await profile({ size }); const s = await win(p)
    await gotoApp(s); await as(s, who); await go(s, 'help'); await sleep(600)
    await s.page.evaluate(() => document.getElementById('bugFile')?.scrollIntoView({ block: 'start' })); await sleep(300)
    const r = await read(s)
    await shot(s, `help-${who}`)
    await shot(s, `help-${who}-card`, '#bugFile')
    check(`D3339-${name}-${who}`, !!r && r.text === WANT && r.inside, r, [`help-${who}`, `help-${who}-card`])
  }
}
await finish()
