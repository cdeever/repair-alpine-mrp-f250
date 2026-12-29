#!/usr/bin/env python3
"""Solves the bench circuit in ngspice, as an independent check on models/bench.js.

The netlist, with each fault, comes from the JavaScript model. The equations and the solver are
ngspice's own. Needs node, and ngspice (set NGSPICE to its path). Run it again only when the netlist,
the device values, or the list of jobs changes. The result, bench_reference.json, is SIMULATED.

    python3 tests/labs/make_bench_reference.py
"""
import json
import math
import os
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
NG = os.environ.get("NGSPICE", "ngspice")
JS = """const M = require(process.argv[1]), J = require(process.argv[2]);
const all = [null, ...J.JOBS.map((j) => j.fault).filter(Boolean)].map((f) => { const r = M.feed(f); return { fault: f, volts: r.volts, on: M.build(f, r.volts), guess: r.x, cold: M.build(f, 0) }; });
console.log(JSON.stringify({ all, kinds: M.KINDS }));"""
PROBES = (("w5", "p23"), ("p23", "w5"), ("n23", "w5"), ("w5", "n23"), ("busA", "pA"), ("mB", "busB"), ("w7", "y25"))


def deck(c, kinds, guess=None, probe=None):
    out = ["* the bench"]
    for k, (_, a, b, ohms) in enumerate(c["r"]):
        out.append(f"R{k} {a} {b} {ohms!r}")
    for k, (_, a, b, i, n, off) in enumerate(c["d"]):
        out += [f".model DM{k} d(is={i!r} n={n})", f"D{k} {a} dx{k} DM{k}", f"VD{k} dx{k} {b} {off}"]
    for k, (_, col, base, e, kind) in enumerate(c["q"]):
        out.append(f"Q{k} {col} {base} {e} {kind}")
    for k, (_, a, b, v) in enumerate(c["v"]):
        out.append(f"VS{k} {a} {b} {v}")
    if probe:
        out += [f"Rmeter meter {probe[0]} 3000", f"Vmeter meter {probe[1]} 3"]
    for name, k in kinds.items():
        out.append(f".model {name} {'npn' if k['sign'] > 0 else 'pnp'}(is={k['is']!r} bf={k['bf']} br={k['br']} vaf={k['va']})")
    nodes = sorted({n for r in c["r"] + c["d"] for n in r[1:3]} - {"0"})
    out += [f"Rleak{k} {n} 0 1e9" for k, n in enumerate(nodes)]
    if guess:                                        # a start only: ngspice still has to satisfy its own equations
        out.append(".nodeset " + " ".join(f"v({n})={guess[n]!r}" for n in nodes))
    out += [".options reltol=1e-6 gmin=1e-12 temp=27 itl1=2000", ".control", "op", *(f"print v({n})" for n in nodes), *(["print i(vs0)", "print i(vs1)"] if c["v"] else []), "quit", ".endc", ".end"]
    return "\n".join(out) + "\n"


def solve(text):
    with tempfile.TemporaryDirectory() as tmp:
        f = os.path.join(tmp, "d.cir")
        with open(f, "w") as h:
            h.write(text)
        r = subprocess.run([NG, "-b", f], capture_output=True, text=True, timeout=40, stdin=subprocess.DEVNULL)
    v = {}
    for line in r.stdout.splitlines():
        if line[:2] in ("v(", "i(") and " = " in line:
            k, x = line.split(" = ")
            v[k[2:-1]] = float(x)
    return v if "p23" in v and all(math.isfinite(x) for x in v.values()) else None      # it did not converge


if __name__ == "__main__":
    models = os.path.join(HERE, "..", "..", "assets", "js", "lab", "models")
    d = json.loads(subprocess.run(["node", "-e", JS, os.path.join(models, "bench.js"), os.path.join(models, "repairs.js")], capture_output=True, text=True, check=True).stdout)
    sig = lambda x: float(f"{x:.6g}")

    def one(j):
        v = solve(deck(j["on"], d["kinds"])) or solve(deck(j["on"], d["kinds"], j["guess"]))
        if not v:
            raise RuntimeError(f"ngspice found no answer for {j['fault']}")
        tests = []
        for a, b in PROBES:
            t = solve(deck(j["cold"], d["kinds"], probe=(a, b)))
            tests.append([a, b, sig(t[a.lower()] - t[b.lower()]) if t else None])
        keep = ["p25", "n25", "p14", "n14", "xa", "x25"] + [s + str(n) for s in ("out", "eu", "hi", "lo") for n in range(1, 5)]
        return {"fault": j["fault"], "feed": sig(j["volts"]), "amps": [sig(-v["vs0"]), sig(-v["vs1"])], "volts": {n: sig(v[n]) for n in keep}, "tests": tests}
    with ThreadPoolExecutor(4) as pool:
        done = list(pool.map(one, d["all"]))
    print(len(done), "circuits solved;", sum(t[2] is None for r in done for t in r["tests"]), "diode tests did not converge")
    with open(os.path.join(HERE, "bench_reference.json"), "w") as f:
        json.dump(done, f, indent=0)
        f.write("\n")
