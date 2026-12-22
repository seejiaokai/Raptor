/* THE ESCAPE CHECKER — loaded into every test file of both suites (vite.config.ts setupFiles; the Leave War suite's own setup imports
   it), as the entry checker beside it. It is never part of the app.

   At every press or click any test makes, before the app hears it, it looks at the page as it stands and asks two things:
   1. IS EVERYTHING THAT STANDS OVER THE PAGE IN THE APP'S ONE LIST, AND THE OTHER WAY ROUND (ui/sheetfocus.ts)? What can stand over a page is what
      ui/layers.ts names (STANDS), and layertable.test.ts holds that table to the stylesheets. One that is up and not in the list would
      leave Escape to something behind it, and no list of exceptions says so for it: the test that opened it fails, by its name.
   2. IS THE NEWEST THING THE ONE DRAWN HIGHEST? What the next Escape closes must be what he sees in front.
   So a new window is caught by the first test that opens it and presses anything, whoever wrote it and whatever that test is about.

   ITS LIMITS, said: it sees what tests open; jsdom draws nothing, so "highest" is read from the layers the list and its table give,
   never from pixels; and the Timing readout (`data-bystander`) and the bell's sample on Admin's Display page are no such things. Nor is a
   box a test draws by hand to measure or press on, with no window behind it: it says so, `data-stand-in`, which nothing in the app may
   (escape-rollcall.test.ts). */
import { afterEach, beforeAll } from 'vitest'

const OUTSIDE = '[data-bystander], .bl-preview, [data-stand-in]'
let failures: string[] = []
const name = (n: Element) => `${n.tagName.toLowerCase()}${n.id ? '#' + n.id : ''}${[...n.classList].map(c => '.' + c).join('')}`

afterEach(() => {
  const f = failures
  failures = []
  if (f.length) throw new Error([...new Set(f)].join('\n'))
})
/* heard before the app's own first listener, which stops a press it answers: so it is hung as this file loads, and does nothing until
   the app's files are there */
let look: () => void = () => {}
if (typeof window !== 'undefined') for (const kind of ['keydown', 'click']) window.addEventListener(kind, () => look(), true)
beforeAll(async () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  /* after the test file's own mocks, as the entry checker's import */
  const { _escBoxes, _escSeen, _escFront } = await import('../ui/sheetfocus')
  const { STANDS, frameOf, standsAt } = await import('../ui/layers')
  const all = STANDS.map(r => r[0]).join(',')
  const inSight = (b: Element) => !b.closest('[hidden], .page:not(.on):not(.trk-askonly)')
  look = () => {
    const seen = _escSeen()
    /* joined is joined, in sight or not: some tests draw a page of the war by hand and never say it is the one showing */
    const claimed = new Set(_escBoxes().map(b => frameOf(b)))
    /* (a box with no name at all is a test's own stand-in: no stylesheet can give it a layer) */
    for (const x of seen) if (!x.inPlace && (x.box.className || x.box.id) && !frameOf(x.box)) failures.push(`[escape-checker] ${name(x.box)} is in the app's one Escape list and ui/layers.ts does not know its layer — name it in STANDS, or say it is drawn in the page's own flow (\`inPlace\`)`)
    for (const n of document.querySelectorAll<HTMLElement>(all)) {
      if (!inSight(n) || n.closest(OUTSIDE) || claimed.has(n)) continue
      failures.push(`[escape-checker] ${name(n)} stands over the page and is not in the app's one Escape list — join it (ui/sheetfocus.ts useSheet, useStands or escCloses)`)
    }
    const f = _escFront(), front = f && frameOf(f)
    /* (a row or a picked seat has no layer of its own) */
    if (!front || seen.some(x => x.box === f && x.inPlace)) return
    for (const x of seen) {
      const o = frameOf(x.box)
      if (!o || o === front || o.contains(front) || front.contains(o) || frameOf(o.parentElement) !== frameOf(front.parentElement)) continue
      const a = standsAt(o), b = standsAt(front)
      if (a != null && b != null && a >= b) failures.push(`[escape-checker] Escape would close ${name(front)} (layer ${b}), and ${name(o)} (layer ${a}) is drawn over it`)
    }
  }
})
