// Interações do site. Sem este arquivo, todas as páginas continuam legíveis.
(() => {
  const base = document.currentScript.dataset.base;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const guardar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* navegação privada */ } };
  const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); // Brasília

  // Tema: escuro é o padrão
  $('[data-tema-troca]').addEventListener('click', () => {
    guardar('el-tema', document.documentElement.dataset.tema = document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro');
  });

  // Capas: no celular desliza; no computador a faixa escolhida se abre
  const capas = $('[data-capas]');
  if (capas) {
    const trilho = $('.capas-trilho', capas), itens = $$('.capa', capas), nomes = $$('[data-capa]', capas), largo = matchMedia('(min-width: 1000px)');
    capas.classList.add('ligada');
    const marca = (i) => {
      itens.forEach((c, n) => c.classList.toggle('aberta', n === i));
      nomes.forEach((b, n) => n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      const barra = nomes[0].parentElement; barra.scrollTo({ left: nomes[i].offsetLeft - barra.offsetLeft - 90, behavior: 'smooth' });
    };
    nomes.forEach((b, i) => b.addEventListener('click', () => trilho.scrollTo({ left: itens[i].offsetLeft - itens[0].offsetLeft, behavior: 'smooth' })));
    let vez = 0, quadro;
    trilho.addEventListener('scroll', () => {
      if (largo.matches) return;
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const fim = trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4;
        const i = fim ? itens.length - 1 : Math.round(trilho.scrollLeft / (itens[1].offsetLeft - itens[0].offsetLeft));
        if (i !== vez) marca(vez = i);
      });
    }, { passive: true });
    itens.forEach((c, i) => {
      c.addEventListener('click', (e) => { if (largo.matches && !c.classList.contains('aberta')) { e.preventDefault(); marca(vez = i); } });
      c.addEventListener('focusin', () => { if (largo.matches) marca(vez = i); });
      if (!i) return;
      c.tabIndex = -1;
    });
    largo.addEventListener('change', () => { if (largo.matches) trilho.scrollLeft = 0; });
    // Teclado no computador: as faixas fechadas também recebem foco
    if (largo.matches) itens.forEach((c, i) => { if (i) { c.tabIndex = 0; c.setAttribute('aria-label', $('.capa-nome', c).textContent); } });
  }

  // Abas
  $$('.abas').forEach((lista) => {
    const botoes = $$('button', lista), painel = (b) => document.getElementById(b.getAttribute('aria-controls'));
    const abre = (b) => botoes.forEach((x) => { const sim = x === b; x.setAttribute('aria-selected', sim); x.tabIndex = sim ? 0 : -1; painel(x).hidden = !sim; });
    lista.hidden = false; lista.parentElement.classList.add('com-abas');
    abre(botoes.find((b) => `#${b.getAttribute('aria-controls')}` === location.hash) ?? botoes[0]);
    botoes.forEach((b, i) => {
      b.addEventListener('click', () => abre(b));
      b.addEventListener('keydown', (e) => { const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (passo) { const n = botoes[(i + passo + botoes.length) % botoes.length]; abre(n); n.focus(); } });
    });
  });

  // Datas: conta os dias e esconde o que já passou, mesmo sem gerar o site de novo
  $$('.evento').forEach((e) => { if (e.dataset.fim < hoje) e.remove(); });
  const cont = $('[data-contagem]');
  if (cont) {
    const dias = Math.round((Date.parse(cont.dataset.contagem) - Date.parse(hoje)) / 864e5);
    if (dias < 0) cont.closest('.cartaz').remove();
    else { $('b', cont).textContent = dias || 'x'; $('span', cont).textContent = dias === 0 ? 'Hoje' : dias === 1 ? 'dia' : 'dias'; }
  }

  // Meu time
  const time = () => { try { return JSON.parse(ler('el-time')); } catch { return null; } };
  function mostraTime() {
    const t = time(), a = $('[data-meu-time]');
    a.hidden = !t;
    if (t) { a.textContent = t.nome; a.href = `${base}/clubes/${t.slug}/`; }
    $$('[data-time]').forEach((b) => { b.hidden = false; const meu = t && t.slug === b.dataset.time; b.setAttribute('aria-pressed', !!meu); b.textContent = meu ? 'Tirar meu time' : 'Meu time'; });
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-time]');
    if (!b) return;
    const t = time();
    guardar('el-time', t && t.slug === b.dataset.time ? null : JSON.stringify({ slug: b.dataset.time, nome: b.dataset.nome }));
    mostraTime();
  });

  // Mesa de botão
  const mesa = $('[data-mesa]');
  if (mesa) {
    const alvo = $('.mesa-ficha', mesa), primeira = $('.ficha', alvo), fichas = { [primeira.dataset.ficha]: primeira };
    $$('template[data-de]', mesa).forEach((t) => { fichas[t.dataset.de] = t.content.firstElementChild; });
    const abre = (slug) => {
      if (!fichas[slug]) return;
      alvo.replaceChildren(fichas[slug]);
      $$('.peca', mesa).forEach((p) => { const sim = p.dataset.clube === slug; p.classList.toggle('ativa', sim); sim ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'); });
      mostraTime();
    };
    mesa.addEventListener('click', (ev) => {
      const p = ev.target.closest('.peca');
      if (!p || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault(); abre(p.dataset.clube);
      const r = alvo.getBoundingClientRect();
      if (r.top > innerHeight - 160) alvo.scrollIntoView({ block: 'center' });
    });
    abre(time()?.slug in fichas ? time().slug : primeira.dataset.ficha);
  }
  mostraTime();

  // Central de jogos: um dia por vez, ou a lista de um time
  const filtros = $('[data-filtros]');
  if (filtros) {
    const comp = $('#f-comp'), nome = $('#f-time'), mais = $('[data-mais]'), cta = $('[data-contador]'), faixa = $('.dias'), botoes = $$('button', faixa);
    const dias = $$('.dia').map((el) => ({ el, d: el.dataset.d, grupos: $$('.grupo', el).map((g) => ({ g, jogos: $$('.jogo', g).map((j) => ({ j, comp: j.dataset.comp, times: semAcento(j.dataset.times) })) })) }));
    let dia = dias[0].d, limite = 15;
    const aplica = () => {
      const c = comp.value, n = semAcento(nome.value.trim()), livre = c || n; let total = 0, vistos = 0;
      for (const d of dias) {
        let noDia = 0;
        for (const { g, jogos } of d.grupos) {
          let noGrupo = 0;
          for (const x of jogos) {
            const ok = livre ? (!c || x.comp === c) && (!n || x.times.includes(n)) : d.d === dia;
            const ve = ok && (!livre || vistos + noDia + noGrupo < limite);
            if (ok) total++; if (ve) noGrupo++; x.j.hidden = !ve;
          }
          g.hidden = !noGrupo; noDia += noGrupo;
        }
        d.el.hidden = !noDia; vistos += noDia;
      }
      faixa.hidden = !!livre; mais.hidden = vistos >= total; $('[data-vazio]').hidden = total > 0;
      cta.hidden = !livre; cta.textContent = total === 1 ? '1 jogo' : `${total} jogos`;
      botoes.forEach((b) => b.setAttribute('aria-pressed', b.dataset.dia === dia));
    };
    filtros.hidden = false;
    filtros.addEventListener('input', () => { limite = 15; aplica(); });
    filtros.addEventListener('submit', (e) => e.preventDefault());
    mais.addEventListener('click', () => { limite += 25; aplica(); });
    faixa.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { dia = b.dataset.dia; aplica(); } });
    aplica(); faixa.scrollLeft = faixa.scrollWidth;
  }

  // Matéria: progresso de leitura e copiar link
  const barra = $('.leitura'), texto = $('.materia .texto');
  if (barra && texto) {
    const mede = () => { const r = texto.getBoundingClientRect(); barra.style.setProperty('--lido', Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height))); };
    addEventListener('scroll', mede, { passive: true }); mede();
  }
  const copia = $('[data-copia]');
  if (copia && navigator.clipboard) {
    copia.hidden = false;
    copia.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copia.dataset.copia); copia.textContent = 'Link copiado'; } catch { copia.textContent = 'Copie pela barra de endereço'; }
      setTimeout(() => { copia.textContent = 'Copiar link'; }, 2500);
    });
  }

  // Busca
  const caixa = $('.busca'), campo = $('#campo-busca'), saida = $('.busca-saida'); let indice;
  const abreBusca = async () => {
    caixa.showModal(); campo.select();
    if (!indice) try { indice = (await (await fetch(`${base}/busca.json`)).json()).map((i) => ({ ...i, alvo: semAcento(`${i.t} ${i.k} ${i.d}`), tit: semAcento(i.t) })); busca(); } catch { saida.innerHTML = '<p>A busca não carregou. Confira a conexão e abra de novo.</p>'; }
  };
  function busca() {
    const termos = semAcento(campo.value).split(/\s+/).filter(Boolean);
    saida.replaceChildren();
    if (!termos.length || !indice) return;
    const achados = indice.filter((i) => termos.every((t) => i.alvo.includes(t))).sort((a, b) => b.tit.includes(termos[0]) - a.tit.includes(termos[0]));
    if (!achados.length) { const p = document.createElement('p'); p.textContent = 'Nada encontrado. Tente o nome de um clube ou de um esporte.'; saida.append(p); }
    for (const g of ['Clubes', 'Matérias', 'Páginas']) {
      const lista = achados.filter((i) => i.g === g).slice(0, 6);
      if (!lista.length) continue;
      const h = document.createElement('h3'); h.textContent = g; saida.append(h);
      for (const i of lista) { const a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span'); a.href = base + i.u; b.textContent = i.t; s.textContent = i.d; a.append(b, s); saida.append(a); }
    }
  }
  $('[data-abre-busca]').addEventListener('click', abreBusca);
  campo.addEventListener('input', busca);
  campo.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); caixa.close(); } if (e.key === 'Enter') { e.preventDefault(); $('a', saida)?.click(); } });
  caixa.addEventListener('click', (e) => { if (e.target === caixa) caixa.close(); });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !caixa.open && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); abreBusca(); } });
})();
