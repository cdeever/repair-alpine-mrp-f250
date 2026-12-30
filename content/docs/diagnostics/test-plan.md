---
title: "Test Plan"
weight: 2
---

# Diagnostic Test Plan

This test plan was developed for a specific failure case but applies to general DC/DC converter and power supply troubleshooting. Circuit details are from schematic 3/3 (service manual page 11); see [Power Supply]({{< relref "/docs/how-it-works/power-supply" >}}).

{{< hint info >}}
**Fresh Start Approach:** This plan is structured to verify everything from scratch, setting aside previous assumptions. Let the measurements guide the diagnosis.
{{< /hint >}}

For the bench, print the one-page [Bench Sheet]({{< relref "/docs/diagnostics/bench-sheet" >}}): the power-off checks and Stage A, with blanks to fill in.

## Symptom Summary

- Smoked twice (original failure + after FET replacement)
- The two original FETs found shorted were Q903 and Q905 (side A, next to the power terminal)
- No visible damage on PCB
- IC920 (PWM controller) reported producing pulses
- With FETs installed: bench supply set to 12V stayed in current limit at about 8V while the limit was raised step by step to about 1.2A; it never reached 12V
- The replacement FETs were not shorted after the second event, so the smoke probably came from another part
- Uncertain: in the second event, the side A FETs (Q903, Q905) may have run hotter than side B ([what that points to]({{< relref "/docs/diagnostics/failure-modes" >}}#side-a-may-have-run-hotter))
- Second event timeline: a few minutes at about 8V with nothing warm; powered down; on powering up again, a pop and smoke after 10–20 seconds
- Output transistors checked in circuit for shorts only (none found); not tested out of circuit or under voltage
- B+ to GND resistance unstable (rises then falls)

{{< hint warning >}}
See [Possible Failure Modes]({{< relref "/docs/diagnostics/failure-modes" >}}) for the full list of candidate faults and which phase tests each one.

**The 8V / 1.2A reading is not a fault signature by itself.** The manual's no-signal current is 0.5–1.2A at 14.4V and the operating range is 10.5–16V. But a healthy unit is estimated to need only about 0.5A at 8V, so the reading leans towards an extra load ([try it]({{< relref "/docs/diagnostics/failure-modes" >}}#try-it-why-does-it-sit-at-8v)). Stage A shows whether that load is on the amplifier side. Do not repeat that test condition; use the staged power-up below.
{{< /hint >}}

## Questions to Answer Before Any Testing

| Question | Why it matters | Answer |
|----------|----------------|--------|
| Which part actually smoked? | Narrows the fault. Inspect R915/R916, R909–R912, R905/R906 and the FET bodies under magnification | |
| Which FETs are fitted now? | The original 2SK3662 is a logic-level part in a fully insulated package | onsemi FDPF041N06BL1-F154, bought from DigiKey. Standard threshold (2–4V), not logic-level. Now removed from the board. See [A3]({{< relref "/docs/diagnostics/failure-modes" >}}#a3-unsuitable-replacement-fets) |
| Do the fitted FETs have exposed metal tabs? | Bare tabs on the shared heatsink short the two primary ends together | No, all plastic |
| Were the FETs clamped to the heatsink during the last test? | A TO-220 in free air overheats at a few watts | |

## Bench Supply for This Repair

The bench supply is a Mastech-branded dual-output version of the HY3005 (the single HY3005 is 0–30V, 0–5A), most likely an HY3005D-2: two 0–30V, 0–5A channels. **Exact model not yet confirmed.** Dual units in this family also exist at 3A per channel (HY3003D-2), so read the label before relying on a figure. The plan below works with either.

| Stage | Needs | Dual 0–30V supply |
|-------|-------|-------------------|
| Phase 5, FETs removed | Under 0.3A at 14.4V | Yes, one channel |
| Stage A back-feed | ± rails, 0.2A limit per rail | Yes: the two channels in series, junction to GND. Use the supply's series/tracking mode if it has one, otherwise wire the channels in series by hand and set each separately |
| Stages C and D, first power-up and idle | 0.5–1.2A plus start-up inrush; limit at 3A or more | Yes: one channel with its current limit at maximum. If the channels are 3A, use parallel mode if the supply has it |
| Phase 10–11, rails and signal with no load | About 1A | Yes |
| Phase 12.1, 1W per channel | 2–3A | Yes with a 5A channel or parallel mode; marginal on a single 3A channel |
| Phase 12.2, 10W per channel | 8–12A | No: fused car battery |
| Phase 12.3 and 13, full power | 18 ±5A | No: fused car battery |

To confirm before use: note the exact model number, the per-channel current rating, and whether the front panel has series/parallel (tracking) switches. Check that a channel's current knob is turned fully up before Stage C; the last attempt failed because the supply was current-limiting.

## Discharging the Rails

{{< hint danger >}}
**Drain the ±25V rails first, slowly.** Hold a 470Ω 2W resistor across C802 for about 5 seconds, then across C803. The ±23V rails follow through D804/D805. Then check C802, C803, C806 and C807 with a meter.

**Never short the ±23V rails (C806, C807) to discharge them.** The charge left in C802/C803 then goes into C821/C822, which are 6.3V parts. Simulated from full rails, C821 sees about 13V.
{{< /hint >}}

## Pre-Test Setup

- [ ] Remove Q903, Q904, Q905, Q906 (switching FETs)
- [ ] Disconnect any speaker connections
- [ ] Disconnect RCA inputs
- [ ] Have a way to switch REM separately from B+ (a clip lead from B+ to REM)

## Which Parts to Remove

**Only the four switching FETs must come out.** Test everything else on the board first. Lift another part only when its row below says so, because each removal risks a pad.

| Part | Remove? | When and why |
|------|---------|--------------|
| Q903–Q906 (FETs) | **Yes, always** | They stay out for Phases 0–5 and Stage A. Test them on the bench: gate to source and gate to drain open both ways, and with the gate shorted to the source, only the body diode from drain to source |
| C821, C822 (220µF 6.3V) | **Recommended** | Main suspects for the pop, and they can vent at the base, where it does not show. Check the base, then measure capacitance and ESR with the part off the board. Refit or replace them before applying any power, including Stage A |
| D802, D803 (rectifiers) | If in doubt | An in-circuit test cannot show one open half. Lift them if Phase 2 reads oddly, or if C821 or C822 is damaged. Remove the heatsink screw first, so the leads are not strained. Refit before Stage C |
| C934 (470µF 6.3V) | If in doubt | Its top looked uneven in a blurred photo. Remove it if it is domed or leaking |
| R909–R912, R905, R906, D901, D902 | Only if a reading is wrong | They can be measured in place once the FETs are out |
| C901, C902 (0.01µF) | Only if they look shorted | In place, check only for a short. To measure the value, lift one end |
| Q901, Q902 | Replace as a pair, **after measuring** | Q902's body is marked (see [step 1.2](#12-q901-q902---2sb1132-pnp-turn-off-transistors)). Record its readings in place first, because they are evidence. Then run the 10nF test in step 5.4 with the parts fitted |
| R270 (and R170, R370, R470) | No | Measure in place. See [step 3.2](#32-channel-2-inspect-r270-closely) |
| Q161, Q162 and the other output transistors | Only on a suspect channel | Remove them only on a channel that differs from the others in Phase 3.1 or Stage A |
| T901, L920, IC920, op-amps, Q801, Q802 | No | Test in place. Remove one only when the tests point at it |

**Capacitors in circuit:** capacitance readings are not valid, because the meter also measures everything connected in parallel. ESR readings can also be wrong: a good capacitor in parallel hides a bad one. For example, C821 has C802 and C806 in series across it, about 180µF, so it can read close to normal even when it is open. In circuit, trust only a dead short, and lift the part to confirm it. Discharge every capacitor before connecting a meter.

Photograph each part before lifting it, and mark the polarity of capacitors and diodes. **Everything except the FETs must be back in place before Phase 5.**

---

## Phase 0: Visual & Basic Verification

### 0.1 Visual Inspection

Examine the entire board carefully under good lighting (magnification helps).

| Check | Location | Observations |
|-------|----------|--------------|
| Burned/discolored components | Entire board | |
| Discolored or cracked SMD resistors | R905, R906, R909–R912, R915, R916, R901–R904 | |
| Burned traces or pads | Near power section | |
| Cracked solder joints | D802, D803, around transformer T901, L920 | |
| Bulging capacitors | C905, C906, C806, C807 | |
| Vented, domed or leaking small electrolytics (the pop) | C821, C822 (6.3V, near the rectifiers) first; then C819, C820 | |
| Physical damage to FET pads | Q903-Q906 locations | |
| Solder bridges | IC920, FET pads | |
| Solder debris at the Q903 gate | Gap between the gate copper and the ground copper beside it, and between the gate and drain pads | Photo: bead and bright specks. Bead since removed. Clean, then check with a meter: gate to GND about 470Ω, gate to drain not near 0Ω |
| Q902 body (beside D902) | Rough, pitted patch; compare with Q901 | Photo: surface damage, possibly from solder. Needs testing: [step 1.2](#12-q901-q902---2sb1132-pnp-turn-off-transistors) |
| T901 primary joints | The three large joints beside TH920. Pin 1 (side A) is the worst | Photo: dull, browned flux; possible crack at pin 2. Reflow |
| Solder spike by the fuse holder | Ground strip at the board edge, pointing at a fuse terminal | Photo: close, not touching. Trim |
| Residue across the TH920 traces | Beside T901 | Photo: clean off |
| C934 | Near C802 | Photo: top looks uneven, blurred |
| C451 | Channel 4 input | Photo: taller than C151 and C251. Check value and polarity |
| Signs of previous repair | Entire board | R270 (channel 2): see [step 3.2](#32-channel-2-inspect-r270-closely) |

### 0.2 Basic Continuity (Power Off, FETs Removed)

| Test | From | To | Expected | Actual | Pass/Fail |
|------|------|-----|----------|--------|-----------|
| Fuse F901 | Blade 1 | Blade 2 | <0.1Ω | | |
| Fuse F902 | Blade 1 | Blade 2 | <0.1Ω | | |
| B+ path | CN921 BATTERY | T901 pin 2 | <1Ω (through fuses and L920) | | |
| Primary half A | T901 pin 2 | Q903/Q905 drain pads | ~0Ω | | |
| Primary half B | T901 pin 2 | Q904/Q906 drain pads | ~0Ω | | |
| Ground | CN921 GND | FET source pads | <0.5Ω | | |
| Ground | CN921 GND | T901 pin 5 | <0.5Ω (through L801) | | |

### 0.3 Dead Short Check (Power Off, FETs Removed)

| Test | Positive | Negative | Expected | Actual | Pass/Fail |
|------|----------|----------|----------|--------|-----------|
| B+ to GND | B+ terminal | GND terminal | Starts low and climbs as C905/C906 charge; must not settle below a few hundred Ω | | |
| B+ to heatsink | B+ terminal | Heatsink | Not near 0Ω | | |

A steady reading near 10Ω from B+ to GND points at a shorted snubber capacitor (C901 or C902).

---

## Phase 1: Gate Network and Snubbers (Power Off)

{{< hint danger >}}
**HIGHEST PRIORITY.** Two FETs shorted in the original failure. A shorted FET puts battery voltage onto its gate, which commonly opens the 2.2Ω gate resistor and stresses the turn-off transistor.
{{< /hint >}}

Side A is Q903 + Q905. Side B is Q904 + Q906. **Side A is where the original FETs shorted, so check R909, R911, R905, D901 and Q901 first.** Physical order along the heatsink edge (component side, manual page 7): D803, D802, Q904, Q906, Q903, Q905, then the power terminal.

### 1.1 Resistors and Capacitors

| Component | Function | Expected | Measured | Pass/Fail |
|-----------|----------|----------|----------|-----------|
| R909 | Q903 gate resistor | 2.2Ω | | |
| R911 | Q905 gate resistor | 2.2Ω | | |
| R910 | Q904 gate resistor | 2.2Ω | | |
| R912 | Q906 gate resistor | 2.2Ω | | |
| R905 | Side A series resistor | 10Ω | | |
| R906 | Side B series resistor | 10Ω | | |
| R903 | Side A gate pull-down | 470Ω | | |
| R904 | Side B gate pull-down | 470Ω | | |
| R901 | IC output A pull-down | 1kΩ | | |
| R902 | IC output B pull-down | 1kΩ | | |
| R915 | Snubber A | 10Ω | | |
| R916 | Snubber B | 10Ω | | |
| C901 | Snubber A, 0.01µF | Not shorted | | |
| C902 | Snubber B, 0.01µF | Not shorted | | |

Measure each gate resistor from the FET gate pad to the gate bus, so the reading includes the solder joints. Gate pad to GND should read about 470Ω on all four pads.

### 1.2 Q901, Q902 - 2SB1132 (PNP) Turn-Off Transistors

Base is on the IC920 output, emitter on the gate bus, collector on GND.

**Q902 is suspect.** Photos show a rough, pitted patch on its body, possibly from hot solder. Test it before removing it, and compare every reading with Q901:

| Q902 emitter to GND (ohms) | Meaning |
|------|---------|
| About 470Ω, same as Q901 | Not shorted. It could still be open or weak, so do the diode tests below and step 5.4 |
| Near 0Ω | The side B gate bus is shorted to ground, most likely by Q902. Side B had no drive |

A pass on the meter does not clear it. Replace Q901 and Q902 together once the readings are recorded.

| Test | Red Lead | Black Lead | Expected | Actual | Pass/Fail |
|------|----------|------------|----------|--------|-----------|
| **Q901** |||||
| E-B forward | Emitter | Base | 0.5-0.7V | | |
| C-B forward | Collector | Base | 0.5-0.7V | | |
| B-E reverse | Base | Emitter | See note | | |
| B-C reverse | Base | Collector | OL or high | | |
| **Q902** |||||
| E-B forward | Emitter | Base | 0.5-0.7V | | |
| C-B forward | Collector | Base | 0.5-0.7V | | |
| B-E reverse | Base | Emitter | See note | | |
| B-C reverse | Base | Collector | OL or high | | |

**Note:** In circuit, base to emitter is paralleled by R905/R906 + D901/D902, so "base positive, emitter negative" shows the diode (about 0.6V), not OL. Emitter to collector is paralleled by 470Ω. If a reading is doubtful, lift the part and test it alone.

**Part Number:** 48E39095S01 (2SB1132)

### 1.3 D901, D902 - DAN202 Dual Diodes

| Diode | Forward, each half | Reverse, each half | Pass/Fail |
|-------|--------------------|--------------------|-----------|
| D901 | 0.5-0.7V / Actual: _____ | OL / Actual: _____ | |
| D902 | 0.5-0.7V / Actual: _____ | OL / Actual: _____ | |

---

## Phase 2: Secondary Rectifier Diodes (Power Off)

{{< hint warning >}}
**HIGH PRIORITY** - A shorted rectifier is a short across the transformer secondary. An open D802 or D803 puts nearly the full rail voltage on C821 or C822 (6.3V parts), which fits the pop.
{{< /hint >}}

D802 and D803 are dual diodes in three-lead packages. **In circuit, the transformer winding joins the two halves, so the meter reads both at once.** One shorted half shows, but not which one. One open half does not show at all. A part that is open altogether may not read OL either: other parts give the meter a path, and it then shows about 1V instead of 0.2-0.5V (calculated for D803). Lift the part to test each half; do this if anything reads oddly, or if C821 or C822 is damaged.

### D802 - FCH10A15 (Schottky, common cathode) → +23V
### D803 - FRH10A15 (Schottky, common anode) → -23V

| Diode | Forward | Reverse | Pass/Fail |
|-------|---------|---------|-----------|
| D802 in circuit (both halves) | 0.2-0.5V / Actual: _____ | See note / Actual: _____ | |
| D802 lifted | 0.2-0.5V / Actual: _____ / _____ | OL or high / Actual: _____ / _____ | |
| D803 in circuit (both halves) | 0.2-0.5V / Actual: _____ | See note / Actual: _____ | |
| D803 lifted | 0.2-0.5V / Actual: _____ / _____ | OL or high / Actual: _____ / _____ | |

### D801, D808 - 11EFS2 → ±25V

| Diode | Forward (Red→Anode) | Reverse (Red→Cathode) | Pass/Fail |
|-------|---------------------|----------------------|-----------|
| D801 | 0.4-0.6V / Actual: _____ | See note / Actual: _____ | |
| D808 | 0.4-0.6V / Actual: _____ | See note / Actual: _____ | |

**Note:** In circuit, the reverse reading charges the filter capacitors through the winding, so it starts low and climbs. A reading that stays near 0V in both directions means shorted. OL in the forward direction means open, or a cracked joint: probe from the transformer pin to the capacitor, not on the diode leads, so that the joints are included.

---

## Phase 3: Secondary Rail Load Test (Power Off)

Measure resistance from each rail to GND. Readings drift as capacitors charge; note the settled value and compare the positive and negative rails with each other.

| Rail | Test Point | Expected | Actual (settled) | Pass/Fail |
|------|------------|----------|------------------|-----------|
| +23V | C806 positive | >100Ω, similar to -23V | | |
| -23V | C807 negative | >100Ω, similar to +23V | | |
| +25V | C802 positive | >100Ω | | |
| -25V | C803 negative | >100Ω | | |
| +14V | Any op-amp pin 8 | >100Ω | | |
| -14V | Any op-amp pin 4 | >100Ω | | |

**Failure Indicators:**
- Very low resistance (<10Ω) that doesn't rise = short on that rail
- One polarity much lower than the other = leaky component on that rail

Also check the regulators Q801 (2SC3421, NPN) and Q802 (2SA1358, PNP) with a diode test: two junctions of 0.5-0.7V each, no collector-emitter short.

### 3.1 Output Stage, Per Channel (Power Off)

The output transistors have only been short-tested so far. These checks look for damage a short test misses. Channel 1 references are shown; use 2xx, 3xx, 4xx for the others. Compare the four channels with each other: the odd one out is the suspect.

| Check | CH1 | CH2 | CH3 | CH4 | Expected |
|-------|-----|-----|-----|-----|----------|
| R170, each half (0.1Ω × 2) | | | | | ~0.1Ω, not open |
| R168 (2.2Ω, Q161 base) | | | | | 2.2Ω, not discolored |
| R169 (2.2Ω, Q162 base) | | | | | 2.2Ω, not discolored |
| R179 (2.2Ω, output network) | | | | | 2.2Ω, not discolored |
| R167 (220Ω, between driver emitters) | | | | | 220Ω |
| Speaker + terminal to +23V rail | | | | | High, same on all channels |
| Speaker + terminal to -23V rail | | | | | High, same on all channels |
| Speaker + terminal to GND | | | | | High, same on all channels |
| Q161 / Q162 diode test (B-E, B-C) | | | | | 0.5-0.7V each, no C-E reading |
| Q159 / Q160 diode test (B-E, B-C) | | | | | 0.5-0.7V each, no C-E reading |
| Q157 / Q158 diode test | | | | | 0.5-0.7V each junction |

A power-off test cannot show a bias fault or a transistor that leaks only under voltage. Stage A below tests for those. Remove output transistors for out-of-circuit testing only on a channel that reads differently from the others here or in Stage A.

### 3.2 Channel 2: Inspect R270 Closely

Photos show flux residue around all three R270 joints. The same joints on channel 1 look clean. It may have been resoldered during this repair, but that is not certain, so **treat channel 2 as possibly repaired before**.

| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| R270 joints, magnified, after cleaning off the flux | Smooth and shiny, no ring crack, no solder bridge | | |
| R270 body | No crack or discoloration; same value marking as R170 | | |
| R270, each half (subtract the reading with the probes touching) | ~0.1Ω, same as R170, R370 and R470 | | |
| Q261 / Q262 | Same part numbers as the other channels: 2SC5100 / 2SA1908 | | |
| R268, R269, R279 | 2.2Ω, not discolored | | |

In Stage A, read channel 2 first.

---

## Phase 4: Transformer T901 (Power Off)

**Pins:** primary 1 – 2 (centre tap, +B) – 3. Secondary 4 – 5 (centre tap, GND via L801) – 6 – 7.

| Test | Pins | Expected | Actual | Pass/Fail |
|------|------|----------|--------|-----------|
| Primary half A | 1 – 2 | Continuity, ~0Ω | | |
| Primary half B | 2 – 3 | Continuity, ~0Ω | | |
| Secondary half | 4 – 5 | Continuity, ~0Ω | | |
| Secondary half | 5 – 6 | Continuity, ~0Ω | | |
| Extension | 6 – 7 | Continuity, ~0Ω | | |

{{< hint warning >}}
**A DMM cannot detect shorted turns.** These windings are a few turns of heavy wire and read 0.0Ω when healthy. Only an open winding shows up here. In circuit, primary to secondary is not open either: it reads the same as B+ to GND.
{{< /hint >}}

**Optional checks for shorted turns:**
- **LCR meter:** inductance of 1–2 and 2–3 should match within a few percent.
- **Signal generator:** with the FETs removed, drive pins 1–2 with a small 40–50kHz sine and scope pins 5–6. Keep the secondary below about 0.2V peak so the rectifiers stay off. Expect 1.6 × the primary voltage. A shorted turn loads the generator heavily and collapses the output.

If neither is available, the series-lamp power-up in Stage C is the practical test.

---

## Phase 5: Control Circuit, Powered, FETs Removed

If a dual supply is available, do [Stage A](#stage-a-back-feed-of-the-amplifier-side-fets-still-out) first: it shows which side of the transformer the extra load is on.

**Setup:** Bench supply at 14.4V, 300mA current limit, B+ and GND connected, REM open.

### 5.1 Standby

| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| Supply current, REM open | ~0mA (manual: 0.1mA after 15 s) | | |
| IC920 pin 12 | 0V (Q920 is off) | | |

Now connect REM to B+.

### 5.2 IC920 DC Voltages (REM on)

| Pin | Function | Expected | Actual | Pass/Fail |
|-----|----------|----------|--------|-----------|
| 12, 8, 11 | Vcc and output collectors | 14.4V | | |
| 14, 13 | Vref, output control | 5.0V ±0.1V | | |
| 7 | GND | 0V | | |
| 4 | Dead-time / soft start | 5V at switch-on, falls to 0V in 1–3 s | | |
| 5 | CT | ~1.8V | | |
| 6 | RT | ~3.8V | | |
| 1 | Protection input | ~1.6V, must be below pin 2 | | |
| 2 | 2.5V reference | 2.5V | | |
| 15 | 2.5V reference | 2.5V | | |
| 16 | Under-voltage input | 0V, must be below pin 15 | | |
| 3 | Feedback | ~0.1V | | |
| 9, 10 | Emitter outputs | ~6V average on a DMM | | |

| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| Supply current, REM on, FETs out | Well under 100mA | | |

If pin 4 does not fall to 0V, suspect C926 or R928. If pin 4 is at 0V the instant REM is applied, C926 has lost its capacitance and there is no soft start.

### 5.3 IC920 Outputs (Oscilloscope)

| Test Point | Expected | Actual | Pass/Fail |
|------------|----------|--------|-----------|
| Pin 9 | Square wave, about 45kHz (40–50kHz) | Freq: _____ | |
| Pin 10 | Square wave, about 45kHz (40–50kHz) | Freq: _____ | |
| Amplitude | 0V to about 13V | _____ V | |
| Duty cycle | About 45% each | _____ % | |
| Phase | Never high at the same time | Yes / No | |
| Dead time, end of one pulse to start of the other | About 1µs (estimate) | _____ µs | |

Pins 8 and 11 are tied to the supply and show steady 14.4V. They are not the outputs.

### 5.4 Gate Pads (Oscilloscope)

Probe each of the four FET gate pads.

| Gate pad | Amplitude (~11-12V) | Falling edge fast and clean | Pass/Fail |
|----------|---------------------|-----------------------------|-----------|
| Q903 | _____ V | | |
| Q905 | _____ V | | |
| Q904 | _____ V | | |
| Q906 | _____ V | | |

Then solder a 10nF capacitor from one gate pad to its source pad on each side, to stand in for the FET gates, and repeat:

| Side | Rising edge | Falling edge | Overlap with other side | Pass/Fail |
|------|-------------|--------------|-------------------------|-----------|
| A (Q903/Q905) | | | None | |
| B (Q904/Q906) | | | None | |

**Reading the result:**
- With the 10nF capacitor: down to 2.5V in about 1µs = Q901/Q902 working. The gate cannot fall faster than the IC pin, which R901 and C907 slow down
- With the 10nF capacitor: about 7µs = turn-off transistor on that side is not conducting
- **Without the capacitor, both cases look the same.** A dead Q901 or Q902 does not show, so do not skip the capacitors
- No signal on one pad only = that pad's 2.2Ω resistor is open
- Low amplitude on one side = R905/R906, D901/D902 or the IC output on that side

Remove the test capacitors afterwards.

{{< hint info >}}
**Stop here if any gate waveform is wrong.** Do not fit FETs until all four pads are correct.
{{< /hint >}}

### Try It: Scope the Gate Drive

This is a practice run for 5.3 and 5.4. The two scope screens show what the circuit should do, calculated from the schematic. Tap a ring on the drawing to move a probe, or choose it from the lists.

{{< lab name="gate-drive" models="gatedrive" caption="Calculated from the schematic values, not measured on this amplifier. Red shading marks the time when both sides are on." >}}
**Included:** the output transistors of IC920, the resistors, C907/C908, D901/D902, Q901/Q902, and the soft start. The same circuit was solved in ngspice, and agrees. With FET gates connected, the average voltages come within 0.3V of the manual's table (6V on pin 9, 5.6V on the gate bus).

**Left out:** ringing and wiring inductance, delays inside Q901 and D901, the current limit of IC920, and the effect of the drain on the gate. A real trace will have some ringing and rounder corners.

**Assumed:** a dead time of 1.1µs in IC920. The data sheets do not give it for this frequency, so it was chosen to fit the manual's 6V average. It has its own slider, and it is worth measuring. A FET is counted as on above 2.5V, the highest threshold in its data sheet. With D901 or R905 open, the gate voltage depends on the reverse breakdown of Q901, taken as 8V.
{{< /lab >}}

1. **[A healthy board, FETs out](#lab=gate-drive).** Two square waves of about 12V, never high together. The gate falls below 2.5V in about 0.3µs.
2. **[Now Q901 is dead](#lab=gate-drive&fault=1).** Nothing changes. With no capacitance on the pad, R903 pulls the gate bus down without help.
3. **[Add the 10nF capacitors](#lab=gate-drive&fault=1&load=1).** The fault appears. The Q903 pad takes about 7.4µs to fall, and both sides are on together for 6.3µs of every cycle. With FETs fitted, that is a short across the transformer primary.
4. **[The same test on a healthy board](#lab=gate-drive&load=1).** About 1µs, and no overlap. This is the trace to look for.
5. **[R909 open](#lab=gate-drive&fault=2&ch2=3).** The Q903 pad is dead, and its neighbour Q905 is normal. Probing only one pad on each side would miss it.
6. **[D901 or R905 open](#lab=gate-drive&fault=3&ch2=0).** Pin 9 is normal, but both pads on side A reach only about 5V.
7. **[Soft start working](#lab=gate-drive&load=1&since=0.5)**, half a second after REM: the pulses are still narrow. **[C926 open](#lab=gate-drive&load=1&since=0&fault=5):** full width from the first instant.
8. **[An 8V supply](#lab=gate-drive&load=1&vcc=8).** The gates reach less than 6V. That is why the plan uses 14.4V here.

**The lesson:** the capacitors are the test. Without them, a dead turn-off transistor passes, and the new FETs are the first to find out.

---

## Phase 6: Control/Protection Transistors (only if Phase 5 fails)

Use the powered voltages from [Terminal Voltages]({{< relref "/docs/diagnostics/terminal-voltages" >}}) rather than in-circuit diode tests; the DTA/DTC parts have built-in resistors and do not test like plain transistors.

| Symptom in Phase 5 | Look at |
|--------------------|---------|
| No 14.4V on IC920 pin 12 with REM on | Q921 (C should be ~0V), Q920, R923, R924 |
| Pin 1 above pin 2 | Thermistors TH920–TH924, D922–D925, R932–R936, R946 |
| Pin 16 above pin 15 | Q930, R943, R944 |
| No Vref | IC920, or a short on the 5V bus |

---

### Try It: Find the Fault

This is a rehearsal of the whole plan, before the real session. One part is broken. Tap a step on the diagram, or choose it from the list, and read its results in the table. Then name the part and press *Repair it*.

{{< lab name="bench-fault" models="circuit gatedrive bench repairs" caption="Calculated from the schematic, with one part broken. The jobs are invented, and none of the readings come from this amplifier." >}}
**Included:** the gate networks, the snubbers, the rectifiers, both regulators and all four power amplifiers, solved together as one circuit with the FETs removed. In-circuit readings mislead here as they do on a bench, because the meter reads every part that lies between its leads. The same circuits were solved in ngspice, and agree. The gate pads come from the model in [Scope the Gate Drive](#try-it-scope-the-gate-drive).

**Left out:** damage that spreads, heat, intermittent faults, bad solder joints, and the wait while capacitors charge. In a real amplifier, one failure often takes other parts with it. So one bad part found is not the end of the search.

**Assumed:** typical transistors and diodes, 20kΩ from B+ to GND, 10kΩ from each 14V rail to GND, and 100µH in half of the transformer primary. So the readings of a good board are a guide to the pattern. On the real board, compare one side with the other, and one channel with the next. The voltages on the IC920 pins, except pins 9 and 10, are the manual's.
{{< /lab >}}

**A guided start.** Job 1 begins like the second event on this amplifier. That does not mean it has the same fault.

1. **[Is something shorted?](#lab=bench-fault&job=1&step=0)** B+ to GND reads the same as a good board.
2. **[Is an output transistor shorted?](#lab=bench-fault&job=1&step=5)** All four channels match. A short test can go no further than this.
3. **[Feed the rails from the bench supply](#lab=bench-fault&job=1&step=7).** The supply reaches its 0.2A limit at only ±2.8V, so the extra load is on the amplifier side. Channel 3 gives itself away: 18mV across R370 and almost nothing on the other three. Its driver bases are 2.5V apart, and those of the other channels are 0.8V apart.

Channel 3 is biased hard on. Choose its bias circuit, and press *Repair it*. The lab will also point out that some power-off checks were skipped. On the real amplifier, do them all first.

**A trap to try.** In [Job 3](#lab=bench-fault&job=3&step=2), every meter check passes, and so does [the scope on bare gate pads](#lab=bench-fault&job=3&step=9). [Fit the 10nF capacitors](#lab=bench-fault&job=3&step=10), and one side turns off far too late.

The other jobs have no guide. *Another job* picks one at random. In one of them, nothing is broken.

**The lesson:** no single check finds everything. Power-off checks find shorted and open parts, Stage A finds bias faults, and the 10nF capacitors find weak turn-off transistors. That is why the plan has all of them.

---

## Test Results Summary

### Components Requiring Replacement

| Ref | Part Number | Description | Reason |
|-----|-------------|-------------|--------|
| | | | |
| | | | |
| | | | |

### Components Verified Good

| Ref | Description | Test Phase |
|-----|-------------|------------|
| | | |
| | | |
| | | |

{{< hint info >}}
**Note:** Starting fresh - populate this table only with components verified during THIS test sequence.
{{< /hint >}}

---

## Staged Power-Up (After Repairs)

{{< hint danger >}}
**Stage A needs Phases 0–3 to pass. Stages B to D need all of Phases 0–5 to pass.** Never limit the supply below the amplifier's normal idle current and then judge the result.
{{< /hint >}}

### Stage A: Back-Feed of the Amplifier Side (FETs Still Out)

**Do this before Phase 5 if possible.** It needs only the power-off checks (Phases 0–3) to pass, and it shows which side of the transformer the extra load is on. It does not test D802/D803, because it bypasses them.

This needs a dual (±) bench supply (see "Bench Supply for This Repair" above), or two separate supplies or batteries in series with the junction on GND; ±12V is enough. It proves the output stages, regulators and preamp are healthy without running the converter.

1. Leave the power terminals disconnected.
2. Connect the dual supply to +23V (C806 positive), -23V (C807 negative) and GND.
3. Start the thermal camera recording, if there is one. Set the current limit to 0.2A per rail. The ±25V rails are fed through D804/D805, which are small signal diodes, and a 0.5A fault could destroy them. Raise the limit only if R801 and R802 show normal voltage. Raise both rails together from 0V to ±20V (or as high as the supplies allow), watching the current as the voltage rises. A current that climbs steeply with voltage means something is breaking down or a channel is conducting.
4. At the end, turn both rails down together over several seconds, then follow [Discharging the Rails](#discharging-the-rails).

| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| Current per rail at ±20V | About 0.13A (estimate), similar on both rails. Hitting the 0.2A limit before ±20V means the extra load is here | | |
| Voltage across R801 and R802 (2.2Ω) | About 0.1V (45mA each, estimate) | | |
| +14V / -14V rails | About ±14V | | |
| DC at each speaker terminal | Near 0V (the mute and protection circuits are unpowered, so judge only gross faults) | | |
| Voltage across each half of R170, R270, R370, R470 | A few mV at most (manual voltages show the output transistors almost off at idle) | | |
| Voltage between Q159 and Q160 bases, each channel | About 2.2V (+1.1V and -1.1V to GND) | | |
| Output and driver transistor temperature | Cold | | |
| Anything heating | No | | |

### Stage B: Fit the FETs

- [ ] FETs are known good. The set that went through the second smoke event is suspect: none shorted, but two may have run hot. Plan on a new set of four
- [ ] FETs are 60V or more. Logic-level (4V drive) is preferred. The FDPF041N06BL1 is not logic-level, but it is OK to use with at least 11V at the amplifier's terminals. See [the conditions and the recommended replacement]({{< relref "/docs/repair/dcdc-failures" >}}#acceptable-substitutes)
- [ ] FET footprints cleaned, no solder debris around the gate pads
- [ ] If the package has a metal tab, an insulator is fitted under each one
- [ ] FETs clamped to the heatsink
- [ ] B+ terminal to heatsink does not read near 0Ω
- [ ] Each gate pad to GND still reads about 470Ω
- [ ] Drain pads to GND: not shorted (reads the same as B+ to GND)

### Stage C: Power-Up Through a Series Lamp

**Setup:** 14.4V supply with the current limit at 3A or more (or a battery with a 5A fuse). A 12V 55W headlamp bulb in series with B+. No speakers, no signal. Meter on the amplifier's own B+ and GND terminals.

| Step | Action | Expected | Stop if |
|------|--------|----------|---------|
| 0 | Start the thermal camera recording, with all four FETs in view | Side A and side B warm equally | One side clearly hotter |
| 1 | Apply B+ with REM open | No current, bulb dark, all gates 0V | Any measurable current |
| 2 | Connect REM | Bulb may flash once, then stay dark or barely glow | Bulb stays bright |
| 3 | Wait 3 seconds | Current settles between 0.5 and 1.2A | Current above 1.5A or still climbing |
| 4 | Read terminal voltage | Above 11V | Below 11V |
| 5 | Read rails | ±23V rail ≈ 1.6 × terminal voltage, both polarities equal. ±25V rail about 2V above the ±23V rail | Rails missing or unequal, or more than about 5V between the 25V and 23V rails (C821/C822 are 6.3V parts) |
| 6 | Run 2 minutes | FETs and T901 barely warm; R915/R916 warm is normal | Any part too hot to touch |

**A bright lamp with the terminals stuck near 7–8V** is the under-voltage circuit holding the converter back because something is drawing too much. It is the same state as the second event. Switch off; do not wait for it to clear.

If it stops at step 2 or 3 with correct gate waveforms and good rectifiers, the remaining suspects are the transformer and whatever is loading the rails.

After step 6, switch off and on several times, watching the first seconds of each start. The second smoke event happened shortly after a restart.

### Stage D: Direct Power

Remove the lamp. Set the supply to 14.4V with a 3A limit and repeat steps 1–6. Then continue with Post-Repair Verification.

---

## Post-Repair Verification

{{< hint warning >}}
**Only proceed after the Staged Power-Up passes** - These tests verify the amplifier is fully functional before connecting to real speakers.
{{< /hint >}}

### Phase 10: Power Supply Rail Verification

**Setup:** Bench supply at 14.4V, 3A limit, no load connected. The rails are unregulated; at other input voltages expect about 1.6 × the terminal voltage on the ±23V rail.

| Rail | Test Point | Expected at 14.4V | Actual | Pass/Fail |
|------|------------|-------------------|--------|-----------|
| +23V | C806 positive | +22 to +24V | | |
| -23V | C807 negative | -22 to -24V | | |
| +25V | C802 positive | +24 to +26V | | |
| -25V | C803 negative | -24 to -26V | | |
| +14V | Any op-amp pin 8 | +13.5 to +14.5V | | |
| -14V | Any op-amp pin 4 | -13.5 to -14.5V | | |
| Vref | IC920 pin 14 | +5.0V ±0.1V | | |

**Idle Current Draw:**

| Condition | Expected | Actual | Pass/Fail |
|-----------|----------|--------|-----------|
| No signal, no load | 0.5 - 1.2A | | |

---

### Phase 11: Signal Path Verification (No Load)

**Setup:**
- Bench supply at 14.4V, 3A limit
- Signal generator: 1kHz sine wave, 200mV RMS
- Oscilloscope on outputs
- No load connected

**Input to Output Test:**

| Channel | Input | Output Test Point | Expected | Actual | Pass/Fail |
|---------|-------|-------------------|----------|--------|-----------|
| CH1 | RCA L (Front) | Speaker terminal CH1 | Clean sine, no clipping | | |
| CH2 | RCA R (Front) | Speaker terminal CH2 | Clean sine, no clipping | | |
| CH3 | RCA L (Rear) | Speaker terminal CH3 | Clean sine, no clipping | | |
| CH4 | RCA R (Rear) | Speaker terminal CH4 | Clean sine, no clipping | | |

**Gain Control Test:** (VR503/VR504)
- [ ] Turning gain down reduces output amplitude
- [ ] Turning gain up increases output amplitude
- [ ] No distortion or oscillation at any gain setting

**Filter/Crossover Test:** (if applicable)
- [ ] HPF switch attenuates low frequencies
- [ ] LPF switch attenuates high frequencies

---

### Phase 12: Dummy Load Testing

{{< hint info >}}
**Dummy Load Resistors:** Use non-inductive power resistors. Mount on heatsink or allow air cooling.
{{< /hint >}}

**Recommended Dummy Loads:**

| Load Type | Resistance | Power Rating | Use For |
|-----------|------------|--------------|---------|
| 4Ω | 4Ω | ≥50W per channel | Normal speaker load |
| 8Ω | 8Ω | ≥25W per channel | Light load testing |
| 2Ω | 2Ω | ≥100W per channel | Stress testing (optional) |

#### 12.1 Low Power Load Test

**Setup:**
- Bench supply: 14.4V, 5A limit
- Signal: 1kHz sine, adjust for 1W output (~2V RMS into 4Ω)
- Dummy load: 4Ω per channel

| Test | Expected | Actual | Pass/Fail |
|------|----------|--------|-----------|
| Output voltage (1W into 4Ω) | ~2V RMS | | |
| Current draw (all 4 ch, 1W each) | ~2-3A | | |
| Output waveform | Clean sine | | |
| Any channel distorted? | No | | |
| Heatsink temperature after 1 min | Warm, not hot | | |

#### 12.2 Medium Power Load Test

**Setup:**
- Bench supply: 14.4V, 10A limit (or battery)
- Signal: 1kHz sine, adjust for 10W output (~6.3V RMS into 4Ω)
- Dummy load: 4Ω per channel

| Test | Expected | Actual | Pass/Fail |
|------|----------|--------|-----------|
| Output voltage (10W into 4Ω) | ~6.3V RMS | | |
| Current draw (all 4 ch, 10W each) | ~8-12A | | |
| Output waveform | Clean sine | | |
| Clipping onset | None at 10W | | |
| Heatsink temperature after 2 min | Hot but manageable | | |

#### 12.3 Full Power Test (Use Car Battery or High-Current Supply)

{{< hint danger >}}
**Caution:** Full power testing generates significant heat. Monitor continuously. Have fire extinguisher nearby.
{{< /hint >}}

**Setup:**
- Power: Car battery or 14.4V supply capable of 20A+
- Signal: 1kHz sine, adjust for rated power (40W = ~12.6V RMS into 4Ω)
- Dummy load: 4Ω per channel
- Duration: Brief bursts only (5-10 seconds)

| Test | Expected | Actual | Pass/Fail |
|------|----------|--------|-----------|
| Output voltage (40W into 4Ω) | ~12.6V RMS | | |
| Waveform at full power | Clean until clipping | | |
| Symmetrical clipping? | Yes (equal +/-) | | |
| Any channel weak? | No | | |
| Protection circuit trigger? | No (unless overdriven) | | |

---

### Phase 13: Thermal Verification

**Setup:** Run at medium power (10W/ch) for 5 minutes with dummy loads

| Component | Location | Expected | Actual | Pass/Fail |
|-----------|----------|----------|--------|-----------|
| Q903-Q906 (FETs) | On heatsink | Warm to hot, even heat | | |
| Q161/Q261/Q361/Q461 | Output transistors | Warm | | |
| Q901/Q902 | Gate turn-off transistors | Slightly warm | | |
| R915/R916 | Snubber resistors | Warm, not discolored | | |
| T901 | Transformer | Warm | | |
| Heatsink | Main chassis | Hot but touchable (<60°C) | | |
| Any component smoking? | Entire board | NO | | |
| Unusual smells? | Entire board | NO | | |

---

### Phase 14: Protection Circuit Verification

**Test each protection feature:**

| Protection | How to Test | Expected Response | Actual | Pass/Fail |
|------------|-------------|-------------------|--------|-----------|
| Thermal | Run until heatsink hot, then check | Output mutes, LED may blink | | |
| DC Offset | Inject DC at input (carefully) | Output mutes | | |
| Short circuit | Briefly short output (use fuse in line) | Output mutes, no damage | | |
| Overvoltage | Raise supply to 16V briefly | Should continue operating (the trip point works out near 18V; do not go there, C905/C906 are 16V parts) | | |
| Undervoltage | Lower supply slowly from 10.5V | Converter stops at about 7V (5–10V with part tolerances); restarts when raised | | |

{{< hint warning >}}
**Short Circuit Test:** Place a 1A fast-blow fuse in series with the short. This protects both the amp and your test setup.
{{< /hint >}}

---

### Phase 15: Final Acceptance Checklist

| Item | Verified |
|------|----------|
| All 4 channels produce clean output | [ ] |
| Gain controls work on all channels | [ ] |
| No excessive idle current draw | [ ] |
| No overheating at moderate power | [ ] |
| Protection circuits functional | [ ] |
| No audible noise/hum at idle | [ ] |
| Power LED illuminates | [ ] |
| No burning smell during testing | [ ] |

**Sign-off:**

- Date: _____________
- Tested by: _____________
- Ready for installation: [ ] Yes  [ ] No - needs: _____________
