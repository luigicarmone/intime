// One frame of a clip, read straight from its file. Premiere is not involved: it could export the frame,
// but it shows a notice for each one.
import { T } from "../i18n.js";
import { urlOf } from "../host/otio.js";

export function picture(box) {
  let now = "", url = "", el = null, video = null, wanted = 0;
  const clear = () => { if (video) { try { video.pause(); video.src = ""; } catch (e) { /* going away */ } } el = video = null; url = ""; box.innerHTML = ""; };
  const say = (t) => { clear(); const d = document.createElement("div"); d.className = "none"; d.textContent = t; box.appendChild(d); };
  // The whole picture inside the box, vertical videos included.
  function fit(el, w, h) {
    const W = box.clientWidth, H = box.clientHeight;
    if (!w || !h || !W || !H) return;
    const k = Math.min(W / w, H / h);
    const a = Math.round(w * k) + "px", b = Math.round(h * k) + "px";
    if (el.style.width !== a) el.style.width = a;
    if (el.style.height !== b) el.style.height = b;
  }
  // el, not box.firstChild: UXP may leave an empty text node there.
  const refit = () => { if (el && el.size) fit(el.node, ...el.size()); };

  // Right size, right moment. UXP loads a video again, from its start, whenever it comes back into view.
  function settle() {
    refit();
    if (!video || !el.size) return;
    const goal = Math.max(0, video.duration > 0 ? Math.min(wanted, video.duration - 0.001) : wanted);
    if (Math.abs(video.currentTime - goal) > 0.005) video.currentTime = goal;
  }

  // item: a clip of the snapshot, or null; at: seconds from the beginning of its file
  function show(item, at) {
    const key = item ? `${item.path} ${at}` : "vuoto";
    if (key === now) return settle();
    now = key;
    wanted = at;
    if (!item) return say(T("Niente clip", "No clip"));
    if (!item.path) return say(T("Titolo o sequenza: nessuna anteprima", "Title or sequence: no preview"));
    const src = urlOf(item.path);
    if (video && src === url) return settle();      // same file: only another moment of it
    clear(); url = src;
    const node = document.createElement(item.still ? "img" : "video"), mine = el = { node, size: null };
    const lost = () => { if (el === mine) say(T("Anteprima non disponibile per questo formato", "No preview for this format")); };
    node.addEventListener("error", lost);
    if (item.still) node.addEventListener("load", () => { mine.size = () => [node.naturalWidth, node.naturalHeight]; if (el === mine) refit(); });
    else {
      video = node; node.muted = true; node.preload = "auto";
      for (const e of ["loadedmetadata", "loadeddata"]) node.addEventListener(e, () => { mine.size = () => [node.videoWidth, node.videoHeight]; if (el === mine) settle(); });
      node.addEventListener("seeked", () => { if (el === mine) refit(); });
      setTimeout(() => { if (!mine.size) lost(); }, 6000);
    }
    box.appendChild(node); node.src = src;
    if (node.load) node.load();
  }
  return { show, refit, stop: clear };
}
