// Peças reutilizadas em várias páginas.
import { SITE_URL, COMPETICOES, ESPORTES } from './config.mjs';
import { site, redes, esportesAtivos, clubes, clube, vitrine, infoJogos } from './dados.mjs';
import { quadra } from './quadras.mjs';
import { esc, href, dataLonga, dataCurta, dataDia, diaSemana, maiuscula } from './util.mjs';

const icone = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="icone">${d}</svg>`;
const LUPA = icone('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>');
const TEMA = icone('<circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 0 0 0-16z" class="cheio"/>');
const FECHAR = icone('<path d="M5 5l14 14M19 5L5 19"/>');

export const facebook = redes.find((r) => r.nome === 'Facebook')?.url;

// Clube de fora da Série A: iniciais, para não confundir Real Madrid com Real Betis.
function iniciais(nome) {
  const p = nome.normalize('NFD').replace(/[^A-Za-z ]/g, '').split(' ').filter((x) => !/^(de|da|do|la)$/i.test(x));
  return (p.length > 1 ? p.slice(0, 3).map((x) => x[0]).join('') : p[0].slice(0, 3)).toUpperCase();
}

// Botão de futebol de mesa com as cores do clube. Não usa escudo.
export const botao = (c, classe = '') => c.cores
  ? `<svg class="botao ${classe}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="${c.cores[1]}"/><circle cx="50" cy="50" r="49" fill="none" stroke="#00000038" stroke-width="2"/><circle cx="50" cy="50" r="38" fill="${c.cores[0]}"/><circle cx="50" cy="50" r="33" fill="none" stroke="${c.cores[2]}" stroke-opacity=".28" stroke-width="1.5"/><text x="50" y="60" text-anchor="middle" fill="${c.cores[2]}">${c.sigla}</text></svg>`
  : `<svg class="botao ${classe}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#8b9a92"/><circle cx="50" cy="50" r="38" fill="#d9e2dc"/><text x="50" y="60" text-anchor="middle" fill="#24352d">${iniciais(c.nome)}</text></svg>`;
export const botaoDe = (nome, classe) => botao(clube(nome) ?? { nome }, classe);

export const capa = (m, { grande = false, ansiosa = false } = {}) => m.imagem
  ? `<img src="${href(`/img/${m.imagem}${grande ? '' : '-p'}.webp`)}" alt="" width="${grande ? 1200 : 640}" height="${grande ? 800 : 427}" style="object-position:${m.foco}"${ansiosa ? ' fetchpriority="high"' : ' loading="lazy"'}>`
  : `<span class="capa-quadra" style="--piso:${m.esporte.piso}">${quadra(m.esporte.slug, { jogada: true, margem: 0.1 })}</span>`;

const dia = (m) => `<time datetime="${m.data}">${dataLonga(m.data).replace(/ de \d{4}$/, '')}</time>`;
// Linha compacta: título à esquerda, foto pequena à direita.
export const linhaMateria = (m, nivel = 3) => `<li class="linha"><div><p class="onde" style="--piso:${m.esporte.piso}">${esc(m.secao && m.esporte.slug === 'futebol' ? m.secao.nome : m.esporte.nome)}</p><h${nivel}><a href="${href(m.url)}">${esc(m.titulo)}</a></h${nivel}><p class="miudo">${dia(m)}</p></div><div class="linha-foto">${capa(m)}</div></li>`;
export const lista = (ms, nivel) => `<ul class="linhas-materias">${ms.map((m) => linhaMateria(m, nivel)).join('')}</ul>`;
// Abas: sem JavaScript, os painéis aparecem um embaixo do outro.
export const abas = (rotulo, itens) => `<div class="abas" role="tablist" aria-label="${rotulo}" hidden>${itens.map(([id, nome], i) => `<button type="button" role="tab" id="aba-${id}" aria-controls="${id}" aria-selected="${i === 0}">${nome}</button>`).join('')}</div>
${itens.map(([id, nome, html]) => `<section class="painel" id="${id}" role="tabpanel" aria-labelledby="aba-${id}">${html}</section>`).join('\n')}`;

// ---------- Jogos ----------
export function linhaJogo(j, { mostraComp = true } = {}) {
  const v = j.gc > j.gf ? j.casa : j.gf > j.gc ? j.fora : j.vencedorPenaltis;
  const lado = (nome, classe) => { const c = clube(nome), n = esc(nome); return `<span class="lado ${classe}${v === nome ? ' venceu' : ''}">${c ? `<a href="${href(c.url)}">${n}</a>` : n}</span>`; };
  return `<li class="jogo" data-comp="${j.comp}" data-times="${esc(j.casa)}|${esc(j.fora)}">${lado(j.casa, 'mandante')}${botaoDe(j.casa)}<b class="placar"><span>${j.gc}</span><i>x</i><span>${j.gf}</span></b>${botaoDe(j.fora)}${lado(j.fora, 'visitante')}<span class="jogo-nota">${mostraComp ? COMPETICOES[j.comp] : ''}${j.vencedorPenaltis ? `${mostraComp ? '. ' : ''}${esc(j.vencedorPenaltis)} ${j.gc === j.gf ? 'venceu' : 'avançou'} nos pênaltis` : ''}</span></li>`;
}
export const porDia = (lista) => { const m = new Map(); for (const j of lista) m.set(j.data, [...(m.get(j.data) ?? []), j]); return [...m]; };
export const NOMES_RES = { V: 'Vitória', E: 'Empate', D: 'Derrota' };
export const forma = (c, n = 5) => `<ul class="forma" aria-label="Últimos ${n} jogos, do mais recente ao mais antigo">${c.jogos.slice(0, n).map((j) => `<li class="r-${j.res}" title="${NOMES_RES[j.res]}: ${esc(j.casa)} ${j.gc} x ${j.gf} ${esc(j.fora)}, ${dataCurta(j.data)}"><span class="so-leitor">${NOMES_RES[j.res]} contra ${esc(j.adv)}, </span><b aria-hidden="true">${j.res}</b></li>`).join('')}</ul>`;

const quando = (e) => e.ate ? `${dataCurta(e.data)} a ${dataCurta(e.ate)}` : `${dataCurta(e.data)}, ${e.hora ?? diaSemana(e.data)}`;
const piso = (slug) => ESPORTES.find((x) => x.slug === slug)?.piso;
export function evento(e) {
  return `<li class="evento" data-fim="${e.ate ?? e.data}" style="--piso:${piso(e.esporte)}"><p class="evento-quando">${quando(e)}</p><div><p class="evento-titulo">${esc(e.titulo)}</p><p class="miudo">${esc([e.comp, e.onde].filter(Boolean).join(', '))}</p></div></li>`;
}
// Cartão do jogo principal, com contagem regressiva.
export function cartaz(e, dias) {
  const [a, b] = e.titulo.split(' x ');
  return `<div class="cartaz" data-fim="${e.data}">${quadra('futebol', { margem: 0 })}<p class="cartaz-comp">${esc(e.comp)}</p>
<div class="cartaz-times"><span>${botaoDe(a)}<b>${esc(a)}</b></span><p class="cartaz-conta" data-contagem="${e.data}"><b>${dias}</b><span>${dias === 1 ? 'dia' : 'dias'}</span></p><span>${botaoDe(b)}<b>${esc(b)}</b></span></div>
<p class="cartaz-onde">${maiuscula(diaSemana(e.data))}, ${dataCurta(e.data)}, ${e.hora}${e.onde ? `. ${esc(e.onde)}` : ''}</p></div>`;
}

// ---------- Raio-X ----------
const sinal = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + '%';
export const textoAtaque = (c) => c.ataque === 0 ? 'Marca como a média' : `Marca ${Math.abs(c.ataque)}% ${c.ataque > 0 ? 'a mais' : 'a menos'} que a média`;
export const textoDefesa = (c) => c.defesa === 0 ? 'Sofre gols como a média' : `Sofre ${Math.abs(c.defesa)}% ${c.defesa > 0 ? 'a menos' : 'a mais'} que a média`;
export { sinal };
export const ficha = (c) => `<div class="ficha" data-ficha="${c.slug}">
<div class="ficha-topo">${botao(c)}<div><h3>${esc(c.nome)}</h3><p>${c.serieA2026.pos}º no Brasileirão 2026, com ${c.serieA2026.pts} pontos</p></div></div>
<dl><div><dt>Ataque</dt><dd>${sinal(c.ataque)}</dd><dd class="explica">${textoAtaque(c)}</dd></div><div><dt>Defesa</dt><dd>${sinal(c.defesa)}</dd><dd class="explica">${textoDefesa(c)}</dd></div></dl>
${forma(c)}
<p class="ficha-acoes"><a class="acao" href="${href(c.url)}">Abrir ${esc(c.nome)}</a><button type="button" class="acao-leve" data-time="${c.slug}" data-nome="${esc(c.nome)}" hidden>Meu time</button></p></div>`;

export const mesa = (inicial) => `<div class="mesa-grade" data-mesa>
<div class="mesa-caixa"><p class="eixo eixo-y">Defesa mais forte</p><div class="mesa" role="group" aria-label="Clubes da Série A por força de ataque e defesa">${quadra('futebol', { margem: 0 })}
${clubes.map((c) => `<a class="peca" href="${href(c.url)}" data-clube="${c.slug}" style="--x:${c.mesa[0]}%;--y:${c.mesa[1]}%;--xa:${c.mesaAlta[0]}%;--ya:${c.mesaAlta[1]}%" aria-label="${esc(c.nome)}: ${textoAtaque(c).toLowerCase()}; ${textoDefesa(c).toLowerCase()}">${botao(c)}</a>`).join('')}</div><p class="eixo eixo-x">Ataque mais forte</p></div>
<div class="mesa-ficha" aria-live="polite">${ficha(inicial)}</div>
${clubes.filter((c) => c !== inicial).map((c) => `<template data-de="${c.slug}">${ficha(c)}</template>`).join('')}</div>`;

export function vitrineHtml() {
  const itens = vitrine.itens.filter((i) => /^https:\/\//.test(i.link ?? ''));
  if (!itens.length) return '';
  return `<section class="faixa vitrine"><div class="caixa"><h2>Vitrine</h2><p class="meta">Publicidade. ${esc(vitrine.aviso)}</p><ul>${itens.map((i) => `<li><a href="${esc(i.link)}" target="_blank" rel="sponsored nofollow noopener">${i.imagem ? `<img src="${esc(i.imagem)}" alt="" loading="lazy">` : ''}<b>${esc(i.titulo)}</b><span>${esc(i.preco)}</span></a></li>`).join('')}</ul></div></section>`;
}

// ---------- Moldura ----------
const ICONES = {
  '/': icone('<path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z"/>'),
  '/ultimas/': icone('<path d="M4 5h16M4 10h16M4 15h10M4 20h10"/>'),
  '/jogos/': icone('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M12 5v14"/><circle cx="12" cy="12" r="3"/>'),
  '/raio-x/': icone('<circle cx="7" cy="16" r="3.2"/><circle cx="16.5" cy="7.5" r="3.2"/><circle cx="17" cy="17.5" r="2"/>'),
  '/clubes/': icone('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>'),
};
const MENU = [['/', 'Início'], ['/ultimas/', 'Matérias'], ['/jogos/', 'Jogos'], ['/raio-x/', 'Raio-X'], ['/clubes/', 'Clubes']];
export function pagina({ titulo, desc, path, corpo, atual = '', imagem = '', tipo = 'website', jsonld = [], noindex = false, versao = '' }) {
  const url = SITE_URL + path;
  const cheio = path === '/' ? `${site.nomeCompleto}: futebol e outros esportes` : `${titulo} | ${site.nome}`;
  const og = `${SITE_URL}/img/${imagem || 'capa-futebol'}-og.jpg`;
  const item = ([p, n]) => `<a href="${href(p)}"${atual === p ? ' aria-current="page"' : ''}>${n}</a>`;
  const guia = MENU.some(([p]) => p === atual) ? atual : esportesAtivos.some((e) => `/${e.slug}/` === atual) ? '/ultimas/' : '';
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(cheio)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#062a1f">
<link rel="icon" type="image/png" href="${href('/img/favicon.png')}">
<link rel="apple-touch-icon" href="${href('/img/logo.png')}">
<link rel="manifest" href="${href('/manifest.webmanifest')}">
<link rel="alternate" type="application/rss+xml" title="${esc(site.nomeCompleto)}" href="${href('/rss.xml')}">
<meta property="og:site_name" content="${esc(site.nomeCompleto)}">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="${tipo}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${href('/fontes/archivo.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${href('/css/site.css')}?v=${versao}">
<script>try{var t=localStorage.getItem('el-tema');if(t)document.documentElement.dataset.tema=t}catch(e){}</script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo"><div class="caixa">
<a class="marca" href="${href('/')}"><img src="${href('/img/logo.png')}" alt="" width="40" height="40"><span>${esc(site.nome)}</span></a>
<nav class="menu" aria-label="Principal">${esportesAtivos.map((e) => item([`/${e.slug}/`, e.nome])).join('')}<i aria-hidden="true"></i>${MENU.slice(2).map(item).join('')}</nav>
<div class="topo-acoes"><a class="meu-time" href="${href('/clubes/')}" data-meu-time hidden></a>
<button type="button" class="so-icone" data-abre-busca aria-label="Buscar">${LUPA}</button>
<button type="button" class="so-icone" data-tema-troca aria-label="Trocar entre tema claro e escuro">${TEMA}</button></div>
</div></header>
<main id="conteudo" tabindex="-1">
${corpo}
</main>
<footer class="rodape"><div class="caixa">
<nav aria-label="Redes sociais">${redes.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.nome)}</a>`).join('')}</nav>
<nav aria-label="Sobre o site">${[['/sobre/', 'Quem somos'], ['/contato/', 'Contato'], ['/correcoes/', 'Correções'], ['/privacidade/', 'Privacidade'], ['/rss.xml', 'RSS']].map(item).join('')}</nav>
<p>© ${new Date().getFullYear()} ${esc(site.nomeCompleto)}</p>
</div></footer>
<nav class="barra" aria-label="Seções">${MENU.map(([p, n]) => `<a href="${href(p)}"${guia === p ? ' aria-current="page"' : ''}>${ICONES[p]}<span>${n}</span></a>`).join('')}</nav>
<dialog class="busca" aria-label="Busca"><form method="dialog"><label for="campo-busca">Buscar matérias, clubes e páginas</label><div class="busca-linha"><input id="campo-busca" type="search" autocomplete="off" placeholder="Ex.: Palmeiras"><button class="so-icone" aria-label="Fechar busca">${FECHAR}</button></div></form><div class="busca-saida" aria-live="polite"></div></dialog>
<script src="${href('/js/site.js')}?v=${versao}" defer data-base="${href('')}"></script>
</body>
</html>
`;
}
