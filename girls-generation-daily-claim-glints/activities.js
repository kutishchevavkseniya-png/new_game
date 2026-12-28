// Card draws use a device-local demo wallet, separate from Telegram rewards.
function createActivities({title, copy, extra, open, close, transact, notify, read, sound, motion}) {
  const deck = [
    ['Письмо из завтра', 30, 'На конверте твой почерк. Внутри — билет на паром, который уже ушёл.'],
    ['Ключ от прилива', 10, 'Замок видно лишь в отражении. Поверни ключ, когда погаснут фонари.'],
    ['Лилия на воде', 30, 'Этот цветок раскрывается каждый раз, когда кто-то произносит твоё имя.'],
    ['Ночная гостья', 15, 'На крыльях блестит пыльца. Она складывается в карту подводных улиц.'],
    ['Без четверти', 10, 'Стрелки остановились в тот самый миг, когда тебя окликнули на лестнице.'],
    ['Венец гавани', 5, 'Последняя жемчужина хранит голос того, кто ждёт тебя по ту сторону воды.']
  ];
  const tabs={home:'Активности',events:'События',draw:'Gacha',shop:'Магазин',trade:'Обмен',album:'Коллекция'};
  const rarity=i=>deck[i][1]===5?'Легендарная':deck[i][1]===10?'Эпическая':deck[i][1]===15?'Редкая':'Обычная';
  const picture=i=>`<span aria-hidden="true" class="moon-card" style="--cx:${i%3*50}%;--cy:${Math.floor(i/3)*100}%"></span>`;
  const money=(kind,n)=>`<span class="amount"><i class="medal ${kind}" aria-label="${kind==='coin'?'Кокосики':'Коктейли'}"></i>${n}</span>`;
  const fan=()=>`<span class="moon-fan" aria-hidden="true">${[3,2,5].map(picture).join('')}</span>`;
  let request=0;
  let state;
  function home(){
    return `<div class="activity-home">
      <button class="event-tile deck-ad" data-hub="draw">
        ${fan()}<span class="hub-kicker">Лунная гавань</span>
        <strong>Gacha</strong>
        <span class="rose-action">К призыву →</span>
      </button>
      <button class="event-tile section-tile" data-hub="album">
        <img src="assets/task-cards.webp" alt="">
        <span><strong>Коллекция</strong><small>Собрано карт · ${state.count} из ${deck.length}</small></span>
      </button>
      <button class="event-tile section-tile" data-hub="events">
        <img src="assets/task-heart.webp" alt="">
        <span><strong>События</strong><small>${state.redeemed?'Истории и анонсы':'Новая история и промокод'}</small></span>
      </button>
      <button class="event-tile section-tile" data-daily-open>
        <span class="medal gift" aria-hidden="true"></span>
        <span><strong>Задания и награды</strong><small>Ежедневные и еженедельные</small></span>
      </button>
    </div>`;
  }
  function events(){
    return `<div class="news-list">
      <button class="event-tile deck-ad" data-hub="draw">
        ${fan()}<span class="hub-kicker">Новая коллекция</span>
        <strong>Лунная<br>гавань</strong>
        <span class="rose-action">К призыву →</span>
      </button>
      <button class="event-tile diary-ad" data-read-news>
        <span class="hub-kicker">Новая история</span><strong>Семь лет тишины</strong>
        <span class="news-link">К истории →</span>
      </button>
      <div class="event-tile bonus-ad">
        <i class="medal gift" aria-hidden="true"></i>
        <div><span class="hub-kicker">Демокод</span><strong>TEST</strong>
        <span class="bonus">${money('coin','+50')}${money('drink','+1')}</span></div>
        <button data-test-code class="rose-action" ${state.redeemed?'disabled':''}>${state.redeemed?'Получено ✓':'Активировать'}</button>
      </div>
      <div class="event-tile next-ad"><img alt="" src="assets/task-heart.webp"><span><span class="hub-kicker">Скоро</span><strong>Следующее событие</strong></span></div>
      <div class="hub-links">
        <a href="https://t.me/RONVERNIS" target="_blank" rel="noopener noreferrer"><span>Сообщество GG</span><small>Новости и обсуждения ↗</small></a>
        <a href="https://t.me/RONVERNIS" target="_blank" rel="noopener noreferrer"><span>Поддержать проект ♡</span><small>Перейти в канал ↗</small></a>
      </div>
    </div>`;
  }
  const ticket=n=>`<span class="amount"><i class="pass" aria-label="Билеты">✦</i>${n}</span>`;
  const stars=i=>'★'.repeat(({30:2,15:3,10:4,5:5})[deck[i][1]]);
  function foil(i,j=0){
    const glow={5:'#ffbd51',10:'#c294ff',15:'#85ceff',30:'#f699ab'}[deck[i][1]];
    return `<span class="foil" style="--j:${j};--glow:${glow}">
      <span class="flip"><span class="reverse"></span>${picture(i)}</span>
      <span class="rays" aria-hidden="true">${Array.from({length:8},(_,k)=>`<i style="--angle:${k*45+18}deg">✦</i>`).join('')}</span>
    </span>`;
  }
  function draw(result){
    const i=result?.[0].index;
    const reveal=motion()?'reveal':'';
    const stage=!result?`<div class="altar">
      <nav>${[['album','M9 5l12 3-4 14-12-3z M6 6l-4 1 1 10 M13 10l.7 2.4L16 14l-2.6.6L12 17l-.5-2.6L9 13l2.5-.6Z','Коллекция'],['trade','M3 11A9 9 0 0 1 19 6l2 3m0-5v5h-5M21 13A9 9 0 0 1 5 18l-2-3m0 5v-5h5','Обмен'],['shop','M5 8h14l2 13H3z M9 10V6a3 3 0 0 1 6 0v4M12 12v5m-2.5-2.5h5','Магазин']].map(([key,icon,name])=>`<button data-hub="${key}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"><path d="${icon}"/></svg>${name}</button>`).join('')}</nav>
      <div class="stack"><i></i><i></i><i></i></div><div class="nyx" role="img" aria-label="Никс"></div>
    </div>`:result.length===1?`<div class="prize ${reveal}"><div class="single-card">${foil(i)}</div>
      <strong>${deck[i][0]}</strong><span>${rarity(i)} · ${result[0].copies===1?'Новая карта':'В коллекции ×'+result[0].copies}</span></div>`:
      `<div class="prize batch"><strong aria-live="polite">Выбери карту</strong><div class="ten">${result.map(({index,copies},j)=>`<button type="button" data-prize="${index}" aria-label="Открыть карту ${j+1}" style="--j:${j}">${foil(index,j)}<em>${copies===1?'Новая':'×'+copies}</em></button>`).join('')}</div><button class="show-all" data-skip>Показать все</button><small hidden>Нажми на карту, чтобы рассмотреть её</small></div><dialog class="prize-view"></dialog>`;
    return `<div class="draw-area">
      <div class="hub-kicker">Лунная гавань · ${state.count} из ${deck.length}</div>
      ${stage}
      ${result?'<button class="news-link" data-hub="draw">← К колоде</button> · <button class="news-link" data-hub="album">Коллекция →</button>':''}
      <div class="summons">${[1,10].map(n=>`<button ${state.tickets<n?'data-hub="shop"':'data-pay="'+(n===1?'spin':'spin10')+'"'}>Призыв ×${n}${ticket(n)}${state.tickets<n?'<small>Купить билеты →</small>':''}</button>`).join('')}</div>
      <small>Каждый день +1 билет бесплатно</small>
      <small class="demo-caption">Демобаланс · Карты хранятся на устройстве</small>
      <details class="odds"><summary>Шансы выпадения</summary>
      ${deck.map(([name,weight])=>`<div><span>${name}</span><b>${weight}%</b></div>`).join('')}
      <p>Один билет даёт одну карту. Повторы можно обменять на билеты.</p></details></div>`;
  }
  function cardInfo(k){
    return `${picture(k)}<strong>${deck[k][0]}</strong>
      <span>${rarity(k)}</span><p>${deck[k][2]}</p><small>${state.cards[k]?'В коллекции ×'+state.cards[k]:'Превью'}</small>`;
  }
  function inspectPrize(slot){
    const dialog=extra.querySelector('.prize-view');
    const cards=Array.from(extra.querySelectorAll('[data-prize].opened'),b=>Number(b.dataset.prize));
    dialog.innerHTML=`<section class="event-tile card-detail">
      <button class="dismiss-prize" aria-label="Закрыть карту" autofocus>×</button>
      <div class="slide-window"><div class="prize-track">${cards.map(k=>`<article>${cardInfo(k)}</article>`).join('')}</div></div>
      <div class="prize-pager"><button data-dir="-1" aria-label="Предыдущая карта">‹</button>
      <output aria-live="polite"></output><button data-dir="1" aria-label="Следующая карта">›</button></div>
      <button class="rose-action">К результатам</button>
    </section>`;
    const rail=dialog.querySelector('.prize-track');
    const viewport=rail.parentElement;
    let drag=null;
    function move(next,animate=true){
      slot=Math.max(0,Math.min(cards.length-1,next));
      rail.style.transition=animate && motion()?'transform .32s cubic-bezier(.2,.8,.25,1)':'none';
      rail.style.transform=`translate3d(${-slot*100}%,0,0)`;
      Array.from(rail.children).forEach((slide,j)=>slide.inert=j!==slot);
      dialog.setAttribute('aria-label',deck[cards[slot]][0]);
      dialog.querySelector('output').textContent=`${slot+1} / ${cards.length}`;
      dialog.querySelector('[data-dir="-1"]').disabled=slot===0;
      dialog.querySelector('[data-dir="1"]').disabled=slot===cards.length-1;
    }
    viewport.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return;
      viewport.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp};
    };
    viewport.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      let dx=e.clientX-drag.x;
      if(Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
      if((!slot && dx>0)||(slot===cards.length-1 && dx<0))dx*=.2;
      rail.style.transition='none';
      rail.style.transform=`translate3d(calc(${-slot*100}% + ${dx}px),0,0)`;
    };
    viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      const threshold=e.timeStamp-drag.time<250?24:viewport.clientWidth*.2;
      const swipe=e.type==='pointerup' && Math.abs(dx)>Math.max(threshold,Math.abs(e.clientY-drag.y));
      drag=null;
      move(slot-(swipe?Math.sign(dx):0));
    };
    dialog.onclick=e=>{
      const button=e.target.closest('button');
      if(button?.dataset.dir)move(slot+Number(button.dataset.dir));
      else if(e.target===dialog || button)dialog.close();
    };
    dialog.onkeydown=e=>{
      if(e.key==='Escape')e.stopPropagation();
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();
        move(slot+(e.key==='ArrowRight'?1:-1));
      }
    };
    move(slot,false);
    dialog.showModal();
  }
  function playBatch(result){
    const prize=extra.querySelector('.prize');
    const cards=Array.from(prize.querySelectorAll('[data-prize]'));
    const controls=Array.from(extra.querySelectorAll('.summons button'));
    const hint=prize.querySelector('small');
    const skip=prize.querySelector('[data-skip]');
    const heading=prize.querySelector('strong');
    const animate=motion();
    let remaining=cards.length;
    controls.forEach(b=>b.disabled=true);
    let automatic=false;
    const pauseFor=j=>({5:360,10:180})[deck[result[j].index][1]]||0;
    function openCard(card,j,instant=false){
      if(card.classList.contains('opened'))return;
      const [name]=deck[result[j].index];
      card.classList.add('opened');
      card.setAttribute('aria-haspopup','dialog');
      card.setAttribute('aria-label',`${j+1}. ${name}`);
      if(animate && !instant){
        card.style.setProperty('--pause',pauseFor(j)+'ms');
        card.classList.add('reveal');
      }
      remaining--;
      heading.textContent=remaining?`Открыто ${cards.length-remaining} из ${cards.length}`:'Ваши карты';
      if(!remaining && !automatic){
        controls.forEach(b=>b.disabled=false);
        skip.hidden=true;
        hint.hidden=false;
      }
    }
    cards.forEach((card,j)=>{
      if(animate)card.classList.add('dealing');
      card.onclick=e=>{
        if(card.classList.contains('opened'))return;
        e.stopPropagation();
        openCard(card,j);
      };
    });
    const batchId=request;
    let timer;
    function finish(){
      clearTimeout(timer);
      automatic=false;
      cards.concat(controls).forEach(b=>b.disabled=false);
      skip.hidden=true;
      hint.hidden=false;
    }
    function next(){
      if(request!==batchId || !prize.isConnected)return;
      const j=cards.findIndex(card=>!card.classList.contains('opened'));
      if(j<0)return finish();
      openCard(cards[j],j);
      timer=setTimeout(remaining?next:finish,pauseFor(j)+(remaining?465:1250));
    }
    skip.onclick=()=>{
      if(!animate || automatic){
        cards.forEach((card,j)=>{
          card.classList.remove('dealing','reveal');
          openCard(card,j,true);
        });
        finish();
        return;
      }
      automatic=true;
      skip.textContent='Пропустить';
      cards.forEach(card=>card.disabled=true);
      next();
    };
  }
  function album(card){
    const k=card??Math.max(0,deck.findIndex((_,i)=>state.cards[i]));
    return `<div class="album-area"><div class="hub-kicker">Лунная гавань · ${state.count} из ${deck.length}</div>
      <progress value="${state.count}" max="${deck.length}"></progress>
      <div class="folio"><div class="moon-grid">${deck.map(([name],i)=>`<button data-card="${i}" aria-pressed="${i===k}" aria-label="${name}">
      <span class="card-sample ${state.cards[i]?'owned':''}">${picture(i)}<small>${stars(i)}</small></span></button>`).join('')}</div>
      <div class="card-detail event-tile">${cardInfo(k)}</div></div>
      <button class="rose-action" data-hub="draw">К призыву →</button>
      <button class="news-link" data-hub="trade">Обмен повторов · ${state.duplicates}</button></div>`;
  }
  function market(shop){
    return `<div class="album-area"><div class="event-tile market">${shop?`
      <strong>Билеты</strong><p>${'Сегодня можно купить ещё '+state.remaining+' из '+state.limit}</p>
      ${[1,10].map(n=>`<button class="rose-action" data-pay="buy${n}" ${state.remaining<n||state.player.coconuts<n*state.price?'disabled':''}>Купить ${ticket(n)} за ${money('coin',n*state.price)}</button>`).join('')}
      ${state.player.coconuts<state.price?'<button class="news-link" data-daily-open>За кокосиками →</button>':''}`:`
      <strong>Повторы · ${state.duplicates}</strong><p>За три повтора — один билет. Сначала спишутся самые частые карты. По одной карте каждого вида останется в коллекции.</p>
      <button class="rose-action" data-pay="exchange" ${state.duplicates<3?'disabled':''}>Обменять 3 на ${ticket(1)}</button>`}
      </div><button class="rose-action" data-hub="draw">К призыву →</button><button class="news-link" data-hub="${shop?'trade':'shop'}">${shop?'Обмен повторов':'Магазин билетов'} →</button></div>`;
  }
  function render(tab,result=null,card=null){
    copy.textContent='';
    title.textContent=tabs[tab];
    const game=!['home','events'].includes(tab);
    extra.innerHTML=`<div class="event-hub">
      <div class="hub-top">${tab==='home'?'<span>Girls Generation ✦</span>':'<button data-hub="home">← Активности</button>'}<small class="demo-label">Демо</small>${game?ticket(state.tickets):''}${money('coin',state.player.coconuts)}${game?'':money('drink',state.player.cocktails)}</div>
      <div class="hub-title" aria-hidden="true">${tabs[tab]}</div>
      ${tab==='home'?home():tab==='events'?events():tab==='album'?album(card):tab==='draw'?draw(result):market(tab==='shop')}
    </div>`;
    open();
    if(result?.length===10)playBatch(result);
    else if(result && motion())extra.querySelectorAll('[data-pay]').forEach(b=>{
      b.disabled=true;
      setTimeout(()=>b.disabled=false,1550);
    });
  }
  async function visit(tab='home',action='view',card=null){
    const id=++request;
    try{
      const data=await transact(action,deck);
      if(id!==request)return;
      state=data.hub;
      render(tab,data.draw,card);
      if(action==='exchange'||action.startsWith('buy'))notify(action==='buy10'?'+10 билетов':'+1 билет');
      if(action==='test')notify('На демобаланс зачислено 50 кокосиков и 1 коктейль');
      if(data.draw || action==='test')sound();
    }catch(error){
      if(id===request)notify(error.message);
    }
  }
  extra.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button || !button.closest('.event-hub'))return;
    if(button.hasAttribute('data-read-news')){
      close();
      read();
    }else if(button.dataset.hub){
      visit(button.dataset.hub,button.dataset.hub==='album'?'collection':'view');
    }else if(button.hasAttribute('data-prize')){
      if(button.classList.contains('opened'))inspectPrize(Array.from(extra.querySelectorAll('[data-prize].opened')).indexOf(button));
    }else if(button.hasAttribute('data-card')){
      render('album',null,Number(button.dataset.card));
    }else if(button.dataset.pay || button.hasAttribute('data-test-code')){
      if(button.disabled)return;
      const action=button.dataset.pay||'test';
      const tab=action==='test'?'events':action==='exchange'?'trade':action.startsWith('buy')?'shop':'draw';
      button.disabled=true;
      visit(tab,action).finally(()=>{button.disabled=false});
    }
  });
  return {visit,cancel:()=>{request++}};
}
