const route = document.querySelector('.route');
const viewer = route.querySelector('.viewer');
const steps = [...route.querySelectorAll('article')];
const wide = matchMedia('(min-width:761px) and (min-height:520px)');
let current = -1;
let pending = false;
function updateView() {
  pending = false;
  const middle = innerHeight / 2;
  const index = steps.findIndex(step => step.getBoundingClientRect().bottom > middle);
  const next = index < 0 ? steps.length - 1 : index;
  if (current === next) return;
  if (current >= 0) viewer.children[current].classList.remove('current');
  viewer.children[next].classList.add('current');
  current = next;
}
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(updateView);
}
function layout() {
  if (!wide.matches) {
    route.classList.remove('enhanced');
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    return;
  }
  if (!viewer.children.length) {
    for (const step of steps) viewer.append(step.querySelector('img').cloneNode());
  }
  route.classList.add('enhanced');
  updateView();
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
}
wide.addEventListener('change', layout);
layout();
const angles = document.querySelector('.angles');
const renders = document.querySelector('.renders');
const choices = [...angles.querySelectorAll('button')];
function showAngle(index) {
  choices.forEach((choice, i) => {
    choice.setAttribute('aria-pressed', String(i === index));
    renders.children[i].hidden = i !== index;
  });
}
choices.forEach((choice, i) => choice.addEventListener('click', () => showAngle(i)));
showAngle(0);
angles.hidden = false;
renders.classList.add('is-ready');
