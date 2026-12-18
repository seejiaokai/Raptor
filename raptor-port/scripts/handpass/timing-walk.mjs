/* Timing walk part 1. Set TW_MAIN to the caller's built, merged-in main baseline for W1d.
   ONLY=W1 includes W1d. Without that folder W1d is INCOMPLETE. ONLY=W5 runs just the clocks. */
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import {
  DIST, serve, scenario, walk, DESK, NAMES, WIN, fresh, signIn, outsideTime, visit, navigate,
  shown, readout, row, pic, frames, need, judge,
} from './timing-walk-lib.mjs'

function requests(page) {
  const urls = []
  page.on('request', r => urls.push(r.url()))
  return urls
}
const files = urls => urls.map(u => new URL(u).pathname).filter(p => /\.(js|css)$/.test(p))
const strip = p => p.replace(/-[A-Za-z0-9_-]{8}(\.\w+)$/, '$1')

// Compare the downloaded list as a multiset, and the document and module edges among those files.
async function first(page, base, dist) {
  const urls = requests(page)
  await page.goto(base + '/')
  await shown(page, '#luser')
  const loaded = files(urls)
  const links = await page.locator('script[type=module][src],link[rel=modulepreload],link[rel=stylesheet]').evaluateAll(es =>
    es.map(e => (e.rel || 'entry') + ' ' + new URL(e.src || e.href).pathname))
  need(loaded.length && links.length, 'Missing initial files')
  const edges = links.map(strip)
  for (const file of new Set(loaded)) {
    if (!file.endsWith('.js')) continue
    const source = fs.readFileSync(path.join(dist, file), 'utf8')
    for (const ref of ts.preProcessFile(source, true, true).importedFiles) {
      const to = new URL(ref.fileName, base + file).pathname
      if (loaded.includes(to)) edges.push(strip(file) + ' → ' + strip(to))
    }
  }
  need(edges.length > links.length, 'No module dependencies measured')
  return { loaded: loaded.map(strip).sort(), edges: edges.sort() }
}

scenario('W1', 'W1a W1b W1c', DESK, async ({ page, base, dir, errors }) => {
  const urls = requests(page)
  const drawn = []
  const inspect = async () => {
    await frames(page)
    drawn.push(await page.locator('#timingRoot, .timing-pill, .timingwin').count())
  }
  await page.goto(base + '/')
  await shown(page, '#luser')
  await inspect()
  await signIn(page)
  await outsideTime(page, 'viewsched')
  for (const p of ['editsched', 'inputs', 'quals', 'logic', 'leavewar', 'tracker', 'help', 'admin', 'viewsched']) {
    await visit(page, p)
    await inspect()
  }
  need(files(urls).length && drawn.length === 10, 'Missing page or request samples')
  judge('W1a', !urls.some(u => /timing/i.test(u)), urls.length + ' requests, Timing ' + urls.filter(u => /timing/i.test(u)).length)
  judge('W1b', drawn.every(n => !n), 'Timing elements ' + drawn.join(','))
  judge('W1c', !errors.length, 'Browser errors ' + errors.length)
  await pic(page, dir, 'no-switch-after-every-page')
})
scenario('W1d', 'files dependencies', DESK, async ({ base, page, ctx }) => {
  const main = process.env.TW_MAIN
  need(main && fs.existsSync(path.join(main, 'index.html')), 'Supply TW_MAIN, built from the merged-in main baseline')
  need(fs.realpathSync(main) !== fs.realpathSync(DIST), 'TW_MAIN points at the branch build')
  const server = await serve(main)
  try {
    const other = await fresh(ctx.browser())
    const a = await first(other.page, server.base, main)
    const b = await first(page, base, DIST)
    judge('files', JSON.stringify(a.loaded) === JSON.stringify(b.loaded), JSON.stringify([a.loaded, b.loaded]))
    judge('dependencies', JSON.stringify(a.edges) === JSON.stringify(b.edges), JSON.stringify([a.edges, b.edges]))
  } finally { await server.close() }
})

const forms = [['?timing', true], ['?x=1&timing', true], ['?timing=1', true], ['?TIMING', false],
  ['?timings', false], ['#timing', false], ['?timing=false', true]]
scenario('W2', forms.map(([q]) => q).join(' '), DESK, async ({ base, ctx }) => {
  for (const [q, want] of forms) {
    const { page, ctx: tab } = await fresh(ctx.browser())
    const urls = requests(page)
    await page.goto(base + '/' + q)
    await shown(page, '#luser')
    if (want) await shown(page, WIN)
    await frames(page)
    const r = await readout(page)
    const assets = files(urls)
    need(assets.length, 'No files for ' + q)
    const asked = assets.some(s => /timingwindow|TimingReadout/i.test(s))
    judge(q, r.root === want && r.open === want && asked === want, 'Open ' + r.open + ', requested ' + asked)
    await tab.close()
  }
})

const order = ['leavewar', 'tracker', 'editsched', 'viewsched', 'editsched', 'inputs', 'quals', 'logic', 'help', 'admin', 'leavewar', 'tracker', 'viewsched']
const close = (v, ms) => Math.abs(Number(/([\d.]+) s/.exec(v)?.[1]) * 1000 - ms) <= Math.max(200, ms * 0.15)
scenario('W5', 'start signin ' + order.map((p, i) => p + i).join(' ') + ' errors', DESK, async ({ base, page, dir, errors }) => {
  await page.goto(base + '/?timing')
  await shown(page, WIN)
  const r = await readout(page)
  const start = ['Site answered', 'App loaded', 'Sign-in shown'].map(k => row(r, k).value)
  judge('start', start.every(s => /^(at \d+\.\d|under 0\.1) s$/.test(s)), start.join(', '))
  await signIn(page)
  const ms = await outsideTime(page, 'viewsched')
  const value = row(await readout(page), 'Sign in pressed → week shown').value
  judge('signin', close(value, ms), value + ', outside ' + ms)
  await pic(page, dir, 'after-sign-in')
  const seen = new Set(['viewsched'])
  for (const [i, p] of order.entries()) {
    const own = { leavewar: 'LeaveWarPage-', tracker: 'TrackerPage-' }[p]
    const background = own && await page.evaluate(file => performance.getEntriesByType('resource')
      .some(e => e.name.includes(file) && e.name.endsWith('.js') && e.responseEnd > 0), own)
    const first = !seen.has(p)
    seen.add(p)
    const { top, ms } = await navigate(page, p)
    const ok = first ? /^first time/.test(top.tag) && (!own || background || /downloaded \d+ KB/.test(top.tag)) : top.tag === 'opened before'
    judge(p + i, top.label === NAMES[p] && ok && close(top.value, ms), JSON.stringify(top) + ', outside ' + ms + ', prefetched ' + !!background)
    if (own) await pic(page, dir, p + (first ? '-first' : '-again'))
  }
  await pic(page, dir, 'end')
  judge('errors', !errors.length, 'Browser errors ' + errors.length)
}, { cpu: 4 })

await walk('walk-part1', 'W1 W1d W2 W5')
