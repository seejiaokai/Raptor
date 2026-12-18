/* walker A — the base world, made by the app's own controls (admin, desktop Chromium), then saved for every scenario:
   Mon  WAVE 1 [ALPHA 1, ALPHA 2], WAVE 2 [BRAVO 1] — published Original, nothing waiting.
   Tue  WAVE 1 [TUE 1], WAVE 2 [] — published Original, nothing waiting.
   Wed  ORIG ONE / ORIG TWO → Original; AL1 ONE → AL1; AL2 ONE → AL2; then waiting: WAVE 1 DRAFT ONE, WAVE 2 DRAFT TWO.
   Thu  WAVE 1 [THU 1], WAVE 2 [] — never published.  */
import { world, signIn, go, log, pic, dayState, allErrs } from './tf-walk-A-lib.mjs'
import { setTraffic, pub, trOf } from './tf-walk-A-fix.mjs'
log('tf-walk-A-base v1')
const STATE = process.env.TFA_STATE || 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/tfa/base.json'
const { b, ctx, p } = await world('D')
await signIn(p, 'ad', 'a')
await go(p, 'editsched')
await setTraffic(p, 0, 0, ['ALPHA 1', 'ALPHA 2']); await setTraffic(p, 0, 1, ['BRAVO 1'])
log('mon', JSON.stringify(await pub(p, 0)))
await setTraffic(p, 1, 0, ['TUE 1']); await setTraffic(p, 1, 1, [])
log('tue', JSON.stringify(await pub(p, 1)))
await setTraffic(p, 2, 0, ['ORIG ONE']); await setTraffic(p, 2, 1, ['ORIG TWO'])
log('wed orig', JSON.stringify(await pub(p, 2)))
await setTraffic(p, 2, 0, ['AL1 ONE'])
log('wed al1', JSON.stringify(await pub(p, 2)))
await setTraffic(p, 2, 0, ['AL2 ONE'])
log('wed al2', JSON.stringify(await pub(p, 2)))
await setTraffic(p, 2, 0, ['DRAFT ONE']); await setTraffic(p, 2, 1, ['DRAFT TWO'])
await setTraffic(p, 3, 0, ['THU 1']); await setTraffic(p, 3, 1, [])
for (let di = 0; di < 4; di++) log('day', di, JSON.stringify(await dayState(p, di)), JSON.stringify(await trOf(p, di)))
await pic(p, 'base-D-1-edit-week')
await ctx.storageState({ path: STATE })
log('saved', STATE, 'errors', JSON.stringify(allErrs))
await b.close()
