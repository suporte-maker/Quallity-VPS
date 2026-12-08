import { variantes } from '/imagens.js';
import { isMobileOrTablet } from '/dispositivo.js';

const appSections = document.querySelectorAll('.foot-app, [data-mobile-app]');
if (appSections.length) {
  isMobileOrTablet(navigator).then(show => { appSections.forEach(section => { section.hidden = !show; }); });
}

const menuButton = document.querySelector('#mobile-menu');
const nav = document.querySelector('#primary-nav');
const menus = [...nav.querySelectorAll('details')];

function toggleNav(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  if (!open) menus.forEach(item => item.open = false);
}
menuButton.addEventListener('click', () => toggleNav(!nav.classList.contains('open')));
menus.forEach(item => item.addEventListener('toggle', () => {
  if (item.open) menus.filter(other => other !== item).forEach(other => other.open = false);
}));
document.addEventListener('click', event => {
  if (!event.target.closest('.masthead') || event.target.closest('#primary-nav a')) toggleNav(false);
  else if (!event.target.closest('details')) menus.forEach(item => item.open = false);
  const trigger = event.target.closest('[data-modal],[data-plan]');
  if (!trigger) return;
  const dialog = document.getElementById(trigger.dataset.modal || 'plano');
  if (trigger.dataset.plan) document.querySelector('#plan-choice').textContent = trigger.dataset.plan + ' · ' + trigger
    .dataset.option;
  dialog.showModal();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
    const submenu = menus.find(item => item.open);
    if (submenu) {
      submenu.open = false;
      submenu.querySelector('summary').focus();
    } else if (nav.classList.contains('open')) {
      toggleNav(false);
      menuButton.focus();
    }
  }
});
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top ||
        event.clientY > rect.bottom)) dialog.close();
  });
}
const units = [
  ['centro-clinico', 'Fachada do Centro Clínico Mantevida'],
  ['hospital', 'Entrada hospitalar com fachada envidraçada da rede credenciada']
];
let currentUnit = location.pathname === '/home-effect/' ? 1 : 0;
let unitRequest = 0;
for (const button of document.querySelectorAll('[data-slide]')) {
  button.addEventListener('click', async () => {
    const request = ++unitRequest;
    currentUnit = (currentUnit + Number(button.dataset.slide) + units.length) % units.length;
    const [photo, label] = units[currentUnit];
    const image = document.querySelector('#unit-photo');
    const src = '/assets/photos/' + photo + '.webp';
    if (image.getAttribute('src') === src) return;
    const next = image.cloneNode(false);
    next.loading = 'eager';
    next.srcset = variantes[src];
    next.src = src;
    next.alt = label;
    try { await next.decode(); } catch { return; }
    if (request !== unitRequest) return;
    image.replaceWith(next);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      image.removeAttribute('id');
      image.alt = '';
      image.classList.add('unit-leaving');
      next.after(image);
      const style = getComputedStyle(next);
      const fade = image.animate([{opacity:1}, {opacity:0}], {
        duration:280, easing:style.getPropertyValue('--ease-in-out').trim(), fill:'forwards'
      });
      fade.finished.then(() => image.remove(), () => image.remove());
    }
    document.querySelector('#unit-label').textContent = (currentUnit + 1) + ' de ' + units.length + ' · ' + label;
  });
}

const floatingTools = document.querySelector('.floating-tools');
function measureFloatingTools() {
  const height = Math.ceil(floatingTools.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--floating-height', height + 'px');
}
measureFloatingTools();
new ResizeObserver(measureFloatingTools).observe(floatingTools);
