// rr-a-keys v1 (walker A) — do the desktop keys undo anything in the driven browser, and on which page / focus?
import * as L from './rr-a-lib.mjs'
const { sleep, say, shot, G, brief, row } = L
console.log('rr-a-keys v1')
const DAY = '2026-02-09'
const { s, ids } = await L.world(L.DESK, 'keys')
const pid = ids[ids.length - 1]
await L.placeLL(s, pid, DAY)
const txt = () => L.cellText(s, pid, DAY)
say('placed:', await txt())
const info = () => s.page.evaluate(() => ({ ae: document.activeElement && (document.activeElement.id || document.activeElement.tagName), undoDis: document.getElementById('undoBtn')?.disabled, redoDis: document.getElementById('redoBtn')?.disabled }))
say('focus/buttons:', await info())
for (const k of ['Control+z', 'Control+KeyZ']) {
  await s.page.mouse.click(700, 120) // body click, no input focus
  await s.page.keyboard.press(k); await sleep(1200)
  say(k, 'on war ->', await txt(), await info())
  if (!/LL/.test((await txt()) || '')) break
}
// dispatch by down/up
await s.page.keyboard.down('Control'); await s.page.keyboard.press('z'); await s.page.keyboard.up('Control'); await sleep(1200)
say('down/up ->', await txt())
// does the app listen on Edit Schedule? what does the title of the buttons say
say('titles', await s.page.evaluate(() => [...document.querySelectorAll('#undoBtn,#redoBtn')].map(b => b.title)))
await L.finish()
