// DRAFT-COUNT-HANDOVER, step 0. Run under gatelock exec with HP_URL (local production preview)
// and DC_OUT (JSON). DC_SETTING=pc or phone. DC_SECONDS sets the rounds budget. Both settings
// can share DC_WORLD (JSON). The database trial separately checks simultaneous writers.
import { existsSync, writeFileSync, mkdtempSync, readFileSync, unlinkSync, rmdirSync, writeSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'
import { requireExclusive } from '../pc-places.mjs'
import { finishWalk } from './walk-late.mjs'
import { BUSY, WEEK, dates, recipe, versionTools, trialLength, summarize, measureSizes, priorDay } from './draft-count-speed-lib.mjs'

// The bridge exposes dayKeys, but not digest. Bundle the real module once for Node and every tab.
let canonical
export function loadCanonical() {
  return canonical ??= bundleCanonical()
}
async function bundleCanonical() {
  const { build } = await import('vite')
  const outDir = mkdtempSync(join(tmpdir(), 'draft-count-'))
  const file = join(outDir, 'canonical.mjs')
  try {
    await build({ configFile: false, publicDir: false, logLevel: 'error', build: {
      outDir, emptyOutDir: false, lib: { entry: resolve('src/engine/canonical.ts'), formats: ['es'], fileName: () => 'canonical.mjs' },
    } })
    const { digest } = await import(pathToFileURL(file).href)
    return { digest, source: readFileSync(file, 'utf8') }
  } finally {
    if (existsSync(file)) unlinkSync(file)
    rmdirSync(outDir)
  }
}

const pc = { device: 'pc', width: 1536, height: 864, rate: 1 }
const phone = { device: 'phone', width: 390, height: 844, rate: 4 }
const arms = ['OFF-1', 'OFF-2', 'S1', 'S2']
const seed = 0x9e3779b9

export function runOptions({ DC_SETTING, DC_SECONDS, DC_ROUNDS }) {
  const setting = DC_SETTING === 'pc' ? pc : DC_SETTING === 'phone' ? phone : null
  if (!setting) throw Error('Set DC_SETTING to pc or phone.')
  const seconds = Number(DC_SECONDS ?? (setting === pc ? 60 : 120))
  if (!Number.isFinite(seconds) || seconds <= 0) throw Error('DC_SECONDS must be a positive number.')
  const override = DC_ROUNDS === undefined ? undefined : Number(DC_ROUNDS)
  if (override !== undefined && (!Number.isSafeInteger(override) || override < 1)) throw Error('DC_ROUNDS must be a positive integer.')
  return { setting, seconds, override }
}

const hash = data => createHash('sha256').update(data).digest('hex')
export async function worldKey(url) {
  // Use the build actually served. A different preview can be running from the local dist.
  const response = await fetch(url, { redirect: 'error' })
  const html = await response.text()
  const mainScript = html.match(/<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["'][^"']*\/(index-[\w-]+\.js)["']/i)?.[1]
  if (!response.ok || !mainScript) throw Error('Cannot identify the main script. Serve the production build.')
  // Include the recipe's helpers and constants, and automatically version every harness change.
  return { recipeHash: hash(readFileSync(new URL('./draft-count-speed-lib.mjs', import.meta.url))),
    harnessVersion: hash(readFileSync(new URL(import.meta.url))), mainScript }
}

export async function keptWorld(file, key, origin, build) {
  if (!file) return build()
  if (existsSync(file)) {
    let saved
    try { saved = JSON.parse(readFileSync(file, 'utf8')) }
    catch (e) { if (!(e instanceof SyntaxError)) throw e }
    const mismatch = Object.keys(key).filter(k => saved?.[k] !== key[k])
    const world = saved?.world
    if (!mismatch.length && world?.storageState?.origins?.length === 1 &&
        saved.worldHash === hash(JSON.stringify(world))) {
      // A port belongs to a run. Playwright restores local storage only at the named origin.
      world.storageState.origins[0].origin = origin
      console.log('Using kept week for ' + key.mainScript)
      return world
    }
    console.log('Rebuilding kept week. Mismatch in ' + (mismatch.join(', ') || 'saved contents') + '.')
  }
  const world = await build()
  writeFileSync(file, JSON.stringify({ ...key, worldHash: hash(JSON.stringify(world)), world }))
  console.log('Kept the new week for ' + key.mainScript)
  return world
}

function randomSource(s) {
  return () => {
    s = (s + 0x6D2B79F5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

async function open(browser, { width, height, timed = false, mainScript }, storageState) {
  const page = await browser.newPage({ viewport: { width, height }, storageState })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  await page.addInitScript({ content: `Math.random = (${randomSource})(${seed}); window.dcSign = ${signDay}; window.dcInstall = digest => (${install})((${versionTools})(digest), ${timed})` })
  await page.goto(process.env.HP_URL)
  if (mainScript && !await page.evaluate(name => [...document.scripts].some(s =>
    s.type === 'module' && s.src.endsWith('/' + name)), mainScript)) throw Error('The preview changed during setup. Run again.')
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForFunction(() => window.fileInput && document.querySelector('#vWeek .day'))
  await page.evaluate(week => { window.loadWeek(week); window.go('editsched') }, WEEK)
  await page.waitForSelector('#eWeek .day [data-beak="0"]', { state: 'attached' })
  await page.evaluate(async source => {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
    try { window.dcInstall((await import(url)).digest) }
    finally { URL.revokeObjectURL(url) }
  }, (await loadCanonical()).source)
  return { page, errors }
}

// The ten people added by seedDemo149 have ids ending in 9. Neither squadron's placeholders are people.
function roster() {
  return Object.fromEntries(Object.entries(window.PEOPLE).filter(([id, p]) => !p.special && !id.endsWith('9')))
}

async function inspect(page) {
  const people = await page.evaluate(roster)
  const snapshot = await page.evaluate(({ table, dates, week }) => {
    const w = window
    function check(place, actual, expected) {
      if (actual !== expected) throw Error(place + ': expected ' + expected + ', found ' + actual + ' (refused or lost row)')
    }
    check('Week', w.CURWEEK, week)
    const mondays = dates.filter((_, i) => i % 7 === 0)
    const inputs = w.INPUTS.filter(r => mondays.includes(w.inputWeekStartISO(r)))
    check('Unique inputs', new Set(inputs.map(r => r.iid)).size, table.inputs)
    const byWeek = mondays.map((monday, i) => {
      const filed = inputs.filter(r => w.inputWeekStartISO(r) === monday)
      check('Inputs from ' + monday, filed.length, table.inputs / table.weeks)
      const spans = filed.filter(r => r.allday)
      check('Several days ' + monday, spans.length, table.spans)
      const sizes = filed.filter(r => r.people.length > 1).map(r => new Set(r.people.map(x => x.p)).size)
      check('Shared ' + monday, sizes.sort((a, b) => a-b).join(), table.shared.join())
      const date = offset => new Date(Date.parse(monday) + offset * 86400000)
        .toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
      const covers = (r, n) => w.inputCoversDate(r, date(n))
      for (const r of spans) {
        const length = Array.from({ length: 10 }, (_, n) => covers(r, n)).filter(Boolean).length
        if (length < 2 || length > 5) throw Error('Wrong length for ' + r.iid)
      }
      check('Kinds ' + monday, [...new Set(spans.map(r => r.type))].sort().join(), 'ATT C,LL,OD')
      check('Crossing ' + monday, spans.filter(r => covers(r, 7)).length, table.crossings)
      const touching = inputs.filter(r => covers(r, 0) || w.inputWeekStartISO(r) === monday).length
      check('Touching ' + monday, touching, filed.length + (i ? table.crossings : 0))
      return { monday, filed: filed.length, touching, spans: spans.length, shared: sizes.length }
    })
    const touching = w.INPUTS.filter(r => w.DAYS.some(d => w.inputCoversDate(r, d.dt)))
    check('Inputs touching this week', touching.length, byWeek.find(r => r.monday === w.weekStartISO()).touching)
    const issues = []
    const days = w.DAYS.map((d, i) => {
      const weekend = i >= table.workdays
      const expected = weekend ? table.weekend : table.weekday
      for (const wave of d.waves) {
        check(d.dt + ' SC', wave.kind === 'sc', weekend)
        check(d.dt + ' in-times', wave.intimes.length, expected.intimes ?? 0)
        check(d.dt + ' traffic', wave.traffic.length, expected.traffic ?? 0)
      }
      if (!weekend) {
        check(d.dt + ' programme group', d.allhands.filter(r =>
          Array.isArray(r.who) && new Set(r.who).size === table.programmeNames).length, 1)
        check(d.dt + ' sim passengers', [...d.sims.amt, ...d.sims.oft].filter(r =>
          new Set(r.pax).size === table.simPassengers && !r.p && !r.w).length, 1)
        const jets = d.waves.flatMap(g => g.formations.flatMap(f => f.aircraft))
        for (const kind of ['tk2', 'tpod', 'nav', 'bombs']) check(d.dt + ' ' + kind, jets.some(a => !!a.opts[kind]), true)
        check(d.dt + ' remarks', jets.some(a => a.rmks.length >= 25), true)
      }
      const versions = w.dayVersions(i).slice(1)
      check(d.dt + ' issues', versions.length, table.issued.includes(i) ? 1 + table.amendments : 0)
      for (const [seq, ver] of versions.entries()) {
        check(d.dt + ' issue number', +ver.split('#')[1], seq)
        const pa = w.daySnapOf(i, ver).pa
        if (!Object.keys(pa).length) throw Error('Empty printed roster on ' + ver)
        issues.push({ day: i, issue: seq, named: Object.fromEntries(Object.entries(pa).map(([id, marks]) =>
          [id, Object.hasOwn(marks, 'archived')])) })
      }
      const counts = {
        waves: d.waves.length, jets: d.waves.flatMap(g => g.formations.flatMap(f => f.aircraft)).length,
        sims: d.sims.amt.length + d.sims.oft.length, duty: d.dutywaves.flatMap(b => b.rows).length,
        programme: d.allhands.length, allAvail: d.allhands.filter(r => r.who === 'allavail').length,
        ground: d.ground.length, notes: d.notes.filter(r => r.t).length,
      }
      for (const [name, value] of Object.entries(counts)) check(d.dt + ' ' + name, value, expected[name] ?? 0)
      return { date: d.dt, ...counts, intimes: d.waves[0].intimes.length, traffic: d.waves[0].traffic.length, issues: versions.length }
    })
    check('Days', days.length, 7)
    return { counts: { days, byWeek, touching: touching.length, outside: w.INPUTS.length - inputs.length },
      days: w.DAYS, issues, inputs, week: w.weekStartISO(), oilFullMin: w.VCONF.oilFullMin }
  }, { table: BUSY, dates, week: WEEK })
  snapshot.counts.people = Object.keys(people).length
  if (snapshot.counts.people !== BUSY.people) throw Error('Expected 61 people in 142, found ' + snapshot.counts.people)
  return { ...snapshot, people }
}

function signDay(i) {
  for (const [role, pid] of Object.entries({ cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })) {
    const select = document.querySelector('#eWeek select[data-signday="' + i + '"][data-sign="' + role + '"]')
    select.value = pid
    if (select.value !== pid || select.disabled) throw Error('Cannot sign ' + role + ' on day ' + i)
    select.dispatchEvent(new Event('change', { bubbles: true }))
  }
}

export async function buildWorld(browser, mainScript) {
  const { page, errors } = await open(browser, { ...pc, mainScript })
  const plan = recipe(await page.evaluate(roster), await page.evaluate(() => window.makeStandalone('sc')))
  await page.evaluate(({ inputs, days }) => {
    const w = window
    for (const [i, row] of inputs.entries()) {
      const n = w.INPUTS.length
      if (!w.fileInput(row) || w.INPUTS.length !== n + 1) throw Error('Input refused at ' + (i + 1) + ' on ' + row.date)
    }
    // Prepare the typed rows in the exposed live model, then commit through the board's command.
    days.forEach((day, i) => Object.assign(w.DAYS[i], day))
    w.afterSchedMutate()
    if (!w.schedBaselineClean()) throw Error('Week command refused')
  }, plan)
  // The bare engine publish helpers don't open a command. Use Edit Schedule's real sign and publish controls.
  for (const di of BUSY.issued) {
    for (let seq = 0; seq <= BUSY.amendments; seq++) {
      if (seq) await page.evaluate(i => {
        if (!window.txtSet('ff:' + i + '.0.0.to', '09:35')) throw Error('Amendment refused on day ' + i)
        window.afterSchedMutate()
      }, di)
      await page.evaluate(signDay, di)
      const button = page.locator(`#eWeek [data-${seq ? 'alpub' : 'beak'}="${di}"]`)
      await button.evaluate(el => el.click())
      const current = await page.evaluate(i => window.dayCurVer(i), di)
      if (!current?.endsWith('#' + seq)) throw Error('Publish refused on day ' + di + ', issue ' + seq)
    }
  }
  // Switch between genuinely different plans on Thursday. Wednesday is signed for AL2
  // so measuring a publish needs no extra signing commands inside a timed round.
  await page.evaluate(() => {
    const w = window
    if (!w.draftDup(3)) throw Error('Cannot prepare second plan')
    w.DAYS[3].waves.reverse()
    w.DAYS[3].allhands.reverse()
    w.DAYS[3].dutywaves.reverse()
    if (!w.txtSet('ff:2.0.0.to', '09:40')) throw Error('Cannot prepare AL2')
    w.afterSchedMutate()
  })
  await page.evaluate(signDay, 2)
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  const snapshot = await inspect(page)
  const storageState = await page.context().storageState()
  if (errors.length) throw Error(errors.join('\n'))
  await page.close()
  return { storageState, snapshot, pilots: plan.pilots }
}

// Nothing is read back from the product store. Initial values come from the reloaded app.
// Keep the stopwatch on both controls too, including journal write, apply and journal removal.
export function install({ slice, version }, timed = false) {
  const now = timed ? () => performance.now() : () => 0
  const journal = 'raptor:__txn'
  // A reserved id in a recognised collection keeps the entire recovery group readable.
  // Only disposable, already-booted tabs ever get these rows.
  const prefix = 'draft-speed:'
  const key = id => 'raptor:settings/' + prefix + id
  const entry = (id, body) => ({ collection: 'settings', id: prefix + id, value: JSON.stringify(body) })
  const nativeSet = Storage.prototype.setItem
  const nativeRemove = Storage.prototype.removeItem
  const previous = new Map()
  const dc = window.dc = { active: false }
  let pending
  dc.reset = () => { dc.writes = []; dc.failure = null; dc.parse = 0; dc.records = [] }

  dc.start = (arm, week, pid, prior, inputs = window.INPUTS, issues = []) => {
    dc.arm = arm
    dc.enabled = arm.startsWith('S')
    dc.week = week
    dc.pid = pid
    dc.index = 'u142:' + week
    dc.latest = prior.latest
    dc.expected = prior.position
    dc.bookmark = 0
    dc.reset()
    window.DAYS.forEach((d, i) => previous.set('day/' + week + '#' + i, slice('day', { d: structuredClone(d) })))
    for (const { day, issue, named } of issues) previous.set('issue/' + week + '#' + day, { issue, named })
    for (const r of window.INPUTS) previous.set('input/' + r.iid, structuredClone(r))
    for (const [id, p] of Object.entries(window.PEOPLE)) previous.set('person/' + id, slice('person', p))
    if (dc.enabled) {
      // A dense, single-week run of positions. Alternate real values and end back at the live
      // day. Each writer edits a separate day. Member edits use the week's actual input rows.
      for (let i = 0; i < prior.position; i++) {
        const schedule = i < prior.daySaves
        const n = schedule ? i : i - prior.daySaves
        const writers = schedule ? prior.editors : prior.members
        const di = n % prior.editors.length % window.DAYS.length
        const record = schedule ? 'day/' + week + '#' + di : 'input/' + inputs[n % inputs.length].iid
        const live = previous.get(record)
        const other = structuredClone(live)
        if (schedule) other.d.waves[0].formations[0].to = '09:45'
        else other.remarks = 'Updated venue'
        const reverse = !schedule || Math.floor(n / writers.length) % 2
        const meta = { record, squadron: 'u142', week, pos: i + 1, pid: writers[n % writers.length],
          at: Date.parse(week) + i * 60000, cmd: schedule ? 'sched.mutate' : 'inputs.write' }
        const row = version(arm, meta, reverse ? other : live, reverse ? live : other)
        localStorage.setItem(key(i + 1), JSON.stringify(row))
      }
      localStorage.setItem(key('counter'), String(prior.position))
      localStorage.setItem(key(dc.index), JSON.stringify(dc.latest))
    }
    const issue = 'issue/' + week + '#2'
    const original = previous.get(issue)
    dc.restoreIssue = () => previous.set(issue, original)
    dc.active = true
  }
  dc.read = (x, reader) => {
    const index = JSON.parse(localStorage.getItem(key(dc.index)))
    // Only this reader writes after setup. The last other save bounds the same day in every round.
    let last = x
    for (const [id, pos] of Object.entries(index)) if (id !== reader) last = Math.max(last, pos)
    const rows = []
    for (let pos = x + 1; pos <= last; pos++) {
      const row = JSON.parse(localStorage.getItem(key(pos)))
      if (row?.pos !== pos) throw Error('Missing prior version ' + pos)
      rows.push(row)
    }
    return rows
  }

  function extra(raw) {
    // Only the stand-in reconstructs the command's rows. Charge the digest, diff, new
    // JSON and journal copy, but account for both layers of JSON parsing separately.
    const start = now()
    const group = JSON.parse(raw)
    for (const e of group) {
      if (e.collection === 'weeks' || e.collection === 'inputs' || e.collection === 'people')
        e.value = JSON.parse(e.value)
    }
    dc.parse += now() - start
    const pos = Number(localStorage.getItem(key('counter'))) + 1
    const at = Date.now()
    const updates = new Map()
    const entries = []
    for (const { collection, id, value } of group) {
      let record, body
      if (collection === 'weeks') {
        const issued = /:is:(\d{4}-\d{2}-\d{2})#(\d+)~\d+$/.exec(id)
        if (issued && value) {
          const di = (Date.parse(issued[1]) - Date.parse(dc.week)) / 86400000
          const pa = (value.snap ?? value).pa
          record = 'issue/' + dc.week + '#' + di
          body = { issue: Number(issued[2]), named: Object.fromEntries(Object.entries(pa).map(([p, marks]) =>
            [p, Object.hasOwn(marks, 'archived')])) }
        } else if (/^(?:u142@)?\d{2}-\d{2}-\d{4}#[0-6]$/.test(id)) {
          // Publishing also writes the day pointer and marks, outside the count slice.
          if (group.some(e => e.collection === 'weeks' && e.id.includes(':is:'))) continue
          record = 'day/' + dc.week + id.slice(-2)
          body = slice('day', value)
        } else continue
      } else if (collection === 'inputs' || collection === 'people') {
        const kind = collection === 'inputs' ? 'input' : 'person'
        record = kind + '/' + id
        body = slice(kind, value)
      } else continue
      const meta = { record, squadron: 'u142', week: dc.week, pos, pid: dc.pid, at, cmd: dc.cmd }
      const row = version(dc.arm, meta, previous.get(record) ?? null, body)
      entries.push(entry(pos + ':' + record, row))
      updates.set(record, body)
    }
    const latest = { ...dc.latest, [dc.pid]: pos }
    if (entries.length) entries.push(entry('counter', pos), entry(dc.index, latest))
    return { entries, updates, latest }
  }
  Storage.prototype.setItem = function (k, v) {
    if (!dc.active || this !== localStorage || k !== journal) return nativeSet.call(this, k, v)
    dc.begin = now()
    pending = null
    try {
      const batch = dc.enabled ? extra(v) : null
      // The app has already serialised its entries. Append only the new entries to avoid
      // charging it twice. No counter, index or before-image advances until apply succeeds.
      const raw = batch?.entries.length ? v.slice(0, -1) + ',' + JSON.stringify(batch.entries).slice(1) : v
      nativeSet.call(this, k, raw)
      dc.raw = raw
      pending = batch
    } catch (e) {
      dc.failure = e.message
      throw e
    }
  }
  Storage.prototype.removeItem = function (k) {
    if (!dc.active || this !== localStorage || k !== journal) return nativeRemove.call(this, k)
    // putMany reaches removal only after every application entry landed.
    if (pending?.entries.length) {
      for (const e of pending.entries) nativeSet.call(this, 'raptor:' + e.collection + '/' + e.id, e.value)
      for (const [record, body] of pending.updates) previous.set(record, body)
      dc.latest = pending.latest
      dc.records = [...pending.updates.keys()]
    }
    nativeRemove.call(this, k)
    dc.writes.push(now() - dc.begin)
    pending = null
  }
}

// All arms start from the same persisted week, each with its own history, indexes and counter.
// Nothing from an S arm, even the growing storage footprint, can leak into a control.
export async function prepare(browser, world, setting, arm) {
  const { page, errors } = await open(browser, setting, world.storageState)
  const restored = await inspect(page)
  if (JSON.stringify(restored.counts) !== JSON.stringify(world.snapshot.counts)) throw Error('Counts changed on reload')
  const mover = restored.inputs.find(r => r.date === restored.days[3].dt && r.type === 'Meeting')
  const group = restored.inputs.find(r => r.date === restored.days[0].dt && r.people.length === BUSY.shared[0])
  const info = { arm, week: restored.week, pilots: world.pilots, iid: mover.iid,
    shared: group.iid, prior: priorDay(restored.people), issues: restored.issues }
  await page.evaluate(async ({ arm, week, iid, shared, pilots, prior, issues }) => {
    const w = window
    const flush = () => w.dispatchEvent(new Event('pagehide'))
    flush()
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const dc = w.dc
    dc.start(arm, week, 'stiff', prior, w.INPUTS.filter(r => w.inputWeekStartISO(r) === week), issues)
    const seat = '0.0.0.0.p'
    const time = 'ff:0.0.0.to'
    const amended = 'ff:1.0.0.to'
    const remark = 'gr:0.' + w.DAYS[0].ground.findIndex(r => !r.src) + '.rmks'
    const original = w.slotVal(seat)
    const other = pilots.findLast(id => id !== original)
    const input = id => w.INPUTS.find(r => r.iid === id)
    const member = input(shared).people.at(-1).p
    const spare = pilots.findLast(id => !input(shared).people.some(p => p.p === id))
    // The board epilogue captures both in-place input edits. A publish uses its own command.
    dc.actions = {
      time: () => w.txtSet(time, w.txtGet(time) === '09:30' ? '09:40' : '09:30'),
      seat: () => w.setSlotVal(seat, w.slotVal(seat) === original ? other : original),
      remark: () => w.txtSet(remark, w.txtGet(remark) === 'Room 1' ? 'Brief in Room 12' : 'Room 1'),
      input: () => {
        const r = input(iid)
        r.date = r.date === w.DAYS[3].dt ? w.DAYS[4].dt : w.DAYS[3].dt
        return true
      },
      shared: () => {
        const person = input(shared).people.at(-1)
        person.p = person.p === member ? spare : member
        return true
      },
      amended: () => w.txtSet(amended, w.txtGet(amended) === '09:35' ? '09:40' : '09:35'),
      plan: () => w.draftSelect(3, w.dayDrafts(3).find(r => r.id !== w.curDraftId(3)).id),
      publish: () => {
        document.querySelector('#eWeek [data-alpub="2"]').click()
        return w.dayCurVer(2)?.endsWith('#2')
      },
    }
    dc.act = kind => {
      dc.cmd = kind === 'publish' ? 'sched.publishAL' : 'sched.mutate'
      if (!dc.actions[kind]()) throw Error(kind + ' refused')
      if (kind !== 'publish') w.afterSchedMutate()
      flush()
    }
    dc.verify = kind => {
      if (dc.failure || dc.writes.length !== 1) throw Error(kind + ': ' + (dc.failure || dc.writes.length + ' journal writes'))
      const group = JSON.parse(dc.raw)
      const id = { input: iid, shared }[kind]
      const day = { amended: 1, publish: 2, plan: 3 }[kind] ?? 0
      const issue = kind === 'publish'
      const entry = group.find(e => id ? e.collection === 'inputs' && e.id === id
        : e.collection === 'weeks' && (issue ? e.id.includes(':is:' + w.dayCurVer(day) + '~') : e.id.endsWith('#' + day)))
      if (!entry?.value) throw Error(kind + ' did not reach the journal')
      const saved = JSON.parse(entry.value)
      const match = {
        time: () => saved.d.waves[0].formations[0].to === w.txtGet(time),
        seat: () => saved.d.waves[0].formations[0].aircraft[0].p === w.slotVal(seat),
        remark: () => saved.d.ground.find(r => !r.src).rmks === w.txtGet(remark),
        input: () => saved.date === input(iid).date,
        shared: () => saved.people.at(-1).p === input(shared).people.at(-1).p && !!saved.endDate,
        amended: () => saved.d.waves[0].formations[0].to === w.txtGet(amended),
        plan: () => saved.cd === w.curDraftId(3) && saved.d.waves[0].label === w.DAYS[3].waves[0].label,
        publish: () => saved.id === w.dayCurVer(day) && Object.keys(saved.snap.pa).length > 0,
      }
      if (!match[kind]()) throw Error('Wrong saved value for ' + kind)
      const record = id ? 'input/' + id : (issue ? 'issue/' : 'day/') + week + '#' + day
      if (dc.enabled && !dc.records.includes(record)) throw Error('Missing version for ' + kind)
    }
    // Restore Wednesday between rounds, outside both clocks. Keep the counted save's
    // position, but measure the same AL1 to AL2 transition on each repetition.
    dc.restore = async () => {
      dc.active = false
      w.undo()
      flush()
      if (!w.dayCurVer(2)?.endsWith('#1')) throw Error('Failed to restore Wednesday AL1')
      // Undo of a publish clears all four signatures. Sign again on the updated day.
      await new Promise(resolve => requestAnimationFrame(resolve))
      w.dcSign(2)
      flush()
      dc.restoreIssue()
      dc.active = true
    }
  }, info)
  const cdp = setting.rate > 1 ? await page.context().newCDPSession(page) : null
  const rate = value => cdp?.send('Emulation.setCPUThrottlingRate', { rate: value })
  // The round starts on the other week. Stage all four isolated tabs together at native
  // speed, then restore the requested processor rate on every tab before any timing.
  async function stage(again) {
    if (again) await rate(1)
    await page.evaluate(async again => {
      if (again) await window.dc.restore()
      if (!window.dayCurVer(2)?.endsWith('#1') || window.signMissing(2).length) throw Error('Wednesday is not ready for AL2')
      window.loadWeek('07/09/2026')
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }, again)
    await rate(setting.rate)
    if (errors.length) throw Error(arm + ': ' + errors.join('\n'))
  }
  return { page, errors, stage }
}

export async function round(page, deadline, timed = true) {
  return page.evaluate(async ({ week, deadline, timed }) => {
    const w = window, dc = w.dc
    const now = timed ? () => performance.now() : () => 0
    const frame = () => new Promise(resolve => requestAnimationFrame(() => resolve(now())))
    const measures = {}
    const draw = async (name, action) => {
      const start = now()
      action()
      const first = await frame()
      const second = await frame()
      measures[name] = second - start
      measures[name + '.frames'] = [first - start, second - first]
    }
    const drawn = () => w.DAYS.every((d, i) =>
      document.querySelector('#eWeek .day[data-day="' + i + '"] .dt')?.textContent.includes(d.dt.replace(/ \d{2}(\d{2})$/, ' $1')))
    if (w.CURWEEK !== '07/09/2026' || !drawn()) throw Error('Did not leave the busy week')
    if (Date.now() >= deadline) return null
    await draw('open', () => w.loadWeek(week))
    if (w.CURWEEK !== week || !drawn()) throw Error('Busy week missing at the second frame')
    // A control makes no read. Include the same clock pair on both controls.
    const t = now()
    const found = dc.enabled && dc.read(dc.bookmark, dc.pid)
    measures.read = now() - t
    if (dc.enabled && found.length !== dc.expected) throw Error('Incomplete day of versions')
    for (const kind of Object.keys(dc.actions)) {
      if (Date.now() >= deadline) return null
      dc.reset()
      if (kind === 'seat' || kind === 'remark') {
        dc.act(kind)
        await frame() // let the preceding flush settle before another pagehide
      }
      else await draw(kind, () => dc.act(kind))
      dc.verify(kind)
      measures[kind + '.write'] = dc.writes[0]
      measures[kind + '.parse'] = dc.parse
    }
    return measures
  }, { week: WEEK, deadline, timed })
}

function shuffled(random) {
  const order = [...arms]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

export async function compareRounds({ setting, seconds, override }, measure, restage) {
  const random = randomSource(seed)
  const samples = Object.fromEntries(arms.map(a => [a, []]))
  const order = []
  const checks = []
  const limit = override ?? 2 * trialLength
  const start = Date.now()
  const stop = start + seconds * 1000
  let summary, stagingMs = 0
  // Only commit an entire four-way comparison, including at the last save of the last tab.
  rounds: for (let i = 0; i <= limit && Date.now() < stop; i++) {
    if (i) {
      const before = Date.now()
      await restage()
      stagingMs += Date.now() - before
    }
    const sequence = shuffled(random)
    const pending = {}
    for (const arm of sequence) {
      if (Date.now() >= stop) break rounds
      const sample = await measure(arm, stop)
      if (!sample || Date.now() >= stop) break rounds
      pending[arm] = sample
    }
    order.push(sequence)
    for (const arm of arms) {
      if (i === 1) samples[arm].pop() // drop warm-up only once there is a replacement
      samples[arm].push(pending[arm])
    }
    summary = summarize(samples, setting.device)
    checks.push({ rounds: samples.S1.length, warmup: !i, unstable: summary.unstable })
  }
  const reason = !order.length ? 'Time limit reached before a complete comparison. No verdict.'
    : order.length <= limit ? 'Time limit reached. Only complete rounds included.' : 'Round target reached.'
  return { setting, rounds: samples.S1.length, coldOnly: order.length === 1, reason, order, checks, samples,
    budgetSeconds: seconds, roundsSeconds: (Date.now() - start) / 1000, stagingSeconds: stagingMs / 1000, ...summary }
}

async function runSetting(browser, world, options, mainScript) {
  const pages = {}
  const stage = again => Promise.all(arms.map(arm => pages[arm].stage(again)))
  try {
    await Promise.all(arms.map(async arm => {
      pages[arm] = await prepare(browser, world, { ...options.setting, timed: true, mainScript }, arm)
    }))
    await stage(false)
    const setupSeconds = process.uptime()
    console.log('Setup took ' + setupSeconds.toFixed(2) + ' s. Starting rounds with a ' + options.seconds + ' s limit.')
    const result = await compareRounds(options, async (arm, stop) => {
      const { page, errors } = pages[arm]
      const sample = await round(page, stop)
      if (errors.length) throw Error(arm + ': ' + errors.join('\n'))
      return sample
    }, () => stage(true))
    return { ...result, setupSeconds }
  } finally {
    await Promise.all(Object.values(pages).map(({ page }) => page.close()))
  }
}

function printSetting({ setting, rounds, coldOnly, reason, metrics, unstable, roundsSeconds, budgetSeconds, stagingSeconds }) {
  console.log(setting.device + ' rounds took ' + roundsSeconds + ' s (budget ' + budgetSeconds +
    ' s, including ' + stagingSeconds + ' s between rounds).')
  console.log(setting.width + 'px, ' + rounds + ' complete rounds per arm used, ms. ' + reason)
  if (!rounds) return
  if (coldOnly) console.log('Only the cold round fit. No warmed measurements.')
  else if (rounds < 2 * trialLength) console.log('Fewer than two complete trials.')
  if (rounds <= trialLength) console.log('No between-trial spread can be inferred.')
  if (unstable.length) console.log('Unresolved OFF differences over 10% for ' + unstable.join(', '))
  const readings = []
  const comparisons = []
  for (const [metric, data] of Object.entries(metrics)) {
    for (const [arm, { median, minMedian, spread }] of Object.entries(data.arms)) {
      const raw = data.asMeasured[arm]
      readings.push({ metric, arm, median, minMedian, spread, parseMedian: data.parse?.[arm].median,
        measuredMedian: raw.median, measuredMinMedian: raw.minMedian, measuredSpread: raw.spread })
    }
    for (const statistic of ['median', 'minMedian']) {
      for (const [arm, r] of Object.entries(data[statistic])) {
        const raw = r.asMeasured
        comparisons.push({ metric, statistic, arm, OFFmean: r.baseline, noise: r.noise,
          ceiling: r.ceiling, addedMs: r.added, underCeiling: r.underCeiling, insideNoise: r.insideNoise,
          measuredAddedMs: raw.added, measuredUnderCeiling: raw.underCeiling, measuredInsideNoise: raw.insideNoise })
      }
    }
  }
  console.table(readings)
  console.table(comparisons)
}

async function main() {
  requireExclusive('node scripts/handpass/draft-count-speed.mjs')
  const options = runOptions(process.env)
  const { setting, seconds, override } = options
  const { HP_URL, DC_OUT, DC_WORLD, CHROMIUM_PATH } = process.env
  if (!HP_URL || !DC_OUT) throw Error('Set HP_URL to the local production preview and DC_OUT to a JSON file.')
  if (!['localhost', '127.0.0.1', '[::1]'].includes(new URL(HP_URL).hostname)) throw Error('Use a local preview.')
  if (DC_WORLD && resolve(DC_WORLD) === resolve(DC_OUT)) throw Error('Use separate files for DC_WORLD and DC_OUT.')
  console.log(setting.device + ' setup. Rounds budget ' + seconds + ' s. Five-minute limit including setup and shutdown.')
  const key = await worldKey(HP_URL)
  const chromiumPath = CHROMIUM_PATH || '/opt/pw-browsers/chromium'
  const browser = await chromium.launch({ headless: true, ...(existsSync(chromiumPath) ? { executablePath: chromiumPath } : {}) })
  try {
    const world = await keptWorld(DC_WORLD, key, new URL(HP_URL).origin, () => buildWorld(browser, key.mainScript))
    const { counts } = world.snapshot
    console.table(counts.days)
    console.table(counts.byWeek)
    console.log({ people: counts.people, touching: counts.touching, outsideTrial: counts.outside })
    const sizes = measureSizes(world.snapshot, world.pilots, (await loadCanonical()).digest)
    const method = [
      'Judge each save on .write, the synchronous store block from journal write through removal, including numbering, digest, hash and extra rows. The immediate flush omits the usual 300 ms wait.',
      'Fixed ceilings on added store time in ms. PC ' + BUSY.ceiling.pc + ', phone ' + BUSY.ceiling.phone + ' (one frame). Painted times to the second frame are supporting evidence only. They move in steps of a frame. Seat and remark have write figures only.',
      'Read runs after the week is on screen. Read the index, fetch and parse ' + BUSY.daySaves + ' day and ' + BUSY.inputSaves + ' input versions since yesterday. OFF times the empty clock pair.',
      'Added ms = arm minus OFF mean, deducting journal parsing per sample. Measured figures include that parsing. Inside noise when absolute added time is at most the OFF gap, before rounding. Zero may be below clock resolution.',
      'Shuffled sequential rounds. Exclude order[0] as warm-up unless only the cold round fits. Median, lowest trial median and spread of trial medians in ms. Trials of ' + trialLength + ' rounds, last may be shorter.',
      setting.device + ': aim for ' + (override ?? 2 * trialLength) + ' rounds after warm-up within ' + seconds +
        ' seconds after setup. Keep the 10% OFF limit throughout. Five minutes maximum in all.',
      'Between rounds, restore Wednesday and draw the other week together on all tabs at normal speed. All finish and resume the selected speed before the next measured open.',
      'Database trial only, no concurrency timed here. Peak ' + BUSY.peak + ' saves per second across ' + BUSY.squadrons + ' squadrons (' + BUSY.editors + ' editors and ' + BUSY.members + ' members each), stress ' + BUSY.stress + '.',
    ]
    console.log(method.join('\n'))
    console.log('Sizes in bytes', JSON.stringify(sizes, null, 2))
    const result = await runSetting(browser, world, options, key.mainScript)
    const duration = process.uptime().toFixed(2) + ' seconds including setup.'
    writeFileSync(DC_OUT, JSON.stringify({ method, seed, override, workload: BUSY, counts, sizes,
      [setting === pc ? 'desktop' : 'mobile']: result, duration }, null, 2) + '\n')
    if (!result.rounds) process.exitCode = 1
    printSetting(result)
    console.log(duration)
  } finally {
    await browser.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // The rounds deadline cannot interrupt a hung Playwright call. Keep this independent
  // stop armed through browser.close and finishWalk, counting startup too.
  setTimeout(() => {
    writeSync(2, 'Five-minute total limit reached. Stopping the speed harness.\n')
    process.exit(1)
  }, Math.max(0, 300000 - process.uptime() * 1000))
  try { await main() }
  catch (e) { console.error(e); process.exitCode = 1 }
  await finishWalk()
}
