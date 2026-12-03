document.querySelectorAll('[data-copyright-year]').forEach(year => {
  year.textContent = String(new Date().getFullYear());
});

const nav = document.querySelector('#main-nav');
const toggle = document.querySelector('.nav-toggle');

function setNavigation(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

toggle.addEventListener('click', () => {
  setNavigation(toggle.getAttribute('aria-expanded') !== 'true');
});

nav.addEventListener('click', () => setNavigation(false));
document.addEventListener('pointerdown', (event) => {
  if (!nav.contains(event.target) && !toggle.contains(event.target)) {
    setNavigation(false);
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setNavigation(false);
    toggle.focus();
  }
});
window.matchMedia('(min-width: 721px)').addEventListener('change', () => setNavigation(false));
