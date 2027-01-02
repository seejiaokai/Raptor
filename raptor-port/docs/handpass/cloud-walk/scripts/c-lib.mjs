// what the c scenarios share: presses and reads only
const squash = 1
export const pub = async k => { await k.input('Cinder', 'Duty', 17, 'Gate'); k.say('PUB day 17 reads', await k.publish(4)) }
export const oil = async (k, lab) => {
  await k.press('oil-tracker', 800); await k.L('oil-sheet').waitFor()
  const r = k.L('oil-row-ammo'); await r.scrollIntoViewIfNeeded(); await k.wait(250)
  const t = await k.text('oil-row-ammo'); if (lab) await k.pic(lab)
  await k.key('Escape', 500); if (await k.has('oil-sheet')) k.say('   OIL sheet still up after Escape')
  k.say('OIL Cinder', lab || '', '::', t); return t
}
export const bell = async (k, lab) => {
  await k.press('#notifyBell', 800)
  const t = await k.p.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] button')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(x => /Camp|holiday|OIL/i.test(x)))
  if (lab) await k.pic(lab); k.say('BELL', lab || '', '::', t); return t
}
export const shutBell = async k => { await k.key('Escape', 500); if (await k.has('bell-list')) await k.press('#notifyBell', 500); if (await k.has('bell-list')) k.say('   bell list still up') }
export const undos = async (k, n, lab, w = 'undo') => {
  for (let i = 1; i <= n; i++) {
    const a = await k.arrow(w); if (/^GREY/.test(a)) { k.say(`${w} ${i}: arrow`, a); break }
    const note = await k[w](700); await k.pic(`${lab}-${w}${i}`)
    k.say(`${w} ${i}: arrow said`, a, '| note', note, '| page', await k.where(), '| grid', await k.grid(), '| up', await k.up())
  }
}
export const list = async (k, lab) => {
  k.say('LIST up?', await k.has('win-oilday'), '| lead:', await k.text('odl-lead'), '| count:', await k.text('odl-count'), '| left:', await k.text('odl-left'), '| rows:', await k.p.evaluate(() => [...document.querySelectorAll('[data-testid^="odl-row-"]')].map(e => e.innerText.replace(/\s+/g, ' ').trim())))
  if (lab) await k.pic(lab)
}
export const state = async (k, w) => k.say('STATE', w, '| page', await k.where(), '| up', await k.up(), '| grid', await k.grid(), '| undo', await k.arrow(), '| bar', await k.text('event-move-banner'), '| note', await k.note())
export const campPH = async (k, kind = 'event-quick-0', day = 17) => {
  await k.war(); await k.make(day, 'Camp', 'note'); await k.open(day); await k.press(kind, 500, 'kind-pressed')
  k.say('green', await k.text('event-outofdate'), '| amber', await k.text('event-otherrow'), '| name', await k.L('event-text').inputValue(), '| letters', await k.L('event-short').inputValue())
  await k.press('event-move', 600, 'move-asks'); k.say('card', await k.text('event-move-ask'))
  await k.press('event-move-save', 1000, 'after-save-and-move'); await state(k, 'after Save and move')
}
/* Cinder's figures, wherever they stand */
export const bal = async (k, lab) => { await k.press('lw-tab-balances', 800); const r = k.L('bal-row-ammo'); await r.scrollIntoViewIfNeeded(); await k.wait(250); const t = await k.text('bal-row-ammo'); if (lab) await k.pic(lab); k.say('BALANCES Cinder', lab || '', '::', t); return t }
