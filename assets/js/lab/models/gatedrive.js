// Gate drive of the MRP-F250 converter, FETs removed: IC920 pins 9 and 10 to the four gate pads.
// Topology and values: service manual 68E39196S01, schematic 3/3 and parts list.
//
//   IC920 pin 9 --+-- R905 10 -- D901 --+-- R909 2.2 -- Q903 pad
//                 |                     +-- R911 2.2 -- Q905 pad
//        R901 1k, C907 470p to ground   +-- R903 470 to ground
//                 +------ base Q901 (PNP), emitter on the gate bus, collector to ground
//
// Published:  f = 1 / (0.817 RT CT + 1.42 us) for the oscillator, 1.6 V emitter-follower drop at 200 mA,
//             100 ns rise, 70 ns fall, pin 4 thresholds 0 V and 3 V (NEC uPC494 data sheet, typical values).
//             The FET's threshold is 1.3 to 2.5 V and its gate charge about 91 nC at 10 V (2SK3662).
// Assumed:    dead time 1.1 us (chosen so that pin 9 averages the manual's 6 V), 1.3 V drop at light load,
//             Q901 with a gain of 180 and a base-emitter breakdown of 8 V (its rating is only "5 V or more"),
//             20 pF and 10 M at each pad for the board and the probe. FET gates are plain capacitors.
// Left out:   wiring inductance and ringing, the charge stored in Q901 and D901, the output current limit of
//             IC920, the drain's effect on the gate, and temperature.
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else (root.AlpineModels = root.AlpineModels || {}).gatedrive = make();
})(globalThis, function () {
  "use strict";
  var RT = 12e3, CT = 1e-9, TOSC = 0.817 * RT * CT + 1.42e-6, PERIOD = 2 * TOSC, N = 2048, DT = PERIOD / N;
  var VT = 0.02585, ON = 2.5, TAU = 6.8e3 * 100e-6;
  var FAULTS = ["none", "q901", "r909", "d901", "pin9", "c926", "weak"];
  var LOADS = [[0, 0], [10e-9, 0], [9e-9, 9e-9]];      // extra capacitance on the two pads of a side

  // Pin 4 falls from 5 V as C926 charges through R928. Without C926 there is no delay.
  function pin4(seconds, noCap) { return noCap ? 0 : 5 * Math.exp(-seconds / TAU); }
  // How long one output is told to be on: full width at 0 V on pin 4, nothing from 3 V up.
  function onTime(v4, dead) { return Math.max(0, TOSC - dead) * Math.max(0, 1 - v4 / 3); }

  function junction(v, is, n, vmax) {                  // current and slope, straight above vmax
    var nv = n * VT, x = Math.min(v, vmax), e = Math.exp(x / nv), g = is * e / nv;
    return [is * (e - 1) + g * (v - x), g + 1e-12];
  }
  var DI = 1e-9 * 2, DN = 1.75, QI = 2e-13, BF = 180, BR = 5, BV = 8;

  // One side over whole periods until it repeats. fault: "none", "q901", "r909", "d901", "pin9", "weak" (good junctions, no gain).
  function side(o) {
    var C = [470e-12, 5e-12, 30e-12, 20e-12 + o.load[0], 20e-12 + o.load[1]];     // pin, R905-D901, bus, pads
    var g909 = o.fault === "r909" ? 1e-9 : 1 / 2.2, cut = o.fault === "d901", dead9 = o.fault === "pin9", noQ = o.fault === "q901", bf = o.fault === "weak" ? 0.05 : BF;
    var v = [0, 0, 0, 0, 0], h = DT, high = o.vcc - 1.3, w = [];
    function source(t) {                                // the voltage that IC920's output transistor aims for
      if (dead9 || o.on <= 0) return -9;
      var up = Math.min(1, t / 100e-9), down = 1 - Math.max(0, t - o.on) / 70e-9;
      return t < 0 ? -9 : high * Math.max(-0.5, Math.min(up, down));
    }
    var out = [0, 1, 2, 3].map(function () { return new Float64Array(N); }), last = null;
    for (var cycle = 0; cycle < 12; cycle++) {
      for (var k = 0; k < N; k++) {
        var vs = source((k + 1) * h);
        for (var it = 0; it < 60; it++) {
          var f = [], J = [];
          for (var a = 0; a < 5; a++) { J.push([0, 0, 0, 0, 0]); J[a][a] = C[a] / h; f.push(C[a] / h * (v[a] - (w[a] === undefined ? 0 : w[a]))); }
          var add = function (p, q, i, gp) { f[p] += i; J[p][p] += gp; if (q >= 0) { f[q] -= i; J[q][q] += gp; J[p][q] -= gp; J[q][p] -= gp; } };
          // IC920's output transistor can only push current out: a smooth one-way 1.5 ohm source
          var x = (vs - v[0]) / 0.02, s = x > 40 ? x : Math.log(1 + Math.exp(Math.max(-40, x))), gs = 1 / (1 + Math.exp(-Math.max(-40, Math.min(40, x))));
          f[0] -= s * 0.02 / 1.5; J[0][0] += gs / 1.5;
          add(0, -1, v[0] / 1e3, 1e-3);
          add(0, 1, (v[0] - v[1]) / 10, 0.1);
          if (!cut) { var d = junction(v[1] - v[2], DI, DN, 1.1); add(1, 2, d[0], d[1]); }
          add(2, -1, v[2] / 470, 1 / 470);
          add(2, 3, (v[2] - v[3]) * g909, g909); add(2, 4, (v[2] - v[4]) / 2.2, 1 / 2.2);
          add(3, -1, v[3] * 1e-7, 1e-7); add(4, -1, v[4] * 1e-7, 1e-7);
          if (!noQ) {                                   // PNP: emitter 2, base 0, collector at ground
            var e = junction(v[2] - v[0], QI, 1, 0.85), c = junction(-v[0], QI, 1, 0.85), ve = v[2] - v[0];
            var ie = e[0] * (1 + 1 / bf) - c[0], ic = e[0] - c[0] * (1 + 1 / BR);
            f[2] += ie; J[2][2] += e[1] * (1 + 1 / bf); J[2][0] += -e[1] * (1 + 1 / bf) + c[1];
            f[0] -= ie - ic; J[0][2] -= e[1] / bf; J[0][0] += e[1] / bf + c[1] / BR;
            var z = junction(-ve - BV, 1e-6, 1, 0.3); add(0, 2, z[0], z[1]);
          }
          var dv = solve(J, f), big = 0;
          for (a = 0; a < 5; a++) big = Math.max(big, Math.abs(dv[a]));
          var damp = big > 1 ? 1 / big : 1;
          for (a = 0; a < 5; a++) v[a] -= damp * dv[a];
          if (big < 1e-5) break;
        }
        w = v.slice();
        out[0][k] = v[0]; out[1][k] = v[2]; out[2][k] = v[3]; out[3][k] = v[4];
      }
      if (last && Math.max(Math.abs(v[2] - last[2]), Math.abs(v[3] - last[3]), Math.abs(v[4] - last[4])) < 1e-3) break;
      last = v.slice();
    }
    return { pin: out[0], bus: out[1], near: out[2], far: out[3] };
  }

  function solve(A, b) {                                // Gaussian elimination with pivoting
    var n = b.length, x = b.slice(), i, j, k;
    for (i = 0; i < n; i++) {
      var p = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      var t = A[i]; A[i] = A[p]; A[p] = t; t = x[i]; x[i] = x[p]; x[p] = t;
      for (j = i + 1; j < n; j++) { var m = A[j][i] / A[i][i]; if (m) { for (k = i; k < n; k++) A[j][k] -= m * A[i][k]; x[j] -= m * x[i]; } }
    }
    for (i = n - 1; i >= 0; i--) { for (j = i + 1; j < n; j++) x[i] -= A[i][j] * x[j]; x[i] /= A[i][i]; }
    return x;
  }

  function shift(y) { var r = new Float64Array(N); for (var k = 0; k < N; k++) r[k] = y[(k + N / 2) % N]; return r; }

  // Everything the scope can see over one period. Side A turns on at 0, side B half a period later.
  // p: { vcc at the amplifier, dead (seconds), fault, load: 0 to 2, seconds since REM }
  function run(p) {
    var v4 = pin4(p.seconds, p.fault === "c926"), on = onTime(v4, p.dead), load = LOADS[p.load], vcc = p.vcc - 0.1;     // Q920 drops about 0.1 V
    var a = side({ vcc: vcc, on: on, load: load, fault: p.fault });
    var b = p.fault === "none" || p.fault === "c926" ? a : side({ vcc: vcc, on: on, load: load, fault: "none" });
    var flat = new Float64Array(N).fill(v4);
    return { on: on, v4: v4, w: { pin9: a.pin, busA: a.bus, q903: a.near, q905: a.far, pin10: shift(b.pin), busB: shift(b.bus), q904: shift(b.near), q906: shift(b.far), pin4: flat } };
  }
  // Seconds in each period with any side A pad and any side B pad both above the level.
  function overlap(w, level) {
    var n = 0; for (var k = 0; k < N; k++) if (Math.max(w.q903[k], w.q905[k]) > level && Math.max(w.q904[k], w.q906[k]) > level) n++;
    return n * DT;
  }
  function mean(y) { var s = 0; for (var k = 0; k < N; k++) s += y[k]; return s / N; }
  function peak(y) { var m = -1e9; for (var k = 0; k < N; k++) m = Math.max(m, y[k]); return m; }
  // Time from the end of the command (at `end`, seconds) until the trace stays below the level.
  function fall(y, end, level) {
    var k0 = Math.ceil(end / DT), k;
    if (peak(y) < level) return NaN;
    for (k = 0; k < N; k++) if (y[(k0 + k) % N] < level) return k * DT;
    return Infinity;
  }
  return { run: run, side: side, pin4: pin4, onTime: onTime, overlap: overlap, mean: mean, peak: peak, fall: fall, FAULTS: FAULTS, LOADS: LOADS, PERIOD: PERIOD, TOSC: TOSC, N: N, DT: DT, ON: ON };
});
