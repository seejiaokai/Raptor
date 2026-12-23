#!/bin/bash
cd "D:/raptor-work/chats/Raptor/vibrant-wilson-f91ec2/raptor-port"
export SC_ORIGIN=http://localhost:4600 SC_DIST=D:/raptor-work/441/build-4a3c1370c9 PHONE=1
for k in D E F K4; do
  SC_OUT=D:/raptor-work/441/walks/g3/$k-p SC_RUN=$k-p node scripts/handpass/l441/g3/g3-$k.mjs > D:/raptor-work/441/walks/g3/$k-p.txt 2>&1
  echo "$k-p exit $?" >> D:/raptor-work/441/walks/g3/phone-chain2.txt
done
echo chain2 done >> D:/raptor-work/441/walks/g3/phone-chain2.txt
