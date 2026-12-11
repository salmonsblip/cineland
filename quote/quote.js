const form = document.getElementById("quote-form");
const result = document.getElementById("quote-result");
const message = document.getElementById("quote-message");
const email = document.getElementById("quote-email");
const status = document.getElementById("quote-status");
const labels = {
  ru: { subject: "Запрос коммерческого предложения на ролик", deadline: "Дедлайн", budget: "Бюджет", details: "Задача и материалы" },
  en: { subject: "Video quote request", deadline: "Deadline", budget: "Budget", details: "Brief and materials" },
};
const language = () => document.documentElement.lang === "en" ? "en" : "ru";

function updateEmail() {
  email.href = "mailto:salmonslab@gmail.com?subject=" + encodeURIComponent(labels[language()].subject)
    + "&body=" + encodeURIComponent(message.value);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const lang = language();
  const copy = labels[lang];
  const data = new FormData(form);
  const items = Array.from(form.querySelectorAll("input[type=radio]:checked"), (input) => {
    const group = input.closest("fieldset").querySelector("legend [lang=" + lang + "]").textContent;
    const value = input.closest("label").querySelector("[lang=" + lang + "]").textContent;
    return group + ": " + value;
  });
  for (const name of ["deadline", "budget", "details"]) {
    const value = String(data.get(name) || "").trim();
    if (value) items.push(copy[name] + ": " + value);
  }
  message.value = copy.subject + "\n\n" + items.join("\n");
  updateEmail();
  status.textContent = "";
  result.hidden = false;
  result.querySelector("h2").focus();
});

form.addEventListener("input", () => { result.hidden = true; });
message.addEventListener("input", updateEmail);
new MutationObserver(updateEmail).observe(document.documentElement, { attributeFilter: ["lang"] });

document.getElementById("quote-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    status.textContent = language() === "ru" ? "Запрос скопирован." : "Request copied.";
  } catch {
    message.focus();
    message.select();
    status.textContent = language() === "ru" ? "Текст выделен. Нажмите Ctrl+C, чтобы скопировать." : "Text selected. Press Ctrl+C to copy.";
  }
});
