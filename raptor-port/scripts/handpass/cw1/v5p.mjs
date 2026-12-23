import * as I from './lib.mjs'
await I.run('v5p', ['desk'], async (w, k) => {
  for (const pg of ['viewsched', 'editsched']) {
    await I.go(w, pg); await w.page.evaluate(() => window.scrollTo(0, 0))
    if (pg === 'viewsched') await I.press(w, w.page.getByText('Jul 06', { exact: true }).locator('visible=true').first(), { noscroll: true })
    await I.sleep(900); const p = w.page.locator(`${pg === 'viewsched' ? '#vWeek' : '#eWeek'} .day.peek[data-peek-day="0"]`).first(); await I.centre(w, p)
    I.rec(`V5 ${I.TAG}peek of Monday 13 Jul on ${pg}`, await p.evaluate(e => ({ words: e.textContent.replace(/\s+/g, ' ').slice(0, 60), boxes: e.querySelectorAll('.intimes').length, saysInTime: /IN TIME/.test(e.textContent) })))
    await p.evaluate(e => e.scrollIntoView({ block: 'start', inline: 'center' })); await I.sleep(300); await I.shot(w, `v5-desk-peek-${pg}`)
  }
})
