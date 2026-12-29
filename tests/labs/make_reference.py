#!/usr/bin/env python3
"""Solve the gate drive in ngspice, as an independent check on gatedrive.js.

The netlist is written here from the schematic, not taken from the JavaScript.
Usage: NGSPICE=/path/to/ngspice python3 tests/labs/make_reference.py
"""
import json, os, pathlib, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
T = 2 * (0.817 * 12e3 * 1e-9 + 1.42e-6)
CASES = [dict(fault=f, load=l, vcc=14.4, dead=1.1e-6) for f in ("none", "q901", "r909", "d901") for l in (0, 1, 2)]
CASES += [dict(fault="none", load=1, vcc=8.0, dead=1.1e-6), dict(fault="q901", load=2, vcc=11.0, dead=0.5e-6)]
LOADS = [(0, 0), (10e-9, 0), (9e-9, 9e-9)]
POINTS = 200


def netlist(c, out):
    on, hi = T / 2 - c["dead"], c["vcc"] - 0.1 - 1.3
    near, far = LOADS[c["load"]]
    q = "" if c["fault"] == "q901" else "Q901 0 pin bus pnp1\nBz pin bus i=1e-6*((v(pin)-v(bus)-8)>0.3 ? exp(11.6054)*(1+(v(pin)-v(bus)-8.3)/0.02585)-1 : exp((v(pin)-v(bus)-8)/0.02585)-1)\n"
    return f"""* MRP-F250 gate drive, side A
Vs s 0 pulse(0 {hi} 0 100n 70n {on - 100e-9} {T})
Bout 0 pin i=0.02/1.5*ln(1+exp(min(max((v(s)-v(pin))/0.02,-40),600)))
R901 pin 0 1k
C907 pin 0 470p
R905 pin mid 10
Cmid mid 0 5p
D901 mid {"nc" if c["fault"] == "d901" else "bus"} dan
Rnc nc 0 1g
{q}R903 bus 0 470
Cbus bus 0 30p
R909 bus near {1e9 if c["fault"] == "r909" else 2.2}
R911 bus far 2.2
Cn near 0 {20e-12 + near}
Cf far 0 {20e-12 + far}
Rn near 0 10meg
Rf far 0 10meg
.model dan d(is=2n n=1.75)
.model pnp1 pnp(is=2e-13 bf=180 br=5)
.options reltol=1e-4 abstol=1n method=gear temp=26.83 tnom=26.83
.tran 5n {8 * T} {7 * T} 5n
.control
run
linearize v(pin) v(bus) v(near) v(far)
set wr_singlescale
wrdata {out} v(pin) v(bus) v(near) v(far)
.endc
.end
"""


def solve(c):
    with tempfile.TemporaryDirectory() as d:
        f, o = pathlib.Path(d) / "a.cir", pathlib.Path(d) / "a.txt"
        f.write_text(netlist(c, o))
        subprocess.run([os.environ.get("NGSPICE", "ngspice"), "-b", str(f)], capture_output=True, timeout=50, check=False)
        rows = [[float(x) for x in l.split()] for l in o.read_text().splitlines()]
    res = {k: [] for k in ("pin", "bus", "near", "far")}
    j = 0
    for k in range(POINTS):
        t = 7 * T + (k + 0.5) * T / POINTS
        while j < len(rows) - 2 and rows[j + 1][0] < t: j += 1
        a, b = rows[j], rows[j + 1]
        u = (t - a[0]) / (b[0] - a[0])
        for i, n in enumerate(res): res[n].append(round(a[i + 1] + u * (b[i + 1] - a[i + 1]), 4))
    return dict(case=c, waves=res)


if __name__ == "__main__":
    with ThreadPoolExecutor(3) as ex: out = list(ex.map(solve, CASES))
    (HERE / "gatedrive_reference.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print(len(out), "cases solved")
