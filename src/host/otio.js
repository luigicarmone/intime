// Reads the timeline that Premiere exports as OpenTimelineIO: the whole sequence with one request.
import { T } from "../i18n.js";
import { TICKS } from "../core/grid.js";
const STILL = /\.(png|jpe?g|tiff?|psd|gif|bmp|webp)$/i;
const ticks = (t) => Math.round(t.value * TICKS / t.rate);

// file:///Users/a%20b.wav, file:///C:/a.wav, file://server/share/a.wav
export function pathOf(url) {
  if (!url) return "";
  let p = url.replace(/^file:\/\/(localhost(?=\/))?/i, "");
  if (p === url) return url;
  try { p = decodeURIComponent(p); } catch (e) { /* a name with a bare % */ }
  if (/^\/[a-z]:/i.test(p)) return p.slice(1);
  return p.startsWith("/") ? p : "//" + p;
}

// And back: a path as Premiere gives it, to an address that an image or a video can open.
export function urlOf(path) {
  if (/^data:/.test(path)) return path;
  const p = path.replace(/^\\\\\?\\(UNC\\)?/, (m, unc) => (unc ? "\\\\" : "")).replace(/\\/g, "/");
  const code = p.split("/").map((s, i) => (/^[a-z]:$/i.test(s) && i < 2 ? s : encodeURIComponent(s))).join("/");
  return p.startsWith("//") ? "file:" + code : p.startsWith("/") ? "file://" + code : "file:///" + code;
}

export function readOtio(text) {
  const doc = JSON.parse(text.replace(/^\uFEFF/, "")), video = [], audio = [];
  let rate = doc.global_start_time && doc.global_start_time.rate, end = 0;
  for (const tr of doc.tracks.children) {
    const items = [];
    let at = 0, prev = null, joint = false;       // at: in ticks, where the next element starts
    for (const c of tr.children) {
      const kind = c.OTIO_SCHEMA.split(".")[0];
      if (kind === "Transition") { if (prev) prev.transEnd = true; joint = true; continue; }
      if (!c.source_range) throw new Error(T(`Elemento senza durata: ${kind}`, `Element without a duration: ${kind}`));
      const { start_time: from, duration } = c.source_range, start = at;
      rate = rate || duration.rate;
      at += ticks(duration);
      if (kind === "Gap") { prev = null; joint = false; continue; }
      const ref = (c.media_references && c.media_references[c.active_media_reference_key || "DEFAULT_MEDIA"]) || {}, all = ref.available_range;
      const path = pathOf(ref.target_url), still = !path || STILL.test(path);
      // Source times may start from the camera timecode: here they start from the beginning of the file.
      const first = ticks(from) - (all ? ticks(all.start_time) : 0);
      const warp = (c.effects || []).filter((e) => /TimeWarp|FreezeFrame|TimeEffect/.test(e.OTIO_SCHEMA));
      const speed = warp.reduce((s, e) => s * (e.time_scalar === undefined ? 0 : e.time_scalar), 1);
      prev = { start, end: at, in: first, out: first + at - start, speed, name: c.name, path, mediaId: path || c.name, still, mediaEnd: still || !all ? null : ticks(all.duration), transStart: joint, transEnd: false };
      joint = false;
      items.push(prev);
    }
    end = Math.max(end, ...items.map((i) => i.end));
    const list = tr.kind === "Audio" ? audio : video;
    list.push({ index: list.length, items, blind: 0 });
  }
  if (!rate) throw new Error(T("Sequenza senza fotogrammi al secondo.", "Sequence without a frame rate."));
  const zero = doc.global_start_time ? Math.round(doc.global_start_time.value) : 0;   // frame number of the start timecode
  return { tpf: Math.round(TICKS / rate), zero, end, video, audio };
}
