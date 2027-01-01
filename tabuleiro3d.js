// Tabuleiro em 3D do Negócios no Maranhão. Só desenha: as regras e o estado continuam em maranhao.html.
// Medidas: cada casa tem 1 de largura por 2 de fundura, os cantos 2 x 2, o tabuleiro todo 13 x 13.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const TOPO = .3;           // altura da face de cima do tabuleiro
const PI = Math.PI;
const lerp = (a, b, t) => a + (b - a) * t;
const amort = (v, dt) => 1 - Math.exp(-v * dt);
const sorteio = n => { let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } };

// centro da casa no chão
export function lugar(i) {
  const k = i % 10, l = Math.floor(i / 10) % 4, d = k === 0 ? 5.5 : 5 - k;
  return l === 0 ? [d, 5.5] : l === 1 ? [-5.5, d] : l === 2 ? [-d, -5.5] : [5.5, -d];
}
// giro da casa: o lado de fora do tabuleiro é o +z dela
const giro = i => [0, -PI / 2, PI, PI / 2][Math.floor(i / 10) % 4];

// ---------- montagem de peças: várias formas viram uma malha só, com a cor em cada vértice ----------
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
const mat = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) =>
  new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
function junta(partes) {
  const pos = [], nor = [], cor = [], c = new T.Color();
  for (const [geo, color, m] of partes) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m);
    c.set(color); const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); cor.push(c.r, c.g, c.b) }
  }
  const r = new T.BufferGeometry();
  r.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); r.setAttribute('color', new T.Float32BufferAttribute(cor, 3));
  return r;
}
const caixa = (x, y, z) => new T.BoxGeometry(x, y, z), cil = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n), bola = (r, a = 12, b = 9) => new T.SphereGeometry(r, a, b), cone = (r, h, n = 12) => new T.ConeGeometry(r, h, n);

// casinha colonial: parede colorida, telhado de barro, azulejo no rodapé, janelas com venezianas e flores
const CORES_CASA = [['#ffd35c', '#1f8a4c', '#2f6fd0'], ['#7cc8f2', '#d7263d', '#fff4d9'], ['#ff9fb0', '#2455c4', '#fff4d9'], ['#a5e08a', '#b5471f', '#2f6fd0']];
function modeloCasa(parede, porta, rodape) {
  const o = [], a = (g, c, ...m) => o.push([g, c, mat(...m)]);
  a(caixa(.23, .012, .27), '#e9d3a0', 0, .006, .02); a(caixa(.19, .16, .19), parede, 0, .09, 0); a(caixa(.196, .03, .196), rodape, 0, .027, 0); a(caixa(.198, .01, .198), '#fff', 0, .165, 0);
  a(caixa(.184, .125, .125), parede, 0, .168, 0, PI / 4);
  for (const k of [-1, 1]) {
    a(caixa(.226, .014, .178), '#c4532b', 0, .222, k * .062, k * PI / 4);
    for (let n = 0; n < 7; n++) a(cil(.0105, .0105, .178, 5), n % 2 ? '#e0713f' : '#d2602f', (n - 3) * .0345, .229, k * .068, -k * PI / 4);
    for (const q of [-1, 1]) a(caixa(.011, .175, .011), '#fff', q * .11, .212, k * .062, -k * PI / 4);
    a(caixa(.011, .16, .011), '#fff', k * .095, .09, .095);
  }
  a(cil(.014, .014, .236, 7), '#a83f1e', 0, .29, 0, 0, 0, PI / 2);
  a(caixa(.056, .104, .01), '#fff', 0, .064, .096); a(caixa(.04, .092, .014), porta, 0, .058, .097); a(bola(.005, 6, 4), '#ffcf3f', .012, .058, .106); a(caixa(.07, .014, .04), '#d9c7a0', 0, .016, .115);
  for (const k of [-1, 1]) {
    const x = k * .062; a(caixa(.04, .05, .01), '#fff', x, .105, .096); a(caixa(.029, .039, .013), '#3f86c9', x, .105, .096); a(caixa(.004, .039, .016), '#fff', x, .105, .096); a(caixa(.029, .004, .016), '#fff', x, .105, .096);
    for (const q of [-1, 1]) a(caixa(.01, .05, .012), porta, x + q * .0235, .105, .098);
    a(caixa(.05, .012, .02), '#7a4a26', x, .073, .106); for (let n = 0; n < 3; n++) a(bola(.0085, 6, 4), ['#ff4d6d', '#ffcf3f', '#ff4d6d'][n], x + (n - 1) * .015, .084, .108);
    a(bola(.024, 8, 6), '#2f9e44', k * .088, .028, .128); a(bola(.016, 7, 5), '#4cc265', k * .07, .024, .137);
    a(caixa(.012, .05, .056), '#fff', k * .094, .105, 0); a(caixa(.016, .039, .044), '#3f86c9', k * .094, .105, 0);
  }
  a(caixa(.034, .09, .034), '#fff', .06, .275, -.045); a(caixa(.044, .012, .044), '#c4532b', .06, .322, -.045);
  return o;
}
// hotel de luxo: três andares com sacadas de vidro, entrada com toldo, tapete vermelho, palmeiras e bandeiras
function modeloHotel() {
  const o = [], a = (g, c, ...m) => o.push([g, c, mat(...m)]);
  a(caixa(.84, .014, .46), '#f1e3c2', 0, .007, .03); a(caixa(.66, .15, .28), '#fff', 0, .085, -.02); a(caixa(.58, .1, .01), '#4aa3df', 0, .075, .121); for (let k = 0; k < 7; k++) a(caixa(.01, .1, .014), '#fff', (k - 3) * .0945, .075, .122);
  a(caixa(.7, .022, .32), '#ffcf3f', 0, .17, -.015); a(caixa(.56, .5, .22), '#fff3dc', 0, .43, -.03);
  for (const k of [-1, 1]) { a(caixa(.07, .53, .25), '#e8505b', k * .275, .44, -.03); for (let n = 0; n < 3; n++) { a(caixa(.03, .07, .01), '#bfe8ff', k * .275, .265 + n * .15, .097); for (const z of [-.08, .02]) a(caixa(.01, .08, .05), '#4aa3df', k * .311, .265 + n * .15, z) } a(caixa(.09, .025, .27), '#fff', k * .275, .715, -.03) }
  for (let n = 0; n < 3; n++) {
    const y = .26 + n * .15; for (let k = 0; k < 4; k++) { const x = (k - 1.5) * .115; a(caixa(.082, .1, .008), '#fff', x, y, .081); a(caixa(.068, .088, .012), (n + k) % 3 ? '#4aa3df' : '#ffe08a', x, y, .081); a(caixa(.005, .088, .016), '#fff', x, y, .081) }
    a(caixa(.47, .012, .06), '#fff', 0, y - .055, .108); a(caixa(.47, .034, .005), '#a9dcf5', 0, y - .032, .136); a(caixa(.475, .006, .009), '#ffcf3f', 0, y - .013, .136);
  }
  a(caixa(.5, .03, .24), '#fff', 0, .693, -.03); a(caixa(.54, .02, .05), '#e8505b', 0, .712, .065); for (const k of [-.18, .18]) a(caixa(.014, .1, .014), '#5d6680', k, .75, .05); a(caixa(.52, .19, .02), '#ffcf3f', 0, .8, .06);
  a(caixa(.2, .09, .12), '#fff3dc', 0, .75, -.07); a(caixa(.24, .018, .15), '#e8505b', 0, .803, -.07);
  a(caixa(.1, .006, .17), '#d7263d', 0, .017, .185); for (const k of [-1, 1]) { a(cil(.009, .009, .12, 8), '#ffcf3f', k * .1, .07, .2); a(bola(.016, 8, 6), '#fff6cf', k * .1, .145, .2) }
  for (let k = 0; k < 6; k++) a(caixa(.04, .012, .11), k % 2 ? '#fff' : '#d7263d', (k - 2.5) * .04, .14, .165, .32);
  for (const k of [-1, 1]) {
    const x = k * .34; a(cil(.011, .016, .22, 6), '#9a6b3c', x, .12, .18); for (let n = 0; n < 6; n++) { const f = new T.ConeGeometry(.026, .14, 4); f.scale(1, 1, .3); o.push([f, n % 2 ? '#2f9e44' : '#4cc265', mat(x, .235, .18, 0, n * PI / 3, 0).multiply(mat(.06, 0, 0, 0, 0, -PI / 2 - .4))]) }
    a(bola(.03, 8, 6), '#2f9e44', k * .24, .03, .17); a(bola(.022, 8, 6), '#ff6b8a', k * .2, .027, .18);
    a(cil(.005, .005, .17, 6), '#fff', k * .275, .81, -.03); a(caixa(.075, .045, .005), k < 0 ? '#d7263d' : '#2455c4', k * .275 + .04, .87, -.03);
  }
  return o;
}

function coqueiro(x, z, y, s, g) {
  const o = [], base = mat(x, y, z, 0, g, 0, s), add = (geo, c, m) => o.push([geo, c, base.clone().multiply(m)]);
  for (let k = 0; k < 4; k++) add(cil(.045 - k * .006, .055 - k * .006, .3, 7), k % 2 ? '#9a6b3c' : '#85592f', mat(.03 * k * k, .15 + k * .27, 0, 0, 0, -.06 * k));
  for (let k = 0; k < 7; k++) { const a = k * PI * 2 / 7, f = new T.ConeGeometry(.09, .62, 4); f.scale(1, 1, .28); add(f, k % 2 ? '#2f9e44' : '#268a3a', mat(.27, 1.12, 0, 0, a, 0).multiply(mat(.26, .02, 0, 0, 0, -PI / 2 - .38))) }
  for (let k = 0; k < 3; k++) add(bola(.05, 7, 5), '#6b4423', mat(.27 + Math.cos(k * 2.1) * .07, 1.05, Math.sin(k * 2.1) * .07));
  return o;
}
function casarao(x, z, g, cor, s = 1) {
  const b = mat(x, TOPO, z, 0, g, 0, s), o = [], add = (geo, c, m) => o.push([geo, c, b.clone().multiply(m)]);
  add(caixa(.8, .62, .5), cor, mat(0, .31, 0)); add(caixa(.86, .05, .56), '#fff', mat(0, .64, 0)); add(caixa(.84, .03, .53), '#fff', mat(0, .33, 0));
  const t = new T.ConeGeometry(.62, .24, 4); t.rotateY(PI / 4); t.scale(1, 1, .68); add(t, '#c4532d', mat(0, .78, 0));
  for (const k of [-1, 0, 1]) { add(caixa(.13, .18, .02), '#fff', mat(k * .25, .48, .255)); add(caixa(.08, .14, .03), '#1c3f94', mat(k * .25, .48, .258)); add(caixa(.13, .24, .02), '#fff', mat(k * .25, .13, .255)); add(caixa(.08, .21, .03), k ? '#1c3f94' : '#6b3d1e', mat(k * .25, .12, .258)) }
  return o;
}
function barco(x, z, g, vela, y = 0, s = 1) {
  const b = mat(x, y, z, 0, g, 0, s), o = [], add = (geo, c, m) => o.push([geo, c, b.clone().multiply(m)]);
  const casco = new T.SphereGeometry(.34, 12, 6, 0, PI * 2, PI / 2, PI / 2); casco.scale(1, .5, .38); add(casco, '#8d3b2b', mat(0, .17, 0)); add(caixa(.56, .02, .2), '#e9c98f', mat(0, .165, 0));
  add(cil(.015, .018, .8, 6), '#6b4423', mat(0, .55, 0));
  const v = new T.BufferGeometry(); v.setAttribute('position', new T.Float32BufferAttribute([.02, .25, .01, .02, .95, .01, .46, .27, .05, .02, .25, .01, .46, .27, .05, .02, .95, .01, -.02, .28, .01, -.3, .28, .04, -.02, .85, .01, -.02, .28, .01, -.02, .85, .01, -.3, .28, .04], 3)); v.computeVertexNormals(); add(v, vela, mat());
  return o;
}
function boi(x, z, g, s) {
  const b = mat(x, TOPO, z, 0, g, 0, s), o = [], add = (geo, c, m) => o.push([geo, c, b.clone().multiply(m)]);
  add(bola(.26), '#17181f', mat(0, .38, 0, 0, 0, 0, [1.35, .9, .85])); add(caixa(.62, .2, .44), '#d7263d', mat(0, .2, 0)); add(caixa(.64, .05, .46), '#ffcf3f', mat(0, .12, 0)); add(caixa(.64, .04, .46), '#1c7ed6', mat(0, .28, 0));
  add(bola(.13), '#17181f', mat(.38, .5, 0, 0, 0, 0, [1.1, 1, .9])); add(bola(.07), '#f0c9a8', mat(.5, .46, 0));
  for (const k of [-1, 1]) { add(cone(.035, .2, 7), '#fff6df', mat(.36, .67, k * .12, k * .5)); add(bola(.022, 6, 5), '#fff', mat(.47, .54, k * .07)) }
  for (let k = 0; k < 9; k++) add(bola(.03, 6, 5), ['#ffcf3f', '#fff', '#2f9e44'][k % 3], mat(-.2 + (k % 3) * .2, .6 - Math.abs(Math.floor(k / 3) - 1) * .05, (Math.floor(k / 3) - 1) * .14));
  return o;
}
// enfeite das casas que não mudam de lugar
// K = tamanho dos enfeites: na terceira pessoa ficam menores e encostados no lado de dentro, e a casa sobra livre
function enfeites(K) {
  const o = [], em = (i, f) => { const [x, z] = lugar(i), ax = i ? -.9 : 0, b = mat(x, TOPO, z, 0, giro(i), 0).multiply(mat(ax, 0, -.95, 0, 0, 0, K)).multiply(mat(-ax, 0, .95)); f((geo, c, ...m) => o.push([geo, c, b.clone().multiply(mat(...m))])) };
  // Partida: portal
  em(0, a => { for (const k of [-.75, .75]) { a(cil(.06, .08, 1.05), '#fff', k, .52, -.7); a(bola(.1), '#ffcf3f', k, 1.1, -.7) } a(caixa(1.6, .26, .08), '#2f9e44', 0, .93, -.7); for (let k = 0; k < 8; k++) a(caixa(.18, .1, .09), k % 2 ? '#fff' : '#111', -.63 + k * .18, .74, -.7) });
  // Cadeia: grade
  em(10, a => { a(caixa(1.1, .06, 1.1), '#5d6680', -.38, .03, -.38); for (const k of [-1, 1]) { a(caixa(1.1, .07, .08), '#5d6680', -.38, .95, -.38 + k * .5); a(caixa(.08, .07, 1.1), '#5d6680', -.38 + k * .5, .95, -.38) } for (let k = 0; k < 6; k++) { const p = -.88 + k * .2; a(cil(.025, .025, .9, 7), '#8b94ab', p, .48, -.88); a(cil(.025, .025, .9, 7), '#8b94ab', p, .48, .12); a(cil(.025, .025, .9, 7), '#8b94ab', -.88, .48, p); a(cil(.025, .025, .9, 7), '#8b94ab', .12, .48, p) } });
  // Descanso: guarda-sol, cadeira e baú da caixinha
  em(20, a => { a(cil(.025, .025, 1, 7), '#fff', -.35, .5, -.35); for (let k = 0; k < 8; k++) { const g = new T.ConeGeometry(.55, .24, 2, 1, true, k * PI / 4, PI / 4); a(g, k % 2 ? '#fff' : '#d7263d', -.35, 1.03, -.35) } a(caixa(.26, .05, .5), '#1c7ed6', -.35, .14, .12); a(caixa(.26, .05, .32), '#1c7ed6', -.35, .25, -.15, 1.1); a(caixa(.34, .2, .24), '#8d5a3b', .35, .1, -.45); a(cil(.12, .12, .34, 10), '#a46a45', .35, .2, -.45, 0, 0, PI / 2); a(caixa(.07, .1, .02), '#ffcf3f', .35, .2, -.32) });
  // Vá para a cadeia: viatura
  em(30, a => { a(caixa(.9, .2, .42), '#fff', -.2, .2, -.45); a(caixa(.5, .18, .38), '#1c3f94', -.22, .38, -.45); a(caixa(.92, .06, .43), '#1c3f94', -.2, .2, -.45); a(caixa(.1, .06, .12), '#d7263d', -.22, .5, -.52); a(caixa(.1, .06, .12), '#1c7ed6', -.22, .5, -.38); for (const k of [-.5, .1]) for (const q of [-.66, -.24]) a(cil(.09, .09, .05, 12), '#111', k, .1, q, PI / 2) });
  return o;
}
// enfeite das casas que mudam a cada partida
function enfeitesMapa(B, K) {
  const o = [], em = (i, f) => { const [x, z] = lugar(i), b = mat(x, TOPO, z, 0, giro(i), 0).multiply(mat(0, 0, -.97, 0, 0, 0, K)).multiply(mat(0, 0, .97)); f((geo, c, ...m) => o.push([geo, c, b.clone().multiply(mat(...m))])) };
  const onde = f => B.map((c, i) => f(c) ? i : -1).filter(i => i >= 0);
  // Festa Junina: bandeirinhas; Prefeitura: prédio de colunas
  for (const i of onde(c => c.t === 'card' && c.d !== 'boi')) em(i, a => { for (const k of [-.42, .42]) a(cil(.02, .02, .6, 6), '#8d5a3b', k, .3, -.78); for (let k = 0; k < 7; k++) { const f = new T.ConeGeometry(.07, .15, 3); f.scale(1, 1, .2); a(f, ['#d7263d', '#ffcf3f', '#1c7ed6', '#2f9e44', '#e0479e'][k % 5], -.33 + k * .11, .5 - .09 * Math.sin((k + 1) / 8 * PI), -.78, PI) } a(cone(.1, .2, 6), '#ff8c1a', 0, .1, -.72); a(cone(.06, .14, 6), '#ffd43b', 0, .12, -.68) });
  for (const i of onde(c => c.t === 'card' && c.d === 'boi')) em(i, a => { a(caixa(.66, .05, .36), '#e6e0d2', 0, .03, -.76); a(caixa(.52, .24, .22), '#fff4d9', 0, .17, -.8); for (let k = 0; k < 4; k++) a(cil(.025, .025, .24, 7), '#fff', -.22 + k * .147, .17, -.64); const t = new T.CylinderGeometry(.01, .38, .15, 3); t.rotateY(PI / 6 * 0); t.scale(1, 1, .5); a(caixa(.62, .05, .34), '#e6e0d2', 0, .31, -.75); a(cone(.2, .16, 8), '#1c3f94', 0, .41, -.75) });
  // impostos: pilha de moedas
  for (const i of onde(c => c.t === 'tax')) em(i, a => { for (const [x, n] of [[-.2, 3], [.02, 6], [.24, 4]]) for (let k = 0; k < n; k++) a(cil(.1, .1, .045, 14), k % 2 ? '#f5b301' : '#ffd75e', x, .03 + k * .05, -.74) });
  // Aeroporto: avião
  for (const i of onde(c => c.t === 'r')) em(i, a => { a(cil(.085, .085, .62, 12), '#fff', 0, .34, -.7, 0, 0, PI / 2); a(bola(.085), '#fff', .31, .34, -.7); a(cone(.085, .18, 12), '#1c3f94', -.4, .34, -.7, 0, 0, PI / 2); a(caixa(.17, .02, .62), '#d7263d', .02, .33, -.7); a(caixa(.1, .02, .28), '#d7263d', -.4, .36, -.7); a(caixa(.12, .18, .02), '#1c3f94', -.4, .46, -.7); a(cil(.03, .03, .26, 6), '#8b94ab', 0, .13, -.7) });
  return o;
}

// ---------- desenho das casas (textura) ----------
const PX = 3072 / 13;
// tp = terceira pessoa: nomes grandes, sempre de pé para quem anda, na metade de trás da casa (o peão para na da frente)
function pintaTabuleiro(cv, B, G, logos, tp) {
  const c = cv.getContext('2d'), L = cv.width; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#6b4222'; c.fillRect(0, 0, L, L);
  const fonte = (n, f = 'Nunito') => `800 ${n}px "${f}",sans-serif`;
  // escreve cabendo na largura; quebra em duas linhas quando ajuda
  const escreve = (t, x, y, larg, tam, cor = '#0e1a33', f) => {
    c.fillStyle = cor; c.textAlign = 'center'; c.textBaseline = 'middle';
    let ls = [t]; c.font = fonte(tam, f);
    if (c.measureText(t).width > larg && t.includes(' ')) { const p = t.split(' '); let m = 1, bm = 1e9; for (let k = 1; k < p.length; k++) { const w = Math.max(c.measureText(p.slice(0, k).join(' ')).width, c.measureText(p.slice(k).join(' ')).width); if (w < bm) { bm = w; m = k } } ls = [p.slice(0, m).join(' '), p.slice(m).join(' ')] }
    let k = Math.min(1, larg / Math.max(...ls.map(l => c.measureText(l).width))); c.font = fonte(tam * k, f);
    ls.forEach((l, j) => c.fillText(l, x, y + (j - (ls.length - 1) / 2) * tam * k * 1.05)); return ls.length;
  };
  const FUNDO = { p: '#fffaf0', go: '#b7e4b9', jail: '#d5dbe6', free: '#ffe9a8', gojail: '#ffc9c4', card: '#fff0c2', tax: '#ffdcd8', r: '#d9e6fb', u: '#fff' };
  B.forEach((cell, i) => {
    const [x, z] = lugar(i), canto = i % 10 === 0, lado = Math.floor(i / 10) % 4;
    c.save(); c.translate((x + 6.5) * PX, (z + 6.5) * PX);
    // quadro de leitura: w = comprimento na direção em que se lê, h = o outro lado. Em cima e embaixo o nome fica deitado, como no tabuleiro plano
    const w = 2 * PX, h = canto ? 2 * PX : PX; if (!canto || tp) c.rotate(lado === 0 ? -PI / 2 : lado === 2 ? PI / 2 : tp && lado === 3 ? PI : 0);
    const g = 5, dentro = lado === 0 || lado === 1 ? 1 : -1; // de que lado fica a faixa de cor (o lado de dentro do tabuleiro)
    c.beginPath(); c.roundRect(-w / 2 + g, -h / 2 + g, w - 2 * g, h - 2 * g, 12); c.clip();
    c.fillStyle = cell.logo ? cell.logo.bg : cell.t === 'card' && /Festa/.test(cell.n) ? '#ffe3c9' : FUNDO[cell.t]; c.fillRect(-w / 2, -h / 2, w, h);
    const s = lado === 2 || tp ? 1 : dentro; // no lado de cima a leitura desce, e o lado de dentro fica à direita
    if (canto) {
      const ic = { go: '#2f9e44', jail: '#3a435c', free: '#b8860b', gojail: '#c92a2a' }[cell.t];
      if (cell.t === 'go' || cell.t === 'free') { c.globalAlpha = .28; c.fillStyle = '#fff'; for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, w, k * PI / 6, k * PI / 6 + PI / 12); c.fill() } c.globalAlpha = 1 }
      const fora = tp || lado === 0 || lado === 1 ? 1 : -1;
      escreve(cell.s, 0, fora * h * (tp ? .33 : .3), w * .86, tp ? 84 : 62, ic, 'Baloo 2');
      if (cell.t === 'go' && !tp) escreve('R$ 200', 0, h * .08, w * .6, 50, '#1b5e2a', 'Baloo 2');
    } else if (cell.logo) {
      const im = logos[cell.n]; if (im) { const r = (im.naturalWidth || 200) / (im.naturalHeight || 100), W = Math.min(w * (tp ? .7 : .84), h * (tp ? .52 : .8) * r); c.drawImage(im, -W / 2 - (tp ? w * .08 : 0), (tp ? h * .2 : 0) - W / r / 2, W, W / r) }
    } else if (cell.t === 'p') {
      const fx = w * .2; c.fillStyle = G[cell.g].c; c.fillRect(s > 0 ? w / 2 - fx : -w / 2, -h / 2, fx, h); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(s > 0 ? w / 2 - fx : -w / 2, -h / 2, fx, h * .45);
      c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(s > 0 ? w / 2 - fx - 3 : -w / 2 + fx, -h / 2, 4, h);
      const mx = -s * fx / 2; if (tp) { escreve(cell.s, mx - w * .02, h * (cell.s.includes(' ') ? .17 : .2), w * .64, cell.s.includes(' ') ? 52 : 84); c.restore(); return }
      const n = escreve(cell.s, mx, -h * .12, w * .7, 60); escreve('R$ ' + cell.price, mx, h * (n > 1 ? .33 : .25), w * .5, 42, '#7a5a1e');
    } else {
      const mx = -s * w * .1; if (tp) { escreve(cell.s, mx, h * (cell.s.includes(' ') ? .17 : .2), w * .66, cell.s.includes(' ') ? 52 : 84, cell.t === 'tax' ? '#a61e1e' : '#12306e'); c.restore(); return }
      escreve(cell.s, mx, cell.amt || cell.t === 'r' ? -h * .12 : -h * .05, w * .7, 54, cell.t === 'tax' ? '#a61e1e' : '#12306e');
      if (cell.amt) escreve('R$ ' + cell.amt, mx, h * .28, w * .5, 44, '#a61e1e'); else if (cell.price) escreve('R$ ' + cell.price, mx, h * .28, w * .5, 42, '#7a5a1e'); else escreve('?', mx, h * .3, w * .3, 60, cell.n === 'Prefeitura' ? '#1c7ed6' : '#d7263d', 'Baloo 2');
    }
    c.restore();
  });
}

function tela(w, h, f) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t }

export async function criar({ canvas, B, G, aoTocar }) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const movel = Math.min(screen.width, screen.height) < 820; let pr = Math.min(devicePixelRatio || 1, movel ? 2 : 1.75);
  R.setPixelRatio(pr); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 160); cena.fog = new T.Fog('#bfe6f7', 30, 95);

  await Promise.all([document.fonts.load('800 30px Nunito', 'São'), document.fonts.load('800 30px "Baloo 2"', 'São')]).catch(() => { });
  const logos = {}; await Promise.all(B.filter(c => c.logo).map(c => new Promise(ok => { const im = new Image(); im.onload = () => { logos[c.n] = im; ok() }; im.onerror = ok; im.src = c.logo.src })));

  // ---------- luz e céu ----------
  const hemi = new T.HemisphereLight('#e8f6ff', '#d9b97c', 1.7), sol = new T.DirectionalLight('#fff1d0', 2.5);
  sol.position.set(-9, 17, 8); sol.castShadow = true; sol.shadow.mapSize.set(movel ? 1024 : 2048, movel ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 2, far: 40 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  cena.add(hemi, sol);
  const ceuMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color('#2f9be6') }, b: { value: new T.Color('#c9ecfb') } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a;uniform vec3 b;void main(){float h=clamp(normalize(p).y*2.2,0.,1.);gl_FragColor=vec4(mix(b,a,pow(h,.7)),1.);\n#include <colorspace_fragment>\n}' });
  cena.add(new T.Mesh(new T.SphereGeometry(130, 24, 16), ceuMat));
  const nuvem = tela(256, 128, (c, w, h) => { for (const [x, y, r] of [[70, 80, 34], [110, 62, 46], [158, 68, 40], [194, 84, 28]]) { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h) } });
  const nMat = new T.SpriteMaterial({ map: nuvem, fog: false, depthWrite: false, opacity: .9 });
  for (let k = 0; k < 11; k++) { const s = new T.Sprite(nMat), a = k * .571 + .2, d = 70 + (k % 3) * 12; s.position.set(Math.cos(a) * d, 14 + (k * 7 % 13), Math.sin(a) * d); s.scale.set(26 + k % 4 * 6, 12 + k % 3 * 3, 1); cena.add(s) }

  // ---------- mar, praia e tabuleiro ----------
  const mar = new T.Mesh(new T.CircleGeometry(120, 48), new T.MeshStandardMaterial({ color: '#1ba6c4', roughness: .35, metalness: .05 })); mar.rotation.x = -PI / 2; mar.position.y = -.35; cena.add(mar);
  const disco = (r, cor, y, op = 1, ruga = .5) => { const s = new T.Shape(), n = 72; for (let k = 0; k <= n; k++) { const a = k / n * PI * 2, q = r * (1 + .035 * Math.sin(a * 5 + r) + .025 * Math.sin(a * 9)); const f = Math.pow(Math.pow(Math.abs(Math.cos(a)), 5) + Math.pow(Math.abs(Math.sin(a)), 5), -1 / 5); k ? s.lineTo(Math.cos(a) * q * f, Math.sin(a) * q * f) : s.moveTo(q * f, 0) } const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: cor, roughness: .95, transparent: op < 1, opacity: op })); m.rotation.x = -PI / 2; m.position.y = y; m.receiveShadow = true; cena.add(m) };
  disco(11.6, '#5fd6dc', -.33, .55); disco(10.5, '#dff7f5', -.31, .75); disco(10.1, '#f0d9a4', -.29); disco(9, '#f6e5bb', -.27);
  // nada tampa a visão: o que fica entre a câmera e o peão (ou a obra), ou colado na câmera, some aos poucos
  const corte = { uP: { value: new T.Vector3(0, 0, -1) }, uR: { value: 0 }, uN: { value: 0 }, uM: { value: .5 }, uY: { value: TOPO + .2 } };
  const some = m => {
    m.onBeforeCompile = h => {
      Object.assign(h.uniforms, corte);
      h.vertexShader = 'varying vec3 vCt;varying float vCy;\n' + h.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCt=mvPosition.xyz;vec4 wCt=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwCt=instanceMatrix*wCt;\n#endif\nvCy=(modelMatrix*wCt).y;');
      h.fragmentShader = 'varying vec3 vCt;varying float vCy;uniform vec3 uP;uniform float uR;uniform float uN;uniform float uM;uniform float uY;\n' + h.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if(uR>0.&&vCy>uY){float L=length(uP);vec3 e=uP/L;float s=dot(vCt,e),f=smoothstep(uN*.75,uN,length(vCt));if(s<L-uM)f=min(f,smoothstep(uR*.7,uR,length(vCt-e*s)));
        if(f<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))+.001)discard;}`);
    };
    m.customProgramCacheKey = () => 'some'; return m;
  };
  const vc = some(new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 })), malha = (g, m = vc) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; cena.add(x); return x };
  const madeira = [[caixa(13.7, .5, 13.7), '#7a4a26', mat(0, .02, 0)]];
  for (const k of [-1, 1]) { madeira.push([caixa(13.9, .2, .32), '#9a6336', mat(0, .28, k * 6.72)], [caixa(.32, .2, 13.9), '#9a6336', mat(k * 6.72, .28, 0)]); for (const q of [-1, 1]) madeira.push([bola(.27), '#ffcf3f', mat(k * 6.72, .4, q * 6.72)]) }
  malha(junta(madeira));
  const cv = document.createElement('canvas'); cv.width = cv.height = 3072; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  const face = new T.Mesh(new T.PlaneGeometry(13, 13), new T.MeshStandardMaterial({ map: tex, roughness: .7 })); face.rotation.x = -PI / 2; face.position.y = TOPO; face.receiveShadow = true; cena.add(face);

  // ---------- miolo: Lençóis, lagoas, casarões, coqueiros e o boi ----------
  const LAG = [[-2.3, -2.5, 1.35, .75], [2.6, -2.2, 1.05, .8], [-2.9, 2.3, .95, 1.05], [2.5, 2.7, 1.3, .7]];
  const altura = (x, z) => { const b = Math.min(1, (4.45 - Math.max(Math.abs(x), Math.abs(z))) / .9), pr2 = Math.min(1, Math.max(0, (Math.hypot(x, z) - 1.75) / .8)); let y = (.24 + .2 * Math.sin(x * 1.5 + z * .7) + .13 * Math.sin(z * 2.3 - x * .8)) * pr2; for (const [lx, lz, a, c] of LAG) { const d = ((x - lx) / a) ** 2 + ((z - lz) / c) ** 2; y = lerp(-.12, y, Math.min(1, Math.max(0, (d - .75) / .9))) } return Math.max(0, y) * Math.max(0, b) };
  const duna = new T.PlaneGeometry(9, 9, 72, 72); duna.rotateX(-PI / 2); { const p = duna.attributes.position; for (let k = 0; k < p.count; k++)p.setY(k, altura(p.getX(k), p.getZ(k))); duna.computeVertexNormals() }
  const mDuna = malha(duna, new T.MeshStandardMaterial({ color: '#f7e6bd', roughness: .95 })); mDuna.position.y = TOPO + .015; mDuna.castShadow = false;
  const agua = new T.MeshStandardMaterial({ color: '#22b8c9', roughness: .15, metalness: .1 });
  for (const [x, z, a, c] of LAG) { const m = new T.Mesh(new T.CircleGeometry(1.16, 32), agua); m.rotation.x = -PI / 2; m.scale.set(a, c, 1); m.position.set(x, TOPO + .05, z); cena.add(m) }
  const praca = malha(cil(1.75, 1.8, .05, 40), new T.MeshStandardMaterial({ color: '#e9d3a0', roughness: .9 })); praca.position.y = TOPO + .02; praca.castShadow = false;
  const rnd = sorteio(77), dec = [...boi(-3.55, .1, .7, .85), ...barco(-2.3, -2.5, .4, '#ff7a1a', TOPO), ...barco(2.5, 2.7, 2.4, '#2f7de0', TOPO, .9)];
  [['#f4b942', -1.35], ['#5aa9e6', -.45], ['#f28482', .45], ['#84c98b', 1.35]].forEach(([c, x]) => dec.push(...casarao(x, -3.5, 0, c)));
  // coqueiros: na terceira pessoa são menos e menores, para não atrapalhar a vista
  const mato = tp => { const o = [], a = [[-3.9, -1], [3.7, .6], [1, 3.4], [-3.9, 3.7], [3.9, -3.9], [-.9, 2.9], [-3.9, -3.9], [3.4, 1.2], [-1.3, 3.6]], b = [[-8.3, 2], [8.4, -3], [-4, 8.6], [5, -8.5], [8.7, 5.4], [-8.6, -5], [-7.8, 8.2], [8.2, -8.1], [-2, -8.7], [8.3, 1.4]];
    for (const [x, z] of a.slice(0, tp ? 4 : 9)) o.push(...coqueiro(tp ? x * .8 : x, tp ? z * .8 : z, TOPO + altura(tp ? x * .8 : x, tp ? z * .8 : z), (.75 + rnd() * .3) * (tp ? .8 : 1), rnd() * 6));
    for (const [x, z] of b.slice(0, tp ? 5 : 10)) o.push(...coqueiro(tp ? x * 1.1 : x, tp ? z * 1.1 : z, -.28, (1.5 + rnd() * .7) * (tp ? .7 : 1), rnd() * 6)); return malha(junta(o)) };
  const matoV = mato(false), matoT = mato(true); matoT.visible = false;
  dec.push(...barco(-17, -14, .5, '#d7263d', -.34, 3.4), ...barco(19, -18, 2.6, '#ffcf3f', -.34, 3.6), ...barco(20, 9, 1.2, '#fff', -.34, 3), ...barco(-19, 12, 3.6, '#2f9e44', -.34, 3.2));
  malha(junta(dec));

  // ---------- peças que mudam: donos, casas, hotéis, placas das empresas ----------
  const casas = CORES_CASA.map(c => new T.InstancedMesh(junta(modeloCasa(...c)), vc, 22)), hoteis = new T.InstancedMesh(junta(modeloHotel()), vc, 22);
  const letreiro = new T.InstancedMesh(new T.PlaneGeometry(.5, .17), some(new T.MeshBasicMaterial({ map: tela(384, 130, (c, w, h) => { c.fillStyle = '#14213d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffcf3f'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#ffcf3f'; c.textAlign = 'center'; c.font = '800 66px "Baloo 2",sans-serif'; c.fillText('HOTEL', w / 2, 72); c.font = '30px sans-serif'; c.fillText('★★★★★', w / 2, 110) }) })), 22); letreiro.geometry.translate(0, .8, .075);
  for (const m of [...casas, hoteis]) { m.castShadow = true; m.receiveShadow = true } for (const m of [...casas, hoteis, letreiro]) { m.frustumCulled = false; m.count = 0; cena.add(m) }
  const moldura = tela(128, 256, (c, w, h) => { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 16; c.strokeRect(11, 11, w - 22, h - 22) });
  const gBand = junta([[cil(.018, .018, .72, 6), '#fff', mat(0, .36, 0)], [bola(.035, 8, 6), '#ffcf3f', mat(0, .73, 0)]]), gPano = caixa(.3, .2, .015); gPano.translate(.16, .6, 0);
  const posse = B.map((_, i) => {
    const [x, z] = lugar(i), g = new T.Group(); g.position.set(x, TOPO, z); g.rotation.y = giro(i); g.visible = false;
    const q = new T.Mesh(new T.PlaneGeometry(.98, 1.98), new T.MeshBasicMaterial({ map: moldura, transparent: true, depthWrite: false })); q.rotation.x = -PI / 2; q.position.y = .012;
    const h = new T.Mesh(gBand, vc), p = new T.Mesh(gPano, some(new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 }))); for (const m of [h, p]) { m.position.set(-.4, 0, .86); m.castShadow = true }
    g.add(q, h, p); cena.add(g); return { g, q, p };
  });
  const placas = new T.Group(); cena.add(placas);
  const poste = junta([[cil(.025, .025, .34, 6), '#5d6680', mat(-.3, .17, 0)], [cil(.025, .025, .34, 6), '#5d6680', mat(.3, .17, 0)], [caixa(.86, .42, .05), '#3a435c', mat(0, .5, 0)]]);

  // ---------- peões ----------
  const gPeao = new T.LatheGeometry([[0, 0], [.27, 0], [.29, .05], [.26, .11], [.19, .15], [.13, .3], [.095, .48], [.1, .52], [.17, .55], [.17, .59], [.09, .62], [0, .63]].map(p => new T.Vector2(...p)), 24);
  const gCab = bola(.19, 20, 14), anel = new T.Mesh(new T.RingGeometry(.33, .43, 32), new T.MeshBasicMaterial({ color: '#ffcf3f', transparent: true, opacity: .95, depthWrite: false })); anel.rotation.x = -PI / 2; anel.visible = false; cena.add(anel);
  const peoes = new Map(), carregaRosto = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(tela(160, 160, c => { c.beginPath(); c.arc(80, 80, 78, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(80, 80, 70, 0, 7); c.clip(); const k = Math.max(140 / im.width, 140 / im.height); c.drawImage(im, 80 - im.width * k / 2, 80 - im.height * k / 2, im.width * k, im.height * k) })); im.onerror = () => ok(null); im.src = src });
  function novoPeao(d) {
    const g = new T.Group(), m = new T.MeshStandardMaterial({ color: d.cor, roughness: .28, metalness: .15 }), corpo = new T.Mesh(gPeao, m), cab = new T.Mesh(gCab, m); cab.position.y = .76; for (const x of [corpo, cab]) x.castShadow = true;
    const in2 = new T.Group(); in2.add(corpo, cab); g.add(in2); cena.add(g); const [x, z] = lugar(d.casa); g.position.set(x, TOPO, z);
    return { g, in2, cab, m, casa: d.casa, de: g.position.clone(), para: g.position.clone(), t0: 0, dur: 1, alto: 0, fk: '', rosto: null };
  }
  const vaga = (d) => {
    if (terceira && d.casa % 10) { const [x, z] = lugar(d.casa), a = giro(d.casa), lx = -.28, lz = .2 + (d.k - (d.n - 1) / 2) * Math.min(.44, 1.4 / d.n); return new T.Vector3(x + lx * Math.cos(a) + lz * Math.sin(a), TOPO, z - lx * Math.sin(a) + lz * Math.cos(a)) }
    const [x, z] = lugar(d.casa), a = giro(d.casa), canto = d.casa % 10 === 0, n = d.n, k = d.k, lx = canto ? .35 + (k % 3 - 1) * .42 * (n > 1 ? 1 : 0) : n > 1 ? (k % 2 ? .24 : -.24) : 0, lz = canto ? .1 + (n > 3 ? Math.floor(k / 3) * .5 : 0) : n > 2 ? .62 - Math.floor(k / 2) * .5 : .35; return new T.Vector3(x + lx * Math.cos(a) + lz * Math.sin(a), TOPO, z - lx * Math.sin(a) + lz * Math.cos(a)) };

  // ---------- dados ----------
  const PINTA = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const gDado = new T.BoxGeometry(1, 1, 1, 6, 6, 6); { const p = gDado.attributes.position, n = gDado.attributes.normal, v = new T.Vector3(), q = new T.Vector3(); for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); q.copy(v).clampScalar(-.36, .36); v.sub(q); if (v.lengthSq()) v.normalize(); n.setXYZ(k, v.x, v.y, v.z); q.addScaledVector(v, .14); p.setXYZ(k, q.x, q.y, q.z) } }
  const mDado = [2, 5, 1, 6, 3, 4].map(v => new T.MeshStandardMaterial({ roughness: .25, map: tela(128, 128, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128); for (const k of PINTA[v]) { c.beginPath(); c.arc(64 + ((k - 1) % 3 - 1) * 34, 64 + (Math.floor((k - 1) / 3) - 1) * 34, v === 1 ? 20 : 12, 0, 7); c.fillStyle = v === 1 ? '#d7263d' : '#14213d'; c.fill() } }) }));
  const CIMA = { 1: [0, 0, 0], 6: [PI, 0, 0], 2: [0, 0, PI / 2], 5: [0, 0, -PI / 2], 3: [-PI / 2, 0, 0], 4: [PI / 2, 0, 0] };
  const dados = [0, 1].map(k => { const m = new T.Mesh(gDado, mDado); m.castShadow = true; m.position.set(k ? .62 : -.62, TOPO + .5, 0); m.scale.setScalar(.85); cena.add(m); return { m, t0: 0, fim: new T.Quaternion(), eixo: new T.Vector3(1, 0, 0), base: m.position.clone(), de: m.position.clone(), s: .85 } });
  const quat = v => new T.Quaternion().setFromEuler(new T.Euler(0, (Math.random() - .5) * .9, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(...CIMA[v])));

  // ---------- câmera ----------
  let terceira = false, foco = null, K = 1; // K = tamanho das peças em relação às casas do tabuleiro
  let W = 1, H = 1, zoom = 1, giroU = 0, giro3 = 0, mexeu = 0, panX = 0, panZ = 0, ligada = false, quadro = null, ang = PI / 2;
  const alvo = new T.Vector3(), olho = new T.Vector3(), cAlvo = new T.Vector3(0, 0, .4), cOlho = new T.Vector3(0, 19, 13), v = new T.Vector3();
  // acha a distância em que o tabuleiro inteiro cabe na tela, descontando os avisos de cima
  const folga = () => W / H < 1 ? 0 : Math.min(110, W * .08);
  function enquadra() {
    const el = W / H < 1 ? 1.08 : .86, d0 = new T.Vector3(0, Math.sin(el), Math.cos(el)), c = new T.PerspectiveCamera(cam.fov, W / H, .1, 200), topo = W / H < 1 ? 1 - 2 * Math.min(.3, 104 / H) : .93; let d = 20, tz = 0;
    for (let k = 0; k < 40; k++) {
      c.position.copy(d0).multiplyScalar(d); c.position.z += tz; c.lookAt(0, 0, tz); c.updateMatrixWorld();
      let mx = 0, a = 9, b = -9; for (const x of [-6.9, 6.9]) for (const z of [-6.9, 6.9]) { v.set(x, .3, z).project(c); mx = Math.max(mx, Math.abs(v.x)); a = Math.min(a, v.y); b = Math.max(b, v.y) }
      const meio = (a + b) / 2, quer = (topo - .97) / 2; tz -= (meio - quer) * d * .25; d *= lerp(1, Math.max(mx / (.985 - 2 * folga() / W), (b - a) / (topo + .97)), .6);
    }
    quadro = { d0, d, tz };
  }
  // deitado, o tabuleiro vai um pouco para a direita e os avisos ficam na esquerda
  const desloca = () => { if (!terceira && W / H >= 1) cam.setViewOffset(W, H, -folga(), 0, W, H); else cam.clearViewOffset() };
  function miraCamera(dt, seco) {
    // no close, nada na frente da obra: some o peão parado nela e as placas das empresas
    placas.visible = !close; for (const p of peoes.values()) p.g.visible = !(close && p.casa === close.i);
    if (close) {
      const t = (performance.now() - close.t0) / 2900, lado = lerp(.75, .1, t); olho.copy(local(close.i, lado, .62 - t * .12, 1.02)); alvo.copy(local(close.i, 0, -.78, close.n === 5 ? .5 : .24)); olho.addScaledVector(v.copy(olho).sub(alvo), (W / H < 1 ? .15 : 0) + (close.n === 5 ? .42 : close.n === 4 ? .28 : 0)); if (K < 1) { const q = close.n === 5 ? K : tamCasa(); v.copy(local(close.i, 0, -.78)); olho.sub(v).multiplyScalar(q).add(v); alvo.sub(v).multiplyScalar(q).add(v) }
    } else if (terceira && foco && peoes.has(foco)) {
      const p = peoes.get(foco), pos = p.g.position, i = p.casa, [ax, az] = lugar(i), [bx, bz] = lugar((i + 1) % 40), [dx, dz] = lugar((i + 2) % 40);
      const q = Math.atan2((bx + dx) / 2 - ax, (bz + dz) / 2 - az); let df = (q - ang) % (2 * PI); if (df > PI) df -= 2 * PI; if (df < -PI) df += 2 * PI; ang += seco ? df : df * amort(3.2, dt);
      if (performance.now() - mexeu > 3500) giro3 *= 1 - amort(2, dt);
      const a = ang + giro3, longe = (W / H < 1 ? 1.1 : 1) / Math.sqrt(zoom), perto = 3.6 * longe;
      // levemente para o lado de fora, para as casas e a cidade aparecerem à direita do peão
      olho.set(pos.x - Math.sin(a) * perto + Math.cos(a) * .2, TOPO + 4.3 * longe, pos.z - Math.cos(a) * perto - Math.sin(a) * .2);
      alvo.set(pos.x + Math.sin(a) * .7, TOPO + .2, pos.z + Math.cos(a) * .7);
    } else {
      if (!quadro) enquadra(); const d = quadro.d / zoom; v.copy(quadro.d0).applyAxisAngle(new T.Vector3(0, 1, 0), giroU);
      alvo.set(panX + Math.sin(giroU) * quadro.tz, 0, panZ + Math.cos(giroU) * quadro.tz); olho.copy(v).multiplyScalar(d).add(alvo);
    }
    // indo para um peão longe, a câmera passa por cima em vez de atravessar o tabuleiro
    const vai = Math.hypot(cOlho.x - olho.x, cOlho.z - olho.z); if (!seco && (terceira || close) && vai > 2.5) olho.y += Math.min(4, (vai - 2.5) * .7);
    const k = seco ? 1 : amort(close ? 4.6 : terceira ? 5 : 4.2, dt); cOlho.lerp(olho, k); cAlvo.lerp(alvo, k); cam.position.copy(cOlho); cam.lookAt(cAlvo); cam.updateMatrixWorld();
    const pf = terceira && foco && peoes.get(foco); corte.uR.value = close ? .5 : pf ? .6 : 0; corte.uN.value = close ? .5 : 2; corte.uM.value = close ? .5 : .25;
    if (close) corte.uP.value.copy(close.p).setY(TOPO + .3).applyMatrix4(cam.matrixWorldInverse); else if (pf) corte.uP.value.copy(pf.g.position).setY(TOPO + .35).applyMatrix4(cam.matrixWorldInverse);
    return cOlho.distanceTo(olho) + cAlvo.distanceTo(alvo) + Math.abs(terceira ? giro3 : 0) > .004;
  }

  // ---------- obra: câmera perto e a construção subindo ----------
  let close = null, lista3 = [], enfMapa = null, pintado = false;
  const pTex = tela(64, 64, c => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) }), pq = tela(8, 8, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 8, 8) });
  const graos = [...Array(34)].map((_, k) => { const s = new T.Sprite(new T.SpriteMaterial({ map: k < 14 ? pTex : pq, transparent: true, depthWrite: false })); s.visible = false; cena.add(s); return s });
  const local = (i, lx, lz, y = 0) => { const [x, z] = lugar(i), g = giro(i); return new T.Vector3(x + lx * Math.cos(g) + lz * Math.sin(g), TOPO + y, z - lx * Math.sin(g) + lz * Math.cos(g)) };
  const vao = () => K < 1 ? .9 : 1, tamCasa = () => K < 1 ? .76 : 1;
  function poeCasas(agora) {
    const a = [0, 0, 0, 0]; let b = 0; const o = new T.Object3D();
    lista3.forEach((e, i) => {
      const n = e.casas || 0, g = giro(i), nova = close && close.i === i && close.n === n, t = nova ? (agora - close.t0 - 650) / 800 : 1;
      // cresce do chão com um quique
      const cresce = t <= 0 ? .001 : t >= 1 ? 1 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), por = (lx, k) => { o.position.copy(local(i, lx, -.78)); o.rotation.set(0, g, 0); o.scale.set(Math.max(.001, lerp(.6, 1, Math.min(1, k))), k, Math.max(.001, lerp(.6, 1, Math.min(1, k)))); if (k < .01) o.scale.setScalar(.001); o.scale.multiplyScalar(n === 5 ? K : tamCasa()); o.updateMatrix(); return o.matrix };
      if (n === 5) { const q = por(0, Math.max(.001, cresce)); letreiro.setMatrixAt(b, q); hoteis.setMatrixAt(b++, q) } else for (let k = 0; k < n; k++)casas[k].setMatrixAt(a[k]++, por((k - (n - 1) / 2) * .235 * vao(), k === n - 1 ? Math.max(.001, cresce) : 1));
    });
    casas.forEach((m, k) => { m.count = a[k]; m.instanceMatrix.needsUpdate = true }); for (const m of [hoteis, letreiro]) { m.count = b; m.instanceMatrix.needsUpdate = true }
  }
  function poeira(agora) {
    const t = close ? (agora - close.t0 - 600) / 1000 : 9;
    graos.forEach((s, k) => { const festa = k >= 14, d = festa ? 1.5 : .9, q = (t - (festa ? .5 : 0)) / d; s.visible = q > 0 && q < 1 && (!festa || close.n === 5); if (!s.visible) return; const a = k * 2.4, f = festa ? .5 + (k % 5) * .14 : .22 + (k % 4) * .07;
      s.position.copy(close.p); s.position.x += Math.cos(a) * f * q; s.position.z += Math.sin(a) * f * q; s.position.y += festa ? .4 + 1.5 * q - 1.9 * q * q : .05 + q * .16; s.scale.setScalar(festa ? .035 : .12 + q * .2); s.material.opacity = (1 - q) * (festa ? 1 : .8); if (festa) { s.material.rotation = q * 9 + k; s.material.color.set(['#ffcf3f', '#d7263d', '#1c7ed6', '#2f9e44', '#e0479e'][k % 5]) } else s.material.color.set('#ead9b0') });
  }

  const enfeita = () => { if (enfMapa) { cena.remove(enfMapa); enfMapa.geometry.dispose() } enfMapa = malha(junta([...enfeites(K < 1 ? .74 : 1), ...enfeitesMapa(B, K)])) };
  // ajusta placas e bandeiras ao modo da câmera
  const tamanhos = () => {
    for (const g of placas.children) { g.position.copy(local(g.userData.i, 0, -.97 * (1 - K))); g.scale.setScalar(K) }
    for (const { g } of posse) for (const m of g.children.slice(1)) { m.scale.setScalar(K); m.position.set(-.43, 0, .9) }
  };

  // ---------- desenha só quando algo muda, para não gastar bateria ----------
  let ate = 0, rodando = false, ult = 0, lentos = 0, sombra = true;
  const acorda = (ms = 400) => { ate = Math.max(ate, performance.now() + ms); if (!rodando && ligada) { rodando = true; ult = 0; requestAnimationFrame(passo) } };
  // na terceira pessoa os dados crescem e rolam no meio da tela; depois encolhem e ficam no canto com o resultado até a próxima jogada
  let telaT = -1e5; const eixoX = new T.Vector3(1, 0, 0), incl = new T.Quaternion(), qv = new T.Quaternion(), suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) };
  const modoDado = on => { for (const m of mDado) { m.depthTest = !on; m.transparent = on; m.needsUpdate = true } for (const d of dados) { d.m.renderOrder = on ? 20 : 0; d.m.castShadow = !on; d.m.visible = true } telaT = -1e5 };
  function dadosNaTela(agora) {
    if (!terceira) return false; if (close) { for (const d of dados) d.m.visible = false; return false }
    const t = agora - telaT, meio = suave(t / 380) * (1 - suave((t - 1750) / 450)), alt = Math.tan(cam.fov * PI / 360) * 4, u = 2 * alt / H, emPe = W / H < 1, L = emPe ? 38 : 42;
    dados.forEach((d, k) => {
      const q = Math.min(1, Math.max(0, (t - k * 90) / 1000)), r = 1 - q; d.m.visible = true; d.m.scale.setScalar(lerp(L * u, .66, meio));
      // em pé: canto de baixo à esquerda, acima do recado; deitado: canto de baixo à direita
      const cx = emPe ? -W / 2 + 14 + L / 2 + k * (L + 8) : W / 2 - 16 - L / 2 - (1 - k) * (L + 8), cy = -H / 2 + (emPe ? 74 : 18) + L / 2;
      v.set(lerp(cx * u, k ? .48 : -.48, meio), lerp(cy * u, -alt * .3, meio) + Math.abs(Math.cos(q * PI * 2.5)) * r * r * 1.1 * meio, -4); d.m.position.copy(v.applyMatrix4(cam.matrixWorld));
      incl.setFromAxisAngle(eixoX, lerp(1.32, .95, meio)); qv.setFromAxisAngle(d.eixo, r * r * 15); d.m.quaternion.copy(cam.quaternion).multiply(incl).multiply(qv).multiply(d.fim);
    }); return t < 2300;
  }
  function passo(t) {
    if (!ligada) { rodando = false; return }
    const dt = ult ? Math.min(.06, (t - ult) / 1000) : .016;
    // celular que não acompanha: menos pontos na tela e depois sem sombra
    if (ult && t - ult > 42 && t - ult < 400) { if (++lentos > 45) { lentos = 0; if (pr > 1.2) { pr = Math.max(1, pr * .75); R.setPixelRatio(pr); R.setSize(W, H, false) } else if (sombra) { sombra = false; sol.castShadow = false } } } else if (lentos > 0) lentos -= .5;
    ult = t; const agora = performance.now(); let vivo = false;
    for (const p of peoes.values()) {
      const k = Math.min(1, (agora - p.t0) / p.dur), e = k * k * (3 - 2 * k); if (k < 1) vivo = true;
      p.g.position.lerpVectors(p.de, p.para, e); p.g.position.y += Math.sin(k * PI) * p.alto * K; p.g.scale.setScalar(K); const q = k < 1 ? Math.sin(k * PI) : 0; p.in2.scale.set(1 - q * .08, 1 + q * .12, 1 - q * .08); p.in2.rotation.z = q * .12 * (p.passo % 2 ? 1 : -1);
    }
    if (!terceira) for (const d of dados) { const k = Math.min(1, (agora - d.t0) / 1050); if (d.t0 && k < 1) { vivo = true; const r = 1 - k; d.m.position.lerpVectors(d.de, d.base, 1 - r * r); d.m.position.y = d.base.y + Math.abs(Math.cos(k * PI * 2.5)) * r * r * 2.6; d.m.quaternion.setFromAxisAngle(d.eixo, r * r * 15).multiply(d.fim) } else if (d.t0) { d.t0 = 0; d.m.position.copy(d.base); d.m.quaternion.copy(d.fim); vivo = true } }
    const f = foco && peoes.get(foco); if (f) { anel.visible = true; anel.scale.setScalar(K); anel.position.set(f.g.position.x, TOPO + .025, f.g.position.z) } else anel.visible = false;
    if (close) { vivo = true; poeCasas(agora); poeira(agora); if (agora - close.t0 > 2900) { close = null; poeCasas(agora); poeira(agora) } }
    if (miraCamera(dt)) vivo = true; if (dadosNaTela(agora)) vivo = true;
    if (sombra) R.shadowMap.needsUpdate = true; R.render(cena, cam);
    if (vivo || agora < ate) requestAnimationFrame(passo); else rodando = false;
  }

  // ---------- dedo e mouse ----------
  const dedos = new Map(); let andou = 0, pinca = 0;
  canvas.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) andou = 0; else andou = 99; pinca = 0; try { canvas.setPointerCapture(e.pointerId) } catch (x) { } });
  canvas.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; andou += Math.abs(dx) + Math.abs(dy); dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinca) daZoom(d / pinca); pinca = d } else if (andou > 8) {
      if (terceira) { giro3 = Math.max(-2.6, Math.min(2.6, giro3 - dx * .007)); mexeu = performance.now() }
      else if (zoom > 1.05) { const k = quadro.d / zoom / H * .85, c = Math.cos(giroU), s = Math.sin(giroU), L = 6.5; panX = Math.max(-L, Math.min(L, panX - (dx * c + dy * 1.15 * s) * k)); panZ = Math.max(-L, Math.min(L, panZ - (dy * 1.15 * c - dx * s) * k)) }
      else giroU = Math.max(-.9, Math.min(.9, giroU - dx * .004));
    } acorda();
  });
  const solta = e => {
    const era = dedos.delete(e.pointerId); pinca = 0; if (!era || e.type !== 'pointerup' || andou > 8 || dedos.size) return;
    const r = canvas.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    if (!rc.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -TOPO), v)) return; const { x, z } = v; if (Math.max(Math.abs(x), Math.abs(z)) > 6.5 || Math.max(Math.abs(x), Math.abs(z)) < 4.5) return;
    let m = -1, md = 9; for (let i = 0; i < 40; i++) { const [a, b] = lugar(i), canto = i % 10 === 0, deitada = Math.floor(i / 10) % 2 === 1, hx = canto || deitada ? 1 : .5, hz = canto || !deitada ? 1 : .5, d = Math.max(Math.abs(x - a) / hx, Math.abs(z - b) / hz); if (d < md) { md = d; m = i } } if (m >= 0 && md <= 1.01) aoTocar(m);
  };
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);
  const daZoom = k => { zoom = Math.max(1, Math.min(3.2, zoom * k)); if (zoom < 1.03) { panX *= .5; panZ *= .5 } acorda(600) };
  canvas.addEventListener('wheel', e => { e.preventDefault(); daZoom(Math.exp(-e.deltaY * .0012)) }, { passive: false });
  document.addEventListener('visibilitychange', () => acorda()); canvas.addEventListener('webglcontextrestored', () => { tex.needsUpdate = true; acorda() });

  const api = {
    // as casas mudaram de lugar: pinta tudo de novo e põe as placas das empresas
    mapa() {
      enfeita();
      pintaTabuleiro(cv, B, G, logos, terceira); tex.needsUpdate = true; pintado = true;
      placas.traverse(o => { if (o.userData.tx) { o.material.map.dispose(); o.material.dispose() } }); placas.clear();
      B.forEach((c, i) => { if (!c.logo || !logos[c.n]) return; const [x, z] = lugar(i), g = new T.Group(); g.userData.i = i; g.position.set(x, TOPO, z); g.rotation.y = giro(i); const p = new T.Mesh(poste, vc); p.position.z = -.84; p.castShadow = true;
        const im = logos[c.n], t = tela(256, 128, (k, w, h) => { k.fillStyle = c.logo.bg; k.fillRect(0, 0, w, h); const r = (im.naturalWidth || 200) / (im.naturalHeight || 100), L = Math.min(w * .9, h * .86 * r); k.drawImage(im, (w - L) / 2, (h - L / r) / 2, L, L / r) }), m = some(new T.MeshStandardMaterial({ map: t, roughness: .6 }));
        for (const k of [1, -1]) { const f = new T.Mesh(new T.PlaneGeometry(.8, .36), m); f.position.set(0, .5, -.84 + k * .028); if (k < 0) f.rotation.y = PI; f.userData.tx = 1; g.add(f) } g.add(p); placas.add(g) });
      tamanhos(); acorda();
    },
    // donos, casas, hipoteca e alta/baixa temporada
    estado(lista) {
      lista3 = lista;
      lista.forEach((e, i) => {
        const q = posse[i]; q.g.visible = !!e.dono; if (e.dono) { q.q.material.color.set(e.hip ? '#555' : e.dono); q.p.material.color.set(e.dono); q.p.visible = !e.hip }
      });
      poeCasas(performance.now()); acorda();
    },
    // alguém construiu: chama depois de estado(), com a casa do tabuleiro e quantas construções ficaram (5 = hotel)
    obra(i, n) { const agora = performance.now(); close = { i, n, t0: agora - (close ? 450 : 0), p: local(i, n === 5 ? 0 : (n - 1) / 2 * .235 * vao(), -.78) }; acorda(3200) },
    // lista: [{id,cor,rosto,casa,k,n}] ; passoMs: tempo de cada pulo
    peoes(lista, atual, passoMs) {
      const tem = new Set(), agora = performance.now();
      for (const d of lista) {
        tem.add(d.id); let p = peoes.get(d.id); if (!p) { p = novoPeao(d); p.passo = 0; peoes.set(d.id, p); p.para = vaga(d); p.de.copy(p.para) }
        const fk = d.rosto ? d.rosto.length + d.rosto.slice(-12) : ''; if (fk !== p.fk) { p.fk = fk; if (p.rosto) { p.in2.remove(p.rosto); p.rosto = null; p.cab.visible = true } if (fk) carregaRosto(d.rosto).then(t => { if (!t || p.fk !== fk) return; const s = new T.Sprite(new T.SpriteMaterial({ map: t })); s.position.y = .84; s.scale.setScalar(.56); p.rosto = s; p.cab.visible = false; p.in2.add(s); acorda() }) }
        p.d = d; const para = vaga(d); if (para.distanceToSquared(p.para) > 1e-5) { const longe = para.distanceTo(p.g.position); p.de.copy(p.g.position); p.de.y = TOPO; p.para = para; p.t0 = agora; p.passo++; p.dur = longe > 3 ? 700 : passoMs; p.alto = longe > 3 ? 2.2 : p.casa === d.casa ? .08 : .42 } p.casa = d.casa;
      }
      for (const [id, p] of peoes) if (!tem.has(id)) { cena.remove(p.g); peoes.delete(id) }
      foco = atual; acorda();
    },
    dado(k, val, rola) {
      const d = dados[k]; d.fim = quat(val);
      if (!rola) { d.m.quaternion.copy(d.fim); acorda(); return }
      d.eixo.set(Math.random() - .5, Math.random() * .4, -1).normalize();
      if (terceira) { telaT = performance.now(); d.t0 = 0; acorda(2600); return }
      d.s = .85; d.base.set(k ? .62 : -.62, 0, k ? .12 : -.1); d.de.set(k ? 2.4 : 1.2, 0, 2.2);
      d.base.y = TOPO + .03 + d.s / 2; d.m.scale.setScalar(d.s); d.t0 = performance.now() + k * 80; acorda(1300);
    },
    terceira(on) {
      if (on !== terceira && pintado) { pintaTabuleiro(cv, B, G, logos, on); tex.needsUpdate = true } terceira = on; K = on ? .68 : 1; matoV.visible = !on; matoT.visible = on; if (pintado) { enfeita(); tamanhos(); poeCasas(performance.now()) } for (const p of peoes.values()) if (p.d) { p.para = vaga(p.d); p.de.copy(p.g.position); p.de.y = TOPO; p.t0 = performance.now(); p.dur = 250; p.alto = 0 }
      zoom = 1; panX = panZ = giroU = giro3 = 0; cam.fov = on ? 55 : 42; cam.updateProjectionMatrix(); desloca(); quadro = null; for (const k of [0, 1]) if (!on) { const d = dados[k]; d.s = .85; d.m.scale.setScalar(.85); d.base.set(k ? .62 : -.62, TOPO + .455, k ? .12 : -.1); d.t0 = 0; d.m.position.copy(d.base); d.m.quaternion.copy(d.fim) } modoDado(on); acorda(1500) },
    tema(noite) { ceuMat.uniforms.a.value.set(noite ? '#050b1f' : '#2f9be6'); ceuMat.uniforms.b.value.set(noite ? '#24386b' : '#c9ecfb'); cena.fog.color.set(noite ? '#1b2b55' : '#bfe6f7'); hemi.intensity = noite ? .95 : 1.7; hemi.color.set(noite ? '#9db8ff' : '#e8f6ff'); sol.color.set(noite ? '#c3d2ff' : '#fff1d0'); sol.intensity = noite ? 1.5 : 2.5; mar.material.color.set(noite ? '#0c4a6e' : '#1ba6c4'); nMat.opacity = noite ? .25 : .9; acorda() },
    tamanho() { const r = canvas.parentElement.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return; W = r.width; H = r.height; cam.aspect = W / H; cam.updateProjectionMatrix(); desloca(); R.setSize(W, H, false); const novo = !quadro; quadro = null; miraCamera(.016, novo); acorda() },
    liga(on) { if (on === ligada) return; ligada = on; if (on) { api.tamanho(); miraCamera(.016, true); acorda() } },
    // ponto da tela em cima de uma casa (para moedas e avisos)
    ponto(i) { if (i == null) v.set(0, TOPO, 0); else { const [x, z] = lugar(i); v.set(x, TOPO + .3, z) } v.applyMatrix4(cam.matrixWorldInverse); const atras = v.z > -.1; v.applyMatrix4(cam.projectionMatrix); if (atras) return [W / 2, H - 30]; return [Math.max(24, Math.min(W - 24, (v.x + 1) / 2 * W)), Math.max(24, Math.min(H - 24, (1 - v.y) / 2 * H))] },
    info: () => ({ chamadas: R.info.render.calls, tri: R.info.render.triangles, pr, sombra, terceira, rodando })
  };
  return api;
}
