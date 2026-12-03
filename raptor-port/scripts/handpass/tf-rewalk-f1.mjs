/* [TRAFFIC-FROZEN] the re-walk of F1's fix (chat 240, 3 Dec 26): the window closes when the face behind it stops
   showing its version. The real route is the keyboard — a press with the mouse closes the window first (a click outside
   a popup closes it) — so on D: the live editing window open on Edit Schedule, Shift+Tab back to the day's plans
   selector, Enter, the AL1 look picked by the keys. Expected: the window closed, the day showing AL1, nothing typed
   anywhere. Then the reverse: the AL1 look's window open, back to live by the keys. Served build: ALW_URL (port 4197). */
process.env.ALW_URL = 'http://localhost:4197/'
process.env.ALW_OUT = 'docs/img/handpass/2026-12-03-traffic-frozen/H'
process.env.TFB_LOG = 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/rewalk.log'
process.env.TFB_RES = 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/rewalk.jsonl'
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, openAir, dayAir, pic } = T
const { b, p } = await L.world('D')
p._scen = 'F1'
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
log('fixture', await T.fixtureAL2(p, 0))
const state = () => p.evaluate(() => ({ air: !!document.querySelector('#airpop:not([hidden]) #airBody'), traffic: window.DAYS[0].waves[0].traffic, head: String((document.querySelector('#eWeek section.day[data-day="0"] .day-head') || {}).innerText || '').replace(/\s+/g, ' ').slice(0, 140) }))
/* the keys reach the selector only past every puck behind the window (walker C's L1), so the script puts the keyboard
   on it directly — a stand-in for those Tab presses, said so in the sheet — then presses the real keys */
const toSelector = async () => {
  await p.locator('#eWeek [data-planmenu="0"]').filter({ visible: true }).first().focus()
  return p.evaluate(() => !!document.activeElement && document.activeElement.matches('[data-planmenu="0"]'))
}
const pickByKeys = async (re) => {
  await p.keyboard.press('Enter'); await L.wait(p, 400)
  for (let k = 0; k < 12; k++) {
    const t = await p.evaluate(() => (document.activeElement && document.activeElement.textContent || '').trim().slice(0, 60))
    if (re.test(t)) { await p.keyboard.press('Enter'); await L.wait(p, 700); return t }
    await p.keyboard.press('ArrowDown'); await L.wait(p, 80)
  }
  return 'not found'
}
/* 1: live editing window → the AL1 look by the keys */
const r1 = await openAir(p, dayAir(0, 0)); log('opened live', r1)
await pic(p, 'F1', 'live-window-open')
log('shift-tabs to the selector', await toSelector())
log('picked', await pickByKeys(/^AL1(?![0-9])/))
const s1 = await state(); log('after the look', s1)
await pic(p, 'F1', 'after-look-by-keys')
T.res(p, 'F1-a', s1.air ? 'FAIL' : 'PASS', 'live editing window, day turned to the AL1 look by the keys', s1)
/* 2: the look's window → back to live by the keys */
const r2 = await openAir(p, dayAir(0, 0)); log('opened in look', r2)
log('shift-tabs to the selector', await toSelector())
log('picked', await pickByKeys(/working|live/i))
const s2 = await state(); log('after back to live', s2)
await pic(p, 'F1', 'after-live-by-keys')
T.res(p, 'F1-b', s2.air ? 'FAIL' : 'PASS', 'the look\'s read-only window, day back to live by the keys', s2)
log('errors', p.errs)
await b.close()
