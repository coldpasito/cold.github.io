'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const all = (selector, root=document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => window.gsap && !reduced.matches;
const money = new Intl.NumberFormat('ru-RU', {style:'currency', currency:'RUB', maximumFractionDigits:0});
const dialog = $('dialog');
const room = $('.room');
const spots = all('.spot');
const stages = all('.compare button');
const rail = $('.rail');
const projects = all('.project');

function describeSpot(active) {
  spots.forEach(spot => spot.setAttribute('aria-expanded', spot === active));
}
document.addEventListener('click', event => {
  const spot = event.target.closest('.spot');
  describeSpot(spot?.getAttribute('aria-expanded') === 'false' ? spot : null);
});
document.addEventListener('focusin', event => {
  if(!event.target.closest('.spot')) describeSpot(null);
});
const sweep = {position:1};
function paintRoom(){
  $('.shell').style.transform = 'translateX('+sweep.position*100+'%)';
  $('.shell img').style.transform = 'translateX('+sweep.position*(-100/1.588)+'%)';
}
function compare(index) {
  if(stages[index].getAttribute('aria-pressed') === 'true') return;
  stages.forEach((stage,i)=>stage.setAttribute('aria-pressed',i===index));
  const points = $('.points');
  points.inert = !index;
  $('.finished').setAttribute('aria-hidden',!index);
  $('.shell').setAttribute('aria-hidden',!!index);
  describeSpot(null);
  if(motion()){
    gsap.to(sweep,{position:index,duration:.85,ease:'power3.inOut',onUpdate:paintRoom,overwrite:true});
    gsap.to(points,{opacity:index,duration:.25,delay:index ? .53 : 0,overwrite:true});
  } else {
    sweep.position=index;
    paintRoom();
    points.style.opacity=index;
  }
}
$('.shell').setAttribute('aria-hidden','true');
stages.forEach((stage,i)=>stage.addEventListener('click',()=>compare(i)));

function swipe(element, action) {
  let start;
  element.addEventListener('pointerdown', e=>{
    if(e.target.closest('button') || !e.isPrimary) return;
    start=[e.clientX,e.clientY];
    element.setPointerCapture(e.pointerId);
  });
  element.addEventListener('pointercancel',()=>start=null);
  element.addEventListener('pointerup',e=>{
    if(!start) return;
    const dx=e.clientX-start[0], dy=e.clientY-start[1];
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5) action(dx<0?1:-1);
    start=null;
  });
}
swipe(room, direction=>compare(direction>0?0:1));

const cardObserver = new IntersectionObserver(entries=>{
  for(const entry of entries) entry.target.classList.toggle('partial',entry.intersectionRatio < .52);
},{root:rail,threshold:[.52]});
projects.forEach(project=>cardObserver.observe(project));

function moveRail(dir) {
  const step = projects[1].offsetLeft-projects[0].offsetLeft;
  const max = rail.scrollWidth-rail.clientWidth;
  let dest=Math.round(rail.scrollLeft/step)*step+dir*step;
  if(dir>0 && rail.scrollLeft>=max-2) dest=0;
  if(dir<0 && rail.scrollLeft<=2) dest=max;
  rail.scrollTo({left:dest,behavior:reduced.matches?'instant':'smooth'});
}
$('.work-head .next').onclick=()=>moveRail(1);
$('.work-head .prev').onclick=()=>moveRail(-1);

const titles={navigation:'Меню',contacts:'Контакты',about:'О компании',services:'Услуги',calc:'Стоимость ремонта'};
all('nav > *').forEach(item=>{
  const copy=item.cloneNode(true);
  copy.className='line';
  $('#navigation').append(copy);
});
function openPanel(id,title=titles[id]) {
  const oldHeight=dialog.offsetHeight;
  for(const item of all('.panel > div')) item.hidden=item.id!==id;
  $('#panel-title').textContent=title;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  $('.close').focus({preventScroll:true});
  if(motion()){
    gsap.fromTo(dialog,{opacity:oldHeight ? .6 : 0,y:oldHeight?8:28,scale:oldHeight?1:.97},
      {opacity:1,y:0,scale:1,duration:.38,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'});
  }
}
document.addEventListener('click',e=>{
  const opener=e.target.closest('[data-open]');
  if(opener){
    e.preventDefault();
    openPanel(opener.dataset.open);
  } else if(e.target.closest('[data-scroll]')){
    if(dialog.open) dialog.close();
    const section=document.getElementById(e.target.closest('[data-scroll]').dataset.scroll);
    section.focus({preventScroll:true});
    section.scrollIntoView();
  } else if(e.target===dialog || e.target.closest('.close')){
    dialog.close();
  }
});
const area=$('#area'), job=$('#job');
function estimate(){
  const raw=area.value.trim().replace(',','.');
  const size=Number(raw);
  const valid=/^(?:\d+\.?\d*|\.\d+)$/.test(raw) && size>0;
  area.setAttribute('aria-invalid',!valid);
  $('.rate').textContent=valid?'Ставка от '+money.format(job.value)+' за м²':'Введите площадь больше нуля, например 45,5';
  $('output').textContent=valid?'от '+money.format(Math.ceil(size*job.value)):'';
}
for(const option of job.options){
  const button=document.createElement('button');
  button.className='line';
  button.innerHTML='<span>'+option.text+'</span><small>от '+money.format(option.value)+' за м²</small><svg aria-hidden="true"><use href="#arrow"/></svg>';
  button.onclick=()=>{
    job.value=option.value;
    estimate();
    openPanel('calc');
  };
  $('.rates').append(button);
}
job.onchange=area.oninput=estimate;
estimate();

let photos=[], current=0, projectTitle='';
function showPhoto(dir){
  current=(current+dir+photos.length)%photos.length;
  const image=$('.photo img');
  image.src=photos[current];
  image.alt=projectTitle+', фото '+(current+1);
  $('.gallery-controls .num').textContent=(current+1)+' из '+photos.length;
  if(motion() && dir) gsap.fromTo(image,{xPercent:dir*5,opacity:.4},{xPercent:0,opacity:1,duration:.42,ease:'power2.out',overwrite:true});
}
projects.forEach(project=>project.addEventListener('click',()=>{
  const data=project.dataset;
  photos=data.pics.split(' ');
  current=0;
  projectTitle=$('strong',project).textContent;
  $('.facts p').textContent=data.type;
  const facts=[['Площадь',$('.details span',project).textContent],['Срок',data.time],['Стоимость работ',data.cost]];
  $('.facts dl').innerHTML=facts.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
  showPhoto(0);
  openPanel('gallery',projectTitle);
}));
$('.gallery-controls .next').onclick=()=>showPhoto(1);
$('.gallery-controls .prev').onclick=()=>showPhoto(-1);
swipe($('.photo'),showPhoto);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') describeSpot(null);
  if(dialog.open && !$('#gallery').hidden){
    if(e.key==='ArrowRight') showPhoto(1);
    if(e.key==='ArrowLeft') showPhoto(-1);
  }
});

if(motion()) {
  const intro=gsap.timeline({defaults:{ease:'power3.out',clearProps:'transform,opacity'}});
  intro.from('.interior',{scale:1.07,duration:1.35},0)
    .from('h1 span span',{yPercent:108,stagger:.08,duration:.8},0)
    .from(['.place','.copy p','.copy .primary'],{opacity:0,y:16,stagger:.09,duration:.65},.08)
    .from('.swoosh',{scaleX:0,duration:.6},.46)
    .from('.spot',{scale:.25,opacity:0,stagger:.08,duration:.55,ease:'back.out(1.6)'},.52)
    .from('.compare',{opacity:0,y:12,duration:.6},.5);
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) return;
    observer.disconnect();
    if(motion()) gsap.from('.frame img',{duration:1.18,scale:1.13,stagger:.075,ease:'power3.out',clearProps:'transform'});
  });
  observer.observe(rail);
  reduced.addEventListener('change',()=>{
    if(reduced.matches) intro.progress(1);
  });
}

