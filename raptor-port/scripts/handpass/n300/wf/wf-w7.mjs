import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'leavewar'); await sleep(2500)
const open = async () => { await W.pressText(s, 'JAN - DEC', 800); await page.keyboard.press('Home'); await page.keyboard.press('Enter'); await sleep(900) }
const obs = async (n) => say(n, JSON.stringify({ ...(await W.state(s)), warName: await page.evaluate(() => [...document.querySelectorAll('[data-testid="war-name"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.value)), vals: (await W.vals(s)).filter(v => !/^searchE/.test(v)) }))
// RUN 1: New leave war name typed, pick 149 via bar
await open(); await pressAt(s, '[data-testid="war-name"]', 200); await page.keyboard.type('W7 run1 name', { delay: 20 })
await obs('run1 typed'); await K.shot(s, 'w7-d-1-typed')
await K.pick(s, 149); await sleep(1500)
await obs('run1 after 1st press on picker')
if ((await W.unit(s)).startsWith('142')) { await K.pick(s, 149); await sleep(1500) }
await obs('run1 after pick 149'); await K.shot(s, 'w7-d-2-after-pick149')
await K.pick(s, 142); await sleep(1500); await obs('run1 back on 142')
await K.shot(s, 'w7-d-3-back142')
await open(); await obs('run1 reopened sheet on 142'); await K.shot(s, 'w7-d-4-reopened')
await page.keyboard.press('Escape'); await sleep(500)
// RUN 2: typed, door = name badge
await open(); await pressAt(s, '[data-testid="war-name"]', 200); await page.keyboard.type('W7 run2 name', { delay: 20 })
await obs('run2 typed')
await pressAt(s, '#roleBadge', 1500); await obs('run2 after 1st badge press'); await K.shot(s, 'w7-d-5-after-badge')
await pressAt(s, '#roleBadge', 1500); await obs('run2 after 2nd badge press')
const bt = await page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim()); say('badge now', bt)
say('btn list', (await W.btns(s)).filter(t => /member|admin view|Back/i.test(t)).join('|'))
await K.shot(s, 'w7-d-5b')
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
