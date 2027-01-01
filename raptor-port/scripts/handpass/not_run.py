"""Did a check that a break script started not run at all? The twin of mustRun in scripts/pc-door.mjs ([PC-DOOR], D4430).

A refusal of the PC's door, or a wait for the PC given up, is neither a pass nor a break caught: the script says so and
stops there. It stops by SystemExit, so a `finally` around the run still puts the broken file back.
"""
import os, re, sys

# Marked for every script that imports this: a slow test file of a break list is not sent away while the line is broken (D4851).
os.environ['PC_BREAK_RUN'] = '1'

NOT_RUN = re.compile(r'^PC (?:DOOR|BUSY) — NOT RUN', re.M)

def must_run(r):
    """r: what subprocess.run gave back. Gives it back when the check ran."""
    text = (r.stderr or '') + (r.stdout or '')
    at = NOT_RUN.search(text)
    if r.returncode == 0 or not at:
        return r
    sys.stderr.buffer.write((text[at.start():].rstrip() + '\nNo break was judged from this one on.\n').encode('utf-8'))
    raise SystemExit(r.returncode)
