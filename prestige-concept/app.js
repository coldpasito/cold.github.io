const find = selector => document.querySelector(selector);
const light = find('.light');
light.onclick = () => {
  const night = find('.hero').classList.toggle('evening');
  light.setAttribute('aria-checked', String(night));
};
const rail = find('.rail');
const items = Array.from(rail.children);
const all = find('.all');
const prev = find('.prev');
const next = find('.next');
function arrows() {
  prev.disabled = rail.scrollLeft < 2;
  next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
}
function step(n) {
  rail.scrollBy({left: n * (items[1].offsetLeft - items[0].offsetLeft)});
}
prev.onclick = () => step(-1);
next.onclick = () => step(1);
rail.addEventListener('scroll', arrows, {passive:true});
new ResizeObserver(arrows).observe(rail);
all.onclick = () => {
  const full = rail.classList.toggle('expanded');
  all.setAttribute('aria-expanded', String(full));
  all.textContent = full ? 'Свернуть' : 'Показать все';
  prev.hidden = next.hidden = full;
  arrows();
};
arrows();

const modal = find('dialog');
const content = find('#body');
const headings = {
  company:'О компании', faq:'Частые вопросы', contacts:'Контакты', visit:'Бесплатный замер',
  panorama:'Панорамное окно', estimate:'Расчёт стоимости', navigation:'Меню', products:'Продукция и цены'
};
function show(id, item) {
  find('#title').textContent = headings[id];
  content.replaceChildren(find('#' + id).content.cloneNode(true));
  if (id === 'products') {
    const choices = find('#choices');
    items.forEach((item, index) => {
      const button = document.createElement('button');
      button.dataset.item = index;
      button.append(item.querySelector('.item-name').cloneNode(true), item.querySelector('.price').cloneNode(true));
      choices.append(button);
    });
  }
  if (id === 'estimate') calculate(item);
  if (id === 'panorama') {
    find('.detail').src = find('.hero').classList.contains('evening') ? find('.dusk').src : find('.daylight').src;
  }
  if (!modal.open) modal.showModal();
  find('.close').focus({preventScroll:true});
  modal.scrollTop = 0;
}
find('.close').onclick = () => modal.close();
document.addEventListener('click', event => {
  if (event.target === modal) modal.close();
  const element = event.target.closest('button');
  if (!element) return;
  if (element.dataset.open) show(element.dataset.open);
  if (element.hasAttribute('data-item')) {
    show('estimate', +element.dataset.item);
  }
});

function calculate(index) {
  const model = find('#model');
  const more = find('.more');
  const less = find('.less');
  items.forEach(item => model.add(new Option(item.querySelector('.item-name').textContent)));
  model.selectedIndex = index;
  let quantity = 1;
  function refresh() {
    const current = items[model.selectedIndex];
    const total = quantity * Number(current.dataset.price);
    find('.sample .render').className = 'render r' + model.selectedIndex;
    find('#count').value = quantity;
    find('#total').value = 'от ' + total.toLocaleString('ru-RU') + ' ₽';
    less.disabled = quantity === 1;
    more.disabled = quantity === 99;
  }
  less.onclick = () => { quantity--; refresh(); };
  more.onclick = () => { quantity++; refresh(); };
  model.onchange = refresh;
  refresh();
}

