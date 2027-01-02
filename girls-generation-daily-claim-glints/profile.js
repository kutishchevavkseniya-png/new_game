const paths = {
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0z',
  cake:'M4 20V10H20V20M2 20H22M7 10V6M12 10V5M17 10V6M4 14q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0M7 3v.2M12 2v.2M17 3v.2',
  pen:'M4 16 16 4l4 4L8 20l-5 1z M14 6l4 4',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  heart:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z',
  trophy:'M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 5 6m11-6h4q0 7-5 6m-5 4v5m-4 1h8',
  scene:'M2 4h20v16H2z M2 16l5-5 5 5 4-4 6 6 M16 8a1.3 1.3 0 1 1-2.6 0 1.3 1.3 0 1 1 2.6 0',
  friends:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 21a7 7 0 0 1 14 0z M5 6a3 3 0 0 0 0 6q-4 1-4 6h2m16-12a3 3 0 0 1 0 6q4 1 4 6h-2',
  lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  gear:'M10 2h4l.6 2.6 2 .9 2.4-1.2L21.7 7l-1.2 2.4.9 2 2.1.6v3l-2.8.6-1 1.7.9 2.2-3 2-2-1.6-2 .5-.6 2h-3l-.7-2.6-2-.9-2.1 1-2.5-3 1.3-2-.5-2L1 12V9l2.6-.6.9-2-.8-2.1 3-2 2 1.5z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  left:'M14 5l-7 7 7 7',right:'M10 5l7 7-7 7',back:'M9 5l-7 7 7 7M2 12h20'
};
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
const zodiac=['Овен','Телец','Близнецы','Рак','Лев','Дева','Весы','Скорпион','Стрелец','Козерог','Водолей','Рыбы'];
const signs=[
  'M12 21V10C12 0 0 1 4 11M12 10C12 0 24 1 20 11',
  'M3 3Q12 15 21 3M12 9a6 6 0 1 1 0 12 6 6 0 0 1 0-12',
  'M4 3Q12 7 20 3M4 21Q12 17 20 21M9 5V19M15 5V19',
  'M21 7C15 2 3 4 3 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 17C9 22 21 20 21 14a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  'M8 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0C8 12 3 3 12 3 22 3 13 14 15 19Q17 23 22 18',
  'M2 5Q4 5 4 8V17M4 8C5 3 9 3 9 8V17M9 8C10 3 14 3 14 8V16Q14 21 21 21M14 13Q21 2 21 11Q21 17 11 22',
  'M2 19H22M2 15H9A6 6 0 1 1 15 15H22',
  'M2 5Q4 5 4 8V18M4 8C5 3 9 3 9 8V18M9 8C10 3 14 3 14 8V16Q14 20 22 18M19 15L22 18 20 21',
  'M3 21L20 4M10 4H20V14M4 10L14 20',
  'M2 6Q6 1 7 6L9 17Q13-6 15 10C16 26 25 18 21 14Q18 11 14 18Q12 22 9 22',
  'M2 10L6 6 9 10 13 6 16 10 21 6M2 18L6 14 9 18 13 14 16 18 21 14',
  'M5 3Q14 12 5 21M19 3Q10 12 19 21M3 12H21'
];
const signIcon=sign=>`<svg viewBox="0 0 24 24" role="img" aria-label="${sign}"><path d="${signs[zodiac.indexOf(sign)]}"/></svg>`;

// Only authored choices count. A heart in the profile is just a bookmark.
export function routeProgress(character,stories,decisions){
  let earned=0,total=0;
  for(const story of stories){
    for(const [page,value] of Object.entries(story.relationships?.[character]||{})){
      total++;
      if(decisions[story.id]?.[page]===value)earned++;
    }
  }
  return {percent:total?Math.round(100*earned/total):0,total,earned};
}
const cast=['Тео','Фантом','Адам','Левин','Кайден'];
const scenes=[
  ['harbor','Стеклянные ступени',0,'steps'],
  ['summer','Встреча на вилле',0,'sunset'],
  ['silence','Звонок',0,'call'],
  ['harbor','Письмо из завтра',3,'letter'],
  ['silence','Фото из архива',5,'archive'],
  ['summer','Две чашки',3,'cups']
];
// Older saves marked the end of a fragment with -1 instead of retaining its last page.
export function restoreFinishedStories(stories,progressKey,saved,save){
  for(const story of stories){
    const key='read-'+story.id;
    if(saved(progressKey(story))==='-1' && saved(key)===null)save(key,story.pages.length);
  }
}

// Page numbers in the gallery start at 1. Zero marks a public preview.
export function recordReading(story, page, {pageFor, saved, save}){
  const key='read-'+story.id;
  const previous=Math.max(pageFor(story)+1, Number(saved(key))||0);
  const reached=Math.max(previous,page+1);
  if(reached>Number(saved(key)))save(key,reached);
  const scene=scenes.find(([id,,at])=>id===story.id && at===page+1);
  if(!scene)return '';
  const [,label,,art]=scene;
  const caption=reached>previous?'Кат-сцена добавлена в профиль':label;
  return `<figure class="reading-art">
    <button class="rp-frame ${art}" aria-label="Увеличить кадр «${label}»"></button>
    <figcaption>${caption}</figcaption>
  </figure>`;
}

export function expandScene(button){
  const lightbox=document.createElement('dialog');
  lightbox.className='rp-lightbox';
  lightbox.setAttribute('aria-label','Кат-сцена');
  const image=button.cloneNode(false);
  image.setAttribute('aria-label','Закрыть полный экран');
  image.removeAttribute('data-zoom');
  lightbox.append(image);
  button.parentElement.append(lightbox);
  lightbox.onclick=()=>lightbox.close();
  lightbox.onclose=()=>lightbox.remove();
  lightbox.showModal();
}

export function readingProgress(stories,pageFor,saved){
  // Finishing a fragment clears its bookmark but keeps the art and XP.
  const pages=Object.fromEntries(stories.map(s=>{
    const reached=Number(saved('read-'+s.id))||0;
    return [s.id,Math.min(s.pages.length,Math.max(pageFor(s)+1,reached))];
  }));
  const started=stories.filter(s=>pages[s.id]>0).length;
  const xp=Object.values(pages).reduce((sum,n)=>sum+n*100,0);
  const level=1+Math.floor(xp/500);
  const unlocked=i=>pages[scenes[i][0]]>=scenes[i][2];
  const count=scenes.filter((_,i)=>unlocked(i)).length;
  return {pages,started,xp,level,unlocked,count};
}

const face = n => `<span class="rp-face ${n>3?'second':n===0?'brunette':''}" style="--col:${n%4};--row:${n>3?1:0}"></span>`;

export function readerProfile({extra,user,stories,pageFor,decisions,saved,save,escapeHtml:esc,close,read,trade,settings,getPlayer,getFriends,getStatus}) {
  const key='reader-profile-v1';
  let data={};
  try {
    const stored=JSON.parse(saved(key));
    if(stored && typeof stored==='object' && !Array.isArray(stored))data=stored;
  } catch {}
  const favorites=()=>new Set(Array.isArray(data.favorites)?data.favorites:[]);
  const {pages,started,xp,level,unlocked,count}=readingProgress(stories,pageFor,saved);
  const choices=Object.keys(decisions).length;
  const awards=[
    ['book','Первая страница','Начни любую историю',started>0],
    ['heart','Первый выбор','Сделай выбор в истории «Семь лет тишины»',choices>0||pages.silence>=3],
    ['scene','Коллекционер','Открой все кат-сцены',count===scenes.length],
    ['trophy','Книголюб','Начни все три истории',started===stories.length]
  ];
  const earned=awards.filter(a=>a[3]).length;
  const photo=user?.photo_url && /^https:\/\//.test(user.photo_url)?`<img src="${esc(user.photo_url)}" alt="">`:'';
  const name=[user?.first_name,user?.last_name].filter(Boolean).join(' ')||'Читатель';
  const routes=cast.map(c=>routeProgress(c,stories,{silence:decisions}));
  extra.innerHTML='<div class="reader-profile"></div>';
  const root=extra.firstElementChild;
  const title=(k,t,n='')=>`<span class="rp-caption"><svg class="rp-emblem" aria-hidden="true"><use href="assets/profile-emblems.svg#${k}"/></svg>${t}<small>${n}</small>${icon('right')}</span>`;
  const pencil=`<span class="rp-edit">${icon('pen')}</span>`;
  const person=n=>n==='tg'?photo:face(n);
  const field=(label,value,focus,k)=>`<button data-edit="${focus}" aria-label="${label} · ${esc(data[focus]||'Не указано')}">${k&&value?icon(k):''}<span>${value||label}</span></button>`;
  const people=cast.map((id,i)=>({id,label:id,art:face(i+1),route:routes[i]}));
  const groups={cast:0,gallery:0};
  const pageSize=3;
  function carousel(key,label){
    return `<div class="rp-slides" data-slider="${key}">
      <button data-shift="-1" aria-label="Назад · ${label}">${icon('left')}</button>
      <div class="rp-row" aria-live="polite"></div>
      <button data-shift="1" aria-label="Вперёд · ${label}">${icon('right')}</button>
    </div><div class="rp-dots"></div>`;
  }
  function drawPage(key,delta=0){
    const panel=root.querySelector('.rp-'+key);
    const selected=favorites();
    const isCast=key==='cast';
    const items=isCast?people.slice().sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id))):scenes;
    const total=Math.ceil(items.length/pageSize);
    groups[key]=(groups[key]+delta+total)%total;
    const first=groups[key]*pageSize;
    panel.style.setProperty('--rp-slide',delta===0?'0':delta>0?'12%':'-12%');
    panel.querySelector('.rp-row').innerHTML=items.slice(first,first+pageSize).map((item,n)=>{
      if(isCast)return `<button class="rp-card ${selected.has(item.id)?'chosen':''}" data-list="cast" aria-label="${item.label} · ${item.route.percent}%">
        ${item.art}<span>${item.label}<i>${icon('heart')}${item.route.percent}%</i></span>
      </button>`;
      const i=first+n;
      const [,label,,art]=item;
      return `<button class="rp-frame ${unlocked(i)?art:'locked'}" data-scene="${i}" aria-label="${unlocked(i)?label:'Закрытая сцена '+(i+1)}">${unlocked(i)?'':icon('lock')}</button>`;
    }).join('');
    const dots=panel.querySelector('.rp-dots');
    if(!dots.children.length)dots.innerHTML=Array.from({length:total},(_,i)=>`<button data-group="${i}" aria-label="Страница ${i+1}"></button>`).join('');
    Array.from(dots.children).forEach((b,i)=>b.setAttribute('aria-pressed',groups[key]===i));
  }
  function paint(){
    const selected=favorites();
    const avatar=Number.isInteger(data.avatar)&&data.avatar>=0&&data.avatar<=7?data.avatar:photo?'tg':0;
    root.innerHTML=`
      <header>
        <button data-goto-hub="shop" aria-label="Магазин билетов"><i class="pass">✦</i><span data-profile-tickets></span></button>
        <button data-currency="coconuts" aria-label="Кокосики"><i class="medal coin"></i><span data-profile-coins></span></button>
        <button data-currency="cocktails" aria-label="Коктейли"><i class="medal drink"></i><span data-profile-drinks></span></button>
        <button class="rp-glass rp-gear" data-profile-settings aria-label="Настройки">${icon('gear')}</button>
      </header>
      <div class="rp-heading-line"><button data-exit aria-label="Закрыть профиль">${icon('back')}</button><span>Профиль</span></div>
      <div class="rp-identity">
        <span class="nyx rp-nyx" role="img" aria-label="Никс"></span>
        <button class="rp-arch" data-avatar aria-label="Изменить портрет">
          <span class="rp-photo">${person(avatar)}</span><i></i>${pencil}
        </button>
        <button class="rp-name" data-edit="name"><span>${esc(data.name||name)}</span>${pencil}</button>
        <span class="rp-handle">${user?.username?'@'+esc(user.username):'Girls Generation'}</span>
        <span class="rp-glass rp-level">♔　Уровень ${level} · ${['Новичок','Читатель','Знаток','Новеллист'][Math.min(level-1,3)]}</span>
        <span class="rp-xp">Опыт　${xp%500} / 500 XP</span>
        <span class="rp-track"><i class="${xp%500?'lit':''}" style="width:${xp%500/5}%"></i></span>
        <button class="rp-glass rp-bio" data-edit="bio"><span>${esc(data.bio||'Добавить пару слов о себе…')}</span>${pencil}</button>
      </div>
      <div class="rp-fields rp-panel">
        ${field('Местоимения',esc(data.pronouns||''),'pronouns','person')}
        ${field('Знак зодиака',zodiac.includes(data.sign)?signIcon(data.sign):'Зодиак','sign')}
        ${field('День рождения',esc(data.birthday||''),'birthday','cake')}
      </div>
      <button class="rp-panel rp-achievements" data-awards>
        ${title('trophy','Достижения',earned+' / '+awards.length)}
        <span class="rp-row">${awards.map(([k,label,,won])=>`<span class="rp-achievement">
          <i class="rp-badge ${won?'won':''}">${icon(k)}${won?'':icon('lock')}</i>${label}
        </span>`).join('')}</span>
      </button>
      <section class="rp-panel rp-cast">
        <button class="rp-heading" data-list="cast">${title('heart','Фавориты',people.filter(p=>selected.has(p.id)).length+' / '+people.length)}</button>
        ${carousel('cast','Фавориты')}
      </section>
      <section class="rp-panel rp-gallery">
        <button class="rp-heading" data-all-scenes>${title('scene','Кат-сцены',count+' / '+scenes.length)}</button>
        ${carousel('gallery','Кат-сцены')}
      </section>
      <div class="rp-bottom">
        <button class="rp-panel" data-goto-hub="album">${title('cards','Коллекция')}</button>
        <button class="rp-panel" data-trade>${title('friends','Друзья',getFriends().length||'')}</button>
      </div>
      <small data-reader-status>${esc(getStatus())}</small>
      <dialog class="rp-modal" aria-labelledby="rp-dialog-title"></dialog>`;
    updateProfileWallet(root,getPlayer());
    drawPage('gallery');
    drawPage('cast');
  }

  const dialog=()=>root.querySelector('dialog');
  function modal(label,html,focus){
    const d=dialog();
    d.innerHTML=`<button data-dismiss aria-label="Закрыть окно">×</button><h3 id="rp-dialog-title">${esc(label)}</h3>${html}`;
    if(!d.open)d.showModal();
    else d.querySelector('[data-dismiss]').focus();
    if(focus)d.querySelector(focus)?.focus();
    d.scrollTop=0;
  }
  function commit(changes){
    // Preserve unedited fields when a cloud load finishes while the editor is open.
    try{data={...data,...JSON.parse(saved(key)),...changes}}catch{Object.assign(data,changes)}
    save(key,JSON.stringify(data));
    dialog().close();
    paint();
  }
  function chooseList(){
    const items=people;
    const draft=favorites();
    modal('Фавориты',`<div class="rp-picker">
      <small data-total></small><div class="rp-selection"></div>
      <input type="search" aria-label="Поиск" placeholder="Поиск по имени…" autocomplete="off">
      <div class="rp-options"></div>
      <button class="rp-glass" data-save-list>Сохранить</button>
    </div>`);
    const picker=dialog().querySelector('.rp-picker');
    const search=picker.querySelector('input');
    const options=picker.querySelector('.rp-options');
    function list(){
      const chosen=items.filter(item=>draft.has(item.id));
      picker.querySelector('[data-total]').textContent=`Выбрано ${chosen.length} из ${items.length}`;
      picker.querySelector('.rp-selection').innerHTML=chosen.map(item=>`<button data-toggle="${esc(item.id)}" aria-label="Убрать из избранного · ${esc(item.label)}">${item.art}<i>×</i></button>`).join('');
      const q=search.value.toLocaleLowerCase().trim();
      options.innerHTML=items.filter(item=>item.label.toLocaleLowerCase().includes(q)).map(({id,label,art,route})=>{
        const active=draft.has(id);
        const info=`<small>${route.total?('Выборы · '+route.earned+' из '+route.total):'Ветка ещё не началась'}</small>
          <span class="rp-track"><i style="width:${route.percent}%"></i></span>`;
        return `<button data-toggle="${esc(id)}" aria-pressed="${active}">
          <span class="rp-thumb">${art}</span>
          <span>${esc(label)} · ${route.percent}%${info}</span>${icon('heart')}</button>`;
      }).join('')||'<p>Ничего не найдено</p>';
    }
    search.oninput=list;
    picker.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-save-list')){
        let latest=favorites();
        try{
          const remote=JSON.parse(saved(key))?.favorites;
          if(Array.isArray(remote))latest=new Set(remote);
        }catch{}
        for(const {id} of items)draft.has(id)?latest.add(id):latest.delete(id);
        groups.cast=0;
        return commit({favorites:[...latest]});
      }
      const id=button.dataset.toggle;
      if(!draft.delete(id))draft.add(id);
      list();
    };
    list();
  }
  function edit(focus){
    const labels={sign:'Знак зодиака',pronouns:'Местоимения',birthday:'День рождения',bio:'О себе',name:'Имя'};
    const value=data[focus]||'';
    const choices=(rows,field)=>rows.map(v=>`<option value="${esc(v)}" ${v===field?'selected':''}>${esc(v)||'Не указано'}</option>`).join('');
    let field;
    if(focus==='sign'){
      field=`<select name="sign" aria-label="Выбери знак">${choices(['',...zodiac],value)}</select>`;
    }else if(focus==='birthday'){
      const [,month]=value.split('.');
      const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
      field=`<div class="rp-date"><select name="day" aria-label="День"><option value="">День</option></select>
        <select name="month" aria-label="Месяц"><option value="">Месяц</option>${months.map((label,i)=>`<option value="${i+1}" ${i+1===Number(month)?'selected':''}>${label}</option>`).join('')}</select></div>
        <button type="button" data-clear>Убрать дату</button>`;
    }else if(focus==='pronouns'){
      const options=['','она / её','он / его','они / их'];
      const custom=!options.includes(value);
      field=`<select name="pronouns" aria-label="Местоимения">${choices(options,value)}<option value="other" ${custom?'selected':''}>Свой вариант</option></select>
        <input name="custom" maxlength="16" aria-label="Свой вариант" value="${esc(custom?value:'')}" ${custom?'':'hidden'}>`;
    }else if(focus==='bio'){
      field=`<textarea name="bio" aria-label="О себе" maxlength="120" rows="3">${esc(value)}</textarea>`;
    }else field=`<input name="name" aria-label="Имя" maxlength="32" placeholder="${esc(name)}" value="${esc(value)}">`;
    modal(labels[focus],`<form>${field}<button class="rp-glass">Сохранить</button></form>`,focus==='name'||focus==='bio'?'[name="'+focus+'"]':null);
    const form=dialog().querySelector('form');
    const {day,month,pronouns,custom}=form.elements;
    if(month){
      const updateDays=previous=>{
        const max=new Date(2000,Number(month.value)||1,0).getDate();
        day.innerHTML='<option value="">День</option>'+choices(Array.from({length:max},(_,i)=>String(i+1).padStart(2,'0')),previous);
        day.required=month.required=true;
      };
      updateDays(value.slice(0,2));
      month.onchange=()=>updateDays(day.value);
      form.querySelector('[data-clear]').onclick=()=>commit({birthday:''});
    }
    if(pronouns)pronouns.onchange=()=>{
      custom.hidden=pronouns.value!=='other';
      if(!custom.hidden)custom.focus();
    };
    form.onsubmit=e=>{
      e.preventDefault();
      const next=month?day.value+'.'+month.value.padStart(2,'0'):
        pronouns?.value==='other'?custom.value:form.elements[focus].value;
      commit({[focus]:next.trim()});
    };
  }

  let current=0;
  function inspect(i){
    dialog().style.setProperty('--rp-slide',dialog().open?(i>current?'12%':'-12%'):'0');
    current=(i+scenes.length)%scenes.length;
    const [id,label,page,art]=scenes[current];
    const story=stories.find(s=>s.id===id);
    const open=unlocked(current);
    const nextGroup=Math.floor(current/pageSize);
    if(groups.gallery!==nextGroup)drawPage('gallery',nextGroup-groups.gallery);
    const frame=open
      ? `<button class="rp-frame ${art}" data-zoom aria-label="Увеличить кадр «${label}»"></button>`
      : `<div class="rp-frame locked">${icon('lock')}</div>`;
    modal(open?label:'Сцена закрыта',`${frame}
      <div class="rp-controls">
        <button data-move="-1" aria-label="Предыдущая сцена">${icon('left')}</button>
        <span>${esc(story.title)}<small>${current+1} / ${scenes.length}</small></span>
        <button data-move="1" aria-label="Следующая сцена">${icon('right')}</button>
      </div>
      <p>${open?esc(page?story.pages[page-1]:story.hint):'Прочитай историю до страницы '+page+', чтобы увидеть этот кадр.'}</p>
      <button class="rp-glass" data-start="${id}">${pageFor(story)<0?'Читать историю':'Продолжить чтение'}</button>`);
  }
  root.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const d=button.dataset;
    if('exit' in d)return close();
    if('dismiss' in d)return dialog().close();
    if('profileSettings' in d)return modal('Настройки',`<div class="rp-settings">${settings()}</div>`);
    if('trade' in d)return trade();
    if('start' in d){
      dialog().close();
      return read(stories.find(s=>s.id===d.start));
    }
    if('edit' in d)return edit(d.edit);
    if('avatar' in d)return modal('Выбери портрет',`<div class="rp-portraits">${[0,6,7,1,2,3,4,5,...(photo?['tg']:[])].map(n=>`<button data-pick="${n}" aria-label="${n==='tg'?'Фото Telegram':'Портрет '+(n+1)}">${person(n)}</button>`).join('')}</div>`);
    if('pick' in d){
      return commit({avatar:d.pick==='tg'?'tg':Number(d.pick)});
    }
    if('list' in d)return chooseList();
    if('allScenes' in d)return modal('Кат-сцены',`<div class="rp-scene-list">${scenes.map(([,label,,art],i)=>`<button data-scene="${i}">
      <span class="rp-frame ${unlocked(i)?art:'locked'}">${unlocked(i)?'':icon('lock')}</span>${unlocked(i)?label:'Сцена закрыта'}</button>`).join('')}</div>`);
    if('zoom' in d)return expandScene(button);
    if('scene' in d)return inspect(+d.scene);
    if('move' in d)return inspect(current+Number(d.move));
    if('shift' in d||'group' in d){
      const key=button.closest('section').querySelector('[data-slider]').dataset.slider;
      return drawPage(key,'shift' in d?+d.shift:+d.group-groups[key]);
    }
    if('awards' in d)return modal('Достижения',awards.map(([k,label,note,yes])=>`<div class="rp-award"><i class="rp-badge ${yes?'won':''}">${icon(yes?k:'lock')}</i><span>${label}<small>${note}</small></span></div>`).join(''));
  };
  let start;
  root.addEventListener('touchcancel',()=>{start=null},{passive:true});
  root.addEventListener('touchstart',e=>{
    start=null;
    if(e.touches.length!==1||e.target.closest('.rp-lightbox'))return;
    const target=e.target.closest('[data-slider],.rp-modal>.rp-frame');
    if(target)start={point:e.touches[0],key:target.dataset.slider};
  },{passive:true});
  root.addEventListener('touchend',e=>{
    if(!start)return;
    const {point,key}=start;
    const dx=point.clientX-e.changedTouches[0].clientX,dy=point.clientY-e.changedTouches[0].clientY;
    start=null;
    if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)*1.3){
      if(key)drawPage(key,Math.sign(dx));
      else if(dialog().open)inspect(current+Math.sign(dx));
    }
  },{passive:true});
  root.onkeydown=e=>{
    const slider=e.target.closest('section.rp-panel')?.querySelector('[data-slider]');
    if(slider&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      const direction=e.key==='ArrowRight'?1:-1;
      drawPage(slider.dataset.slider,direction);
      slider.querySelector('[data-shift="'+direction+'"]').focus({preventScroll:true});
      return;
    }
    if(!dialog().open||dialog().querySelector('.rp-lightbox')||!dialog().querySelector('.rp-controls'))return;
    if(e.key==='ArrowRight')inspect(current+1);
    if(e.key==='ArrowLeft')inspect(current-1);
  };
  paint();
}

export function updateProfileWallet(container,player){
  const tickets=container.querySelector('[data-profile-tickets]');
  if(!tickets)return;
  tickets.textContent=player?.free_spins??'—';
  container.querySelector('[data-profile-coins]').textContent=player?.coconuts??'—';
  container.querySelector('[data-profile-drinks]').textContent=player?.cocktails??'—';
}
