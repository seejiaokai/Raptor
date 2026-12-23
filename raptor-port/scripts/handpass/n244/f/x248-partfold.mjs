// x248-partfold v1 - chat 248's walk of Fable's F2 (Astra's 1) by presses: Hunter on 142 opens 149's fold, presses
// Heron's short row open under its "Incoming", ticks "Pilots" in Filter (Heron is a WSO: his row hidden, Incoming
// left with "Nobody matches."), folds "Incoming", takes the tick off. Expected (his D2654 E9h, as the squadron's own
// heading does): the row closed, Incoming still folded. Run on the old and the new frozen build (F_DIST / F_BUNDLE).
import * as L from './f-lib.mjs'
const { say, J, sleep } = L
say('x248-partfold v1', L.DIST)
const P = s => s.page
const fold = '[data-testid="acc-folds"] [data-fold="u149"]'
const read = s => P(s).evaluate(() => {
  const box = document.querySelector('[data-testid="acc-folds"] [data-fold="u149"]')?.closest('.od-arch')
  const out = [...(box?.querySelectorAll('h4 button') ?? [])].find(b => /Incoming/.test(b.textContent))
  const open = document.querySelector('.acc-row.od-row-on')
  return {
    openRow: open ? open.querySelector('.acc-name')?.textContent.trim() ?? open.getAttribute('data-person') : null,
    out: out ? `${out.textContent.trim()} expanded=${out.getAttribute('aria-expanded')}` : null,
    harrierShown: [...(box?.querySelectorAll('.acc-row .acc-name') ?? [])].some(n => n.textContent.trim() === 'Heron'),
    filter: document.getElementById('accFilter')?.textContent.trim(),
    heads: [...(box?.querySelectorAll('h4, button[aria-expanded]') ?? [])].map(h => h.tagName + ':' + h.textContent.trim().slice(0, 30)),
  }
})
async function tick(s, label) {
  if (!(await L.vis(s, '#accFilterPanel').count())) await L.pressAt(s, '#accFilter', 500)
  await P(s).evaluate(label => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(x => x.getBoundingClientRect().width > 1 && x.textContent.replace('✓', '').trim() === label); if (b) b.setAttribute('data-fw', 'tick') }, label)
  await L.pressAt(s, '#accFilterPanel button[data-fw="tick"]', 500)
  await P(s).evaluate(() => document.querySelector('[data-fw="tick"]')?.removeAttribute('data-fw'))
  await P(s).keyboard.press('Escape'); await sleep(400)
}
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad2'); await L.users(s)
  await L.bringAndPress(s, fold, 600)
  await P(s).evaluate(() => { const box = document.querySelector('[data-testid="acc-folds"] [data-fold="u149"]').closest('.od-arch'); const r = [...box.querySelectorAll('.acc-row')].find(x => x.querySelector('.acc-name')?.textContent.trim() === 'Heron'); r?.querySelector('.acc-tap')?.setAttribute('data-fw', 'harrier') })
  await L.bringAndPress(s, '[data-fw="harrier"]', 600)
  const a = await read(s); say('1 Heron opened', J(a))
  await tick(s, 'Pilots')
  const b = await read(s); say('2 Pilots ticked', J(b))
  await L.shot(s, 'F2-1-tick-hides-open-row')
  await P(s).evaluate(() => { const box = document.querySelector('[data-testid="acc-folds"] [data-fold="u149"]').closest('.od-arch'); [...box.querySelectorAll('h4 button')].find(x => /Incoming/.test(x.textContent))?.setAttribute('data-fw', 'in') })
  await L.bringAndPress(s, '[data-fw="in"]', 600)
  const c = await read(s); say('3 Incoming folded', J(c))
  await tick(s, 'Pilots')
  const d = await read(s); say('4 tick off', J(d))
  await P(s).evaluate(() => document.querySelector('[data-fw="in"]')?.scrollIntoView({ block: 'center' })); await sleep(400)
  await L.shot(s, 'F2-2-tick-off-row-and-fold')
  const ok = a.openRow === 'Heron' && !b.harrierShown && d.openRow === null && /expanded=false/.test(d.out ?? '')
  say('ROW', ok ? 'PASS' : 'FAIL', J({ a, b, c, d }))
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
