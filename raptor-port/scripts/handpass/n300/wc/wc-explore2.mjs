import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
say('wc-explore2 v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await pressAt(s, '#notifyBell', 800)
await K.shot(s, 'x2-hunter-bell')
const panel = await page.evaluate(() => {
  const vs = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.top > 40 && r.top < 700 && /bell|notif|nt-|ntf/i.test(e.id + ' ' + e.className) })
  return vs.map(e => e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 40) + ' :: ' + e.textContent.replace(/\s+/g, ' ').slice(0, 100)).slice(0, 25)
})
say(JSON.stringify(panel, null, 1))
await K.signOut(s)
await K.signIn(s, 'ad9')
say('kestrel', await page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.trim(), page: window.CURPAGE, nav: [...document.querySelectorAll('#topnav a')].map(a => a.dataset.page) })))
await K.go(s, 'inputs'); await sleep(700)
await K.shot(s, 'x2-kestrel-inputs')
say('btns', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25)).slice(0, 40))))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
