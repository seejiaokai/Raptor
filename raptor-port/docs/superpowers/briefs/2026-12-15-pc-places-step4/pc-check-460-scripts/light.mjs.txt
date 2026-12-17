// A light-job stand-in (never evidence for a real unit file's route).
import { pathToFileURL } from 'node:url'
import { resolve, join } from 'node:path'
import { appendFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
const { startLightJob } = await import(pathToFileURL(resolve('scripts/pc-places.mjs')))
const [name, seconds] = process.argv.slice(2)
const mark = e => { const l = `${new Date().toISOString()} ${name} ${e} pid=${process.pid}`; console.log(l); appendFileSync(join(process.env.TRIAL_CASE || '.', 'events.log'), l + '\n') }
const finish = await startLightJob('unit file')
mark('LIGHT START')
await wait(Number(seconds) * 1000)
await finish?.(true)
mark('LIGHT END')
