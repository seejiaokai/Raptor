import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const WHICH = (process.env.WF_TAG || 'valid,dup,validshort').split(',')
let s, page
const T = id => `[data-testid="${id}"]`
const sheets = () => page.evaluate(() => ['event-types-sheet', 'events-close', 'settings-open'].map(t => t + ':' + !![...document.querySelectorAll(`[data-testid="${t}"]`)].find(e => e.getBoundingClientRect().width > 1)).join(' '))
const names = () => page.evaluate(() => [0, 1, 2, 3, 4].map(i => { const n = document.querySelector(`[data-testid="evtype-name-${i}"]`), sh = document.querySelector(`[data-testid="evtype-short-${i}"]`); return n ? n.value + '/' + sh.value : null }).filter(Boolean).join(' ; '))
const obs = async n => say(n, JSON.stringify({ ...(await W.state(s)), sheets: await sheets() }))
async function openPresets() { await K.go(s, 'leavewar'); await sleep(2200); await pressAt(s, T('settings-open'), 900); await W.pressText(s, '^Events', 900); await pressAt(s, T('events-presets'), 900) }
async function door(num, tag) { for (let i = 0; i < 3; i++) { await K.pick(s, num); await sleep(1500); const u = await W.unit(s); await obs(tag + ' press' + (i + 1)); await K.shot(s, `w8-d-${tag.replace(/ /g, '-')}-press${i + 1}`); if (u.startsWith(String(num))) return } }
for (const [tag, value, field] of [['valid', 'SCx', 'evtype-name-3'], ['dup', 'PH', 'evtype-name-3'], ['validshort', 'ZZ', 'evtype-short-3']]) {
  if (!WHICH.includes(tag)) continue
  say('=== ' + tag)
  s = await K.open('base'); page = s.page; await K.signIn(s, 'ad2')
  await openPresets(); say('presets before', await names())
  await pressAt(s, T(field), 200); await page.keyboard.press('Control+A'); await page.keyboard.type(value, { delay: 20 })
  say('typed', tag, await names()); await K.shot(s, `w8-d-${tag}-1-typed`)
  await door(149, tag); await K.shot(s, `w8-d-${tag}-2-on149`)
  await page.keyboard.press('Tab'); say('Tab focus on 149', await W.focus(s))
  await openPresets(); say('149 presets', await names()); await K.shot(s, `w8-d-${tag}-3-149presets`)
  await door(142, tag + ' back')
  await openPresets(); say('142 presets reopened', tag, await names()); await K.shot(s, `w8-d-${tag}-4-142reopened`)
  say('note', await W.toast(s)); say('errs', JSON.stringify(s.errs)); await K.done(s)
}
await K.closeAll()
