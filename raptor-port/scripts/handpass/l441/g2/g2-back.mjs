// g2-back v1 (chat 441 G2): F2's Back step - a View holder on 142's Edit Schedule picks 149, then presses the browser's Back
import { mk, done, closeAll, signIn, go, pick, sleep, say, J, shot, W, curPage, badge } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff } from './g2-common.mjs'
say('g2-back v1')
const PHONE = process.env.PHONE === '1'; const T = PHONE ? 'p' : 'd'
for (const who of ['vandal']) {
  const s = await mk({ state: W('g2m'), phone: PHONE })
  try {
    await signIn(s, who); await go(s, 'editsched'); await sleep(800)
    const before = await fp(s)
    await pick(s, 149); await sleep(800)
    say(who, T, 'on 149:', await curPage(s), await badge(s), J(await pagesOf(s)))
    for (let i = 0; i < 3; i++) { await s.page.goBack().catch(() => {}); await sleep(700); say(who, T, 'Back', i + 1, '->', await curPage(s), await badge(s), J(await pagesOf(s)), 'url', s.page.url()) }
    await shot(s, `g2-back-${T}-${who}`)
    say(who, T, 'saved keys changed', J(fpDiff(before, await fp(s))), 'errs', J(s.errs))
  } catch (e) { say('ERROR', e.message.slice(0, 200)) }
  await done(s)
}
await closeAll()
