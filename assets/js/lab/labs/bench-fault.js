// Lab: one hidden fault, and the steps of the Test Plan to find it with.
(function () {
  "use strict";
  var B = window.AlpineModels.bench, S = B.STEPS, J = window.AlpineModels.repairs, JOBS = J.JOBS, cache = {};
  var COLD = 6;                                         // the first six steps come before any power
  function sheet(job, k) { var id = job + "/" + k; return cache[id] = cache[id] || S[k].sheet(job ? JOBS[job - 1].fault : null); }
  function trace(job, k) { var id = job + "/w" + k; return cache[id] = cache[id] || B.scope(job ? JOBS[job - 1].fault : null, S[k].load).w; }
  function label(t) { return t.replace("R_", "R1").replace(/Q_/g, "Q1"); }
  function show(v, unit) {
    var a = Math.abs(v), sign = v < 0 ? "−" : "";
    if (unit === "ohm") return !isFinite(v) ? "OL" : a < 99.95 ? v.toFixed(1) + " Ω" : a < 999.5 ? v.toFixed(0) + " Ω" : a < 1e6 ? (v / 1e3).toFixed(a < 99950 ? 1 : 0) + " kΩ" : (v / 1e6).toFixed(1) + " MΩ";
    if (unit === "diode") return !isFinite(v) ? "OL" : sign + a.toFixed(3) + " V";
    if (unit === "amp") return a.toFixed(2) + " A";
    if (unit === "sec") return v !== v ? "never on" : (1e6 * a).toFixed(2) + " µs";
    return a < 0.0005 ? "0 V" : a < 0.4 ? sign + (1000 * a).toFixed(a < 0.01 ? 1 : 0) + " mV" : sign + a.toFixed(a < 10 ? 2 : 1) + " V";
  }
  function first(v) { return Array.isArray(v) ? v[0] : v; }

  // Blocks: id, name, then x, y, width, height on a wide screen (700 by 190) and a narrow one (350 by 268)
  var BLOCKS = [["input", "B+ input", [6, 104, 92, 62], [4, 100, 84, 62]], ["t901", "T901", [170, 104, 92, 62], [126, 100, 84, 62]], ["rect", "Rectifiers", [312, 104, 92, 62], [248, 100, 98, 62]],
    ["rails", "Rails", [446, 104, 106, 62], [120, 192, 112, 62]], ["amps", "Four channels", [592, 104, 104, 62], [248, 192, 98, 62]], ["ic", "IC920", [6, 8, 92, 62], [4, 8, 74, 62]], ["gate", "Gate drive and snubbers", [132, 8, 272, 62], [96, 8, 250, 62]]];
  function layout(w) {
    var small = w < 560, s = w / (small ? 350 : 700), out = { small: small, s: s, h: (small ? 268 : 178) * s, blocks: {}, chips: [] };
    BLOCKS.forEach(function (b) {
      var q = b[small ? 3 : 2], x = q[0] + 7; out.blocks[b[0]] = { name: b[1], x: q[0], y: q[1], w: q[2], h: q[3] };
      S.forEach(function (t, k) { if (t.where !== b[0]) return; var cw = t.id.length > 4 ? 78 : t.id === "A" ? 52 : 36; out.chips.push({ k: k, x: x, y: q[1] + 28, w: cw, h: 26, text: t.id === "A" ? "Stage A" : t.id }); x += cw + 6; });
    });
    return out;
  }

  window.AmpLab.register("bench-fault", {
    transport: false,
    controls: [
      { id: "job", type: "select", label: "On the bench", value: 1, options: [[0, "A good board"]].concat(JOBS.map(function (j, k) { return [k + 1, "Job " + (k + 1)]; })) },
      { id: "step", type: "select", label: "Test Plan step", value: 0, options: S.map(function (t, k) { return [k, (t.id === "A" ? "" : t.id + ": ") + t.name]; }) },
      { id: "good", type: "check", label: "Show what a good board reads", value: 1 },
    ],
    readouts: [{ id: "steps", label: "Steps taken" }, { id: "swaps", label: "Good parts replaced" }],
    height: function (w) { return Math.round(layout(w).h + 128); },
    compute: function (p) { return { rows: sheet(p.job, p.step), good: sheet(0, p.step) }; },
    read: function (r, p) { return { steps: p.job ? String(state.done.length) : "—", swaps: p.job ? String(state.swaps) : "—" }; },
    describe: function (r, p) { return "Block diagram of the amplifier with the steps of the Test Plan. The step now is " + S[p.step].name + ". Its readings are in the table below."; },

    setup: function (api) {
      var p = api.params, row = api.row(), next = api.button("Another job", row);
      next.classList.add("lab-play");
      function el(tag, cls, parent, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); if (text !== undefined) e.textContent = text; return e; }
      var says = el("p", "lab-symptom"); row.before(says);
      var wrap = el("div", "lab-sheet"); row.after(wrap);
      var tools = el("div", "lab-row"), hold = el("label", "lab-control", tools); wrap.after(tools);
      el("span", "", hold, "The faulty part is");
      var pick = el("select", "", hold); [""].concat(J.PARTS).forEach(function (n) { el("option", "", pick, n || "choose").value = n; });
      var swap = api.button("Repair it", tools), tell = api.button("Show the answer", tools);
      var verdict = el("p", "lab-warn"); verdict.setAttribute("role", "status"); tools.after(verdict);
      var early = el("p", "lab-note"); wrap.before(early);

      function begin() {
        state.job = p.job; state.done = []; state.swaps = 0; state.over = false; state.early = ""; pick.value = ""; verdict.textContent = "";
        says.textContent = p.job ? "Job " + p.job + ". " + JOBS[p.job - 1].symptom : "A good board, for learning what the readings should be.";
        tools.hidden = !p.job;
      }
      function reveal() {
        var j = JOBS[p.job - 1], k = S.findIndex(function (t) { return t.id === j.step; }), n = sheet(p.job, k).findIndex(function (r) { return label(r[0]) === j.row; }), a = sheet(p.job, k)[n], g = sheet(0, k)[n];
        var c = Array.isArray(a[2]) ? Number(/\d/.exec(j.fault.part)[0]) : 0, where = (S[k].id === "A" ? "Stage A" : "step " + S[k].id) + ", " + (c ? "CH" + c + ", " : "") + j.row;
        return j.why + (j.fault ? " The reading that settles it: " : " The reading that says so best: ") + where + ": " + show(c ? a[2][c - 1] : a[2], a[1]) + ". A good board reads " + show(first(g[2]), g[1]) + ".";
      }
      swap.addEventListener("click", function () {
        if (!pick.value) { verdict.textContent = "Choose a part first."; return; }
        var j = JOBS[p.job - 1];
        if (pick.value === j.pick) {
          verdict.textContent = (j.fault ? "Repaired" : "Correct") + ", after " + state.done.length + (state.done.length === 1 ? " step" : " steps") + (state.swaps ? " and " + state.swaps + (state.swaps === 1 ? " wrong answer" : " wrong answers") : "") + ". " + reveal();
          state.over = true;
        } else {
          if (!state.over && pick.value !== J.NONE) state.swaps++;
          verdict.textContent = pick.value === J.NONE ? "Something is broken. At least one step reads differently from a good board." : pick.value + " is replaced, and nothing has changed. The old one was good.";
        }
        api.changed();
      });
      tell.addEventListener("click", function () { verdict.textContent = reveal(); state.over = true; });
      next.addEventListener("click", function () { var n; do n = 1 + Math.floor(Math.random() * JOBS.length); while (n === p.job); p.job = n; p.step = 0; api.changed(); });
      function chip(e) {
        var box = api.canvas.getBoundingClientRect(), L = layout(box.width), x = (e.clientX - box.left) / L.s, y = (e.clientY - box.top) / L.s;
        return L.chips.find(function (q) { return x > q.x - 3 && x < q.x + q.w + 3 && y > q.y - 5 && y < q.y + q.h + 5; });
      }
      api.canvas.addEventListener("click", function (e) { var c = chip(e); if (c) { p.step = c.k; api.changed(); } });
      api.canvas.addEventListener("mousemove", function (e) { api.canvas.style.cursor = chip(e) ? "pointer" : ""; });
      begin();
      return {
        restart: function (linked) { if (!linked || p.job !== state.job) begin(); },
        changed: function (r) {
          if (p.job !== state.job) begin();
          if (state.done.indexOf(p.step) < 0 && !state.over) {
            if (S[p.step].power && !state.early) {
              var left = S.slice(0, COLD).filter(function (t, k) { return state.done.indexOf(k) < 0; }).map(function (t) { return t.id; });
              if (left.length) state.early = "Power went on before the power-off checks were finished (left: " + left.join(", ") + "). On the real amplifier, finish those first.";
            }
            state.done.push(p.step);
          }
          early.textContent = p.job ? state.early : "";
          wrap.textContent = "";
          var four = r.rows.some(function (q) { return Array.isArray(q[2]); }), t = el("table", "", wrap), h = el("tr", "", el("thead", "", t)), b = el("tbody", "", t);
          el("caption", "", t, (S[p.step].id === "A" ? "" : "Step " + S[p.step].id + ": ") + S[p.step].name + (S[p.step].power ? ", power on" : ", power off"));
          el("th", "", h, four ? "Test (CH1 part numbers)" : "Test"); if (p.good) el("th", "", h, "Good board");
          (four ? ["CH1", "CH2", "CH3", "CH4"] : ["Reading"]).forEach(function (n) { el("th", "", h, n); });
          r.rows.forEach(function (q, k) {
            var tr = el("tr", "", b), many = Array.isArray(q[2]);
            el("td", "", tr, label(q[0])); if (p.good) el("td", "lab-good", tr, show(first(r.good[k][2]), q[1]));
            (many ? q[2] : [q[2]]).forEach(function (v) { var d = el("td", "", tr, show(v, q[1])); if (four && !many) d.colSpan = 4; });
          });
          api.write();
        },
      };
    },

    draw: function (g, r, phase, p) {
      var C = g.c, c = g.ctx, L = layout(g.w), b = L.blocks;
      c.save(); c.scale(L.s, L.s);
      function wire() { g.line(Array.prototype.slice.call(arguments), { width: 2, color: C.muted }); }
      function mid(q) { return q.y + q.h / 2; }
      [["input", "t901"], ["t901", "rect"], ["rails", "amps"], ["ic", "gate"]].forEach(function (q) { var a = b[q[0]], z = b[q[1]]; wire([a.x + a.w, mid(a)], [z.x, mid(z)]); });
      if (L.small) wire([297, 162], [297, 177], [176, 177], [176, 192]); else wire([404, 135], [446, 135]);
      var x = b.t901.x + b.t901.w / 2; wire([x, 70], [x, b.t901.y]);
      g.text("FETs out", x + 8, L.small ? 89 : 91, { size: 10.5, color: C.muted });
      Object.keys(b).forEach(function (k) { var q = b[k]; c.fillStyle = C.card; c.strokeStyle = C.ink; c.lineWidth = 1.4; c.fillRect(q.x, q.y, q.w, q.h); c.strokeRect(q.x, q.y, q.w, q.h); g.text(q.name, q.x + 7, q.y + 18, { bold: true, size: 11.5 }); });
      L.chips.forEach(function (q) {
        var now = q.k === p.step, done = p.job && state.done.indexOf(q.k) >= 0;
        c.fillStyle = now ? C.blue : C.card; c.strokeStyle = now ? C.blue : done ? C.green : C.muted; c.lineWidth = done || now ? 2 : 1.2; c.beginPath(); c.rect(q.x, q.y, q.w, q.h); c.fill(); c.stroke();
        g.text(q.text, q.x + q.w / 2, q.y + 17, { align: "center", size: 11.5, bold: now, color: now ? C.card : done ? C.green : C.ink });
      });
      c.restore();
      // The scope
      var top = L.h + 4, scope = S[p.step].load !== undefined, x0 = 1, w = g.w - 2, h = 114;
      c.strokeStyle = C.grid; c.lineWidth = 1; c.strokeRect(x0, top, w, h);
      if (!scope) { g.text("Scope: not used in this step", g.w / 2, top + h / 2 + 4, { align: "center", size: 11.5, color: C.muted }); return; }
      var y = trace(p.job, p.step);
      [["Side A", ["q903", "q905"], ["Q903 pad", "Q905 pad"]], ["Side B", ["q904", "q906"], ["Q904 pad", "Q906 pad"]]].forEach(function (lane, k) {
        var base = top + 53 + k * 56, tall = 34;
        g.line([[x0, base], [x0 + w, base]], { color: C.grid, width: 1 });
        [1, 0].forEach(function (j) { var t = y[lane[1][j]], pts = []; for (var n = 0; n <= 600; n++) pts.push([x0 + w * n / 600, base - tall * t[Math.floor(n / 600 * 2 * t.length) % t.length] / 14]); g.line(pts, { color: j ? C.red : C.blue, width: j ? 2.6 : 1.6 }); });
        g.text(lane[2][0], x0 + 6, base - 39, { size: 10.5, color: C.blue }); g.text(lane[2][1], x0 + 66, base - 39, { size: 10.5, color: C.red });
      });
    },
  });
  var state = { job: -1, done: [], swaps: 0, over: false, early: "" };
})();
