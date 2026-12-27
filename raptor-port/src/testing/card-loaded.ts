/* WHICH QUESTION CARDS THIS TEST FILE HAS LOADED (ui/AskCard.tsx) — read by press-eaters.ts, which ends what a press off one left behind,
   and by its test. It hangs no hook of its own, so that the test proves the set-up's and not its own.

   ONLY WHERE THE CARD'S FILE IS LOADED, read from vitest's own module registry as the entry checker reads the store's: loading it here
   would bring React and the window list into every engine test. Where the registry cannot be read (a change of vitest) it is loaded, so
   such a change makes tests slower, never leaky.

   EVERY CARD THIS TEST FILE HAS LOADED IS KEPT, not only the one the registry names now: vi.resetModules() empties the registry, and
   the page goes on with the card it imported (src/ui/msq-guard-open.test.tsx, src/ui/timing-session.test.tsx). So each is noted before
   and after every test. One a test both loads and drops within itself is not seen; no test file does that. */
export type Card = typeof import('../ui/AskCard')
const CARD = /\/src\/ui\/AskCard\.tsx$/
/** every one noted so far */
export const cards = new Set<Card>()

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
/** the same, and kept */
export const note = (): Card | null | undefined => { const card = cardLoaded(); if (card) cards.add(card); return card }
