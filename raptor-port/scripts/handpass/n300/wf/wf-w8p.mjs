import * as P from '../kr-p-lib.mjs'
const { say, sleep, tapAt } = P
const T = id => `[data-testid="${id}"]`
let s, page
const st = () => page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE, focus: document.activeElement ? document.activeElement.tagName + '#' + document.activeElement.id : null, note: (document.getElementById('toastEl')?.textContent || '').trim(), presets: !!document.querySelector('[data-testid="event-types-sheet"]') && document.querySelector('[data-testid="event-types-sheet"]').getBoundingClientRect().width > 1, events: !![...document.querySelectorAll('[data-testid="events-close"]')].find(e => e.getBoundingClientRect().width > 1) }))
const obs = async n => say(n, JSON.stringify(await st()))
const names = () => page.evaluate(() => [0, 1, 2, 3, 4].map(i => { const n = document.querySelector(`[data-testid="evtype-name-${i}"]`), sh = document.querySelector(`[data-testid="evtype-short-${i}"]`); return n ? n.value + '/' + sh.value : null }).filter(Boolean).join(' ; '))
async function openPresets() { await P.go(s, 'leavewar'); await sleep(2500); await tapAt(s, T('settings-open'), null, 900); await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^Events/.test(b.textContent.trim())); if (b) b.setAttribute('data-wf', 'ev') }); await tapAt(s, '[data-wf="ev"]', null, 900); await tapAt(s, T('events-presets'), null, 900) }
async function door(num, tag) { for (let i = 0; i < 3; i++) { await P.pick(s, num); await sleep(1800); await obs(tag + ' press' + (i + 1)); await P.shot(s, `w8-p-${tag.replace(/ /g, '-')}-press${i + 1}`); if ((await st()).unit.startsWith(String(num))) return } }
s = await P.open('base'); page = s.page; await P.signIn(s, 'ad2')
await openPresets(); say('before', await names())
await tapAt(s, T('evtype-name-3'), null, 400); await page.keyboard.press('Control+A'); await page.keyboard.type('SCx', { delay: 20 })
say('typed', await names()); await P.shot(s, 'w8-p-1-typed')
const burger = await P.boxOf(s, '#burger'); say('burger topmost', burger ? await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30) : null }, [burger.x + burger.w / 2, burger.y + burger.h / 2]) : null)
await door(149, 'to149')
await openPresets(); say('149 presets', await names())
await door(142, 'back142'); await openPresets(); say('142 presets reopened', await names()); await P.shot(s, 'w8-p-2-142reopened')
say('errs', JSON.stringify(s.errs)); await P.done(s); await P.closeAll()
