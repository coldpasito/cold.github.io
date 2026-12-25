const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const scene = $('.scene'), panel = $('#panel'), content = $('#body');
const cards = $$('.card');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = (el, frames, duration = 380) => {
  if (!reduced.matches) el.animate(frames, {duration, easing:'cubic-bezier(.16,.76,.32,1)'});
};
function renderIcons(){
  $$('[data-icon]').forEach(node => {
    const glyph = icons[node.dataset.icon];
    if (!glyph) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true})
      .forEach(([key,value])=>svg.setAttribute(key,value));
    for (const [type,attrs] of glyph){
      const shape = document.createElementNS(ns,type);
      Object.entries(attrs).forEach(([key,value])=>shape.setAttribute(key,value));
      svg.append(shape);
    }
    node.replaceWith(svg);
  });
}
renderIcons();
function expand(button, open){
  button.setAttribute('aria-expanded',open);
  const target=document.getElementById(button.getAttribute('aria-controls'));
  if(button.id==='menu') target.classList.toggle('open',open);
  else target.hidden=!open;
}
function collapse(except){
  $$('[aria-expanded=true]').forEach(button=>{
    if(button!==except && !(button.id==='menu' && except?.id==='catalog')) expand(button,false);
  });
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button,a');
  const toggle=button?.hasAttribute('aria-expanded');
  collapse(toggle ? button : null);
  if(toggle) expand(button,button.getAttribute('aria-expanded')!=='true');
  if(button?.dataset.open) openPanel(button.dataset.open);
  if(button?.hasAttribute('data-item')) gallery(Number(button.dataset.item));
});
$$('[data-season]').forEach(button=>button.onclick=()=>{
  if(button.getAttribute('aria-pressed')==='true')return;
  scene.classList.toggle('frost',button.dataset.season==='winter');
  $$('[data-season]').forEach(el=>el.setAttribute('aria-pressed',el===button));
  motion($('.views'),[{transform:'scale(1)'},{transform:'scale(1.025)'},{transform:'scale(1)'}],1200);
});
$$('[data-filter]').forEach(button=>button.onclick=()=>{
  const selected=button.dataset.filter;
  $$('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el===button));
  $('.grid').classList.toggle('single',selected!=='all');
  cards.forEach(card=>{
    card.hidden = selected!=='all' && card.dataset.item!==selected;
    if(!card.hidden) motion(card,[{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],500);
  });
});
const reveal=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if(isIntersecting && !target.hidden){
      motion(target,[{opacity:.1,transform:'translateY(25px)'},{opacity:1,transform:'none'}],550+cards.indexOf(target)*120);
      reveal.unobserve(target);
    }
  });
});
cards.forEach(card=>reveal.observe(card));
$('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};
function show(markup, wide=false){
  panel.classList.toggle('gallery',wide);
  content.innerHTML=markup;
  renderIcons();
  if(!panel.open)panel.showModal();
  else {
    motion(content,[{opacity:.4},{opacity:1}]);
    $('.close').focus({preventScroll:true});
  }
  panel.scrollTop=0;
}
const heading=(icon,title)=>`<div class="iconBox"><i data-icon="${icon}"></i></div><h2 id="panelTitle">${title}</h2>`;
const callButton='<button class="primary" data-open="callback"><i data-icon="PhoneCall"></i>Заказать звонок</button>';
function openPanel(type){
  if(type==='estimate')return estimate(0);
  if(type==='contacts')return show(heading('MapPin','Контакты')+`
    <div class="info"><i data-icon="Phone"></i><a href="tel:+74822479847">8 (4822) 47-98-47</a></div>
    <div class="info"><i data-icon="Mail"></i><a href="mailto:odv69@bk.ru">odv69@bk.ru</a></div>
    <div class="info"><i data-icon="MapPin"></i>Тверь, ул. Дмитрия Донского, д. 35а, офис 203</div>
    <div class="info"><i data-icon="Clock"></i>Пн–пт с 10:00 до 18:00</div>`+callButton);
  if(type==='about')return show(heading('Factory','Пересвет Окна')+`
    <p>Мы производим и устанавливаем пластиковые окна в Твери и по всей области. Остекляем загородные дома, балконы и лоджии, берём на себя внутреннюю отделку балконов.</p>
    <p>На замере подберём профиль, обсудим, как будут открываться створки, и рассчитаем стоимость монтажа. В радиусе 50 км от Твери выезд бесплатный.</p>
    <button class="primary" data-open="measure"><i data-icon="Ruler"></i>Вызвать замерщика</button>`);
  requestForm(type);
}
let current=0;
const descriptions=[
  'Широкая центральная часть окна оставляет вид на город открытым. По бокам можно установить поворотно-откидные створки для проветривания.',
  'Большие окна в пол открывают вид на сад. Графитовые рамы подчёркивают линии фасада, а застеклённая дверь соединяет гостиную с террасой.',
  'Высокие окна вдоль двух стен пропускают свет и на лоджию, и в соседнюю комнату. Светлая отделка и узкие рамы сохраняют ощущение простора.'
];
function gallery(index){
  current=(index+cards.length)%cards.length;
  const card=cards[current];
  show(`<div class="big">${card.querySelector('img').outerHTML}</div>
    <div class="desc">
      <div class="galleryNav">
        <button class="round" id="prev" aria-label="Предыдущий проект"><i data-icon="ChevronLeft"></i></button>
        <button class="round" id="next" aria-label="Следующий проект"><i data-icon="ChevronRight"></i></button>
      </div>
      <small>Визуализация · ${current+1} из ${cards.length}</small>
      <h2 id="panelTitle" aria-live="polite">${card.querySelector('strong').textContent}</h2>
      <p>${descriptions[current]}</p>
      <button class="primary" id="quote"><i data-icon="Calculator"></i>Рассчитать стоимость</button>
    </div>`,true);
  $('#prev').onclick=()=>{gallery(current-1);$('#prev').focus({preventScroll:true})};
  $('#next').onclick=()=>{gallery(current+1);$('#next').focus({preventScroll:true})};
  $('#quote').onclick=()=>estimate(current);
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !panel.open){
    const active=$('.point [aria-expanded=true], #catalog[aria-expanded=true]') || $('#menu[aria-expanded=true]');
    if(active) {active.focus();expand(active,false)}
  }
  if(panel.open && panel.classList.contains('gallery')){
    if(e.key==='ArrowRight')gallery(current+1);
    if(e.key==='ArrowLeft')gallery(current-1);
  }
});
let start;
panel.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
panel.addEventListener('touchend',e=>{
  if(!start || !panel.classList.contains('gallery'))return;
  const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5)gallery(current-Math.sign(dx));
  start=null;
},{passive:true});
const options=[
  ['Окно в квартиру',140,140,7400],
  ['Окно в дом',220,210,8500],
  ['Остекление балкона',300,150,6800]
];
function estimate(index){
  const range=(name,label,min,max)=>`<label class="range"><span>${label}<output id="${name}Value" for="${name}"></output></span>
    <input type="range" min="${min}" max="${max}" step="5" id="${name}"></label>`;
  show(heading('Calculator','Расчёт стоимости')+`<form id="calc">
    <label>Тип остекления<span class="select"><select id="type">${options.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select><i data-icon="ChevronDown"></i></span></label>
    ${range('width','Ширина',60,500)}${range('height','Высота',60,280)}
    <div class="result">С монтажом<strong id="total" aria-live="polite"></strong></div>
    <small>Демонстрационный расчёт по условным тарифам. Точную цену уточните после замера.</small>
    <button type="submit" class="primary"><i data-icon="Ruler"></i>Вызвать замерщика</button></form>`);
  const type=$('#type'),w=$('#width'),h=$('#height');
  function update(){
    $('#widthValue').textContent=w.value+' см';
    $('#heightValue').textContent=h.value+' см';
    const cost=Math.round(w.value*h.value*options[type.value][3]/1000000)*100;
    $('#total').textContent='≈ '+cost.toLocaleString('ru-RU')+' ₽';
  }
  function preset(){
    w.value=options[type.value][1];h.value=options[type.value][2];update();
  }
  type.value=index;
  preset();
  type.onchange=preset;
  $('#calc').oninput=update;
  $('#calc').onsubmit=e=>{
    e.preventDefault();
    requestForm('measure',options[type.value][0]+', '+w.value+' × '+h.value+' см');
  };
}
function requestForm(type, details=''){
  const measuring=type==='measure';
  const subject=measuring?'Запись на замер':'Заказ звонка';
  show(heading(measuring?'Ruler':'PhoneCall',measuring?'Вызвать замерщика':'Заказать звонок')+
    (measuring?'<p>Бесплатный выезд в радиусе 50 км от Твери. Время согласуем по телефону.</p>':'<p>Консультируем по будням с 10:00 до 18:00.</p>')+
    (details?`<p>${details}</p>`:'')+`
    <form id="request">
      <label>Имя<input name="person" placeholder="Как к вам обращаться?" required maxlength="45" autocomplete="given-name"></label>
      <label>Телефон<input name="phone" type="tel" placeholder="+7 (___) ___-__-__" required maxlength="22" autocomplete="tel"></label>
      <small>Мы подготовим текст заявки. Вы сможете проверить его и отправить из своей почты.</small>
      <button class="primary" type="submit"><i data-icon="Mail"></i>Подготовить письмо</button>
    </form>`);
  const form=$('#request'), {person,phone}=form.elements;
  form.oninput=()=>{phone.setCustomValidity('');person.setCustomValidity('')};
  form.onsubmit=e=>{
    e.preventDefault();
    if(!person.value.trim())person.setCustomValidity('Введите имя');
    if(!/^(?:7|8)?[0-9]{10}$/.test(phone.value.replace(/[ +()-]/g,'')))phone.setCustomValidity('Проверьте номер телефона с кодом города или оператора');
    if(!form.reportValidity())return;
    const message=['Здравствуйте! '+(measuring?'Хочу записаться на замер.':'Перезвоните мне, пожалуйста.'),details,person.value.trim(),phone.value].filter(Boolean).join('\n');
    show(heading('Mail','Проверьте заявку')+`
      <p class="summary"></p><p>Для отправки письма на odv69@bk.ru откройте почтовое приложение. Заявка ещё не отправлена.</p>
      <a class="primary" id="send"><i data-icon="Send"></i>Открыть почту</a>
      <button class="link" id="copy"><i data-icon="Copy"></i>Скопировать текст</button>
      <button class="link" id="edit">Изменить данные</button>`);
    $('.summary').textContent=message;
    $('#send').href='mailto:odv69@bk.ru?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
    $('#copy').onclick=async e=>{
      const btn=e.currentTarget;
      try{await navigator.clipboard.writeText(message);btn.textContent='Скопировано'}
      catch{window.getSelection().selectAllChildren($('.summary'));btn.textContent='Текст выделен для копирования'}
    };
    $('#edit').onclick=()=>{
      requestForm(type,details);
      $('#request').elements.person.value=person.value;
      $('#request').elements.phone.value=phone.value;
    };
  };
}
