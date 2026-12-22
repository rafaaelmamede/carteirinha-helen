'use strict';
/* Akira (gato frajola) e Cutico (cutia) em 3D, feitos de cubinhos (voxels).
 * Tudo é modelado em código e desenhado com WebGL puro: sem biblioteca e sem arquivo 3D para baixar.
 * A luz é calculada: sombra do sol e cantos escurecidos saem da posição dos próprios cubinhos.
 * Uso: Gato.montar(elemento) e Gato.feliz(). */
const Gato = (() => {
  /* ---------- Cores ---------- */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const C = Object.fromEntries(Object.entries({
    preto: '#2C2F39', preto2: '#383C49', branco: '#FBF7EF', branco2: '#EDE6DA', dobra: '#B9AFA6', rosa: '#F09AA6', orelha: '#E88C98', boca: '#8E5D62',
    iris: '#A6DB45', iris2: '#E3E558', pupila: '#14161B', brilho: '#FFFFFF', fechado: '#D5D8DE', coleira: '#D93A5B', ouro: '#F4C245', ouro2: '#B98312',
    flor: '#FF5F82', flor2: '#FF8FA5', bigode: '#FFFFFF', sombra: '#CDA968',
    pelo1: '#B26C2C', pelo2: '#94581F', pelo3: '#CB8436', pelo4: '#774719', anca: '#D47E2B', barriga: '#E3A650', queixo: '#F0CD94', coroa: '#4B4A54', coroa2: '#5F5A60',
    pata: '#5B392A', pata2: '#6E4735', orelhaC: '#F2A99B', orelhaC2: '#D98875', nariz: '#C98478', olho: '#17110F', palpebra: '#D9A873', fruta: '#8DB83F', fruta2: '#6C9630', polpa: '#F3EBC2',
    costas: '#6B4526', anca2: '#E8953C', garra: '#D9C4A6', iris3: '#4A2A18', veia: '#CC7A6B', narina: '#5A3029', cilio: '#4B2C16', ouroClaro: '#FBDD7E', peixe: '#6FA3BF', peixe2: '#CFE0E6', manga: '#F6A93B', manga2: '#E2603F'
  }).map(([k, v]) => [k, rgb(v)]));
  const acaso = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };

  /* ---------- Cubinhos ---------- */
  const O = 64, BY = 16, N = 128, chave = (x, y, z) => ((x + O) * N + (y + BY)) * N + (z + O);
  const abre = (k) => [Math.floor(k / (N * N)) - O, (Math.floor(k / N) % N) - BY, (k % N) - O];
  /** Preenche uma caixa perguntando a cor de cada ponto (ou nada). */
  function molda([x0, x1, y0, y1, z0, z1], f, m = new Map()) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { const c = f(x, y, z); if (c) m.set(chave(x, y, z), c); }
    return m;
  }
  const q = (x, y, z, cx, cy, cz, rx, ry, rz) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
  /** União macia de elipsoides: as formas se fundem, sem vinco. */
  const funde = (...qs) => qs.reduce((s, v) => s + Math.exp(-3.4 * (v - 1)), 0) >= 1;
  const pelo = (x, y, z) => (acaso(x, y >> 1, z) > 0.8 ? C.preto2 : C.preto);
  const alvo = (x, y, z) => (acaso(x, y >> 1, z) > 0.82 ? C.branco2 : C.branco);

  /* ---------- Akira, articulado: tronco, quatro patas, cabeça e rabo ---------- */
  function tronco() {
    return molda([-12, 12, 0, 27, -22, 21], (x, y, z) => {
      const ax = Math.abs(x);
      /* coleira inclinada no pescoço, com a medalha na frente */
      const dy = y - 17, dz = z - 12, eixo = (dy + dz) * 0.707, raio = Math.hypot(x, (dy - dz) * 0.707);
      const tag = (x / 2.7) ** 2 + ((y - 10.5) / 2.7) ** 2;
      if (tag < 1 && z >= 18 && z <= 19) return z === 19 && ((x === 0 && Math.abs(y - 10.5) < 2) || (ax < 2 && (y === 10 || y === 11))) ? C.ouro2 : C.ouro;
      if (Math.abs(eixo) < 1.3 && raio < 8.3 && raio > 5) return C.coleira;
      if (funde(q(x, y, z, 0, 10, 4, 8.6, 9.4, 9.5), q(x, y, z, 0, 9, -6, 8.8, 8.6, 12), q(ax, y, z, 5, 8, -12, 5.4, 7.8, 7.6), q(x, y, z, 0, 17, 11, 6.4, 7, 6.2))) {
        const peito = z > 6 && ax < 4.6 + acaso(x, y, 1) * 1.2 && y < 19, barriga = y < 3 + acaso(x, 1, z);
        return peito || barriga ? alvo(x, y, z) : pelo(x, y, z);
      }
      return null;
    });
  }
  /** Pata com a origem no ombro: em pé aponta para baixo, deitado gira para a frente. */
  const pataGato = () => molda([-4, 4, -16, 3, -4, 6], (x, y, z) => {
    if (q(x, y, z, 0, -14, 1.2, 3.7, 2.9, 4.6) < 1) return z > 3 && y < -13 && Math.abs(x) === 1 ? C.dobra : alvo(x, y, z);
    if (x * x + z * z < 9.8 && (y < 0 || x * x + z * z + y * y < 10)) return y < -8 + acaso(x, 0, z) * 2.5 ? alvo(x, y, z) : pelo(x, y, z);
    return null;
  });

  const HY = 3;
  function cabeca(aberto) {
    return molda([-14, 15, 28, 60, -7, 21], (x, yy, z) => {
      const y = yy - HY, ax = Math.abs(x);
      /* hibisco ao lado da orelha */
      const fx = x - 10, fy = y - 44.5, fr = Math.hypot(fx, fy);
      if (z >= 7 && z <= 9 && fr < 5.3) {
        if (fr < 1.3) return C.ouro;
        if (z < 9) { const a = Math.atan2(fy, fx), p = Math.abs(Math.cos(a * 2.5)); if (fr < 2 + p * 3.2) return fr < 2.6 ? C.coleira : p > 0.8 && fr > 3.6 ? C.flor2 : C.flor; }
      }
      if (q(x, y, z, 0, 35.500, 16, 1.9, 1.2, 1.7) < 1) return C.rosa;
      const cranio = funde(q(x, y, z, 0, 37.5, 4, 11.4, 9.4, 9.6), q(ax, y, z, 6, 34, 7, 5.8, 5, 6));
      const focinho = q(ax, y, z, 2.4, 33.2, 13, 3.5, 2.7, 3.4) < 1 || q(x, y, z, 0, 31, 11.5, 3, 2.3, 3.2) < 1;
      if (cranio || focinho) {
        const ex = ax - 5.2, ey = y - 38.8;
        if (z > 8 && aberto && (ex / 3.3) ** 2 + (ey / 3.5) ** 2 < 1) {
          if ((x === 6 || x === -4) && (y === 40 || y === 41)) return C.brilho;
          if ((ex / 1.5) ** 2 + (ey / 2.9) ** 2 < 1) return C.pupila;
          return y < 38 ? C.iris2 : C.iris;
        }
        if (z > 8 && !aberto && Math.abs(ax - 5) <= 3 && y === 40 - Math.max(0, Math.abs(ax - 5) - 0)) return C.fechado;
        if (z > 13 && ((x === 0 && (y === 33 || y === 34)) || (y === 32 && (ax === 1 || ax === 2)) || (y === 33 && ax === 3))) return C.boca;
        const faixa = y < 36 ? 7.6 - Math.max(0, y - 31) * 1.05 : 1.7 - (y - 36) * 0.16;
        return focinho || (z > 4 && y < 45 && ax < faixa + acaso(x, y, 3) * 0.7) || (y < 31 && z > 0) ? alvo(x, y, z) : pelo(x, y, z);
      }
      if (y >= 42 && y <= 55) {
        const t = (y - 42) / 13, w = 5.4 * (1 - t) + 0.5, d = 2.8 * (1 - t) + 0.6, ox = ax - (6.800 + t * 1.8), oz = z - 3;
        if (Math.abs(ox) <= w && Math.abs(oz) <= d) {
          const dentro = Math.abs(ox) < w - 1.5 && y < 52;
          if (dentro && oz > d - 1.2) return null;
          return dentro && oz > d - 2.4 ? C.orelha : pelo(x, y, z);
        }
      }
      return null;
    });
  }

  const rabo = (i) => molda([-4, 4, -3, 9, -4, 4], (x, y, z) => {
    const r = 3.300 - i * 0.14, dy = y < 0 ? y : y > 6 ? y - 6 : 0;
    return x * x + z * z + dy * dy < r * r ? (i >= 5 ? alvo(x, y, z) : pelo(x, y, z)) : null;
  });

  /* ---------- Cutico, a cutia ----------
   * É filhote (menor, com cabeça e olhos grandes) e não tem a perna traseira direita: o quadril é liso, coberto de pelo. */
  /** Os cubinhos do Cutico são menores que os do Akira, para caberem dedos, garras e pelo. */
  const K = 1.6;
  const fino = (cx, f) => molda(cx.map((v) => Math.round(v * K)), (i, j, k) => f(i / K, j / K, k / K, i, j, k));
  /** Pelo rajado: fios deitados para trás, escuros na raiz e claros na ponta; costas escuras e anca alaranjada. */
  function rajado(x, y, z, i, j, k) {
    const s = acaso(i, j - k, (j + k) >> 2), ponta = ((j + k + Math.floor(acaso(i, j - k, 1) * 4)) & 3) === 0;
    const anca = Math.min(1, Math.max(0, (-5 - z) / 9)), dorso = Math.max(0, 1 - Math.abs(x) / 5) * (y > 18 ? 0.7 : 0.25);
    if (acaso(i, j, k + 7) < dorso) return s > 0.5 ? C.costas : C.pelo4;
    if (acaso(i + 3, j, k) < anca) return ponta ? C.anca2 : s > 0.3 ? C.anca : C.pelo1;
    return ponta && s > 0.25 ? C.pelo3 : s > 0.45 ? C.pelo1 : s > 0.14 ? C.pelo2 : C.pelo4;
  }
  /** Distância de um ponto a um segmento, para os bracinhos. */
  function ate(x, y, z, a, b) {
    const d = b.map((v, i) => v - a[i]), w = [x - a[0], y - a[1], z - a[2]];
    const t = Math.max(0, Math.min(1, (w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)));
    return Math.hypot(...w.map((v, i) => v - d[i] * t));
  }
  function corpoCutia() {
    return fino([-15, 15, 0, 35, -22, 22], (x, y, z, i, j, k) => {
      const ax = Math.abs(x), semPerna = x < 0, a = acaso(i, j, k), escuro = a > 0.72 ? C.pata2 : C.pata;
      /* dedos em volta da frutinha */
      for (let d = 0; d < 4; d++) {
        const p = [2.7, 24.6 + d * 1.25, 16.6], f = [1.9, 25 + d * 0.95, 19];
        if (ate(ax, y, z, p, f) < 0.62) return d % 2 ? C.pata2 : C.pata;
      }
      if (q(ax, y, z, 2.9, 25.4, 15.9, 1.5, 2.2, 1.6) < 1) return escuro;
      if (ate(ax, y, z, [6.2, 16.8, 10], [3, 24.4, 15.4]) < 1.55) return y < 19 && a > 0.5 ? C.pelo4 : escuro;
      if (ate(ax, y, z, [6.8, 20.5, 4], [6.2, 16.8, 9.6]) < 2.5) return z > 9 && a > 0.4 ? C.pelo4 : rajado(x, y, z, i, j, k);
      /* pés compridos, três dedos e garras */
      if (!semPerna) for (const d of [-1.7, 0, 1.7]) if (ate(ax, y, z, [7.4 + d * 0.8, 0.9, 10], [7.6 + d * 1.2, 0.6, d ? 15.6 : 16.8]) < 0.95) return z > (d ? 15.4 : 16.6) ? C.garra : d ? C.pata : C.pata2;
      if (!semPerna && q(ax, y, z, 7.4, 1.2, 6, 2.6, 2, 7.4) < 1) return escuro;
      if (q(x, y, z, 0, 7.5, -19, 1.5, 1.5, 2.4) < 1) return C.costas;
      const joelho = q(ax, y, z, 7.6, 6.6, 5.6, 3.7, 5.6, 5.2);
      if (!semPerna && joelho < 1) return y < 2.6 + a * 1.6 ? escuro : joelho > 0.8 && ax < 5.4 && a > 0.4 ? C.pelo4 : rajado(x, y, z, i, j, k);
      const coxa = semPerna ? q(ax, y, z, 6.4, 8.6, -4, 4.4, 5.8, 6.6) : q(ax, y, z, 8.4, 8, -0.5, 4.6, 7.7, 8.5);
      if (funde(q(x, y, z, 0, 12.6, -6, 10.4, 12.3, 12.8), q(x, y, z, 0, 20, 1, 7.5, 11, 7.3), q(x, y, z, 0, 28.5, 3.3, 5.4, 6.8, 5.4), coxa)) {
        if (z > 2.5 && y > 3 && ax < 4.4 + acaso(i, j, 2) * 1.6) return y > 24.5 ? (a > 0.75 ? C.barriga : C.queixo) : a > 0.8 ? C.pelo3 : a > 0.3 ? C.barriga : C.anca2;
        /* dobra que separa a coxa da barriga */
        if (!semPerna && coxa > 1.12 && coxa < 1.42 && ax > 7 && y > 5 && z > -6) return a > 0.35 ? C.pelo4 : C.pelo2;
        return rajado(x, y, z, i, j, k);
      }
      return null;
    });
  }
  function cabecaCutia(aberto) {
    return fino([-12, 12, 26, 49, -5, 23], (x, y, z, i, j, k) => {
      const ax = Math.abs(x), a = acaso(i, j, k);
      /* orelhas redondas em concha: borda peluda, dentro rosado e com veias */
      const ox = ax - 6.9, oy = y - 42.4, o = (ox / 3.7) ** 2 + (oy / 4.5) ** 2, zf = 2.6 + Math.max(0, ox) * 0.35;
      if (o < 1 && z > zf - 2.2 && z < zf + 0.9) {
        if (o > 0.66) return a > 0.6 ? C.pelo3 : C.pelo2;
        if (z < zf - 0.7) return z < zf - 1.5 ? C.pelo2 : oy < -1.8 ? C.orelhaC2 : Math.abs(ox - oy * 0.25) < 0.35 && oy < 2 ? C.veia : C.orelhaC;
        return null;
      }
      const ez = z - 8.8, ey = y - 36.5, e = (ez / 2.9) ** 2 + ((ey + ez * 0.12) / 2.6) ** 2;
      const olho = q(ax, y, z, 4.7, 36.5, 8.8, 1.6, 2.6, 2.9) < 1, queixo = q(x, y, z, 0, 30.2, 13.5, 2.5, 1.7, 4.8) < 1;
      const cabeca = funde(q(x, y, z, 0, 35.4, 4.5, 6.6, 6.6, 7.6), q(x, y, z, 0, 33.7, 12, 4.4, 4.5, 6.4), q(x, y, z, 0, 33, 17.2, 3, 3, 3.6), q(ax, y, z, 3.7, 32, 7.8, 3.5, 4, 5.2));
      if (!cabeca && !queixo && !(olho && aberto)) return null;
      if (ax > 2.8) {
        if (aberto && e < 1) {
          if (ez > 0.2 && ez < 1.5 && ey > 0.3 && ey < 1.5) return C.brilho;
          return e > 0.62 && ey < 0.6 ? C.iris3 : C.olho;
        }
        if (!aberto && Math.abs(ez) < 2.7 && Math.abs(ey - 0.5 + Math.abs(ez) * 0.4) < 0.45) return C.cilio;
        if (aberto && e < 1.5 && ey > 0) return C.cilio;
        if (e < 2.1) return a > 0.75 ? C.pelo3 : C.palpebra;
      }
      /* ponta do focinho, narinas e a linha da boca */
      if (z > 18.6 && y > 32) return ax > 0.8 && ax < 1.9 && y > 33.3 && y < 34.5 ? C.narina : ax < 0.4 && y < 33.4 ? C.narina : C.nariz;
      if (z > 13 && y > 30.6 && y < 31.4) return C.boca;
      if (y < 31) return a > 0.85 ? C.barriga : C.queixo;
      if (y < 32.8 && z > 5) return a > 0.55 ? C.queixo : C.barriga;
      /* mancha escura que vai da testa até a nuca, desfiada na borda */
      if (y > 37.6 - Math.max(0, z - 8) * 0.3 && ax < 4.3 - Math.max(0, z - 9) * 0.35 + acaso(i, k, 5) * 1.3 && z < 15.5) return acaso(i, j, k >> 1) > 0.6 ? C.coroa2 : C.coroa;
      return rajado(x, 0, Math.max(0, z), i, j, k);
    });
  }
  /** O que o Cutico segura nas mãos. */
  const naMao = {
    fruta: (x, y, z, i, j, k) => { const m = q(x, y, z, 0, 30, 19.6, 1.9, 1.6, 1.9); return q(x, y, z, 0, 27, 18.2, 2.9, 3, 2.9) < 1 && m > 1 ? (m < 1.7 ? C.polpa : acaso(i, j, k) > 0.7 ? C.fruta2 : C.fruta) : null; },
    castanha: (x, y, z, i, j, k) => (q(x, y, z, 0, 27, 18.2, 2.5, 3.1, 2.5) < 1 ? (y > 28.8 ? C.garra : acaso(i, j, k) > 0.7 ? C.pelo4 : C.pelo2) : null),
    manga: (x, y, z, i, j, k) => {
      if (y > 29.6 && y < 31.4 && ate(x, y, z, [-0.4, 30.4, 18], [-3.4, 31, 17.6]) < 0.9) return C.fruta2;
      const m = q(x, y, z, 0.6, 29.6, 20.8, 2.1, 2.1, 2);
      return q(x, y, z, 0, 27, 18.2, 3.3, 3.8, 3) < 1 && m > 1 ? (m < 1.8 ? C.ouroClaro : x + (y - 27) * 0.6 + acaso(i, j, k) > 1.2 ? C.manga2 : C.manga) : null;
    },
    milho: (x, y, z, i, j) => (q(x, y, z, 0, 28, 18.4, 2, 4.6, 2) < 1 ? ((i + j) & 1 ? C.ouro : C.ouroClaro) : q(x, y, z, 0, 25, 18.4, 2.7, 2.6, 2.7) < 1 ? C.fruta2 : null)
  };
  /* ---------- Tigela do Akira ---------- */
  const tigela = () => fino([-7, 7, 0, 5, -7, 7], (x, y, z) => { const r = Math.hypot(x, z), R = 4.8 + y * 0.3; return r < R && (r > R - 1.1 || y < 0.8) && y < 3.6 ? (y > 2.9 ? C.flor2 : C.coleira) : null; });
  const naTigela = {
    racao: (x, y, z, i, j, k) => (Math.hypot(x, z) < 4.8 && y < 3 + acaso(i, 1, k) * 1.4 ? (acaso(i, j, k) > 0.5 ? C.pelo2 : C.pelo4) : null),
    sache: (x, y, z, i, j, k) => (Math.hypot(x, z) < 4.8 && y < 3.2 + acaso(i >> 1, 2, k >> 1) * 1.1 ? (acaso(i >> 1, j, k >> 1) > 0.5 ? C.nariz : C.orelhaC2) : null),
    peixe: (x, y, z) => (q(x, y, z, -0.6, 4, 0, 3.8, 1.7, 1.7) < 1 ? (x < -2.6 && y > 4 && Math.abs(z) > 0.6 ? C.pupila : y > 4.4 ? C.peixe : C.peixe2) : x > 2.6 && x < 6 && Math.abs(z) < 0.7 && Math.abs(y - 4) < (x - 2) * 0.7 ? C.peixe : null)
  };
  /** Sombra no chão: uma mancha de areia mais escura. */
  const sombra = (rx1, rz1, cz) => molda([-24, 24, -1, -1, -30, 34], (x, y, z) => ((x / rx1) ** 2 + ((z - cz) / rz1) ** 2 < 1 ? C.sombra : null));

  /* ---------- Malha com luz ---------- */
  const SOL = (() => { const v = [0.42, 0.78, 0.56], n = Math.hypot(...v); return v.map((x) => x / n); })();
  const LADOS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const ESCURO = [0.56, 0.74, 0.88, 1];
  function malha(m, mundo) {
    const v = [], ix = [];
    const cheio = (x, y, z) => mundo.has(chave(x, y, z));
    for (const [k, cor] of m) {
      const p = abre(k);
      for (const n of LADOS) {
        const a = [p[0] + n[0], p[1] + n[1], p[2] + n[2]];
        if (m.has(chave(...a))) continue;
        let sol = 255;
        if (n[0] * SOL[0] + n[1] * SOL[1] + n[2] * SOL[2] > 0) {
          for (let t = 1; t < 46; t += 0.9) if (cheio(Math.round(a[0] + SOL[0] * t), Math.round(a[1] + SOL[1] * t), Math.round(a[2] + SOL[2] * t))) { sol = 70; break; }
        }
        const e = n[0] ? 0 : n[1] ? 1 : 2, u = (e + 1) % 3, w = (e + 2) % 3, base = v.length / 10, ao = [];
        for (const [du, dw] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const s1 = [...a], s2 = [...a], s3 = [...a];
          s1[u] += du; s2[w] += dw; s3[u] += du; s3[w] += dw;
          const l1 = cheio(...s1), l2 = cheio(...s2), o = l1 && l2 ? 0 : 3 - (l1 + l2 + cheio(...s3));
          ao.push(o);
          const pt = [p[0] + n[0] * 0.5, p[1] + n[1] * 0.5, p[2] + n[2] * 0.5];
          pt[u] += du * 0.5; pt[w] += dw * 0.5;
          v.push(...pt, ...n, ...cor.map((x) => (x / 255) * ESCURO[o]), sol / 255);
        }
        const g = n[e] > 0 ? [0, 1, 2, 3] : [0, 3, 2, 1], vira = ao[0] + ao[2] < ao[1] + ao[3] ? 1 : 0;
        const r = (i) => base + g[(i + vira) % 4];
        ix.push(r(0), r(1), r(2), r(0), r(2), r(3));
      }
    }
    return { v, ix };
  }
  /** Bigodes: varetas finas, para não virarem cubos grossos. */
  function bigodes(alvoM, x0, z0, linhas, n, larg = 0.2) {
    const c = C.bigode.map((x) => x / 255);
    for (const s of [-1, 1]) for (const [y, cai] of linhas) for (let i = 0; i < n; i++) {
      const x = s * (x0 + i), yy = y + cai * i - i * i * 0.012, z = z0 - i * 0.35, h = larg, b = alvoM.v.length / 10;
      for (const [ax, ay] of [[-0.55, -h], [0.55, -h], [0.55, h], [-0.55, h]]) alvoM.v.push(x + ax, yy + ay, z, 0, 0.5, 0.86, ...c, 1);
      alvoM.ix.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2);
    }
    return alvoM;
  }

  /* ---------- Matrizes ---------- */
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k]; return r; };
  const mov = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const esc3 = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const vezes = (...l) => l.reduce(mul);
  const persp = (f, asp, n, l) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (l + n) / (n - l), -1, 0, 0, (2 * l * n) / (n - l), 0]); };

  /* ---------- Cena ---------- */
  let tela, nomes, aoTocar = () => {}, gl, P, uM, uTom, quadro = 0, falhou = false, visivel = false, ultimo = 0;
  /** Cada bicho gira, pula e pisca por conta própria. */
  const novo = (nome, x, giro) => ({ nome, x, giro, olhaX: 0, olhaY: 0, ox: 0, oy: 0, pulo: -9, fecha: -9, pisca: 2 + Math.random() * 3, pecas: null, pe: 0, acorda: -9, visto: 0, come: -9, vira: 0, fome: false, feliz: false, comida: '' });
  const akira = novo('Akira', -20, 0.55), cutico = novo('Cutico', 28, 0.2), TURMA = [akira, cutico];
  const FILHOTE = 0.8, COMENDO = 3.2; // tamanho do Cutico e segundos de refeição
  const BRAVEZA = 12, TOQUES = 5; // segundos de cara virada, e quantos toques seguidos (em 3 s) aborrecem
  let bravoAte = -9, toques = [], tapete = [1, 1, 1];
  const bravos = () => performance.now() / 1000 < bravoAte;
  const ACORDADO = 6, LEVANTA = 0.9; // segundos de pé e duração do movimento
  /* Frutas empilhadas ao lado do Cutico, sem cobrir a pata dele. */
  const PILHA = [[40, 0, 5], [44.4, 0, 5], [42.2, 0, 9], [42.2, 3.6, 6], [42.2, 0, 1], [45.5, 0, 9]];
  let tom = [1, 1, 1], nFrutas = null, frutaM; const frutas = [];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const VS = `#version 300 es
    layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c;
    uniform mat4 vp, m; out vec3 cor;
    void main(){
      vec3 N = normalize(mat3(m) * n);
      float sol = max(dot(N, vec3(${SOL.map((x) => x.toFixed(4)).join(',')})), 0.) * c.a;
      vec3 luz = mix(vec3(.62,.58,.56), vec3(.66,.80,.90), N.y * .5 + .5) + vec3(.62,.56,.44) * sol;
      cor = c.rgb * luz + vec3(.05,.07,.10) * max(N.y, 0.);
      gl_Position = vp * m * vec4(p, 1.);
    }`;
  const FS = `#version 300 es
    precision mediump float; in vec3 cor; uniform vec3 tom; out vec4 o; void main(){ o = vec4(min(cor * tom, 1.), 1.); }`;

  function iniciar() {
    tela = document.createElement('canvas');
    tela.className = 'gato-tela';
    tela.tabIndex = 0;
    tela.setAttribute('role', 'img');
    tela.setAttribute('aria-label', 'Akira, um gato frajola com um hibisco na orelha, dormindo, e Cutico, um filhote de cutia sem a perna traseira direita. Use as setas para girar. Os botões com os nomes acordam e alimentam cada um.');
    gl = tela.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return false;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(P, x); };
    P = gl.createProgram(); sh(gl.VERTEX_SHADER, VS); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return false;
    gl.useProgram(P);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    const manda = ({ v, ix }) => {
      const a = gl.createVertexArray(); gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); });
      return { a, n: ix.length };
    };
    uM = gl.getUniformLocation(P, 'm'); uTom = gl.getUniformLocation(P, 'tom');
    const monta = (corpoM, cabM, cabFM, big, somb) => {
      const mundo = new Map([...corpoM, ...cabM]);
      return { corpo: manda(malha(corpoM, mundo)), aberto: manda(bigodes(malha(cabM, mundo), ...big)), fechado: manda(bigodes(malha(cabFM, mundo), ...big)), sombra: manda(malha(somb, new Map())) };
    };
    akira.pecas = monta(tronco(), cabeca(true), cabeca(false), [6, 13.5, [[36.8, 0.10], [35.6, -0.12], [34.4, -0.34]], 11], sombra(14, 27, 2));
    const pt = pataGato(); akira.pecas.pata = manda(malha(pt, pt));
    akira.pecas.rabo = Array.from({ length: 7 }, (_, i) => { const r = rabo(i); return manda(malha(r, r)); });
    cutico.pecas = monta(corpoCutia(), cabecaCutia(true), cabecaCutia(false), [3 * K, 17 * K, [[33.6 * K, 0.16], [32.8 * K, 0], [32 * K, -0.16]], 13, 0.17], sombra(14, 18, -3));
    const fr = fino([-4, 4, 0, 8, -4, 4], (x, y, z, i, j, k) => (Math.abs(x) < 0.5 && Math.abs(z) < 0.5 && y > 4.6 && y < 6.6 ? C.pata : ate(x, y, z, [0.6, 6, 0], [2.8, 6.6, 0.4]) < 0.8 ? C.fruta2 : q(x, y, z, 0, 2.5, 0, 2.9, 2.7, 2.9) < 1 ? (acaso(i, j, k) > 0.7 ? C.fruta2 : C.fruta) : null));
    frutaM = manda(malha(fr, fr));
    nomes = TURMA.map((b) => { const s = document.createElement('button'); s.type = 'button'; s.className = 'nome-bicho'; s.onclick = () => toca(b); return s; });
    const pecas = (o, cx) => Object.fromEntries(Object.entries(o).map(([k, f]) => { const v = fino(cx, f); return [k, manda(malha(v, v))]; }));
    cutico.pecas.mao = pecas(naMao, [-4, 4, 22, 34, 14, 23]); akira.pecas.pote = pecas(naTigela, [-6, 7, 1, 7, -5, 5]);
    const tg = tigela(); akira.pecas.tigela = manda(malha(tg, tg));
    rotulos();
    eventos();
    return true;
  }

  function desenha(ms) {
    quadro = 0;
    if (!tela.isConnected || !visivel || document.hidden) return;
    if (!calmo.matches && ms - ultimo < 30) return pede();
    const t = calmo.matches ? 0 : ms / 1000;
    ultimo = ms;
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(tela.clientWidth * d), h = Math.round(tela.clientHeight * d);
    if (!w || !h) return;
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const asp = w / h, f = 0.4, alto = Math.max(82, 96 / asp), dist = alto / (2 * Math.tan(f / 2));
    const vp = vezes(persp(f, asp, 20, 900), mov(0, 0, -dist), rx(0.15), mov(-1, -(alto / 2 - Math.max(22, 100 * alto / tela.clientHeight)), 0));
    gl.uniformMatrix4fv(gl.getUniformLocation(P, 'vp'), false, vp); gl.uniform3fv(uTom, tom);
    TURMA.forEach((b, i) => { (b === akira ? desenhaAkira : desenhaCutico)(b, t, ms / 1000); poeNome(nomes[i], vp, b); });
    /* As frutinhas caem e quicam até parar na areia. */
    const mini = esc3(1 / K, 1 / K, 1 / K);
    frutas.forEach((q, i) => {
      const s = calmo.matches ? 9 : t - q.em, y = s < 0 ? 60 : s < 0.5 ? 60 * (1 - (s / 0.5) ** 2) : s < 0.85 ? 6 * Math.sin(((s - 0.5) / 0.35) * Math.PI) : 0;
      if (s > 0) poe(frutaM, vezes(mov(PILHA[i][0], y + PILHA[i][1], PILHA[i][2]), ry(i * 1.3), esc3(0.68, 0.68, 0.68), mini));
    });
    if (!calmo.matches) pede();
  }
  const poe = (pc, m) => { gl.uniformMatrix4fv(uM, false, m); gl.bindVertexArray(pc.a); gl.drawElements(gl.TRIANGLES, pc.n, gl.UNSIGNED_INT, 0); };
  const mix = (a, b, k) => a + (b - a) * k;
  const salto = (b, t) => { const s = t - b.pulo; return s > 0 && s < 0.55 ? Math.sin((s / 0.55) * Math.PI) * 6 : 0; };
  function fechado(b, t) {
    if (t > b.pisca + 0.16) b.pisca = t + 2 + Math.random() * 4;
    return t < b.fecha || (t > b.pisca && !calmo.matches);
  }
  /** Aborrecido, vira de costas; depois volta. */
  function virado(b) { const q = bravos() && performance.now() / 1000 > b.come ? 1 : 0; b.vira = calmo.matches ? q : b.vira + (q - b.vira) * 0.09; return ry(b.giro + b.vira * (b === akira ? -2.5 : 2.6)); }
  /** O tapete toma a cor do tema. */
  function poeSombra(b, m) { gl.uniform3fv(uTom, tom.map((v, i) => v * tapete[i])); poe(b.pecas.sombra, m); gl.uniform3fv(uTom, tom); }
  function segue(b) { if (bravos()) b.ox = b.oy = 0; b.olhaX += (b.ox - b.olhaX) * 0.12; b.olhaY += (b.oy - b.olhaY) * 0.12; }
  function desenhaCutico(b, t) {
    segue(b);
    const base = vezes(mov(b.x, 0, 0), virado(b), esc3(FILHOTE, FILHOTE, FILHOTE)), mini = esc3(1 / K, 1 / K, 1 / K), carinho = t < b.fecha, comendo = performance.now() / 1000 < b.come;
    /* Feliz, dá uns pulinhos sozinho. */
    if (b.feliz && !bravos() && !calmo.matches && t > b.pulo + 9) b.pulo = t;
    const tudo = vezes(base, mov(0, salto(b, t), 0), esc3(1, 1 + Math.sin(t * (b.fome ? 1.5 : 2.7)) * 0.008, 1));
    poeSombra(b, base);
    poe(b.pecas.corpo, vezes(tudo, mini));
    /* Com fome, fica de mãos vazias e cabeça baixa. Alimentado, segura a comida e mastiga em pequenas rajadas. */
    if (b.comida && (!b.fome || comendo)) poe(b.pecas.mao[b.comida], vezes(tudo, mini));
    const mastiga = b.fome && !comendo ? 0.24 : comendo ? 0.1 + Math.sin(t * 19) * 0.05 : !carinho && Math.sin(t * 0.9) > -0.2 ? Math.sin(t * 17) * 0.022 : 0, incl = carinho ? Math.sin(t * 7) * 0.07 : Math.sin(t * 0.7 + b.x) * 0.025;
    poe(fechado(b, t) ? b.pecas.fechado : b.pecas.aberto, vezes(tudo, mov(0, 29, 3), ry(b.olhaX * 0.5), rx(b.olhaY * 0.2 + mastiga), rz(incl), esc3(1.2, 1.2, 1.08), mov(0, -29, -3), mini));
  }
  /** O Akira dorme deitado; `pe` vai de 0 (deitado) a 1 (de pé). `real` é o relógio, mesmo com "menos movimento". */
  function desenhaAkira(b, t, real) {
    segue(b);
    /* Para comer, ele deita diante da tigela de olhos abertos; depois levanta. */
    const comendo = real < b.come, quer = !comendo && real < b.acorda ? 1 : 0, passo = Math.min(0.1, Math.max(0, real - b.visto)) / LEVANTA;
    b.visto = real;
    b.pe = calmo.matches ? quer : quer ? Math.min(1, b.pe + passo) : Math.max(0, b.pe - passo);
    const k = b.pe * b.pe * (3 - 2 * b.pe), sono = 1 - k;
    const base = vezes(mov(b.x, 0, 0), virado(b)), tudo = vezes(base, mov(0, salto(b, t), 0)), ar = Math.sin(t * mix(1.3, 1.9, k));
    poeSombra(b, base);
    const pote = vezes(mov(b.x, 0, 0), ry(b.giro), mov(0, 0, 38), ry(-0.5), esc3(1 / K, 1 / K, 1 / K));
    poe(b.pecas.tigela, pote);
    if (b.comida && (!b.fome || comendo)) poe(b.pecas.pote[b.comida], pote);
    poe(b.pecas.corpo, vezes(tudo, mov(0, 11 * k, 0), esc3(1 + ar * 0.008 * sono, 1 + ar * mix(0.028, 0.008, k), 1)));
    for (const s of [-1, 1]) {
      poe(b.pecas.pata, vezes(tudo, mov(s * mix(5.2, 4.6, k), mix(3, 16, k), mix(12, 7, k)), rx(-Math.PI / 2 * sono)));
      poe(b.pecas.pata, vezes(tudo, mov(s * mix(9, 5.4, k), mix(3, 16, k), mix(-10, -13, k)), rx(-Math.PI / 2 * sono)));
    }
    const carinho = t < b.fecha, incl = carinho ? Math.sin(t * 7) * 0.07 : Math.sin(t * 0.7 + b.x) * 0.025 * k;
    const nod = comendo && b.pe < 0.4 ? 0.2 + Math.sin(t * 8) * 0.08 : b.fome ? 0.2 * k : 0;
    poe((b.pe < 0.55 && !comendo) || fechado(b, t) ? b.pecas.fechado : b.pecas.aberto,
      vezes(tudo, mov(0, -26 * sono + ar * 0.35 * sono, mix(16, 12, k)), mov(0, 31, 2), ry(b.olhaX * 0.5 * k), rx(b.olhaY * 0.2 * k + 0.06 * sono + nod), rz(incl - (comendo ? 0 : 0.12) * sono), mov(0, -31, -2)));
    /* Rabo: enrolado no chão, ao lado do corpo, quando dorme; erguido e balançando quando está de pé. */
    const curva = [0, 0.75, 0.6, 0.35, 0.1, 0.15, 0.3], ergue = [0, 0.1, 0.15, 0.2, 0.2, -0.35, -0.5];
    let r = vezes(tudo, mov(-2 * sono, mix(3, 21, k), mix(-17, -18, k)), rz(Math.PI / 2 * sono), rx((b.fome ? -1.75 : -0.75) * k));
    b.pecas.rabo.forEach((pc, i) => {
      if (i) r = vezes(r, mov(0, 5.6, 0), rz(Math.sin(t * (bravos() ? 6 : b.feliz ? 3 : 1.5) - i * 0.6) * (bravos() ? 0.17 : b.feliz ? 0.13 : 0.09) * k), rx(curva[i] * sono + ergue[i] * k + (i > 4 ? Math.sin(t * 0.8) * 0.05 * sono : 0)));
      poe(pc, r);
    });
  }
  /** Escreve o nome na areia, logo à frente das patas. */
  function poeNome(el, m, b) {
    const x = b.x, z = 34, k = (i) => m[i] * x + m[i + 8] * z + m[i + 12], wq = k(3);
    el.style.left = `${(k(0) / wq * 0.5 + 0.5) * 100}%`; el.style.top = `${(0.5 - k(1) / wq * 0.5) * 100}%`;
  }
  const pede = () => { if (!quadro) quadro = requestAnimationFrame(desenha); };

  function feliz(quais) {
    if (!tela || falhou || bravos()) return;
    const real = performance.now() / 1000, t = calmo.matches ? 0 : real;
    quais.forEach((b, i) => {
      const dormia = b === akira && b.pe < 0.9;
      if (b === akira) { b.acorda = real + LEVANTA + ACORDADO; if (calmo.matches) setTimeout(pede, (LEVANTA + ACORDADO) * 1000 + 50); }
      if (dormia) return; // o primeiro toque só acorda; o carinho vem com ele já de pé
      b.fecha = t + 1.6; if (!calmo.matches) b.pulo = t + i * 0.12;
    });
    if (calmo.matches) setTimeout(() => { quais.forEach((b) => { b.fecha = -9; }); pede(); }, 1600);
    pede();
  }
  /** Cinco toques seguidos aborrecem os dois por alguns segundos. Os toques de quando já estão bravos não prolongam. */
  function toca(b) {
    const s = performance.now() / 1000;
    let agora = false;
    if (!bravos()) {
      toques = toques.filter((x) => s - x < 3).concat(s);
      if (toques.length >= TOQUES) {
        agora = true; toques = []; bravoAte = s + BRAVEZA;
        TURMA.forEach((x) => { x.fecha = x.pulo = -9; }); akira.acorda = Math.max(akira.acorda, bravoAte + 1.5);
        setTimeout(() => { rotulos(); pede(); }, BRAVEZA * 1000 + 60); rotulos(); pede();
      } else feliz([b]);
    }
    aoTocar(b.nome.toLowerCase(), agora);
  }
  const rotulos = () => TURMA.forEach((b, i) => { nomes[i].textContent = bravos() ? `${b.nome}, aborrecido` : b.fome ? `${b.nome}, com fome` : b.nome; nomes[i].setAttribute('aria-label', `Dar comida ao ${b.nome}${bravos() ? ', que está aborrecido' : b.fome ? ', que está com fome' : ''}`); });
  const POR_NOME = { akira, cutico };
  function eventos() {
    let px = 0, andou = 0, preso = null;
    const qual = (e) => { const c = tela.getBoundingClientRect(), f = (e.clientX - c.left) / c.width * 100; return TURMA.reduce((a, b, i) => (Math.abs(parseFloat(nomes[i].style.left) - f) < Math.abs(parseFloat(nomes[TURMA.indexOf(a)].style.left) - f) ? b : a)); };
    tela.addEventListener('pointerdown', (e) => { preso = qual(e); andou = 0; px = e.clientX; tela.setPointerCapture(e.pointerId); });
    tela.addEventListener('pointermove', (e) => { if (!preso) return; const dx = e.clientX - px; px = e.clientX; andou += Math.abs(dx); preso.giro += dx * 0.013; pede(); });
    tela.addEventListener('pointerup', () => { if (preso && andou < 6) toca(preso); preso = null; });
    tela.addEventListener('pointercancel', () => { preso = null; });
    tela.addEventListener('keydown', (e) => {
      const g = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key];
      if (g) { e.preventDefault(); TURMA.forEach((b) => { b.giro += g; }); pede(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(akira); }
    });
    /* As cabeças acompanham o mouse pela página, descontando o quanto cada um está girado. */
    addEventListener('pointermove', (e) => {
      if (!visivel || !nomes[0].style.left || e.pointerType !== 'mouse' || calmo.matches) return;
      const c = tela.getBoundingClientRect(), lim = (v) => Math.max(-1, Math.min(1, v));
      TURMA.forEach((b, i) => { b.ox = lim((e.clientX - c.left - c.width * parseFloat(nomes[i].style.left) / 100) / 380 - Math.sin(b.giro)); b.oy = lim((e.clientY - c.top - c.height * 0.4) / 380); });
    });
    new IntersectionObserver(([x]) => { visivel = x.isIntersecting; if (visivel) pede(); }).observe(tela);
    new ResizeObserver(pede).observe(tela);
    document.addEventListener('visibilitychange', pede);
    tela.addEventListener('webglcontextlost', () => { falhou = true; tela.parentElement?.setAttribute('hidden', ''); });
  }
  return {
    /** Põe os dois dentro de `el`. O mesmo canvas é reaproveitado quando a página é redesenhada. */
    montar(el) {
      if (!el) return;
      if (!tela && !falhou) { try { falhou = !iniciar(); } catch (e) { console.error(e); falhou = true; } }
      if (falhou) { el.hidden = true; return; }
      el.append(tela, ...nomes); pede();
    },
    /** Festa por uma conta paga: só o Cutico pula, porque o Akira só acorda com um toque. */
    feliz: () => feliz([cutico]),
    /** Meta alcançada: acorda o Akira, que já levanta pulando. */
    acordar() { if (!tela || falhou) return; feliz([akira, cutico]); if (!calmo.matches) akira.pulo = performance.now() / 1000 + LEVANTA; },
    bravos,
    /** Cor do tapete dos dois, em #RRGGBB. */
    tapete(h) { tapete = rgb(h).map((v, i) => v / C.sombra[i]); if (tela && !falhou) pede(); },
    /** Chama `f('akira' | 'cutico', acabouDeAborrecer)` quando um deles é tocado. */
    tocar(f) { aoTocar = f; },
    /** Fome e humor de cada um: {akira: {fome, feliz, comida}, cutico: {…}}. */
    estado(e) { for (const k in e) Object.assign(POR_NOME[k], e[k]); if (nomes) rotulos(); if (tela && !falhou) pede(); },
    /** Serve a comida: come por alguns segundos e depois comemora. Devolve quantos segundos leva até acabar. */
    comer(nome, comida) {
      const b = POR_NOME[nome], real = performance.now() / 1000;
      b.comida = comida;
      if (!tela || falhou) return 0;
      const deitar = b === akira && !calmo.matches ? b.pe * LEVANTA : 0, fim = real + deitar + COMENDO;
      b.come = fim; b.fecha = b.pulo = -9;
      if (b === akira) b.acorda = fim + LEVANTA + ACORDADO;
      setTimeout(() => { if (b === cutico) feliz([b]); else if (!calmo.matches) b.pulo = performance.now() / 1000 + LEVANTA; pede(); }, (fim - real) * 1000);
      if (calmo.matches && b === akira) setTimeout(pede, (b.acorda - real) * 1000 + 50);
      pede();
      return fim - real;
    },
    /** Mantém o Akira de pé enquanto o cardápio está aberto. */
    esperar(s) { akira.acorda = Math.max(akira.acorda, performance.now() / 1000 + s); },
    onde: (nome) => (nomes ? nomes[nome === 'akira' ? 0 : 1].style.left : '') || (nome === 'akira' ? '30%' : '75%'),
    /** Cor da luz conforme a hora: [r, g, b]. */
    luz(c) { tom = c; if (tela && !falhou) pede(); },
    /** Quantas frutinhas o Cutico tem na areia (até 6). As novas caem do céu. */
    frutas(n) {
      n = Math.min(6, n);
      const agora = performance.now() / 1000, primeira = nFrutas === null;
      while (frutas.length > n) frutas.pop();
      while (frutas.length < n) frutas.push({ em: primeira ? -9 : agora + 0.5 + (frutas.length - nFrutas) * 0.2 });
      nFrutas = n;
      if (tela && !falhou) pede();
    }
  };
})();
