import { initCatalog } from './catalog.js';
import { initCart } from './cart.js';
import { initModal } from './modal.js';
import { initForms } from './validation.js';

function initMenu() {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#site-menu');
  const wideScreen = window.matchMedia('(min-width: 768px)');
  function setMenu(open) {
    menuButton.hidden = wideScreen.matches;
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.hidden = !wideScreen.matches && !open;
  }
  setMenu(false);
  wideScreen.addEventListener('change', () => setMenu(false));
  menuButton.addEventListener('click', () => setMenu(navigation.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !wideScreen.matches && !navigation.hidden) {
      setMenu(false);
      menuButton.focus();
    }
  });
}

document.addEventListener('error', event => {
  const photo = event.target;
  if (!(photo instanceof HTMLImageElement) || photo.dataset.fallback) return;
  photo.dataset.fallback = 'true';
  photo.removeAttribute('srcset');
  photo.src = 'images/image-fallback.svg';
}, true);

initMenu();
initCatalog();
initCart();
initModal();
initForms();
