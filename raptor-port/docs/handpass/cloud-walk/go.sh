#!/bin/bash
# go.sh <script.mjs> : one walk script, from raptor-port
cd /home/user/Raptor/raptor-port
unset PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD
EV_DIST=/tmp/walk/dist EV_PICS=/tmp/walk/pics EV_CHROME=/usr/bin/google-chrome node --import=file:///home/user/Raptor/raptor-port/scripts/pc-browser.mjs /tmp/walk/scripts/$1
