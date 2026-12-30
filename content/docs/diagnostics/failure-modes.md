---
title: "Possible Failure Modes"
weight: 1
---

# Possible Failure Modes for This Unit

This page lists every fault that could explain what has been observed so far, what argues for and against each one, and the test that settles it. It feeds the [Test Plan]({{< relref "/docs/diagnostics/test-plan" >}}).

The ratings are judgement based on the schematic and the symptoms, not measurements. They should be revised as test results come in.

## What Is Known

| # | Observation | Confidence |
|---|-------------|------------|
| 1 | Smoked on power-up (first event) | Certain |
| 2 | Two of the four original switching FETs were found shorted: the two next to the power terminal, **Q903 and Q905 (side A)** | Certain |
| 3 | All four FETs replaced; smoked again (second event) | Certain |
| 3a | The replacement FETs did **not** short in the second event | Certain (short test) |
| 4 | Throughout the second event the bench supply, set to 12V, was in current limit at about 8V. The limit was raised step by step, up to about 1.2A, trying to reach 12V. It never did | Certain |
| 4a | Second event, first power-up: a few minutes at about 8V while the limit was raised and parts were checked for heat. Nothing got hot. Powered down | Certain |
| 4c | Whether the power LED was lit during the second event | Not remembered. Note it during the next power-up |
| 4b | Second event, second power-up: a **pop** and smoke 10–20 seconds after switching back on | Certain |
| 4d | Second event: on a thermal camera that was still being set up, the replacement FETs in the **side A** positions (Q903, Q905) may have looked hotter than side B (Q904, Q906). See [Side A May Have Run Hotter](#side-a-may-have-run-hotter) | **Uncertain**, from memory. No temperatures recorded, and not known whether it was before or after the pop |
| 5 | No visible damage on the PCB. Close-up photos show no burned part, but they do show solder debris and rework: see [What the Photos Show](#what-the-photos-show) | As inspected so far. Some photos are blurred |
| 5a | The replacement FETs are onsemi FDPF041N06BL1-F154, in all-plastic packages | Certain |
| 6 | IC920 produces pulses | Reported; test point not recorded |
| 7 | Output transistors show no shorts in circuit | Short test only. **Not tested out of circuit, not tested under voltage** |
| 8 | B+ to GND resistance rises, then falls | Not conclusive; capacitors charging and semiconductor junctions both affect this reading |

## What Is Not Known

| Question | Why it matters |
|----------|----------------|
| Which part smoked in each event? | The single most useful fact. See "If You Can Find What Smoked" below |
| Was R270 (channel 2) resoldered during this repair, or before it? | If before, channel 2 has a history and may be the original fault |
| Were they clamped to the heatsink for the second event? | A TO-220 in free air overheats at a few watts |
| Where did the pop come from? Is any electrolytic capacitor bulged, split or leaking? | A pop usually means a capacitor |
| What was the bench supply current limit at the end? | The amplifier idles at 0.5–1.2A when healthy |
| Was any current drawn with the FETs removed? | Separates converter faults from everything else |
| What was connected when it first failed? | A shorted speaker lead or wrong load points at the output stage as the origin |

## What the Photos Show

From close-up photos of both sides of the board, with the FETs removed. These are things to check, not confirmed faults.

| Seen | Why it matters | Mode |
|------|----------------|------|
| Rough, pitted patch on the body of Q902 (side B turn-off transistor), with part of its marking worn away. Q901 is smooth and fully marked. The body is otherwise whole | Surface damage, possibly from hot solder while the FETs were being removed, or a small vent from a failure inside. Photos cannot tell which. **Suspect until tested** | B2, B3 |
| Solder bead between the Q903 gate copper and the ground copper beside it, and bright specks (solder or flux) between its gate and drain pads. **Bead since removed**; probably left from removing the FETs | Could have shorted the gate to ground or to the drain. Confirm with a meter that nothing is still bridged | A5 |
| T901 primary joints dull, with browned flux. Pin 1 (side A) is the worst, and pin 2 may have a crack | A poor joint here carries the full primary current | A5 |
| Flux around all three R270 joints; channel 1 is clean | Possible earlier repair on channel 2 | D2 |
| Solder spike on the ground strip, pointing at a fuse terminal | Close to a B+ short, not touching | — |
| C934 top looks uneven | May be normal scoring, or a bulge | F1 |
| C451 taller than C151 and C251, though all are listed as 10µF 50V | May have been replaced before | — |

No burn marks were seen on R909–R912, R915 or R916, which does not show that they are not open. The tops of C821 and C822 could not be judged well enough to clear them.

## The Shorted Pair Was Side A (Q903 + Q905)

The parts layout (manual page 7, component side) shows the devices along the heatsink edge in this order:

| Position | Q802 | Q801 | D803 | D802 | Q904 | Q906 | Q903 | Q905 | (power terminal CN921) |
|----------|------|------|------|------|------|------|------|------|------|
| Side | | | | | B | B | A | A | |

The two FETs of each side sit next to each other. The shorted originals were the two next to the power terminal: Q903 and Q905, side A, which connects to T901 pin 1 and is driven through R905, D901 and Q901.

What this does and does not tell us:

- **Both FETs of a pair failed together.** The two are in parallel, so if only one had been weak it would have shorted and protected its partner. Both shorting suggests the pair was overstressed together (overcurrent, or overheating in partial conduction) rather than one defective part.
- **The other side survived.** That is expected in most scenarios, because once one side shorts the supply collapses or a fuse opens. It is not strong evidence that the surviving side was healthy.
- **It slightly favours a one-sided fault** (B3: the other side not driving, so the working side carries the saturation current; or a turn-off or gate fault on the failed side) over a symmetrical one, but not decisively.
- **Practical use:** the side A gate parts took the gate-to-drain short and are the first parts to check: R909 and R911 (2.2Ω), R905, D901, Q901, and the IC920 output that feeds them. Also check snubber R915/C901 on that drain node. Then compare side A's gate waveforms against side B's in Phase 5.4; side B is the reference, but if side B has no drive at all, that is the original cause.

## Side A May Have Run Hotter

In the second event, the replacement FETs at Q903 and Q905 may have been hotter than the other pair (observation 4d). The original FETs shorted in the same two positions. A healthy push-pull converter heats both sides about equally, so **if the observation is right, it points at the board on side A, not at the FETs**. It is a memory of a brief look, so use it to set the order of the checks, not to rule anything out.

| Check, in this order | Why it could heat only side A | Test |
|----------------------|-------------------------------|------|
| Solder debris at the Q903 gate | Upsets that gate's drive | Clean, then gate pad to GND about 470Ω |
| R909, R911 open | That gate floats and its FET sits partly on | Phase 1.1: 2.2Ω each |
| Q901 weak or open (B2) | Side A turns off late, so both sides conduct together | Step 5.4 with the 10nF capacitors. A meter can miss it |
| Side B not switching (B3): R906, D902, Q902, IC920 pin 10 | Side A does all the work, and the core can saturate | Step 5.4: compare all four gate pads |
| T901 pin 1 joint | A poor joint makes its own heat close by | Inspect and reflow |

An extra load on the rails would normally heat both sides. Stage A is still needed, because it settles that question.

**Next time,** have the thermal camera recording before power is applied in Stages A and C. Judge by the plastic bodies: bare metal and shiny solder read falsely cool.

## Two Events, Possibly Two Causes

The first event destroyed two FETs. The second happened with new FETs on a current-limited supply delivering about 10W. They may share a cause, or the second may be collateral damage from the first (for example a gate resistor opened by a shorted FET) or a product of the test conditions. Each failure mode below says which event it can explain.

## Timeline of the Second Event

1. Power applied with a low current limit, raised gradually over a few minutes. Parts were checked for heat. Nothing was warm.
2. Powered down.
3. Powered up again. After 10–20 seconds: a pop, then smoke.

What this suggests:

- **A pop points at a capacitor.** Electrolytics vent with a pop when over-voltaged or reverse-biased, usually after seconds to tens of seconds of heating, which matches the delay. Ceramic capacitors and small resistors can also crack audibly. See F1 below.
- **The amplifier was never given its operating voltage.** The supply was in current limit at about 8V for the whole event. The rated minimum is 10.5V. Nothing observed during this event shows how the amplifier behaves under normal conditions.
- **A voltage that stays near 8V while the limit is raised looks like the under-voltage circuit at work.** From the component values it trips near 7V, and anywhere from about 5V to 10V with the tolerance of the resistors inside Q930. When the amplifier wants more current than the supply will give, the input falls until this circuit cuts back the drive, and it stays there.
- **That means the amplifier wanted more than about 1.2A at 8V, which looks too much.** An estimate from the schematic is about 0.5A for a healthy unit at 8V. Even a unit that idles at the manual's maximum, 1.2A at 14.4V, should want only about 1A at 8V. This is an estimate, not a measurement, and the 1.2A was only read as "about", so it is a pointer and not proof. The lab below shows the difference.
- **The quiet minutes prove little.** With the converter starved, most faults would not have shown as heat. They do argue weakly against a dead short directly across the supply.
- **The starved state alone does not over-voltage C821 and C822.** An earlier version of this page said that it did. While D802 conducts, it ties the transformer pin to the ±23V rail, and pin 7 can only be one short winding above that. A simulation of the converter at 8V, with narrow pulses, a 1A load and poor winding coupling, gave no more than about 2V across these 6.3V parts. See F1 for what can over-voltage them.
- **The second start was harder than the first.** It applied the set voltage with the limit already at about 1.2A, instead of creeping up from a low limit.

### Try It: Why Does It Sit at 8V?

This is the second event as a model: a bench supply with a current limit, and an amplifier with an under-voltage cut-out. The × on the graph is the real reading.

{{< lab name="starved" models="starved" caption="Calculated from the schematic. Only the × was read on this amplifier." >}}
**Included:** the turns ratio of T901, the current that each part of the circuit needs on its rails, losses in the snubbers and the core, and Q930 cutting back the drive at the trip point. A switching simulation of the whole converter in ngspice gives the same voltages within 0.1V, and the same currents within about 0.06A.

**Left out:** start-up, ripple, the test leads, and the cause of the extra load. The model shows that something draws too much. It cannot say what. FETs that conduct together, for example, would look much the same as a load on the rails.

**Assumed:** 4.5mA for each preamp op-amp. The trip point is 7V from the part values, and 5 to 10V with tolerance. "Healthy current" covers the whole range in the manual.
{{< /lab >}}

1. **[A healthy amplifier, limited to 0.3A](#lab=starved).** It sits at 7V, in current limit. So a healthy unit can do this too, if the limit is low enough.
2. **[Raise the limit to 0.6A](#lab=starved&limit=0.6).** It wants only 0.56A, so the voltage climbs to 12V and the supply leaves current limit.
3. **[The thirstiest healthy unit, at 1.2A](#lab=starved&limit=1.2&idle=1.2).** This one uses the most that the manual allows. It wants 1.12A at 12V, and still gets there, but only just.
4. **[An extra 0.3A on each rail](#lab=starved&limit=1.2&kind=1&trip=8).** With the trip point at 8V, this one passes through the ×. Raising the limit from 0.6A to 1.2A changes nothing on the voltmeter.
5. **[Raise the limit to 3A](#lab=starved&limit=3&kind=1&trip=8).** The voltage recovers to 12V, and the supply looks happy. But the extra load now takes 11.5W, and something is getting hot. A normal voltage is not proof of a healthy amplifier. The current is 1.52A, and that is the clue.
6. **[C901 shorted](#lab=starved&limit=0.5&kind=2).** Below the trip point, the voltage follows the limit, because 10Ω is across the supply even with the converter stopped. Then it sticks at 7V as well. But R915 would have to take 2W here and up to about 10W at the trip point. It is a 1/4W part, so it would soon burn.

**The lesson:** the voltage where it sticks says nothing about the fault. It is only the trip point. The limit at which it breaks free tells how much current the amplifier wants.

> **Do not repeat this on the real amplifier.** Find the extra load with the power off, then with Stage A of the [Test Plan]({{< relref "/docs/diagnostics/test-plan" >}}).

## The Replacement FETs Survived the Second Event

The new FETs were not shorted afterwards. What follows from that:

- **The current limit probably saved them.** With only about 1.2A available, almost no fault can destroy a 35A FET quickly. Survival therefore does not clear the gate drive, the transformer or the loads.
- **The smoke most likely came from something other than a FET.** A FET that gets hot enough to smoke usually fails shorted. That shifts attention to small resistors and to the transformer: the snubber resistors (C1), the 2.2Ω resistors in the output stages (D2), the rail resistors R801/R802/R809/R810, and T901 itself (E1). Finding the smoke source is now the most valuable single step.
- **It argues against a FET sitting in partial conduction for long** (A2, A3, B1), since that normally ends in a shorted FET, though a short run on a limited supply could stop short of that.
- **The fitted FETs are not proven good.** "Not shorted" is the only test they have passed. Two of them may have run hot (observation 4d), so treat the set as suspect and plan on a new set for the final power-up. If they are used for any test: check gate to source is open circuit both ways and that the body diode reads normally, and replace them if there is any doubt before the final power-up.

## Summary

| ID | Failure mode | Explains event | Fit | Deciding test |
|----|--------------|----------------|-----|---------------|
| A1 | Supply current limit below normal idle | 2 | Weak to moderate | Stage A rail currents, then Stage C |
| A2 | Replacement FETs not on the heatsink | 2 | Moderate if true | Answer the question |
| A3 | Replacement FETs unsuitable (standard threshold, counterfeit) | 2 | Weak | Part identified; keep the terminals above 11V |
| A4 | Uninsulated FET tabs on the heatsink | 2 | Ruled out: plastic packages | — |
| A5 | Rework fault at the FET pads or T901 | 2 | Moderate to strong | Phase 0.1, Stage B |
| B1 | Open 2.2Ω gate resistor (R909–R912) | 2 | Moderate to strong | Phase 1.1, Phase 5.4 |
| B2 | Turn-off transistor Q901 or Q902 not working | 1 and 2 | Strong | Phase 5.4 with 10nF |
| B3 | One side has no drive (D901/D902, R905/R906, Q901/Q902 shorted, IC920 output) | 1 and 2 | Moderate to strong | Phase 5.3, Phase 5.4 |
| B4 | IC920 timing or soft-start fault (C927, R927, C926) | 1 and 2 | Weak to moderate | Phase 5.2, Phase 5.3 |
| C1 | Snubber capacitor shorted (C901 or C902) | 2 | Moderate | Phase 0.3, Phase 1.1 |
| C2 | Primary capacitors C905/C906 failed | 1 | Weak | Visual, ESR if available |
| D1 | Secondary rectifier shorted, leaky or open (D801–D803, D808) | 1 and 2 | Moderate to strong | Phase 2 |
| D2 | Output stage fault not visible to a short test | 1 and 2 | Moderate to strong | Phase 3.1, Stage A |
| D3 | Other rail load: regulator, op-amp, filter capacitor | 1 and 2 | Weak to moderate | Phase 3, Stage A |
| E1 | Transformer T901 shorted turns | 1 and 2 | Moderate | Phase 4, then Stage C by elimination |
| F1 | Electrolytic capacitor failed with a pop (C821/C822, if D802/D803 or their joints are open) | 2 | Moderate | Visual inspection, Phase 0.1, Phase 2 |
| F2 | Intermittent or start-up-only fault | 2 | Weak to moderate | Repeat starts in Stage C |

---

## A. Test Conditions and Replacement Parts

These need no further fault on the board. Rule them out first because they cost nothing to check.

### A1. Supply Current Limit Below Normal Idle

- **Mechanism:** The manual gives 0.5–1.2A with no signal at 14.4V, plus start-up inrush into about 3000µF of secondary capacitance. A supply limited near that figure drops its voltage. The gate drive is about 2V below the supply, so at 8V the gates see roughly 6V.
- **For:** The observed 1.2A is the top of the manual's idle range. The supply sagged rather than collapsing to zero.
- **Against:** Something still popped and smoked, and the starved state does not explain that by itself (see F1). The estimated current of a healthy unit at 8V is only about 0.5A, so a limit of 1.2A should have been enough. An extra load is the more likely reading.
- **Test:** Stage C of the staged power-up, with the supply limit at 3A or more.

### A2. Replacement FETs Not on the Heatsink

- **Mechanism:** Even correct switching loss is too much for a bare TO-220 package for more than a short time; in partial conduction it overheats in seconds.
- **For:** Would explain smoke at only 10W with nothing visibly burned on the board.
- **Against:** The FETs were not shorted afterwards; a FET hot enough to smoke usually fails.
- **Test:** Recall how the board was set up. Look for heat discoloration on the FET bodies.

### A3. Unsuitable Replacement FETs

- **Fitted part:** onsemi FDPF041N06BL1-F154, 60V, 77A. Its threshold is 2–4V and its on-resistance is specified only at 10V drive ([onsemi datasheet](https://www.onsemi.com/pdf/datasheet/fdpf041n06bl1-f154-d.pdf)). **It is not a logic-level part.** An earlier version of this guide said that it was.
- **Mechanism:** The original 2SK3662 is a logic-level part. A standard-threshold part has no guaranteed on-resistance with 6V of gate drive. Counterfeit parts may have far higher on-resistance or gate charge than marked.
- **For:** At the 8V of the second event, the gates saw only about 6V.
- **Against:** At a full 14.4V the gate drive is about 12V, enough for most parts, so this alone would not explain a failure on a stiff supply. Even at 6V, a typical part should carry the 1.2A that the supply allowed. The gate charge is lower than the original's (53nC typical against about 91nC), so the drive circuit is not overloaded. The parts came from an authorized distributor, so counterfeits are very unlikely.
- **Test:** None needed. This type of FET is OK to use with at least 11V at the amplifier's terminals. This particular set may have run hot (observation 4d), so plan on a new set. See [why, and which part to buy instead]({{< relref "/docs/repair/dcdc-failures" >}}#acceptable-substitutes).

### A4. Uninsulated Tabs on the Heatsink

**Ruled out:** the replacement FETs have all-plastic packages. Kept here for reference.

- **Mechanism:** All four FETs share one heatsink. Metal tabs are the drain, so bare tabs join the two ends of the primary together and the transformer is shorted.
- **For:** A classic cause of instant failure after FET replacement.
- **Against:** This is close to a dead short. The supply would be expected to fall well below 8V. Only applies if the FETs were on the heatsink at all.
- **Test:** Stage B checklist: B+ terminal to heatsink must not read near 0Ω.

### A5. Rework Fault

- **Mechanism:** Solder bridge between gate and drain pads, lifted gate pad, or cracked joint from removing the originals.
- **For:** The photos show solder debris at the Q903 gate and poor joints on the T901 primary. The debris may date from removing the FETs after the second event, so it does not prove a fault during it.
- **Test:** Magnified inspection; gate pad to GND reads about 470Ω on all four with the FETs fitted.

---

## B. Gate Drive

Damage here is the usual consequence of a FET shorting gate to drain, which puts battery voltage back into the gate network. Two FETs shorted in the first event, so this group is the most likely place for collateral damage.

### B1. Open Gate Resistor (R909–R912)

- **Mechanism:** Each gate has its own 2.2Ω, 1/10W resistor. If it is open, that gate floats. The gate then follows the drain through the FET's internal capacitance and the FET conducts partly, dissipating heavily.
- **For:** Small parts that open without visible marks. Directly downstream of the FETs that shorted. One FET in partial conduction fits a modest current and a hot part.
- **Against:** Nothing so far.
- **Test:** Phase 1.1 (ohms from each gate pad to the gate bus). Phase 5.4 (no waveform on one pad).

### B2. Turn-Off Transistor Not Working (Q901 or Q902)

- **Mechanism:** These PNP transistors discharge the gates at turn-off. Without one, the gates on that side discharge through 470Ω, which takes several microseconds against a dead time of about one microsecond. Both sides conduct together for part of every cycle.
- **For:** Explains repeated FET failure. Could be the original cause as well as the second event. A DMM diode test in circuit can pass a weak or intermittently open part. Q902 has surface damage on its body (see [What the Photos Show](#what-the-photos-show)).
- **Against:** The mark on Q902 may only be from solder. Neither part has been tested since.
- **Test:** Phase 5.4 with a 10nF capacitor on the gate pad: look at the falling edge. Without the capacitor, this fault does not show.

### B3. One Side Has No Drive

- **Mechanism:** Open D901/D902 or R905/R906, a turn-off transistor shorted emitter to collector, or a dead IC920 output. Only one side switches, the core is magnetized in one direction only, and it saturates. Current in the working side becomes very large.
- **For:** Both originally shorted FETs were on the same side. With one side not driving, the FETs that fail are on the side that is still switching. If the marked Q902 is shorted emitter to collector, side B has no drive, which fits side A failing.
- **Against:** "IC920 produces pulses" argues against a dead IC output, but only if both pins 9 and 10 were checked.
- **Test:** Phase 5.3 and 5.4: equal amplitude on all four gate pads.

### B4. Timing or Soft-Start Fault

- **Mechanism:** Wrong C927 or R927 value lowers the frequency and saturates the core. A failed C926 removes the soft start, so the converter starts at full duty into discharged capacitors.
- **For:** The first event was "on power-up", which is when a missing soft start does its damage.
- **Against:** These parts rarely fail.
- **Test:** Phase 5.2 (pin 4 ramps from 5V to 0V), Phase 5.3 (about 46kHz per output).

---

## C. Primary Power Parts

### C1. Shorted Snubber Capacitor (C901 or C902)

- **Mechanism:** Each drain has 10Ω + 0.01µF to ground. If the capacitor shorts, 10Ω sits from +B to ground through the primary. At 8V that is 0.8A and over 6W in a 1/4W resistor.
- **For:** The numbers are close to what was observed, and a small resistor is exactly the kind of part that smokes. Consistent with the FETs surviving. C901 is on the side A drain node, where the original FETs shorted.
- **Against:** The current would flow with the FETs removed too, and the resistor would usually show burn marks. A capacitor that was already shorted would have heated R915/R916 during the first few quiet minutes. It still fits if the capacitor failed at the moment of the pop.
- **Test:** Phase 0.3 (B+ to GND settles near 10Ω) and Phase 1.1.

### C2. Primary Capacitors Failed (C905/C906)

- **Mechanism:** High ESR leaves the FETs switching against an unbypassed supply through L920, causing voltage spikes.
- **For:** Age.
- **Against:** Usually visible (bulging) and usually gradual.
- **Test:** Visual; ESR meter if available.

---

## D. Secondary Side and Loads

A heavy load or short on the secondary is the usual *original* cause of FET failure in car amplifiers.

### D1. Secondary Rectifier Shorted, Leaky or Open

- **Mechanism:** D802 and D803 are dual diodes. One shorted half shorts the secondary on alternate half cycles. If a whole part is open, or its joint is cracked, its ±23V rail is lost while the ±25V rail stays up, and C821 or C822 takes nearly the full rail voltage (see F1).
- **For:** Classic companion failure to FET loss.
- **Against:** Nothing so far; not yet tested.
- **Test:** Phase 2. In circuit the winding joins the two halves, so testing them separately means lifting the part.

### D2. Output Stage Fault Not Visible to a Short Test

The output transistors have only been checked for shorts in circuit. That finds a dead-shorted device. It does not find any of these:

| Fault | Effect when powered |
|-------|---------------------|
| Bias circuit fault (Q157/Q158, R165, R166 and equivalents) | Both output transistors of a channel conduct together; heavy rail current with nothing shorted when cold |
| Driver Q159 or Q160 shorted or leaky | Output transistor driven hard on; DC at the speaker terminal; R168/R169 (2.2Ω) overheat |
| Output transistor that breaks down only under voltage | Leakage current rises with rail voltage; invisible to a DMM |
| Open half of emitter resistor R170 (0.1Ω × 2) | Evidence of a past overcurrent on that channel |
| Channel oscillating | Output network resistor R179 (2.2Ω, 1/4W) overheats and smokes |
| Voltage-amplifier stage fault (Q153–Q156) | Output pinned to one rail |

- **For:** A speaker or wiring fault damaging a channel, then overloading the converter, is the most common way these amplifiers lose their FETs. It would explain both events. The R168/R169/R179 resistors are small parts that can smoke.
- **Against:** Gross failures normally leave a measurable short, and none was found.
- **Test:** Phase 3.1 (power-off checks per channel) and Stage A (back-feed the rails from a dual supply and measure each channel under voltage). Stage A is a better test than removing the transistors: an out-of-circuit DMM test still cannot show breakdown under voltage or a bias fault.

### D3. Other Rail Loads

- **Mechanism:** Shorted regulator Q801/Q802, a failed op-amp, a leaky filter capacitor, or a shorted zener D806/D807.
- **Test:** Phase 3 rail resistances; Stage A rail currents and ±14V readings.

---

## E. Transformer

### E1. Shorted Turns in T901

- **Mechanism:** Overheating in the first event damages the winding insulation. A shorted turn loads the converter heavily at all times.
- **For:** Explains repeat failure with everything else good.
- **Against:** Transformers usually survive a FET failure because the fuses or FETs open first. It is unobtainable, so it should be the last part condemned.
- **Test:** Phase 4 optional checks. Otherwise by elimination: heavy current through the series lamp in Stage C with gate drive, rectifiers, snubbers and rail loads all proven good.

---

## F. Capacitors and Start-Up

### F1. Electrolytic Capacitor Failed With a Pop

- **Mechanism:** An electrolytic given too much voltage, or reverse voltage, heats internally and vents. Checked against the schematic, the candidates are:
  - **C821, C822 (220µF, 6.3V).** They sit between the ±25V and ±23V rails and normally see 2–3V. Two things can over-voltage them. **An open D802 (for C821) or D803 (for C822), or a cracked joint there:** simulated at 8V input, C821 sees about 12V. **A ±23V rail pulled down quickly while C802/C803 are still charged,** for example by shorting C806 to discharge it: simulated from full rails, about 13V. D804/D805 protect them only against reverse voltage.
  - **C819, C820 (100µF, 16V)** on the ±14V rails, if regulator Q801 or Q802 shorted. Not in the second event: at 8V input the ±23V rails are only about 13V.
  - **Unlikely: C934 and C155 (and equivalents).** The junctions of Q928 and Q929 hold C934 to about 0.6V. C155 is fed through 22.8kΩ, so no more than about 1mA can reach it.
- **For:** The pop. The 10–20 second delay. The FETs surviving. No burned resistors found so far.
- **Against:** A vented capacitor is normally easy to see, and no damage has been noticed yet. Look again at the tops and bases of these parts specifically. **No capacitor has been found damaged, and nothing seen so far shows D802 or D803 to be open.** This is a suspicion that fits the sound, not a finding.
- **Test:** Inspect each one for a domed or split top, a lifted base seal or electrolyte residue. A failed capacitor here is usually a *victim*: find out why it saw the voltage (D802/D803 and their joints first, then the Stage C rail measurements, including the difference between the ±25V and ±23V rails, which should be 2–3V).

### F2. Intermittent or Start-Up-Only Fault

- **Mechanism:** Something that only misbehaves at switch-on or occasionally: a missing soft start (C926, see B4), a cracked joint, an output channel that latches to a rail or oscillates at turn-on.
- **For:** Failure came shortly after a fresh start.
- **Against:** The first power-up never reached operating voltage, so it does not show that the unit ran normally before the restart.
- **Test:** In Stage C, power-cycle several times through the lamp and watch the first seconds of each start on the supply meter and, if possible, a scope on a ±23V rail.

---

## If You Can Find What Smoked

| Part that smoked or is discolored | Points to |
|-----------------------------------|-----------|
| FET body (less likely, since the replacements did not short) | A1, A2, A3, B1, B2 |
| R909–R912 (gate resistors) | A FET shorted gate to drain; replace and re-test B1 |
| R905/R906 or Q901/Q902 | B2, B3 |
| R915/R916 (snubber resistors) | C1, or severe ringing from B2/B3 |
| R168/R169/R268… (2.2Ω at the output transistor bases) | D2, driver or output fault in that channel |
| R179/R279/R379/R479 (2.2Ω near the speaker terminal) | D2, that channel oscillating |
| R170… (0.1Ω emitter resistors) | D2, heavy output current in that channel |
| R801/R802, R809/R810 | Fault on the ±25V rail |
| Q801/Q802 area | D3 |
| Electrolytic capacitor with a domed or split top, or residue | F1; then check D802/D803 and their joints |
| T901 | E1, or severe overload from any group D fault |
| L920 or the area around C905/C906 | Sustained heavy primary current: A4, B3, D1, E1 |

## Order of Work

1. Answer the open questions and inspect for the smoke source (free). Look first at C821 and C822, at D802 and D803 and their solder joints, and at the small resistors listed above.
2. Power-off checks: gate network and snubbers, rectifiers, rail resistances, output stage (Phases 0–3).
3. Back-feed the rails (Stage A). This clears or convicts D2 and D3, and shows which side of the transformer the extra load is on. It does not test D802/D803.
4. Powered, FETs removed: control circuit and gate waveforms (Phase 5). This clears or convicts all of group B.
5. Fit suitable FETs on the heatsink and power up through the lamp (Stages B and C). If it still draws heavily with groups A–D cleared, E1 remains.
