// Node 24 + @electric-sql/pglite. Only Telegram, HTTP and swift-worker are simulated.
import assert from 'node:assert/strict';
import {createHmac, randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createReaderSync} from '../girls-generation-daily-claim-glints/reader-sync.js';
const {PGlite}=await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db=new PGlite();
const sql=readFileSync(new URL('../supabase/migrations/20261230000100_gg_reader.sql',import.meta.url),'utf8');
await db.exec('create role anon; create role authenticated; create role service_role;');
await db.exec(sql);
await db.exec(sql);
for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  await assert.rejects(db.exec("select public.gg_reader(1,'load',1)"),/permission denied/);
  await assert.rejects(db.exec('select * from gg_private.readers'),/permission denied/);
  await db.exec('reset role');
}
await db.exec('set role service_role');

let handler,offline=false,invitation;
const secrets={SUPABASE_URL:'https://example.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'private',TELEGRAM_BOT_TOKEN:randomUUID()};
globalThis.Deno={env:{get:k=>secrets[k]},serve:fn=>handler=fn};
await import('../supabase/functions/gg-reader/index.ts');
const now=Math.floor(Date.now()/1000);
function signed(id,username,auth_date=now){
  const user=JSON.stringify({id,username,first_name:'А & Б'});
  const key=createHmac('sha256','WebAppData').update(secrets.TELEGRAM_BOT_TOKEN).digest();
  const hash=createHmac('sha256',key).update('auth_date='+auth_date+'\nquery_id=x\nuser='+user).digest('hex');
  return new URLSearchParams({query_id:'x',user,auth_date,hash}).toString();
}
globalThis.fetch=async(url,options)=>{
  const p=JSON.parse(options.body);
  if(url.endsWith('/functions/v1/swift-worker')){
    if(secrets.SUPABASE_PUBLISHABLE_KEYS){
      assert.equal(options.headers.apikey,'sb_publishable_test');
      assert.equal(options.headers.Authorization,undefined);
    }else assert.equal(options.headers.apikey,'anon');
    if(offline)throw Error('offline');
    const user=JSON.parse(new URLSearchParams(p.initData).get('user'));
    if(p.gachaAction==='requestFriend')invitation=p;
    return Response.json({success:true,hub:{social:{friendCode:String(user.id).padStart(12,'A'),friends:[{name:'Оля',id:2,cards:[3]}]}}});
  }
  assert.equal(url,'https://example.invalid/rest/v1/rpc/gg_reader');
  if(secrets.SUPABASE_SECRET_KEYS){
    assert.equal(options.headers.apikey,'sb_secret_test');
    assert.equal(options.headers.Authorization,undefined);
  }else assert.equal(options.headers.Authorization,'Bearer private');
  const {rows}=await db.query('select public.gg_reader($1,$2,$3,$4,$5,$6,$7) as data',
    [p.p_id,p.p_action,p.p_signed,p.p_username,p.p_code??null,JSON.stringify(p.p_patch??{}),p.p_target??null]);
  return Response.json(rows[0].data);
};
async function call(initData,action='load',args={},expected=200){
  const response=await handler(new Request('https://example.invalid',{method:'POST',body:JSON.stringify({initData,action,...args})}));
  const result=await response.json();
  assert.equal(response.status,expected,JSON.stringify(result));
  return result;
}
const a=signed(1,'alice_1'),b=signed(2,'Bella',now-5);
await call(a.replace('alice_1','changed'),'load',{},401);
await call(a+'&user=1','load',{},401);
await call(signed(1,'alice_1',now-86450),'load',{},401);
await call(signed(1,'alice_1',now+120),'load',{},401);
assert.deepEqual((await call(a)).friends,[{name:'Оля'}]);
await call(b,'load',{code:'0123456789AB',id:1});
for(const patch of [{coconuts:9},{birthday:'31.02'},{avatar:9},{favorites:['bad']},{'read-summer':'4'},{bio:'x'.repeat(121)}])
  await call(a,'save',{patch},400);
const patch={name:'Лера',birthday:'29.02',avatar:'tg',favorites:['Тео','harbor'],'read-summer':'3',summer:'-1','diary-choice-4':'-1'};
await call(a,'save',{patch,id:2});
assert.deepEqual((await call(b)).state,{});
await call(a,'save',{patch:{'read-summer':'1',bio:'текст'}});
offline=true;
assert.deepEqual((await call(a)).state,{...patch,bio:'текст'});
offline=false;
const requestId=randomUUID();
const invite=(username,status=200)=>call(a,'invite',{username,requestId,code:'000000000000'},status);
await invite('@alice_1',400);
await invite('@notfound',404);
const receipt=await invite('@bELLA');
assert.equal(JSON.stringify(receipt).includes('AAAAAAAAAAA2'),false);
assert.deepEqual(invitation,{initData:a,action:'gacha',gachaAction:'requestFriend',requestId,params:{code:'AAAAAAAAAAA2'}});
await call(signed(2,'new_name'));
await call(b);
await invite('@Bella',404);
for(let i=0;i<7;i++)await invite('@new_name');
await invite('@new_name',429);

// Old local reading and unsent edits merge field by field. An edit during upload survives.
const storage=new Map([['read-harbor','4'],['reader-profile-v1','{"name":"old"}']]);
const saved=k=>storage.get(k)??null;
const write=(k,v)=>storage.set(k,v);
let fail=true,sync;
const options={saved,write,status(){},refresh(){},async request({action,patch}){
  if(action==='save'&&fail){fail=false;throw Error('offline')}
  if(patch?.harbor==='1'){write('harbor','2');sync.changed('harbor')}
  return call(a,action,{patch});
}};
sync=createReaderSync(options);
await sync.start();
assert.equal(JSON.parse(saved('reader-profile-v1')).name,'Лера');
assert.equal(saved('read-summer'),'3');
assert.equal(JSON.parse(saved('reader-pending-v1'))['read-harbor'],true);
await sync.flush();
assert.equal((await call(a)).state['read-harbor'],'4');
write('harbor','1');
sync.changed('harbor');
await sync.flush();
assert.equal(saved('harbor'),'2');
await sync.flush();
assert.equal((await call(a)).state.harbor,'2');
assert.equal(saved('reader-pending-v1'),'{}');
secrets.SUPABASE_SECRET_KEYS='{"default":"sb_secret_test"}';
secrets.SUPABASE_PUBLISHABLE_KEYS='{"default":"sb_publishable_test"}';
await call(signed(3,'new_name',now+1));
await call(signed(2,'new_name',now));
await call(signed(4,'four'),'invite',{username:'@new_name',requestId:randomUUID()});
assert.equal(invitation.params.code,'AAAAAAAAAAA3');
await db.close();
console.log('OK: repeatable SQL, permissions, Telegram signatures, two accounts, profile validation, offline sync, username changes, limits and invite routing');
