// Configuração do site. Esporte ou editoria nova entra aqui.
export const BASE = (process.env.BASE_PATH ?? '/entre-linhas-esportes').replace(/\/+$/, '');
export const SITE_URL = (process.env.SITE_URL ?? 'https://alusionbr.github.io/entre-linhas-esportes').replace(/\/+$/, '');

// "piso" é a cor da superfície do esporte. O desenho das linhas fica em src/quadras.mjs.
// Um esporte só aparece no menu quando tem pelo menos uma matéria.
export const ESPORTES = [
  { slug: 'futebol', nome: 'Futebol', piso: '#0b3d2e', desc: 'Resultados, mercado, polêmicas e história do futebol brasileiro.' },
  { slug: 'basquete', nome: 'Basquete', piso: '#8a4a1c', desc: 'NBA, NBB e os brasileiros em quadra.' },
  { slug: 'volei', nome: 'Vôlei', piso: '#b8431a', desc: 'Superliga, seleções e Copa Brasil.' },
  { slug: 'tenis', nome: 'Tênis', piso: '#1c5596', desc: 'O circuito mundial e os brasileiros nos grandes torneios.' },
  { slug: 'automobilismo', nome: 'Automobilismo', piso: '#33383d', desc: 'Fórmula 1 e os brasileiros no grid.' },
];

export const SECOES = [
  { slug: 'resultados', nome: 'Jogos e resultados', desc: 'O que aconteceu em campo e o que vem aí.' },
  { slug: 'mercado-da-bola', nome: 'Mercado da bola', desc: 'Contratos, chegadas e saídas.' },
  { slug: 'polemicas', nome: 'Polêmicas', desc: 'Lances e decisões que dividem o torcedor.' },
  { slug: 'historia', nome: 'História', desc: 'Datas, feitos e jogos que ficaram.' },
];

export const COMPETICOES = {
  brasileirao: 'Brasileirão', 'serie-b': 'Série B', 'copa-do-brasil': 'Copa do Brasil', libertadores: 'Libertadores',
  'sul-americana': 'Sul-Americana', intercontinental: 'Copa Intercontinental', champions: 'Champions League',
  'premier-league': 'Premier League', 'la-liga': 'Campeonato Espanhol', 'serie-a-italia': 'Campeonato Italiano',
};

export const DESTINOS = { libertadores: 'Libertadores', 'pre-libertadores': 'Libertadores, fase prévia', 'sul-americana': 'Sul-Americana', rebaixado: 'Rebaixado', '': 'Sem vaga internacional' };
