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
  const rects = v => list(v).slice(0, 200).map(t => [0, 1, 2, 3].map(i => num(list(t)[i], 0, 2000) / 10).concat(num(list(t)[4], 0, 360), num(list(t)[5], 0, 12) | 0));
  const drawings = v => list(v).slice(0, 300).map(drawing).filter(Boolean);
  // One token per model: "x,y" or "x,y,angle" on the board, "0" gone, or waiting:
  // "=" same as in the photo before, "D" Deep Strike, "S" Strategic Reserves, "T3" in transport 3, "T" in a transport, "R" unknown.
  const photo = (s, n, before = []) => {
    const a = str(s, 1e6).trim().split(/\s+/).map((v, i) => v === '=' ? before[i] : v), N = '(-?\\d+(?:\\.\\d)?)', re = new RegExp(`^${N},${N}(?:,(-?\\d+))?$`), t = Array.from({ length: n }, (_, i) => re.exec(a[i] || ''));
    before.length = 0; before.push(...a);
    return { pos: t.map(m => m && [num(m[1], 0, 2000) / 10, num(m[2], 0, 2000) / 10, num(m[3] || 0, -360, 360)]), res: t.map((_, i) => /^([DSR]|T[1-8]?)$/.test(a[i] || '') ? a[i] : '') };
  };
  // Wounds: "2/12" per model, "=" as in the photo before, anything else unknown.
  const hits = (s, n, before) => {
    const a = str(s, 1e5).trim().split(/\s+/).map((v, i) => v === '=' ? before[i] : v); before.length = 0; before.push(...a);
    return Array.from({ length: n }, (_, i) => { const m = /^(\d{1,3})\/(\d{1,3})$/.exec(a[i] || ''); return m && +m[2] ? [Math.min(+m[1], +m[2]), +m[2]] : null; });
  };
  const pack = v => v.pos.map((p, i) => p ? Math.round(p[0] * 100) / 10 + ',' + Math.round(p[1] * 100) / 10 + (Math.round(p[2] || 0) ? ',' + Math.round(p[2]) : '') : v.res[i] || '0').join(' ');
  // Terrain from above: -1 ruin's ground area, 0 nothing, 1-10 height in inches. "." repeats the cell one row up.
  function heights(text, w, h) {
    const size = w * h, out = new Int8Array(size); let at = 0;
    for (const [, c, n] of str(text, 4e5).matchAll(/([A-Ka.])(\d*)/g)) {
      const e = Math.min(size, at + (+n || 1));
      if (c === '.') for (; at < e; at++) out[at] = at < w ? 0 : out[at - w];
      else { out.fill(c === 'a' ? -1 : c.charCodeAt() - 65, at, e); at = e; }
    }
    return at === size ? out : null;
  }
  // Which ruin each terrain cell belongs to (number of its rectangle in m.fp, from 1).
  function label(m) {
    if (!m.hm || !m.fp.length) return null;
    const W = m.w * m.res, H = m.h * m.res, out = new Uint8Array(W * H);
    m.fp.forEach((r, k) => {
      const a = r[4] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), ex = (Math.abs(r[2] * c) + Math.abs(r[3] * s)) / 2, ey = (Math.abs(r[2] * s) + Math.abs(r[3] * c)) / 2;
      for (let y = Math.max(0, Math.floor((r[1] - ey) * m.res)); y < Math.min(H, (r[1] + ey) * m.res + 1); y++) for (let x = Math.max(0, Math.floor((r[0] - ex) * m.res)); x < Math.min(W, (r[0] + ex) * m.res + 1); x++) {
        const i = y * W + x; if (out[i] || !m.hm[i]) continue;
        const q = local([(x + .5) / m.res, (y + .5) / m.res], r); if (Math.abs(q[0]) <= r[2] / 2 + .07 && Math.abs(q[1]) <= r[3] / 2 + .07) out[i] = k + 1;
      }
    });
    return out;
  }
  // Outlines of the cells where on(i) holds, as an SVG path in inches. Stair steps become straight lines.
  function outline(m, on) {
    const W = m.w * m.res, H = m.h * m.res, next = new Map(), key = (x, y) => y * (W + 1) + x, at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && on(y * W + x);
    const add = (a, b) => { const l = next.get(a); l ? l.push(b) : next.set(a, [b]); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) {
      if (!at(x, y - 1)) add(key(x, y), key(x + 1, y)); if (!at(x + 1, y)) add(key(x + 1, y), key(x + 1, y + 1));
      if (!at(x, y + 1)) add(key(x + 1, y + 1), key(x, y + 1)); if (!at(x - 1, y)) add(key(x, y + 1), key(x, y));
    }
    const slim = (p, a, b, keep) => { // Douglas-Peucker, just under one cell
      let far = 0, k = -1; const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], L = Math.hypot(dx, dy) || 1;
      for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - p[a][0]) * dy - (p[i][1] - p[a][1]) * dx) / L; if (d > far) { far = d; k = i; } }
      if (far > .95) { slim(p, a, k, keep); keep.add(k); slim(p, k, b, keep); }
    };
    let out = '';
    for (const start of next.keys()) while (next.get(start)?.length) {
      const p = []; let k = start;
      do { p.push([k % (W + 1), Math.floor(k / (W + 1))]); const l = next.get(k); k = l.pop(); } while (k !== start && next.get(k)?.length);
      let far = 0; p.forEach((q, i) => { if (Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) > Math.hypot(p[far][0] - p[0][0], p[far][1] - p[0][1])) far = i; });
      p.push(p[0]); const keep = new Set([0, far]); slim(p, 0, far, keep); slim(p, far, p.length - 1, keep);
      out += 'M' + [...keep].sort((a, b) => a - b).map(i => +(p[i][0] / m.res).toFixed(3) + ' ' + +(p[i][1] / m.res).toFixed(3)).join('L') + 'z';
    }
    return out;
  }
  // Meshes of FRAME models seen from above, by the start of their file's address: "x y x y ...|..." in hundredths of an
  // inch, x to the right and y to the back of the model. Written by tools/outlines.py in the table's repository.
  const OUTLINES = {xB3A4AFCB90:"5 -241 -3 -238 2 -219 -8 -214 -9 -204 -24 -197 -42 -220 -54 -214 -54 -190 -73 -181 -86 -181 -101 -208 -110 -206 -105 -184 -116 -171 -111 -129 -124 -127 -128 -118 -119 -92 -132 -11 -123 83 -131 89 -128 106 -147 115 -132 155 -113 159 -105 173 -93 163 -79 165 -36 197 -9 200 1 214 35 204 39 192 61 181 89 155 105 179 142 169 142 141 161 135 162 85 173 88 195 66 202 73 209 70 206 53 221 35 210 0 190 2 179 -16 176 8 167 9 155 -9 153 14 142 18 132 9 126 -70 100 -139 67 -183 35 -196 26 -214 12 -221",xF337D91A5C:"40 -385 27 -385 20 -378 16 -305 -63 -308 -77 -303 -94 -318 -97 -350 -164 -349 -166 -317 -176 -308 -177 -247 -194 -244 -202 -250 -211 -237 -211 -209 -205 -197 -212 -183 -207 -146 -212 -128 -207 -96 -211 -49 -206 -33 -213 -20 -213 1 -204 16 -202 136 -188 141 -184 150 -192 168 -210 172 -217 182 -217 229 -212 241 -186 248 -187 295 -171 302 -168 313 -158 313 -150 329 -106 329 -100 313 -87 311 -82 293 -71 317 -54 320 -45 286 -18 286 -15 353 -5 350 -1 284 9 292 11 354 19 353 23 284 48 285 50 308 59 320 76 317 86 284 92 312 102 313 110 329 154 328 161 314 171 312 173 301 189 296 188 248 196 242 219 241 220 166 198 165 187 154 187 144 206 133 207 18 217 2 212 -4 217 -21 209 -33 216 -50 211 -84 216 -124 211 -139 217 -180 210 -195 214 -236 205 -249 197 -243 182 -246 181 -307 169 -316 170 -349 104 -352 99 -348 99 -318 80 -302 58 -305 51 -332 52 -377",x5E68F64750:"84 -271 70 -262 52 -226 43 -219 30 -220 14 -196 -46 -193 -51 -220 -60 -209 -67 -223 -74 -212 -79 -218 -83 -199 -81 -185 -75 -192 -71 -189 -72 -156 -80 -146 -88 -71 -96 -68 -110 -82 -128 -87 -148 -79 -159 -61 -181 -47 -180 -7 -161 -7 -155 -15 -148 8 -139 17 -108 18 -122 54 -118 109 -138 112 -149 106 -167 113 -181 131 -214 136 -207 176 -180 186 -173 173 -165 196 -156 203 -131 203 -115 170 -62 171 -53 178 -31 178 -18 167 -8 167 -1 177 13 178 35 170 87 169 100 200 119 201 137 192 146 169 155 183 183 171 188 130 152 126 138 109 121 103 107 109 97 102 103 87 97 76 101 51 88 15 119 12 128 3 129 -18 134 -22 139 -16 161 -15 159 -60 133 -69 119 -86 100 -92 82 -85 72 -71 66 -76 61 -120 72 -128 83 -156 60 -198 85 -258",x0C18B70A62:"-4 -197 -76 -182 -111 -163 -148 -130 -182 -76 -193 -40 -197 6 -183 73 -165 108 -140 139 -76 182 -40 193 6 197 73 183 108 165 139 140 165 108 183 73 193 40 197 -5 189 -56 175 -91 130 -148 73 -183",x2AF26BBBF0:"-2 -207 -50 -193 -99 -144 -127 -81 -138 3 -128 77 -97 147 -52 192 -27 203 3 207 55 190 99 144 128 77 138 -2 127 -81 95 -150 55 -190 27 -203",xA6F63507E9:"-2 -295 -34 -290 -72 -272 -104 -245 -132 -209 -157 -160 -177 -94 -186 -28 -186 28 -167 132 -147 182 -120 226 -92 257 -53 283 3 295 34 290 72 272 106 243 136 202 164 141 179 85 186 -29 166 -135 130 -212 104 -245 69 -274 34 -290",xE944200B69:"-9 -128 -64 -111 -100 -80 -123 -36 -128 9 -119 48 -85 96 -37 123 10 128 59 114 91 91 123 37 128 -11 111 -64 80 -100 36 -123",x519FDFB8CB:"71 -315 61 -283 63 -256 53 -253 46 -258 48 -279 36 -309 27 -282 32 -260 20 -252 8 -259 12 -281 2 -316 -7 -290 -8 -255 -21 -252 -28 -258 -25 -285 -34 -311 -45 -281 -42 -257 -58 -253 -68 -315 -79 -281 -74 -275 -78 -241 -116 -242 -131 -229 -131 -132 -147 -109 -148 -95 -130 -63 -131 -43 -138 -39 -133 2 -138 18 -131 24 -130 41 -148 78 -144 93 -130 107 -130 189 -115 203 -79 199 -52 207 -45 201 -13 204 -6 199 64 207 86 197 96 203 123 202 141 178 137 108 152 88 150 59 137 51 137 22 143 17 138 -29 143 -40 136 -46 139 -76 148 -83 154 -101 150 -116 137 -125 139 -216 136 -229 122 -242 93 -243 84 -234 80 -237 82 -285",x3AE9CD2AF4:"-4 -213 -32 -180 -43 -117 -79 -95 -108 -61 -122 -23 -123 19 -171 21 -122 31 -92 95 -17 124 -13 135 2 146 20 124 38 118 55 133 129 143 92 104 98 76 121 26 124 -6 118 -39 102 -71 81 -94 37 -119 33 -159",xCD1DC66713:"1 -243 -8 -239 -7 -197 -31 -193 -42 -204 -40 -227 -49 -229 -51 -204 -66 -194 -70 -172 -91 -157 -125 -69 -133 -25 -128 27 -142 49 -152 46 -154 28 -163 47 -183 49 -184 86 -166 100 -163 114 -149 111 -121 124 -112 162 -91 165 -85 187 -44 185 5 198 55 193 64 176 82 169 103 133 130 118 136 126 145 126 147 111 164 100 165 63 147 59 143 40 137 59 127 59 133 24 128 -50 103 -124 103 -149 96 -159 86 -153 81 -157 77 -186 67 -198 69 -226 59 -225 58 -198 44 -197 39 -189 11 -198 14 -236",xD7840ABD41:"70 -332 -47 -330 -65 -317 -94 -318 -102 -307 -143 -298 -158 -285 -164 -262 -162 -167 -179 -169 -200 -183 -206 -176 -161 -144 -162 -71 -150 -65 -147 -56 -160 -45 -162 -27 -146 -13 -144 40 -125 159 -137 166 -121 236 -104 261 -45 271 -45 297 -35 314 -27 307 -26 271 -17 267 67 266 72 306 78 313 85 311 90 268 131 264 149 258 166 233 179 161 168 158 166 148 178 58 180 -23 195 -34 195 -48 178 -64 192 -76 190 -148 234 -182 227 -189 194 -168 189 -171 189 -269 179 -293 152 -308 125 -310 119 -321 90 -319",x8B8ECC17A1:"123 -232 90 -228 79 -201 -80 -201 -95 -230 -123 -230 -139 -214 -139 -109 -154 -95 -155 -74 -138 -50 -139 -26 -146 -22 -140 -10 -145 -2 -140 26 -146 37 -139 43 -138 74 -154 88 -155 110 -139 129 -138 214 -122 231 -95 231 -85 225 -71 226 -59 235 -52 227 4 231 11 226 25 231 33 226 65 234 68 227 85 224 95 231 123 230 137 215 138 129 154 110 153 86 137 74 138 42 145 32 139 25 145 11 138 -9 145 -22 138 -26 138 -56 154 -72 154 -92 138 -109 139 -212",x46FD388F7E:"-4 -196 -76 -181 -140 -138 -181 -76 -193 -36 -196 5 -181 76 -139 139 -76 181 -35 193 5 196 76 181 139 139 182 73 196 -4 181 -76 139 -139 76 -181 35 -193",xA991C1AC73:"-11 -197 -85 -178 -122 -155 -150 -128 -186 -65 -197 11 -177 87 -155 122 -128 150 -65 186 11 197 85 178 122 155 150 128 185 68 195 30 197 -11 177 -87 155 -122 128 -150 68 -185 30 -195",x75956A09FA:"-8 -176 -66 -164 -126 -124 -163 -68 -173 -35 -176 10 -163 69 -124 126 -66 164 -36 173 9 176 65 164 126 124 163 68 173 35 176 -8 163 -68 125 -125 65 -164 29 -174",x9B0BEBCB52:"33 -276 -3 -269 -16 -260 -10 -229 -27 -214 -50 -214 -76 -231 -71 -206 -94 -195 -116 -200 -119 -223 -126 -229 -166 -224 -176 -213 -167 -181 -168 -157 -192 -151 -165 -48 -172 -5 -169 34 -144 95 -123 120 -127 126 -201 150 -192 194 -93 218 -85 226 -79 223 -67 245 -59 244 -42 256 -10 244 -8 232 13 218 14 205 24 198 81 183 95 184 102 194 127 194 139 205 171 195 185 175 180 153 262 66 249 22 167 41 172 -3 159 -66 143 -96 107 -136 81 -228 59 -221 46 -236",x8D3547FE7D:"-5 -44 -34 -28 -44 5 -26 36 4 44 31 32 41 17 44 -5 26 -36",x4FE58221BC:"400 -821 383 -823 331 -779 302 -787 290 -782 249 -748 223 -741 213 -722 177 -693 145 -729 150 -743 138 -757 112 -748 105 -752 92 -734 51 -710 52 -701 33 -677 14 -666 6 -670 -8 -649 -29 -634 -37 -637 -49 -626 -48 -617 -78 -590 -95 -589 -129 -553 -138 -555 -149 -547 -150 -535 -162 -522 -191 -507 -201 -510 -229 -478 -253 -469 -253 -457 -271 -440 -312 -424 -314 -410 -356 -388 -353 -379 -367 -355 -494 -266 -595 -177 -604 -175 -624 -195 -650 -175 -675 -167 -755 -109 -781 -76 -776 -60 -805 -39 -818 -40 -833 -8 -845 2 -841 12 -816 8 -813 19 -821 30 -814 48 -832 53 -866 84 -884 91 -883 108 -866 126 -890 153 -877 173 -878 190 -895 218 -888 231 -825 303 -806 300 -789 289 -771 306 -713 268 -702 285 -748 323 -757 345 -749 367 -733 380 -700 380 -655 347 -617 393 -619 399 -762 482 -752 501 -746 501 -599 417 -581 448 -732 541 -717 558 -564 467 -511 533 -557 570 -561 607 -543 627 -509 627 -484 613 -464 592 -448 616 -499 663 -489 691 -506 720 -440 805 -412 796 -393 802 -378 818 -344 800 -337 814 -317 824 -310 811 -282 790 -257 785 -245 791 -203 755 -190 754 -171 738 -140 750 -124 767 -91 748 21 651 7 631 13 623 10 614 90 564 210 472 243 439 288 430 292 416 312 400 332 398 333 384 370 358 389 357 394 341 416 324 427 326 438 318 437 309 449 296 473 281 490 280 506 258 543 240 551 219 583 198 594 200 604 192 603 184 624 167 634 168 647 159 645 150 659 135 684 122 698 123 712 102 750 82 750 71 766 52 759 40 743 40 713 5 714 -1 746 -26 767 -32 782 -58 825 -87 836 -101 832 -128 893 -173 891 -187 872 -203 802 -304 784 -308 730 -268 669 -288 664 -308 638 -328 659 -355 690 -372 691 -382 702 -383 778 -442 776 -454 783 -464 753 -502 728 -503 592 -393 584 -403 584 -419 568 -426 551 -446 548 -465 528 -473 501 -500 504 -515 478 -535 461 -569 453 -567 438 -580 443 -611 440 -643 484 -679 493 -691 493 -705 477 -717 470 -734 412 -797",x9F6E4CA656:"-115 -249 -121 -193 -128 -189 -142 -195 -148 -186 -145 -36 -150 -27 -144 2 -131 -1 -117 8 -120 37 -115 53 -153 85 -238 86 -239 130 -140 190 -136 214 -128 215 -122 227 -82 228 -74 214 -53 209 -49 197 -34 193 26 195 34 209 56 216 65 229 106 228 111 217 119 216 120 195 132 182 217 136 221 117 220 87 133 86 98 58 97 41 103 37 98 6 113 -1 126 1 132 -10 127 -37 132 -47 130 -193 112 -189 106 -194 102 -245 84 -254 47 -248 44 -215 25 -206 20 -212 2 -209 -10 -238 -18 -236 -17 -213 -34 -213 -41 -207 -58 -216 -62 -249 -79 -254",x99A28E49B2:"-115 -310 -118 -289 -138 -283 -138 -258 -145 -245 -137 -220 -160 -220 -167 -210 -164 -172 -170 -168 -173 -81 -191 -21 -184 56 -189 188 -197 218 -184 227 -183 249 -170 268 -128 269 -124 255 -111 250 -112 236 -101 230 84 232 96 238 96 251 109 257 111 272 155 272 157 260 169 253 170 232 182 219 175 210 176 77 188 38 191 -20 185 -52 162 -102 162 -206 157 -218 144 -214 132 -219 140 -243 131 -260 132 -282 114 -287 113 -305 103 -313 -66 -317",x4E398D2A81:"228 95 213 121 235 146 231 185 242 200 252 187 250 146 272 129 272 118 258 97|-252 95 -267 121 -245 146 -249 183 -238 200 -228 187 -230 146 -208 129 -208 118 -221 97",x3064F154E9:"174 -303 147 -310 105 -310 91 -299 82 -269 62 -282 26 -281 19 -294 12 -295 -17 -294 -24 -282 -55 -280 -79 -269 -87 -298 -100 -307 -152 -306 -171 -298 -178 -134 -185 -128 -185 -113 -178 -106 -179 -29 -185 -15 -221 -9 -248 14 -257 11 -264 37 -261 99 -228 100 -217 109 -179 116 -181 181 -173 220 -172 316 -148 321 -91 318 -84 314 -84 281 -78 274 -71 283 -54 287 -6 281 57 281 63 286 87 275 99 315 155 320 180 314 185 113 231 100 269 97 272 35 267 11 257 12 227 -12 188 -20 184 -51 190 -56 191 -72 184 -86 190 -97 184 -101 189 -119 183 -132 187 -215 179 -229",xC5FEDC76C2:"97 -317 -113 -315 -126 -306 -128 -287 -147 -282 -152 -243 -144 -219 -149 -214 -169 -218 -174 -208 -170 -170 -177 -166 -180 -132 -176 -73 -191 -17 -183 58 -190 64 -190 209 -198 224 -183 233 -181 258 -172 261 -169 274 -126 275 -121 261 -108 255 -109 241 -99 235 88 234 101 240 100 254 114 260 117 272 156 272 162 259 174 254 176 229 186 222 179 210 177 75 190 20 191 -21 183 -57 160 -103 156 -220 138 -219 127 -225 135 -247 126 -262 127 -285 108 -292 105 -312",xE7F833123B:"145 -301 129 -304 104 -287 95 -236 56 -264 -6 -282 -55 -271 -107 -229 -116 -277 -133 -293 -162 -291 -181 -266 -188 -208 -183 -160 -189 -143 -182 -112 -189 -86 -181 -45 -182 4 -196 13 -196 33 -190 48 -193 83 -187 92 -193 102 -193 124 -181 137 -192 148 -192 167 -175 181 -181 191 -174 203 -180 213 -172 293 -144 325 -121 325 -105 310 -98 311 -87 339 -66 365 -60 392 -27 389 22 395 44 386 80 386 88 347 102 334 109 316 122 306 142 318 158 315 183 285 188 199 181 194 187 182 181 170 197 165 196 132 183 129 195 122 197 95 182 81 193 78 197 67 195 44 188 38 195 29 193 -4 184 -2 179 -10 178 -69 185 -89 176 -117 183 -151 174 -180 182 -207 172 -230 168 -279",xE6CD971455:"-107 -308 -116 -302 -117 -281 -135 -274 -134 -252 -141 -240 -133 -216 -141 -210 -159 -213 -165 -203 -160 -170 -165 -105 -193 -36 -193 36 -178 81 -178 215 -183 226 -173 233 -172 255 -161 260 -157 273 -116 273 -113 260 -101 255 -101 243 -92 236 92 234 106 241 107 253 118 258 122 271 165 271 169 258 180 253 179 232 190 221 184 211 182 71 192 40 196 -4 183 -70 166 -103 166 -161 160 -170 165 -207 158 -216 139 -212 133 -217 140 -239 132 -255 133 -276 115 -284 114 -302 104 -310"};
  const inside = (q, a) => { let on = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > q[1]) !== (a[j][1] > q[1]) && q[0] < (a[j][0] - a[i][0]) * (q[1] - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) on = !on; return on; };
  const bounds = P => P.reduce((o, a) => a.reduce((o, q) => [Math.min(o[0], q[0]), Math.min(o[1], q[1]), Math.max(o[2], q[0]), Math.max(o[3], q[1])], o), [1e9, 1e9, -1e9, -1e9]);
  const turned = (P, x, y, deg, k = 1) => { const a = deg * Math.PI / 180, c = Math.cos(a) * k, s = Math.sin(a) * k; return P.map(o => o.map(q => [x + q[0] * c - q[1] * s, y + q[0] * s + q[1] * c])); };
  // What a FRAME unit's models look like from above, as polygons around their position: { q, real }. real = from the
  // meshes; else the box the table measured, or the base's length and width for codes without one.
  function frame(u) {
    const k = (u.pt[0]?.[4] || 100) / 100; let P = [], missing = !u.pt.length;
    for (const [n, [id, x, z, a, s]] of u.pt.entries()) { const o = OUTLINES['x' + id]; if (!o) { missing = true; continue; } P.push(...turned(o.split('|').map(c => { const v = c.split(' '), r = []; for (let i = 0; i < v.length; i += 2) r.push([v[i] / 100, v[i + 1] / 100]); return r; }), x / 100 * k, -z / 100 * k, a, n ? k * s / 100 : k)); }
    // Something unknown is attached and all that is known fits the base: the hull itself is what is missing.
    if (P.length) { const b = bounds(P); if (missing && Math.max(b[2] - b[0], b[3] - b[1]) < Math.max(u.ml, u.mm) / MM * 1.12) P = []; }
    if (P.length) return { real: true, q: P.filter((a, i) => !P.some((b, j) => i !== j && a.every(q => inside(q, b)))) };
    const b = u.hl ? [u.hl[0], -u.hl[3], u.hl[2], -u.hl[1]].map(v => v / 100) : [-u.ml, -u.mm, u.ml, u.mm].map(v => v / MM / 2);
    return { real: false, q: [[[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]] };
  }
  // Base radius r and half length h of the straight part (0 for round bases), from the unit's base in mm.
  // FRAME models: q polygons, e the points they see and are seen from, and r and h from the box around them.
  function shapes(m) {
    const f = m.units.map(u => {
      if (!u.fr) return null; const o = frame(u), b = bounds(o.q), w = b[2] - b[0], l = b[3] - b[1], c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], all = o.q.flat();
      const far = [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const x = Math.cos(k * Math.PI / 4 + .39), y = Math.sin(k * Math.PI / 4 + .39); return all.reduce((a, q) => q[0] * x + q[1] * y > a[0] * x + a[1] * y ? q : a); });
      return { ...o, b, r: Math.min(w, l) / 2, h: Math.abs(w - l) / 2, e: [c, ...new Set(far)].map(q => [c[0] + (q[0] - c[0]) * .98, c[1] + (q[1] - c[1]) * .98]), d: o.q.map(a => 'M' + a.map(q => +q[0].toFixed(2) + ' ' + +q[1].toFixed(2)).join('L') + 'z').join('') };
    });
    m.models.forEach(x => { const u = m.units[x.u], o = f[x.u]; delete x.q; if (o) Object.assign(x, o); else { x.r = u.mm / MM / 2; x.h = (u.ml - u.mm) / MM / 2; } });
  }
  const kept = new WeakMap(), placed = (x, p) => { let o = kept.get(p); if (o?.x !== x || o.q !== x.q) { o = { x, q: x.q, P: turned(x.q, p[0], p[1], p[2] || 0) }; o.P.forEach(a => a.b = bounds([a])); kept.set(p, o); } return o.P; };

  // Whose deployment zone a point is in: [player or 0, closest player]. A colour's lines cut the board in two:
  // its zone is the part without the other colour's lines. Quarters start at the middle circle, so they are carried on to its centre.
  function zoneAt(m, x, y) {
    const cut = [[], []], near = [1e9, 1e9], o = m.dep.c[0]; x += .0013; y += .0017;
    m.dep.l.forEach(l => {
      const p = l[4] - 1, dx = l[2] - l[0], dy = l[3] - l[1], k = Math.max(0, Math.min(1, ((x - l[0]) * dx + (y - l[1]) * dy) / (dx * dx + dy * dy || 1)));
      near[p] = Math.min(near[p], Math.hypot(x - l[0] - k * dx, y - l[1] - k * dy)); cut[p].push(l);
      if (o) for (const i of [0, 2]) if (Math.abs(Math.hypot(l[i] - o[0], l[i + 1] - o[1]) - o[2]) < .5) cut[p].push([l[i], l[i + 1], o[0], o[1]]);
    });
    if (!cut[0].length || !cut[1].length) return [0, 0];
    const close = near[0] <= near[1] ? 1 : 2, turn = (a, b, c, d, e, f) => (c - a) * (f - b) - (d - b) * (e - a) > 0;
    if (o && Math.hypot(x - o[0], y - o[1]) < o[2]) return [0, close];
    for (const p of [0, 1]) {
      const q = cut[1 - p][0], X = (q[0] + q[2]) / 2 + .0031, Y = (q[1] + q[3]) / 2 + .0029;
      const odd = cut[p].filter(l => {
        const n = Math.hypot(l[2] - l[0], l[3] - l[1]) || 1, ex = (l[2] - l[0]) / n * 1e-4, ey = (l[3] - l[1]) / n * 1e-4, e = [l[0] - ex, l[1] - ey, l[2] + ex, l[3] + ey];
        return turn(...e, x, y) !== turn(...e, X, Y) && turn(x, y, X, Y, e[0], e[1]) !== turn(x, y, X, Y, e[2], e[3]);
      }).length % 2;
      if (odd) return [p + 1, p + 1];
    }
    return [0, close];
  }
  // Codes from tables before v1.11.16 gave unmarked units to the closest home objective, which is wrong in the
  // corners of some zones. The zone they deployed in tells the real owner; then each army keeps its own units.
  function owners(m) {
    const first = m.snaps[0]; if (!first || first.k) return;
    const votes = [{}, {}], vote = (p, u) => { if (u.fa) votes[p - 1][u.fa] = (votes[p - 1][u.fa] || 0) + 1; }, own = u => m.models.flatMap((x, i) => x.u === u ? [i] : []);
    m.units.forEach((u, k) => {
      const i = own(k).find(i => first.pos[i]), z = i == null ? 0 : zoneAt(m, first.pos[i][0], first.pos[i][1])[0];
      if (z) u.p = z; if (z || own(k).some(i => first.res[i])) vote(u.p, u);
    });
    const main = votes.map(v => Object.keys(v).sort((a, b) => v[b] - v[a])[0]);
    if (main[0] && main[1] && main[0] !== main[1]) m.units.forEach(u => { const p = main.indexOf(u.fa); if (p >= 0) u.p = p + 1; });
    m.models.forEach(x => x.p = m.units[x.u].p);
  }
  // What happened to each unit in the turn that ends at photo s: models destroyed, taken off to reserves, arrived, or
  // back on the table. A model that is in neither place was destroyed, unless a later photo shows it again (away).
  function events(m, s) {
    const a = m.snaps[s - 1], b = m.snaps[s]; if (!a || !b) return [];
    const here = (q, i) => !!q.pos[i] || !!q.res[i];
    return m.units.map((x, u) => {
      const e = { u, p: x.p, lost: [], away: [], toRes: [], came: [], back: [], left: 0, wiped: false };
      m.models.forEach((y, i) => {
        if (y.u !== u) return; const was = here(a, i), is = here(b, i); if (is) e.left++;
        if (was && !is) (m.snaps.slice(s + 1).some(q => here(q, i)) ? e.away : e.lost).push(i);
        else if (a.pos[i] && b.res[i]) e.toRes.push(i);
        else if (b.pos[i] && a.res[i]) e.came.push(i);
        else if (!was && is) e.back.push(i);
      });
      e.wiped = !!e.lost.length && !e.left && !e.away.length; return e;
    }).filter(e => e.lost.length || e.away.length || e.toRes.length || e.came.length || e.back.length);
  }
  // Photo in which unit u was destroyed, 0 when it was not (yet, at photo s).
  function deadAt(m, u, s) { for (let n = s; n > 0; n--) { const e = events(m, n).find(e => e.u === u); if (e) return e.wiped ? n : 0; } return 0; }
  // How much of the starting army is left at each photo, in %: wounds, or models when the wounds are not known.
  function strength(m) {
    const base = m.models.flatMap((x, i) => m.snaps[0].pos[i] || m.snaps[0].res[i] ? [i] : []), size = i => m.snaps.map(q => q.hp[i]).find(Boolean)?.[1], hp = base.every(size);
    return { hp, left: m.snaps.map(q => [1, 2].map(p => { const own = base.filter(i => m.models[i].p === p), all = own.reduce((n, i) => n + (hp ? size(i) : 1), 0); return all ? Math.round(100 * own.reduce((n, i) => n + (q.pos[i] || q.res[i] ? hp ? q.hp[i]?.[0] ?? size(i) : 1 : 0), 0) / all) : 0; })) };
  }

  function read(text) {
    const d = JSON.parse(text);
    if (!d || d.v !== 1 || !list(d.units).length || !list(d.snaps).length) throw Error('format');
    const units = d.units.slice(0, 200).map(u => ({ n: str(u.n), p: u.p === 2 ? 2 : 1, mm: num(u.mm, 10, 400, 32), ml: Math.max(num(u.mm, 10, 400, 32), num(u.ml, 0, 400, 0)), c: num(u.c, 1, 200, 1) | 0, rv: ['deep', 'strat', 'transport'].includes(u.rv) ? u.rv : '', oc: num(u.oc, 0, 99, 1), mv: num(u.mv, 0, 99, 0), hd: u.hd == null ? num(u.mm, 10, 400, 32) <= 50 && num(u.ml, 0, 400, 0) <= num(u.mm, 10, 400, 32) : !!u.hd, ty: ['i', 'm', 'v', 'b'].includes(u.ty) ? u.ty : num(u.ml, 0, 400, 0) > num(u.mm, 10, 400, 32) * 1.2 ? (num(u.mm, 10, 400, 32) < 55 ? 'm' : 'v') : num(u.mm, 10, 400, 32) >= 60 ? 'v' : 'i', ch: u.ch ? 1 : 0, g: num(u.g, 0, 200, 0) | 0, dr: num(u.dr, 9, 30, 15), lo: num(u.lo, 0, 30, 0), fa: str(u.fa, 200), ...(u.fr ? { fr: 1 } : {}), hl: list(u.hl).length === 4 && u.hl.every(Number.isFinite) && u.hl[2] - u.hl[0] > 20 && u.hl[3] - u.hl[1] > 20 ? u.hl.map(v => num(v, -2400, 2400) | 0) : undefined,
      pt: list(u.pt).slice(0, 12).filter(t => /^[0-9A-F]{10}$/.test(list(t)[0])).map(t => [t[0], num(t[1], -2400, 2400) | 0, num(t[2], -2400, 2400) | 0, num(t[3], -360, 360), num(t[4], 10, 1000, 100)]) }));
    const models = [];
    units.forEach((u, i) => { for (let k = 0; k < u.c; k++) models.push({ u: i, p: u.p }); });
    const w = num(d.w, 10, 200, 60), h = num(d.h, 10, 200, 44), dep = d.dep || {};
    const worn = [];
    const before = [];   // photos come in order, each may refer to the one before
    const snaps = d.snaps.slice(0, 40).map(s => ({
      k: num(s.k, 0, 40) | 0, t: num(s.t, 0, 2) | 0, ...photo(s.pos, models.length, before), hp: hits(s.hp, models.length, worn),
      vp: two(s.vp, v => num(v, 0, 999)), pri: two(s.pri, v => num(v, 0, 999)), sec: two(s.sec, v => num(v, 0, 999)), cp: two(s.cp, v => num(v, 0, 99)),
      sh: list(s.sh).slice(0, 200).map(v => num(v, -200, 199) | 0),
      dice: [0, 1, 2, 3].map(i => num(list(s.dice)[i], 0, 1e6)),
      ms: list(s.ms).slice(0, 60).map(m => ({ p: m.p === 2 ? 2 : 1, n: str(m.n), e: ['fixed', 'drawn', 'scored', 'discarded', 'redrawn', 'failed'].includes(m.e) ? m.e : 'drawn', v: num(m.v, 0, 99) }))
    })).sort((a, b) => a.k - b.k);
    const notes = {};
    for (const [k, v] of Object.entries(d.notes || {})) if (snaps[k]) notes[+k] = drawings(v);
    const m = {
      w, h, hmText: str(d.hx ? '' : d.hm, 2e5), hxText: str(d.hx, 4e5), res: d.hx ? 8 : 4, hm: d.hx ? heights(d.hx, w * 8, h * 8) : d.hm ? heights(d.hm, w * 4, h * 4) : null, view: { mode: d.hx || d.hm ? 'both' : 'area', h: 2 },
      fin: ['concede', 'time', 'agreed'].includes(d.fin?.w) ? { w: d.fin.w, p: d.fin.p === 2 ? 2 : 1, r: num(d.fin.r, 1, 5, 1) | 0 } : {},
      dep: { n: str(dep.n), l: list(dep.l).slice(0, 60).map(l => [0, 1, 2, 3].map(i => num(list(l)[i], -100, 2000) / 10).concat(list(l)[4] === 1 ? 1 : 2)), c: list(dep.c).slice(0, 10).map(c => [0, 1, 2].map(i => num(list(c)[i], 0, 2000) / 10)) },
      names: two(d.names, v => str(v, 30) || '?'), armies: two(d.armies, v => str(v, 40)), dets: two(d.dets, v => str(v, 100)), mis: two(d.mis, v => str(v, 40)), pm: two(d.pm, v => str(v, 60)), ev: str(d.ev, 80), layout: str(d.layout), units, models, snaps,
      ter: rects(d.ter), fp: rects(d.fp),
      obj: list(d.obj).slice(0, 12).map(o => [num(list(o)[0], 0, 2000) / 10, num(list(o)[1], 0, 2000) / 10]),
      notes, vars: list(d.vars).slice(0, 40).filter(v => snaps[v.s]).map((v, i) => ({ id: i + 1, name: str(v.name, 40), s: v.s | 0, ...photo(v.pos, models.length), sh: list(v.sh).slice(0, 200).map(k => num(k, -200, 199) | 0), draw: drawings(v.draw) }))
    };
    if (!d.own) owners(m);
    shapes(m);
    if (!d.units.some(u => u.g != null)) suggest(m);   // a code straight from the table: nobody chose yet
    m.lab = label(m);
    m.zones = m.obj.map((o, i) => m.lab && m.fp.some(r => r[5] === i + 1) ? new Set(m.fp.flatMap((r, k) => r[5] === i + 1 ? [k + 1] : [])) : null);
    return m;
  }
  function write(m) {
    const t = a => a.map(x => Math.round(x * 10));
    return JSON.stringify({
      v: 1, own: 1, w: m.w, h: m.h, names: m.names, armies: m.armies, dets: m.dets, mis: m.mis, pm: m.pm, ev: m.ev, layout: m.layout, units: m.units, hm: m.hmText, hx: m.hxText, fin: m.fin, dep: { n: m.dep.n, l: m.dep.l.map(l => [...t(l.slice(0, 4)), l[4]]), c: m.dep.c.map(t) },
      ter: m.ter.map(r => [...t(r.slice(0, 4)), r[4]]), fp: m.fp.map(r => [...t(r.slice(0, 4)), r[4], r[5]]), obj: m.obj.map(t), snaps: m.snaps.map(s => ({ ...s, res: undefined, pos: pack(s), hp: s.hp.map(h => h ? h.join('/') : '.').join(' ') })),
      notes: m.notes, vars: m.vars.map(v => ({ name: v.name, s: v.s, pos: pack(v), sh: v.sh, draw: v.draw }))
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
    const R = m.res || 4, n = Math.max(1, Math.ceil(dist(p, q) * R * 1.5)), W = m.w * R, high = k => {
      const x = Math.floor((p[0] + (q[0] - p[0]) * k / n) * R), y = Math.floor((p[1] + (q[1] - p[1]) * k / n) * R);
      return x >= 0 && y >= 0 && x < W && y < m.h * R && m.hm[y * W + x] >= m.view.h;
    };
    let a = 0, b = n; while (a < b && high(a)) a++; while (b > a && high(b)) b--;
    for (; a < b; a++) if (high(a)) return true;
    return false;
  }
  const cell = (m, p) => { const x = Math.floor(p[0] * m.res), y = Math.floor(p[1] * m.res); return x >= 0 && y >= 0 && x < m.w * m.res && y < m.h * m.res ? y * m.w * m.res + x : -1; };
  // Whole-area sight: blocked by any terrain area, except those either model is within (skip).
  function areas(m, p, q, skip) {
    const a = m.lab[cell(m, p)], b = m.lab[cell(m, q)], n = Math.ceil(dist(p, q) * m.res * 1.5), dx = (q[0] - p[0]) / n * m.res, dy = (q[1] - p[1]) / n * m.res, W = m.w * m.res, H = m.h * m.res;
    for (let k = 1, x = p[0] * m.res + dx, y = p[1] * m.res + dy; k < n; k++, x += dx, y += dy) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const l = m.lab[(y | 0) * W + (x | 0)]; if (l && l !== a && l !== b && !skip?.has(l)) return true; }
    return false;
  }
  const plain = m => m.fp?.length ? m.fp : m.ter;
  const sees = (m, p, q, skip) => !((m.view.mode !== 'real' || !m.hm) && (m.lab ? areas(m, p, q, skip) : plain(m).some((t, k) => !skip?.has(k + 1) && crosses(p, q, t)))) && !(m.view.mode !== 'area' && m.hm && walls(m, p, q));
  // A long base is a row of circles along its axis.
  const dots = (x, p) => { if (x.h < .05) return [p]; const a = (p[2] || 0) * Math.PI / 180; return [-1, -.5, 0, .5, 1].map(k => [p[0] + Math.cos(a) * x.h * k, p[1] + Math.sin(a) * x.h * k]); };
  const toEdge = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), x = q[0] - a[0] - k * dx, y = q[1] - a[1] - k * dy; return Math.sqrt(x * x + y * y); };
  const toBox = (q, b) => Math.hypot(Math.max(b[0] - q[0], 0, q[0] - b[2]), Math.max(b[1] - q[1], 0, q[1] - b[3]));
  const toPoly = (q, P, most = 1e9) => { let d = most; for (const a of P) { const o = a.b ? toBox(q, a.b) : 0; if (o >= d) continue; if (!o && inside(q, a)) return 0; for (let i = 0, j = a.length - 1; i < a.length; j = i++) d = Math.min(d, toEdge(q, a[j], a[i])); } return d; };
  const cut = (a, b, c, d) => { const t = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return t(a, b, c) * t(a, b, d) < 0 && t(c, d, a) * t(c, d, b) < 0; };
  function polyGap(P, Q) {
    let d = 1e9; for (const a of P) for (const q of a) { d = toPoly(q, Q, d); if (!d) return 0; } for (const a of Q) for (const q of a) { d = toPoly(q, P, d); if (!d) return 0; }
    const b = bounds(P), c = bounds(Q); if (b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3]) for (const a of P) for (let i = 0, j = a.length - 1; i < a.length; j = i++) for (const e of Q) for (let k = 0, l = e.length - 1; k < e.length; l = k++) if (cut(a[j], a[i], e[l], e[k])) return 0;
    return d;
  }
  const reach = (x, p, q) => x.q ? toPoly(q, placed(x, p)) : Math.min(...dots(x, p).map(d => dist(d, q))) - x.r;
  const gap = (x, p, y, q) => x.q && y.q ? polyGap(placed(x, p), placed(y, q)) : y.q ? gap(y, q, x, p) : x.q ? (P => Math.min(...dots(y, q).map(d => toPoly(d, P))) - y.r)(placed(x, p)) : x.h < .05 && y.h < .05 ? dist(p, q) - x.r - y.r : Math.min(...dots(x, p).map(d => reach(y, q, d))) - x.r;
  // Terrain areas a base is within: any part of it touches. Exact distance from the base's centre line to the nearest cell;
  // TOUCH covers the rounding of saved positions.
  const TOUCH = .06;
  function under(m, P) {
    const out = new Set(); if (!m.lab) { plain(m).forEach((t, k) => { const w = t[2] / 2, h = t[3] / 2; if (polyGap(P, turned([[[-w, -h], [w, -h], [w, h], [-w, h]]], t[0], t[1], t[4])) <= TOUCH) out.add(k + 1); }); return out; }
    const b = bounds(P), W = m.w * m.res, H = m.h * m.res, s = 1 / m.res;
    for (let y = Math.max(0, Math.floor((b[1] - TOUCH) * m.res)); y < Math.min(H, (b[3] + TOUCH) * m.res); y++) for (let c = Math.max(0, Math.floor((b[0] - TOUCH) * m.res)); c < Math.min(W, (b[2] + TOUCH) * m.res); c++) {
      const l = m.lab[y * W + c]; if (!l || out.has(l)) continue; const d = toPoly([(c + .5) * s, (y + .5) * s], P, 1);
      if (d <= TOUCH + s / 2 || d <= TOUCH + s * .7072 && polyGap([[[c * s, y * s], [(c + 1) * s, y * s], [(c + 1) * s, (y + 1) * s], [c * s, (y + 1) * s]]], P) <= TOUCH) out.add(l);
    }
    return out;
  }
  function within(m, x, p) {
    if (x.q) { const P = placed(x, p); if (P.m !== m) { P.m = m; P.on = under(m, P); } return new Set(P.on); }
    const out = new Set(), r = x.r + TOUCH, pts = dots(x, p);
    if (!m.lab) { plain(m).forEach((t, k) => { if (pts.some(d => { const q = local(d, t); return Math.hypot(Math.max(0, Math.abs(q[0]) - t[2] / 2), Math.max(0, Math.abs(q[1]) - t[3] / 2)) <= r; })) out.add(k + 1); }); return out; }
    const W = m.w * m.res, H = m.h * m.res, s = 1 / m.res;
    for (const d of pts) for (let y = Math.max(0, Math.floor((d[1] - r) * m.res)); y < Math.min(H, (d[1] + r) * m.res); y++) for (let c = Math.max(0, Math.floor((d[0] - r) * m.res)); c < Math.min(W, (d[0] + r) * m.res); c++) {
      const l = m.lab[y * W + c];
      if (l && !out.has(l) && Math.hypot(d[0] - Math.max(c * s, Math.min(d[0], (c + 1) * s)), d[1] - Math.max(y * s, Math.min(d[1], (y + 1) * s))) <= r) out.add(l);
    }
    return out;
  }
  // A free line between any part of two bases, or null: from centre and both sides of one to centre and both sides of the other.
  function sight(m, x, p, y, q, skip) {
    const n = dist(p, q) || 1, u = [(p[1] - q[1]) / n, (q[0] - p[0]) / n], ends = (x, p) => x.q ? turned([x.e], p[0], p[1], p[2] || 0)[0] : (x.h < .05 ? [p] : dots(x, p).filter((_, k) => k % 2 === 0)).flatMap(d => [0, 1, -1].map(k => [d[0] + u[0] * x.r * .97 * k, d[1] + u[1] * x.r * .97 * k])), B = ends(y, q);
    for (const a of ends(x, p)) for (const b of B) if (sees(m, a, b, skip)) return [a, b];
    return null;
  }
  // Hidden: infantry, beasts and swarms within a terrain area, unless the players say otherwise.
  // set holds their choices: u = unit u is not hidden, -1 - u = it is, wherever it stands.
  const choice = (u, set) => set.includes(-1 - u) ? 1 : set.includes(u) ? -1 : 0;
  const hidden = (m, i, on, set) => { const u = m.models[i].u, c = choice(u, set); return c ? c > 0 : m.units[u].hd && on.size > 0; };
  // How close an enemy must be to see model i at all.
  const limit = (m, i, on, shot) => { const u = m.units[m.models[i].u]; return Math.min(u.lo || 999, hidden(m, i, on, shot) ? u.dr : 999); };
  const idx = (m, pos, f) => m.models.reduce((o, x, i) => (pos[i] && f(x, i) && o.push(i), o), []);

  // For each enemy unit: how many of its models the selection sees (seen), how many of the selection it sees (back),
  // how many only stay unseen for being hidden or too far (hid), the closest pair and the base-to-base gap.
  function targets(m, pos, sel, shot = []) {
    if (!sel.length) return [];
    const side = m.models[sel[0]].p, by = {}, A = sel.map(i => within(m, m.models[i], pos[i])), LA = sel.map((i, k) => limit(m, i, A[k], shot));
    idx(m, pos, x => x.p !== side).forEach(j => {
      const u = m.models[j].u, o = by[u] ||= { u, total: 0, seen: 0, hid: 0, gap: 1e9, line: null, best: 1e9, by: new Set() }, B = within(m, m.models[j], pos[j]), lim = limit(m, j, B, shot);
      o.total++; let see = false, hid = false;
      sel.forEach((i, k) => {
        const g = gap(m.models[i], pos[i], m.models[j], pos[j]);
        if (g < o.gap) { o.gap = g; o.near = [pos[i], pos[j]]; }
        if (see && g >= o.best && o.by.has(i)) return;
        const l = sight(m, m.models[i], pos[i], m.models[j], pos[j], new Set([...A[k], ...B])); if (!l) return;
        if (g <= LA[k]) o.by.add(i);
        if (g <= lim) { see = true; if (g < o.best) { o.best = g; o.line = l; } } else { hid = true; o.lim = lim; }
      });
      if (see) o.seen++; else if (hid) o.hid++;
    });
    return Object.values(by).map(o => ({ ...o, back: o.by.size, gap: Math.max(0, o.gap) })).sort((a, b) => a.gap - b.gap);
  }
  const need = (gap, eng) => Math.max(2, Math.ceil(gap - eng - 1e-9));
  const chance = n => { let k = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (a + b >= n) k++; return k / 36; };

  const cells = m => { const o = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) o.push([x + .5, y + .5]); return o; };
  // Points along the outline, one every 1.2 inches.
  const rim = P => P.flatMap(a => { const o = []; let left = 0; a.forEach((q, i) => { const n = a[(i + 1) % a.length], L = dist(q, n); let t = left; for (; t < L; t += 1.2) o.push([q[0] + (n[0] - q[0]) * t / L, q[1] + (n[1] - q[1]) * t / L]); left = t - L; }); return o; });
  // What side p sees, as a map of 4 cells per inch: 1 seen, 2 the inside of a terrain area it only looks into, 0 unseen.
  // Rays leave the rim and centre of every base and end at the first terrain area (or measured wall) in the way.
  // u: the unit asking, c: its choice as above. Where it would be hidden, only its detection range counts.
  function danger(m, pos, p, range, u = { hd: true, dr: 15 }, c = 0) {
    const R = m.res, W = m.w * R, H = m.h * R, Q = 4, k = R / Q, w = m.w * Q, out = new Uint8Array(w * m.h * Q), useArea = m.view.mode !== 'real' || !m.hm, useWall = m.view.mode !== 'area' && !!m.hm;
    let lab = m.lab;
    if (useArea && !lab) { lab = new Uint8Array(W * H); plain(m).forEach((t, n) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = local([(x + .5) / R, (y + .5) / R], t); if (Math.abs(q[0]) <= t[2] / 2 && Math.abs(q[1]) <= t[3] / 2) lab[y * W + x] = n + 1; } }); }
    const lim = Math.min(range, u.lo || 999), near = c > 0 || (u.hd && !c) ? Math.min(lim, u.dr) : lim, N = 1440, step = .5;
    idx(m, pos, x => x.p === p).forEach(i => {
      const x = m.models[i], q = pos[i], on = within(m, x, q), starts = x.q ? rim(placed(x, q)).map(d => [d[0], d[1], x.r]) : dots(x, q).filter((_, n) => x.h < .05 || n % 2 === 0).flatMap(d => [[d[0], d[1], 0]].concat([0, 1, 2, 3, 4, 5, 6, 7].map(n => [d[0] + Math.cos(n * Math.PI / 4) * x.r * .97, d[1] + Math.sin(n * Math.PI / 4) * x.r * .97, x.r])));
      for (const [sx, sy, off] of starts) for (let a = 0; a < N; a++) {
        const dx = Math.cos(a * 2 * Math.PI / N), e = Math.sin(a * 2 * Math.PI / N), far = (lim + x.r - off) * R / step, close = (near + x.r - off) * R / step;
        let X = sx * R, Y = sy * R, inside = 0, free = true;
        for (let n = 0; n <= far; n++, X += dx * step, Y += e * step) {
          if (X < 0 || Y < 0 || X >= W || Y >= H) break;
          const at = (Y | 0) * W + (X | 0), l = useArea ? lab[at] : 0, foreign = l && !on.has(l) ? l : 0;
          if (inside ? foreign !== inside : false) break;
          if (useWall) { const high = m.hm[at] >= m.view.h; if (!high) free = false; else if (!free) break; }
          inside = foreign;
          if ((l || c > 0) && n > close) continue;
          const z = (Y / k | 0) * w + (X / k | 0);
          if (!inside) out[z] = 1; else if (!out[z]) out[z] = 2;
        }
      }
    });
    return out;
  }
  // Cells where a 32 mm base fits more than d inches away from every model of side p.
  const free = (m, pos, p, d) => { const e = idx(m, pos, x => x.p === p), r = 16 / MM; return cells(m).filter(c => c[0] >= r && c[1] >= r && c[0] <= m.w - r && c[1] <= m.h - r && e.every(i => reach(m.models[i], pos[i], c) - r > d)); };
  // Whole selection within d inches of a board edge.
  const byEdge = (m, pos, sel, d) => sel.every(i => m.models[i].q ? placed(m.models[i], pos[i]).flat().every(p => Math.min(p[0], p[1], m.w - p[0], m.h - p[1]) <= d + .01) : dots(m.models[i], pos[i]).every(p => Math.min(p[0], p[1], m.w - p[0], m.h - p[1]) + m.models[i].r <= d + .01));
  // How far a model reaches from its position: [left, up, right, down].
  const extent = (x, p) => { if (!x.q) { const r = x.r + x.h; return [r, r, r, r]; } const b = bounds(turned(x.q, 0, 0, p[2] || 0)); return [-b[0], -b[1], b[2], b[3]]; };
  // Attached units (a leader and the unit it leads) share a group number g; 0 is on its own. Each keeps its own data.
  const together = (m, a, b) => a === b || (m.units[a].g > 0 && m.units[a].g === m.units[b].g);
  const mates = (m, u) => m.units.flatMap((x, k) => k === u || (x.g && x.g === m.units[u].g) ? [k] : []);
  function link(m, a, b) {
    if (a === b || m.units[a].p !== m.units[b].p) return;
    const all = [...mates(m, a), ...mates(m, b)], g = Math.min(...all) + 1, clash = new Set(m.units.filter((_, k) => !all.includes(k)).map(x => x.g));
    let id = g; while (clash.has(id)) id++;
    all.forEach(k => m.units[k].g = id);
  }
  function unlink(m, u) { const rest = mates(m, u).filter(k => k !== u); m.units[u].g = 0; if (rest.length === 1) m.units[rest[0]].g = 0; }
  // A guess: a character on foot or mounted, never more than 2 inches from another such unit while both are on the
  // board, that moved along with it at least once. The best match wins; other characters with the same unit join too.
  function suggest(m) {
    const of = m.units.map((_, u) => m.models.flatMap((x, i) => x.u === u ? [i] : [])), foot = u => 'im'.includes(m.units[u].ty);
    const mid = (s, u) => { const a = of[u].filter(i => s.pos[i]); return a.length && [0, 1].map(k => a.reduce((n, i) => n + s.pos[i][k], 0) / a.length); };
    const bond = (a, b) => {
      let moved = 0, sum = 0, n = 0, was = null;
      for (const s of m.snaps) {
        const A = of[a].filter(i => s.pos[i]), B = of[b].filter(i => s.pos[i]); if (!A.length || !B.length) { if (A.length !== B.length && [...of[a], ...of[b]].some(i => s.res[i])) return null; was = null; continue; }   // one waits off the board without the other
        const g = Math.min(...A.flatMap(i => B.map(j => gap(m.models[i], s.pos[i], m.models[j], s.pos[j])))); if (g > 2.05) return null;
        const now = [mid(s, a), mid(s, b)]; if (was && now.every((c, k) => dist(c, was[k]) > 1)) moved++;
        was = now; sum += g; n++;
      }
      return moved ? { moved, near: sum / n } : null;
    };
    m.units.forEach((c, a) => {
      if (!c.ch || !foot(a)) return;
      const best = m.units.map((x, b) => b !== a && x.p === c.p && !x.ch && !x.lo && foot(b) && { b, ...bond(a, b) }).filter(o => o && o.moved).sort((x, y) => y.moved - x.moved || x.near - y.near)[0];
      if (best) link(m, a, best.b);
    });
  }
  // Coherency: every model within 2 inches of a unit mate and within 9 inches of all of them.
  function loose(m, pos, sel) {
    return sel.filter(i => { const k = idx(m, pos, (x, j) => together(m, x.u, m.models[i].u) && j !== i).map(j => gap(m.models[i], pos[i], m.models[j], pos[j])); return k.length && (Math.min(...k) > 2.01 || Math.max(...k) > 9.01); });
  }
  // The two models of a unit that are farthest apart.
  function widest(m, pos, u) {
    const k = idx(m, pos, x => together(m, x.u, u)); let best = null;
    k.forEach((i, n) => k.slice(n + 1).forEach(j => { const g = gap(m.models[i], pos[i], m.models[j], pos[j]); if (!best || g > best.gap) best = { gap: g, a: i, b: j }; }));
    return best;
  }
  // Is a base in range of objective i? A ruin: any part of the base touches its area. Else 3 inches from the 40 mm marker.
  const onObjective = (m, x, p, i) => m.zones[i] ? [...within(m, x, p)].some(l => m.zones[i].has(l)) : reach(x, p, m.obj[i]) <= 3.79;
  const control = (m, pos, i) => [1, 2].map(p => idx(m, pos, (x, k) => x.p === p && onObjective(m, x, pos[k], i)).reduce((n, k) => n + m.units[m.models[k].u].oc, 0));
  const open = (m, area) => m.obj.reduce((o, q, i) => (area.some(c => dist(c, q) < 12 && onObjective(m, { r: 16 / MM, h: 0 }, c, i)) && o.push(i + 1), o), []);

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

  // One label per unit on the board: [{ u, x, y, w }] near the middle of its models, pushed apart where they would overlap.
  function labels(m, pos, width, fixed = [], tall = 2.1) {
    const L = m.units.map((u, k) => { const a = idx(m, pos, x => x.u === k); return a.length && { u: k, i: a[0], x: a.reduce((n, i) => n + pos[i][0], 0) / a.length, y: a.reduce((n, i) => n + pos[i][1], 0) / a.length, w: width(u) }; }).filter(Boolean);
    const inside = l => { l.x = Math.max(l.w / 2, Math.min(m.w - l.w / 2, l.x)); l.y = Math.max(tall / 2, Math.min(m.h - tall / 2, l.y)); };
    L.forEach(inside);
    for (let n = 0; n < 120; n++) {
      let moved = false;
      L.forEach(a => fixed.forEach(f => {   // fixed = [x, y, w, h] boxes to keep clear
        const ox = (a.w + f[2]) / 2 + .1 - Math.abs(a.x - f[0]), oy = (tall + f[3]) / 2 + .1 - Math.abs(a.y - f[1]); if (ox <= 0 || oy <= 0) return;
        moved = true; if (oy <= ox) a.y += (a.y < f[1] ? -1 : 1) * oy; else a.x += (a.x < f[0] ? -1 : 1) * ox; inside(a);
      }));
      L.forEach((a, k) => L.slice(k + 1).forEach(b => {
        const ox = (a.w + b.w) / 2 + .2 - Math.abs(a.x - b.x), oy = tall + .2 - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) return;
        moved = true; if (oy <= ox) { const d = (a.y <= b.y ? -1 : 1) * (oy / 2 + .01); a.y += d; b.y -= d; } else { const d = (a.x <= b.x ? -1 : 1) * (ox / 2 + .01); a.x += d; b.x -= d; }
        inside(a); inside(b);
      }));
      if (!moved) break;
    }
    return L;
  }
  // Wounds of unit u at photo s: { left, max } over its whole starting strength, models that are gone counting 0; null when unknown.
  function health(m, s, u, pos, res) {
    const a = m.models.flatMap((x, i) => x.u === u ? [i] : []), hp = m.snaps[s].hp, size = i => (hp[i] || m.snaps.map(q => q.hp[i]).find(Boolean))?.[1];
    if (!a.every(size) || a.some(i => (pos[i] || res[i]) && !hp[i])) return null;
    return { left: a.reduce((n, i) => n + (pos[i] || res[i] ? hp[i][0] : 0), 0), max: a.reduce((n, i) => n + size(i), 0) };
  }
  // Secondary cards of player p at photo s: [{ n, e }], e = held (from an earlier turn), drawn, fixed, or how it left the hand this turn.
  function hand(m, s, p) {
    let hold = [], gone = [];
    m.snaps.slice(0, s + 1).forEach(q => {
      gone = []; hold.forEach(c => { if (c.e === 'drawn') c.e = 'held'; });
      q.ms.filter(x => x.p === p).forEach(x => {
        const at = hold.findIndex(c => c.n === x.n);
        if (x.e === 'drawn' || x.e === 'fixed') { if (at < 0) hold.push({ n: x.n, e: x.e }); }
        else { if (at >= 0) hold.splice(at, 1); gone.push({ n: x.n, e: x.e }); }
      });
    });
    return hold.concat(gone);
  }

  // A real test match, with neutral names.
  const sample = () => `{"armies":["",""],"dep":{"c":[],"l":[[420,0,420,440,1],[180,0,180,440,2]],"n":"Hammer and Anvil"},"fin":{"p":1,"r":3,"w":"concede"},"h":44,"hm":"","layout":"","names":["Jogador Red","Jogador Blue"],"obj":[[132,222],[228,78],[300,220],[372,362],[468,218]],"snaps":[{"cp":[2,2],"dice":[0,0,0,0],"k":0,"ms":[],"pos":"504,242 504,228 504,215 504,203 504,189 446,126 451,314 94,192 95,205 95,218 95,232 94,245 156,131 158,375 T2 T2 T2 D T7 T7 T7 T7 T7 S S S S S","pri":[0,0],"sec":[0,0],"t":0,"vp":[10,10]},{"cp":[2,2],"dice":[88,21,0,0],"k":1,"ms":[{"e":"drawn","n":"Eliminar líder","p":1,"v":0},{"e":"drawn","n":"Flanquear","p":1,"v":0}],"pos":"424,247 425,233 424,220 424,208 425,193 372,166 372,374 94,192 95,205 95,218 95,232 94,245 156,131 158,375 T2 T2 T2 D T7 T7 T7 T7 T7 S S S S S","pri":[0,0],"sec":[0,0],"t":1,"vp":[10,10]},{"cp":[3,3],"dice":[76,19,38,12],"k":2,"ms":[{"e":"drawn","n":"Sinalizar","p":2,"v":0},{"e":"drawn","n":"Defender posição","p":2,"v":0},{"e":"discarded","n":"Sinalizar","p":2,"v":0},{"e":"drawn","n":"Golpe pesado","p":2,"v":0},{"e":"redrawn","n":"Defender posição","p":2,"v":0},{"e":"drawn","n":"Limpar área","p":2,"v":0}],"pos":"424,247 425,233 424,220 424,208 425,193 372,166 0 146,159 178,153 189,137 163,161 137,176 223,186 359,385 412,373 414,354 413,337 D T7 T7 T7 T7 T7 S S S S S","pri":[0,10],"sec":[0,0],"t":2,"vp":[10,20]},{"cp":[5,4],"dice":[146,39,34,8],"k":3,"ms":[{"e":"drawn","n":"Derrubar blindado","p":1,"v":0},{"e":"drawn","n":"Limpar área","p":1,"v":0},{"e":"discarded","n":"Derrubar blindado","p":1,"v":0},{"e":"discarded","n":"Flanquear","p":1,"v":0}],"pos":"424,247 425,233 424,220 424,208 425,193 260,205 0 0 0 0 0 0 223,186 359,385 413,388 406,365 396,333 276,23 T7 T7 T7 T7 T7 S S S S S","pri":[9,10],"sec":[10,0],"t":1,"vp":[29,20]},{"cp":[6,5],"dice":[16,5,54,17],"k":4,"ms":[{"e":"drawn","n":"Sem prisioneiros","p":2,"v":0},{"e":"drawn","n":"Terra de ninguém","p":2,"v":0}],"pos":"424,247 425,233 424,220 424,208 425,193 0 0 0 0 0 0 0 214,246 381,366 0 0 0 276,23 T7 T7 T7 T7 T7 124,35 111,37 135,40 136,52 113,55","pri":[9,17],"sec":[10,9],"t":2,"vp":[29,36]},{"cp":[6,7],"dice":[0,0,0,0],"k":5,"ms":[],"pos":"381,196 380,183 380,170 380,157 382,143 0 0 0 0 0 0 0 214,246 381,366 0 0 0 283,166 T7 T7 T7 T7 T7 124,35 111,37 135,40 136,52 113,55","pri":[9,17],"sec":[10,9],"t":1,"vp":[29,36]},{"cp":[6,7],"dice":[0,0,0,0],"k":6,"ms":[],"pos":"381,196 380,183 380,170 380,157 382,143 0 0 0 0 0 0 0 214,246 381,366 0 0 0 283,166 T7 T7 T7 T7 T7 124,35 111,37 135,40 136,52 113,55","pri":[9,17],"sec":[10,9],"t":2,"vp":[29,36]}],"ter":[[477,350,98,25,270],[524,110,19,79,270],[76,330,19,79,90],[123,90,98,25,90],[154,245,29,63,0],[226,39,33,63,270],[232,102,62,48,270],[268,245,48,44,90],[260,360,42,27,90],[332,195,48,44,270],[340,80,42,27,270],[374,401,33,63,90],[368,338,62,48,90],[446,195,29,63,180]],"units":[{"c":5,"ml":28.5,"mm":28.5,"mv":6,"n":"Batedores","oc":1,"p":1,"rv":"","z":false},{"c":1,"ml":90,"mm":90,"mv":10,"n":"Caminhante","oc":4,"p":1,"rv":"","z":false},{"c":1,"ml":100,"mm":100,"mv":12,"n":"Transporte A","oc":2,"p":1,"rv":"","z":false},{"c":5,"ml":28.5,"mm":28.5,"mv":6,"n":"Batedores","oc":1,"p":2,"rv":"","z":false},{"c":1,"ml":100,"mm":100,"mv":12,"n":"Transporte B","oc":2,"p":2,"rv":"","z":false},{"c":1,"ml":90,"mm":90,"mv":8,"n":"Couraçado","oc":4,"p":2,"rv":"","z":false},{"c":3,"ml":40,"mm":40,"mv":5,"n":"Pesados","oc":1,"p":1,"rv":"transport","z":false},{"c":1,"ml":90,"mm":90,"mv":16,"n":"Aeronave","oc":3,"p":1,"rv":"deep","z":false},{"c":5,"ml":32,"mm":32,"mv":6,"n":"Atiradores","oc":1,"p":2,"rv":"transport","z":false},{"c":5,"ml":28.5,"mm":28.5,"mv":8,"n":"Infiltradores","oc":1,"p":2,"rv":"strat","z":false}],"v":1,"w":60,"hx":".7832a56.1388E3.25D4.451E2D23.4B18.433D2.27a17.431a.D.27a2.1457a.431D.1010a.480a.480a.444a11.382a20.65a2.185a32.180B2C7.7a.463a5.271C21.263a.195a4.10a6.257a7.99a3.98B10.207a.48a7.46a.53a2.2a2.3a3.467a.2a2.8a.312a.152a.108a10.354a7.15a10.303a.44D.D2.679a.232a.97A2.146a.277a.2a.49A.427a2.49A.628a.235a.161D2.316A.158D3.2D3.108a.362D.8D.790A2.157D.10D.75A.232A.97a.860A.248A.330a.628a.229A.92B.59D5.4a.10a.469a.8a.77A.392D.8D.408A.60D.10D.77A.375a.10D2.308D7.165D2.302D4.186D.285D4.11D5.255C2.324a.358a4.12a4.161a.12a.79B.371a.12a2.421a.55a.483a2.8a2.409a.59D.8D.80B.371a.427D2.50A.16D.10D.398D.2D.57a5.99C20.290D5.4D.6A.462D.168B12a10.288D.10a.49A.112a8.29a.162a.104D.9a2.6A.59a.10a.79a.40a2.a4.156a2.103D2.63A.106a5.34a.7a2.153a.3D4.12D4.78D4.19A.61a.8a.118a2.10a.340a2.4a2.80A7.15A10a7.13a28.124A.3a4.11a5.166a4.103A.10B3.12B3.12B2.12B3.133a4.112A.158A.24D3.12D3.12D2.12D3.137a2C4a.265A6.4A3.473A2.A.478A.11D4.3D12.3D12.2D12.3D12.342a6.246A.225a2.6a2.67A4.3a12.3a12.2a12.3aA11.115A.21a.147A24.8a23.10a7.60D4.3D12.3D12.2D12.3D3.125A.97D.202A4.3a12.3a12.2a12.3aA2.222D.586B3.10B3.10B2.68D5.3D12.3D12.2D12.3D5.145a.73D.108C.23B.2B.547A5C3a12C3a12C2a12C3aA4.428B3.12B3.12B2.12B3.242E.85C5.C31.68a3.12a3.12a2.12a3.433A30.11A7.149A.72D.104a4B.Ba10B3a9B4a4.98A2.7A2.471A7.230D.476D3.407A.68D.22E.E2.87a3.362D.27E.442B9.19E5.104a3.9a4.327a9.4a20.4a.75A7.14A27.352a2.a.83A2.10A2.355a4.22a.86A.8A.471A2.3A3.334A56.84A3.757B2C4.950A20.7916a56.1387E3.15D2.193a56.210E.3E2D13.465D2.253B5.235a2.231B7.5B.215a.D2.248C12.B.62a92.312a.159E4.317a9.127D3.19E.4E.395B12.38B5CD.3D4E15.334a.65BC12.38a7.7D14.89D.34a.445D.34a.277a11.66D.5a.84D.389D.124a.355D2.331B.1175D.809a.148D.56a.421D.332a.56a.89a.390a.89a.390a.960a.143A2.204a4.127a.141A.338a.139A.158a.181a.105a.374a.103a.393D3.275a.184a.487a8.3a.274a.201a.68a18.394C2.64D.D.51a.343a7.74D.210a.268a.480a.a.52a.751a.362A.115a.419B.147B2.4a.114A.155A.113a.155C.690A.208a.59B.803A.6B2.80a2.6a.803C.59A.208a.690D.60A.94A.113a.155a.119C2.147a.419A.115a.362A.751A.52D.D.480D.268A.210a.74D7.343A.51a.a.64D2.394D18.68D.201A.274D.3D8.487D.184A.275aE2.393D.103D.374D.105D.181A.158a.139D.338a.141D.127B2C2.204a2.143D.960D.390D.89D.390D.89D.56C.332a.421A.56a.148B.329E.1655a.331E2.355A.124E.389a.84E.5E.66C11.277A.34a.445A.34a.89E14.7DCB5.38B12a.65B.334a19.3a7.38a12.395a.4a.19a3.127C9.317a4.159C.312A92.62a.B12.248E2.E.215a.5a7.231D2.235a5.253E2.465a15.3a.210A56.193a2.15a3.1387A56.7916a6C7B3a4.950a6.757a3.84a56.334a3.3a2.471a.8a.86E.22D4.355a2.10a2.83E.E2.352a27.14a7.75E.4E4D16.4B9.327B4.9B3.104D4.20a9.442a.27a.362BCB.87a2.D.22a.68a.407a3.476a.230a7.471a2.7a2.98C31.C5.104a.72a.149a7.11a30.190D.242B3.12B2.12B3.12B3.68a4B4a9B3a10B.Ba4.328C3.12C2.12C3.12C3.428D57.547a.2a.23B.108a.73A.145A4a.3a12.2a12.3a12.3A5.68a2.10a3.10a3.586a.222D3.3D12.2D12.3D12.3D4.202a.97a.125A2a.3a12.2a12.3a12.3A4.60A7.10A23.8a24.147A.21a.115D12.3D12.2D12.3D12.3D4.67A2.6A2.225a.246A6.342A11a.3a12.2a12.3a12.3A4.11a.478a.a2.473a3.4a6.265D7.137B3.12B2.12B3.12B3.24a.158a.112D4.133a3.12a2.12a3.12a3.10a.103D4.166D5.11D4.3a.124A28.13A7a10.15a7.80D2.4D2.340A.10A2.118D.8D.61a.19a4.78a4.12a4.3A.153A2.7A.34B5.106a.63a2.103A2.156A4.A2.40B.79D.10D.59a.6D2.9a.104A.162A.29B8.112a.49D.10a.288C22.168a.462a.6a.4a5.290a20.99D5.57a.2a.398a.10a.16a.50aB.427A.371a.80a.8a.59A.409D2.8D2.483D.55A.421D2.12A.371a.79D.12D.161D4.12D4.358A.324a2.255a5.11a4.285a.186a4.302a2.165a2C4a.308a2.10A.375a.77a.10a.60a.408a.8a.392a.77D.8D.469D.10D.4a5.59a.92a.229A.628A.330a.248a.860A.97a.232a.75a.10a.157a2.790a.8a.362C.108a3.2a3.158a.316a2.161A.235A.628a.49D2.427a.49D.2D.277A.146a2.97A.232A.679a2.a.44A.303A10.15A7.354B10.108A.152A.312A.8A2.2A.467A3.3A2.2A2.53A.46D7.48A.207C10.98A3.99D7.257C6.10C4.195D.263a21.271C3B2.463A.7a9.180A32.185D2.65A20.382D11.444A.480A.480A.1010E.431B.1457D2.27E.E.431B17.27E2.433a18.4a25.451a4.25a3.1388A56.7352","fp":[[520,109,60,27,180,0],[80,331,60,27,0,0],[132,222,115,75,90,1],[124,90,100,37,270,0],[132,367,66,43,270,0],[220,319,60,27,180,0],[228,78,115,75,270,2],[300,220,122,100,0,3],[262,363,66,43,270,0],[338,77,66,43,90,0],[372,362,115,75,90,4],[380,121,60,27,0,0],[468,218,115,75,270,5],[468,73,66,43,90,0],[476,350,100,37,90,0]]}`;
  return { extent, zoneAt, events, deadAt, strength, mates, link, unlink, suggest, health, labels, hand, within, sight, hidden, choice, read, write, shapes, outline, widest, onObjective, gap, dots, byEdge, loose, control, sees, dist, targets, need, chance, danger, free, open, stats, sample, idx };
})();
if (typeof module !== 'undefined') module.exports = Core;
