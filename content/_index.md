---
title: "Alpine MRP-F250 Repair Guide"
type: docs
---

# Alpine MRP-F250 Repair Guide

A comprehensive repair guide for the **Alpine MRP-F250 4-Channel Power Amplifier** (V-Power series).

---

## About This Guide

This documentation provides:

- **Circuit Theory** - Understanding how the amplifier works at a block and component level
- **Diagnostic Procedures** - Systematic troubleshooting with test plans and expected values
- **Repair Actions** - Common failure modes and repair procedures
- **Reference Data** - Specifications, terminal voltages, and parts lists

---

## The Amplifier

The MRP-F250 is a 4-channel car audio amplifier featuring:

| Specification | Value |
|---------------|-------|
| Power Output | 40W × 4 (4Ω), 50W × 4 (2Ω), 100W × 2 (BTL) |
| THD | 0.2% @ 40W/4Ω |
| S/N Ratio | 100dB |
| Frequency Response | 10Hz - 50kHz |
| Power Source | DC 14.4V (10.5-16V) |

---

## Current Repair Case

This guide was developed while diagnosing a specific failure:

**Symptoms:**
- Amplifier smoked on power-up (twice)
- Original 2 of 4 DC/DC converter FETs tested shorted (Q903 and Q905, the same-side pair next to the power terminal)
- After replacing all 4 FETs, unit smoked again; the replacement FETs did not short
- That second event: a few quiet minutes at ~8V, power off, then a pop and smoke 10–20 seconds after powering back on
- No visible damage on PCB
- Output transistors checked in circuit for shorts only (none found); not tested out of circuit
- IC920 (PWM controller) verified producing correct pulses
- Bench supply set to 12V stayed in current limit at ~8V while the limit was raised to ~1.2A; it never reached 12V

**Diagnosis in Progress:**
- The 8V / 1.2A reading leans towards an extra load: a healthy unit is estimated to need only about 0.5A at 8V. It is not proof, because the manual allows 0.5–1.2A at idle
- First, with the power off: inspect C821/C822, D802/D803 and their solder joints. An open D802 or D803 would over-voltage C821 or C822, which would fit the pop. This is only a suspicion: none of these parts has been found damaged
- Next, back-feed the rails (Stage A of the test plan) to see which side of the transformer the load is on
- Then: the gate network (R909–R912, D901/D902, Q901/Q902) and snubbers, and gate waveforms with the FETs removed. The replacement FETs (FDPF041N06BL1) are insulated but not logic-level, so they need a supply that does not sag
- Uncertain: the side A FETs (Q903, Q905) may have run hotter in the second event, which would point at the side A gate drive
- Photos show surface damage on Q902 (side B turn-off transistor), possibly from solder; it needs testing. They also show poor joints on the T901 primary and possible earlier rework at R270 (channel 2). A solder bead at the Q903 gate has been removed; confirm with a meter
- Last: the transformer
- See [Possible Failure Modes]({{< relref "/docs/diagnostics/failure-modes" >}}) for the full list of candidates
- See the [Test Plan]({{< relref "/docs/diagnostics/test-plan" >}})

---

## Documentation Philosophy

This repair guide exists to:
- Document the systematic diagnostic process
- Preserve knowledge of common failure modes
- Provide reference data for future repairs
- Enable AI-assisted troubleshooting with complete context

---

## Source Material

Based on Alpine Service Manual **68E39196S01** (January 2006 revision).
