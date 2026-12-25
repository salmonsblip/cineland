// One short preview on entry, replay on pointer or keyboard interaction.
const motionOK = matchMedia('(prefers-reduced-motion: no-preference)');
const targets = document.querySelectorAll('.task-links a,.service,.rate,.steps,.project,.koritsa-card,.contact,.brand');
function preview(el) {
  if (!motionOK.matches || el.classList.contains('reveal')) return;
  el.classList.add('reveal');
  setTimeout(() => {
    el.classList.remove('reveal');
  }, 2400);
}
const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    preview(entry.target);
    observer.unobserve(entry.target);
  }
}, { threshold: .22 }) : null;
for (const el of targets) {
  observer?.observe(el);
  el.addEventListener('pointerenter', () => preview(el));
  el.addEventListener('focusin', () => preview(el));
}
