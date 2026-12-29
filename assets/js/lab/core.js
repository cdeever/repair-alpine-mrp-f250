// =============================================================================
// AmpLab: the framework behind the book's interactive labs
// =============================================================================
// Grew out of vcs-anim.js in the Atari VCS book. That version plays a scene; this one runs
// a model. A lab states its controls, computes a result from them, and draws the result.
// Zero dependencies, no build step. See README.md in this folder for how to add a lab.
//
//   AmpLab.register("name", {
//     controls: [{ id, type: "range"|"select"|"check", label, value, ... }],
//     presets:  [{ id, label, set: { control: value } }],     set can be a function of p
//     readouts: [{ id, label, hint }],
//     seconds:  6,                              one cycle at normal speed
//     height:   (width) => pixels,
//     compute:  (p) => result,                  only when a control changes
//     read:     (result, p) => ({ id: text }),  the numbers under the drawing
//     describe: (result, p) => text,            for screen readers
//     draw:     (g, result, phase, p, turns, extra) => {},
//     transport: false,                         for a lab with no cycle to play
//     setup:    (api) => extra                  for a lab with parts of its own, such as sound;
//                                               extra.changed(result, p) runs after compute
//                                               extra.advance(seconds) runs before each frame while live,
//                                               and the readouts follow it
//                                               extra.preset(preset) runs when its button is pressed
//                                               extra.restart(linked) runs on Reset, and for a link
//   });
// =============================================================================
(function () {
  "use strict";
  if (window.AmpLab) return;

  var labs = {}, mounted = [];
  var FONT = "Helvetica, Arial, sans-serif";
  var dark = window.matchMedia("(prefers-color-scheme: dark)");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  // --- Units ------------------------------------------------------------------
  var PREFIX = [[1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"]];
  // Engineering notation: eng(0.0118, "A") is "11.8 mA". Below floor it reads "0 A".
  function eng(x, unit, digits, floor) {
    if (!isFinite(x)) return "—";
    var a = Math.abs(x);
    if (a < (floor || 1e-9)) return "0 " + unit;
    for (var k = 0; k < PREFIX.length - 1; k++) if (a >= PREFIX[k][0] * 0.9995) break;
    var v = x / PREFIX[k][0], d = digits || 3;
    var places = Math.max(0, d - 1 - Math.floor(Math.log10(Math.abs(v)) + 1e-3));
    return v.toFixed(Math.min(places, d)).replace("-", "−") + " " + PREFIX[k][1] + unit;
  }

  // --- Colors: from the page, so both themes work --------------------------------
  function palette() {
    var cs = getComputedStyle(document.documentElement), d = dark.matches;
    function v(name, or) { return (cs.getPropertyValue(name) || "").trim() || or; }
    return {
      ink: v("--body-font-color", d ? "#e5e7eb" : "#111827"), muted: v("--text-muted", "#64748b"),
      grid: v("--border-color", "#e2e8f0"), card: v("--bg-card", d ? "#1e1e2e" : "#ffffff"),
      blue: d ? "#60a5fa" : "#2563eb", red: d ? "#f87171" : "#dc2626", green: d ? "#4ade80" : "#16a34a",
    };
  }

  // --- Drawing helpers, passed to draw() as g --------------------------------------
  function Pen(ctx) { this.ctx = ctx; this.w = 0; this.h = 0; this.c = palette(); }
  Pen.prototype.text = function (s, x, y, o) {
    o = o || {};
    var c = this.ctx;
    c.font = (o.bold ? "600 " : "") + (o.size || 12) + "px " + FONT;
    c.fillStyle = o.color || this.c.ink;
    c.textAlign = o.align || "left";
    c.textBaseline = o.base || "alphabetic";
    c.fillText(s, x, y);
  };
  Pen.prototype.line = function (pts, o) {
    o = o || {};
    var c = this.ctx;
    c.beginPath();
    pts.forEach(function (p, k) { if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    c.strokeStyle = o.color || this.c.ink;
    c.lineWidth = o.width || 1.5;
    c.setLineDash(o.dash || []);
    c.lineJoin = "round";
    c.stroke();
    c.setLineDash([]);
  };
  // Charge moving along a wire. offset is in pixels; make it proportional to the charge passed.
  Pen.prototype.flow = function (pts, offset, o) {
    var c = this.ctx, gap = o.gap || 18, left = ((offset % gap) + gap) % gap;
    c.fillStyle = this.c.card; c.strokeStyle = o.color; c.lineWidth = 1.6;
    for (var k = 1; k < pts.length; k++) {
      var dx = pts[k][0] - pts[k - 1][0], dy = pts[k][1] - pts[k - 1][1], len = Math.hypot(dx, dy), d = left;
      for (; d < len; d += gap) {
        c.beginPath();
        c.arc(pts[k - 1][0] + dx * d / len, pts[k - 1][1] + dy * d / len, o.radius || 2.6, 0, 7);
        c.fill(); c.stroke();
      }
      left = d - len;
    }
  };
  // A waveform panel. b: {x,y,w,h}; o: { title, note, lo, hi, unit, from, to, phase, series: [{ y, color, dash, name }] }
  // from and to are phases, 0 to 1, so every panel can show the same window.
  Pen.prototype.plot = function (b, o) {
    var c = this.ctx, C = this.c, self = this;
    var top = b.y + 18, h = b.h - 18, span = o.hi - o.lo;
    var Y = function (v) { return top + h * (o.hi - v) / span; };
    var X = function (f) { return b.x + b.w * (f - o.from) / (o.to - o.from); };
    this.text(o.title, b.x, b.y + 11, { bold: true });
    if (o.note) this.text(o.note, b.x + b.w, b.y + 11, { align: "right", color: C.muted, size: 11 });
    c.strokeStyle = C.grid; c.lineWidth = 1; c.strokeRect(b.x, top, b.w, h);
    if (o.lo < 0 && o.hi > 0) this.line([[b.x, Y(0)], [b.x + b.w, Y(0)]], { color: C.muted, width: 0.8 });
    c.save();
    c.beginPath(); c.rect(b.x, top, b.w, h); c.clip();
    o.series.forEach(function (s) {
      var n = s.y.length, k0 = Math.floor(o.from * n), k1 = Math.ceil(o.to * n);
      var step = Math.max(1, Math.floor((k1 - k0) / (2 * b.w)));
      c.beginPath();
      for (var k = k0; k <= k1; k += step) {
        var px = X(k / n), py = Y(s.y[((k % n) + n) % n]);
        if (k === k0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.strokeStyle = s.color; c.lineWidth = s.width || 1.8; c.setLineDash(s.dash || []); c.stroke(); c.setLineDash([]);
    });
    c.restore();
    if (o.phase >= o.from && o.phase <= o.to) {
      this.line([[X(o.phase), top], [X(o.phase), top + h]], { color: C.muted, width: 1, dash: [3, 3] });
      o.series.forEach(function (s) {
        var n = s.y.length, v = s.y[Math.floor(o.phase * n) % n];
        if (v < o.lo || v > o.hi) return;
        c.beginPath(); c.arc(X(o.phase), Y(v), 3.2, 0, 7); c.fillStyle = s.color; c.fill();
      });
    }
    // The limits of the scale, on a patch of background so that a trace cannot hide them.
    [[o.hi, top + 12], [o.lo, top + h - 4]].forEach(function (m) {
      if (Math.abs(m[0]) < 0.1 * span) return;           // just below zero: the zero line says enough
      var s = eng(m[0], o.unit, 2);
      c.font = "10.5px " + FONT; c.globalAlpha = 0.85; c.fillStyle = C.card;
      c.fillRect(b.x + 2, m[1] - 10, c.measureText(s).width + 4, 13); c.globalAlpha = 1;
      self.text(s, b.x + 4, m[1], { size: 10.5, color: C.muted });
    });
    var x = b.x + b.w - 5;
    o.series.slice().reverse().forEach(function (s) {
      if (!s.name) return;
      self.text(s.name, x, top + 12, { size: 11, align: "right", color: s.color });
      x -= c.measureText(s.name).width + 10;
    });
  };

  // --- Page elements -------------------------------------------------------------
  function el(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  function mount(host) {
    if (host.__lab) return;
    var name = host.getAttribute("data-lab"), def = labs[name];
    if (!def) { host.textContent = "This lab could not be loaded: " + name; return; }
    host.__lab = true;
    host.textContent = "";

    var p = {}, inputs = {}, outputs = {}, result = null;
    var phase = 0, turns = 0, speed = 1, playing = !still.matches, visible = true, last = null, asked = false;

    function defaults() { def.controls.forEach(function (c) { p[c.id] = c.value; }); }
    defaults();

    // Presets first: they are the quickest way in.
    var presets = el("div", "lab-row lab-presets", "", host), buttons = [];
    (def.presets || []).forEach(function (s) {
      var b = el("button", "lab-button", s.label, presets);
      b.type = "button";
      b.addEventListener("click", function () { Object.assign(p, wanted(s)); if (extra && extra.preset) extra.preset(s); changed(); });
      buttons.push([b, s]);
    });

    var canvas = el("canvas", "lab-canvas", "", host), g = new Pen(canvas.getContext("2d"));
    canvas.setAttribute("role", "img");

    var cyclic = def.transport !== false, extra = null, live = false;
    if (!cyclic) playing = false;
    var transport = el("div", "lab-row", "", host);
    var play = el("button", "lab-button lab-play", "", transport); play.type = "button";
    var reset = el("button", "lab-button", "Reset", transport); reset.type = "button";
    function slider(parent, label, min, max, step, value) {
      var w = el("label", "lab-control", "", parent);
      el("span", "", label, w);
      var i = el("input", "", "", w);
      i.type = "range"; i.min = min; i.max = max; i.step = step; i.value = value;
      return i;
    }
    var scrub = slider(transport, "Position in the cycle", 0, 1, 0.001, 0);
    var pace = slider(transport, "Speed", -3, 1.6, 0.1, 0);          // powers of two
    if (!cyclic) [play, scrub.parentNode, pace.parentNode].forEach(function (e) { e.remove(); });

    var knobs = el("div", "lab-row lab-knobs", "", host);
    def.controls.forEach(function (c) {
      var i, w;
      if (c.type === "select") {
        w = el("label", "lab-control", "", knobs); el("span", "", c.label, w); i = el("select", "", "", w);
        c.options.forEach(function (o) { var e = el("option", "", o[1], i); e.value = o[0]; });
      } else if (c.type === "check") {
        w = el("label", "lab-control lab-check", "", knobs); i = el("input", "", "", w); i.type = "checkbox"; el("span", "", c.label, w);
      } else {
        i = slider(knobs, c.label, c.min, c.max, c.step, c.value);
        outputs[c.id] = el("output", "", "", i.parentNode);
      }
      i.addEventListener(c.type === "range" ? "input" : "change", function () {
        var v = c.type === "check" ? i.checked : +i.value;
        if (c.type === "select") keeping(function () { p[c.id] = v; }); else { p[c.id] = v; changed(); }
      });
      inputs[c.id] = i;
    });

    var table = el("dl", "lab-readouts", "", host), cells = {};
    def.readouts.forEach(function (r) {
      var d = el("div", "", "", table);
      el("dt", "", r.label, d);
      cells[r.id] = el("dd", "", "", d);
      if (r.hint) d.title = r.hint;
    });

    function wanted(s) { return typeof s.set === "function" ? s.set(p) : s.set; }
    // Make a change, and if a preset was in force, keep it in force under the new conditions.
    function keeping(change) {
      var on = (def.presets || []).filter(function (s) { return typeof s.set === "function" && same(wanted(s)); })[0];
      change();
      if (on) Object.assign(p, wanted(on));
      changed();
    }
    function same(set) { return Object.keys(set).every(function (k) { return Math.abs(p[k] - set[k]) < 1e-9; }); }

    // Many slider events can arrive in one frame, so the model runs once, just before drawing.
    function changed() { result = null; paintSoon(); }
    function paintSoon() { if (!asked) { asked = true; requestAnimationFrame(tick); } }

    function recompute() {
      result = def.compute(p);
      def.controls.forEach(function (c) {
        if (c.type === "check") inputs[c.id].checked = !!p[c.id]; else inputs[c.id].value = p[c.id];
        if (outputs[c.id]) {
          outputs[c.id].textContent = c.format ? c.format(p[c.id], p) : p[c.id];
          inputs[c.id].setAttribute("aria-valuetext", outputs[c.id].textContent);
        }
      });
      buttons.forEach(function (b) { b[0].setAttribute("aria-pressed", same(wanted(b[1]))); });
      write();
      canvas.setAttribute("aria-label", def.describe(result, p));
      if (extra && extra.changed) extra.changed(result, p);
    }

    function write() {
      var text = def.read(result, p);
      Object.keys(cells).forEach(function (k) { cells[k].textContent = text[k]; });
    }

    function size() {
      var w = canvas.parentNode.clientWidth - 26, h = def.height(w), r = window.devicePixelRatio || 1;
      if (w <= 0 || (g.w === w && g.h === h && canvas.width === Math.round(w * r))) return;
      g.w = w; g.h = h;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
      g.ctx.setTransform(r, 0, 0, r, 0, 0);
    }

    function tick(now) {
      asked = false;
      var moving = (playing || live) && visible, passed = last === null ? 0 : Math.min(0.1, (now - last) / 1000);
      if (playing && visible && passed) {
        var next = phase + passed * speed / (def.seconds || 6);
        turns += Math.floor(next); phase = next - Math.floor(next);
        scrub.value = phase;
      }
      last = moving ? now : null;
      if (!result) recompute();
      if (live && extra && extra.advance) { extra.advance(passed, p); write(); }
      size();
      g.ctx.clearRect(0, 0, g.w, g.h);
      def.draw(g, result, phase, p, turns, extra);
      if ((playing || live) && visible) paintSoon();
    }

    function setPlaying(on) { playing = on; last = null; play.textContent = on ? "Pause" : "Play"; paintSoon(); }
    play.addEventListener("click", function () { setPlaying(!playing); });
    scrub.addEventListener("input", function () { phase = Math.min(0.9999, +scrub.value); turns = 0; setPlaying(false); });
    pace.addEventListener("input", function () { speed = Math.pow(2, +pace.value); });
    reset.addEventListener("click", function () {
      defaults(); if (extra && extra.restart) extra.restart(false);
      phase = turns = 0; speed = 1; pace.value = scrub.value = 0; changed(); setPlaying(cyclic && !still.matches);
    });

    new ResizeObserver(paintSoon).observe(host);
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; last = null; paintSoon(); }).observe(host);
    dark.addEventListener("change", function () { g.c = palette(); paintSoon(); });

    if (def.setup) extra = def.setup({
      params: p, canvas: canvas, worklet: host.getAttribute("data-worklet"),
      row: function () { return transport; },
      button: function (label, row) { var b = el("button", "lab-button", label, row); b.type = "button"; return b; },
      result: function () { if (!result) recompute(); return result; },
      changed: changed, keeping: keeping, repaint: paintSoon,
      write: function () { if (result) write(); },            // refresh the numbers, without the model
      live: function (on) { live = on; paintSoon(); },       // redraw every frame while something runs
    });

    if (!cyclic) transport.appendChild(reset);               // last in the row

    mounted.push({
      name: name, host: host,
      // Settings from a link. Anything unknown or out of range is ignored or clamped.
      // It starts from the defaults, so a link always sets up the same experiment.
      apply: function (q) {
        defaults();
        settings();                                          // first, because a preset can depend on them
        (def.presets || []).forEach(function (s) { if (s.id === q.get("preset")) Object.assign(p, wanted(s)); });
        settings();
        function settings() { def.controls.forEach(function (c) {
          if (!q.has(c.id)) return;
          var v = parseFloat(q.get(c.id));
          if (!isFinite(v)) return;
          if (c.type === "check") p[c.id] = !!v;
          else if (c.type === "select") { if (c.options.some(function (o) { return o[0] === v; })) p[c.id] = v; }
          else p[c.id] = Math.min(c.max, Math.max(c.min, v));
        }); }
        if (cyclic && q.has("phase")) { phase = Math.min(0.9999, Math.max(0, parseFloat(q.get("phase")) || 0)); scrub.value = phase; turns = 0; setPlaying(false); }
        if (extra && extra.restart) extra.restart(true);
        changed();
      },
    });
    setPlaying(playing);
  }

  // Links such as #lab=push-pull&preset=none set up an experiment from the text.
  function fromHash(scroll) {
    var q = new URLSearchParams(window.location.hash.slice(1));
    mounted.forEach(function (m) {
      if (m.name !== q.get("lab")) return;
      m.apply(q);
      if (scroll) m.host.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "nearest" });
    });
  }

  window.AmpLab = { register: function (name, def) {
    // Links use these words themselves, so a control with the same name would be set by accident.
    def.controls.forEach(function (c) { if (/^(lab|preset|phase)$/.test(c.id)) throw new Error(name + ": a control cannot be called " + c.id); });
    labs[name] = def;
  }, eng: eng };
  function start() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-lab]"), mount);
    fromHash(true);
    // A click repeats the experiment even when the address does not change.
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#lab="]');
      if (a && a.hash === window.location.hash && a.pathname === window.location.pathname) { e.preventDefault(); fromHash(true); }
    });
    window.addEventListener("hashchange", function () { fromHash(true); });
  }
  // Scripts are deferred, so every lab on the page has registered by this event.
  document.addEventListener("DOMContentLoaded", start);
})();
