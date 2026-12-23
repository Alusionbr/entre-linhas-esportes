// Gera o site em dist/. Uso: node build.mjs (sem dependências, Node 18 ou mais novo).
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { BASE, SITE_URL } from './src/config.mjs';
import { RAIZ, site, materias, clubes, esportesAtivos } from './src/dados.mjs';
import { todas, naoEncontrada } from './src/paginas.mjs';
import { esc, href } from './src/util.mjs';

const DIST = join(RAIZ, 'dist');
const grava = (rel, txt) => { const f = join(DIST, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, txt); };
const versao = createHash('sha1').update(readFileSync(join(RAIZ, 'css/site.css'))).update(readFileSync(join(RAIZ, 'js/site.js'))).digest('hex').slice(0, 8);

rmSync(DIST, { recursive: true, force: true });
const paginas = todas(versao);
for (const p of paginas) grava(join(p.path, 'index.html'), p.html);
grava('404.html', naoEncontrada(versao));
for (const pasta of ['css', 'js', 'img', 'fontes']) cpSync(join(RAIZ, pasta), join(DIST, pasta), { recursive: true });

grava('busca.json', JSON.stringify([
  ...materias.map((m) => ({ t: m.titulo, d: m.resumo, u: m.url, k: [m.esporte.nome, m.secao?.nome, ...m.clubes.map((c) => c.nome)].filter(Boolean).join(' '), g: 'Matérias' })),
  ...clubes.map((c) => ({ t: c.nome, d: `${c.serieA2026.pos}º no Brasileirão 2026`, u: c.url, k: `${c.sigla} ${c.cidade}`, g: 'Clubes' })),
  ...esportesAtivos.map((e) => ({ t: e.nome, d: e.desc, u: `/${e.slug}/`, k: '', g: 'Páginas' })),
  { t: 'Jogos', d: 'Resultados e agenda', u: '/jogos/', k: 'placar calendario tabela', g: 'Páginas' },
  { t: 'Raio-X da Série A', d: 'Ataque, defesa e classificação final', u: '/raio-x/', k: 'tabela classificacao brasileirao', g: 'Páginas' },
]));
grava('manifest.webmanifest', JSON.stringify({ name: site.nomeCompleto, short_name: site.nome, lang: 'pt-BR', start_url: href('/'), scope: href('/'), display: 'standalone', background_color: '#0b3d2e', theme_color: '#0b3d2e', icons: [{ src: href('/img/logo.png'), sizes: '192x192', type: 'image/png' }, { src: href('/img/logo-512.png'), sizes: '512x512', type: 'image/png' }] }));
grava('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(site.nomeCompleto)}</title><link>${SITE_URL}/</link><description>${esc(site.descricao)}</description><language>pt-BR</language>${materias.slice(0, 30).map((m) => `<item><title>${esc(m.titulo)}</title><link>${SITE_URL}${m.url}</link><guid>${SITE_URL}${m.url}</guid><pubDate>${new Date(m.data + 'T12:00:00Z').toUTCString()}</pubDate><description>${esc(m.resumo)}</description></item>`).join('')}</channel></rss>\n`);
grava('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas.map((p) => `<url><loc>${SITE_URL}${p.path}</loc>${p.data ? `<lastmod>${p.data}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
grava('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// Conferência: nenhum link interno quebrado e nenhum valor vazio no HTML.
const erros = [];
for (const p of [...paginas, { path: '/404.html', html: naoEncontrada(versao) }]) {
  if (/undefined|\[object Object\]|>NaN|null</.test(p.html)) erros.push(`${p.path}: valor vazio no HTML`);
  for (const [, u0] of p.html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#|data:)/.test(u0)) continue;
    const u = u0.split(/[#?]/)[0], alvo = join(DIST, u.slice(BASE.length));
    if (!u.startsWith(BASE + '/')) erros.push(`${p.path}: link fora do endereço base: ${u}`);
    else if (!existsSync(alvo) || (statSync(alvo).isDirectory() && !existsSync(join(alvo, 'index.html')))) erros.push(`${p.path}: link quebrado: ${u}`);
  }
}
if (erros.length) { console.error([...new Set(erros)].join('\n')); process.exit(1); }
console.log(`Pronto: ${paginas.length} páginas, ${materias.length} matérias, ${clubes.length} clubes (base "${BASE || '/'}").`);
