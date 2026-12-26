import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
const T = id => `[data-testid="${id}"]`
const obs = async n => say(n, JSON.stringify(await W.state(s)))
async function door(num, tag) { for (let i = 0; i < 3; i++) { await K.pick(s, num); await sleep(1500); const u = await W.unit(s); await obs(tag + ' press' + (i + 1)); await K.shot(s, `w27-d-${tag.replace(/ /g, '-')}-press${i + 1}`); if (u.startsWith(String(num))) return } }
// RUN B: Users row + Squadrons place row
await K.users(s)
await W.pressText(s, '^Ace', 900, '#page-admin'); await pressAt(s, '#accGiveName', 200); await page.keyboard.type('w27@mail', { delay: 20 })
say('Ace typed', JSON.stringify((await W.vals(s)).filter(v => /accGive/.test(v))))
await K.adminCat(s, 'Squadrons'); await sleep(700)
await W.pressText(s, '^Home base', 900, '#page-admin'); await pressAt(s, '#plName', 200); await page.keyboard.press('End'); await page.keyboard.type(' W27', { delay: 20 })
say('place typed', JSON.stringify((await W.vals(s)).filter(v => /plName/.test(v))))
await K.shot(s, 'w27-d-1-typed')
await door(150, 'B to150')
say('on 150 btns', (await W.btns(s)).filter(t => !/^\[(person|month|cell|req|fly|groupfold)/.test(t)).slice(0, 12).join(' | '))
await door(142, 'B back142')
await K.users(s); say('142 Users vals', JSON.stringify((await W.vals(s)).filter(v => /accGive|plName/.test(v))), 'rows open?', (await W.btns(s, '#page-admin')).filter(t => /Give sign-in|Cancel/.test(t)).length)
await K.shot(s, 'w27-d-2-142users')
await K.adminCat(s, 'Squadrons'); await sleep(700); say('142 Squadrons list', (await W.btns(s, '#page-admin')).filter(t => /^(142|149|150|Home)/.test(t)).join(' | '), JSON.stringify((await W.vals(s)).filter(v => /plName/.test(v))))
await K.shot(s, 'w27-d-3-142squadrons')
// 149 / 150 Users+Squadrons view
for (const n of [149, 150]) { await door(n, 'B look' + n); await K.users(s); say(n + ' Users vals', JSON.stringify((await W.vals(s)).filter(v => /accGive|plName/.test(v)))); await K.adminCat(s, 'Squadrons'); await sleep(700); say(n + ' Squadrons', (await W.btns(s, '#page-admin')).filter(t => /^(142|149|150|Home)/.test(t)).join(' | '), JSON.stringify((await W.vals(s)).filter(v => /plName/.test(v)))); await K.shot(s, `w27-d-4-${n}`) ; await door(142, 'B return' + n) }
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
