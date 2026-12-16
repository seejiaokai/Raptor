// Used by e2e-parts.test.mjs with --list. Playwright's JSON report loses
// the filters, and even a filtered project can still list every file.
export const listingPrefix = 'E2E-GUARD-JSON '

export default class ConfigReporter {
  printsToStdio() { return true }

  onBegin(config, suite) {
    const files = new Map(config.projects.map(p => [p.name, new Set()]))
    const helperOnly = new Map(config.projects.map(p => [p.name, []]))
    for (const projectSuite of suite.suites) {
      const { name } = projectSuite.project()
      // A helper can declare a test on behalf of a file. Count the file Playwright loaded.
      for (const fileSuite of projectSuite.suites) {
        const tests = fileSuite.allTests()
        if (!tests.length) continue
        const file = fileSuite.location.file
        files.get(name).add(file)
        if (tests.every(test => test.location.file !== file)) helperOnly.get(name).push(file)
      }
    }

    const { grep, grepInvert, shard, forbidOnly } = config
    const projects = config.projects.map(p => ({
      name: p.name, grep: p.grep, grepInvert: p.grepInvert,
      // Playwright resolves sharding for the run as a whole.
      shard: p.shard ?? shard,
      testIgnore: p.testIgnore, testDir: p.testDir, files: [...files.get(p.name)],
      helperOnly: helperOnly.get(p.name),
    }))
    process.stdout.write(listingPrefix + JSON.stringify({ grep, grepInvert, shard, forbidOnly, projects },
      (_, value) => value instanceof RegExp ? { source: value.source, flags: value.flags } : value) + '\n')
  }
}
