/* walker B: the wave controls — + Wave, the wave's title, ✕ Wave, the grip — proved on screen before group 2 uses them */
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, pic, world } = T
const SIZE = process.env.SIZE || 'D'
log('tf-walk-B-probe2 v1', SIZE)
const { b, p } = await L.world(SIZE)
p._scen = 'probe2'
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
log('week text boxes day0', (await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="0"] [contenteditable], #eWeek section.day[data-day="0"] input')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.getAttribute('data-txt') || e.getAttribute('data-bfld') || e.className) + '=' + (e.value || e.textContent).trim().slice(0, 20)))).slice(0, 40))
log('board up', await L.openBoard(p, 0))
await pic(p, 'probe2', 'board')
const wv = p.locator('#schedBoard [data-wvadd="0"]').filter({ visible: true }).first()
log('+ Wave count', await wv.count())
await wv.scrollIntoViewIfNeeded(); await wv.click(); await L.wait(p, 500)
log('menu', await p.evaluate(() => [...document.querySelectorAll('.wavemenu button')].filter(e => e.getBoundingClientRect().width > 0).map(e => [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(',') + ' ' + e.textContent.trim().slice(0, 30))))
await pic(p, 'probe2', 'wave-menu')
await p.locator('.wavemenu [data-wmkind=""]').filter({ visible: true }).first().click(); await L.wait(p, 800)
log('after add', await world(p, 0), await L.note(p))
log('wave heads', await p.evaluate(() => [...document.querySelectorAll('#schedBoard .sb-go-h')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.innerText.replace(/\s+/g, ' ').trim().slice(0, 80))))
log('wsel', await p.evaluate(() => [...document.querySelectorAll('#schedBoard [data-wsel]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-wsel') + '=' + e.value)))
log('move blocks', await p.evaluate(() => [...document.querySelectorAll('#schedBoard [data-move^="mv:w."]')].filter(e => e.getBoundingClientRect().width > 0).map(e => { const r = e.getBoundingClientRect(); return e.getAttribute('data-move') + ' ' + [r.x, r.y, r.width, r.height].map(Math.round).join(',') })))
await pic(p, 'probe2', 'after-add')
log('errors', p.errs)
await b.close()
