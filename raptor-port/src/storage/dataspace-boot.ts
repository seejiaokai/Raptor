/* THE FIRST THING THE APP RUNS (main.tsx's first import): a preview build — VITE_DATA_SPACE given by the publish
   workflow, `.github/workflows/pages.yml`, as `pr-<number>` — keeps its saved data apart from the main GitHub link's and
   every other preview's (his D3356; storage/dataspace.ts says how). Every other build sets nothing, and this does
   nothing. It has to be a module of its own, imported before everything else: ES modules run in import order, and
   several of the app's modules read the browser's store while they load. */
import { installDataSpace, pruneClosedSpaces } from './dataspace'

const space = String((import.meta.env as Record<string, unknown>).VITE_DATA_SPACE ?? '').trim()
if (space) {
  const real = installDataSpace(space)
  /* a few seconds after start, so the app's own first load is never slowed: the data of previews GitHub no longer
     serves is taken away (storage/dataspace.ts, pruneClosedSpaces). A sibling preview lives at ../<n>/ of this one's
     own address (/Raptor/pr/<this>/ → /Raptor/pr/<n>/index.html); 404 is the one answer that removes anything. */
  const base = new URL(String(import.meta.env.BASE_URL || './'), location.href)
  const exists = async (other: string): Promise<boolean | null> => {
    const r = await fetch(new URL('../' + other.slice('pr-'.length) + '/index.html', base), { method: 'HEAD', cache: 'no-store' })
    return r.ok ? true : r.status === 404 ? false : null
  }
  if (real.localStorage) setTimeout(() => { void pruneClosedSpaces(space, real.localStorage!, real.indexedDB, exists).catch(() => {}) }, 4000)
}
