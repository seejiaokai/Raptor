// @vitest-environment jsdom
import { readSchedulerCss } from '../testing/scheduler-css'
/* The Tracker wears RAPTOR'S colours, fully — backgrounds, text and the event
   colours (owner, D157, 24 Sep 26: "7 c", the third of three pictures of the
   real chart). The colours live in two places that cannot share one variable:
   tracker.css's tokens (the page) and core.js's PAL / TYPE_COLOR / GRADE_FILL
   (the chart, drawn as SVG attribute strings, which cannot read a CSS variable
   in every browser). The page's are LINKS to Raptor's own tokens in scheduler.css
   :root (or Raptor's own name, declared nothing) since [TRK-KEPT-COPIES] (8 Nov 26:
   they were copies, kept for a standalone Tracker, gone since D1538); the chart's
   stay copies. A copy is a drift seam, so this file reads Raptor's stylesheet and
   fails the moment a copy stops matching or a link points at the wrong token. It also keeps the retired Tracker colours
   out, and keeps every event code readable on its ball when Raptor's palette
   moves. */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import * as core from './app/core.js'
import { KINDS, GRADES } from './components/legendSamples.js'

const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '')
const vars = (block: string) => Object.fromEntries(
  [...strip(block).matchAll(/--([\w-]+)\s*:\s*([^;}]+)/g)].map(m => [m[1]!, m[2]!.trim()]))
const hex = (c: string) => {
  const h = c.trim().toLowerCase()
  return /^#[0-9a-f]{3}$/.test(h) ? '#' + [...h.slice(1)].map(x => x + x).join('') : h
}
const rgbOf = (c: string) => [0, 2, 4].map(i => parseInt(hex(c).slice(1 + i, 3 + i), 16))

const schedCss = readSchedulerCss()
const RAPTOR = vars(schedCss.slice(schedCss.indexOf(':root{'), schedCss.indexOf('\n}', schedCss.indexOf(':root{'))))
const trkCss = readFileSync(join(__dirname, 'tracker.css'), 'utf8')
const at = trkCss.indexOf("THE PALETTE IS RAPTOR'S")
const TRK_BLOCK = trkCss.slice(trkCss.indexOf('&{', at), trkCss.indexOf('\n}', at))
const TRK = vars(TRK_BLOCK)
/* the colour a Tracker name draws: its link followed to Raptor's token, or Raptor's own where it declares nothing */
const trk = (name: string): string => {
  const v = TRK[name]
  if (v === undefined) return RAPTOR[name] ?? '(missing)'
  const m = v.match(/^var\(--([\w-]+)\)$/)
  return m ? (RAPTOR[m[1]!] ?? '(missing)') : v
}

/* The Tracker's name for each colour → the Raptor token it draws. */
const MAP: Record<string, string> = {
  bg: 'bg', panel: 'panel', panel2: 'panel-2', line: 'edge', ink: 'ink', muted: 'ink-3',
  accent: 'accent', 'accent-ink': 'accent-ink',
  flight: 'flight', acad: 'ok', test: 'hard', sim: 'adv', device: 'san',
  marg: 'ok', fail: 'hard', orange: 'adv', red: 'hard',
}

describe("the Tracker's page colours are Raptor's (tracker.css)", () => {
  it('found both palettes (a check that read nothing would pass)', () => {
    expect(Object.keys(RAPTOR).length).toBeGreaterThan(15)
    expect(Object.keys(TRK).length).toBeGreaterThan(15)
  })
  for (const [mine, theirs] of Object.entries(MAP)) {
    it(`--${mine} is Raptor's --${theirs}`, () => {
      expect(RAPTOR[theirs], `Raptor has no --${theirs}`).toBeTruthy()
      /* the same name: declared nothing, so Raptor's own reaches it (a copy here would cut the link); another name: a link */
      if (mine === theirs) expect(TRK[mine], `--${mine} is Raptor's own, not declared again`).toBeUndefined()
      else expect(TRK[mine]).toBe(`var(--${theirs})`)
      expect(hex(trk(mine))).toBe(hex(RAPTOR[theirs]!))
    })
  }
  it('a failure chip keeps its red outline over the plain grey chip it also is', () => {
    /* Every failure chip is also a `.chip`, whose grey outline sits LATER in the
       file at the same weight — a bare `.failchip` lost to it, so the red outline
       had never been drawn (the D157 walk, 26 Sep 26). Two classes outrank one. */
    const rule = strip(trkCss).match(/(?:^|[}\s])\.chip\.failchip\{([^}]*)\}/)
    expect(rule, 'no .chip.failchip rule').toBeTruthy()
    expect(rule![1]).toContain('border:1px solid var(--red-edge)')
    expect(rule![1]).toContain('background:transparent')
  })
  it("what the Tracker draws outside its page (the details bubble) names Raptor's colours", () => {
    /* The Tracker's names (--line, --muted, --panel2 …) are set on #page-tracker;
       the details bubble hangs off <body>, so a Tracker name there matches
       nothing and the browser falls back — the bubble's divider drew in the text
       colour that way (the D157 walk). Everything above the wrapper names a colour
       Raptor's :root defines. (Each also carried Raptor's value as a fallback, for a
       Tracker lifted out of Raptor — Fable F-C, Astra #1; those went with
       [TRK-KEPT-COPIES], D1538, and none may come back as a stale copy.) No bubble rule may sit INSIDE the wrapper, where
       nesting makes it "#page-tracker #detailBubble …", which never matches — and
       every class the bubble's content uses has its rule out here (Fable F-B). */
    const wrap = trkCss.indexOf('#page-tracker {')
    const outside = strip(trkCss.slice(0, wrap))
    const uses = [...outside.matchAll(/var\(--([\w-]+)(?:\s*,\s*([^)]+))?\)/g)].map(m => ({ name: m[1]!, fb: m[2] }))
    expect(uses.length).toBeGreaterThan(5)
    const bad = uses.filter(u => !(u.name in RAPTOR) || u.fb)
    expect(bad).toEqual([])
    expect(strip(trkCss.slice(wrap))).not.toContain('#detailBubble')
    for (const c of ['dbId', 'mkrec', 'mini']) expect(outside, c).toContain(`#detailBubble .${c}{`)
    expect(outside).toMatch(/#detailBubble \.mkrec\{[^}]*border-top:1px dashed var\(--edge\)/)
    // and the classes the bubble's content emits are exactly those three
    const coreSrc = readFileSync(join(__dirname, 'app', 'core.js'), 'utf8')
    for (const fn of ['infoHtml', 'markHtml', 'showDetailBubble']) expect(coreSrc, fn).toMatch(new RegExp(`function ${fn}\\(`))
  })
  it("every colour name the Tracker's sheet reads is defined — by the Tracker, by Raptor's :root, or at run time", () => {
    /* Inside the wrapper the Tracker also reads some of Raptor's names bare — the menus' border (--edge-2) and a row's
       shade under the mouse or keys (--raised). Until [TRK-KEPT-COPIES] each carried Raptor's value as a fallback, so a
       renamed token still drew; with the fallbacks gone (D1538) a missing name draws nothing (a transparent row, a
       border in the text colour), and this is the guard that took their place (chat 20's fresh Opus read, L1). */
    const declared = new Set(Object.keys(vars(trkCss)))     // every --x: the sheet declares (its palette block, its sizes)
    const runtime = new Set(['tr-top', 'sideW', 'puck-one']) // set on the page by TrackerPage.tsx, App.jsx and SidePanel.jsx (fitPucks)
    const used = [...new Set([...strip(trkCss).matchAll(/var\(--([\w-]+)/g)].map(m => m[1]!))]
    expect(used.length).toBeGreaterThan(20)
    expect(used).toContain('raised')
    expect(used).toContain('edge-2')
    expect(used.filter(n => !(n in RAPTOR) && !declared.has(n) && !runtime.has(n))).toEqual([])
  })
  it("the washes and the light-red text are Raptor's own recipes", () => {
    const [ar, ag, ab] = rgbOf(RAPTOR.accent!), [hr, hg, hb] = rgbOf(RAPTOR.hard!)
    expect(TRK.on).toBe(`rgba(${ar},${ag},${ab},.16)`)
    expect(TRK['red-wash']).toBe(`rgba(${hr},${hg},${hb},.12)`)
    expect(TRK['red-edge']).toBe(`rgba(${hr},${hg},${hb},.55)`)
    // Raptor writes its light red on the dark as a literal, not a token
    expect(schedCss).toContain(`color:${TRK['red-ink']}`)
  })
  it("every see-through tint anywhere in the Tracker is one of Raptor's colours (or a shadow's black)", () => {
    /* A tint written as rgba() is a copy no token can follow: the drag band, the
       unsaved Save changes, the row being edited, a hovered arrow's glow. If
       Raptor's accent, red or amber moves, these would keep the old one under a
       new edge (Fable F-D). */
    const allowed = new Set([rgbOf(RAPTOR.accent!), rgbOf(RAPTOR.hard!), rgbOf(RAPTOR.adv!), [0, 0, 0]].map(t => t.join(',')))
    const srcs = [trkCss, readFileSync(join(__dirname, 'app', 'core.js'), 'utf8'),
      ...['Legend', 'Pop', 'Modals', 'SidePanel', 'ShowAllPanel', 'ArrangeTools', 'Header', 'ZoomControls'].map(n => readFileSync(join(__dirname, 'components', `${n}.jsx`), 'utf8'))]
    const triples = srcs.flatMap(s => [...strip(s).matchAll(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,/g)].map(m => `${m[1]},${m[2]},${m[3]}`))
    expect(triples.length).toBeGreaterThan(8)
    expect([...new Set(triples)].filter(t => !allowed.has(t))).toEqual([])
  })
  it('a ticked box, and the browser\'s own controls, follow Raptor', () => {
    /* Raptor's checkboxes wear its accent (.lgtog, .ifield.chk) and its <html> is
       color-scheme:dark; the Tracker's Export window and Copy lull periods drew the
       browser's own blue (Astra #1, #2). The Tracker's own color-scheme:dark kept a
       standalone Tracker's date boxes dark; it takes <html>'s now ([TRK-KEPT-COPIES]),
       so nothing in it may set a light one. */
    expect(strip(trkCss)).toMatch(/input\[type=checkbox\]\{accent-color:var\(--accent\)\}/)
    expect(schedCss).toMatch(/(^|\n)html\{[^}]*color-scheme:dark/)
    expect(strip(trkCss)).not.toMatch(/color-scheme:(?!\s*dark)/)
  })
})

describe("the chart's colours are the same tokens (core.js)", () => {
  it('each event type is drawn in its Raptor colour, the same one its token carries', () => {
    for (const t of ['flight', 'acad', 'test', 'sim', 'device'] as const) {
      expect(hex(core.TYPE_COLOR[t]), t).toBe(hex(trk(t)))
      expect(hex(core.TYPE_COLOR[t]), t).toBe(hex(RAPTOR[MAP[t]!]!))
    }
    expect(Object.keys(core.TYPE_COLOR).sort()).toEqual(['acad', 'device', 'flight', 'sim', 'test'])
  })
  it('the colour key, the grade pop-up and the edit strip each name the right token for each label', () => {
    /* Reading the token block alone could not see a key that paints Sim in the
       Test token (Astra #4): each swatch is read off its own file, label by label. */
    const src = (n: string) => readFileSync(join(__dirname, 'components', `${n}.jsx`), 'utf8')
    /* The colour key is the bar's Legend pop-out since D1018 (18 Oct 26): its balls are drawn by the chart's own body
       (core.legendBall), so each colour IS the chart's; what is pinned is that each word sits on the right kind and
       grade, and that a kind's sample ball wears that kind's colour. */
    expect(Object.fromEntries(KINDS.map((k: any) => [k.name, k.type])))
      .toEqual({ Flight: 'flight', 'Acad / Spec': 'acad', Test: 'test', Sim: 'sim', 'CFT / IAT / EPT': 'device' })
    expect(Object.fromEntries(GRADES.map((g: any) => [g.name, g.grade])))
      .toEqual({ DCO: 'dco', DPCO: 'dpco', Marginal: 'marg', 'N.A.': 'na', 'Not done': null })
    for (const k of KINDS as any[]) expect(core.legendBall({ type: k.type }), k.name).toContain(`fill="${core.TYPE_COLOR[k.type as keyof typeof core.TYPE_COLOR]}"`)
    const pop = Object.fromEntries([...src('Pop').matchAll(/popGrade\('(\w+)'\)\}><span className="dot" style=\{\{ background: 'var\(--([\w-]+)\)' \}\}/g)].map(m => [m[1]!, m[2]!]))
    expect(pop).toEqual({ dpco: 'dpco', marg: 'marg', na: 'na' })
    const adds = [...src('ArrangeTools').matchAll(/\{ a: '(\w+)', label: '[^']+', style: \{ borderLeft: '4px solid var\(--([\w-]+)\)' \} \}/g)].map(m => [m[1]!, m[2]!])
    expect(adds.length).toBe(5)
    for (const [a, v] of adds) expect(v, a).toBe(a)
  })
  it('the grade fills match the legend: Marginal is Raptor\'s green, DCO / DPCO / N.A. the Tracker\'s own', () => {
    expect(hex(core.GRADE_FILL.marg)).toBe(hex(RAPTOR.ok!))
    for (const g of ['dco', 'dpco', 'na', 'marg'] as const) expect(hex(core.GRADE_FILL[g]), g).toBe(hex(trk(g)))
  })
  it('selected, the failure ticks and the key ball\'s names are Raptor\'s accent, red and ink', () => {
    expect(hex(core.PAL.accent)).toBe(hex(RAPTOR.accent!))
    expect(hex(core.PAL.fail)).toBe(hex(RAPTOR.hard!))
    expect(hex(core.PAL.ink)).toBe(hex(RAPTOR.ink!))
    expect(core.PAL.on).toBe(TRK.on)
  })
})

describe('the words that name a colour say the one drawn', () => {
  /* The event editor's "Colour / type" list names each type by its colour. With
     D157 a sim turned from yellow to amber, and "Sim (yellow)" was left saying the
     old one (the D157 walk's wording roll-call). A colour change is also a wording
     change wherever the colour is named. */
  const modals = readFileSync(join(__dirname, 'components', 'Modals.jsx'), 'utf8')
  const WORD: Record<string, string> = { flight: 'blue', acad: 'green', test: 'red', sim: 'amber', device: 'purple' }
  for (const [t, w] of Object.entries(WORD)) {
    it(`the ${t} option names ${w}`, () => {
      expect(modals).toMatch(new RegExp(`<option value="${t}">[^<]*\\(${w}\\)</option>`))
    })
  }
})

describe('every event code stays readable on its ball', () => {
  /* The code is printed in Raptor's darkest (.ball text.lbl: var(--bg)) on the
     type's fill; 4.5:1 is the floor the smoke suite measures in the browser.
     Here it is computed from the tokens, so a later change to Raptor's palette
     that would sink a label fails in the unit tests, not only in CI's browser. */
  const lum = (c: string) => {
    const m = rgbOf(c).map(x => x / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    return 0.2126 * m[0]! + 0.7152 * m[1]! + 0.0722 * m[2]!
  }
  const ratio = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  it('the label ink is the page background token', () => {
    /* one rule for the chart's balls and the Legend's sample balls (.legball, D1018), so the two print the same ink */
    expect(strip(trkCss)).toMatch(/\.ball text\.lbl,\.legball text\.lbl\{[^}]*fill:var\(--bg\)/)
  })
  for (const t of ['flight', 'acad', 'test', 'sim', 'device'] as const) {
    it(`${t}: the code on the ball reads at 4.5:1 or better`, () => {
      expect(ratio(trk('bg'), core.TYPE_COLOR[t])).toBeGreaterThanOrEqual(4.5)
    })
  }
})

describe('the retired Tracker colours do not come back', () => {
  /* Its own palette before D157, and the literal copies and tints of it that sat
     outside the token block. A new rule that reaches for one of these should use
     the token instead. */
  const RETIRED = ['#19b6e8', '#27d64a', '#ff4040', '#ffe000', '#b063ff', '#36c2ff', '#ff2b2b', '#0f1115',
    '#161922', '#1d212b', '#2b313d', '#e9ecf2', '#98a2b3', '#ff9800', '#16384a', '#5ec8ff', '#262c38',
    '#151b26', '#ff9b9b', '#10131a', '#04121b', '#8a93a3', '#39d353', '#ff6b6b', '#4a2f16', '54,194,255',
    '#16584a', '#3a3030', '#ffb3a0']  /* the lull calendar's start / span / text (Fable F-A, Astra #3) */
  const files: string[] = []
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n)
      if (statSync(p).isDirectory()) { if (n !== 'data') walk(p) } else if (/\.(css|js|jsx|ts|tsx)$/.test(n) && !/\.test\./.test(n)) files.push(p)
    }
  }
  walk(__dirname)
  it('found the Tracker\'s files', () => { expect(files.length).toBeGreaterThan(15) })
  it('none of them uses a retired colour', () => {
    const hits = files.flatMap(f => {
      const s = readFileSync(f, 'utf8').toLowerCase()
      return RETIRED.filter(c => s.includes(c)).map(c => `${f.slice(__dirname.length + 1)}: ${c}`)
    })
    expect(hits).toEqual([])
  })
})

/* The menus' shade (owner D1706, 5 Nov 26 — the board's look, plain rows that shade under the mouse or the keyboard). The
   resting rule names `.menupanel.on>button.sm` and sets no fill; a shade rule less specific than it never shows (the round-4
   code read: no row ever shaded). jsdom cannot hover, so the rules themselves are read: each state carries `.on` and `.sm`. */
describe('the Tracker\'s menus shade a row as the board\'s do (D1706)', () => {
  const css = strip(readFileSync(join(__dirname, 'tracker.css'), 'utf8')).replace(/\s+/g, '')
  it('the resting rule is the specific one', () => { expect(css).toContain('.menupanel.on>button.sm{') })
  for (const state of ['hover', 'focus-visible']) {
    it(`a ${state} rule as specific, with the board's raised colour`, () => {
      expect(css).toMatch(new RegExp(String.raw`\.menupanel\.on>button\.sm:${state}[^{]*\{[^}]*background:var\(--raised`))
    })
  }
})
