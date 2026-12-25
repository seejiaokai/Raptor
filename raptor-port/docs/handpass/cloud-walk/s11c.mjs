// step 11's FAIL looked into: what the board does after the slide. Run on the new build and on the one before (WALK_URL)
import * as L from './lib.mjs'
const J = JSON.stringify
const st = p => p.evaluate(() => ({ heading: document.querySelector('#schedBoard .sbday.on').innerText, bodyDay: document.querySelector('#sbBoard [data-itline]')?.dataset.itline[0] ?? 'none', caret: document.activeElement.dataset.itline || document.activeElement.dataset.bfld || '', line1: document.querySelector('#sbBoard [data-itline]')?.innerText, mon: window.DAYS[0].waves[0].intimes.join(' / ') + ' TO ' + window.DAYS[0].waves[0].formations[0].to, thu: window.DAYS[3].waves[0].intimes.join(' / ') + ' TO ' + window.DAYS[3].waves[0].formations[0].to }))
const mid = async (p, s) => { const b = await p.locator(s).filter({ visible: true }).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
const held = async (typed) => {
  const w = await L.start({ size: 'desktop' }), p = w.page; await L.press(w, L.vis(p, '#eWeek [data-sbday="0"]')); await p.waitForTimeout(700)
  if (typed) await L.put(w, '#sbBoard [data-itline="0|0|0"]', 'VL IN TIME 0900'); else await L.press(w, L.vis(p, '#sbBoard [data-itline="0|0|0"]'))
  return w
}
const slide = async w => { const p = w.page, [x, y] = await mid(p, '#sbDays [data-sbtab="0"]'), [x2] = await mid(p, '#sbDays [data-sbtab="3"]'); await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(x + (x2 - x) * i / 12, y); await p.waitForTimeout(25) } await p.mouse.up(); await p.waitForTimeout(600) }
await Promise.all([
  L.run('s11c-press', async () => { const w = await held(true); await L.press(w, L.vis(w.page, '#sbDays [data-sbtab="3"]')); await w.page.waitForTimeout(600); const s = await st(w.page); L.check(s.bodyDay === '3', 'a plain press on Thu 16: its body drawn', s) }),
  L.run('s11c-untyped', async () => { const w = await held(false); await slide(w); await w.page.waitForTimeout(3000); const s = await st(w.page); await L.pic(w, 'after'); L.check(s.bodyDay === '3', 'slide, nothing typed, 3 s later: Thursday\'s body', s) }),
  L.run('s11c-click-bare', async () => { const w = await held(true), p = w.page; await slide(w); L.say('after the slide ' + J(await st(p))); await p.locator('#sbBoard .sec, #sbBoard').first(); const [x, y] = await mid(p, '#schedBoard .sb-title, #schedBoard [class*=title]'); await p.mouse.click(x, y); await p.waitForTimeout(600); const s = await st(p); await L.pic(w, 'after'); L.check(s.bodyDay === '3', 'then a press on the bare bar: Thursday\'s body', s) }),
  L.run('s11c-next-box', async () => {   // the ordinary next act: change the take-off under the heading Thursday
    const w = await held(true), p = w.page; await slide(w); const a = await st(p); await L.pic(w, 'slid'); const box = p.locator('#sbBoard [data-bfld$=".to"]').first(); await box.click(); await p.waitForTimeout(300); L.say('caret now ' + J(await st(p))); await p.keyboard.press('Control+A'); await p.keyboard.type('1330'); await L.pic(w, 'typed-under-thursday'); await p.keyboard.press('Enter'); await p.waitForTimeout(700); const b = await st(p); await L.pic(w, 'after')
    L.say('slid ' + J(a)); L.check(b.mon.endsWith('TO 12:40') || b.mon.endsWith('TO 1240'), 'a take-off typed under the heading Thursday does not go to Monday', b) }),
  L.run('s11c-next-button', async () => {   // + In-time pressed under the heading Thursday
    const w = await held(true), p = w.page; await slide(w); await L.press(w, L.vis(p, '#sbBoard [data-itadd], #sbBoard button:has-text("+ In-time")')); await p.waitForTimeout(700); const b = await st(p); await L.pic(w, 'after'); L.check(b.mon.split(' / ').length === 2, '+ In-time pressed under the heading Thursday adds nothing to Monday', b) }),
])
