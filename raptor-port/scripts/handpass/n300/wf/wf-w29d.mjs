import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
const T = id => `[data-testid="${id}"]`
const obs = async n => say(n, JSON.stringify(await W.state(s)))
const cls = d => page.evaluate(d => ['d', 'n', 'nf'].map(k => { const e = [...document.querySelectorAll(`[data-testid="days-${k}-${d}"]`)].find(n => n.getBoundingClientRect().width > 1); return e ? k + (e.getAttribute('aria-pressed') === 'true' || /\bon\b|active|sel/.test(e.className) ? '*' : '') + ':' + String(e.className).slice(0, 30) : k + ':-' }).join(' '), d)
const holList = () => page.evaluate(() => [...document.querySelectorAll('[data-testid^="hol-row"], [data-testid^="holrow"], [data-testid^="hl-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
async function door(num, tag) { for (let i = 0; i < 3; i++) { await K.pick(s, num); await sleep(1800); const u = await W.unit(s); await obs(tag + ' press' + (i + 1)); await K.shot(s, `w29-d-${tag.replace(/ /g, '-')}-press${i + 1}`); if (u.startsWith(String(num))) return } }
async function openCal() { await K.go(s, 'leavewar'); await sleep(2300); await pressAt(s, T('settings-open'), 900); await W.pressText(s, '^Calendar', 900) }
await openCal()
say('Nov16 before', await cls('2026-11-16'))
await pressAt(s, T('days-n-2026-11-16'), 700); say('Nov16 after N press', await cls('2026-11-16')); await K.shot(s, 'w29-d-1-classN')
await W.pressText(s, '^\\+ Add', 900)
await pressAt(s, T('hol-name'), 200); await page.keyboard.type('W29 holiday', { delay: 20 })
for (let i = 0; i < 13; i++) await pressAt(s, T('holcal-next'), 120)
say('holcal title', await W.pressText(s, 'zzznone', 0).catch(() => 0), await page.evaluate(() => document.querySelector('[data-testid="holcal-title"]')?.textContent))
await pressAt(s, T('holcal-day-2028-01-03'), 700)
await K.shot(s, 'w29-d-2-holiday-form'); say('form text', await page.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /kept only|waiting|leave period/i.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).join(' || ')))
say('vals', JSON.stringify((await W.vals(s)).filter(v => /hol-/.test(v))))
await door(149, 'to149')
await K.go(s, 'leavewar'); await sleep(2000); await pressAt(s, T('settings-open'), 900); await W.pressText(s, '^Calendar', 900)
say('149 Nov16', await cls('2026-11-16')); await K.shot(s, 'w29-d-3-149calendar')
await door(142, 'back142')
await openCal(); say('142 Nov16 reopened', await cls('2026-11-16')); await K.shot(s, 'w29-d-4-142calendar')
say('form open?', await page.evaluate(() => !!document.querySelector('[data-testid="hol-name"]')))
say('holidays btns', (await W.btns(s)).filter(t => /PH|Thu|Mon|Tue|Wed|Fri|Sat|Sun/.test(t) && t.length < 40).slice(0, 12).join(' | '))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
