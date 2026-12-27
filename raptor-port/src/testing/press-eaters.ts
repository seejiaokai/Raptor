/* A TEST NEVER LEAVES ITS PRESS-EATER TO THE NEXT ONE — loaded into every test file of both suites by marks-guard.ts.

   A press off a question card, and the second tap on an answer, are eaten by listeners on the window that outlive the page by up to
   half a second (ui/AskCard.tsx swallowRest and eatAnswerTwin). In the app that is what they are for; between two tests it made the next
   test's first click go unheard, only when the machine was quick enough. So each test's end ends them, by the file's own switch.

   ONLY WHERE THE CARD'S FILE IS LOADED, read from vitest's own module registry as the entry checker reads the store's: loading it here
   would bring React and the window list into every engine test. Where the registry cannot be read (a change of vitest) it is loaded, so
   such a change makes tests slower, never leaky. The cases: press-eaters.test.tsx, run in each suite.

   EVERY CARD THIS TEST FILE HAS LOADED IS ENDED, not only the one the registry names now: vi.resetModules() empties the registry, and
   the page goes on with the card it imported (src/ui/msq-guard-open.test.tsx, src/ui/timing-session.test.tsx). So each is noted
   before and after every test. One a test both loads and drops within itself is not seen; no test file does that. */
import { afterEach, beforeEach } from 'vitest'

type Card = typeof import('../ui/AskCard')
const CARD = /\/src\/ui\/AskCard\.tsx$/
const cards = new Set<Card>()

/** the question card's file as this test file has it loaded now; null where it has not, or has dropped it (vi.resetModules);
 *  undefined where the registry cannot be read */
export function cardLoaded(): Card | null | undefined {
  const map: Map<string, { exports?: unknown }> | undefined = (globalThis as any).__vitest_worker__?.evaluatedModules?.idToModuleMap
  if (!map || typeof map.entries !== 'function') return undefined
  for (const [id, mod] of map.entries()) {
    if (!CARD.test(String(id).split('\\').join('/'))) continue
    const card = mod?.exports as Card | undefined
    /* the file's place kept with nothing in it is a drop only if it has been read here before: else vitest keeps it elsewhere now */
    return card ?? (cards.size ? null : undefined)
  }
  return null
}
const note = () => { const card = cardLoaded(); if (card) cards.add(card); return card }

beforeEach(() => { note() })
afterEach(async () => {
  if (typeof window === 'undefined') return
  if (note() === undefined) cards.add(await import('../ui/AskCard'))
  for (const card of cards) card.resetAnswerTwin()
})
