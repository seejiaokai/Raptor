Model: Fable 5.2 (claude-fable-5-2), a fresh blind reader. Commit read: 23245e6ac, the exported copy at D:/rr/293-fable only. No file in the copy changed; two scratch files under D:/rr/293-fable-scratch/ (graph.mjs, guard.test.mjs).

## Summary

- **Two findings**, both in the workflow, neither a data crossing: F1 (the main link can miss a merge and stay old) and F2 (the "no preview without its own data" guard checks the wrong thing).
- **No crossing of saved data found** in the code as written (questions 1, 2, 3, 6).
- **The host's chunk-order point:** no module that can load before the entry touches a store while it loads. The proposed fix as worded is probably not sound under Vite; a variant is.

---

## F1 — The main GitHub link can miss an app merge until the next app merge

**Concrete failure**
1. An app pull request A is merged; main's checks start (about 6 to 9 minutes).
2. Before they finish, a notes-only pull request B merges (rulings, HANDOFF — these merge by themselves all day).
3. A's checks pass and the main-link job runs. It finds main's tip is B, not A, prints "main's own run publishes it", and publishes nothing.
4. B never has a run: deploy.yml's push trigger ignores `**.md` and `.claude/**`.
5. https://seejiaokai.github.io/Raptor/ stays on the build before A, in both browsers, until some later app merge or a hand run. D3353 says every merge rebuilds it.

**Cause**
- `.github/workflows/pages.yml:64-70`: publishes only if the run's commit equals main's tip.
- `.github/workflows/deploy.yml:87-97`: the push `paths-ignore`, so a notes-only tip has no run.

**Exact fix**
In the "newest" step, when `SHA != tip`, do not stop outright:
- Ask GitHub to compare `SHA...tip`.
- Publish the checked commit (`sha=$SHA`) when the status is `ahead`, fewer than 300 files are listed, and every file is a note by deploy.yml's own list (`notesOnly` in `raptor-port/scripts/ci/checks-passed.mjs`; check out `scripts/ci/` sparsely first).
- Skip on `behind`, `diverged`, or any non-note file. That still stops a late re-run of an older check (Fable's scenario 16).
- Put the decision in a pure function so it can be tested.

**Failing test — NOT RUN** (the function does not exist yet; add to `raptor-port/scripts/pages-publish.test.mjs`)
```js
import { mainLinkGo } from './pages-publish.mjs'
import { notesOnly } from './ci/checks-passed.mjs'
test('a notes-only merge landing while main\'s checks run does not leave the main link behind (D3353)', () => {
  const A = 'a'.repeat(40), B = 'b'.repeat(40)
  // the run's commit is main's tip: published
  assert.deepEqual(mainLinkGo({ runSha: A, tipSha: A }), { go: true, sha: A })
  // main moved on by notes only (no run of its own will ever come): the checked commit is published
  assert.deepEqual(mainLinkGo({ runSha: A, tipSha: B, status: 'ahead', files: ['HANDOFF.md', '.claude/rules/decisions/how-we-work.md'], notesOnly }), { go: true, sha: A })
  // main moved on by app code: that commit's own run publishes
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, status: 'ahead', files: ['raptor-port/src/main.tsx'], notesOnly }).go, false)
  // a late re-run of an older check never puts an older build back (scenario 16)
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, status: 'behind', files: [], notesOnly }).go, false)
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, status: 'diverged', files: ['HANDOFF.md'], notesOnly }).go, false)
  // a list GitHub cut short (300 files) is never taken as notes only
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, status: 'ahead', files: Array(300).fill('HANDOFF.md'), notesOnly }).go, false)
})
```
The host can confirm the cause without running anything, by reading the two YAML ranges above side by side.

---

## F2 — The guard "never publish a preview that would run on the main link's saved data" does not look at the separation code

**Concrete failure**
- A pull request whose trial merge has lost or moved the first line of main.tsx (`import './storage/dataspace-boot'`) — for example a merge-clash resolution in main.tsx — still builds with `VITE_DATA_SPACE=pr-N`.
- The grep passes and the preview is published.
- Opened on his iPhone or PC, it reads and writes the main link's own keys (`raptor:…`, `leavewar:…`, `ocuLocal:…`, the `raptor-docs` drawer). That is exactly what the step says it refuses.

**Cause**
- `.github/workflows/pages.yml:166` greps for ``VITE_DATA_SPACE:`pr-N` ``. That is the build-settings object Vite writes wherever the whole `import.meta.env` is used.
- It is used whole at `raptor-port/src/main.tsx:37` and `raptor-port/src/storage/boot.ts:87`, independent of dataspace-boot.ts.
- So the string is in every bundle built with the setting, installer or not. The guard also cannot see the load order (see the host's point).
- `raptor-port/scripts/pages-publish.test.mjs:125` pins the same hollow pattern.

**Exact fix**
1. Replace the grep with one for a string only dataspace.ts puts in the bundle, e.g. `grep -q 'not a data space name' dist/assets/*.js`.
2. Add the unit test below, pinning main.tsx's first import.
3. The real proof is behaviour: one browser test on a build made with `VITE_DATA_SPACE=pr-7`.
   - Seed a main key first (`raptor:probe`).
   - Record every `getItem` / `setItem` / `removeItem` on `Storage.prototype` and every `IDBFactory.prototype.open`.
   - Start the app, open each page, and expect no key or name without `space:pr-7:`, and `raptor:probe` unchanged.
   - This also catches a load-order break, whatever the chunking.

**Failing test 1 — RUN, fails as written** (D:/rr/293-fable-scratch/guard.test.mjs; it rests on a synthetic bundle line)
```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const YML = process.env.PAGES_YML || 'D:/rr/293-fable/.github/workflows/pages.yml'
test('the preview guard refuses a bundle that sets the space but never installs it', () => {
  const yml = readFileSync(YML, 'utf8').replace(/\r\n/g, '\n')
  const m = /grep -q(?:F)? ("(?:[^"\\]|\\.)*"|'[^']*') dist\/assets\/index-\*\.js/.exec(yml)
  assert.ok(m, 'the guard line is still a grep over the entry file')
  const needle = m[1].slice(1, -1).replace(/\\`/g, '`').replace(/\$PR/g, '7')
  const bundleWithoutSeparation =
    'const env={BASE_URL:`/Raptor/pr/7/`,DEV:!1,MODE:`production`,PROD:!0,SSR:!1,VITE_DATA_SPACE:`pr-7`};bootApp(chooseBackend(env),bootPolicyFrom(env))'
  assert.equal(bundleWithoutSeparation.includes(needle), false,
    'the guard passes a bundle that holds no separation code: it matches the build setting, not the installer')
})
```
**The true reproduction — NOT RUN** (the copy has no node_modules): delete line 2 of `src/main.tsx`, run `VITE_DATA_SPACE=pr-7 npm run build -- --base /Raptor/pr/7/`, then the workflow's grep with `PR=7`. It should exit 0, which is wrong.

**Failing test 2 — NOT RUN** (for `src/storage/dataspace.test.ts`; passes today, and holds the line the guard cannot)
```ts
import { readFileSync } from 'node:fs'
it('main.tsx imports the separation before anything else', () => {
  const src = readFileSync(new URL('../main.tsx', import.meta.url), 'utf8')
  const first = /^\s*import\s+(?:[^'"]*?from\s+)?['"]([^'"]+)['"]/m.exec(src)
  expect(first && first[1]).toBe('./storage/dataspace-boot')
})
```

---

## The host's point — shared chunks that run before the entry's first line

**There is none.** No module the entry can pull in ahead of itself touches localStorage, sessionStorage or indexedDB while it loads, or keeps a reference to the real store from then.

**How I checked**
- A script (graph.mjs) followed every static import from `src/main.tsx`: 339 modules. Separately it followed the lazy-only ones: 110, behind the dynamic imports of the Leave War page, the Tracker page and the board helpers.
- I grepped all of them for the three store names and a `storage` listener, then read every hit.
- 18 statically reachable files mention a store. Leaving aside dataspace-boot.ts and dataspace.ts, the separation itself, 8 are comments only and 8 touch a store only inside a function called after start:
  - `leavewar/state/storage.ts:31-56` (inside `localBackend`, first called by `initStore` from `src/boot.ts:106`)
  - `storage/boot.ts:104` (`chooseBackend`, called at `main.tsx:37`)
  - `storage/browser.ts:37` (a constructor default, evaluated at `boot.ts:110-111`)
  - `storage/docstore.ts:26-27` (opened lazily)
  - `ui/board.ts:652-653` (called from `wireSideGrip`)
  - `ui/pagedownload.ts:82-90`
  - `ui/InputsCal.tsx:327,332`
- No `globalThis.` / `self.` / `window[...]` route to a store, no `Storage.prototype` use, no worker, no service worker, no BroadcastChannel, no cookie, no Cache use anywhere in `src`.
- react and react-dom are the only runtime dependencies.

**The one top-level read in the whole app**
- `src/tracker/app/core.js:833`: `export let barHidden = prefGet('barHidden') === '1'`, which reads localStorage as the module loads.
- It is lazy-only (reached only through `tracker/TrackerPage.tsx`), so it runs after the entry.
- It is the live example of what would cross silently if a statically imported module ever imported core.js: the preview would read the main link's `ocuLocal:barHidden`.

**Limits of the check**
- It is on the source, not the built files.
- A store reached under a made-up name would not be found.

**Is the structural fix sound?**
- By the browser's rules, yes: module scripts without `async` run in document order.
- Under Vite, as worded, probably not. Vite folds every `<script type="module" src>` of index.html into the page's one entry, and the shared chunks still run ahead of it. I know this from Vite's behaviour; I have not built it here.
- The host can settle it in one build: if `dist/index.html` shows one script tag, it is not sound.
- **The variant that is sound whatever the chunking:**
  - Make the entry two statements: install the space, then `import('./app-main')`, with today's main.tsx body moved there.
  - A dynamic import runs only after the line before it, so nothing of the app can load first. This is a language rule, not the bundler's choice.
  - Cost: one more step in the first download; a preload hint can win it back.
- The Vite 8 bundler's strict-execution-order option is experimental; I would not rest the rule on it.
- Either way, keep F2's browser test as the proof.

---

## The six questions

**1. Can saved data cross between links? Not found.**
- Every store access in `src` goes through the bare globals, which are replaced.
- The app has no `storage` listener of its own (only `dataspace.ts:178`), so another link's write is never read from an event.
- Tab storage holds one note (`talon:reopen-page`, `pagedownload.ts:66-90`), prefixed like the rest.
- The Tracker's doorway is the app's own store plus `ocuLocal:` preferences. The Leave War uses `leavewar:` plus view keys. The drawer is one database. All go through the view.
- The old-data import scans only the view, so a preview never imports the main link's old `ocu:` keys.

**2. Can the main link's data change? No.**
- With no space set, nothing is installed (`dataspace-boot.ts:8-9`).
- A preview's `clear()` removes only its own keys.
- The clean-up removes only keys matching `space:pr-<n>:`.
- Indirect only: every link shares one storage allowance, which the clean-up exists for. The main link itself never cleans; it relies on a later preview being opened.

**3. The closed-preview clean-up: I could not make it remove the wrong data.**
- Only a 404 removes anything. A thrown fetch, a 5xx, a 429 or an offline phone all read as "could not tell".
- Its own space and every name that is not `pr-<n>` are skipped. The main link's keys cannot match.
- A publish replaces a folder in one commit, so there is no half-published state.
- One accepted loss: a preview taken down as notes-only and later republished loses its data if another preview started in between.
- It runs once, 4 seconds after start, and its failure is swallowed, so it cannot break the start.
- Its removal is one synchronous pass: a short stutter on a phone holding several closed previews.

**4. The workflow.**
- A preview can write only `pr/<n>/`. `slotDir` refuses anything else, and the number is GitHub's own.
- No `${{ }}` holding a title or branch name sits in a `run:` line.
- Forks are excluded from all three write jobs.
- Two publishes at once are held apart by the lease and retry.
- The main link cannot move back through the automatic path.
- A commit whose checks failed is not published, except by a hand run (`pages.yml:42`), which publishes main's tip without looking at its checks. By design; worth a line in its comment.
- F1 and F2 are above.
- Two small notes, not findings:
  - A pull request that clashes with main starts no run, so its preview stays on its last build.
  - A Dependabot pull request would fail the publish step (read-only token); there is no Dependabot file in the repo.

**5. Vercel: sound as read.**
- `main: true` beside `"**": false` deploys main only, by Vercel's documented rule that a branch deploys when any matching rule is true.
- I know this from the docs, not a live run. The first merge is the proof: check that a Production build starts.
- The ignore script skips any named branch that is not main, and treats main and an unnamed branch as before.

**6. The separated store: correct for every use in the app.**
- No caller uses `Object.keys(localStorage)`, `for…in`, `localStorage[k]` or `JSON.stringify(localStorage)`; there is no `instanceof Storage`.
- The cached key list is dropped on every write through the view, on any change of the real store's size, and on a `storage` event.
- A stale list between another tab's write and its event can only give a key whose value reads null, which every scan already handles.

---

## Tidiness note (filed, not fixed)

- **Not needed?**
  - `vercel-ignore.mjs:96` repeats the branch test `decide` already makes at line 52.
  - `SpaceStorage.forget()` and the `views` array exist only for the one listener.
- **Said twice?**
  - The four-line sparse-checkout list appears twice in pages.yml (and again in deploy.yml).
  - The three-line token header is written three times.
  - The "why each link has its own data" story is told in dataspace.ts, dataspace-boot.ts, pages.yml and pages-publish.mjs.
- **Harder to read than it must be?**
  - `pruneClosedSpaces` walks the whole store once per closed preview; one pass grouping keys by space would read more plainly.
  - `dataspace-boot.ts:16` builds the sibling address with `other.slice('pr-'.length)`; a named helper would say what it is.