---
title: "Primary vs Secondary Side"
weight: 5
---

# Primary vs Secondary Side

Understanding the distinction between primary and secondary sides of the DC/DC converter is essential for effective troubleshooting.

## Overview

The transformer (T901) divides the power supply into a primary side (battery voltage, high current) and a secondary side (the amplifier's bipolar rails). Both sides share the same ground: the secondary centre tap (T901 pin 5) returns to GND through L801. The transformer changes voltage; it does not isolate the amplifier from battery ground.

{{< graphviz >}}
digraph power_flow {
    rankdir=TB
    node [shape=box, style="rounded,filled", fontname="Helvetica"]
    edge [fontname="Helvetica", fontsize=10]

    battery [label="Battery\n10.5-16V", fillcolor="#e8f4e8"]
    fuses [label="Fuses F901/F902\n15A×2", fillcolor="#fff2cc"]
    filter1 [label="Input Filter\nL920, C905/906", fillcolor="#fff2cc"]
    pwm [label="PWM Controller\nIC920 (uPC494)", fillcolor="#d9e8fb"]
    gate [label="Gate Network\nD901/D902, Q901/Q902\nR909-R912", fillcolor="#d9e8fb"]
    fets [label="Switching FETs\nQ903-Q906", fillcolor="#ffd9d9"]

    xfmr [label="Transformer T901\nPrimary 1-2-3, Secondary 4-5-6-7", shape=box3d, fillcolor="#e8e8e8"]

    rectifiers [label="Rectifiers\nD802/D803 → ±23V POWER\nD801/D808 → ±25V DRIVER", fillcolor="#fff2cc"]
    filters [label="Filter Capacitors\nC806-C809 (±23V)\nC821/C822, C802/C803 (±25V)", fillcolor="#fff2cc"]
    rails [label="Output Rails\n±23V → Output Transistors\n±25V → Driver Stages", fillcolor="#d9fbd9"]
    reg [label="Linear Regulators\nQ801/Q802", fillcolor="#d9e8fb"]
    rail14 [label="±14V Rails\nPreamp Op-Amps", fillcolor="#d9fbd9"]

    battery -> fuses -> filter1
    filter1 -> xfmr [label="+B to centre tap"]
    pwm -> gate -> fets [style=dashed, label="control"]
    fets -> xfmr [label="pull ends to GND"]
    xfmr -> rectifiers -> filters -> rails
    rails -> reg -> rail14
}
{{< /graphviz >}}

## Primary Side

The **primary side** is everything connected to the battery input, before the transformer.

### Components

{{< graphviz >}}
digraph primary_detail {
    rankdir=LR
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11]
    edge [fontname="Helvetica", fontsize=9]

    bat [label="+B\n14.4V", fillcolor="#e8f4e8"]
    fuse [label="F901 / F902\n15A each", fillcolor="#fff2cc"]
    l920 [label="L920\nChoke", fillcolor="#fff2cc"]
    caps [label="C905 / C906\n2200µF each", fillcolor="#fff2cc"]
    ct [label="T901 pin 2\n(centre tap)", shape=box3d, fillcolor="#e8e8e8"]

    ic920 [label="IC920\nuPC494", fillcolor="#d9e8fb"]
    netA [label="Side A gate network\nR905, D901, Q901\nR909, R911", fillcolor="#d9e8fb"]
    netB [label="Side B gate network\nR906, D902, Q902\nR910, R912", fillcolor="#d9e8fb"]

    fa [label="Q903 + Q905", fillcolor="#ffd9d9"]
    fb [label="Q904 + Q906", fillcolor="#ffd9d9"]

    p1 [label="T901 pin 1", shape=box3d, fillcolor="#e8e8e8"]
    p3 [label="T901 pin 3", shape=box3d, fillcolor="#e8e8e8"]
    gnd [label="GND", fillcolor="#e8e8e8"]

    bat -> fuse -> l920 -> caps -> ct

    ic920 -> netA [label="pin 9 or 10"]
    ic920 -> netB [label="pin 10 or 9"]
    netA -> fa [label="gates"]
    netB -> fb [label="gates"]

    p1 -> fa [label="drains"]
    p3 -> fb [label="drains"]
    fa -> gnd [label="sources"]
    fb -> gnd [label="sources"]
}
{{< /graphviz >}}

### What Happens on the Primary Side

1. **Battery power enters** through fuses F901/F902
2. **Input filter** (L920, C905/C906) feeds +B to the transformer centre tap (pin 2)
3. **IC920 generates two alternating drive signals** on its emitter outputs (pins 9 and 10), about 46 kHz each, with a short dead time
4. **The gate network** passes each signal to one pair of FET gates; Q901/Q902 pull the gates down quickly at turn-off
5. **Each FET pair in turn** pulls one end of the primary to ground, so current alternates between the two primary halves
6. **The undriven end swings to about twice the supply** (about 29 V at 14.4 V)

### Primary Side Characteristics

| Parameter | Value |
|-----------|-------|
| Input Voltage | 10.5-16V DC (14.4V nominal) |
| Current | 0.5-1.2A no signal, 18 ±5A at 40W × 4 |
| Switching Frequency | ~46kHz per side (~92kHz oscillator) |
| FET Voltage (Vds) | 60V rating |

---

## Secondary Side

The **secondary side** is everything after the transformer, providing power to the amplifier stages.

### Components

{{< graphviz >}}
digraph secondary_detail {
    rankdir=LR
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11]
    edge [fontname="Helvetica", fontsize=9]

    main [label="T901 pins 4 and 6\n(secondary ends)", shape=box3d, fillcolor="#e8e8e8"]
    ext [label="T901 pin 7\n(extension)", shape=box3d, fillcolor="#e8e8e8"]
    ct [label="T901 pin 5\n(centre tap)", shape=box3d, fillcolor="#e8e8e8"]
    gnd [label="GND", fillcolor="#e8e8e8"]
    l801 [label="L801\nFerrite", fillcolor="#fff2cc"]

    d802 [label="D802\nFCH10A15", fillcolor="#fff2cc"]
    d803 [label="D803\nFRH10A15", fillcolor="#fff2cc"]
    d801 [label="D801\n11EFS2", fillcolor="#fff2cc"]
    d808 [label="D808\n11EFS2", fillcolor="#fff2cc"]

    p23 [label="+23V POWER\nC806, C808", fillcolor="#d9fbd9"]
    n23 [label="-23V POWER\nC807, C809", fillcolor="#d9fbd9"]
    p25 [label="+25V DRIVER\nC821, R809, C802", fillcolor="#d9fbd9"]
    n25 [label="-25V DRIVER\nC822, R810, C803", fillcolor="#d9fbd9"]

    q801 [label="Q801\n2SC3421", fillcolor="#d9e8fb"]
    q802 [label="Q802\n2SA1358", fillcolor="#d9e8fb"]
    p14 [label="+14V", fillcolor="#d9fbd9"]
    n14 [label="-14V", fillcolor="#d9fbd9"]

    out [label="Output\nTransistors\nQ161-Q462", fillcolor="#ffd9d9"]
    drv [label="Driver / 1st amp\nstages", fillcolor="#ffd9d9"]
    pre [label="Preamp\nOp-Amps\nIC501-518", fillcolor="#d9e8fb"]

    ct -> l801 -> gnd
    main -> d802 -> p23
    main -> d803 -> n23
    ext -> d801 -> p25
    ext -> d808 -> n25

    p23 -> q801 -> p14
    n23 -> q802 -> n14

    p23 -> out
    n23 -> out
    p25 -> drv
    n25 -> drv
    p14 -> pre
    n14 -> pre
}
{{< /graphviz >}}

### What Happens on the Secondary Side

1. **The secondary voltage** is the primary voltage times the turns ratio (8/5 = 1.6 for the main winding)
2. **D802/D803** full-wave rectify the main winding into the ±23V POWER rails
3. **D801/D808** half-wave rectify the slightly higher voltage at pin 7 into the ±25V DRIVER rails
4. **Filter capacitors** smooth each rail
5. **Q801/Q802** drop ±23V to ±14V for the preamp

### Secondary Side Characteristics

| Rail | Voltage at 14.4V in | Current | Powers |
|------|---------------------|---------|--------|
| ±23V POWER | ±23V | High | Output transistors, ±14V regulators |
| ±25V DRIVER | ±25V | Low | Driver and first-amp stages |
| ±14V | ±14V | Low | Preamp op-amps |

The converter is unregulated, so the ±23V and ±25V rails scale with the input voltage (about ±19V and ±21V at 12 V in).

---

## Shared Ground

The primary centre tap sits on +B and the secondary centre tap sits on GND. Consequences for testing:

- In circuit, a resistance reading between a primary pin and a secondary pin is just the +B to GND reading. It will never be open circuit.
- A fault on one side is not contained by the transformer.
- Scope and bench supply grounds can be shared between both sides.

---

## Fault Reflection: The Critical Concept

**A fault on the secondary side reflects back to the primary as increased load.**

{{< graphviz >}}
digraph fault_reflection {
    rankdir=TB
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11]
    edge [fontname="Helvetica", fontsize=10]

    fault [label="Secondary Fault\n(e.g., D802 shorted)", fillcolor="#ff9999"]
    short [label="Dead Short on\nSecondary Winding", fillcolor="#ffcc99"]
    reflect [label="Reflected as\nLow Impedance\non Primary", fillcolor="#ffcc99"]
    current [label="Primary Current\nSkyrockets", fillcolor="#ff9999"]
    damage [label="FETs Overheat\nor Fuses Blow", fillcolor="#ff6666"]

    fault -> short -> reflect -> current -> damage
}
{{< /graphviz >}}

### Why This Matters for Diagnosis

| If Fault Is On... | You'll See... | But the Cause Is... |
|-------------------|---------------|---------------------|
| Secondary | FETs overheating | Shorted diode/transistor downstream |
| Secondary | Fuses blowing | Short on ±23V or ±25V rail |
| Primary | Same symptoms | Bad FETs or gate network |

**This is why you can't just replace FETs** - if a secondary fault caused the original failure, it will kill the new FETs too.

---

## Diagnosis Strategy

{{< graphviz >}}
digraph diagnosis {
    rankdir=TB
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11]
    edge [fontname="Helvetica", fontsize=10]

    start [label="Symptom:\nFETs Failed", fillcolor="#d9e8fb"]
    remove [label="Remove FETs\nQ903-Q906", fillcolor="#fff2cc"]

    check_sec [label="Check rectifiers,\nsnubbers and rail loads", fillcolor="#fff2cc"]
    sec_ok [label="Secondary OK?", shape=diamond, fillcolor="#e8e8e8"]

    check_gate [label="Scope gate pads\n(FETs removed)", fillcolor="#fff2cc"]
    gate_ok [label="~12V square waves,\nfast falling edges?", shape=diamond, fillcolor="#e8e8e8"]

    fix_sec [label="Fix Secondary\nFault First", fillcolor="#ff9999"]
    fix_gate [label="Trace back:\nR909-R912, Q901/Q902,\nD901/D902, R905/R906, IC920", fillcolor="#ff9999"]

    install [label="Install FETs on heatsink\nStaged power-up", fillcolor="#d9fbd9"]

    start -> remove -> check_sec -> sec_ok
    sec_ok -> check_gate [label="YES"]
    sec_ok -> fix_sec [label="NO"]
    fix_sec -> check_gate

    check_gate -> gate_ok
    gate_ok -> install [label="YES"]
    gate_ok -> fix_gate [label="NO"]
    fix_gate -> check_gate
}
{{< /graphviz >}}

---

## Symptom Analysis for This Unit

Observation: **bench supply set to 12 V fell to 8 V at about 1.2 A, then something smoked.**

This observation does not identify a fault on its own:

- The manual gives the no-signal current as **0.5–1.2 A at 14.4 V**, and start-up inrush is higher. A supply limited at or below that current will sag even with a healthy amplifier.
- The rated operating range is **10.5–16 V**. At 8 V the gate drive is only about 6 V and the unit is outside its design conditions.
- About 10 W was available, which is enough to burn a small part or a FET that is not on the heatsink, but not enough to say which.

**What to establish instead:**
1. Which part smoked (look closely at R915/R916, R909–R912, R905/R906, and the FETs themselves)
2. Whether the replacement FETs have insulated tabs, and whether they were clamped to the heatsink
3. Whether the gate waveforms are correct with the FETs removed
4. Whether the amplifier idles within 0.5–1.2 A when given 14.4 V and enough current

The [Test Plan]({{< relref "/docs/diagnostics/test-plan" >}}) covers these in order.
