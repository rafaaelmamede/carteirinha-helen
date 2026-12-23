'use strict';
/* Modela o Akira e o Cutico e grava as malhas prontas em ../bichos.bin.
 * Só para quem edita os bichos; o site usa apenas o arquivo pronto.
 * Rodar: node modelos/modelar.js */
{
  /* ---------- Cores ---------- */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const C = Object.fromEntries(Object.entries({
    preto: '#22242C', branco: '#F6F1E8', rosa: '#EE93A0', orelha: '#E58E99', boca: '#7A4A50',
    pupila: '#101216', brilho: '#FFFFFF', fechado: '#8F95A3', coleira: '#2F6BD6', tigela: '#F0BC3A', tigela2: '#FBE3A0', ouro: '#F0BC3A', ouro2: '#A87210',
    bigode: '#FFFFFF',
    pelo: '#A5672F', dorso: '#6E4424', anca: '#C9742B', barriga: '#DCA45C', queixo: '#EBCB98', coroa: '#544A48',
    pata: '#5B392A', orelhaC: '#EBA396', nariz: '#B9776B', olho: '#1A110E', palpebra: '#D3A26C', fruta: '#8DB83F', fruta2: '#5F8A2A', polpa: '#F3EBC2', caule: '#6B4A2B',
    garra: '#CDB898', narina: '#4A2620', cilio: '#4B2C16', castanha: '#8A4F24', castanha2: '#D3AE80', racao: '#9A6234', racao2: '#7B4A24', sache: '#B9705C',
    peixe: '#6FA3BF', peixe2: '#CFE0E6', manga: '#F6A93B', manga2: '#DE6440', milho: '#F2C443', milho2: '#D9A32A'
  }).map(([k, v]) => [k, rgb(v)]));

  /* ---------- Formas: distância até a superfície (negativa por dentro) ---------- */
  const { abs, hypot, max, min } = Math;
  const lim = (v, a = 0, b = 1) => max(a, min(b, v));
  const degrau = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mistura = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const elip = (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz; const k = hypot(x / a, y / b, z / c), g = hypot(x / a / a, y / b / b, z / c / c); return g < 1e-6 ? -min(a, b, c) : k * (k - 1) / g; };
  /** União macia: as formas se fundem numa curva de tamanho `k`. */
  const une = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
  /** Tira a forma b de a. */
  const tira = (a, b, k) => -une(-a, b, k);
  /** Fica só com o que está nas duas formas. */
  const cruza = (a, b, k) => -une(-a, -b, k);
  /** Haste de a até b, com o raio indo de r1 a r2. */
  const haste = (x, y, z, ax, ay, az, bx, by, bz, r1, r2 = r1) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az, t = lim(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
    return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - r1 - (r2 - r1) * t;
  };

  /* ---------- Malhas ---------- */
  const SOL = (() => { const v = [0.42, 0.78, 0.56], n = hypot(...v); return v.map((x) => x / n); })();
  /* Cada ponto: posição, normal, cor, sombra dos cantos, sol, lustro e textura de pelo. */
  const TAM = 13;
  /** Transforma a fórmula `f` em malha. `cor(x,y,z)` dá a cor; `mundo` é o que faz sombra nela. */
  function pele([x0, x1, y0, y1, z0, z1], h, f, cor, lustro = 0.08, fio = 0, mundo = f) {
    const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
    const D = new Float32Array(nx * ny * nz), I = new Int32Array(nx * ny * nz).fill(-1), at = (i, j, k) => (i * ny + j) * nz + k, B = 4;
    /* Longe da superfície, um valor vale para o bloco todo. */
    for (let i = 0; i < nx; i += B) for (let j = 0; j < ny; j += B) for (let k = 0; k < nz; k += B) {
      const m = f(x0 + (i + B / 2) * h, y0 + (j + B / 2) * h, z0 + (k + B / 2) * h), longe = abs(m) > h * B * 1.7;
      for (let a = i; a < min(nx, i + B); a++) for (let b = j; b < min(ny, j + B); b++) for (let c = k; c < min(nz, k + B); c++) D[at(a, b, c)] = longe ? m : f(x0 + a * h, y0 + b * h, z0 + c * h);
    }
    const v = [], ix = [], e = 0.06;
    const grad = (x, y, z) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), n = hypot(a, b, c) || 1; return [a / n, b / n, c / n]; };
    const QUINAS = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], ARESTAS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const d = new Float32Array(8);
    for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
      let dentro = 0;
      for (let q = 0; q < 8; q++) { const c = QUINAS[q]; d[q] = D[at(i + c[0], j + c[1], k + c[2])]; if (d[q] < 0) dentro++; }
      if (!dentro || dentro === 8) continue;
      let px = 0, py = 0, pz = 0, n = 0;
      for (const [a, b] of ARESTAS) if (d[a] < 0 !== d[b] < 0) { const t = d[a] / (d[a] - d[b]), p = QUINAS[a], q = QUINAS[b]; px += p[0] + (q[0] - p[0]) * t; py += p[1] + (q[1] - p[1]) * t; pz += p[2] + (q[2] - p[2]) * t; n++; }
      let x = x0 + (i + px / n) * h, y = y0 + (j + py / n) * h, z = z0 + (k + pz / n) * h, g;
      for (let r = 0; r < 2; r++) { g = grad(x, y, z); const s = lim(f(x, y, z), -h / 2, h / 2); x -= g[0] * s; y -= g[1] * s; z -= g[2] * s; }
      I[at(i, j, k)] = v.length / TAM;
      v.push(x, y, z, ...g, ...cor(x, y, z).map((c) => c / 255), ...luz(mundo, x, y, z, g), lustro, fio);
    }
    const quad = (a, b, c, e2) => {
      const p = (n) => [v[n * TAM], v[n * TAM + 1], v[n * TAM + 2]], A = p(a), u = p(b).map((q, i) => q - A[i]), w = p(c).map((q, i) => q - A[i]);
      const s = (u[1] * w[2] - u[2] * w[1]) * v[a * TAM + 3] + (u[2] * w[0] - u[0] * w[2]) * v[a * TAM + 4] + (u[0] * w[1] - u[1] * w[0]) * v[a * TAM + 5];
      if (s >= 0) ix.push(a, b, c, a, c, e2); else ix.push(a, c, b, a, e2, c);
    };
    for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) {
      const s = D[at(i, j, k)] < 0;
      if (s !== D[at(i + 1, j, k)] < 0) quad(I[at(i, j - 1, k - 1)], I[at(i, j, k - 1)], I[at(i, j, k)], I[at(i, j - 1, k)]);
      if (s !== D[at(i, j + 1, k)] < 0) quad(I[at(i - 1, j, k - 1)], I[at(i, j, k - 1)], I[at(i, j, k)], I[at(i - 1, j, k)]);
      if (s !== D[at(i, j, k + 1)] < 0) quad(I[at(i - 1, j - 1, k)], I[at(i, j - 1, k)], I[at(i, j, k)], I[at(i - 1, j, k)]);
    }
    return { v, ix };
  }
  /** Cantos escurecidos e sombra macia do sol, medidos pela própria fórmula. */
  function luz(f, x, y, z, n) {
    let o = 0;
    for (const [s, p] of [[0.7, 0.5], [1.8, 0.28], [3.6, 0.14]]) o += max(0, s - f(x + n[0] * s, y + n[1] * s, z + n[2] * s)) * p;
    let sol = 1;
    if (n[0] * SOL[0] + n[1] * SOL[1] + n[2] * SOL[2] > -0.1) for (let t = 0.9, i = 0; i < 16 && t < 34 && sol > 0.02; i++) { const d = f(x + n[0] * 0.3 + SOL[0] * t, y + n[1] * 0.3 + SOL[1] * t, z + n[2] * 0.3 + SOL[2] * t); sol = min(sol, 0.5 + 5 * d / t); t += max(0.6, d); }
    return [lim(1 - o * 0.55, 0.35, 1), lim(sol)];
  }
  const junta = (...ms) => { const v = [], ix = []; for (const m of ms) { const b = v.length / TAM; for (const x of m.v) v.push(x); for (const i of m.ix) ix.push(i + b); } return { v, ix }; };
  /** Elipsoide exato, para os olhos. `cor(nx, ny, nz)` recebe a direção a partir do centro. */
  function esfera([cx, cy, cz], [a, b, c], cor, lustro, fio = 0, N = 44, M = N, arco = 1) {
    const v = [], ix = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
      const t = (i / N) * Math.PI * arco, p = (j / M) * 2 * Math.PI, x = Math.sin(t) * Math.cos(p), y = Math.sin(t) * Math.sin(p), z = Math.cos(t), n = hypot(x / a, y / b, z / c);
      v.push(cx + x * a, cy + y * b, cz + z * c, x / a / n, y / b / n, z / c / n, ...cor(x, y, z).map((q) => q / 255), 1, 1, lustro, fio);
      if (i < N && j < M) { const q = i * (M + 1) + j; ix.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
    }
    return { v, ix };
  }
  /** Fio que passa pelos pontos, afinando de r1 a r2: bigodes, boca e pálpebras. */
  function fioDe(pts, r1, r2, cor, lustro = 0.1) {
    const v = [], ix = [], L = 6, n = pts.length;
    pts.forEach((p, i) => {
      const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], t = b.map((q, k) => q - a[k]), m = hypot(...t), T = t.map((q) => q / m);
      const c = abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], U = [T[1] * c[2] - T[2] * c[1], T[2] * c[0] - T[0] * c[2], T[0] * c[1] - T[1] * c[0]], um = hypot(...U), u = U.map((q) => q / um), w = [T[1] * u[2] - T[2] * u[1], T[2] * u[0] - T[0] * u[2], T[0] * u[1] - T[1] * u[0]], r = r1 + (r2 - r1) * i / (n - 1);
      for (let k = 0; k < L; k++) { const g = (k / L) * 2 * Math.PI, N = u.map((q, h) => q * Math.cos(g) + w[h] * Math.sin(g)); v.push(...p.map((q, h) => q + N[h] * r), ...N, ...cor.map((q) => q / 255), 1, 1, lustro, 0); if (i < n - 1) { const q = i * L + k, s = i * L + (k + 1) % L; ix.push(q, s, q + L, s, s + L, q + L); } }
    });
    return { v, ix };
  }
  /** Frente da superfície `f` em (x, y): serve para deitar os fios sobre a pele. */
  const frente = (f, x, y, sobra = 0.05) => { let z = 26; for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < 0.02) break; z -= max(0.03, d * 0.7); } return [x, y, z + sobra]; };
  const curva = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  /** Sombra macia no chão (lustro negativo avisa o desenho). */
  function mancha(rx1, rz1, cz, forca = 0.5, cx = 0) {
    const v = [], ix = [], N = 40, A = [1, 0.86, 0.55, 0.2, 0], R = [0, 0.45, 0.7, 0.87, 1];
    R.forEach((r, i) => { for (let j = 0; j < N; j++) { const a = (j / N) * 2 * Math.PI; v.push(cx + Math.cos(a) * rx1 * r, 0.03, cz + Math.sin(a) * rz1 * r, 0, 1, 0, 0, 0, 0, A[i] * forca, 1, -1, 0); if (i) { const q = i * N + j, s = i * N + (j + 1) % N; ix.push(q - N, s - N, q, s - N, s, q); } } });
    return { v, ix };
  }

  /* ---------- Akira, em estilo de boneco: cabeção oval, olhar entediado e corpo pequeno em pé ----------
   * O corpo tem a origem no chão, entre os pés. A cabeça tem a origem embaixo do queixo. */
  const troncoG = (x, y, z) => {
    const ax = abs(x);
    let d = une(elip(x, y, z, 0, 11.5, 0, 7.2, 7, 6.4), haste(x, y, z, 0, 14, 0, 0, 26, 0, 5.4, 3.4), 3);
    d = une(d, haste(ax, y, z, 3.5, 7, 0, 3.6, 2.6, 0, 3, 2.9), 1);
    return une(d, elip(ax, y, z, 3.7, 2.3, 1.7, 3.3, 2.3, 4.3), 1);
  };
  const corGato = (branco) => mistura(C.preto, C.branco, branco);
  function tronco(mundo) {
    const corpo = pele([-10, 10, -1, 31, -8, 8], 0.4, troncoG, (x, y, z) => corGato(max(degrau(1.08, 0.94, hypot(x / 4.3, (y - 13.5) / 7.6)) * degrau(0, 1, z), degrau(3.9, 3.5, y))), 0.12, 0, mundo);
    const col = pele([-8, 8, 17, 26, -8, 8], 0.36, (x, y, z) => cruza(troncoG(x, y, z) - 0.9, abs(y - 21.4) - 0.95, 0.8), () => C.coleira, 0.3, 0, mundo);
    const my = 18, mz = frente(troncoG, 0, my)[2] + 0.9, med = (x, y, z) => { const r = hypot(x, y - my) - 1.8, t = abs(z - mz) - 0.18; return hypot(max(r, 0), max(t, 0)) + min(max(r, t), 0) - 0.3; };
    return junta(corpo, col, pele([-2.8, 2.8, 15, 21, mz - 1.2, mz + 1.2], 0.24, med, () => C.ouro, 0.8));
  }
  /** Braço com a origem no ombro, apontando para baixo. */
  const bracoG = (x, y, z) => une(haste(x, y, z, 0, 0, 0, 0, -8, 0, 1.9, 2.5), elip(x, y, z, 0, -9.6, 0.2, 2.7, 3, 2.7), 1);
  const braco = () => pele([-4, 4, -14, 3, -4, 4], 0.45, bracoG, (x, y) => corGato(degrau(-8.2, -8.6, y)), 0.12);

  const orelhaG = (ax, y, z) => { const e = (r1, r2, dz, a) => haste(ax, y, (z + 0.5 - dz) / 0.5, 9.6, 20.5 + a, 0, 13.6, 36.5 - a * 0.9, -1, r1, r2) * 0.62; return [e(6.4, 1, 0, 0), e(4.7, 0.3, 2.4, 1)]; };
  const cranioG = (x, y, z) => une(elip(x, y, z, 0, 13.8, 0, 17, 13.4, 14.2), elip(abs(x), y, z, 5, 11, 1.5, 11, 9.8, 11.4), 4);
  /* Olhos: discos sobre a própria curva do rosto, cortados em cima por uma pálpebra reta. */
  const OX = 7.1, OY = 13.6, RO = 6, CORTE = 15.6;
  const noOlho = (ax, y) => hypot(ax - OX, y - OY);
  /** Meia pálpebra: engrossa até a linha reta e some na testa. */
  const palpebraG = (x, y, z) => { const ax = abs(x), r = hypot(ax - OX, (y - CORTE) * 1.05), linha = CORTE + (OX - ax) * 0.045; return max(cruza(cranioG(x, y, z) - 1.25 * (1 - lim(r / 7.6) ** 2), linha - y, 0.5), -z); };
  const cabecaG = (x, y, z) => {
    const ax = abs(x), [fora, oco] = orelhaG(ax, y, z), cr = cranioG(x, y, z);
    let d = une(cr, tira(fora, oco, 0.5), 1.4);
    if (z > 0) { d = tira(d, max(noOlho(ax, y) - RO - 0.35, -cr - 0.8), 0.4); }
    return une(d, elip(x, y, z, 0, 6.2, 11.6, 3.9, 2.9, 2.6), 1.6);
  };
  function cabeca() {
    const base = pele([-19, 19, -1, 40, -16, 18], 0.46, cabecaG, (x, y, z) => {
      const ax = abs(x), [fora, oco] = orelhaG(ax, y, z);
      if (y > 23 && z > -1 && oco < 0.35 && fora < 0.4) return mistura(C.orelha, C.preto, degrau(-0.35, 0.3, oco));
      return corGato(degrau(1.06, 0.94, hypot(x / 6.2, (y - 4.6) / 4.7)) * degrau(2, 4, z));
    }, 0.12);
    const ny = 8.2, nz = frente(cabecaG, 0, ny)[2];
    const nariz = pele([-2.2, 2.2, 6, 10, nz - 2, nz + 2], 0.18, (x, y, z) => une(elip(x, y, z, 0, ny + 0.2, nz, 1.5, 0.65, 0.8), elip(x, y, z, 0, ny - 0.4, nz, 0.7, 0.75, 0.7), 0.6), () => C.rosa, 0.6);
    /* Dois bigodes curtos e grossos de cada lado. */
    const bigodes = [-1, 1].flatMap((s) => [[8.6, 0.05], [5.2, -0.45]].map(([y, c]) => { const n = [0.9 * s, 0, 0.42]; let r = 22; while (r > 4 && cabecaG(n[0] * r, y, n[2] * r) > 0) r -= 0.1; r -= 0.4; return fioDe(curva(8, (t) => [n[0] * r + s * t * 6.6, y + t * 6.6 * c - t * t * 0.5, n[2] * r + t * 0.8]), 0.36, 0.16, C.bigode); }));
    const branco = (s) => pele([s * OX - 7, s * OX + 7, 6, 18, 4, 17], 0.32, (x, y, z) => cruza(max(cranioG(x, y, z) - 0.1, -cranioG(x, y, z) - 1.2), max(noOlho(x * s, y) - RO, y - CORTE - 0.6), 0.25), () => C.branco, 0.5, 0, () => 99);
    /* Pupilas viradas para o mesmo lado: ele olha de canto para o Cutico. */
    const pupila = (s) => { const px = s * OX + 1.9, pz = frente(cranioG, px, 14.2)[2]; return pele([px - 1.6, px + 1.6, 11, 17, pz - 2, pz + 2], 0.15, (x, y, z) => cruza(abs(cranioG(x, y, z) - 0.12) - 0.12, (hypot((x - px) / 1.05, (y - 14.4) / 2.5) - 1) * 1.05, 0.1), () => C.pupila, 0.4, 0, () => 99); };
    const fechado = [-1, 1].flatMap((s) => {
      const f = (x, y, z) => max(cranioG(x, y, z) - 0.08 - 0.85 * (1 - (noOlho(x * s, y) / 7) ** 2), noOlho(x * s, y) - 7, -z);
      return [pele([s * OX - 8, s * OX + 8, 5, 22, 3, 17], 0.42, f, () => C.preto, 0.12, 0, () => 99), fioDe(curva(14, (t) => { const u = t * 2 - 1; return frente(f, s * OX + u * 4.4, OY - 2.6 + u * u * 1.7); }), 0.28, 0.28, C.fechado)];
    });
    const palpebras = pele([-16, 16, 14, 25, 1, 18], 0.36, palpebraG, () => C.preto, 0.12);
    return [junta(base, nariz, ...bigodes), junta(palpebras, ...[-1, 1].flatMap((s) => [branco(s), pupila(s)])), junta(...fechado)];
  }
  /** Rabo grosso, da mesma largura até a ponta redonda. */
  const rabo = (i) => pele([-3, 3, -3, 5.4, -3, 3], 0.5, (x, y, z) => haste(x, y, z, 0, 0, 0, 0, 2.4, 0, i > 9 ? 2.42 : 2.3), () => corGato(i > 9 ? 1 : 0), 0.12, 0, () => 99);

  /** Brilho do olho: uma gotinha branca pousada na superfície. */
  const brilho = (c, R, d, r) => { const n = hypot(...d); return esfera(c.map((q, i) => q + R[i] * d[i] / n * 0.97), [r, r, r * 0.8], () => C.brilho, 0, 0, 9); };

  /* ---------- Cutico, a cutia ----------
   * É filhote (menor, com cabeça e olhos grandes) e não tem a perna traseira direita: o quadril é liso, coberto de pelo. */
  const cutiaG = (x, y, z) => {
    const ax = abs(x);
    let d = une(elip(x, y, z, 0, 12.4, -6, 10.2, 12.2, 12.6), elip(x, y, z, 0, 20, 1, 7.6, 11, 7.4), 4);
    d = une(d, elip(x, y, z, 0, 28.5, 3.3, 5.6, 6.8, 5.6), 3);
    d = une(d, elip(x, y, z, 0, 7.5, -18.4, 1.6, 1.6, 2.4), 1);
    if (x < 0) d = une(d, elip(ax, y, z, 6.4, 8.6, -4, 4.2, 5.8, 6.6), 4);
    else {
      d = une(d, elip(ax, y, z, 8, 8.4, -1, 4.8, 7.8, 8.4), 1.1);
      d = une(d, haste(ax, y, z, 7.6, 3, 3.6, 7.6, 1.7, 9.6, 2.3, 1.7), 1.6);
      for (const t of [-1, 0, 1]) d = une(d, haste(ax, y, z, 7.6 + t * 1.1, 1.2, 9.6, 7.7 + t * 1.8, 0.9, t ? 14 : 15.2, 1.05, 0.85), 0.35);
    }
    d = une(d, haste(ax, y, z, 6.6, 21, 3.5, 6.4, 16.9, 9.6, 3, 2.2), 1.6);
    d = une(d, haste(ax, y, z, 6.4, 16.9, 9.8, 3.4, 24, 15, 1.9, 1.25), 0.7);
    return une(d, elip(ax, y, z, 3.1, 25.2, 15.7, 1.35, 1.9, 1.5), 0.8);
  };
  const dedosG = (x, y, z) => { let d = 99; for (let i = 0; i < 4; i++) d = min(d, haste(abs(x), y, z, 3, 24.3 + i * 1.05, 16.3, 1.7, 24.9 + i * 0.95, 19.4, 0.55, 0.42)); return d; };
  function corpoCutia(mundo) {
    const cor = (x, y, z) => {
      const ax = abs(x);
      let c = mistura(C.pelo, C.anca, degrau(-4, -14, z) * degrau(24, 12, y));
      c = mistura(c, C.dorso, degrau(5.5, 1, ax) * degrau(0, -4, z - (y - 20) * 0.3) * 0.75);
      c = mistura(c, y > 23 ? C.queixo : C.barriga, degrau(5.6, 3.4, ax) * degrau(1.5, 4, z) * degrau(2, 4, y));
      const braco = degrau(0.7, 0.1, haste(ax, y, z, 6.4, 16.9, 9.8, 3.4, 24, 15, 1.9, 1.25)) * degrau(15.4, 18.5, y + (z - 9) * 0.35), pe = x > 0 ? degrau(3.6, 2.2, y) * degrau(2, 4.5, z) : 0;
      return mistura(c, C.pata, max(braco, pe, z > 14 && y > 22 ? 1 : 0));
    };
    const garras = [-1, 0, 1].map((t) => fioDe([[7.7 + t * 1.8, 1, t ? 14.4 : 15.6], [7.7 + t * 1.95, 0.9, t ? 15.7 : 16.9], [7.7 + t * 2, 0.55, t ? 16.4 : 17.6]], 0.55, 0.12, C.garra, 0.5));
    return junta(pele([-14, 14, -1, 35.5, -22, 19], 0.72, cutiaG, cor, 0.1, 1, mundo), pele([-4.2, 4.2, 23, 29, 15, 21], 0.28, dedosG, () => C.pata, 0.2, 0, mundo), ...garras);
  }
  const conchaG = (ax, y, z) => { const X = ax - 6.9, Y = y - 42.6, Z = z - 2.4 - X * 0.3; return [elip(X, Y, Z, 0, 0, 0, 3.7, 4.5, 1.6), elip(X, Y, Z, 0.1, 0.1, 1.6, 2.9, 3.6, 1.9)]; };
  const carinhaG = (x, y, z) => {
    const ax = abs(x);
    let d = une(elip(x, y, z, 0, 35.6, 4.5, 6.7, 6.6, 7.6), elip(x, y, z, 0, 33.9, 12, 4.3, 4.5, 6.6), 3);
    d = une(d, elip(x, y, z, 0, 33.2, 16.6, 2.9, 2.9, 3.6), 2.5);
    d = une(d, elip(ax, y, z, 3.6, 32.2, 7.8, 3.5, 4, 5.4), 2);
    d = une(d, elip(x, y, z, 0, 30.3, 13.2, 2.3, 1.5, 4.6), 0.6);
    const [fora, oco] = conchaG(ax, y, z);
    return une(d, tira(fora, oco, 0.5), 1.2);
  };
  const OLHOC = [4.1, 36.7, 9.2];
  function cabecaCutia(mundo) {
    const base = pele([-12, 12, 27, 49, -5, 22], 0.5, carinhaG, (x, y, z) => {
      const ax = abs(x), [fora, oco] = conchaG(ax, y, z);
      if (y > 38 && oco < 0.35 && fora < 0.4) return mistura(C.orelhaC, C.pelo, degrau(-0.25, 0.3, oco));
      let c = mistura(C.pelo, C.dorso, degrau(4, -3, z) * 0.35);
      c = mistura(c, C.coroa, degrau(4.6, 3, ax + max(0, z - 8) * 0.3) * degrau(36.4, 38.4, y + max(0, z - 8) * 0.35) * degrau(16, 13, z));
      c = mistura(c, C.palpebra, degrau(1.9, 1.25, hypot((y - OLHOC[1]) / 2.7, (z - OLHOC[2]) / 2.9)) * degrau(1.8, 3, ax) * 0.85);
      return mistura(c, C.queixo, degrau(33, 31.4, y - max(0, z - 13) * 0.1) * degrau(2, 5, z));
    }, 0.1, 1, mundo);
    const nz = frente(carinhaG, 0, 34)[2], nariz = pele([-2.8, 2.8, 31, 37, nz - 2.4, nz + 1.6], 0.2, (x, y, z) => { const d = une(elip(x, y, z, 0, 34, nz - 0.6, 1.9, 1.35, 1.15), elip(x, y, z, 0, 32.9, nz - 0.6, 0.8, 1, 0.9), 0.8); return tira(d, elip(abs(x), y, z, 1.05, 33.9, nz + 0.45, 0.42, 0.34, 0.5), 0.15); }, (x, y, z) => mistura(C.narina, C.nariz, degrau(0.02, 0.22, elip(abs(x), y, z, 1.05, 33.9, nz + 0.45, 0.42, 0.34, 0.5))), 0.45);
    const L = (x, y) => frente(carinhaG, x, y), boca = [fioDe(curva(4, (t) => L(0, 32.2 - t)), 0.13, 0.13, C.boca), ...[-1, 1].map((s) => fioDe(curva(8, (t) => L(s * t * 2.2, 31.2 - Math.sin(t * Math.PI * 0.8) * 0.35 + t * 0.3)), 0.16, 0.07, C.boca))];
    const bigodes = [-1, 1].flatMap((s) => [[34.6, 0.14], [33.7, -0.03], [32.9, -0.2]].map(([y, c]) => { const p = L(s * 2.2, y); return fioDe(curva(10, (t) => [p[0] + s * t * 10, p[1] + t * 10 * c - t * t * 1.4, p[2] - t * 2.5]), 0.1, 0.025, C.bigode); }));
    const tudo = junta(base, nariz, ...boca, ...bigodes), R = [2.75, 2.65, 2.9];
    const olhos = [-1, 1].map((s) => esfera([s * OLHOC[0], OLHOC[1], OLHOC[2]], R, (x, y, z) => {
      return mistura(C.olho, [92, 54, 32], degrau(0.1, -0.7, y) * 0.8);
    }, 0.9, 0, 30));
    const palpebras = [-1, 1].flatMap((s) => [esfera([s * OLHOC[0], OLHOC[1], OLHOC[2]], R, () => C.palpebra, 0.1, 0.6, 20), fioDe(curva(12, (t) => { const a = (t - 0.5) * 1.7, y = -0.28 + (a * a) * 0.35, k = Math.sqrt(1 - y * y); return [s * (OLHOC[0] + R[0] * k * Math.cos(a - 0.55) * 1.02), OLHOC[1] + R[1] * y, OLHOC[2] - R[2] * k * Math.sin(a - 0.55) * 1.02]; }), 0.17, 0.17, C.cilio)]);
    olhos.push(...[-1, 1].flatMap((s) => [brilho([s * OLHOC[0], OLHOC[1], OLHOC[2]], R, [s * 0.62, 0.42, 0.66], 0.5), brilho([s * OLHOC[0], OLHOC[1], OLHOC[2]], R, [s * 0.86, -0.2, 0.42], 0.24)]));
    return [tudo, junta(...olhos), junta(...palpebras)];
  }
  /* ---------- Comidas ---------- */
  const mordida = (f, cor, m, dentro, g) => [(x, y, z) => tira(f(x, y, z), g(x, y, z), 0.15), (x, y, z) => mistura(dentro, cor(x, y, z), degrau(0.05, 0.25, g(x, y, z)))];
  const nMao = [-5, 5, 21, 34, 13, 23];
  /** O que o Cutico segura nas mãos. */
  const naMao = {
    fruta: () => pele(nMao, 0.36, ...mordida((x, y, z) => elip(x, y, z, 0, 27, 18, 2.9, 2.9, 2.9), () => C.fruta, 0, C.polpa, (x, y, z) => elip(x, y, z, 0.3, 30, 19.8, 1.9, 1.6, 1.9)), 0.4),
    castanha: () => pele(nMao, 0.36, (x, y, z) => une(elip(x, y, z, 0, 26.8, 18, 2.6, 2.7, 2.5), elip(x, y, z, 0, 28.8, 18, 1.1, 1.6, 1.1), 1.4), (x, y) => mistura(C.castanha, C.castanha2, degrau(26, 25.4, y)), 0.55),
    manga: () => pele(nMao, 0.36, ...mordida((x, y, z) => une(elip(x, y, z, -0.3, 26.6, 18, 3.1, 3.3, 2.7), elip(x, y, z, 0.8, 28.4, 18, 2.2, 2.4, 2.1), 1.5), (x, y) => mistura(C.manga2, C.manga, degrau(1.6, -1.4, x + (y - 27) * 0.5)), 0, C.milho, (x, y, z) => elip(x, y, z, 0.9, 30.6, 20.2, 2, 1.8, 1.9)), 0.4),
    milho: () => junta(pele(nMao, 0.28, (x, y, z) => elip(x, y, z, 0, 27.4, 18.2, 2.1, 4.8, 2.1) + 0.16 * (1 - abs(Math.cos(y * 2.9)) * abs(Math.cos(Math.atan2(z - 18.2, x) * 5))), (x, y, z) => mistura(C.milho2, C.milho, abs(Math.cos(y * 2.9)) * abs(Math.cos(Math.atan2(z - 18.2, x) * 5)) * 1.4 > 0.5 ? 1 : 0.35), 0.35),
      pele(nMao, 0.36, (x, y, z) => tira(elip(x, y, z, 0, 23.6, 18.2, 2.6, 3, 2.6), elip(x, y, z, 0, 27.4, 18.2, 2.1, 3, 2.1), 0.2), () => C.fruta2, 0.2))
  };
  const frutinha = () => junta(mancha(4.4, 4, 0, 0.4), pele([-4, 4, -1, 6, -4, 4], 0.42, (x, y, z) => tira(elip(x, y, z, 0, 2.6, 0, 2.9, 2.7, 2.9), elip(x, y, z, 0, 5.7, 0, 1, 0.9, 1), 0.8), () => C.fruta, 0.45),
    fioDe([[0, 4.6, 0], [0.1, 5.8, 0], [0.5, 6.7, 0]], 0.28, 0.2, C.caule), pele([0, 4.4, 4.6, 8, -1.6, 1.6], 0.2, (x, y, z) => elip(x * 0.94 + (y - 6) * 0.34, y * 0.94 - x * 0.34, z, 2.2, 4.95, 0, 1.6, 0.32, 0.8), () => C.fruta2, 0.3));
  /* ---------- Tigela do Akira ---------- */
  const tigelaG = (x, y, z) => { const r = hypot(x, z); return une(haste(r, y, 0, 5, 0.7, 0, 6, 3.3, 0, 0.6, 0.5), haste(r, y, 0, 0, 0.6, 0, 5, 0.6, 0, 0.5), 0.6); };
  const tigela = () => junta(mancha(8, 7.6, 0, 0.45), pele([-7.5, 7.5, -0.5, 5, -7.5, 7.5], 0.4, tigelaG, (x, y) => mistura(C.tigela, C.tigela2, degrau(3, 3.3, y)), 0.6));
  const GRAOS = Array.from({ length: 34 }, (_, i) => { const r = Math.sqrt(i / 34) * 4.6, a = i * 2.4; return [Math.cos(a) * r, 3 + (1 - r / 5) * 1.3 + (i % 3) * 0.18, Math.sin(a) * r, i % 2]; });
  const noPote = [-7, 7, 0, 7, -6, 6];
  const naTigela = {
    racao: () => pele(noPote, 0.4, (x, y, z) => GRAOS.reduce((d, g) => min(d, elip(x, y, z, g[0], g[1], g[2], 0.95, 0.72, 0.95)), elip(x, y, z, 0, 2, 0, 4.9, 1.4, 4.9)), (x, y, z) => { let m = 99, c = 0; for (const g of GRAOS) { const d = hypot(x - g[0], y - g[1], z - g[2]); if (d < m) { m = d; c = g[3]; } } return c ? C.racao : C.racao2; }, 0.15),
    sache: () => pele(noPote, 0.4, (x, y, z) => GRAOS.slice(0, 22).reduce((d, g) => une(d, elip(x, y, z, g[0], g[1] - 0.1, g[2], 1.25, 0.9, 1.1), 0.7), elip(x, y, z, 0, 2, 0, 5, 1.5, 5)), () => C.sache, 0.6),
    peixe: () => junta(pele(noPote, 0.36, (x, y, z) => { const t = lim((x - 2) / 4); return une(elip(x, y, z, -0.8, 4, 0, 4.2, 1.6, 1.8), hypot(max(abs(x - 4.4) - 1.2, 0), max(abs(z) - 0.5 - t * 1.6, 0), max(abs(y - 4) - 0.1, 0)) - 0.25, 1); }, (x, y) => mistura(C.peixe2, C.peixe, degrau(3.8, 4.5, y)), 0.6), ...[-1, 1].map((s) => esfera([-3.5, 4.6, s * 1.05], [0.4, 0.4, 0.4], () => C.pupila, 0.9, 0, 10)))
  };


  /* ---------- Gravação ---------- */
  const gato = (x, y, z) => min(troncoG(x, y, z), cranioG(x, y - 23.5, z)), cutia = (x, y, z) => min(cutiaG(x, y, z), carinhaG(x, y, z));
  const [gc, ga, gf] = cabeca(), [cc, ca, cf] = cabecaCutia(cutia);
  const P = { 'akira.corpo': tronco(gato), 'akira.cabeca': gc, 'akira.aberto': ga, 'akira.fechado': gf, 'akira.sombra': mancha(13, 13, 0), 'akira.braco': braco(), 'akira.tigela': tigela(),
    'cutico.corpo': corpoCutia(cutia), 'cutico.cabeca': cc, 'cutico.aberto': ca, 'cutico.fechado': cf, 'cutico.sombra': mancha(16, 20, -2), fruta: frutinha() };
  for (let i = 0; i < 12; i++) P['akira.rabo.' + i] = rabo(i);
  for (const k in naTigela) P['akira.pote.' + k] = naTigela[k]();
  for (const k in naMao) P['cutico.mao.' + k] = naMao[k]();
  /* Cada ponto em 16 valores: posição (3 int16, 1/400), normal (3), cor (3), sombra, sol, lustro e pelo.
   * Tudo é gravado como diferença para o ponto anterior e em colunas de bytes, o que compacta bem mais. */
  const lista = [], blocos = []; let total = 0;
  const colunas = (nums, passo) => { const n = nums.length / passo, b = Buffer.alloc(nums.length * 2); for (let k = 0; k < passo; k++) { let a = 0; for (let i = 0; i < n; i++) { const v = nums[i * passo + k], d = (v - a) & 65535, z = d & 32768 ? ((65535 - d) << 1 | 1) & 65535 : d << 1; a = v; b[k * n * 2 + i] = z & 255; b[k * n * 2 + n + i] = z >> 8; } } return b; };
  for (const [nome, m] of Object.entries(P)) {
    const n = m.v.length / TAM, q = [], u8 = (v) => Math.round(lim(v) * 255);
    if (n > 65535) throw new Error(nome + ' passou do limite de pontos');
    for (let i = 0; i < n; i++) { const p = m.v.slice(i * TAM, i * TAM + TAM); q.push(...p.slice(0, 3).map((v) => Math.round(v * 400)), ...p.slice(3, 6).map((v) => Math.round(lim(v, -1, 1) * 127)), ...p.slice(6, 11).map(u8), p[11] < 0 ? 255 : Math.round(p[11] * 200), u8(p[12])); }
    blocos.push(colunas(q, TAM), colunas(m.ix, 3)); lista.push([nome, n, m.ix.length / 3]); total += n;
  }
  const cab = Buffer.from(JSON.stringify(lista)), t = Buffer.alloc(4); t.writeUInt32LE(cab.length);
  const saida = require('zlib').gzipSync(Buffer.concat([t, cab, ...blocos]), { level: 9 });
  require('fs').writeFileSync(require('path').join(__dirname, '..', 'bichos.bin'), saida);
  console.log('pontos', total, 'KB', Math.round(saida.length / 1024));
}
