// @vitest-environment jsdom
/* [TRK-EVENTS-LIST-UNCHECKED], his D4822: every value of a Tracker backup made wrong in every way, on the engine, part 3 of 4.
   The case itself, and why it is split over files: test-support/trk-spoilt-kit.ts. */
import { withThird } from '../test-support/msq-world'
import { enginePart, spoiltFile } from '../test-support/trk-spoilt-kit'

withThird()
spoiltFile()

enginePart(3)
