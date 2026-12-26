// ra-probe v1 — find the grid's scrollers, month buttons, approvals lines, bell
const L = await import('./ra-lib.mjs')
const { sleep, say, shot, press, tabs } = L
L.lot('probe', 'ra-probe v1')
for (const [tag, size, dz] of [['d', L.DESK, 1.25], ['p', L.PHONE, null]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(2000)
  await shot(s, `${tag}-grid`)
  const info = await s.page.evaluate(() => {
    const sc = [...document.querySelectorAll('#page-leavewar *')].filter(e => (e.scrollWidth > e.clientWidth + 20 && /auto|scroll/.test(getComputedStyle(e).overflowX)) || (e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY))).slice(0, 8).map(e => `${e.tagName}.${e.className}|${e.getAttribute('data-testid')}|${e.scrollLeft},${e.scrollTop} ${e.scrollWidth}x${e.scrollHeight} in ${e.clientWidth}x${e.clientHeight}`)
    const months = [...document.querySelectorAll('[data-testid="month-strip"] button')].map(b => b.getAttribute('data-testid') + ':' + b.textContent.trim() + ':' + b.className)
    return { sc, months, docH: document.documentElement.scrollHeight, apprCount: document.querySelector('[data-testid="lw-approvals-count"]')?.textContent, st: null }
  })
  say(tag, JSON.stringify(info))
  await press(s, '[data-testid="lw-tab-approvals"]', `${tag}-appr`, 1000)
  const a = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-line-"]')].map(e => e.getAttribute('data-testid') + ':' + e.textContent.replace(/\s+/g, ' ').slice(0, 80)).slice(0, 12))
  say(tag, 'appr', JSON.stringify(a))
  const b = await s.page.evaluate(() => ({ bell: !!document.getElementById('sbBell') || !!document.getElementById('notifyBell'), role: document.getElementById('roleBadge')?.textContent, rb: document.getElementById('roleBadge')?.getBoundingClientRect().width }))
  say(tag, JSON.stringify(b))
}
await L.finish()
