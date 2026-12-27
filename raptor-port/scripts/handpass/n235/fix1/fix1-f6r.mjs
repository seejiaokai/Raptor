// fix1-f6r v1 (U6 fix round 1, 3 Dec 26) - walker D's F6 (PU-D 7, J17) as a reproducer of its own: Hunter, jump142, his PC
// (d-lib's launch: Chromium started at 1.25, 1536x730); mid-list (y 1500), "+ Add a person" pressed at its own middle; the
// page's place, the top row, the form and the keys read at rest; three times. Run from raptor-port with D_DIST / D_BUNDLE
// naming the build, D_OUT the pictures' folder, D_LOG the log.
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, settle, assertWhole, pressAt } from '../d/d-lib.mjs'
say('fix1-f6r v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
for (let i = 1; i <= 3; i++) {
  await toTop(s); await toY(s, 1500)
  const y0 = await P.evaluate(() => Math.round(scrollY))
  await pressAt(s, '#accAddOpen', 0)
  await P.waitForSelector('#accAddBlock'); await settle(s)
  const r = await P.evaluate(() => ({
    y: Math.round(scrollY),
    row: Math.round(document.getElementById('accTop').getBoundingClientRect().bottom * 10) / 10,
    form: Math.round(document.getElementById('accAddBlock').getBoundingClientRect().top * 10) / 10,
    usersHead: Math.round((document.querySelector('#page-admin .adm-pane-head')?.getBoundingClientRect().top ?? -1) * 10) / 10,
    keys: document.activeElement?.id || document.activeElement?.tagName,
  }))
  say('REPRO', i, J({ y0, ...r }))
  await shot(s, `F6-r-${i}`)
  await pressAt(s, '#accAddCancel', 0); await settle(s)
}
say('errs', s.errs)
await done(s); await closeAll()
