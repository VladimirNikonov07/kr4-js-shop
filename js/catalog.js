import { categories, products } from './data.js';
import { element, money } from './dom.js';

export function selectProducts(query, category, sortOrder) {
  const search = query.trim().toLocaleLowerCase('ru');
  const result = products.filter(product => {
    const matchesName = product.title.toLocaleLowerCase('ru').includes(search);
    const matchesCategory = category === '' || product.category === category;
    return matchesName && matchesCategory;
  });

  if (sortOrder === 'price-asc') result.sort((a, b) => a.price - b.price);
  if (sortOrder === 'price-desc') result.sort((a, b) => b.price - a.price);
  if (sortOrder === 'title') result.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  return result;
}

function createProductCard(product) {
  const card = element('article', 'product-card');
  const href = product.id === 1 ? 'product.html' : 'order.html?product=' + encodeURIComponent(product.title);
  const media = element('a', 'product-card__media');
  media.href = href;
  const photo = element('img', 'product-card__image');
  photo.src = product.image;
  photo.alt = product.alt;
  photo.loading = 'lazy';
  media.append(photo);
  if (!product.isAvailable) media.append(element('span', 'product-card__badge', 'Нет в наличии'));

  const content = element('div', 'product-card__content');
  const title = element('h3', 'product-card__title');
  const link = element('a', '', product.title);
  link.href = href;
  title.append(link);
  const bottom = element('div', 'product-card__bottom');
  const details = element('a', 'product-card__link', product.id === 1 ? 'Подробнее' : 'Уточнить');
  details.href = href;
  bottom.append(element('span', 'product-card__price', money(product.price)), details);
  const button = element('button', 'button button--small', product.isAvailable ? 'В корзину' : 'Нет в наличии');
  button.type = 'button';
  button.dataset.add = product.id;
  button.disabled = !product.isAvailable;
  button.setAttribute('aria-label', button.textContent + ' · ' + product.title);
  content.append(element('p', 'product-card__category', categories[product.category]), title,
    element('p', 'product-card__description', product.description), bottom, button);
  card.append(media, content);
  return card;
}

function renderProducts(container, items) {
  container.replaceChildren();
  for (const product of items) container.append(createProductCard(product));
}

export function initCatalog() {
  const popular = document.querySelector('#popular-products');
  if (popular) renderProducts(popular, products.filter(product => [1, 2, 3, 6].includes(product.id)));

  const grid = document.querySelector('#catalog-grid');
  if (!grid) return;
  const search = document.querySelector('#search');
  const category = document.querySelector('#category-filter');
  const sort = document.querySelector('#sort');
  const count = document.querySelector('#filter-result');
  const empty = document.querySelector('#empty-result');
  for (const [value, name] of Object.entries(categories)) category.add(new Option(name, value));
  const initial = new URLSearchParams(location.search).get('category') || location.hash.slice(1);
  if (Object.hasOwn(categories, initial)) category.value = initial;

  function updateCatalog() {
    const items = selectProducts(search.value, category.value, sort.value);
    renderProducts(grid, items);
    count.textContent = 'Найдено товаров: ' + items.length;
    empty.hidden = items.length > 0;
    document.querySelector('[data-shop-status]').textContent = '';
  }

  search.addEventListener('input', updateCatalog);
  category.addEventListener('change', updateCatalog);
  sort.addEventListener('change', updateCatalog);
  document.querySelector('#reset-filters').addEventListener('click', () => {
    search.value = '';
    category.value = '';
    sort.value = '';
    updateCatalog();
    search.focus();
  });
  updateCatalog();
}
