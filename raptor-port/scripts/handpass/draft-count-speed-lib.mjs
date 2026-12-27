// Chat 498's busy week. Counts are per day unless stated otherwise.
export const BUSY = {
  people: 61, // 142's seed, close to the owner's 60. Exclude 149 and placeholders.
  workdays: 5, // Monday through Friday carry flying and normal edits.
  weekday: {
    waves: 3, jets: 18, // Two formations of three per wave, against eight jets in the demo.
    intimes: 2, traffic: 2, // Per wave, exercising both lists.
    sims: 10, duty: 14, // At or above twice the quieter demo days.
    programme: 10, allAvail: 1, // Full list including a crowd resolved by the app.
    ground: 12, notes: 4, // Include landed requests and written instructions.
  },
  programmeNames: 12, simPassengers: 8, // Long crew lists enlarge both the day and its digest.
  weekend: { waves: 1, jets: 4, duty: 4, ground: 2, sims: 0, programme: 0, notes: 0 }, // SC, two main and two spare crews.
  inputs: 300, weeks: 5, // Two back, loaded, two ahead. 60 new filings per week.
  spans: 10, shared: [4, 5, 6, 7, 12], crossings: 1, // Several days, long rows and a carry into Monday.
  issued: [1, 2], amendments: 1, // Keep Tuesday and Wednesday at ORIG plus AL1 in the browser.
  issuesPerDay: 3, // Size a full working week at ORIG plus two amendments per weekday.
  daySaves: 300, lowDaySaves: 120, // About 86 names and 230 typed boxes per weekday. Low case for sizes only.
  editors: 3, inputSaves: 40, // Three schedulers on separate days, plus members editing inputs.
  squadrons: 2, members: 2, peak: 10, stress: 20, // One save each in a second, then two. Database trial only.
  advance: 100, // One version each for inputs filed up to six months ahead, beyond these five weeks.
  ceiling: { pc: 4, phone: 16 }, // Added store time in ms. Allow one phone frame, a quarter on the PC.
  owed: 5, // A small backlog of changes to earned leave settings.
}
export const WEEK = '14/09/2026' // A blank week, away from the demo's own filings.
export const dates = Array.from({ length: BUSY.weeks * 7 }, (_, i) =>
  new Date(Date.UTC(2026, 7, 31 + i)).toISOString().slice(0, 10))
const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
const clock = minutes => new Date(minutes * 60000).toISOString().slice(11, 16)
const span = (start, length) => ({ str: clock(start), end: clock(start + length) })
const label = iso => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export function recipe(people, sc) {
  const active = Object.keys(people).filter(id => !people[id].archived && !people[id].san && !people[id].pers)
  const pilots = active.filter(id => people[id].seat === 'FCP')
  const rear = active.filter(id => people[id].seat === 'RCP')
  const at = (a, i) => a[i % a.length]
  const perDay = BUSY.inputs / BUSY.weeks / BUSY.workdays
  const landed = perDay / 2
  const inputs = []
  for (let week = 0; week < BUSY.weeks; week++) {
    const start = week * 7
    // Use separate people for overlapping absences. Keep the six landed requests per weekday.
    let first = 0
    for (let n = 0; n < BUSY.spans; n++) {
      const crossing = n >= BUSY.spans - BUSY.crossings
      const length = crossing ? 4 : 2 + n % 4
      const di = crossing ? 4 : n % (6 - length)
      const count = BUSY.shared[n] ?? 1
      const people = list(count, k => ({ p: at(active, first + k) }))
      first += count
      const type = count > 1 ? 'OD' : n % 2 ? 'LL' : 'ATT C'
      const end = new Date(Date.parse(dates[start + di]) + (length - 1) * 86400000)
      inputs.push({ date: label(dates[start + di]), endDate: label(end), yr: 2026, people,
        by: people[0].p, modBy: people[0].p, mod: '2026-08-24', allday: true, type, remarks: type === 'OD' ? 'Overseas duty' : type })
    }
    for (let di = 0; di < BUSY.workdays; di++) {
      for (let n = 0; n < perDay - BUSY.spans / BUSY.workdays; n++) {
        const p = at(active, first + n)
        const s = 480 + 40 * n
        inputs.push({
          date: label(dates[start + di]), yr: 2026, people: [{ p }], by: p, modBy: p, mod: '2026-08-24',
          allday: false, s, e: s + 40, remarks: 'Room ' + (n + 1),
          ...(n < landed ? { type: ['Meeting', 'Training', 'Appointment'][n % 3] } : { type: 'Other', goes: 'u' }),
        })
      }
    }
  }
  const days = list(7, di => {
    const weekend = di >= BUSY.workdays
    const t = weekend ? BUSY.weekend : BUSY.weekday
    const who = n => at(active, n + di * 5)
    const crew = n => ({ p: at(pilots, n + di), w: at(rear, n + di) })
    const waves = list(t.waves, g => {
      if (weekend) {
        const f = structuredClone(sc.formations[0])
        f.aircraft.forEach((a, i) => Object.assign(a, crew(i)))
        return { ...sc, formations: [f] }
      }
      const start = 570 + g * 210
      const perFormation = t.jets / t.waves / 2
      return {
        label: ['AM', 'PM', 'Late'][g], night: false,
        intimes: list(t.intimes, i => clock(start - 170 + 10 * i) + (i ? ' in time VL' : ' in time BR')),
        traffic: list(t.traffic, i => clock(start + 20 * i) + ' Training area ' + (i + 1)),
        formations: list(2, j => ({
          cs: j ? 'VL' : 'BR', msn: j ? 'BFM' : 'AD', to: clock(start + 15 * j), ld: clock(start + 80 + 15 * j),
          aircraft: list(perFormation, k => ({
            ...crew((g * 2 + j) * perFormation + k), area: j ? 'NORTH' : 'SOUTH',
            // Same stores and range of remark lengths as the second demo week.
            rmks: ['1B: BFM-4', '2A: OCU CREW SOLO', '1B: ACM // TIGHT TURN OFF WAVE 1'][k],
            opts: { tk2: k !== 1, tpod: k === 0, nav: k === 2, bombs: !j && !k ? '2 X GBU-12' : '' },
          })),
        })),
      }
    })
    const sim = i => ({ ...span(450 + (i % 5) * 100, 90), ...(i ? crew(t.jets + i) : { pax: list(BUSY.simPassengers, who) }), label: 'EP-' + (i + 1), rmks: 'Check ride' })
    return {
      waves, sims: { amt: list(t.sims / 2, sim), oft: list(t.sims / 2, i => sim(i + t.sims / 2)) },
      dutywaves: list(2, j => ({ label: j ? 'PM' : 'AM', rows: list(t.duty / 2, i => ({
        ...span(420 + j * 360, 360), role: ['OPS O', 'LOG CELL', 'SUP', 'SOF', 'STBY', 'WX', 'DESK'][i], id: who(32 + i + 7 * j),
      })) })),
      allhands: list(t.programme, i => ({
        ...span(420 + i * 60, 30), prog: i ? 'Brief ' + i : 'Mass brief', who: i === 1 ? list(BUSY.programmeNames, who) : i ? who(i) : 'allavail',
      })),
      ground: list(t.ground - (weekend ? 0 : landed), i => ({
        ...span(510 + 60 * i, 45), prog: 'SODB ' + (i + 1), who: who(20 + i), rmks: 'Room ' + (i + 1),
      })),
      notes: list(t.notes, i => ({ t: ['Check weather before brief', 'Review crew changes', 'Confirm stores', 'Late recovery'][i] })),
    }
  })
  return { days, inputs, pilots }
}

// Sent as one self-contained function to the browser. The size report uses the same encoder.
export function versionTools(digest) {
  const fields = ['notes', 'allhands', 'waves', 'sims', 'dutywaves', 'ground',
    'simnotes', 'prognotes', 'dutynotes', 'grndnotes', 'npub', 'oild']
  function slice(kind, row) {
    if (!row) return null
    if (kind === 'day') {
      const d = {}
      for (const key of fields) if (Object.hasOwn(row.d, key)) d[key] = row.d[key]
      return row.wo ? { d, wo: row.wo } : { d }
    }
    if (kind === 'person') {
      const san = [...(row.sanWas || [])]
      if (row.san) san.push([row.sanFrom || null, null])
      return { q: row.q ?? null, seat: row.seat ?? null, pers: !!row.pers, sxo: !!row.sxo, archived: !!row.archived, san }
    }
    return row // §5.1 permits the entire input. Issue bodies are already projected.
  }
  function changes(before, after) {
    const delta = []
    function visit(a, b, addr) {
      if (a === b) return
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) {
        delta.push({ addr, from: a, to: b })
      } else if (Array.isArray(a)) {
        // Walk in application order so one insertion does not rewrite all the rows after it.
        let i = 0, j = 0
        while (i < a.length || j < b.length) {
          const path = [...addr, j]
          if (j === b.length || (i < a.length && b[j]?.rid && a[i]?.rid !== b[j].rid &&
            a.slice(i + 1).some(r => r?.rid === b[j].rid))) delta.push({ addr: path, from: a[i++] })
          else if (i === a.length || (a[i]?.rid && a[i].rid !== b[j]?.rid)) delta.push({ addr: path, to: b[j++] })
          else visit(a[i++], b[j++], path)
        }
      } else {
        for (const k of Object.keys(a)) visit(a[k], b[k], [...addr, k])
        for (const k of Object.keys(b)) if (!Object.hasOwn(a, k)) visit(undefined, b[k], [...addr, k])
      }
    }
    visit(before, after, [])
    return delta
  }
  function version(arm, meta, before, after) {
    // digest returns the full sorted text. Both shapes pay for it and the same fixed-width hash.
    const json = after && meta.record.startsWith('day/')
      ? digest(after.d, Number(meta.record.split('#')[1])) : JSON.stringify(after)
    let sum = 0
    for (let i = 0; i < json.length; i++) sum = Math.imul(31, sum) + json.charCodeAt(i) | 0
    const dg = (sum >>> 0).toString(16).padStart(8, '0')
    return arm === 'S1' ? { ...meta, dg, body: after } : { ...meta, dg, changes: changes(before, after) }
  }
  return { slice, changes, version }
}

export function applyChanges(before, delta) {
  let out = structuredClone(before)
  for (const { addr, from, to } of delta) {
    if (!addr.length) { out = to; continue }
    const box = addr.slice(0, -1).reduce((v, k) => v[k], out)
    const key = addr.at(-1)
    if (Array.isArray(box) && from === undefined) box.splice(key, 0, to)
    else if (Array.isArray(box) && to === undefined) box.splice(key, 1)
    else if (to === undefined) delete box[key]
    else box[key] = to
  }
  return out
}

export const bytes = obj => Buffer.byteLength(JSON.stringify(obj))
// One working day's save order, shared across editors and members.
export function priorDay(people) {
  const ids = Object.keys(people)
  const editors = ids.filter(id => people[id].quals?.sched && !people[id].archived).slice(0, BUSY.editors)
  const members = ids.filter(id => !people[id].quals?.sched && !people[id].archived)
  if (editors.length !== BUSY.editors || !members.length) throw Error('Too few writers for the stated workload')
  const latest = {}
  let position = 0
  for (let i = 0; i < BUSY.daySaves; i++) latest[editors[i % editors.length]] = ++position
  for (let i = 0; i < BUSY.inputSaves; i++) latest[members[i % members.length]] = ++position
  return { latest, position, editors, members, daySaves: BUSY.daySaves }
}

export function retained(sizes, daySaves = BUSY.daySaves) {
  const week = BUSY.workdays * (daySaves * sizes.day + BUSY.inputSaves * sizes.input + BUSY.issuesPerDay * sizes.issue)
  const peopleOnce = BUSY.people * sizes.person
  const peakSecond = BUSY.squadrons * (BUSY.editors * sizes.day + BUSY.members * sizes.input)
  const fiveWeeks = week * BUSY.weeks + peopleOnce
  const sixMonthsAhead = BUSY.advance * (sizes.filing ?? sizes.input)
  return { week, peopleOnce, peakSecond, stressSecond: peakSecond * BUSY.stress / BUSY.peak,
    loadedOnly: week + peopleOnce, withTwoBack: week * 3 + peopleOnce, fiveWeeks, sixMonthsAhead,
    includingAdvance: fiveWeeks + sixMonthsAhead }
}

export function median(values) {
  if (!values.length) throw Error('Empty sample')
  const sorted = [...values].sort((a, b) => a - b)
  return (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2
}
export const trialLength = 3
export function stats(values) {
  const trials = []
  for (let i = 0; i < values.length; i += trialLength) trials.push(median(values.slice(i, i + trialLength)))
  const minMedian = Math.min(...trials)
  return { median: median(values), minMedian, spread: Math.max(...trials) - minMedian, trials }
}
export function comparison(off1, off2, value, ceiling) {
  const baseline = (off1 + off2) / 2
  const noise = Math.abs(off1 - off2)
  const added = value - baseline
  return { baseline, noise, added, insideNoise: Math.abs(added) <= noise,
    ...(ceiling === undefined ? {} : { ceiling, underCeiling: added <= ceiling }) }
}

export function summarize(samples, device = 'pc') {
  const metrics = {}
  const unstable = []
  for (const [name, value] of Object.entries(samples['OFF-1'][0])) {
    if (Array.isArray(value) || name.endsWith('.parse')) continue
    const ceiling = name.endsWith('.write') ? BUSY.ceiling[device] : undefined
    const parseKey = name.split('.')[0] + '.parse'
    const summarizeArms = fn => Object.fromEntries(Object.entries(samples).map(([arm, rows]) => [arm, stats(rows.map(fn))]))
    const asMeasured = summarizeArms(r => r[name])
    const arms = summarizeArms(r => r[name] - (r[parseKey] ?? 0))
    function compare(key) {
      const vsOff = (data, arm) => comparison(data['OFF-1'][key], data['OFF-2'][key], data[arm][key], ceiling)
      const both = arm => ({ ...vsOff(arms, arm), asMeasured: vsOff(asMeasured, arm) })
      return { S1: both('S1'), S2: both('S2') }
    }
    const median = compare('median')
    // OFF does no index read. Its empty clock pair cannot set the round count.
    if (name !== 'read' && median.S1.noise > median.S1.baseline / 10) unstable.push(name)
    metrics[name] = { arms, asMeasured, ...(Object.hasOwn(samples['OFF-1'][0], parseKey)
      ? { parse: summarizeArms(r => r[parseKey]) } : {}), median, minMedian: compare('minMedian') }
  }
  return { metrics, unstable }
}

// Size actual rows with one representative change apiece. The issue list is read from the
// issued snapshots, including who was named and who appeared only through ALL AVAIL.
export function measureSizes({ days, inputs, people, issues, week, oilFullMin }, pilots, digest) {
  const { slice, version } = versionTools(digest)
  const samples = { S1: {}, S2: {} }
  const edits = { S1: {}, S2: {} }
  const pos = BUSY.weeks * BUSY.workdays * (BUSY.daySaves + BUSY.inputSaves)
  const at = Date.parse(week)
  const pid = 'stiff'
  const { editors } = priorDay(people)
  const editor = day => editors[day % editors.length]
  function add(kind, id, before, after, cmd, author = pid, monday = week, edit = kind) {
    const record = (kind === 'filing' ? 'input' : kind) + '/' + id
    const meta = { record, squadron: 'u142', week: monday, pos, pid: author, at, cmd }
    for (const [arm, rows] of Object.entries(samples)) {
      const size = bytes(version(arm, meta, before, after))
      ;(rows[kind] ??= []).push(size)
      // Keep weekend rows in the overall distribution, never as examples of a working-day edit.
      if (edit) (edits[arm][edit] ??= []).push(size)
    }
  }
  for (const [i, d] of days.entries()) {
    const old = slice('day', { d })
    for (const [kind, edit] of Object.entries({
      [i === 1 ? 'amended' : 'time']: r => { r.d.waves[0].formations[0].to = '09:40' },
      seat: r => { r.d.waves[0].formations[0].aircraft[0].p = pilots.at(-1) },
      remark: r => { r.d.ground.find(g => !g.src).rmks = 'Brief in Room 12' },
      ...(i === 3 ? { plan: r => { r.d.waves.reverse(); r.d.allhands.reverse(); r.d.dutywaves.reverse() } } : {}),
    })) {
      const next = structuredClone(old)
      edit(next)
      add('day', week + '#' + i, old, next, 'sched.mutate', editor(i), week, i < BUSY.workdays ? kind : null)
    }
  }
  const calendar = new Map(dates.map((date, i) => [label(date), i]))
  for (const r of inputs) {
    const i = calendar.get(r.date)
    if (i === undefined) throw Error('Input outside the trial calendar: ' + r.date)
    const monday = dates[i - i % 7]
    add('filing', r.iid, null, r, 'inputs.write', r.by, monday)
    const shared = r.people.length > 1
    const after = shared ? { ...r, people: r.people.slice(0, -1) }
      : r.endDate ? { ...r, remarks: 'Updated' } : { ...r, date: label(dates[i + 1]) }
    add('input', r.iid, r, after, 'inputs.write', r.by, monday, shared ? 'shared' : 'input')
  }
  for (const [id, p] of Object.entries(people)) {
    const marks = slice('person', p)
    add('person', id, { ...marks, sxo: !marks.sxo }, marks, 'people.edit')
  }
  const last = new Map()
  for (const { day, issue, named } of issues) {
    const next = { issue, named }
    add('issue', week + '#' + day, last.get(day) ?? null, next, issue ? 'sched.publishAL' : 'sched.approve', editor(day), week, 'publish')
    last.set(day, next)
  }
  const arms = {}
  for (const [arm, data] of Object.entries(samples)) {
    const perVersion = {}
    for (const [k, sizes] of Object.entries(data)) perVersion[k] = { median: median(sizes), largest: Math.max(...sizes) }
    const estimate = (key, rate) => retained(Object.fromEntries(Object.entries(perVersion).map(([k, v]) => [k, v[key]])), rate)
    const perEdit = Object.fromEntries(Object.entries(edits[arm]).map(([k, sizes]) => [k, median(sizes)]))
    arms[arm] = { perVersion, edits: perEdit, atMedian: estimate('median'), atLargest: estimate('largest'),
      low: { daySaves: BUSY.lowDaySaves, atMedian: estimate('median', BUSY.lowDaySaves), atLargest: estimate('largest', BUSY.lowDaySaves) } }
  }
  const positions = Object.fromEntries(dates.map(d => [d, pos]))
  const bookmark = { pid, days: { u142: positions }, item: Object.fromEntries(inputs.map(r => [r.iid, pos])) }
  const first = bytes(bookmark)
  bookmark.issued = { u142: positions }
  const second = bytes(bookmark)
  const marks = ['q', 'seat', 'pers', 'sxo', 'archived', 'san']
  bookmark.seen = Object.fromEntries(Object.keys(people).map(id => [id, Object.fromEntries(marks.map(m =>
    [m, [m === 'san' ? [dates[0], dates.at(-1), pos] : [null, null, pos]]]))]))
  const owed = list(BUSY.owed, i => ({
    setting: 'oilFullMin', from: oilFullMin + i, to: oilFullMin + i + 1, pid, at: at + i * 60000, pos: pos + i,
  }))
  return {
    ...arms, issuesPerWeek: BUSY.workdays * BUSY.issuesPerDay, bookmark: { first, secondPosition: second - first, seen: bytes(bookmark) - second, total: bytes(bookmark) },
    owedOil: bytes(owed),
    basis: 'UTF-8 JSON values only, one squadron over five weeks plus 100 initial input filings up to six months ahead. 300 scheduler and 40 member saves per weekday plus 15 issues per week. Low case 120 scheduler saves. Peak second across two squadrons: three editors and two members each, then twice that load. One person version per person. Edit sizes are medians by edit, using only the weekdays carrying each schedule edit, including a three-list plan switch. Bookmark covers 35 days, 300 inputs and six marks each. Excludes indexes, keys and database overhead.',
  }
}
