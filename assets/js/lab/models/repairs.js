// The jobs for the fault-finding lab. Data only: every reading comes from bench.js.
//
// pick: the right entry in PARTS. fault: what is broken, for bench.js (null: nothing is).
// key: the step and the row that settle it. The jobs and symptoms are invented for practice.
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else (root.AlpineModels = root.AlpineModels || {}).repairs = make();
})(globalThis, function () {
  "use strict";
  function bias(n) { return "Bias circuit, CH" + n + " (Q" + n + "57, Q" + n + "58, R" + n + "65, R" + n + "66)"; }
  var NONE = "Nothing is broken", UV = "Under-voltage circuit (Q930, R944)", CH = [1, 2, 3, 4], PARTS = [NONE];
  ["R901", "R902", "R903", "R904", "R905", "R906", "R909", "R910", "R911", "R912", "R915", "R916", "C901", "C902", "D901", "D902", "Q901", "Q902", "T901", "D801", "D802", "D803", "D808", "Q801", "Q802"].forEach(function (n) { PARTS.push(n); });
  CH.forEach(function (n) { PARTS.push(bias(n)); });
  [["59"], ["60"], ["61"], ["62"]].forEach(function (k) { CH.forEach(function (n) { PARTS.push("Q" + n + k); }); });
  CH.forEach(function (n) { PARTS.push("R" + n + "70"); });
  PARTS.push("IC920", "C926", "Q920", "Q921", UV);

  function job(pick, part, how, symptom, step, row, why) { return { pick: pick, fault: part ? { part: part, how: how } : null, symptom: symptom, step: step, row: row, why: why }; }
  var STUCK = "The bench supply, set to 12V, sat at about 8V. Raising the limit to 1.2A did not help. ";
  var JOBS = [
    job(bias(3), "R365", "open", STUCK + "Nothing is shorted, and nothing looks burned.", "A", "Q159 base to Q160 base", "R365 is open, so Q358 cannot hold the two driver bases together. Both output transistors of channel 3 conduct at once. The power-off checks pass, because no part is shorted."),
    job("D802", "D802", "short", STUCK + "The FETs survived.", "2", "D802 reverse", "One half of D802 is shorted. The winding joins the halves, so the meter reads zero in both directions, and the +23V rail reads as a short to ground too. The rail is not to blame."),
    job("Q902", "Q902", "weak", "New FETs were fitted, and they smoked at the first switch-on. Every part had passed a meter check.", "5.4 + 10nF", "Q904 pad, fall to 2.5V", "Q902 has good junctions and almost no gain, so it passes the diode test. It cannot pull charge out of a gate. Only the 10nF capacitors give it any charge to pull."),
    job("C901", "C901", "short", STUCK + "There was a burning smell near the power terminal.", "1.1", "C901, across it", "C901 is shorted, so R915 sits across the battery. C902 reads low too, but only because it is joined to C901 through the primary, R915 and R916. The lower reading is the culprit."),
    job("R909", "R909", "open", "One of the FETs became far too hot. The other three stayed cool.", "1.1", "R909, to the Q903 pad", "The gate of Q903 is connected to nothing. Q905 beside it is normal, so a check of one pad on each side could miss this."),
    job(NONE, null, "", "At the first try, with the supply set to 12V and limited to 0.3A, it sat at 7V and would not go higher.", "A", "Current, +23V rail", "Every reading matches a good board. The limit was below what a healthy amplifier wants, so the under-voltage circuit held it at the trip point."),
    job("D803", "D803", "open", "A pop, a few seconds after switch-on. The amplifier had no negative rail.", "2", "D803 forward", "D803 is open, so the -23V rail gets nothing while the -25V rail stays up. C822 between them is a 6.3V part. Stage A passes, because it feeds the rails after the rectifiers."),
    job("T901", "T901", "short", STUCK + "The FETs, the rectifiers and the output transistors have all been replaced already.", "4", "The same, on pins 5 to 6", "T901 has a shorted turn. Its windings still read 0Ω, as good ones do. Only the generator shows it, or a power-up when everything else has been cleared."),
    job("C926", "C926", "open", "It works. But every few weeks the FETs fail, always at switch-on.", "5.2", "Pin 4, just after REM", "C926 is open, so there is no soft start. The converter begins at full width into empty capacitors. A few seconds later, pin 4 looks normal."),
    job(UV, "R944", "open", "No sound and no rails. The supply current stays very low. Nothing gets warm.", "5.2", "Pin 16", "R944 is open, so Q930 never switches on, and pin 16 stays high. IC920 is told that the battery is flat. It has its supply and its reference, but makes no pulses."),
    job("Q261", "Q261", "short", STUCK + "The speaker on channel 2 had failed shortly before.", "3.1", "+23V to speaker +", "Q261 is shorted from collector to emitter. The rails do not read as shorted to ground, because the speaker terminal goes nowhere with the speaker off. The reading has to be taken from the rail to the terminal."),
    job("D902", "D902", "open", "Both FETs on side A have shorted, for the second time.", "1.2", "D902 forward", "D902 is open, so side B gets little drive. Side A does nearly all the work, the transformer saturates, and side A fails. The bad part is on the side that survived."),
    job("Q801", "Q801", "short", "It plays, with some distortion. All the preamp op-amps run hot.", "A", "+14V rail", "Q801 is shorted, so the op-amps get the whole +23V rail. The ohms check of Q801 shows it as well."),
    job("Q921", "Q921", "open", "REM is connected, and nothing happens at all.", "5.2", "Q921 collector", "REM should turn Q921 on and pull its collector to ground, and that turns on Q920. The collector stays at 14.4V, so the message stops at Q921."),
  ];
  return { JOBS: JOBS, PARTS: PARTS, NONE: NONE };
});
