/* walker A — probe: Astra 22 on P lost the page (window.DAYS undefined) after the keys were tried on the read-only list.
   Which key leaves the page in WebKit, and where to? Each key tried alone in a fresh world, the address read after. */
import { world, signIn, go, log, pic, press, airWin, st, wait } from './tf-walk-A-lib.mjs'
log('tf-walk-A-probe2 v1')
const size = process.argv[2] || 'P'
for (const step of ['click-line', 'type', 'Backspace', 'Control+A', 'Delete', 'paste', 'Tab']) {
  const { b, p } = await world(size, st('s2'))
  await signIn(p, 'us', 'us'); await go(p, 'viewsched')
  await p.evaluate(() => { const d = document.querySelector('#vWeek .day[data-day="0"]'); d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) })
  await p.locator('#vWeek .day[data-day="0"] select[data-vwork]').selectOption('working'); await wait(p, 700)
  await press(p, p.locator('#vWeek .day[data-day="0"] [data-air="0|0"]').first(), null)
  const w0 = await airWin(p)
  const url0 = p.url()
  if (step === 'click-line') await p.locator('#airBody .airview > div').first().click()
  else if (step === 'type') await p.keyboard.type('XYZ')
  else if (step === 'paste') await p.evaluate(() => { const dt = new DataTransfer(); dt.setData('text/plain', 'PASTED'); (document.activeElement || document.body).dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })) })
  else await p.keyboard.press(step)
  await wait(p, 800)
  const alive = await p.evaluate(() => !!window.DAYS).catch(() => 'eval failed')
  const w1 = alive === true ? await airWin(p) : null
  log(step, 'url before', url0, 'after', p.url(), 'app alive', alive, 'window before', w0.open, 'after', JSON.stringify(w1))
  if (alive !== true) await pic(p, `probe2-${size}-${step}`)
  await b.close()
}
