const select = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function tabs(id, onSelect, initial = 0) {
  const buttons = [...document.querySelectorAll('#'+id+' button')];
  function activate(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
    onSelect(index);
  }
  buttons.forEach((button,i) => button.onclick = () => activate(i));
  activate(initial);
  return activate;
}
const examples = [
  [['Включи плейлист „Мне нравится“','Запускает любимые треки в Яндекс Музыке.'],['Поставь лайк','Добавляет текущий трек в «Мне нравится».']],
  [['Напиши маме в Telegram, что я уже дома','Готовит сообщение и ждёт подтверждения отправки.'],['Кто мне написал в Telegram?','Проверяет новые сообщения после подключения аккаунта и разрешения на чтение.']],
  [['Закрой все вкладки, кроме YouTube','Просит подтверждение, затем оставляет вкладки с YouTube в заголовке.'],['Сохрани сессию браузера','Запоминает адреса открытых страниц, чтобы потом их восстановить.']],
  [['Через полчаса напомни про чай','Ставит напоминание на 30 минут.'],['Когда я открою Steam, напомни проверить игру','Показывает напоминание при запуске Steam.']],
  [['Открой проект','Открывает папку, которую вы привязали к этой фразе.'],['Время играть','Запускает Steam, если вы сохранили эту фразу для него в «Командах».']]
];
let topic, example;
function showExample() {
  const [text, answer] = examples[topic][example];
  select('#phrase').textContent='«Джарвис, '+text[0].toLowerCase()+text.slice(1)+'»';
  select('#result').textContent=answer;
  if(!reduced.matches) select('#phrase').parentNode.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320});
}
tabs('topics',index=>{topic=index;example=0;showExample()});
select('#more').onclick=()=>{example=1-example;showExample()};
const checkout='https://jarvis-licensing.arvis--icensing.workers.dev/buy/';
const ticket=/^#check=([a-f0-9]{64})$/.exec(location.hash);
if(ticket){
  history.replaceState(null,'','#price');
  const panel=select('#check-plan'), link=select('#check-buy');
  link.href=checkout+'check?code='+ticket[1];
  panel.hidden=false;
  select('#price').scrollIntoView();
  setTimeout(()=>{panel.hidden=true;link.removeAttribute('href')},900000);
}
const tariffs=['day','month','year'], prices=[39,190,590];
let selected=1, sbp=false;
function choosePeriod(index) {
  selected=index;
  select('#amount').textContent=prices[index]+' ₽';
  if(sbp) {
    select('#buy').href=checkout+tariffs[index];
    select('#buy').textContent='Оплатить через СБП · '+prices[index]+' ₽';
  }
}
tabs('period',choosePeriod,selected);
fetch(checkout+'status',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
  .then(r=>r.ok?r.json():null).then(data=>{
    if(data?.enabled!==true || !tariffs.every((term,i)=>data.prices?.[term]===prices[i].toFixed(2)))return;
    sbp=true;
    choosePeriod(selected);
    select('#payment-note').textContent='ЮKassa · Разовый платёж без автопродления';
    select('#sbp-help').hidden=false;
  }).catch(()=>{}); // Keep the existing purchase channel if checkout is unavailable.
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('enter');
    reveal.unobserve(entry.target);
  }
});
document.querySelectorAll('.reveal').forEach(s=>reveal.observe(s));

const audio=select('#audio');
const listen=select('#listen');
function toggleVoice(){
  if(audio.paused) audio.play().catch(()=>select('#listenText').textContent='Попробовать ещё раз');
  else audio.pause();
}
listen.onclick=toggleVoice;
function updateVoice(){
  listen.classList.toggle('playing',!audio.paused);
  select('#listenText').textContent=audio.paused?'Послушать Джарвиса':'Пауза';
}
audio.onplay=audio.onpause=updateVoice;
const canvas=select('canvas');
const ctx=canvas.getContext('2d');
const {sin,cos,PI}=Math;
ctx.translate(560,560);
const light=ctx.createLinearGradient(-330,-300,230,360);
['#85faff','#598eff','#495eff','#bc8cff','#62deff'].forEach((c,i)=>light.addColorStop(i/4,c));
const glow=ctx.createRadialGradient(0,0,50,0,0,560);
['#0a113000','#12379647','#2956ed64','#486eff19','#173aac00'].forEach((c,i)=>glow.addColorStop(i/4,c));
let last=-100,frame;
function draw(ms){
  if(ms-last<32){frame=requestAnimationFrame(draw);return}
  last=ms;
  ctx.clearRect(-560,-560,1120,1120);
  ctx.fillStyle=glow;
  ctx.fillRect(-560,-560,1120,1120);
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=light;
  const t=ms*.00033;
  const beat=audio.paused?0:14+10*sin(ms*.016)+9*sin(ms*.023);
  for(let j=0;j<96;j++){
    const u=j/95;
    ctx.beginPath();
    for(let k=0;k<=192;k++){
      const a=k*PI/96;
      const r=315+beat+51*sin(3*a+u*4+t)+30*sin(5*a-3*u-t)+17*cos(2*a+t)+23*cos(4*a+u*7+t)+50*(u-.5);
      ctx.lineTo(r*cos(a),r*sin(a));
    }
    ctx.closePath();
    ctx.lineWidth=j%9?1.1:2;
    ctx.globalAlpha=j%9?.25:.48;
    ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';
  if(!reduced.matches)frame=requestAnimationFrame(draw);
}
new IntersectionObserver(([entry])=>{
  cancelAnimationFrame(frame);
  if(entry.isIntersecting)frame=requestAnimationFrame(draw);
}).observe(canvas);
