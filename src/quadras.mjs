// As linhas de cada esporte, em medidas oficiais (1 metro = 10 unidades na maioria).
// É o elemento visual do site: capa das matérias sem foto, topo das editorias e abertura da home.
const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const r = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const l = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}"/>`;
const espelha = (miolo, largura) => `${miolo}<g transform="translate(${largura} 0) scale(-1 1)">${miolo}</g>`;

function futebol() {
  const lado = r(0, 138.5, 165, 403) + r(0, 248.5, 55, 183) + `<circle cx="110" cy="340" r="4" class="ponto"/><path d="M165 267A91.5 91.5 0 0 1 165 413"/><path d="M0 10A10 10 0 0 0 10 0M0 670A10 10 0 0 1 10 680"/>`;
  return { w: 1050, h: 680, linhas: r(0, 0, 1050, 680) + l(525, 0, 525, 680) + c(525, 340, 91.5) + '<circle cx="525" cy="340" r="5" class="ponto"/>' + espelha(lado, 1050),
    jogada: '<path class="corrida" d="M560 520C680 500 760 430 800 330"/><path class="passe" d="M800 330L935 300"/><circle class="bola" cx="935" cy="300" r="11"/>' };
}
function basquete() {
  const lado = r(0, 101, 116, 98) + `<path d="M116 114A36 36 0 0 1 116 186"/><path d="M0 18H59.8A135 135 0 0 1 59.8 282H0" transform="translate(0 0)"/>` + c(31.5, 150, 5) + l(24, 132, 24, 168);
  return { w: 560, h: 300, linhas: r(0, 0, 560, 300) + l(280, 0, 280, 300) + c(280, 150, 36) + espelha(lado, 560),
    jogada: '<path class="corrida" d="M318 214C380 250 420 235 440 208"/><path class="passe" d="M440 208Q480 60 528 150"/><circle class="bola" cx="440" cy="208" r="7"/>' };
}
function volei() {
  return { w: 720, h: 360, linhas: r(0, 0, 720, 360) + `<path class="rede" d="M360 -22V382"/>` + l(240, 0, 240, 360) + l(480, 0, 480, 360),
    jogada: '<path class="corrida" d="M150 280C220 270 280 220 325 150"/><path class="passe" d="M325 150Q440 60 600 290"/><circle class="bola" cx="325" cy="150" r="9"/>' };
}
function tenis() {
  return { w: 951, h: 439, linhas: r(0, 0, 951, 439) + l(0, 55, 951, 55) + l(0, 384, 951, 384) + l(219.5, 55, 219.5, 384) + l(731.5, 55, 731.5, 384) + l(219.5, 219.5, 731.5, 219.5) + `<path class="rede" d="M475.5 -26V465"/>` + l(0, 219.5, 10, 219.5) + l(941, 219.5, 951, 219.5),
    jogada: '<path class="passe" d="M10 260L690 90"/><path class="passe" d="M690 90Q860 60 930 40"/><circle class="bola" cx="690" cy="90" r="10"/>' };
}
function automobilismo() {
  const vaga = (x, y) => `<path d="M${x - 62} ${y}H${x}V${y + 62}H${x - 62}"/>`;
  let grid = ''; for (let i = 0; i < 8; i++) grid += vaga(760 - i * 92, i % 2 ? 236 : 104);
  let xadrez = ''; for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) xadrez += `<rect class="ponto" x="${830 + j * 14}" y="${60 + i * 14}" width="14" height="14"/>`;
  return { w: 1000, h: 400, linhas: l(-400, 60, 1400, 60) + l(-400, 340, 1400, 340) + grid + xadrez,
    jogada: '<path class="corrida" d="M768 135C860 135 900 190 1000 190"/><path class="passe" d="M676 267C800 267 880 250 1000 246"/>' };
}
const MODELOS = { futebol, basquete, volei, tenis, automobilismo };

// opcoes: margem (respiro em volta), jogada (setas da prancheta), classe
export function quadra(esporte, { margem = 0.06, jogada = false, classe = '' } = {}) {
  const q = (MODELOS[esporte] ?? futebol)();
  const mx = q.w * margem, my = q.h * margem;
  return `<svg class="quadra ${classe}" viewBox="${-mx} ${-my} ${q.w + 2 * mx} ${q.h + 2 * my}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><g class="linhas">${q.linhas}</g>${jogada ? `<g class="jogada">${q.jogada}</g>` : ''}</svg>`;
}
