---
title: "DC/DC Converter Failures"
weight: 1
---

# DC/DC Converter Failures

The DC/DC converter is a common failure point in car amplifiers due to the high currents and switching stresses involved.

## Failure Mode: Switching FETs (Q903-Q906)

### Symptoms
- Blown fuses
- No output
- Smoke from power supply area
- Low or no voltage on secondary rails

### Root Causes

| Cause | How It Happens |
|-------|----------------|
| Speaker short | Overcurrent reflects back to power supply |
| Output transistor failure | Creates dead short on secondary |
| Gate network failure | Open gate resistor or weak drive leaves FETs partly on |
| Cross-conduction | Slow turn-off (Q901/Q902 open) lets both sides conduct together |
| Low supply voltage | Gate drive is about Vcc − 2V; a sagging supply under-drives the gates |
| Uninsulated substitute | Metal tabs on the shared heatsink short the two primary ends |
| Overvoltage spike | Inductive kick from transformer |

### Diagnosis

1. Remove FETs from circuit
2. Test each FET:

```
MOSFET Test (N-Channel)
─────────────────────────
Gate-Source: Should be OL both ways
Gate-Drain: Should be OL both ways
Drain-Source: May show body diode (~0.5V one direction)

If any shows low resistance in both directions = SHORTED
```

3. **If FETs are shorted, DO NOT just replace them** - Find the root cause first

### Repair Procedure

1. **Check the gate network** (see below), including the 2.2Ω gate resistors R909–R912
2. **Check snubbers** R915/C901 and R916/C902
3. **Test secondary rectifiers D801-D803, D808**
4. **Check secondary rail loads**
5. **Scope the gate pads with the FETs removed**
6. Only after all checks pass, fit FETs and follow the staged power-up in the [Test Plan]({{< relref "/docs/diagnostics/test-plan" >}})

### FET Specifications (2SK3662)

| Parameter | Value |
|-----------|-------|
| Vdss | 60V |
| Id | 35A |
| Gate drive | 4V (logic-level) type |
| Rds(on) | 9.4mΩ typical |
| Package | TO-220SIS, fully insulated |

Values from Toshiba datasheet summaries; confirm against the datasheet before choosing a substitute.

### Acceptable Substitutes

| Part | On-resistance guaranteed at | Threshold | Gate charge at 10V (typical) | Package | Verdict |
|------|-----------------------------|-----------|------------------------------|---------|---------|
| onsemi FDPF041N06BL1-F154 ([datasheet](https://www.onsemi.com/pdf/datasheet/fdpf041n06bl1-f154-d.pdf)) | 10V (4.1mΩ) | 2–4V | 53nC | Insulated | **The type in hand. OK to use**, but this set may have run hot, see below |
| AOS AOTF66616L ([datasheet](https://www.aosmd.com/sites/default/files/res/datasheets/AOTF66616L.pdf)) | 6V (4.7mΩ) and 10V (3.3mΩ) | 2.4–3.4V | 42.5nC | Insulated | **Recommended for the new set** |
| AOS AOTF2610L ([datasheet](https://www.aosmd.com/sites/default/files/res/datasheets/AOTF2610L.pdf)) | 4.5V (13.5mΩ) and 10V (10.7mΩ) | 1.4–2.5V | 20.6nC | Insulated | True logic-level, but marked obsolete by its maker, and 25A at 100°C leaves less heat margin |
| IRFZ44N, FQP50N06 | 10V | 2–4V | — | **Live metal tab** | Not recommended |

All three insulated parts are rated 60V, like the original. None of them has been tested in this amplifier beyond the second smoke event, which used the FDPF041N06BL1.

#### Recommended Replacement: AOTF66616L

- **Its on-resistance is guaranteed at 6V.** That is about what the gates get when the supply sags to 8V. The set in hand is guaranteed only at 10V.
- Its gate charge is lower, so it is easier to drive.
- It was listed in full production in December 2026.
- It is not strictly logic-level: there is no figure at 4.5V.
- **Availability:** DigiKey (part 785-1824-ND) listed it as active with 1,000 in stock in December 2026, but with a 52-week factory lead time. Buy only from an authorized distributor, because counterfeit power FETs are common on marketplace sites.
- **Quantity:** four, or eight to have a spare set. Ask for one lot, because the FETs work in parallel pairs.
- It is rated for a little less heat than the FDPF041N06BL1: 30W and 150°C, against 44W and 175°C. Use fresh thermal compound and clamp it firmly.
- **Check for the "F".** The AOT66616L has a live metal tab and needs an insulator.

#### Is the Existing Set OK?

**The type is suitable. This particular set is now suspect.** Two of the four may have run hot in the second event ([details]({{< relref "/docs/diagnostics/failure-modes" >}}#side-a-may-have-run-hotter)), and that cannot be ruled out. Plan on a new set of four for the final power-up: AOTF66616L, or fresh FDPF041N06BL1 if that cannot be found. **Order them now**, because the factory lead time is a year if the stock sells out, **but do not fit them until the fault is found** and the gate waveforms pass Phase 5. Keep the old four as spares, marked as suspect.

Why the type is suitable:

- **The gates get enough voltage in normal use.** At 14.4V they see about 12V, above the 10V where the on-resistance is guaranteed. Low voltage in a car is mostly brief, during cranking.
- **They are stronger than the originals** where it counts: 60V as before, 77A against 35A, and 3.5mΩ against 9.4mΩ typical.
- **They are easier to drive:** 53nC against about 91nC.
- **The packages are all plastic,** so no insulators are needed.
- **They probably did not cause the smoke.** They were not shorted afterwards, and a typical part should carry the 1.2A that the supply allowed, even with 6V on the gate.
- **New FETs would not fix the fault.** Whatever smoked could damage a new set too.

A set of this type can be used only if:

- [ ] All four pass a bench test: gate to source and gate to drain open both ways, and only the body diode from drain to source with the gate shorted to the source
- [ ] They have never run very hot. A FET can be weakened without being shorted. **Not met for certain by the existing set**
- [ ] The amplifier's terminals stay above 11V, and the supply is never left in current limit

If any of these is not met, replace all four together. In every case, fit FETs only after the fault is found and the gate waveforms pass Phase 5 of the [Test Plan]({{< relref "/docs/diagnostics/test-plan" >}}).

{{< hint warning >}}
**Critical: Gate Threshold Voltage**
The gate high level is about 2V below the supply: roughly 12V at 14.4V, 8V at the 10.5V minimum, and only 6V if a bench supply sags to 8V. A standard-threshold FET has no guaranteed on-resistance at those lower levels and may overheat under load. Prefer a logic-level part.
{{< /hint >}}

{{< hint danger >}}
**Critical: Tab Insulation**
All four FETs clamp to one heatsink. The original package is fully insulated. A substitute with a metal tab (drain) must have an insulator, or the two ends of the transformer primary are shorted together.
{{< /hint >}}

---

## Failure Mode: Gate Network (R909–R912, Q901/Q902, D901/D902, R905/R906)

IC920's emitter outputs turn the FETs on through R905/R906 (10Ω), D901/D902 and the 2.2Ω gate resistors. Q901/Q902 are PNP turn-off transistors: they discharge the gates when the IC output drops. See [Power Supply]({{< relref "/docs/how-it-works/power-supply" >}}).

### Symptoms
- New FETs run hot with no load
- FETs fail repeatedly after replacement
- One side's FETs hotter than the other

### Root Causes

| Fault | Effect |
|-------|--------|
| R909–R912 open (2.2Ω, 1/10W) | That gate floats; FET turns partly on from drain coupling |
| Q901 or Q902 open | Gates discharge through 470Ω; both sides conduct together |
| Q901 or Q902 shorted E-C | That side never turns on; transformer driven one way only |
| D901/D902 or R905/R906 open | That side never turns on |
| IC920 output damaged | Low or missing drive on one side |

These parts are usually damaged by a FET that shorts gate to drain.

### Diagnosis

1. Power off: measure the resistors, diode-test Q901/Q902 and D901/D902 (test plan Phase 1).
2. Powered, FETs removed: scope all four gate pads, then repeat with 10nF from gate to source (test plan Phase 5.4). This is the decisive test.

### Repair Procedure
1. Replace any failed part; if one of Q901/Q902 has failed, replace both
2. Replace any gate resistor that reads above 2.2Ω or looks discolored
3. Re-run the gate pad scope test before fitting FETs

### Part Specifications (2SB1132)

| Parameter | Value |
|-----------|-------|
| Type | PNP |
| Vceo | 32V |
| Ic | 1A |
| Pd | 0.9W |
| hFE | 180-390 |

---

## Failure Mode: Snubbers (R915/C901, R916/C902)

Each drain node has 10Ω + 0.01µF to ground. The resistors are 1/4W parts that run warm in normal use.

| Fault | Effect |
|-------|--------|
| C901 or C902 shorted | 10Ω from +B to ground through the primary: over 1A drawn and the resistor burns, even with FETs removed |
| R915 or R916 open or burned | No damping; higher voltage spikes on the FET drains |

---

## Failure Mode: Secondary Rectifiers (D801-D803, D808)

### Symptoms
- High current draw with FETs installed
- One or more rails dead
- Smoke from rectifier area

### Diagnosis

Test each diode with FETs removed. In circuit, the transformer winding joins the two halves of D802 and of D803, so lift the part to test each half separately. If D802 or D803 is open, check C821 and C822 too: they are 6.3V parts, and that fault puts nearly the full rail voltage on one of them.

```
Diode Test
──────────
Forward (Red→Anode, Black→Cathode): 0.3-0.6V
Reverse (Red→Cathode, Black→Anode): OL

If reverse shows voltage = SHORTED
If forward shows OL = OPEN
```

### Rectifier Specifications

| Diode | Part | Voltage | Current | Type |
|-------|------|---------|---------|------|
| D802 | FCH10A15 | 150V | 10A | Dual Schottky, common cathode, +23V |
| D803 | FRH10A15 | 150V | 10A | Dual Schottky, common anode, -23V |
| D801 | 11EFS2 | 200V | 1A | Fast recovery, +25V |
| D808 | 11EFS2 | 200V | 1A | Fast recovery, -25V |

---

## Failure Mode: Transformer (T901)

### Symptoms
- Very high primary current
- No output on all secondary rails
- Burning smell from transformer
- Audible buzzing

### Diagnosis

A DMM only finds an open winding. All windings are a few turns of heavy wire and read about 0Ω when healthy, and in circuit the primary and secondary are joined through the supply (primary centre tap on +B, secondary centre tap on GND).

| Check | Expected |
|-------|----------|
| Continuity 1–2, 2–3 (primary halves) | ~0Ω |
| Continuity 4–5, 5–6, 6–7 (secondary) | ~0Ω |
| Inductance 1–2 vs 2–3 (LCR meter) | Equal within a few percent |
| Small-signal ratio, 5–6 ÷ 1–2 | 1.6 |

Condemn the transformer only after the gate drive, rectifiers, snubbers and rail loads are proven good and the series-lamp power-up still shows heavy current.

### Repair

The transformer is a custom Alpine part that is essentially unobtainable. Your options are:

1. **Rewind the existing transformer** - If the ferrite core is intact
2. **Find a donor** - From another MRP-F250 or similar amplifier
3. **Custom fabrication** - Wind a new transformer from scratch

See [Transformer Repair]({{< relref "/docs/repair/transformer-repair" >}}) for detailed procedures on rewinding and fabrication.

---

## Cascade Failure Analysis

When diagnosing DC/DC converter problems, understand the typical failure cascade:

```
Initial Fault (e.g., speaker short)
            │
            ▼
Output transistors fail (dead short on ±23V)
            │
            ▼
Massive current through secondary rectifiers
            │
            ▼
Rectifiers may short OR current reflects to primary
            │
            ▼
FETs fail (overcurrent or shoot-through)
            │
            ▼
Gate resistors / turn-off transistors damaged (shorted FET puts +B on the gate)
            │
            ▼
PWM controller may fail (overvoltage transients)
```

**Key Point:** If you only replace the FETs without checking everything downstream, the same failure will recur.
