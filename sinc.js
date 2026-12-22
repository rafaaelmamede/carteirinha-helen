'use strict';
/* Sincronização entre aparelhos, sem conta e sem senha.
 * Um código sorteado (100 bits) gera, no próprio aparelho, o endereço da cópia e a chave que a embaralha (AES-GCM).
 * O servidor só guarda o texto embaralhado: quem não tem o código não lê nada.
 * Cada aparelho compara o que mudou aqui, o que mudou lá e a última versão em comum, e junta os dois lados. */
const Sinc = (() => {
  const CH = 'helen-sinc-v1', LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789', TAM = 21;
  let est = null, chaves = null, rodando = false, denovo = false, espera = 0, situacao = '';
  try { est = JSON.parse(localStorage.getItem(CH)); } catch { /* sem sincronização */ }
  const lembrar = () => { try { if (est) localStorage.setItem(CH, JSON.stringify(est)); else localStorage.removeItem(CH); } catch { /* sem espaço: tenta na próxima */ } };
  const ligavel = () => !!(CONFIG.url && CONFIG.chave && globalThis.crypto?.subtle);

  /* ---------- Código e chaves ---------- */
  function sorteia() {
    let r = '';
    while (r.length < TAM) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 248 && r.length < TAM) r += LETRAS[b % LETRAS.length];
    return r;
  }
  const limpa = (t) => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');
  const certo = (c) => c.length === TAM && [...c].every((x) => LETRAS.includes(x));
  const bonito = (c) => c.match(/.{1,7}/g).join('-');
  async function deriva(codigo) {
    const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(codigo), 'HKDF', false, ['deriveBits', 'deriveKey']);
    const p = (info) => ({ name: 'HKDF', hash: 'SHA-256', salt: e.encode('carteirinha'), info: e.encode(info) });
    const id = [...new Uint8Array(await crypto.subtle.deriveBits(p('endereco'), k, 256))].map((b) => b.toString(16).padStart(2, '0')).join('');
    return { codigo, id, k: await crypto.subtle.deriveKey(p('conteudo'), k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) };
  }
  const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  async function fecha(c, d) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, c.k, new TextEncoder().encode(JSON.stringify(d))));
    const j = new Uint8Array(12 + x.length); j.set(iv); j.set(x, 12);
    return b64(j);
  }
  async function abre(c, t) {
    const u = Uint8Array.from(atob(t), (x) => x.charCodeAt(0));
    const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, c.k, u.subarray(12))));
    if (!valido(d)) throw new Error('cópia inválida');
    return completa(d);
  }
  async function rpc(nome, corpo) {
    const r = await fetch(`${CONFIG.url}/rest/v1/rpc/${nome}`, { method: 'POST', headers: { apikey: CONFIG.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('servidor ' + r.status);
    return r.json();
  }

  /* ---------- Junção ---------- */
  const fixo = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v));
  const igual = (a, b) => fixo(a) === fixo(b);
  const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  /** b = última versão em comum, l = daqui, r = de lá. Se os dois mudaram o mesmo campo, vale o daqui. */
  function junta(b, l, r) {
    if (igual(l, r) || igual(b, r)) return l;
    if (igual(b, l)) return r;
    if (Array.isArray(l) && Array.isArray(r)) {
      if (![...l, ...r].every((x) => obj(x) && x.id)) return [...new Set([...r, ...l])];
      const mapa = (a) => new Map((Array.isArray(a) ? a : []).map((x) => [x.id, x])), B = mapa(b), L = mapa(l), R = mapa(r), sai = [];
      for (const id of new Set([...R.keys(), ...L.keys()])) {
        const bb = B.get(id), ll = L.get(id), rr = R.get(id);
        if (ll && rr) sai.push(junta(bb, ll, rr));
        else if (!bb || !igual(bb, ll || rr)) sai.push(ll || rr); // novo, ou mexido de um lado e apagado do outro: fica
      }
      return sai;
    }
    if (obj(l) && obj(r)) {
      const s = {};
      for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = junta(obj(b) ? b[k] : undefined, l[k], r[k]); if (v !== undefined) s[k] = v; }
      return s;
    }
    return l;
  }
  /** A mesma conta marcada como paga nos dois aparelhos vira um pagamento só. */
  function semRepetir(d) {
    const v = new Set();
    d.lanc = d.lanc.filter((x) => { if (!x.contaId) return true; const k = x.contaId + x.comp; return v.has(k) ? false : v.add(k); });
    return d;
  }

  /* ---------- Vai e vem ---------- */
  const copia = (d) => JSON.parse(JSON.stringify(d));
  /** Não troca os dados com uma janela aberta ou com alguém digitando na página. */
  const ocupado = () => jan.open || (document.activeElement?.closest('#tela') && document.activeElement.matches('input,textarea') && document.activeElement.type !== 'checkbox' && !!document.activeElement.value);
  function aplica(d) {
    if (igual(d, S)) return;
    S = d; $('#aviso').innerHTML = '';
    gravar(true); render();
  }
  async function roda() {
    if (!est || !ligavel() || S.exemplo) return;
    if (rodando) { denovo = true; return; }
    rodando = true;
    try {
      for (let i = 0; i < 5 && est; i++) {
        const meu = est;
        if (chaves?.codigo !== meu.codigo) chaves = await deriva(meu.codigo);
        const c = chaves, r = await rpc('carteirinha_ler', { p_id: c.id, p_versao: meu.versao });
        const la = !r ? null : r.dados ? await abre(c, r.dados) : meu.base;
        if (est !== meu) break;
        if (ocupado()) { espera = setTimeout(roda, 4000); break; }
        const novo = !la ? copia(S) : leituraFalhou || !S.pronto ? copia(la) : semRepetir(copia(junta(meu.base, S, la)));
        leituraFalhou = false;
        aplica(copia(novo));
        let versao = r?.versao || 0;
        if (!la || !igual(novo, la)) {
          versao = await rpc('carteirinha_gravar', { p_id: c.id, p_dados: await fecha(c, novo), p_versao: versao });
          if (!versao) continue; // outro aparelho gravou antes: lê de novo e junta
        }
        if (est !== meu) break;
        est = { codigo: meu.codigo, versao, base: novo, em: Date.now() }; lembrar();
        situacao = '';
        break;
      }
    } catch (e) { console.warn('Sincronização:', e.message); situacao = 'Sem conexão. Tento de novo sozinho.'; }
    rodando = false;
    if (denovo) { denovo = false; mudou(); }
  }
  function mudou() { if (!est) return; clearTimeout(espera); espera = setTimeout(roda, 1200); }
  addEventListener('online', () => roda());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) roda(); });
  setInterval(() => { if (!document.hidden) roda(); }, 60000);

  return {
    ligavel, mudou, roda, junta,
    ativo: () => !!est,
    codigo: () => (est ? bonito(est.codigo) : ''),
    situacao: () => situacao || (est?.em ? `Atualizado às ${new Date(est.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'Enviando…'),
    async criar() {
      const c = await deriva(sorteia()), d = copia(S), versao = await rpc('carteirinha_gravar', { p_id: c.id, p_dados: await fecha(c, d), p_versao: 0 });
      if (!versao) throw new Error('não gravou');
      chaves = c; est = { codigo: c.codigo, versao, base: d, em: Date.now() }; lembrar(); mudou();
    },
    /** Busca os dados de um código. Devolve null se ele não existir. */
    async buscar(txt) {
      const cod = limpa(txt);
      if (!certo(cod)) return null;
      const c = await deriva(cod), r = await rpc('carteirinha_ler', { p_id: c.id, p_versao: 0 });
      if (!r) return null;
      const d = await abre(c, r.dados);
      return () => { chaves = c; est = { codigo: cod, versao: r.versao, base: copia(d), em: Date.now() }; lembrar(); aplica(d); };
    },
    sair() { est = null; chaves = null; situacao = ''; clearTimeout(espera); lembrar(); }
  };
})();
