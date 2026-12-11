'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {server,initializeStorage,closeStorage}=require('./server');

test('native mobile history download: authenticated full hand, all events, no secrets',async()=>{
 await initializeStorage({url:'',file:':memory:',requireDatabase:false});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const post=async (route,body,key)=>{const res=await fetch(base+'/api/'+route,{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify(body)});const data=await res.json();assert.equal(res.status,200,JSON.stringify(data));return data};
 const download=(code,key)=>fetch(base+'/api/history/download',{method:'POST',body:new URLSearchParams({code,key})});
 try{
  const host=await post('create',{name:'Host',stack:1000,small:10,big:20});
  const code=host.state.code;const guest=await post('join',{code,name:'Guest'});let s=guest.state;
  s=await post('auto-next',{code,revision:s.revision,enabled:false},host.key);
  s=await post('start',{code,revision:s.revision},host.key);
  assert.equal(s.smallBlind,host.state.me);assert.equal(s.bigBlind,guest.state.me);
  const act=async action=>{const key=s.actor===host.state.me?host.key:guest.key;s=await post('action',{code,revision:s.revision,action},key)};
  await act('call');await act('check');
  for(let i=0;i<6;i++)await act('check');
  assert.equal(s.phase,'showdown');s=await post('award',{code,revision:s.revision,choices:s.pots.map(()=>[guest.state.me])},host.key);
  s=await post('close',{code,revision:s.revision},host.key);
  const invalid=await download(code,'wrong');assert.equal(invalid.status,400);assert.equal(invalid.headers.get('content-disposition'),null);
  const response=await download(code,host.key);assert.equal(response.status,200);assert.match(response.headers.get('content-disposition'),new RegExp('attachment; filename="poker-'+code+'-history.json"'));assert.match(response.headers.get('content-type'),/application\/json/);assert.equal(response.headers.get('cache-control'),'no-store');
  const raw=await response.text(),report=JSON.parse(raw);assert.equal(report.phase,'closed');assert.equal(report.code,code);assert.equal(report.players.reduce((a,p)=>a+p.profitLoss,0),0);assert.ok(report.events.some(e=>e.type==='close'));assert.ok(report.events.some(e=>e.street==='River'));assert.ok(!raw.includes(host.key)&&!raw.includes(guest.key));
  const legacy=await fetch(base+'/api/history?code='+code,{headers:{Authorization:'Bearer '+guest.key}});assert.deepEqual(await legacy.json(),report);
 }finally{await new Promise(resolve=>server.close(resolve));await closeStorage()}
});
