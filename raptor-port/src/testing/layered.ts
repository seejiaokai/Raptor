/* EVERY BOX A STYLESHEET GIVES A LAYER OF ITS OWN — read from the stylesheets themselves, for the tests' checker only
   (testing/escape-checker.ts); never part of the app.
   A browser compares two things by the OUTERMOST box round each that has a layer of its own: a number written on a menu that hangs inside
   such a box counts only inside it. Which boxes those are is not a list anybody keeps: it is whatever the stylesheets say today. A rule
   makes one when it pins its box (fixed, sticky), numbers it (z-index), or draws it apart (see-through, turned, frosted, clipped, held
   apart); and a stronger rule takes it away again (the Inputs calendar is pinned full-screen, and on its page put back in the flow:
   `.inpcal`, `.inpcal.ib`). Rules inside a width's own block count at every width, and take nothing away: a box that is layered on a phone
   only still traps what hangs in it there.
   READ ONCE A RUN (vite.config.ts globalSetup), and handed to each test file (`inject`): read by every file, it was two minutes of the suite. */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** one selector of one rule: for each way to a layer, what it says of it ('' takes it away); `rank`, its strength, then its place; `always`, in no
 *  width's block */
export interface Layered { sel: string; says: Record<string, string>; rank: number[]; always: boolean; file: string }

const APART = ['transform', 'filter', 'backdrop-filter', '-webkit-backdrop-filter', 'perspective', 'clip-path', 'mask', 'mask-image', '-webkit-mask-image',
  'mix-blend-mode', 'isolation', 'translate', 'scale', 'rotate']
const sheets = (d: string): string[] => readdirSync(d).sort().flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? sheets(p) : n.endsWith('.css') ? [p] : [] })

/** what a rule's own lines say of its box's layer, way by way; '' where a line says it has none */
export function saysOf(lines: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const x of lines) {
    const i = x.indexOf(':'), k = x.slice(0, i).trim().toLowerCase(), v = x.slice(i + 1).replace(/!important/, '').trim().toLowerCase()
    if (i < 1) continue
    const set = (on: boolean) => { out[k] = on ? `${k} ${v}`.slice(0, 60) : '' }
    if (k === 'position') set(/^(fixed|sticky)/.test(v))
    else if (k === 'z-index') set(/^-?\d/.test(v))
    else if (k === 'opacity') set(Number(v) < 1)
    else if (APART.includes(k)) set(!/^(none|auto|normal)\b/.test(v))
    else if (k === 'contain') set(/paint|layout|strict|content/.test(v))
    else if (k === 'container-type') set(/size/.test(v))
    else if (k === 'will-change') set(/transform|opacity|filter|perspective|clip-path|mask|isolation|z-index|contents/.test(v))
  }
  return out
}
/** `s` cut at each `at` that stands in no bracket and no quotes */
export function cut(s: string, at: string): string[] {
  const out: string[] = []
  let deep = 0, quote = '', from = 0
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!
    if (quote) { if (c === quote) quote = '' } else if (c === '"' || c === "'") quote = c
    else if (c === '(' || c === '[') deep++
    else if (c === ')' || c === ']') deep--
    else if (c === at && !deep) { out.push(s.slice(from, i)); from = i + 1 }
  }
  return [...out, s.slice(from)]
}
/** how strong a selector is: its names, its classes and states, its kinds of box */
export function strength(sel: string): [number, number, number] {
  let s = sel, [a, b, c] = [0, 0, 0]
  /* (:is, :not and :has weigh as the strongest thing in them; :where as nothing) */
  for (let m; (m = /:(is|not|has|where)\(((?:[^()]|\([^()]*\))*)\)/.exec(s));) {
    s = s.replace(m[0], () => '')
    if (m[1] === 'where') continue
    const [x, y, z] = cut(m[2]!, ',').map(strength).sort((p, q) => q[0] - p[0] || q[1] - p[1] || q[2] - p[2])[0]!
    a += x; b += y; c += z
  }
  s = s.replace(/\[[^\]]*\]/g, () => { b++; return '' })
  a += (s.match(/#[\w-]+/g) ?? []).length
  b += (s.replace(/::[\w-]+/g, '').match(/\.[\w-]+|:[\w-]+/g) ?? []).length
  c += (s.match(/(^|[\s>+~])[a-z][\w-]*/gi) ?? []).length
  return [a, b, c]
}
interface Block { head: string; lines: string[]; sels: string[]; always: boolean }
/** the rules of one stylesheet, those nested in another among them, each with its own lines and no others */
export function blocks(css: string, done: (b: Block) => void): void {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, ''), open: Block[] = [{ head: '', lines: [], sels: [], always: true }]
  let quote = '', deep = 0, from = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!, top = open[open.length - 1]!
    if (quote) { if (c === quote) quote = ''; continue }
    if (c === '"' || c === "'") quote = c
    else if (c === '(') deep++
    else if (c === ')') deep--
    else if (deep) continue
    else if (c === ';') { top.lines.push(text.slice(from, i)); from = i + 1 }
    else if (c === '{') {
      const head = text.slice(from, i).trim().replace(/\s+/g, ' ')
      const sels = head.startsWith('@') ? top.sels : cut(head, ',').map(s => s.trim()).flatMap(s => (top.sels.length ? top.sels.map(p => (s.includes('&') ? s.replace(/&/g, () => p) : `${p} ${s}`)) : [s]))
      open.push({ head, lines: [], sels, always: top.always && !/^@(media|supports|container)/.test(head) }); from = i + 1
    } else if (c === '}') { top.lines.push(text.slice(from, i)); from = i + 1; open.pop(); if (![...open, top].some(b => /^@(-webkit-)?keyframes/.test(b.head))) done(top) }
  }
}

/** the app's `src`, found from this file, never from the folder the run was started in: the PC door's tests start the real vitest from
 *  a made-up checkout (scripts/pc-door.test.mjs), where reading this failed before the door could say its words */
const SRC = dirname(dirname(fileURLToPath(import.meta.url)))
/** every rule of every stylesheet under `src` that gives its box a layer of its own, or takes one away */
export function layeredRules(src = SRC): Layered[] {
  const out: Layered[] = []
  for (const f of sheets(src)) {
    const file = f.slice(src.length + 1).replace(/\\/g, '/')
    blocks(readFileSync(f, 'utf8'), b => {
      const says = saysOf(b.lines)
      /* (a drawn-on part, ::before, is no box anything can hang in) */
      if (Object.keys(says).length) for (const sel of b.sels) if (!sel.includes('::')) out.push({ sel, says, rank: [...strength(sel), out.length], always: b.always, file })
    })
  }
  return out
}
const over = (a: number[], b: number[]): boolean => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! > b[i]!; return false }
/** of the rules that fit one box, one that gives it a layer and is not undone by a stronger one; undefined, it has none */
export function layerFrom(fit: readonly Layered[]): Layered | undefined {
  return fit.find(r => Object.entries(r.says).some(([k, v]) => v && !fit.some(u => u.always && u.says[k] === '' && over(u.rank, r.rank))))
}

declare module 'vitest' { export interface ProvidedContext { layered: Layered[] } }
/** vitest's own start: read them once and hand them on */
export default function setup({ provide }: { provide: (key: 'layered', value: Layered[]) => void }): void { provide('layered', layeredRules()) }
