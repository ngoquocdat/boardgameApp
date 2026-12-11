'use strict';
const fs=require('node:fs');
const path=require('node:path');
const schema=[
  'CREATE TABLE IF NOT EXISTS game_sessions (code TEXT PRIMARY KEY, state TEXT NOT NULL, updated_at BIGINT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS game_events (room_code TEXT NOT NULL, event_id INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY (room_code,event_id))'
];
async function openStorage({url=process.env.DATABASE_URL,file=process.env.SQLITE_PATH||'data/poker.sqlite',requireDatabase=process.env.REQUIRE_DATABASE==='true'}={}){
  if(url){
    const {Pool}=require('pg');
    const pool=new Pool({connectionString:url,max:4});
    try{for(const sql of schema)await pool.query(sql)}catch(e){await pool.end();throw e}
    return {
      async load(){return (await pool.query('SELECT state FROM game_sessions')).rows.map(x=>JSON.parse(x.state))},
      async history(code){return (await pool.query('SELECT payload FROM game_events WHERE room_code=$1 ORDER BY event_id',[code])).rows.map(x=>JSON.parse(x.payload))},
      async save(r,events){const client=await pool.connect();try{await client.query('BEGIN');await client.query('INSERT INTO game_sessions(code,state,updated_at) VALUES($1,$2,$3) ON CONFLICT(code) DO UPDATE SET state=excluded.state,updated_at=excluded.updated_at',[r.code,JSON.stringify(r),Date.now()]);for(const e of events)await client.query('INSERT INTO game_events(room_code,event_id,payload) VALUES($1,$2,$3)',[r.code,e.id,JSON.stringify(e)]);await client.query('COMMIT')}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}},
      close(){return pool.end()}
    }
  }
  if(requireDatabase)throw Error('DATABASE_URL is required');
  const {DatabaseSync}=require('node:sqlite');
  if(file!==':memory:')fs.mkdirSync(path.dirname(file),{recursive:true});
  const db=new DatabaseSync(file);
  for(const sql of schema)db.exec(sql);
  const save=db.prepare('INSERT INTO game_sessions(code,state,updated_at) VALUES(?,?,?) ON CONFLICT(code) DO UPDATE SET state=excluded.state,updated_at=excluded.updated_at');
  const insert=db.prepare('INSERT INTO game_events(room_code,event_id,payload) VALUES(?,?,?)');
  return {
    async load(){return db.prepare('SELECT state FROM game_sessions').all().map(x=>JSON.parse(x.state))},
    async history(code){return db.prepare('SELECT payload FROM game_events WHERE room_code=? ORDER BY event_id').all(code).map(x=>JSON.parse(x.payload))},
    async save(r,events){db.exec('BEGIN');try{save.run(r.code,JSON.stringify(r),Date.now());for(const e of events)insert.run(r.code,e.id,JSON.stringify(e));db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}},
    async close(){db.close()}
  }
}
module.exports={openStorage};
