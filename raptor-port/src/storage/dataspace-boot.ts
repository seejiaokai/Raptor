/* THE FIRST THING THE APP RUNS (main.tsx's first import): a preview build — VITE_DATA_SPACE given by the publish
   workflow, `.github/workflows/pages.yml`, as `pr-<number>` — keeps its saved data apart from the main GitHub link's and
   every other preview's (his D3356; storage/dataspace.ts says how). Every other build sets nothing, and this does
   nothing. It is main.tsx's first import (pinned by dataspace.test.ts), so in the source nothing runs before it. In the
   BUILT app that is not the whole story: the entry file first runs the shared files it imports (the Leave War store,
   the input editor, the week navigation…), and only then its own code, this module included. That is safe because no
   module the entry imports touches a store while it loads — each reads `localStorage` by its bare name inside a
   function called after start, and so meets the replaced store (checked module by module by chat 293's code reads,
   Opus and Fable). A module that read a store at its top level — today only the Tracker's `core.js`, `barHidden`,
   reached only through the Tracker's lazy page — would read the main link's value if main.tsx ever imported it
   directly. */
import { installDataSpace, pruneClosedSpaces, closedAnswer } from './dataspace'

const space = String((import.meta.env as Record<string, unknown>).VITE_DATA_SPACE ?? '').trim()
if (space) {
  const real = installDataSpace(space)
  /* a few seconds after start, so the app's own first load is never slowed: the data of previews whose pull request
     has closed is taken away (storage/dataspace.ts, pruneClosedSpaces). A sibling preview lives at ../<n>/ of this
     one's own address (/Raptor/pr/<this>/ → /Raptor/pr/<n>/closed.txt); the closing job's note there, read plainly, is
     the one answer that removes anything — never a missing page (closedAnswer says why). */
  const base = new URL(String(import.meta.env.BASE_URL || './'), location.href)
  const exists = async (other: string): Promise<boolean | null> => {
    /* a check that hangs is given up after 8 seconds — "could not tell" — so no answer is ever acted on late */
    const r = await fetch(new URL('../' + other.slice('pr-'.length) + '/closed.txt', base), { cache: 'no-store', signal: AbortSignal.timeout(8000) })
    return closedAnswer(r, r.ok && !r.redirected ? await r.text() : null)
  }
  if (real.localStorage) setTimeout(() => { void pruneClosedSpaces(space, real.localStorage!, real.indexedDB, exists).catch(() => {}) }, 4000)
}
