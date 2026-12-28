// The panel itself: the file that updates replace.
import { premiereHost } from "./host/premiere.js";
import { startUi, VERSION } from "./ui.js";
window.__intime = {
  version: VERSION,
  start(env) {
    const host = env.host || premiereHost(env.require("premierepro"), env.require("fs"), async () => (await env.require("uxp").storage.localFileSystem.getDataFolder()).nativePath);
    host.version = env.hostVersion;
    let locale = env.locale;
    try { locale = locale || env.require("uxp").host.uiLocale; } catch (e) { /* the system's language */ }
    return startUi(host, { ...env, locale });
  },
};
