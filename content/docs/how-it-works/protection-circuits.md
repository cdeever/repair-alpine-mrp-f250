---
title: "Protection Circuits"
weight: 4
---

# Protection Circuits

The MRP-F250 includes multiple protection circuits to prevent damage from fault conditions. These circuits monitor various parameters and either mute the audio or shut down the DC/DC converter through IC920. Block names below are the ones printed on schematic 3/3 (manual page 11).

## Protection Overview

{{< graphviz >}}
digraph protection_system {
    rankdir=TB
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11]
    edge [fontname="Helvetica", fontsize=9]

    subgraph cluster_protection {
        label="PROTECTION SYSTEM"
        style="dashed"
        color="#d94a4a"

        // Detection circuits
        subgraph cluster_detectors {
            label=""
            style="invis"
            rank=same

            current [label="Output Current\nDetect\nQ163-Q463, Q926/Q927", fillcolor="#fff2cc"]
            thermal [label="Thermal\nDetect\nTH920-924", fillcolor="#fff2cc"]
            voltage [label="+B Voltage\nDetect\nD922 / Q930", fillcolor="#fff2cc"]
            dc [label="DC Offset\nDetect\nQ928/Q929", fillcolor="#fff2cc"]
            settime [label="Set Time\nMute\nQ922", fillcolor="#fff2cc"]
        }

        // Logic and driver
        logic [label="Mute Logic\n(Combines all fault signals)", fillcolor="#d9e8fb"]
        driver [label="Mute Driver\nQ923/Q924/Q925", fillcolor="#d9e8fb"]

        // Output
        mute [label="Mute Transistors\nQ152/Q252/Q352/Q452", fillcolor="#ffd9d9"]
    }

    // Connections to logic
    current -> logic
    thermal -> logic
    voltage -> logic
    dc -> logic
    settime -> logic

    // Logic to driver to mute
    logic -> driver -> mute

    // Output to amp stages
    amp [label="Power Amp\nSignal Shunted\nto Ground", fillcolor="#e8e8e8"]
    mute -> amp
}
{{< /graphviz >}}

## Protection Types

### 1. Output Current Detection

**Purpose:** Protects against speaker shorts and excessive load current

**Components:**
- Q163/Q263/Q363/Q463 (2SC2412K) - Current sense transistors
- R170/R270/R370/R470 (0.1Ω × 2) - Emitter resistors, used as the current sense
- R171, R172 etc. (1kΩ) - Feed the sense voltage to Q163

**Operation:**
- Emitter resistors in the output stage develop a voltage proportional to current
- Q163 monitors this voltage
- When current exceeds threshold, protection activates

### 2. DC Offset Detection

**Purpose:** Prevents DC voltage from reaching speakers (which causes damage)

**Components:**
- Part of Q163/Q263/Q363/Q463 circuit
- Integrating network to detect sustained DC

**Operation:**
- Monitors output for DC offset
- Brief transients are ignored
- Sustained DC (>threshold) triggers mute

### 3. Thermal Detection

**Purpose:** Prevents overheating damage

**Components:**
- TH920–TH924: 100K thermistors fed from the 5V reference
- R932 (6.8kΩ) under TH920; R933–R936 (2.7kΩ) under TH921–TH924
- D923, D924, D925 (DAN202): combine the detector outputs

**Locations (from the block diagram, which shows separate power supply and output thermal detectors):**

| Thermistor | Monitors |
|------------|----------|
| TH920 | Power supply |
| TH921-TH924 | Output stages |

**Operation:**
- Each thermistor forms a divider with its resistor; the divider voltage rises as the thermistor heats ("Hot = Hi, Cool = Low" on the schematic)
- The highest divider voltage reaches **IC920 pin 1** through the diodes
- Pin 1 normally sits near 1.6V, below the 2.5V on pin 2. When pin 1 exceeds pin 2, IC920 cuts back the converter drive

A thermal fault therefore shuts down the power supply itself, not just the audio.

### 4. Over-Voltage Detection

**Components:**
- D922 (UDZS15B, 15V zener) from REM ON+B, with R946 (18kΩ) to ground

**Operation:**
- When +B exceeds roughly 16V the zener conducts and raises the same IC920 pin 1 line used by the thermal detectors
- The converter drive is cut back

### 5. Under-Voltage Detection

**Components:**
- Q930 (DTC114EK), R944 (82kΩ), R943 (10kΩ)
- IC920 error amplifier 2 (pins 15 and 16)

**Operation:**
- With normal +B, Q930 is on and holds IC920 pin 16 at 0V
- If +B falls too far, Q930 turns off, pin 16 rises above the 2.5V on pin 15, and IC920 stops the drive
- The manual does not give the trip voltage. The rated operating range is 10.5–16V; from the component values the trip point is well below 10.5V

**Consequence for bench testing:** between the trip point and 10.5V the converter still runs, but with reduced gate drive. Do not test with a supply that has sagged into that range.

### 6. Set Time Mute (Turn-On Delay) and Soft Start

**Set time mute:** Q922 (DTC114EK), with C930 (100µF) and C931 (22µF) in the mute driver, holds the audio muted while the supply starts and stops.

**Converter soft start:** C926 (100µF) from the 5V reference to IC920 pin 4, with R928 (6.8kΩ) to ground. Pin 4 starts at 5V (drive off) and decays to 0V over a second or two, so the drive builds up gradually. A failed C926 removes the soft start.

## Mute Driver Circuit

**Components:**
- Q923 (DTA114EK), Q924 (DTC144EK), Q925 (2SA1037AK)
- D926 (DAN217), R942, R945, R938

**Operation:**
- The MUTE line to the power amplifier (schematic 2/3) sits at about -7V in normal operation
- When a fault or the turn-on delay is active, the driver changes the MUTE line and Q152/Q252/Q352/Q452 shunt the audio signal

## Output Current and DC Offset Detectors

| Block | Transistors | Input |
|-------|-------------|-------|
| Output current detect | Q926 (DTA114EK), Q927 (DTC114EK), D928, C933 | OVERCURRENT line from the four channels |
| DC offset detect | Q928, Q929 (2SC2412K), C934 (470µF) | OFFSET line from the four channels |

## Key Transistors in the Control and Protection Circuits

| Transistor | Part | Schematic block |
|------------|------|-----------------|
| Q920 | 2SA965 | Remote switch (passes +B to IC920 as REM ON+B) |
| Q921 | DTC114EK | Remote switch (driven by the REM input) |
| Q922 | DTC114EK | Set time mute |
| Q923 | DTA114EK | Mute driver |
| Q924 | DTC144EK | Mute driver |
| Q925 | 2SA1037AK | Mute driver |
| Q926 | DTA114EK | Output current detect |
| Q927 | DTC114EK | Output current detect |
| Q928 | 2SC2412K | DC offset detect |
| Q929 | 2SC2412K | DC offset detect |
| Q930 | DTC114EK | Under-voltage detect |

D920 is the blue power LED on the separate LED board; it is not part of the protection circuit.

**Note:** DTC/DTA series transistors have internal bias resistors (10K-47K typical).

## Normal Operating Voltages

| Transistor | E | C | B |
|------------|---|---|---|
| Q920 | 14.4V | 14.4V | 13.8V |
| Q921 | 0V | 0V | 3.3V |
| Q922 | 0V | 5V | 0.1V |
| Q923 | 14.4V | -7V | 14.4V |
| Q924 | 4.8V | 14.4V | 5V |
| Q925 | 4.8V | 0V | 5V |
| Q926 | 14V | 0V | 14V |
| Q927 | 0V | 14.4V | 0V |
| Q928 | 0V | 14.4V | 0V |
| Q929 | 0V | 14.4V | 0V |
| Q930 | 0V | 0V | 2V |

## Troubleshooting Protection Issues

### Amplifier Won't Unmute

1. **Check remote turn-on signal** (5-7.5V required)
2. **Verify set-time delay** - Wait 2+ seconds
3. **Check for fault conditions:**
   - Measure temperature (overheating?)
   - Check output for DC offset
   - Verify supply voltage is in range

### Protection Triggers Intermittently

1. **Thermal issue** - Check for blocked airflow, verify thermistors
2. **Marginal output transistor** - May be failing under load
3. **Loose connection** - Can cause transients that trigger protection

### Protection Never Triggers (When It Should)

1. **Failed protection transistors** - Check Q922–Q930 against the voltage table above
2. **Failed thermistors** - Test resistance (100K @ 25°C)
3. **Open sense resistors** - Check R170 (0.1Ω × 2), R171/R172 etc.
