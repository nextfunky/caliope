// Pixel art feita em código: cada sprite é um desenho em letras, metade espelhada.
const TS = 16;
const novoCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
const pinta = (linhas, pal, espelha = true) => { const L = linhas.map(l => espelha ? l + [...l].reverse().join('') : l), c = novoCv(L[0].length, L.length), x = c.getContext('2d'); L.forEach((l, j) => [...l].forEach((k, i) => { if (k != '.' && pal[k]) { x.fillStyle = pal[k]; x.fillRect(i, j, 1, 1) } })); return c };
const vira = s => { const c = novoCv(s.width, s.height), x = c.getContext('2d'); x.scale(-1, 1); x.drawImage(s, -s.width, 0); return c };
const clareia = s => { const c = novoCv(s.width, s.height), x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return c };

const CABF = ['..kkkk', '.khhhh', 'khhhhh', 'khhhss', 'khsses', 'khssss', '.kssss', '..kkss'], CABB = ['..kkkk', '.khhhh', 'khhhhh', 'khhhhh', 'khhhhh', 'khhhhh', '.khhhh', '..kkhh'];
const TRONF = ['.kcccl', 'kccccl', 'ksccdd', 'kskccc', '.kkddd'];
const LADO = ['..kkkkkk....', '.khhhhhhk...', 'khhhhhhhhk..', 'khhhhssssk..', 'khhhssesek..', 'khhssssssk..', '.kkssssskk..', '...kkssk....', '..kccccck...', '..kcclcck...', '..kccscck...', '..kccskck...', '..kdddddk...'];
const boneco = ([h, s, c]) => { // cabelo, pele, roupa -> {baixo,cima,lado,lado2}[quadro]
  const esc = (x, f) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(x.slice(i, i + 2).padEnd(2, x[i]), 16) * f)).toString(16).padStart(2, '0')).join('');
  const cheio = x => x.length == 4 ? '#' + [...x.slice(1)].map(a => a + a).join('') : x; h = cheio(h); s = cheio(s); c = cheio(c);
  const pal = { k: '#11161b', h, s, c, l: esc(c, 1.35), d: esc(c, .62), e: '#14181c', b: '#2b2a33' };
  const corpo = [pinta([...CABF, ...TRONF], pal), pinta([...CABB, ...TRONF], pal), pinta(LADO, pal, false)], out = [];
  corpo.forEach((b, v) => { out[v] = [0, 1, 2].map(f => { const cv = novoCv(12, 16), x = cv.getContext('2d'); x.drawImage(b, 0, f ? 1 : 0); const perna = (px, a) => { x.fillStyle = pal.k; x.fillRect(px - 1, 13, 4, 3 - a); x.fillStyle = pal.d; x.fillRect(px, 13, 2, 2 - a); x.fillStyle = pal.b; x.fillRect(px, 15 - a, 2, 1) }; if (v < 2) { perna(3, f == 1 ? 1 : 0); perna(7, f == 2 ? 1 : 0) } else { perna(f == 1 ? 2 : 4, f == 2 ? 1 : 0); perna(f == 1 ? 6 : 5, 0) } return cv }) });
  out[3] = out[2].map(vira); return out };

const PALE = { k: '#0d0f14', a: '#b9c7c4', b: '#7c908f', c: '#4b5d60', r: '#e0457b', w: '#ffffff', g: '#5f8a4f', h: '#3a5c38', o: '#c9783f', p: '#3d2b4f', q: '#6b4b85', y: '#f2d14e', m: '#8d98a0', n: '#566069' };
const MON = {
  sonambulo: ['..kkkk', '.kaaaa', 'kaaaaa', 'kakkaa', 'kaaaaa', '.kaakk', '..kkaa', '.kbbbb', 'kabbbb', 'kakbbb', 'ka.kbb', 'kk.kbb', '..kcck', '..kcck', '..kkkk'],
  cria: ['......', '.k..kk', 'kqkkqq', '.kqqqq', 'kqqryq', '.kqqqq', 'kqkqqk', 'k.kkk.'],
  raiz: ['...k..', '..kgkk', '.kggkg', '..kkgg', '.kgggg', 'kggrrk', 'kgrwrk', 'kggrrk', '.kgggg', 'khkggg', 'kh.khh', '.k.khk', '...kk.'],
  drone: ['.....k', '..kkkm', '.kmmmm', 'kmnnnn', 'kmnyyy', 'kmnyww', 'kmnyyy', '.kmnnn', '..kkkk', '.k.kn.', '.k..k.'],
  bruto: ['....kkkk', '..kkbbbb', '.kbbaaaa', '.kbakkaa', 'kkbaaaaa', 'kobbakkk', 'koobbaaa', 'kooooboo', 'kbkooooo', 'kbkooooo', 'kbkkoooo', 'kak.kooo', 'kk..kcck', '....kcck', '....kkkk'],
  vulto: ['...kkk', '..kppp', '.kpppp', '.kpwpp', '.kpppp', 'kppppp', 'kpkppp', 'kp.kpp', 'k..kpp', '...kpk', '....k.']
};
const CHEFE = [
  ['......kkkk', '.....kwwww', '.....kwwrr', '.....kwwrr', '....kkwwww', '...kaaaaaa', '..kakwakka', '..kakwayya', '.kakkwakka', '.kak.kaaaa', 'kakk.kwwww', 'kk..kwwwww', 'kk..kwwwrw', '...kwwwrrr', '...kwwwwrw', '..kwwwwwww', '..kkkkkkkk'],
  ['..r....r..', '.rrr..rrrk', '..rkkkkyyy', '...kgggyyy', '..kgggggyy', '.rkgkggggg', 'rrrkhgggkk', '.rkgghgggg', 'k.kgghhggg', 'gkkggghhgg', 'kggk.kghhg', '.kk..kgghh', '....kggggh', '..kkgkgggg', '.kggk.kggk', 'kgkk.kgkkg', 'kk...kk.kk'],
  ['...kkkkkkk', '..konnnnnn', '.konnnnnnn', '.konkkkkkk', 'konkyoooyo', 'konkoyyyyy', 'konkyywwwy', 'konkoyyyyy', 'konkkkkkkk', 'konnnknknk', 'konnnnnnnn', 'kkonnnnnnn', 'mkkkkkkkkk', 'mmk.kmmk..', 'kkk.kmmk..', '...kkmmkk.'],
  ['.....k....', '..k.kak.kk', '.kakkakkaa', '.kakaaaaaa', '..kaakkaaa', '..kakwwkaa', '.kkakwrkaa', 'kaaaakkaaa', '.kkaaaaaka', '..kaaaaakw', '.kqaaaakwk', 'kqqkaaaaak', 'kqqkkaaaaa', '.kqqqkaaaa', '..kqqqkkaa', '...kkqqqkk', '.....kkkkk'],
  ['....kkkkkk', '..kkrrrrrr', '.krrqqqrrr', 'krrqkkqrrq', 'krqkwwkqqk', 'krqkwkkqqk', 'krrqkkqrrq', 'krrrqqrrrr', 'krkrrrrkkk', 'krrrrkkwkw', 'kqrrkkkkkk', 'kqrrrkwkwk', '.kqrrrkkkk', '.kqqrrrrrr', 'k.kqqrrqqr', 'rk.kqkqkkq', 'kk..k.k..k']
];
// temas: piso, piso2, parede topo, parede frente, detalhe
const TEMA = {
  hab: ['#3b4a45', '#435650', '#1d2a2b', '#55706a', '#7fb069', .72], d1: ['#33434f', '#3a4d5a', '#141c24', '#4f6c7e', '#8fd6e8', .3], d2: ['#2f3b28', '#37462d', '#121a10', '#4a5f38', '#7fb069', .28], d3: ['#453029', '#4f372e', '#1e1210', '#7a4a36', '#f08a45', .34], d4: ['#3a3c52', '#434660', '#171828', '#62668c', '#bfeee8', .42], d5: ['#4a2036', '#56263f', '#200b18', '#7d3354', '#ff9dbd', .3], du: ['#33363a', '#3a3e43', '#131517', '#50565c', '#c9783f', .2]
};
const assaTiles = (Z) => { // desenha a zona inteira num canvas só
  const [p, p2, t, f, d] = TEMA[Z.tema], c = novoCv(Z.w * TS, Z.h * TS), x = c.getContext('2d'), g = RNG(hashS(Z.id)), R = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h) };
  R(0, 0, c.width, c.height, '#07090b');
  for (let j = 0; j < Z.h; j++)for (let i = 0; i < Z.w; i++) {
    const k = Z.t[j * Z.w + i], X = i * TS, Y = j * TS; if (k == 0) continue;
    if (k == 2) { const baixo = Z.t[(j + 1) * Z.w + i]; if (baixo == 1 || baixo == 3 || baixo == 5) { R(X, Y, 16, 16, f); R(X, Y, 16, 4, t); R(X, Y + 4, 16, 1, d + '55'); R(X, Y + 14, 16, 2, '#00000066'); if (g() < .3) { R(X + 3, Y + 7, 10, 5, '#00000044'); R(X + 4, Y + 8, 2, 1, d); R(X + 8, Y + 8, 4, 1, d + '88') } else if (g() < .25) { R(X + 6, Y + 4, 3, 12, '#00000055'); R(X + 6, Y + 4, 1, 12, d + '55') } } else { R(X, Y, 16, 16, t); if (g() < .2) R(X + 3, Y + 3, 10, 1, f + '66') } continue }
    if (k == 3) { R(X, Y, 16, 16, '#123a45'); R(X + ri(g, 9), Y + ri(g, 14), 6, 1, '#2f7d86'); R(X + ri(g, 10), Y + ri(g, 14), 4, 1, '#1d5661'); if (Z.t[(j - 1) * Z.w + i] != 3) R(X, Y, 16, 3, '#0a2229'); continue }
    R(X, Y, 16, 16, k == 5 ? '#35502f' : g() < .5 ? p : p2);
    if (k == 5) { for (let n = 0; n < 5; n++)R(X + ri(g, 15), Y + ri(g, 14), 1, 2, pickG(g, ['#4f7d4a', '#6a9a55', '#27401f'])) }
    else { R(X, Y, 16, 1, '#ffffff0a'); R(X, Y + 15, 16, 1, '#00000033'); R(X + 15, Y, 1, 16, '#00000033'); const q = g(); if (q < .07) { R(X + 4, Y + 4, 8, 8, '#00000044'); for (let n = 0; n < 3; n++)R(X + 5, Y + 5 + n * 2, 6, 1, d + '44') } else if (q < .12) { R(X + ri(g, 8), Y + ri(g, 8), 5, 2, '#00000055') } else if (q < .16 && Z.tema != 'hab') { R(X + 3, Y + 6, 7, 4, Z.tema == 'd2' ? '#56793f' : '#5a1f2c'); R(X + 7, Y + 9, 5, 3, Z.tema == 'd2' ? '#3d5a2d' : '#45141f') } else if (q < .2 && (Z.tema == 'd2' || Z.tema == 'd5')) { R(X, Y + 7, 16, 2, d + '66'); R(X + 6, Y + 2, 2, 8, d + '44') } }
  } return c };
const pickG = (g, a) => a[ri(g, a.length)];
const obj = {}; // objetos do cenário, 16x16 ou mais
const fazObj = () => {
  const P = { k: '#0d0f14', m: '#8d98a0', n: '#566069', d: '#2b3238', c: '#8fd6e8', w: '#eafcff', r: '#e0457b', o: '#c9783f', y: '#f2d14e', g: '#5f8a4f', h: '#3a5c38', t: '#6d4a33', u: '#4a3022', s: '#a07a55' };
  obj.term = pinta(['..kkkkkk', '.knnnnnn', '.knkkkkk', '.knkcccc', '.knkcwwc', '.knkcccc', '.knkcwww', '.knkkkkk', '.knnnnnn', '..kkkkkk', '...kdddd', '..kddkdd', '..kddddd', '..kkkkkk'], P);
  obj.log = pinta(['........', '..kkkkkk', '.kwwwwww', '.kwmmmmw', '.kwwwwww', '.kwmmmww', '.kwwwwww', '..kkkkkk'], P);
  obj.bau = pinta(['..kkkkkk', '.koooooo', 'kooooooo', 'kkkkkkky', 'ktttttky', 'kttttttt', 'kttttttt', 'kkkkkkkk'], P);
  obj.bauv = pinta(['..kkkkkk', '.kuuuuuu', 'kkkkkkkk', 'kddddddd', 'ktttttkk', 'kttttttt', 'kttttttt', 'kkkkkkkk'], P);
  obj.no = pinta(['......k.', '..k..kck', '.kck.kcw', '.kcckkcw', 'kcwckccw', 'kccckccc', '.knnnnnn', '..kkkkkk'], P);
  obj.pedra = pinta(['...kkkk.', '..kmmmmk', '.kmmnnmm', 'kmnnnnnm', 'knnnddnn', '.kkkkkkk'], P);
  obj.elev = pinta(['kkkkkkkkkk', 'knnnnnnnnn', 'knyyyyyyyy', 'knnnnnnnnn', 'knkkkkkkkk', 'knkmmmmmmk', 'knkmmmmmmk', 'knkmmmmmmk', 'knkmnnnnmk', 'knkmnnnnmk', 'knkmmmmmmk', 'knkmmmmmmk', 'knkmmmmmmk', 'knkmmmmmmk', 'knkmmmmmmk', 'knkkkkkkkk'], P);
  obj.duto = pinta(['kkkkkkkk', 'kmmmmmmm', 'kmkkkkkk', 'kmkddddd', 'kmkkkkkk', 'kmkddddd', 'kmkkkkkk', 'kmkddddd', 'kmkkkkkk', 'kmmmmmmm', 'kkkkkkkk'], P);
  obj.banc = pinta(['..........kk', '.km..kkk.kok', 'kmmk.kyk.kok', 'kkkkkkkkkkkk', 'kssssssssssss'.slice(0, 12), 'kttttttttttt', 'kkkkkkkkkkkk', '.kuk........', '.kuk........', '.kkk........'], P);
  obj.fogao = pinta(['.....kkk', '....kmmm', '...kkkkk', 'kkkkkkkk', 'knnnnnnn', 'knkkkkkk', 'knkooyyo', 'knkoyyyy', 'knkkkkkk', 'knnnnnnn', 'kkkkkkkk'], P);
  obj.mural = pinta(['kkkkkkkk', 'kttttttt', 'ktwwktyy', 'ktwwktyy', 'ktkktttt', 'kttccttw', 'kttccttw', 'kttttttt', 'kkkkkkkk', '.ku.....', '.ku.....', '.kk.....'], P);
  obj.console = pinta(['...kkkkk', '..krrrrr', '.krkkkkk', '.krkrwrr', '.krkrrwr', '.krkkkkk', '..krrrrr', '...kkkkk', '..kddddd', '.kddkdkd', '.kkkkkkk'], P);
  obj.arv = pinta(['....kkkk', '..kkgggg', '.kgggghg', 'kghggggg', 'kggggghg', 'kgghgggg', '.kgggghh', '..kkghgk', '....kkkt', '......kt', '......kt', '.....ktt', '.....kkk'], P);
  obj.caixa = pinta(['kkkkkkkk', 'knnnnnnn', 'knkkkkkk', 'knkmmmmm', 'knkmmkkk', 'knkmmmmm', 'knkkkkkk', 'knnnnnnn', 'kkkkkkkk'], P);
  obj.casulo = pinta(['..kkkk', '.kmmmm', 'kmkkkk', 'kmkccc', 'kmkcwc', 'kmkccc', 'kmkcsc', 'kmkccc', 'kmkccc', 'kmkccc', 'kmkccc', 'kmkkkk', 'kmmmmm', 'kkkkkk'], P);
  obj.lampada = pinta(['.kkk', 'kyyy', 'kyww', 'kyyy', '.kkk', '..kn', '..kn', '..kn', '.kkn', '.kkk'], P);
  obj.fossa = pinta(['..kkkkkk', '.kdddddd', 'kddkkkkk', 'kdkkkkkk', 'kdkkkkkk', 'kddkkkkk', '.kdddddd', '..kkkkkk'], P);
  obj.porta = (() => { const c = novoCv(16, 32), x = c.getContext('2d'); x.fillStyle = '#0d0f14'; x.fillRect(0, 0, 16, 32); x.fillStyle = '#6b747b'; x.fillRect(2, 1, 12, 30); x.fillStyle = '#454d54'; for (let i = 3; i < 30; i += 4)x.fillRect(3, i, 10, 2); x.fillStyle = '#e0457b'; x.fillRect(6, 13, 4, 6); return c })();
};
