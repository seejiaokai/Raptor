import * as L from './rc-lib.mjs'
const { A, TT, sleep, press } = L
A.lot('find', 'rc-find v1'); const s = await L.newRun({ ...A.DESK })
await A.signIn(s, 'ad'); await L.toBal(s)
const ids = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bal-name-"]')].map(e => [e.dataset.testid.slice(9), e.textContent.trim().slice(0,12)]))
const out = []
for (const [id, nm] of ids.slice(0, 60)) {
  await s.page.evaluate(id => document.querySelector(`[data-testid="bal-name-${id}"]`)?.scrollIntoView({ block: 'center' }), id); await sleep(100)
  await press(s, TT(`bal-name-${id}`), null, 250)
  const n = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="pw-line-"]')].map(e => e.dataset.testid + ':' + (e.className.includes('tap') ? 'tap' : 'x')))
  if (n.length) out.push([nm, n.slice(0,4)])
  await s.page.keyboard.press('Escape'); await sleep(150)
}
console.log(JSON.stringify(out)); await A.finish()
