"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const M = "../../assets/js/lab/models/", B = require(M + "bench.js"), J = require(M + "repairs.js"), ref = require("./bench_reference.json");
const step = (id) => B.STEPS.find((s) => s.id === id), label = (t) => t.replace("R_", "R1").replace(/Q_/g, "Q1");
const same = (a, b, rel, abs) => (Number.isNaN(a) && Number.isNaN(b)) || a === b || (Number.isFinite(b) && Math.abs(a - b) <= rel * Math.abs(b) + abs);
const good = Object.fromEntries(B.STEPS.map((s) => [s.id, s.sheet(null)]));

for (const r of ref) test(`ngspice agrees: ${r.fault ? r.fault.part + " " + r.fault.how : "a good board"}`, () => {
  const f = B.feed(r.fault);
  assert.ok(f.x.ok); assert.ok(same(f.volts, r.feed, 1e-4, 1e-4));
  for (const [n, v] of Object.entries(r.volts)) assert.ok(Math.abs(f.x[n] - v) < 0.005, `${n}: ${f.x[n]}, ngspice ${v}`);
  assert.ok(same(f.plus, r.amps[0], 0.01, 5e-4), `+ ${f.plus} ${r.amps[0]}`); assert.ok(same(f.minus, r.amps[1], 0.01, 5e-4), `- ${f.minus} ${r.amps[1]}`);
  for (const [a, b, v] of r.tests) if (v !== null) { const x = B.meter(r.fault, a, b, 3, 3e3); assert.ok(x.ok && Math.abs(x.v - v) < 0.01, `${a} ${b}: ${x.v}, ngspice ${v}`); }
});
test("a good board reads as the Test Plan and the manual say", () => {
  const at = (id, row) => { const v = good[id].find((r) => label(r[0]) === row)[2]; return Array.isArray(v) ? v[0] : v; };
  const near = (id, row, want, tol) => assert.ok(Math.abs(at(id, row) - want) <= tol, `${row}: ${at(id, row)}, expected ${want}`);
  near("A", "Current, +23V rail", 0.13, 0.015); near("A", "Across R801", 0.1, 0.03); near("A", "+14V rail", 14, 0.5); near("A", "Q159 base to Q160 base", 2.2, 0.15); near("A", "DC at speaker +", 0, 0.02);
  near("1.1", "R909, to the Q903 pad", 2.2, 0.01); near("1.1", "R903", 470, 1); near("1.2", "Q901 E→B", 0.6, 0.1); near("2", "D802 forward", 0.3, 0.15); near("2", "D801 forward", 0.5, 0.1); near("5.2", "Pin 9, average", 6, 0.2);
  assert.ok(at("3", "+23V to GND") > 100 && at("5.4 + 10nF", "Both sides on, each cycle") === 0);
});
test("every job can be found, and its key reading shows it", () => {
  J.JOBS.forEach((j, n) => {
    assert.ok(J.PARTS.includes(j.pick), j.pick);
    const k = step(j.step).sheet(j.fault), i = k.findIndex((r) => label(r[0]) === j.row); assert.ok(i >= 0, `job ${n + 1}: no row ${j.row}`);
    const ch = Array.isArray(k[i][2]) ? Number(/\d/.exec(j.fault.part)[0]) - 1 : 0, v = [].concat(k[i][2])[ch], g = [].concat(good[j.step][i][2])[ch];
    assert.equal(same(v, g, 0.1, 1e-7), !j.fault, `job ${n + 1}: ${v}, good ${g}`);
  });
  assert.equal(new Set(J.PARTS).size, J.PARTS.length); assert.equal(new Set(J.JOBS.map((j) => j.pick)).size, J.JOBS.length);
});
test("claims in the text", () => {
  const sheet = (n, id) => step(id).sheet(J.JOBS[n - 1].fault), clean = (n, ids) => ids.forEach((id) => sheet(n, id).forEach((r, i) => [].concat(r[2]).forEach((v, c) => assert.ok(same(v, [].concat(good[id][i][2])[c], 0.05, 0.002), `job ${n}, ${id}, ${r[0]}: ${v}`))));
  clean(1, ["0.3", "1.1", "1.2", "3", "3.1", "4", "5.2", "5.4", "5.4 + 10nF"]);       // the bias fault hides from every step but Stage A
  clean(3, ["0.3", "1.1", "1.2", "2", "3", "3.1", "4", "A", "5.2"]);                    // the weak Q902 hides from the meter
  assert.ok(same(B.scope(J.JOBS[2].fault, 0).fall[2], B.scope(null, 0).fall[2], 0.15, 0)); assert.ok(B.scope(J.JOBS[2].fault, 1).overlap > 4e-6);
  clean(6, B.STEPS.map((s) => s.id)); clean(7, ["A"]);
  const a = B.feed(J.JOBS[0].fault); assert.ok(a.volts > 2.7 && a.volts < 2.9, a.volts);
  assert.ok(a.x.eu3 - a.x.out3 > 0.015 && a.x.eu1 - a.x.out1 < 1e-4);
});
