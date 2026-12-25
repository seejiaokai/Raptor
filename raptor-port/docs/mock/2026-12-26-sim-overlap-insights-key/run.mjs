/* one run: the worlds made, then the pictures at both sizes (kit.mjs says how) */
import { engine, result, finishWalk } from './kit.mjs'
import { stage } from './stage.mjs'
import { draw } from './draw.mjs'
const sizes = (process.env.SIZE || 'desk,phone').split(',')
const pc = await engine(false), iphone = await engine(true)
await stage(pc, (process.env.STAGE ?? 'sim,key').split(','))
if (sizes.includes('desk')) await draw(pc, false)
if (sizes.includes('phone')) await draw(iphone, true)
await pc.close(); await iphone.close(); await finishWalk(result() ? 1 : 0)
