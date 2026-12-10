import { K, say, sleep, pressAt, vis, state, topbar, openList, newInput, pressText } from './wd-lib.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await openList(s)
await newInput(s, 'W24 oil input')
await page.selectOption('#inpEditPerson', { label: 'Hunter' })
await page.selectOption('#inpEditType', { label: 'Training' })
await sleep(400)
for (let i = 0; i < 5; i++) {
  await page.evaluate(() => { const bs = [...document.querySelectorAll('.inpedwin button')].filter(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === '›'); bs.forEach(b => b.removeAttribute('data-wdm')); bs[bs.length - 1].setAttribute('data-wdm', '1') })
  await pressAt(s, '[data-wdm="1"]', 300)
}
await pressText(s, '^14$', 400)
await pressAt(s, '#inpEditSave', 1500)
say('after save', JSON.stringify(await state(s)))
await K.shot(s, 'w24b-1-saved')
await K.go(s, 'leavewar'); await sleep(3000)
await K.shot(s, 'w24b-2-lw')
say('lw btns', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.top < 200 }).map(b => (b.id ? '#' + b.id : '') + '|' + (b.title || '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)))))
await sleep(2500)
const el = await page.evaluate(() => {
  const hs = [...document.querySelectorAll('*')].filter(e => /^MON14$/.test(e.textContent.replace(/\s+/g, '')) && e.getBoundingClientRect().width > 5 && e.getBoundingClientRect().width < 40 && e.getBoundingClientRect().left > 200 && e.getBoundingClientRect().right < 1530 && e.getBoundingClientRect().top < 300)
  hs.sort((p, q) => p.getBoundingClientRect().width * p.getBoundingClientRect().height - q.getBoundingClientRect().width * q.getBoundingClientRect().height)
  const h = hs[0]; if (!h) return 'nohdr'
  const hr = h.getBoundingClientRect(); const cx = hr.left + hr.width / 2
  const ev = [...document.querySelectorAll('.evadd')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().left > 200 && e.getBoundingClientRect().right < 1530 && Math.abs(e.getBoundingClientRect().top - 502) < 20)
  ev.sort((p, q) => Math.abs(p.getBoundingClientRect().left + p.getBoundingClientRect().width / 2 - cx) - Math.abs(q.getBoundingClientRect().left + q.getBoundingClientRect().width / 2 - cx))
  const e = ev[0]; if (!e) return 'noev'
  e.setAttribute('data-wdev', '1'); return 'ok hx=' + Math.round(cx) + ' ex=' + Math.round(e.getBoundingClientRect().left)
})
say('event cell', el)
await pressAt(s, '[data-wdev="1"]', 1200)
await K.shot(s, 'w24b-3-eventsheet')
say('sheet title', await page.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /^\d+ Dec 26$/.test(e.textContent.trim()) && e.getBoundingClientRect().top > 600).map(e => e.textContent).join(',')))
await pressText(s, '^PH$', 500)
await pressText(s, '^This day$', 500)
await pressText(s, '^Save$', 2000)
await K.shot(s, 'w24b-4-after-ph-save')
say('after', JSON.stringify(await state(s)))
say('oil list?', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[class*=oilday], [class*=oil], .floatwin, .modal')].filter(e => e.getBoundingClientRect().width > 50).map(e => String(e.className).slice(0, 40) + ' | ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 300)).slice(0, 5))))
await page.evaluate(() => { const e = [...document.querySelectorAll('.oildaywin *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && /^W24 oil input$/.test(e.textContent.trim()))[0]; if (e) e.setAttribute('data-wdcard', '1') })
await pressAt(s, '[data-wdcard="1"]', 1500)
await K.shot(s, 'w24b-5-card-pressed')
say('after card', JSON.stringify(await state(s)), 'list still open', await page.evaluate(() => !!document.querySelector('.oildaywin') && document.querySelector('.oildaywin').getBoundingClientRect().width > 1), 'input win', await page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().width > 1).map(e => String(e.className).slice(0, 30) + '|' + e.textContent.replace(/\s+/g, ' ').slice(0, 60))))
if (process.env.WD_SAVE) {
  await pressAt(s, '.inpedwin .abtn.ghost, #inpEditCancel', 600).catch(() => {})
  await pressText(s, '^Cancel$', 600)
  await sleep(500)
  say('oil list open before Later?', await page.evaluate(() => !!document.querySelector('.oildaywin') && document.querySelector('.oildaywin').getBoundingClientRect().width > 1))
  await pressText(s, '^Later$', 1200)
  say('after Later', JSON.stringify(await state(s)), 'world keys', await K.saveWorld(s, 'wd-w24'))
}
say('sheet', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button, input, select')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.top > 120 && !/^Jump|^[A-Z]{3}$/.test(b.textContent.trim()) }).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.value || '').replace(/\s+/g, ' ').trim().slice(0, 25)).filter(t => !/^BUTTON#\|\+?$/.test(t)).slice(0, 40))))
await K.done(s); await K.closeAll()
