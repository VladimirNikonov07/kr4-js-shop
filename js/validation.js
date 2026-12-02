import { products } from './data.js';
import { clearCart, getTotals } from './cart.js';
import { element, money } from './dom.js';

function getError(field) {
  const value = field.value.trim();
  if (field.type === 'checkbox') return field.checked ? '' : 'Подтвердите согласие.';
  if (!value) return 'Заполните поле.';
  if (field.type === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    return 'Введите e-mail в формате name@example.com.';
  }
  if (field.type === 'tel' && (!/^\+?[\d\s()\-]+$/.test(value) || !/^\d{10,15}$/.test(value.replace(/\D/g, '')))) {
    return 'Введите телефон из 10–15 цифр. Допустимы пробелы, скобки, дефисы и плюс в начале.';
  }
  return '';
}

function validateField(field) {
  const message = getError(field);
  const error = document.getElementById(field.id + '-error');
  error.textContent = message;
  error.hidden = !message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}

export function initForms() {
  document.querySelector('#feedback-form')?.addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('#feedback-result').textContent = 'Сообщение подготовлено. Это учебная форма.';
    event.currentTarget.reset();
  });

  const form = document.querySelector('#order-form');
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const fromCart = params.get('from') === 'cart';
  const select = form.elements.product;
  const topic = form.elements.topic;
  for (const product of products) select.add(new Option(product.title, product.title));
  if (products.some(p => p.title === params.get('product'))) select.value = params.get('product');
  if (Array.from(topic.options).some(o => o.value === params.get('topic'))) topic.value = params.get('topic');

  const result = document.querySelector('#form-result');
  const submit = form.querySelector('[type="submit"]');
  const summary = document.querySelector('#order-cart');
  function showOrderSummary() {
    const totals = getTotals();
    summary.replaceChildren(element('h2', '', 'Состав заказа'));
    for (const { product, quantity } of totals.lines) {
      summary.append(element('p', '', product.title + ' × ' + quantity + ' · ' + money(product.price * quantity)));
    }
    if (totals.discount) summary.append(element('p', '', 'Скидка · ' + money(totals.discount)));
    summary.append(element('strong', '', 'Итого · ' + money(totals.total)));
    submit.disabled = !totals.quantity;
    if (!totals.quantity) {
      const link = element('a', 'text-link', 'Выбрать товары в каталоге');
      link.href = 'catalog.html';
      summary.append(element('p', '', 'Корзина пуста.'), link);
    }
  }
  if (fromCart) {
    select.disabled = true;
    select.closest('.form-field').hidden = true;
    topic.add(new Option('Заказ из корзины', 'cart', true, true));
    topic.closest('.form-field').hidden = true;
    summary.hidden = false;
    showOrderSummary();
    document.addEventListener('cartchange', showOrderSummary);
  }
  const fields = Array.from(form.querySelectorAll('[required]')).filter(field => !field.disabled);
  for (const field of fields) {
    const error = element('p', 'field-error');
    error.id = field.id + '-error';
    error.hidden = true;
    (field.closest('.checkbox-label') || field).after(error);
    field.setAttribute('aria-describedby', error.id);
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      result.hidden = true;
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (submit.disabled) return;
    const invalid = fields.filter(field => !validateField(field));
    result.hidden = false;
    if (invalid.length) {
      result.textContent = 'Проверьте отмеченные поля: ' + invalid.length + '.';
      invalid[0].focus();
      return;
    }

    const name = form.elements.name.value.trim();
    const totals = getTotals();
    const detail = fromCart ? ' Товаров: ' + totals.quantity + ', к оплате ' + money(totals.total) + '.' : '';
    submit.disabled = true;
    form.inert = true;
    result.textContent = 'Подготавливаем заявку…';
    window.setTimeout(() => {
      form.inert = false;
      form.reset();
      fields.forEach(field => field.removeAttribute('aria-invalid'));
      if (fromCart) clearCart();
      else submit.disabled = false;
      result.textContent = name + ', заявка подготовлена.' + detail + ' Учебная отправка завершена.';
      result.focus();
    }, 400);
  });
}
