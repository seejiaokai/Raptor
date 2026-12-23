/* [INTIME-ONE-RULE], the drawing (chat 557, 23 Dec 26): the two red notes and the formation in bold with its time
   (D4456, D4457, D4460), drawn on the real app. The world is the app's own, driven through its own controls; the ONE
   transform is `draw`: the bold of a line, and the words of the red note already under the lines. Run from raptor-port/, the build made:
     HP_SHOTS=<folder> WALK_PORT=auto node --import ./scripts/pc-browser.mjs docs/mock/2026-12-23-intime-one-rule/<script>.mjs */
import * as I from '../../../scripts/handpass/ith-lib.mjs'
import { launchWalk, walkPreview, walkAddress } from '../../../scripts/handpass/walk-late.mjs'
import { chromium, webkit } from '@playwright/test'
export { I }
export async function world(phone = false) {
  const browser = await launchWalk(walkPreview(), phone ? webkit : chromium, { headless: true })
  const ctx = await browser.newContext(phone ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage(), errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => { errors.push('PAGEERROR ' + e.message); console.log('PAGEERROR', e.message) })
  await page.goto(walkAddress(browser) + '/'); await I.calm(page); await I.LIB.login(page, 'a')
  return { browser, ctx, page, errors, phone }
}
export async function setLines(w, surf, di, gi, want) {
  await I.show(w, surf, di)
  const st = async () => (await I.state(w, surf, di, gi)).stored
  while ((await st()).length > Math.max(1, want.length)) await I.dropLine(w, surf, di, gi, (await st()).length - 1)
  for (let i = 0; i < want.length; i++) {
    if (i >= (await st()).length) await I.addLine(w, surf, di, gi)
    if ((await st())[i] !== want[i]) await I.typeLine(w, surf, di, gi, i, want[i], 'Enter')
  }
  I.check('stored as asked', await st(), want)
}
