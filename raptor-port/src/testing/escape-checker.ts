/* THE ESCAPE CHECKER — loaded into every test file of both suites (vite.config.ts setupFiles; the Leave War suite's own setup imports
   it), as the entry checker beside it. It is never part of the app.

   At every press or click any test makes, before the app hears it, and once more as the test's own steps end, it looks at the page as it
   stands and asks three things:
   1. IS EVERYTHING THAT STANDS OVER THE PAGE IN THE APP'S ONE LIST, AND THE OTHER WAY ROUND (ui/sheetfocus.ts)? What can stand over a page is what
      ui/layers.ts names (STANDS), and layertable.test.ts holds that table to the stylesheets. One that is up and not in the list would
      leave Escape to something behind it, and no list of exceptions says so for it: the test that opened it fails, by its name.
   2. IS THE NEWEST THING THE ONE DRAWN HIGHEST? What the next Escape closes must be what he sees in front. Compared as a browser compares: at
      the outermost place where the boxes round the two part.
   3. DOES ITS NUMBER COUNT ON THE PAGE? A number written inside a box that has a layer of its own counts only in there, so a listed thing
      may hang in no such box but one the list raises. Which boxes have one is read from the stylesheets themselves (testing/layered.ts),
      never from a list anybody keeps.
   So a new window is caught by the first test that opens it, whoever wrote it and whatever that test is about.

   ITS LIMITS, said: it sees what tests open; jsdom draws nothing, so "highest" is read from the layers the list and its table give,
   never from pixels; and the Timing readout (`data-bystander`) and the bell's sample on Admin's Display page are no such things. Nor is a
   box a test draws by hand to measure or press on, with no window behind it: it says so, `data-stand-in`, which nothing in the app may
   (escape-rollcall.test.ts); what the app draws inside one is asked about all the same.
   THAT IT SPEAKS is proved by escape-checker.test.tsx, which plants one of each. */
import { afterEach, beforeAll, beforeEach, inject } from 'vitest'
import { getFn, setFn } from 'vitest/suite'

const OUTSIDE = '[data-bystander], .bl-preview'
let failures: string[] = []
const name = (n: Element) => `${n.tagName.toLowerCase()}${n.id ? '#' + n.id : ''}${[...n.classList].map(c => '.' + c).join('')}`
/** what it has found so far in this test, taken away: for the test that plants a fault to see it found (escape-checker.test.tsx) */
export const _found = (): string[] => { const f = [...new Set(failures)]; failures = []; return f }

afterEach(() => { const f = _found(); if (f.length) throw new Error(f.join('\n')) })
/* heard before the app's own first listener, which stops a press it answers: so it is hung as this file loads, and does nothing until
   the app's files are there */
let look: () => void = () => {}
if (typeof window !== 'undefined') for (const kind of ['keydown', 'click']) window.addEventListener(kind, () => look(), true)
/* …and as the test's last step ends, for what that step opened: before any clean-up takes it away, so not from an `afterEach` */
const ends = new WeakSet<object>()
beforeEach(({ task }) => {
  const run = getFn(task)
  if (!run || ends.has(run)) return
  const last = async () => { await run(); look() }
  ends.add(last)
  setFn(task, last)
})
beforeAll(async () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  /* after the test file's own mocks, as the entry checker's import */
  const { _escBoxes, _escSeen, _escFront, inSight } = await import('../ui/sheetfocus')
  const { STANDS, blocks, frameOf, partAt, rises, standsAt } = await import('../ui/layers')
  const all = STANDS.map(r => r[0]).join(',')
  /* WHAT OF THE TABLE IS ON THE PAGE: gone through once, by the class or the id each row ends in, and only those asked the whole selector. Asked of
     the tests' page all at once the fifty took a tenth of a second at every key and click, a third to a half of a big page's test file */
  const ends: Record<'.' | '#', string[]> = { '.': [], '#': [] }
  for (const [sel] of STANDS) {
    const end = /(?:^|[\s>])([.#])([\w-]+)[^\s>]*$/.exec(sel)
    if (!end) throw new Error(`[escape-checker] ${sel} ends in no class or id: say how to find it (ui/layers.ts STANDS)`)
    ends[end[1] as '.' | '#'].push(end[2]!)
  }
  const oneOf = (names: string[]) => new RegExp(`(?:^|\\s)(?:${names.join('|')})(?:\\s|$)`), byClass = oneOf(ends['.']), byId = oneOf(ends['#'])
  const standing = (): HTMLElement[] => {
    const out: HTMLElement[] = [], walk = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT)
    for (let n = walk.nextNode() as HTMLElement | null; n; n = walk.nextNode() as HTMLElement | null)
      if ((byClass.test(n.getAttribute('class') ?? '') || byId.test(n.id)) && n.matches(all)) out.push(n)
    return out
  }
  const layered = inject('layered')
  const { layerFrom } = await import('./layered')
  /* (one rule at a time: the tests' page refuses a few of the stylesheets' own selectors, and one refused would silence the rest) */
  const fits = (p: Element, sel: string): boolean => { try { return p.matches(sel) } catch { return false } }
  const asked = new WeakMap<HTMLElement, { sig: string; out: string }>()
  /** the box that keeps `f`'s number to itself, with the rule that says so; '' when the number counts on the page. Worked out again only when
   *  the boxes round it change */
  const trap = (f: HTMLElement): string => {
    let sig = ''
    for (let p = f.parentElement; p && p !== document.body; p = p.parentElement) sig += '/' + p.id + '.' + p.className
    const had = asked.get(f)
    if (had?.sig === sig) return had.out
    let out = ''
    for (let p = f.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      if (rises(p)) continue
      const at = p, r = layerFrom(layered.filter(x => fits(at, x.sel)))
      if (r) out = `${name(p)} (${r.file}: ${r.sel} { ${Object.values(r.says).filter(Boolean).join(', ')} })`
    }
    asked.set(f, { sig, out })
    return out
  }
  look = () => {
    const seen = _escSeen()
    /* joined is joined, in sight or not: some tests draw a page of the war by hand and never say it is the one showing */
    const claimed = new Set(_escBoxes().map(b => frameOf(b)))
    /* (a box with no name at all is a test's own stand-in: no stylesheet can give it a layer) */
    for (const x of seen) if (!x.inPlace && (x.box.className || x.box.id) && !frameOf(x.box)) failures.push(`[escape-checker] ${name(x.box)} is in the app's one Escape list and ui/layers.ts does not know its layer — name it in STANDS, or say it is drawn in the page's own flow (\`inPlace\`)`)
    /* what joins by a box inside a window with a shade says what it is: a part of the window (`inPlace`), or the window itself, which keeps Tab
       (`holds`). Unsaid, it took the shade for its own, and hid that the window round it had never joined */
    for (const x of seen) if (!x.inPlace && !x.holds && frameOf(x.box) !== x.box && blocks(x.box)) failures.push(`[escape-checker] ${name(x.box)} is in the app's one Escape list and stands inside ${name(frameOf(x.box) ?? x.box)}, which draws a shade — say \`inPlace\` where it joins, or \`holds\` if it keeps Tab (ui/sheetfocus.ts)`)
    for (const n of standing()) {
      if (!inSight(n) || n.closest(OUTSIDE) || n.matches('[data-stand-in]') || claimed.has(n)) continue
      failures.push(`[escape-checker] ${name(n)} stands over the page and is not in the app's one Escape list — join it (ui/sheetfocus.ts useSheet, useStands or escCloses)`)
    }
    for (const x of seen) {
      const fr = x.inPlace ? null : frameOf(x.box), t = fr ? trap(fr) : ''
      if (t) failures.push(`[escape-checker] ${name(fr!)} is in the app's one Escape list and hangs in ${t}, which has a layer of its own that the list does not raise: its number counts only in there, so an older window can cover it — name the box as a strip that rises (ui/layers.ts RISES), or draw the thing on the page (ui/hang.ts)`)
    }
    const f = _escFront(), front = f && frameOf(f)
    /* (a row or a picked seat has no layer of its own) */
    if (!front || seen.some(x => x.box === f && x.inPlace)) return
    for (const x of seen) {
      const o = frameOf(x.box), at = o ? partAt(front, o) : null
      if (!o || !at) continue
      const b = standsAt(at[0]), a = standsAt(at[1])
      if (a != null && b != null && a >= b) failures.push(`[escape-checker] Escape would close ${name(front)} (${name(at[0])} at layer ${b}), and ${name(o)} (${name(at[1])} at layer ${a}) is drawn over it`)
    }
  }
})
