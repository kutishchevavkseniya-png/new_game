// Local preview only. All rewards, draws and claims share the same wallet record.
function createActivities({title, copy, extra, open, close, transact, notify, read, sound, motion}) {
  const deck = [
    ['Письмо из завтра', 30, 'На конверте твой почерк. Внутри — билет на паром, который уже ушёл.'],
    ['Ключ от прилива', 10, 'Замок видно лишь в отражении. Поверни ключ, когда погаснут фонари.'],
    ['Лилия на воде', 30, 'Этот цветок раскрывается каждый раз, когда кто-то произносит твоё имя.'],
    ['Ночная гостья', 15, 'На крыльях блестит пыльца. Она складывается в карту подводных улиц.'],
    ['Без четверти', 10, 'Стрелки остановились в тот самый миг, когда тебя окликнули на лестнице.'],
    ['Венец гавани', 5, 'Последняя жемчужина хранит голос того, кто ждёт тебя по ту сторону воды.']
  ];
  const tabs={home:'Активности',events:'События',draw:'Гача',album:'Коллекция'};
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
        <strong>Гача</strong>
        <span class="rose-action">${state.free?'Бесплатная крутка':'Открыть гачу'} →</span>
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
        <span class="rose-action">${state.free?'Бесплатная крутка':'Открыть гачу'} →</span>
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
  function draw(result){
    const enough=state.free || state.player.coconuts>=state.price;
    const cta=state.free ? 'Крутить бесплатно' : `Крутить за ${money('coin',state.price)}`;
    const i=result?.index;
    return `<div class="draw-area">
      <div class="hub-kicker">Лунная гавань · ${state.count} из ${deck.length}</div>
      ${result ? `<div class="prize ${motion()?'reveal':''}">
        <div class="single-card">${picture(i)}</div>
        <strong>${deck[i][0]}</strong>
        <span>${rarity(i)} · ${result.copies===1?'Новая карта':'В коллекции ×'+result.copies}</span>
      </div>` : `<div class="draw-intro">${fan()}<strong>Тайны гавани</strong><span>Собери шесть реликвий лунного дворца</span></div>`}
      <button class="rose-action spin-action" ${enough?'data-spin':'data-daily-open'}>${enough?cta:'К заданиям и наградам →'}</button>
      <small>${state.free?'Бесплатных круток · '+state.free:enough?'Бесплатная крутка снова завтра':'Не хватает кокосиков. Бесплатная крутка завтра.'}</small>
      <small class="demo-caption">Демобаланс · Карты хранятся на устройстве</small>
      <button class="news-link view-album" data-hub="album">Моя коллекция →</button>
      <details class="odds"><summary>Шансы выпадения</summary>
      ${deck.map(([name,weight])=>`<div><span>${name}</span><b>${weight}%</b></div>`).join('')}
      <p>Крутки расходуют только демобаланс. Карты сохраняются на этом устройстве. Одна крутка даёт одну карту. Повторы остаются в коллекции. Каждый день доступна одна бесплатная крутка.</p></details>
    </div>`;
  }
  function album(){
    return `<div class="album-area"><div class="hub-kicker">Лунная гавань · ${state.count} из ${deck.length}</div>
      <div class="moon-grid">${deck.map(([name],i)=>`<button data-card="${i}" aria-label="${name}">
      <span class="card-sample ${state.cards[i]?'owned':''}">${picture(i)}<small>${state.cards[i]?'×'+state.cards[i]:'Превью'}</small></span>${name}</button>`).join('')}</div>
      <button class="rose-action" data-hub="draw">Перейти в гачу →</button></div>`;
  }
  function detail(i){
    return `<div class="card-detail"><div class="hub-kicker">${rarity(i)} · ${deck[i][1]}%</div>
      <div class="single-card">${picture(i)}</div>
      <strong>${deck[i][0]}</strong>
      <p>${deck[i][2]}</p><small>${state.cards[i]?'В коллекции ×'+state.cards[i]:'Превью · ещё не получена'}</small>
      <button class="news-link" data-hub="album">← К коллекции</button></div>`;
  }
  function render(tab, result=null, card=null){
    copy.textContent='';
    title.textContent=tabs[tab];
    extra.innerHTML=`<div class="event-hub">
      <div class="hub-top">${tab==='home'?'<span>Girls Generation ✦</span>':'<button data-hub="home">← Активности</button>'}<small class="demo-label">Демо</small>${money('coin',state.player.coconuts)}${money('drink',state.player.cocktails)}</div>
      <div class="hub-title" aria-hidden="true">${tabs[tab]}</div>
      ${tab==='home'?home():tab==='events'?events():tab==='album'?card===null?album():detail(card):draw(result)}
    </div>`;
    open();
    if(result && motion()){
      const button=extra.querySelector('[data-spin]');
      if(button){
        button.disabled=true;
        setTimeout(()=>{button.disabled=false},850);
      }
    }
  }
  async function visit(tab='home',action='view',card=null){
    const id=++request;
    try{
      const data=await transact(action,deck);
      if(id!==request)return;
      state=data.hub;
      render(tab,data.draw,card);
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
    }else if(button.hasAttribute('data-card')){
      render('album',null,Number(button.dataset.card));
    }else if(button.hasAttribute('data-spin') || button.hasAttribute('data-test-code')){
      if(button.disabled)return;
      const spin=button.hasAttribute('data-spin');
      button.disabled=true;
      visit(spin?'draw':'events',spin?'spin':'test').finally(()=>{button.disabled=false});
    }
  });
  return {visit,cancel:()=>{request++}};
}
