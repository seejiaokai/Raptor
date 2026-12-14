import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const T = id => `[data-testid="${id}"]`
let s, page
const obs = async n => say(n, JSON.stringify(await W.state(s)))
async function door(num, tag) { for (let i = 0; i < 3; i++) { await K.pick(s, num); await sleep(1800); const u = await W.unit(s); await obs(tag + ' press' + (i + 1)); await K.shot(s, `w29-d-${tag.replace(/ /g, '-')}-press${i + 1}`); if (u.startsWith(String(num))) return } }
const cls = d => page.evaluate(d => ['d', 'n', 'nf'].map(k => { const e = [...document.querySelectorAll(`[data-testid="days-${k}-${d}"]`)].find(n => n.getBoundingClientRect().width > 1); return e ? k + (/\blit\b/.test(e.className) ? '*' : '') : k + ':-' }).join(' '), d)
async function openCalFromWar() { await K.go(s, 'leavewar'); await sleep(2300); await pressAt(s, T('settings-open'), 900); await W.pressText(s, '^Calendar', 900) }
// RUN E: Every Monday unfinished
s = await K.open('base'); page = s.page; await K.signIn(s, 'ad')
await openCalFromWar(); say('Mon 14 Dec before (Dec month needed) - Nov 16 before', await cls('2026-11-16'))
await pressAt(s, T('days-wd-0'), 800); await pressAt(s, T('every-cls-night'), 400); await K.shot(s, 'w29-d-E1-everymonday-night')
await door(149, 'E to149'); await door(142, 'E back142')
await openCalFromWar(); say('Nov 16 after', await cls('2026-11-16'), 'Nov 23 after', await cls('2026-11-23'), 'Nov 30', await cls('2026-11-30')); await K.shot(s, 'w29-d-E2-142calendar')
say('every form open?', await page.evaluate(() => !!document.querySelector('[data-testid="every-save"]')))
await K.done(s)
// RUN I: Inputs calendar settings, one box changed, Calendar over it
s = await K.open('base'); page = s.page; await K.signIn(s, 'ad')
await K.go(s, 'inputs'); await sleep(1500); await pressAt(s, T('in-gear'), 900)
const box = await page.evaluate(() => { const e = [...document.querySelectorAll('input')].find(i => i.getBoundingClientRect().width > 1 && i.value === '14'); if (!e) return null; e.setAttribute('data-wf', 'cut'); return e.type })
say('cut-off box', box)
await pressAt(s, '[data-wf="cut"]', 200); await page.keyboard.press('Control+A'); await page.keyboard.type('15', { delay: 20 })
say('typed', JSON.stringify((await W.vals(s)).filter(v => !/^searchE|inFSearch/.test(v)))); await W.pressText(s, '^Calendar…', 900); await K.shot(s, 'w29-d-I1-calendar-over-settings')
await door(149, 'I to149'); say('149 Inputs?', await W.state(s))
await door(142, 'I back142')
await K.go(s, 'inputs'); await sleep(1200); await pressAt(s, T('in-gear'), 900); say('142 gear values', JSON.stringify((await W.vals(s)).filter(v => !/^searchE|inFSearch/.test(v)))); await K.shot(s, 'w29-d-I2-142gear')
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
