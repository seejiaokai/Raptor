// The demo sign-ins, read from the suite's own file; never printed.
import fs from 'node:fs'
const line = fs.readFileSync('e2e/app.ts', 'utf8').split("page.fill('#lpass',")[1].split(')')[0].split("'")
export const secretFor = who => who === 'ad' ? line[3] : line[5]
