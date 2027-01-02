#!/bin/bash
# run.sh <script name without .mjs> : one of my scripts, its print kept beside the pictures
cd /home/user/Raptor/raptor-port || exit 1
unset PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD
export EV_DIST=/tmp/walk/dist EV_PICS=/tmp/walk/pics EV_CHROME=/usr/bin/google-chrome
node --import=file:///home/user/Raptor/raptor-port/scripts/pc-browser.mjs /tmp/walk/scripts/$1.mjs 2>&1 | tee -a /tmp/walk/steps.txt
