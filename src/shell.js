// The part that is installed once. It starts the newest working copy of the panel:
// the one shipped in the package, or one downloaded later into the plugin's data folder.
// Code is only ever written after its checksum has been verified (see update.js).
export const SHELL = 1;                       // raise it when an update needs a new package
const DIR = "plugin-data:/app";

export const newer = (a, b) => {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};

export function makeShell({ fs, bundled, env, run = (code) => new Function("window", code)(window), settle = 4000 }) {
  let live = null, state = {};
  const file = (v) => `${DIR}/${v}.js`;
  const save = () => fs.writeFile(`${DIR}/state.json`, JSON.stringify(state), { encoding: "utf-8" });
  const load = (code) => { window.__intime = null; run(code); const app = window.__intime; if (!app || !app.start) throw new Error("Aggiornamento non valido."); return app; };

  function start(app) {
    if (live) { try { live.stop(); } catch (e) { /* the old copy is going away anyway */ } live = null; }
    live = app.start({ ...env, shell: SHELL, install, updatedFrom: state.from || null, seenUpdate: async () => { delete state.from; await save(); } });
  }
  // A copy is trusted only once it has run for a few seconds: if it never gets there, the next start skips it.
  const confirm = () => setTimeout(async () => { if (state.trial) { delete state.trial; try { await save(); } catch (e) { /* tried again at the next start */ } } }, settle);

  async function install(version, code, from) {
    const app = load(code);                   // fails here if it can't even be read
    const before = state;
    try { await fs.mkdir(DIR); } catch (e) { /* it exists */ }
    await fs.writeFile(file(version), code, { encoding: "utf-8" });
    state = { version, trial: true, from };
    await save();
    try { start(app); } catch (e) {
      state = { ...before, bad: version }; await save();
      start(before.version ? load(await fs.readFile(file(before.version), { encoding: "utf-8" })) : bundled);
      throw e;
    }
    confirm();
    if (before.version && before.version !== version && fs.unlink) try { await fs.unlink(file(before.version)); } catch (e) { /* leftover file */ }
  }

  return async function boot() {
    try { state = JSON.parse(await fs.readFile(`${DIR}/state.json`, { encoding: "utf-8" })); } catch (e) { state = {}; }
    if (state.trial) { state = { bad: state.version }; try { await save(); } catch (e) { /* go on with the shipped copy */ } }
    if (state.version && newer(state.version, bundled.version)) {
      try { start(load(await fs.readFile(file(state.version), { encoding: "utf-8" }))); return state.version; }
      catch (e) { state = { bad: state.version }; try { await save(); } catch (x) { /* as above */ } }
    }
    start(bundled);
    return bundled.version;
  };
}
