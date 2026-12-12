// Gerador estático do portal "Entre Linhas Esportes". Sem dependências: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, cpSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');

// BASE_PATH="" serve na raiz (domínio próprio). Padrão: GitHub Pages de projeto.
const BASE = (process.env.BASE_PATH ?? '/entre-linhas-esportes').replace(/\/+$/, '');
const SITE_URL = (process.env.SITE_URL ?? 'https://alusionbr.github.io/entre-linhas-esportes').replace(/\/+$/, '');

const SECOES = [
  { slug: 'resultados', nome: 'Resultados', desc: 'Placares, jogos e o que está em campo no futebol brasileiro.' },
  { slug: 'polemicas', nome: 'Polêmicas', desc: 'Lances, decisões e debates que dividem o torcedor.' },
  { slug: 'mercado-da-bola', nome: 'Mercado da Bola', desc: 'Transferências, contratos e bastidores do mercado.' },
  { slug: 'historia', nome: 'História', desc: 'Datas, feitos e momentos que marcaram o futebol.' },
];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const site = readJson('data/site.json');
const vitrine = readJson('data/vitrine.json');
const social = readJson('data/social.json').filter((s) => s.ativo);

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = (path) => BASE + path;
const dataBR = (iso) => { const [a, m, d] = iso.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };

// ---------- Markdown simples ----------
function inline(s) {
  let t = esc(s);
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  return t;
}

// Retorna blocos: { tipo: 'h2'|'p'|'ul'|'quote', html }
function parseMd(src) {
  const blocos = [];
  let par = [], lista = [], cit = [];
  const flush = () => {
    if (par.length) blocos.push({ tipo: 'p', html: `<p>${inline(par.join(' '))}</p>` });
    if (lista.length) blocos.push({ tipo: 'ul', html: `<ul>${lista.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>` });
    if (cit.length) blocos.push({ tipo: 'quote', html: `<blockquote><p>${inline(cit.join(' '))}</p></blockquote>` });
    par = []; lista = []; cit = [];
  };
  for (const raw of src.split(/\r?\n/)) {
    const l = raw.trim();
    if (!l) { flush(); continue; }
    let m;
    if ((m = l.match(/^##\s+(.+)$/))) { flush(); blocos.push({ tipo: 'h2', html: `<h2>${inline(m[1])}</h2>` }); }
    else if ((m = l.match(/^-\s+(.+)$/))) { if (par.length || cit.length) flush(); lista.push(m[1]); }
    else if ((m = l.match(/^>\s?(.*)$/))) { if (par.length || lista.length) flush(); cit.push(m[1]); }
    else { if (lista.length || cit.length) flush(); par.push(l); }
  }
  flush();
  return blocos;
}

function parseArtigo(arquivo) {
  const txt = readFileSync(join(ROOT, 'content/artigos', arquivo), 'utf8').replace(/^\uFEFF/, '');
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`Front matter ausente em ${arquivo}`);
  const fm = {};
  for (const linha of m[1].split(/\r?\n/)) {
    const k = linha.match(/^([\w-]+):\s*(.*)$/);
    if (k) fm[k[1]] = k[2].trim().replace(/^["'](.*)["']$/, '$1');
  }
  for (const c of ['titulo', 'secao', 'data', 'resumo', 'imagem']) if (!fm[c]) throw new Error(`Campo "${c}" ausente em ${arquivo}`);
  const secao = SECOES.find((s) => s.slug === fm.secao);
  if (!secao) throw new Error(`Seção inválida em ${arquivo}: ${fm.secao}`);
  const slug = arquivo.replace(/\.md$/, '');
  const n = Math.max(1, parseInt(fm.imagens, 10) || 1);
  const cenas = Array.from({ length: n }, (_, i) => `${fm.imagem}-cena${i + 1}`);
  for (const c of cenas) for (const suf of ['', '-card']) {
    if (!existsSync(join(ROOT, 'img', `${c}${suf}.webp`))) throw new Error(`Imagem ausente: img/${c}${suf}.webp (${arquivo})`);
  }
  return { ...fm, slug, secao, cenas, blocos: parseMd(m[2]), url: `/${secao.slug}/${slug}/` };
}

// ---------- Componentes ----------
const adSlot = (nome, classe = '') =>
  `<div class="ad-slot ad-${nome}${classe ? ' ' + classe : ''}" data-ad-slot="${nome}" aria-hidden="true"><!-- AD SLOT: ${nome} — cole aqui o código do AdSense futuramente --></div>`;

const socialHtml = () => social.map((s) => s.url
  ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nome)}</a>`
  : `<span>${esc(s.nome)}</span>`).join('');

const cardImg = (a) => href(`/img/${a.cenas[0]}-card.webp`);

function card(a, destaque = false) {
  return `<article class="card${destaque ? ' card-destaque' : ''}">
  <a class="card-img" href="${href(a.url)}" tabindex="-1" aria-hidden="true"><img src="${cardImg(a)}" alt="" width="640" height="420" loading="${destaque ? 'eager' : 'lazy'}"></a>
  <div class="card-corpo">
    <a class="tag" href="${href('/' + a.secao.slug + '/')}">${esc(a.secao.nome)}</a>
    <h${destaque ? 1 : 3} class="card-titulo"><a href="${href(a.url)}">${esc(a.titulo)}</a></h${destaque ? 1 : 3}>
    <p class="card-resumo">${esc(a.resumo)}</p>
    <time datetime="${a.data}">${dataBR(a.data)}</time>
  </div>
</article>`;
}

function vitrineHtml() {
  const itens = vitrine.itens.map((i) => {
    const real = i.link && i.link !== '#';
    const attrs = real ? `href="${esc(i.link)}" target="_blank" rel="sponsored nofollow noopener"` : `href="#" aria-disabled="true"`;
    const midia = i.imagem
      ? `<img src="${esc(i.imagem)}" alt="" loading="lazy">`
      : `<span class="vit-emoji" aria-hidden="true">${esc(i.emoji || '🛍️')}</span>`;
    return `<li class="vit-item"><a ${attrs}>
      <span class="vit-midia">${midia}${i.exemplo ? '<span class="selo">EXEMPLO</span>' : ''}</span>
      <span class="vit-titulo">${esc(i.titulo)}</span>
      <span class="vit-preco">${esc(i.preco)}</span></a></li>`;
  }).join('');
  return `<section class="vitrine" aria-labelledby="vit-h">
  <h2 id="vit-h">Vitrine</h2>
  <p class="vit-aviso">${esc(vitrine.aviso)}</p>
  <ul class="vit-lista">${itens}</ul>
</section>`;
}

const NAV_INST = [['/sobre/', 'Sobre'], ['/contato/', 'Contato'], ['/politica-de-privacidade/', 'Política de Privacidade']];

function pagina({ titulo, desc, path, corpo, atual = '', og = {}, jsonld = null, semAside = false }) {
  const url = SITE_URL + path;
  const tituloFull = path === '/' ? `${site.nome} — Futebol brasileiro` : `${titulo} | ${site.nome}`;
  const img = og.imagem ? SITE_URL + og.imagem : '';
  const nav = SECOES.map((s) => `<a href="${href('/' + s.slug + '/')}"${atual === s.slug ? ' aria-current="page"' : ''}>${s.nome}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tituloFull)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0b3d2e">
<link rel="icon" type="image/svg+xml" href="${href('/favicon.svg')}">
<meta property="og:site_name" content="${esc(site.nome)}">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="${og.tipo || 'website'}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
${img ? `<meta property="og:image" content="${img}">\n` : ''}<meta name="twitter:card" content="${img ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(desc)}">
${img ? `<meta name="twitter:image" content="${img}">\n` : ''}<link rel="stylesheet" href="${href('/css/style.css')}">
<!-- ADSENSE: cole aqui o script do AdSense no futuro (veja o README) -->
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="wrap topo-in">
    <a class="marca" href="${href('/')}"><span class="marca-bola" aria-hidden="true">⚽</span><span class="marca-nome">Entre Linhas <b>Esportes</b></span></a>
  </div>
  <nav class="menu" aria-label="Seções"><div class="wrap menu-in">${nav}</div></nav>
</header>
<div class="wrap">${adSlot('header')}</div>
<div class="wrap layout">
<main id="conteudo">
${corpo}
</main>
${semAside ? '' : `<aside class="sidebar" aria-label="Publicidade">${adSlot('sidebar')}</aside>`}
</div>
<footer class="rodape">
  <div class="wrap rodape-in">
    <div><strong>${esc(site.nome)}</strong><p>${esc(site.descricao)}</p></div>
    <nav aria-label="Institucional"><h2>Institucional</h2>${NAV_INST.map(([p, n]) => `<a href="${href(p)}">${n}</a>`).join('')}</nav>
    <div class="rodape-redes"><h2>Redes</h2>${socialHtml()}</div>
  </div>
  <p class="wrap copy">© ${new Date().getFullYear()} ${esc(site.nome)}. Conteúdo ilustrado com imagens geradas por IA.</p>
</footer>
<script src="${href('/js/main.js')}" defer></script>
</body>
</html>
`;
}

// ---------- Escrita ----------
const paginasGeradas = [];
function escreve(rel, conteudo) {
  const f = join(DIST, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, conteudo);
}
function escrevePagina(path, html) {
  escreve(join(path, 'index.html'), html);
  paginasGeradas.push(path);
}

// ---------- Build ----------
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

const artigos = readdirSync(join(ROOT, 'content/artigos')).filter((f) => f.endsWith('.md')).sort().map(parseArtigo);
artigos.sort((a, b) => (b.data.localeCompare(a.data)) || ((b.slug === site.destaque) - (a.slug === site.destaque)) || a.slug.localeCompare(b.slug));

// Home
{
  const [dest, ...resto] = artigos;
  const ultimos = resto.slice(0, 6);
  const porSecao = SECOES.map((s) => {
    const lista = artigos.filter((a) => a.secao.slug === s.slug).slice(0, 3);
    if (!lista.length) return '';
    return `<section class="bloco" aria-labelledby="h-${s.slug}">
  <div class="bloco-topo"><h2 id="h-${s.slug}">${s.nome}</h2><a href="${href('/' + s.slug + '/')}">Ver tudo</a></div>
  <div class="grade grade-3">${lista.map((a) => card(a)).join('')}</div></section>`;
  }).join('\n');
  const corpo = `${dest ? card(dest, true) : ''}
<section class="bloco" aria-labelledby="h-ult"><div class="bloco-topo"><h2 id="h-ult">Últimas notícias</h2></div>
<div class="grade grade-3">${ultimos.map((a) => card(a)).join('')}</div></section>
${vitrineHtml()}
${porSecao}`;
  escrevePagina('/', pagina({
    titulo: site.nome, desc: site.descricao, path: '/', corpo,
    og: { imagem: dest ? `/img/${dest.cenas[0]}-card.webp` : '' },
  }));
}

// Seções
for (const s of SECOES) {
  const lista = artigos.filter((a) => a.secao.slug === s.slug);
  const corpo = `<header class="pag-topo"><h1>${s.nome}</h1><p>${esc(s.desc)}</p></header>
${lista.length ? `<div class="grade grade-3">${lista.map((a) => card(a)).join('')}</div>` : '<p>Ainda não há matérias nesta seção.</p>'}`;
  escrevePagina(`/${s.slug}/`, pagina({
    titulo: s.nome, desc: s.desc, path: `/${s.slug}/`, corpo, atual: s.slug,
    og: { imagem: lista[0] ? `/img/${lista[0].cenas[0]}-card.webp` : '' },
  }));
}

// Artigos
for (const a of artigos) {
  const url = SITE_URL + a.url;
  const heroCard = `/img/${a.cenas[0]}-card.webp`;
  const alt = `Ilustração relacionada à matéria: ${a.titulo}`;
  const fig = (cena, i, legenda) => `<figure class="${i === 0 ? 'fig-topo' : 'fig-meio'}"><img src="${href(`/img/${cena}.webp`)}" alt="${esc(alt)}" width="720" height="1280" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>${legenda ? '<figcaption>Ilustração gerada por IA</figcaption>' : ''}</figure>`;

  // distribui cenas 2..n ao final das seções (##)
  const extras = a.cenas.slice(1);
  const nH2 = a.blocos.filter((b) => b.tipo === 'h2').length;
  const porSec = new Map(); // índice da seção (0 = antes do 1º ##, 1.. = após cada ##) -> figuras
  extras.forEach((c, e) => {
    const idx = nH2 ? Math.min(nH2, 1 + Math.floor((e * nH2) / extras.length)) : 0;
    porSec.set(idx, [...(porSec.get(idx) || []), fig(c, e + 1, true)]);
  });
  let sec = 0, naoTit = 0, saida = '';
  const flushFig = () => { saida += (porSec.get(sec) || []).join(''); };
  for (const b of a.blocos) {
    if (b.tipo === 'h2') { flushFig(); sec++; }
    saida += b.html;
    if (b.tipo !== 'h2' && ++naoTit === 2) saida += adSlot('artigo');
  }
  flushFig();

  const rel = [...artigos.filter((x) => x !== a && x.secao === a.secao), ...artigos.filter((x) => x !== a && x.secao !== a.secao)].slice(0, 3);
  const txtCompart = `${a.titulo} ${url}`;
  const corpo = `<article class="artigo">
<header class="art-topo">
  <a class="tag" href="${href('/' + a.secao.slug + '/')}">${esc(a.secao.nome)}</a>
  <h1>${esc(a.titulo)}</h1>
  <p class="art-resumo">${esc(a.resumo)}</p>
  <p class="art-data">Publicado em <time datetime="${a.data}">${dataBR(a.data)}</time></p>
</header>
${fig(a.cenas[0], 0, true)}
<div class="art-corpo">${saida}</div>
<div class="compartilhar"><strong>Compartilhe:</strong>
  <a href="https://wa.me/?text=${encodeURIComponent(txtCompart)}" target="_blank" rel="noopener">WhatsApp</a>
  <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">Facebook</a>
  <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(a.titulo)}&amp;url=${encodeURIComponent(url)}" target="_blank" rel="noopener">X</a>
  <button type="button" data-copy="${esc(url)}" hidden>Copiar link</button>
</div>
</article>
${vitrineHtml()}
<section class="bloco" aria-labelledby="h-rel"><div class="bloco-topo"><h2 id="h-rel">Leia também</h2></div>
<div class="grade grade-3">${rel.map((x) => card(x)).join('')}</div></section>`;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'NewsArticle',
    headline: a.titulo, description: a.resumo, inLanguage: 'pt-BR',
    datePublished: a.data, dateModified: a.data, articleSection: a.secao.nome,
    image: [SITE_URL + heroCard], mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Organization', name: site.nome },
    publisher: { '@type': 'Organization', name: site.nome, logo: { '@type': 'ImageObject', url: SITE_URL + '/favicon.svg' } },
  };
  escrevePagina(a.url, pagina({
    titulo: a.titulo, desc: a.resumo, path: a.url, corpo, atual: a.secao.slug,
    og: { imagem: heroCard, tipo: 'article' }, jsonld,
  }));
}

// Institucionais
const redesLista = `<ul>${social.map((s) => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nome)}</a>` : esc(s.nome)}</li>`).join('')}</ul>`;
const inst = {
  '/sobre/': ['Sobre', 'Conheça o Entre Linhas Esportes, portal de notícias de futebol brasileiro.', `
<p>O <strong>Entre Linhas Esportes</strong> é um portal de notícias de futebol brasileiro. Contamos o que aconteceu em campo, nos bastidores do mercado da bola, nas polêmicas que dividem o torcedor e nas datas que fazem a história do esporte.</p>
<h2>Como produzimos</h2>
<p>As notícias são apuradas em fontes de imprensa, sempre citadas no texto, como ge, ESPN e Estadão. Os textos resumem e contextualizam o que foi publicado por elas.</p>
<p>O conteúdo é <strong>ilustrado com imagens geradas por inteligência artificial</strong>. Elas são artísticas, não são fotografias dos fatos, e vêm identificadas com a legenda “Ilustração gerada por IA”.</p>
<h2>Correções</h2>
<p>Se encontrar algum erro, avise pelos nossos canais na página de <a href="${href('/contato/')}">contato</a>. Matérias de jogos em andamento podem ser atualizadas depois, e isso é avisado no próprio texto.</p>`],
  '/contato/': ['Contato', 'Fale com o Entre Linhas Esportes.', `
<p>E-mail de contato: <strong>${esc(site.emailContato)}</strong></p>
<p class="aviso">Em breve divulgaremos aqui um e-mail de contato. Enquanto isso, fale com a gente pelas redes sociais.</p>
<h2>Redes sociais</h2>
${redesLista}`],
  '/politica-de-privacidade/': ['Política de Privacidade', 'Como o Entre Linhas Esportes trata dados, cookies e publicidade, em conformidade com a LGPD.', `
<p>Esta política explica como o <strong>${esc(site.nome)}</strong> trata informações dos visitantes, em conformidade com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).</p>
<h2>Dados que o site coleta</h2>
<p>O site <strong>não possui cadastro, login, comentários nem formulários</strong> e não coleta dados pessoais diretamente. Não pedimos nome, e-mail ou qualquer outra informação.</p>
<h2>Cookies</h2>
<p>O site, por si só, não usa cookies de rastreamento. Serviços de terceiros usados no futuro (veja abaixo) ou a hospedagem podem registrar dados técnicos, como endereço IP, navegador e páginas acessadas, e usar cookies. Você pode bloquear ou apagar cookies nas configurações do seu navegador.</p>
<h2>Publicidade de terceiros e Google AdSense</h2>
<p>O site <strong>poderá</strong> exibir anúncios de terceiros, como o Google AdSense. Se isso acontecer, o Google e outros fornecedores poderão usar cookies para exibir anúncios com base nas suas visitas a este e a outros sites. Você pode gerenciar a personalização de anúncios em <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a>. Esta política será atualizada antes do início da veiculação.</p>
<h2>Links de afiliados</h2>
<p>O site <strong>poderá</strong> trazer links de afiliados, como os da Shopee. Se você comprar por um desses links, podemos receber uma comissão, sem custo extra para você. Esses links são identificados e usam <code>rel="sponsored"</code>. A compra é feita no site da loja, que tem política de privacidade própria.</p>
<h2>Links e redes externas</h2>
<p>Ao clicar em links para outros sites ou redes sociais (como YouTube) ou nos botões de compartilhamento, você passa a seguir as regras de privacidade desses serviços.</p>
<h2>Seus direitos</h2>
<p>Pela LGPD, você pode solicitar acesso, correção ou exclusão de dados pessoais que eventualmente tratemos. Use a página de <a href="${href('/contato/')}">contato</a>.</p>
<h2>Alterações</h2>
<p>Esta política pode ser atualizada a qualquer momento. A versão vigente é sempre a publicada nesta página.</p>`],
};
for (const [path, [titulo, desc, html]] of Object.entries(inst)) {
  escrevePagina(path, pagina({
    titulo, desc, path,
    corpo: `<div class="texto"><h1>${titulo}</h1>${html}</div>`, semAside: true,
  }));
}

// 404
escreve('404.html', pagina({
  titulo: 'Página não encontrada', desc: 'A página que você procura não existe.', path: '/404.html', semAside: true,
  corpo: `<div class="texto"><h1>Página não encontrada</h1><p>Esse lance foi para fora. Volte para a <a href="${href('/')}">página inicial</a> ou escolha uma seção no menu.</p></div>`,
}).replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"'));

// sitemap, robots, favicon, assets
const urls = paginasGeradas.map((p) => {
  const art = artigos.find((a) => a.url === p);
  return `  <url><loc>${SITE_URL}${p}</loc>${art ? `<lastmod>${art.data}</lastmod>` : ''}</url>`;
}).join('\n');
escreve('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
escreve('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
escreve('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0b3d2e"/><circle cx="32" cy="32" r="16" fill="none" stroke="#f2b705" stroke-width="5"/><path d="M14 46 50 18" stroke="#f2b705" stroke-width="5" stroke-linecap="round"/></svg>\n`);
cpSync(join(ROOT, 'css'), join(DIST, 'css'), { recursive: true });
cpSync(join(ROOT, 'js'), join(DIST, 'js'), { recursive: true });
cpSync(join(ROOT, 'img'), join(DIST, 'img'), { recursive: true });

// ---------- Verificação ----------
const erros = [];
const htmls = [...paginasGeradas.map((p) => join(DIST, p, 'index.html')), join(DIST, '404.html')];
for (const f of htmls) {
  const h = readFileSync(f, 'utf8');
  if (/undefined|\[object Object\]|NaN/.test(h)) erros.push(`${f}: contém "undefined"/NaN`);
  for (const m of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    let u = m[1];
    if (/^(https?:|mailto:|#|data:)/.test(u)) continue;
    u = u.split('#')[0].split('?')[0];
    if (BASE && !u.startsWith(BASE + '/')) { erros.push(`${f}: link fora do base path: ${u}`); continue; }
    const rel = u.slice(BASE.length);
    const alvo = join(DIST, rel);
    const ok = existsSync(alvo) && (statSync(alvo).isFile() || existsSync(join(alvo, 'index.html')));
    if (!ok) erros.push(`${f}: link quebrado: ${u}`);
  }
}
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
console.log(`OK: ${artigos.length} artigos, ${htmls.length} páginas HTML em dist/ (BASE="${BASE}")`);
