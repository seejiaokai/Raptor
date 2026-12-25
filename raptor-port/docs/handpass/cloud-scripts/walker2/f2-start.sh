cd D:/raptor-work/chats/Raptor/hungry-blackwell-1f3d7f/raptor-port
export WALK_PORT=${P:-4601} WALK_BROWSERS=${WB:-2} F2_BUILD=${F2_BUILD:-D:/raptor-work/595/build-385f09b} F2_RUN=${F2_RUN:-old} F2_CMD=${F2_CMD:-cmd}
rm -rf D:/raptor-work/595/walks/2026-12-25-fixes-2/$F2_CMD
node --import ./scripts/pc-browser.mjs D:/raptor-work/595/walks/2026-12-25-fixes-2/f2-repl.mjs
