// First-run guide: points at the real controls, one at a time.
const STEPS = [
  [null, "Benvenuto in In Time", "Ti dice quali tagli del video cadono sul beat della canzone e quali no. Sei passaggi e sai usarlo."],
  ["song", "Metti la canzone in timeline", "Trascinala su una traccia audio della sequenza, in WAV, AIFF o MP3. Qui compare il suo nome."],
  ["analyze", "Premi Trova i BPM", "Ascolta la canzone e disegna la griglia: battute, beat e step, come in FL Studio."],
  ["bpm", "Controlla il numero", "Se i BPM sono sbagliati scrivici sopra e premi Invio. ÷2 e ×2 se è la metà o il doppio. L'asta del metronomo è dritta quando sei sul beat."],
  ["time", "Verde va bene, rosso no", "Ogni riga verde è un taglio a tempo. Rosso con +3 vuol dire 3 fotogrammi in ritardo, −1 uno in anticipo. Clicca un taglio per andarci."],
  ["bar", "Correggi, se vuoi", "Correggi tutti sposta sul beat i tagli rossi. Finché non lo premi, In Time non tocca il montaggio. Per annullare: Ctrl+Z in Premiere (Cmd+Z su Mac)."],
  ["openSettings", "Il resto è qui", "Inizio della battuta, tolleranza, marker in Premiere, aggiornamenti. Per rivedere questi passaggi premi Guida."],
];
export function makeTour($, root, onEnd, tween) {
  let at = -1, was = null;
  // Frame and card glide from one control to the next.
  const glide = (to, animate) => {
    const from = was || { ...to, sx: to.x + 40, y: to.y + 14 };
    was = to;
    const put = (p) => {
      const v = (k) => Math.round(from[k] + (to[k] - from[k]) * p) + "px", spot = $("spot"), card = $("card");
      card.style.left = v("x"); card.style.top = v("y");
      spot.style.display = to.sw ? "block" : "none";
      if (to.sw) { const a = from.sw ? from : to, q = (k) => Math.round(a[k] + (to[k] - a[k]) * p) + "px"; spot.style.left = q("sx"); spot.style.top = q("sy"); spot.style.width = q("sw"); spot.style.height = q("sh"); }
    };
    if (animate) tween("tour", 320, put); else put(1);
  };
  const place = (animate) => {
    if (at < 0) return;
    const [id] = STEPS[at], card = $("card"), W = root.clientWidth, H = root.clientHeight;
    const w = Math.min(330, W - 20), h = card.offsetHeight || 140;
    card.style.width = w + "px";
    const target = id === "bpm" && !$("bpm").offsetWidth ? "analyze" : id;
    if (!target) return glide({ x: Math.round((W - w) / 2), y: Math.max(6, Math.round((H - h) / 2)), sx: 0, sy: 0, sw: 0, sh: 0 }, animate === true);
    const o = root.getBoundingClientRect(), r = $(target).getBoundingClientRect(), p = 5;
    const x = r.left - o.left - p, y = r.top - o.top - p, rw = r.width + 2 * p, rh = r.height + 2 * p;
    let left = x, top = y + rh + 8;
    if (top + h > H - 4) top = y - h - 8;                          // above
    if (top < 4) { top = Math.max(4, Math.min(H - h - 4, y)); left = x + rw + 8 + w <= W ? x + rw + 8 : x + rw - w - 14; }   // beside or inside
    glide({ x: Math.max(8, Math.min(W - w - 8, left)), y: top, sx: x, sy: y, sw: rw, sh: rh }, animate === true);
  };
  const show = (i) => {
    at = i;
    if (i < 0 || i >= STEPS.length) { at = -1; was = null; $("tour").style.display = "none"; onEnd(); return; }
    $("tour").style.display = "block";
    $("cardT").textContent = STEPS[i][1]; $("cardD").textContent = STEPS[i][2];
    $("cardN").textContent = i ? `${i} di ${STEPS.length - 1}` : "";
    $("tourNext").textContent = i === 0 ? "Iniziamo" : i === STEPS.length - 1 ? "Ho capito" : "Avanti";
    $("tourSkip").style.display = i === STEPS.length - 1 ? "none" : "block";
    place(true);
  };
  return { start: () => show(0), next: () => show(at + 1), end: () => show(-1), place, open: () => at >= 0 };
}
