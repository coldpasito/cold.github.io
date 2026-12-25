const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';
$$('[data-icon]').forEach(el => el.outerHTML=icon(el.dataset.icon));

const rooms=[
  {name:'Гостиная', area:24, style:'Матовый потолок с треками',
   desc:'На матовом полотне нет бликов от окна. Трековые светильники можно направить на картину или развернуть к дивану для чтения.',
   pins:[[78,25,'Трековые светильники','Светильники можно передвигать по шине и менять направление света.'],[57,42,'Контурная подсветка','Скрытая светодиодная лента даёт мягкий свет вдоль стены и подчёркивает фактуру дерева.']]},
  {name:'Спальня', area:18, style:'Парящий потолок с подсветкой',
   desc:'Подсветка по периметру отделяет потолок от стен. Вечером её можно оставить вместо яркого верхнего света.',
   pins:[[73,35,'Парящий потолок','Скрытая лента подсвечивает зазор между потолком и стеной.'],[59.5,26,'Точечный свет','Небольшие светильники встроены в полотно почти заподлицо.']]},
  {name:'Кухня',area:20,style:'Встроенные световые линии',
   desc:'Две линии света проходят над кухонным островом. Матовые рассеиватели скрывают отдельные светодиоды и дают ровную полосу света.',
   pins:[[72,21,'Световые линии','Встроенные профили с рассеивателем равномерно освещают рабочую зону.'],[54,41,'Теневой профиль','Узкий зазор по краю полотна заменяет привычный потолочный плинтус.']]}
];
const views=$$('.view'), thumbs=$$('.thumbs button'), points=$('.points'), modal=$('dialog'), content=$('.content');
let slide=0, photo=0;
function selectRoom(index){
  slide=(index+rooms.length)%rooms.length;
  views.forEach((v,i)=>{
    v.classList.toggle('active',i===slide);
    v.setAttribute('aria-hidden',i!==slide);
  });
  thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===slide)));
  const room=rooms[slide];
  $('#status').textContent=room.name+'. '+room.style;
  points.innerHTML=room.pins.map(([x,y,title,body],i)=>
    '<div class="pin" style="--x:'+x+'%;--y:'+y+'%"><button class="hot" aria-label="'+title+'" aria-expanded="false" aria-controls="tip'+i+'">'+icon('Plus')+'</button><div class="tip" id="tip'+i+'" hidden><strong>'+title+'</strong>'+body+'</div></div>').join('');
}
function closeTips(){
  $$('.hot').forEach(b=>{b.setAttribute('aria-expanded','false'); b.nextElementSibling.hidden=true;});
}
thumbs.forEach((b,i)=>b.onclick=()=>selectRoom(i));
$$('.switcher [data-step]').forEach(b=>b.onclick=()=>selectRoom(slide+Number(b.dataset.step)));
selectRoom(0);
const menu=$('.menu'),nav=$('nav');
function toggleMenu(show){
  menu.setAttribute('aria-expanded',String(show));
  menu.innerHTML=icon(show?'X':'Menu');
  nav.classList.toggle('open',show);
}
document.addEventListener('click',e=>{
  const hot=e.target.closest('.hot'), trigger=e.target.closest('[data-open]');
  if(!e.target.closest('.tip')){
    const reveal=hot?.getAttribute('aria-expanded')==='false';
    closeTips();
    if(reveal){hot.setAttribute('aria-expanded','true');hot.nextElementSibling.hidden=false;}
  }
  if(e.target.closest('.menu'))toggleMenu(!nav.classList.contains('open'));
  else if(nav.classList.contains('open')){toggleMenu(false);if(trigger) menu.focus();}
  if(trigger) openPanel(trigger.dataset.open);
});
const order=[2,1,0];
$('.gallery').innerHTML=order.map(i=>{
  const room=rooms[i];
  return '<button class="card" aria-label="Открыть визуализацию — '+room.name+'"><span class="card-img"><img src="'+views[i].src+'" alt=""><span class="circle expand">'+icon('Maximize2')+'</span></span><span class="gallery-caption">'+room.name+'<small>'+room.area+' м²</small></span><span class="caption">'+room.style+'</span></button>';
}).join('');
const reveal=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if(isIntersecting){target.classList.remove('waiting');reveal.unobserve(target);}
  });
},{threshold:.08});
$$('.card').forEach((card,i)=>{
  card.addEventListener('click',()=>showPhoto(i));
  card.style.transitionDelay=i*.08+'s';
  card.classList.add('waiting');
  reveal.observe(card);
});
function showPhoto(index){
  photo=(index+order.length)%order.length;
  const i=order[photo], room=rooms[i];
  modal.className='dialog-photo';
  if(!$('.photo-text')){
    content.innerHTML='<img alt=""><div class="photo-text"><div class="row"><h2 id="modal-heading" aria-live="polite"></h2><div class="controls"><button class="circle" aria-label="Предыдущая работа">'+icon('ChevronLeft')+'</button><button class="circle" aria-label="Следующая работа">'+icon('ChevronRight')+'</button></div></div><p></p></div>';
    $$('.controls button').forEach((b,k)=>b.onclick=()=>showPhoto(photo+(k?1:-1)));
  }
  const img=$('img',content);
  img.src=views[i].src;img.alt=views[i].alt;
  $('#modal-heading').textContent=room.name+' · '+room.area+' м²';
  $('.photo-text p').textContent=room.desc;
  if(!modal.open)modal.showModal();
}
const vk='https://vk.com/natyznye_potolki_kostroma';
const contactLinks='<a href="tel:+74942301628" class="contact-line">'+icon('Phone')+'+7 (4942) 30-16-28</a><a href="tel:+79621801628" class="contact-line">'+icon('Phone')+'+7 (962) 180-16-28</a><a href="'+vk+'" target="_blank" rel="noopener" class="measure">Написать ВКонтакте</a>';
const book='<button data-open="measure" class="primary">Записаться на замер</button>';
function openPanel(type){
  modal.className='';
  const panels={
    about:['О компании','<p>«НеоДом» устанавливает натяжные потолки в Костроме. На замере покажем образцы полотен, подберём освещение и рассчитаем стоимость.</p><p>Перед монтажом закрепим цену и объём работ в договоре. Гарантия на работы — до 20 лет.</p>'+book],
    contacts:['Контакты','<p>Кострома · Ежедневно, круглосуточно</p>'+contactLinks],
    measure:['Бесплатный замер','<p>Позвоните или напишите нам, чтобы выбрать удобное время. Специалист привезёт образцы и рассчитает стоимость. Замер займёт до 30 минут.</p>'+contactLinks],
    calc:['Расчёт стоимости','<label class="row" for="area">Площадь потолка<span class="number"><input id="area" type="number" min="1" max="500" step="1" value="20" inputmode="numeric"> м²</span></label><input aria-label="Площадь в квадратных метрах" id="range" type="range" min="1" max="500" value="20"><div class="row">При ставке 200 ₽/м²</div><output for="area range"></output><p class="fine">Это предварительная оценка. Итоговая стоимость зависит от фактуры полотна, освещения и сложности монтажа.</p>'+book]
  };
  const [heading,body]=panels[type];
  content.innerHTML='<h2 id="modal-heading">'+heading+'</h2>'+body;
  if(type==='calc'){
    const field=$('#area'),range=$('#range');
    const calculate=()=>{
      const valid=field.value!==''&&field.validity.valid;
      $('output').textContent=valid?'от '+(field.value*200).toLocaleString('ru-RU')+' ₽':'Укажите от 1 до 500 м²';
      if(valid)range.value=field.value;
      field.setAttribute('aria-invalid',!valid);
    };
    field.oninput=calculate;
    range.oninput=()=>{field.value=range.value;calculate();};
    calculate();
  }
  if(!modal.open)modal.showModal();
  else $('.close').focus();
}
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){toggleMenu(false);closeTips();}
  const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(!delta)return;
  if(modal.open&&modal.classList.contains('dialog-photo'))showPhoto(photo+delta);
  else if(!modal.open&&e.target.closest('.hero'))selectRoom(slide+delta);
});
function swipe(el,change){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start||e.target.closest('input'))return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6)change(dx<0?1:-1);
    start=null;
  },{passive:true});
}
swipe($('.hero'),d=>selectRoom(slide+d));
swipe(modal,d=>{if(modal.classList.contains('dialog-photo'))showPhoto(photo+d);});

// Keep the lighting markers registered to the photograph as the perspective moves.
const hero=$('.hero'), scene=$('.scene');
const pointerMotion=matchMedia('(hover:hover) and (pointer:fine) and (min-width:961px) and (prefers-reduced-motion:no-preference)');
let raf;
function shiftScene(x,y){
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
    scene.style.translate=x+'px '+y+'px';
    points.style.translate=scene.style.translate;
  });
}
hero.addEventListener('pointermove',e=>{
  if(!pointerMotion.matches||e.target.closest('.pin'))return;
  const bounds=hero.getBoundingClientRect();
  shiftScene(12*(.5-(e.clientX-bounds.left)/bounds.width),9*(.5-(e.clientY-bounds.top)/bounds.height));
});
hero.addEventListener('pointerleave',()=>shiftScene(0,0));
pointerMotion.addEventListener('change',()=>shiftScene(0,0));
