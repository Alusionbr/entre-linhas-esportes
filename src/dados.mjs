// Lê matérias e dados e calcula o que as páginas usam.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESPORTES, SECOES } from './config.mjs';
import { blocos } from './markdown.mjs';
import { hoje, slugar } from './util.mjs';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const json = (p) => JSON.parse(readFileSync(join(RAIZ, 'dados', p), 'utf8'));
export const site = json('site.json');
export const redes = json('redes.json').filter((x) => x.ativo && x.url);
export const vitrine = json('vitrine.json');
const placares = json('jogos.json');
const base = json('clubes.json');
export const infoJogos = { atualizado: placares.atualizado, desde: placares.desde };
export const jogos = [...placares.jogos].reverse();
export const agenda = json('agenda.json').eventos
  .filter((e) => (e.ate ?? e.data) >= hoje())
  .sort((a, b) => (a.data + (a.hora ?? '')).localeCompare(b.data + (b.hora ?? '')));

// ---------- Clubes ----------
function resultado(j, nome) {
  if (j.gc === j.gf) return j.vencedorPenaltis ? (j.vencedorPenaltis === nome ? 'V' : 'D') : 'E';
  return (j.gc > j.gf) === (j.casa === nome) ? 'V' : 'D';
}
export const clubes = base.clubes.map((c) => {
  const meus = jogos.filter((j) => j.casa === c.nome || j.fora === c.nome).map((j) => ({ ...j, res: resultado(j, c.nome), adv: j.casa === c.nome ? j.fora : j.casa, emCasa: j.casa === c.nome }));
  const liga = meus.filter((j) => j.comp === 'brasileirao');
  const reta = liga.reduce((s, j) => {
    const [p, k] = j.emCasa ? [j.gc, j.gf] : [j.gf, j.gc];
    s.j++; s.gp += p; s.gc += k; s.pts += p > k ? 3 : p === k ? 1 : 0; return s;
  }, { j: 0, pts: 0, gp: 0, gc: 0 });
  return { ...c, url: `/clubes/${c.slug}/`, jogos: meus, reta,
    ataque: Math.round((Math.exp(c.forca.ataque) - 1) * 100), defesa: Math.round((1 - Math.exp(-c.forca.defesa)) * 100),
    proximos: agenda.filter((e) => e.esporte === 'futebol' && e.titulo.split(' x ').includes(c.nome)) };
});
export const clube = (nome) => clubes.find((c) => c.nome === nome);
export const atualizadoClubes = base.atualizado;

// Posição dos botões na mesa: ataque na horizontal, defesa na vertical, com um empurrão para não se sobreporem.
function espalha(largura, altura, diametro) {
  const faixa = (chave) => { const v = clubes.map((c) => c.forca[chave]); return [Math.min(...v), Math.max(...v)]; };
  const [a0, a1] = faixa('ataque'), [d0, d1] = faixa('defesa'), m = diametro * 0.95;
  const p = clubes.map((c) => ({ x: m + ((c.forca.ataque - a0) / (a1 - a0)) * (largura - 2 * m), y: altura - m - ((c.forca.defesa - d0) / (d1 - d0)) * (altura - 2 * m) }));
  for (let v = 0; v < 400; v++) for (let i = 0; i < p.length; i++) for (let k = i + 1; k < p.length; k++) {
    const dx = p[k].x - p[i].x || 0.01, dy = p[k].y - p[i].y || 0.01, d = Math.hypot(dx, dy), falta = diametro * 1.06 - d;
    if (falta > 0) { const f = falta / 2 / d; p[i].x -= dx * f; p[i].y -= dy * f; p[k].x += dx * f; p[k].y += dy * f; }
    for (const q of [p[i], p[k]]) { q.x = Math.min(largura - m * 0.6, Math.max(m * 0.6, q.x)); q.y = Math.min(altura - m * 0.6, Math.max(m * 0.6, q.y)); }
  }
  return p.map((q) => [+(q.x / largura * 100).toFixed(2), +(q.y / altura * 100).toFixed(2)]);
}
const larga = espalha(760, 500, 58), alta = espalha(340, 440, 45);
clubes.forEach((c, i) => { c.mesa = larga[i]; c.mesaAlta = alta[i]; });

// ---------- Matérias ----------
function lerMateria(arq) {
  const txt = readFileSync(join(RAIZ, 'conteudo/materias', arq), 'utf8').replace(/^\uFEFF/, '');
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`Cabeçalho ausente em ${arq}`);
  const f = {};
  for (const linha of m[1].split(/\r?\n/)) { const k = linha.match(/^([\w-]+):\s*(.*)$/); if (k) f[k[1]] = k[2].trim(); }
  for (const campo of ['titulo', 'esporte', 'data', 'resumo']) if (!f[campo]) throw new Error(`Campo "${campo}" ausente em ${arq}`);
  const esporte = ESPORTES.find((e) => e.slug === f.esporte);
  if (!esporte) throw new Error(`Esporte inválido em ${arq}: ${f.esporte}`);
  const secao = f.secao ? SECOES.find((s) => s.slug === f.secao) : null;
  if (f.secao && !secao) throw new Error(`Seção inválida em ${arq}: ${f.secao}`);
  const slug = arq.replace(/\.md$/, ''), corpo = blocos(m[2]);
  for (const nome of [f.imagem, ...corpo.filter((b) => b.tipo === 'img').map((b) => b.nome)].filter(Boolean))
    for (const fim of ['.webp', '-p.webp']) if (!existsSync(join(RAIZ, 'img', nome + fim))) throw new Error(`Imagem ausente: img/${nome}${fim} (${arq})`);
  const nomes = (f.clubes ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  for (const n of nomes) if (!clube(n)) throw new Error(`Clube desconhecido em ${arq}: ${n}`);
  return { slug, titulo: f.titulo.replace(/(\d) x (\d)/g, '$1\u00a0x\u00a0$2'), resumo: f.resumo, data: f.data, atualizado: f.atualizado, imagem: f.imagem, foco: f.foco ?? '50% 50%', credito: f.credito || 'Ilustração', esporte, secao, corpo,
    clubes: nomes.map(clube), url: `/${esporte.slug}/${slug}/`,
    fontes: (f.fontes ?? '').split(';').map((x) => x.trim()).filter(Boolean).map((x) => { const [nome, url] = x.split('|'); return { nome, url }; }),
    minutos: Math.max(1, Math.round(m[2].split(/\s+/).length / 200)) };
}
export const materias = readdirSync(join(RAIZ, 'conteudo/materias')).filter((a) => a.endsWith('.md')).map(lerMateria)
  .sort((a, b) => b.data.localeCompare(a.data) || (b.slug === site.destaque) - (a.slug === site.destaque) || slugar(a.titulo).localeCompare(slugar(b.titulo)));
export const esportesAtivos = ESPORTES.filter((e) => materias.some((m) => m.esporte === e));
export const secoesAtivas = SECOES.filter((s) => materias.some((m) => m.secao === s));
