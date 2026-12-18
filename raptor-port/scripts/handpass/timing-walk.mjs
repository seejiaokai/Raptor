/* Timing walk part 1. Set TW_MAIN to the caller's built, merged-in main baseline for W1d.
   ONLY=W1 includes W1d. Without that folder W1d is INCOMPLETE. ONLY=W5 runs just the clocks. */
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import {
  DIST, serve, scenario, walk, DESK, NAMES, WIN, fresh, signIn, outsideTime, visit, navigate,
  shown, readout, row, pic, frames, need, judge, matchesTime,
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
// Both lazy pages have their own program and stylesheet. A response already complete
// at the press contributes nothing, even on a first visit. Count completed transfers only.
async function firstTag(page, name) {
  const resources = await page.evaluate(name => {
    const { press, end } = window.__tw
    return performance.getEntriesByType('resource').filter(e => new URL(e.name).pathname.includes('/' + name))
      .map(e => ({ path: new URL(e.name).pathname, body: e.encodedBodySize, bytes: e.transferSize,
        complete: e.responseEnd > 0 && e.responseEnd <= end, during: e.responseEnd >= press }))
  }, name)
  need(['.js', '.css'].every(ext => resources.some(r => r.path.endsWith(ext))) &&
    resources.every(r => r.complete && r.body > 0 && Number.isFinite(r.bytes)), 'Missing completed transfers for ' + name)
  const bytes = resources.reduce((n, r) => n + (r.during && r.bytes > r.body && r.bytes !== 300 ? r.bytes : 0), 0)
  const kb = bytes / 1024
  const size = kb >= 1000 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB'
  return bytes ? 'first time · downloaded ' + size : 'first time'
}
scenario('W5', 'start signin ' + order.map((p, i) => p + i).join(' ') + ' errors', DESK, async ({ base, page, dir, errors }) => {
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector('#bootclaw.gone') && document.querySelector('#luser')) {
        window.__firstScreen = performance.now()
        observer.disconnect()
      }
    })
    observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] })
  })
  await page.goto(base + '/?timing')
  await shown(page, WIN)
  await shown(page, '#luser')
  // Boot requests the Timing bundle immediately. The first screen dismisses the loading claw.
  const outside = await page.evaluate(() => [
    performance.getEntriesByType('navigation')[0]?.responseStart,
    performance.getEntriesByType('resource').find(e => e.name.includes('/timingwindow-'))?.startTime,
    window.__firstScreen,
  ])
  need(outside.every((t, i) => Number.isFinite(t) && t > (outside[i - 1] || 0)), 'Missing startup observations ' + outside)
  const r = await readout(page)
  const start = ['Site answered', 'App loaded', 'Sign-in shown'].map(k => row(r, k).value)
  judge('start', start.every((s, i) => {
    const value = s === 'under 0.1 s' ? s : s.startsWith('at ') && !s.includes('under') ? s.slice(3) : ''
    return matchesTime(value, outside[i], i === 0 ? 0 : 10)
  }), start.join(', ') + ', outside ' + outside.join(', '))
  await signIn(page)
  const ms = await outsideTime(page, 'viewsched')
  const value = row(await readout(page), 'Sign in pressed → week shown').value
  judge('signin', value.startsWith('took ') && matchesTime(value.slice(5), ms), value + ', outside ' + ms)
  await pic(page, dir, 'after-sign-in')
  const seen = new Set(['viewsched'])
  for (const [i, p] of order.entries()) {
    const own = { leavewar: 'LeaveWarPage-', tracker: 'TrackerPage-' }[p]
    const first = !seen.has(p)
    seen.add(p)
    const { top, ms } = await navigate(page, p)
    const tag = !first ? 'opened before' : own ? await firstTag(page, own) : 'first time'
    judge(p + i, top.label === NAMES[p] && top.tag === tag && matchesTime(top.value, ms),
      JSON.stringify(top) + ', outside ' + ms + ', expected ' + tag)
    if (own) await pic(page, dir, p + (first ? '-first' : '-again'))
  }
  await pic(page, dir, 'end')
  judge('errors', !errors.length, 'Browser errors ' + errors.length)
}, { cpu: 4 })

await walk('walk-part1', 'W1 W1d W2 W5')
