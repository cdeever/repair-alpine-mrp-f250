---
title: "Replacement BOM"
weight: 3
---

# Replacement BOM

What to buy for this repair, with substitutes for parts that are hard to find. For Alpine part numbers, see the [Parts List]({{< relref "/docs/specifications/parts-list" >}}).

{{< hint warning >}}
**No part on this page has been proven faulty yet.** Order group 1 now, because the parts are either suspect or cheap. Order from group 2 only when a test points at the part. Do not fit FETs until the gate waveforms pass Phase 5 of the [Test Plan]({{< relref "/docs/diagnostics/test-plan" >}}).
{{< /hint >}}

Researched in December 2026. Stock was seen only for the AOTF66616L; check the rest when ordering.

## 1. Order Now

### Main Parts

| Ref | Original | Need | Buy | Recommended | Other choices | Why |
|-----|----------|------|-----|-------------|---------------|-----|
| Q903–Q906 | 2SK3662, 60V 35A, insulated | 4 | 4 or 8, one lot | **AOS AOTF66616L** (DigiKey 785-1824-ND) | onsemi FDPF041N06BL1-F154, new set | The set in hand may have run hot. [Comparison]({{< relref "/docs/repair/dcdc-failures" >}}#acceptable-substitutes) |
| Q901, Q902 | 2SB1132(Q), PNP, 32V 1A, SOT-89 | 2 | 5 | **Diodes Inc. 2DB1132R-13** ([datasheet](https://www.diodes.com/assets/Datasheets/ds31142.pdf)) | ROHM 2SB1132T100Q or T100R, if in stock | Q902's body is marked. Measure both, then replace as a pair |
| C821, C822 | 220µF 6.3V | 2 | 4 | **220µF 16V, 105°C, low ESR:** Panasonic EEU-FR1C221 (6.3 × 11.2mm, 2.5mm pitch) | 220µF 25V, EEU-FR1E221 (8 × 11.5mm, 3.5mm pitch), if it fits | Main suspects for the pop. 16V also covers the roughly 13V that C821 can see if the rails are discharged the wrong way |

### Gate Network and Snubbers

Cheap, small and easily damaged when a FET shorts. Have them ready, and fit only what measures wrong.

| Ref | Original | Need | Buy | Specification to order |
|-----|----------|------|-----|------------------------|
| R909–R912 | 2.2Ω 1/10W | 4 | 10 | 2.2Ω, 1% or 5%, 0603, 1/10W or more |
| R905, R906, R915, R916 | 10Ω 1/4W | 4 | 10 | 10Ω, 1% or 5%, 1206, 1/4W or more |
| R903, R904 | 470Ω 1/4W | 2 | 5 | 470Ω, 1% or 5%, 1206, 1/4W or more |
| C901, C902 | 0.01µF ceramic, CH | 2 | 5 | 0.01µF (10nF), C0G/NP0, 0603, 100V preferred, 50V minimum. Not X7R or Y5V |
| D901, D902 | DAN202K, dual, common cathode | 2 | 5 | ROHM DAN202KT146, or onsemi BAV70L ([datasheet](https://www.onsemi.com/download/data-sheet/pdf/bav70lt1-d.pdf)), SOT-23, common cathode |

The 0603 and 1206 sizes are estimated from photos. **Measure a part before ordering:** 0603 is 1.6 × 0.8mm, 1206 is 3.2 × 1.6mm.

### Supplies

- Thermal compound for the FETs and rectifiers
- Flux, solder and desoldering braid for T901, R270 and the FET pads
- Isopropyl alcohol and a brush

## 2. Order Only if a Test Points at It

| Ref | Original | Qty | Recommended or specification | Buy it if |
|-----|----------|-----|------------------------------|-----------|
| D802 | FCH10A15, dual Schottky, **common cathode**, 150V 10A, insulated | 1 | onsemi MBRF10H150CTG ([datasheet](https://www.onsemi.com/download/data-sheet/pdf/mbrf10h150ct-d.pdf)): same ratings, common cathode, insulated | It is shorted, open or leaky in Phase 2 |
| D803 | FRH10A15, dual Schottky, **common anode**, 150V 10A, insulated | 1 | The original part, from a trusted seller. **No drop-in substitute has been found** | It is shorted, open or leaky in Phase 2 |
| D801, D808 | 11EFS2, fast, 200V 1A, 30ns | 2 | onsemi MUR120G ([datasheet](https://www.onsemi.com/download/data-sheet/pdf/mur120-d.pdf)): 200V 1A, 35ns or less. Check that its leads fit the holes | It fails the diode test |
| IC920 | µPC494GS, 16-pin SOP, 5.6mm body | 1 | TI **TL494CNSR** ([datasheet](https://www.ti.com/lit/ds/symlink/tl494.pdf)), 5.3mm body | Pin 9 or 10 has no drive with its supply and pin 4 correct |
| C802, C803, C808, C809 | 220µF 50V | 4 | 220µF 50V, 105°C, low ESR | Bulged, leaking, or bad when lifted and measured |
| C806, C807 | 1000µF 50V | 2 | 1000µF 50V, 105°C, low ESR | As above |
| C905, C906 | 2200µF 16V | 2 | 2200µF 25V, 105°C, low ESR, high ripple current; 16V if 25V does not fit | As above |
| C819, C820, C923, C926, C930 | 100µF 16V | 5 | 100µF 25V, 105°C | As above |
| C934 | 470µF 6.3V | 1 | 470µF 10V or 16V, 105°C | Its top is really bulged. It looked uneven in a blurred photo |
| R801, R802 | 2.2Ω 1/4W | 2 | 2.2Ω, 1/4W, same size as the original | It measures open or high |
| Q801 | 2SC3421(Y) | 1 | Original type. No substitute checked | The +14V rail is wrong and Q801 tests bad |
| Q802 | 2SA1358(Y) | 1 | Original type. No substitute checked | The -14V rail is wrong and Q802 tests bad |
| R270 | 0.1Ω × 2 in one body | 1 | Original type. Reflow its joints first | A half still measures wrong after reflowing |
| F901, F902 | 15A automotive blade | 2 | 15A blade of the same size. Never larger | Blown |

Keep the same or higher voltage rating, 105°C, and check the diameter, height and lead spacing of every electrolytic before ordering.

## 3. Do Not Order Yet

| Ref | Part | Reason |
|-----|------|--------|
| T901 | Custom transformer | Not sold as a spare, and it is the last thing to suspect. Reflow its joints first. See [Transformer Repair]({{< relref "/docs/repair/transformer-repair" >}}) |
| Q161, Q162 and the other output transistors | 2SC5100, 2SA1908 | Nothing points at them yet. Stage A of the test plan decides |

## Substitution Traps

{{< hint danger >}}
- **D802 and D803 are not interchangeable.** One is common cathode, the other common anode. A common-cathode part in D803 puts the diodes in backwards.
- **Do not use a BCX53 for Q901 or Q902.** It is also a PNP in SOT-89, but its base and emitter legs are swapped. The 2DB1132R has the same pin order as the original: base, collector, emitter.
- **FETs need the "F".** The AOTF66616L is insulated. The AOT66616L has a live metal tab.
- **Do not order TL494CDR or TL494CPWR for IC920.** They are the narrow packages (3.9mm and 4.4mm bodies).
{{< /hint >}}

- The 2DB1132R has a higher gain grade (R) than the original (Q). That is harmless here, where it only switches.
- Buy semiconductors from an authorized distributor. Discontinued Japanese parts on marketplace sites are often counterfeit.
- The substitutes were chosen from datasheets. **None has been tested in this amplifier** except the FDPF041N06BL1, which was fitted during the second smoke event.
