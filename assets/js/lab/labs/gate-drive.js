// Lab: a two-channel oscilloscope on the gate drive, FETs removed, for Phase 5 of the test plan.
// The drawing is a panel of 350 by 175 units for each side, then two scope screens.
(function () {
  "use strict";
  var M = window.AlpineModels.gatedrive, eng = window.AmpLab.eng, W = 350, H = 175, US = 1e-6;
  // Probe points: trace, name, side (0 A, 1 B), x, y
  var POINTS = [["pin9", "IC920 pin 9", 0, 66, 66], ["busA", "Gate bus A", 0, 226, 66], ["q903", "Q903 gate pad", 0, 306, 40], ["q905", "Q905 gate pad", 0, 306, 100],
    ["pin10", "IC920 pin 10", 1, 66, 66], ["busB", "Gate bus B", 1, 226, 66], ["q904", "Q904 gate pad", 1, 306, 40], ["q906", "Q906 gate pad", 1, 306, 100], ["pin4", "IC920 pin 4 (soft start)", 0, 66, 128]];
  var choices = POINTS.map(function (q, k) { return [k, q[1]]; });
  var LEVEL = new Float64Array(M.N).fill(M.ON);
  function narrow(w) { return w < 560; }
  function place(w, q) { var s = narrow(w) ? w / W : w / (2 * W); return { x: s * (q[3] + (narrow(w) ? 0 : q[2] * W)), y: s * (q[4] + (narrow(w) ? q[2] * H : 0)) }; }
  function top(w) { return narrow(w) ? 2 * H * w / W : H * w / (2 * W); }
  function us(x) { return (x / US).toFixed(2) + " µs"; }

  window.AmpLab.register("gate-drive", {
    transport: false,
    controls: [
      { id: "fault", type: "select", label: "Fault on side A", value: 0, options: [[0, "None"], [1, "Q901 dead"], [2, "R909 open"], [3, "D901 or R905 open"], [4, "IC920 pin 9 dead"], [5, "C926 open"]] },
      { id: "load", type: "select", label: "On the gate pads", value: 0, options: [[0, "Nothing (FETs out)"], [1, "10 nF on Q903 and Q904"], [2, "All four FET gates"]] },
      { id: "ch1", type: "select", label: "Channel 1", value: 2, options: choices },
      { id: "ch2", type: "select", label: "Channel 2", value: 6, options: choices },
      { id: "vcc", type: "range", label: "Supply", min: 8, max: 16, step: 0.1, value: 14.4, format: function (v) { return v.toFixed(1) + " V"; } },
      { id: "since", type: "range", label: "Time since REM on", min: 0, max: 5, step: 0.05, value: 5, format: function (v) { return v.toFixed(2) + " s"; } },
      { id: "dead", type: "range", label: "Dead time of IC920", min: 0.4, max: 1.6, step: 0.05, value: 1.1, format: function (v) { return v.toFixed(2) + " µs"; } },
    ],
    readouts: [
      { id: "peak", label: "Channel 1, highest" }, { id: "mean", label: "Channel 1 on a DC meter" },
      { id: "fall", label: "Channel 1, time to fall below 2.5 V", hint: "Counted from the moment that IC920 ends the pulse" },
      { id: "both", label: "Both sides above 2.5 V, each cycle" },
    ],
    height: function (w) { return Math.round(top(w) + 370); },
    compute: function (p) {
      var r = M.run({ vcc: p.vcc, dead: p.dead * US, fault: M.FAULTS[p.fault], load: p.load, seconds: p.since });
      r.both = M.overlap(r.w, M.ON);
      return r;
    },
    read: function (r, p) {
      var q = POINTS[p.ch1], y = r.w[q[0]], pk = M.peak(y), f = q[0] === "pin4" || !r.on ? NaN : M.fall(y, r.on + q[2] * M.PERIOD / 2, M.ON);
      return { peak: pk < 0.05 ? "0 V" : pk.toFixed(1) + " V", mean: Math.max(0, M.mean(y)).toFixed(1) + " V", fall: isFinite(f) ? us(f) : isNaN(f) ? "—" : "never does", both: r.both ? us(r.both) : "never" };
    },
    describe: function (r, p) {
      var t = this.read(r, p);
      return "Schematic of the gate drive with probe points, and two scope screens. Channel 1 is on " + POINTS[p.ch1][1] + " and peaks at " + t.peak + ". Channel 2 is on " + POINTS[p.ch2][1] + ". Both sides are above 2.5 volts at once: " + t.both + ".";
    },
    setup: function (api) {
      var p = api.params, second = false, which = api.button("", api.row());
      function label() { which.textContent = "A tap moves channel " + (second ? 2 : 1); }
      which.addEventListener("click", function () { second = !second; label(); }); label();
      api.canvas.style.cursor = "pointer";
      api.canvas.addEventListener("click", function (e) {
        var box = api.canvas.getBoundingClientRect(), best = 20, hit = -1;
        POINTS.forEach(function (q, k) { var at = place(box.width, q), d = Math.hypot(at.x - (e.clientX - box.left), at.y - (e.clientY - box.top)); if (d < best) { best = d; hit = k; } });
        if (hit < 0) return;
        if (second) p.ch2 = hit; else p.ch1 = hit;
        api.changed();
      });
      return {};
    },
    draw: function (g, r, phase, p) {
      circuit(g, p);
      var y = top(g.w) + 6, C = g.c;
      screen(g, { x: 0, y: y, w: g.w, h: 170 }, "One cycle: 22.4 µs, 44.5 kHz", -0.04, 1.04, r, p);
      var end = (r.on || M.TOSC) / M.PERIOD, d = US / M.PERIOD;
      screen(g, { x: 0, y: y + 185, w: g.w, h: 170 }, "Where side A turns off, magnified: 4 µs", end - 0.5 * d, end + 3.5 * d, r, p);
      if (r.on === 0) g.text("Pin 4 is still too high: no pulses yet.", g.w / 2, y + 95, { align: "center", bold: true, color: C.muted });
    },
  });

  function screen(g, b, title, from, to, r, p) {
    var C = g.c, c = g.ctx, X = function (f) { return b.x + b.w * (f - from) / (to - from); }, w = r.w, k, a = null;
    // Shade the time when both sides are on
    c.fillStyle = C.red; c.globalAlpha = 0.16;
    var k0 = Math.floor(from * M.N), k1 = Math.ceil(to * M.N);
    for (k = k0; k <= k1 + 1; k++) {
      var i = ((k % M.N) + M.N) % M.N, on = k <= k1 && Math.max(w.q903[i], w.q905[i]) > M.ON && Math.max(w.q904[i], w.q906[i]) > M.ON;
      if (on && a === null) a = k;
      if (!on && a !== null) { var x0 = Math.max(b.x, X(a / M.N)), x1 = Math.min(b.x + b.w, X(k / M.N)); c.fillRect(x0, b.y + 18, x1 - x0, b.h - 18); a = null; }
    }
    c.globalAlpha = 1;
    g.plot(b, { title: title, note: narrow(g.w) ? "" : "dashed: 2.5 V, where the FETs conduct", lo: -1, hi: 16, unit: "V", from: from, to: to, phase: -1, series: [
      { y: LEVEL, color: C.muted, width: 1, dash: [4, 4] }, { y: w[POINTS[p.ch2][0]], color: C.red, name: "2" }, { y: w[POINTS[p.ch1][0]], color: C.blue, name: "1" }] });
  }

  function circuit(g, p) {
    var C = g.c, c = g.ctx, n = narrow(g.w), s = n ? g.w / W : g.w / (2 * W), bad = M.FAULTS[p.fault];
    [["A", "9", "R901", "C907", "R905", "D901", "Q901", "R903", "R909", "R911", "Q903", "Q905"], ["B", "10", "R902", "C908", "R906", "D902", "Q902", "R904", "R910", "R912", "Q904", "Q906"]].forEach(function (z, side) {
      var A = side === 0;
      c.save(); c.scale(s, s); c.translate(n ? 0 : side * W, n ? side * H : 0);
      function col(on) { return A && on ? C.red : C.ink; }
      function wire(pts, o) { g.line(pts, Object.assign({ width: 1.3 }, o)); }
      function name(t, x, y, o) { g.text(t, x, y, Object.assign({ size: 10 }, o)); }
      function ground(x, y) { wire([[x - 7, y], [x + 7, y]], { width: 1.6 }); wire([[x - 3, y + 4], [x + 3, y + 4]], { width: 1.6 }); }
      function box(x, y, w, h, k) { c.fillStyle = C.card; c.strokeStyle = k || C.ink; c.lineWidth = 1.3; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); }
      name("Side " + z[0], 6, 16, { bold: true, size: 12 });
      box(6, 48, 42, A ? 92 : 40); name("IC920", 27, A ? 98 : 64, { align: "center", bold: true }); name("pin " + z[1], 27, A ? 70 : 78, { align: "center", color: col(bad === "pin9") });
      if (A) { name("pin 4", 27, 131, { align: "center" }); wire([[48, 128], [66, 128]]); name("soft start", 74, 141, { color: C.muted }); name("C926, R928", 74, 152, { color: col(bad === "c926") }); }
      wire([[48, 66], [128, 66]]);
      // R901 and C907 share one drawn branch
      wire([[92, 66], [92, 92]]); box(87, 76, 10, 24); wire([[92, 100], [92, 108]]); ground(92, 108); name(z[2], 84, 86, { align: "right" }); name(z[3], 84, 97, { align: "right" });
      box(112, 61, 26, 10, col(bad === "d901")); name(z[4], 125, 55, { align: "center", color: col(bad === "d901") });
      wire([[138, 66], [240, 66]]);
      c.fillStyle = C.card; c.strokeStyle = col(bad === "d901"); c.lineWidth = 1.4; c.beginPath(); c.moveTo(152, 60); c.lineTo(152, 72); c.lineTo(163, 66); c.closePath(); c.fill(); c.stroke(); wire([[163, 60], [163, 72]], { width: 1.8, color: col(bad === "d901") });
      name(z[5], 158, 55, { align: "center", color: col(bad === "d901") });
      // Q901: emitter up to the bus, base from the pin, collector to ground
      var q = col(bad === "q901");
      wire([[106, 66], [106, 118], [171, 118]]);
      c.beginPath(); c.arc(182, 118, 14, 0, 7); c.fillStyle = C.card; c.fill(); c.strokeStyle = bad === "q901" && A ? C.red : C.muted; c.lineWidth = 1; c.stroke();
      wire([[171, 118], [175, 118]], { color: q }); wire([[175, 109], [175, 127]], { width: 2.4, color: q }); wire([[175, 114], [184, 105], [184, 66]], { color: q }); wire([[175, 122], [184, 131], [184, 146]], { color: q }); ground(184, 146);
      c.beginPath(); c.moveTo(176, 113); c.lineTo(183, 111.5); c.lineTo(178.5, 106.5); c.closePath(); c.fillStyle = q; c.fill();
      name(z[6], 200, 138, { bold: true, color: q });
      wire([[226, 66], [226, 118]]); box(221, 82, 10, 24); ground(226, 118); name(z[7], 217, 92, { align: "right" }); name("470 Ω", 217, 103, { align: "right", color: C.muted });
      wire([[240, 40], [240, 100]]); wire([[240, 40], [306, 40]]); wire([[240, 100], [306, 100]]);
      box(256, 35, 26, 10, col(bad === "r909")); name(z[8], 269, 29, { align: "center", color: col(bad === "r909") }); box(256, 95, 26, 10); name(z[9], 269, 89, { align: "center" });
      [[z[10], 40, 0], [z[11], 100, 1]].forEach(function (d) {
        name(d[0], 316, d[1] - 3, { bold: true }); name("gate", 316, d[1] + 8, { color: C.muted, size: 9 });
        var f = M.LOADS[p.load][d[2]];
        if (f) { wire([[306, d[1]], [306, d[1] + 18]]); wire([[299, d[1] + 18], [313, d[1] + 18]], { width: 1.8 }); wire([[299, d[1] + 22], [313, d[1] + 22]], { width: 1.8 }); wire([[306, d[1] + 22], [306, d[1] + 29]]); ground(306, d[1] + 29); name(p.load === 1 ? "10 nF" : "FET", 295, d[1] + 24, { align: "right", color: C.green, bold: true }); }
      });
      c.restore();
    });
    POINTS.forEach(function (q) { var at = place(g.w, q); c.beginPath(); c.arc(at.x, at.y, 4, 0, 7); c.fillStyle = C.card; c.fill(); c.strokeStyle = C.muted; c.lineWidth = 2; c.stroke(); });
    [[p.ch2, C.red, "2"], [p.ch1, C.blue, "1"]].forEach(function (l) {
      var at = place(g.w, POINTS[l[0]]);
      c.beginPath(); c.arc(at.x, at.y, 8, 0, 7); c.fillStyle = l[1]; c.fill();
      g.text(l[2], at.x, at.y + 4, { bold: true, size: 11, align: "center", color: C.card });
    });
  }
})();
