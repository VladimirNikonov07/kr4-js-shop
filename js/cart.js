import { products } from './data.js';
import { element, money } from './dom.js';

const storageKey = 'pulse-kr4-cart-v1';
const promoCode = 'SPORT10';

function readCart() {
  const empty = { items: [], promo: '' };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved?.items)) return empty;
    for (const item of saved.items) {
      if (!Number.isInteger(item?.quantity) || item.quantity < 1 || item.quantity > 99) continue;
      if (!products.some(p => p.id === item.id && p.isAvailable)) continue;
      if (!empty.items.some(row => row.id === item.id)) empty.items.push({ id: item.id, quantity: item.quantity });
    }
    if (empty.items.length && saved.promo === promoCode) empty.promo = promoCode;
  } catch { /* Без доступа к хранилищу начинаем с пустой корзины. */ }
  return empty;
}

let cart = readCart();

export function getTotals() {
  const lines = cart.items.map(item => ({
    product: products.find(product => product.id === item.id), quantity: item.quantity
  }));
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const quantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const discount = cart.promo === promoCode ? Math.round(subtotal * 0.1) : 0;
  return { lines, quantity, subtotal, discount, total: subtotal - discount };
}

function saveCart() {
  if (!cart.items.length) cart.promo = '';
  try { localStorage.setItem(storageKey, JSON.stringify(cart)); }
  catch { /* Корзина остаётся доступна на текущей странице. */ }
  renderCart();
}

export function clearCart() {
  cart.items = [];
  saveCart();
}

function changeQuantity(id, action) {
  const product = products.find(item => item.id === id);
  if (!product?.isAvailable) return;
  const line = cart.items.find(item => item.id === id);
  if (action === 'add') {
    if (line && line.quantity >= 99) return 'Максимум 99 единиц одного товара.';
    if (line) line.quantity += 1;
    else cart.items.push({ id, quantity: 1 });
  } else if (line && action === 'less' && line.quantity > 1) {
    line.quantity -= 1;
  } else if (line && (action === 'less' || action === 'remove')) {
    cart.items = cart.items.filter(item => item.id !== id);
  } else return;
  saveCart();
  return product.title + ' · в корзине: ' + (cart.items.find(item => item.id === id)?.quantity || 0);
}

function cartButton(label, action, product) {
  const button = element('button', '', label);
  button.type = 'button';
  button.dataset.action = action;
  button.dataset.id = product.id;
  const names = { less: 'Уменьшить количество', add: 'Увеличить количество', remove: 'Удалить' };
  button.setAttribute('aria-label', names[action] + ' · ' + product.title);
  return button;
}

function createCartRow({ product, quantity }) {
  const row = element('article', 'cart-row');
  const photo = element('img');
  photo.src = product.image;
  photo.alt = product.alt;
  const info = element('div', 'cart-row__info');
  info.append(element('h3', '', product.title), element('p', '', money(product.price) + ' за шт.'));
  const controls = element('div', 'cart-row__controls');
  controls.append(cartButton('−', 'less', product), element('span', '', quantity),
    cartButton('+', 'add', product), cartButton('Удалить', 'remove', product));
  row.append(photo, info, controls, element('strong', '', money(product.price * quantity)));
  return row;
}

function renderCart() {
  const totals = getTotals();
  document.querySelectorAll('[data-cart-count]').forEach(node => { node.textContent = totals.quantity; });
  document.dispatchEvent(new Event('cartchange'));
  const list = document.querySelector('#cart-lines');
  if (!list) return;
  list.replaceChildren(...totals.lines.map(createCartRow));
  document.querySelector('#empty-cart').hidden = totals.quantity > 0;
  document.querySelector('#filled-cart').hidden = totals.quantity === 0;
  document.querySelector('#subtotal').textContent = 'Товары (' + totals.quantity + ' шт.) · ' + money(totals.subtotal);
  document.querySelector('#discount').textContent = 'Скидка · ' + money(totals.discount);
  document.querySelector('#total').textContent = 'Итого · ' + money(totals.total);
  document.querySelector('#promo').value = cart.promo;
}

export function initCart() {
  renderCart();
  let messageTimer;
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-add], button[data-action]');
    if (!button || button.disabled) return;
    const id = Number(button.dataset.add || button.dataset.id);
    const message = changeQuantity(id, button.dataset.action || 'add');
    const status = document.querySelector('[data-shop-status]');
    if (status && message) {
      status.textContent = message;
      clearTimeout(messageTimer);
      messageTimer = setTimeout(() => { status.textContent = ''; }, 3500);
    }
    if (button.dataset.action) {
      const focusTarget = document.querySelector('[data-id="' + id + '"][data-action="' + button.dataset.action + '"]')
        || document.querySelector('#cart-lines button') || document.querySelector('#empty-cart a');
      focusTarget?.focus();
    }
  });
  document.querySelector('#promo-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const code = document.querySelector('#promo').value.trim().toUpperCase();
    const status = document.querySelector('#promo-status');
    if (code && code !== promoCode) {
      status.textContent = 'Промокод не найден. Действующая скидка: ' + money(getTotals().discount);
      return;
    }
    cart.promo = code;
    saveCart();
    status.textContent = code ? 'Скидка 10% применена.' : 'Промокод снят.';
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      cart = readCart();
      renderCart();
    }
  });
}
