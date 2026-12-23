/* Temas do site: cenário liso atrás dos bichos. */
const Temas = (() => {
  /* `cor`: o palco, na miniatura de Ajustes. As cores da interface ficam em estilo.css, em [data-tema=…].
   * O cenário usa só tons do próprio palco (--c1 a --c4), para ficar discreto. */
  const LISTA = {
    samba: { nome: 'Samba', cor: '#1746A2' },
    praia: { nome: 'Praia', cor: '#17564C' },
    cidade: { nome: 'Cidade', cor: '#3A4580' },
    campo: { nome: 'Campo', cor: '#456120' },
    casa: { nome: 'Casa', cor: '#6E3A5C' },
    neve: { nome: 'Neve', cor: '#22557F' },
    espaco: { nome: 'Espaço', cor: '#221A45' }
  };
  const vale = (id) => (Object.hasOwn(LISTA, id) ? id : 'samba');

  /* ---------- Desenhos ----------
   * Área de 1400 × 460, presa embaixo e centralizada: no celular aparece só o miolo (de 525 a 875). O chão começa perto de 340. */
  const p = (c, d, mais = '') => `<path class="${c}" d="${d}" ${mais}/>`;
  const bola = (c, x, y, r, mais = '') => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}" ${mais}/>`;
  const bloco = (c, x, y, w, h, r = 0) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  const DESENHO = {
    /* Varal de luzes de roda de samba: dois fios com lâmpadas. */
    samba() {
      const fio = (x0, x1, y, queda, n) => { let s = p('fio', `M${x0} ${y}Q${(x0 + x1) / 2} ${y + queda * 2} ${x1} ${y}`); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, Y = y + queda * 4 * t * (1 - t); s += p('soq', `M${x - 2.5} ${Y}h5v6h-5z`) + `<ellipse class="luz" cx="${x}" cy="${Y + 13}" rx="6.500" ry="8"/>`; } return s; };
      return fio(-300, 350, 30, 52, 9) + fio(350, 700, 30, 40, 6) + fio(700, 1050, 30, 40, 6) + fio(1050, 1700, 30, 52, 9);
    },
    praia: () => bloco('c1', 0, 286, 1400, 120)
      + p('c2', 'M0 300q35-9 70 0t70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0 70 0v14H0z', 'opacity=".6"')
      + `<g transform="translate(158 0)">${p('c3', 'M520 280V228l34 48z') + p('c4', 'M514 280V238l-24 38z') + p('c3', 'M484 282h76l-10 13h-54z')}</g>`
      + p('c3', 'M0 334C230 314 420 342 700 330S1180 318 1400 334V360H0z', 'opacity=".85"'),
    cidade() {
      const longe = [[20, 90, 120], [120, 70, 170], [214, 100, 110], [330, 74, 190], [420, 96, 140], [534, 72, 176], [622, 104, 120], [742, 76, 196], [834, 92, 136], [944, 74, 178], [1034, 100, 116], [1150, 78, 186], [1244, 96, 132]];
      const perto = [[60, 96, 84], [176, 84, 122], [290, 92, 70], [400, 84, 104], [500, 100, 76], [616, 88, 112], [724, 96, 68], [838, 86, 106], [942, 98, 80], [1058, 86, 118], [1162, 94, 74], [1274, 90, 100]];
      return longe.map(([x, w, h]) => bloco('c1', x, 344 - h * 0.78, w, h * 0.78 + 10, 8)).join('')
        + perto.map(([x, w, h], n) => {
          let s = bloco('c2', x, 344 - h, w, h + 10, 8);
          for (let y = 344 - h + 14, l = 0; y < 324; y += 20, l++) for (let i = 0; i < 3; i++) if ((i * 5 + l * 3 + n) % 4) s += bloco('jn', x + w / 2 - 31 + i * 25, y, 12, 10, 2.5);
          return s;
        }).join('')
        + [160, 270, 392, 598, 712, 930, 1150].map((x) => bloco('c2', x - 2, 322, 4, 20) + bola('c3', x, 312, 17)).join('');
    },
    campo: () => p('c1', 'M0 262C160 196 330 206 480 252S800 286 940 236 1240 190 1400 246V400H0z')
      + p('c3', 'M448 312v-42l30-22 30 22v42z') + p('c4', 'M468 312v-22h20v22z') + bola('c4', 478, 270, 5)
      + p('c2', 'M0 306C180 268 330 312 520 304S860 262 1060 296 1290 316 1400 290V400H0z')
      + [[206, 292, 1], [240, 296, 0.75], [600, 302, 0.9], [742, 288, 0.7], [1050, 296, 1], [1090, 302, 0.72]].map(([x, y, e]) => `<g transform="translate(${x} ${y}) scale(${e})">${bloco('c2', -3, -14, 6, 30, 3)}${p('c2', 'M0-66c17 0 25 15 25 30S15-8 0-8s-25-13-25-28 8-30 25-30z')}</g>`).join(''),
    /* A parede tem um vão: por ele aparecem o céu, o sol e a lua. */
    casa: () => bloco('c1', 648, 44, 342, 202, 14)
      + '<rect class="moldura" x="648" y="44" width="342" height="202" rx="14"/>' + bloco('c2', 815, 44, 8, 202) + bloco('c2', 630, 246, 378, 12, 6)
      + p('c3', 'M612 26h76c0 96-14 170-44 248h-32z') + p('c4', 'M636 26h14c0 96-8 170-20 248h-10c10-80 16-150 16-248z', 'opacity=".55"')
      + p('c3', 'M1026 26h-76c0 96 14 170 44 248h32z') + p('c4', 'M1002 26h-14c0 96 8 170 20 248h10c-10-80-16-150-16-248z', 'opacity=".55"')
      + bloco('c2', 596, 18, 446, 9, 4.5) + bloco('c2', 0, 326, 1400, 16),
    neve: () => '<g transform="translate(0 105) scale(1 .7)">' + p('c1', 'M-20 350L170 176q14-13 28 0L330 300 470 150q15-15 30 0L640 296 740 210q13-11 26 0L880 306 1040 160q14-13 28 0L1200 288l90-74q12-10 24 0l120 100v40z')
      + p('c3', 'M170 176q14-13 28 0l52 48-22 8-20-12-22 18-24-16-26 10zM470 150q15-15 30 0l56 58-24 8-22-14-24 20-24-18-30 12zM1040 160q14-13 28 0l54 52-24 8-22-14-24 20-22-16-32 10z') + '</g>'
      + p('c2', 'M0 330C180 282 340 316 540 310S900 280 1100 304 1300 314 1400 296V400H0z')
      + [[120, 334, 1], [158, 338, 0.72], [404, 334, 0.9], [566, 336, 0.8], [600, 338, 1.05], [762, 334, 0.76], [1096, 334, 1.05], [1140, 338, 0.76]].map(([x, y, e]) => `<g transform="translate(${x} ${y}) scale(${e})">${p('c4', 'M-3-6h6V8h-6z')}${p('c4', 'M-3-70q3-6 6 0l13 24q2 5-3 5h-2l12 20q2 5-3 5h-40q-5 0-3-5l12-20h-2q-5 0-3-5z')}</g>`).join(''),
    espaco: () => `<g transform="translate(985 80) rotate(-14)">${bola('c3', 0, 0, 36)}${p('c4', 'M-36 6a36 36 0 0 0 72 0q-36 14-72 0z', 'opacity=".35"')}<path class="anel" d="M-34-8C-60-4-72 4-66 9c10 9 122 9 132 0 6-5-6-13-32-17"/></g>`
      + p('c1', 'M0 320C120 268 260 300 380 304S600 262 740 292 960 316 1080 286 1300 280 1400 306V400H0z')
      + [[214, 372, 34], [420, 432, 46], [664, 366, 26], [1010, 434, 40], [1220, 374, 28]].map(([x, y, r]) => `<ellipse class="c2" cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.26}" opacity=".7"/>`).join('')
  };

  let atual = '';
  const raiz = document.documentElement;
  return {
    LISTA, vale,
    get atual() { return atual; },
    noite: () => atual === 'espaco',
    /** Troca as cores da interface. */
    aplicar(id) { id = vale(id); if (atual !== id) { atual = id; raiz.dataset.tema = id; } },
    /** O que fica atrás dos bichos. */
    cenario: () => `<svg class="cenario" width="1400" height="460" viewBox="0 0 1400 460">${DESENHO[atual]()}</svg>`,
    /** Miniatura para a escolha em Ajustes. */
    miniatura: (id) => `<svg class="mini" viewBox="${{ samba: '390 0 620 190', espaco: '790 12 420 245', casa: '590 20 460 268' }[id] || '420 150 420 190'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="--palco:${LISTA[id].cor}">${DESENHO[id]()}</svg>`
  };
})();
