// b-explore v1 - walker B's first look: the world made by presses, then Hunter's screens on a desktop and a phone
// (what Admin shows him, the form's boxes), before any scenario is written. Run from raptor-port/.
import { world, mk, open, signIn, plantMove, unitIdOf, adminCat, cats, press, formNow, noteNow, navTabs, badge, barSq, curPage, pic, FACT, say, closeAll, sleep, vis } from './b-lib.mjs'
say('b-explore v1')
const W = await world()
for (const dev of ['d', 'p']) {
  const s = await mk(dev, { storageState: W })
  try {
    await open(s)
    const u150 = await unitIdOf(s, 150); FACT('u150', u150)
    await signIn(s, 'ad2')
    FACT(dev + '.hunter', { bar: await barSq(s), badge: await badge(s), tabs: await navTabs(s), page: await curPage(s) })
    await adminCat(s, 'Users')
    FACT(dev + '.cats', await cats(s))
    await pic(s, `x-${dev}-users`)
    await press(s, '#accAddOpen', `x-${dev}-open`)
    FACT(dev + '.form', await formNow(s))
    await pic(s, `x-${dev}-form`)
    /* back to the card list on the phone */
    FACT(dev + '.back', { back: await vis(s, '.adm-back').count(), quals: await s.page.locator('#qAddToggle').count() })
    FACT(dev + '.errs', s.errs)
  } catch (e) { say('ERR', String(e).slice(0, 300)); await pic(s, `x-${dev}-error`) } finally { await s.ctx.close() }
}
await closeAll()
