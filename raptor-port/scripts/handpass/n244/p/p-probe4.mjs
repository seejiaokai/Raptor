// p-probe4 v1 - walker P (n244): a read only - 142's count in the three places that state it (Admin -> Squadrons, 142's
// own Users headings, 149's page's "142" fold), world `cards`, Hunter on the phone; the world table says Squadrons reads
// "142 · 60 people" and 149's fold "142 · 60 people".
import { open, signIn, say, J, closeAll, sleep, tapAt, shot, users, adminCat, map, compact, row, dump, pick } from './p-lib.mjs'
say('p-probe4 v1')
const s = await open('cards'); const P = s.page
await signIn(s, 'ad2'); await users(s)
const own = compact(await map(s))
await adminCat(s, 'Squadrons'); await sleep(500)
const sq = await P.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && /people|person/.test(e.textContent)).map(e => e.textContent.trim()))
await shot(s, 'PX-142-count-squadrons', { x: 0, y: 0, w: 402, h: 450 })
await pick(s, 149); await sleep(700); await users(s)
const f149 = compact(await map(s))
await shot(s, 'PX-142-count-149-page-fold')
const fold = await P.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))
row('probe: 142\'s count where it is stated (Squadrons / 142\'s own headings / 149\'s fold)', 'RECORD', { squadrons: sq, own142: own, on149page: { folds: fold, map: f149 } }, ['PX-142-count-squadrons.png', 'PX-142-count-149-page-fold.png'])
say('errs', J(s.errs)); dump('p-probe4.json'); await closeAll()
