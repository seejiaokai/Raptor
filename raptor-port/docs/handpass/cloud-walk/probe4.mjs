// how a member files an input that names Saber, so that Saber's bell has a line
import * as L from './lib.mjs'
await Promise.all([L.run('probe4', async () => {
  const w = await L.start({ who: 'member', page: 'viewsched' }), p = w.page
  await L.nav(w, 'inputs'); await L.press(w, L.vis(p, '#inListBtn')); await p.waitForTimeout(400); await L.press(w, L.vis(p, '#inNew')); await p.waitForTimeout(500); await L.pic(w, 'form')
  L.say(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#inpEditPop select,#inpEditPop input,#inpEditPop button,#inpEditPop textarea')].filter(e => e.getBoundingClientRect().width).map(e => (e.id || e.dataset.testid || e.className) + '=' + (e.tagName === 'SELECT' ? [...e.options].map(o => o.text).join('|').slice(0, 260) : e.innerText || e.placeholder || '')))).slice(0, 3500))
  await L.vis(p, '#inpEditType').selectOption({ label: 'Meeting' }).catch(e => L.say('no Meeting')); await p.waitForTimeout(400); await L.pic(w, 'typed')
  L.say(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#inpEditPop select,#inpEditPop input,#inpEditPop button')].filter(e => e.getBoundingClientRect().width && !/dcal/.test(e.className)).map(e => (e.id || e.dataset.testid || e.className) + '=' + (e.tagName === 'SELECT' ? '' : e.innerText || e.placeholder || '')))))
})])
