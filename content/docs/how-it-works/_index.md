---
title: "How It Works"
weight: 1
bookCollapseSection: true
---

# How the MRP-F250 Works

This section explains the circuit architecture of the Alpine MRP-F250 amplifier at both block and component level.

## High-Level Architecture

{{< graphviz class="fit" >}}
digraph MRP_F250 {
    rankdir=LR
    bgcolor="transparent"
    newrank=true
    nodesep=0.4
    ranksep=0.3
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=11, color="#5f6b7a", penwidth=1.2, margin="0.1,0.07"]
    edge [fontname="Helvetica", fontsize=9, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    // ---------- Signal path (top band) ----------
    subgraph cluster_signal {
        label="SIGNAL PATH (one of four channels)"
        labeljust=l
        fontsize=10
        fontcolor="#2f6fb3"
        style="rounded,dashed"
        color="#2f6fb3"

        inputs  [label="Inputs\nRCA or\nspeaker level", fillcolor="#e3f2fd"]
        preamp  [label="Preamp\ngain · bass EQ\nfilters\nIC501–IC518", fillcolor="#e3f2fd"]
        mute    [label="Mute\nQ151–Q451", fillcolor="#ffe0b2"]
        drivers [label="Voltage amp\nand drivers", fillcolor="#fff3e0"]
        outputs [label="Output\ntransistors\nQ161/Q162 …", fillcolor="#fff3e0"]
        spk     [label="Speaker\nterminals", fillcolor="#c8e6c9"]

        inputs -> preamp -> mute -> drivers -> outputs -> spk [color="#2f6fb3", penwidth=2.2, weight=10]
    }

    // ---------- Protection (middle band) ----------
    subgraph cluster_prot {
        label="PROTECTION"
        labeljust=l
        fontsize=10
        fontcolor="#c0392b"
        style="rounded,dashed"
        color="#c0392b"

        mutedrv [label="Mute driver\nturn-on delay\nQ922–Q925", fillcolor="#ffcdd2"]
        detect  [label="Detectors\nthermal · +B voltage\nDC offset · overcurrent", fillcolor="#ffcdd2"]
        mutedrv -> detect [style=invis]
    }

    // ---------- Power (bottom band) ----------
    subgraph cluster_power {
        label="POWER SUPPLY"
        labeljust=l
        fontsize=10
        fontcolor="#8e44ad"
        style="rounded,dashed"
        color="#8e44ad"

        reg     [label="±14V\nregulators\nQ801/Q802", fillcolor="#e1bee7"]
        dcdc    [label="DC/DC converter\nIC920 · Q903–Q906\nT901", fillcolor="#e1bee7"]
        battery [label="+B battery\n10.5–16V", fillcolor="#fff9c4"]
        remote  [label="REM\nturn-on", fillcolor="#fff9c4"]

        reg  -> dcdc    [dir=back, color="#8e44ad", penwidth=2.2, label="±23V", fontcolor="#8e44ad"]
        dcdc -> battery [dir=back, color="#8e44ad", penwidth=2.2, label="fuses, L920", fontcolor="#8e44ad"]
        dcdc -> remote  [dir=back, style=dashed, label="enable"]
    }

    // Column alignment
    { rank=same; preamp; reg }
    { rank=same; mute; mutedrv }
    { rank=same; outputs; detect; dcdc }
    { rank=same; spk; battery; remote }

    // Rails up to the signal path
    reg  -> preamp  [color="#8e44ad", fontcolor="#8e44ad", penwidth=1.6, taillabel="±14V", labeldistance=3.2, labelangle=-22, constraint=false]
    dcdc -> drivers [color="#8e44ad", fontcolor="#8e44ad", penwidth=1.6, headlabel="±25V", labeldistance=3.4, labelangle=28, constraint=false]
    dcdc -> outputs [color="#8e44ad", fontcolor="#8e44ad", penwidth=1.6, taillabel="±23V", labeldistance=3.2, labelangle=-22, constraint=false]

    // Protection links
    outputs -> detect  [style=dashed, color="#c0392b", fontcolor="#c0392b", taillabel="monitor", labeldistance=3.6, labelangle=30, constraint=false]
    detect  -> dcdc    [style=dashed, color="#c0392b", fontcolor="#c0392b", headlabel="shut down", labeldistance=4.2, labelangle=-30, constraint=false]
    mutedrv -> mute    [style=dashed, color="#c0392b", fontcolor="#c0392b", taillabel="mute", labeldistance=3.2, labelangle=-25, constraint=false]
}
{{< /graphviz >}}

The signal path runs left to right. The power supply feeds it. The detectors watch the outputs, the heatsink temperature and the battery voltage, and shut the converter down on a fault. The mute driver silences the audio while the supply starts and stops.

## Signal Flow

1. **Inputs** - RCA (line-level) or speaker-level inputs via isolation amplifiers
2. **Preamp** - Gain control, bass EQ, and variable crossover filters
3. **Mute** - Shunts the signal while the supply starts and stops
4. **Voltage amp and drivers** - Voltage gain and drive current, powered from ±25V
5. **Output transistors** - Complementary pair per channel driving the speaker, powered from ±23V
6. **Protection** - Detectors for thermal, +B over/under voltage, DC offset and output overcurrent

## Power Supply Architecture

The DC/DC converter turns the 10.5–16V battery supply into bipolar rails. The ±23V and ±25V rails are unregulated and follow the battery voltage (values below are at 14.4V); only the ±14V rails are regulated:

| Rail | Voltage | Purpose |
|------|---------|---------|
| ±23V | ±23VDC | Power amplifier output stages |
| ±25V | ±25VDC | Power amplifier driver stages |
| ±14V | ±14VDC | Preamp op-amps (IC501-IC518) |
| +5V | +5VDC | Reference voltage (IC920 Vref) |

## Key Subsystems

- [Power Supply]({{< relref "/docs/how-it-works/power-supply" >}}) - DC/DC converter and voltage regulators
- [Preamp Stage]({{< relref "/docs/how-it-works/preamp-stage" >}}) - Input processing, gain, EQ, and filters
- [Power Amplifier]({{< relref "/docs/how-it-works/power-amp-stage" >}}) - Class AB output stages
- [Protection Circuits]({{< relref "/docs/how-it-works/protection-circuits" >}}) - Thermal, DC, current, and voltage protection
