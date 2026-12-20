---
title: "Primary vs Secondary Side"
weight: 5
---

# Primary vs Secondary Side

Understanding the distinction between primary and secondary sides of the DC/DC converter is essential for effective troubleshooting.

## Overview

The transformer (T901) divides the power supply into a primary side (battery voltage, high current) and a secondary side (the amplifier's bipolar rails). Both sides share the same ground: the secondary centre tap (T901 pin 5) returns to GND through L801. The transformer changes voltage; it does not isolate the amplifier from battery ground.

{{< graphviz class="fit" >}}
digraph power_flow {
    rankdir=LR
    newrank=true
    nodesep=0.35
    ranksep=0.3
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    subgraph cluster_pri {
        label="PRIMARY SIDE"
        labeljust=l
        fontsize=10
        fontcolor="#8e44ad"
        style="rounded,dashed"
        color="#8e44ad"

        battery [label="+B battery\n10.5–16V", fillcolor="#fff9c4"]
        filter  [label="Fuses, L920\nC905/C906", fillcolor="#e1bee7"]
        ctrl    [label="IC920 and\ngate network", fillcolor="#e3f2fd"]
        fets    [label="FETs\nQ903–Q906", fillcolor="#ffcdd2"]
    }

    xfmr [label="T901\npri 1-2-3\nsec 4-5-6-7", shape=box3d, style="filled", fillcolor="#eceff1"]

    subgraph cluster_sec {
        label="SECONDARY SIDE"
        labeljust=l
        fontsize=10
        fontcolor="#2f6fb3"
        style="rounded,dashed"
        color="#2f6fb3"

        rect  [label="Rectifiers\nD802/D803\nD801/D808", fillcolor="#e1bee7"]
        rails [label="±23V POWER\n±25V DRIVER", fillcolor="#c8e6c9"]
        reg   [label="Q801/Q802", fillcolor="#e1bee7"]
        r14   [label="±14V", fillcolor="#c8e6c9"]
    }

    { rank=same; filter; ctrl }
    battery -> filter [color="#8e44ad", penwidth=2.2]
    filter -> xfmr [color="#8e44ad", penwidth=2.2, label="+B"]
    ctrl -> fets [style=dashed, label="drive"]
    fets -> xfmr [color="#8e44ad", penwidth=2.2]
    xfmr -> rect -> rails [color="#8e44ad", penwidth=2.2]
    rails -> reg -> r14 [color="#8e44ad", penwidth=1.4]
}
{{< /graphviz >}}

## Primary Side

The **primary side** is everything connected to the battery input, before the transformer.

### Components

{{< graphviz >}}
digraph primary_detail {
    rankdir=LR
    newrank=true
    nodesep=0.3
    ranksep=0.4
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    ic920 [label="IC920\npins 9, 10", fillcolor="#e3f2fd"]

    subgraph cluster_a {
        label="SIDE A"
        labeljust=l
        fontsize=10
        fontcolor="#2f6fb3"
        style="rounded,dashed"
        color="#2f6fb3"
        netA [label="R905, D901, Q901\nR909, R911", fillcolor="#e3f2fd"]
        fa   [label="Q903 + Q905\nsources to GND", fillcolor="#ffcdd2"]
    }
    subgraph cluster_b {
        label="SIDE B"
        labeljust=l
        fontsize=10
        fontcolor="#2f6fb3"
        style="rounded,dashed"
        color="#2f6fb3"
        netB [label="R906, D902, Q902\nR910, R912", fillcolor="#e3f2fd"]
        fb   [label="Q904 + Q906\nsources to GND", fillcolor="#ffcdd2"]
    }
    subgraph cluster_pwr {
        label="POWER PATH"
        labeljust=l
        fontsize=10
        fontcolor="#8e44ad"
        style="rounded,dashed"
        color="#8e44ad"
        bat  [label="+B\n14.4V", fillcolor="#fff9c4"]
        fuse [label="F901/F902, L920", fillcolor="#e1bee7"]
        caps [label="C905/C906\n2200µF each", fillcolor="#e1bee7"]
    }
    subgraph cluster_t {
        label="T901 PRIMARY"
        labeljust=l
        fontsize=10
        fontcolor="#5f6b7a"
        style="rounded,dashed"
        color="#5f6b7a"
        p1 [label="pin 1", shape=box3d, style="filled", fillcolor="#eceff1"]
        ct [label="pin 2\ncentre tap", shape=box3d, style="filled", fillcolor="#eceff1"]
        p3 [label="pin 3", shape=box3d, style="filled", fillcolor="#eceff1"]
    }

    ic920 -> netA [style=dashed]
    ic920 -> netB [style=dashed]
    netA -> fa [style=dashed, label="gates"]
    netB -> fb [style=dashed, label="gates"]
    fa -> p1 [color="#8e44ad", penwidth=2.2, label="drains"]
    fb -> p3 [color="#8e44ad", penwidth=2.2, label="drains"]
    bat -> fuse -> caps -> ct [color="#8e44ad", penwidth=2.2]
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

{{< graphviz class="fit" >}}
digraph secondary_detail {
    rankdir=LR
    newrank=true
    nodesep=0.25
    ranksep=0.35
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    subgraph cluster_t {
        label="T901 SECONDARY"
        labeljust=l
        fontsize=10
        fontcolor="#5f6b7a"
        style="rounded,dashed"
        color="#5f6b7a"
        ext  [label="pin 7\nextension", shape=box3d, style="filled", fillcolor="#eceff1"]
        main [label="pins 4 and 6\nwinding ends", shape=box3d, style="filled", fillcolor="#eceff1"]
        ct   [label="pin 5\ncentre tap", shape=box3d, style="filled", fillcolor="#eceff1"]
    }

    d801 [label="D801", fillcolor="#e1bee7"]
    d808 [label="D808", fillcolor="#e1bee7"]
    d802 [label="D802", fillcolor="#e1bee7"]
    d803 [label="D803", fillcolor="#e1bee7"]
    l801 [label="L801\nferrite", fillcolor="#e1bee7"]

    p25 [label="+25V DRIVER\nC821, R809, C802", fillcolor="#c8e6c9"]
    n25 [label="-25V DRIVER\nC822, R810, C803", fillcolor="#c8e6c9"]
    p23 [label="+23V POWER\nC806, C808", fillcolor="#c8e6c9"]
    n23 [label="-23V POWER\nC807, C809", fillcolor="#c8e6c9"]
    gnd [label="GND", fillcolor="#eceff1"]

    reg [label="Q801/Q802\n±14V regulators", fillcolor="#e1bee7"]

    drv [label="Driver and\n1st-amp stages", fillcolor="#fff3e0"]
    out [label="Output\ntransistors", fillcolor="#fff3e0"]
    pre [label="Preamp op-amps\nIC501–IC518", fillcolor="#e3f2fd"]

    ext  -> d801 -> p25 [color="#8e44ad", penwidth=1.4]
    ext  -> d808 -> n25 [color="#8e44ad", penwidth=1.4]
    main -> d802 -> p23 [color="#8e44ad", penwidth=2.2]
    main -> d803 -> n23 [color="#8e44ad", penwidth=2.2]
    ct -> l801 -> gnd   [color="#5f6b7a"]

    p25 -> drv [color="#8e44ad", penwidth=1.4]
    n25 -> drv [color="#8e44ad", penwidth=1.4]
    p23 -> out [color="#8e44ad", penwidth=2.2]
    n23 -> out [color="#8e44ad", penwidth=2.2]
    p23 -> reg [color="#8e44ad", penwidth=1.4]
    n23 -> reg [color="#8e44ad", penwidth=1.4]
    reg -> pre [color="#8e44ad", penwidth=1.4, label="±14V"]
    { rank=same; out; reg }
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

{{< graphviz class="fit" >}}
digraph fault_reflection {
    rankdir=LR
    nodesep=0.3
    ranksep=0.35
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    fault   [label="Secondary fault\ne.g. D802 shorted", fillcolor="#ffcdd2"]
    short   [label="Short across the\nsecondary winding", fillcolor="#ffe0b2"]
    reflect [label="Appears as a\nlow impedance\non the primary", fillcolor="#ffe0b2"]
    current [label="Primary current\nrises sharply", fillcolor="#ffcdd2"]
    damage  [label="FETs overheat\nor fuses blow", fillcolor="#ef9a9a"]

    fault -> short -> reflect -> current -> damage [color="#c0392b", penwidth=2.2]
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
    nodesep=0.45
    ranksep=0.4
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    start  [label="Symptom:\nFETs failed", fillcolor="#ffcdd2"]
    remove [label="Remove FETs\nQ903–Q906", fillcolor="#e3f2fd"]

    check_sec [label="Check rectifiers, snubbers\nand rail loads", fillcolor="#e3f2fd"]
    sec_ok    [label="Secondary OK?", shape=diamond, style="filled", fillcolor="#fff9c4"]
    fix_sec   [label="Fix the secondary\nfault first", fillcolor="#ffe0b2"]

    check_gate [label="Scope the gate pads\n(FETs removed)", fillcolor="#e3f2fd"]
    gate_ok    [label="~12V square waves,\nfast falling edges?", shape=diamond, style="filled", fillcolor="#fff9c4"]
    fix_gate   [label="Trace back: R909–R912,\nQ901/Q902, D901/D902,\nR905/R906, IC920", fillcolor="#ffe0b2"]

    install [label="Fit FETs on the heatsink\nStaged power-up", fillcolor="#c8e6c9"]

    start -> remove -> check_sec -> sec_ok [color="#2f6fb3", penwidth=1.8]
    sec_ok -> check_gate [label=" yes", color="#2f6fb3", penwidth=1.8]
    sec_ok -> fix_sec [label="no", color="#c0392b", fontcolor="#c0392b"]
    fix_sec -> check_gate [color="#c0392b"]

    check_gate -> gate_ok [color="#2f6fb3", penwidth=1.8]
    gate_ok -> install [label=" yes", color="#2f6fb3", penwidth=1.8]
    gate_ok -> fix_gate [label="no", color="#c0392b", fontcolor="#c0392b"]
    fix_gate -> check_gate [color="#c0392b"]
    { rank=same; sec_ok; fix_sec }
    { rank=same; gate_ok; fix_gate }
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
