(() => {
'use strict';
const KEY = 'ry6';
const MAX_QTY = 99;
const money = n => '₹' + Number(n).toLocaleString('en-IN');
const $ = s => document.querySelector(s);

// Clean any text that came from storage or form data before it is used.
function cleanName(v) {
  return String(v ?? '')
    .replace(/Robo Plex/g, 'Robo Flex')
    .replace(/[\u0000-\u001f<>&"'`]/g, '')
    .trim()
    .slice(0, 120);
}

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(x => x && typeof x === 'object')
      .map(x => ({
        id: cleanName(x.id ?? x.name),
        name: cleanName(x.name),
        qty: Math.min(MAX_QTY, Math.max(1, Math.floor(Number(x.qty)) || 1)),
        price: Number.isFinite(+x.price) && +x.price >= 0 ? +x.price : 0
      }))
      .filter(x => x.name);
  } catch {
    return [];
  }
}

let cart = loadCart();
const cartDialog = $('#cartDialog');

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
  $('#count').textContent = cart.reduce((a, x) => a + x.qty, 0);
}

function button(label, ariaLabel, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.setAttribute('aria-label', ariaLabel);
  b.addEventListener('click', onClick);
  return b;
}

// Built with DOM methods and textContent only; no HTML strings are parsed.
function renderCart() {
  const box = $('#cartItems');
  box.replaceChildren();
  if (!cart.length) {
    const p = document.createElement('p');
    p.textContent = 'Your bag is empty.';
    box.append(p);
  } else {
    cart.forEach((x, i) => {
      const line = document.createElement('div');
      line.className = 'cartline';
      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = x.name;
      info.append(
        strong,
        document.createElement('br'),
        document.createTextNode(`${x.price ? money(x.price) : 'Price pending'} × ${x.qty}`)
      );
      const controls = document.createElement('div');
      controls.append(
        button('−', 'Decrease quantity', () => change(i, -1)),
        document.createTextNode(' '),
        button('+', 'Increase quantity', () => change(i, 1))
      );
      line.append(info, controls);
      box.append(line);
    });
    const total = document.createElement('h3');
    total.textContent = 'Priced items only: ' + money(cart.reduce((a, x) => a + x.price * x.qty, 0));
    box.append(total);
  }
  $('#checkout').disabled = !cart.length;
}

function showCart() {
  renderCart();
  if (!cartDialog.open) cartDialog.showModal();
}

function change(i, d) {
  if (!cart[i]) return;
  cart[i].qty += d;
  if (cart[i].qty <= 0) cart.splice(i, 1);
  else cart[i].qty = Math.min(MAX_QTY, cart[i].qty);
  save();
  renderCart();
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$('#cartButton').addEventListener('click', showCart);
$('#checkout').addEventListener('click', () => download(
  'roboyantra-selection.txt',
  'ROBOYANTRA — DEMO SELECTION\n' +
  cart.map(x => `${x.name} x ${x.qty} — ${x.price ? money(x.price * x.qty) : 'Price pending'}`).join('\n') +
  '\nNot an order or invoice.'
));

// Replaces former inline onclick attributes (keeps the page CSP free of 'unsafe-inline' scripts).
document.querySelectorAll('[data-close-cart]').forEach(b => b.addEventListener('click', () => cartDialog.close()));
document.querySelectorAll('[data-go-options]').forEach(b => b.addEventListener('click', () => { location.hash = 'options'; }));

$('#menu').addEventListener('click', () => $('#nav').classList.toggle('open'));
document.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));

const enquiry = $('#enquiry');
if (enquiry) enquiry.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  download('roboyantra-enquiry.txt', 'Institution: ' + f.get('institution') + '\nRequirements: ' + f.get('requirements'));
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('show');
      observer.unobserve(e.target);
    }
  }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(e => observer.observe(e));
} else {
  document.querySelectorAll('.reveal').forEach(e => e.classList.add('show'));
}

const form = document.getElementById('options');
if (form) {
  const select = form.querySelector('select');
  const output = form.querySelector('output');
  const update = () => {
    const v = +select.value;
    output.textContent = v ? money(v) + ' · indicative' : 'Price pending';
  };
  form.addEventListener('change', update);
  update();
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = cleanName(
      form.dataset.name + ' / ' + select.selectedOptions[0].textContent + ' / ' + form.querySelector('input:checked').value
    );
    const price = +select.value;
    const item = cart.find(x => x.name === name);
    if (item) item.qty = Math.min(MAX_QTY, item.qty + 1);
    else cart.push({ id: name, name, qty: 1, price });
    save();
    showCart();
  });
}

save();
})();
