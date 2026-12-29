#!/usr/bin/env python3
"""Check starved.js against a switching simulation of the whole converter in ngspice.

T901 as five coupled windings, four FET switches, the rectifiers and filter capacitors, and Q930 cutting back the
pulse width. Capacitors are a tenth of their real size, so that it settles in a few milliseconds.
Usage: NGSPICE=/path/to/ngspice python3 tests/labs/make_starved_reference.py
"""
import json, os, pathlib, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
T = 22.448e-6
CASES = [dict(set=v, limit=20, extra=0, bypass=0) for v in (8, 12, 14.4)]
CASES += [dict(set=12, limit=20, extra=0.4, bypass=0), dict(set=12, limit=0.4, extra=0, bypass=0),
          dict(set=12, limit=1.2, extra=0.4, bypass=0), dict(set=12, limit=0.9, extra=0, bypass=0), dict(set=12, limit=1.2, extra=0, bypass=1),
          dict(set=12, limit=0.5, extra=0, bypass=1)]


def netlist(c):
    v0 = c["set"] if c["limit"] > 10 else 7.5
    L = lambda n: 20e-6 * (n / 5) ** 2
    w = {"La": 5, "Lb": 5, "Lc": 8, "Ld": 8, "Le": 1}
    k = "\n".join(f"K{a}{b} {a} {b} 0.998" for i, a in enumerate(w) for b in list(w)[i + 1:])
    load = lambda r: f"0.081*tanh(v({r})/3)+max(0,v({r})-15)/2700+v({r})/47000+{c['extra']}*tanh(v({r})/1)"
    drv = lambda r: f"4*(max(0,v({r})-1.2)/20510*(1+510/110)+tanh(v({r})/3)/220)"
    return f"""* starved converter
Vm bm b 0
Bs 0 bm i={c['limit']}*tanh(max(0,{c['set']}-v(b))/0.02)
Cb b 0 440u ic={v0}
Bic b 0 i=0.045*(v(b)>3)
{"Rsh p1 0 10" if c["bypass"] else ""}
R944 b i 82k
Ra i q 10k
Rb q 0 10k
R943 b p16 10k
Q930 p16 q 0 n
Bfb fb 0 v=min(3.2,max(0,40*(v(p16)-2.5)))
Rfb fb p3 1k
Cfb p3 0 100n
Vsaw saw 0 pulse(0 3 0 {T / 2 - 60e-9} 30e-9 1e-9 {T / 2})
Vph ph 0 pulse(0 1 0 10n 10n {T / 2 - 20e-9} {T})
Bga ga 0 v=(v(saw)>v(p3)+0.3 && v(ph)>0.5) ? 5 : 0
Bgb gb 0 v=(v(saw)>v(p3)+0.3 && v(ph)<0.5) ? 5 : 0
S1 p1 0 ga 0 sw
S2 p3x 0 gb 0 sw
D1 0 p1 dz
D2 0 p3x dz
C901 p1 s1 10n
R915 s1 0 10
C902 p3x s2 10n
R916 s2 0 10
La b p1 {L(5)}
Lb p3x b {L(5)}
Lc p6 0 {L(8)}
Ld 0 p4 {L(8)}
Le p7 p6 {L(1)}
{k}
D802a p6 p23 ds
D802b p4 p23 ds
D803a n23 p6 ds
D803b n23 p4 ds
D801 p7 p25 df
D808 n25 p7 df
C806 p23 0 122u ic={1.5 * v0}
C807 0 n23 122u ic={1.5 * v0}
C821 p25 p23 22u ic={0.15 * v0}
C822 n23 n25 22u ic={0.15 * v0}
Bn23 m23 0 v=-v(n23)
Bn25 m25 0 v=-v(n25)
Bl1 p23 0 i={load('p23')}
Bl2 0 n23 i={load('m23')}
Bl3 p25 0 i={drv('p25')}
Bl4 0 n25 i={drv('m25')}
.model n npn(is=5e-15 bf=200)
.model sw sw(vt=2.5 vh=1 ron=15m roff=1meg)
.model dz d(is=1e-12 rs=10m cjo=500p)
.model ds d(is=1e-6 n=1.05 rs=20m cjo=200p)
.model df d(is=1e-9 n=1.5 rs=50m cjo=20p)
.options method=gear reltol=3e-3 abstol=1u vntol=1m
.tran 200n 22m 0 200n uic
.control
run
meas tran vb avg v(b) from=17m to=22m
meas tran ib avg i(Vm) from=17m to=22m
meas tran p23 avg v(p23) from=17m to=22m
meas tran p25 avg v(p25) from=17m to=22m
meas tran early avg v(b) from=12m to=17m
.endc
.end
"""


def solve(c):
    with tempfile.TemporaryDirectory() as d:
        f = pathlib.Path(d) / "a.cir"
        f.write_text(netlist(c))
        o = subprocess.run([os.environ.get("NGSPICE", "ngspice"), "-b", str(f)], capture_output=True, text=True, timeout=100, check=False)
    r = {}
    for line in o.stdout.splitlines():
        w = line.split()
        if len(w) > 2 and w[1] == "=" and w[0] in ("vb", "ib", "p23", "p25", "early"): r[w[0]] = round(float(w[2]), 4)
    if len(r) < 5: raise SystemExit(o.stdout[-1500:] + o.stderr[-1500:])
    return dict(case=c, **r)


if __name__ == "__main__":
    with ThreadPoolExecutor(3) as ex: out = list(ex.map(solve, CASES))
    (HERE / "starved_reference.json").write_text(json.dumps(out, indent=1) + "\n")
    for r in out: print(r)
