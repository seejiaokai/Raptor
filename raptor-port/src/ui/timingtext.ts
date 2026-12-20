/* THE TIMING READOUT'S WORDS ([APP-SPEED] step 1 — owner D2481, D2483). Every line is the mock-up's of 24 Nov 26, in
   the words a fresh Fable review gave it, adopted whole: the start-up times are points on one clock, counted from opening
   the address ("at"); the sign-in is a length on its own clock ("took"), set apart; a figure a browser does not give
   names that browser ("not given by Safari"), never a blank or a 0, which would read as "none"; a time under a twentieth
   of a second reads "under 0.1 s", never "0.0 s". Pure: no page, no clock — the readout hands it what it measured. */

export type Freezes = { supported: boolean, n: number, total: number, max: number }
/** `sized`: the browser gave every file's size (false where one was asked about again and told "unchanged") */
export type Files = { supported: boolean, n: number, bytes: number, kept: number, asked: number, sized?: boolean }

/** The app's files as the browser reports them (its resource list, the window's own files left out by the caller).
 *  A file used from the browser's memory without asking: nothing came down the line (0), its body's size known. A file
 *  ASKED ABOUT AGAIN and told "unchanged" — as Vercel answers a return visit: Chromium gives no body (0) and only the
 *  answer's header (about 300 bytes), under an ordinary status; it was kept, and its size is not given (the walk of
 *  24 Nov 26, W14 — read as "0 of 15 kept, 4 KB"). An older way some browsers report it (the header and the kept body's
 *  size, the header the smaller) is read the same. In a NEW tab Chrome gives an "unchanged" file its body's size
 *  beside the web standard's fixed 300 for the answer's header (a file sent whole reads its body plus that 300) — so a
 *  file smaller than 300 looked as if it came whole: "Kept 14 of 15" where the site sent nothing (chat 165's OPEN 7,
 *  proved by chat 167's timing-walk-diag5.mjs). Exactly 300 is "unchanged" whatever the body; timing.ts
 *  downloadedBetween keeps the same rule. */
export const UNCHANGED_HEADER = 300
export function filesOf(list: { transferSize?: number, encodedBodySize?: number }[]): Files {
  let supported = list.length > 0 && list.every(e => typeof e.transferSize === 'number')
  let bytes = 0, kept = 0, asked = 0, sized = true
  for (const e of list) {
    if (e.encodedBodySize == null) { supported = false; sized = false; continue }
    const t = e.transferSize, b = e.encodedBodySize
    if (t == null) { bytes += b; continue }
    bytes += b
    // With neither figure we know neither the total nor how many were kept (chat 481, 19 Dec 26).
    if (t === 0 && b === 0) { supported = false; sized = false }
    else if (t === 0 && b > 0) kept++
    else if (t > 0 && b === 0) { kept++; asked++; sized = false }
    else if (t > 0 && (t < b || t === UNCHANGED_HEADER)) { kept++; asked++ }
  }
  return { supported, n: list.length, bytes, kept, asked, sized }
}
export type Env = {
  browser: { name: string | null, version: string | null }
  cores: number | null
  memGB: number | null
  screen: string
  window: string
  /** devicePixelRatio: the screen's own scaling and the browser's zoom together — never called "zoom" (both readers, F7) */
  scale: number
  /** how long the tab has been open (ms) — so a count of freezes has its span (Fable F10) */
  openFor: number
}
/** `id`: the row's own number, its identity in the list (the same page opened twice is two rows) */
export type PageRow = { id?: number, name: string, first: boolean, ms: number, downloaded: number | null }
export type TimingView = {
  /** the site's first answer, from opening the address (ms), or null where the browser does not say */
  site: number | null
  /** the app's code loaded and started (ms from opening the address) */
  app: number | null
  first: { screen: 'signin' | 'week', t: number } | null
  /** the tab was not in front at some moment before the first screen: `app` and `first` are not this computer's speed */
  behind?: boolean
  /** sign in pressed → the week drawn (ms), null before a sign-in */
  signin: number | null
  /** newest first */
  pages: PageRow[]
  freezes: Freezes
  files: Files
  env: Env
}
export type Row = { key: string, label: string, tag?: string, value: string, gap?: boolean }
export type Section = { head: string, rows: Row[], empty?: string }

export function secs(ms: number): string {
  return ms < 50 ? 'under 0.1 s' : (ms / 1000).toFixed(1) + ' s'
}
export function kb(bytes: number): string {
  // A small download read "0 KB" (chat 481, 19 Dec 26).
  if (bytes > 0 && bytes < 1024) return 'under 1 KB'
  const k = bytes / 1024
  return k >= 1000 ? (k / 1024).toFixed(1) + ' MB' : Math.round(k) + ' KB'
}
/** a copy the browser refused, under the window's title until the next press (his look, D2485, option C) — the words a
 *  fresh Fable's (D2441) */
export const COPY_REFUSED = 'Not copied. Press again, or select the rows and copy them by hand.'
/** a start-up point that waited on a tab not in front (the walk of 24 Nov 26, W24) — the words a fresh Fable's (D2441) */
export const TAB_BEHIND = 'not timed, tab not in front'
export function notGiven(browser: string | null): string {
  return 'not given by ' + (browser || 'this browser')
}
/** The browser from its own description of itself. Edge and Chrome both claim "Chrome" and "Safari", Chrome claims
 *  "Safari": so the narrowest claim is read first. */
export function browserOf(ua: string): { name: string | null, version: string | null } {
  const tries: [string, RegExp][] = [['Edge', /Edg(?:A|iOS)?\/(\d+)/], ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/(\d+)[^ ]* (?:Mobile\/\S+ )?Safari\//]]
  for (const [name, re] of tries) { const m = ua.match(re); if (m) return { name, version: m[1] } }
  return { name: null, version: null }
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const two = (n: number) => String(n).padStart(2, '0')
/** The app's own way of writing a date — "24 Nov 26" — then the clock. */
export function stamp(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${two(d.getFullYear() % 100)} ${two(d.getHours())}:${two(d.getMinutes())}`
}

export function readoutSections(v: TimingView): Section[] {
  const by = v.env.browser.name
  /* a point on the start-up's clock; under a twentieth of a second it reads "under 0.1 s", never "at under 0.1 s" */
  const atS = (ms: number) => (ms < 50 ? secs(ms) : 'at ' + secs(ms))
  type R = Omit<Row, 'key'>
  const start: R[] = [
    { label: 'Site answered', value: v.site == null ? notGiven(by) : atS(v.site) },
    { label: 'App loaded', value: v.app == null ? 'not yet' : v.behind ? TAB_BEHIND : atS(v.app) },
    { label: 'Sign-in shown', value: !v.first ? 'not yet' : v.first.screen !== 'signin' ? 'not shown' : v.behind ? TAB_BEHIND : atS(v.first.t) },
    { label: 'Sign in pressed → week shown', value: v.signin == null ? 'not yet' : 'took ' + secs(v.signin), gap: true },
  ]
  const pages: Row[] = v.pages.map((p, i) => ({
    key: 'p' + (p.id ?? 'n' + i),
    label: p.name,
    tag: p.first ? 'first time' + (p.downloaded == null ? ' · download ' + notGiven(by) : p.downloaded > 0 ? ' · downloaded ' + kb(p.downloaded) : '') : 'opened before',
    value: secs(p.ms),
  }))
  const f = v.freezes
  const mem = v.env.memGB == null ? 'memory ' + notGiven(by) : v.env.memGB >= 8 ? '8 GB or more' : v.env.memGB + ' GB'
  const cores = v.env.cores == null ? 'cores ' + notGiven(by) : v.env.cores + ' cores'
  const computer: R[] = [
    { label: 'Brief freezes', value: !f.supported ? notGiven(by) : f.n === 0 ? 'none' : `${f.n} · ${secs(f.total)} in all` },
    { label: 'Longest freeze', value: !f.supported ? notGiven(by) : f.n === 0 ? 'none' : secs(f.max) },
    /* a size the browser does not give is said so, never "0 KB" (Astra's read, 7) */
    { label: 'App files used', value: v.files.n === 0 ? notGiven(by) : v.files.bytes > 0 && v.files.sized !== false ? `${v.files.n} · ${kb(v.files.bytes)}` : `${v.files.n} · total size ${notGiven(by)}` },
    { label: 'Kept from an earlier visit', value: !v.files.supported ? notGiven(by) : `${v.files.kept} of ${v.files.n}` },
    { label: 'Processor · memory', value: `${cores} · ${mem}` },
    { label: 'Screen · browser', value: `${v.env.screen} · ${by || 'not known'}` },
  ]
  return [
    { head: 'Start-up, from opening the address', rows: start.map(r => ({ ...r, key: r.label })) },
    { head: 'Pages opened, newest first', rows: pages, empty: pages.length ? undefined : 'No page opened yet' },
    { head: 'This computer', rows: computer.map(r => ({ ...r, key: r.label })) },
  ]
}

/** Copy all: every row in the window's own words, so it reads on its own when pasted into a chat; then, for the
 *  developer, the browser's version, how long the app had been open, the browser window's size, the display scale (the
 *  screen's own scaling and the browser's zoom together — never called "zoom": a phone's 3 is no zoom at all), the
 *  screen in its own pixels, and how many kept files were asked about again. Not seen in the window: for the developer. */
export function copyText(v: TimingView, when: Date): string {
  const out = [`TALON timing, ${stamp(when)}, this computer's clock`, "This computer's speed only. Nothing about any person, nothing saved."]
  for (const s of readoutSections(v)) {
    out.push('', s.head)
    if (s.empty) out.push('  ' + s.empty)
    for (const r of s.rows) {
      let value = r.value
      if (r.label === 'Screen · browser' && v.env.browser.version) value += ' ' + v.env.browser.version
      out.push(`  ${r.label}${r.tag ? ', ' + r.tag : ''}: ${value}`)
    }
    if (s.head === 'This computer') {
      out.push(`  App open for: ${v.env.openFor < 60_000 ? 'under 1' : Math.round(v.env.openFor / 60_000)} min`)
      out.push(`  Browser window: ${v.env.window} page units`)
      out.push(`  Display scale: ${Math.round(v.env.scale * 100)}% (the screen's own scaling and the browser's zoom together)`)
      const [w, h] = v.env.screen.split('×').map(Number)
      if (w && h) out.push(`  Screen in its own pixels: ${Math.round(w * v.env.scale)}×${Math.round(h * v.env.scale)} (if the browser's zoom is 100%)`)
      if (v.files.supported) out.push(`  Asked the site again before using a kept file: ${v.files.asked} of ${v.files.n}`)
    }
  }
  return out.join('\n')
}
