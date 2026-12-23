// The product story: on wide screens one phone stays in view and follows the step being read.
for (const story of document.querySelectorAll('[data-story]')) {
  const steps = [...story.querySelectorAll('[data-step]')];
  const preview = story.querySelector('[data-preview]');
  const wide = matchMedia('(min-width: 800px) and (prefers-reduced-motion: no-preference)');
  let active, pending;
  const update = () => {
    pending = false;
    story.classList.toggle('enhanced', wide.matches);
    if (!wide.matches) return;
    const distance = (el) => { const r = el.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); };
    const next = steps.reduce((a, b) => (distance(a) <= distance(b) ? a : b));
    if (active === next) return;
    active = next;
    const img = next.querySelector('img').cloneNode();
    img.loading = 'eager'; img.alt = '';
    preview.replaceChildren(img);
    img.animate?.([{ opacity: .4, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const schedule = () => { if (!pending) requestAnimationFrame(update); pending = true; };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  wide.addEventListener('change', schedule);
  update();
}

const shots = document.querySelector('.shots'), viewer = document.querySelector('dialog');
if (shots && viewer) {
  shots.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const buttons = [...shots.querySelectorAll('button')], at = buttons.indexOf(document.activeElement);
    const next = buttons[at + step];
    if (!next) return;
    event.preventDefault();
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  shots.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const img = button.querySelector('img').cloneNode();
    img.loading = 'eager';
    viewer.querySelector('div').replaceChildren(img);
    viewer.showModal();
  });
  viewer.addEventListener('click', (event) => { if (!event.target.closest('img')) viewer.close(); });
}

// Close the language menu when it is no longer wanted.
const menu = document.querySelector('.lang');
if (menu) {
  document.addEventListener('click', (event) => { if (!menu.contains(event.target)) menu.open = false; });
  menu.addEventListener('keydown', (event) => { if (event.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); } });
}
