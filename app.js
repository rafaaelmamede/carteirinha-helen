'use strict';
/* Carteirinha da Helen. Os dados ficam neste navegador (localStorage) e, se ela ligar a sincronização, também em sinc.js.
 * Valores em centavos (inteiros) e datas como texto AAAA-MM-DD, para não haver erro de arredondamento nem de fuso. */

/* ---------- Datas e dinheiro ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const p2 = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const hoje = () => iso(new Date());
const dt = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const somaDias = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const difDias = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const mesDe = (s) => s.slice(0, 7);
const somaMes = (m, n) => { const [a, b] = m.split('-').map(Number); const d = new Date(a, b - 1 + n, 1, 12); return iso(d).slice(0, 7); };
const ultimoDia = (m) => { const [a, b] = m.split('-').map(Number); return new Date(a, b, 0).getDate(); };
const noMes = (m, dia) => `${m}-${p2(Math.min(dia, ultimoDia(m)))}`;
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const M3 = MESES.map((m) => m.slice(0, 3));
const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const maiusc = (t) => t[0].toUpperCase() + t.slice(1);
const nomeMes = (m) => `${maiusc(MESES[+m.slice(5) - 1])} de ${m.slice(0, 4)}`;
const curta = (s) => `${s.slice(8)}/${s.slice(5, 7)}`;
const dataExt = (s) => `${SEM[dt(s).getDay()]}, ${+s.slice(8)} de ${MESES[+s.slice(5, 7) - 1]}`;
function quando(s) {
  const n = difDias(hoje(), s);
  return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : n === -1 ? 'Ontem' : maiusc(dataExt(s));
}
const nf = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const nf0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const din = (c) => nf.format(c / 100);
const din0 = (c) => nf0.format(Math.trunc(c / 100));
const paraCampo = (c) => (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Lê "1.234,56", "1234.5", "R$ 80" e devolve centavos, ou NaN. */
function lerDinheiro(t) {
  let s = String(t).replace(/R\$|\s/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^-?\d+(\.\d{0,2})?$/.test(s) ? Math.round(parseFloat(s) * 100) : NaN;
}

/* ---------- Dados ---------- */
const CHAVE = 'helen-carteirinha-v1';
const CAT_SAI = ['Moradia', 'Mercado', 'Transporte', 'Saúde', 'Estudos', 'Assinaturas', 'Lazer', 'Compras', 'Presentes', 'Outros'];
const CAT_ENTRA = ['Salário', 'Serviços', 'Vendas', 'Presente', 'Outros'];
const TIPOS = ['Trabalho', 'Estudo', 'Saúde', 'Casa', 'Família', 'Lazer', 'Outro'];
const BICHOS = {
  gato: ['Gato', '#F4C245', '<path fill="currentColor" d="M4 3l5 3.4a9.6 9.6 0 0 1 6 0L20 3v10a8 8 0 0 1-16 0z"/><g fill="var(--cor)"><circle cx="9" cy="12.4" r="1.3"/><circle cx="15" cy="12.4" r="1.3"/><path d="M10.8 15.5h2.4L12 17z"/></g>'],
  cao: ['Cachorro', '#9CCBEA', '<path fill="currentColor" d="M12 3.500c4 0 6.500 2.500 6.500 6.500 0 2.500-1 4-1.800 5.500-.9 1.700-1.700 5.500-4.700 5.500s-3.800-3.800-4.700-5.500C6.500 14 5.500 12.500 5.500 10c0-4 2.500-6.500 6.500-6.500z"/><g fill="currentColor" stroke="var(--cor)" stroke-width="1.200"><path d="M8 3.500C4.500 2.500 1.800 5 1.500 9c-.2 3 .6 6 2.300 6C6 15 7.200 9 8 3.500z"/><path d="M16 3.500c3.500-1 6.200 1.500 6.500 5.500.2 3-.6 6-2.300 6C18 15 16.800 9 16 3.500z"/></g><g fill="var(--cor)"><circle cx="9.800" cy="10.500" r="1.200"/><circle cx="14.200" cy="10.500" r="1.200"/><path d="M9.900 14.800h4.200c0 1.500-1 2.400-2.100 2.400s-2.100-.9-2.100-2.400z"/></g>'],
  coelho: ['Coelho', '#F3A9B6', '<g fill="currentColor"><ellipse cx="8.800" cy="6.500" rx="2.300" ry="5.500" transform="rotate(-8 8.800 6.500)"/><ellipse cx="15.200" cy="6.500" rx="2.300" ry="5.500" transform="rotate(8 15.200 6.500)"/><ellipse cx="12" cy="15.500" rx="7" ry="6.500"/></g><g fill="var(--cor)"><circle cx="9.400" cy="14.500" r="1.200"/><circle cx="14.600" cy="14.500" r="1.200"/><path d="M10.900 17h2.200L12 18.400z"/></g>'],
  peixe: ['Peixe', '#8FD0BD', '<path fill="currentColor" d="M1.500 12C4 7 8 5.500 11.500 5.500c3.300 0 6 1.900 7.700 4.300L23 6.500v11l-3.800-3.300c-1.700 2.400-4.400 4.300-7.700 4.300C8 18.500 4 17 1.500 12z"/><circle cx="7.500" cy="10.800" r="1.400" fill="var(--cor)"/>'],
  passaro: ['Passarinho', '#F2B28A', '<path fill="currentColor" d="M1.500 10.500l4-2A6 6 0 0 1 17 9l6-2.500c0 6.500-4.500 12-11 12-4 0-6.500-3-6.500-7z"/><path stroke="currentColor" stroke-width="1.500" d="M11 18v4M14 18v3.500"/><circle cx="9" cy="8.500" r="1.200" fill="var(--cor)"/>'],
  tartaruga: ['Tartaruga', '#C9D98B', '<path fill="currentColor" d="M2 15.500C2 9.500 5.500 6 10 6s8 3.500 8 9.500z"/><ellipse cx="20" cy="12.500" rx="3" ry="2.700" fill="currentColor"/><path fill="currentColor" d="M4 16h3.500v3H4zM12.500 16H16v3h-3.500z"/><path d="M10 6.500v8.500M5.500 11.500h9" stroke="var(--cor)" stroke-width="1.200"/><circle cx="20.800" cy="12" r=".8" fill="var(--cor)"/>'],
  caranguejo: ['Caranguejo', '#EE8E80', '<path fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" d="M6 15l-3.500 1M6.500 17.500l-3 2.500M18 15l3.500 1M17.500 17.500l3 2.500M6 12L4 9M18 12l2-3M9.500 10V7M14.500 10V7"/><ellipse cx="12" cy="14.500" rx="7" ry="5" fill="currentColor"/><path fill="currentColor" d="M4.500 9.500C1.500 9.500.8 6 2.500 3.500L4 6l2-2.500c1.500 2.500.5 6-1.500 6zM19.500 9.500c3 0 3.700-3.500 2-6L20 6l-2-2.500c-1.500 2.500-.5 6 1.500 6z"/><circle cx="9.500" cy="6.500" r="1.500" fill="currentColor"/><circle cx="14.500" cy="6.500" r="1.500" fill="currentColor"/><path fill="none" stroke="var(--cor)" stroke-width="1.200" stroke-linecap="round" d="M9.500 15.500c1.500 1.300 3.500 1.300 5 0"/>'],
  estrela: ['Estrela-do-mar', '#D3C3EE', '<path fill="currentColor" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round" d="M12 3l2.700 6 6.300.7-4.700 4.300 1.300 6.500-5.600-3.300-5.600 3.300L7.700 14 3 9.700 9.300 9z"/><g fill="var(--cor)"><circle cx="10" cy="12" r="1.100"/><circle cx="14" cy="12" r="1.100"/><circle cx="12" cy="6" r=".7"/><circle cx="7" cy="18" r=".7"/><circle cx="17" cy="18" r=".7"/></g>']
};
const vazio = () => ({ v: 1, nome: 'Helen', pronto: false, exemplo: false, inicial: 0, lanc: [], contas: [], limites: {}, metas: [], comp: [], tarefas: [], desejos: [], datas: [], bilhetes: [], fechou: '', bichos: {}, tema: 'samba', visual: 2, foto: '' });
/** Cópias antigas não têm as listas novas. */
const completa = (d) => ({ ...vazio(), ...d, ...(d.visual >= 2 ? {} : { tema: 'samba', visual: 2 }) }); // quem vem do visual antigo começa no Samba

const ehTxt = (x) => typeof x === 'string';
const ehData = (x) => ehTxt(x) && /^\d{4}-\d\d-\d\d$/.test(x) && iso(dt(x)) === x;
const ehMes = (x) => ehTxt(x) && /^\d{4}-(0[1-9]|1[0-2])$/.test(x);
const ehInt = Number.isSafeInteger;
/** Confere uma cópia antes de aceitar: um arquivo estragado não pode quebrar o app. */
function valido(d) {
  const lista = (l, f) => Array.isArray(l) && l.every((x) => x && ehTxt(x.id) && f(x));
  const tipo = (x) => x.tipo === 'entrada' || x.tipo === 'saida';
  return !!d && d.v === 1 && ehTxt(d.nome) && ehInt(d.inicial)
    && lista(d.lanc, (x) => tipo(x) && ehTxt(x.desc) && ehInt(x.valor) && ehData(x.data) && ehTxt(x.cat) && (!x.contaId || ehMes(x.comp)))
    && lista(d.contas, (x) => tipo(x) && ehTxt(x.nome) && ehInt(x.valor) && x.dia >= 1 && x.dia <= 31 && ehMes(x.desde) && (!x.ate || ehMes(x.ate)) && Object.hasOwn(BICHOS, x.bicho))
    && lista(d.metas, (x) => ehTxt(x.nome) && ehInt(x.alvo) && x.alvo > 0 && (!x.prazo || ehData(x.prazo)) && lista(x.mov, (y) => ehInt(y.valor) && ehData(y.data)))
    && lista(d.comp, (x) => ehTxt(x.titulo) && ehData(x.data) && Array.isArray(x.exc) && (!x.ate || ehData(x.ate)))
    && lista(d.tarefas, (x) => ehTxt(x.txt) && (!x.data || ehData(x.data)))
    && lista(d.desejos ?? [], (x) => ehTxt(x.nome) && ehInt(x.valor) && x.valor > 0)
    && lista(d.datas ?? [], (x) => ehTxt(x.nome) && ehData(x.data))
    && lista(d.bilhetes ?? [], (x) => ehTxt(x.txt) && (!x.data || ehData(x.data)))
    && Object.values(d.bichos ?? {}).every((x) => x && Number.isFinite(x.em) && Number.isFinite(x.nivel) && ehTxt(x.com))
    && (d.tema === undefined || ehTxt(d.tema))
    && (!d.foto || (ehTxt(d.foto) && d.foto.length < 2e5 && /^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(d.foto)))
    && !!d.limites && typeof d.limites === 'object' && Object.values(d.limites).every(ehInt);
}
let leituraFalhou = false;
function carregar() {
  let bruto = null;
  try {
    bruto = localStorage.getItem(CHAVE);
    if (!bruto) return vazio();
    const d = JSON.parse(bruto);
    if (valido(d)) return completa(d);
  } catch { /* segue para a cópia de resgate */ }
  leituraFalhou = true;
  try { if (bruto) localStorage.setItem(CHAVE + '-resgate', bruto); } catch { /* sem espaço */ }
  return vazio();
}
let S = carregar();
let salvoTxt = JSON.stringify(S);
function gravar(daSinc = false) {
  salvoTxt = JSON.stringify(S);
  if (!daSinc) Sinc.mudou();
  try { localStorage.setItem(CHAVE, salvoTxt); return true; }
  catch { return false; }
}
/** Muda os dados, grava e redesenha. Com `desfazer`, o aviso oferece voltar atrás. */
function mudar(fn, msg, desfazer = false) {
  const antes = salvoTxt, tinha = msg ? ganhas() : [];
  $('#aviso').innerHTML = '';
  fn();
  const ok = gravar(), novas = msg ? ganhas().filter((x) => !tinha.includes(x)) : [];
  render();
  if (novas.length === 1) msg += `. Conquista: ${novas[0]}`;
  if (!ok) avisar('O navegador não deixou salvar. Baixe uma cópia em Ajustes.');
  else if (msg) avisar(msg, desfazer ? () => { S = JSON.parse(antes); gravar(); render(); avisar('Desfeito'); } : null);
}

/* ---------- Contas ---------- */
const lancDaConta = (c, m) => S.lanc.find((l) => l.contaId === c.id && l.comp === m);
const contaVale = (c, m) => m >= c.desde && (!c.ate || m <= c.ate);
/** Tudo o que ainda falta pagar ou receber com vencimento até `ate`. */
function pendentes(ate) {
  const r = S.lanc.filter((l) => !l.pago && l.data <= ate)
    .map((l) => ({ tipo: l.tipo, desc: l.desc, valor: l.valor, data: l.data, cat: l.cat, lanc: l.id }));
  const pagos = new Set(S.lanc.filter((l) => l.contaId).map((l) => l.contaId + l.comp));
  for (const c of S.contas) {
    for (let m = c.desde; m <= mesDe(ate) && contaVale(c, m); m = somaMes(m, 1)) {
      const data = noMes(m, c.dia);
      if (data <= ate && !pagos.has(c.id + m)) r.push({ tipo: c.tipo, desc: c.nome, valor: c.valor, data, cat: c.cat, conta: c.id, comp: m });
    }
  }
  return r.sort((a, b) => a.data.localeCompare(b.data));
}
const guardado = (m) => m.mov.reduce((s, x) => s + x.valor, 0);
const saldoHoje = () => S.inicial
  + S.lanc.reduce((s, l) => s + (l.pago ? (l.tipo === 'entrada' ? l.valor : -l.valor) : 0), 0)
  - S.metas.reduce((s, m) => s + guardado(m), 0);
/** Saldo dia a dia nos próximos 30 dias. Conta atrasada pesa já hoje; entrada atrasada só conta quando for recebida. */
function projecao(n = 30) {
  const h = hoje(), pend = pendentes(somaDias(h, n));
  const dias = [];
  let saldo = saldoHoje(), entra = 0, sai = 0;
  for (let i = 0; i <= n; i++) {
    const d = somaDias(h, i);
    const evs = pend.filter((p) => p.data === d || (i === 0 && p.data < h && p.tipo === 'saida'));
    for (const e of evs) { if (e.tipo === 'entrada') { saldo += e.valor; entra += e.valor; } else { saldo -= e.valor; sai += e.valor; } }
    dias.push({ d, saldo, evs });
  }
  const min = dias.reduce((a, b) => (b.saldo < a.saldo ? b : a));
  return { dias, min, entra, sai, tem: saldoHoje(), atrasoEntra: pend.filter((p) => p.data < h && p.tipo === 'entrada').reduce((s, p) => s + p.valor, 0) };
}
function ocorre(c, d) {
  if (d < c.data || (c.ate && d > c.ate) || c.exc.includes(d)) return false;
  if (d === c.data) return true;
  if (c.rep === 'semanal') return difDias(c.data, d) % 7 === 0;
  if (c.rep === 'mensal') return d === noMes(mesDe(d), +c.data.slice(8));
  if (c.rep === 'anual') return d.slice(5, 7) === c.data.slice(5, 7) && d === noMes(mesDe(d), +c.data.slice(8));
  return false;
}
const compDoDia = (d) => S.comp.filter((c) => ocorre(c, d)).sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));

/** Gasto do dia a dia por mês: média do que não é conta fixa nem parcela nos últimos 3 meses completos. */
function mediaDiaADia() {
  const h = hoje(), avulso = (m) => soma(doMes(m), (l) => l.pago && l.tipo === 'saida' && !l.contaId && !/\(\d+\/\d+\)$/.test(l.desc));
  const ms = [-1, -2, -3].map((n) => somaMes(mesDe(h), n)).filter((m) => doMes(m).length);
  return ms.length ? ms.reduce((s, m) => s + avulso(m), 0) / ms.length : (avulso(mesDe(h)) / +h.slice(8)) * 30;
}
/** Para cada desejo, o primeiro dia em que dá para comprar sem o saldo ficar negativo nos 12 meses seguintes. O de cima tem prioridade. */
function quandoCabe() {
  const n = 365, media = mediaDiaADia() / 30, dias = projecao(n).dias.map((x, i) => x.saldo - media * i);
  return S.desejos.map((d) => {
    let i = n + 1;
    for (let j = n; j >= 0 && dias[j] >= d.valor; j--) i = j;
    if (i > n) return null;
    for (let j = i; j <= n; j++) dias[j] -= d.valor;
    return somaDias(hoje(), i);
  });
}
/** Datas especiais: próxima vez que acontece e quantos anos faz. */
function proxima(x) {
  const h = hoje(), dia = +x.data.slice(8), mm = x.data.slice(4, 7);
  if (x.data >= h) return { d: x.data, anos: 0 };
  let a = +h.slice(0, 4);
  if (noMes(a + mm, dia) < h) a++;
  return { d: noMes(a + mm, dia), anos: a - +x.data.slice(0, 4) };
}
const datasDoDia = (d) => S.datas.filter((x) => d >= x.data && d.slice(5, 7) === x.data.slice(5, 7) && d === noMes(mesDe(d), +x.data.slice(8)));
const textoAnos = (x, anos) => (x.conta && anos ? `faz ${anos} ano${anos > 1 ? 's' : ''}` : '');

/* ---------- Ícones ---------- */
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.200"/></svg>',
  inicio: I('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),
  dinheiro: I('<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7a2 2 0 0 1 2-2h10v2"/><path d="M16 13.500h.01"/>'),
  agenda: I('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>'),
  tarefas: I('<path d="M4 6l1.500 1.500L8 5M4 13l1.500 1.500L8 12M4 20l1.500 1.500L8 19M12 6.500h8M12 13.500h8M12 20.500h8"/>'),
  esq: I('<path d="M15 5l-7 7 7 7"/>'), dir: I('<path d="M9 5l7 7-7 7"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  sai: I('<path d="M12 4v15M6 13l6 6 6-6"/>'), entra: I('<path d="M12 20V5M6 11l6-6 6 6"/>')
};
const bicho = (b) => `<svg viewBox="0 0 24 24" aria-hidden="true">${BICHOS[b][2]}</svg>`;

/* ---------- Pedaços de tela ---------- */
const NAV = [['inicio', 'Início'], ['dinheiro', 'Dinheiro'], ['agenda', 'Agenda'], ['tarefas', 'Tarefas']];
const ABAS = [['lancamentos', 'Lançamentos'], ['contas', 'Contas fixas'], ['categorias', 'Gastos'], ['metas', 'Guardado']];
const U = { tela: 'inicio', aba: 'lancamentos', mes: mesDe(hoje()), ano: +hoje().slice(0, 4), calMes: mesDe(hoje()), dia: hoje(), busca: '', colou: '' };
const at = (o) => Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ');

const rotulo = (d) => { const n = difDias(hoje(), d); return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : curta(d); };
const quandoCol = (d, atrasa = false) => `<span class="quando num ${atrasa && d < hoje() ? 'tarde' : ''}">${rotulo(d)}</span>`;
function linhaPend(p, semDia = false) {
  const entra = p.tipo === 'entrada', verbo = entra ? 'Recebi' : 'Paguei';
  return `<li class="linha">${semDia === true ? '' : quandoCol(p.data, true)}
    <button class="corpo" ${p.conta ? at({ a: 'conta', id: p.conta }) : at({ a: 'lanc', id: p.lanc })}><b>${esc(p.desc)}</b><small class="num">${entra ? '+ ' : ''}${din(p.valor)}${p.data < hoje() ? ', atrasada' : ''}</small></button>
    <button class="btn claro peq" ${at({ a: 'quitar', conta: p.conta, comp: p.comp, id: p.lanc })} aria-label="${verbo}: ${esc(p.desc)}">${verbo}</button></li>`;
}
function linhaComp(c, d, comDia = false) {
  const hora = c.hora ? c.hora + (c.fim ? ` às ${c.fim}` : '') : '';
  return `<li class="linha">${comDia ? quandoCol(d) : ''}<button class="corpo" ${at({ a: 'comp', id: c.id, d })}><b>${esc(c.titulo)}</b>${hora ? `<small class="num">${hora}</small>` : ''}</button></li>`;
}
function linhaTarefa(t, comData = false) {
  return `<li class="linha ${t.feita ? 'feita' : ''}">${comData && t.data ? quandoCol(t.data, !t.feita) : ''}<button class="corpo" ${at({ a: 'tarefa', id: t.id })}><b>${esc(t.txt)}</b></button>
    <label class="marcador-area"><input type="checkbox" class="marcador" ${at({ a: 'feita', id: t.id })} ${t.feita ? 'checked' : ''} aria-label="Concluir: ${esc(t.txt)}"></label></li>`;
}
function linhaData(x, comDia = false) {
  const { d, anos } = proxima(x), n = difDias(hoje(), d), t = textoAnos(x, anos);
  const falta = n === 0 ? 'É hoje' : n === 1 ? 'Amanhã' : `Faltam ${n} dias`;
  return `<li class="linha">${quandoCol(d)}<button class="corpo" ${at({ a: 'data', id: x.id })}><b>${esc(x.nome)}</b>${comDia ? (t ? `<small>${t}</small>` : '') : `<small class="num">${falta}${t ? `, ${t}` : ''}</small>`}</button></li>`;
}
const seletorMes = (chave, tag = 'h1') => `<div class="mes"><button class="so-icone" ${at({ a: 'mes', k: chave, n: -1 })} aria-label="Mês anterior">${IC.esq}</button><${tag} aria-live="polite">${nomeMes(U[chave])}</${tag}><button class="so-icone" ${at({ a: 'mes', k: chave, n: 1 })} aria-label="Próximo mês">${IC.dir}</button></div>`;

const jan = $('#jan');

/* ---------- Início ---------- */
let P = null;
/** Hora do dia, de 0 a 24. Com ?hora=19 no endereço, dá para ver a cena em outro horário. */
const HORA_FIXA = parseFloat(new URLSearchParams(location.search).get('hora'));
const horaAgora = () => { const d = new Date(); return HORA_FIXA >= 0 && HORA_FIXA < 24 ? HORA_FIXA : d.getHours() + d.getMinutes() / 60; };
const saudacao = () => { const h = horaAgora(); return h < 5 || h >= 18 ? 'Boa noite' : h < 12 ? 'Bom dia' : 'Boa tarde'; };
/** Uma linha por item, com o dia na esquerda. */
function proximos() {
  const h = hoje(), fim = somaDias(h, 7), r = [];
  const junta = (d, hora, html) => r.push({ d, hora, html });
  for (let i = 0; i <= 7; i++) { const d = somaDias(h, i); compDoDia(d).forEach((c) => junta(d, c.hora || '', linhaComp(c, d, true))); }
  pendentes(fim).forEach((p) => junta(p.data, '~', linhaPend(p)));
  S.tarefas.filter((t) => !t.feita && t.data && t.data <= fim).forEach((t) => junta(t.data, '~~', linhaTarefa(t, true)));
  S.datas.forEach((x) => { const p = proxima(x); if (p.d <= fim) junta(p.d, '', linhaData(x, true)); });
  const ant = somaMes(mesDe(h), -1);
  if (+h.slice(8) <= 5 && S.fechou < ant && doMes(ant).length) junta('0', '', `<li class="linha"><span class="quando">Pronto</span><button class="corpo" ${at({ a: 'fechamento', m: ant })}><b>Fechamento de ${MESES[+ant.slice(5) - 1]}</b></button></li>`);
  return r.sort((x, y) => x.d.localeCompare(y.d) || x.hora.localeCompare(y.hora)).map((x) => x.html);
}
const capa = (oi, botoes) => `<section class="capa">${ceu()}<div class="miolo palco-in"><div class="fala"><h1>${oi}, ${esc(S.nome)}</h1><div class="acoes">${botoes}</div></div><div class="gato"></div>${garrafa()}</div></section>`;
function telaInicio() {
  P = projecao();
  const livre = P.min.saldo, l = proximos();
  return `${capa(saudacao(), '<button class="btn sol" data-a="novo-lanc" data-tipo="saida">Gastei</button><button class="btn vazado" data-a="novo-lanc" data-tipo="entrada">Recebi</button><button class="btn vazado" data-a="novo-comp">Marcar</button>')}
    <div class="miolo inicio"><section class="mar"><figure class="fig"><figcaption>${livre >= 0 ? 'Livre para gastar' : `Vai faltar em ${curta(P.min.d)}`}<strong class="num">${din(Math.abs(livre))}</strong></figcaption><div id="grafico"></div></figure></section>
    <section class="prox"><div class="cab"><h2>Próximos dias</h2><a class="link" href="#agenda">Agenda</a></div>
      ${l.length ? `<ul>${l.slice(0, 5).join('')}</ul>` : '<p class="fraco">Nada marcado.</p>'}</section></div>`;
}
/** Linha em degraus: o saldo só muda no dia em que algo entra ou sai. */
function desenharGrafico() {
  const el = $('#grafico');
  if (!el || !P) return;
  const w = Math.max(260, el.clientWidth), alt = innerWidth > 900 ? 240 : 170, topo = 16, pe = 52, n = P.dias.length - 1;
  const vs = P.dias.map((x) => x.saldo).concat(P.tem, 0), max = Math.max(...vs), mn = Math.min(...vs), faixa = max - mn || 1;
  const X = (i) => 4 + (i / n) * (w - 8), Y = (v) => topo + ((max - v) / faixa) * (alt - topo - pe);
  let cam = `M${X(0)} ${Y(P.tem)}V${Y(P.dias[0].saldo)}`;
  /* Degraus de cantos arredondados: o valor continua mudando só no dia certo. */
  for (let i = 1; i <= n; i++) {
    const de = Y(P.dias[i - 1].saldo), ate = Y(P.dias[i].saldo), s = Math.sign(ate - de), r = Math.min(7, Math.abs(ate - de) / 2, (w - 8) / n / 2);
    cam += s ? `H${X(i) - r}Q${X(i)} ${de} ${X(i)} ${de + s * r}V${ate - s * r}Q${X(i)} ${ate} ${X(i) + (i < n ? r : 0)} ${ate}` : `H${X(i)}`;
  }
  const im = P.dias.indexOf(P.min), anc = (i) => (i < n * 0.3 ? 'start' : i > n * 0.7 ? 'end' : 'middle');
  const eixo = [0, 30].map((i) => `<text x="${X(i)}" y="${alt - 4}" text-anchor="${i === 0 ? 'start' : i === n ? 'end' : 'middle'}">${i ? curta(P.dias[i].d) : 'Hoje'}</text>`).join('');
  el.innerHTML = `<svg viewBox="0 0 ${w} ${alt}" height="${alt}" tabindex="0" role="img" aria-label="Saldo começa em ${din(P.tem)}, chega ao mínimo de ${din(P.min.saldo)} em ${curta(P.min.d)} e termina em ${din(P.dias[n].saldo)}. Use as setas para ver cada dia.">
    <line x1="4" x2="${w - 4}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mata-200)" stroke-width="1.500"/>
    <defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--principal)" stop-opacity=".16"/><stop offset="1" stop-color="var(--principal)" stop-opacity="0"/></linearGradient></defs>
    <path d="${cam}V${Y(mn)}H${X(0)}z" fill="url(#gr)"/>
    <path d="${cam}" fill="none" stroke="var(--principal)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${eixo}
    <circle cx="${X(im)}" cy="${Y(P.min.saldo)}" r="6" fill="var(--sol-400)" stroke="var(--principal)" stroke-width="2.500"/>
    <text class="min num" x="${X(im) - (anc(im) === 'start' ? 4 : 0)}" y="${Y(P.min.saldo) + 23}" text-anchor="${anc(im)}">${din0(P.min.saldo)} ${im ? `em ${curta(P.min.d)}` : 'hoje'}</text>
    <g id="mira" visibility="hidden"><line y1="${topo - 10}" y2="${alt - pe + 12}" stroke="var(--linha-forte)" stroke-width="1"/><circle r="5" fill="var(--principal)"/></g>
    <rect width="${w}" height="${alt}" fill="transparent"/></svg><div class="dica" hidden></div>`;
  const svg = $('svg', el), mira = $('#mira', el), dica = $('.dica', el);
  let sel = 0;
  const mostra = (i) => {
    sel = Math.max(0, Math.min(n, i));
    const x = P.dias[sel], px = X(sel);
    mira.setAttribute('visibility', 'visible');
    $('line', mira).setAttribute('x1', px); $('line', mira).setAttribute('x2', px);
    $('circle', mira).setAttribute('cx', px); $('circle', mira).setAttribute('cy', Y(x.saldo));
    dica.innerHTML = `<b class="num">${din(x.saldo)}</b> ${sel ? `em ${curta(x.d)}` : 'hoje'}${x.evs.map((e) => `<br>${esc(e.desc)}: ${e.tipo === 'entrada' ? '+' : '−'}${din(e.valor)}`).join('')}`;
    dica.hidden = false;
    dica.style.left = px < w / 2 ? `${px + 14}px` : 'auto';
    dica.style.right = px < w / 2 ? 'auto' : `${w - px + 14}px`;
  };
  const some = () => { mira.setAttribute('visibility', 'hidden'); dica.hidden = true; };
  const mover = (e) => { const r = svg.getBoundingClientRect(); mostra(Math.round((((e.clientX - r.left) * w) / r.width - 4) / (w - 8) * n)); };
  svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover);
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') some(); });
  svg.addEventListener('blur', some);
  svg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); mostra(dica.hidden ? 0 : sel + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); mostra(sel - 1); } else if (e.key === 'Escape') some();
  });
}

/* ---------- Dinheiro ---------- */
function telaDinheiro() {
  const abas = `<nav class="abas" aria-label="Dinheiro">${ABAS.map(([k, t]) => `<a href="#dinheiro/${k}" ${U.aba === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  return `<div class="miolo">${abas}${{ lancamentos: abaLanc, contas: abaContas, categorias: abaCat, metas: abaMetas }[U.aba]()}</div>`;
}
const doMes = (m) => S.lanc.filter((l) => mesDe(l.data) === m);
const soma = (l, f) => l.filter(f).reduce((s, x) => s + x.valor, 0);
const totais = (m) => { const l = doMes(m); return { entrou: soma(l, (x) => x.pago && x.tipo === 'entrada'), saiu: soma(l, (x) => x.pago && x.tipo === 'saida') }; };
function abaLanc() {
  const t = totais(U.mes), ult = noMes(U.mes, 31), pend = pendentes(ult).filter((p) => mesDe(p.data) === U.mes);
  const sobra = t.entrou - t.saiu;
  return `<div class="cab">${seletorMes('mes')}<div class="filtros"><button class="btn" data-a="novo-lanc" data-tipo="saida">Gastei</button><button class="btn claro" data-a="novo-lanc" data-tipo="entrada">Recebi</button></div></div>
    <dl class="resumo"><div><dt>Entrou</dt><dd class="num">${din(t.entrou)}</dd></div><div><dt>Saiu</dt><dd class="num">${din(t.saiu)}</dd></div><div><dt>${sobra < 0 ? 'Passou' : 'Sobrou'}</dt><dd class="num ${sobra < 0 ? 'neg' : ''}">${din(Math.abs(sobra))}</dd></div>${t.entrou || t.saiu ? `<button class="btn claro peq" ${at({ a: 'fechamento', m: U.mes })}>Fechamento</button>` : ''}</dl>
    <div class="${pend.length ? 'duas' : ''}"><section><div class="cab"><h2>Lançamentos</h2><input type="search" id="busca" placeholder="Buscar" aria-label="Buscar lançamento" size="12" value="${esc(U.busca)}"></div><div id="lista-lanc">${listaLanc()}</div></section>
      ${pend.length ? `<section><div class="cab"><h2>Pendentes</h2></div><ul class="painel">${pend.map(linhaPend).join('')}</ul></section>` : ''}</div>`;
}
const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function listaLanc() {
  const q = semAcento(U.busca.trim());
  const l = doMes(U.mes).filter((x) => x.pago && (!q || semAcento(x.desc + ' ' + x.cat).includes(q))).sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
  if (!l.length) return `<div class="vazio">${q ? 'Nada encontrado.' : 'Nada neste mês.'}</div>`;
  return `<ul class="painel">${l.map((x) => `<li class="linha"><span class="num fraco" style="width:46px">${curta(x.data)}</span><button class="corpo" ${at({ a: 'lanc', id: x.id })}><b>${esc(x.desc)}</b><small>${esc(x.cat)}</small></button><span class="num ${x.tipo === 'entrada' ? 'entra' : 'sai'}">${x.tipo === 'entrada' ? '+' : '−'} ${din(x.valor)}</span></li>`).join('')}</ul>`;
}
function abaContas() {
  const mh = mesDe(hoje()), h = hoje();
  const linha = (c) => `<div class="cart-l"><button class="corpo" style="border:0;background:none;text-align:left;padding:4px 0" ${at({ a: 'conta', id: c.id })}><b>${esc(c.nome)}</b><small class="num">${din(c.valor)}</small></button><div class="doze">${M3.map((mm, i) => {
    const m = `${U.ano}-${p2(i + 1)}`, l = lancDaConta(c, m), nome = `${c.nome}, ${MESES[i]}`;
    const verbo = c.tipo === 'entrada' ? 'recebida' : 'paga';
    if (l) return `<button class="vaga paga ${U.colou === c.id + m ? 'colou' : ''}" style="--cor:${BICHOS[c.bicho][1]};--giro:${((i * 7 + c.dia) % 5) - 2}deg" ${at({ a: 'quitar', conta: c.id, comp: m })} aria-label="${esc(nome)}: ${verbo} em ${curta(l.data)}, ${din(l.valor)}">${bicho(c.bicho)}<span class="num">${curta(l.data)}</span></button>`;
    if (!contaVale(c, m)) return `<span class="vaga fora"><i>${mm}</i></span>`;
    const v = noMes(m, c.dia), at1 = v < h;
    return `<button class="vaga ${at1 ? 'atrasada' : m === mh ? 'atual' : ''}" ${at({ a: 'quitar', conta: c.id, comp: m })} aria-label="${esc(nome)}: vence em ${curta(v)}${at1 ? ', atrasada' : ''}. Marcar como ${verbo}"><i>${mm}</i>${at1 ? 'venceu' : 'dia'}<br>${+v.slice(8)}</button>`;
  }).join('')}</div></div>`;
  const cabec = `<div class="cart-l cart-cab"><span></span><div class="doze" aria-hidden="true">${M3.map((m, i) => `<span class="${`${U.ano}-${p2(i + 1)}` === mh ? 'agora' : ''}">${m}</span>`).join('')}</div></div>`;
  const grupo = (tipo, t) => { const l = S.contas.filter((c) => c.tipo === tipo).sort((a, b) => a.dia - b.dia); return l.length ? `<section class="bloco"><div class="cab"><h2>${t}</h2><span class="fraco num">${din(soma(l.filter((c) => contaVale(c, mh)), () => true))} por mês</span></div><div class="cart">${cabec}${l.map(linha).join('')}</div></section>` : ''; };
  return `<div class="cab"><div class="mes"><button class="so-icone" data-a="ano" data-n="-1" aria-label="Ano anterior">${IC.esq}</button><h1 style="min-width:3.500em">${U.ano}</h1><button class="so-icone" data-a="ano" data-n="1" aria-label="Próximo ano">${IC.dir}</button></div><button class="btn" data-a="conta">Nova conta fixa</button></div>
    ${S.contas.length ? grupo('saida', 'Todo mês sai') + grupo('entrada', 'Todo mês entra') : '<div class="vazio">Nenhuma conta fixa ainda.</div>'}`;
}
function abaCat() {
  const g = {};
  for (const l of doMes(U.mes)) if (l.pago && l.tipo === 'saida') g[l.cat] = (g[l.cat] || 0) + l.valor;
  const cats = [...new Set([...Object.keys(g), ...Object.keys(S.limites)])].sort((a, b) => (g[b] || 0) - (g[a] || 0));
  const max = Math.max(1, ...cats.map((c) => Math.max(g[c] || 0, S.limites[c] || 0)));
  const barras = cats.map((c) => {
    const v = g[c] || 0, lim = S.limites[c], passou = lim && v > lim;
    return `<div class="barra-l"><div class="barra-t"><button ${at({ a: 'limite', cat: c })}>${esc(c)}</button><b class="num">${din(v)}</b></div><div class="trilho">${v ? `<i class="${passou ? 'passou' : ''}" style="width:${(v / max) * 100}%"></i>` : ''}${lim ? `<u style="left:${(lim / max) * 100}%"></u>` : ''}</div>${lim ? `<small class="num ${passou ? 'passou' : ''}">${passou ? `Passou ${din(v - lim)} do limite` : `Restam ${din(lim - v)}`}</small>` : ''}</div>`;
  }).join('');
  const ms = [-5, -4, -3, -2, -1, 0].map((n) => { const m = somaMes(U.mes, n), t = totais(m); return { m, v: t.entrou - t.saiu, tem: t.entrou || t.saiu }; });
  const mp = Math.max(0, ...ms.map((x) => x.v)), mn = Math.max(0, ...ms.map((x) => -x.v)), esc1 = 150 / (mp + mn || 1);
  return `<div class="cab">${seletorMes('mes')}<button class="btn" data-a="limite">Definir limite</button></div>
    <div class="duas"><section><div class="cab"><h2>Categorias</h2></div>${cats.length ? `<div class="painel">${barras}</div>` : '<div class="vazio">Nenhum gasto neste mês.</div>'}</section>
    <section><div class="cab"><h2>Sobra por mês</h2></div><div class="painel" style="padding-block:16px"><div class="meses6" style="--cima:${mp * esc1 + 26}px;--baixo:${mn ? mn * esc1 + 26 : 0}px">${ms.map((x) => `<div><span class="pos num">${x.v >= 0 && x.tem ? `${din0(x.v).replace('R$', '').trim()}<i style="height:${Math.max(2, x.v * esc1)}px"></i>` : ''}</span><span class="neg num">${x.v < 0 ? `<i style="height:${Math.max(2, -x.v * esc1)}px"></i>−${din0(-x.v).replace('R$', '').trim()}` : ''}</span><b>${M3[+x.m.slice(5) - 1]}</b></div>`).join('')}</div></div></section></div>`;
}
/** Resumo curto do mês. No mês atual, compara com o mesmo pedaço do mês anterior. */
function fechamento(m) {
  const parcial = m === mesDe(hoje()), dia = parcial ? +hoje().slice(8) : 31, ant = somaMes(m, -1), t = totais(m), sobra = t.entrou - t.saiu;
  const gastos = (mm) => doMes(mm).filter((l) => l.pago && l.tipo === 'saida' && +l.data.slice(8) <= dia);
  const g = {}; gastos(m).forEach((l) => { g[l.cat] = (g[l.cat] || 0) + l.valor; });
  const top = Object.entries(g).sort((a, b) => b[1] - a[1])[0], antes = soma(gastos(ant), () => true), dif = soma(gastos(m), () => true) - antes;
  const cs = S.contas.filter((c) => c.tipo === 'saida' && contaVale(c, m)), pagas = cs.filter((c) => lancDaConta(c, m)).length;
  const guardou = S.metas.reduce((s, x) => s + x.mov.reduce((a, y) => a + (mesDe(y.data) === m ? y.valor : 0), 0), 0);
  const l = (k, v, n = '') => `<div><dt>${k}</dt><dd class="num">${v}${n ? `<small>${n}</small>` : ''}</dd></div>`;
  janela(parcial ? `${maiusc(MESES[+m.slice(5) - 1])} até hoje` : nomeMes(m), `<p class="fecha-n num ${sobra < 0 ? 'neg' : ''}"><small>${sobra < 0 ? 'Passou' : 'Sobrou'}</small>${din(Math.abs(sobra))}</p>
    ${antes ? `<p>${dif === 0 ? 'Gastou o mesmo que' : `Gastou <b class="num">${din(Math.abs(dif))}</b> a ${dif > 0 ? 'mais' : 'menos'} que`} em ${MESES[+ant.slice(5) - 1]}${parcial ? ` até o dia ${dia}` : ''}.</p>` : ''}
    <dl class="fecha-l">${l('Entrou', din(t.entrou))}${l('Saiu', din(t.saiu))}${top ? l('Maior gasto', din(top[1]), esc(top[0])) : ''}${cs.length ? l('Contas pagas', `${pagas} de ${cs.length}`) : ''}${guardou > 0 ? l('Guardou', din(guardou)) : ''}</dl>`);
  if (!parcial && S.fechou < m) { S.fechou = m; gravar(); if (U.tela === 'inicio') jan.addEventListener('close', render, { once: true }); }
}
function listaDesejos() {
  const q = S.desejos.length ? quandoCabe() : [], h = hoje();
  return `<section class="bloco"><div class="cab"><h2>Lista de desejos</h2><button class="btn claro" data-a="desejo">Novo desejo</button></div>
    ${S.desejos.length ? `<ul class="painel">${S.desejos.map((d, i) => `<li class="linha"><button class="corpo" ${at({ a: 'desejo', id: d.id })}><b>${esc(d.nome)}</b><small><span class="num">${din(d.valor)}</span></small><small class="cabe ${q[i] ? '' : 'nao'}">${!q[i] ? 'Não cabe em 12 meses' : q[i] === h ? 'Cabe agora' : mesDe(q[i]) === mesDe(h) ? `Cabe dia ${+q[i].slice(8)}` : `Cabe em ${MESES[+q[i].slice(5, 7) - 1]}`}</small></button><button class="btn claro peq" ${at({ a: 'comprei', id: d.id })} aria-label="Comprei: ${esc(d.nome)}">Comprei</button></li>`).join('')}</ul><p class="fraco nota">Já desconta as contas e a média dos gastos do dia a dia.</p>` : '<div class="vazio">Nenhum desejo ainda.</div>'}</section>`;
}
function abaMetas() {
  const total = S.metas.reduce((s, m) => s + guardado(m), 0);
  return `<div class="cab"><h1>${S.metas.length ? `${din(total)} guardados` : 'Guardado'}</h1><button class="btn" data-a="meta">Nova meta</button></div>
    ${S.metas.length ? `<div class="metas">${S.metas.map((m) => {
      const g = guardado(m), falta = m.alvo - g, meses = m.prazo ? Math.max(1, (+m.prazo.slice(0, 4) - +hoje().slice(0, 4)) * 12 + +m.prazo.slice(5, 7) - +hoje().slice(5, 7)) : 0;
      const ritmo = falta <= 0 ? 'Meta alcançada' : !m.prazo ? '' : m.prazo < hoje() ? `Prazo venceu em ${curta(m.prazo)}` : `${din(Math.ceil(falta / meses))} por mês até ${M3[+m.prazo.slice(5, 7) - 1]}/${m.prazo.slice(0, 4)}`;
      return `<section class="meta"><div class="barra-t"><h2>${esc(m.nome)}</h2><button class="link" style="padding:0" ${at({ a: 'meta', id: m.id })} aria-label="Editar ${esc(m.nome)}">Editar</button></div><p class="valor num">${din(g)}</p><div class="trilho"><i style="width:${Math.max(0, Math.min(100, (g / m.alvo) * 100))}%"></i></div><p class="fraco num">de ${din(m.alvo)}</p>${ritmo ? `<p class="num">${ritmo}</p>` : ''}<div class="acoes"><button class="btn peq" ${at({ a: 'aporte', id: m.id })}>Guardar</button><button class="btn claro peq" ${at({ a: 'aporte', id: m.id, tirar: 1 })}>Tirar</button></div></section>`;
    }).join('')}</div>` : '<div class="vazio">Nenhuma meta ainda.</div>'}${listaDesejos()}`;
}

/* ---------- Agenda e tarefas ---------- */
function telaAgenda() {
  const m = U.calMes, h = hoje(), ini = somaDias(`${m}-01`, -dt(`${m}-01`).getDay());
  const n = Math.ceil((dt(`${m}-01`).getDay() + ultimoDia(m)) / 7) * 7, pend = pendentes(somaDias(ini, n));
  let g = '';
  for (let i = 0; i < n; i++) {
    const d = somaDias(ini, i), cs = compDoDia(d), ds = pend.filter((p) => p.data === d), ts = S.tarefas.filter((t) => !t.feita && t.data === d);
    const evs = datasDoDia(d).map((x) => `<span class="ev esp">${esc(x.nome)}</span>`).concat(cs.map((c) => `<span class="ev">${esc(c.titulo)}</span>`), ds.map((p) => `<span class="ev din">${esc(p.desc)}</span>`), ts.map((t) => `<span class="ev tar">${esc(t.txt)}</span>`));
    g += `<button class="cel ${mesDe(d) !== m ? 'outro' : ''} ${d === h ? 'hoje' : ''}" ${at({ a: 'dia', d })} aria-pressed="${d === U.dia}" aria-label="${dataExt(d)}, ${evs.length ? evs.length + (evs.length > 1 ? ' itens' : ' item') : 'livre'}"><span class="n">${+d.slice(8)}</span><span class="evs" style="display:grid;gap:3px;min-width:0">${evs.slice(0, 3).join('')}${evs.length > 3 ? `<span class="mais">+${evs.length - 3}</span>` : ''}</span></button>`;
  }
  const d = U.dia, l = datasDoDia(d).map((x) => { const t = textoAnos(x, +d.slice(0, 4) - +x.data.slice(0, 4)); return `<li class="linha"><button class="corpo" ${at({ a: 'data', id: x.id })}><b>${esc(x.nome)}</b>${t ? `<small>${t}</small>` : ''}</button></li>`; }).concat(compDoDia(d).map((c) => linhaComp(c, d)), pendentes(d).filter((p) => p.data === d).map((p) => linhaPend(p, true)), S.tarefas.filter((t) => t.data === d).map((t) => linhaTarefa(t)));
  return `<div class="miolo"><div class="cab">${seletorMes('calMes')}<div class="filtros"><button class="btn claro" data-a="hoje">Hoje</button><button class="btn" ${at({ a: 'novo-comp', d })}>Marcar</button></div></div>
    <div class="duas agenda"><div class="cal"><div class="semana" aria-hidden="true">${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map((s) => `<span>${s}</span>`).join('')}</div><div class="grade">${g}</div>
      <div class="legenda"><span><i></i>Compromisso</span><span><i style="background:var(--conta)"></i>Conta</span><span><i style="background:var(--ceu-600)"></i>Tarefa</span><span><i style="background:var(--goiaba-600)"></i>Data especial</span></div></div>
    <section><div class="gato toca"></div><div aria-live="polite"><div class="cab"><h2>${quando(d)}</h2></div>${l.length ? `<ul class="painel">${l.join('')}</ul>` : '<div class="vazio">Dia livre.</div>'}</div>
      <div class="cab datas"><h2>Datas especiais</h2><button class="link" data-a="data">Nova</button></div>${S.datas.length ? `<ul class="painel">${S.datas.map((x) => [proxima(x).d, x]).sort((p, q) => p[0].localeCompare(q[0])).map(([, x]) => linhaData(x)).join('')}</ul>` : '<div class="vazio">Aniversários, namoro, viagens.</div>'}</section></div></div>`;
}
function telaTarefas() {
  const h = hoje(), ab = S.tarefas.filter((t) => !t.feita).sort((a, b) => (a.data || '9').localeCompare(b.data || '9'));
  const feitas = S.tarefas.filter((t) => t.feita).sort((a, b) => b.feita.localeCompare(a.feita));
  const gr = [['Atrasadas', ab.filter((t) => t.data && t.data < h), 'atraso'], ['Hoje', ab.filter((t) => t.data === h)], ['Depois', ab.filter((t) => t.data > h)], ['Sem data', ab.filter((t) => !t.data)]];
  return `<div class="miolo" style="max-width:800px"><div class="cab"><h1>Tarefas</h1></div>
    <form class="nova" id="nova-tarefa"><input name="txt" required maxlength="140" placeholder="Nova tarefa" aria-label="Nova tarefa" autocomplete="off"><input type="date" name="data" aria-label="Para quando (opcional)"><button class="btn">Adicionar</button></form>
    ${ab.length ? gr.filter((x) => x[1].length).map(([t, l, c]) => `<section class="dia ${c || ''}"><h3>${t}</h3><ul class="painel">${l.map((x) => linhaTarefa(x, !!c || t === 'Depois')).join('')}</ul></section>`).join('') : '<div class="vazio">Nada em aberto.</div>'}
    ${feitas.length ? `<details class="bloco"><summary style="cursor:pointer;padding:8px 0">Concluídas (${feitas.length})</summary><ul class="painel" style="margin-top:8px">${feitas.slice(0, 50).map((x) => linhaTarefa(x)).join('')}</ul></details>` : ''}</div>`;
}
/* ---------- Perfil ---------- */
/** O aniversário é uma data especial de endereço fixo: aparece também na Agenda e sincroniza com ela. */
const ANIV = 'aniversario', aniversario = () => S.datas.find((x) => x.id === ANIV);
const retrato = () => (S.foto ? `<img src="${S.foto}" alt="">` : `<span aria-hidden="true">${esc((S.nome.trim()[0] || '?').toUpperCase())}</span>`);
function telaPerfil() {
  const h = hoje(), m = mesDe(h), x = aniversario(), p = x && proxima(x), n = p && difDias(h, p.d);
  const contas = S.contas.filter((c) => c.tipo === 'saida' && contaVale(c, m)), pagas = contas.filter((c) => lancDaConta(c, m)?.pago).length;
  const ano = anoRetro(), cq = conquistas(), feitas = S.tarefas.filter((t) => t.feita && mesDe(iso(new Date(t.feita))) === m).length, metas = S.metas.filter((y) => guardado(y) < y.alvo);
  return `<div class="miolo perfil"><section class="quem"><button class="foto" data-a="foto" aria-label="${S.foto ? 'Trocar foto' : 'Adicionar foto'}">${retrato()}<i>${IC.camera}</i></button>
      <div><h1>${esc(S.nome)}</h1>${x ? `<p class="fraco">${n ? `Aniversário em ${+x.data.slice(8)} de ${MESES[+x.data.slice(5, 7) - 1]}, ${n === 1 ? 'falta 1 dia' : `faltam ${n} dias`}` : 'Hoje é seu aniversário'}</p>` : ''}<div class="acoes">${quadros(ano).length ? `<button class="btn" ${at({ a: 'retro', ano })}>Seu ${ano}</button>` : ''}<button class="btn claro" data-a="perfil">Editar perfil</button></div></div></section>
    <section class="bloco"><div class="cab"><h2>${maiusc(MESES[+m.slice(5) - 1])}</h2><button class="link" ${at({ a: 'fechamento', m })}>Fechamento</button></div>
      <dl class="resumo"><div><dt>Contas pagas</dt><dd class="num">${pagas} de ${contas.length}</dd></div><div><dt>Tarefas concluídas</dt><dd class="num">${feitas}</dd></div><div><dt>Metas em andamento</dt><dd class="num">${metas.length}</dd></div></dl>
      ${metas.map((y) => { const g = guardado(y), q = Math.max(0, Math.floor(g / y.alvo * 100)); return `<div class="barra-l"><div class="barra-t"><b>${esc(y.nome)}</b><span class="num">${q}%</span></div><div class="trilho"><i style="width:${q}%"></i></div><small class="num">${din(g)} de ${din(y.alvo)}</small></div>`; }).join('')}</section>
    <section class="bloco"><div class="cab"><h2>Conquistas</h2><span class="fraco num">${cq.filter((c) => c.ok).length} de ${cq.length}</span></div>
      <ul class="conquistas">${cq.map((c, i) => `<li><button class="${c.ok ? 'ok' : ''}" style="--cor:${BICHOS[c.b][1]};--giro:${(i * 7) % 5 - 2}deg" ${at({ a: 'conquista', i })}><i>${bicho(c.b)}</i>${c.nome}<span class="so-leitor">${c.ok ? ', conquistada' : ', ainda não'}</span></button></li>`).join('')}</ul></section></div>`;
}
/* ---------- Conquistas e retrospectiva ---------- */
/** Tudo sai dos próprios registros: nada a preencher nem a guardar. `n` de `de` é o andamento. */
function conquistas() {
  const mh = mesDe(hoje()), saidas = S.contas.filter((c) => c.tipo === 'saida'), pagas = S.lanc.filter((l) => l.contaId && l.tipo === 'saida' && l.pago).length;
  const datas = [...S.lanc.map((l) => mesDe(l.data)), ...saidas.map((c) => c.desde)].filter((m) => m <= mh).sort();
  let emDia = 0, azul = 0, melhor = 0, limite = 0;
  for (let m = datas[0]; m && m <= mh; m = somaMes(m, 1)) {
    const cs = saidas.filter((c) => contaVale(c, m)), t = totais(m), fechado = m < mh;
    if (cs.length && cs.every((c) => lancDaConta(c, m)?.pago)) emDia = 1;
    azul = fechado && t.entrou > t.saiu ? azul + 1 : 0; melhor = Math.max(melhor, azul);
    const lim = Object.entries(S.limites);
    if (fechado && t.saiu && lim.length && lim.every(([k, v]) => soma(doMes(m), (l) => l.pago && l.tipo === 'saida' && l.cat === k) <= v)) limite = 1;
  }
  const guardou = S.metas.some((x) => x.mov.some((y) => y.valor > 0)), feitas = S.tarefas.filter((t) => t.feita).length;
  return [
    ['Primeira conta', 'cao', 'Marcar uma conta fixa como paga', pagas, 1], ['Mês em dia', 'gato', 'Pagar todas as contas fixas de um mês', emDia, 1],
    ['25 contas', 'tartaruga', 'Pagar 25 contas fixas', pagas, 25], ['3 meses no azul', 'peixe', 'Fechar 3 meses seguidos com sobra', melhor, 3],
    ['Primeira reserva', 'coelho', 'Guardar dinheiro numa meta', +guardou, 1], ['Meta alcançada', 'estrela', 'Chegar ao valor de uma meta', +S.metas.some((x) => guardado(x) >= x.alvo), 1],
    ['No limite', 'caranguejo', 'Fechar um mês dentro dos limites de gasto', limite, 1], ['10 tarefas', 'passaro', 'Concluir 10 tarefas', feitas, 10]
  ].map(([nome, b, como, n, de]) => ({ nome, b, como, n: Math.min(n, de), de, ok: n >= de }));
}
const ganhas = () => conquistas().filter((c) => c.ok).map((c) => c.nome);
function contarConquista(i) { const c = conquistas()[i]; avisar(`${c.como}${c.ok ? ': conseguido' : c.de > 1 ? `: ${c.n} de ${c.de}` : ''}`); }
/** Quadros da retrospectiva de um ano: [texto de cima, destaque, texto de baixo]. O que não aconteceu não aparece. */
function quadros(ano) {
  const h = hoje(), doAno = (d) => !!d && d.slice(0, 4) === ano, l = S.lanc.filter((x) => x.pago && doAno(x.data)), q = [], n = (x, um, uns) => (x === 1 ? um : uns);
  const contas = l.filter((x) => x.contaId && x.tipo === 'saida').length, guardou = S.metas.reduce((s, x) => s + soma(x.mov, (y) => doAno(y.data)), 0);
  const meses = Array.from({ length: 12 }, (_, i) => `${ano}-${p2(i + 1)}`).filter((m) => m < mesDe(h)).map((m) => ({ m, t: totais(m) })).filter((x) => x.t.entrou || x.t.saiu).map((x) => ({ m: x.m, v: x.t.entrou - x.t.saiu })).sort((a, b) => b.v - a.v);
  const g = {}; l.forEach((x) => { if (x.tipo === 'saida') g[x.cat] = (g[x.cat] || 0) + x.valor; });
  const top = Object.entries(g).sort((a, b) => b[1] - a[1])[0], feitas = S.tarefas.filter((t) => t.feita && doAno(iso(new Date(t.feita)))).length;
  const metas = S.metas.filter((x) => { let s = 0; const dia = guardado(x) >= x.alvo && [...x.mov].sort((a, b) => a.data.localeCompare(b.data)).find((y) => (s += y.valor) >= x.alvo); return dia && doAno(dia.data); });
  if (contas) q.push(['Você pagou', contas, n(contas, 'conta fixa', 'contas fixas')]);
  if (guardou > 0) q.push(['Você guardou', din(guardou), 'nas suas metas']);
  if (meses.length > 1 && meses[0].v > 0) q.push(['O mês em que mais sobrou', maiusc(MESES[+meses[0].m.slice(5) - 1]), din(meses[0].v)]);
  if (top) q.push(['Seu maior gasto foi com', top[0], din(top[1])]);
  if (feitas) q.push(['Você concluiu', feitas, n(feitas, 'tarefa', 'tarefas')]);
  if (metas.length) q.push([n(metas.length, 'Meta alcançada', 'Metas alcançadas'), metas.map((x) => x.nome).join(', '), '']);
  return q.length ? [[ano === h.slice(0, 4) && h.slice(5, 7) !== '12' ? 'Seu ano até aqui' : 'Seu ano', ano, ''], ...q] : [];
}
/** Em janeiro, a retrospectiva ainda é a do ano que passou. */
const anoRetro = () => { const h = hoje(), a = +h.slice(0, 4), ant = String(a - 1); return h.slice(5, 7) === '01' && quadros(ant).length ? ant : String(a); };
function retrospectiva(ano, i = 0) {
  const q = quadros(ano), [cima, meio, baixo] = q[i], fim = i === q.length - 1, ant = String(+ano - 1);
  jan.innerHTML = `<div class="jan retro r${i % 3}"><div class="cab"><h2 id="jan-t" class="so-leitor">Retrospectiva de ${ano}</h2><span class="pontos" aria-hidden="true">${q.map((_, k) => `<i ${k <= i ? 'class="ja"' : ''}></i>`).join('')}</span><button class="so-icone" data-fechar aria-label="Fechar">${IC.x}</button></div>
    <p aria-live="polite">${esc(cima)} <strong class="${String(meio).length > 11 ? 'longo' : ''}">${esc(meio)}</strong> ${esc(baixo)}</p>
    <div class="pe">${i ? '<button class="link" data-ir="-1">Voltar</button>' : ''}${fim && quadros(ant).length ? `<button class="link" data-ant>Ver ${ant}</button>` : ''}<button class="btn fim ${i % 3 === 1 ? '' : 'sol'}" data-ir="1">${fim ? 'Fechar' : i ? 'Próximo' : 'Começar'}</button></div></div>`;
  const ir = (n) => { if (i + n < 0) return; if (i + n >= q.length) fechar(); else retrospectiva(ano, i + n); };
  jan.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = () => ir(+b.dataset.ir); });
  if ($('[data-ant]', jan)) $('[data-ant]', jan).onclick = () => retrospectiva(ant);
  $('[data-fechar]', jan).onclick = fechar;
  $('.retro', jan).onkeydown = (e) => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n && !(n > 0 && fim)) { e.preventDefault(); ir(n); } };
  if (!jan.open) jan.showModal();
  $('[data-ir="1"]', jan).focus();
}

function formPerfil() {
  const x = aniversario();
  formulario({
    titulo: 'Editar perfil', v: { nome: S.nome, aniv: x?.data || '' },
    campos: [{ n: 'nome', r: 'Nome', obrig: 1 }, { n: 'aniv', r: 'Data de nascimento', t: 'date', ajuda: 'O aniversário aparece na Agenda.' }],
    extras: S.foto ? [{ r: 'Remover foto', fn: () => mudar(() => { S.foto = ''; }, 'Foto removida', true) }] : [],
    salvar: (r) => {
      if (r.aniv && (r.aniv > hoje() || r.aniv < '1900')) return { aniv: 'Confira o ano.' };
      concluir(() => {
        S.nome = r.nome;
        if (!r.aniv) S.datas = S.datas.filter((y) => y.id !== ANIV);
        else if (x) x.data = r.aniv;
        else S.datas.push({ id: ANIV, nome: 'Meu aniversário', data: r.aniv, conta: true });
      }, 'Perfil salvo');
    }
  });
}
/** Corta a foto em quadrado e reduz para 256 px: fica leve para guardar e sincronizar. */
async function reduzirFoto(arq) {
  const u = URL.createObjectURL(arq), im = new Image();
  try {
    im.src = u; await im.decode();
    const L = im.naturalWidth, A = im.naturalHeight, q = Math.min(L, A), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = 256; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.imageSmoothingQuality = 'high';
    g.drawImage(im, (L - q) / 2, (A - q) * 0.35, q, q, 0, 0, 256, 256); // em foto de pé, o rosto costuma ficar mais para cima
    return c.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(u); }
}
function escolherFoto() {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = 'image/*';
  i.onchange = async () => {
    if (!i.files[0]) return;
    let foto;
    try { foto = await reduzirFoto(i.files[0]); } catch { return avisar('Não consegui abrir esta imagem. Tente outra.'); }
    mudar(() => { S.foto = foto; }, 'Foto salva', true);
  };
  i.click();
}

const telaBoasVindas = () => capa('Oi', '<button class="btn sol" data-a="comecar">Começar</button><button class="btn vazado" data-a="exemplo">Ver exemplo</button>');

/* ---------- O céu acompanha a hora ---------- */
const ESTRELAS = `<svg class="estrelas">${Array.from({ length: 34 }, (_, i) => `<circle cx="${((i * 61.8) % 100).toFixed(1)}%" cy="${((i * 37.3) % 66).toFixed(1)}%" r="${i % 5 ? 1.2 : 2}"/>`).join('')}</svg>`;
const ceu = () => `<div class="ceu" aria-hidden="true">${ESTRELAS}${Temas.cenario()}</div>`;
const FASES = { amanhecer: [1, 0.95, 0.94], dia: [1, 1, 1], poente: [1.02, 0.94, 0.88], noite: [0.84, 0.87, 0.98] };
/** O palco escurece à noite, e a luz dos bichos acompanha. */
function pintarCeu() {
  const h = horaAgora(), fase = Temas.noite() ? 'noite' : h >= 5 && h < 7 ? 'amanhecer' : h >= 7 && h < 17 ? 'dia' : h >= 17 && h < 18.75 ? 'poente' : 'noite', raiz = document.documentElement, chave = Temas.atual + fase;
  if (raiz.dataset.fase !== fase || pintarCeu.de !== chave) {
    pintarCeu.de = chave; raiz.dataset.fase = fase;
    const cor = (n) => getComputedStyle(raiz).getPropertyValue(n).trim();
    document.querySelector('meta[name=theme-color]').content = cor('--palco'); Gato.tapete(cor('--mata-200')); Toca.tapete(cor('--palco'));
  }
  Gato.luz(FASES[fase]); Toca.luz(FASES[fase]);
}
setInterval(() => { pintarCeu(); if ($('.capa')) mostrarHumor(); const t = $('.capa h1'); if (t && S.pronto) t.textContent = `${saudacao()}, ${S.nome}`; }, 60000);

/* ---------- Comida, fome e humor ----------
 * Cada refeição enche 60 de 100, e a barriga esvazia em 48 horas. Com menos de 25, o bicho fica com fome.
 * O humor soma a barriga com um agrado por conta paga no mês. */
const COMIDAS = { akira: [['racao', 'Ração'], ['sache', 'Sachê'], ['peixe', 'Peixe']], cutico: [['fruta', 'Fruta'], ['castanha', 'Castanha'], ['milho', 'Milho'], ['manga', 'Manga']] };
/** O Akira mora no Início; o Cutico, na Agenda. */
const CENA = { akira: Gato, cutico: Toca }, caixaDe = (k) => $(k === 'akira' ? '.palco-in .gato' : '.toca');
const NOME_BICHO = { akira: 'Akira', cutico: 'Cutico' };
const contasPagasNoMes = () => doMes(mesDe(hoje())).filter((l) => l.contaId && l.tipo === 'saida' && l.pago).length;
const barriga = (k) => { const b = S.bichos[k]; return b ? Math.max(0, Math.min(100, b.nivel - Math.max(0, Date.now() - b.em) / 36e5 / 48 * 100)) : 50; };
function humor(k) {
  const b = barriga(k), fome = b < 25;
  return { fome, cheio: b > 85, feliz: !fome && b + Math.min(25, contasPagasNoMes() * 5) >= 70 };
}
const comidaDe = (k) => (COMIDAS[k].some(([c]) => c === S.bichos[k]?.com) ? S.bichos[k].com : COMIDAS[k][0][0]);
const mostrarHumor = () => Object.keys(COMIDAS).forEach((k) => { const h = humor(k); CENA[k].estado({ [k]: { fome: h.fome, feliz: h.feliz, comida: comidaDe(k) } }); });
let tCardapio;
function fecharCardapio() { clearTimeout(tCardapio); $('.cardapio')?.remove(); }
function abrirCardapio(k, zangou) {
  const caixa = caixaDe(k);
  if (!caixa) return;
  fecharCardapio();
  const bravo = CENA[k].bravos(), h = bravo ? { cheio: true } : humor(k), como = bravo ? 'está aborrecido. Dê um tempinho a ele.' : h.cheio ? 'está satisfeito' : h.fome ? 'está com fome' : h.feliz ? 'está feliz' : 'está tranquilo', d = document.createElement('div');
  if (zangou) subir(k, 'bravo');
  d.className = 'cardapio'; d.style.setProperty('--onde', CENA[k].onde());
  d.innerHTML = `<p role="status">${zangou ? `${NOME_BICHO[k]} se aborreceu com tantos toques.` : `${NOME_BICHO[k]} ${como}`}</p>${h.cheio ? '' : `<div>${COMIDAS[k].map(([c, n]) => `<button type="button" aria-label="Dar ${n.toLowerCase()} ao ${NOME_BICHO[k]}" title="${n}" ${at({ a: 'comida', k, c })}>${figura(c, 30)}</button>`).join('')}</div>`}`;
  caixa.append(d); d.style.setProperty('--meia', d.offsetWidth / 2 + 'px');
  if (document.activeElement?.classList.contains('nome-bicho')) $('button', d)?.focus();
  if (k === 'akira' && !bravo) Gato.esperar(h.cheio ? 6 : 9);
  tCardapio = setTimeout(fecharCardapio, h.cheio ? 3000 : 9000);
}
function alimentar(k, com) {
  if (humor(k).cheio || CENA[k].bravos()) return;
  S.bichos = { ...S.bichos, [k]: { em: Date.now(), nivel: Math.min(100, Math.round(barriga(k)) + 60), com } };
  if (!gravar()) avisar('O navegador não deixou salvar. Baixe uma cópia em Ajustes.');
  fecharCardapio();
  const s = CENA[k].comer(k, com);
  setTimeout(() => { mostrarHumor(); if (!CENA[k].bravos()) subir(k, 'coracao', 'coracao', 'coracao'); }, s * 1000);
}
/** Desenhinhos que sobem do bicho: corações ou uma nuvem de braveza. */
function subir(k, ...quais) {
  const caixa = caixaDe(k);
  if (!caixa) return;
  const c = document.createElement('div');
  c.className = 'coracoes'; c.setAttribute('aria-hidden', 'true'); c.style.left = CENA[k].onde();
  c.innerHTML = quais.map((q, i) => figura(q, quais.length > 1 ? (i % 2 ? 22 : 30) : 44)).join('');
  caixa.append(c); setTimeout(() => c.remove(), 2600);
}
Gato.tocar(abrirCardapio); Toca.tocar(abrirCardapio);
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.gato')) fecharCardapio(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharCardapio(); });

/* ---------- Bilhetes na garrafa ---------- */
const bilhetesAbertos = () => S.bilhetes.filter((b) => !b.data || b.data <= hoje());
function garrafa() {
  const l = bilhetesAbertos(), novos = l.filter((b) => !b.lido).length;
  return l.length ? `<button class="garrafa ${novos ? 'nova' : ''}" data-a="garrafa" aria-label="${novos ? 'Abrir bilhete novo' : 'Ler os bilhetes'}">${figura('garrafa', 92)}</button>` : '';
}
function lerBilhete(i) {
  const l = bilhetesAbertos(), b = l[i];
  if (!b) return;
  janela('Bilhete', `<p class="papel">${esc(b.txt)}</p>${l.length > 1 ? `<div class="pe"><button class="btn claro" data-v="-1" ${i ? '' : 'disabled'}>Anterior</button><span class="fraco num">${i + 1} de ${l.length}</span><button class="btn claro fim" data-v="1" ${i < l.length - 1 ? '' : 'disabled'}>Próximo</button></div>` : ''}`);
  jan.querySelectorAll('[data-v]').forEach((x) => { x.onclick = () => lerBilhete(i + +x.dataset.v); });
  if (!b.lido) { b.lido = true; gravar(); jan.addEventListener('close', render, { once: true }); }
}
const paraLink = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deLink = (t) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
/** Link de bilhete aberto neste aparelho: guarda na garrafa, uma vez só. */
function receberBilhete(t) {
  let b = null;
  try { b = deLink(t); } catch { /* tratado abaixo */ }
  if (!b || !ehTxt(b.id) || !ehTxt(b.txt) || !b.txt.trim() || b.txt.length > 1000 || (b.data && !ehData(b.data))) return avisar('Este link de bilhete está incompleto.');
  if (S.bilhetes.some((x) => x.id === b.id)) return;
  mudar(() => S.bilhetes.push({ id: b.id.slice(0, 40), txt: b.txt, data: b.data || '', lido: false }), b.data > hoje() ? 'Um bilhete foi guardado para mais tarde' : 'Chegou um bilhete na garrafa');
}
/** Página de quem escreve (#escrever). Não aparece no menu. */
const telaEscrever = () => `<div class="miolo" style="max-width:640px"><div class="cab"><h1>Escrever bilhete</h1></div>
  <form id="bilhete" class="campos"><div class="campo"><label for="b-txt">Bilhete</label><textarea id="b-txt" name="txt" required maxlength="600" rows="6"></textarea></div>
  <div class="campo"><label for="b-data">Só abrir a partir de</label><input id="b-data" type="date" name="data" aria-describedby="b-aj"><p class="ajuda" id="b-aj">Em branco, abre na hora.</p></div>
  <div class="campo acoes" style="margin:0"><button class="btn" value="link">Copiar link</button><button class="btn claro" value="aqui">Pôr na garrafa deste aparelho</button></div><div class="campo" id="b-link" hidden></div></form></div>`;

/* ---------- Ícones lisos: comidas, corações, braveza e garrafa ---------- */
const FIGURAS = {
  racao: '<circle cx="8" cy="10" r="2.6" fill="#A8683A"/><circle cx="16" cy="10" r="2.600" fill="#A8683A"/><circle cx="12" cy="8.500" r="2.800" fill="#C07F4B"/><path fill="#D9485F" d="M2.500 11.500h19l-1.700 6.200A3 3 0 0 1 16.900 20H7.100a3 3 0 0 1-2.900-2.300z"/>',
  sache: '<path fill="#D9485F" d="M6.500 2.500h11a1 1 0 0 1 1 1.100L18 6l.8 13a2.300 2.300 0 0 1-2.300 2.500h-9A2.300 2.300 0 0 1 5.200 19L6 6l-.5-2.400a1 1 0 0 1 1-1.100z"/><path fill="#FBE0A0" d="M8 9l2.400 1.300a6 6 0 0 1 3.200 0L16 9v4.500a4 4 0 0 1-8 0z"/><circle cx="10.500" cy="13" r=".8" fill="#5A2A33"/><circle cx="13.500" cy="13" r=".8" fill="#5A2A33"/>',
  peixe: '<path fill="#5F9DBF" d="M2 12c2.500-4.500 6-6.500 9.800-6.500 3.200 0 5.500 1.700 7 4L22 6.800v10.400l-3.200-2.700c-1.500 2.300-3.800 4-7 4C8 18.500 4.500 16.500 2 12z"/><path fill="#CFE3EC" d="M2 12c3 2 9 3 14.500 1.500-1.300 3-3 5-6 5C7 18.300 4 15.800 2 12z" opacity=".8"/><circle cx="7.500" cy="10.500" r="1.200" fill="#17303C"/>',
  fruta: '<path stroke="#6B4A2B" stroke-width="1.800" stroke-linecap="round" d="M12 8V4.500"/><path fill="#5F8A2A" d="M12.500 5.500C14 2.500 17 2 19 2.800c-.8 2.700-3.500 4.200-6.500 2.700z"/><circle cx="12" cy="14" r="7.500" fill="#8DB83F"/><ellipse cx="9.300" cy="11.500" rx="1.700" ry="2.400" fill="#C3DE86" transform="rotate(30 9.300 11.500)"/>',
  castanha: '<path fill="#8A4F24" d="M12 3.500c5 1.500 8.500 5 8.500 10 0 4.500-3.800 7-8.500 7s-8.500-2.500-8.500-7c0-5 3.500-8.500 8.500-10z"/><path fill="#D9B07E" d="M4 15.500c2.200-1.500 13.800-1.500 16 0-1 3.300-4.300 5-8 5s-7-1.700-8-5z"/>',
  milho: '<path fill="#F4C245" d="M12 2c3 1.500 4.500 5 4.500 9s-1.500 8-4.500 9.500C9 19 7.500 15 7.500 11S9 3.500 12 2z"/><path stroke="#D99E1E" stroke-width="1.100" stroke-linecap="round" fill="none" d="M10.300 5v9M13.700 5v9M8.300 8h7.400M8 11.500h8"/><path fill="#7FA83A" d="M12 21.500C7 21.500 4.500 17 5 10.500c3.500 1.500 6 5 7 11z"/><path fill="#5F8A2A" d="M12 21.500c5 0 7.500-4.500 7-11-3.500 1.500-6 5-7 11z"/>',
  manga: '<path fill="#5F8A2A" d="M13.500 5C15 2.200 18 1.800 20 2.800c-1 2.600-3.600 3.700-6.500 2.200z"/><path fill="#F6A93B" d="M14 4.500c4.500.3 7 4 6 8.500-1.200 5.300-6 8.500-10.500 8C5 20.500 3 17 4.500 13.500 6 10 9 4.200 14 4.500z"/><path fill="#E2603F" d="M14 4.500c4.500.3 7 4 6 8.500-.5 2.200-1.600 4-3 5.300C18 13 16.500 8 11.800 5c.7-.3 1.400-.5 2.200-.5z" opacity=".85"/>',
  coracao: '<path fill="#E4546B" d="M12 20.500C6.500 16.500 3 13.200 3 9a4.800 4.800 0 0 1 9-2.300A4.800 4.800 0 0 1 21 9c0 4.200-3.500 7.500-9 11.500z"/>',
  bravo: '<path fill="#53606B" d="M7 14.500a4.500 4.500 0 0 1-.4-9A5.500 5.500 0 0 1 17 6.300a4.200 4.200 0 0 1 .3 8.200z"/><path fill="#F4C245" d="M12.800 11l-4 6h3l-1.200 5 5-7h-3.200l1.400-4z"/>',
  garrafa: ['0 0 64 26', '<path fill="#8FD3C1" d="M10 2h26c6 0 8 5 14 5h4v12h-4c-6 0-8 5-14 5H10C5 24 2 19 2 13S5 2 10 2z"/><rect x="11" y="7" width="22" height="12" rx="2" fill="#FFF6DE"/><path stroke="#C9A970" stroke-width="1.800" stroke-linecap="round" d="M15 11h14M15 15h9"/><path stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7" d="M11 4.800h22"/><rect x="53" y="8" width="9" height="10" rx="2.500" fill="#A8744A"/>']
};
const figura = (n, larg = 28) => { const f = FIGURAS[n], [v, d] = Array.isArray(f) ? f : ['0 0 24 24', f], [, , w, h] = v.split(' '); return `<svg width="${larg}" height="${Math.round(larg * h / w)}" viewBox="${v}" fill="none" aria-hidden="true">${d}</svg>`; };

/* ---------- Desenho da página ---------- */
function render() {
  const f = document.activeElement, alvo = f?.dataset?.a ? [...f.attributes].filter((a) => a.name.startsWith('data-')).map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join('') : f?.id && f.id !== 'tela' ? '#' + f.id : '';
  Temas.aplicar(S.tema);
  $('#marca-nome').textContent = S.nome || 'Carteirinha';
  $('#nav').hidden = $('#avatar').hidden = !S.pronto;
  $('#avatar').innerHTML = retrato(); $('#avatar').toggleAttribute('aria-current', U.tela === 'perfil');
  $('#nav').innerHTML = NAV.map(([k, t]) => `<a href="#${k}" ${U.tela === k ? 'aria-current="page"' : ''}>${IC[k]}${t}</a>`).join('');
  const faixa = S.exemplo ? '<div class="miolo"><div class="faixa"><span>Dados de exemplo</span><button class="link" data-a="limpar-exemplo">Começar do zero</button></div></div>' : '';
  $('#tela').innerHTML = !S.pronto || U.tela === 'escrever' ? telaBoasVindas() : { inicio: telaInicio, dinheiro: telaDinheiro, agenda: telaAgenda, tarefas: telaTarefas, perfil: telaPerfil }[U.tela]() + faixa;
  if (U.tela === 'escrever') $('#tela').innerHTML = telaEscrever();
  U.colou = '';
  /* O Cutico tem uma frutinha por conta paga no mês. */
  if (caixaDe('cutico')) { Toca.montar(caixaDe('cutico')); mostrarHumor(); Toca.frutas(contasPagasNoMes()); }
  if (caixaDe('akira')) {
    Gato.montar(caixaDe('akira'));
    mostrarHumor();
    if (U.festa) { U.festa = false; Gato.acordar(); }
  }
  pintarCeu();
  if (S.pronto && U.tela === 'inicio') desenharGrafico();
  if (alvo && !document.activeElement?.dataset?.a) document.querySelector(alvo)?.focus({ preventScroll: true });
}
function rota() {
  const [t, a] = location.hash.slice(1).split('/');
  if ((t === 'bilhete' || t === 'sincronizar') && a) {
    history.replaceState(null, '', location.pathname + location.search + '#inicio'); // o conteúdo do link não fica no endereço
    U.tela = 'inicio'; render();
    if (t === 'bilhete') receberBilhete(a); else entrarSinc(a);
    return;
  }
  const nova = NAV.some((n) => n[0] === t) || t === 'escrever' || t === 'perfil' ? t : 'inicio', mudou = nova !== U.tela || (a && a !== U.aba);
  U.tela = nova;
  U.aba = ABAS.some((x) => x[0] === a) ? a : 'lancamentos';
  render();
  if (mudou) { window.scrollTo(0, 0); $('#tela').focus({ preventScroll: true }); }
  $('.abas [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
let tAviso;
function avisar(txt, desfazer) {
  clearTimeout(tAviso);
  $('#aviso').innerHTML = `<div class="aviso"><span>${esc(txt)}</span>${desfazer ? '<button class="link">Desfazer</button>' : ''}</div>`;
  if (desfazer) $('#aviso button').onclick = desfazer;
  tAviso = setTimeout(() => { $('#aviso').innerHTML = ''; }, desfazer ? 8000 : 3500);
}

/* ---------- Janela de formulário ---------- */
const fechar = () => jan.close();
/** campos: {n, r, t, meio, obrig, op, ajuda}. salvar(v) devolve {campo: 'erro'} para manter a janela aberta. */
function formulario({ titulo, campos, v = {}, botao = 'Salvar', salvar, extras = [] }) {
  const campo = (c) => {
    const id = 'f-' + c.n, val = v[c.n] ?? '';
    if (c.t === 'check') return `<div class="campo"><label class="caixa"><input type="checkbox" class="marcador" name="${c.n}" ${val ? 'checked' : ''}>${c.r}</label></div>`;
    if (c.t === 'bicho') return `<fieldset class="campo"><legend>${c.r}</legend><div class="bichos">${Object.entries(BICHOS).map(([k, b]) => `<label style="--cor:${b[1]}"><input type="radio" name="${c.n}" value="${k}" ${k === val ? 'checked' : ''} aria-label="${b[0]}">${bicho(k)}</label>`).join('')}</div></fieldset>`;
    const com = `id="${id}" name="${c.n}" aria-describedby="${id}-e${c.ajuda ? ` ${id}-a` : ''}"`;
    const el = c.t === 'select' ? `<select ${com}>${c.op.map((o) => { const [a, b] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(a)}" ${String(a) === String(val) ? 'selected' : ''}>${esc(b)}</option>`; }).join('')}</select>`
      : c.t === 'area' ? `<textarea ${com} maxlength="600">${esc(val)}</textarea>`
        : c.t === 'dinheiro' ? `<input ${com} inputmode="decimal" autocomplete="off" placeholder="0,00" class="num ${c.grande ? 'grande' : ''}" value="${val === '' ? '' : paraCampo(val)}">`
          : `<input ${com} type="${c.t || 'text'}" ${c.t === 'number' ? `min="${c.min}" max="${c.max}" inputmode="numeric"` : ''} ${!c.t ? 'maxlength="100" autocomplete="off"' : ''} value="${esc(val)}">`;
    return `<div class="campo ${c.meio ? 'meio' : ''} ${c.mais ? 'mais' : ''}"><label for="${id}">${c.r}</label>${el}${c.ajuda ? `<p class="ajuda" id="${id}-a">${c.ajuda}</p>` : ''}<p class="erro" id="${id}-e" hidden></p></div>`;
  };
  jan.innerHTML = `<form class="jan" method="dialog" novalidate><div class="cab"><h2 id="jan-t">${esc(titulo)}</h2><button type="button" class="so-icone" data-fechar aria-label="Fechar">${IC.x}</button></div><div class="campos ${campos.some((c) => c.mais && v[c.n] && !c.padrao) ? 'tudo' : ''}">${campos.filter((c) => !c.mais).concat(campos.filter((c) => c.mais)).map(campo).join('')}</div>${campos.some((c) => c.mais) ? '<button type="button" class="link" data-mais>Mais opções</button>' : ''}<div class="pe">${extras.map((e, i) => `<button type="button" class="btn ${e.classe || 'perigo'}" data-extra="${i}">${e.r}</button>`).join('')}<button class="btn fim">${botao}</button></div></form>`;
  const f = $('form', jan);
  $('[data-fechar]', jan).onclick = fechar;
  const bMais = $('[data-mais]', jan), abreMais = () => { $('.campos', jan).classList.add('tudo'); if (bMais) bMais.hidden = true; };
  if (bMais) { bMais.hidden = $('.campos', jan).classList.contains('tudo'); bMais.onclick = () => { abreMais(); $('.mais input,.mais select', jan)?.focus(); }; }
  extras.forEach((e, i) => { $(`[data-extra="${i}"]`, jan).onclick = () => { if (!e.fica) fechar(); e.fn(); }; });
  f.onsubmit = (ev) => {
    ev.preventDefault();
    const r = {}, erros = {};
    for (const c of campos) {
      const el = f.elements[c.n];
      if (c.t === 'check') { r[c.n] = el.checked; continue; }
      const x = el.value.trim();
      r[c.n] = x;
      if (el.validity?.badInput) erros[c.n] = 'Complete este campo ou deixe em branco.';
      else if (!x) { if (c.obrig) erros[c.n] = c.t === 'dinheiro' ? 'Informe o valor.' : 'Preencha este campo.'; else if (c.t === 'dinheiro') r[c.n] = 0; }
      else if (c.t === 'dinheiro') { r[c.n] = lerDinheiro(x); if (Number.isNaN(r[c.n]) || Math.abs(r[c.n]) > 1e11) erros[c.n] = 'Escreva só o valor, como 120,50.'; else if (!c.negativo && r[c.n] <= 0 && c.obrig) erros[c.n] = 'O valor precisa ser maior que zero.'; }
      else if (c.t === 'number') { r[c.n] = Number(x); if (!Number.isInteger(r[c.n]) || r[c.n] < c.min || r[c.n] > c.max) erros[c.n] = `Use um número de ${c.min} a ${c.max}.`; }
      else if (c.t === 'date' && !ehData(x)) erros[c.n] = 'Data inválida.';
    }
    const e2 = Object.keys(erros).length ? erros : salvar(r) || {};
    if (!Object.keys(e2).length) return;
    let prim = null;
    if (campos.some((c) => c.mais && e2[c.n])) abreMais();
    for (const c of campos) {
      const p = $(`#f-${c.n}-e`, jan), el = $(`#f-${c.n}`, jan);
      if (!p) continue;
      p.hidden = !e2[c.n]; p.textContent = e2[c.n] || '';
      if (e2[c.n]) { el.setAttribute('aria-invalid', 'true'); prim ??= el; } else el.removeAttribute('aria-invalid');
    }
    prim?.focus();
  };
  if (!jan.open) jan.showModal();
  $('.campos input,.campos select', jan)?.focus();
}
/** Janela só de leitura. */
function janela(titulo, html) {
  jan.innerHTML = `<div class="jan"><div class="cab"><h2 id="jan-t">${esc(titulo)}</h2><button class="so-icone" data-fechar aria-label="Fechar">${IC.x}</button></div>${html}</div>`;
  $('[data-fechar]', jan).onclick = fechar;
  if (!jan.open) jan.showModal();
}
/** Fecha a janela e só então muda os dados, para o foco voltar ao botão que a abriu. */
const concluir = (fn, msg, desf) => { fechar(); mudar(fn, msg, desf); };
const tira = (lista, id) => { S[lista] = S[lista].filter((x) => x.id !== id); };

function formLanc(id, tipo = 'saida') {
  const l = S.lanc.find((x) => x.id === id);
  tipo = l ? l.tipo : tipo;
  const sai = tipo === 'saida', cats = sai ? CAT_SAI : CAT_ENTRA;
  const campos = [
    { n: 'valor', r: 'Valor', t: 'dinheiro', obrig: 1, grande: 1 },
    { n: 'desc', r: sai ? 'Com o quê?' : 'De onde veio?', obrig: 1 },
    { n: 'cat', r: 'Categoria', t: 'select', op: l && !cats.includes(l.cat) ? [...cats, l.cat] : cats, meio: 1 },
    { n: 'data', r: 'Data', t: 'date', obrig: 1, meio: 1 }];
  if (!l && sai) campos.push({ n: 'vezes', r: 'Parcelas', t: 'number', min: 1, max: 60, obrig: 1, meio: 1, mais: 1, padrao: 1 });
  if (!l?.contaId) campos.push({ n: 'pago', r: sai ? 'Já paguei' : 'Já recebi', t: 'check' });
  formulario({
    titulo: l ? 'Editar lançamento' : sai ? 'Gastei' : 'Recebi', campos, v: l || { data: hoje(), pago: true, vezes: 1, cat: sai ? 'Mercado' : 'Salário' },
    extras: l ? [{ r: 'Apagar', fn: () => mudar(() => tira('lanc', id), 'Lançamento apagado', true) }] : [],
    salvar: (r) => {
      if (l) return concluir(() => Object.assign(l, r), 'Lançamento salvo');
      const n = r.vezes || 1, base = Math.floor(r.valor / n);
      if (base < 1) return { vezes: 'Parcelas demais para esse valor.' };
      concluir(() => {
        for (let i = 0; i < n; i++) S.lanc.push({ id: novoId(), tipo, desc: n > 1 ? `${r.desc} (${i + 1}/${n})` : r.desc, valor: base + (i < r.valor - base * n ? 1 : 0), cat: r.cat, data: noMes(somaMes(mesDe(r.data), i), +r.data.slice(8)), pago: i === 0 && r.pago });
      }, n > 1 ? `Compra em ${n} parcelas salva` : sai ? 'Gasto salvo' : 'Entrada salva', true);
    }
  });
}
function formConta(id) {
  const c = S.contas.find((x) => x.id === id), mh = mesDe(hoje());
  /* Dia que já passou: começa no mês que vem, para a conta nova não nascer atrasada. */
  const comeco = (dia) => (noMes(mh, dia) < hoje() ? somaMes(mh, 1) : mh);
  formulario({
    titulo: c ? 'Editar conta fixa' : 'Nova conta fixa',
    v: c ? { ...c, cat: `${c.tipo}|${c.cat}` } : { cat: 'saida|Moradia', dia: 10, desde: comeco(10), bicho: Object.keys(BICHOS)[S.contas.length % Object.keys(BICHOS).length] },
    campos: [
      { n: 'nome', r: 'Nome', obrig: 1 },
      { n: 'valor', r: 'Valor por mês', t: 'dinheiro', obrig: 1, meio: 1 }, { n: 'dia', r: 'Dia do mês', t: 'number', min: 1, max: 31, obrig: 1, meio: 1 },
      { n: 'cat', r: 'Tipo e categoria', t: 'select', op: CAT_SAI.map((k) => [`saida|${k}`, `Sai: ${k}`]).concat(CAT_ENTRA.map((k) => [`entrada|${k}`, `Entra: ${k}`])) },
      { n: 'desde', r: 'Começa em', t: 'month', obrig: 1, meio: 1, mais: 1, padrao: 1 }, { n: 'ate', r: 'Termina em', t: 'month', meio: 1, mais: 1 },
      { n: 'bicho', r: 'Adesivo', t: 'bicho' }],
    extras: c ? [{ r: 'Apagar', fn: () => mudar(() => { S.lanc.forEach((l) => { if (l.contaId === id) { delete l.contaId; delete l.comp; } }); tira('contas', id); }, 'Conta apagada. Os pagamentos já feitos continuam nos lançamentos.', true) }] : [],
    salvar: (r) => {
      if (!ehMes(r.desde)) return { desde: 'Use ano e mês, como 2027-01.' };
      if (r.ate && !ehMes(r.ate)) return { ate: 'Use ano e mês, como 2027-12.' };
      if (r.ate && r.ate < r.desde) return { ate: 'O fim vem antes do começo.' };
      const [tipo, cat] = r.cat.split('|');
      concluir(() => { const n = { ...r, tipo, cat }; if (c) Object.assign(c, n); else S.contas.push({ id: novoId(), ...n }); }, 'Conta fixa salva');
    }
  });
  if (!c) {
    let mexeu = false;
    $('#f-desde').oninput = () => { mexeu = true; };
    $('#f-dia').oninput = (e) => { const d = +e.target.value; if (!mexeu && d >= 1 && d <= 31) $('#f-desde').value = comeco(d); };
  }
}
function formQuitar({ conta, comp, id }) {
  const c = S.contas.find((x) => x.id === conta), l = c ? lancDaConta(c, comp) : S.lanc.find((x) => x.id === id);
  const x = c || l;
  if (!x) return;
  const entra = x.tipo === 'entrada', feito = c && l;
  formulario({
    titulo: `${c ? c.nome : l.desc}${c ? `, ${MESES[+comp.slice(5) - 1]}` : ''}`, botao: feito ? 'Salvar' : entra ? 'Recebi' : 'Paguei',
    v: { valor: (l || c).valor, data: feito ? l.data : hoje() },
    campos: [{ n: 'valor', r: entra ? 'Valor recebido' : 'Valor pago', t: 'dinheiro', obrig: 1, grande: 1 }, { n: 'data', r: entra ? 'Recebido em' : 'Pago em', t: 'date', obrig: 1 }],
    extras: feito ? [{ r: entra ? 'Ainda não recebi' : 'Ainda não paguei', fn: () => mudar(() => tira('lanc', l.id), 'Adesivo retirado', true) }] : [],
    salvar: (r) => concluir(() => {
      if (l) Object.assign(l, r, { pago: true });
      else { S.lanc.push({ id: novoId(), tipo: c.tipo, desc: c.nome, cat: c.cat, ...r, pago: true, contaId: c.id, comp }); U.colou = c.id + comp; }
    }, feito ? 'Pagamento salvo' : entra ? 'Marcado como recebido' : 'Marcado como pago', true)
  });
}
function formLimite(cat) {
  formulario({
    titulo: 'Limite do mês', v: { cat: cat || 'Mercado', valor: (cat && S.limites[cat]) || '' },
    campos: [{ n: 'cat', r: 'Categoria', t: 'select', op: cat && !CAT_SAI.includes(cat) ? [...CAT_SAI, cat] : CAT_SAI }, { n: 'valor', r: 'Gastar no máximo', t: 'dinheiro', obrig: 1, grande: 1 }],
    extras: cat && S.limites[cat] ? [{ r: 'Tirar limite', fn: () => mudar(() => { delete S.limites[cat]; }, 'Limite retirado', true) }] : [],
    salvar: (r) => concluir(() => { S.limites[r.cat] = r.valor; }, 'Limite salvo')
  });
}
function formMeta(id) {
  const m = S.metas.find((x) => x.id === id);
  formulario({
    titulo: m ? 'Editar meta' : 'Nova meta', v: m || {},
    campos: [{ n: 'nome', r: 'Para quê?', obrig: 1 }, { n: 'alvo', r: 'Quanto quer juntar', t: 'dinheiro', obrig: 1, meio: 1 }, { n: 'prazo', r: 'Até quando', t: 'date', meio: 1 }],
    extras: m ? [{ r: 'Apagar', fn: () => mudar(() => tira('metas', id), 'Meta apagada. O valor voltou para o saldo.', true) }] : [],
    salvar: (r) => concluir(() => { if (m) Object.assign(m, r); else S.metas.push({ id: novoId(), ...r, mov: [] }); }, 'Meta salva')
  });
}
function formAporte(id, tirar) {
  const m = S.metas.find((x) => x.id === id), g = guardado(m);
  formulario({
    titulo: `${tirar ? 'Tirar de' : 'Guardar em'} ${m.nome}`, botao: tirar ? 'Tirar' : 'Guardar',
    campos: [{ n: 'valor', r: 'Valor', t: 'dinheiro', obrig: 1, grande: 1, ajuda: tirar ? `Guardado: ${din(g)}.` : `Saldo de hoje: ${din(saldoHoje())}.` }],
    salvar: (r) => {
      if (tirar && r.valor > g) return { valor: `Só há ${din(g)} nesta meta.` };
      const chegou = !tirar && g < m.alvo && g + r.valor >= m.alvo;
      concluir(() => m.mov.push({ id: novoId(), data: hoje(), valor: tirar ? -r.valor : r.valor }), chegou ? `Meta alcançada: ${m.nome}` : tirar ? 'Valor retirado da meta' : 'Valor guardado', true);
      if (chegou) { U.festa = true; location.hash = 'inicio'; } // o Akira acorda para comemorar
    }
  });
}
function formDesejo(id) {
  const d = S.desejos.find((x) => x.id === id);
  formulario({
    titulo: d ? 'Editar desejo' : 'Novo desejo', v: d ? { ...d, topo: S.desejos[0] === d } : {},
    campos: [{ n: 'nome', r: 'O quê?', obrig: 1 }, { n: 'valor', r: 'Quanto custa', t: 'dinheiro', obrig: 1 }, { n: 'topo', r: 'Este vem primeiro', t: 'check' }],
    extras: d ? [{ r: 'Apagar', fn: () => mudar(() => tira('desejos', id), 'Desejo apagado', true) }] : [],
    salvar: ({ topo, ...r }) => concluir(() => {
      const n = d ? Object.assign(d, r) : { id: novoId(), ...r };
      if (topo) S.desejos = [n, ...S.desejos.filter((x) => x !== n)]; else if (!d) S.desejos.push(n);
    }, 'Desejo salvo')
  });
}
function formComprei(id) {
  const d = S.desejos.find((x) => x.id === id);
  formulario({
    titulo: d.nome, botao: 'Comprei', v: { valor: d.valor, data: hoje(), cat: 'Compras' },
    campos: [{ n: 'valor', r: 'Valor pago', t: 'dinheiro', obrig: 1, grande: 1 }, { n: 'cat', r: 'Categoria', t: 'select', op: CAT_SAI, meio: 1 }, { n: 'data', r: 'Data', t: 'date', obrig: 1, meio: 1 }],
    salvar: (r) => concluir(() => { S.lanc.push({ id: novoId(), tipo: 'saida', desc: d.nome, ...r, pago: true }); tira('desejos', id); }, 'Compra salva nos lançamentos', true)
  });
}
function formData(id) {
  const x = S.datas.find((y) => y.id === id);
  formulario({
    titulo: x ? 'Editar data' : 'Nova data especial', v: x || { conta: true },
    campos: [{ n: 'nome', r: 'O quê?', obrig: 1 }, { n: 'data', r: 'Dia em que começou', t: 'date', obrig: 1 }, { n: 'conta', r: 'Mostrar quantos anos faz', t: 'check' }],
    extras: x ? [{ r: 'Apagar', fn: () => mudar(() => tira('datas', id), 'Data apagada', true) }] : [],
    salvar: (r) => concluir(() => { if (x) Object.assign(x, r); else S.datas.push({ id: novoId(), ...r }); }, 'Data salva')
  });
}

/* ---------- Sincronização ---------- */
async function painelSinc() {
  if (!Sinc.ativo()) {
    janela('Sincronizar aparelhos', `<p>Celular e computador com os mesmos dados.</p><div class="opcoes">${S.pronto && !S.exemplo ? '<button class="btn" data-o="criar">Ligar neste aparelho</button>' : ''}<button class="btn claro" data-o="tenho">Já tenho um código</button></div><p id="passo" class="fraco nota" role="status"></p>`);
    $('[data-o=tenho]', jan).onclick = () => entrarSinc();
    const b = $('[data-o=criar]', jan);
    if (b) b.onclick = async () => { b.disabled = true; try { await Sinc.criar(); if (jan.open) painelSinc(); } catch { b.disabled = false; $('#passo').textContent = 'Não consegui ligar agora. Confira a internet e tente de novo.'; } };
    return;
  }
  janela('Sincronizar aparelhos', `<p class="fraco">${Sinc.situacao()}</p><p style="margin-top:12px">Abra este link no outro aparelho:</p><p class="codigo">${Sinc.codigo()}</p><p class="fraco nota">Quem tiver o código vê tudo. Não publique.</p>
    <div class="opcoes"><button class="btn" data-o="link">Copiar link</button><button class="btn perigo" data-o="sair">Desligar neste aparelho</button></div>`);
  $('[data-o=link]', jan).onclick = async () => { await copiar(`${location.origin}${location.pathname}#sincronizar/${Sinc.codigo()}`); fechar(); avisar('Link copiado'); };
  $('[data-o=sair]', jan).onclick = () => { Sinc.sair(); fechar(); avisar('Sincronização desligada. Os dados continuam aqui.'); };
}
function entrarSinc(cod = '') {
  if (!Sinc.ligavel()) return avisar('A sincronização ainda não está ligada neste site.');
  const temDados = S.pronto && !S.exemplo;
  formulario({
    titulo: 'Entrar com código', botao: temDados ? 'Trocar os dados daqui' : 'Entrar', v: { cod },
    campos: [{ n: 'cod', r: 'Código', obrig: 1, ajuda: temDados ? 'Os dados deste aparelho serão trocados pelos do código. Uma cópia deles é baixada antes.' : '' }],
    salvar: (r) => {
      const b = $('.pe .fim', jan), erro = (t) => { b.disabled = false; const p = $('#f-cod-e', jan); if (p) { p.hidden = false; p.textContent = t; } };
      b.disabled = true;
      Sinc.buscar(r.cod.split('/').pop()).then((entra) => {
        if (!entra) return erro('Código não encontrado. Confira as letras.');
        if (temDados) baixar(`carteirinha-antes-de-sincronizar-${hoje()}.json`, JSON.stringify(S, null, 1), 'application/json');
        fechar(); entra(); avisar('Aparelhos sincronizados');
      }).catch(() => erro('Não consegui buscar agora. Confira a internet e tente de novo.'));
      return { cod: ' ' };
    }
  });
}
async function copiar(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }

function formComp(id, d) {
  const c = S.comp.find((x) => x.id === id);
  const extras = c ? [{ r: c.rep ? 'Apagar todos' : 'Apagar', fn: () => mudar(() => tira('comp', id), 'Compromisso apagado', true) }] : [];
  if (c?.rep) extras.push({ r: `Apagar só ${curta(d)}`, fn: () => mudar(() => c.exc.push(d), 'Dia apagado', true) });
  if (c) extras.push({ r: 'Pôr no calendário do celular', classe: 'claro', fica: 1, fn: () => baixar(`${semAcento(c.titulo).replace(/[^a-z0-9]+/g, '-') || 'compromisso'}.ics`, ics(c), 'text/calendar') });
  formulario({
    titulo: c ? 'Editar compromisso' : 'Marcar compromisso', v: c || { data: d || hoje(), tipo: 'Trabalho', rep: '' }, extras,
    campos: [{ n: 'titulo', r: 'O quê?', obrig: 1 }, { n: 'data', r: c?.rep ? 'Começa em' : 'Dia', t: 'date', obrig: 1 }, { n: 'tipo', r: 'Tipo', t: 'select', op: TIPOS, meio: 1, mais: 1, padrao: 1 },
      { n: 'hora', r: 'Começa às', t: 'time', meio: 1 }, { n: 'fim', r: 'Termina às', t: 'time', meio: 1 },
      { n: 'rep', r: 'Repete', t: 'select', op: [['', 'Não'], ['semanal', 'Toda semana'], ['mensal', 'Todo mês'], ['anual', 'Todo ano']], meio: 1, mais: 1 }, { n: 'ate', r: 'Repete até', t: 'date', mais: 1 },
      { n: 'local', r: 'Onde', mais: 1 }, { n: 'obs', r: 'Observações', t: 'area', mais: 1 }],
    salvar: (r) => {
      if (r.fim && !r.hora) return { hora: 'Informe também a hora de começar.' };
      if (!r.rep) r.ate = '';
      if (r.ate && r.ate < r.data) return { ate: 'O fim vem antes do começo.' };
      concluir(() => { if (c) Object.assign(c, r); else S.comp.push({ id: novoId(), ...r, exc: [] }); U.dia = c && r.rep ? U.dia : r.data; if (!c) U.calMes = mesDe(r.data); }, 'Compromisso salvo');
    }
  });
}
function formTarefa(id) {
  const t = S.tarefas.find((x) => x.id === id);
  formulario({
    titulo: 'Editar tarefa', v: t, campos: [{ n: 'txt', r: 'Tarefa', obrig: 1 }, { n: 'data', r: 'Para quando', t: 'date' }, { n: 'obs', r: 'Observações', t: 'area' }],
    extras: [{ r: 'Apagar', fn: () => mudar(() => tira('tarefas', id), 'Tarefa apagada', true) }], salvar: (r) => concluir(() => Object.assign(t, r), 'Tarefa salva')
  });
}
function formSaldo(primeira) {
  formulario({
    titulo: primeira ? 'Quanto você tem hoje?' : 'Nome e saldo', botao: primeira ? 'Começar' : 'Salvar', v: { nome: S.nome, saldo: primeira ? '' : saldoHoje() },
    campos: [{ n: 'saldo', r: primeira ? 'Some conta e dinheiro em mãos' : 'Saldo de hoje', t: 'dinheiro', negativo: 1, grande: 1, obrig: !primeira, ajuda: primeira ? '' : 'Sem contar o que está guardado.' }, { n: 'nome', r: 'Seu nome', obrig: 1 }],
    salvar: (r) => concluir(() => { S.inicial += r.saldo - saldoHoje(); S.nome = r.nome; S.pronto = true; }, primeira ? null : 'Salvo')
  });
}

/* ---------- Arquivos ---------- */
function baixar(nome, txt, tipo) {
  const u = URL.createObjectURL(new Blob([txt], { type: tipo })), a = document.createElement('a');
  a.href = u; a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
}
function ics(c) {
  const e = (t) => String(t || '').replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), D = (d, h) => d.replace(/-/g, '') + (h ? `T${h.replace(':', '')}00` : '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Carteirinha//PT', 'BEGIN:VEVENT', `UID:${c.id}@carteirinha`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `SUMMARY:${e(c.titulo)}`];
  if (c.hora) {
    L.push(`DTSTART:${D(c.data, c.hora)}`);
    if (c.fim) L.push(`DTEND:${D(c.fim > c.hora ? c.data : somaDias(c.data, 1), c.fim)}`); else L.push('DURATION:PT1H');
  } else L.push(`DTSTART;VALUE=DATE:${D(c.data)}`, `DTEND;VALUE=DATE:${D(somaDias(c.data, 1))}`);
  const dia = +c.data.slice(8), dias = dia > 28 ? `;BYMONTHDAY=${Array.from({ length: dia - 27 }, (_, i) => 28 + i).join(',')};BYSETPOS=-1` : '';
  const regra = { semanal: 'FREQ=WEEKLY', mensal: 'FREQ=MONTHLY' + dias, anual: 'FREQ=YEARLY' + (dias ? `;BYMONTH=${+c.data.slice(5, 7)}${dias}` : '') }[c.rep];
  if (regra) L.push(`RRULE:${regra}${c.ate ? `;UNTIL=${D(c.ate, c.hora ? '23:59' : '')}` : ''}`);
  for (const x of c.exc) L.push(c.hora ? `EXDATE:${D(x, c.hora)}` : `EXDATE;VALUE=DATE:${D(x)}`);
  if (c.local) L.push(`LOCATION:${e(c.local)}`);
  if (c.obs) L.push(`DESCRIPTION:${e(c.obs)}`);
  L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(c.titulo)}`, 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '');
  return L.join('\r\n');
}
function restaurar() {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = '.json,application/json';
  i.onchange = async () => {
    let d = null;
    try { d = JSON.parse(await i.files[0].text()); } catch { /* tratado abaixo */ }
    if (!valido(d)) return avisar('Este arquivo não é uma cópia da carteirinha.');
    mudar(() => { S = completa(d); }, 'Cópia restaurada', true);
  };
  i.click();
}
let instalar = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instalar = e; });
function ajustes() {
  jan.innerHTML = `<div class="jan"><div class="cab"><h2 id="jan-t">Ajustes</h2><button class="so-icone" data-fechar aria-label="Fechar">${IC.x}</button></div>
    <fieldset class="temas"><legend>Tema</legend>${Object.entries(Temas.LISTA).map(([k, t]) => `<label><input type="radio" name="tema" value="${k}" ${k === Temas.atual ? 'checked' : ''}>${Temas.miniatura(k)}${t.nome}</label>`).join('')}</fieldset>
    ${Sinc.ativo() ? '' : '<p>Os dados ficam só neste aparelho. Baixe uma cópia de vez em quando.</p>'}
    <div class="opcoes">${Sinc.ligavel() ? '<button class="btn claro" data-o="sinc">Sincronizar aparelhos</button>' : ''}<button class="btn" data-o="copia">Baixar cópia</button><button class="btn claro" data-o="rest">Restaurar cópia</button>${S.pronto ? '<button class="btn claro" data-o="saldo">Corrigir nome e saldo</button>' : ''}<button class="btn claro" data-o="inst">Instalar no aparelho</button>${S.pronto ? '<button class="btn perigo" data-o="zerar">Apagar tudo</button>' : ''}</div><p id="passo" class="fraco" style="margin-top:12px" role="status"></p></div>`;
  const acao = {
    copia: () => { baixar(`carteirinha-${hoje()}.json`, JSON.stringify(S, null, 1), 'application/json'); fechar(); avisar('Cópia baixada'); },
    rest: () => { fechar(); restaurar(); }, saldo: () => formSaldo(false), sinc: painelSinc,
    zerar: () => { const s = Sinc.ativo(); Sinc.sair(); fechar(); mudar(() => { S = vazio(); }, s ? 'Tudo apagado neste aparelho, e a sincronização foi desligada' : 'Tudo apagado', true); },
    inst: async () => { if (instalar) { fechar(); instalar.prompt(); instalar = null; } else $('#passo').textContent = 'No iPhone: abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. No Android: abra o menu do Chrome e toque em Instalar app.'; }
  };
  jan.querySelectorAll('[data-o]').forEach((b) => { b.onclick = acao[b.dataset.o]; });
  jan.querySelectorAll('[name=tema]').forEach((x) => { x.onchange = () => mudar(() => { S.tema = x.value; }); });
  $('[data-fechar]', jan).onclick = fechar;
  if (!jan.open) jan.showModal();
}

/* ---------- Exemplo (fictício) ---------- */
function exemplo() {
  const d = vazio(), h = hoje(), m0 = mesDe(h), ini = somaMes(m0, -5);
  Object.assign(d, { pronto: true, exemplo: true, inicial: 124000, limites: { Mercado: 60000, Lazer: 20000, Transporte: 25000 } });
  const conta = (nome, valor, dia, tipo, cat, b) => { const c = { id: novoId(), nome, valor, dia, tipo, cat, bicho: b, desde: ini, ate: '' }; d.contas.push(c); return c; };
  const fixas = [conta('Aluguel', 95000, 10, 'saida', 'Moradia', 'cao'), conta('Internet', 9990, 15, 'saida', 'Moradia', 'peixe'), conta('Energia', 16500, 20, 'saida', 'Moradia', 'passaro'), conta('Pós-graduação', 48000, 28, 'saida', 'Estudos', 'gato'), conta('Celular', 4500, 25, 'saida', 'Assinaturas', 'coelho'), conta('Salário', 320000, 5, 'entrada', 'Salário', 'tartaruga')];
  const l = (tipo, desc, valor, data, cat, pago = true, mais = {}) => d.lanc.push({ id: novoId(), tipo, desc, valor, data, cat, pago, ...mais });
  for (let i = 0; i < 6; i++) {
    const m = somaMes(ini, i);
    for (const c of fixas) { const v = noMes(m, c.dia); if (v < h && !(i === 5 && c.nome === 'Energia')) l(c.tipo, c.nome, c.nome === 'Energia' ? 14200 + i * 830 : c.valor, v, c.cat, true, { contaId: c.id, comp: m }); }
    [['Mercado da semana', 18640 + i * 900, 3, 'Mercado'], ['Feira', 7450, 12, 'Mercado'], ['Mercado', 21080 + i * 1500, 19, 'Mercado'], ['Gasolina', 12000, 8, 'Transporte'], ['Cinema', 5600, 14, 'Lazer'], ['Jantar', 9800 + i * 2100, 17, 'Lazer'], ['Farmácia', 4370, 11, 'Saúde'], ['Livros', i === 2 ? 98000 : 3500, 9, 'Estudos']].forEach(([n, v, dia, c]) => { const x = noMes(m, dia); if (x <= h) l('saida', n, v, x, c); });
  }
  l('saida', 'Fone de ouvido (2/3)', 8900, somaDias(h, 4), 'Compras', false); l('saida', 'Fone de ouvido (3/3)', 8900, somaDias(h, 34), 'Compras', false);
  d.metas = [{ id: novoId(), nome: 'Reserva', alvo: 600000, prazo: '', mov: [{ id: novoId(), data: ini + '-06', valor: 85000 }] }, { id: novoId(), nome: 'Viagem para a praia', alvo: 180000, prazo: somaMes(m0, 6) + '-10', mov: [{ id: novoId(), data: ini + '-06', valor: 63000 }] }];
  const c = (titulo, n, hora, fim, tipo, local, rep = '') => d.comp.push({ id: novoId(), titulo, data: somaDias(h, n), hora, fim, tipo, local, rep, ate: '', obs: '', exc: [] });
  c('Aula da pós', 1, '19:00', '22:00', 'Estudo', 'Online', 'semanal'); c('Dentista', 2, '09:30', '', 'Saúde', 'Centro'); c('Reunião de equipe', 0, '14:00', '15:00', 'Trabalho', ''); c('Almoço em família', 5, '12:00', '', 'Família', ''); c('Academia', -7, '07:00', '08:00', 'Saúde', '', 'semanal');
  d.tarefas = [['Renovar a carteira do conselho', 3], ['Enviar currículo atualizado', 0], ['Comprar presente', 1], ['Organizar os certificados', null], ['Trocar a senha do banco', null]].map(([txt, n]) => ({ id: novoId(), txt, data: n === null ? '' : somaDias(h, n), obs: '', feita: '' }));
  d.desejos = [['Tênis novo', 35000], ['Estetoscópio novo', 98000], ['Notebook', 420000]].map(([nome, valor]) => ({ id: novoId(), nome, valor }));
  const faz = (n, a) => { const x = somaDias(h, n); return noMes(`${+x.slice(0, 4) - a}${x.slice(4, 7)}`, +x.slice(8)); };
  d.datas = [['Namoro', faz(40, 3), true], ['Aniversário da mãe', faz(6, 55), false]].map(([nome, data, conta]) => ({ id: novoId(), nome, data, conta }));
  d.bilhetes = [{ id: novoId(), txt: 'Este é um bilhete de exemplo.\nO seu recado aparece aqui.', data: '', lido: false, exemplo: true }];
  return d;
}

/* ---------- Toques ---------- */
const ACOES = {
  ajustes, retro: (d) => retrospectiva(d.ano), conquista: (d) => contarConquista(+d.i), perfil: formPerfil, foto: escolherFoto, comecar: () => formSaldo(true),
  exemplo: () => mudar(() => { const { bilhetes, tema, foto } = S, x = aniversario(); S = exemplo(); Object.assign(S, { tema, foto }); S.bilhetes.push(...bilhetes); if (x) S.datas.push(x); }),
  'limpar-exemplo': () => { const { nome, tema, foto } = S, bilhetes = S.bilhetes.filter((x) => !x.exemplo), datas = S.datas.filter((x) => x.id === ANIV); mudar(() => { S = Object.assign(vazio(), { nome, tema, foto, bilhetes, datas }); }, 'Exemplos apagados', true); formSaldo(true); },
  'novo-lanc': (d) => formLanc(null, d.tipo), lanc: (d) => formLanc(d.id), conta: (d) => formConta(d.id), quitar: formQuitar, limite: (d) => formLimite(d.cat), meta: (d) => formMeta(d.id), aporte: (d) => formAporte(d.id, !!d.tirar),
  'novo-comp': (d) => formComp(null, d.d), comp: (d) => formComp(d.id, d.d), desejo: (d) => formDesejo(d.id), comprei: (d) => formComprei(d.id), data: (d) => formData(d.id), fechamento: (d) => fechamento(d.m),
  comida: (d) => alimentar(d.k, d.c),
  garrafa: () => { const l = bilhetesAbertos(), i = l.findIndex((b) => !b.lido); lerBilhete(i < 0 ? l.length - 1 : i); }, tarefa: (d) => formTarefa(d.id),
  mes: (d) => { U[d.k] = somaMes(U[d.k], +d.n); if (d.k === 'calMes') U.dia = U.calMes === mesDe(hoje()) ? hoje() : U.calMes + '-01'; render(); },
  ano: (d) => { U.ano += +d.n; render(); }, hoje: () => { U.dia = hoje(); U.calMes = mesDe(U.dia); render(); },
  dia: (d) => { U.dia = d.d; U.calMes = mesDe(d.d); render(); }
};
document.addEventListener('click', (e) => { const b = e.target.closest('button[data-a]'); if (b) ACOES[b.dataset.a]?.(b.dataset); });
document.addEventListener('change', (e) => {
  if (e.target.dataset.a === 'feita') { const t = S.tarefas.find((x) => x.id === e.target.dataset.id), ok = e.target.checked; mudar(() => { t.feita = ok ? new Date().toISOString() : ''; }, ok ? 'Tarefa concluída' : 'Tarefa reaberta', true); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'busca') { U.busca = e.target.value; $('#lista-lanc').innerHTML = listaLanc(); } });
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'bilhete') {
    e.preventDefault();
    const f = e.target, txt = f.elements.txt.value.trim(), data = f.elements.data.value;
    if (!txt) return;
    const b = { id: novoId(), txt, data };
    if (e.submitter?.value === 'aqui') { mudar(() => S.bilhetes.push({ ...b, lido: false }), 'Bilhete na garrafa', true); return; }
    const u = `${location.origin}${location.pathname}#bilhete/${paraLink(b)}`, c = $('#b-link');
    c.hidden = false; c.innerHTML = `<label for="b-u">Envie este link para ela</label><input id="b-u" readonly value="${esc(u)}">`;
    avisar(await copiar(u) ? 'Link copiado' : 'Copie o link abaixo');
    return;
  }
  if (e.target.id !== 'nova-tarefa') return;
  e.preventDefault();
  const f = e.target.elements, txt = f.txt.value.trim(), data = f.data.value;
  if (!txt) return;
  mudar(() => S.tarefas.push({ id: novoId(), txt, data, obs: '', feita: '' }), 'Tarefa adicionada', true);
  $('#nova-tarefa input').focus();
});
jan.addEventListener('mousedown', (e) => { if (e.target === jan && !$('form', jan)) fechar(); });
addEventListener('hashchange', rota);
let larg = innerWidth;
addEventListener('resize', () => { if (innerWidth !== larg) { larg = innerWidth; desenharGrafico(); } });
/* Outra aba salvou: usa os dados novos, para uma aba não apagar o que a outra gravou. */
addEventListener('storage', (e) => { if (e.key === CHAVE) { if (jan.open) fechar(); S = carregar(); salvoTxt = JSON.stringify(S); render(); } });
/* Virou o dia com o app aberto. */
let diaAberto = hoje();
document.addEventListener('visibilitychange', () => { if (!document.hidden && hoje() !== diaAberto) { if (U.dia === diaAberto) U.dia = hoje(); diaAberto = hoje(); if (!jan.open) render(); } });

rota();
Sinc.roda();
if (leituraFalhou) avisar('Não consegui ler os dados salvos. Restaure uma cópia em Ajustes.');
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'))) navigator.serviceWorker.register('sw.js');
