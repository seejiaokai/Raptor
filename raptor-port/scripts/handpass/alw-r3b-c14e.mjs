/* r3b C14 part e: board OIL Earn view; the request pill in normal and OIL Earn modes; member us/us on the issued day; print media. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
import * as S from './alw-r3b-setup.mjs'
console.log('alw-r3b-c14e v1')
const DAY = S.DAY
const { b, p } = await L.world('D')
const st = await S.build(p)
await L.go(p, 'editsched')
await L.openBoard(p, DAY); await L.wait(p, 600)
const pills = () => p.evaluate(id => [...document.querySelectorAll(`#schedBoard [data-inpedit="${id}"]`)].map(e => { const s = getComputedStyle(e); return { tag: e.tagName, cls: String(e.className).slice(0, 24), text: e.textContent.trim().slice(0, 16), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), line: s.textDecorationLine, style: s.textDecorationStyle, shown: e.getBoundingClientRect().width > 0 } }), st.id)
L.log('board pill (normal)', await pills())
await L.pic(p, 'c14e-board-normal', `#schedBoard [data-inpedit="${st.id}"]`, 80)
L.log('board OIL-ish buttons', await p.evaluate(() => [...document.querySelectorAll('#schedBoard button, #schedBoard [role=button]')].filter(e => /oil/i.test(e.textContent + e.title + e.id + [...e.attributes].map(a => a.name + a.value).join(''))).map(e => e.tagName + '|' + e.id + '|' + e.textContent.trim().slice(0, 12) + '|' + e.title.slice(0, 40) + '|' + [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name + '=' + a.value).join(','))))
await b.close()
