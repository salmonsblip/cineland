(() => {
  if (location.protocol !== 'https:' || !['salmonslab.com', 'www.salmonslab.com'].includes(location.hostname)) return;
  const id = 113807643;
  const ym = window.ym = window.ym || function () {
    (ym.a = ym.a || []).push(arguments);
  };
  ym.l = Date.now();
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://mc.yandex.ru/metrika/tag.js';
  document.head.append(script);
  ym(id, 'init', {defer:true, webvisor:false, clickmap:false, trackLinks:false, trackHash:false, disableYtm:true});
  // Only keep known campaign fields. Never include a draft, mailto URL or arbitrary query.
  const page = new URL(location.pathname, location.origin);
  const query = new URLSearchParams(location.search);
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','yclid']) {
    const value = query.get(key);
    if (value && /^[\p{L}\p{N}_.~-]{1,120}$/u.test(value)) page.searchParams.set(key,value);
  }
  const ref = document.referrer && new URL(document.referrer);
  ym(id,'hit',page.href,{referer:ref ? ref.origin + ref.pathname : ''});
  const goal = name => ym(id,'reachGoal',name,{language:document.documentElement.lang === 'en' ? 'en' : 'ru'});
  const contacts = {'t.me':'telegram_click','vk.ru':'vk_click','www.linkedin.com':'linkedin_click'};
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (link.protocol === 'mailto:') goal('email_click');
    else if (Object.hasOwn(contacts,link.hostname)) goal(contacts[link.hostname]);
  },true);
  // Register arrivals so navigation cannot interrupt the goal request.
  if (/^\/film\//.test(location.pathname)) goal('film_open');
  const form = document.getElementById('quote-form');
  if (form) {
    goal('quote_open');
    if (form.querySelector('input[name="type"]:checked')) goal('service_select');
    form.addEventListener('change', e => {
      if (e.target.name === 'type') goal('service_select');
    });
    form.addEventListener('quote-ready', () => goal('quote_ready'));
    form.addEventListener('quote-copied', () => goal('quote_copy'));
  }
})();