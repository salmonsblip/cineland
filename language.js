const root = document.documentElement;
const buttons = document.querySelectorAll("[data-set-lang]");

function setLanguage(language) {
  root.lang = language;
  root.dataset.lang = language;
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.setLang === language));
  }
}

let language = root.lang;
try {
  const saved = localStorage.getItem("sl-lang");
  if (saved === "ru" || saved === "en") language = saved;
} catch {
  // The switch still works when storage is disabled.
}

if (location.hash === "#ru" || location.hash === "#en") language = location.hash.slice(1);
setLanguage(language);

for (const button of buttons) {
  button.addEventListener("click", () => {
    const selected = button.dataset.setLang;
    setLanguage(selected);
    if (location.hash === "#ru" || location.hash === "#en") {
      history.replaceState(null, "", location.pathname + location.search);
    }
    try {
      localStorage.setItem("sl-lang", selected);
    } catch {
      // The selected language remains active on this page.
    }
  });
}
