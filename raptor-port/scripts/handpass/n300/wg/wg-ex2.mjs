import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'tracker'); await sleep(2500)
const vis = () => page.evaluate(() => [...document.querySelectorAll('#page-tracker button, #page-tracker [role=menuitem], #page-tracker .menu *')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && b.children.length < 3 }).map(b => (b.id ? '#' + b.id : '') + '.' + String(b.className).slice(0, 25) + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 35) + '|' + [b.getBoundingClientRect().x | 0, b.getBoundingClientRect().y | 0].join(',')))
say('before', JSON.stringify(await vis()))
// press the syllabus pencil (second pencil at about 565,82)
await page.mouse.click(565, 82); await sleep(600)
await K.shot(s, 'ex2-pencil')
say('after', JSON.stringify(await vis()))
await K.done(s); await K.closeAll()
