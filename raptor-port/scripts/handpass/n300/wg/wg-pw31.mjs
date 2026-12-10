// W31 phone: a Tracker window open -> pick 149 via the burger
import * as P from '../wd/wd-plib.mjs'
const { K, say, sleep, tapAt, tapText } = P
const run = process.argv[2]
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'tracker'); await sleep(2500)
if (run === 'flex') { await tapAt(s, '#flexBtn', 'pw31-flex-1', 900); await tapAt(s, '.tflex-num', null, 400); await page.keyboard.press('Control+A'); await page.keyboard.type('9', { delay: 30 }) }
else if (run === 'showall') { await tapAt(s, '#showAllTab', 'pw31-showall-1', 900) }
else if (run === 'details') { await tapAt(s, '#detailsBtn', null, 700) }
else if (run === 'arrange') { await tapAt(s, '#sylMenuBtn', null, 600); await tapAt(s, '#arrangeBtn', 'pw31-arrange-1', 1200) }
say('before', JSON.stringify(await P.state(s)))
const bur = await K.boxOf(s, '#burger')
say('burger', JSON.stringify(bur), 'top element', await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 24) : null }, [bur.x + bur.w / 2, bur.y + bur.h / 2]))
const ok = await K.pick(s, 149); await sleep(1500)
await K.shot(s, 'pw31-' + run + '-2-after')
say('pick returned', ok, JSON.stringify(await P.state(s)))
say('window still', await page.evaluate(() => !!document.querySelector('#trkFlexWin, #saOverlay, #saClose') && !!(document.querySelector('#trkFlexWin') || document.querySelector('#saClose')) && ((document.querySelector('#trkFlexWin') || document.querySelector('#saClose')).getBoundingClientRect().width > 1)))
say('arrange bar', await page.evaluate(() => !![...document.querySelectorAll('#page-tracker button')].find(b => b.textContent.trim() === 'Select all' && b.getBoundingClientRect().width > 1)))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
