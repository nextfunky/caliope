// Mapas e regras do mundo. aplica(W, a) é determinística: roda igual nos dois aparelhos.
const HAB = [
  '########################################',
  '#......p..p.....##......E......##......#',
  '#..................................l...#',
  '#.K..Z..........##.............##.F..W.#',
  '#...............##......C......##......#',
  '#..c.....l......##.............##...c..#',
  '########..########..l.......l..#####..##',
  '#......................................#',
  '#......................................#',
  '#...l.........M...........l........I...#',
  '#...................S..................#',
  '#......................................#',
  '#####..######.............#######..#####',
  '#,,,,,,,,,,,#.............#............#',
  '#,t,,,,,,,t,#......R......#............#',
  '#,,o,o,o,o,,#.............#..~~~~~~~~..#',
  '#,,,,,,,,,,,#....t....t...#..~~~~~~~~..#',
  '#,,o,o,o,o,,#.............#..~~~~~~~~..#',
  '#,,,,,,,,,,,#.............#T.~~~~~~~~..#',
  '#,,o,o,o,o,,#......D......#..~~~~~~~~..#',
  '#,,,,,B,,,,,#.............#............#',
  '#,t,,l,,,,t,#...c.....c...#....l.......#',
  '########################################'];
const PES = { Z: 'zuleide', B: 'bento', R: 'ravi', I: 'ines', F: 'ferro', T: 'tome' };
const zonaHab = () => {
  const w = HAB[0].length, h = HAB.length, t = new Uint8Array(w * h), e = [], lz = []; let ini = [20, 10], po = 0;
  HAB.forEach((l, j) => [...l].forEach((c, i) => {
    t[j * w + i] = c == '#' ? 2 : c == '~' ? 3 : c == ',' || c == 't' && j > 12 && i < 12 || c == 'o' || c == 'B' || c == 'l' && j > 12 && i < 12 ? 5 : 1; const E = (k, o = {}) => e.push({ k, x: i * 16 + 8, y: j * 16 + 12, ...o });
    if (PES[c]) E('npc', { id: PES[c], s: 1 }); if (c == 'o') E('plot', { n: po++ }); if (c == 'W') E('banc', { s: 1 }); if (c == 'K') E('fogao', { s: 1 }); if (c == 'M') E('mural', { s: 1 }); if (c == 'E') E('elev', { s: 1 }); if (c == 'D') E('duto'); if (c == 'C') E('console', { s: 1 }); if (c == 't') E('arv', { s: 1 }); if (c == 'c') E('caixa', { s: 1 }); if (c == 'p') E('casulo', { s: 1 }); if (c == 'l') { E('lampada', { s: 1 }); lz.push([i * 16 + 8, j * 16]) } if (c == 'S') ini = [i, j]
  }));
  return { id: 'hab', tema: 'hab', nome: 'Habitat', w, h, t, e, lz, ini: [ini[0] * 16 + 8, ini[1] * 16 + 8], mon: [], portas: [] };
};
const CW = 14, CH = 12;
const cava = (Z, x0, y0, x1, y1) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++)Z.t[y * Z.w + x] = 1 };
const paredes = Z => { const o = Z.t.slice(); for (let y = 0; y < Z.h; y++)for (let x = 0; x < Z.w; x++)if (!o[y * Z.w + x]) { for (let a = -1; a < 2; a++)for (let b = -1; b < 2; b++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < Z.w && Y < Z.h && o[Y * Z.w + X] == 1) Z.t[y * Z.w + x] = 2 } } };
const setor = (Z, g, ox, cols, rows) => { // salas ligadas; devolve centros
  const r = []; for (let j = 0; j < rows; j++)for (let i = 0; i < cols; i++) { const w = 6 + ri(g, 5), h = 5 + ri(g, 4), x = ox + i * CW + 2 + ri(g, CW - w - 3), y = j * CH + 2 + ri(g, CH - h - 3); cava(Z, x, y, x + w - 1, y + h - 1); r.push({ i, j, x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), n: [] }) }
  const liga = (a, b) => { cava(Z, a.cx, a.cy, b.cx, a.cy + 1); cava(Z, b.cx, a.cy, b.cx + 1, b.cy); a.n.push(b); b.n.push(a) };
  const vis = new Set([r[0]]), p = [r[0]]; while (p.length) { const c = p[p.length - 1], v = sh(g, r).find(q => !vis.has(q) && Math.abs(q.i - c.i) + Math.abs(q.j - c.j) == 1); if (!v) { p.pop(); continue } liga(c, v); vis.add(v); p.push(v) }
  return r };
const dist = (r, a) => { const d = new Map([[a, 0]]), f = [a]; while (f.length) { const c = f.shift(); c.n.forEach(n => { if (!d.has(n)) { d.set(n, d.get(c) + 1); f.push(n) } }) } return r.slice().sort((p, q) => d.get(q) - d.get(p)) };
const noChao = (g, s, m = 1) => [(s.x + m + ri(g, s.w - 2 * m)) * 16 + 8, (s.y + m + ri(g, s.h - 2 * m)) * 16 + 10];
const ELENCO = [['sonambulo', 'sonambulo', 'cria'], ['raiz', 'sonambulo', 'cria', 'raiz'], ['drone', 'bruto', 'drone', 'cria'], ['vulto', 'drone', 'sonambulo', 'vulto', 'bruto'], ['vulto', 'bruto', 'raiz', 'sonambulo', 'vulto']];
const zonaDeck = n => {
  const g = RNG(7000 + n * 131), W1 = CW * 3, Z = { id: 'd' + n, tema: 'd' + n, nome: DECK[n - 1].n, nv: n, w: W1 * 2 + 30, h: CH * 2 + 1, e: [], lz: [], mon: [], portas: [] }; Z.t = new Uint8Array(Z.w * Z.h);
  const A = setor(Z, g, 0, 3, 2), B = setor(Z, g, W1, 3, 2), bx = W1 * 2 + 4; cava(Z, bx, 4, bx + 21, 20);
  const lig = (a, cx, cy, xd) => { cava(Z, a.cx, a.cy, xd + 1, a.cy + 1); cava(Z, xd + 1, a.cy, xd + 2, cy); cava(Z, xd + 1, cy, cx, cy + 1); return a.cy };
  const ya = ri(g, 2), yb = ri(g, 2), a2 = A[ya * 3 + 2], b0 = B[ri(g, 2) * 3], b2 = B[yb * 3 + 2];
  const p1 = lig(a2, b0.cx, b0.cy, W1 - 1), p2 = lig(b2, bx + 2, 12, W1 * 2 - 1); paredes(Z);
  Z.portas = [{ x: W1 - 1, y: p1, pz: DECK[n - 1].pz[0] }, { x: W1 * 2 - 1, y: p2, pz: DECK[n - 1].pz[1] }];
  const ent = A[(1 - ya) * 3]; Z.ini = [ent.cx * 16 + 8, ent.cy * 16 + 20]; Z.e.push({ k: 'elev', x: ent.cx * 16 + 8, y: ent.y * 16 + 8, s: 1 });
  const longeA = dist(A, ent).filter(r => r != a2), longeB = dist(B, b0).filter(r => r != b2), noC = (r, k, o) => Z.e.push({ k, x: r.cx * 16 + 8, y: r.y * 16 + 12, s: 1, ...o });
  noC(longeA[0], 'term', { id: DECK[n - 1].pz[0] }); noC(longeB[0], 'term', { id: DECK[n - 1].pz[1] });
  [longeA[1], longeB[1], longeB[2]].forEach((r, i) => { const [x, y] = noChao(g, r); Z.e.push({ k: 'log', x, y, n: i }) });
  [...A, ...B].forEach((r, i) => { if (r != ent) { const q = 1 + ri(g, 3); for (let k = 0; k < q; k++) { const [x, y] = noChao(g, r); Z.mon.push([ELENCO[n - 1][ri(g, ELENCO[n - 1].length)], x, y]) } } if (g() < .55) { const [x, y] = noChao(g, r); Z.e.push({ k: 'bau', x, y, n: i, s: 1 }) } if (g() < .8) { const [x, y] = noChao(g, r); Z.e.push({ k: 'no', x, y, n: i, s: 1 }) } Z.lz.push([r.cx * 16, r.y * 16 + 4]); if (n == 1 || n == 4) for (let k = 0; k < r.w - 3; k += 3)if (g() < .5 && Math.abs(r.x + 1 + k - r.cx) > 1) Z.e.push({ k: n == 1 ? 'casulo' : 'caixa', x: (r.x + 1 + k) * 16 + 8, y: (r.y + r.h - 1) * 16 + 14, s: 1 }) });
  if (n == 2) for (let i = 0; i < 8; i++)Z.e.push({ k: 'fossa', x: (longeB[0].x + 1 + i % 4 * 1.6) * 16, y: (longeB[0].y + 3 + (i / 4 | 0) * 1.5) * 16 });
  Z.ch = { x: (bx + 12) * 16, y: 11 * 16, x0: bx * 16, placas: [[(bx + 4) * 16, 7 * 16], [(bx + 18) * 16, 18 * 16]] }; Z.lz.push([Z.ch.x, 70]);
  Z.e = Z.e.filter((e, i) => !e.s || !Z.e.some((o, j) => j < i && o.s && Math.hypot(o.x - e.x, o.y - e.y) < 16)); // sem objetos colados
  return Z };
const zonaDuto = (n, dia) => {
  const g = RNG(hashS('du' + n + '/' + dia)), nv = Math.min(5, 1 + Math.floor((n - 1) / 5)), Z = { id: 'du' + n, tema: 'du', nome: 'Dutos, andar ' + n, nv, duto: n, w: CW * 3 + 1, h: CH * 2 + 1, e: [], lz: [], mon: [], portas: [] }; Z.t = new Uint8Array(Z.w * Z.h);
  const r = setor(Z, g, 0, 3, 2); paredes(Z); const ent = r[ri(g, r.length)], L = dist(r, ent); Z.ini = [ent.cx * 16 + 8, ent.cy * 16 + 20]; Z.e.push({ k: 'elev', x: ent.cx * 16 + 8, y: ent.y * 16 + 8, s: 1 }); Z.e.push({ k: 'desce', x: L[0].cx * 16 + 8, y: L[0].cy * 16 + 8 });
  const el = ELENCO.slice(0, nv).flat(); r.forEach((s, i) => { if (s == ent) return; for (let k = 0; k < 2 + ri(g, 2 + Math.min(3, n / 8 | 0)); k++) { const [x, y] = noChao(g, s); Z.mon.push([el[ri(g, el.length)], x, y]) } if (g() < .45) { const [x, y] = noChao(g, s); Z.e.push({ k: 'no', x, y, n: i, s: 1 }) } });
  const [x, y] = noChao(g, L[1]); Z.e.push({ k: 'bau', x, y, n: 0, s: 1 }); Z.lz.push([L[0].cx * 16, L[0].y * 16]); return Z };

/* ---------- regras ---------- */
const mundoNovo = s => ({ v: 1, rev: 0, seed: s, ch: 0, p: [0, 1].map(() => ({ n: '', xp: 0, lv: 1, arma: 0, roupa: 0, vara: 0, sv: 0, buf: [0, 0, 0] })), inv: { sbatata: 6, pure: 2 }, horta: Array(12).fill(0), q: {}, cont: {}, scn: ['intro'], pz: {}, ab: {}, chave: {}, duto: 0, dia: 0, dd: [], voto: [null, null], fim: null });
const falta = lv => Math.round(45 * lv ** 1.55), cls = p => CLASSES[p.ap?.c] || CLASSES[0], vidaMax = p => Math.round((60 + p.lv * 8 + p.roupa * 15) * cls(p).vida);
const BASE = [8, 13, 21, 32, 48, 70, 100], danoDe = p => BASE[p.arma] * (1 + (p.lv - 1) * .04) * cls(p).dano * (p.ap?.i == 1 ? 1.1 : 1), defDe = p => p.roupa * .08 + (p.ap?.i == 2 ? .12 : 0);
const MV = [26, 62, 130, 250, 430], MD = [8, 14, 21, 30, 40], MX = [6, 13, 24, 40, 62]; // vida, dano e xp por nível de zona
const conf = W => Object.values(W.q).reduce((a, b) => a + b, 0);
const tem = (W, c) => Object.entries(c).every(([k, n]) => (W.inv[k] || 0) >= n), tira = (W, c) => Object.entries(c).forEach(([k, n]) => { W.inv[k] -= n; if (!W.inv[k]) delete W.inv[k] }), poe = (W, c) => Object.entries(c).forEach(([k, n]) => W.inv[k] = (W.inv[k] || 0) + n);
const diaDe = t => Math.floor((t - 3 * 36e5) / 864e5); // vira à meia-noite de Brasília
const ganha = (W, r, xp) => { const p = W.p[r]; if (!p) return; p.xp += Math.round(xp); while (p.lv < 50 && p.xp >= falta(p.lv)) { p.xp -= falta(p.lv); p.lv++ } };
const saque = (nv, g, m = 1) => { const o = {}, add = (k, n) => { if (n > 0) o[k] = (o[k] || 0) + Math.round(n * m) }; add('sucata', 1 + ri(g, 3)); if (g() < .5) add('fibra', 1 + ri(g, 2)); if (nv > 1 && g() < .5) add('liga', 1 + ri(g, 2)); if (nv > 2 && g() < .4) add('cristal', 1); if (nv > 4 && g() < .2) add('nucleo', 1); if (g() < .12) add('sbatata', 1); if (nv > 1 && g() < .06) add('stomate', 1); if (nv > 2 && g() < .05) add('scogu', 1); return o };
const pedidosDe = (dia, ch) => { const g = RNG(dia * 53 + 7), op = [[{ batata: 5 }, { sucata: 25 }], [{ palida: 4 }, { sucata: 30 }], [{ pure: 3 }, { fibra: 20 }], [{ cobre: 3 }, { sucata: 35, stomate: 2 }]], o2 = [[{ tomate: 5 }, { liga: 12 }], [{ sopa: 3 }, { liga: 14 }], [{ assado: 3 }, { liga: 12, scogu: 1 }]], o3 = [[{ cogu: 5 }, { cristal: 9 }], [{ caldo: 2 }, { cristal: 10 }], [{ enguia: 2 }, { cristal: 8, sflor: 1 }]], o4 = [[{ flor: 2 }, { nucleo: 2 }], [{ cha: 1 }, { nucleo: 2 }], [{ lanterna: 1 }, { nucleo: 2, cristal: 10 }]]; return [pickG(g, op), pickG(g, ch > 0 ? o2 : op), pickG(g, ch > 2 ? o4 : ch > 1 ? o3 : ch > 0 ? o2 : op)] };
const cena = (W, id) => { if (!W.scn.includes(id)) W.scn.push(id) };
const A = {
  nome(W, a) { const lim = (x, n) => Math.max(0, Math.min(n - 1, x | 0)), q = a.ap || {}; W.p[a.r].n = String(a.n).slice(0, 12); W.p[a.r].ap = { c: lim(q.c, 4), i: lim(q.i, 4), h: lim(q.h, 6), s: lim(q.s, 5), r: lim(q.r, 6) }; return 1 },
  visto(W, a) { const p = W.p[a.r]; if (a.n <= p.sv) return 0; p.sv = Math.min(a.n, W.scn.length); return 1 },
  mata(W, a, g) { const nv = Math.max(1, Math.min(5, a.nv | 0)), f = { cria: .6, raiz: 1, sonambulo: 1, drone: 1.1, bruto: 2, vulto: 1.3 }[a.m]; if (!f) return 0; W.cont[a.m] = (W.cont[a.m] || 0) + 1; (a.rs || []).slice(0, 2).forEach(r => ganha(W, r, MX[nv - 1] * f)); a.out = saque(nv, g, f > 1.5 ? 2 : 1); poe(W, a.out); return 1 },
  bau(W, a, g) { const k = a.z + 'b' + a.n + (a.z[1] == 'u' ? '/' + diaDe(a.t) : ''); if (W.ab[k]) return 0; W.ab[k] = 1; a.out = { ...saque(a.nv, g, 4) }; if (a.nv > 2) a.out.cristal = (a.out.cristal || 0) + 3; poe(W, a.out); return 1 },
  no(W, a, g) { const k = a.z + 'n' + a.n, d = diaDe(a.t); if (W.ab[k] == d) return 0; W.ab[k] = d; const nv = a.nv; a.out = { [nv > 3 ? 'cristal' : nv > 1 ? 'liga' : 'sucata']: 3 + ri(g, 4) }; if (nv > 2) a.out[nv > 3 ? 'liga' : 'cristal'] = 2 + ri(g, 3); poe(W, a.out); ganha(W, a.r, 4 * nv); return 1 },
  log(W, a) { const k = a.z + 'l' + a.n; if (W.ab[k]) return 0; W.ab[k] = 1; ganha(W, 0, 15 * a.nv); ganha(W, 1, 15 * a.nv); return 1 },
  planta(W, a) { const P = PLANTA[a.s1]; if (!P || W.horta[a.n] || !tem(W, { [a.s1]: 1 })) return 0; tira(W, { [a.s1]: 1 }); W.horta[a.n] = { k: a.s1, t: a.t, a: 0 }; return 1 },
  rega(W, a) { const h = W.horta[a.n]; if (!h || h.a) return 0; h.a = 1; h.t -= PLANTA[h.k][1] * 6e4 * .25; return 1 },
  colhe(W, a, g) { const h = W.horta[a.n]; if (!h || a.t - h.t < PLANTA[h.k][1] * 6e4) return 0; W.horta[a.n] = 0; a.out = { [PLANTA[h.k][0]]: 2 + ri(g, 2) + h.a }; if (g() < .35) a.out[h.k] = 1; poe(W, a.out); ganha(W, a.r, 5 + PLANTA[h.k][2] * 2); return 1 },
  semente(W, a) { const P = PLANTA[a.s1]; if (!P || !tem(W, { sucata: P[2] }) || a.s1 == 'stomate' && W.ch < 1 || a.s1 == 'scogu' && W.ch < 2 || a.s1 == 'sflor' && W.ch < 3) return 0; tira(W, { sucata: P[2] }); poe(W, { [a.s1]: 1 }); return 1 },
  pesca(W, a, g) { const v = W.p[a.r].vara, l = PEIXES.filter(p => p[2] <= v).map(p => [p[0], p[1] * (p[1] < 20 ? 1 + v * .4 : 1)]); let x = g() * l.reduce((s, p) => s + p[1], 0); const k = l.find(p => (x -= p[1]) < 0) || l[0]; a.out = { [k[0]]: 1 }; poe(W, a.out); W.cont.peixe = (W.cont.peixe || 0) + 1; ganha(W, a.r, 6 + v * 4); return 1 },
  cozinha(W, a) { const c = COZ[a.k1]; if (!c || !tem(W, c)) return 0; tira(W, c); poe(W, { [a.k1]: 1 }); ganha(W, a.r, 6); return 1 },
  come(W, a) { const c = COMIDA[a.k1]; if (!c || !tem(W, { [a.k1]: 1 })) return 0; tira(W, { [a.k1]: 1 }); if (c[3]) W.p[a.r].buf = [c[1] || 0, c[2] || 0, a.t + c[3] * 6e4]; return 1 },
  forja(W, a) { const p = W.p[a.r], n = p[a.tp] + 1, c = CUSTO[a.tp]?.[n]; if (!c || !tem(W, c)) return 0; tira(W, c); p[a.tp] = n; return 1 },
  chave(W, a) { const d = DECK[a.n]; if (!d?.chave || a.n > W.ch || W.chave[a.n] || !tem(W, d.chave[1])) return 0; tira(W, d.chave[1]); W.chave[a.n] = 1; return 1 },
  missao(W, a) { const i = W.q[a.id] || 0, q = Q[a.id]?.[i]; if (!q || i > W.ch || !podeMissao(W, a.id, i)) return 0; if (q[1]) tira(W, q[1]); W.q[a.id] = i + 1; if (q[2] && q[2][0] != 'duto') W.cont['b' + a.id] = 0; poe(W, q[3]); a.out = q[3]; const nx = Q[a.id][i + 1]; if (nx?.[2] && nx[2][0] != 'duto') W.cont['i' + nx[2][0]] = W.cont[nx[2][0]] || 0; ganha(W, 0, 60 * (i + 1) ** 1.4); ganha(W, 1, 60 * (i + 1) ** 1.4); return 1 },
  diaria(W, a) { const d = diaDe(a.t); if (W.dia != d) { W.dia = d; W.dd = []; W.dch = W.ch } const p = pedidosDe(d, W.dch || 0)[a.n]; if (!p || W.dd.includes(a.n) || !tem(W, p[0])) return 0; tira(W, p[0]); poe(W, p[1]); a.out = p[1]; W.dd.push(a.n); ganha(W, 0, 40 * (W.ch + 1)); ganha(W, 1, 40 * (W.ch + 1)); return 1 },
  entra(W, a) { const id = 'd' + a.n; if (a.n > W.ch + 1 || W.scn.includes(id)) return 0; cena(W, id); return 1 },
  pzabre(W, a) { if (!PZ[a.id] || W.pz[a.id]) return 0; W.pz[a.id] = { s: PZ[a.id].ini(solDe(a.id, W.seed)), t: a.t, d: 0 }; return 1 },
  pz(W, a) { const z = W.pz[a.id]; if (!z || z.ok) return 0; PZ[a.id].move(z.s, solDe(a.id, W.seed), a.r, a.m, a.t); if (z.s.fim) { z.ok = 1; cena(W, a.id); const nv = DECK.findIndex(d => d.pz.includes(a.id)) + 1; ganha(W, 0, 120 * nv); ganha(W, 1, 120 * nv); W.cont['i'] = 0 } return 1 },
  dica(W, a) { const z = W.pz[a.id]; if (!z || z.d > 2 || a.t - z.t < [3, 7, 12][z.d] * 6e4) return 0; z.d++; return 1 },
  chefe(W, a, g) { if (a.n > W.ch + 1) return 0; a.out = { liga: 6 * a.n, [a.n > 2 ? 'cristal' : 'sucata']: 15, nucleo: a.n > 3 ? 5 : 0 }; if (!a.out.nucleo) delete a.out.nucleo; poe(W, a.out); ganha(W, 0, 200 * a.n); ganha(W, 1, 200 * a.n); if (a.n == W.ch + 1) { W.ch = a.n; cena(W, 'b' + a.n) } return 1 },
  desce(W, a) { if (a.n <= W.duto) return 0; W.duto = a.n; return 1 },
  voto(W, a) { if (W.ch < 5 || W.fim) return 0; W.voto[a.r] = a.op; if (W.voto[0] && W.voto[0] == W.voto[1]) { W.fim = W.voto[0]; cena(W, 'fim' + W.fim) } return 1 }
};
const progMissao = (W, id, i) => { const q = Q[id][i]; if (q[2]) { const [k, n] = q[2], v = k == 'duto' ? W.duto : (W.cont[k] || 0) - (i ? W.cont['i' + k] || 0 : 0); return [Math.min(v, n), n] } const t = Object.entries(q[1]); return [t.filter(([k, n]) => (W.inv[k] || 0) >= n).length, t.length] };
const podeMissao = (W, id, i) => { const [a, b] = progMissao(W, id, i); return a >= b };
const aplica = (W, a) => { const f = A[a.k]; if (!f || (a.r !== 0 && a.r !== 1)) return 0; const ok = f(W, a, RNG(a.s | 0)); if (ok) W.rev++; return ok };
