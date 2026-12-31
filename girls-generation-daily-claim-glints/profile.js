const paths = {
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
const cast=['Тео','Фантом','Адам','Левин','Кайден'];
const covers={harbor:'palace.jpg',silence:'diary.png',summer:'villa-sunset.webp'};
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

export function readerProfile({extra,user,stories,pageFor,decisions,saved,save,escapeHtml:esc,close,read,trade,getPlayer,getFriends,getStatus}) {
  const key='reader-profile-v1';
  let data={};
  try {
    const stored=JSON.parse(saved(key));
    if(stored && typeof stored==='object' && !Array.isArray(stored))data=stored;
  } catch {}
  const favorites = new Set(Array.isArray(data.favorites)?data.favorites:[]);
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
  const stats=[['book',started,'Истории'],['heart',choices,'Выборы'],['trophy',earned,'Достижения'],['scene',count,'Кат-сцены']];
  extra.innerHTML='<div class="reader-profile"></div>';
  const root=extra.firstElementChild;
  let group=0;
  const title=(k,t,n='')=>`<span class="rp-caption">${icon(k)}${t}<small>${n}</small></span>`;
  const pencil=`<span class="rp-edit">${icon('pen')}</span>`;
  const person=n=>n==='tg'?photo:face(n);
  const heart=(key,label,art)=>`<button class="rp-card" data-fav="${key}" aria-label="${esc(label)}" aria-pressed="${favorites.has(key)}">${art}<span>${icon('heart')}${esc(label)}</span></button>`;
  const field=(label,value,focus)=>`<button class="rp-glass" data-edit="${focus}"><small>${label}</small><span>${esc(value||'—')}</span></button>`;

  function paint(){
    const friends=getFriends();
    const avatar=Number.isInteger(data.avatar)&&data.avatar>=0&&data.avatar<=7?data.avatar:photo?'tg':0;
    root.innerHTML=`
      <header><button data-exit aria-label="Закрыть профиль">${icon('back')}Профиль</button>
        <span class="amount"><i class="pass" aria-label="Билеты">✦</i><span data-profile-tickets></span></span>
        <span class="amount"><i class="medal coin" aria-label="Кокосики"></i><span data-profile-coins></span></span>
        <button class="rp-glass rp-gear" data-open="settings" aria-label="Настройки">${icon('gear')}</button>
      </header>
      <div class="rp-identity">
        <button class="rp-arch" data-avatar aria-label="Изменить портрет">
          <span class="rp-photo">${person(avatar)}</span><i></i>${pencil}
        </button>
        <div class="rp-info">
          <button class="rp-name" data-edit="name"><span>${esc(data.name||name)}</span>${pencil}</button>
          <span class="rp-handle">${user?.username?'@'+esc(user.username):'Girls Generation'}</span>
          <span class="rp-glass rp-level">Уровень ${level}  ·  ${['Новичок','Читатель','Знаток','Новеллист'][Math.min(level-1,3)]}</span>
          <span class="rp-xp">Опыт  ${xp%500} / 500 XP</span>
          <span class="rp-track"><i class="${xp%500?'lit':''}" style="width:${xp%500/5}%"></i></span>
          <div class="rp-fields">
            ${field('Местоимения',data.pronouns,'pronouns')}
            ${field('Знак',data.sign,'sign')}
            ${field('День рождения',data.birthday,'birthday')}
          </div>
          <button class="rp-glass rp-bio" data-edit="bio"><span>${esc(data.bio||'Добавить пару слов о себе…')}</span>${pencil}</button>
        </div>
      </div>
      <div class="rp-stats rp-panel">${stats.map(([k,n,t])=>`<span>${icon(k)}${n}<small>${t}</small></span>`).join('')}</div>
      <section class="rp-panel rp-stories">
        ${title('book','Любимые истории',`${stories.filter(s=>favorites.has(s.id)).length} / ${stories.length}`)}
        <div class="rp-row">${stories.map(s=>heart(s.id,s.title.replace('\n',' '),`<img src="assets/${covers[s.id]}" alt="">`)).join('')}</div>
      </section>
      <section class="rp-panel rp-cast">
        ${title('heart','Фавориты',`${cast.filter(c=>favorites.has(c)).length} / ${cast.length}`)}
        <div class="rp-row">${cast.map((c,i)=>heart(c,c,face(i+1))).join('')}</div>
      </section>
      <section class="rp-panel rp-gallery">
        ${title('scene','Кат-сцены',count+' / '+scenes.length)}
        <div class="rp-slides"><button data-shift="-1" aria-label="Предыдущие кат-сцены">${icon('left')}</button>
          <div class="rp-row"></div>
          <button data-shift="1" aria-label="Следующие кат-сцены">${icon('right')}</button></div>
        <div class="rp-dots"></div>
      </section>
      <div class="rp-bottom">
        <button class="rp-panel" data-awards>${title('trophy','Достижения',icon('right'))}
          <span class="rp-row">${awards.map(([k,t,_,yes])=>`<i class="rp-badge ${yes?'won':''}" aria-label="${t}">${icon(yes?k:'lock')}</i>`).join('')}</span>
        </button>
        <button class="rp-panel" data-trade>${title('friends','Друзья',icon('right'))}
          <span class="rp-row">${friends.length?friends.slice(0,4).map(f=>`<i class="rp-badge won">${esc(f.name?.[0]||'♡')}</i>`).join(''):'Обмен картами'}</span>
        </button>
      </div>
      <small data-reader-status>${esc(getStatus())}</small>
      <dialog class="rp-modal" aria-labelledby="rp-dialog-title"></dialog>`;
    updateProfileWallet(root,getPlayer());
    gallery();
  }

  function gallery(){
    const first=group*3;
    root.querySelector('.rp-slides .rp-row').innerHTML=scenes.slice(first,first+3).map(([,label,,art],n)=>{
      const i=first+n;
      return `<button class="rp-frame ${unlocked(i)?art:'locked'}" data-scene="${i}" aria-label="${unlocked(i)?label:'Закрытая сцена '+(i+1)}">${unlocked(i)?'':icon('lock')}</button>`;
    }).join('');
    root.querySelector('.rp-dots').innerHTML=Array.from({length:Math.ceil(scenes.length/3)},(_,i)=>`<button data-group="${i}" aria-label="Группа ${i+1}" aria-pressed="${group===i}"></button>`).join('');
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
  function edit(focus){
    modal('Мой профиль',`<form>
      <label>Имя<input name="name" maxlength="32" placeholder="${esc(name)}" value="${esc(data.name||'')}"></label>
      <label>Местоимения<input name="pronouns" maxlength="16" placeholder="она / её" value="${esc(data.pronouns||'')}"></label>
      <label>Знак<select name="sign"><option value="">Не указан</option>${zodiac.map(z=>`<option ${data.sign===z?'selected':''}>${z}</option>`).join('')}</select></label>
      <label>День рождения<input name="birthday" inputmode="numeric" placeholder="ДД.ММ" maxlength="5" value="${esc(data.birthday||'')}"></label>
      <label>О себе<textarea name="bio" rows="3" maxlength="120">${esc(data.bio||'')}</textarea></label>
      <button class="rp-glass">Сохранить</button>
    </form>`,`[name="${focus}"]`);
    const form=dialog().querySelector('form');
    const date=form.elements.birthday;
    date.oninput=()=>{
      date.setCustomValidity('');
      const digits=date.value.replace(/\D/g,'').slice(0,4);
      date.value=digits.length>2?digits.slice(0,2)+'.'+digits.slice(2):digits;
    };
    form.onsubmit=e=>{
      e.preventDefault();
      const [day,month]=date.value.split('.').map(Number);
      if(date.value && !(date.value.length===5 && day>0 && month>0 && month<=12 && day<=new Date(2000,month,0).getDate())){
        date.setCustomValidity('Укажи день и месяц в формате ДД.ММ');
        date.reportValidity();
        return;
      }
      const edits={};
      for(const [field,value] of new FormData(form)){
        if(value.trim()!==(data[field]||''))edits[field]=value.trim();
      }
      commit(edits);
    };
  }

  let current=0;
  function inspect(i){
    current=(i+scenes.length)%scenes.length;
    const [id,label,page,art]=scenes[current];
    const story=stories.find(s=>s.id===id);
    const open=unlocked(current);
    if(group!==Math.floor(current/3)){
      group=Math.floor(current/3);
      gallery();
    }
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
  function changeGroup(delta){
    const total=Math.ceil(scenes.length/3);
    group=(group+delta+total)%total;
    gallery();
  }
  root.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const d=button.dataset;
    if('exit' in d)return close();
    if('dismiss' in d)return dialog().close();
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
    if('fav' in d){
      if(!favorites.delete(d.fav))favorites.add(d.fav);
      data.favorites=[...favorites];
      save(key,JSON.stringify(data));
      button.setAttribute('aria-pressed',String(favorites.has(d.fav)));
      const panel=button.closest('section');
      panel.querySelector('small').textContent=panel.querySelectorAll('[aria-pressed="true"]').length+' / '+panel.querySelectorAll('button').length;
    }
    if('zoom' in d)return expandScene(button);
    if('scene' in d)return inspect(+d.scene);
    if('move' in d)return inspect(current+Number(d.move));
    if('shift' in d)return changeGroup(+d.shift);
    if('group' in d)return changeGroup(+d.group-group);
    if('awards' in d)return modal('Достижения',awards.map(([k,label,note,yes])=>`<div class="rp-award"><i class="rp-badge ${yes?'won':''}">${icon(yes?k:'lock')}</i><span>${label}<small>${note}</small></span></div>`).join(''));
  };
  let start;
  root.addEventListener('touchstart',e=>{
    start=!e.target.closest('.rp-lightbox') && e.target.closest('.rp-slides,.rp-modal .rp-frame') && e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  root.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=start.clientX-e.changedTouches[0].clientX,dy=start.clientY-e.changedTouches[0].clientY;
    start=null;
    if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)*1.3){
      if(dialog().open)inspect(current+Math.sign(dx));
      else changeGroup(Math.sign(dx));
    }
  },{passive:true});
  root.onkeydown=e=>{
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
}
