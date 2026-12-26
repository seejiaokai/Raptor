// fa-wa5 v1: WA5 — Logic search and each filter; the menu left open once; pick; back.
const L = await import('./fa-lib2.mjs'); const { A, say, sleep, check, row } = L
const ls = s => s.page.evaluate(() => {
  const g = id => document.getElementById(id)
  const menu = g('lgFilters'); const menuOpen = !!menu && menu.getBoundingClientRect().height > 1
  const items = menu ? [...menu.querySelectorAll('button')].map(b => ({ t: b.textContent.replace(/\s+/g, ' ').trim(), on: b.getAttribute('aria-pressed') ?? b.getAttribute('aria-checked') ?? b.getAttribute('aria-selected') ?? (b.className || '').slice(0, 40) })) : []
  const chk = g('lgChecks')
  return { bar: ((g('sqnMenuBtn')?.textContent || '').match(/\d+/) || [null])[0], search: g('lgSearch')?.value ?? null, btn: g('lgFilterBtn')?.textContent.replace(/\s+/g, ' ').trim(), btnOn: g('lgFilterBtn')?.className.slice(0, 60), menuOpen, items,
    checksKids: chk ? chk.querySelectorAll('[data-check], .lg-row, li, details, .lgrow, .lg-check').length : null, checksLen: chk ? chk.textContent.length : null, checksH: chk ? Math.round(chk.getBoundingClientRect().height) : null, empty: (document.querySelector('#page-logic')?.textContent || '').includes('No checks') }
})
const openMenu = async s => { if (!(await ls(s)).menuOpen) await A.press(s, '#lgFilterBtn', null, 400) }
const pickItem = async (s, re, name) => { await openMenu(s); await L.pressText(s, re, name, 500) }
for (const tag of ['d', 'p']) {
  const s = await L.start(tag, 'wa5', 'fa-wa5 v1')
  /* 149's whole list first, as the yardstick */
  await L.pickVia(s, 149); await A.go(s, 'logic'); await sleep(600)
  const whole149 = await ls(s); await A.shot(s, `${tag}-wa5-149-whole-yardstick`)
  say(tag, 'whole 149', JSON.stringify(whole149).slice(0, 400))
  await L.pickVia(s, 142); await sleep(400)
  const cases = [['Warnings', /^Warnings/], ['Advisories', /^Advisories/], ['Notes', /^Notes/], ['Fired this week', /^Fired this week/]]
  for (let i = 0; i < cases.length; i++) {
    const [nm, re] = cases[i]
    await A.go(s, 'logic'); await sleep(400)
    await L.A.typeIn(s, '#lgSearch', 'rest'); await sleep(300)
    await pickItem(s, re, `${tag}-wa5-${nm}-chosen`)
    if (i === 1) { await openMenu(s) } /* the menu left open once */
    const b = await ls(s); await A.shot(s, `${tag}-wa5-142-${nm}`)
    say(tag, `142 ${nm}`, JSON.stringify(b).slice(0, 500))
    await L.pickVia(s, 149, `${tag}-wa5-${nm}-pick149`); await sleep(400)
    const a = await ls(s); await A.shot(s, `${tag}-wa5-149-after-${nm}`)
    await openMenu(s); const a2 = await ls(s); await A.shot(s, `${tag}-wa5-149-after-${nm}-menu`)
    const allOn = a2.items.find(x => /^All/.test(x.t))
    check(`${tag} WA5 ${nm}${i === 1 ? ' (menu open at the pick)' : ''}: search empty, filter All, menu shut, 149 whole`, a.bar === '149' && a.search === '' && a.btn === 'Filter' && !a.menuOpen && a.checksLen === whole149.checksLen, { before: { search: b.search, btn: b.btn, menuOpen: b.menuOpen }, after: { search: a.search, btn: a.btn, menuOpen: a.menuOpen, len: a.checksLen, yard: whole149.checksLen }, allItem: allOn, items: a2.items })
    await s.page.keyboard.press('Escape'); await sleep(300)
    await L.pickVia(s, 142); await sleep(400)
  }
}
await A.finish()
