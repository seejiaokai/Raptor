import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
const obs = async n => say(n, JSON.stringify(await W.state(s)))
async function door(num, tag) { for (let i = 0; i < 3; i++) { await K.pick(s, num); await sleep(1800); const u = await W.unit(s); await obs(tag + ' press' + (i + 1)); await K.shot(s, `w27-d-${tag.replace(/ /g, '-')}-press${i + 1}`); if (u.startsWith(String(num))) return } }
await K.go(s, 'tracker'); await sleep(5000)
await page.mouse.click(516, 272); await sleep(1200); await K.shot(s, 'w27-d-T2-popup')
say('popup btns', (await W.btns(s, '#page-tracker')).slice(0, 30).join(' | ').slice(0, 900))
await door(149, 'T to149')
say('tracker on 149 btns', (await W.btns(s, '#page-tracker')).slice(0, 14).join(' | ').slice(0, 500))
await door(142, 'T back142')
say('tracker back btns', (await W.btns(s, '#page-tracker')).slice(0, 14).join(' | ').slice(0, 500)); await K.shot(s, 'w27-d-T3-back142')
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
