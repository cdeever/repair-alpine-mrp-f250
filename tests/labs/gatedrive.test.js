"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const M = require("../../assets/js/lab/models/gatedrive.js"), ref = require("./gatedrive_reference.json");
const run = (o) => M.run(Object.assign({ vcc: 14.4, dead: 1.1e-6, fault: "none", load: 0, seconds: 5 }, o));
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b}`);
const US = 1e-6;

for (const { case: c, waves } of ref) test(`ngspice agrees: ${c.fault}, load ${c.load}, ${c.vcc} V`, () => {
  const s = M.side({ vcc: c.vcc - 0.1, on: M.onTime(0, c.dead), load: M.LOADS[c.load], fault: c.fault });
  for (const [name, y] of Object.entries(waves)) {
    let sum = 0;
    y.forEach((v, k) => {
      const x = (k + 0.5) / y.length * M.N - 1, i = Math.floor(x), u = x - i;
      const d = s[name][(i + M.N) % M.N] * (1 - u) + s[name][(i + 1) % M.N] * u - v;
      near(d, 0, 0.35, `${name} at ${k}`); sum += d * d;
    });
    near(Math.sqrt(sum / y.length), 0, 0.08, `${name} rms`);
  }
});

test("the averages match the manual's voltage table (page 12, FETs fitted)", () => {
  const w = run({ load: 2 }).w;
  near(M.mean(w.pin9), 6, 0.3, "pin 9"); near(M.mean(w.busA), 5.6, 0.3, "gate bus");
});
test("timing follows the NEC formula and the pin 4 thresholds", () => {
  near(1 / M.PERIOD, 44547, 5, "Hz per output");
  assert.equal(run({ seconds: 0.3 }).on, 0); assert.ok(run({ seconds: 0.4 }).on > 0);
  assert.ok(run({ seconds: 0, fault: "c926" }).on === M.onTime(0, 1.1e-6));
});
test("what the chapter says about each experiment", () => {
  const fall = (r) => M.fall(r.w.q903, r.on, 2.5) / US, both = (r) => M.overlap(r.w, 2.5) / US;
  let r = run({}); near(fall(r), 0.26, 0.03, "no load"); near(M.peak(r.w.q903), 12, 0.1, "peak"); assert.equal(both(r), 0);
  r = run({ load: 1 }); near(fall(r), 1.03, 0.03, "10 nF"); assert.equal(both(r), 0);
  const a = run({}).w.q903, b = run({ fault: "q901" }).w.q903; let worst = 0; a.forEach((v, k) => { worst = Math.max(worst, Math.abs(v - b[k])); });
  assert.ok(worst < 0.05, `a dead Q901 hides with nothing on the pads: ${worst}`);
  r = run({ fault: "q901", load: 1 }); near(fall(r), 7.4, 0.1, "Q901 dead"); near(both(r), 6.3, 0.1, "both on");
  r = run({ fault: "r909" }); assert.ok(M.peak(r.w.q903) < 0.1 && M.peak(r.w.q905) > 11.8);
  r = run({ fault: "d901" }); near(M.peak(r.w.busA), 4.7, 0.2, "D901 open"); assert.ok(M.peak(r.w.pin9) > 12.5);
  r = run({ fault: "pin9" }); assert.ok(M.peak(r.w.pin9) < 0.1 && M.peak(r.w.pin10) > 12.5);
  near(M.peak(run({ vcc: 8 }).w.q903), 5.75, 0.1, "8 V supply");
  near(both(run({ load: 1, dead: 0.5e-6 })), 0.94, 0.05, "short dead time");
});
