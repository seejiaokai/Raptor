// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED], his D4822: a backup with one unprintable value that is refused, in the whole app; and the
   roll-call of the parts. The case itself, and why it is split over files: test-support/trk-spoilt-kit.ts. */
import { readdirSync, readFileSync } from 'fs'
import { expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { APP_PARTS, PARTS, refusedFiles, spoiltFile } from '../test-support/trk-spoilt-kit'

withThird()
spoiltFile()

refusedFiles()

it('every part of the case has a file of its own that runs it, and no other', () => {
  const runs = (kind: string) => readdirSync(__dirname).filter(n => n.startsWith('trk-spoilt-' + kind + '-')).sort().map(n =>
    n + ' runs ' + readFileSync(__dirname + '/' + n, 'utf8').split(/\r?\n/).filter(l => l.startsWith(kind + 'Part(')).join(' '))
  expect(runs('engine')).toEqual(PARTS.map(n => 'trk-spoilt-engine-' + n + '.test.ts runs enginePart(' + n + ')'))
  expect(runs('app')).toEqual(APP_PARTS.map(n => 'trk-spoilt-app-' + n + '.test.ts runs appPart(' + n + ')'))
})
