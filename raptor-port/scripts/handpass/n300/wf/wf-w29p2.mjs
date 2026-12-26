import * as P from '../kr-p-lib.mjs'
const { say, sleep, tapAt } = P
const s = await P.open('base'); const { page } = s
await P.signIn(s, 'ad')
const T = id => `[data-testid="${id}"]`
const st = () => page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE, focus: document.activeElement ? document.activeElement.tagName + '#' + document.activeElement.id : null, note: (document.getElementById('toastEl')?.textContent || '').trim() }))
const obs = async n => say(n, JSON.stringify(await st()))
const hs = id => page.evaluate(id => { const e = [...document.querySelectorAll(`[data-testid="${id}"]`)].find(n => n.getBoundingClientRect().height > 1); if (e) e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }) }, id).then(() => sleep(300))
const cls = d => page.evaluate(d => { const e = [...document.querySelectorAll(`[data-testid="days-step-${d}"]`)].find(n => n.getBoundingClientRect().width > 1); return e ? (e.getAttribute('aria-label') || e.title || '') + '|' + String(e.className).slice(0, 40) + '|' + e.innerHTML.replace(/\s+/g, ' ').slice(0, 60) : '-' }, d)
async function door(num, tag) { for (let i = 0; i < 3; i++) { await P.pick(s, num); await sleep(1800); await obs(tag + ' press' + (i + 1)); await P.shot(s, `w29-p-${tag.replace(/ /g, '-')}-press${i + 1}`); if ((await st()).unit.startsWith(String(num))) return } }
async function openCal() { await P.go(s, 'leavewar'); await sleep(2500); await tapAt(s, T('settings-open'), null, 900); const ok = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^Calendar/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-wf', 'cal'); return true }); say('calendar btn', ok); await tapAt(s, '[data-wf="cal"]', 'w29-p-0-calendar', 900) }
await openCal()
say('Dec14 before', await cls('2026-12-14'))
await hs('days-step-2026-12-14'); await tapAt(s, T('days-step-2026-12-14'), 'w29-p-1-classN', 700); say('Dec14 after', await cls('2026-12-14'))
await tapAt(s, T('days-tab-holidays'), 'w29-p-1b-holidays-tab', 700)
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^\+ Add/.test(b.textContent.trim())); if (b) b.setAttribute('data-wf', 'add') })
await tapAt(s, '[data-wf="add"]', 'w29-p-2-addform', 900)
await tapAt(s, T('hol-name'), null, 400); await page.keyboard.type('W29p holiday', { delay: 20 })
for (let i = 0; i < 13; i++) await tapAt(s, T('holcal-next'), null, 120)
await hs('holcal-day-2028-01-03'); await tapAt(s, T('holcal-day-2028-01-03'), null, 600)
await hs('hol-save'); await tapAt(s, T('hol-save'), 'w29-p-3-after-save', 900)
say('words', await page.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.getBoundingClientRect().width > 1 && e.children.length === 0 && /kept only|No leave period covers/i.test(e.textContent)).map(e => e.textContent.trim().slice(0, 120)).join(' || ')))
const burger = await P.boxOf(s, '#burger'); say('burger drawn', JSON.stringify(burger), 'topmost', burger ? await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30) : null }, [burger.x + burger.w / 2, burger.y + burger.h / 2]) : null)
await door(149, 'to149')
await openCal(); say('149 Nov16', await cls('2026-12-14'))
await door(142, 'back142')
await openCal(); say('142 Nov16 reopened', await cls('2026-12-14'), 'form open?', await page.evaluate(() => !!document.querySelector('[data-testid="hol-name"]')))
await P.shot(s, 'w29-p-4-142calendar')
say('errs', JSON.stringify(s.errs))
await P.done(s); await P.closeAll()
