'use strict';
/* Akira (gato frajola) e Cutico (cutia) em 3D, com superfície lisa.
 * Tudo é modelado em código e desenhado com WebGL puro, sem biblioteca.
 * As formas são modeladas em modelos/modelar.js, que grava as malhas prontas em bichos.bin.
 * Cada bicho tem a sua cena: `Gato` (Akira, no Início) e `Toca` (Cutico, na janela Marcar).
 * Uso: Gato.montar(elemento) e Toca.montar(elemento). */
const [Gato, Toca] = (() => {
  const { max, min, hypot } = Math;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const SOL = (() => { const v = [0.42, 0.78, 0.56], n = hypot(...v); return v.map((x) => x / n); })();

  /* ---------- Modelos prontos ---------- */
  /** Lê bichos.bin (feito por modelos/modelar.js) e devolve {nome: {v, ix}}. */
  async function ler() {
    const dados = window.BICHOS ? new Blob([Uint8Array.from(atob(window.BICHOS), (c) => c.charCodeAt(0))]) : await fetch('bichos.bin').then((r) => { if (!r.ok) throw new Error('bichos.bin: ' + r.status); return r.blob(); });
    const b = new Uint8Array(await new Response(dados.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const fim = 4 + new DataView(b.buffer).getUint32(0, true), malhas = {}; let o = fim;
    const colunas = (n, passo, poe) => { for (let k = 0; k < passo; k++) { let a = 0; for (let i = 0; i < n; i++) { const z = b[o + i] | b[o + n + i] << 8; a = a + (z & 1 ? -(z >> 1) - 1 : z >> 1) & 65535; poe(i, k, a); } o += n * 2; } };
    for (const [nome, n, t] of JSON.parse(new TextDecoder().decode(b.subarray(4, fim)))) {
      const v = new ArrayBuffer(n * 16), s = new Int16Array(v), u = new Uint8Array(v), ix = new Uint16Array(t * 3);
      colunas(n, 13, (i, k, a) => { if (k < 3) s[i * 8 + k] = a; else u[i * 16 + 3 + k] = a; });
      colunas(t, 3, (i, k, a) => { ix[i * 3 + k] = a; });
      malhas[nome] = { v, ix };
    }
    return malhas;
  }

  /** O arquivo é lido uma vez só, na primeira cena que aparece. */
  let lido; const malhas = () => (lido ??= ler());

  /* ---------- Matrizes ---------- */
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k]; return r; };
  const mov = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const esc3 = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const vezes = (...l) => l.reduce(mul);
  const persp = (f, asp, n, l) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (l + n) / (n - l), -1, 0, 0, (2 * l * n) / (n - l), 0]); };

  /* ---------- Cena: `quem` é 'akira' ou 'cutico'; `alto`, a altura vista; `chaoPx`, a faixa abaixo dos pés; `frente`, a distância do nome ---------- */
  function cena({ quem, alto, chaoPx, frente }) {
  let tela, nomes, aoTocar = () => {}, gl, P, uM, uTom, uChao, quadro = 0, falhou = false, visivel = false, ultimo = 0;
  /** Cada bicho gira, pula e pisca por conta própria. */
  const novo = (nome, x, giro) => ({ nome, x, giro, olhaX: 0, olhaY: 0, ox: 0, oy: 0, pulo: -9, fecha: -9, pisca: 2 + Math.random() * 3, pecas: null, pe: 0, acorda: -9, visto: 0, come: -9, vira: 0, fome: false, feliz: false, comida: '' });
  const akira = novo('Akira', 0, 0.55), cutico = novo('Cutico', -15, 0.2), TURMA = [quem === 'akira' ? akira : cutico];
  const PORTE = 0.9, FILHOTE = 0.8, COMENDO = 3.2; // tamanhos do Akira e do Cutico, e segundos de refeição
  const BRAVEZA = 12, TOQUES = 5; // segundos de cara virada, e quantos toques seguidos (em 3 s) aborrecem
  let bravoAte = -9, toques = [];
  const bravos = () => performance.now() / 1000 < bravoAte;
  const ACORDADO = 6, LEVANTA = 0.9; // segundos de pé e duração do movimento
  /* Frutas empilhadas ao lado do Cutico, sem cobrir a pata dele. */
  const PILHA = [[-3, 0, 5], [1.4, 0, 5], [-0.8, 0, 9], [-0.8, 3.6, 6], [-0.8, 0, 1], [2.5, 0, 9]];
  let tom = [1, 1, 1], chao = [0.4, 0.33, 0.2], nFrutas = null, frutaM; const frutas = [];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const VS = `#version 300 es
    layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec4 e;
    uniform mat4 vp, m; out vec3 N, cor, P, O; out vec4 E;
    void main(){ vec3 q = p / 400.; vec4 w = m * vec4(q, 1.); N = mat3(m) * n; P = w.xyz; O = q; cor = c; E = vec4(e.xy, e.z > .99 ? -1. : e.z * 1.275, e.w); gl_Position = vp * w; }`;
  /* E: cantos escurecidos, sol, lustro e textura de pelo. */
  const FS = `#version 300 es
    precision highp float; in vec3 N, cor, P, O; in vec4 E; uniform vec3 tom, olho, chao; out vec4 o;
    float ac(vec3 q){ return fract(sin(dot(q, vec3(12.9898,78.233,37.719))) * 43758.5453); }
    float ruido(vec3 q){ vec3 i = floor(q), f = fract(q); f = f*f*(3.-2.*f);
      return mix(mix(mix(ac(i),ac(i+vec3(1,0,0)),f.x),mix(ac(i+vec3(0,1,0)),ac(i+vec3(1,1,0)),f.x),f.y),mix(mix(ac(i+vec3(0,0,1)),ac(i+vec3(1,0,1)),f.x),mix(ac(i+vec3(0,1,1)),ac(i+vec3(1,1,1)),f.x),f.y),f.z); }
    void main(){
      if (E.z < 0.) { o = vec4(chao * tom * E.x, E.x); return; }
      vec3 n = normalize(N), v = normalize(olho - P), s = vec3(${SOL.map((x) => x.toFixed(4)).join(',')});
      float sol = smoothstep(-.12, 1., dot(n, s)) * E.y;
      vec3 luz = mix(vec3(.56,.51,.49), vec3(.66,.78,.88), n.y * .5 + .5) * E.x + vec3(.62,.56,.45) * sol;
      vec3 c = cor;
      if (E.w > 0.) c *= 1. + (ruido(vec3(O.x * 3.2, O.y * 1.3 + O.z * .5, O.z * 1.5)) - .5) * .22 * E.w;
      float borda = pow(1. - max(dot(n, v), 0.), 3.);
      c = c * luz + vec3(.30,.36,.44) * borda * .42 * E.x * (E.w > 0. ? 1. : .5);
      float b = max(dot(n, normalize(s + v)), 0.);
      c += vec3(1.,.97,.9) * E.z * (pow(b, 60.) * .7 + pow(b, 12.) * .13) * (.35 + .65 * E.y);
      o = vec4(min(c * tom, 1.), 1.);
    }`;

  function iniciar() {
    tela = document.createElement('canvas');
    tela.className = 'gato-tela';
    tela.tabIndex = 0;
    tela.setAttribute('role', 'img');
    tela.setAttribute('aria-label', `${quem === 'akira' ? 'Akira, um gato frajola, dormindo' : 'Cutico, um filhote de cutia sem a perna traseira direita'}. Use as setas para girar. O botão com o nome serve para dar comida.`);
    gl = tela.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return false;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(P, x); };
    P = gl.createProgram(); sh(gl.VERTEX_SHADER, VS); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return false;
    gl.useProgram(P);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const manda = ({ v, ix }) => {
      const a = gl.createVertexArray(); gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
[[3, gl.SHORT, false, 0], [3, gl.BYTE, true, 6], [3, gl.UNSIGNED_BYTE, true, 9], [4, gl.UNSIGNED_BYTE, true, 12]].forEach(([n, t, norma, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norma, 16, o); });
      return { a, n: ix.length };
    };
    uM = gl.getUniformLocation(P, 'm'); uTom = gl.getUniformLocation(P, 'tom'); uChao = gl.getUniformLocation(P, 'chao');
    /* As malhas chegam depois; até lá, só os nomes e os toques ficam prontos. */
    malhas().then((todas) => {
      const pecas = { akira: { rabo: [], pote: {} }, cutico: { mao: {} } };
      for (const [nome, m] of Object.entries(todas)) { const [a, b, c] = nome.split('.'); if (a !== quem && (b || quem !== 'cutico')) continue; const p = manda(m); if (!b) frutaM = p; else if (c) pecas[a][b][c] = p; else pecas[a][b] = p; }
      TURMA[0].pecas = pecas[quem]; pede();
    }).catch((e) => { console.error(e); falhou = true; const p = tela.parentElement; if (p) p.hidden = true; });
    nomes = TURMA.map((b) => { const s = document.createElement('button'); s.type = 'button'; s.className = 'nome-bicho'; s.onclick = () => toca(b); return s; });
    rotulos();
    eventos();
    return true;
  }

  function desenha(ms) {
    quadro = 0;
    if (!TURMA[0].pecas || !tela.isConnected || !visivel || document.hidden) return;
    if (!calmo.matches && ms - ultimo < 30) return pede();
    const t = calmo.matches ? 0 : ms / 1000;
    ultimo = ms;
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(tela.clientWidth * d), h = Math.round(tela.clientHeight * d);
    if (!w || !h) return;
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const asp = w / h, f = 0.4, dist = alto / (2 * Math.tan(f / 2));
    const vp = vezes(persp(f, asp, 20, 900), mov(0, 0, -dist), rx(0.15), mov(0, -(alto / 2 - chaoPx * alto / tela.clientHeight), 0));
    gl.uniformMatrix4fv(gl.getUniformLocation(P, 'vp'), false, vp); gl.uniform3fv(uTom, tom); gl.uniform3fv(uChao, chao); gl.uniform3f(gl.getUniformLocation(P, 'olho'), 0, 45, dist);
    TURMA.forEach((b, i) => { (b === akira ? desenhaAkira : desenhaCutico)(b, t, ms / 1000); poeNome(nomes[i], vp, b); });
    /* As frutinhas caem e quicam até parar na areia. */
        frutas.forEach((q, i) => {
      const s = calmo.matches ? 9 : t - q.em, y = s < 0 ? 60 : s < 0.5 ? 60 * (1 - (s / 0.5) ** 2) : s < 0.85 ? 6 * Math.sin(((s - 0.5) / 0.35) * Math.PI) : 0;
      if (s > 0) poe(frutaM, vezes(mov(PILHA[i][0], y + PILHA[i][1], PILHA[i][2]), ry(i * 1.3), esc3(0.68, 0.68, 0.68)));
    });
    if (!calmo.matches) pede();
  }
  const poe = (pc, m) => { gl.uniformMatrix4fv(uM, false, m); gl.bindVertexArray(pc.a); gl.drawElements(gl.TRIANGLES, pc.n, gl.UNSIGNED_SHORT, 0); };
  const mix = (a, b, k) => a + (b - a) * k;
  const salto = (b, t) => { const s = t - b.pulo; return s > 0 && s < 0.55 ? Math.sin((s / 0.55) * Math.PI) * 6 : 0; };
  function fechado(b, t) {
    if (t > b.pisca + 0.16) b.pisca = t + 2 + Math.random() * 4;
    return t < b.fecha || (t > b.pisca && !calmo.matches);
  }
  /** Aborrecido, vira de costas; depois volta. */
  function virado(b) { const q = bravos() && performance.now() / 1000 > b.come ? 1 : 0; b.vira = calmo.matches ? q : b.vira + (q - b.vira) * 0.09; return ry(b.giro + b.vira * (b === akira ? -2.5 : 2.6)); }
  function segue(b) { if (bravos()) b.ox = b.oy = 0; b.olhaX += (b.ox - b.olhaX) * 0.12; b.olhaY += (b.oy - b.olhaY) * 0.12; }
  function desenhaCutico(b, t) {
    segue(b);
    const base = vezes(mov(b.x, 0, 0), virado(b), esc3(FILHOTE, FILHOTE, FILHOTE)), carinho = t < b.fecha, comendo = performance.now() / 1000 < b.come;
    /* Feliz, dá uns pulinhos sozinho. */
    if (b.feliz && !bravos() && !calmo.matches && t > b.pulo + 9) b.pulo = t;
    const tudo = vezes(base, mov(0, salto(b, t), 0), esc3(1, 1 + Math.sin(t * (b.fome ? 1.5 : 2.7)) * 0.008, 1));
    poe(b.pecas.sombra, base);
    poe(b.pecas.corpo, tudo);
    /* Com fome, fica de mãos vazias e cabeça baixa. Alimentado, segura a comida e mastiga em pequenas rajadas. */
    if (b.comida && (!b.fome || comendo)) poe(b.pecas.mao[b.comida], tudo);
    const mastiga = b.fome && !comendo ? 0.24 : comendo ? 0.1 + Math.sin(t * 19) * 0.05 : !carinho && Math.sin(t * 0.9) > -0.2 ? Math.sin(t * 17) * 0.022 : 0, incl = carinho ? Math.sin(t * 7) * 0.07 : Math.sin(t * 0.7 + b.x) * 0.025;
    const cara = vezes(tudo, mov(0, 29, 3), ry(b.olhaX * 0.5), rx(b.olhaY * 0.2 + mastiga), rz(incl), esc3(1.2, 1.2, 1.08), mov(0, -29, -3));
    poe(b.pecas.cabeca, cara); poe(fechado(b, t) ? b.pecas.fechado : b.pecas.aberto, cara);
  }
  /** O Akira dorme deitado; `pe` vai de 0 (deitado) a 1 (de pé). `real` é o relógio, mesmo com "menos movimento". */
  function desenhaAkira(b, t, real) {
    segue(b);
    /* Para comer, ele deita diante da tigela de olhos abertos; depois levanta. */
    const comendo = real < b.come, quer = !comendo && real < b.acorda ? 1 : 0, passo = Math.min(0.1, Math.max(0, real - b.visto)) / LEVANTA;
    b.visto = real;
    b.pe = calmo.matches ? quer : quer ? Math.min(1, b.pe + passo) : Math.max(0, b.pe - passo);
    const k = b.pe * b.pe * (3 - 2 * b.pe), sono = 1 - k;
    const base = vezes(mov(b.x, 0, 0), virado(b), esc3(PORTE, PORTE, PORTE)), tudo = vezes(base, mov(0, salto(b, t), 0)), ar = Math.sin(t * mix(1.3, 1.9, k));
    /* Dorme de bruços, com o queixo no chão e os braços à frente; de pé, vira mais para a frente da tela. */
    const vira = ry(-0.42 * k), eu = vezes(tudo, vira);
    poe(b.pecas.sombra, vezes(base, vira, mov(0, 0, 2 * sono), esc3(1 + 0.35 * sono, 1, 1 + 0.9 * sono)));
    const pote = vezes(mov(b.x, 0, 0), ry(b.giro), mov(0, 0, 38), ry(-0.5));
    poe(b.pecas.tigela, pote);
    if (b.comida && (!b.fome || comendo)) poe(b.pecas.pote[b.comida], pote);
    poe(b.pecas.corpo, vezes(eu, mov(0, 6.3 * sono, -17 * sono), rx(Math.PI / 2 * sono), esc3(1, 1, 1 + ar * mix(0.03, 0.01, k))));
    for (const s of [-1, 1]) poe(b.pecas.braco, vezes(eu, mov(s * mix(8.5, 5.4, k), mix(2.7, 19.5, k), mix(15, 0, k)), rz(s * 0.2 * k), ry(-s * 0.15 * sono), rx(-Math.PI / 2 * sono)));
    const carinho = t < b.fecha, incl = carinho ? Math.sin(t * 7) * 0.06 : Math.sin(t * 0.7 + b.x) * 0.02 * k;
    const nod = comendo && b.pe < 0.4 ? 0.14 + Math.sin(t * 8) * 0.07 : b.fome ? 0.16 * k : 0;
    const cara = vezes(eu, mov(0, mix(0.4, 23.5, k) + ar * 0.3 * sono, mix(12, 0.5, k)), mov(0, 3, 0), ry(b.olhaX * 0.4 * k), rx(b.olhaY * 0.16 * k + nod), rz(incl - (comendo ? 0 : 0.07) * sono), mov(0, -3, 0));
    poe(b.pecas.cabeca, cara); poe((b.pe < 0.55 && !comendo) || fechado(b, t) ? b.pecas.fechado : b.pecas.aberto, cara);
    /* Rabo: enrolado no chão quando dorme; de pé, sai para o lado e sobe em gancho. */
    const gancho = [0, 0.02, 0.08, 0.24, 0.34, 0.36, 0.32, 0.22, 0.08, -0.06, -0.12, -0.14], jeito = bravos() ? [6, 0.15] : b.feliz ? [3, 0.09] : [1.5, 0.06];
    let r = vezes(eu, mov(mix(0, 3, k), mix(2.6, 6.5, k), mix(-13, -4, k)), ry(0.35 * k), rz(mix(1.45, b.fome ? -2 : -1.75, k)));
    b.pecas.rabo.forEach((pc, i) => {
      if (i) r = vezes(r, mov(0, 2.4, 0), rz((gancho[i] * (b.fome ? 0.4 : 1) + Math.sin(t * jeito[0] - i * 0.35) * jeito[1] * 0.6) * k), rx((0.24 + (i > 6 ? Math.sin(t * 0.8) * 0.04 : 0)) * sono));
      poe(pc, r);
    });
  }
  /** Escreve o nome na areia, logo à frente das patas. */
  function poeNome(el, m, b) {
    const x = b.x, z = frente, k = (i) => m[i] * x + m[i + 8] * z + m[i + 12], wq = k(3);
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
  /** Cinco toques seguidos aborrecem o bicho por alguns segundos. Os toques de quando já estão bravos não prolongam. */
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
    /** Meta alcançada: acorda o Akira, que já levanta pulando. */
    acordar() { if (!tela || falhou) return; feliz([akira]); if (!calmo.matches) akira.pulo = performance.now() / 1000 + LEVANTA; },
    bravos,
    /** Cor do chão, em #RRGGBB: a sombra dos bichos é um tom mais escuro dela. */
    tapete(h) { chao = rgb(h).map((v) => v / 255 * 0.45); if (tela && !falhou) pede(); },
    /** Chama `f('akira' | 'cutico', acabouDeAborrecer)` quando um deles é tocado. */
    tocar(f) { aoTocar = f; },
    /** Fome e humor de cada um: {akira: {fome, feliz, comida}, cutico: {…}}. */
    estado(e) { Object.assign(TURMA[0], e[quem]); if (nomes) rotulos(); if (tela && !falhou) pede(); },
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
    onde: () => nomes?.[0].style.left || '50%',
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
  }
  return [cena({ quem: 'akira', alto: 80, chaoPx: 100, frente: 34 }), cena({ quem: 'cutico', alto: 64, chaoPx: 52, frente: 24 })];
})();
