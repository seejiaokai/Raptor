/* [AL-LOOK] walker A — how a request is filed on the Inputs page (opened, read, then closed without saving) */
import * as L from './alw-lib.mjs'
L.log('alw-a-explore3 v1')
const { b, p } = await L.world('D')
await L.signIn(p, process.env.U || 'ad', process.env.PW || 'a')
await L.go(p, 'inputs')
/* press day 13's empty space (below its bars) */
const cell = await p.evaluate(() => {
  const all = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === '13' && e.getBoundingClientRect().width > 0)
  const r = all[0] && all[0].getBoundingClientRect(); return r ? { x: r.x, y: r.y } : null
})
L.log('day 13 at', cell)
await p.mouse.click(cell.x + 100, cell.y + 115); await L.wait(p, 900)
await L.pic(p, 'explore-inp-click')
const dlg = await p.evaluate(() => [...document.querySelectorAll('button, select, input, textarea, label')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.y > 60 }).map(e => e.tagName + ':' + (e.textContent || e.value || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 40) + ' [' + [...e.attributes].filter(a => a.name.startsWith('data-') || a.name === 'id' || a.name === 'name' || a.name === 'type' || a.name === 'aria-label').map(a => a.name + '=' + a.value).join(',') + ']').slice(0, 150))
L.log('controls', dlg.join(' || '))
L.log('role', await p.evaluate(() => document.getElementById('roleBadge') && document.getElementById('roleBadge').textContent))
await p.click('#icPopAdd'); await L.wait(p, 900)
await L.pic(p, 'explore-inp-form')
const f = await p.evaluate(() => [...document.querySelectorAll('button, select, input, textarea')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.y > 60 }).map(e => e.tagName + ':' + (e.tagName === 'SELECT' ? [...e.options].map(o => o.value).join('/').slice(0, 120) : (e.textContent || e.value || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 40)) + ' [' + [...e.attributes].filter(a => a.name.startsWith('data-') || a.name === 'id' || a.name === 'name' || a.name === 'type' || a.name === 'aria-label').map(a => a.name + '=' + a.value).join(',') + ']').slice(20, 200))
L.log('form', f.join(' || '))
L.log('errors', p.errs)
await b.close()
