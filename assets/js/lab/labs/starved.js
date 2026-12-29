// Lab: a bench supply in current limit, and an amplifier with an under-voltage cut-out.
(function () {
  "use strict";
  var M = window.AlpineModels.starved, MAX = 3, SEEN = { v: 8, i: 1.2 };
  function model(p) { return { set: p.set, limit: p.limit, trip: p.trip, scale: M.scaleFor(p.idle), kind: p.kind, extra: p.extra }; }

  window.AmpLab.register("starved", {
    transport: false,
    controls: [
      { id: "limit", type: "range", label: "Current limit", min: 0.1, max: MAX, step: 0.05, value: 0.3, format: function (v) { return v.toFixed(2) + " A"; } },
      { id: "set", type: "range", label: "Voltage setting", min: 8, max: 15, step: 0.1, value: 12, format: function (v) { return v.toFixed(1) + " V"; } },
      { id: "kind", type: "select", label: "Extra load", value: 0, options: [[0, "None: a healthy amplifier"], [1, "On the ±23 V rails"], [2, "C901 shorted"]] },
      { id: "extra", type: "range", label: "Extra current, each rail", min: 0.05, max: 1, step: 0.05, value: 0.3, format: function (v, p) { return p.kind === 1 ? v.toFixed(2) + " A" : "not used"; } },
      { id: "idle", type: "range", label: "Healthy current at 14.4 V", min: 0.5, max: 1.2, step: 0.05, value: 0.6, format: function (v) { return v.toFixed(2) + " A"; } },
      { id: "trip", type: "range", label: "Under-voltage trip point", min: 5, max: 10, step: 0.1, value: 7, format: function (v) { return v.toFixed(1) + " V"; } },
    ],
    readouts: [
      { id: "wants", label: "Current wanted at this voltage" }, { id: "drive", label: "Converter drive" },
      { id: "rails", label: "±23 V rails" }, { id: "watts", label: "Heat in the extra load" },
    ],
    height: function (w) { return w < 560 ? 400 : 390; },
    compute: function (p) {
      var q = model(p), r = M.solve(q), h = Object.assign({}, q, { kind: 0 });
      r.curve = M.sweep(q, 300, MAX); r.healthy = M.sweep(h, 300, MAX);
      return r;
    },
    read: function (r, p) {
      var held = r.state === "held", off = r.v < p.trip;
      return {
        wants: r.want.total.toFixed(2) + " A", drive: off ? "stopped" : held ? "cut back" : "full",
        rails: off ? "none" : held ? "sagging, below ±" + M.rails(r.v).v23.toFixed(0) + " V" : "±" + M.rails(r.v).v23.toFixed(0) + " V",
        watts: p.kind === 0 ? "—" : (held ? "up to " : "") + (r.v * r.want.extra).toFixed(1) + " W",
      };
    },
    describe: function (r, p) {
      return "The bench supply reads " + r.v.toFixed(1) + " volts and " + r.i.toFixed(2) + " amps, in " + (r.state === "voltage" ? "constant voltage" : "current limit") + ". The amplifier wants " + r.want.total.toFixed(2) + " amps at this voltage. A graph shows the voltage against the current limit.";
    },
    draw: function (g, r, phase, p) {
      var C = g.c, c = g.ctx, w = g.w, small = w < 560, pw = small ? 132 : 190;
      // The supply's front panel
      c.fillStyle = C.card; c.strokeStyle = C.ink; c.lineWidth = 1.5; c.strokeRect(1, 1, pw, 108);
      g.text("Bench supply", 10, 18, { bold: true });
      g.text(r.v.toFixed(1) + " V", 10, 50, { bold: true, size: small ? 24 : 28, color: r.state === "voltage" ? C.green : C.red });
      g.text(r.i.toFixed(2) + " A", 10, 78, { bold: true, size: small ? 20 : 22 });
      [["CV", r.state === "voltage", C.green], ["CC (limiting)", r.state !== "voltage", C.red]].forEach(function (l, k) {
        var x = 16 + k * 44; c.beginPath(); c.arc(x, 96, 4.5, 0, 7); c.strokeStyle = C.muted; c.lineWidth = 1; if (l[1]) { c.fillStyle = l[2]; c.fill(); } c.stroke();
        g.text(l[0], x + 8, 100, { size: 10.5, color: l[1] ? C.ink : C.muted });
      });
      // What the amplifier wants, against what the supply allows
      var x0 = pw + 16, bw = w - x0 - 8, top = Math.max(MAX, r.want.total) * 1.02, X = function (a) { return x0 + bw * a / top; };
      g.text(small ? "Wanted at " + r.v.toFixed(1) + " V" : "The amplifier wants, at " + r.v.toFixed(1) + " V", x0, 18, { bold: true });
      c.fillStyle = C.blue; c.fillRect(x0, 30, X(r.want.healthy) - x0, 26);
      c.fillStyle = C.red; c.fillRect(X(r.want.healthy), 30, X(r.want.total) - X(r.want.healthy), 26);
      c.strokeStyle = C.grid; c.lineWidth = 1; c.strokeRect(x0, 30, bw, 26);
      g.line([[X(p.limit), 24], [X(p.limit), 62]], { width: 2.5 });
      g.text("limit", X(p.limit), 74, { align: X(p.limit) > w - 30 ? "right" : "center", size: 11 });
      g.text("healthy " + r.want.healthy.toFixed(2) + " A", x0, 92, { color: C.blue, size: 11.5 });
      if (r.want.extra) g.text("extra " + r.want.extra.toFixed(2) + " A", x0 + 92, 92, { color: C.red, size: 11.5 });
      if (r.state === "held") g.text(small ? "Held by the cut-out." : "More than the limit: the under-voltage circuit holds it here.", x0, 108, { size: 11.5, bold: true });
      // Voltage against current limit
      var b = { x: 34, y: 142, w: w - 42, h: g.h - 142 - 38 }, VX = 15, PX = function (a) { return b.x + b.w * a / MAX; }, PY = function (v) { return b.y + b.h * (1 - v / VX); };
      g.text("Voltage as the current limit is raised", b.x, b.y - 8, { bold: true });
      c.strokeStyle = C.grid; c.strokeRect(b.x, b.y, b.w, b.h);
      [0, 5, 10, 15].forEach(function (v) { if (v % 15) g.line([[b.x, PY(v)], [b.x + b.w, PY(v)]], { color: C.grid, width: 1 }); g.text(v + " V", b.x - 5, PY(v) + 4, { align: "right", size: 10.5, color: C.muted }); });
      for (var a = 0; a <= MAX; a += 0.5) { if (a && a < MAX) g.line([[PX(a), b.y], [PX(a), b.y + b.h]], { color: C.grid, width: 1 }); g.text(a.toFixed(1) + (a === MAX ? " A" : ""), PX(a), b.y + b.h + 14, { align: a === MAX ? "right" : "center", size: 10.5, color: C.muted }); }
      g.line([[b.x, PY(p.trip)], [b.x + b.w, PY(p.trip)]], { color: C.muted, width: 1, dash: [4, 4] });
      g.text("trip point", b.x + b.w - 5, PY(p.trip) + 13, { align: "right", size: 10.5, color: C.muted });
      function curve(y, o) { g.line(y.map(function (v, k) { return [PX((k + 1) * MAX / y.length), PY(v)]; }), o); }
      curve(r.healthy, { color: C.blue, width: 2, dash: p.kind ? [6, 4] : [] });
      if (p.kind) curve(r.curve, { color: C.red, width: 2.2 });
      g.text("healthy", b.x + b.w - 6, b.y + 14, { align: "right", color: C.blue, size: 11 });
      if (p.kind) g.text("with the extra load", b.x + b.w - 54, b.y + 14, { align: "right", color: C.red, size: 11 });
      // The reading from the second smoke event
      var sx = PX(SEEN.i), sy = PY(SEEN.v);
      g.line([[sx - 10, sy - 10], [sx + 10, sy + 10]], { width: 2.4 }); g.line([[sx - 10, sy + 10], [sx + 10, sy - 10]], { width: 2.4 });
      g.text("× this amplifier, second event: about 8 V at 1.2 A", b.x, b.y + b.h + 31, { size: 11.5 });
      c.beginPath(); c.arc(PX(p.limit), PY(r.v), 5.5, 0, 7); c.fillStyle = p.kind ? C.red : C.blue; c.fill(); c.strokeStyle = C.card; c.lineWidth = 2; c.stroke();
    },
  });
})();
