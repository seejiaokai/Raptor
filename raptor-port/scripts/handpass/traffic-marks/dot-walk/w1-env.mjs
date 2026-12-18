/* walker 1 of the D3279 dot walk (chat 281, 5 Dec 26): the settings, set BEFORE tm-lib loads (it reads them once at import) */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
process.env.TM_URL ||= 'http://localhost:4294/'
process.env.TM_OUT ||= path.resolve(here, '../../../../docs/img/handpass/2026-12-05-traffic-dot/walk')
process.env.TM_LOG ||= 'C:/Users/User/AppData/Local/Temp/claude/s/734957849937/scratchpad/w1-run.log'
