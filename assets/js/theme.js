// Light or dark theme of every page. Loaded in <head>, so the page is painted in the right theme at once.
// By default the theme follows the clock: light from 7:00 to 18:00, dark otherwise. The sun and moon
// button changes it until the next of these two moments, then the clock decides again.
(() => {
    const preferenceKey = "slovasofiTeacherTheme";
    const dayStart = 7;
    const nightStart = 18;
    const themeLabels = SlovaI18n.locales({
        ua: { light: "Увімкнути світлу тему", dark: "Увімкнути темну тему" },
        ru: { light: "Включить светлую тему", dark: "Включить тёмную тему" },
        en: { light: "Enable light theme", dark: "Enable dark theme" }
    });
    const root = document.documentElement;
    const browserBar = document.querySelector('meta[name="theme-color"]');
    const lightBarColor = browserBar?.content;
    let themeTimer = null;

    function nextChange(now = new Date()) {
        const moment = new Date(now);
        const hour = now.getHours();
        if (hour >= nightStart) moment.setDate(moment.getDate() + 1);
        moment.setHours(hour >= dayStart && hour < nightStart ? nightStart : dayStart, 0, 0, 0);
        return moment.getTime();
    }

    // Saved as "dark:<time in ms until which the choice holds>"
    function chosenTheme() {
        try {
            const [theme, until] = (localStorage.getItem(preferenceKey) || "").split(":");
            return (theme === "light" || theme === "dark") && Number(until) > Date.now() ? theme : null;
        } catch (error) {
            console.error("Could not read the saved theme preference.", error);
            return null;
        }
    }

    function timeBasedTheme() {
        const hour = new Date().getHours();
        return hour < dayStart || hour >= nightStart ? "dark" : "light";
    }

    function applyTheme(theme) {
        const dark = theme === "dark";
        if (dark) root.dataset.theme = "dark";
        else root.removeAttribute("data-theme");
        if (browserBar) browserBar.content = dark ? browserBar.dataset.dark || "#0d1519" : lightBarColor;

        let language = "ua";
        try {
            language = localStorage.getItem("siteLanguage") || "ua";
        } catch (error) {
            console.error("Could not read the selected language.", error);
        }
        const label = (themeLabels[language] || themeLabels.ua)[dark ? "light" : "dark"];
        document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
            button.setAttribute("aria-pressed", String(dark));
            button.setAttribute("aria-label", label);
            button.title = label;
        });
    }

    function setTheme(theme) {
        try {
            localStorage.setItem(preferenceKey, `${theme}:${nextChange()}`);
        } catch (error) {
            console.error("Could not save the theme preference.", error);
        }
        applyTheme(theme);
    }

    function refresh() {
        applyTheme(chosenTheme() || timeBasedTheme());
        window.clearTimeout(themeTimer);
        if (!document.hidden) themeTimer = window.setTimeout(refresh, Math.max(1000, nextChange() - Date.now()));
    }

    refresh();
    document.addEventListener("DOMContentLoaded", refresh);
    document.addEventListener("visibilitychange", refresh);
    document.addEventListener("click", (event) => {
        if (event.target.closest("[data-theme-toggle]")) setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
    window.addEventListener("storage", (event) => {
        if (event.key === preferenceKey) refresh();
    });
    new MutationObserver(() => applyTheme(root.dataset.theme === "dark" ? "dark" : "light"))
        .observe(root, { attributes: true, attributeFilter: ["lang"] });
    globalThis.setTheme = setTheme;
})();
