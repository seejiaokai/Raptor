/* THE FIRST THING THE APP RUNS (main.tsx's first import): a preview build — VITE_DATA_SPACE given by the publish
   workflow, `.github/workflows/pages.yml`, as `pr-<number>` — keeps its saved data apart from the main GitHub link's and
   every other preview's (his D3356; storage/dataspace.ts says how). Every other build sets nothing, and this does
   nothing. It has to be a module of its own, imported before everything else: ES modules run in import order, and
   several of the app's modules read the browser's store while they load. */
import { installDataSpace } from './dataspace'

const space = String((import.meta.env as Record<string, unknown>).VITE_DATA_SPACE ?? '').trim()
if (space) installDataSpace(space)
