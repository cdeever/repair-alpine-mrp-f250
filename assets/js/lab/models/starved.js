// Why a bench supply in current limit holds the MRP-F250 near one voltage: steady state, no signal.
//
// The supply gives its set voltage until the amplifier wants more than the current limit. Then the voltage
// falls until the wanted current equals the limit. If it reaches the under-voltage trip point first, Q930 and
// IC920 cut the drive back, and it stays there with only part of the wanted current delivered.
//
// From the schematic: turns ratio 5:8:1, the resistors that set each channel's current, Q930 with R944.
// Assumed:  4.5 mA for each of the 18 preamp op-amps, 45 mA for IC920, the LED and the FET gates, and 1 W of core
//           loss at 14.4 V. Snubber loss is C V^2 f. Trip point 7 V from the part values, 5 to 10 V with tolerance.
// Left out: start-up, ripple, how far the rails sag while the drive is cut back (that depends on the load), the resistance of the test leads, and any hunting around the trip point.
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else (root.AlpineModels = root.AlpineModels || {}).starved = make();
})(globalThis, function () {
  "use strict";
  var F = 44547, SNUB = 10, IDLE = 45e-3;
  // Rail voltages at full drive, for a voltage at the amplifier's terminals
  function rails(v) { return { v23: Math.max(0, 1.6 * v - 0.3), v25: Math.max(0, 1.8 * v - 0.7) }; }
  // Current drawn from each rail (the same on + and -)
  function loads(r) {
    var on = Math.tanh(r.v23 / 3);                                   // op-amps fade out as the supply dies
    var tail = Math.max(0, r.v25 - 1.2) / 20510;                     // R157 and R158, one channel
    var i25 = 4 * (tail + tail * 510 / 110 + 1.0 / 220 * Math.tanh(r.v25 / 3));   // tail, Q155/Q156, R167
    var i23 = 18 * 4.5e-3 * on + Math.max(0, r.v23 - 15) / 2700 + r.v23 / 47000;
    return { i23: i23, i25: i25 };
  }
  // Current that the converter wants from the battery side at voltage v. scale: how thirsty this healthy unit is.
  function converter(v, scale, extra) {
    var l = loads(rails(v)), loss = IDLE + 2 * 10e-9 * 4 * v * F + 0.07 * v / 14.4;
    return { healthy: scale * (3.2 * l.i23 + 3.6 * l.i25 + loss), extra: 3.2 * extra };
  }
  // p: { set, limit, trip, scale, kind: 0 none, 1 on the 23 V rails, 2 C901 shorted, extra: amps per rail }
  // C901 shorted puts 10 ohms from a FET drain to ground. While the converter runs, the drain swings between 0 and
  // twice the supply, so the power is double, and so is the current taken from the supply.
  function solve(p) {
    function want(v) {
      var c = converter(v, p.scale, p.kind === 1 ? p.extra : 0), s = p.kind === 2 ? v / SNUB : 0, run = v >= p.trip;
      var healthy = run ? c.healthy : IDLE, extra = run ? c.extra + 2 * s : s, always = s + IDLE;
      return { healthy: healthy, extra: extra, always: always, total: healthy + extra };
    }
    function done(volts, state, w, drive) {
      return { v: volts, i: Math.min(p.limit, w.total), state: state, want: w, drive: drive };
    }
    var full = want(p.set), at = want(p.trip), lo, hi, v, i;
    if (full.total <= p.limit) return done(p.set, "voltage", full, 1);
    if (p.set > p.trip && at.total <= p.limit) { lo = p.trip; hi = p.set; }
    else if (p.set >= p.trip && at.always <= p.limit) return done(p.trip, "held", at, (p.limit - at.always) / (at.total - at.always));
    else { lo = 0; hi = Math.min(p.set, p.trip) - 1e-6; if (want(hi).total <= p.limit) return done(hi, "limit", want(hi), 0); }
    for (i = 0; i < 50; i++) { v = (lo + hi) / 2; if (want(v).total > p.limit) hi = v; else lo = v; }
    return done(lo, "limit", want(lo), lo < p.trip ? 0 : 1);
  }
  function sweep(p, n, max) {
    var out = [];
    for (var k = 1; k <= n; k++) { var q = Object.assign({}, p, { limit: k * max / n }); out.push(solve(q).v); }
    return out;
  }
  // The scale that makes a healthy unit draw `amps` at 14.4 V
  function scaleFor(amps) { return amps / converter(14.4, 1, 0).healthy; }
  return { solve: solve, sweep: sweep, converter: converter, rails: rails, loads: loads, scaleFor: scaleFor };
});
