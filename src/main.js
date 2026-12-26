// The panel itself: the file that updates replace.
import { premiereHost } from "./host/premiere.js";
import { startUi, VERSION } from "./ui.js";
window.__intime = {
  version: VERSION,
  start(env) {
    const host = env.host || premiereHost(env.require("premierepro"), env.require("fs"), async () => (await env.require("uxp").storage.localFileSystem.getDataFolder()).nativePath);
    host.version = env.hostVersion;
    return startUi(host, env);
  },
};
