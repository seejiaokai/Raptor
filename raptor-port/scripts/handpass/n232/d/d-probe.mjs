// n232 d-probe v1 - read-only look at the controls walker D's later scripts press (Ranger's opened row on 142, the Role
// list, the bell). Changes nothing saved. node scripts/handpass/n232/d/d-probe.mjs
import { sc, say, J, OR, tapRow, hit, vis, sleep, closeAll, shot } from './d-sc.mjs'
say('n232 d-probe v1')
await sc('PROBE', 'world', 'ad', 142, async s => {
  await tapRow(s, 'Ranger', 'p')
  const o = await OR(s, 'ranger on 142')
  const role = await s.page.evaluate(() => { const r = document.querySelector('#accEdRole'); return r ? { tag: r.tagName, val: r.value, opts: [...(r.options || [])].map(o => o.value + ':' + o.textContent.trim() + (o.disabled ? ':off' : '')), html: r.outerHTML.slice(0, 600) } : null })
  say('ROLE', J(role))
  const onoff = await s.page.evaluate(() => { const b = document.querySelector('#accEdOnOff'); return b ? b.outerHTML.slice(0, 300) : null })
  say('ONOFF', onoff)
  const bell = await s.page.evaluate(() => [...document.querySelectorAll('[id*="bell" i], [class*="bell" i], [data-testid*="bell" i]')].slice(0, 12).map(e => e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 40) + ' ' + (e.getBoundingClientRect().width > 1 ? 'shown' : 'hidden')))
  say('BELL', J(bell))
  await shot(s, 'PROBE-ranger-142')
})
await closeAll()
