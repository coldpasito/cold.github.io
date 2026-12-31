const $ = s => document.querySelector(s)
const hero = $('.hero')
const panel = $('#panel')
const toggle = $('.switch')
const menu = $('.menu')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  $('header').classList.toggle('open', open)
  for(const node of document.querySelectorAll('.copy,.points,.foot,#works')) node.inert = open
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') === 'false')
document.querySelectorAll('[data-scroll]').forEach(button => {
  button.onclick = () => {
    setMenu(false)
    const section = document.getElementById(button.dataset.scroll)
    section.focus({preventScroll:true})
    section.scrollIntoView({block:'start'})
  }
})
matchMedia('(max-width:880px)').onchange = () => setMenu(false)

const titles = {
  measure:'Запись на замер',contact:'Контакты',ceilings:'Потолки',
  line:'Световые линии',track:'Трековые светильники',lighting:'Освещение'
}
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-panel]')
  if (!trigger) return
  event.preventDefault()
  if ($('header').classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
  const key = trigger.dataset.panel
  $('#panel-title').textContent = titles[key]
  const details = $('.details')
  details.replaceChildren($('#'+key).content.cloneNode(true))
  details.querySelectorAll('button').forEach(el => {
    el.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#arrow"/></svg>')
  })
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  panel.querySelector('.close').focus({preventScroll:true})
})
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('.close').onclick = () => d.close()
  d.addEventListener('click', e => {
    const rect = d.getBoundingClientRect()
    if (e.target === d && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) d.close()
  })
})
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && $('header').classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})

toggle.onclick = () => {
  const off = hero.classList.toggle('dark')
  toggle.setAttribute('aria-checked', String(!off))
  toggle.querySelector('span').textContent = off ? 'Включить свет' : 'Выключить свет'
}

// Map light fixtures from the original photo into the cover crop.
function positionLights(){
  const {clientWidth:w,clientHeight:h} = hero
  const scale = Math.max(w/1672,h/941)
  const offset = (w-1672*scale) * (w<=880 ? .68 : .5)
  function place(selector,x,y){
    const button = $(selector)
    const left = offset + x*scale
    const top = (h-941*scale)/2 + y*scale
    const overText = top > $('h1').offsetTop - 34 && left < w*.66
    button.hidden = left < 40 || left > w-40 || top < $('header').offsetHeight+32 || overText
    button.style.left = left+'px'
    button.style.top = top+'px'
  }
  place('.line',1217,262)
  place('.track',580,171)
}
new ResizeObserver(positionLights).observe(hero)
document.fonts.ready.then(positionLights)

const viewer = $('.viewer')
const works = [...document.querySelectorAll('.work')]
let start = 0, selected = 0
const cycle = n => (n + works.length) % works.length

function spread(delta=0){
  const count = 2
  start = cycle(start + delta*count)
  start -= start % count
  works.forEach((work, i) => {
    work.hidden = i < start || i >= start+count
    if(!work.hidden && delta && !reduced.matches)
      work.animate([{opacity:0,transform:'translateX('+delta*28+'px)'},{opacity:1,transform:'none'}],
        {duration:480,easing:'cubic-bezier(.22,1,.36,1)'})
  })
}
spread()

function view(index){
  selected = cycle(index)
  const source = works[selected]
  const image = viewer.querySelector('img')
  image.alt = source.querySelector('img').alt
  image.src = source.querySelector('img').src
  $('#caption').textContent = source.textContent.trim()
  if(!viewer.open) viewer.showModal()
  if(!reduced.matches) image.animate([{opacity:.4},{opacity:1}],{duration:280})
}
works.forEach((work,i) => work.onclick = () => view(i))
viewer.onclose = () => {
  start = selected
  spread()
  works[selected].focus()
}
function move(direction){
  if(viewer.open) view(selected + direction)
  else spread(direction)
}
document.querySelectorAll('.controls').forEach(ctrl => {
  ctrl.querySelector('.prev').onclick = () => move(-1)
  ctrl.querySelector('.next').onclick = () => move(1)
})
document.addEventListener('keydown', e => {
  if(!viewer.open && !e.target.closest('.works')) return
  if(e.key==='ArrowRight') move(1)
  if(e.key==='ArrowLeft') move(-1)
})
for (const area of [viewer,$('.collection')]) {
  let touch
  area.addEventListener('touchstart', e => { touch = e.touches.length===1 ? e.touches[0] : null },{passive:true})
  area.addEventListener('touchend', e => {
    if(!touch) return
    const dx = touch.clientX - e.changedTouches[0].clientX
    const dy = touch.clientY - e.changedTouches[0].clientY
    if(Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) move(Math.sign(dx))
    touch = null
  },{passive:true})
}

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    if (scrollY < 40 && !location.hash) {
      gsap.from('h1>span>span',{yPercent:111, duration:.85,stagger:.08,ease:'power4.out'})
      gsap.fromTo('.copy p,.primary',{opacity:0,y:14},{opacity:1,y:0,duration:.55,stagger:.08,delay:.18,clearProps:'transform,opacity',ease:'power3.out'})
    }
    const scene = gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      trigger:hero,start:'top top',end:'bottom top',scrub:true
    }})
    scene.to('.room,.points',{yPercent:27,scale:1.09},0)
      .to('.copy',{yPercent:-6,duration:.4},0)
      .to('.room',{opacity:.45,duration:.35},.15)
    gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      trigger:'.works',start:'top bottom',end:'clamp(top 12%)',scrub:true
    }})
      .from('.gallery-head',{y:46,opacity:.2,duration:.45},0)
      .from('.collection',{y:75,duration:.8},0)
      .from('.work:nth-child(odd) .frame',{clipPath:'inset(0 0 42% 0)',duration:.6},.12)
      .from('.work:nth-child(even) .frame',{clipPath:'inset(28% 0 0 0)',duration:.61},.18)
      .from('.frame img',{scale:1.13,duration:.8},0)
  })
}
