import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
const T = id => `[data-testid="${id}"]`
const pw = () => page.evaluate(() => !![...document.querySelectorAll('[data-testid="pw-close"],[data-testid="bid-remarks"]')].find(e => e.getBoundingClientRect().width > 1))
const obs = async n => say(n, JSON.stringify({ ...(await W.state(s)), pwShown: await pw() }))
async function door(num, tag) { for (let i = 0; i < 3; i++) { await K.pick(s, num); await sleep(1500); const u = await W.unit(s); await obs(tag + ' press' + (i + 1)); await K.shot(s, `w27-d-${tag.replace(/ /g, '-')}-press${i + 1}`); if (u.startsWith(String(num))) return } }
await K.go(s, 'leavewar'); await sleep(2300)
await pressAt(s, T('person-bane'), 900); await obs('A pw open'); await K.shot(s, 'w27-d-A1-pw')
await K.go(s, 'help'); await sleep(800); await obs('A on Help (pw behind?)')
await K.go(s, 'leavewar'); await sleep(1500); await obs('A back on Leave War (is pw still mounted?)'); await K.shot(s, 'w27-d-A2-back')
// leave it mounted behind Help, then door
await K.go(s, 'help'); await sleep(800)
await door(149, 'A via Help to149')
await K.go(s, 'leavewar'); await sleep(2000); await obs('A 149 Leave War'); await K.shot(s, 'w27-d-A3-149war')
await K.go(s, 'help'); await sleep(500)
await door(142, 'A back142')
await K.go(s, 'leavewar'); await sleep(2000); await obs('A 142 Leave War again'); await K.shot(s, 'w27-d-A4-142war')
// Tracker window route
await K.go(s, 'tracker'); await sleep(3500); await K.shot(s, 'w27-d-T1-tracker')
say('tracker btns', (await W.btns(s)).filter(t => !/^\[(person|month|cell|req|fly|groupfold)/.test(t)).slice(0, 50).join(' | ').slice(0, 1500))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
