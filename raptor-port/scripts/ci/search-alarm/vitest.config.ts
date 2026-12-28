/* the run of its own that scripts/ci/search-alarm.test.mjs starts: these cases are red on purpose, so no other run collects them */
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { root: '.', include: ['scripts/ci/search-alarm/*.case.ts'], environment: 'jsdom', setupFiles: ['src/testing/marks-guard.ts'], maxWorkers: 2 },
})
