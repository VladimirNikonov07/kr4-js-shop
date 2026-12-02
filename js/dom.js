export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.classList.add(...className.split(' '));
  if (text !== undefined) node.textContent = text;
  return node;
}

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0
});

export function money(value) {
  return rubles.format(value);
}
