// The light look of both cabinets ("menu" or "sage") and the choice of look in the profile menu.
// Runs in <head>, before the first paint. Light or dark itself is decided by setTheme() of the page.
globalThis.SlovaAppearance = (() => {
    const preferenceKey = "slovasofiLightStyle";
    const pageColors = { menu: "#e6eeea", sage: "#cfdfd8" };
    const root = document.documentElement;

    function savedStyle() {
        try {
            return localStorage.getItem(preferenceKey) === "sage" ? "sage" : "menu";
        } catch (error) {
            console.error("Could not read the saved light style.", error);
            return "menu";
        }
    }

    const current = () => root.dataset.theme === "dark" ? "dark" : root.dataset.light;

    function sync() {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = current() === "dark" ? "#0b1613" : pageColors[root.dataset.light];
        document.querySelectorAll("[data-look]").forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.look === current()));
        });
    }

    function choose(look) {
        if (look !== "dark") {
            try {
                localStorage.setItem(preferenceKey, look);
            } catch (error) {
                console.error("Could not save the light style.", error);
            }
            root.dataset.light = look;
        }
        setTheme(look === "dark" ? "dark" : "light");
    }

    // labels: { look, menu, sage, dark }, already translated plain text
    function choices(labels) {
        return `<div class="popover-looks" role="group" aria-label="${labels.look}"><span>${labels.look}</span>${["menu", "sage", "dark"].map((look) =>
            `<button type="button" data-look="${look}" aria-pressed="${look === current()}"><i aria-hidden="true"></i>${labels[look]}</button>`).join("")}</div>`;
    }

    root.dataset.light = savedStyle();
    sync();
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-light"] });
    document.addEventListener("click", (event) => {
        const look = event.target.closest?.("[data-look]")?.dataset.look;
        if (look) choose(look);
    });
    window.addEventListener("storage", (event) => {
        if (event.key === preferenceKey) root.dataset.light = savedStyle();
    });
    return { choices, choose };
})();
