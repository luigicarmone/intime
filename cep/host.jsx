// The half that runs inside Premiere for versions before 25.6 (CEP). ExtendScript is a 1999 JavaScript:
// no JSON, no array helpers, and chained ternaries are read wrongly. Ticks travel as strings.
var InTime = (function () {
  var TAG = "intime", self = { english: false };
  function T(it, en) { return self.english ? en : it; }

  function quote(s) {
    var out = "", i, c, h;
    s = String(s);
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c === 34 || c === 92) out += "\\" + s.charAt(i);
      else if (c < 32 || c > 126) { h = c.toString(16); while (h.length < 4) h = "0" + h; out += "\\u" + h; }
      else out += s.charAt(i);
    }
    return '"' + out + '"';
  }
  function write(v) {
    var out = [], i, k;
    if (v === null || v === undefined) return "null";
    if (typeof v === "number") return isFinite(v) ? String(v) : "null";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (v instanceof Array) { for (i = 0; i < v.length; i++) out.push(write(v[i])); return "[" + out.join(",") + "]"; }
    if (typeof v === "object") { for (k in v) if (v.hasOwnProperty(k)) out.push(quote(k) + ":" + write(v[k])); return "{" + out.join(",") + "}"; }
    return quote(v);
  }

  function sequence() {
    var s = app.project ? app.project.activeSequence : null;
    if (!s) throw new Error(T("Apri una sequenza in Premiere.", "Open a sequence in Premiere."));
    return s;
  }
  function same(id) {
    var s = sequence();
    if (String(s.sequenceID) !== id) throw new Error(T("La sequenza aperta \u00e8 cambiata: riprova.", "Another sequence is open now: try again."));
    return s;
  }
  function num(t) { return Number(t.ticks); }
  function time(ticks) { var t = new Time(); t.ticks = String(ticks); return t; }

  function readTrack(track, media) {
    var spans = [], items = [], i, c, p, id, m, speed;
    try { for (i = 0; i < track.transitions.numItems; i++) spans.push([String(track.transitions[i].start.ticks), String(track.transitions[i].end.ticks)]); } catch (e1) { /* not on this track */ }
    for (i = 0; i < track.clips.numItems; i++) {
      c = track.clips[i]; p = null; m = { path: "", end: null }; id = "";
      try { p = c.projectItem; } catch (e2) { /* made on the timeline */ }
      if (p) {
        id = String(p.nodeId);
        if (!media[id]) {
          try { m.path = String(p.getMediaPath() || ""); } catch (e3) { /* titles, nested sequences */ }
          try { m.end = String(p.getOutPoint().ticks); } catch (e4) { /* unknown */ }
          media[id] = m;
        }
        m = media[id];
      }
      speed = 1;
      try { speed = Number(c.getSpeed()); if (!isFinite(speed) || speed === 0 || Math.abs(speed - 1) < 0.0001) speed = 1; if (c.isSpeedReversed() == 1) speed = -speed; } catch (e5) { /* no speed */ }
      items.push({ start: String(c.start.ticks), end: String(c.end.ticks), "in": String(c.inPoint.ticks), speed: speed, name: String(c.name), mediaId: id, path: m.path, mediaEnd: m.end });
    }
    return { items: items, spans: spans };
  }

  // Little enough to be asked every few seconds: has anything been added, removed or opened?
  function pulse() {
    var s = app.project ? app.project.activeSequence : null, out, i;
    if (!s) return "";
    out = [s.sequenceID, s.end];
    for (i = 0; i < s.videoTracks.numTracks; i++) out.push("v" + s.videoTracks[i].clips.numItems);
    for (i = 0; i < s.audioTracks.numTracks; i++) out.push("a" + s.audioTracks[i].clips.numItems);
    return out.join(" ");
  }

  function snapshot() {
    var s = app.project ? app.project.activeSequence : null, video = [], audio = [], media = {}, i, format = 0, zero = "0";
    if (!s) return null;
    for (i = 0; i < s.videoTracks.numTracks; i++) video.push(readTrack(s.videoTracks[i], media));
    for (i = 0; i < s.audioTracks.numTracks; i++) audio.push(readTrack(s.audioTracks[i], media));
    try { format = Number(s.videoDisplayFormat); } catch (e1) { /* shown as non-drop */ }
    try { zero = String(s.zeroPoint); } catch (e2) { /* counted from zero */ }
    return { id: String(s.sequenceID), name: String(s.name), tpf: String(s.timebase), end: String(s.end), zero: zero, format: format, video: video, audio: audio };
  }

  // Which of a clip's edges move together depends on the version of Premiere, and Adobe doesn't say.
  // So: set, look at what happened, correct. True only if the clip ended up exactly as asked.
  function place(clip, want, tpf) {
    var round, near = function (a, b, frames) { return Math.abs(a - Number(b)) < tpf * frames; };
    for (round = 0; round < 4; round++) {
      if (!near(num(clip.start), want.start, 0.5)) clip.start = time(want.start);
      if (!want.still && !near(num(clip.inPoint), want["in"], 0.01)) clip.inPoint = time(want["in"]);
      if (!near(num(clip.end), want.end, 0.5)) clip.end = time(want.end);
      if (near(num(clip.start), want.start, 0.5) && near(num(clip.end), want.end, 0.5) && (want.still || near(num(clip.inPoint), want["in"], 0.75))) return true;
    }
    return false;
  }
  function find(track, was, tpf) {
    var i, c;
    for (i = 0; i < track.clips.numItems; i++) {
      c = track.clips[i];
      if (Math.abs(num(c.start) - Number(was.start)) < tpf / 2 && Math.abs(num(c.end) - Number(was.end)) < tpf / 2 && (was.still || Math.abs(num(c.inPoint) - Number(was["in"])) < tpf * 0.76)) return c;
    }
    throw new Error(T("La sequenza \u00e8 cambiata nel frattempo: riprova.", "The sequence has changed in the meantime: try again."));
  }

  // One cut. steps: one or two clips, the one that shrinks first: [{ was, want }].
  // If anything is not as asked, both clips are put back, in the opposite order.
  function cut(id, index, steps) {
    var s = same(id), track = s.videoTracks[index], tpf = Number(s.timebase), clips = [], i, ok = true, back = true, got = "", why = "";
    try { if (track.isLocked()) throw "locked"; } catch (e1) { if (e1 === "locked") throw new Error(T("La traccia V" + (index + 1) + " \u00e8 bloccata: sbloccala e riprova.", "Track V" + (index + 1) + " is locked: unlock it and try again.")); }
    for (i = 0; i < steps.length; i++) clips.push(find(track, steps[i].was, tpf));
    for (i = 0; i < steps.length && ok; i++) {
      try { ok = place(clips[i], steps[i].want, tpf); } catch (e2) { ok = false; why = String(e2); }
      if (!ok) try { got = write(steps[i]) + " -> " + [clips[i].start.ticks, clips[i].end.ticks, clips[i].inPoint.ticks].join(" ") + " " + why; } catch (e3) { got = why; }
    }
    if (ok) return { ok: true };
    for (i = steps.length - 1; i >= 0; i--) try { if (!place(clips[i], steps[i].was, tpf)) back = false; } catch (e4) { back = false; }
    return { ok: false, back: back, got: got };
  }

  function ours(s) {
    var out = [], m = s.markers.getFirstMarker(), n = Number(s.markers.numMarkers);
    while (m && n-- > 0) { if (String(m.comments) === TAG) out.push(m); m = s.markers.getNextMarker(m); }
    return out;
  }
  function clearMarkers(id) {
    var s = same(id), l = ours(s), i;
    for (i = 0; i < l.length; i++) s.markers.deleteMarker(l[i]);
    return l.length;
  }
  function addMarkers(id, list) {
    var s = same(id), i, m, before = Number(s.markers.numMarkers);
    for (i = 0; i < list.length; i++) {
      m = s.markers.createMarker(list[i].at);
      if (!m) throw new Error(T("Premiere non ha creato il marker a " + list[i].at + " secondi.", "Premiere didn't create the marker at " + list[i].at + " seconds."));
      m.name = list[i].name; m.comments = TAG;
      try { m.setColorByIndex(list[i].color); } catch (e1) { try { m.setColorByIndex(list[i].color, i); } catch (e2) { /* stays green */ } }
    }
    return Number(s.markers.numMarkers) - before;
  }

  var api = {
    snapshot: snapshot, pulse: pulse, cut: cut, clearMarkers: clearMarkers, addMarkers: addMarkers,
    markerCount: function (id) { return ours(same(id)).length; },
    seek: function (id, ticks) { same(id).setPlayerPosition(ticks); return true; },
    playhead: function (id) { return String(same(id).getPlayerPosition().ticks); },
    version: function () { return String(app.version); }
  };
  self.call = function (name, args) {
    try { return write({ value: api[name].apply(null, args) }); }
    catch (e) { return write({ error: String((e && e.message) || e), line: (e && e.line) || 0 }); }
  };
  return self;
})();
