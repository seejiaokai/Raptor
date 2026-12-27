/* A TEST NEVER LEAVES ITS PRESS-EATER TO THE NEXT ONE — loaded into every test file of both suites by marks-guard.ts.

   A press off a question card, and the second tap on an answer, are eaten by listeners on the window that outlive the page by up to
   half a second (ui/AskCard.tsx swallowRest and eatAnswerTwin). In the app that is what they are for; between two tests it made the next
   test's first click go unheard, only when the machine was quick enough. So each test's end ends them, by the file's own switch.

   ONLY WHERE THE CARD'S FILE IS LOADED, read from vitest's own module registry as the entry checker reads the store's: loading it here
   would bring React and the window list into every engine test. Where the registry cannot be read (a change of vitest) it is loaded, so
   such a change makes tests slower, never leaky. The cases: press-eaters-cases.tsx, run in each suite. */
import { afterEach } from 'vitest'

type Card = typeof import('../ui/AskCard')
const CARD = /\/src\/ui\/AskCard\.tsx$/

/** the question card's file as this test file loaded it; null where it has not, undefined where the registry cannot be read */
export function cardLoaded(): Card | null | undefined {
  const map: Map<string, { exports?: unknown }> | undefined = (globalThis as any).__vitest_worker__?.evaluatedModules?.idToModuleMap
  if (!map || typeof map.entries !== 'function') return undefined
  for (const [id, mod] of map.entries()) if (CARD.test(String(id).split('\\').join('/'))) return mod?.exports as Card | undefined
  return null
}

afterEach(async () => {
  if (typeof window === 'undefined') return
  const card = cardLoaded()
  if (card !== null) (card ?? await import('../ui/AskCard')).resetAnswerTwin()
})
