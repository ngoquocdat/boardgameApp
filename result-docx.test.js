'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {buildResultDocx}=require('./result-docx');
const summary={code:'ABC123',phase:'closed',hand:3,closedAt:Date.UTC(2026,11,11,4),players:[{name:'A',packs:2,issued:2000,stack:2400,profitLoss:400,committed:0},{name:'B',packs:1,issued:1000,stack:600,profitLoss:-400,committed:0}]};
test('DOCX export produces an Office Open XML ZIP package',async()=>{const b=await buildResultDocx(summary);assert.ok(Buffer.isBuffer(b));assert.equal(b.subarray(0,4).toString('hex'),'504b0304');assert.ok(b.includes(Buffer.from('word/document.xml')));});
test('DOCX export rejects unfinished or unbalanced sessions',async()=>{await assert.rejects(buildResultDocx({...summary,phase:'playing'}),/chốt phiên/);await assert.rejects(buildResultDocx({...summary,players:[{...summary.players[0],stack:2500},summary.players[1]]}),/cân bằng chip/);});
