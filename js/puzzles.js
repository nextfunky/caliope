// Puzzles da Calíope. Cada um: gen(rng) -> solução/fase fixa (igual nos dois aparelhos),
// ini(sol) -> estado, move(st,sol,papel,jogada,agora) muda o estado, ok(st,sol), ver(st,sol,papel) -> HTML.
// papel 0 = Engenharia, papel 1 = Biologia. Cada papel só vê a sua metade.
const RNG = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const hashS = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
const ri = (g, n) => Math.floor(g() * n), sh = (g, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(g, i + 1);[a[i], a[j]] = [a[j], a[i]] } return a };
const bt = (m, t, c = '') => `<button class="pb ${c}" data-m='${JSON.stringify(m)}'>${t}</button>`;
const trava = (st, t) => { st.erros = (st.erros || 0) + 1; st.ate = t + 15000 };
const confirma = st => `<div class="lin">${bt(['ok'], 'Confirmar', 'forte')}</div><p class="aviso" data-ate="${st.ate || 0}"></p>`;

const perms = n => { const r = [], a = [], u = []; (function f() { if (a.length == n) { r.push([...a]); return } for (let i = 0; i < n; i++)if (!u[i]) { u[i] = 1; a.push(i); f(); a.pop(); u[i] = 0 } })(); return r };

const ordem = (n, quem, lugar) => ({
  gen(g) {
    const nm = sh(g, quem).slice(0, n), todas = perms(n), sol = todas[ri(g, todas.length)], P = []; // p[quem]=posição
    for (let a = 0; a < n; a++) {
      P.push([`${nm[a]} não está em nenhuma das pontas.`, p => p[a] > 0 && p[a] < n - 1]);
      P.push([`${nm[a]} está em ${lugar} de número ${sol[a] % 2 ? 'par' : 'ímpar'}.`, p => p[a] % 2 == sol[a] % 2]);
      for (let b = 0; b < n; b++)if (a != b) {
        P.push([`${nm[a]} está em algum lugar à esquerda de ${nm[b]}.`, p => p[a] < p[b]]);
        P.push([`${nm[a]} não é vizinho de ${nm[b]}.`, p => Math.abs(p[a] - p[b]) > 1]);
        const d = Math.abs(sol[a] - sol[b]); if (d > 1 && a < b) P.push([`Entre ${nm[a]} e ${nm[b]} há exatamente ${d - 1} ${d == 2 ? 'lugar' : 'lugares'}.`, p => Math.abs(p[a] - p[b]) == d]);
        for (let c = b + 1; c < n; c++)if (c != a) P.push([`${nm[a]} está entre ${nm[b]} e ${nm[c]}, não necessariamente ao lado.`, p => (p[a] - p[b]) * (p[a] - p[c]) < 0]);
      }
    }
    let c = todas, usa = []; for (const k of sh(g, P.filter(k => k[1](sol)))) { const d = c.filter(k[1]); if (d.length < c.length) { usa.push(k); c = d } if (c.length == 1) break }
    for (const k of [...usa]) { const r = usa.filter(x => x != k); if (todas.filter(p => r.every(x => x[1](p))).length == 1) usa = r }
    return { nm, sol, pistas: usa.map(k => k[0]), n };
  },
  ini: s => ({ v: Array(s.n).fill(-1) }),
  move(st, s, r, m, t) { if (m[0] == 'p') { let x = st.v[m[1]]; do { x++; if (x >= s.n) x = -1 } while (x >= 0 && st.v.includes(x)); st.v[m[1]] = x } else if (m[0] == 'ok' && !(st.ate > t)) { if (this.ok(st, s)) st.fim = 1; else trava(st, t) } },
  ok: (st, s) => s.sol.every((p, a) => st.v[p] == a),
  ver: (st, s, r) => `<p>Descubram quem está em cada ${lugar}. Toque num lugar para trocar o nome. Os dois mexem na mesma fila, mas as anotações de cada um são diferentes.</p><div class="fila">${st.v.map((x, i) => bt(['p', i], `<small>${i + 1}</small>${x < 0 ? '?' : s.nm[x]}`)).join('')}</div><h3>Suas anotações</h3><ul>${s.pistas.filter((_, i) => i % 2 == r).map(p => `<li>${p}</li>`).join('')}</ul>${confirma(st)}`,
  dicas: s => ['Juntem todas as anotações num papel só. Nenhuma sobra e nenhuma mente.', 'Comecem pela pista de distância exata ou de ponta: ela deixa poucas opções.', `Um lugar certo: ${s.nm[s.sol.indexOf(0)]} está no número 1.`]
});

const CORF = { vermelho: '#d8433b', azul: '#4b7bd8', amarelo: '#e8c645', branco: '#eee', preto: '#333' }, CN = Object.keys(CORF);
const cont = (w, c) => w.filter(x => x == c).length, ult = (w, c) => w.lastIndexOf(c), pri = (w, c) => w.indexOf(c);
const REGRAS = [
  ['Se houver mais de um fio vermelho, corte o último vermelho.', (w, n) => cont(w, 'vermelho') > 1, (w) => ult(w, 'vermelho')],
  ['Se não houver fio azul, corte o segundo fio.', (w) => !cont(w, 'azul'), () => 1],
  ['Se o último fio for branco, corte o primeiro fio.', w => w[w.length - 1] == 'branco', () => 0],
  ['Se o número de série for ímpar e houver fio preto, corte o primeiro preto.', (w, n) => n % 2 && cont(w, 'preto'), w => pri(w, 'preto')],
  ['Se houver exatamente um amarelo, corte o fio logo depois dele (se for o último, corte o próprio amarelo).', w => cont(w, 'amarelo') == 1, w => Math.min(w.length - 1, pri(w, 'amarelo') + 1)],
  ['Se houver mais azuis do que vermelhos, corte o último azul.', w => cont(w, 'azul') > cont(w, 'vermelho'), w => ult(w, 'azul')],
  ['Se o primeiro e o último fio tiverem a mesma cor, corte o terceiro.', w => w[0] == w[w.length - 1], () => 2],
  ['Se a soma dos dois algarismos do número de série passar de 9, corte o quarto fio.', (w, n) => Math.floor(n / 10) + n % 10 > 9, () => 3]];
const fase = (s, f, t) => { const g = RNG(s + f * 977 + t * 7919), w = Array.from({ length: 5 + (f > 1) }, () => CN[ri(g, 5)]), n = 10 + ri(g, 90), rs = sh(g, REGRAS.map((_, i) => i)).slice(0, 5); const k = rs.find(i => REGRAS[i][1](w, n)); return { w, n, rs, c: k == null ? w.length - 1 : REGRAS[k][2](w, n) } };
const fios = {
  gen: g => ({ s: ri(g, 1e9) }), ini: () => ({ f: 0, t: 0 }),
  move(st, s, r, m) { if (m[0] != 'c' || st.f % 2 != r || st.f > 4) return; if (m[1] == fase(s.s, st.f, st.t).c) { if (++st.f > 4) st.fim = 1 } else { st.f = 0; st.t++; st.erros = (st.erros || 0) + 1 } },
  ok: st => st.f > 4,
  ver(st, s, r) { const q = fase(s.s, Math.min(4, st.f), st.t), topo = `<p>Painel ${Math.min(5, st.f + 1)} de 5. Um corte errado religa tudo desde o primeiro.</p>`; return topo + (st.f % 2 == r ? `<p>Você está com os <b>fios</b>. Descreva para sua dupla, de cima para baixo.</p><p class="num">Nº de série ${q.n}</p><div class="fios">${q.w.map((c, i) => bt(['c', i], `<i style="background:${CORF[c]}"></i><span>${c}</span>`)).join('')}</div>` : `<p>Você está com o <b>manual</b>. Leia na ordem: vale a <b>primeira</b> regra que servir.</p><ol>${q.rs.map(i => `<li>${REGRAS[i][0]}</li>`).join('')}<li>Se nada acima servir, corte o último fio.</li></ol>`) },
  dicas: () => ['Quem tem os fios fala as cores de cima para baixo e o número de série antes de qualquer corte.', 'A ordem das regras importa. Se a primeira serve, ignore todas as outras, mesmo que também sirvam.', 'Quem lê o manual deve pedir: quantos de cada cor, qual é o primeiro, qual é o último, e o número.']
};

const CAP = [16, 9, 7];
const tanques = {
  gen: () => ({}), ini: () => ({ v: [16, 0, 0], n: 0 }),
  move(st, s, r, m) { if (m[0] == 'z') { st.v = [16, 0, 0]; st.n = 0; return } const [, a, b] = m; if (a == b || (a < 2 ? 0 : 1) != r && !(a == 1 && r == 1)) return; const q = Math.min(st.v[a], CAP[b] - st.v[b]); if (!q) return; st.v[a] -= q; st.v[b] += q; st.n++; if (this.ok(st)) st.fim = 1 },
  ok: st => st.v[0] == 8 && st.v[1] == 8,
  ver(st, s, r) { const N = ['Grande', 'Médio', 'Pequeno'], meus = r ? [1, 2] : [0, 1]; return `<p>A bomba só para quando um tanque enche ou o outro seca. ${r ? 'Você sabe as <b>capacidades</b> e o <b>objetivo</b>, mas não vê os níveis.' : 'Você vê os <b>níveis</b>, mas não sabe as capacidades nem o objetivo.'}</p><div class="tqs">${N.map((n, i) => `<div><div class="tq"><i style="height:${r ? 0 : st.v[i] / 16 * 100}%"></i><b>${r ? 'cabe ' + CAP[i] : st.v[i]}</b></div>${n}</div>`).join('')}</div>${r ? '<p class="num">Objetivo: 8 litros no Grande e 8 no Médio</p>' : ''}<div class="lin">${meus.flatMap(a => [0, 1, 2].filter(b => b != a).map(b => bt(['d', a, b], `${N[a]} → ${N[b]}`))).join('')}</div><p>Transferências: ${st.n}</p><div class="lin">${bt(['z'], 'Devolver tudo ao Grande')}</div>` },
  dicas: () => ['O Pequeno é a medida de vocês. Encham, esvaziem no Grande e repitam.', 'Um ciclo que funciona: Grande → Médio, Médio → Pequeno, Pequeno → Grande, e o resto do Médio vai para o Pequeno.', 'Dá para resolver em 15 transferências. As três primeiras são: Grande → Médio, Médio → Pequeno, Pequeno → Grande.']
};

const LN = 8, DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const labirinto = {
  gen: g => ({ m: [0, 1].map(() => { const ab = Array.from({ length: LN * LN }, () => 0), vis = Array(LN * LN).fill(0), pilha = [0]; vis[0] = 1; while (pilha.length) { const c = pilha[pilha.length - 1], x = c % LN, y = c / LN | 0, o = sh(g, [0, 1, 2, 3]).find(d => { const X = x + DIR[d][0], Y = y + DIR[d][1]; return X >= 0 && Y >= 0 && X < LN && Y < LN && !vis[Y * LN + X] }); if (o == null) { pilha.pop(); continue } const n = (y + DIR[o][1]) * LN + x + DIR[o][0]; ab[c] |= 1 << o; ab[n] |= 1 << (o + 2) % 4; vis[n] = 1; pilha.push(n) } return ab }) }),
  ini: () => ({ p: [0, 0], b: [0, 0] }),
  move(st, s, r, m) { const c = st.p[r]; if (m[0] != 'a' || c == LN * LN - 1) return; if (s.m[r][c] >> m[1] & 1) st.p[r] = c + DIR[m[1]][1] * LN + DIR[m[1]][0]; else { st.p[r] = 0; st.b[r]++ } if (this.ok(st)) st.fim = 1 },
  ok: st => st.p.every(x => x == LN * LN - 1),
  ver(st, s, r) { const o = s.m[1 - r], cel = (i, mapa) => { const a = mapa ? o[i] : 15, w = (d, l) => a >> d & 1 ? '' : `border-${l}-color:#e0457b;`; return `<i style="${mapa ? w(0, 'top') + w(1, 'right') + w(2, 'bottom') + w(3, 'left') : ''}">${i == LN * LN - 1 ? '◆' : !mapa && st.p[r] == i ? '●' : mapa && !i ? '▸' : ''}</i>` }, grade = mp => `<div class="lab ${mp ? 'mp' : ''}">${Array.from({ length: LN * LN }, (_, i) => cel(i, mp)).join('')}</div>`; return `<p>Você anda no escuro. As paredes do <b>seu</b> caminho só aparecem no mapa da sua dupla, e vice-versa. Bater numa parede devolve você ao início.</p><h3>Sua posição (batidas: ${st.b[r]})</h3>${grade(0)}<div class="dpad">${['↑', '→', '↓', '←'].map((t, d) => bt(['a', d], t, 'd' + d)).join('')}</div><h3>Mapa da sua dupla</h3>${grade(1)}<p>${st.p[1 - r] == LN * LN - 1 ? 'Sua dupla já chegou.' : 'Sua dupla ainda está andando.'}</p>` },
  dicas: () => ['Um de cada vez. Quem anda diz em que linha e coluna está antes de cada passo.', 'Quem tem o mapa deve achar o caminho de trás para a frente, a partir do losango.', 'Anotem os passos certos: depois de uma batida vocês refazem o começo de cabeça.']
};

const GREGO = ['α', 'β', 'γ', 'δ', 'ε', 'ζ'];
const soma = {
  gen(g) {
    let c = []; (function f(a) { if (a.length == 6) { c.push(a); return } for (let i = 1; i < 10; i++)if (!a.includes(i)) f([...a, i]) })([]); const sol = c[ri(g, c.length)], ps = [];
    while (c.length > 1) { const [a, b, d] = sh(g, [0, 1, 2, 3, 4, 5]), q = ri(g, 4), [A, B, D] = [a, b, d].map(i => GREGO[i]); const k = q == 0 ? [`${A} + ${B} + ${D} = ${sol[a] + sol[b] + sol[d]}`, p => p[a] + p[b] + p[d] == sol[a] + sol[b] + sol[d]] : q == 1 ? [`${A} × ${B} = ${sol[a] * sol[b]}`, p => p[a] * p[b] == sol[a] * sol[b]] : q == 2 ? [`${A} + ${B} é ${sol[a] + sol[b] > sol[d] * 2 ? 'maior que' : sol[a] + sol[b] == sol[d] * 2 ? 'igual a' : 'menor que'} 2 × ${D}`, p => Math.sign(p[a] + p[b] - 2 * p[d]) == Math.sign(sol[a] + sol[b] - 2 * sol[d])] : [`A diferença entre ${A} e ${B} é ${Math.abs(sol[a] - sol[b])}`, p => Math.abs(p[a] - p[b]) == Math.abs(sol[a] - sol[b])]; const d2 = c.filter(k[1]); if (d2.length < c.length && (d2.length > c.length / 40 || c.length < 60)) { ps.push(k[0]); c = d2 } }
    return { sol, ps };
  },
  ini: () => ({ v: [1, 1, 1, 1, 1, 1] }),
  move(st, s, r, m, t) { if (m[0] == 'v' && m[1] % 2 == r) st.v[m[1]] = (st.v[m[1]] + m[2] + 8) % 9 + 1; else if (m[0] == 'ok' && !(st.ate > t)) { if (this.ok(st, s)) st.fim = 1; else trava(st, t) } },
  ok: (st, s) => st.v.every((x, i) => x == s.sol[i]),
  ver: (st, s, r) => `<p>Seis reatores, cada um com uma pressão <b>diferente</b> de 1 a 9. Você controla três deles; sua dupla, os outros.</p><div class="reat">${st.v.map((x, i) => `<div><b>${GREGO[i]}</b>${i % 2 == r ? bt(['v', i, 1], '+') : ''}<span>${x}</span>${i % 2 == r ? bt(['v', i, -1], '−') : '<small>dupla</small>'}</div>`).join('')}</div><h3>Seus medidores</h3><ul>${s.ps.filter((_, i) => i % 2 == r).map(p => `<li>${p}</li>`).join('')}</ul>${confirma(st)}`,
  dicas: s => ['Leiam todos os medidores em voz alta e anotem. Multiplicação é a pista mais forte: poucos pares servem.', 'Lembrem que nenhum valor se repete. Isso elimina quase tudo depois do primeiro reator certo.', `Um valor certo: ${GREGO[2]} = ${s.sol[2]}.`]
};

const luzes = {
  gen(g) { let b, v; const viz = Array(8).fill(0); do { b = Array.from({ length: 8 }, () => sh(g, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3)); v = Array(8).fill(1); const ap = sh(g, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 5); ap.forEach(i => b[i].forEach(l => v[l] ^= 1)); var sol = ap } while (v.filter(x => !x).length < 4 || new Set(b.map(x => [...x].sort().join())).size < 8); return { b, v, sol } },
  ini: s => ({ v: [...s.v], n: 0 }),
  move(st, s, r, m) { if (m[0] == 'z') { st.v = [...s.v]; st.n = 0; return } if (m[0] != 'b' || (m[1] < 4 ? 0 : 1) != r) return; s.b[m[1]].forEach(l => st.v[l] ^= 1); st.n++; if (this.ok(st)) st.fim = 1 },
  ok: st => st.v.every(x => x),
  ver: (st, s, r) => `<p>Acendam as oito lâmpadas. Cada botão inverte três. Você vê só as lâmpadas ${r ? '1 a 4' : '5 a 8'}; sua dupla vê as outras.</p><div class="lamps">${st.v.map((x, i) => `<div class="${(i < 4) == !!r ? (x ? 'on' : 'off') : 'nv'}">${i + 1}</div>`).join('')}</div><h3>Seus botões</h3><div class="fila">${[0, 1, 2, 3].map(i => bt(['b', i + r * 4], 'ABCDEFGH'[i + r * 4])).join('')}</div><p>Apertos: ${st.n}</p><div class="lin">${bt(['z'], 'Voltar ao começo')}</div>`,
  dicas: s => ['Apertem um botão por vez, e cada um diz quais das suas lâmpadas mudaram. Façam uma tabela dos oito botões.', 'Apertar o mesmo botão duas vezes não muda nada. Então cada botão é usado uma vez ou nenhuma, e a ordem não importa.', `Partindo do começo, estes dois fazem parte de uma solução: ${s.sol.slice(0, 2).map(i => 'ABCDEFGH'[i]).join(' e ')}.`]
};

const FRASE = 'QUEM ACORDA MORRE SOZINHO', DESL = 7, AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const glifo = b => `<svg class="gl" viewBox="0 0 5 5" shape-rendering="crispEdges">${Array.from({ length: 15 }, (_, i) => b >> i & 1 ? [`<rect x="${i % 3}" y="${i / 3 | 0}" width="1" height="1"/>`, i % 3 < 2 ? `<rect x="${4 - i % 3}" y="${i / 3 | 0}" width="1" height="1"/>` : ''].join('') : '').join('')}</svg>`;
const norm = s => s.toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '');
const cifra = {
  gen(g) { const ls = [...new Set(FRASE.replace(/ /g, ''))], falsas = sh(g, [...AZ].filter(c => !ls.includes(c))).slice(0, 4), todos = sh(g, [...ls, ...falsas]), gs = new Set(); while (gs.size < todos.length) { const b = ri(g, 32768); let n = 0; for (let i = 0; i < 15; i++)n += b >> i & 1; if (n > 5 && n < 11) gs.add(b) } const t = [...gs].map((b, i) => [b, AZ[(AZ.indexOf(todos[i]) - DESL + 26) % 26], todos[i]]); return { t } },
  ini: () => ({}),
  move(st, s, r, m, t) { if (m[0] == 'txt' && !(st.ate > t)) { st.tent = String(m[1]).slice(0, 40); if (norm(st.tent) == norm(FRASE)) st.fim = 1; else trava(st, t) } },
  ok: st => st.fim,
  ver: (st, s, r) => `<p>${r ? 'Sua dupla está diante de uma frase riscada na parede. Você tem parte do alfabeto e uma nota.' : 'Uma frase riscada na parede com a unha. Você tem parte do alfabeto.'}</p>${r ? '<p class="num">“Avance cada letra tantas casas quantas foram as duplas antes de vocês. Depois do Z vem o A.”</p>' : `<div class="frase">${FRASE.split(' ').map(p => `<span>${[...p].map(c => glifo(s.t.find(x => x[2] == c)[0])).join('')}</span>`).join('')}</div>`}<h3>Sua parte do alfabeto</h3><div class="alf">${s.t.filter((_, i) => i % 2 == r).map(x => `<div>${glifo(x[0])}<b>${x[1]}</b></div>`).join('')}</div><div class="lin"><input id="pztxt" maxlength="40" autocomplete="off" placeholder="A frase decifrada" aria-label="A frase decifrada"><button class="pb forte" data-txt="pztxt">Dizer</button></div>${st.tent ? `<p>Última tentativa: ${st.tent.replace(/[&<>"']/g, '')}</p>` : ''}<p class="aviso" data-ate="${st.ate || 0}"></p>`,
  dicas: () => ['Deem apelidos aos símbolos (“caranguejo”, “coroa”) e montem primeiro a frase errada, letra por letra.', 'Nos túmulos do jardim havia os números das duplas. Vocês são a oitava.', 'Avancem 7 letras: J vira Q, N vira U. A primeira palavra é QUEM.']
};

const GS = 7, traca = (sol, or) => { let x = 0, y = sol.y0, d = 1; const c = [], v = new Set(); for (let i = 0; i < 200; i++) { if (x < 0 || y < 0 || x >= GS || y >= GS) break; c.push(y * GS + x); const k = y * GS + x + '/' + d; if (v.has(k)) break; v.add(k); const m = sol.m.indexOf(y * GS + x); if (m >= 0) d = or[m] ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d]; x += DIR[d][0]; y += DIR[d][1] } return c }; // 0 '/', 1 '\'
const laser = {
  gen(g) { for (; ;) { const m = sh(g, Array.from({ length: 49 }, (_, i) => i)).slice(0, 14), y0 = ri(g, GS), or = m.map(() => ri(g, 2)), s = { m, y0 }, c = traca(s, or), esp = [...new Set(c.filter(x => m.includes(x)))]; if (esp.length < 7 || c.length > 120) continue; const livre = [...new Set(c.filter(x => !m.includes(x)))]; if (livre.length < 12) continue; const al = [3, 7, livre.length - 1].map(i => livre[i]); const o0 = or.map(x => ri(g, 2)); const c0 = traca(s, o0); if (al.some(a => c0.includes(a))) continue; return { ...s, al, or, o0, esp } } },
  ini: s => ({ o: [...s.o0], n: 0 }),
  move(st, s, r, m) { if (m[0] != 'g' || m[1] % 2 != r) return; st.o[m[1]] ^= 1; st.n++; if (this.ok(st, s)) st.fim = 1 },
  ok(st, s) { const c = traca(s, st.o); return s.al.every(a => c.includes(a)) },
  ver(st, s, r) { const c = traca(s, st.o); return `<p>O feixe entra pela linha ${s.y0 + 1}, da esquerda para a direita. ${r ? 'Você vê os três <b>cristais</b> que ele precisa atravessar, mas não vê a luz.' : 'Você vê a <b>luz</b>, mas não sabe onde ela deve passar.'} Toque nos seus espelhos (claros) para girar.</p><div class="las">${Array.from({ length: 49 }, (_, i) => { const k = s.m.indexOf(i), luz = !r && c.includes(i), cr = r && s.al.includes(i); return k >= 0 ? `<button class="pb ${k % 2 == r ? '' : 'nv'} ${luz ? 'luz' : ''}" data-m='["g",${k}]' aria-label="Espelho">${st.o[k] ? '╲' : '╱'}</button>` : `<i class="${luz ? 'luz' : ''} ${cr ? 'cr' : ''}">${cr ? '◆' : ''}</i>` }).join('')}</div><p>Falem por linha e coluna, contando de cima e da esquerda. Giros: ${st.n}</p>` },
  dicas: s => ['Quem vê os cristais diz linha e coluna dos três. Quem vê a luz diz em que espelho ela bate primeiro.', 'Resolvam um espelho de cada vez, seguindo a luz. Espelho que a luz não toca não importa.', `O primeiro cristal do caminho fica na linha ${(s.al[0] / GS | 0) + 1}, coluna ${s.al[0] % GS + 1}.`]
};

const seqC = (s, f, t) => { const g = RNG(s + f * 31 + t * 7717); return Array.from({ length: 6 + f * 2 }, () => ri(g, 6)) };
const VOZ = ['Dó', 'Mi', 'Sol', 'Ré', 'Fá', 'Lá'];
const coro = {
  gen: g => ({ s: ri(g, 1e9) }), ini: () => ({ f: 0, t: 0, i: 0 }),
  move(st, s, r, m) { if (m[0] != 'n' || (m[1] < 3 ? 0 : 1) != r || st.f > 2) return; let q = seqC(s.s, st.f, st.t); if (st.f == 1) q = [...q].reverse(); if (st.f == 2) q = q.map(x => (x + 3) % 6); if (q[st.i] == m[1]) { if (++st.i == q.length) { st.i = 0; if (++st.f > 2) st.fim = 1 } } else { st.i = 0; st.t++; st.erros = (st.erros || 0) + 1 } },
  ok: st => st.f > 2,
  ver(st, s, r) { const f = Math.min(2, st.f), q = seqC(s.s, f, st.t); return `<p>Estrofe ${f + 1} de 3. O Coro escreve a melodia dividida: você lê só as posições ${r ? 'pares' : 'ímpares'}. Cada um canta as suas três notas, na ordem certa, um de cada vez.</p><p class="num">${['Cantem na ordem escrita.', r ? 'Sua nota diz: “do fim para o começo”.' : 'Sua dupla sabe como ler esta estrofe.', r ? 'Sua dupla sabe como ler esta estrofe.' : 'Sua nota diz: troquem Dó com Ré, Mi com Fá, Sol com Lá.'][f]}</p><div class="fila mel">${q.map((n, i) => `<span>${i % 2 == r ? VOZ[n] : '?'}<small>${i + 1}</small></span>`).join('')}</div><div class="fila">${[0, 1, 2].map(k => bt(['n', k + r * 3], VOZ[k + r * 3], 'forte')).join('')}</div><p>Notas certas: ${st.i} de ${q.length}. Um erro muda a melodia.</p>` },
  dicas: () => ['Antes da primeira nota, escrevam a melodia inteira juntos, alternando quem dita.', 'Na segunda estrofe, Biologia sabe a regra. Na terceira, quem sabe é Engenharia.', 'Na terceira: onde está escrito Dó, cantem Ré; onde está Ré, cantem Dó. O mesmo para Mi/Fá e Sol/Lá.']
};

const PZ = {
  casulos: { t: 'A fila dos casulos', ...ordem(5, ['Aurélio', 'Brígida', 'Caetano', 'Dalva', 'Elói', 'Firmina'], 'casulo') },
  fios: { t: 'A porta que não quer abrir', ...fios },
  tanques: { t: 'Água para duas bocas', ...tanques },
  labirinto: { t: 'O jardim no escuro', ...labirinto },
  reatores: { t: 'Seis reatores', ...soma },
  luzes: { t: 'Oito luzes de freio', ...luzes },
  cifra: { t: 'A frase na parede', ...cifra },
  laser: { t: 'O leitor de cristais', ...laser },
  melodia: { t: 'Cantar com o Coro', ...coro },
  duplas: { t: 'Sete duplas e uma', ...ordem(7, ['Alma', 'Breno', 'Cícero', 'Dora', 'Elias', 'Flora', 'Gil', 'Helena'], 'leito') }
};
const SOLC = {}; const solDe = (id, seed) => SOLC[id + seed] ||= PZ[id].gen(RNG(hashS(id + seed)));
if (typeof module != 'undefined') module.exports = { PZ, solDe, RNG, CAP, traca, fase, seqC };
