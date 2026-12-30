---
title: "Reference"
weight: 5
bookCollapseSection: false
---

# Quick Reference

Quick lookup tables for common repair tasks.

## Transistor Test Quick Reference

### NPN Transistor (e.g., 2SC series)

```
                Collector
                    │
                    │
              ┌─────┴─────┐
     Base ────┤           │
              └─────┬─────┘
                    │
                    │
                 Emitter

Test (Diode Mode):
  Red on Base, Black on Emitter: 0.5-0.7V ✓
  Red on Base, Black on Collector: 0.5-0.7V ✓
  All other combinations: OL ✓
```

### PNP Transistor (e.g., 2SA series)

```
                Collector
                    │
                    │
              ┌─────┴─────┐
     Base ────┤           │
              └─────┬─────┘
                    │
                    │
                 Emitter

Test (Diode Mode):
  Red on Emitter, Black on Base: 0.5-0.7V ✓
  Red on Collector, Black on Base: 0.5-0.7V ✓
  All other combinations: OL ✓
```

### N-Channel MOSFET (e.g., 2SK series)

```
              Drain
                │
        ┌───────┤
  Gate ─┤       │
        └───────┤
                │
              Source

Test (Diode Mode):
  Gate to Source: OL both ways ✓
  Gate to Drain: OL both ways ✓
  Source to Drain: May show body diode ~0.5V
```

---

## Voltage Rail Quick Check

| Rail | Test Point | Expected | If Wrong |
|------|------------|----------|----------|
| +B | Battery terminal | 10.5-16V | Check fuses |
| REM ON+B | IC920 pin 12 | Same as +B | Check Q920/Q921, remote input |
| +23V | C806 positive (after D802) | +23V at 14.4V in | Check DC/DC |
| -23V | C807 negative (after D803) | -23V at 14.4V in | Check DC/DC |
| +25V | C802 positive (after D801) | +25V at 14.4V in | Check D801, R809 |
| -25V | C803 negative (after D808) | -25V at 14.4V in | Check D808, R810 |
| +14V | At op-amp pin 8 | +14V | Check Q801 |
| -14V | At op-amp pin 4 | -14V | Check Q802 |
| Vref | IC920 pin 14 | +5V | Check IC920 |

---

## Current Limits for Testing

| Test Phase | Supply Setting | Notes |
|------------|----------------|-------|
| FETs removed, REM open | 14.4V, 300mA limit | Expect ~0mA |
| FETs removed, REM on | 14.4V, 300mA limit | Control circuits only, well under 100mA |
| FETs fitted, first power | 14.4V, ≥3A limit, 55W lamp in series | Idle is 0.5-1.2A; never limit below this |
| FETs fitted, no load | 14.4V, 3A limit | 0.5-1.2A |
| Light load test | 5A | With dummy load |
| Full test | 20A+ | 18 ±5A at 40W × 4 |

---

## Resistance to GND (FETs Removed)

| Point | Normal | Indicates Short |
|-------|--------|-----------------|
| +23V rail | >100Ω (rises) | <10Ω |
| -23V rail | >100Ω (rises) | <10Ω |
| +25V rail | >100Ω (rises) | <10Ω |
| -25V rail | >100Ω (rises) | <10Ω |
| FET drain pads | Same as B+ to GND (rises) | ~10Ω steady = shorted snubber cap; <1Ω = short |
| FET gate pads | ~470Ω | Much lower, or open |

---

## Component Cross-Reference

### Transistor Equivalents

| Original | Possible Substitutes |
|----------|---------------------|
| 2SK3662 | Logic-level (4V drive), 60V, ≥35A, insulated package preferred. FDPF041N06BL1 is insulated and usable at normal supply voltage, but it is a standard-threshold part (2–4V). AOTF66616L is the better choice for a new set: see [Acceptable Substitutes]({{< relref "/docs/repair/dcdc-failures" >}}#acceptable-substitutes). IRFZ44N and FQP50N06 are standard-threshold parts with live tabs: not recommended |
| 2SC5100 | 2SC3281, MJE15032 |
| 2SA1908 | 2SA1302, MJE15033 |
| 2SC2235 | 2SC1815 (lower power) |
| 2SA965 | 2SA1015 (lower power) |

{{< hint warning >}}
Always verify specifications match, especially voltage ratings and Vgs threshold for MOSFETs. The original 2SK3662 has a fully insulated package; any substitute with a metal tab needs an insulator under it, because the two FET pairs share one heatsink.
{{< /hint >}}

---

## Pinouts

### uPC494 (IC920)

```
                  ┌───────────┐
  Non-inv in 1    │1    U   16│ Non-inv in 2 (under-voltage)
  Inv in 1 (2.5V) │2        15│ Inv in 2 (2.5V)
  Feedback        │3        14│ Vref 5V
  Dead-time       │4        13│ Output control (to Vref)
  Ct              │5        12│ Vcc
  Rt              │6        11│ C2 (to Vcc)
  GND             │7        10│ E2 (output B)
  C1 (to Vcc)     │8         9│ E1 (output A)
                  └───────────┘
```

### NJM4565 (IC501-518)

```
         ┌───────────┐
  Out A  │1    U    8│ V+
  -In A  │2         7│ Out B
  +In A  │3         6│ -In B
     V-  │4         5│ +In B
         └───────────┘
```

---

## Service Manual Page Reference

| Topic | Page |
|-------|------|
| Specifications | 5 |
| Block Diagram | 6 |
| Parts Layout (Component) | 7 |
| Parts Layout (Foil) | 8 |
| Schematic (Preamp) | 9 |
| Schematic (Power Amp) | 10 |
| Schematic (Power Supply) | 11 |
| Terminal Voltages | 12 |
| Exploded View | 13 |
| Parts List | 14-25 |
