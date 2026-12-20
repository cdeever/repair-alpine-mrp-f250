---
title: "Power Supply"
weight: 1
---

# Power Supply (DC/DC Converter)

The power supply converts 10.5–16 V automotive power into the bipolar rails the amplifier needs. It is an **unregulated push-pull converter**: IC920 runs the FETs at close to full duty and the rail voltages simply follow the battery voltage through the transformer turns ratio.

{{< hint info >}}
Everything on this page was checked against schematic 3/3 (service manual page 11) and the terminal voltage table (page 12). The schematic wires do not render in macOS Preview; use Acrobat or the readable copy `MRP-F250-schematics-readable.pdf` in the repository root.
{{< /hint >}}

## Block Diagram

{{< graphviz >}}
digraph dcdc_converter {
    rankdir=TB
    node [shape=box, style="rounded,filled", fontname="Helvetica"]
    edge [fontname="Helvetica", fontsize=10]

    battery [label="Battery\n10.5-16V", fillcolor="#e8f4e8"]

    subgraph cluster_primary {
        label="PRIMARY SIDE"
        style="dashed"
        color="#4a90d9"

        fuses [label="Fuses\nF901/F902\n15A×2", fillcolor="#fff2cc"]
        filter [label="Input Filter\nL920\nC905/C906", fillcolor="#fff2cc"]
        remote [label="Remote Switch\nQ920/Q921", fillcolor="#d9e8fb"]
        pwm [label="PWM Controller\nIC920 (uPC494)\nemitter outputs pins 9/10", fillcolor="#d9e8fb"]
        gate [label="Gate Network\nR905/R906, D901/D902\nQ901/Q902 turn-off\nR909-R912", fillcolor="#d9e8fb"]
        fets [label="Switching FETs\nQ903-Q906\n2SK3662", fillcolor="#ffd9d9"]
    }

    xfmr [label="Transformer\nT901\n5:8:1", shape=box3d, fillcolor="#e8e8e8"]

    subgraph cluster_secondary {
        label="SECONDARY SIDE"
        style="dashed"
        color="#d94a4a"

        rect_23 [label="Main Rectifiers\nD802/D803\nFCH10A15/FRH10A15", fillcolor="#fff2cc"]
        rect_25 [label="Driver Rectifiers\nD801/D808\n11EFS2", fillcolor="#fff2cc"]
        rail_23 [label="±23V POWER\nOutput transistors", fillcolor="#d9fbd9"]
        rail_25 [label="±25V DRIVER\nDrivers / 1st amp", fillcolor="#d9fbd9"]
        reg [label="Regulators\nQ801/Q802", fillcolor="#d9e8fb"]
        rail_14 [label="±14V Rails\nPreamp", fillcolor="#d9fbd9"]
    }

    battery -> fuses -> filter
    filter -> xfmr [label="+B to\ncentre tap"]
    filter -> remote -> pwm [style=dashed, label="REM ON+B"]
    pwm -> gate -> fets [style=dashed, label="control"]
    fets -> xfmr [label="pull ends\nto GND"]
    xfmr -> rect_23 -> rail_23
    xfmr -> rect_25 -> rail_25
    rail_23 -> reg -> rail_14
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
- Timing: R927 (12 kΩ) on pin 6 and C927 (1000 pF) on pin 5 give an oscillator near 92 kHz (1.1 / RT·CT), so **each output switches at about 46 kHz**.
- IC920 is powered from "REM ON+B", which is +B switched by Q920. With the remote off, the IC has no supply.

**Pin Functions (voltages from manual page 12, 14.4 V, remote on, no signal):**

| Pin | Function | Connected to | Normal Voltage |
|-----|----------|--------------|----------------|
| 1 | Error amp 1 non-inverting input | Thermal / over-voltage detect | 1.6V (varies with temperature) |
| 2 | Error amp 1 inverting input | 2.5V divider R929/R930 | 2.5V |
| 3 | Feedback / compensation | C928 | 0.1V |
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
- Dead time between the two sides is well under a microsecond. If a PNP is open, the gates discharge through 470 Ω, which takes several microseconds, and both sides conduct at once. That shorts the transformer primary every cycle.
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

D804/D805 (DAN202) with R801/R802 link the ±23V and ±25V rails.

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
**Cause:** Overcurrent from an output stage failure
**Symptom:** Short across the secondary, heavy primary current
**Test:** Diode test, each half of the dual parts separately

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
3. **Gate pads (FETs removed)** – about 12 V square waves with fast falling edges
4. **Rectifiers and rail loads** – diode tests, resistance from each rail to GND
5. **Transformer** – only after everything else is proven good
