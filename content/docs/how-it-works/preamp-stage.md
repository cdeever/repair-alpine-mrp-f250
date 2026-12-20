---
title: "Preamp Stage"
weight: 2
---

# Preamp Stage

The preamp stage processes the input signal before it reaches the power amplifier. It provides input selection, isolation, gain control, equalization, and crossover filtering.

## Signal Flow

{{< graphviz class="fit" >}}
digraph preamp_signal_flow {
    rankdir=LR
    newrank=true
    nodesep=0.3
    ranksep=0.3
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    subgraph cluster_in {
        label="INPUTS"
        labeljust=l
        fontsize=10
        fontcolor="#5f6b7a"
        style="rounded,dashed"
        color="#5f6b7a"
        rca [label="RCA inputs\nPJ501", fillcolor="#fff9c4"]
        sp  [label="Speaker-level\ninputs CN501", fillcolor="#fff9c4"]
    }

    subgraph cluster_12 {
        label="CHANNELS 1 AND 2"
        labeljust=l
        fontsize=10
        fontcolor="#2f6fb3"
        style="rounded,dashed"
        color="#2f6fb3"
        iso12  [label="Isolation amp\nIC501–IC503", fillcolor="#e3f2fd"]
        gain12 [label="Gain\nIC508, VR501", fillcolor="#e3f2fd"]
        filt12 [label="Variable filter\nIC511, 512, 514, 516\nVR503", fillcolor="#e3f2fd"]
        sw12   [label="Filter switch\nSW502\noff / HP / LP", fillcolor="#ffe0b2"]
        iso12 -> gain12 -> filt12 -> sw12 [color="#2f6fb3", penwidth=2.2]
    }

    subgraph cluster_34 {
        label="CHANNELS 3 AND 4"
        labeljust=l
        fontsize=10
        fontcolor="#2f6fb3"
        style="rounded,dashed"
        color="#2f6fb3"
        iso34  [label="Isolation amp\nIC504–IC506", fillcolor="#e3f2fd"]
        gain34 [label="Gain\nIC509, VR502", fillcolor="#e3f2fd"]
        bass34 [label="Bass EQ\nIC510, SW501", fillcolor="#ffe0b2"]
        filt34 [label="Variable filter\nIC513, 515, 517, 518\nVR504", fillcolor="#e3f2fd"]
        sw34   [label="Filter switch\nSW503\noff / HP / LP", fillcolor="#ffe0b2"]
        iso34 -> gain34 -> bass34 -> filt34 -> sw34 [color="#2f6fb3", penwidth=2.2]
    }

    buf     [label="Mix and buffer\nIC507", fillcolor="#e3f2fd"]
    lineout [label="Pre out\nCH1+3, CH2+4", fillcolor="#c8e6c9"]
    amp12   [label="To power amp\nCH1, CH2", fillcolor="#c8e6c9"]
    amp34   [label="To power amp\nCH3, CH4", fillcolor="#c8e6c9"]

    rca -> iso12 [color="#2f6fb3"]
    rca -> iso34 [color="#2f6fb3"]
    sp  -> iso12 [color="#2f6fb3"]
    sp  -> iso34 [color="#2f6fb3"]
    sw12 -> amp12 [color="#2f6fb3", penwidth=2.2]
    sw34 -> amp34 [color="#2f6fb3", penwidth=2.2]
    iso12 -> buf [style=dashed]
    iso34 -> buf [style=dashed]
    buf -> lineout [style=dashed]
}
{{< /graphviz >}}

## Input Section

### Input Types

The amplifier accepts two input types:

| Input | Connector | Sensitivity Range |
|-------|-----------|-------------------|
| RCA (Line Level) | PJ501 | 0.2V - 4.0V |
| Speaker Level | CN501 | 0.4V - 8.0V |

### Isolation Amplifiers (IC501-IC506)

Each channel has an isolation amplifier built from NJM4565M dual op-amps (IC501-IC503 for channels 1 and 2, IC504-IC506 for channels 3 and 4) that:
- Provides input buffering
- Allows mixing of RCA and speaker-level inputs
- Isolates the input from downstream stages

**Normal Voltages (all NJM4565 op-amps):**

| Pin | Function | Voltage |
|-----|----------|---------|
| 1-3 | Inputs/Outputs | 0V (signal dependent) |
| 4 | V- | -14V |
| 8 | V+ | +14V |

## Gain Control

### Variable Gain (VR501, VR502)

One dual potentiometer per channel pair sets input sensitivity. The other two potentiometers, VR503 and VR504, set the crossover frequency (see below).

| Control | Channels | Part | Op-amp |
|---------|----------|------|--------|
| VR501 | CH1/CH2 | 10K dual pot | IC508 |
| VR502 | CH3/CH4 | 10K dual pot | IC509 |

## Bass EQ

### Bass Boost (SW501)

Only channels 3 and 4 have the bass EQ. SW501 switches it in and out, and IC510 provides the low-frequency boost.

## Variable Crossover Filters

### Filter Types

Each channel pair has its own crossover filter. Channels 1 and 2 use VR503 (frequency) and SW502 (mode); channels 3 and 4 use VR504 and SW503. The switches are marked OFF-HP-LP on the schematic:

| Setting | Filter Type | Frequency Range |
|---------|-------------|-----------------|
| HPF | High Pass | Variable |
| LPF | Low Pass | Variable |
| FLAT | Full Range | No filtering |

### Subsonic Filter

A subsonic filter removes ultra-low frequencies (<20Hz) that waste amplifier power and can damage speakers.

## Op-Amp Inventory

The preamp stage uses 18 NJM4565M dual op-amps:

| IC | Function |
|----|----------|
| IC501-503 | Isolation amplifiers, channels 1 and 2 |
| IC504-506 | Isolation amplifiers, channels 3 and 4 |
| IC507 | Mix and buffer for the pre outs |
| IC508 | Gain, channels 1 and 2 |
| IC509 | Gain, channels 3 and 4 |
| IC510 | Bass EQ, channels 3 and 4 |
| IC511, 512, 514, 516 | Variable filter, channels 1 and 2 |
| IC513, 515, 517, 518 | Variable filter, channels 3 and 4 |

All op-amps are powered from the ±14V regulated rails.

## Line Output

### Pre-Out (RCA)

The amplifier provides buffered line outputs for daisy-chaining to additional amplifiers:

| Output | Channels | Level |
|--------|----------|-------|
| PRE OUT CH1+3 | Mixed 1&3 | 0.5V @ 0.5V input |
| PRE OUT CH2+4 | Mixed 2&4 | 0.5V @ 0.5V input |

## Common Preamp Issues

### No Output (One or More Channels)

1. Check op-amp supply voltages (±14V rails)
2. Verify input connections
3. Test gain potentiometer continuity
4. Check for failed op-amps (rare)

### Distorted Output

1. Check ±14V rail voltages (should be stable)
2. Look for damaged filter capacitors
3. Verify gain settings aren't too high

### Noise/Hum

1. Check ground connections
2. Verify input isolation
3. Look for damaged input protection diodes (D101-D502)
