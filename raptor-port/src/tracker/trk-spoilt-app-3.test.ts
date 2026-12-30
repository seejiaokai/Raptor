// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED], his D4822: a backup with one unprintable value that is taken, in the whole app, part 3 of 3.
   The case itself, and why it is split over files: test-support/trk-spoilt-kit.ts. */
import { withThird } from '../test-support/msq-world'
import { appPart, spoiltFile } from '../test-support/trk-spoilt-kit'

withThird()
spoiltFile()

appPart(3)
