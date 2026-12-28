// Runs in the head so the page first paints in the right language and theme. The keys match the
// Boreasic site, which shares this origin, so a choice made on one site carries over to the other.
(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

  function readPreference(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function savePreference(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // The controls still work when storage is disabled.
    }
  }

  const storedLanguage = readPreference("boreasic-language");
  const storedTheme = readPreference("boreasic-theme");
  let theme = storedTheme === "light" || storedTheme === "dark" ? storedTheme : "system";
  root.lang = storedLanguage === "en" || storedLanguage === "es"
    ? storedLanguage
    : navigator.language.toLowerCase().startsWith("es") ? "es" : "en";

  function applyTheme() {
    root.dataset.theme = theme === "system" ? (systemTheme.matches ? "dark" : "light") : theme;
  }

  applyTheme();
  systemTheme.addEventListener("change", applyTheme);

  document.addEventListener("DOMContentLoaded", () => {
    const languageButtons = document.querySelectorAll("[data-language]");
    const themeChoice = document.getElementById("theme-choice");

    function showLanguage() {
      for (const button of languageButtons) {
        button.setAttribute("aria-pressed", String(button.dataset.language === root.lang));
      }
      // Text that can't hold a pair of lang elements, such as select options and aria labels.
      for (const element of document.querySelectorAll("[data-es]")) {
        element.dataset.en ??= element.textContent;
        element.textContent = element.dataset[root.lang];
      }
      for (const element of document.querySelectorAll("[data-aria-es]")) {
        element.dataset.ariaEn ??= element.getAttribute("aria-label");
        element.setAttribute("aria-label", root.lang === "es" ? element.dataset.ariaEs : element.dataset.ariaEn);
      }
      const title = document.querySelector(`meta[name="title-${root.lang}"]`);
      if (title) document.title = title.content;
    }

    for (const button of languageButtons) {
      button.addEventListener("click", () => {
        root.lang = button.dataset.language;
        savePreference("boreasic-language", root.lang);
        showLanguage();
      });
    }

    themeChoice.value = theme;
    themeChoice.addEventListener("change", () => {
      theme = themeChoice.value;
      savePreference("boreasic-theme", theme);
      applyTheme();
    });

    showLanguage();
    document.querySelector(".footer-controls").hidden = false;
    document.getElementById("year").textContent = new Date().getFullYear();
  });
})();
