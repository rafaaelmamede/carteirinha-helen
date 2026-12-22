/* Temas do site. Cada um traz o seu cenário em pixels: fundo, chão, borda, enfeites e a cor do tapete dos bichos.
 * As cores da interface (botões, topo, textos) ficam em estilo.css, em [data-tema=…]. */
const Temas = (() => {
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  /** A luz da hora sobre uma cor do cenário. */
  const LUZ = { amanhecer: [1, 0.98, 0.97], dia: [1, 1, 1], poente: [0.98, 0.9, 0.82], noite: [0.42, 0.46, 0.7] };
  const tinge = (cor, fase) => hex(rgb(cor).map((v, i) => v * LUZ[fase][i]));

  /* ---------- Bordas em degraus ----------
   * Cada algarismo é a altura vazia, em pixels, de uma coluna. A primeira linha do desenho pode ter outra cor. */
  function borda(perfil, t, alt, cor, topo) {
    const n = perfil.length, d = [...perfil].map((c, x) => `M${x * t} ${c * t}h${t}V${alt}h-${t}z`).join(''), l = topo ? [...perfil].map((c, x) => `M${x * t} ${c * t}h${t}v${t}h-${t}z`).join('') : '';
    const s = `<svg xmlns='http://www.w3.org/2000/svg' width='${n * t}' height='${alt}' shape-rendering='crispEdges'><path fill='${cor}' d='${d}'/>${l ? `<path fill='${topo}' d='${l}'/>` : ''}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(s)}") 0 0/${n * t}px ${alt}px repeat-x`;
  }
  const ONDA = '344444333333333211000123', DUNA = '333333333333333222222222223333322222221111100000000011112222', ESPUMA = '333333332222233322211100001122';
  const MATO = '332313332333123332331333', RETO = '3333', GELO = '332211001122', CRATERA = '222222333333222222222244442222', NEVE = '333322221111111222223333322222';

  const LISTA = {
    praia: { nome: 'Praia', chao: ['#F3D79C', '#FAEBC8'], baixo: ['#0B5468', '#FFFFFF'], p: [DUNA, ONDA, ESPUMA], sombra: '#CDA968', enfeites: [['caranguejo', 4], ['guarda', 5]] },
    cidade: { nome: 'Cidade', chao: ['#CDD1DC', '#E6E9F0'], baixo: ['#2E3350', '#F4C245'], p: [RETO, '4444', RETO], sombra: '#8A8997', enfeites: [['taxi', 4], ['poste', 5]], fundo: { c1: '#BCC9E2', c2: '#9DACCD', jn: '#DCE6F5' } },
    campo: { nome: 'Campo', chao: ['#A9CF72', '#C4E191'], baixo: ['#4A3524', '#6B9A3C'], p: [DUNA, MATO, ESPUMA], sombra: '#6E8B42', enfeites: [['ovelha', 5], ['girassol', 5]], fundo: { c1: '#B9DDB4', c2: '#94C784', c3: '#D9695F', c4: '#FFFFFF' } },
    casa: { nome: 'Casa', chao: ['#DDAE78', '#C08D57'], baixo: ['#5A3528', '#8A5A43'], p: [RETO, '4444', RETO], sombra: '#A66173', enfeites: [['novelo', 4], ['vaso', 5]], fundo: { c1: '#F1D9E4', c2: '#B9785A', c3: '#D9839B', c4: '#E4C3D3' } },
    neve: { nome: 'Neve', chao: ['#EAF2F8', '#FFFFFF'], baixo: ['#1F4E73', '#BFE3F5'], p: [NEVE, GELO, ESPUMA], sombra: '#9FA4B0', enfeites: [['boneco', 5], ['pinheiro', 5]], fundo: { c1: '#A9C3DB', c2: '#7FA58F', c3: '#FFFFFF' } },
    espaco: { nome: 'Espaço', sempreNoite: true, luz: [0.92, 0.92, 1.04], chao: ['#6F6B88', '#8D89A8'], baixo: ['#1B1638', '#5F5596'], p: [CRATERA, CRATERA, ESPUMA], sombra: '#4D4654', enfeites: [['disco', 4], ['foguete', 5]], fundo: { c1: '#3A3560', c2: '#544E7C', c3: '#E79A6B', c4: '#F6D7A8' } }
  };
  const vale = (id) => (Object.hasOwn(LISTA, id) ? id : 'praia');

  /* ---------- Fundos ---------- */
  const r = (x, y, w, h, c) => `<path class="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`;
  /** Faixa que se repete na horizontal; `u` é o tamanho do pixel. */
  const faixa = (larg, alt, dentro, u = 5) => `<svg width="100%" height="${alt * u}" shape-rendering="crispEdges"><defs><pattern id="cenario" width="${larg * u}" height="${alt * u}" patternUnits="userSpaceOnUse"><g transform="scale(${u})">${dentro}</g></pattern></defs><rect width="100%" height="100%" fill="url(#cenario)"/></svg>`;
  /** Morros: uma coluna por pixel, com a altura dada por f(x). */
  const morro = (larg, alt, f, c) => Array.from({ length: larg }, (_, x) => { const h = Math.max(1, Math.round(f(x))); return r(x, alt - h, 1, h, c); }).join('');
  const onda = (x, larg, n, fase = 0) => Math.sin((x / larg) * Math.PI * 2 * n + fase);
  const pinho = (x, y, c) => [1, 3, 3, 5, 5, 7].map((w, i) => r(x - (w - 1) / 2, y - 7 + i, w, 1, c)).join('') + r(x, y - 1, 1, 1, c);
  const DESENHO = {
    cidade() {
      const A = 26, longe = [[0, 14, 15], [16, 9, 21], [30, 12, 13], [46, 10, 24], [58, 14, 17], [76, 9, 22], [90, 13, 14], [104, 12, 20], [120, 10, 25], [134, 14, 16], [150, 9, 20]], perto = [[6, 12, 11], [24, 13, 15], [40, 10, 9], [54, 12, 13], [70, 13, 10], [86, 11, 16], [99, 13, 8], [114, 12, 13], [128, 11, 10], [142, 13, 14]];
      return faixa(160, A, longe.map(([x, w, h]) => r(x, A - h, w, h, 'c1')).join('') + r(50, 0, 1, 3, 'c1') + perto.map(([x, w, h], n) => {
        let s = r(x, A - h, w, h, 'c2');
        for (let y = A - h + 2; y < A - 1; y += 3) for (let i = x + 2; i < x + w - 2; i += 3) if ((i * 7 + y * 5 + n) % 4) s += r(i, y, 1, 2, 'jn');
        return s;
      }).join(''));
    },
    campo() {
      const A = 24, L = 200, f = (x) => 7 + onda(x, L, 3) * 3 + onda(x, L, 5, 1) * 1.5;
      const arvore = (x) => { const y = A - Math.round(f(x)); return r(x, y - 3, 1, 4, 'c2') + r(x - 2, y - 7, 5, 4, 'c2') + r(x - 1, y - 8, 3, 1, 'c2'); };
      const x = 92, y = A - Math.round(f(97)) + 1, celeiro = r(x, y - 7, 11, 8, 'c3') + r(x + 1, y - 9, 9, 2, 'c3') + r(x + 3, y - 10, 5, 1, 'c3') + r(x + 4, y - 4, 3, 5, 'c4') + r(x + 4, y - 8, 3, 2, 'c4');
      return faixa(L, A, morro(L, A, (x) => 13 + onda(x, L, 2, 2) * 5 + onda(x, L, 3) * 2, 'c1') + celeiro + morro(L, A, f, 'c2') + [14, 22, 60, 128, 170, 180].map(arvore).join(''));
    },
    neve() {
      const A = 28, L = 180, picos = [[20, 20], [52, 26], [84, 17], [116, 24], [150, 21], [180, 16], [0, 16]];
      const h = (x) => Math.max(...picos.map(([p, a]) => a - Math.floor(Math.abs(x - p) * 0.8)), 4);
      const gelo = Array.from({ length: L }, (_, x) => { const v = h(x), g = v - 14 + (x % 3); return g > 0 ? r(x, A - v, 1, Math.min(g, 9), 'c3') : ''; }).join('');
      return faixa(L, A, morro(L, A, h, 'c1') + gelo + [6, 13, 38, 44, 70, 98, 104, 111, 134, 164, 170].map((x, i) => pinho(x, A - (i % 2), 'c2')).join(''));
    },
    espaco() {
      const A = 14, L = 160;
      return `<div class="planeta">${Temas.planeta}</div>` + faixa(L, A, morro(L, A, (x) => 7 + onda(x, L, 3) * 3 + onda(x, L, 7, 2) * 1.5, 'c1') + morro(L, A, (x) => 3 + onda(x, L, 4, 1) * 1.6, 'c2'));
    },
    casa: () => '<div class="janela"><i></i><i></i></div>'
  };
  const PLANETA = (() => {
    let s = '';
    for (let y = 0; y < 14; y++) for (let x = 0; x < 26; x++) {
      const a = x + 0.5 - 13, b = y + 0.5 - 7, anel = (a / 12.6) ** 2 + ((b + a * 0.12) / 2.6) ** 2, bola = a * a + b * b < 34;
      const frente = b + a * 0.12 > 0;
      if (anel < 1 && anel > 0.55 && (frente || !bola)) s += r(x, y, 1, 1, 'c4'); else if (bola) s += r(x, y, 1, 1, 'c3');
    }
    return `<svg viewBox="0 0 26 14" shape-rendering="crispEdges">${s}</svg>`;
  })();

  let atual = 'praia';
  const raiz = document.documentElement;
  return {
    LISTA, vale, planeta: PLANETA,
    get atual() { return atual; },
    noite: () => !!LISTA[atual].sempreNoite,
    luz: (fase, padrao) => LISTA[atual].luz || padrao,
    /** Troca as cores da interface, as bordas e os enfeites do rodapé. */
    aplicar(id, desenho) {
      id = vale(id);
      if (raiz.dataset.tema === id) return;
      atual = id; raiz.dataset.tema = id;
      const t = LISTA[id], v = (n, x) => raiz.style.setProperty(n, x), fundo = getComputedStyle(raiz).getPropertyValue('--mata-50').trim();
      v('--areia', t.chao[0]); v('--mar', t.baixo[0]);
      v('--borda-rodape', borda(t.p[0], 4, 24, t.chao[0], t.chao[1]));
      v('--borda-mar', borda(t.p[1], 5, 40, t.baixo[0], t.baixo[1]));
      v('--borda-espuma', borda(t.p[2], 4, 24, fundo));
      document.querySelector('meta[name=theme-color]').content = getComputedStyle(raiz).getPropertyValue('--mata-900').trim();
      document.querySelector('#bichos-praia').innerHTML = t.enfeites.map(([n, u]) => desenho(n, u)).join('');
    },
    /** O que fica entre o céu e o chão. */
    cenario: () => (DESENHO[atual] ? `<div class="cenario">${DESENHO[atual]()}</div>` : ''),
    /** Cores do chão e do fundo naquela hora do dia, postas na capa. */
    pintar(capa, fase) {
      const t = LISTA[atual], f = t.sempreNoite ? 'dia' : fase, v = (n, x) => capa.style.setProperty(n, x);
      v('--areia', tinge(t.chao[0], f)); v('--borda-chao', borda(t.p[0], 4, 24, tinge(t.chao[0], f), tinge(t.chao[1], f)));
      for (const k in t.fundo) v('--' + k, k === 'jn' && fase === 'noite' ? '#FBDD7E' : tinge(t.fundo[k], f));
    }
  };
})();
