// A small DC circuit solver, copied from the audio-power-amplifiers book (faults.js there).
// solve(c, kinds, start): c.r [name, a, b, ohms], c.d [name, anode, cathode, is, n, offset volts],
// c.q [name, collector, base, emitter, kind], c.v [name, plus, minus, volts]. Node "0" is ground.
// c.tol: volts at which it has settled. c.leak: siemens from each node to ground.
// Returns the voltage of each node, and ok. Transistors follow the Ebers-Moll equations at one temperature.
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else (root.AlpineModels = root.AlpineModels || {}).circuit = make();
})(globalThis, function () {
  "use strict";
  var VT = 0.0258649, GMIN = 1e-12;
  // Saturation current from a base voltage at a working current. sign: 1 for NPN, -1 for PNP
  function kind(sign, volts, amps, beta) { return { sign: sign, is: amps / Math.exp(volts / VT), bf: beta, br: 1, va: 100 }; }

  // --- Solver: Newton's method on the node equations -----------------------------------------
  function solve(c, kinds, start) {
    var names = {}, list = [], tol = c.tol || 1e-9, leak = c.leak || GMIN;
    function node(n) { if (n === "0") return -1; if (!(n in names)) { names[n] = list.length; list.push(n); } return names[n]; }
    var res = c.r.map(function (x) { return [node(x[1]), node(x[2]), 1 / x[3]]; });
    var dio = c.d.map(function (x) { return { a: node(x[1]), b: node(x[2]), is: x[3], vt: x[4] * VT, off: x[5], v: 0 }; });
    var bjt = c.q.map(function (x) { return { c: node(x[1]), b: node(x[2]), e: node(x[3]), k: kinds[x[4]], be: 0, bc: 0 }; });
    var src = c.v.map(function (x) { return [node(x[1]), node(x[2]), x[3]]; });
    var n = list.length, size = n + src.length, x = new Float64Array(size), A = [], b;
    if (start) list.forEach(function (name, k) { x[k] = start[name] || 0; });
    for (var k = 0; k < size; k++) A.push(new Float64Array(size + 1));
    var at = function (k) { return k < 0 ? 0 : x[k]; };
    if (start) { dio.forEach(function (d) { d.v = at(d.a) - at(d.b) - d.off; }); bjt.forEach(function (q) { q.be = q.k.sign * (at(q.b) - at(q.e)); q.bc = q.k.sign * (at(q.b) - at(q.c)); }); }
    // Large steps in a junction's voltage are taken in its current instead, as SPICE does.
    function limit(now, old, vt, is) {
      var top = vt * Math.log(vt / (Math.SQRT2 * is));
      if (now > top && Math.abs(now - old) > 2 * vt) {
        if (old > 0) { var g = 1 + (now - old) / vt; return g > 0 ? old + vt * Math.log(g) : top; }
        return vt * Math.log(now / vt);
      }
      return now;
    }
    function stampG(a, z, g) { if (a >= 0) { A[a][a] += g; if (z >= 0) { A[a][z] -= g; } } if (z >= 0) { A[z][z] += g; if (a >= 0) A[z][a] -= g; } }
    function push(k, i) { if (k >= 0) A[k][size] += i; }                   // current into a node
    function cell(r, col, g) { if (r >= 0 && col >= 0) A[r][col] += g; }

    function newton(gmin, scale, most) {
      for (var pass = 0; pass < most; pass++) {
        var settled = true;
        A.forEach(function (row) { row.fill(0); });
        for (k = 0; k < n; k++) A[k][k] += gmin;
        res.forEach(function (r) { stampG(r[0], r[1], r[2]); });
        dio.forEach(function (d) {
          var v = at(d.a) - at(d.b) - d.off, l = limit(v, d.v, d.vt, d.is);
          if (Math.abs(l - v) > tol) settled = false;
          d.v = l;
          var e = Math.exp(Math.max(-80, l / d.vt)), g = d.is * e / d.vt + GMIN, i = d.is * (e - 1) + GMIN * l;
          stampG(d.a, d.b, g); push(d.a, -(i - g * (l + d.off))); push(d.b, i - g * (l + d.off));
        });
        bjt.forEach(function (q) {
          var s = q.k.sign, is = q.k.is, be = s * (at(q.b) - at(q.e)), bc = s * (at(q.b) - at(q.c)), l1 = limit(be, q.be, VT, is), l2 = limit(bc, q.bc, VT, is);
          if (Math.abs(l1 - be) + Math.abs(l2 - bc) > tol) settled = false;
          q.be = l1; q.bc = l2;
          var ef = Math.exp(Math.max(-80, l1 / VT)), er = Math.exp(Math.max(-80, l2 / VT)), early = 1 - l2 / q.k.va;
          var gf = is * ef / VT, gr = is * er / VT, ibe = is / q.k.bf * (ef - 1) + GMIN * l1, ibc = is / q.k.br * (er - 1) + GMIN * l2;
          var gpi = gf / q.k.bf + GMIN, gmu = gr / q.k.br + GMIN, it = is * (ef - er) * early, gm = gf * early, go = -gr * early - is * (ef - er) / q.k.va;
          // ic = it - ibc, ib = ibe + ibc. Partial derivatives with respect to be and bc:
          var ic = s * (it - ibc), ib = s * (ibe + ibc), cbe = gm, cbc = go - gmu;
          cell(q.c, q.b, cbe + cbc); cell(q.c, q.e, -cbe); cell(q.c, q.c, -cbc);
          cell(q.b, q.b, gpi + gmu); cell(q.b, q.e, -gpi); cell(q.b, q.c, -gmu);
          cell(q.e, q.b, -(cbe + cbc + gpi + gmu)); cell(q.e, q.e, cbe + gpi); cell(q.e, q.c, cbc + gmu);
          var jc = ic - s * (cbe * l1 + cbc * l2), jb = ib - s * (gpi * l1 + gmu * l2);
          push(q.c, -jc); push(q.b, -jb); push(q.e, jc + jb);
        });
        src.forEach(function (v, j) { var m = n + j; cell(v[0], m, 1); cell(v[1], m, -1); cell(m, v[0], 1); cell(m, v[1], -1); A[m][size] = v[2] * scale; });
        b = gauss(A, size);
        if (!b) return false;
        for (k = 0; k < size; k++) { if (Math.abs(b[k] - x[k]) > tol + 1e-9 * Math.abs(b[k])) settled = false; x[k] = b[k]; }
        if (settled) return true;
      }
      return false;
    }
    var good = newton(leak, 1, start ? 200 : 60);
    if (!good) {                                       // turn the supply up slowly
      x.fill(0); dio.concat(bjt).forEach(function (d) { d.v = d.be = d.bc = 0; });
      for (var f = 0.02; f <= 1.0001; f += 0.02) good = newton(leak, Math.min(1, f), 300);
    }
    if (!good) { x.fill(0); for (var g = 1e-2; g > 1e-13; g /= 3) newton(Math.max(g, leak), 1, 200); good = newton(leak, 1, 500); }
    var out = { "0": 0 }; list.forEach(function (name, j) { out[name] = x[j]; });
    out.ok = good;
    return out;
  }
  function gauss(A, n) {
    for (var c = 0; c < n; c++) {
      for (var p = c, r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-30) return null;
      var t = A[p]; A[p] = A[c]; A[c] = t;
      for (r = c + 1; r < n; r++) if (A[r][c]) { var f = A[r][c] / t[c]; for (var k = c; k <= n; k++) if (t[k]) A[r][k] -= f * t[k]; }
    }
    var x = new Float64Array(n);
    for (r = n - 1; r >= 0; r--) { for (var s = A[r][n], j = r + 1; j < n; j++) s -= A[r][j] * x[j]; x[r] = s / A[r][r]; }
    return x;
  }

  return { solve: solve, kind: kind, VT: VT };
});
