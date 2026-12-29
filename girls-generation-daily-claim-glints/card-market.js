// Device-only sandbox. Telegram gets the same public projection from swift-worker.
// All changes are made on a fresh snapshot and committed by localRewards in one write.
export function cardMarket(saved, action, args) {
  const market=saved.market??={
    next:4,
    friends:[
      {id:'mira',name:'Мира',cards:[0,4,0,2,1,0],coconuts:200},
      {id:'luna',name:'Луна',cards:[3,0,2,0,0,3],coconuts:200},
      {id:'asya',name:'Ася',cards:[0,0,3,3,3,1],coconuts:200}
    ],
    listings:[
      {id:1,owner:'mira',card:1,price:25},
      {id:2,owner:'luna',card:5,price:45},
      {id:3,owner:'asya',card:2,price:12}
    ]
  };
  market.swaps??=[];
  const me={id:'me',name:'Ты',cards:saved.moonCards,coconuts:saved.player.coconuts,friendIds:market.friends.map(f=>f.id)};
  const world={...market,players:[me,...market.friends.map(f=>({...f,friendIds:[me.id]}))]};
  if(action==='demoPurchase'||action==='demoAccept'){
    const buyer=world.players.slice(1).find(p=>p.id===args.friendId);
    if(!buyer)throw new Error('Профиль недоступен');
    applyTrade(world,buyer.id,action==='demoPurchase'?'buyListing':'acceptSwap',args);
  }else if(tradeActions.includes(action)){
    applyTrade(world,me.id,action,args);
  }
  market.next=world.next;
  market.friends=world.players.slice(1);
  saved.player.coconuts=me.coconuts;
  return socialView(world,me.id);
}

// Pure business rules for a private transaction snapshot. On the server the
// caller supplies the authenticated actor, resolves friendship and locks both
// wallets, inventories and orders. Only commit the snapshot on success.
export const tradeActions=['break','sell','gift','swap','acceptSwap','rejectSwap','buyListing','cancelListing'];
const prices=[10,20,10,15,20,25];
const valid=i=>Number.isInteger(i)&&i>=0&&i<prices.length;
function player(world,id){
  const found=world.players.find(p=>p.id===id);
  if(!found)throw new Error('Профиль недоступен');
  return found;
}
function friends(a,b){
  return a!==b && a.friendIds.includes(b.id) && b.friendIds.includes(a.id);
}
function requireCopy(p,i){
  if(!valid(i)||!(p.cards[i]>1))throw new Error('Для этого нужен повтор карты');
}
function add(p,i){
  p.cards[i]=(p.cards[i]||0)+1;
  if(p.order&&!p.order.includes(i))p.order.push(i);
}
export function applyTrade(world,actor,action,args){
  if(!tradeActions.includes(action))throw new Error('Неизвестная операция');
  const me=player(world,actor);
  const {card,price,friendId,want,listingId,swapId}=args;
  if(action==='break'){
    requireCopy(me,card);
    me.cards[card]--;
    me.coconuts+=prices[card];
  }
  if(action==='gift'||action==='swap'){
    requireCopy(me,card);
    const friend=player(world,friendId);
    if(!friends(me,friend))throw new Error('Друг недоступен');
    if(action==='gift'){
      me.cards[card]--;
      add(friend,card);
    }else{
      requireCopy(friend,want);
      if(friend.cards[card]||card===want)throw new Error('У друга уже есть эта карта');
      if(world.swaps.some(s=>s.from===actor&&s.to===friendId&&s.card===card&&s.want===want))throw new Error('Заявка уже отправлена');
      world.swaps.push({id:world.next++,from:actor,to:friendId,card,want});
    }
  }
  if(action==='acceptSwap'||action==='rejectSwap'){
    const i=world.swaps.findIndex(s=>s.id===swapId);
    const s=world.swaps[i];
    if(!s||![s.from,s.to].includes(actor))throw new Error('Заявка недоступна');
    if(action==='acceptSwap'){
      const sender=player(world,s.from);
      if(s.to!==actor||!friends(me,sender))throw new Error('Подтвердить может только получатель');
      requireCopy(sender,s.card);
      requireCopy(me,s.want);
      sender.cards[s.card]--;
      me.cards[s.want]--;
      add(me,s.card);
      add(sender,s.want);
    }
    world.swaps.splice(i,1);
  }
  if(action==='sell'){
    requireCopy(me,card);
    if(!Number.isInteger(price)||price<1||price>9999)throw new Error('Цена от 1 до 9999 кокосиков');
    me.cards[card]--;
    world.listings.push({id:world.next++,owner:actor,card,price});
  }
  if(action==='cancelListing'||action==='buyListing'){
    const position=world.listings.findIndex(l=>l.id===listingId);
    const lot=world.listings[position];
    if(!lot||lot.price!==price||lot.card!==card)throw new Error('Предложение изменилось. Обнови биржу.');
    const mine=lot.owner===actor;
    if(mine!==(action==='cancelListing'))throw new Error('Недоступная операция');
    if(!mine){
      const seller=player(world,lot.owner);
      if(me.coconuts<lot.price)throw new Error('Не хватает кокосиков');
      me.coconuts-=lot.price;
      seller.coconuts+=lot.price;
    }
    add(me,lot.card);
    world.listings.splice(position,1);
  }
}
export function socialView(world,actor){
  const me=player(world,actor);
  return {
    friends:world.players.filter(p=>friends(me,p)).map(({id,name,cards})=>({id,name,cards})),
    swaps:world.swaps.filter(s=>s.from===actor||s.to===actor).map(s=>{
      const outgoing=s.from===actor;
      const peer=player(world,outgoing?s.to:s.from);
      return {id:s.id,friendId:peer.id,name:peer.name,outgoing,card:s.card,want:s.want};
    }),
    listings:world.listings.map(l=>({id:l.id,card:l.card,price:l.price,mine:l.owner===actor,name:player(world,l.owner).name})),
    prices
  };
}
