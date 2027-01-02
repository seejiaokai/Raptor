/// <reference types="vitest/config" />
import { availableParallelism } from 'node:os'
import { createRequire } from 'node:module'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { TimedSequencer } from './src/testing/timed-sequencer'
import { powerAppsPage } from './src/powerapps/vite-plugin'

// D4020: reuse the enclosing build's place, or count a direct Vite invocation here.
function countBuild(): Plugin {
  let finish: ((ok: boolean) => void) | undefined
  const close = (ok: boolean) => {
    finish?.(ok)
    finish = undefined
  }
  return {
    name: 'pc-record',
    apply: 'build',
    async buildStart() {
      if (process.env.VITEST || process.env.CI !== undefined) return
      try {
        const { startLightJob } = createRequire(import.meta.url)('./scripts/pc-places.mjs')
        finish = await startLightJob('build')
      } catch (error) {
        // The PC stayed busy for the whole wait: this build does not run ([PC-DOOR], D4430).
        if ((error as { busy?: boolean }).busy) throw error
        console.warn('Running build uncounted:', error)
      }
    },
    buildEnd(error) { if (error) close(false) },
    closeBundle() { close(true) },
  }
}

export default defineConfig(({ mode }) => ({
  /* relative asset paths, so the same build works served from the domain
     root (vite preview, the probes) AND from a sub-path (GitHub Pages
     serves project sites at /<repo>/) */
  base: './',
  /* the Power Apps build (`npm run build:powerapps`, [M365-HOSTING-TRIAL]) alone moves the page's inline script into a
     file, the player's content rules refusing an inline one (src/powerapps/vite-plugin.ts) */
  plugins: [react(), mode === 'powerapps' && powerAppsPage(), countBuild()],
  /* THE BUILD'S LIST OF ITS FILES, page-files.json beside index.html (D1633, 4 Nov 26). Retry on a page whose download
     failed fetches that page's files afresh before it reloads the app — WebKit keeps a failed file failed even across a
     reload until then (the re-walk, 4 Nov 26) — and reads their names here: each page under its source path
     (src/leavewar/LeaveWarPage.tsx, src/tracker/TrackerPage.tsx — ui/Shell.tsx names them; pagedownload.ts reads it). */
  build: { manifest: 'page-files.json' },
  test: {
    /* (the second reads the stylesheets once a run for the Escape checker: src/testing/layered.ts) */
    globalSetup: ['./scripts/pc-record.mjs', './src/testing/layered.ts'],
    /* GitHub's unit legs (`--shard=k/n`, .github/workflows/deploy.yml) split the files by their measured time, not
       vitest's equal-count hash split, which put the heavy files on one machine ([CI-UNIT-SHARE-2-6], 21 Oct 26);
       without --shard (his PC, `npm test`) it is vitest's own order. src/testing/timed-sequencer.ts. */
    sequence: { sequencer: TimedSequencer },
    /* AT MOST TWELVE FILES AT ONCE ([TEST-DIET], his D3905, 12 Dec 26). Measured on his PC (16 processors, 48 GB) on
       the night of 11-12 Dec 26: at vitest's own width (one fewer than the processors) free memory fell as low as
       83 MB; at 12 it stayed above 3 GB, the slow cases moved away from the 20-second limit (cases over 10 s: 14
       against 32-39) and the step took about 30 s longer
       (raptor-port/docs/superpowers/briefs/2026-12-12-pc-measure.md). A smaller machine — GitHub's four — keeps
       vitest's own width, one fewer than its processors. */
    maxWorkers: Math.max(1, Math.min(12, availableParallelism() - 1)),
    /* TWO PROJECTS, not one include list (16 Aug 26, the Leave War merge).
       The vendored Leave War suite needs three things Raptor's suite must
       not inherit: a fixed TZ (its date maths is proven UTC-safe by running
       under Pacific/Midway, while Raptor's Inputs date-window tests read the
       real clock and would shift a day), jsdom by config (Raptor files opt
       in per-file with an @vitest-environment pragma), and a 20s timeout
       (365-column year renders under parallel workers — headroom, not a
       target; see the comment in the original leave-war repo's config).
       Projects give each suite its own worker pool, so the TZ cannot bleed.
       `globals: true` is load-bearing for leavewar: testing-library's
       auto-cleanup registers off a global afterEach. */
    projects: [
      {
        extends: true,
        test: {
          name: 'raptor',
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['**/node_modules/**', 'src/leavewar/**'],
          /* the marks guard ([WARN-HIDE-KEPT], 1 Oct 26): after every validate() of every test, each puck flag must
             belong to a warning of its own — src/testing/marks-guard.ts; the entry checker (the guard rail's step K7):
             no squadron or view change by press goes through with something open its door did not leave out, and
             nothing opens behind a refusal — src/testing/entry-checker.ts; everything over the page is in the one Escape list
             — src/testing/escape-checker.ts; the stamp guard (D4204): every line the change history keeps must be of a kind
             its table holds — src/testing/histstamp-guard.ts; the history rule: what the change history kept of every
             command, Undo and Redo is held against what it did to people's days — src/testing/history-rule.ts; the record rule: a
             step that changes a published day keeps what it did on a line of its own — src/testing/record-rule.ts */
          setupFiles: ['src/testing/marks-guard.ts', 'src/testing/entry-checker.ts', 'src/testing/escape-checker.ts', 'src/testing/histstamp-guard.ts', 'src/testing/history-rule.ts', 'src/testing/record-rule.ts'],
          /* 20s like leavewar's, for the same reason: headroom on a slow
             shared runner, not a target. The default 5s failed main's deploy
             on 19 Aug 26 — a board.test.tsx test that runs ~1s locally timed
             out on a CI runner ~30% slower than this container, and the
             abandoned test's un-run cleanup cascaded a second, misleading
             failure. The same commit had passed the identical PR gate
             minutes earlier: the code was never wrong, the ceiling was. */
          testTimeout: 20_000,
        },
      },
      {
        extends: true,
        test: {
          name: 'leavewar',
          include: ['src/leavewar/**/*.test.{ts,tsx}'],
          setupFiles: ['src/leavewar/test-setup.ts'],
          environment: 'jsdom',
          globals: true,
          testTimeout: 20_000,
          env: { TZ: 'Pacific/Midway' },
        },
      },
    ],
  },
}))
