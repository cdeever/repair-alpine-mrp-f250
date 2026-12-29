"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const M = require("../../assets/js/lab/models/starved.js"), ref = require("./starved_reference.json");
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b}`);
const solve = (o) => M.solve(Object.assign({ set: 12, limit: 0.3, trip: 7, scale: M.scaleFor(0.6), kind: 0, extra: 0.3 }, o));

for (const r of ref) test(`the switching simulation agrees: ${JSON.stringify(r.case)}`, () => {
  const c = r.case, s = M.solve({ set: c.set, limit: c.limit, trip: 6.85, scale: 1, kind: c.bypass ? 2 : c.extra ? 1 : 0, extra: c.extra });
  near(s.v, r.vb, 0.1, "volts"); near(s.i, r.ib, 0.07, "amps"); near(r.early, r.vb, 0.1, "settled");
  if (s.state === "voltage") near(M.rails(s.v).v23, r.p23, 0.4, "23 V rail");
});
test("rails match the manual at 14.4 V", () => { const r = M.rails(14.4); near(r.v23, 23, 0.5, "23"); near(r.v25, 25, 0.5, "25"); });
test("what the chapter says about each experiment", () => {
  let r = solve({}); assert.equal(r.state, "held"); near(r.v, 7, 1e-9, "1");
  r = solve({ limit: 0.6 }); assert.equal(r.state, "voltage"); near(r.i, 0.56, 0.005, "2");
  r = solve({ limit: 1.2, scale: M.scaleFor(1.2) }); assert.equal(r.state, "voltage"); near(r.i, 1.12, 0.006, "3");
  near(M.converter(8, M.scaleFor(1.2), 0).healthy, 1, 0.05, "thirstiest at 8 V"); near(M.converter(8, M.scaleFor(0.6), 0).healthy, 0.5, 0.02, "typical at 8 V");
  for (const limit of [0.6, 0.9, 1.2]) { r = solve({ limit, kind: 1, trip: 8 }); assert.equal(r.state, "held"); near(r.v, 8, 1e-9, "4"); }
  r = solve({ limit: 3, kind: 1, trip: 8 }); near(r.v, 12, 1e-9, "5"); near(r.i, 1.52, 0.005, "5"); near(r.v * r.want.extra, 11.5, 0.05, "5");
  assert.ok(solve({ limit: 0.5, kind: 2 }).v < 5 && solve({ limit: 0.6, kind: 2 }).v > 5.5); near(solve({ limit: 1.2, kind: 2 }).v, 7, 1e-9, "6");
});
test("raising the limit never lowers the voltage, and the current never passes the limit", () => {
  for (const kind of [0, 1, 2]) for (const trip of [5, 7, 10]) for (const set of [8, 12, 15]) {
    let last = 0;
    for (let limit = 0.1; limit <= 3; limit += 0.05) { const r = solve({ kind, trip, set, limit }); assert.ok(r.v >= last - 1e-6 && r.i <= limit + 1e-6, JSON.stringify({ kind, trip, set, limit, v: r.v, last })); last = r.v; }
  }
});
