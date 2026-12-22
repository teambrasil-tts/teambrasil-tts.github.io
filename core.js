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
  const rects = v => list(v).slice(0, 200).map(t => [0, 1, 2, 3].map(i => num(list(t)[i], 0, 2000) / 10).concat(num(list(t)[4], 0, 360)));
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
      w, h, hmText: str(d.hm, 2e5), hm: d.hm ? heights(d.hm, w * h * 16) : null, view: { mode: d.hm ? 'real' : 'area', h: 2 },
      fin: ['concede', 'time', 'agreed'].includes(d.fin?.w) ? { w: d.fin.w, p: d.fin.p === 2 ? 2 : 1, r: num(d.fin.r, 1, 5, 1) | 0 } : {},
      dep: { n: str(dep.n), l: list(dep.l).slice(0, 60).map(l => [0, 1, 2, 3].map(i => num(list(l)[i], -100, 2000) / 10).concat(list(l)[4] === 1 ? 1 : 2)), c: list(dep.c).slice(0, 10).map(c => [0, 1, 2].map(i => num(list(c)[i], 0, 2000) / 10)) },
      names: two(d.names, v => str(v, 30) || '?'), armies: two(d.armies, v => str(v, 40)), layout: str(d.layout), units, models, snaps,
      ter: rects(d.ter), fp: rects(d.fp),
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
      ter: m.ter.map(r => [...t(r.slice(0, 4)), r[4]]), fp: m.fp.map(r => [...t(r.slice(0, 4)), r[4]]), obj: m.obj.map(t), snaps: m.snaps.map(s => ({ ...s, res: undefined, pos: pack(s) })),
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
  const sees = (m, p, q) => !(m.view.mode !== 'area' && m.hm && walls(m, p, q)) && !((m.view.mode !== 'real' || !m.hm) && (m.fp?.length ? m.fp : m.ter).some(t => crosses(p, q, t)));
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
    m.snaps.forEach((q, i) => {   // every turn: the lead can change hands twice in one round
      const d = q.vp[0] - q.vp[1], g = q.k ? Math.sign(d) : 0;
      if (g) { if (lead && g !== lead) turn = { r: Math.ceil(q.k / 2), s: i, d }; lead = g; }
    });
    for (const r of rounds) {
      if (Math.abs(r.d - prev) > (swing?.by || 0)) swing = { ...r, by: Math.abs(r.d - prev) };
      prev = r.d;
    }
    const d = [0, 0, 0, 0]; m.snaps.forEach(s => s.dice.forEach((v, i) => d[i] += v));
    return { rounds, turn, swing, dice: [d[1] ? d[0] / d[1] : null, d[3] ? d[2] / d[3] : null] };
  }

  // A real test match, with neutral names.
  const sample = () => `{"armies":["",""],"dep":{"c":[],"l":[[420,0,420,440,1],[180,0,180,440,2]],"n":"Hammer and Anvil"},"fin":{"p":1,"r":3,"w":"concede"},"h":44,"hm":"A2238EA13D2A224E2D14B9A215ED14A225ED14A225D15A225D15A225D11A229D9A202C2A27D8A98C11A94C2A27DA107B5A3CA94C2A27DA115CA94C2A27D2A114CA94C2A27D2A114CA94C2A143CA94C2A143CA94C2A85D4A149C2A84D6A148C2A84D6A148C2A84D6A148C2A49BA29D3A2D6A148C2A49BA29D3A3D4A149C2A49BA29D3A2D6A145D6A48BA29D11A143D10A46BA29D11A145D6A48BA29D4AD6A40CA104D6A48BA29D3A2D5A41CA104D6A48BA29D3A2D6A40CA104D6A48D2A33D6A39BC11A94D6A45D5A33D6A39B12A94D6A44D6A33D6A40B3A100D10A41D6A35D4A146D6A41D8A95BA7BA6BA6BA70D3A41D8A95DA7DA6DA6DA70C2A42D8A93D31A64C2A42D8A95DA7DA6DA6DA70C2A42D8A93D27A68C2A41D9A45BA5BA41D28A67C2A41D9A44B2A5CA5B2A36DA7DA6DA6DA70C2A41D8EA44B2A5CA5B2A36BA7BA6BA6BA70C2A40D9EA44B2A5CA5B2A129C2A40D9EA44B2A5CA5B2A129C2A38D11E2A50CA5B2A129C2A32B5D9E5A187C2A37D2A10E2A187C2A238C2A235BC4A2762E3D8A115B6A108E2D8A116C6BA107ED9A121CBA58B2CD4E10A32ED9A121CBA32BC6A22D11E4A31ED9A121CBA32BCA27D12E2A32ED10A120CBA32BCA27D13EA32ED10A120CBA32BCA27D13EA32ED10A120CBA33CA27D13EA32D11A120CBA62D12EA32D11A120CBA63D11EA32D11A120CBA63D11EA32D11A186D10EA32D11A187D9EA32D10A189D9A32D10A189D3A5DA32DA198D3A5CA32D2A205CA32DA206CA32DA132BA73CA32DA132BA73BA32CA132BA73BA32BA132BA32BA73BA132CA32BA73BA132DA32CA73BA132DA32CA206DA32CA205D2A32CA5D3A198DA32DA5D3A189D10A32D9A189D10A32ED9A187D11A32ED10A186D11A32ED11A63BCA120D11A32ED11A63BCA120D11A32ED12A62BCA120D11A32ED13A27CA33BCA120D10EA32ED13A27CBA32BCA120D10EA32ED13A27CBA32BCA120D10EA32E2D12A27CBA32BCA121D9EA31E4D11A22C6BA32BCA121D9EA32E10D4CB2A58BCA121D9EA107BC6A116D8E2A108B6A115D8E3A2762C4BA235C2A238C2A187E2A10D2A37C2A187E4D10B5A32C2A129B2A5CA50E2D11A38C2A129B2A5CA5B2A44ED9A40C2A129B2A5CA5B2A44ED9A40C2A70BA6BA6BA7BA36B2A5CA5B2A44D9A41C2A70DA6DA6DA7DA36B2A5CA5B2A44D9A41C2A67D28A41BA5BA45D9A41C2A68D27A93D8A42C2A70DA6DA6DA7DA95D8A42C2A64D31A93D8A42C2A70DA6DA6DA7DA95D8A41D3A70BA6BA6BA7BA95D8A41D6A146D4A35D6A41D10A100B3A40D6A33D6A44D6A94B12A39D6A33D5A45D6A94C11BA39D6A33D2A48D6A104CA40D6A2D3A29BA48D6A104CA41D5A2D3A29BA48D6A104CA40D6AD4A29BA48D6A145D11A29BA46D10A143D11A29BA48D6A145D6A2D3A29BA49C2A149D4A3D3A29BA49C2A148D6A2D3A29BA49C2A148D6A84C2A148D6A84C2A148D6A84C2A149D4A85C2A94CA143C2A94CA143C2A94CA114D2A27C2A94CA114D2A27C2A94CA115DA27C2A94CA3B5A107DA27C2A94C11A98D8A27C2A202D9A229D11A225D15A225D15A225D14EA225D14EA215B9D14E2A224D2A13EA2238","layout":"","names":["Jogador Red","Jogador Blue"],"obj":[[132,222],[228,78],[300,220],[372,362],[468,218]],"snaps":[{"cp":[2,2],"dice":[0,0,0,0],"k":0,"ms":[],"pos":"504,242 504,228 504,215 504,203 504,189 446,126 451,314 94,192 95,205 95,218 95,232 94,245 156,131 158,375 T2 T2 T2 D T7 T7 T7 T7 T7 S S S S S","pri":[0,0],"sec":[0,0],"t":0,"vp":[10,10]},{"cp":[2,2],"dice":[88,21,0,0],"k":1,"ms":[{"e":"drawn","n":"Eliminar líder","p":1,"v":0},{"e":"drawn","n":"Flanquear","p":1,"v":0}],"pos":"424,247 425,233 424,220 424,208 425,193 372,166 372,374 94,192 95,205 95,218 95,232 94,245 156,131 158,375 T2 T2 T2 D T7 T7 T7 T7 T7 S S S S S","pri":[0,0],"sec":[0,0],"t":1,"vp":[10,10]},{"cp":[3,3],"dice":[76,19,38,12],"k":2,"ms":[{"e":"drawn","n":"Sinalizar","p":2,"v":0},{"e":"drawn","n":"Defender posição","p":2,"v":0},{"e":"discarded","n":"Sinalizar","p":2,"v":0},{"e":"drawn","n":"Golpe pesado","p":2,"v":0},{"e":"redrawn","n":"Defender posição","p":2,"v":0},{"e":"drawn","n":"Limpar área","p":2,"v":0}],"pos":"424,247 425,233 424,220 424,208 425,193 372,166 0 146,159 178,153 189,137 163,161 137,176 223,186 359,385 412,373 414,354 413,337 D T7 T7 T7 T7 T7 S S S S S","pri":[0,10],"sec":[0,0],"t":2,"vp":[10,20]},{"cp":[5,4],"dice":[146,39,34,8],"k":3,"ms":[{"e":"drawn","n":"Derrubar blindado","p":1,"v":0},{"e":"drawn","n":"Limpar área","p":1,"v":0},{"e":"discarded","n":"Derrubar blindado","p":1,"v":0},{"e":"discarded","n":"Flanquear","p":1,"v":0}],"pos":"424,247 425,233 424,220 424,208 425,193 260,205 0 0 0 0 0 0 223,186 359,385 413,388 406,365 396,333 276,23 T7 T7 T7 T7 T7 S S S S S","pri":[9,10],"sec":[10,0],"t":1,"vp":[29,20]},{"cp":[6,5],"dice":[16,5,54,17],"k":4,"ms":[{"e":"drawn","n":"Sem prisioneiros","p":2,"v":0},{"e":"drawn","n":"Terra de ninguém","p":2,"v":0}],"pos":"424,247 425,233 424,220 424,208 425,193 0 0 0 0 0 0 0 214,246 381,366 0 0 0 276,23 T7 T7 T7 T7 T7 124,35 111,37 135,40 136,52 113,55","pri":[9,17],"sec":[10,9],"t":2,"vp":[29,36]},{"cp":[6,7],"dice":[0,0,0,0],"k":5,"ms":[],"pos":"381,196 380,183 380,170 380,157 382,143 0 0 0 0 0 0 0 214,246 381,366 0 0 0 283,166 T7 T7 T7 T7 T7 124,35 111,37 135,40 136,52 113,55","pri":[9,17],"sec":[10,9],"t":1,"vp":[29,36]},{"cp":[6,7],"dice":[0,0,0,0],"k":6,"ms":[],"pos":"381,196 380,183 380,170 380,157 382,143 0 0 0 0 0 0 0 214,246 381,366 0 0 0 283,166 T7 T7 T7 T7 T7 124,35 111,37 135,40 136,52 113,55","pri":[9,17],"sec":[10,9],"t":2,"vp":[29,36]}],"ter":[[477,350,98,25,270],[524,110,19,79,270],[76,330,19,79,90],[123,90,98,25,90],[154,245,29,63,0],[226,39,33,63,270],[232,102,62,48,270],[268,245,48,44,90],[260,360,42,27,90],[332,195,48,44,270],[340,80,42,27,270],[374,401,33,63,90],[368,338,62,48,90],[446,195,29,63,180]],"units":[{"c":5,"ml":28.5,"mm":28.5,"mv":6,"n":"Batedores","oc":1,"p":1,"rv":"","z":false},{"c":1,"ml":90,"mm":90,"mv":10,"n":"Caminhante","oc":4,"p":1,"rv":"","z":false},{"c":1,"ml":100,"mm":100,"mv":12,"n":"Transporte A","oc":2,"p":1,"rv":"","z":false},{"c":5,"ml":28.5,"mm":28.5,"mv":6,"n":"Batedores","oc":1,"p":2,"rv":"","z":false},{"c":1,"ml":100,"mm":100,"mv":12,"n":"Transporte B","oc":2,"p":2,"rv":"","z":false},{"c":1,"ml":90,"mm":90,"mv":8,"n":"Couraçado","oc":4,"p":2,"rv":"","z":false},{"c":3,"ml":40,"mm":40,"mv":5,"n":"Pesados","oc":1,"p":1,"rv":"transport","z":false},{"c":1,"ml":90,"mm":90,"mv":16,"n":"Aeronave","oc":3,"p":1,"rv":"deep","z":false},{"c":5,"ml":32,"mm":32,"mv":6,"n":"Atiradores","oc":1,"p":2,"rv":"transport","z":false},{"c":5,"ml":28.5,"mm":28.5,"mv":8,"n":"Infiltradores","oc":1,"p":2,"rv":"strat","z":false}],"v":1,"w":60,"fp":[[300,220,115,100,0],[225,77,71,115,0],[134,222,71,115,0],[340,80,40,60,0],[380,120,60,20,0],[470,70,40,60,0],[122,90,25,100,0],[520,110,60,20,0],[375,363,71,115,0],[466,218,71,115,0],[260,360,40,60,0],[220,320,60,20,0],[130,370,40,60,0],[478,350,25,100,0],[80,330,60,20,0]]}`;
  return { read, write, shapes, gap, dots, byEdge, loose, control, sees, dist, targets, need, chance, danger, free, open, stats, sample, idx };
})();
if (typeof module !== 'undefined') module.exports = Core;
