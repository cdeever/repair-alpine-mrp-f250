---
title: "The Big Picture"
weight: 1
---

# The Big Picture

This page describes the whole amplifier in general terms, before the later pages go into circuits and part numbers.

## What the Amplifier Does

A head unit produces an audio signal of a few volts at most, with very little current behind it. A speaker needs both more voltage and several amps. The amplifier takes the small signal and produces a larger copy of it that can drive a speaker.

The energy in that larger copy comes from the car battery. The audio signal only controls how the energy is released, moment by moment.

The MRP-F250 does this for four channels, rated at 40W each into 4Ω. Channels can also be bridged in pairs, giving two channels at 100W into 4Ω.

## The Main Blocks

{{< graphviz class="fit" >}}
digraph big_picture {
    rankdir=LR
    newrank=true
    nodesep=0.45
    ranksep=0.5
    bgcolor="transparent"
    fontname="Helvetica"
    node [shape=box, style="rounded,filled", fontname="Helvetica", fontsize=12, color="#5f6b7a", penwidth=1.2, margin="0.15,0.1"]
    edge [fontname="Helvetica", fontsize=10, color="#5f6b7a", fontcolor="#5f6b7a", arrowsize=0.7]

    head    [label="Head unit", fillcolor="#fff9c4"]
    preamp  [label="Preamp\nsets level and tone", fillcolor="#e3f2fd"]
    amp     [label="Power amp\nadds voltage\nand current", fillcolor="#fff3e0"]
    speaker [label="Speakers", fillcolor="#c8e6c9"]

    battery [label="Car battery\nabout 14V", fillcolor="#fff9c4"]
    supply  [label="Power supply\nmakes higher + and −\nvoltages", fillcolor="#e1bee7"]
    protect [label="Protection\nwatches for faults", fillcolor="#ffcdd2"]

    head -> preamp -> amp -> speaker [color="#2f6fb3", penwidth=2.2, weight=10]
    battery -> supply -> protect [style=invis]
    battery -> supply [color="#8e44ad", penwidth=2.2, constraint=false]
    supply -> preamp [color="#8e44ad", penwidth=1.6, constraint=false]
    supply -> amp    [color="#8e44ad", penwidth=2.2, constraint=false]
    amp -> protect    [style=dashed, color="#c0392b", constraint=false]
    protect -> supply [style=dashed, color="#c0392b", fontcolor="#c0392b", label="stop", constraint=false]

    { rank=same; head; battery }
    { rank=same; preamp; supply }
    { rank=same; amp; protect }
}
{{< /graphviz >}}

- **Blue** is the music: preamp, then power amp, then speakers.
- **Purple** is the energy: battery, then power supply, then everything else.
- **Red** is protection: it watches for trouble and stops the power supply.

The four channels each have their own power amp, but they share one power supply. A power supply fault therefore affects all four channels, while a power amp fault usually starts in one.

## Why It Needs a Power Supply

A car already supplies about 14V, but that is not enough. Audio swings both above and below zero, so a simple amplifier channel running directly from 14.4V could move the speaker voltage only about 7V each way. Into 4Ω that is roughly 6W.

For 40W into 4Ω, the output has to reach about 18V in each direction. The amplifier therefore makes its own supplies of about **+23V and −23V**, with ground in the middle. These supplies are called rails. They leave some headroom above the 18V peak, and because they are symmetrical the speaker sits at 0V when there is no music.

A transformer can raise voltage, but it does not work on steady DC. So the power supply works in three steps:

1. **Chop** - Transistor switches turn the battery voltage on and off tens of thousands of times per second.
2. **Transform** - A small transformer steps the chopped voltage up.
3. **Rectify and smooth** - Diodes and capacitors turn it back into steady positive and negative DC.

This is the DC/DC converter. The main rails are not regulated, so they rise and fall with the battery voltage.

## Following the Music

1. **Preamp** - Accepts the input, sets the level, and applies the crossover filters and bass EQ. It works with small signals, so it runs from its own clean, regulated ±14V supply.
2. **Voltage amplifier** - Enlarges the signal to the swing the speaker needs, but cannot supply much current.
3. **Drivers and output transistors** - Keep that voltage the same and add the current. One output transistor handles the positive half of the wave and its partner handles the negative half, with a slight overlap at the crossing. This arrangement is called Class AB.

Each power amp also compares its output with its input and corrects the difference. This feedback keeps the output an accurate copy and holds it near 0V at idle.

## Protecting Itself

The protection circuits look for overheating, excess output current, DC on a speaker output, and battery voltage that is too high or too low. All of them act in the same place: they stop the power supply. Without rails, the power amps cannot drive anything.

Muting is a separate function. It silences the audio while the supply starts and stops, so that you do not hear thumps.

{{< hint info >}}
The protection behaviour is read from the schematic and has not yet been confirmed by measurement.
{{< /hint >}}

See [Protection Circuits]({{< relref "/docs/how-it-works/protection-circuits" >}}) for the details.

## What Happens at Switch-On

The battery stays connected all the time. The thin remote wire (REM) from the head unit tells the amplifier when to run.

1. The head unit puts a voltage on the remote wire.
2. The power supply's controller receives power and starts.
3. The switching builds up gradually over a second or two. This is the soft start, and it limits the inrush of current.
4. The rails come up while the audio is muted.
5. The mute releases and the music plays.

At switch-off the audio is muted again while the supply stops and the rails fall away.

## Where the Power Goes

At full output (40W × 4) the manual gives a current of about 18A. At 14.4V that is roughly 260W in for 160W out. The remaining 100W or so becomes heat, mostly in the output transistors and the power supply.

That explains several features of the amplifier:

- The power transistors are mounted on a heatsink and must be clamped to it before the amplifier is run.
- The battery side carries heavy current, so it is protected by two 15A fuses.
- Temperature sensors watch both the output stages and the power supply.

With no music playing it should draw only 0.5–1.2A. A much higher idle current means something is wrong.

## The Architecture in Detail

This is the same picture with the real blocks and part numbers filled in. The pages that follow take it one band at a time.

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

### Signal Flow

1. **Inputs** - RCA (line-level) or speaker-level inputs via isolation amplifiers
2. **Preamp** - Gain control, bass EQ, and variable crossover filters
3. **Mute** - Shunts the signal while the supply starts and stops
4. **Voltage amp and drivers** - Voltage gain and drive current, powered from ±25V
5. **Output transistors** - Complementary pair per channel driving the speaker, powered from ±23V
6. **Protection** - Detectors for thermal, +B over/under voltage, DC offset and output overcurrent

### Power Supply Architecture

The DC/DC converter turns the 10.5–16V battery supply into bipolar rails. The ±23V and ±25V rails are unregulated and follow the battery voltage (values below are at 14.4V); only the ±14V rails are regulated:

| Rail | Voltage | Purpose |
|------|---------|---------|
| ±23V | ±23VDC | Power amplifier output stages |
| ±25V | ±25VDC | Power amplifier driver stages |
| ±14V | ±14VDC | Preamp op-amps (IC501-IC518) |
| +5V | +5VDC | Reference voltage (IC920 Vref) |

## Using This for Repair

Knowing which block does what narrows down a fault before you measure anything:

| Symptom | Look first at | Why |
|---------|---------------|-----|
| Completely dead | Battery, ground, remote and fuses, then the [power supply]({{< relref "/docs/how-it-works/power-supply" >}}) | Nothing works without the rails |
| Blows fuses or smokes | [Power supply]({{< relref "/docs/how-it-works/power-supply" >}}) switches, then the [output transistors]({{< relref "/docs/how-it-works/power-amp-stage" >}}) | These parts carry the heavy current |
| One channel bad, others fine | That channel's [power amp]({{< relref "/docs/how-it-works/power-amp-stage" >}}) or [preamp]({{< relref "/docs/how-it-works/preamp-stage" >}}) path | The shared supply must be working |
| All channels silent, main rails present | ±14V supply, [mute circuit]({{< relref "/docs/how-it-works/protection-circuits" >}}) and input signal | These are what the channels share after the main rails |
| Starts, then shuts down | [Protection circuits]({{< relref "/docs/how-it-works/protection-circuits" >}}) and whatever they are reacting to | A detector may be stopping the supply |

For step-by-step checks, use the [Troubleshooting Flowchart]({{< relref "/docs/diagnostics/flowchart" >}}).

**Next:** [Power Supply]({{< relref "/docs/how-it-works/power-supply" >}})
