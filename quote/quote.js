const form = document.getElementById("quote-form");
const result = document.getElementById("quote-result");
const message = document.getElementById("quote-message");
const email = document.getElementById("quote-email");
const copyStatus = document.getElementById("quote-status");
const labels = {
  ru: { subject: "Заявка на ролик", channel: "Площадки", goal: "Цель", deadline: "Дедлайн", budget: "Бюджет" },
  en: { subject: "Video quote request", channel: "Channels", goal: "Goal", deadline: "Deadline", budget: "Budget" },
};
const currentLanguage = () => document.documentElement.lang === "en" ? "en" : "ru";

const requestedService = new URLSearchParams(location.search).get("service");
for (const option of form.querySelectorAll('input[name="type"]')) {
  if (option.value === requestedService) option.checked = true;
}

// Static Pages contains no Telegram credentials. The receiving service chooses the recipient.
const endpoint = 'https://salmonslab-orders.sleekmyna2048.chatgpt.site/api/quote';
const review = document.getElementById('review');
const submit = document.getElementById('send');
const failure = document.getElementById('failure');
const receipt = document.getElementById('receipt');
const contact = form.elements.contact;
const customer = form.elements.customer;
const lead = document.querySelector('.quote .lead');
const backup = document.getElementById('mail-backup');
const status = document.getElementById('sending');
const tr = (ru, en) => currentLanguage() === 'en' ? en : ru;
const task = document.getElementById('task');
const extras = document.getElementById('extras');
const choice = document.getElementById('service-choice');
const summary = extras.querySelector('summary');
const resetOptions = document.getElementById('reset-options');
const optionLabels = document.getElementById('extras-summary');
const optionalFields = [...extras.querySelectorAll('input')];
let edited = false;
let sending = false;
let pending;
let lastError;

function buildText() {
  const lang = currentLanguage();
  const copy = labels[lang];
  const items = Array.from(form.querySelectorAll('input[type=radio]:checked'), input => {
    const group = input.closest('fieldset').querySelector('legend [lang=' + lang + ']').textContent;
    const value = input.closest('label').querySelector('[lang=' + lang + ']').textContent;
    return group + ': ' + value;
  });
  for (const name of ['channel','goal','deadline','budget']) {
    const value = form.elements[name].value.trim();
    if (value) items.push(copy[name] + ': ' + value);
  }
  return [copy.subject, task.value.trim(), items.join('\n')].filter(Boolean).join('\n\n');
}

function refreshExtras() {
  const count = optionalFields.filter(field => field.type === 'radio' ? field.checked : field.value.trim()).length;
  optionLabels.textContent = count ? tr('добавлено ' + count, count + ' added') : tr('необязательно', 'optional');
  resetOptions.disabled = !count || sending;
  const picked = extras.querySelector('input[name="type"]:checked');
  document.getElementById('selection').hidden = !picked;
  if (picked) {
    const title = picked.closest('label').querySelector('[lang=' + currentLanguage() + ']').textContent;
    choice.textContent = title;
    choice.setAttribute('aria-label', tr('Изменить услугу, ', 'Change service, ') + title);
  }
}
function refreshLanguage() {
  task.placeholder = tr('Например, ролик для кофейни на 15 секунд', 'For example, a 15-second video for my new café');
  contact.placeholder = tr('Почта, телефон или @ник', 'Email, phone or @username');
  task.setCustomValidity('');
  contact.setCustomValidity('');
  refreshExtras();
}
choice.addEventListener('click', () => {
  extras.open = true;
  const picked = extras.querySelector('input[name="type"]:checked');
  if (picked) {
    picked.focus({preventScroll:true});
    picked.closest('fieldset').scrollIntoView({block:'center'});
  }
});
document.getElementById('collapse').addEventListener('click', () => {
  extras.open = false;
  summary.focus();
  summary.scrollIntoView({block:'center'});
});
resetOptions.addEventListener('click', () => {
  if (sending) return;
  for (const field of optionalFields) {
    if (field.type === 'radio') field.checked = false;
    else field.value = '';
  }
  const service = extras.querySelector('input[name="type"]');
  service.dispatchEvent(new Event('input',{bubbles:true}));
  service.dispatchEvent(new Event('change',{bubbles:true}));
  summary.focus();
});
window.addEventListener('pageshow', refreshLanguage);
refreshLanguage();
function updateEmail() {
  const text = [edited ? message.value.trim() : buildText(), customer.value.trim(), contact.value.trim()].filter(Boolean).join('\n\n');
  backup.href = email.href = 'mailto:salmonslab@gmail.com?subject=' +
    encodeURIComponent(labels[currentLanguage()].subject) + '&body=' + encodeURIComponent(text);
}
function showReview(open) {
  result.hidden = !open;
  review.setAttribute('aria-expanded', String(open));
  if (open) {
    if (!edited) message.value = buildText();
    updateEmail();
    copyStatus.textContent = '';
    form.dispatchEvent(new Event('quote-ready'));
  }
}
review.addEventListener('click', () => {
  if (result.hidden && !checkTask()) return;
  showReview(result.hidden);
  if (!result.hidden) result.querySelector('h2').focus();
});
function checkTask() {
  task.setCustomValidity(task.value.trim() ? '' : tr('Опишите задачу в двух словах.', 'Please describe the project.'));
  return task.reportValidity();
}
function validContact(value) {
  const digits = value.replace(/\D/g, '');
  return /^@[A-Za-z][A-Za-z0-9_]{4,31}$/.test(value) ||
    /^[^\s<>@,;]+@[^\s<>@,;.]+(?:\.[^\s<>@,;.]+)+$/u.test(value) ||
    (/^\+?[\d ()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15);
}

function showError(code) {
  lastError = code;
  const text = code === 429
    ? tr('Много попыток. Попробуйте через минуту.', 'Too many attempts. Try again in a minute.')
    : code === 400 || code === 413
    ? tr('Проверьте контакт и текст заявки. Допустимо до 3 400 знаков.', 'Check the contact and request. The limit is 3,400 characters.')
    : code === 202 || code === 409
    ? tr('Отправка пока не подтверждена. Подождите минуту и проверьте снова той же кнопкой.', 'Delivery is still unconfirmed. Wait a minute and use the same button to check again.')
    : tr('Не удалось подтвердить отправку. Заявка осталась на странице. Повторите попытку или напишите на почту.', 'Delivery could not be confirmed. Your details are still here. Try again or send an email.');
  failure.querySelector('p').textContent = text;
  failure.hidden = false;
  updateEmail();
}
form.addEventListener('input', event => {
  contact.setCustomValidity('');
  task.setCustomValidity('');
  failure.hidden = true;
  if (extras.contains(event.target)) refreshExtras();
  if (event.target === message) {
    edited = true;
    copyStatus.textContent = '';
  } else if (event.target === task || (extras.contains(event.target) && event.target !== customer)) {
    edited = false;
    showReview(false);
  }
  if (!result.hidden) updateEmail();
});
new MutationObserver(() => {
  refreshLanguage();
  if (!result.hidden && !edited) message.value = buildText();
  if (!failure.hidden) showError(lastError);
  if (!result.hidden) updateEmail();
}).observe(document.documentElement, { attributeFilter: ['lang'] });

function busy(flag) {
  sending = flag;
  submit.disabled = review.disabled = flag;
  status.hidden = !flag;
  form.setAttribute('aria-busy', String(flag));
  for (const item of form.querySelectorAll('input, textarea, #quote-copy, #reset-options, #collapse, #service-choice')) item.disabled = flag;
  if (!flag) refreshExtras();
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending || form.hidden || !checkTask()) return;
  if (!validContact(contact.value.trim())) {
    contact.setCustomValidity(tr('Укажите почту, телефон или ник Telegram с @.', 'Enter an email, phone number or Telegram username starting with @.'));
    contact.reportValidity();
    return;
  }
  const brief = buildText();
  const data = { lang:currentLanguage(), contact:contact.value.trim(), customer:customer.value.trim(),
    brief, consent:form.elements.consent.checked, website:form.elements.website.value, version:1 };
  failure.hidden = true;
  busy(true);
  try {
    const serialized = JSON.stringify(data);
    // Keep an id across retries. No contact or request text goes into local storage.
    if (!pending || pending.body !== serialized) pending = { id:crypto.randomUUID(), body:serialized };
    const id = pending.id;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({id,...data}), cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer',
        redirect:'error', signal:controller.signal});
      const answer = await response.json().catch(() => null);
      if (response.status !== 200 || answer?.ok !== true || answer.id !== id) {
        showError(response.status);
        failure.focus();
        return;
      }
    } finally { clearTimeout(timer); }
    document.getElementById('number').textContent = 'SL-' + id.slice(0,8).toUpperCase();
    form.dispatchEvent(new Event('quote-sent'));
    form.hidden = lead.hidden = true;
    receipt.hidden = false;
    receipt.focus();
    pending = null;
    form.reset();
    edited = false;
    showReview(false);
    backup.href = email.href = 'mailto:salmonslab@gmail.com';
  } catch {
    showError(0);
    failure.focus();
  } finally { busy(false); }
});
document.getElementById('another').addEventListener('click', () => {
  receipt.hidden = true;
  form.hidden = lead.hidden = false;
  extras.open = false;
  for (const option of extras.querySelectorAll('input[name=type]')) option.checked = option.value === requestedService;
  extras.querySelector('input[name=type]').dispatchEvent(new Event('change', {bubbles:true}));
  refreshLanguage();
  task.focus({preventScroll:true});
  document.querySelector('.quote h1').scrollIntoView({block:'start'});
});

document.getElementById("quote-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    form.dispatchEvent(new Event("quote-copied"));
    copyStatus.textContent = currentLanguage() === "ru" ? "Запрос скопирован." : "Request copied.";
  } catch {
    message.focus();
    message.select();
    copyStatus.textContent = currentLanguage() === "ru" ? "Текст выделен. Нажмите Ctrl+C, чтобы скопировать." : "Text selected. Press Ctrl+C to copy.";
  }
});

busy(false);
