---
title: "Power Supply"
weight: 2
---

# Power Supply (DC/DC Converter)

The power supply converts 10.5–16 V automotive power into the bipolar rails the amplifier needs. It is an **unregulated push-pull converter**: IC920 runs the FETs at close to full duty and the rail voltages simply follow the battery voltage through the transformer turns ratio.

{{< hint info >}}
Everything on this page was checked against schematic 3/3 (service manual page 11) and the terminal voltage table (page 12). The schematic wires do not render in macOS Preview; use Acrobat or another viewer.
{{< /hint >}}

## Block Diagram

{{< graphviz class="fit" >}}
digraph dcdc_converter {
    rankdir=LR
    newrank=true
    nodesep=0.35
    ranksep=0.3
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    subgraph cluster_primary {
        label="PRIMARY SIDE (battery voltage)"
        labeljust=l
        fontsize=10
        fontcolor="#8e44ad"
        style="rounded,dashed"
        color="#8e44ad"

        remsw   [label="REM input and\nremote switch\nQ920/Q921", fillcolor="#fff9c4"]
        pwm     [label="PWM controller\nIC920 (uPC494)\noutputs: pins 9, 10", fillcolor="#e3f2fd"]
        gate    [label="Gate network\nD901/D902\nQ901/Q902\nR909–R912", fillcolor="#e3f2fd"]
        fets    [label="Switching FETs\nQ903–Q906\n2SK3662", fillcolor="#ffcdd2"]
        battery [label="+B battery\n10.5–16V", fillcolor="#fff9c4"]
        filter  [label="Fuses F901/F902\nL920, C905/C906", fillcolor="#e1bee7"]
    }

    xfmr [label="T901\n5 : 8 : 1", shape=box3d, style="filled", fillcolor="#eceff1"]

    subgraph cluster_secondary {
        label="SECONDARY SIDE (bipolar rails, read right to left)"
        labeljust=l
        fontsize=10
        fontcolor="#2f6fb3"
        style="rounded,dashed"
        color="#2f6fb3"

        rail14 [label="±14V\npreamp", fillcolor="#c8e6c9"]
        reg    [label="Regulators\nQ801/Q802", fillcolor="#e1bee7"]
        rail23 [label="±23V POWER\noutput transistors", fillcolor="#c8e6c9"]
        rail25 [label="±25V DRIVER\ndriver stages", fillcolor="#c8e6c9"]
        rect23 [label="D802/D803\n10A dual diodes", fillcolor="#e1bee7"]
        rect25 [label="D801/D808\n1A diodes", fillcolor="#e1bee7"]
    }

    remsw -> pwm -> gate -> fets [style=dashed, weight=10]
    battery -> filter [color="#8e44ad", penwidth=2.2]
    battery -> remsw [style=dashed, constraint=false]
    filter -> xfmr    [color="#8e44ad", penwidth=2.2, label="+B to centre tap"]
    fets -> xfmr      [color="#8e44ad", penwidth=2.2, label="pull ends\nto GND"]
    { rank=same; remsw; battery }
    { rank=same; pwm; filter }

    rail14 -> reg    [dir=back, color="#8e44ad", penwidth=1.4]
    reg -> rail23    [dir=back, color="#8e44ad", penwidth=1.4]
    rail23 -> rect23 [dir=back, color="#8e44ad", penwidth=2.2]
    rail25 -> rect25 [dir=back, color="#8e44ad", penwidth=1.4]
    rect23 -> xfmr   [dir=back, color="#8e44ad", penwidth=2.2, constraint=false]
    rect25 -> xfmr   [dir=back, color="#8e44ad", penwidth=1.4, constraint=false]
    { rank=same; pwm; reg }
    { rank=same; gate; rail23; rail25 }
    { rank=same; fets; rect23; rect25 }
}
{{< /graphviz >}}

## Component Details

### PWM Controller: IC920 (uPC494)

The uPC494 (TL494 equivalent) generates the two alternating drive signals.

**How it is used here:**
- Both output collectors (pins 8 and 11) are tied to the switched supply. The **outputs are the emitters, pins 9 and 10**.
- Pin 13 is tied to Vref, selecting push-pull (alternating) operation.
- There is **no voltage feedback**. The error amplifiers are used only for protection (thermal, over-voltage, under-voltage).
- Pin 4 (dead-time control) is the soft-start input: C926 (100 µF) from Vref and R928 (6.8 kΩ) to ground. It starts at 5 V at turn-on (outputs off) and decays to 0 V over a second or two.
- Timing: R927 (12 kΩ) on pin 6 and C927 (1000 pF) on pin 5 give an oscillator near 90 kHz, so **each output switches at about 45 kHz** (44.5 kHz by NEC's formula, 46 kHz by the simpler 1.1 / RT·CT).
- IC920 is powered from "REM ON+B", which is +B switched by Q920. With the remote off, the IC has no supply.

**Pin Functions (voltages from manual page 12, 14.4 V, remote on, no signal):**

| Pin | Function | Connected to | Normal Voltage |
|-----|----------|--------------|----------------|
| 1 | Error amp 1 non-inverting input | Thermal / over-voltage detect | 1.6V (varies with temperature) |
| 2 | Error amp 1 inverting input | 2.5V divider R929/R930 | 2.5V |
| 3 | Feedback / compensation | C928, R946, and Q922 (set time mute) | 0.1V |
| 4 | Dead-time control | Soft start C926 / R928 | 0V (after start-up) |
| 5 | CT | C927 1000pF | 1.8V |
| 6 | RT | R927 12kΩ | 3.8V |
| 7 | GND | Ground | 0V |
| 8 | C1 (output 1 collector) | REM ON+B | 14.4V |
| 9 | E1 (output 1 emitter) | Gate network A | 6V average (square wave) |
| 10 | E2 (output 2 emitter) | Gate network B | 6V average (square wave) |
| 11 | C2 (output 2 collector) | REM ON+B | 14.4V |
| 12 | Vcc | REM ON+B | 14.4V |
| 13 | Output control | Vref | 5V |
| 14 | Vref | 5V reference bus | 5V |
| 15 | Error amp 2 inverting input | 2.5V divider | 2.5V |
| 16 | Error amp 2 non-inverting input | Under-voltage detect (Q930) | 0V |

If pin 1 rises above pin 2, or pin 16 rises above pin 15, the IC reduces or stops the drive. That is how the thermal, over-voltage and under-voltage circuits shut the converter down.

### Gate Network: R905/R906, D901/D902, Q901/Q902, R909–R912

Each IC920 emitter output drives one pair of FET gates through the same network. Side A is Q903 + Q905 (gate resistors R909, R911); side B is Q904 + Q906 (R910, R912). Reference numbers for side B are in brackets:

1. **R901 (R902), 1 kΩ** pulls the IC output to ground; **C907 (C908), 470 pF** filters it.
2. **Turn-on:** current flows from the IC output through **R905 (R906), 10 Ω** and **D901 (D902), DAN202** to the gate bus, then through one **2.2 Ω** resistor per gate (R909–R912).
3. **Turn-off:** **Q901 (Q902), 2SB1132 PNP** has its base on the IC output, emitter on the gate bus and collector on ground. When the IC output drops, the PNP conducts and dumps the gate charge to ground quickly.
4. **R903 (R904), 470 Ω** holds the gate bus low when nothing is driving it.

**Why this matters:**
- Q901/Q902 do **not** turn the FETs on. They only turn them off quickly.
- Dead time between the two sides is about a microsecond (estimated from the manual's average voltages). If a PNP is open, the gates discharge through 470 Ω, which takes several microseconds, and both sides conduct at once. [Try it in the test plan]({{< relref "/docs/diagnostics/test-plan" >}}#try-it-scope-the-gate-drive). That shorts the transformer primary every cycle.
- An open 2.2 Ω gate resistor leaves that gate floating. These are 1/10 W parts and commonly open when the FET they feed shorts.
- The gate high level is roughly Vcc minus 2 V: about 12 V at 14.4 V, but only about 6 V if the supply sags to 8 V.

**Normal Voltages (DC average of a square wave):**

| Terminal | Q901 | Q902 |
|----------|------|------|
| Emitter (gate bus) | 5.6V | 5.6V |
| Collector | 0V | 0V |
| Base (IC output) | 6V | 6V |

### Switching FETs: Q903–Q906 (2SK3662)

Four N-channel MOSFETs, two in parallel per side, in a push-pull configuration. Sources are grounded; each pair of drains pulls one end of the T901 primary to ground. Each drain node has an RC snubber to ground: R915 + C901 and R916 + C902 (10 Ω, 0.01 µF).

**Specifications (Toshiba datasheet; confirm before choosing a substitute):**
- Vdss: 60V
- Id: 35A
- Rds(on): 9.4 mΩ typical
- Gate drive: 4 V (logic-level) type
- Package: TO-220SIS, fully insulated (no exposed metal tab)

**Normal Voltages (running, DC average):**

| Terminal | Voltage |
|----------|---------|
| Gate | 5.6V |
| Drain | 14.4V |
| Source | 0V |

### Transformer: T901

| Pin | Connection |
|-----|------------|
| 1 | Primary end → Q903/Q905 drains |
| 2 | Primary centre tap → +B (after L920, C905/C906) |
| 3 | Primary end → Q904/Q906 drains |
| 4 | Secondary end → D802 / D803 |
| 5 | Secondary centre tap → GND through L801 (ferrite) |
| 6 | Secondary end → D802 / D803 |
| 7 | Extension of the secondary beyond pin 6 → D801 / D808 |

The manual gives the ratio as 5:8:1. Read as primary half : secondary half : extension, that gives 14.4 V × 8/5 = 23 V and 14.4 V × 9/5 ≈ 26 V, which matches the rails. There is **one tapped secondary**, not separate windings, and the secondary centre tap shares the amplifier ground. The transformer does not isolate the secondary from battery ground.

### Secondary Rectifiers and Rails

| Diode | Part | Rail | Notes |
|-------|------|------|-------|
| D802 | FCH10A15 | +23V POWER | Dual Schottky, 150V 10A, common cathode, full-wave from pins 4 and 6 |
| D803 | FRH10A15 | -23V POWER | Dual, common anode, full-wave from pins 4 and 6 |
| D801 | 11EFS2 | +25V DRIVER | Half-wave from pin 7 |
| D808 | 11EFS2 | -25V DRIVER | Half-wave from pin 7 |

| Rail | Filter capacitors | Feeds |
|------|-------------------|-------|
| ±23V POWER | C806/C807 (1000µF/50V), C808/C809 (220µF/50V) | Output transistor collectors, ±14V regulators |
| ±25V DRIVER | C821/C822 (220µF/6.3V, stacked on the ±23V rails), then R809/R810 (4.7Ω) and C802/C803 (220µF/50V) | Driver and first-amp stages |

D804/D805 (DAN202) with R801/R802 link the ±23V and ±25V rails. They stop C821/C822 from being reverse-biased, but do not limit the forward voltage. C821/C822 are safe only while D802/D803 keep the ±23V rails up. See [Possible Failure Modes]({{< relref "/docs/diagnostics/failure-modes" >}}), F1.

**Rails follow the input voltage.** Expect roughly 1.6 × the voltage at the power terminals:

| Input | ±23V POWER rail | ±25V DRIVER rail |
|-------|-----------------|------------------|
| 14.4V | ±23V | ±25V |
| 13.8V | ±22V | ±24V |
| 12.0V | ±19V | ±21V |

### Voltage Regulators

| Transistor | Part | Output | Type |
|------------|------|--------|------|
| Q801 | 2SC3421 | +14V | NPN emitter follower, 15V zener D806 on base |
| Q802 | 2SA1358 | -14V | PNP emitter follower, 15V zener D807 on base |

## Common Failure Modes

### 1. FET Failure (Q903–Q906)
**Cause:** Cross-conduction, overcurrent, or a secondary short
**Symptom:** Blown fuses, no rails, possible smoke
**Note:** A shorted FET usually damages its 2.2 Ω gate resistor and can damage the turn-off transistor on that side.

### 2. Gate Network Failure
**Cause:** Usually a consequence of a FET short
**Symptom:** New FETs run hot or fail again
**Test:** Scope the gate pads with the FETs removed (see the test plan). DMM checks of Q901/Q902, D901/D902, R905/R906 and R909–R912.

### 3. Rectifier Diode Failure (D801–D803, D808)
**Cause:** Overcurrent from an output stage failure, or a cracked joint
**Symptom:** Shorted: heavy primary current. D802 or D803 open: a missing ±23V rail and damage to C821 or C822
**Test:** Diode test. Lift the dual parts to test each half, because the winding joins the halves in circuit

### 4. Snubber Failure (R915/C901, R916/C902)
**Cause:** A shorted 0.01 µF capacitor puts 10 Ω from +B to ground through the primary
**Symptom:** A 1/4 W resistor smokes; current is drawn even with the FETs removed

### 5. Transformer Failure (T901)
**Cause:** Shorted turns from overheating
**Symptom:** Heavy primary current with everything else proven good
**Test:** Not detectable with a DMM. See the test plan and [Transformer Repair]({{< relref "/docs/repair/transformer-repair" >}}).

## Diagnostic Entry Points

1. **REM ON+B and Vref** – 14.4 V on IC920 pins 8/11/12, 5 V on pin 14
2. **IC920 outputs** – square waves on pins 9 and 10, about 46 kHz, opposite phase
3. **Gate pads (FETs removed)** – about 12 V square waves; with 10 nF on the pad, down to 2.5 V in about 1 µs
4. **Rectifiers and rail loads** – diode tests, resistance from each rail to GND
5. **Transformer** – only after everything else is proven good
