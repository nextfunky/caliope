// Regras da conexão da dupla. Um dos aparelhos é o anfitrião: ele aplica as ações, numera e grava no Supabase;
// o outro repete as mesmas ações na mesma ordem. Se o anfitrião sai, o outro assume.
const Rede = {
  modo: null, eu: 0, W: null, sala: null, anf: false, par: null, outros: [], cartao: {}, t0: 0, emit: {}, suja: false, gravando: false, pronta: false, aGravar: 0,
  async liga() { if (!SUPABASE_URL || !SUPABASE_KEY) return 'config'; if (!window.supabase) return 'sem'; this.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false }, realtime: { params: { eventsPerSecond: 20 } } }); return 'ok' },
  async rpc(f, corpo, ultimo) { const r = await fetch(`${SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/rpc/${f}`, { method: 'POST', keepalive: !!ultimo, headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }); if (!r.ok) throw Object.assign(new Error(f + ' ' + r.status), { status: r.status }); return r.json() },
  async entra(cod, papel, aoMudar, aoErro) {
    this.modo = 'dupla'; this.eu = papel; this.cod = cod; this.aoMudar = aoMudar; this.aoErro = aoErro;
    const d = await this.rpc('ler_sala', { p_codigo: cod }); this.W = d?.v == 1 ? d : mundoNovo(hashS(cod + Date.now() + Math.random())); this.nova = !d; this.recebeu = false;
    const J = this.sala = await Canal(this.sb, cod); this.t0 = this.tk = Date.now(); J.presence({ r: papel, h: 0, rv: this.W.rev, ...this.cartao }); this.pronta = true;
    J.on('act', m => { if (this.anf && m.data && m.data.r === 1 - this.eu && this.par?.peer == m.peer) this.aplicaAnf(m.data) });
    J.on('ap', m => { if (this.anf || !m.data || this.par?.peer != m.peer) return; const a = m.data; if (a.rev <= this.W.rev && this.recebeu) return; if (this.recebeu && a.rev == this.W.rev + 1) { const antes = this.W.rev; if (aplica(this.W, a) && this.W.rev == a.rev) { J.presence({ rv: a.rev }); this.aoMudar(a); return } this.W.rev = antes } J.emit('sync', {}) });
    J.on('sync', () => { if (this.anf) J.emit('mundo', this.W) });
    J.on('mundo', m => { if (this.anf || m.data?.v != 1 || this.par?.peer != m.peer || !this.par.presence.h) return; this.W = JSON.parse(JSON.stringify(m.data)); this.nova = false; this.recebeu = true; J.presence({ rv: this.W.rev }); this.aoMudar(null) });
    ['hit', 'tiro', 'fx'].forEach(t => J.on(t, m => { if (this.par?.peer == m.peer && this.emit[t] && m.data) this.emit[t](m.data) }));
    J.onPeers(c => this.ve(c.peers)); this.ints = [setInterval(() => this.cuida(), 400), setInterval(() => this.grava(), 4000)];
    if (this.ouve) return; this.ouve = 1; addEventListener('pagehide', () => { this.grava(true); this.sala?.tchau?.() }); document.addEventListener('visibilitychange', () => { if (document.hidden) this.grava(true) });
  },
  ve(ps) { const o = ps.filter(p => !p.sameTab && (p.presence.r === 0 || p.presence.r === 1)); this.outros = o; const vg = o.filter(p => p.presence.r === 1 - this.eu), n = vg.find(p => p.presence.as) || vg[0] || null; if (n?.peer != this.par?.peer) { this.recebeu = false; if (this.anf && n) setTimeout(() => this.anf && this.sala?.emit('mundo', this.W), 300) } this.par = n; this.aoVer?.() },
  papel(r) { this.eu = r; this.estado({ r }); this.ve(this.sala.peers()) },
  get sinc() { return this.pronta && (this.anf || this.recebeu) },
  async sai() { this.ints?.forEach(clearInterval); await this.grava(true); const s = this.sala; Object.assign(this, { sentado: 0, sala: null, anf: false, par: null, outros: [], pronta: false, nova: false, recebeu: false, suja: false, semH: null, W: null, modo: null }); await s?.leave().catch(() => { }) },
  cuida() {
    const t = Date.now(); if (t - this.tk > 5000) { this.anf = false; this.recebeu = false; this.t0 = t; this.semH = null; this.sala.esquece(); this.sala.presence({ h: 0 }) } this.tk = t; // o celular dormiu: volta como convidado e pergunta quem manda
    const q = this.par?.presence, ph = q?.h; if (this.anf) { if (ph && ((q.rv | 0) > this.W.rev || (q.rv | 0) == this.W.rev && this.eu == 1)) { this.anf = false; this.recebeu = false; this.sala.presence({ h: 0 }) } } else if (!ph && t - this.t0 > 2500 + this.eu * 1200) { if (this.semH == null) this.semH = t; if (t - this.semH > 800) { this.anf = true; this.sala.presence({ h: 1, rv: this.W.rev }) } }
    if (ph) { this.semH = null; if (!this.anf && !this.recebeu && t - (this.ped || 0) > 900) { this.ped = t; this.sala.emit('sync', {}) } } },
  aplicaAnf(a) { a = { ...a, t: Date.now(), s: Math.random() * 2 ** 31 | 0 }; if (!aplica(this.W, a)) return; const { out, ...env } = a; if (this.sala) { this.sala.emit('ap', { ...env, rev: this.W.rev }); this.sala.presence({ rv: this.W.rev }) } this.suja = true; this.aoMudar(a) },
  faz(a) { a = { r: this.eu, ...a }; if (this.modo == 'so' || this.anf) this.aplicaAnf(a); else if (this.sala) this.sala.emit('act', a) },
  async grava(ultimo) {
    if (!this.suja || !this.W) return; if (this.modo == 'so') { this.suja = false; try { localStorage.setItem('caliope-so', JSON.stringify(this.W)) } catch (e) { } return }
    if (!this.anf || this.gravando && !ultimo) return; this.gravando = true; this.suja = false;
    try { const ok = await this.rpc('gravar_sala', { p_codigo: this.cod, p_dados: this.W }, ultimo); this.nova = false; this.falhas = 0; if (ok === false) this.aoErro?.('Há uma versão mais nova desta história salva. Saiam e entrem de novo na sala.') } catch (e) { this.suja = true; this.falhas = (this.falhas || 0) + 1; if (this.falhas == 3) this.aoErro?.('O progresso não está salvando. Confira a internet.') } this.gravando = false },
  so(aoMudar) { this.modo = 'so'; this.anf = true; this.aoMudar = aoMudar; let w = null; try { w = JSON.parse(localStorage.getItem('caliope-so')) } catch (e) { } this.W = w?.v == 1 ? w : mundoNovo(hashS('so' + Date.now())); setInterval(() => this.grava(), 1500); addEventListener('pagehide', () => this.grava()) },
  manda(t, d) { this.sala?.emit(t, d) },
  estado(d) { this.sala?.presence(d) }
};
