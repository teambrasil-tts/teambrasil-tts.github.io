// Pure logic: reading match codes, geometry and statistics. No page access, so it also runs in Node.
const Core = (() => {
  const MM = 25.4;
  const num = (v, lo, hi, d = 0) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const list = v => Array.isArray(v) ? v : [];
  const str = (v, n = 60) => String(v ?? '').slice(0, n);
  const two = (v, f) => [0, 1].map(i => f(list(v)[i]));

  function drawing(d) {
    if (!d || !['pen', 'arrow', 'circle', 'ruler', 'text'].includes(d.t)) return null;
    const p = list(d.p).slice(0, 800).map(n => num(n, -20, 200));
    if (p.length < 2 || (d.t !== 'text' && p.length < 4)) return null;
    return { t: d.t, c: num(d.c, 0, 4) | 0, p: p.length % 2 ? p.slice(0, -1) : p, s: str(d.s, 80) };
  }
  const drawings = v => list(v).slice(0, 300).map(drawing).filter(Boolean);
  // One token per model: "x,y" or "x,y,angle" on the board, "0" gone, or waiting:
  // "D" Deep Strike, "S" Strategic Reserves, "T3" in transport 3, "T" in a transport, "R" unknown.
  const photo = (s, n) => {
    const a = str(s, 1e6).trim().split(/\s+/), t = Array.from({ length: n }, (_, i) => /^(-?\d+),(-?\d+)(?:,(-?\d+))?$/.exec(a[i] || ''));
    return { pos: t.map(m => m && [num(m[1], 0, 2000) / 10, num(m[2], 0, 2000) / 10, num(m[3] || 0, -360, 360)]), res: t.map((_, i) => /^([DSR]|T[1-8]?)$/.test(a[i] || '') ? a[i] : '') };
  };
  const pack = v => v.pos.map((p, i) => p ? Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10) + (Math.round(p[2] || 0) ? ',' + Math.round(p[2]) : '') : v.res[i] || '0').join(' ');
  function heights(text, size) {
    const out = new Uint8Array(size); let at = 0;
    for (const [, c, n] of str(text, 2e5).matchAll(/([A-K])(\d*)/g)) { const e = Math.min(size, at + (+n || 1)); out.fill(c.charCodeAt() - 65, at, e); at = e; }
    return at === size ? out : null;
  }
  // Base radius r and half length h of the straight part (0 for round bases), from the unit's base in mm.
  const shapes = m => m.models.forEach(x => { const u = m.units[x.u]; x.r = u.mm / MM / 2; x.h = (u.ml - u.mm) / MM / 2; });

  function read(text) {
    const d = JSON.parse(text);
    if (!d || d.v !== 1 || !list(d.units).length || !list(d.snaps).length) throw Error('format');
    const units = d.units.slice(0, 200).map(u => ({ n: str(u.n), p: u.p === 2 ? 2 : 1, mm: num(u.mm, 10, 400, 32), ml: Math.max(num(u.mm, 10, 400, 32), num(u.ml, 0, 400, 0)), c: num(u.c, 1, 200, 1) | 0, rv: ['deep', 'strat', 'transport'].includes(u.rv) ? u.rv : '', oc: num(u.oc, 0, 99, 1), mv: num(u.mv, 0, 99, 0) }));
    const models = [];
    units.forEach((u, i) => { for (let k = 0; k < u.c; k++) models.push({ u: i, p: u.p }); });
    const w = num(d.w, 10, 200, 60), h = num(d.h, 10, 200, 44), dep = d.dep || {};
    const snaps = d.snaps.slice(0, 40).map(s => ({
      k: num(s.k, 0, 40) | 0, t: num(s.t, 0, 2) | 0, ...photo(s.pos, models.length),
      vp: two(s.vp, v => num(v, 0, 999)), pri: two(s.pri, v => num(v, 0, 999)), sec: two(s.sec, v => num(v, 0, 999)), cp: two(s.cp, v => num(v, 0, 99)),
      dice: [0, 1, 2, 3].map(i => num(list(s.dice)[i], 0, 1e6)),
      ms: list(s.ms).slice(0, 60).map(m => ({ p: m.p === 2 ? 2 : 1, n: str(m.n), e: ['fixed', 'drawn', 'scored', 'discarded', 'redrawn', 'failed'].includes(m.e) ? m.e : 'drawn', v: num(m.v, 0, 99) }))
    })).sort((a, b) => a.k - b.k);
    const notes = {};
    for (const [k, v] of Object.entries(d.notes || {})) if (snaps[k]) notes[+k] = drawings(v);
    const m = {
      w, h, hmText: str(d.hm, 2e5), hm: d.hm ? heights(d.hm, w * h * 16) : null, view: { mode: d.hm ? 'real' : 'area', h: 3 },
      fin: ['concede', 'time', 'agreed'].includes(d.fin?.w) ? { w: d.fin.w, p: d.fin.p === 2 ? 2 : 1, r: num(d.fin.r, 1, 5, 1) | 0 } : {},
      dep: { n: str(dep.n), l: list(dep.l).slice(0, 60).map(l => [0, 1, 2, 3].map(i => num(list(l)[i], -100, 2000) / 10).concat(list(l)[4] === 1 ? 1 : 2)), c: list(dep.c).slice(0, 10).map(c => [0, 1, 2].map(i => num(list(c)[i], 0, 2000) / 10)) },
      names: two(d.names, v => str(v, 30) || '?'), armies: two(d.armies, v => str(v, 40)), layout: str(d.layout), units, models, snaps,
      ter: list(d.ter).slice(0, 200).map(t => [0, 1, 2, 3].map(i => num(list(t)[i], 0, 2000) / 10).concat(num(list(t)[4], 0, 360))),
      obj: list(d.obj).slice(0, 12).map(o => [num(list(o)[0], 0, 2000) / 10, num(list(o)[1], 0, 2000) / 10]),
      notes, vars: list(d.vars).slice(0, 40).filter(v => snaps[v.s]).map((v, i) => ({ id: i + 1, name: str(v.name, 40), s: v.s | 0, ...photo(v.pos, models.length), draw: drawings(v.draw) }))
    };
    shapes(m);
    return m;
  }
  function write(m) {
    const t = a => a.map(x => Math.round(x * 10));
    return JSON.stringify({
      v: 1, w: m.w, h: m.h, names: m.names, armies: m.armies, layout: m.layout, units: m.units, hm: m.hmText, fin: m.fin, dep: { n: m.dep.n, l: m.dep.l.map(l => [...t(l.slice(0, 4)), l[4]]), c: m.dep.c.map(t) },
      ter: m.ter.map(r => [...t(r.slice(0, 4)), r[4]]), obj: m.obj.map(t), snaps: m.snaps.map(s => ({ ...s, res: undefined, pos: pack(s) })),
      notes: m.notes, vars: m.vars.map(v => ({ name: v.name, s: v.s, pos: pack(v), draw: v.draw }))
    });
  }

  const local = (p, t) => {
    const a = t[4] * Math.PI / 180, x = p[0] - t[0], y = p[1] - t[1];
    return [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a)];
  };
  function crosses(p, q, t) {
    const a = local(p, t), b = local(q, t), H = [t[2] / 2, t[3] / 2];
    const inside = c => Math.abs(c[0]) <= H[0] && Math.abs(c[1]) <= H[1];
    if (inside(a) || inside(b)) return false;
    let t0 = 0, t1 = 1;
    for (const k of [0, 1]) {
      const d = b[k] - a[k], lo = -H[k] - a[k], hi = H[k] - a[k];
      if (Math.abs(d) < 1e-9) { if (lo > 0 || hi < 0) return false; continue; }
      t0 = Math.max(t0, Math.min(lo / d, hi / d)); t1 = Math.min(t1, Math.max(lo / d, hi / d));
      if (t0 > t1) return false;
    }
    return true;
  }
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  // Measured heights: blocked by anything at least view.h high between the two, except what each end stands on.
  function walls(m, p, q) {
    const n = Math.max(1, Math.ceil(dist(p, q) * 6)), W = m.w * 4, high = k => {
      const x = Math.floor((p[0] + (q[0] - p[0]) * k / n) * 4), y = Math.floor((p[1] + (q[1] - p[1]) * k / n) * 4);
      return x >= 0 && y >= 0 && x < W && y < m.h * 4 && m.hm[y * W + x] >= m.view.h;
    };
    let a = 0, b = n; while (a < b && high(a)) a++; while (b > a && high(b)) b--;
    for (; a < b; a++) if (high(a)) return true;
    return false;
  }
  const sees = (m, p, q) => !(m.view.mode !== 'area' && m.hm && walls(m, p, q)) && !((m.view.mode !== 'real' || !m.hm) && m.ter.some(t => crosses(p, q, t)));
  // A long base is a row of circles along its axis.
  const dots = (x, p) => { if (x.h < .05) return [p]; const a = (p[2] || 0) * Math.PI / 180; return [-1, -.5, 0, .5, 1].map(k => [p[0] + Math.cos(a) * x.h * k, p[1] + Math.sin(a) * x.h * k]); };
  const reach = (x, p, q) => Math.min(...dots(x, p).map(d => dist(d, q))) - x.r;
  const gap = (x, p, y, q) => x.h < .05 && y.h < .05 ? dist(p, q) - x.r - y.r : Math.min(...dots(x, p).map(d => reach(y, q, d))) - x.r;
  const idx = (m, pos, f) => m.models.reduce((o, x, i) => (pos[i] && f(x, i) && o.push(i), o), []);

  // For each enemy unit: how many of its models the selection sees, the closest pair and the base-to-base gap.
  function targets(m, pos, sel) {
    if (!sel.length) return [];
    const side = m.models[sel[0]].p, by = {};
    idx(m, pos, x => x.p !== side).forEach(j => {
      const u = m.models[j].u, o = by[u] ||= { u, total: 0, seen: 0, gap: 1e9, line: null, best: 1e9 };
      o.total++; let see = false;
      for (const i of sel) {
        const d = dist(pos[i], pos[j]), g = gap(m.models[i], pos[i], m.models[j], pos[j]);
        if (g < o.gap) { o.gap = g; o.near = [pos[i], pos[j]]; }
        if ((!see || d < o.best) && sees(m, pos[i], pos[j])) { see = true; if (d < o.best) { o.best = d; o.line = [pos[i], pos[j]]; } }
      }
      if (see) o.seen++;
    });
    return Object.values(by).map(o => ({ ...o, gap: Math.max(0, o.gap) })).sort((a, b) => a.gap - b.gap);
  }
  const need = (gap, eng) => Math.max(2, Math.ceil(gap - eng - 1e-9));
  const chance = n => { let k = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (a + b >= n) k++; return k / 36; };

  const cells = m => { const o = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) o.push([x + .5, y + .5]); return o; };
  // 1-inch cells that at least one model of side p can see, within range.
  const danger = (m, pos, p, range) => { const e = idx(m, pos, x => x.p === p); return cells(m).filter(c => e.some(i => reach(m.models[i], pos[i], c) <= range && sees(m, pos[i], c))); };
  // Cells where a 32 mm base fits more than d inches away from every model of side p.
  const free = (m, pos, p, d) => { const e = idx(m, pos, x => x.p === p), r = 16 / MM; return cells(m).filter(c => c[0] >= r && c[1] >= r && c[0] <= m.w - r && c[1] <= m.h - r && e.every(i => reach(m.models[i], pos[i], c) - r > d)); };
  // Whole selection within d inches of a board edge.
  const byEdge = (m, pos, sel, d) => sel.every(i => dots(m.models[i], pos[i]).every(p => Math.min(p[0], p[1], m.w - p[0], m.h - p[1]) + m.models[i].r <= d + .01));
  // Models with no unit mate within 2 inches.
  const loose = (m, pos, sel) => sel.filter(i => { const k = idx(m, pos, (x, j) => x.u === m.models[i].u && j !== i); return k.length && !k.some(j => gap(m.models[i], pos[i], m.models[j], pos[j]) <= 2.01); });
  // OC per side on objective o (3 inches from a 40 mm marker).
  const control = (m, pos, o) => [1, 2].map(p => idx(m, pos, (x, i) => x.p === p && reach(x, pos[i], o) <= 3.79).reduce((n, i) => n + m.units[m.models[i].u].oc, 0));
  const open = (m, area, reach = 3) => m.obj.reduce((o, q, i) => (area.some(c => dist(c, q) - 16 / MM <= reach + .79) && o.push(i + 1), o), []);

  function stats(m) {
    const rounds = m.snaps.filter(s => s.k > 0 && s.k % 2 === 0).map(s => ({ r: s.k / 2, s: m.snaps.indexOf(s), vp: s.vp, cp: s.cp, d: s.vp[0] - s.vp[1] }));
    let lead = 0, turn = null, prev = 0, swing = null;
    for (const r of rounds) {
      const g = Math.sign(r.d); if (g) { if (lead && g !== lead) turn = r; lead = g; }
      if (Math.abs(r.d - prev) > (swing?.by || 0)) swing = { ...r, by: Math.abs(r.d - prev) };
      prev = r.d;
    }
    const d = [0, 0, 0, 0]; m.snaps.forEach(s => s.dice.forEach((v, i) => d[i] += v));
    return { rounds, turn, swing, dice: [d[1] ? d[0] / d[1] : null, d[3] ? d[2] / d[3] : null] };
  }

  function sample() {
    // Player 1 is Red (right side), as on the table. Paths are drawn from the left and turned 180 degrees below.
    const U = [['Linha A', 32, 10, [[7, 10], [13, 9], [22, 8], [22, 8], [22, 8], [22, 8]], [10, 10, 8, 6, 5, 5]], ['Guarda A', 32, 10, [[13, 22], [13, 22], [13, 22], [13, 22], [13, 22], [13, 22]], [10, 10, 10, 10, 9, 9]],
      ['Elite A', 40, 5, [[8, 34], [16, 30], [22, 27], [24, 24], [28, 23], [30, 22]], [5, 5, 4, 3, 3, 2]], ['Pesados A', 60, 3, [[7, 40], [14, 38], [20, 36], [28, 36], [36, 34], [38, 35]], [3, 3, 3, 3, 2, 2]], ['Tanque A', 92, 1, [[9, 16], [15, 17], [17, 18], [22, 17], [27, 16], [34, 14]], [1, 1, 1, 1, 1, 1], 120, 'z'],
      ['Linha B', 32, 10, [[53, 34], [46, 35], [38, 36], [38, 36], [40, 37], [43, 39]], [10, 10, 9, 8, 3, 1]], ['Guarda B', 32, 10, [[47, 22], [47, 22], [47, 22], [47, 22], [47, 22], [47, 22]], [10, 10, 10, 10, 10, 8]],
      ['Elite B', 40, 5, [[0, 0], [0, 0], [36, 18], [31, 20], [33, 22], [36, 25]], [5, 5, 5, 4, 1, 0], 40, '', 'deep'], ['Pesados B', 60, 3, [[53, 5], [46, 6], [36, 5], [28, 6], [24, 12], [24, 12]], [3, 3, 3, 2, 1, 0]], ['Tanque B', 92, 1, [[51, 29], [47, 29], [40, 26], [37, 27], [37, 28], [38, 29]], [1, 1, 1, 1, 0, 0], 120]];
    const T = [[0, 0], [0, 3], [0, 8], [5, 3], [10, 6], [5, 6], [10, 4], [15, 8], [5, 0], [10, 7], [5, 3]];
    const M = [[], [['Avançar', 'scored', 3], ['Cerco', 'discarded', 0]], [['Avançar', 'scored', 4], ['Dominar flanco', 'scored', 4]], [['Caçada', 'redrawn', 0], ['Segurar centro', 'scored', 3]], [['Segurar centro', 'scored', 6], ['Cerco', 'failed', 0]], [['Dominar flanco', 'scored', 6], ['Reconhecer', 'discarded', 0]], [['Caçada', 'scored', 4], ['Avançar', 'failed', 0]], [['Quebrar linha', 'scored', 5], ['Reconhecer', 'scored', 3]], [['Quebrar linha', 'discarded', 0], ['Cerco', 'failed', 0]], [['Cerco', 'scored', 4], ['Segurar centro', 'scored', 3]], [['Reconhecer', 'scored', 3], ['Dominar flanco', 'failed', 0]]];
    const D = [[0, 0], [102, 30], [15, 4], [132, 40], [28, 8], [140, 40], [35, 10], [164, 40], [20, 6], [108, 30], [10, 3]], E = [[0, 0], [10, 3], [111, 30], [21, 6], [152, 40], [24, 7], [144, 40], [30, 9], [87, 30], [14, 4], [66, 20]];
    const pri = [0, 0], sec = [0, 0], cp = [0, 0];
    const snaps = T.map((t, k) => {
      const w = k ? (k + 1) % 2 : -1; if (k) { pri[w] += t[0]; sec[w] += t[1]; if (k % 2) { cp[0]++; cp[1]++; } if (k % 3 === 0) cp[w]--; }
      const pos = U.flatMap(([, mm, n, path, left, , ang, rv], u) => {
        const A = u < 5, up = Math.ceil(k / 2), dn = Math.floor(k / 2), q = path[A ? up : dn], a = left[A ? dn : up], c = n === 1 ? 1 : n === 3 ? 3 : 5, rows = Math.ceil(n / c), g = mm / MM + .2;
        return Array.from({ length: n }, (_, i) => rv && dn < 2 ? 'D' : i < a ? Math.round((60 - q[0] - (i % c - (c - 1) / 2) * g) * 10) + ',' + Math.round((44 - q[1] - (Math.floor(i / c) - (rows - 1) / 2) * g) * 10) + (n === 1 ? ang ? ',30' : ',160' : '') : '0');
      }).join(' ');
      return { k, t: w + 1, pos, vp: [pri[0] + sec[0], pri[1] + sec[1]], pri: [...pri], sec: [...sec], cp: [...cp], ms: M[k].map(([n, e, v]) => ({ p: w + 1, n, e, v })), dice: [...D[k], ...E[k]] };
    });
    const ter = [[150, 152, 60, 45, 0], [450, 288, 60, 45, 0], [242, 100, 45, 80, 0], [358, 340, 45, 80, 0], [270, 262, 50, 50, 45], [330, 178, 50, 50, 45], [125, 337, 70, 35, 0], [475, 103, 70, 35, 0]];
    // Ruins: a low floor with 5-inch walls on two sides.
    let hm = '', last = '', n = 0; const put = c => { if (c === last) n++; else { hm += last && last + (n > 1 ? n : ''); last = c; n = 1; } };
    for (let y = 0; y < 176; y++) for (let x = 0; x < 240; x++) {
      let c = 'A';
      for (const t of ter) { const f = t[0] < 300 ? 1 : -1, q = local([(x + .5) / 4, (y + .5) / 4], [t[0] / 10, t[1] / 10, 0, 0, t[4]]), u = q[0] * f + t[2] / 20, v = q[1] * f + t[3] / 20; if (u >= 0 && v >= 0 && u <= t[2] / 10 && v <= t[3] / 10) c = u < .4 || v < .4 ? 'F' : 'B'; }
      put(c);
    }
    put('');
    return JSON.stringify({
      v: 1, w: 60, h: 44, names: ['Jogador A', 'Jogador B'], armies: ['', ''], layout: '', snaps, ter, hm, units: U.map((u, i) => ({ n: u[0], p: i < 5 ? 1 : 2, mm: u[1], ml: u[5] || u[1], c: u[2], rv: u[7] || '', oc: u[2] === 1 ? 5 : u[2] === 10 ? 2 : 1 })),
      dep: { n: 'Hammer and Anvil', l: [[420, 0, 420, 440, 1], [180, 0, 180, 440, 2]], c: [] }, obj: [[135, 222], [225, 78], [300, 220], [375, 362], [465, 218]]
    });
  }
  return { read, write, shapes, gap, dots, byEdge, loose, control, sees, dist, targets, need, chance, danger, free, open, stats, sample, idx };
})();
if (typeof module !== 'undefined') module.exports = Core;
