// W38: badge with unsaved chart edit: Stay / Discard / Save; and the way back
import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
const badge = () => page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim())
say('save btn', await W.makeChartEdit(s, 'WGT38'))
await W.shot(s, 'w38-1-edit')
// run A: badge -> question -> Stay
await pressAt(s, '#roleBadge', 1000)
await W.shot(s, 'w38-2-question')
say('Q1', JSON.stringify(await W.qBox(s))); await W.state(s, 'Q1 up')
await W.pressText(s, /^Stay$/i, '#dlgModal button', 900)
await W.state(s, 'after Stay'); say('badge', await badge(), 'saveBtn', await page.evaluate(() => (document.getElementById('saveChanges')?.textContent || '').trim()))
await W.shot(s, 'w38-3-after-stay')
// run B: badge -> Save them
await pressAt(s, '#roleBadge', 1000)
await W.pressText(s, /^Save them$/i, '#dlgModal button', 1500)
await W.shot(s, 'w38-4-after-save')
await W.state(s, 'after Save'); say('badge', await badge())
// is the new event stored? look for WGT38 text on chart
say('WGT38 on chart', await page.evaluate(() => document.getElementById('board')?.textContent.includes('WGT38')))
// in the member view make a test event and press the badge back
say('save btn member', await W.makeChartEdit(s, 'WGT38M'))
await W.shot(s, 'w38-5-member-edit')
await pressAt(s, '#roleBadge', 1000)
await W.shot(s, 'w38-6-question-back')
say('Q2', JSON.stringify(await W.qBox(s))); await W.state(s, 'Q2 up')
await W.pressText(s, /^Discard/i, '#dlgModal button', 1500)
await W.state(s, 'after Discard'); say('badge', await badge())
say('WGT38M on chart', await page.evaluate(() => document.getElementById('board')?.textContent.includes('WGT38M')))
await W.shot(s, 'w38-7-after-discard')
say('errs', JSON.stringify(s.errs))
await W.done(s); await W.closeAll()
