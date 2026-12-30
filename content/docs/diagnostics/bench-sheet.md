---
title: "Bench Sheet"
weight: 3
---

# Bench Sheet

One page to print and fill in at the bench. It covers the power-off checks and Stage A, in order. The [Test Plan]({{< relref "/docs/diagnostics/test-plan" >}}) explains each step. Expected values come from the schematic, the manual and estimates, and none were measured on this amplifier.

<button type="button" class="lab-button sheet-print" onclick="window.print()">Print the sheet</button>

<div class="bench-sheet">
<div class="sheet-top"><strong>MRP-F250 bench sheet: power off, then Stage A</strong><span>Date ____________</span><span>Meter ________________</span><span>FETs that were fitted ____________________</span></div>
<p class="sheet-stop"><strong>Before touching anything:</strong> <span class="tick"></span>&#8288;Battery and REM off <span class="tick"></span>&#8288;Drain ±25V first: 470Ω 2W across C802, then C803, 5 s each <span class="tick"></span>&#8288;Check C802, C803, C806, C807 are near 0V <span class="tick"></span>&#8288;<strong>Never short the ±23V rails</strong> <span class="tick"></span>&#8288;Q903–Q906 out <span class="tick"></span>&#8288;Speakers and RCA off</p>
<div class="sheet-cols">
<div>
<table class="w3"><caption>0.1 Look first (magnifier)</caption>
<thead><tr><th>Look at</th><th>For</th><th>Seen</th></tr></thead>
<tbody>
<tr><td>C821, C822, then C934, C819, C820</td><td>domed top, residue</td><td class="blank"></td></tr>
<tr><td>Joints: D802, D803, T901; Q903 gate pad; <strong>Q902 body</strong></td><td>cracks; debris; pits</td><td class="blank"></td></tr>
<tr><td>R909–R912, R915, R916, R901–R906</td><td>cracks, burns</td><td class="blank"></td></tr>
<tr><td><strong>R270 joints (CH2)</strong>; R168, R169, R179, all CH</td><td>rework; discolored</td><td class="blank"></td></tr>
</tbody></table>
<table class="w3"><caption>0.2–0.3 Supply path, ohms</caption>
<thead><tr><th>Red → black</th><th>Expect</th><th>Reading</th></tr></thead>
<tbody>
<tr><td>Fuses F901 / F902</td><td>&lt;0.1Ω</td><td class="blank"></td></tr>
<tr><td>BATTERY → T901 pin 2</td><td>&lt;1Ω</td><td class="blank"></td></tr>
<tr><td>GND terminal → FET source pads</td><td>&lt;0.5Ω</td><td class="blank"></td></tr>
<tr><td>B+ → GND, settled</td><td>climbs, &gt;300Ω</td><td class="blank"></td></tr>
<tr><td>B+ → heatsink</td><td>not near 0Ω</td><td class="blank"></td></tr>
</tbody></table>
<table class="w4"><caption>1.1 Gate parts and snubbers, ohms (side A first)</caption>
<thead><tr><th>Side A / side B</th><th>Expect</th><th>A</th><th>B</th></tr></thead>
<tbody>
<tr><td>R909 / R910, gate pad → bus*</td><td>2.2Ω</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>R911 / R912, gate pad → bus*</td><td>2.2Ω</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>R905 / R906</td><td>10Ω</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>R903 / R904</td><td>470Ω</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>R901 / R902</td><td>1kΩ</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>R915 / R916</td><td>10Ω</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>C901 / C902</td><td>not shorted</td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<p class="tiny">* The bus is the emitter of Q901 (side A) or Q902 (side B). Q903 has R909, Q905 has R911, Q904 has R910, Q906 has R912.</p>
<table class="w4"><caption>1.2–1.3 Diode test</caption>
<thead><tr><th>Red → black</th><th>Expect</th><th>A</th><th>B</th></tr></thead>
<tbody>
<tr><td>Q901 / Q902, E → B</td><td>0.5–0.7V</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Q901 / Q902, C → B</td><td>0.5–0.7V</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Q901 / Q902, B → E</td><td>about 0.6V</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>D901 / D902, forward</td><td>0.5–0.7V</td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<p class="tiny">A pass here does not clear Q901 or Q902. Step 5.4 with 10nF does.</p>
<table class="w4"><caption>2 Rectifiers, diode test in circuit</caption>
<thead><tr><th>Red → black</th><th>Expect</th><th>Forward</th><th>Reverse</th></tr></thead>
<tbody>
<tr><td>D802: GND → C806 +</td><td>0.2–0.5V</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>D803: C807 − → GND</td><td>0.2–0.5V</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>D801: T901 pin 7 → C802 +</td><td>0.4–0.6V</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>D808: C803 − → T901 pin 7</td><td>0.4–0.6V</td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<p class="tiny">Reverse (leads swapped): starts low and climbs. Near 0V both ways: shorted. OL or about 1V forward: open, or a cracked joint.</p>
</div>
<div>
<table class="w4"><caption>3 Rails to GND, ohms, settled</caption>
<thead><tr><th>Rail</th><th>Expect</th><th>+ rail</th><th>− rail</th></tr></thead>
<tbody>
<tr><td>23V: C806 + / C807 −</td><td>&gt;100Ω, alike</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>25V: C802 + / C803 −</td><td>&gt;100Ω, alike</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>14V: op-amp pin 8 / pin 4</td><td>&gt;100Ω</td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Q801 / Q802, C to E</td><td>not shorted</td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<p class="tiny">Positive rails: red on the rail. Negative rails: black on the rail.</p>
<table class="w6"><caption>3.1 Output stage (CH1 numbers; CH2 is 2xx, and so on)</caption>
<thead><tr><th>Test</th><th>Expect</th><th>CH1</th><th>CH2</th><th>CH3</th><th>CH4</th></tr></thead>
<tbody>
<tr><td>Speaker + → +23V</td><td>high, alike</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Speaker + → −23V</td><td>high, alike</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Speaker + → GND</td><td>high, alike</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>R170, each half</td><td>0.1Ω</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>R168, R169, R179</td><td>2.2Ω</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>R167</td><td>220Ω</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Q157–Q162, junctions</td><td>0.5–0.7V</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Q159–Q162, C to E</td><td>not shorted</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<table class="w5"><caption>4 T901, ohms (cannot show shorted turns)</caption>
<thead><tr><th>Pins</th><th>1–2</th><th>2–3</th><th>4–5</th><th>5–6</th><th>6–7</th></tr></thead>
<tbody>
<tr><td>about 0Ω</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<div class="sheet-stage">
<p class="sheet-head">STAGE A: back-feed the rails. Only when everything above has passed.</p>
<p class="tiny"><span class="tick"></span>&#8288;Power terminals disconnected <span class="tick"></span>&#8288;Dual supply, in series: + to C806 +, junction to GND, − to C807 − <span class="tick"></span>&#8288;Limit 0.2A on each rail <span class="tick"></span>&#8288;Start at 0V</p>
<table class="w4"><caption>Rails, turned up together</caption>
<thead><tr><th>Set</th><th>+ amps</th><th>− amps</th><th>Warm?</th></tr></thead>
<tbody>
<tr><td>±5V</td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>±10V</td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>±15V</td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>±20V (about 0.13A)</td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<table class="w6"><caption>At ±20V, or where the limit stops it</caption>
<thead><tr><th>Test</th><th>Expect</th><th>CH1</th><th>CH2</th><th>CH3</th><th>CH4</th></tr></thead>
<tbody>
<tr><td>DC at speaker +</td><td>near 0V</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Across R170, each half</td><td>few mV</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
<tr><td>Q159 base → Q160 base</td><td>about 2.2V</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<table class="w5b"><caption></caption>
<thead><tr><th></th><th>R801</th><th>R802</th><th>+14V</th><th>−14V</th></tr></thead>
<tbody>
<tr><td>Expect</td><td>0.1V</td><td>0.1V</td><td>+14V</td><td>−14V</td></tr>
<tr><td>Reading</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>
</tbody></table>
<p class="tiny"><strong>Stop</strong> if the current climbs steeply, or anything warms up. If the 0.2A limit is reached early, take the channel readings quickly, then turn down: the odd channel out is the suspect. When done: <span class="tick"></span>&#8288;Turn both rails down together <span class="tick"></span>&#8288;Drain, as at the top</p>
</div>
</div>
</div>
<p class="sheet-stop"><strong>Result.</strong> <span class="tick"></span>&#8288;Stage A fails: the extra load is on the amplifier side. <span class="tick"></span>&#8288;Stage A passes: suspect the converter side. Continue with Phase 5, FETs still out, and fit the 10nF capacitors in step 5.4. <strong>One bad part found is not the end:</strong> finish the sheet. Bad parts: ______________________________________________</p>
</div>
