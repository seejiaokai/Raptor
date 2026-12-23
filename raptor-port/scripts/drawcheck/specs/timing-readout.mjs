// Timing (D2483), the five approved pictures and the reconstruction beside them.
// Record with replay.mjs (see its header). Check from raptor-port:
// node scripts/drawcheck/check.mjs scripts/drawcheck/specs/timing-readout.mjs --dist dist --out <new folder>
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pictureDiff } from '../lib.mjs'

const root = fileURLToPath(new URL('../../../docs/mock/2026-11-24-timing-readout/', import.meta.url))
const records = join(root, 'drawcheck')
const script = 'docs/mock/2026-11-24-timing-readout/replay.mjs'
const win = '#timingRoot > .floatwin.timingwin[data-winid="timing"]'
const bar = win + ' > .win-bar'
const title = bar + ' > .win-ttl'
const copy = bar + ' > .win-tools > button.abtn'
const close = bar + ' > button.win-x'
const body = win + ' > .win-body'
const list = body + ' > .tm-body'
const pill = '#timingRoot > button.abtn.timing-pill'
const word = id => `[data-timing-word="${id}"]`

const part = (name, label, build, check, rel, source = name) =>
  ({ name, label, draw: '#drawing-' + source, build, check, rel })
const box = ['place', 'size']
const surface = [...box, 'fill', 'edge', 'corners', 'ring']
const words = ['words-place', 'colour', 'letters', 'text']
const button = [...surface, 'words-x', ...words]
const folded = [part('pill', 'Folded Timing button', pill, button)]

// Both words share one text run. Even plain spans change the phone's subpixel
// rounding. Measure the ranges in place, without splitting or replacing text.
export function foldedWords(el) {
  const node = el.firstChild
  if (el.childNodes.length !== 1 || node.nodeType !== Node.TEXT_NODE || !node.data.includes(' ')) {
    throw Error('Expected the folded name and duration on one line.')
  }
  const box = el.getBoundingClientRect()
  const split = node.data.indexOf(' ')
  function measure(start, end) {
    const range = document.createRange()
    range.setStart(node, start)
    range.setEnd(node, end)
    const [r, extra] = range.getClientRects()
    if (!r || extra) throw Error('The folded reading wrapped or disappeared.')
    return { text: range.toString(), x: r.x - box.x, y: r.y - box.y, w: r.width, h: r.height }
  }
  const name = measure(0, split), duration = measure(split + 1, node.length)
  return { name, duration, offset: duration.y + duration.h / 2 - name.y - name.h / 2 }
}

const sections = [
  ['startup', 'Start-up', [
    ['site', 'Site answered'], ['app', 'App loaded'], ['signin-shown', 'Sign-in shown'],
    ['week', 'Sign in pressed → week shown'],
  ]],
  ['pages', 'Pages opened', [
    ['view', 'View-only Sched'], ['leave', 'Leave War'], ['edit', 'Edit Schedule'],
  ]],
  ['computer', 'This computer', [
    ['freezes', 'Brief freezes'], ['longest', 'Longest freeze'], ['files', 'App files used'],
    ['kept', 'Kept from an earlier visit'], ['processor', 'Processor · memory'], ['screen', 'Screen · browser'],
  ]],
]

function openParts(copied) {
  const parts = [
    part('window', 'Timing window', win, surface),
    part('bar', 'Title bar', bar, surface, 'window'),
    part('bar-line', 'Line under the title', bar + '[data-line="solid"]', ['edge'], 'window', 'bar'),
    part('grip', 'Six-dot grip', bar + ' > .win-grip', [...box, ...words], 'bar'),
    part('title-block', 'Title and subtitle', title, box, 'bar'),
    part('title', 'Timing', word('title'), words, 'title-block'),
    part('subtitle', 'Why Timing is shown', title + ' > small', [...box, ...words], 'title-block'),
    part('copy', copied ? 'Copied' : 'Copy all', copy, button, 'bar'),
    part('copy-words', 'Copy button words', copy, words, 'copy', 'copy'),
    part('close', 'Fold button', close, button, 'bar'),
    part('close-mark', 'Fold cross', close, words, 'close', 'close'),
    part('scroll-body', 'Scrolling area', body, surface, 'window'),
    part('list', 'Readings', list, [...box, 'fill'], 'scroll-body'),
  ]
  sections.forEach(([section, heading, rows], s) => {
    const group = `${list} > div:nth-child(${s + 1})`
    parts.push(part(section, heading, group, [...box, 'fill'], 'list'),
      part(section + '-heading', heading + ' heading', group + ' > .tm-h', [...box, ...words], section))
    rows.forEach(([id, label], i) => {
      const selector = `${group} > .tm-r:nth-child(${i + 2})`
      const row = id + '-row', name = id + '-label', figure = id + '-value'
      const line = id === 'week' ? 'dashed' : 'solid'
      const tagged = section === 'pages'
      parts.push(
        part(row, label + ' row', selector, [...box, 'fill', 'corners'], section),
        part(id + '-line', label + ' ' + line + ' line', selector + `[data-line="${line}"]`, ['place', 'width', 'edge'], section, row),
        part(name, label, tagged ? word(name) : selector + ' > span', words, row),
        part(figure, label + ' figure', selector + ' > b', words, row),
        part(id + '-baseline', label + ' figure against label', selector + ' > b', ['words-y'], name, figure),
      )
      if (tagged) {
        const tag = selector + ' > span > i'
        parts.push(part(id + '-tag', label + ' tag', tag, words, row),
          part(id + '-tag-line', label + ' tag against label', tag, ['words-y'], name, id + '-tag'))
      }
    })
  })
  return parts
}

// The generic runner only warns on an unmatched replay. Refuse even a previously
// matched record if its saved screen no longer agrees with the approved original.
async function verifyRecord(page, id, phone, parts) {
  const record = JSON.parse(readFileSync(join(records, id + '.json'), 'utf8'))
  const picture = id + '.png'
  if (record.state !== id || record.drawing?.shot !== id || record.drawing.script !== script ||
      record.approved?.picture !== picture || record.approved.identical !== true) {
    throw Error('The replay was not verified against ' + picture + '.')
  }
  const [w, h, scale] = phone ? [390, 844, 3] : [1366, 768, 2]
  if (record.viewport.w !== w || record.viewport.h !== h || record.dpr !== scale ||
      record.scroll.x !== 0 || record.scroll.y !== 0) throw Error('Wrong drawing size or scroll position.')
  for (const { name } of parts) {
    const p = record.parts[name]
    if (!p?.found || p.count !== 1) throw Error('Missing or ambiguous drawing part ' + name + '.')
    if (name.endsWith('-value') && p.look.align !== 'right') throw Error('Expected a right-aligned figure for ' + name + '.')
  }
  const diff = await pictureDiff(page.context().browser(), join(root, 'img', picture), join(records, picture), 24)
  if (!diff.same || diff.size[0] !== w * scale || diff.size[1] !== h * scale) {
    throw Error('The recorded screen does not match ' + picture + '.')
  }
  return record
}

// Stable stopwatch inputs, like the ordinary example in timingtext.test.ts.
// The real ?timing entry point still determines the starting mode. Pass only
// the read callback to the component differently. No change to files on disk,
// markup, copy handler, styling, window or the app's formatting of the readings.
const example = {
  site: 300, app: 812, first: { screen: 'signin', t: 840 }, signin: 1700,
  pages: [
    { name: 'View-only Sched', first: false, ms: 912, downloaded: 0 },
    { name: 'Leave War', first: true, ms: 1084, downloaded: 140288 },
    { name: 'Edit Schedule', first: true, ms: 806, downloaded: 0 },
  ],
  freezes: { supported: true, n: 14, total: 3240, max: 610 },
  files: { supported: true, n: 14, bytes: 831488, kept: 0, asked: 0 },
  env: { browser: { name: 'Edge', version: '131' }, cores: 4, memGB: 8, screen: '1366×768',
    window: '1366×657', scale: 1, openFor: 240000 },
}

async function supplyReadings(page) {
  // Import the unmodified build through serveDist with a query to avoid routing it twice.
  await page.route(/\/timingwindow-[^/?]+\.js$/, route => route.fulfill({
    contentType: 'text/javascript',
    body: `
      import { startTimingReadout as start } from '${new URL(route.request().url()).pathname}?original'
      export function startTimingReadout(parts) {
        const React = { ...parts.React, createElement(type, props, ...children) {
          if (typeof props?.read === 'function' && typeof props?.version === 'function') {
            props = { ...props, read: () => (${JSON.stringify(example)}) }
          }
          return parts.React.createElement(type, props, ...children)
        } }
        start({ ...parts, React })
      }`,
  }))
}

async function checkFolded(page, expected) {
  const actual = await page.locator(pill).evaluate(foldedWords)
  for (const key of ['name', 'duration']) {
    for (const field of ['x', 'y', 'w', 'h']) {
      const a = expected[key][field], b = actual[key][field]
      if (Math.abs(a - b) > 2) throw Error(`Folded ${key} ${field} was ${a}px in the drawing and ${b}px in the build.`)
    }
  }
  if (Math.abs(expected.offset - actual.offset) > 2) {
    throw Error(`The folded time's vertical offset was ${expected.offset}px and is now ${actual.offset}px.`)
  }
  // The ordinary pill comparison covers the entire text and its common font and colour.
}

async function measureLabels(page, record) {
  // The shared measure walks all descendant text. Give only the four direct
  // text nodes their own selectors and prove the window did not change by one pixel.
  const clip = await page.locator(win).boundingBox()
  const before = await page.screenshot({ clip })
  await page.evaluate(({ bar, title, body, list, sections, headings }) => {
    const area = document.querySelector(body)
    const groups = [...document.querySelector(list).children]
    if (groups.length !== sections.length || area.scrollTop || area.scrollHeight > area.clientHeight) {
      throw Error('Expected three complete sections with both ends in sight.')
    }
    function isolate(el, id) {
      const range = document.createRange()
      const text = el.firstChild
      if (text?.nodeType !== Node.TEXT_NODE) throw Error('No direct text for ' + id)
      range.selectNode(text)
      const span = document.createElement('span')
      span.dataset.timingWord = id
      range.surroundContents(span)
    }
    isolate(document.querySelector(title), 'title')
    const top = document.querySelector(bar)
    top.dataset.line = getComputedStyle(top).borderBottomStyle
    const bounds = area.getBoundingClientRect()
    groups.forEach((group, s) => {
      const [id, , expected] = sections[s]
      const rows = [...group.querySelectorAll(':scope > .tm-r')]
      const heading = group.firstElementChild
      if (!heading.matches('.tm-h') || group.children.length !== rows.length + 1 || rows.length !== expected.length) {
        throw Error('Unexpected rows under ' + id)
      }
      const style = getComputedStyle(heading)
      if (style.textTransform !== 'uppercase' || style.letterSpacing !== headings[s]) {
        throw Error(`${id} heading uses ${style.textTransform} and ${style.letterSpacing} spacing, expected uppercase and ${headings[s]}.`)
      }
      rows.forEach((row, i) => {
        const [key, name] = expected[i]
        const r = row.getBoundingClientRect()
        if (r.top < bounds.top || r.bottom > bounds.bottom) throw Error('Clipped row ' + name)
        row.dataset.line = getComputedStyle(row).borderTopStyle
        const tags = row.querySelectorAll('i')
        if (tags.length !== (id === 'pages' ? 1 : 0)) throw Error('Unexpected tag count for ' + name)
        if (tags.length) {
          const label = row.querySelector(':scope > span')
          if (label.firstChild.textContent.trim() !== name) throw Error('Expected ' + name + ' in this position.')
          if (getComputedStyle(tags[0]).fontStyle !== 'normal') throw Error('The tag is not upright for ' + name)
          isolate(label, key + '-label')
        }
        if (!getComputedStyle(row.querySelector(':scope > b')).fontVariantNumeric.includes('tabular-nums')) {
          throw Error('The figures do not use tabular numbers for ' + name)
        }
      })
    })
  }, { bar, title, body, list, sections, headings: sections.map(([id]) => record.parts[id + '-heading'].look.spacing) })
  if (!before.equals(await page.screenshot({ clip }))) throw Error('Isolating the labels changed the window picture.')
}

async function stage(page, origin, phone, mode, record) {
  page.setDefaultTimeout(10000)
  await page.clock.setFixedTime(new Date('2026-07-13T14:05:00+08:00'))
  await supplyReadings(page)
  // A private clipboard for this page, so the test does not replace the user's clipboard.
  if (mode === 'copied') await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(text) { window.timingCopy = text },
    } })
  })
  await page.goto(origin + '/?timing')
  await page.waitForSelector(phone ? pill : win)
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#page-viewsched.on #vWeek .day.today[data-day="0"]')
  if (phone) await page.tap(pill)
  await page.waitForSelector(win)
  if (mode === 'folded') {
    if (phone) await page.tap(close)
    else await page.click(close)
    await page.waitForSelector(pill)
    await checkFolded(page, record.drawing.words)
  } else {
    if (mode === 'copied') {
      await page.click(copy)
      await page.locator(copy).filter({ hasText: /^Copied$/ }).waitFor()
      if (!await page.evaluate(() => window.timingCopy?.includes('View-only Sched, opened before: 0.9 s'))) {
        throw Error('Copy all did not send the expected reading to the clipboard.')
      }
    }
    await page.mouse.move(1, 1)
    await page.evaluate(() => document.fonts.ready)
    await measureLabels(page, record)
  }
  if (await page.evaluate(() => scrollX !== 0 || scrollY !== 0)) throw Error('The page scrolled.')
}

function state(device, mode) {
  const id = device + '-' + mode
  const phone = device === 'phone'
  const parts = mode === 'folded' ? folded : openParts(mode === 'copied')
  return {
    id, title: 'Timing — ' + device + ' ' + mode, phone, drawing: { script, shot: id }, parts,
    async reach(page, { origin }) {
      try {
        const record = await verifyRecord(page, id, phone, parts)
        await stage(page, origin, phone, mode, record)
      } catch (error) {
        return `Could not verify ${id}. ${error.message.split('\n')[0]}`
      }
    },
  }
}

export default {
  name: 'Timing readout, 24 Nov 2026', slug: 'timing-readout', records,
  timezone: 'Asia/Singapore', tolerance: 2, accepted: [],
  states: [state('desktop', 'open'), state('desktop', 'folded'), state('desktop', 'copied'),
    state('phone', 'open'), state('phone', 'folded')],
}
