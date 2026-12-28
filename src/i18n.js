// Italian and English, side by side where they are used: T("italiano", "english").
let lang = "it";
export const T = (it, en) => (lang === "en" ? en : it);
export const language = () => lang;
export const setLanguage = (l) => { lang = l === "en" ? "en" : "it"; };
// "it_IT", "it-IT", "en_US"...: anything that isn't Italian gets English.
export const fromLocale = (l) => (/^it\b|^it_/i.test(l || "") ? "it" : "en");
// In the page: {{italiano|english}}.
export const fill = (html) => html.replace(/\{\{([^|{}]*)\|([^{}]*)\}\}/g, (m, it, en) => T(it, en));
