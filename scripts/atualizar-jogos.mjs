// Busca placares novos na ESPN e acrescenta em dados/jogos.json.
// Uso: node scripts/atualizar-jogos.mjs [AAAA-MM-DD início] [AAAA-MM-DD fim]
// Sem datas, vai do último dia gravado até hoje. Não mexe em clubes.json (força e classificação).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ARQ = join(dirname(fileURLToPath(import.meta.url)), '../dados/jogos.json');
const LIGAS = { brasileirao: 'bra.1', 'serie-b': 'bra.2', 'copa-do-brasil': 'bra.copa_do_brazil', libertadores: 'conmebol.libertadores', 'sul-americana': 'conmebol.sudamericana', champions: 'uefa.champions', 'premier-league': 'eng.1', 'la-liga': 'esp.1', 'serie-a-italia': 'ita.1' };
// A ESPN escreve alguns nomes de outro jeito. Acrescente aqui quando aparecer um nome novo para o mesmo clube.
const NOMES = { 'Red Bull Bragantino': 'Bragantino', 'Vasco da Gama': 'Vasco', 'Atletico Mineiro': 'Atlético-MG', 'Atlético Mineiro': 'Atlético-MG', 'Athletico Paranaense': 'Athletico-PR', 'Sao Paulo': 'São Paulo', Gremio: 'Grêmio', Vitoria: 'Vitória' };

const base = JSON.parse(readFileSync(ARQ, 'utf8'));
const brasilia = (d) => new Date(new Date(d).getTime() - 3 * 3600e3).toISOString();
const hoje = brasilia(Date.now()).slice(0, 10);
const [inicio = base.jogos.at(-1).data, fim = hoje] = process.argv.slice(2);
const chave = (j) => String(j.id);
const mapa = new Map(base.jogos.map((j) => [chave(j), j]));
let novos = 0, falhas = 0;

for (const [comp, liga] of Object.entries(LIGAS)) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${liga}/scoreboard?limit=500&lang=pt&region=br&dates=${inicio.replaceAll('-', '')}-${fim.replaceAll('-', '')}`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`resposta ${r.status}`);
    for (const e of (await r.json()).events ?? []) {
      const c = e.competitions?.[0];
      if (!c?.status?.type?.completed || !c.competitors) continue;
      const lado = (l) => c.competitors.find((x) => x.homeAway === l), a = lado('home'), b = lado('away');
      const nome = (x) => NOMES[x.team.displayName] ?? x.team.displayName;
      const gc = Number(a.score), gf = Number(b.score);
      if (!Number.isInteger(gc) || !Number.isInteger(gf)) continue;
      const quando = brasilia(e.date);
      const j = { id: String(e.id), comp, data: quando.slice(0, 10), hora: quando.slice(11, 16), casa: nome(a), fora: nome(b), gc, gf };
      if (a.shootoutScore != null && b.shootoutScore != null) { j.penaltis = true; j.vencedorPenaltis = a.shootoutScore > b.shootoutScore ? j.casa : j.fora; }
      if (!mapa.has(chave(j))) { mapa.set(chave(j), j); novos++; console.log(`${j.data} ${j.casa} ${gc} x ${gf} ${j.fora}`); }
    }
  } catch (erro) { falhas++; console.error(`${comp}: ${erro.message}`); }
}
if (falhas === Object.keys(LIGAS).length) { console.error('Nenhuma competição respondeu. Nada foi gravado.'); process.exit(1); }
base.jogos = [...mapa.values()].sort((x, y) => (x.data + (x.hora ?? '')).localeCompare(y.data + (y.hora ?? '')));
base.atualizado = hoje;
writeFileSync(ARQ, JSON.stringify(base, null, 1) + '\n');
console.log(`${novos} jogos novos, ${falhas} competições sem resposta. Confira os nomes dos times antes de publicar.`);
