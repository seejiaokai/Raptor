import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'leavewar'); await sleep(2500)
const L = async (n) => say(n, (await W.btns(s)).filter(t => !/^\[(person|month|manning|fly|groupfold)/.test(t) && !/^(Make public|Traffic|\+ In-time|✕|C$)/.test(t)).slice(30).join(' | ').slice(0, 1500))
await pressText1()
async function pressText1() {
  await W.pressText(s, 'JAN - DEC', 800)
  await K.shot(s, 'x3-view'); await L('view menu')
  await page.keyboard.press('Escape'); await sleep(400)
  await pressAt(s, '[data-testid="settings-open"]', 900)
  await W.pressText(s, '^Calendar', 900)
  await K.shot(s, 'x3-calendar'); await L('calendar')
  say('vals', JSON.stringify(await W.vals(s)))
}
await K.done(s); await K.closeAll()
