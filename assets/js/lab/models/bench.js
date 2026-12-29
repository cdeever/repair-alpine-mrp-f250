// The MRP-F250 on the bench with the switching FETs removed and one part broken: what each step of the
// Test Plan would read. No reading is stored. Each is solved from the netlist below, or by gatedrive.js.
//
// Topology and values: service manual 68E39196S01, schematics 2/3 and 3/3.
// Assumed:  round, typical transistors and diodes. 20 k from B+ to ground, and 10 k from each 14 V rail to ground, with the
//           power off. 18 op-amps that take 81 mA in all. Windings of 10 milliohm, 100 uH in half of the primary, and 2 uH left
//           when a turn is shorted. A 50 ohm generator. A shorted part is 0.2 ohm. IC920 pin voltages are the manual's.
// Left out: capacitors (readings have settled), damage that spreads, temperature, D151, the mute and protection circuits in
//           Stage A, op-amp inputs, and base-emitter breakdown.
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make(require("./circuit.js"), require("./gatedrive.js"));
  else { var A = root.AlpineModels = root.AlpineModels || {}; A.bench = make(A.circuit, A.gatedrive); }
})(globalThis, function (circuit, gate) {
  "use strict";
  var K = circuit.kind, SHORT = 0.2, W = 0.01, LIMIT = 0.2, FEED = 20, OPEN = Infinity;
  var KINDS = {
    npn: K(1, 0.6, 1e-3, 200), pnp: K(-1, 0.6, 1e-3, 200), drvn: K(1, 0.6, 4.5e-3, 120), drvp: K(-1, 0.6, 4.5e-3, 120),
    outn: K(1, 0.5, 1e-3, 100), outp: K(-1, 0.5, 1e-3, 100), regn: K(1, 0.6, 20e-3, 140), regp: K(-1, 0.6, 20e-3, 140),
  };
  var SCHOTTKY = [1e-7, 1.05, 0], FAST = [2e-10, 1.2, 0], SMALL = [2e-9, 1.75, 0], ZENER = [1e-14, 1, 14.3];

  // fault: { part, how: "open", "short" or "weak" }. power: 0 off, else the volts fed to each 23 V rail.
  function build(fault, power) {
    var c = { r: [], d: [], q: [], v: [], tol: 1e-6, leak: 1e-9 }, f = fault || {};
    function part(name, list, item, a, b) {              // a part that may be missing, or shorted from a to b
      if (f.part !== name || f.how === "weak") list.push(item);
      else if (f.how === "short") c.r.push([name, a, b, SHORT]);
    }
    function R(name, a, b, ohms) { part(name, c.r, [name, a, b, ohms], a, b); }
    function D(name, a, b, type) { part(name, c.d, [name, a, b].concat(type), a, b); }
    function Q(name, col, base, em, type) { part(name, c.q, [name, col, base, em, type], col, em); }

    // Primary side, FETs out
    R("Rb", "bp", "0", 20e3); R("Wp1", "bp", "dA", W); R("Wp2", "bp", "dB", W);
    [["A", "901", "903", "905", "915", "909", "911", "903", "905"], ["B", "902", "904", "906", "916", "910", "912", "904", "906"]].forEach(function (s) {
      var x = s[0];
      R("R" + s[4], "d" + x, "s" + x, 10); if (f.part === "C" + s[1]) R("C" + s[1], "s" + x, "0", SHORT);
      R("R" + s[1], "p" + x, "0", 1e3); R("R" + s[3], "p" + x, "m" + x, 10); R("R" + s[2], "bus" + x, "0", 470);
      D("D" + s[1], "m" + x, "bus" + x, SMALL); Q("Q" + s[1], "0", "p" + x, "bus" + x, "pnp");
      R("R" + s[5], "bus" + x, "g" + s[7], 2.2); R("R" + s[6], "bus" + x, "g" + s[8], 2.2);
    });

    // Secondary, rectifiers and rails
    R("L801", "w5", "0", W); R("W45", "w4", "w5", W); R("W56", "w5", "w6", W); R("W67", "w6", "w7", W);
    if (f.part === "D802" && f.how === "short") { D("D802", "w4", "p23", SCHOTTKY); D("D802b", "w6", "p23", SCHOTTKY); }
    else if (f.part !== "D802") { D("D802a", "w4", "p23", SCHOTTKY); D("D802b", "w6", "p23", SCHOTTKY); }
    if (f.part === "D803" && f.how === "short") { D("D803", "n23", "w4", SCHOTTKY); D("D803b", "n23", "w6", SCHOTTKY); }
    else if (f.part !== "D803") { D("D803a", "n23", "w4", SCHOTTKY); D("D803b", "n23", "w6", SCHOTTKY); }
    D("D801", "w7", "x25", FAST); D("D808", "y25", "w7", FAST);
    D("D805", "p23", "xa", SMALL); R("R801", "xa", "x25", 2.2); R("R809", "x25", "p25", 4.7);
    D("D804", "ya", "n23", SMALL); R("R802", "y25", "ya", 2.2); R("R810", "y25", "n25", 4.7);
    R("R803", "p23", "0", 47e3); R("R804", "0", "n23", 47e3);
    R("R806", "p23", "zp", 2700); D("D806", "zp", "0", ZENER); D("D806f", "0", "zp", [1e-14, 1, 0]); Q("Q801", "p23", "zp", "p14", "regn");
    R("R807", "zn", "n23", 2700); D("D807", "0", "zn", ZENER); D("D807f", "zn", "0", [1e-14, 1, 0]); Q("Q802", "n23", "zn", "n14", "regp");
    R("Rp14", "p14", "0", 10e3); R("Rn14", "0", "n14", 10e3); D("Dop", "n14", "p14", [1e-12, 1, 0]);
    if (power) R("Rop", "p14", "n14", 28 / 0.081);

    // The four power amplifiers. n is the channel, and the first digit of its part numbers.
    for (var n = 1; n <= 4; n++) (function (n) {
      function N(s) { return s + n; } function r(k, a, b, ohms) { R("R" + n + k, a, b, ohms); } function q(k, a, b, e, t) { Q("Q" + n + k, a, b, e, t); }
      q(53, "p25", "p25", N("d"), "npn"); r(55, N("d"), N("c"), 1e3); r(56, N("d"), N("cc"), 1e3);
      q(52, N("c"), N("in"), N("e"), "npn"); q("52b", N("cc"), N("fb"), N("e"), "npn"); r(54, N("in"), "0", 16e3); r(60, N("out"), N("fb"), 16e3);
      r(57, N("e"), N("t"), 20e3); q(54, N("t"), N("t"), N("h"), "npn"); r(58, N("h"), "n25", 510);
      r(61, "p25", N("ue"), 110); q(55, N("hi"), N("c"), N("ue"), "pnp"); r(62, N("le"), "n25", 110); q(56, N("lo"), N("t"), N("le"), "npn");
      r(63, N("hi"), "0", 51e3); r(64, "0", N("lo"), 51e3);
      q(57, N("hi"), N("hi"), N("mid"), "npn"); r(65, N("mid"), N("vb"), 1600); r(66, N("vb"), N("lo"), 1200); q(58, N("mid"), N("vb"), N("lo"), "npn");
      q(59, "p25", N("hi"), N("de"), "drvn"); q(60, "n25", N("lo"), N("df"), "drvp"); r(67, N("de"), N("df"), 220);
      r(68, N("de"), N("bu"), 2.2); r(69, N("df"), N("bl"), 2.2); q(61, "p23", N("bu"), N("eu"), "outn"); q(62, "n23", N("bl"), N("el"), "outp");
      r("70a", N("eu"), N("out"), 0.1); r("70b", N("out"), N("el"), 0.1);
    })(n);
    if (power) c.v.push(["Vp", "p23", "0", power], ["Vn", "0", "n23", power]);
    return c;
  }

  // The meter, power off: `volts` behind `ohms`
  function meter(fault, red, black, volts, ohms) {
    var c = build(fault, 0); c.r.push(["Rm", "meter", red, ohms]); c.v.push(["Vm", "meter", black, volts]);
    var x = circuit.solve(c, KINDS), v = (x[red] || 0) - (x[black] || 0);
    return { v: v, i: (volts - v) / ohms, ok: x.ok };
  }
  function ohms(fault, red, black) { var m = meter(fault, red, black, 0.3, 1e3), r = m.v / m.i; return r > 2e6 || r < 0 ? OPEN : r; }
  function diode(fault, red, black) { var m = meter(fault, red, black, 3, 3e3); return m.v > 2.9 ? OPEN : m.v; }

  // Stage A: both rails turned up together to 20 V, or until either supply reaches its current limit
  function feed(fault) {
    var last;
    function at(volts) {
      var c = build(fault, volts), x = circuit.solve(c, KINDS, last); if (x.ok) last = x;
      var plus = 0, minus = 0;
      // Current out of each supply: everything that leaves its node
      c.r.forEach(function (r) { var i = (x[r[1]] - x[r[2]]) / r[3]; if (r[1] === "p23") plus += i; if (r[2] === "p23") plus -= i; if (r[2] === "n23") minus += i; if (r[1] === "n23") minus -= i; });
      function dio(a, b, is, n, off) { var v = (x[a] - x[b] - off) / (n * circuit.VT); return is * (Math.exp(Math.max(-80, v)) - 1); }
      c.d.forEach(function (d) { var i = dio(d[1], d[2], d[3], d[4], d[5]); if (d[1] === "p23") plus += i; if (d[2] === "p23") plus -= i; if (d[2] === "n23") minus += i; if (d[1] === "n23") minus -= i; });
      c.q.forEach(function (q) {
        if (q[1] !== "p23" && q[1] !== "n23") return;
        var k = KINDS[q[4]], s = k.sign, be = s * (x[q[2]] - x[q[3]]), bc = s * (x[q[2]] - x[q[1]]), ef = Math.exp(be / circuit.VT), er = Math.exp(Math.max(-80, bc / circuit.VT));
        var i = k.is * (ef - er) * (1 - bc / k.va) - k.is / k.br * (er - 1);
        if (q[1] === "p23") plus += i; else minus += i;
      });
      return { volts: volts, x: x, plus: plus, minus: minus, over: Math.max(plus, minus) > LIMIT };
    }
    var r = at(FEED), lo = 0, hi = FEED, best;
    if (!r.over) return r;
    last = undefined; best = at(0.1);
    for (var k = 0; k < 14; k++) { var mid = (lo + hi) / 2; r = at(mid); if (r.over) hi = mid; else { lo = mid; best = r; } }
    best.over = true; return best;
  }

  // Which of gatedrive.js's faults applies, and on which side
  function drive(fault) {
    var f = fault || {}, map = { Q901: "q901", Q902: "q901", R909: "r909", R910: "r909", D901: "d901", D902: "d901", R905: "d901", R906: "d901", C926: "c926" };
    var kind = f.how === "weak" ? "weak" : map[f.part] || "none", even = f.part && Number(f.part.slice(1)) % 2 === 0 && kind !== "c926";
    return { kind: kind, other: !!even, stopped: f.part === "R944" || f.part === "Q921" };
  }
  function scope(fault, load) {
    var d = drive(fault), r = gate.run({ vcc: 14.4, dead: 1.1e-6, fault: d.kind, load: load, seconds: 10 }), w = r.w, N = gate.N, k;
    function half(y) { var o = new Float64Array(N); for (k = 0; k < N; k++) o[k] = y[(k + N / 2) % N]; return o; }
    if (d.other) w = { q903: half(w.q904), q905: half(w.q906), q904: half(w.q903), q906: half(w.q905), pin9: half(w.pin10), pin10: half(w.pin9) };
    if (d.stopped) { var z = new Float64Array(N); w = { q903: z, q905: z, q904: z, q906: z, pin9: z, pin10: z }; }
    var pads = ["q903", "q905", "q904", "q906"];
    return {
      w: w, overlap: gate.overlap(w, gate.ON), top: pads.map(function (p) { return Math.max(0, gate.peak(w[p])); }),
      fall: pads.map(function (p, j) { return gate.fall(w[p], (r.on + (j > 1 ? gate.PERIOD / 2 : 0)) % gate.PERIOD, gate.ON); }), pin9: gate.mean(w.pin9), pin10: gate.mean(w.pin10),
    };
  }
  // Generator of 0.2 V and 50 ohm on pins 1-2, 45 kHz: volts on 1-2, and on 5-6
  function ring(fault) { var x = 2 * Math.PI * 45e3 * (fault && fault.part === "T901" ? 2e-6 : 100e-6), v = 0.2 * x / Math.hypot(50, x); return [v, 1.6 * v]; }

  // --- The steps of the Test Plan ----------------------------------------------------------
  // Each row: [label, unit, value or four values, one for each channel]
  var CH = [1, 2, 3, 4];
  function table(list, read, unit, f) { return list.map(function (q) { return [q[0], unit, read(f, q[1], q[2])]; }); }
  var STEPS = [
    { id: "0.3", name: "B+ to GND", where: "input", sheet: function (f) { return table([["B+ to GND, settled", "bp", "0"]], ohms, "ohm", f); } },
    { id: "1.1", name: "Gate resistors and snubbers", where: "gate", sheet: function (f) {
      return table([["R909, to the Q903 pad", "gA", "busA"], ["R911, to the Q905 pad", "gA2", "busA"], ["R910, to the Q904 pad", "gB", "busB"], ["R912, to the Q906 pad", "gB2", "busB"],
        ["R905", "pA", "mA"], ["R906", "pB", "mB"], ["R903", "busA", "0"], ["R904", "busB", "0"], ["R901", "pA", "0"], ["R902", "pB", "0"], ["R915", "dA", "sA"], ["R916", "dB", "sB"],
        ["C901, across it", "sA", "0"], ["C902, across it", "sB", "0"]].map(function (q) { return [q[0], { gA: "g903", gA2: "g905", gB: "g904", gB2: "g906" }[q[1]] || q[1], q[2]]; }), ohms, "ohm", f);
    } },
    { id: "1.2", name: "Q901, Q902, D901, D902", where: "gate", sheet: function (f) {
      return table([["Q901 E→B", "busA", "pA"], ["Q901 C→B", "0", "pA"], ["Q901 B→E", "pA", "busA"], ["Q902 E→B", "busB", "pB"], ["Q902 C→B", "0", "pB"], ["Q902 B→E", "pB", "busB"],
        ["D901 forward", "mA", "busA"], ["D902 forward", "mB", "busB"]], diode, "diode", f);
    } },
    { id: "2", name: "Rectifiers", where: "rect", sheet: function (f) {
      return table([["D802 forward", "w5", "p23"], ["D802 reverse", "p23", "w5"], ["D803 forward", "n23", "w5"], ["D803 reverse", "w5", "n23"],
        ["D801 forward", "w7", "x25"], ["D801 reverse", "x25", "w7"], ["D808 forward", "y25", "w7"], ["D808 reverse", "w7", "y25"]], diode, "diode", f);
    } },
    { id: "3", name: "Rail resistance", where: "rails", sheet: function (f) {
      return table([["+23V to GND", "p23", "0"], ["GND to -23V", "0", "n23"], ["+25V to GND", "p25", "0"], ["GND to -25V", "0", "n25"], ["+14V to GND", "p14", "0"], ["GND to -14V", "0", "n14"],
        ["Q801 C to E", "p23", "p14"], ["Q802 E to C", "n14", "n23"]], ohms, "ohm", f);
    } },
    { id: "3.1", name: "Output stage", where: "amps", sheet: function (f) {
      return [["R_70, upper half", "eu", "out"], ["R_70, lower half", "out", "el"], ["R_68", "de", "bu"], ["R_69", "bl", "df"], ["R_67", "de", "df"], ["+23V to speaker +", "p23", "out"], ["Speaker + to -23V", "out", "n23"]].map(function (q) {
        return [q[0], "ohm", CH.map(function (n) { return ohms(f, q[1] === "p23" ? "p23" : q[1] + n, q[2] === "n23" ? "n23" : q[2] + n); })];
      });
    } },
    { id: "4", name: "Transformer T901", where: "t901", sheet: function (f) {
      var g = ring(f);
      return table([["Pins 1 to 2", "dA", "bp"], ["Pins 2 to 3", "bp", "dB"], ["Pins 4 to 5", "w4", "w5"], ["Pins 5 to 6", "w5", "w6"], ["Pins 6 to 7", "w6", "w7"]], ohms, "ohm", f)
        .concat([["45kHz generator, on pins 1 to 2", "volt", g[0]], ["The same, on pins 5 to 6", "volt", g[1]]]);
    } },
    { id: "A", name: "Stage A: back-feed the rails", where: "rails", power: true, sheet: function (f) {
      var r = feed(f), x = r.x;
      return [["Rails reached, ±", "volt", r.volts], ["Current, +23V rail", "amp", r.plus], ["Current, -23V rail", "amp", r.minus], ["Across R801", "volt", x.xa - x.x25], ["Across R802", "volt", x.y25 - x.ya],
        ["+14V rail", "volt", x.p14], ["-14V rail", "volt", x.n14],
        ["DC at speaker +", "volt", CH.map(function (n) { return x["out" + n]; })], ["Across R_70, upper half", "volt", CH.map(function (n) { return x["eu" + n] - x["out" + n]; })],
        ["Q_59 base to Q_60 base", "volt", CH.map(function (n) { return x["hi" + n] - x["lo" + n]; })]];
    } },
    { id: "5.2", name: "IC920 voltages, REM on", where: "ic", power: true, sheet: function (f) {
      var p = f && f.part, dead = p === "Q921", held = p === "R944", s = scope(f, 0), on = dead ? 0 : 1;
      return [["Q921 collector", "volt", dead ? 14.4 : 0], ["Pin 12, supply", "volt", 14.3 * on], ["Pin 14, reference", "volt", 5 * on], ["Pin 4, just after REM", "volt", p === "C926" ? 0 : 5 * on], ["Pin 4, 5 seconds later", "volt", 0],
        ["Pin 1", "volt", 1.6 * on], ["Pin 2", "volt", 2.5 * on], ["Pin 15", "volt", 2.5 * on], ["Pin 16", "volt", held ? 14.4 : 0], ["Pin 9, average", "volt", s.pin9], ["Pin 10, average", "volt", s.pin10]];
    } },
    { id: "5.4", name: "Gate pads on the scope", where: "gate", power: true, load: 0, sheet: pads },
    { id: "5.4 + 10nF", name: "Gate pads with 10nF fitted", where: "gate", power: true, load: 1, sheet: pads },
  ];
  function pads(f) {
    var s = scope(f, this.load), n = ["Q903", "Q905", "Q904", "Q906"];
    return n.map(function (q, k) { return [q + " pad, top", "volt", s.top[k]]; }).concat(n.map(function (q, k) { return [q + " pad, fall to 2.5V", "sec", s.fall[k]]; }), [["Both sides on, each cycle", "sec", s.overlap]]);
  }
  return { build: build, KINDS: KINDS, STEPS: STEPS, ohms: ohms, diode: diode, feed: feed, scope: scope, meter: meter };
});
