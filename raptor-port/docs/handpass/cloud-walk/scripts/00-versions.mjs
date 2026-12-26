// The two browsers' versions.
import { launch } from './lib.mjs'
for (const e of ['webkit', 'chrome']) { const b = await launch(e); console.log(e, b.version()); await b.close() }
