# shoot2.mjs: the helpers of shoot.mjs, a shorter story, the three drawings 10a, 10b, 12a. python make2.py
P = 'D:/raptor-work/645/page/'
s = open(P + 'shoot.mjs', encoding='utf-8', newline='').read()
i = s.index("await L.run(size, async () => {")
head = s[:i]
def r(a, b):
    global head
    assert head.count(a) == 1, (head.count(a), a)
    head = head.replace(a, b)
r("from './lib.mjs'", "from './lib2.mjs'")
r("'./words.json'", "'./words2.json'")
r("L.setLog('log-' + size)", "L.setLog('log2-' + size)")
lib = open(P + 'lib.mjs', encoding='utf-8', newline='').read()
assert lib.count('localhost:4608') == 1 and lib.count('645/page/raw') == 1
open(P + 'lib2.mjs', 'w', encoding='utf-8', newline='').write(lib.replace('localhost:4608', 'localhost:4602').replace('645/page/raw', '645/page/raw2'))
tail = r'''const PAIR = 'Sim planning'
await L.run(size, async () => {
  const s = await L.world(size, 'n-' + size, items)
  await L.signIn(s, 'ranger'); await make(s, 'Meeting', B, WED)
  await L.file(s, { type: 'Meeting', title: PAIR, day: WED, people: ['Hex'], drop: ['Ranger'], pics: false })
  await L.openRow(s, PAIR)
  if (!(await vis(s, '#inpEditPop [data-pp]').count())) await hit(s, '[data-testid="pp-several"]', 300)
  await L.puck(s, 'Tally', true); await hit(s, '#inpEditSave', 900); say('row', await L.rowText(s, PAIR))
  await L.as(s, 'hex')
  /* 10a: the people picked again, the window at its foot, the app's own passing note; on a phone it stands under the window's title (his D4455, not built) */
  await L.openRow(s, B); say('picked', await L.picked(s))
  await vis(s, '#inpEditRmk').first().fill('Bring the new range card'); await s.page.evaluate(() => document.querySelector('#inpEditRmk').scrollIntoView({ block: 'center' })); await sleep(300)
  const inSight = await s.page.evaluate(() => { const top = document.querySelector('#inpEditTitle')?.getBoundingClientRect().bottom ?? 68; return [...document.querySelectorAll('#inpEditPop [data-pp][aria-pressed="true"], .pp-top')].filter(e => e.getBoundingClientRect().bottom > top + 24).length })
  say('names in sight', inSight, 'remark', await vis(s, '#inpEditRmk').first().inputValue()); if (inSight) throw new Error('the names are in sight')
  await drawOut(s)
  const at = await s.page.evaluate(([w, phone]) => {
    window.toast(w, 'ok')
    const t = document.getElementById('toastEl'); t.style.transition = 'none'
    if (phone) {
      const head = [...document.querySelectorAll('.inpedwin *, .floatwin *')].find(e => e.id === 'inpEditTitle' || /\+3 ·/.test(e.textContent || '') && e.children.length === 0)
      let bar = head; while (bar.parentElement && bar.getBoundingClientRect().width < innerWidth * .85) bar = bar.parentElement
      const foot = bar.getBoundingClientRect().bottom, b = t.getBoundingClientRect()
      t.style.bottom = 'auto'; t.style.top = (parseFloat(getComputedStyle(t).top) || 0) + foot + 8 - b.top + 'px'
    }
    t.style.outline = '2px solid #ffb020'; t.style.outlineOffset = '3px'
    const b = t.getBoundingClientRect(); return { said: t.innerText, box: [b.x, b.y, b.width, b.height].map(Math.round) }
  }, [W.note, size === 'p'])
  await sleep(250); say('note', at)
  await pic(s, '10a-note', size === 'p' ? ['.inpedwin', '#inpEditPop'] : ['#toastEl'], size === 'p' ? 4 : 14)
  if (process.argv[3] === 'note') return
  await cardOff(s)
  /* 10b: two people, the switch turned off, Save */
  await L.openRow(s, PAIR); say('pair', await L.picked(s))
  await s.page.evaluate(() => document.querySelector('.pp-top').scrollIntoView({ block: 'center' })); await pic(s, '10b-before', ['.pp-top'])
  await hit(s, '[data-testid="pp-several"]', 400); say('left', await s.page.evaluate(() => document.querySelector('.pp-top').innerText.slice(0, 40) + ' | ' + (document.querySelector('#inpEditPerson')?.selectedOptions[0]?.text || '')))
  await s.page.evaluate(() => document.querySelector('.pp-top').scrollIntoView({ block: 'center' })); await sleep(200); await pic(s, '10b-off', ['.pp-top'])
  await drawOut(s); await restOf(s); await hit(s, '#inpEditDel', 500)
  say('one card', await drawCard(s, '#inpEditSave', W.oneq, '', [W.oneyes, W.oneno])); await ring(s, '.askcard'); await pic(s, '10b-card', [FOOT, '.askcard']); await cardOff(s)
  /* 12a: a real line, its words changed */
  await L.openRow(s, B); await vis(s, '#inpEditRmk').first().fill('Bring the new range card'); await hit(s, '#inpEditSave', 900)
  await L.as(s, 'tally'); await L.closeFloats(s); await hit(s, '#notifyBell', 800)
  const said = await s.page.evaluate(([b, w]) => {
    const line = [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].find(l => l.innerText.includes(b))
    const t = [...line.querySelectorAll('*')].reverse().find(e => (e.textContent || '').trim().endsWith('· Hex'))
    t.textContent = w + ' · Hex'; line.dataset.drawn = 'bell'; return line.innerText.split('\n').join(' / ')
  }, [B, W.doc])
  say('bell', said); await ring(s, '.bl-line[data-drawn]', -3); await pic(s, '12a-doc', ['.bl-line[data-drawn]'], 0)
  say('errors', s.errs); await s.ctx.close()
})
if (!process.argv[3]) writeFileSync(`${L.OUT}/crops-${size}.json`, JSON.stringify(crops))
await L.end()
'''
open(P + 'shoot2.mjs', 'w', encoding='utf-8', newline='').write(head + tail)
print('written')
