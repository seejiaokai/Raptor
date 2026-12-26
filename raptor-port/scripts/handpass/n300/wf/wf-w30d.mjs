import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const T = id => `[data-testid="${id}"]`
let s, page
const obs = async n => say(n, JSON.stringify(await W.state(s)))
const listUp = () => page.evaluate(() => !!([...document.querySelectorAll('[data-testid="win-oilday-x"]')].find(e => e.getBoundingClientRect().width > 1)))
async function setup() {
  s = await K.open('base'); page = s.page; await K.signIn(s, 'ad')
  await K.go(s, 'inputs'); await sleep(1200); await W.pressText(s, '^List$', 900); await pressAt(s, '#inNew', 900)
  await pressAt(s, '#inpEditPerson', 300); await page.keyboard.type('Grit'); await page.keyboard.press('Enter'); await sleep(400)
  await pressAt(s, '#inpEditType', 300); await page.keyboard.type('Tra'); await page.keyboard.press('Enter'); await sleep(500)
  await pressAt(s, T('inpEdCal-day-2026-07-15'), 400); await pressAt(s, '#inpEditSave', 1200)
  await K.go(s, 'leavewar'); await sleep(2300); await pressAt(s, T('settings-open'), 900); await W.pressText(s, '^Calendar', 900)
  await W.pressText(s, '^\\+ Add', 900); await pressAt(s, T('hol-name'), 200); await page.keyboard.type('W30 hol', { delay: 20 })
  for (let i = 0; i < 5; i++) await pressAt(s, T('holcal-prev'), 120)
  await pressAt(s, T('holcal-day-2026-07-15'), 500); await pressAt(s, T('hol-save'), 1500)
  say('list up', await listUp())
}
async function checkAfter(tag) {
  await K.go(s, 'inputs'); await sleep(900); await W.pressText(s, '^List$', 700)
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /Dec/.test(b.textContent) && /→/.test(b.textContent)); if (b) b.setAttribute('data-wf', 'dates') })
  say(tag, 'list text', await page.evaluate(() => document.querySelector('#page-inputs')?.textContent.replace(/\s+/g, ' ').slice(0, 400)))
}
// RUN 1: list up (opened by the holiday save), door
await setup(); await K.shot(s, 'w30-d-d1-list-up')
for (let i = 1; i <= 3; i++) { await K.pick(s, 149); await sleep(1800); await obs('run1 press' + i + ' listUp=' + await listUp()); await K.shot(s, `w30-d-d1-press${i}`); if ((await W.unit(s)).startsWith('149')) break }
await K.go(s, 'leavewar'); await sleep(1500); await obs('run1 149 war: listUp=' + await listUp())
for (let i = 1; i <= 3; i++) { await K.pick(s, 142); await sleep(1800); if ((await W.unit(s)).startsWith('142')) break }
await K.go(s, 'inputs'); await sleep(900); await W.pressText(s, '^List$', 700)
// the 142 input: look for OIL? tag via all dates: use the date button
await pressAt(s, '#inFSearch', 100).catch(() => {})
say('run1 142 inputs list text', await page.evaluate(() => document.querySelector('#page-inputs')?.textContent.replace(/\s+/g, ' ').slice(0, 300)))
await pressAt(s, '#notifyBell', 1000); await K.shot(s, 'w30-d-d1-bell-on142')
say('run1 142 bell', await page.evaluate(() => [...document.querySelectorAll('[class*=notif],[class*=bell],[id*=notif]')].filter(e => e.getBoundingClientRect().width > 150 && e.getBoundingClientRect().height > 50).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 400)).slice(0, 2).join(' ### ')))
await page.keyboard.press('Escape')
say('errs', JSON.stringify(s.errs)); await K.done(s)
// RUN 2: Later, then the Edit Schedule day's sign-off box
await setup(); await W.pressText(s, '^Later$', 1200); say('later pressed; list up', await listUp())
await K.go(s, 'editsched'); await sleep(2500); await K.shot(s, 'w30-d-d2-editsched')
say('wed day', await page.evaluate(() => { const days = [...document.querySelectorAll('#vWeek .day')]; const d = days.find(d => /Wednesday|Wed/.test(d.textContent) && /Jul 15/.test(d.textContent)) || days[2]; if (!d) return 'no day'; return [...d.querySelectorAll('button,[role=button],input,.sg,[class*=sign]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || '') + '.' + String(e.className).slice(0, 30) + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)).slice(0, 40).join(' | ') }))
await K.closeAll()
