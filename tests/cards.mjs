import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {applyTrade,socialView,cardMarket} from '../girls-generation-daily-claim-glints/card-market.js';
const world={players:[
 {id:1,cards:[2,0,1],friendIds:[2],coconuts:20},
 {id:2,cards:[0,2,1],friendIds:[1],coconuts:50},
 {id:3,cards:[],friendIds:[],coconuts:12}
],listings:[],swaps:[],next:1};
const [a,b]=world.players;
const play=(id,action,params)=>applyTrade(world,id,action,params);
assert.throws(()=>play(1,'gift',{friendId:3,card:0}));
play(1,'swap',{card:0,friendId:2,want:1});
assert.equal(a.cards[0],2);
assert.throws(()=>play(1,'acceptSwap',{swapId:1}));
assert.throws(()=>play(3,'rejectSwap',{swapId:1}));
assert.equal(socialView(world,2).swaps[0].outgoing,false);
assert.equal(socialView(world,3).swaps.length,0);
play(2,'acceptSwap',{swapId:1});
assert.throws(()=>play(2,'acceptSwap',{swapId:1}));
assert.deepEqual(a.cards,[1,1,1]);
assert.deepEqual(b.cards,[1,1,1]);
a.cards[0]=4;
play(1,'gift',{card:0,friendId:2});
assert.equal(b.cards[0],2);
assert.throws(()=>play(1,'sell',{card:0,price:-2}));
const sale={card:0,price:25};
play(1,'sell',sale);
play(1,'cancelListing',{...sale,listingId:2});
assert.equal(a.cards[0],3);
play(1,'sell',sale);
const purchase={...sale,listingId:3};
assert.throws(()=>play(1,'buyListing',purchase));
assert.throws(()=>play(3,'buyListing',purchase));
assert.throws(()=>play(2,'buyListing',{...purchase,price:1}));
play(2,'buyListing',purchase);
assert.deepEqual([a.coconuts,b.coconuts,a.cards[0],b.cards[0]],[45,25,2,3]);
assert.throws(()=>play(2,'buyListing',purchase));
play(1,'break',{card:0});
assert.equal(a.coconuts,55);
for(const act of ['break','sell','gift'])assert.throws(()=>play(1,act,{card:0,friendId:2,price:2}));
const read=name=>readFileSync(new URL('../girls-generation-daily-claim-glints/'+name,import.meta.url),'utf8');
const html=read('index.html'),js=read('activities.js');
const slice=(from,to)=>html.slice(html.indexOf(from),html.indexOf(to,html.indexOf(from)));
const storage=new Map();
const local={tg:null,location:{hostname:'localhost'},cardMarket,WALLET_DEFAULTS:{coconuts:100,cocktails:2},
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};
const act=runInNewContext(js.slice(js.indexOf('  const deck'),js.indexOf('  const tabs'))+slice(' const ggDailyTasks=', ' let testRedeemed')+';(action,args)=>localRewards(null,action,deck,args)',local);
assert.equal(act('test').player.coconuts,150);
assert.throws(()=>act('test'));
assert.equal(act('buy10').hub.tickets,11);
assert.throws(()=>act('buy1'));
assert.equal(act('spin10').draw.length,10);
assert.equal(act('spin').hub.tickets,0);
assert.throws(()=>act('spin'));
assert.equal(act('view').hub.order.length,act('view').hub.count);
assert.equal(act('buyListing',{card:2,price:12,listingId:3}).player.coconuts,38);
assert.throws(()=>act('buyListing',{card:2,price:12,listingId:3}));
let calls=[],fail=false;
const ctx={localGame:false,crypto,ggAuthStatus:'authenticated',ggUpdateWalletDisplay(){},rewardMarker(){},
  async sendWalletRequest(payload){
    calls.push(payload);
    if(payload.action==='redeem_promo')return {player:{coconuts:140,cocktails:3}};
    if(fail)throw new Error('Сбой');
    if(payload.gachaAction==='view')await new Promise(r=>setTimeout(r,25));
    if(payload.gachaAction==='buy1'&&calls.length===2)throw new Error('сеть');
    const player={coconuts:payload.gachaAction==='view'?100:90,cocktails:2,free_spins:1};
    return {player,hub:{...act('view').hub,player}};
  }};
runInNewContext(slice(' let walletQueue=', ' async function sendWalletRequest')+slice(' let testRedeemed',' const activities=createActivities'),ctx);
await Promise.all([ctx.transact('view',[]),ctx.transact('buy1',[])]);
assert.equal(ctx.ggPlayer.coconuts,90);
assert.equal(calls.length,3);
assert.equal(calls[1].requestId,calls[2].requestId);
fail=true;
await assert.rejects(ctx.transact('test',[]),/TEST активирован/);
assert.equal(ctx.ggPlayer.coconuts,140);
assert.equal(calls.filter(p=>p.code==='TEST').length,1);
console.log('OK: wallet, limits, retries, promo, draws, collection, gifts, swaps, listing lifecycle and last-copy protection');

// A username gets resolved on the server. Existing codes go straight to swift-worker.
const requests=[];
const routing={
  localGame:false,window:{Telegram:{WebApp:{initData:'signed'}}},
  AUTH_FUNCTION_URL:'wallet',readerURL:'reader',SUPABASE_ANON_KEY:'publishable',
  AbortController,setTimeout,clearTimeout,profileFriends:[],
  async fetch(url,options){
    requests.push([url,JSON.parse(options.body)]);
    return Response.json({success:true,hub:{social:{friends:[{name:'Лера'}]}}});
  }
};
runInNewContext(slice(' async function sendWalletRequest',' async function ggAuthenticate'),routing);
const base={action:'gacha',gachaAction:'requestFriend',requestId:crypto.randomUUID()};
const codeRequest={...base,params:{code:'ABCD01234567'}};
await routing.sendWalletRequest(codeRequest);
await routing.sendWalletRequest({...base,params:{username:'@Alice'}});
assert.deepEqual(requests,[
  ['wallet',{initData:'signed',...codeRequest}],
  ['reader',{initData:'signed',action:'invite',username:'@Alice',requestId:base.requestId}]
]);
assert.equal(routing.profileFriends[0].name,'Лера');
console.log('OK: existing friend code and Telegram username requests');
