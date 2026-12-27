// chat 368 — the drawing check of [DRAFT-COUNT-HANDOVER]'s built day heading (D1494, D1495): the BUILT app, in the
// drawing's own saved world (D:/raptor-work/361/world.json — Friday: the Original out, AL1 waiting; Wednesday busy:
// AL1..AL6 out, AL7 waiting), measured by the drawing's own measure() (copied from r3-draw.mjs, the built History
// button read as its CLOCK), at his PC (D) and his iPhone (P). Nothing is faked: no CSS laid on, no node changed.
// usage (from raptor-port):  D360_BUILD=<dist folder> node D:/raptor-work/368/check.mjs D|P
import { chromium, newWorld, ORIGIN, asAd, goPage, signOff, mk } from 'file:///D:/raptor-work/361/r3-lib.mjs'
const SIZE = process.argv[2] || 'D', phone = SIZE === 'P'
const OUT = mk('D:/raptor-work/368/pics/')
const browser = await chromium.launch()
const { page, errors } = await newWorld(browser, { phone, storageState: 'D:/raptor-work/361/world.json' })
await page.goto(ORIGIN + '/')
