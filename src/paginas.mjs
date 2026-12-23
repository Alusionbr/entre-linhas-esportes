// Monta cada página do site. Devolve uma lista de { path, html, data? }.
import { SITE_URL, SECOES, COMPETICOES, DESTINOS } from './config.mjs';
import { site, redes, materias, esportesAtivos, secoesAtivas, clubes, clube, jogos, agenda, infoJogos, atualizadoClubes } from './dados.mjs';
import { quadra } from './quadras.mjs';
import { inline } from './markdown.mjs';
import { esc, href, dataLonga, dataCurta, dataDia, diasAte, maiuscula } from './util.mjs';
import { pagina, chamada, capa, linhaJogo, porDia, forma, evento, mesa, botao, vitrineHtml, facebook, sinal, NOMES_RES } from './pecas.mjs';

const daAba = (e) => materias.filter((m) => m.esporte === e);
const trilha = (itens) => `<nav class="trilha" aria-label="Você está em">${itens.map(([p, n]) => `<a href="${href(p)}">${esc(n)}</a>`).join('<span aria-hidden="true">/</span>')}</nav>`;
const migalhas = (itens) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: itens.map(([p, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE_URL + p })) });
const convite = () => facebook ? `<section class="convite"><div class="caixa"><h2>A resenha continua no Facebook</h2><p>Dê sua opinião nas perguntas do dia e veja os vídeos da página.</p><a class="acao" href="${esc(facebook)}" target="_blank" rel="noopener">Seguir o Entre Linhas</a></div></section>` : '';
const topoQuadra = (e, titulo, texto, extra = '') => `<header class="topo-quadra" style="--piso:${e.piso}">${quadra(e.slug, { margem: 0.02 })}<div class="caixa"><h1>${esc(titulo)}</h1><p>${esc(texto)}</p>${extra}</div></header>`;

function home(v) {
  const dest = materias.find((m) => m.slug === site.destaque) ?? materias[0];
  const futebol = materias.filter((m) => m.esporte.slug === 'futebol' && m !== dest);
  const recentes = futebol.slice(0, 5), usadas = new Set([dest, ...recentes]);
  const outros = esportesAtivos.filter((e) => e.slug !== 'futebol').map((e) => [e, daAba(e)[0]]);
  const resto = futebol.filter((m) => !usadas.has(m)).slice(0, 4);
  const jogo = agenda.find((e) => e.comp === 'Supercopa Rei') ?? agenda.find((e) => e.esporte === 'futebol');
  const dias = jogo && diasAte(jogo.data);
  const corpo = `<section class="abertura">
<div class="abertura-foto">${capa(dest, { grande: true, ansiosa: true })}</div>
<div class="abertura-texto"><h1><a href="${href(dest.url)}">${esc(dest.titulo)}</a></h1><p>${esc(dest.resumo)}</p></div>
<div class="abertura-linhas" aria-hidden="true"></div>
${jogo ? `<p class="centro" data-contagem="${jogo.data}"><b>${dias}</b><span class="centro-dias">${dias === 1 ? 'dia para' : 'dias para'}</span><span>${esc(jogo.titulo)}</span></p>` : ''}
${dest.credito.startsWith('Foto') ? `<p class="abertura-credito">${esc(dest.credito)}</p>` : ''}
</section>
<section class="proximos" aria-labelledby="h-agenda"><div class="caixa"><div class="cabeca"><h2 id="h-agenda">Próximos jogos e provas</h2><a href="${href('/jogos/')}">Agenda completa e resultados</a></div>
<ul class="trilho" tabindex="0" aria-label="Próximos eventos">${agenda.slice(0, 14).map(evento).join('')}</ul></div></section>
<section class="caixa bloco" aria-labelledby="h-fut"><div class="cabeca"><h2 id="h-fut">Futebol</h2><a href="${href('/futebol/')}">Tudo de futebol</a></div>
<div class="manchetes">${recentes.map((m, i) => chamada(m, { resumo: i === 0, classe: i === 0 ? 'principal' : 'lado-a-lado' })).join('')}</div></section>
<section class="pisos" aria-label="Outros esportes">${outros.map(([e, m]) => `<article class="piso" style="--piso:${e.piso}">${quadra(e.slug, { jogada: true, margem: 0.08 })}<div class="piso-texto"><h2><a href="${href(`/${e.slug}/`)}">${esc(e.nome)}</a></h2><h3><a href="${href(m.url)}">${esc(m.titulo)}</a></h3></div></article>`).join('')}</section>
<section class="campo-raiox" aria-labelledby="h-rx"><div class="caixa"><h2 id="h-rx">Raio-X da Série A</h2><p class="intro">Quanto mais à direita, melhor o ataque. Quanto mais alto, melhor a defesa. Toque em um botão para abrir a ficha do clube.</p>${mesa(clubes[0])}<p class="nota">Cálculo do Quantum Futebol sobre os jogos do Brasileirão, atualizado em ${dataLonga(atualizadoClubes)}. <a href="${href('/raio-x/')}">Entenda a conta e veja a tabela</a></p></div></section>
${resto.length ? `<section class="caixa bloco" aria-labelledby="h-mais"><div class="cabeca"><h2 id="h-mais">Para ler com calma</h2><a href="${href('/ultimas/')}">Todas as matérias</a></div><div class="${resto.length === 4 ? 'grade-4' : 'grade-3'}">${resto.map((m) => chamada(m)).join('')}</div></section>` : ''}
${vitrineHtml()}${convite()}`;
  const org = { '@context': 'https://schema.org', '@type': 'NewsMediaOrganization', name: site.nomeCompleto, url: SITE_URL + '/', logo: SITE_URL + '/img/logo-512.png', sameAs: redes.map((r) => r.url) };
  return { path: '/', html: pagina({ titulo: site.nomeCompleto, desc: site.descricao, path: '/', corpo, imagem: dest.imagem, jsonld: [org], versao: v }) };
}

function paginaEsporte(e, v) {
  const lista = daAba(e), p = `/${e.slug}/`, prox = agenda.filter((x) => x.esporte === e.slug);
  const abas = e.slug === 'futebol' ? `<nav class="abas" aria-label="Editorias de futebol">${secoesAtivas.map((s) => `<a href="${href(`/futebol/${s.slug}/`)}">${s.nome}</a>`).join('')}</nav>` : '';
  const [um, ...mais] = lista;
  const corpo = `${topoQuadra(e, e.nome, e.desc, abas)}
<div class="caixa bloco ${prox.length ? 'com-lateral' : ''}"><div>${chamada(um, { nivel: 2, resumo: true, classe: 'principal' })}${mais.length ? `<div class="grade-2">${mais.map((m) => chamada(m, { nivel: 2 })).join('')}</div>` : ''}</div>
${prox.length ? `<aside><h2>Próximas datas</h2><ul class="datas">${prox.slice(0, 10).map(evento).join('')}</ul></aside>` : ''}</div>${convite()}`;
  return { path: p, html: pagina({ titulo: e.nome, desc: e.desc, path: p, corpo, atual: p, imagem: um.imagem || `capa-${e.slug}`, jsonld: [migalhas([['/', 'Início'], [p, e.nome]])], versao: v }) };
}
function paginaSecao(s, v) {
  const lista = materias.filter((m) => m.secao === s), p = `/futebol/${s.slug}/`, e = esportesAtivos.find((x) => x.slug === 'futebol');
  const abas = `<nav class="abas" aria-label="Editorias de futebol">${secoesAtivas.map((x) => `<a href="${href(`/futebol/${x.slug}/`)}"${x === s ? ' aria-current="page"' : ''}>${x.nome}</a>`).join('')}</nav>`;
  const corpo = `${topoQuadra(e, s.nome, s.desc, abas)}<div class="caixa bloco"><div class="grade-3">${lista.map((m) => chamada(m, { nivel: 2, resumo: true })).join('')}</div></div>${convite()}`;
  return { path: p, html: pagina({ titulo: s.nome, desc: s.desc, path: p, corpo, atual: '/futebol/', imagem: lista[0].imagem, versao: v }) };
}
function ultimas(v) {
  const corpo = `<div class="caixa bloco"><h1 class="titulo-pagina">Todas as matérias</h1><div class="grade-3">${materias.map((m) => chamada(m, { nivel: 2, resumo: true })).join('')}</div></div>`;
  return { path: '/ultimas/', html: pagina({ titulo: 'Todas as matérias', desc: 'Tudo o que o Entre Linhas publicou, do mais novo ao mais antigo.', path: '/ultimas/', corpo, versao: v }) };
}

function materia(m, v) {
  const url = SITE_URL + m.url, ultimo = m.corpo.at(-1), pergunta = ultimo?.tipo === 'quote' ? ultimo : null;
  const texto = m.corpo.filter((b) => b !== pergunta).map((b) => ({
    h2: () => `<h2>${inline(b.linhas[0])}</h2>`, p: () => `<p>${inline(b.linhas.join(' '))}</p>`,
    ul: () => `<ul>${b.linhas.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`,
    quote: () => `<p class="aviso">${inline(b.linhas.join(' '))}</p>`,
    img: () => `<figure><img src="${href(`/img/${b.nome}.webp`)}" alt="${esc(b.legenda)}" width="1200" height="800" loading="lazy"><figcaption>${esc(b.legenda)}. ${esc(b.credito)}</figcaption></figure>`,
  })[b.tipo]()).join('\n');
  const parente = (x) => (x.esporte === m.esporte ? 2 : 0) + (m.secao && x.secao === m.secao ? 1 : 0) + x.clubes.filter((c) => m.clubes.includes(c)).length * 2;
  const rel = materias.filter((x) => x !== m).map((x) => [parente(x), x]).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]);
  const caminho = [[`/${m.esporte.slug}/`, m.esporte.nome], ...(m.secao ? [[`/futebol/${m.secao.slug}/`, m.secao.nome]] : [])];
  const t = encodeURIComponent(m.titulo), u = encodeURIComponent(url);
  const corpo = `<article class="materia"><div class="leitura" aria-hidden="true"></div>
<header class="caixa materia-topo">${trilha(caminho)}<h1>${esc(m.titulo)}</h1><p class="linha-fina">${esc(m.resumo)}</p>
<p class="meta">Redação Entre Linhas, <time datetime="${m.data}">${dataLonga(m.data)}</time>${m.atualizado ? `, atualizada em <time datetime="${m.atualizado}">${dataLonga(m.atualizado)}</time>` : ''}. Leitura de ${m.minutos} min</p></header>
<figure class="caixa materia-capa">${capa(m, { grande: true, ansiosa: true })}${m.imagem ? `<figcaption>${esc(m.credito)}</figcaption>` : ''}</figure>
<div class="caixa materia-grade"><div class="texto">${texto}
${pergunta ? `<div class="pergunta"><p>${inline(pergunta.linhas.join(' '))}</p>${facebook ? `<a class="acao" href="${esc(facebook)}" target="_blank" rel="noopener">Responder no Facebook</a>` : ''}</div>` : ''}
<div class="compartilhar"><h2>Compartilhar</h2><a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a href="https://twitter.com/intent/tweet?text=${t}&amp;url=${u}" target="_blank" rel="noopener">X</a><button type="button" data-copia="${esc(url)}" hidden>Copiar link</button></div>
${m.fontes.length ? `<div class="fontes"><h2>Fontes</h2><ul>${m.fontes.map((f) => `<li>${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome)}</a>` : esc(f.nome)}</li>`).join('')}</ul></div>` : ''}</div>
${m.clubes.length ? `<aside class="citados"><h2>Clubes nesta matéria</h2><ul>${m.clubes.slice(0, 6).map((c) => `<li><a href="${href(c.url)}">${botao(c)}<span><b>${esc(c.nome)}</b>${c.serieA2026.pos}º no Brasileirão 2026</span></a>${forma(c)}</li>`).join('')}</ul></aside>` : ''}</div></article>
${vitrineHtml()}<section class="caixa bloco" aria-labelledby="h-rel"><div class="cabeca"><h2 id="h-rel">Leia também</h2></div><div class="grade-3">${rel.map((x) => chamada(x)).join('')}</div></section>`;
  const img = m.imagem || `capa-${m.esporte.slug}`;
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: m.titulo, description: m.resumo, inLanguage: 'pt-BR', datePublished: m.data, dateModified: m.atualizado ?? m.data, articleSection: m.esporte.nome, image: [`${SITE_URL}/img/${img}-og.jpg`], mainEntityOfPage: url, author: { '@type': 'Organization', name: site.nomeCompleto, url: SITE_URL + '/sobre/' }, publisher: { '@type': 'Organization', name: site.nomeCompleto, logo: { '@type': 'ImageObject', url: SITE_URL + '/img/logo-512.png' } } };
  return { path: m.url, data: m.atualizado ?? m.data, html: pagina({ titulo: m.titulo, desc: m.resumo, path: m.url, corpo, atual: `/${m.esporte.slug}/`, imagem: img, tipo: 'article', jsonld: [ld, migalhas([['/', 'Início'], ...caminho, [m.url, m.titulo]])], versao: v }) };
}

function paginaJogos(v) {
  const comps = Object.keys(COMPETICOES).filter((k) => jogos.some((j) => j.comp === k));
  const porEsporte = esportesAtivos.map((e) => [e, agenda.filter((x) => x.esporte === e.slug)]).filter((x) => x[1].length);
  const times = [...new Set(jogos.flatMap((j) => [j.casa, j.fora]))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const corpo = `<div class="caixa bloco central"><h1 class="titulo-pagina">Jogos</h1>
<div class="central-grade"><section aria-labelledby="h-res"><h2 id="h-res">Resultados</h2>
<form class="filtros" data-filtros hidden><label>Competição<select id="f-comp"><option value="">Todas</option>${comps.map((k) => `<option value="${k}">${COMPETICOES[k]}</option>`).join('')}</select></label>
<label>Time<input id="f-time" type="search" list="times" placeholder="Todos" autocomplete="off"></label><datalist id="times">${times.map((t) => `<option value="${esc(t)}">`).join('')}</datalist></form>
<p class="meta" data-contador>${jogos.length} jogos desde ${dataLonga(infoJogos.desde)}</p>
<div data-resultados>${porDia(jogos).map(([d, lista]) => `<section class="dia"><h3>${maiuscula(dataDia(d))}</h3><ul class="jogos">${lista.map((j) => linhaJogo(j)).join('')}</ul></section>`).join('')}</div>
<p class="vazio" data-vazio hidden>Nenhum jogo com esse filtro. Limpe o nome do time ou escolha outra competição.</p>
<button type="button" class="acao" data-mais hidden>Mostrar mais jogos</button>
<p class="nota">Placares reunidos pelo Quantum Futebol a partir da ESPN, até ${dataLonga(infoJogos.atualizado)}. Datas no horário de Brasília.</p></section>
<aside aria-labelledby="h-ag"><h2 id="h-ag">Agenda</h2>${porEsporte.map(([e, l]) => `<h3 class="agenda-esporte" style="--piso:${e.piso}">${e.nome}</h3><ul class="datas">${l.map(evento).join('')}</ul>`).join('')}</aside></div></div>`;
  return { path: '/jogos/', html: pagina({ titulo: 'Jogos: resultados e agenda', desc: 'Resultados do futebol brasileiro e europeu, com filtro por time, e as próximas datas de cada esporte.', path: '/jogos/', corpo, atual: '/jogos/', versao: v }) };
}

function paginaClubes(v) {
  const corpo = `<div class="caixa bloco"><h1 class="titulo-pagina">Clubes</h1><p class="intro">Os 20 da Série A de 2026, na ordem em que terminaram o campeonato.</p><ul class="clubes">${clubes.map((c) => `<li><a href="${href(c.url)}">${botao(c)}<b>${esc(c.nome)}</b><span>${c.serieA2026.pos}º, ${c.serieA2026.pts} pontos</span></a></li>`).join('')}</ul></div>`;
  return { path: '/clubes/', html: pagina({ titulo: 'Clubes', desc: 'Campanha, últimos jogos e matérias dos clubes da Série A.', path: '/clubes/', corpo, atual: '/clubes/', versao: v }) };
}
function paginaClube(c, v) {
  const s = c.serieA2026, ligadas = materias.filter((m) => m.clubes.includes(c));
  const num = (n, t) => `<div><dt>${t}</dt><dd>${n}</dd></div>`;
  const corpo = `<header class="clube-topo"><div class="abertura-linhas" aria-hidden="true"></div><div class="caixa">${botao(c, 'gigante')}<div><h1>${esc(c.nome)}</h1><p>${esc(c.cidade)}</p><button type="button" class="acao" data-time="${c.slug}" data-nome="${esc(c.nome)}" hidden>Guardar como meu time</button></div></div></header>
<div class="caixa bloco com-lateral"><div>
<h2>Brasileirão 2026</h2><dl class="numeros">${num(`${s.pos}º`, 'Posição')}${num(s.pts, 'Pontos')}${num(s.v, 'Vitórias')}${num(s.e, 'Empates')}${num(s.d, 'Derrotas')}${num(`${s.gp}:${s.gc}`, 'Gols pró e contra')}</dl>
<p>${s.destino === 'rebaixado' ? 'Terminou rebaixado para a Série B.' : s.destino ? `Vaga para 2027: ${DESTINOS[s.destino]}.` : 'Terminou sem vaga em competição internacional.'} Desde 7 de outubro, somou ${c.reta.pts} pontos em ${c.reta.j} jogos, com ${c.reta.gp} gols feitos e ${c.reta.gc} sofridos.</p>
<h2>Últimos jogos</h2><ul class="jogos jogos-clube">${c.jogos.map((j) => `<li class="jogo-clube"><b class="res r-${j.res}" title="${NOMES_RES[j.res]}">${j.res}</b><span class="jogo-data">${dataCurta(j.data)}</span>${linhaJogo(j).replace(/^<li[^>]*>/, '<div class="jogo">').replace(/<\/li>$/, '</div>')}</li>`).join('')}</ul></div>
<aside><h2>Raio-X</h2><dl class="forcas"><div><dt>Ataque</dt><dd>${sinal(c.ataque)}</dd></div><div><dt>Defesa</dt><dd>${sinal(c.defesa)}</dd></div></dl><p class="nota">Comparado com um time médio da Série A. <a href="${href('/raio-x/')}">Ver todos</a></p>
${c.proximos.length ? `<h2>Próximos jogos</h2><ul class="datas">${c.proximos.map(evento).join('')}</ul>` : ''}</aside></div>
${ligadas.length ? `<section class="caixa bloco"><div class="cabeca"><h2>Matérias sobre o ${esc(c.nome)}</h2></div><div class="grade-3">${ligadas.slice(0, 6).map((m) => chamada(m)).join('')}</div></section>` : ''}`;
  return { path: c.url, html: pagina({ titulo: c.nome, desc: `${c.nome}: campanha no Brasileirão 2026, últimos jogos, próximas datas e matérias.`, path: c.url, corpo, atual: '/clubes/', jsonld: [migalhas([['/', 'Início'], ['/clubes/', 'Clubes'], [c.url, c.nome]])], versao: v }) };
}

function raioX(v) {
  const max = Math.max(...clubes.flatMap((c) => [Math.abs(c.ataque), Math.abs(c.defesa)]));
  const barra = (n) => `<span class="barra${n < 0 ? ' neg' : ''}" style="--v:${Math.abs(n) / max}"><i></i><b>${sinal(n)}</b></span>`;
  const ordem = [...clubes].sort((a, b) => (b.forca.ataque + b.forca.defesa) - (a.forca.ataque + a.forca.defesa));
  const corpo = `<section class="campo-raiox pagina"><div class="caixa"><h1>Raio-X da Série A</h1><p class="intro">Quanto mais à direita, melhor o ataque. Quanto mais alto, melhor a defesa. Toque em um botão para abrir a ficha do clube.</p>${mesa(clubes[0])}</div></section>
<div class="caixa bloco"><h2>Ataque e defesa, clube a clube</h2><p class="intro">Do conjunto mais forte ao mais fraco. Barra dourada é acima da média, barra cinza é abaixo.</p>
<table class="forca-tabela"><thead><tr><th scope="col">Clube</th><th scope="col">Ataque</th><th scope="col">Defesa</th></tr></thead><tbody>${ordem.map((c) => `<tr><th scope="row"><a href="${href(c.url)}">${botao(c)}${esc(c.nome)}</a></th><td>${barra(c.ataque)}</td><td>${barra(c.defesa)}</td></tr>`).join('')}</tbody></table>
<div class="texto conta"><h2>Como a conta é feita</h2><p>O Quantum Futebol olha os placares do Brasileirão e estima quanto cada time marca e sofre em comparação com um time médio, levando em conta a força dos adversários e o mando de campo. Jogos recentes pesam mais.</p><p>No ataque, +20% quer dizer que o time marca 20% mais gols que a média. Na defesa, +20% quer dizer que ele sofre 20% menos.</p><p>No desenho da mesa, clubes com números parecidos são afastados um pouco para os botões não ficarem um em cima do outro. Os valores certos são os da tabela.</p><p class="nota">Atualizado em ${dataLonga(atualizadoClubes)}.</p></div>
<h2>Classificação final do Brasileirão 2026</h2><div class="rola"><table class="classificacao"><thead><tr><th scope="col">Pos.</th><th scope="col">Clube</th><th scope="col">Pts</th><th scope="col">V</th><th scope="col">E</th><th scope="col">D</th><th scope="col">GP</th><th scope="col">GC</th><th scope="col">SG</th><th scope="col">Destino em 2027</th></tr></thead><tbody>${clubes.map((c) => { const s = c.serieA2026; return `<tr class="d-${s.destino || 'nada'}"><td>${s.pos}</td><th scope="row"><a href="${href(c.url)}">${esc(c.nome)}</a></th><td><b>${s.pts}</b></td><td>${s.v}</td><td>${s.e}</td><td>${s.d}</td><td>${s.gp}</td><td>${s.gc}</td><td>${s.gp - s.gc > 0 ? '+' : ''}${String(s.gp - s.gc).replace('-', '−')}</td><td>${DESTINOS[s.destino]}</td></tr>`; }).join('')}</tbody></table></div>
<p class="nota">Grêmio e Mirassol terminaram iguais em pontos, vitórias e gols. O Grêmio vai à Libertadores como finalista da Copa do Brasil.</p></div>`;
  return { path: '/raio-x/', html: pagina({ titulo: 'Raio-X da Série A', desc: 'A força de ataque e defesa dos 20 clubes da Série A, em um campo de botões.', path: '/raio-x/', corpo, atual: '/raio-x/', versao: v }) };
}

function institucionais(v) {
  const lista = `<ul>${redes.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.nome)}</a></li>`).join('')}</ul>`;
  const paginas = {
    '/sobre/': ['Quem somos', 'Conheça o Entre Linhas, site de esportes feito para quem gosta de discutir o jogo.', `<p>O Entre Linhas nasceu no Facebook, falando de futebol com o torcedor brasileiro. O site leva a mesma conversa para outros esportes: basquete, vôlei, tênis e automobilismo.</p><h2>Como apuramos</h2><p>Placar, data e número só entram com fonte. As fontes aparecem no fim de cada matéria. Quando uma informação ainda não é oficial, o texto diz isso.</p><h2>De onde vêm os dados</h2><p>Os resultados e o Raio-X usam o Quantum Futebol, projeto próprio que reúne placares e calcula a força de cada time.</p><h2>Imagens</h2><p>As fotos têm o crédito na legenda. As demais imagens são ilustrações: elas representam o assunto e não registram o fato. Os botões com as cores dos clubes são desenhos nossos, não escudos.</p><h2>Independência</h2><p>O site não é ligado a clubes, ligas ou federações, e não publica conteúdo de apostas.</p>`],
    '/contato/': ['Contato', 'Fale com o Entre Linhas.', `${site.emailContato ? `<p>Escreva para <a href="mailto:${esc(site.emailContato)}">${esc(site.emailContato)}</a>.</p>` : '<p>Fale com a gente por mensagem nas redes. É por lá que respondemos dúvidas, sugestões de pauta e pedidos de correção.</p>'}<h2>Redes</h2>${lista}`],
    '/correcoes/': ['Correções', 'Como o Entre Linhas corrige erros.', `<p>Achou um erro? Mande o link da matéria e o trecho pela página de <a href="${href('/contato/')}">contato</a>.</p><h2>O que fazemos</h2><ul><li>Conferimos a informação na fonte.</li><li>Corrigimos o texto e mostramos a data da atualização no topo.</li><li>Quando o erro muda o sentido da matéria, explicamos no próprio texto o que mudou.</li></ul>`],
    '/privacidade/': ['Privacidade', 'Como o Entre Linhas trata dados e cookies, de acordo com a LGPD.', `<p>Esta página explica como o ${esc(site.nomeCompleto)} trata informações de quem visita o site, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p><h2>O que fica no seu aparelho</h2><p>O site não tem cadastro nem login e não usa cookies de rastreamento. O tema claro ou escuro e o time que você escolher ficam guardados só no seu navegador. Para apagar, limpe os dados do site.</p><h2>Hospedagem</h2><p>O serviço que hospeda o site pode registrar dados técnicos, como endereço IP e navegador, para segurança e funcionamento.</p><h2>Links para outros sites</h2><p>Ao abrir uma rede social, uma fonte ou um botão de compartilhamento, valem as regras de privacidade daquele serviço.</p><h2>Publicidade e afiliados</h2><p>Se o site passar a exibir anúncios ou links de afiliado, eles serão identificados como publicidade, e esta página será atualizada antes.</p><h2>Seus direitos</h2><p>Você pode pedir acesso, correção ou exclusão de dados pessoais pela página de <a href="${href('/contato/')}">contato</a>.</p>`],
  };
  return Object.entries(paginas).map(([path, [titulo, desc, html]]) => ({ path, html: pagina({ titulo, desc, path, atual: path, corpo: `<div class="caixa bloco"><div class="texto"><h1 class="titulo-pagina">${titulo}</h1>${html}</div></div>`, versao: v }) }));
}

export function todas(v) {
  return [home(v), ...esportesAtivos.map((e) => paginaEsporte(e, v)), ...secoesAtivas.map((s) => paginaSecao(s, v)), ...materias.map((m) => materia(m, v)), ultimas(v), paginaJogos(v), paginaClubes(v), ...clubes.map((c) => paginaClube(c, v)), raioX(v), ...institucionais(v)];
}
export const naoEncontrada = (v) => pagina({ titulo: 'Página não encontrada', desc: 'Este endereço não existe.', path: '/404.html', noindex: true, versao: v,
  corpo: `<div class="caixa bloco"><div class="texto"><h1 class="titulo-pagina">Bola para fora</h1><p>Este endereço não existe ou mudou. Volte para a <a href="${href('/')}">página inicial</a> ou procure pela lupa no topo.</p></div></div>` });
