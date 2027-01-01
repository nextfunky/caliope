// Canal da sala. Os dois aparelhos se acham pelo Supabase Realtime e tentam abrir uma conexão direta (WebRTC).
// Com a conexão direta aberta, o jogo inteiro passa por ela. Sem ela, tudo segue pelo Supabase, com menos envios por segundo.
const Canal = (sb, nome) => {
  const eu = Math.random().toString(36).slice(2, 12), ouv = {}, outros = {}; let meu = {}, aoVer = [], fechado = false, ultEst = 0, agenda = null, sujo = false;
  const c = sb.channel('caliope-' + nome, { config: { broadcast: { self: false, ack: false } } });
  const pelaNuvem = m => { if (!fechado) c.send({ type: 'broadcast', event: 'm', payload: m }) };
  const ativos = () => Object.values(outros).filter(o => o.est), direto = o => o.rap?.readyState == 'open' && o.cer?.readyState == 'open';
  const todosDiretos = () => { const a = ativos(); return a.length > 0 && a.every(direto) };
  const avisa = () => aoVer.forEach(f => f({ peers: lista() })), lista = () => [{ peer: eu, sameTab: true, kind: 'viewer', presence: meu }, ...ativos().map(o => ({ peer: o.id, sameTab: false, kind: 'viewer', presence: o.est }))];
  const manda = (m, rapido) => { m.de = eu; const a = ativos(); if (!a.length) { if (!rapido || Date.now() - ultEst > 1500) { if (rapido) ultEst = Date.now(); pelaNuvem(m) } return } let nuvem = false; const t = JSON.stringify(m); for (const o of a) { if (direto(o)) { try { (rapido ? o.rap : o.cer).send(t) } catch (e) { nuvem = true } } else nuvem = true } if (nuvem) { if (rapido && Date.now() - ultEst < 200) { sujo = true; return } if (rapido) ultEst = Date.now(); pelaNuvem(m) } };
  const mandaEst = () => { agenda = null; if (fechado) return; sujo = false; manda({ t: 'est', e: meu, n: ++conta }, true) }; let conta = 0;
  const some = id => { const o = outros[id]; if (!o) return; delete outros[id]; try { o.pc?.close() } catch (e) { } avisa() };
  const recebe = m => {
    if (fechado || !m || typeof m.de != 'string' || m.de == eu || m.para && m.para != eu) return; if (m.t == 'tchau') return some(m.de); if (!outros[m.de] && Object.keys(outros).length > 6) return;
    const novo = !outros[m.de], o = outros[m.de] ||= { id: m.de, n: 0 }; o.v = Date.now(); if (novo || m.t == 'oi') { pelaNuvem({ t: 'est', e: meu, n: ++conta, de: eu }); if (novo && eu < m.de) liga(o) }
    if (m.t == 'est' && m.e && typeof m.e == 'object') { if (m.n > o.n) { o.n = m.n; o.est = m.e; avisa() } } else if (m.t == 'ev') (ouv[m.k] || []).forEach(f => f({ peer: m.de, sameTab: false, data: m.d })); else if (m.t == 'rtc') sinal(o, m).catch(() => { }) };
  /* conexão direta */
  const abrePC = o => { try { o.pc?.close() } catch (e) { } const pc = o.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] }); o.fila = []; o.rap = o.cer = null; o.tent = Date.now();
    pc.onicecandidate = e => e.candidate && pelaNuvem({ t: 'rtc', de: eu, para: o.id, ice: e.candidate.toJSON() }); pc.ondatachannel = e => usa(o, e.channel); return pc };
  const usa = (o, d) => { o[d.label] = d; d.onmessage = e => { try { const m = JSON.parse(e.data); if (m.de == o.id) recebe(m) } catch (x) { } }; d.onclose = () => { if (o[d.label] == d) o[d.label] = null } };
  const liga = async o => { if (typeof RTCPeerConnection == 'undefined') return; try { const pc = abrePC(o); usa(o, pc.createDataChannel('rap', { ordered: false, maxRetransmits: 0 })); usa(o, pc.createDataChannel('cer')); await pc.setLocalDescription(await pc.createOffer()); pelaNuvem({ t: 'rtc', de: eu, para: o.id, sdp: pc.localDescription.toJSON() }) } catch (e) { } };
  const sinal = async (o, m) => { if (typeof RTCPeerConnection == 'undefined') return; if (m.sdp?.type == 'offer') { const pc = abrePC(o); await pc.setRemoteDescription(m.sdp); await pc.setLocalDescription(await pc.createAnswer()); pelaNuvem({ t: 'rtc', de: eu, para: o.id, sdp: pc.localDescription.toJSON() }) } else if (m.sdp && o.pc) await o.pc.setRemoteDescription(m.sdp); else if (m.ice && o.pc) { if (o.pc.remoteDescription) await o.pc.addIceCandidate(m.ice); else o.fila.push(m.ice); return } if (o.pc?.remoteDescription) for (const i of o.fila.splice(0)) await o.pc.addIceCandidate(i) };
  const ronda = setInterval(() => { const t = Date.now(); for (const o of Object.values(outros)) { if (t - o.v > 9000) some(o.id); else if (eu < o.id && !direto(o) && t - (o.tent || 0) > 15000) liga(o) } if (sujo || t - ultRonda > 2000) { ultRonda = t; mandaEst() } }, 250); let ultRonda = 0;
  const sala = {
    eu, peers: lista, direto: todosDiretos,
    async presence(p) { meu = { ...meu, ...p }; for (const k in meu) if (meu[k] == null) delete meu[k]; if (!agenda) agenda = setTimeout(mandaEst, 30) },
    async emit(k, d) { manda({ t: 'ev', k, d }) }, on(k, f) { (ouv[k] ||= []).push(f) }, onPeers(f) { aoVer.push(f); avisa() },
    esquece() { Object.keys(outros).forEach(some); pelaNuvem({ t: 'oi', de: eu }) },
    async leave() { pelaNuvem({ t: 'tchau', de: eu }); manda({ t: 'tchau' }); await new Promise(r => setTimeout(r, 60)); fechado = true; clearInterval(ronda); Object.keys(outros).forEach(some); aoVer = []; await sb.removeChannel(c) },
    tchau() { pelaNuvem({ t: 'tchau', de: eu }); manda({ t: 'tchau' }) }
  };
  c.on('broadcast', { event: 'm' }, x => recebe(x.payload));
  return new Promise((ok, no) => { let pronto = false; const tm = setTimeout(() => { if (!pronto) { sala.leave().catch(() => { }); no(new Error('realtime')) } }, 15000); c.subscribe(s => { if (s == 'SUBSCRIBED') { pelaNuvem({ t: 'oi', de: eu }); mandaEst(); if (!pronto) { pronto = true; clearTimeout(tm); ok(sala) } } }) });
};
