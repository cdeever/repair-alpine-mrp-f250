# Interactive labs

Labs are executable models, not animations. The framework (`core.js`, the `lab` shortcode and `assets/_custom.scss`) is a copy from the `audio-power-amplifiers` book. `core.js` is unchanged, so a newer copy can replace it; its header lists every field that a lab can use.

| Part | Where |
|---|---|
| Model, with its assumptions listed at the top | `models/*.js` (no page code, so Node can test it) |
| Lab: controls, readouts, drawing | `labs/*.js` |
| Tests, run before every deployment | `tests/labs/*.test.js` |
| Reference solved by ngspice | `tests/labs/make_reference.py` writes `gatedrive_reference.json`; `make_starved_reference.py` writes `starved_reference.json`; `make_bench_reference.py` writes `bench_reference.json` |

These scripts need ngspice, so run them by hand when the circuit or a value changes. The tests use the stored results.

```sh
node --test tests/labs/*.test.js
```

A link such as `#lab=gate-drive&fault=1&load=1` starts from the defaults and then applies its settings. Agreement with ngspice shows that two programs calculate the same thing. It does not show that either describes the amplifier on the bench.
