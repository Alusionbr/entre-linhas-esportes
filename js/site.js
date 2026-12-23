// Interações do site. Sem este arquivo, todas as páginas continuam legíveis.
(() => {
  const base = document.currentScript.dataset.base;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const guardar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* navegação privada */ } };
  const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); // Brasília

  // Tema
  $('[data-tema-troca]').addEventListener('click', () => {
    const atual = document.documentElement.dataset.tema || (matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro');
    guardar('el-tema', document.documentElement.dataset.tema = atual === 'escuro' ? 'claro' : 'escuro');
  });

  // Menu do celular: deixa a página atual à vista
  const aqui = $('.menu a[aria-current]');
  if (aqui) aqui.parentElement.scrollLeft = aqui.offsetLeft - 40;

  // Datas: conta os dias e esconde o que já passou, mesmo sem gerar o site de novo
  $$('.evento').forEach((e) => { if (e.dataset.fim < hoje) e.remove(); });
  const cont = $('[data-contagem]');
  if (cont) {
    const dias = Math.round((Date.parse(cont.dataset.contagem) - Date.parse(hoje)) / 864e5);
    if (dias < 0) cont.remove();
    else if (dias === 0) { $('b', cont).textContent = 'Hoje'; $('b', cont).style.fontSize = '3.2rem'; $('.centro-dias', cont).textContent = 'é dia de'; }
    else { $('b', cont).textContent = dias; $('.centro-dias', cont).textContent = dias === 1 ? 'dia para' : 'dias para'; }
  }

  // Meu time
  const time = () => { try { return JSON.parse(ler('el-time')); } catch { return null; } };
  function mostraTime() {
    const t = time(), a = $('[data-meu-time]');
    a.hidden = !t;
    if (t) { a.textContent = t.nome; a.href = `${base}/clubes/${t.slug}/`; }
    $$('[data-time]').forEach((b) => { b.hidden = false; const meu = t && t.slug === b.dataset.time; b.setAttribute('aria-pressed', !!meu); b.textContent = meu ? 'Remover dos favoritos' : 'Guardar como meu time'; });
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

  // Central de jogos
  const filtros = $('[data-filtros]');
  if (filtros) {
    const comp = $('#f-comp'), nome = $('#f-time'), mais = $('[data-mais]'), cta = $('[data-contador]');
    const dias = $$('.dia').map((el) => ({ el, jogos: $$('.jogo', el).map((j) => ({ j, comp: j.dataset.comp, times: semAcento(j.dataset.times) })) }));
    const original = cta.textContent; let limite = 40;
    const params = new URLSearchParams(location.search);
    comp.value = params.get('comp') || ''; nome.value = params.get('time') || '';
    const aplica = () => {
      const c = comp.value, n = semAcento(nome.value.trim()); let total = 0, vistos = 0;
      for (const d of dias) {
        let noDia = 0; const abre = vistos < limite;
        for (const x of d.jogos) { const ok = (!c || x.comp === c) && (!n || x.times.includes(n)); if (ok) { total++; if (abre) noDia++; } x.j.hidden = !ok; }
        d.el.hidden = !noDia; vistos += noDia;
      }
      mais.hidden = vistos >= total; $('[data-vazio]').hidden = total > 0;
      cta.textContent = c || n ? (total === 1 ? '1 jogo encontrado' : `${total} jogos encontrados`) : original;
    };
    const muda = () => { limite = 40; aplica(); };
    filtros.hidden = false; filtros.addEventListener('input', muda); filtros.addEventListener('submit', (e) => e.preventDefault());
    mais.addEventListener('click', () => { limite += 60; aplica(); });
    aplica();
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
