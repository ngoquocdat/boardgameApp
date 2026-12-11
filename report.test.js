'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {formatReport}=require('./public/report');
const summary={code:'ABC123',phase:'closed',hand:3,closedAt:Date.UTC(2026,11,11,4),players:[
  {name:'A',packs:2,issued:2000,stack:2400,profitLoss:400,committed:0},
  {name:'B',packs:1,issued:1000,stack:600,profitLoss:-400,committed:0}
]};
test('Final report shows packs, net results, conserved chips and no monetary conversion',()=>{const text=formatReport(summary);assert.match(text,/A \| 2 \| 2\.000 \| 2\.400 \| \+400/);assert.match(text,/B \| 1 \| 1\.000 \| 600 \| -400/);assert.match(text,/Net P\/L: 0/);assert.match(text,/Tổng pack: 3/);});
test('Only closed and balanced sessions can produce official share reports',()=>{assert.throws(()=>formatReport({...summary,phase:'playing'}),/chốt phiên/);assert.throws(()=>formatReport({...summary,players:[{...summary.players[0],stack:2500},summary.players[1]]}),/cân bằng chip/);});
