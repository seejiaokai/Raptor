const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk } = L
A.lot('explore', 'fb-explore v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  await L.pickVia(s, 149)
  if (s.phone) await A.press(s, '#burger', null, 600)
  else await A.press(s, '#roleBadge', null, 600)
  const items = await s.page.evaluate(() => [...document.querySelectorAll('button, a, [role=menuitem]')].filter(e => e.getBoundingClientRect().width > 1 && /member|admin view|view/i.test(e.textContent)).map(e => (e.id || e.dataset.testid || e.className) + ':' + e.textContent.trim().slice(0, 40)))
  say(tag, JSON.stringify(items))
  await A.shot(s, `${tag}-menu`)
}
await A.finish()
