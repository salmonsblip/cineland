// Independent price lists, no exchange-rate conversion.
const studioRates = {
  ad: {ru: '40 000–120 000 ₽', en: '$400–1,200'},
  resize: {ru: '5 000–15 000 ₽', en: '$50–150'},
  localize: {ru: '3 000–8 000 ₽', en: '$30–80'}
};
function updateRates() {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
  for (const price of document.querySelectorAll('[data-price]')) {
    price.textContent = studioRates[price.dataset.price][lang];
  }
  const hint = document.getElementById('price-hint');
  if (!hint) return;
  const type = document.querySelector('[name="type"]:checked')?.value;
  const price = studioRates[type]?.[lang];
  hint.textContent = !type ? '' : price
    ? (lang === 'ru' ? 'Ориентир по стоимости — ' : 'Estimated price — ') + price
    : (lang === 'ru' ? 'Стоимость уточню после обсуждения задачи.' : 'I’ll quote the project after reviewing your brief.');
}
new MutationObserver(updateRates).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.addEventListener('pageshow',updateRates);
document.addEventListener('change', event => {
  if (event.target.name === 'type') updateRates();
});
updateRates();
