// Telegram uses the shared server wallet. Local previews use the demo wallet.
function createActivities({title, copy, extra, open, close, transact, notify, read, sound, motion, demo, profile}) {
  const deck = [
    ['Письмо из завтра', 30, 'На конверте твой почерк. Внутри — билет на паром, который уже ушёл.'],
    ['Ключ от прилива', 10, 'Замок видно лишь в отражении. Поверни ключ, когда погаснут фонари.'],
    ['Лилия на воде', 30, 'Этот цветок раскрывается каждый раз, когда кто-то произносит твоё имя.'],
    ['Ночная гостья', 15, 'На крыльях блестит пыльца. Она складывается в карту подводных улиц.'],
    ['Без четверти', 10, 'Стрелки остановились в тот самый миг, когда тебя окликнули на лестнице.'],
    ['Венец гавани', 5, 'Последняя жемчужина хранит голос того, кто ждёт тебя по ту сторону воды.']
  ];
  const tabs={home:'Активности',events:'События',draw:'Gacha',shop:'Магазин',trade:'Обмен',friends:'Друзья',profile:'Профиль',album:'Коллекция'};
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
        <div><span class="hub-kicker">Промокод</span><strong>TEST</strong>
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
    </div>`:result.length===1?`<div class="prize ${reveal}"><div class="single-card"><button class="full-card" data-card="${i}" aria-label="Рассмотреть карту">${foil(i)}</button></div>
      <strong>${deck[i][0]}</strong><span>${rarity(i)} · ${result[0].copies===1?'Новая карта':'Повтор'}</span>
      ${state.social&&copies(i)>1?`<button class="shatter" data-shatter="${i}">Разбить повтор · +${priceOf(i)} кокосиков</button>`:''}</div>`:
      `<div class="prize batch"><strong aria-live="polite">Выбери карту</strong><div class="ten">${result.map(({index,copies},j)=>`<button type="button" data-prize="${index}" aria-label="Открыть карту ${j+1}" style="--j:${j}">${foil(index,j)}<em>${copies===1?'Новая':'×'+copies}</em></button>`).join('')}</div><button class="show-all" data-skip>Показать все</button><small hidden>Нажми на карту, чтобы рассмотреть её</small></div>`;
    return `<div class="draw-area">
      ${result?'':'<div class="hub-kicker">Лунная гавань</div>'}
      ${stage}
      <div class="summons">
        ${result?'<span>Призвать снова</span>':''}
        ${[1,10].map(n=>{
          const shop=state.tickets<n;
          const action=shop?'data-hub="shop"':'data-pay="'+(n===1?'spin':'spin10')+'"';
          if(result)return `<button ${action} aria-label="Призвать снова ×${n}${shop?' · Купить билеты':''}">×${n}</button>`;
          return `<button ${action}>Призыв ×${n}${ticket(n)}${shop?'<small>Купить билеты →</small>':''}</button>`;
        }).join('')}
      </div>
      <details class="odds"><summary>Шансы выпадения</summary>
      ${deck.map(([name,weight])=>`<div><span>${name}</span><b>${weight}%</b></div>`).join('')}
      <p>Каждый день +1 бесплатный билет. Один билет даёт одну карту. Повторы можно обменять на билеты.</p></details></div>`;
  }
  function cardInfo(k,preview=false){
    return `${picture(k)}<strong>${deck[k][0]}</strong>
      <span>${rarity(k)}</span><p>${deck[k][2]}</p><small>${preview?'У друга ×'+Number(friends()[peer].cards[k]||0):copies(k)?'В коллекции ×'+copies(k):'Превью'}</small>`;
  }
  function inspectPrize(slot,cards,preview=false){
    const dialog=extra.querySelector('.prize-view');

    dialog.innerHTML=`<section class="event-tile card-detail">
      <button class="dismiss-prize" aria-label="Закрыть карту" autofocus>×</button>
      <div class="slide-window"><div class="prize-track">${cards.map(k=>`<article>${cardInfo(k,preview)}</article>`).join('')}</div></div>
      <div class="prize-pager"><button data-dir="-1" aria-label="Предыдущая карта">‹</button>
      <output aria-live="polite"></output><button data-dir="1" aria-label="Следующая карта">›</button></div>
      <div class="action-slot"></div>
      <button class="news-link return-card">${current.result?'К результатам':'Назад'}</button>
    </section>`;
    const rail=dialog.querySelector('.prize-track');
    const viewport=rail.parentElement;
    let drag=null;
    function move(next,animate=true){
      slot=Math.max(0,Math.min(cards.length-1,next));
      rail.style.transition=animate && motion()?'transform .32s cubic-bezier(.2,.8,.25,1)':'none';
      rail.style.transform=`translate3d(${-slot*100}%,0,0)`;
      Array.from(rail.children).forEach((slide,j)=>slide.inert=j!==slot);
      const k=cards[slot];
      dialog.setAttribute('aria-label',deck[k][0]);
      const enabled=!preview&&copies(k)>1&&state.social;
      dialog.querySelector('.action-slot').innerHTML=enabled?`
        ${current.result?.length===10?`<button data-op="break" class="shatter">Разбить повтор · +${priceOf(k)} кокосиков</button>`:''}
        <button data-more class="rose-action" aria-expanded="false">Дополнительно</button>
        <div class="card-options" hidden>
          ${current.result?.length===10?'':`<button data-op="break">Разбить · +${priceOf(k)} кокосиков</button>`}
          ${friends().length?'<button data-op="gift">Подарить</button>':''}
          <button data-op="sell">На биржу</button>
        </div>`:(!preview&&copies(k)===1?'<small>Последний экземпляр</small>':'');
      dialog.querySelector('.prize-pager').hidden=cards.length<2;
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
      if(button?.hasAttribute('data-more')){
        const options=dialog.querySelector('.card-options');
        options.hidden=!options.hidden;
        button.setAttribute('aria-expanded',String(!options.hidden));
        if(!options.hidden)options.scrollIntoView({block:'nearest'});
      }else if(button?.dataset.op)offer(button.dataset.op,cards[slot]);
      else if(button?.dataset.dir)move(slot+Number(button.dataset.dir));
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
  function playBatch(result,restoring=false){
    const prize=extra.querySelector('.prize');
    const cards=Array.from(prize.querySelectorAll('[data-prize]'));
    const controls=Array.from(extra.querySelectorAll('.summons button'));
    const hint=prize.querySelector('small');
    const skip=prize.querySelector('[data-skip]');
    const heading=prize.querySelector('strong');
    const animate=motion();
    const opening=current;
    let remaining=cards.length;
    controls.forEach(b=>b.disabled=true);
    let automatic=false;
    const pauseFor=j=>({5:360,10:180})[deck[result[j].index][1]]||0;
    function openCard(card,j,instant=false){
      if(card.classList.contains('opened'))return;
      const [name]=deck[result[j].index];
      card.classList.add('opened');
      opening.opened.add(j);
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
      if(animate&&!restoring)card.classList.add('dealing');
      if(restoring&&current.opened.has(j))openCard(card,j,true);
      card.onclick=e=>{
        if(card.classList.contains('opened'))return;
        e.stopPropagation();
        openCard(card,j);
      };
    });

    let timer;
    function finish(){
      clearTimeout(timer);
      automatic=false;
      cards.concat(controls).forEach(b=>b.disabled=false);
      skip.hidden=true;
      hint.hidden=false;
    }
    function next(){
      if(!prize.isConnected||current!==opening)return;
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
  // Only ids are sent to the server. An offer is rechecked when confirmed.
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ids=deck.map((_,i)=>i);
  const copies=i=>Number(state.cards[i]||0);
  const extras=()=>ids.filter(i=>copies(i)>1);
  const priceOf=i=>Number(state.social?.prices?.[i]??stars(i).length*5);
  const friends=()=>state.social?.friends||[];
  const offers=()=>state.social?.listings||[];
  const missing=f=>ids.filter(i=>!f.cards[i]);
  let filter='all',sort='recent',section='friends',peer=-1;
  let current=null,trail=[],busy=false;
  function album(){
    const order=Array.isArray(state.order)?state.order:[];
    const visible=ids.filter(i=>filter==='all'||filter==='copies'&&copies(i)>1||stars(i).length===Number(filter));
    const rank=i=>copies(i)?order.indexOf(i)+1:-1;
    visible.sort((a,b)=>sort==='stars'?stars(b).length-stars(a).length:rank(b)-rank(a));
    const count=ids.filter(i=>copies(i)).length;
    return `<div class="album-area">
      <button class="news-link" data-hub="friends">Коллекции друзей →</button>
      <div class="album-line"><span>Собрано · ${count} / ${deck.length}</span>
      <select aria-label="Сортировка" data-sort>
      <option value="recent">По получению</option><option value="stars" ${sort==='stars'?'selected':''}>По редкости</option></select></div>
      <div class="filters">${[['all','Все'],['5','5 ★'],['4','4 ★'],['3','3 ★'],['2','2 ★'],['copies','Повторы']].map(([key,label])=>`<button data-filter="${key}" aria-pressed="${filter===key}">${label}</button>`).join('')}</div>
      <div class="moon-grid">${visible.map(i=>`<button data-card="${i}" aria-label="${deck[i][0]}">
        <span class="card-sample ${copies(i)?'owned':''}">${picture(i)}<small>${stars(i)}</small>${copies(i)>1?`<b>×${copies(i)}</b>`:''}</span>
        ${deck[i][0]}</button>`).join('')}</div>
      ${visible.length?'':'<p>Здесь пока нет карт</p>'}</div>`;
  }
  function shop(){
    return `<div class="album-area"><div class="event-tile market">
      <strong>Билеты</strong><p>Сегодня можно купить ещё ${state.remaining} из ${state.limit}</p>
      ${[1,10].map(n=>`<button class="rose-action" data-pay="buy${n}" ${state.remaining<n||state.player.coconuts<n*state.price?'disabled':''}>Купить ${ticket(n)} за ${money('coin',n*state.price)}</button>`).join('')}
      <button class="news-link" data-promo-open>Ввести промокод</button>
      ${state.player.coconuts<state.price?'<button class="news-link" data-daily-open>За кокосиками →</button>':''}
      </div><button class="rose-action" data-hub="draw">К призыву →</button>
      <button class="news-link" data-hub="trade">Обмен →</button></div>`;
  }
  let friendView='list';
  function friendPanel(part='all'){
    const social=state.social;
    if(demo||!social?.friendCode)return '';
    const invitations=(social.friendRequests||[]).map((invite,j)=>`
      <div class="event-tile proposal friend-invite">
        <b>${invite.outgoing?'Заявка отправлена':'Хочет дружить'} · ${esc(invite.name)}</b>
        <div>${invite.outgoing?'':'<button data-confirm-friend="'+j+'">Принять</button>'}
        <button data-decline-friend="${j}">${invite.outgoing?'Отозвать':'Отклонить'}</button></div>
      </div>`).join('');
    if(part==='requests')return invitations||'<p>Заявок пока нет</p>';
    return (part==='all'?invitations:'')+`<div class="event-tile friend-panel">
      <label for="ggMyCode">Мой код дружбы</label>
      <div class="friend-row">
        <input id="ggMyCode" readonly value="${esc(social.friendCode)}" spellcheck="false">
        <button type="button" data-copy-code>Копировать</button>
      </div>
      <small>Поделись кодом с другом. После подтверждения вы увидите коллекции друг друга.</small>
      <form data-invite>
        <label for="ggFriendCode">Добавить друга</label>
        <div class="friend-row">
          <input id="ggFriendCode" name="code" placeholder="Код или @username" autocomplete="off" autocapitalize="none" maxlength="33" spellcheck="false" required>
          <button type="submit">Отправить</button>
        </div>
        <output role="alert"></output>
      </form>
    </div>`;
  }
  async function friendAction(action,args){
    if(busy)return;
    const id=++request;
    const hub=extra.querySelector('.event-hub');
    busy=true;
    hub.inert=true;
    try{
      const data=await transact(action,deck,args);
      if(id!==request)return;
      state=data.hub;
      peer=-1;
      friendView=action==='requestFriend'?'requests':'list';
      render();
      notify(({requestFriend:'Заявка отправлена',acceptFriend:'Теперь вы друзья',rejectFriend:'Заявка закрыта',removeFriend:'Друг удалён'})[action]);
    }catch(error){
      if(id!==request)return;
      const out=hub.querySelector('[data-invite] output');
      if(out&&action==='requestFriend')out.textContent=error.message;
      else notify(error.message);
    }finally{
      busy=false;
      hub.inert=false;
    }
  }
  extra.addEventListener('submit',e=>{
    if(!e.target.matches('[data-invite]'))return;
    e.preventDefault();
    const raw=e.target.elements.code.value.trim();
    if(raw.startsWith('@')){
      if(!/^@[a-z0-9_]{4,32}$/i.test(raw)){
        e.target.querySelector('output').textContent='Проверь имя Telegram после @.';
        return;
      }
      return friendAction('requestFriend',{username:raw});
    }
    const code=raw.replace(/[\s-]/g,'').toUpperCase();
    const out=e.target.querySelector('output');
    if(!/^[A-F0-9]{12}$/.test(code)){out.textContent='В коде 12 символов — цифры и буквы A–F.';return}
    if(code===state.social.friendCode){out.textContent='Это твой код. Введи код друга.';return}
    friendAction('requestFriend',{code});
  });
  async function copyFriendCode(){
    const field=extra.querySelector('#ggMyCode');
    try{
      await navigator.clipboard.writeText(field.value);
      notify('Код скопирован');
    }catch{
      field.focus();
      field.select();
      field.setSelectionRange(0,field.value.length);
      notify('Зажми выделенный код и выбери «Копировать»');
    }
  }
  function confirmRemoval(){
    const f=friends()[peer];
    const dialog=extra.querySelector('.offer-dialog');
    dialog.setAttribute('aria-label','Удаление друга');
    dialog.innerHTML=`<form class="event-tile" method="dialog">
      <strong>Удалить из друзей?</strong>
      <p>${esc(f.name)} больше не увидит твою коллекцию. Открытые заявки на обмен между вами закроются.</p>
      <button value="cancel" class="rose-action">Отмена</button>
      <button value="remove" class="news-link">Удалить</button>
    </form>`;
    dialog.onclick=null;
    dialog.onsubmit=e=>{
      if(e.submitter?.value==='remove'){
        e.preventDefault();
        dialog.close();
        friendAction('removeFriend',{friendId:f.id});
      }
    };
    dialog.showModal();
  }
  function friendsMenu(list,swaps){
    const social=state.social;
    const canInvite=!demo&&social?.friendCode;
    const n=social?.friendRequests?.length||0;
    const tabs=[['list','Друзья · '+friends().length],['requests','Заявки'+(n?' · '+n:'')],['add','Добавить']];
    const content=friendView==='list'?list+swaps:
      canInvite?friendPanel(friendView):
      `<p>${demo?'Добавление друзей доступно в Telegram.':'Сервис заявок пока недоступен.'}</p>`;
    return `<div class="friend-menu">
      <div class="filters">${tabs.map(([k,label])=>`<button data-friend-view="${k}" aria-pressed="${friendView===k}">${label}</button>`).join('')}</div>
      ${demo?'<small>Локальные тестовые профили</small>':''}
      ${friendView==='list'&&friends().length?'<label class="friend-search">Поиск по имени<input type="search" placeholder="Найти друга" autocomplete="off"></label><p hidden data-no-match>Никого не нашли</p>':''}
      ${content}<button class="news-link" data-refresh-trade>Обновить ↻</button>
    </div>`;
  }
  extra.addEventListener('input',e=>{
    if(!e.target.matches('.friend-search input'))return;
    const query=e.target.value.toLocaleLowerCase().trim();
    const rows=[...extra.querySelectorAll('[data-friend]')];
    for(const row of rows)row.hidden=!row.querySelector('b').textContent.toLocaleLowerCase().includes(query);
    extra.querySelector('[data-no-match]').hidden=rows.some(row=>!row.hidden);
  });
  function trade(){
    const f=friends()[peer];
    const nav=`<div class="filters"><button data-section="friends" aria-pressed="${section==='friends'}">С друзьями</button><button data-section="market" aria-pressed="${section==='market'}">Биржа</button></div>`;
    let body='';
    if(!state.social)body='<p>Сервер пока не подключил обмен между игроками.</p>';
    else if(section==='market'){
      body=`<button class="rose-action" data-offer="sell" ${extras().length?'':'disabled'}>Выставить повтор</button>
      ${extras().length?'':'<small>Для продажи нужна вторая копия карты</small>'}
      ${offers().map((l,j)=>`<div class="listing event-tile">${picture(l.card)}<div><b>${deck[l.card][0]}</b><small>${l.mine?'Твой лот':esc(l.name)} · ${stars(l.card)}</small>
        ${l.mine&&demo?'<button class="demo-buy" data-sim="'+j+'">Тест покупки</button>':''}</div>
        <button data-lot="${j}">${money('coin',Number(l.price))}${l.mine?'Снять':'Купить'}</button></div>`).join('')||'<p>Лотов пока нет</p>'}`;
    }else if(f){
      const need=missing(f);
      body=`
        <strong class="friend-name">${esc(f.name)}</strong>
        <p>Не хватает · ${need.map(i=>deck[i][0]).join(', ')||'всё собрано'}</p>
        <div class="friend-grid">${ids.map(i=>`<button data-preview="${i}" aria-label="${deck[i][0]}" class="${f.cards[i]?'':'unowned'}">${picture(i)}<small>${f.cards[i]?'×'+Number(f.cards[i]):'Нет'}</small></button>`).join('')}</div>
        <button class="rose-action" data-offer="gift" ${extras().length?'':'disabled'}>Подарить карту</button>
        <button class="rose-action" data-offer="swap" ${extras().some(i=>need.includes(i))&&ids.some(i=>f.cards[i]>1)?'':'disabled'}>Обменяться</button>
        <small>Меняй свой повтор на один из повторов друга, если у него ещё нет твоей карты.</small>
        ${!demo&&state.social.friendCode?'<button class="news-link" data-remove-friend>Удалить из друзей</button>':''}`;
    }else{
      body=friends().map((f,j)=>`<button class="listing event-tile" data-friend="${j}">
        <span class="face">${esc(f.name[0])}</span><div><b>${esc(f.name)}</b><small>Собрано ${ids.filter(i=>f.cards[i]).length} из ${deck.length} · Для обмена · ${missing(f).filter(i=>copies(i)>1).length}</small></div><span>›</span></button>`).join('')||'<p>Список друзей пока пуст</p>';
    }
    const requests=(state.social?.swaps||[]).map((s,j)=>`<div class="event-tile proposal">
      <b>${s.outgoing?'Отправлено':'Входящий обмен'} · ${esc(s.name)}</b>
      <p>${deck[s.outgoing?s.card:s.want][0]} → ${deck[s.outgoing?s.want:s.card][0]}</p>
      ${!s.outgoing||demo?`<button data-accept="${j}">${s.outgoing?'Принять за тестового друга':'Принять'}</button>`:''}
      <button data-reject="${j}">${s.outgoing?'Отозвать':'Отклонить'}</button></div>`).join('');
    if(current.tab==='friends')return `<div class="album-area trade">${f?body:friendsMenu(body,requests)}</div>`;
    if(section==='friends')body=requests+(!f?friendPanel():'')+body;
    return `<div class="album-area trade">${nav}${demo?'<small>Локальные тестовые профили</small>':''}${body}
      <button class="news-link" data-refresh-trade>Обновить ↻</button>
      <details class="odds"><summary>Обмен повторов на билет</summary>
      <p>Три повтора за один билет. Сначала спишутся карты с наибольшим числом копий. Последний экземпляр останется у тебя.</p>
      <button class="rose-action" data-pay="exchange" ${state.duplicates<3?'disabled':''}>Обменять 3 на ${ticket(1)}</button></details></div>`;
  }
  function offer(action,card=null,j=null){
    if(busy)return;
    const modal=extra.querySelector('.offer-dialog');
    const proposal=['acceptSwap','rejectSwap','demoAccept'].includes(action)?state.social.swaps[j]:null;
    const lot=j===null||proposal?null:offers()[j];
    const f=friends()[peer];
    const sell=action==='sell',swap=action==='swap',gift=action==='gift';
    const options=(values,format)=>values.map(i=>`<option value="${i}" ${i===card?'selected':''}>${esc(format(i))}</option>`).join('');
    const give=extras().filter(i=>!swap||!f.cards[i]);
    const labels={sell:'Выставить на биржу',break:'Разбить повтор',gift:'Подарить',swap:'Предложить обмен',acceptSwap:'Принять обмен',demoAccept:'Тестовое подтверждение',rejectSwap:'Закрыть заявку',buyListing:'Купить',cancelListing:'Вернуть карту',demoPurchase:'Тест покупки'};
    const fixed=lot?.card??proposal?.card??card;
    const recipient=gift||action==='demoPurchase';
    const cost=lot?.price??priceOf(fixed??give[0]??0);
    modal.innerHTML=`<form class="event-tile">
      <strong>${labels[action]}</strong>
      ${fixed!=null?`${picture(fixed)}<b>${deck[fixed][0]}</b>`:`<label>Твоя карта<select name="card" required>${options(give,i=>deck[i][0]+' ×'+copies(i))}</select></label>`}
      ${recipient?`<label>${gift?'Кому':'Покупатель'}<select name="person" required>${options(friends().map((_,i)=>i),i=>friends()[i].name)}</select></label>`:''}
      ${swap?`<label>Карта друга<select name="want" required>${options(ids.filter(i=>f.cards[i]>1),i=>deck[i][0])}</select></label>`:''}
      ${sell?`<label>Цена в кокосиках<input type="number" inputmode="numeric" name="price" value="${cost}" min="1" max="9999" required></label><small>Карта вернётся, если снять её с продажи.</small>`:''}
      ${action==='break'?'<p>Одна копия исчезнет. На баланс поступит '+Number(cost)+' кокосиков.</p>':''}
      ${proposal?`<p>Взамен · ${deck[proposal.want][0]}</p>`:''}
      ${swap?'<small>Карты перейдут к новым владельцам после подтверждения другом.</small>':''}
      ${lot?`<p>${lot.mine?'Цена':'К оплате'} · ${Number(cost)} кокосиков</p>`:''}
      <output role="alert"></output>
      <button class="rose-action" type="submit">${labels[action]}</button>
      <button type="button" class="news-link">Отмена</button>
    </form>`;
    const form=modal.querySelector('form');
    if(sell&&fixed==null)form.elements.card.onchange=()=>{
      form.elements.price.value=String(priceOf(Number(form.elements.card.value)));
    };
    if(gift&&f)form.elements.person.value=String(peer);
    modal.oncancel=e=>{if(busy)e.preventDefault()};
    modal.onkeydown=e=>e.stopPropagation();
    modal.onclick=e=>{if(!busy&&(e.target===modal||e.target.closest('[type=button]')))modal.close()};
    form.onsubmit=async e=>{
      e.preventDefault();
      if(busy)return;
      const fields=new FormData(form);
      const args={card:fixed??Number(fields.get('card'))};
      if(proposal)Object.assign(args,{swapId:proposal.id,friendId:proposal.friendId});
      if(sell)args.price=Number(fields.get('price'));
      if(lot)Object.assign(args,{listingId:lot.id,price:lot.price});
      if(recipient)args.friendId=friends()[Number(fields.get('person'))]?.id;
      if(swap)Object.assign(args,{friendId:f.id,want:Number(fields.get('want'))});
      busy=true;
      form.querySelector('[type=submit]').disabled=true;
      try{
        const data=await transact(action,deck,args);
        if(!modal.isConnected)return;
        state=data.hub;
        modal.close();
        extra.querySelector('.prize-view[open]')?.close();
        if(current.result){
          extra.querySelector('.hub-top').innerHTML=topLine();
          extra.querySelectorAll('[data-shatter]').forEach(b=>b.hidden=copies(Number(b.dataset.shatter))<2);
          extra.querySelectorAll('[data-prize].opened em').forEach(em=>{
            const n=copies(Number(em.closest('button').dataset.prize));
            em.textContent=n>1?'×'+n:'В коллекции';
          });
        }else render();
        notify(({break:'Получено '+cost+' кокосиков',gift:'Подарок отправлен',swap:'Заявка отправлена',acceptSwap:'Карты обменяны',demoAccept:'Карты обменяны',rejectSwap:'Заявка закрыта',sell:'Карта на бирже',buyListing:'Карта в коллекции',cancelListing:'Лот снят',demoPurchase:'Тестовая продажа завершена'})[action]);
        sound();
      }catch(err){
        form.querySelector('output').textContent=err.message;
        form.querySelector('[type=submit]').disabled=false;
      }finally{busy=false}
    };
    modal.showModal();
  }
  function topLine(){
    const tab=current.tab,game=!['home','events'].includes(tab);
    const prev=['friends','trade'].includes(tab)&&peer>=0?tab:tab==='friends'&&friendView!=='list'?'friends':trail.at(-1)?.tab||'home';
    const back=tab==='home'?'<span>Girls Generation ✦</span>':`<button data-back>← ${prev==='draw'?'Gacha':tabs[prev]}</button>`;
    return back+(game?ticket(state.tickets):'')+money('coin',Number(state.player.coconuts))+(game?'':money('drink',Number(state.player.cocktails)));
  }
  function render(restoring=false){
    const {tab,result}=current;
    copy.textContent='';
    title.textContent=tabs[tab];
    extra.innerHTML=`<div class="event-hub ${result?'ceremony':''}"><div class="hub-top">${topLine()}</div>
      ${result?'':`<div class="hub-title" aria-hidden="true">${tabs[tab]}</div>`}
      ${tab==='home'?home():tab==='events'?events():tab==='album'?album():tab==='draw'?draw(result):['trade','friends'].includes(tab)?trade():shop()}
      <dialog class="prize-view"></dialog><dialog aria-label="Действия с картой" class="prize-view offer-dialog"></dialog>
    </div>`;
    open();
    if(result?.length===10)playBatch(result,restoring);
    else if(result && motion()&&!restoring){
      const buttons=extra.querySelectorAll('.summons button');
      buttons.forEach(b=>b.disabled=true);
      setTimeout(()=>buttons.forEach(b=>b.disabled=false),1550);
    }
    if(restoring)extra.querySelector('.prize')?.classList.remove('reveal');
  }
  function back(){
    if(busy)return;
    if(['trade','friends'].includes(current?.tab)&&peer>=0){peer=-1;return render()}
    if(current?.tab==='friends'&&friendView!=='list'){friendView='list';return render()}
    const previous=trail.pop();
    if(previous?.tab==='profile'){current=null;return profile()}
    if(!previous)return close();
    current=previous;
    if(current.tab==='trade')peer=current.peer??-1;
    render(true);
  }
  // The draw starts in parallel. Skipping only completes the visual sequence.
  function summonIntro(multi){
    const sheet=extra.closest('.sheet');
    sheet.scrollTop=0;
    const scene=document.createElement('button');
    scene.type='button';
    scene.className='summoning';
    scene.setAttribute('aria-label','Пропустить анимацию призыва');
    const slots=multi?[-2,2,-1,1,0]:[0];
    const diamonds=Array.from({length:12},(_,i)=>
      `<path transform="rotate(${i*30} 100 100)" d="M100 3l2 6-2 6-2-6Z" fill="#ffdbbb"/>`).join('');
    scene.innerHTML=`<span class="sky-clock" aria-hidden="true">
      <svg viewBox="0 0 200 200" fill="none" stroke="#f7beac" stroke-width=".34">
        <circle cx="100" cy="100" r="95"/><circle cx="100" cy="100" r="91" stroke-dasharray=".8 2.6"/>
        <circle cx="100" cy="100" r="87"/>${diamonds}
        <path opacity=".6" d="M100 13 175 143.5H25ZM100 187 25 56.5H175Z"/>
      </svg></span>
      <span class="sky-fan" aria-hidden="true">${slots.map(n=>`<i style="--tilt:${n*15}deg;--x:${n*5}cqw;--rise:${Math.abs(n)*2}cqw"></i>`).join('')}</span>
      <span class="sky-guide" aria-hidden="true"><span class="nyx"></span></span>
      <span class="sky-magic" aria-hidden="true">
        ${[5,4,3,2,1,0].map(n=>`<i style="--lag:${n*26}ms;--size:${n===0?10:4-n*.58}cqw"></i>`).join('')}
        ${Array.from({length:16},(_,i)=>`<b style="--angle:${22.5*i}deg;--travel:${i%2?34:49}cqw">✦</b>`).join('')}
      </span><span class="sky-caption">Пропустить ›</span>`;
    extra.append(scene);
    let resolveSkip;
    const skipped=new Promise(resolve=>{resolveSkip=resolve});
    const wait=ms=>Promise.race([skipped,new Promise(resolve=>setTimeout(resolve,ms))]);
    const arrival=wait(1450);
    scene.onclick=()=>{
      resolveSkip();
      scene.classList.add('waiting');
    };
    return {
      async finish(){
        await arrival;
        if(!scene.isConnected)return;
        scene.classList.add('launch');
        await wait(410);
      },
      remove(){resolveSkip();scene.remove()}
    };
  }
  async function visit(tab='home',action='view'){
    if(busy)return;
    busy=true;
    const id=++request;
    const spin=action==='spin'||action==='spin10';
    const hub=extra.querySelector('.event-hub');
    if(hub)hub.inert=true;
    const intro=spin && hub && motion()?summonIntro(action==='spin10'):null;
    try{
      const data=await transact(action,deck);
      if(id!==request)return;
      if(intro)await intro.finish();
      if(id!==request)return;
      state=data.hub;
      if(tab==='home'||!hub){
        trail=tab==='home'?[]:[{tab:extra.querySelector('.reader-profile')?'profile':'home'}];
      }else if(tab==='draw'&&!spin&&current?.tab==='shop'&&trail.at(-1)?.tab==='draw'){
        trail.pop();
      }else if(current && (tab!==current.tab || (spin&&!current.result))){
        current.peer=peer;
        trail.push(current);
      }
      if(tab==='friends'&&(!hub||current?.tab!=='friends')){peer=-1;section='friends';friendView='list'}
      if(tab==='trade'&&current?.tab!=='trade'){peer=-1;section='friends'}
      if(tab==='album'){sort='recent';filter='all'}
      current={tab,result:data.draw?.length?data.draw:null,opened:new Set()};
      render();
      if(action==='exchange'||action.startsWith('buy'))notify(action==='buy10'?'+10 билетов':'+1 билет');
      if(action==='test')notify('Промокод TEST активирован');
      if(data.draw || action==='test')sound();
    }catch(error){
      if(id===request){
        if(error.promo){
          if(state && hub){
            state.redeemed=true;
            if(error.promo.player)state.player=error.promo.player;
            render(true);
          }
        }
        notify(error.message);
      }
    }finally{
      intro?.remove();
      if(hub)hub.inert=false;
      busy=false;
    }
  }
  extra.addEventListener('change',e=>{
    if(e.target.matches('[data-sort]')){sort=e.target.value;render()}
  });
  extra.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button||!button.closest('.event-hub')||button.closest('dialog')||busy)return;
    const d=button.dataset;
    if('back' in d)return back();
    if('readNews' in d){close();read();return}
    if(d.hub)return visit(d.hub,d.hub==='album'?'collection':'view');
    if('prize' in d&&button.classList.contains('opened')){
      const opened=Array.from(extra.querySelectorAll('[data-prize].opened'));
      return inspectPrize(opened.indexOf(button),opened.map(b=>Number(b.dataset.prize)));
    }
    if('card' in d){
      const buttons=Array.from(extra.querySelectorAll('[data-card]'));
      return inspectPrize(buttons.indexOf(button),buttons.map(b=>Number(b.dataset.card)));
    }
    if('preview' in d)return inspectPrize(Number(d.preview),ids,true);
    if('filter' in d){filter=d.filter;return render()}
    if('section' in d){section=d.section;peer=-1;return render()}
    if('friendView' in d){friendView=d.friendView;return render()}
    if('refreshTrade' in d){peer=-1;return visit(current.tab)}
    if('copyCode' in d)return copyFriendCode();
    if('removeFriend' in d)return confirmRemoval();
    if('confirmFriend' in d||'declineFriend' in d){
      const invite=state.social.friendRequests[Number(d.confirmFriend??d.declineFriend)];
      return friendAction('confirmFriend' in d?'acceptFriend':'rejectFriend',{friendRequestId:invite.id});
    }
    if('friend' in d){peer=Number(d.friend);return render()}
    if('shatter' in d)return offer('break',Number(d.shatter));
    if('offer' in d)return offer(d.offer);
    if('accept' in d)return offer(demo&&state.social.swaps[d.accept].outgoing?'demoAccept':'acceptSwap',null,Number(d.accept));
    if('reject' in d)return offer('rejectSwap',null,Number(d.reject));
    if('lot' in d)return offer(offers()[d.lot].mine?'cancelListing':'buyListing',null,Number(d.lot));
    if('sim' in d&&demo)return offer('demoPurchase',null,Number(d.sim));
    if(d.pay||'testCode' in d){
      if(button.disabled)return;
      const action=d.pay||'test';
      visit(action==='test'?'events':action==='exchange'?'trade':action.startsWith('buy')?'shop':'draw',action);
    }
  });
  return {visit,cancel:()=>{request++;current=null;trail=[]}};
}
