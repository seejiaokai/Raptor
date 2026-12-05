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
import { installDataSpace, clearOtherSpaces } from './dataspace'

const space = String((import.meta.env as Record<string, unknown>).VITE_DATA_SPACE ?? '').trim()
if (space) {
  const real = installDataSpace(space)
  /* a few seconds after start, so the app's own first load is never slowed: every OTHER preview's saved test data is
     cleared (his D3367; storage/dataspace.ts, clearOtherSpaces) — at each start, a reload included, as D3367's row
     says. A tab that got no token (the main link alone fills the store) saves nothing and clears nothing: it did what
     clearing it could at its start, and with no token of its own it could not tell it had been cleared since (the
     fifth short re-read, chat 296) */
  if (real.localStorage && real.token() != null) setTimeout(() => { void clearOtherSpaces(space, real.localStorage!, real.indexedDB, real.token(), real.startedAt).catch(() => {}) }, 4000)
}
