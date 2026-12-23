// Markdown reduzido: parágrafo, ##, listas, citação (vira a pergunta final), **negrito**, *itálico*, links e imagens.
import { esc, href } from './util.mjs';
export function inline(s) {
  return esc(s)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (_, t, u) => `<a href="${href(u)}">${t}</a>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
}
export function blocos(src) {
  const saida = []; let tipo = '', linhas = [];
  const fecha = () => { if (linhas.length) saida.push({ tipo, linhas }); tipo = ''; linhas = []; };
  const junta = (t, l) => { if (tipo !== t) fecha(); tipo = t; linhas.push(l); };
  for (const bruta of src.split(/\r?\n/)) {
    const l = bruta.trim(); let m;
    if (!l) fecha();
    else if ((m = l.match(/^##\s+(.+)$/))) { fecha(); saida.push({ tipo: 'h2', linhas: [m[1]] }); }
    else if ((m = l.match(/^!\[([^|\]]*)\|?([^\]]*)\]\(([\w-]+)\)$/))) { fecha(); saida.push({ tipo: 'img', legenda: m[1], credito: m[2], nome: m[3], linhas: [] }); }
    else if ((m = l.match(/^-\s+(.+)$/))) junta('ul', m[1]);
    else if ((m = l.match(/^>\s?(.*)$/))) junta('quote', m[1]);
    else junta('p', l);
  }
  fecha();
  return saida;
}
