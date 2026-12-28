const viewer=select('#viewer');
const stage=select('#window');
const pan=select('#windowPan');
const tip=select('#tip');
const steps=[
  ['home','История команд','Нажмите «Включить микрофон», чтобы увидеть пример голосовой команды.'],
  ['commands','Мои команды','Нажмите «Развернуть все» или выберите «Добавить» справа.'],
  ['add','Добавление приложения','Нажмите «Найти на компьютере». В примере Jarvis найдёт Блокнот.'],
  ['packs','Готовые команды','Раскройте «Примеры команд» у любого приложения.'],
  ['agent','Агент','Нажмите «Поручить», чтобы увидеть пример результата.'],
  ['settings0','Голос','Нажмите «Проверить голос», чтобы услышать Джарвиса.'],
  ['settings2','Оформление','Выберите «Пастель» или «Скетч» в окне приложения.'],
  ['settings5','Сервисы','Раскройте карточку сервиса, чтобы посмотреть его настройки.'],
  ['settings6','Проверка микрофона','Нажмите «Проверить микрофон». В экскурсии показан пример проверки.']
];
const sections={
  home:0,compact:0,listening:0,errors:0,schedule:0,empty:0,later:0,sooner:0,features:0,
  commands:1,expanded:1,add:2,chosen:2,found:2,macro:2,sequence:2,builder:2,packs:3,agent:4,done:4,
  settings0:5,settings1:5,settings2:6,settings3:6,settings4:6,settings5:7,settings6:8,settings7:8,probe:8
};
const title={
  schedule:'Запланировано',empty:'Запланировано',later:'Запланировано',sooner:'Запланировано',
  features:'Возможности',macro:'Макрос клавиш',sequence:'Сценарий',builder:'Собрать с ИИ',
  settings1:'Обращение',settings3:'Аккаунт',settings4:'Обновления',settings7:'Поиск',
  WeatherGroup:'Погода',RemoteGroup:'Пульт Telegram',MorningGroup:'Утреннее приветствие',MessagesGroup:'Сообщения Telegram'
};
const tips={
  listening:'В истории появилась команда «Открой Блокнот». Нажмите на микрофон ещё раз, чтобы остановить пример.',
  errors:'В этом примере ошибок нет. Отключите фильтр, чтобы вернуться к истории.',
  schedule:'Здесь можно отменить запланированное действие.',empty:'Все действия отменены.',later:'Осталось одно действие.',sooner:'Осталось одно действие.',
  features:'Прокрутите список внутри окна, чтобы посмотреть примеры голосовых команд.',
  expanded:'Внутри окна можно прокручивать список и смотреть фразы и пути запуска.',
  found:'Нажмите «Блокнот», чтобы подставить путь к приложению.',
  chosen:'Проверьте фразу и нажмите «Добавить команду».',
  done:'В истории виден ответ агента. Это пример, файлы на компьютере не создаются.',
  settings1:'В приложении здесь можно указать несколько имён через точку с запятой.',
  settings3:'В приложении подписка привязана к аккаунту. Для экскурсии мы используем вымышленный профиль.',
  settings4:'Здесь Jarvis проверяет наличие новых версий.',
  motion:'Попробуйте отключить плавные переходы и перейти в другой раздел.',
  settings7:'Выберите раздел в результатах поиска.',
  probe:'Так выглядит успешная проверка. В браузере использованы демонстрационные данные.',
  sequence:'Сценарий выполняет несколько действий по одной фразе.',
  macro:'Макрос связывает голосовую команду с последовательностью нажатий клавиш.',
  builder:'Опишите нужное действие, чтобы локальная модель подготовила черновик команды.'
};
const destinations={
  ChatButton:'home',CommandsButton:'commands',SettingsButton:'settings0',AgentButton:'agent',AccountLink:'settings3',
  'История':'home','Запланировано':'schedule','Возможности':'features','Знакомство':'intro0',
  'Сохранённые':'commands','Добавить':'add','Сценарий':'sequence','Макрос клавиш':'macro','Собрать с ИИ':'builder','Готовые команды':'packs',
  'Голос':'settings0','Обращение':'settings1','Оформление':'settings2','Аккаунт':'settings3','Обновления':'settings4','Сервисы':'settings5','Проверка':'settings6','Поиск':'settings7',
  'Добавить приложение':'add','Открыть историю':'home','Открыть сохранённые':'commands','Настроить голос':'settings0','Готово':'home',
  'Управление библиотекой':'commands','Найти на компьютере':'found','Выбрать файл':'chosen','Блокнот':'chosen',
  'Проверить озвучку в разделе «Голос»':'settings0','Выбрать модель для агента и сборки команд':'features','Остановить':'settings6',
  'Остановить выполнение':'agent',Devices:'settings6',Send:'done'
};
let screen='home',theme='pastel',step=0,request=0,compact=false;
const switches=new Map();
const motionKey='Плавные переходы и переключатели';
const motion=()=>!reduced.matches && switches.get(motionKey)!==false;
const layoutKey=route=>(compact?'mini-':'')+route;
const pageName=route=>{
  if(/^row|^expanded$/.test(route))return 'commands';
  if(/^example/.test(route))return 'packs';
  if(route.endsWith('Group'))return 'settings5';
  return ({motion:'settings2',listening:'home',errors:'home',probe:'settings6',done:'agent',found:'add',chosen:'add',later:'schedule',sooner:'schedule',empty:'schedule'})[route]||route;
};
const buttons=steps.map(([key,label],i)=>{
  const button=document.createElement('button');
  button.title=label;
  button.setAttribute('aria-label',label);
  button.onclick=()=>openScreen(key);
  select('#steps').append(button);
  return button;
});
function expand(){
  const zoom=document.body.classList.toggle('zoom');
  const label=zoom?'Закрыть полный экран':'Развернуть экскурсию';
  select('#expand').title=label;
  select('#expand').setAttribute('aria-label',label);
  document.querySelectorAll('header,footer,main>section:not(#design)').forEach(el=>el.inert=zoom);
  select('#expand').focus({preventScroll:true});
  if(!zoom)viewer.scrollIntoView({block:'center'});
}
select('#expand').onclick=expand;
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && document.body.classList.contains('zoom'))expand();
});
select('#back').onclick=()=>openScreen(steps[Math.max(0,step-1)][0]);
select('#next').onclick=()=>openScreen(steps[(step+1)%steps.length][0]);
document.querySelectorAll('[data-screen]').forEach(a=>a.onclick=()=>openScreen(a.dataset.screen));
function position(el,x,y,w,h,width,height){
  Object.assign(el.style,{left:100*x/width+'%',top:100*y/height+'%',width:100*w/width+'%',height:100*h/height+'%'});
}
function say(message){tip.textContent=message}
function bindControl(parent,entry,route,exampleIndex,ordinal){
  const [kind,id,text,x,y,w,h,checked,part]=entry;
  const data=screens[theme][layoutKey(route)];
  const key=id||text;
  const button=document.createElement('button');
  button.className='hit';
  let label=text||title[id]||({AccountLink:'Аккаунт',Devices:'Проверка микрофона',FloatWave:'Мини-окно',SidebarToggle:'Боковое меню',ChatButton:'Главная',CommandsButton:'Команды',AgentButton:'Агент',SettingsButton:'Настройки'})[id]||id;
  let action;
  const go=target=>()=>openScreen(target);
  if(y===0){
    if(x>1090 && x<1150){label='Изменить размер окна';action=expand}
    else if(x>=1150){label='Завершить экскурсию';action=()=>{if(document.body.classList.contains('zoom')) expand();location.hash='commands'}}
  }else if(kind==='CheckBox'){
    const value=id==='ErrorsOnly'?route==='errors':switches.get(key)??checked;
    button.setAttribute('role','switch');
    button.setAttribute('aria-checked',String(value));
    const track=document.createElement('i');
    track.className='track';
    position(track,part[0]-x,part[1]-y,part[2],part[3],w,h);
    button.append(track);
    action=()=>{
      const on=button.getAttribute('aria-checked')!=='true';
      if(id==='ErrorsOnly'){openScreen(on?'errors':'home');return}
      switches.set(key,on);
      button.setAttribute('aria-checked',String(on));
      stage.classList.toggle('still',!motion());
      if(key===motionKey){say(on?'Переходы включены.':'Переходы выключены.');return}
      say('В экскурсии переключатели меняют только демонстрационное окно.');
    };
  }else if(id==='Mic')action=go(route==='listening'?'home':'listening');
  else if(id==='SidebarToggle'){
    label=compact?'Развернуть меню':'Свернуть меню';
    action=()=>{compact=!compact;openScreen(screen)};
  }
  else if(id==='ToggleCommands')action=go(route==='expanded'?'commands':'expanded');
  else if(kind==='Expander' && pageName(route)==='commands'){
    const row=data.controls.filter(c=>c[0]==='Expander').indexOf(entry);
    action=go(part[8]?'commands':'row'+row);
  }
  else if(text==='Переходы, главная и статус поверх окон')action=go(route==='motion'?'settings2':'motion');
  else if(id.endsWith('Group'))action=go(route===id?'settings5':id);
  else if(text==='Примеры команд')action=go(route==='example'+exampleIndex?'packs':'example'+exampleIndex);
  else if(text==='Отменить')action=go(route==='schedule'?(ordinal?'sooner':'later'):'empty');
  else if(text==='Добавить команду')action=go(route==='chosen'?'expanded':'found');
  else if(text==='Проверить микрофон')action=go(route.startsWith('intro')?'settings6':'probe');
  else if(route.startsWith('intro') && ['Далее','Назад'].includes(text))action=go('intro'+(Number(route.slice(-1))+(text==='Далее'?1:-1)));
  else if(text==='Пастель'||text==='Скетч')action=()=>setTheme(text==='Скетч'?1:0);
  else if(['Проверить голос','▶  Образец'].includes(text))action=()=>{
    toggleVoice();
    say(audio.paused?'Воспроизведение приостановлено.':'В экскурсии доступен один образец голоса Jarvis. Нажмите ещё раз для паузы.');
  };
  else if(text==='Выполнить'){
    const target=data.controls.find(row=>row[0]==='Expander' && row[4]>y)?.[2];
    const app=({'calc.exe':'Калькулятор','notepad.exe':'Блокнот','https://youtube.com':'YouTube','https://yandex.ru/pogoda':'Яндекс Погоду'})[target]||target;
    label+=' — '+app;
    action=()=>say('Jarvis откроет '+app+'. В экскурсии запуск только имитируется.');
  }
  else if(destinations[key])action=go(destinations[key]);
  else if(id==='FloatWave')action=()=>say('Мини-окно оставляет на рабочем столе только голосовой круг.');
  else if(kind==='Button' && text && x>200)action=()=>say('«'+text+'» доступно в приложении Jarvis для Windows.');
  if(kind==='Expander' && !action)action=()=>say('Настройки «'+label+'» доступны в приложении Jarvis для Windows.');
  if(!action)return;
  button.setAttribute('aria-label',label);
  button.title=label;
  const inStrip=parent.dataset.strip && x>=parent.rect.x-1 && x<parent.rect.x+parent.rect.width && y>=parent.rect.y-1;
  const box=inStrip?parent.rect:{x:0,y:0,width:1200,height:740};
  const height=kind==='Expander'?part[5]-y:h;
  position(button,x-box.x,y-box.y,w,height,box.width,box.height);
  if(kind==='Expander'){
    const arrow=document.createElement('i');
    arrow.className='arrow';
    position(arrow,part[0]+part[2]/2-x-4,part[1]+part[3]/2-y-6,8,12,w,height);
    button.setAttribute('aria-expanded',String(!!part[8]));
    button.append(arrow);
  }else if(kind==='Button' && y>0){
    const src=parent.querySelector(inStrip?'.strip img':'img').src;
    button.classList.add(x<box.x+70 && !inStrip?'navKey':'key');
    button.style.setProperty('--face','url("'+src+'") '+(x-box.x)*100/(box.width-w)+'% '+(y-box.y)*100/(box.height-h)+'% / '+box.width*100/w+'% '+box.height*100/h+'%');
  }
  button.onclick=action;
  (inStrip?parent.strip:parent).append(button);
}
// Coordinates and timings mirror PageBody, MoveNav, SetCompactSidebar and AnimateDisclosure.
function animateWindow(old,scene,cursor,startY,offset){
  const scale=stage.clientWidth/1200;
  const sine='cubic-bezier(.37,0,.63,1)';
  const dy=startY-cursor.getBoundingClientRect().top;
  if(dy)cursor.animate(Array.from({length:21},(_,i)=>{
    const t=i/20;
    const remaining=t<.5?1-4*t*t*t:4*(1-t)**3;
    return {transform:'translateY('+dy*remaining+'px)'};
  }),205);
  function slice(source,clip,scrollTop=0){
    const layer=source.cloneNode(true);
    layer.className='layer';
    layer.inert=true;
    layer.setAttribute('aria-hidden','true');
    layer.style.clipPath=clip;
    stage.insertBefore(layer,cursor);
    const list=layer.querySelector('.strip');
    if(list)list.scrollTop=scrollTop;
    return layer;
  }
  const [x,y]=scene.data.page;
  const right=100-x/12+'%';
  const scroll=scene.querySelector('.strip')?.scrollTop||0;
  const before=old.dataset.route,after=scene.dataset.route;
  if(old.dataset.compact!==scene.dataset.compact){
    const start=old.data.page[0],width=1200-x;
    const side=slice(scene,'inset(0 '+right+' 0 0)');
    const slide={duration:180,easing:sine};
    side.style.transformOrigin='left';
    side.animate([{transform:'scaleX('+start/x+')'},{transform:'none'}],slide).onfinish=()=>side.remove();
    scene.style.transformOrigin='right';
    scene.animate([{transform:'scaleX('+(1200-start)/width+')',clipPath:'inset(0 0 0 '+x/12+'%)'},
                   {transform:'none',clipPath:'inset(0 0 0 '+x/12+'%)'}],slide);
    return;
  }
  if(pageName(before)!==pageName(after)){
    const top=y/7.4+'%',left=x/12+'%';
    const frame=slice(scene,'polygon(0 0,100% 0,100% '+top+','+left+' '+top+','+left+' 100%,0 100%)');
    scene.animate([{opacity:0,transform:'translateY('+8*scale+'px)'},{opacity:1,transform:'none'}],
      {duration:300,easing:'cubic-bezier(.28,.06,.22,1)'}).onfinish=()=>frame.remove();
    return;
  }
  for(const control of scene.querySelectorAll('[role=switch]')){
    const prior=[...old.querySelectorAll('[role=switch]')].find(el=>el.title===control.title);
    if(prior && prior.ariaChecked!==control.ariaChecked){
      const on=control.ariaChecked;
      control.ariaChecked=prior.ariaChecked;
      control.offsetWidth;
      control.ariaChecked=on;
    }
  }
  const folds=el=>el.data.controls.filter(row=>row[0]==='Expander').map(row=>row[8]);
  const from=folds(old),to=folds(scene);
  const index=to.findIndex((p,i)=>p[8] && !from[i]?.[8]);
  const open=index>=0;
  const n=open?index:from.findIndex((p,i)=>p[8] && !to[i]?.[8]);
  if(n<0 || !to[n] || !from[n])return;
  const part=open?to[n]:from[n];
  const duration=open?235:175;
  const tween={duration,easing:'cubic-bezier(.333333,1,.666667,1)'};
  const arrow=scene.querySelectorAll('.arrow')[n];
  if(arrow)arrow.animate({transform:open?['rotate(0deg)','rotate(90deg)']:['rotate(90deg)','rotate(0deg)']},tween);
  // shortcut: simultaneous folds share the first moving edge until the web demo has independent list rows.
  const top=to[n][5]-scroll/scale;
  const delta=part[7]*scale;
  const bottom=scene.data.scroll?(scene.data.scroll[1]+scene.data.scroll[3])/1.5:700;
  if(top>=bottom)return;
  const cut=shift=>'inset('+Math.max(0,top)/7.4+'% '+(1200-part[4]-part[6])/12+'% '+(740-bottom+shift)/7.4+'% '+part[4]/12+'%)';
  if(!open){
    const content=slice(old,cut(0),offset);
    content.animate({opacity:[1,0]},tween).onfinish=()=>content.remove();
  }
  const lower=slice(open?old:scene,cut(0),scroll);
  const shift='translateY('+delta+'px)';
  lower.animate([{transform:'translateY(0px)',clipPath:cut(0),opacity:1},{transform:shift,clipPath:cut(part[7]),opacity:0}],
    open?tween:{duration,easing:'cubic-bezier(.333333,0,.666667,0)',direction:'reverse'}).onfinish=()=>lower.remove();
}
async function openScreen(route){
  const token=++request;
  const file=layoutKey(route);
  const data=screens[theme][file];
  if(!data)return;
  const same=route===screen;
  const previous=stage.querySelector('.scene .strip');
  const offset=previous?.scrollTop||0;
  const keepScroll=same||(/^(packs|example)/.test(route)&&/^(packs|example)/.test(screen));
  const scene=document.createElement('div');
  scene.className='scene';
  scene.dataset.route=route;
  scene.dataset.compact=String(compact);
  scene.data=data;
  const images=[];
  function putImage(host,suffix){
    const img=new Image();
    img.alt='';
    img.src='screens/'+theme+'-'+file+suffix+'.png';
    host.append(img);
    images.push(img.decode());
  }
  putImage(scene,'');
  const base=new Image();
  base.src='screens/'+theme+'-'+layoutKey('home')+'-base.png';
  images.push(base.decode());
  if(data.scroll){
    const [x,y,w,h,length]=data.scroll;
    const viewport=document.createElement('div');
    viewport.className='strip';
    position(viewport,x,y,w,h,1800,1110);
    const contents=document.createElement('div');
    contents.style.aspectRatio=w+'/'+length;
    putImage(contents,'-scroll');
    viewport.append(contents);
    scene.append(viewport);
    const bar=document.createElement('div');
    bar.className='scrollbar';
    position(bar,x+w,y,26,h,1800,1110);
    const thumb=document.createElement('i');
    thumb.style.height=100*h/length+'%';
    bar.append(thumb);
    scene.append(bar);
    viewport.onscroll=()=>thumb.style.transform='translateY('+100*viewport.scrollTop/viewport.clientHeight+'%)';
    let grab=0;
    bar.onpointerdown=e=>{
      bar.setPointerCapture(e.pointerId);
      const rect=thumb.getBoundingClientRect();
      grab=e.target===thumb?e.clientY-rect.top:rect.height/2;
      bar.onpointermove(e);
    };
    bar.onpointermove=e=>{
      if(bar.hasPointerCapture(e.pointerId))viewport.scrollTop=(e.clientY-bar.getBoundingClientRect().top-grab)*length/h;
    };
    scene.dataset.strip='true';
    scene.strip=contents;
    scene.rect={x:x/1.5,y:y/1.5,width:w/1.5,height:length/1.5};
  }
  let exampleIndex=0,ordinal=0;
  for(const entry of data.controls){
    bindControl(scene,entry,route,exampleIndex,ordinal);
    if(entry[2]==='Примеры команд')exampleIndex++;
    if(entry[2]==='Отменить')ordinal++;
  }
  try{await Promise.all(images)}catch{if(token===request)say('Экран не загрузился. Выберите раздел ещё раз.');return}
  if(token!==request)return;
  const old=stage.querySelector('.scene');
  const startY=stage.querySelector('.cursor')?.getBoundingClientRect().top;
  screen=route;
  step=sections[pageName(route)]??(route.startsWith('intro')?0:7);
  const intro=route.startsWith('intro');
  select('#step').textContent='Шаг '+(step+1)+' из '+steps.length;
  select('#caption').textContent=intro?'Знакомство':title[route]||steps[step][1];
  select('#back').disabled=step===0;
  select('#next').textContent=step===steps.length-1?'Сначала':'Дальше';
  buttons.forEach((b,i)=>b.setAttribute('aria-current',step===i?'step':'false'));
  say(tips[route]||(intro?'Используйте кнопки знакомства внутри Jarvis.':steps[step][2]));
  const focused=stage.contains(document.activeElement)?document.activeElement.getAttribute('aria-label'):null;
  const cursor=document.createElement('i');
  cursor.className='cursor';
  position(cursor,...data.cursor,1200,740);
  stage.dataset.theme=theme;
  stage.classList.toggle('still',!motion());
  stage.style.backgroundImage='url("'+base.src+'")';
  stage.replaceChildren(scene,cursor);
  if(focused){
    const nextFocus=[...scene.querySelectorAll('.hit')].find(b=>b.getAttribute('aria-label')===focused);
    (nextFocus||select('#next')).focus({preventScroll:true});
  }
  const strip=scene.querySelector('.strip');
  if(strip){
    if(keepScroll)strip.scrollTop=offset;
    else if(route.endsWith('Group')||route==='motion'||route.startsWith('row')){
      const expanded=strip.querySelector('[aria-expanded=true]');
      if(expanded)strip.scrollTop=Math.min(expanded.offsetTop,Math.max(0,expanded.offsetTop+expanded.offsetHeight+200-strip.clientHeight));
    }
  }
  if(old && motion())animateWindow(old,scene,cursor,startY,offset);
  if((!old||!same) && pan.clientWidth<stage.clientWidth){
    const target=({home:'Включить микрофон',commands:'Развернуть все',agent:'Поручить',chosen:'Добавить команду',settings2:theme==='pastel'?'Скетч':'Пастель'})[route];
    const hit=target&&scene.querySelector('[aria-label="'+target+'"]');
    const left=hit?hit.getBoundingClientRect().left-stage.getBoundingClientRect().left+(hit.offsetWidth-pan.clientWidth)/2:stage.clientWidth*data.page[0]/1200;
    pan.scrollTo({left,top:hit?hit.offsetTop-pan.clientHeight/2:0,behavior:!old||!motion()?'instant':'smooth'});
  }
}
const setTheme=tabs('themes',index=>{theme=index?'sketch':'pastel';openScreen(screen)});

