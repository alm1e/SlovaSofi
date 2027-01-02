const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");
const read = file => fs.readFileSync(`${SCRIPTS}/${file}`, "utf8");
const settle = () => new Promise(resolve => setImmediate(resolve));

function page(ids, { hash = "", auth = {}, lang = "ru" } = {}) {
    const elements = Object.fromEntries(ids.map(id => [id, {
        id, value: "", textContent: "", className: "", hidden: id === "resetPasswordForm", disabled: false, dataset: {}, listeners: {},
        classList: { toggle() {} }, setAttribute() {}, focus() {}, reset() {}, checkValidity: () => true,
        addEventListener(type, run) { this.listeners[type] = run; }
    }]));
    const submit = { disabled: false };
    if (elements.loginForm) Object.assign(elements.loginForm, { elements: { email: elements.email, password: elements.password }, querySelector: () => submit });
    const context = vm.createContext({
        console: { error() {} }, URL, URLSearchParams, localStorage: { getItem: () => lang, setItem() {} },
        location: { hash, search: "", pathname: "/page.html", href: "https://school.test/page.html" }, history: { replaceState() {} },
        document: { documentElement: { lang }, getElementById: id => elements[id] || null, querySelectorAll: () => [], addEventListener() {} },
        supabaseClient: { auth: { getSession: async () => ({ data: { session: null }, error: null }), ...auth } }
    });
    context.window = context;
    vm.runInContext(read("locales.js"), context);
    return { context, elements };
}
const loginIds = ["loginForm", "authMessage", "email", "password", "forgotPasswordButton"];
const resetIds = ["resetPasswordForm", "resetMessage", "resetLinkActions", "resetTitle", "resetDescription", "resetAccount", "passwordLabel", "confirmLabel", "savePasswordButton", "loginLink", "newPassword", "confirmPassword"];

async function signInMessage(error) {
    const { context, elements } = page(loginIds, { auth: { signInWithPassword: async () => ({ data: {}, error }) } });
    vm.runInContext(read("auth.js"), context);
    await elements.loginForm.listeners.submit({ preventDefault() {} });
    return elements.authMessage.textContent;
}
test("sign-in names the real problem instead of always blaming the password", async () => {
    assert.match(await signInMessage({ code: "invalid_credentials", status: 400 }), /Проверьте почту и пароль/);
    assert.match(await signInMessage({ code: "email_not_confirmed", status: 400 }), /ещё не подтверждена/);
    assert.match(await signInMessage({ code: "over_request_rate_limit", status: 429 }), /Слишком много попыток/);
    assert.match(await signInMessage({ name: "AuthRetryableFetchError", status: 0 }), /Не удалось подключиться/);
});
test("a repeated reset request asks to wait", async () => {
    const { context, elements } = page(loginIds, { auth: { resetPasswordForEmail: async () => ({ error: { status: 429, code: "over_email_send_rate_limit" } }) } });
    elements.email.value = "a@school.test";
    vm.runInContext(read("auth.js"), context);
    await elements.forgotPasswordButton.listeners.click({ preventDefault() {}, stopPropagation() {}, currentTarget: elements.forgotPasswordButton });
    assert.match(elements.authMessage.textContent, /Слишком много попыток/);
});
test("a used confirmation link is explained on the sign-in page", () => {
    const { context, elements } = page(loginIds, { hash: "#error=access_denied&error_code=otp_expired" });
    vm.runInContext(read("auth.js"), context);
    assert.match(elements.authMessage.textContent, /уже использована или устарела/);
});
const signedIn = { getSession: async () => ({ data: { session: { user: { email: "other@school.test" } } }, error: null }) };
test("an expired reset link never opens the form for the account already signed in", async () => {
    const { context, elements } = page(resetIds, { hash: "#error=access_denied&error_code=otp_expired", auth: signedIn });
    vm.runInContext(read("reset-password.js"), context);
    await settle();
    assert.equal(elements.resetPasswordForm.hidden, true);
    assert.equal(elements.resetLinkActions.hidden, false);
});
test("the reset form shows whose password changes and explains a reused password", async () => {
    const { context, elements } = page(resetIds, { auth: { ...signedIn, updateUser: async () => ({ error: { code: "same_password" } }) } });
    vm.runInContext(read("reset-password.js"), context);
    await settle();
    assert.equal(elements.resetPasswordForm.hidden, false);
    assert.equal(elements.resetAccount.textContent, "Аккаунт: other@school.test");
    await elements.resetPasswordForm.listeners.submit({ preventDefault() {} });
    assert.match(elements.resetMessage.textContent, /текущий пароль/);
});
