// Monta cada página do site. Devolve uma lista de { path, html, data? }.
import { SITE_URL, SECOES, COMPETICOES, DESTINOS } from './config.mjs';
import { site, redes, materias, esportesAtivos, secoesAtivas, clubes, clube, jogos, agenda, infoJogos, atualizadoClubes } from './dados.mjs';
import { quadra } from './quadras.mjs';
import { inline } from './markdown.mjs';
import { esc, href, dataLonga, dataCurta, dataDia, diaSemana, diasAte, maiuscula } from './util.mjs';
import { pagina, lista, abas, capa, linhaJogo, porDia, forma, evento, cartaz, mesa, botao, vitrineHtml, facebook, sinal, NOMES_RES } from './pecas.mjs';

const daAba = (e) => materias.filter((m) => m.esporte === e);
const trilha = (itens) => `<nav class="trilha" aria-label="Você está em">${itens.map(([p, n]) => `<a href="${href(p)}">${esc(n)}</a>`).join('<span aria-hidden="true">/</span>')}</nav>`;
const migalhas = (itens) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: itens.map(([p, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE_URL + p })) });
const seguir = facebook ? `<a class="seguir" href="${esc(facebook)}" target="_blank" rel="noopener"><b>Dê sua opinião no Facebook</b><span>Seguir</span></a>` : '';

function home(v) {
  const dest = materias.find((m) => m.slug === site.destaque) ?? materias[0];
  const capas = esportesAtivos.map((e) => [e, e === dest.esporte ? dest : daAba(e)[0]]), usadas = new Set(capas.map((c) => c[1]));
  const ultimas = materias.filter((m) => !usadas.has(m)).slice(0, 4);
  const jogo = agenda.find((e) => e.comp === 'Supercopa Rei') ?? agenda.find((e) => e.esporte === 'futebol' && e.hora && e.titulo.includes(' x '));
  const forca = [...clubes].sort((a, b) => (b.forca.ataque + b.forca.defesa) - (a.forca.ataque + a.forca.defesa)).slice(0, 8);
  const corpo = `<h1 class="so-leitor">${esc(site.nomeCompleto)}</h1>
<section class="capas" aria-label="Destaque de cada esporte" data-capas>
<div class="capas-nomes">${capas.map(([e], i) => `<button type="button" data-capa="${i}"${i ? '' : ' aria-current="true"'}>${e.nome}</button>`).join('')}</div>
<div class="capas-trilho" tabindex="0">${capas.map(([e, m], i) => `<article class="capa${i ? '' : ' aberta'}" style="--piso:${e.piso}">${capa(m, { grande: true, ansiosa: !i })}
<span class="capa-nome" aria-hidden="true">${e.nome}</span><div class="capa-texto"><h2><a href="${href(m.url)}">${esc(m.titulo)}</a></h2><p>${esc(m.resumo)}</p></div></article>`).join('')}</div></section>
<div class="caixa inicio">
<section class="inicio-jogo" aria-labelledby="h-ag"><div class="cabeca"><h2 id="h-ag">Próximos jogos</h2><a href="${href('/jogos/')}#agenda">Agenda</a></div>
${jogo ? cartaz(jogo, diasAte(jogo.data)) : ''}<ul class="trilho" tabindex="0" aria-label="Próximos eventos">${agenda.filter((e) => e !== jogo).slice(0, 8).map(evento).join('')}</ul></section>
<section class="inicio-ultimas" aria-labelledby="h-ul"><div class="cabeca"><h2 id="h-ul">Últimas</h2><a href="${href('/ultimas/')}">Todas</a></div>${lista(ultimas)}</section>
<section class="inicio-forca" aria-labelledby="h-rx"><div class="cabeca"><h2 id="h-rx">Mais fortes da Série A</h2><a href="${href('/raio-x/')}">Raio-X</a></div>
<ol class="forca-fila">${forca.map((c, i) => `<li><a href="${href(c.url)}"><i>${i + 1}</i>${botao(c)}<span>${esc(c.nome)}</span></a></li>`).join('')}</ol></section>
${seguir}</div>${vitrineHtml()}`;
  const org = { '@context': 'https://schema.org', '@type': 'NewsMediaOrganization', name: site.nomeCompleto, url: SITE_URL + '/', logo: SITE_URL + '/img/logo-512.png', sameAs: redes.map((r) => r.url) };
  return { path: '/', html: pagina({ titulo: site.nomeCompleto, desc: site.descricao, path: '/', corpo, atual: '/', imagem: dest.imagem, jsonld: [org], versao: v }) };
}

const chips = (atual) => `<nav class="chips" aria-label="Filtrar por esporte"><a href="${href('/ultimas/')}"${atual ? '' : ' aria-current="page"'}>Todas</a>${esportesAtivos.map((e) => `<a href="${href(`/${e.slug}/`)}"${e.slug === atual ? ' aria-current="page"' : ''}>${e.nome}</a>`).join('')}</nav>`;
const cartaoGrande = (m) => `<article class="grande" style="--piso:${m.esporte.piso}">${capa(m, { grande: true, ansiosa: true })}<div class="capa-texto"><h2><a href="${href(m.url)}">${esc(m.titulo)}</a></h2></div></article>`;

function paginaEsporte(e, v) {
  const [um, ...mais] = daAba(e), p = `/${e.slug}/`, prox = agenda.filter((x) => x.esporte === e.slug).slice(0, 6);
  const editorias = e.slug === 'futebol' ? `<nav class="editorias" aria-label="Editorias de futebol">${secoesAtivas.map((s) => `<a href="${href(`/futebol/${s.slug}/`)}">${s.nome}</a>`).join('')}</nav>` : '';
  const corpo = `<div class="caixa folha">${chips(e.slug)}<h1>${e.nome}</h1>${editorias}<div class="duas"><div>${cartaoGrande(um)}${mais.length ? lista(mais, 2) : ''}</div>
${prox.length ? `<aside><h2>Próximas datas</h2><ul class="datas">${prox.map(evento).join('')}</ul></aside>` : ''}</div></div>`;
  return { path: p, html: pagina({ titulo: e.nome, desc: e.desc, path: p, corpo, atual: p, imagem: um.imagem || `capa-${e.slug}`, jsonld: [migalhas([['/', 'Início'], [p, e.nome]])], versao: v }) };
}
function paginaSecao(s, v) {
  const l = materias.filter((m) => m.secao === s), p = `/futebol/${s.slug}/`;
  const corpo = `<div class="caixa folha">${chips('futebol')}<h1>${esc(s.nome)}</h1><nav class="editorias" aria-label="Editorias de futebol">${secoesAtivas.map((x) => `<a href="${href(`/futebol/${x.slug}/`)}"${x === s ? ' aria-current="page"' : ''}>${x.nome}</a>`).join('')}</nav><div class="estreita">${lista(l, 2)}</div></div>`;
  return { path: p, html: pagina({ titulo: s.nome, desc: s.desc, path: p, corpo, atual: '/futebol/', imagem: l[0].imagem, versao: v }) };
}
function ultimas(v) {
  const corpo = `<div class="caixa folha">${chips('')}<h1>Matérias</h1><div class="linhas-duas">${lista(materias, 2)}</div></div>`;
  return { path: '/ultimas/', html: pagina({ titulo: 'Matérias', desc: 'Tudo o que o Entre Linhas publicou, do mais novo ao mais antigo.', path: '/ultimas/', corpo, atual: '/ultimas/', versao: v }) };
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
  const corpo = `<article class="materia" style="--piso:${m.esporte.piso}"><div class="leitura" aria-hidden="true"></div>
<header class="materia-topo">${capa(m, { grande: true, ansiosa: true })}<div class="caixa capa-texto">${trilha(caminho)}<h1>${esc(m.titulo)}</h1></div></header>
<div class="caixa materia-corpo"><p class="miudo">${esc(m.credito)}</p><p class="linha-fina">${esc(m.resumo)}</p>
<p class="miudo assinatura">Redação Entre Linhas, <time datetime="${m.data}">${dataLonga(m.data)}</time>${m.atualizado ? `, atualizada em <time datetime="${m.atualizado}">${dataLonga(m.atualizado)}</time>` : ''}. ${m.minutos} min de leitura</p>
${m.clubes.length ? `<ul class="citados" aria-label="Clubes nesta matéria">${m.clubes.slice(0, 6).map((c) => `<li><a href="${href(c.url)}">${botao(c)}${esc(c.nome)}</a></li>`).join('')}</ul>` : ''}
<div class="texto">${texto}</div>
${pergunta ? `<div class="pergunta"><p>${inline(pergunta.linhas.join(' '))}</p>${facebook ? `<a class="acao" href="${esc(facebook)}" target="_blank" rel="noopener">Responder no Facebook</a>` : ''}</div>` : ''}
<div class="compartilhar"><a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><button type="button" data-copia="${esc(url)}" hidden>Copiar link</button></div>
${m.fontes.length ? `<details class="fontes"><summary>Fontes (${m.fontes.length})</summary><ul>${m.fontes.map((f) => `<li>${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome)}</a>` : esc(f.nome)}</li>`).join('')}</ul></details>` : ''}
<section aria-labelledby="h-rel"><h2 id="h-rel">Leia também</h2>${lista(rel)}</section></div></article>${vitrineHtml()}`;
  const img = m.imagem || `capa-${m.esporte.slug}`;
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: m.titulo, description: m.resumo, inLanguage: 'pt-BR', datePublished: m.data, dateModified: m.atualizado ?? m.data, articleSection: m.esporte.nome, image: [`${SITE_URL}/img/${img}-og.jpg`], mainEntityOfPage: url, author: { '@type': 'Organization', name: site.nomeCompleto, url: SITE_URL + '/sobre/' }, publisher: { '@type': 'Organization', name: site.nomeCompleto, logo: { '@type': 'ImageObject', url: SITE_URL + '/img/logo-512.png' } } };
  return { path: m.url, data: m.atualizado ?? m.data, html: pagina({ titulo: m.titulo, desc: m.resumo, path: m.url, corpo, atual: `/${m.esporte.slug}/`, imagem: img, tipo: 'article', jsonld: [ld, migalhas([['/', 'Início'], ...caminho, [m.url, m.titulo]])], versao: v }) };
}

function paginaJogos(v) {
  const comps = Object.keys(COMPETICOES).filter((k) => jogos.some((j) => j.comp === k));
  const times = [...new Set(jogos.flatMap((j) => [j.casa, j.fora]))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const dias = porDia(jogos);
  const resultados = `<div class="dias" role="group" aria-label="Escolha o dia" hidden>${dias.map(([d]) => `<button type="button" data-dia="${d}"><span>${diaSemana(d).slice(0, 3)}</span><b>${dataCurta(d)}</b></button>`).reverse().join('')}</div>
<form class="filtros" data-filtros hidden><label><span class="so-leitor">Time</span><input id="f-time" type="search" list="times" placeholder="Buscar time" autocomplete="off"></label><label><span class="so-leitor">Competição</span><select id="f-comp"><option value="">Todas as competições</option>${comps.map((k) => `<option value="${k}">${COMPETICOES[k]}</option>`).join('')}</select></label><datalist id="times">${times.map((x) => `<option value="${esc(x)}">`).join('')}</datalist></form>
<p class="miudo" data-contador aria-live="polite"></p>
<div data-resultados>${dias.map(([d, l]) => `<section class="dia" data-d="${d}"><h2>${maiuscula(dataDia(d))}</h2>${comps.filter((k) => l.some((j) => j.comp === k)).map((k) => `<div class="grupo"><h3>${COMPETICOES[k]}</h3><ul class="jogos">${l.filter((j) => j.comp === k).map((j) => linhaJogo(j, { mostraComp: false })).join('')}</ul></div>`).join('')}</section>`).join('')}</div>
<p class="vazio" data-vazio hidden>Nenhum jogo com esse filtro. Limpe o nome do time ou escolha outra competição.</p>
<button type="button" class="acao-leve" data-mais hidden>Mostrar mais</button>
<p class="nota">Placares do Quantum Futebol, a partir da ESPN, de ${dataCurta(infoJogos.desde)} a ${dataCurta(infoJogos.atualizado)}. Horário de Brasília.</p>`;
  const agendaHtml = `<div class="agenda">${esportesAtivos.map((e) => [e, agenda.filter((x) => x.esporte === e.slug)]).filter((x) => x[1].length).map(([e, l]) => `<section><h2>${e.nome}</h2><ul class="datas">${l.map(evento).join('')}</ul></section>`).join('')}</div>`;
  const corpo = `<div class="caixa folha"><h1>Jogos</h1>${abas('Jogos', [['resultados', 'Resultados', resultados], ['agenda', 'Agenda', agendaHtml]])}</div>`;
  return { path: '/jogos/', html: pagina({ titulo: 'Jogos: resultados e agenda', desc: 'Resultados do futebol brasileiro e europeu, com filtro por time, e as próximas datas de cada esporte.', path: '/jogos/', corpo, atual: '/jogos/', versao: v }) };
}

function paginaClubes(v) {
  const corpo = `<div class="caixa folha"><h1>Clubes</h1><p class="intro">Os 20 da Série A de 2026, na ordem final do campeonato.</p><ul class="clubes">${clubes.map((c) => `<li><a href="${href(c.url)}">${botao(c)}<b>${esc(c.nome)}</b><span>${c.serieA2026.pos}º, ${c.serieA2026.pts} pts</span></a></li>`).join('')}</ul></div>`;
  return { path: '/clubes/', html: pagina({ titulo: 'Clubes', desc: 'Campanha, últimos jogos e matérias dos clubes da Série A.', path: '/clubes/', corpo, atual: '/clubes/', versao: v }) };
}
function paginaClube(c, v) {
  const s = c.serieA2026, ligadas = materias.filter((m) => m.clubes.includes(c)).slice(0, 8);
  const num = (n, r) => `<div><dt>${r}</dt><dd>${n}</dd></div>`;
  const resumo = `<div class="blocos"><section><h2>Brasileirão 2026</h2><dl class="numeros">${num(s.v, 'Vitórias')}${num(s.e, 'Empates')}${num(s.d, 'Derrotas')}${num(s.gp, 'Gols feitos')}${num(s.gc, 'Gols sofridos')}</dl>
<p class="miudo">${s.destino === 'rebaixado' ? 'Rebaixado para a Série B.' : s.destino ? `Vaga em 2027: ${DESTINOS[s.destino]}.` : 'Sem vaga internacional em 2027.'}</p></section>
<section><h2>Força</h2><dl class="numeros">${num(sinal(c.ataque), 'Ataque')}${num(sinal(c.defesa), 'Defesa')}</dl><p class="miudo">Comparado com a média da Série A. <a href="${href('/raio-x/')}">Ver no Raio-X</a></p></section>
<section><h2>Últimos cinco</h2>${forma(c)}</section>
${c.proximos.length ? `<section><h2>Próximos jogos</h2><ul class="datas">${c.proximos.slice(0, 3).map(evento).join('')}</ul></section>` : ''}</div>`;
  const partidas = `<ul class="jogos">${c.jogos.map((j) => linhaJogo(j).replace('<span class="jogo-nota">', `<span class="jogo-nota"><b class="res r-${j.res}" title="${NOMES_RES[j.res]}">${j.res}</b>${dataCurta(j.data)}, `)).join('')}</ul>`;
  const corpo = `<header class="clube-topo" style="--c:${c.cores[0]};--b:${c.cores[1]};--t:${c.cores[2]}">${quadra('futebol', { margem: 0 })}<div class="caixa">${botao(c)}<div><h1>${esc(c.nome)}</h1><p>${s.pos}º lugar, ${s.pts} pontos em 2026. ${esc(c.cidade)}</p></div><button type="button" class="acao-leve" data-time="${c.slug}" data-nome="${esc(c.nome)}" hidden>Meu time</button></div></header>
<div class="caixa folha">${abas(c.nome, [['resumo', 'Resumo', resumo], ['partidas', 'Jogos', partidas], ...(ligadas.length ? [['materias', 'Matérias', `<div class="estreita">${lista(ligadas)}</div>`]] : [])])}</div>`;
  return { path: c.url, html: pagina({ titulo: c.nome, desc: `${c.nome}: campanha no Brasileirão 2026, últimos jogos, próximas datas e matérias.`, path: c.url, corpo, atual: '/clubes/', jsonld: [migalhas([['/', 'Início'], ['/clubes/', 'Clubes'], [c.url, c.nome]])], versao: v }) };
}

function raioX(v) {
  const max = Math.max(...clubes.flatMap((c) => [Math.abs(c.ataque), Math.abs(c.defesa)]));
  const barra = (n) => `<span class="barra${n < 0 ? ' neg' : ''}" style="--v:${Math.abs(n) / max}"><i></i><b>${sinal(n)}</b></span>`;
  const ordem = [...clubes].sort((a, b) => (b.forca.ataque + b.forca.defesa) - (a.forca.ataque + a.forca.defesa));
  const ranking = `<table class="forca-tabela"><thead><tr><th scope="col">Clube</th><th scope="col">Ataque</th><th scope="col">Defesa</th></tr></thead><tbody>${ordem.map((c) => `<tr><th scope="row"><a href="${href(c.url)}">${botao(c)}${esc(c.nome)}</a></th><td>${barra(c.ataque)}</td><td>${barra(c.defesa)}</td></tr>`).join('')}</tbody></table>`;
  const tabela = `<div class="rola"><table class="classificacao"><thead><tr><th scope="col">Pos.</th><th scope="col">Clube</th><th scope="col">Pts</th><th scope="col">V</th><th scope="col">E</th><th scope="col">D</th><th scope="col">GP</th><th scope="col">GC</th><th scope="col">SG</th><th scope="col">Em 2027</th></tr></thead><tbody>${clubes.map((c) => { const s = c.serieA2026; return `<tr class="d-${s.destino || 'nada'}"><td>${s.pos}</td><th scope="row"><a href="${href(c.url)}">${esc(c.nome)}</a></th><td><b>${s.pts}</b></td><td>${s.v}</td><td>${s.e}</td><td>${s.d}</td><td>${s.gp}</td><td>${s.gc}</td><td>${s.gp - s.gc > 0 ? '+' : ''}${String(s.gp - s.gc).replace('-', '−')}</td><td>${DESTINOS[s.destino]}</td></tr>`; }).join('')}</tbody></table></div>
<p class="nota">Grêmio e Mirassol terminaram iguais em pontos, vitórias e gols. O Grêmio vai à Libertadores como finalista da Copa do Brasil.</p>`;
  const corpo = `<div class="caixa folha"><h1>Raio-X da Série A</h1>${abas('Raio-X', [['mesa', 'Mesa', `<p class="intro">Toque em um clube. À direita, ataque melhor. No alto, defesa melhor.</p>${mesa(clubes[0])}`], ['ranking', 'Força', ranking], ['tabela', 'Tabela', tabela]])}
<details class="fontes conta"><summary>Como a conta é feita</summary><p>O Quantum Futebol estima quantos gols cada time marca e sofre em comparação com um time médio, pela força dos adversários e pelo mando de campo. Jogos recentes pesam mais.</p><p>Ataque em +20% é marcar 20% mais que a média. Defesa em +20% é sofrer 20% menos.</p><p>Na mesa, clubes com números parecidos ficam um pouco afastados para não se cobrirem. Os valores certos estão em Força. Atualizado em ${dataLonga(atualizadoClubes)}.</p></details></div>`;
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
  return Object.entries(paginas).map(([path, [titulo, desc, html]]) => ({ path, html: pagina({ titulo, desc, path, atual: path, corpo: `<div class="caixa folha"><div class="texto"><h1>${titulo}</h1>${html}</div></div>`, versao: v }) }));
}

export function todas(v) {
  return [home(v), ...esportesAtivos.map((e) => paginaEsporte(e, v)), ...secoesAtivas.map((s) => paginaSecao(s, v)), ...materias.map((m) => materia(m, v)), ultimas(v), paginaJogos(v), paginaClubes(v), ...clubes.map((c) => paginaClube(c, v)), raioX(v), ...institucionais(v)];
}
export const naoEncontrada = (v) => pagina({ titulo: 'Página não encontrada', desc: 'Este endereço não existe.', path: '/404.html', noindex: true, versao: v,
  corpo: `<div class="caixa folha"><div class="texto"><h1>Bola para fora</h1><p>Este endereço não existe ou mudou. Volte para a <a href="${href('/')}">página inicial</a> ou procure pela lupa no topo.</p></div></div>` });
