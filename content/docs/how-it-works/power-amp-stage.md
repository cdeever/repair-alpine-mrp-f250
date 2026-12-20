---
title: "Power Amplifier Stage"
weight: 3
---

# Power Amplifier Stage

The power amplifier converts the low-level preamp signal into high-current drive for speakers. The MRP-F250 uses a Class AB topology with discrete transistors for each of its four channels.

## Architecture

Each channel is identical in design. The schematic shows channels 1-4 with components numbered in the 100s, 200s, 300s, and 400s respectively.

{{< graphviz class="fit" >}}
digraph power_amp {
    rankdir=LR
    newrank=true
    nodesep=0.4
    ranksep=0.3
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    preamp [label="From\npreamp", fillcolor="#c8e6c9"]

    subgraph cluster_poweramp {
        label="POWER AMP (one channel, CH1 references)"
        labeljust=l
        fontsize=10
        fontcolor="#c77700"
        style="rounded,dashed"
        color="#c77700"

        mute   [label="Mute\nQ151\n2SC3326", fillcolor="#ffe0b2"]
        input  [label="Input pair\nQ152\n2SC4207", fillcolor="#fff3e0"]
        vas    [label="Voltage amp\nQ155, with\nQ153/Q154/Q156", fillcolor="#fff3e0"]
        bias   [label="Bias\nQ157/Q158\nfixed", fillcolor="#fff3e0"]
        driver [label="Drivers\nQ159/Q160", fillcolor="#fff3e0"]
        output [label="Outputs\nQ161/Q162\nR170 0.1Ω×2", fillcolor="#fff3e0"]
        fb     [label="Feedback\nR160, R159, C155", fillcolor="#eceff1"]
        sense  [label="Current / offset\nsense Q163", fillcolor="#ffcdd2"]
    }

    speaker [label="Speaker\nterminal", fillcolor="#c8e6c9"]
    mutein  [label="MUTE line\nfrom mute driver", fillcolor="#ffcdd2"]
    prot    [label="To protection\ncircuits", fillcolor="#ffcdd2"]

    preamp -> input -> vas -> bias -> driver -> output -> speaker [color="#2f6fb3", penwidth=2.2, weight=10]
    mutein -> mute [style=dashed, color="#c0392b"]
    mute -> input [style=dashed, color="#c0392b", fontcolor="#c0392b", label="shunts input", constraint=false]
    output -> fb [style=dashed, constraint=false]
    fb -> input [style=dashed, constraint=false]
    output -> sense [style=dashed, color="#c0392b", constraint=false]
    sense -> prot [style=dashed, color="#c0392b"]
    { rank=same; mute; input }
    { rank=same; fb; bias }
    { rank=same; sense; output }
}
{{< /graphviz >}}

## Stage-by-Stage Analysis

### Mute Transistor (Q151)

**Transistor:** 2SC3326 (NPN)

Q151 sits across the signal path at the amplifier input, after R152 (2.2kΩ). Its base is driven from the MUTE line through R153:
- When muted: Q151 conducts and shunts the signal to ground
- When unmuted: its base is held at about -7V, Q151 is off and the signal passes

### Input Stage (Q152)

**Transistor:** 2SC4207 (dual NPN in one package)

Q152 is the differential input pair. One base takes the signal from the preamp, the other takes the feedback from the output:
- R151: 100kΩ input resistor
- C151: 10µF coupling capacitor
- R155, R156: 1kΩ collector loads
- R157 (20kΩ) sets the pair's operating current

### Voltage Amplifier Stage (Q153-Q158)

This stage provides most of the voltage gain. The roles below are read from the schematic and the voltage table.

| Transistor | Part | Function |
|------------|------|----------|
| Q153 | 2SC2412K | Diode-connected, feeds the input pair's loads from +25V |
| Q154 | 2SC2412K | Diode-connected reference for the current sink |
| Q155 | 2SA988F | Voltage amplifier |
| Q156 | 2SC1841F | Current sink (load for Q155) |
| Q157 | 2SC2412K | Bias |
| Q158 | 2SC2713 | Bias |

**Bias Network:**
- Q157 and Q158 with R165 (1.6kΩ) and R166 (1.2kΩ) set a fixed spread of about 2.2V between the driver bases (+1.1V / -1.1V). There is no bias adjustment
- R154, R155, R156: Set operating points of the input stage
- C152-C154: Compensation capacitors (22pF, 47pF)

### Driver Stage (Q159, Q160)

**Transistors:**
- Q159: 2SC2235 (NPN) - Drives positive output transistor
- Q160: 2SA965 (PNP) - Drives negative output transistor

The driver stage:
- Provides current gain to drive the output transistors
- Operates in Class AB with slight overlap
- Powered from ±25V rails

### Output Stage (Q161, Q162)

**Transistors:**
- Q161: 2SC5100 (NPN) - Positive half-cycle
- Q162: 2SA1908 (PNP) - Negative half-cycle

The output stage:
- Complementary emitter-follower configuration
- Powered from ±23V rails
- Emitter resistors: R170 (0.1Ω × 2 in one package)
- R168, R169 (2.2Ω): in series with the output transistor bases
- R167 (220Ω): between the driver emitters
- R179 (2.2Ω) with C157/C158: output network at the speaker terminal
- At idle the manual shows ±0.5V on the output bases and 0V on the emitters, so the output transistors carry almost no current with no signal

**Output Current Detection:**
- Q163 (2SC2412K) monitors the voltage across R170 through R171/R172 (1kΩ)
- Feeds back to protection circuit

## Transistor Inventory (Per Channel)

| Ref (CH1) | Part | Type | Function |
|-----------|------|------|----------|
| Q151 | 2SC3326 | NPN | Mute switch |
| Q152 | 2SC4207 | Dual NPN | Input pair |
| Q153 | 2SC2412K | NPN | Diode-connected, input pair supply |
| Q154 | 2SC2412K | NPN | Current sink reference |
| Q155 | 2SA988F | PNP | Voltage amp |
| Q156 | 2SC1841F | NPN | Current sink |
| Q157 | 2SC2412K | NPN | Bias |
| Q158 | 2SC2713 | NPN | Bias |
| Q159 | 2SC2235 | NPN | Driver (+) |
| Q160 | 2SA965 | PNP | Driver (-) |
| Q161 | 2SC5100 | NPN | Output (+) |
| Q162 | 2SA1908 | PNP | Output (-) |
| Q163 | 2SC2412K | NPN | Current sense |

**Note:** Channels 2, 3, 4 use identical transistors with 2xx, 3xx, 4xx numbering.

## Normal Operating Voltages

From service manual page 12, with 14.4V supply, Remote ON, no signal:

| Transistor | E | C | B |
|------------|---|---|---|
| Q151/251/351/451 | 0V | 0V | -7V |
| Q152/252/352/452 | -0.6V | 24V | 0V |
| Q153/253/353/453 | 24.5V | 25V | 25V |
| Q154/254/354/454 | -24.5V | -24V | -24V |
| Q155/255/355/455 | 24.5V | 1.1V | 24V |
| Q156/256/356/456 | -24.5V | -1.1V | -24V |
| Q157/257/357/457 | -0.5V | 1.1V | 1.1V |
| Q158/258/358/458 | -1.1V | 0.5V | -0.5V |
| Q159/259/359/459 | 0.5V | 25V | 1.1V |
| Q160/260/360/460 | -0.5V | -25V | -1.1V |
| Q161/261/361/461 | 0V | 23V | 0.5V |
| Q162/262/362/462 | 0V | -23V | -0.5V |
| Q163/263/363/463 | 0V | 23V | 0V |

## Common Power Amp Failures

### Output Transistor Failure (Q161/Q162)

**Symptoms:**
- Blown fuses
- DC on speaker output
- Smoke from output stage area

**Common Causes:**
- Speaker short circuit
- Operating into too-low impedance
- Thermal overload

**Test:** Check E-C and B-C junctions with diode mode

### Driver Transistor Failure (Q159/Q160)

**Symptoms:**
- Distorted output
- One half of waveform missing
- Can cause output transistor failure

**Test:** Check all junctions, compare to known-good channel

### DC Offset at Output

**Symptoms:**
- Speaker cone pushes in or out at idle
- Excessive heat in output stage
- Protection circuit may trigger

**Causes:**
- Mismatched or failed transistor in differential pair
- Failed bias components
- DC contamination from preamp

**Test:** Measure DC voltage at speaker output (should be <50mV)
