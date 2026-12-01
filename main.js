import { products, colors, money } from './data.js';
import * as cart from './cart.js';

const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const selected = Object.fromEntries(products.map(p => [p.id, 'amber']));
const hex = id => colors.find(c => c.id === id).hex;

function setAccent(colorId) {
  root.style.setProperty('--accent', hex(colorId));
  const lamp = $('#heroLamp');
  lamp.style.setProperty('--c', hex(colorId));
  lamp.classList.remove('pulse'); void lamp.offsetWidth; lamp.classList.add('pulse');
  document.querySelectorAll('#heroSwatches .dot').forEach(d => d.classList.toggle('active', d.dataset.color === colorId));
}

const dotsHTML = (active, attr) => colors.map(c =>
  `<button class="dot ${c.id === active ? 'active' : ''}" style="--c:${c.hex}" ${attr}="${c.id}" aria-label="${c.name}" title="${c.name}"></button>`
).join('');

const title = $('#heroTitle');
const raw = title.getAttribute('aria-label');
title.innerHTML = raw.split(' ').map((w, i) => {
  const inner = w === 'чувствует' ? `<em>${w}</em>` : w;
  return `<span class="w"><span style="animation-delay:${i * 90 + 150}ms">${inner}</span></span>`;
}).join(' ');

$('#heroSwatches').innerHTML = dotsHTML('amber', 'data-color');
$('#heroSwatches').onclick = e => {
  const d = e.target.closest('[data-color]'); if (d) setAccent(d.dataset.color);
};

$('#grid').innerHTML = products.map(p => `
  <article class="card reveal" data-id="${p.id}" style="--c:${hex('amber')}">
    <div class="card-visual"><div class="lamp lamp-${p.shape}" style="--c:${hex('amber')}"><span class="shade"></span><span class="stand"></span></div></div>
    <h3>${p.name}</h3>
    <p>${p.desc}</p>
    <div class="dots">${dotsHTML('amber', 'data-pick')}</div>
    <div class="card-foot"><span class="price">${money(p.price)}</span><button class="add" data-add="${p.id}">В корзину</button></div>
  </article>`).join('');

$('#grid').addEventListener('click', e => {
  const card = e.target.closest('.card'); if (!card) return;
  const id = card.dataset.id;
  const pick = e.target.closest('[data-pick]');
  if (pick) {
    selected[id] = pick.dataset.pick;
    card.style.setProperty('--c', hex(pick.dataset.pick));
    card.querySelector('.lamp').style.setProperty('--c', hex(pick.dataset.pick));
    card.querySelectorAll('.dot').forEach(d => d.classList.toggle('active', d === pick));
    setAccent(pick.dataset.pick);
  }
  const add = e.target.closest('[data-add]');
  if (add) {
    cart.add(id, selected[id]);
    fly(add, hex(selected[id]));
    toast(`${products.find(p => p.id === id).name} добавлена в корзину`);
  }
});

if (!reduced && matchMedia('(hover:hover)').matches) {
  $('#grid').addEventListener('mousemove', e => {
    const card = e.target.closest('.card'); if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
  });
  $('#grid').addEventListener('mouseout', e => {
    const card = e.target.closest('.card'); if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
  });
}

const drawer = $('#drawer'), overlay = $('#overlay');
const openCart = o => { drawer.classList.toggle('open', o); overlay.classList.toggle('open', o); document.body.style.overflow = o ? 'hidden' : ''; };
$('#cartBtn').onclick = () => openCart(true);
$('#closeCart').onclick = () => openCart(false);
overlay.onclick = () => openCart(false);

let prevCount = cart.count();
cart.subscribe(() => {
  const list = cart.detailed();
  const n = cart.count();
  const badge = $('#cartCount');
  badge.textContent = n;
  if (n !== prevCount) { badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop'); }
  prevCount = n;
  $('#cartTotal').textContent = money(cart.total());
  $('#checkout').disabled = !n;
  $('#cartList').innerHTML = list.length ? list.map(i => `
    <div class="item" style="--c:${i.color.hex}">
      <div class="mini"></div>
      <div><h4>${i.product.name}</h4><small>${i.color.name} · ${money(i.product.price)}</small></div>
      <div class="qty"><button data-dec="${i.index}">−</button><b>${i.qty}</b><button data-inc="${i.index}">+</button></div>
    </div>`).join('') : '<div class="empty">Корзина пуста.<br>Выбери лампу по настроению ✦</div>';
});

$('#cartList').addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (inc) cart.change(+inc.dataset.inc, 1);
  if (dec) cart.change(+dec.dataset.dec, -1);
});

$('#checkout').onclick = () => {
  const sum = money(cart.total());
  cart.clear(); openCart(false);
  toast(`Заказ на ${sum} оформлен (демо) ✓`);
};

$('#subscribe').onsubmit = e => {
  e.preventDefault(); e.target.reset(); toast('Спасибо! Вы подписаны ✦');
};

let toastTimer;
function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

function fly(from, color) {
  if (reduced) return;
  const a = from.getBoundingClientRect(), b = $('#cartBtn').getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'fly'; el.style.cssText = `--c:${color};left:${a.left + a.width / 2}px;top:${a.top}px`;
  document.body.append(el);
  el.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${b.left + 20 - a.left - a.width / 2}px,${b.top - a.top}px) scale(.3)`, opacity: .3 }
  ], { duration: 750, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => el.remove();
}

const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 80}ms`; io.observe(el); });

const counters = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const el = en.target, end = +el.dataset.count, t0 = performance.now();
  const step = t => {
    const p = Math.min((t - t0) / 1400, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  reduced ? el.textContent = end : requestAnimationFrame(step);
  counters.unobserve(el);
}), { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(el => counters.observe(el));

addEventListener('scroll', () => {
  const h = document.documentElement;
  $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
}, { passive: true });

addEventListener('mousemove', e => {
  if (reduced) return;
  const g = $('#cursorGlow');
  g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px';
}, { passive: true });

setAccent('amber');
