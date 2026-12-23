# Como continuar este projeto

Guia para quem assumir o site, seja uma pessoa ou outra ferramenta de desenvolvimento. O responsável pelo projeto é o dono deste repositório: decisões de publicação são dele.

## Regras do projeto

- Tudo em português do Brasil: site, código, commits e instruções.
- Nada vai para a `main` sem autorização, porque a `main` publica o site.
- Placar, data e número só com fonte. A fonte vai no cabeçalho da matéria.
- Sem apostas, odds ou previsões de resultado.
- Sem provocação a torcidas.
- Sem escudos de clubes nem imagem de transmissão. Clube aparece como botão nas cores dele.
- Ilustração nunca com rosto de jogador real. Legenda "Ilustração".
- Publicidade e link de afiliado sempre identificados.
- Este repositório é público: nada de senhas, chaves ou e-mails pessoais.
- Textos do site e commits não descrevem ferramentas usadas na produção.

## Como o site funciona

`build.mjs` lê `conteudo/` e `dados/`, monta o HTML e grava em `dist/`. Se houver link interno quebrado, imagem ausente, clube desconhecido ou valor vazio, ele para e mostra o erro.

| Arquivo | Papel |
| --- | --- |
| `src/config.mjs` | Esportes, editorias, competições e endereço do site |
| `src/dados.mjs` | Lê tudo e calcula forma, retrospecto e posições da mesa |
| `src/quadras.mjs` | Linhas oficiais de cada esporte, em SVG |
| `src/pecas.mjs` | Partes repetidas: topo, rodapé, chamada, jogo, botão, mesa |
| `src/paginas.mjs` | Cada página |
| `src/markdown.mjs`, `src/util.mjs` | Texto das matérias, datas e apoio |
| `css/site.css` | Visual. As cores estão no começo |
| `js/site.js` | Busca, tema, filtro de jogos, mesa e meu time |

Sem JavaScript o conteúdo continua legível. O tema e o time favorito ficam só no navegador do visitante (`el-tema` e `el-time`).

## Direção visual

- O site é pensado primeiro para o celular e funciona como um aplicativo: barra de navegação embaixo, abas dentro das páginas e pouca rolagem. Página comprida é defeito. Conteúdo novo entra em aba, em faixa que desliza ou em bloco que abre.
- A abertura tem uma capa por esporte, separadas por linhas brancas. No celular elas deslizam. No computador são faixas verticais, e a escolhida se abre.
- Foto real com licença livre vem primeiro nas capas. Ilustração fica nos tamanhos menores.
- O tema escuro, verde de campo à noite, é o padrão. O claro fica no botão do topo.
- Fundo `#051f17`, placas `#0b3125`, grama `#14634a`, dourado `#f2b705`. Cada esporte tem a cor do seu piso, e cada clube abre com as próprias cores.
- Uma fonte só, Archivo: condensada e pesada nos títulos, normal no texto.
- Evitar caixa-alta em rótulos, sombras em cartões, emojis e excesso de animação.
- Conferir sempre em 360 px de largura, no computador e nos dois temas.

## Quantum Futebol

Os resultados e a força dos clubes vieram do Quantum Futebol, projeto do mesmo dono. Foi uma cópia dos dados: o site não acessa o banco.

- Ataque em porcentagem: `exp(ataque) - 1`. Defesa: `1 - exp(-defesa)`, ou seja, gols sofridos a menos que a média.
- Para atualizar a força, copie os novos valores para `forca` em `dados/clubes.json` e mude a data em `atualizado`.
- Ideia para depois: unir os dois produtos. O caminho mais simples é o Quantum gravar um arquivo com placares e forças no formato de `dados/`, sem abrir o banco ao público.

## O que falta

- E-mail de contato em `dados/site.json`. Sem ele, a página Contato leva às redes.
- Testar `scripts/atualizar-jogos.mjs` com a internet liberada. Ele foi escrito para a ESPN e ainda não rodou contra o serviço real. Conferir os nomes dos clubes na primeira vez.
- Trocar a base da Série A quando começar o Brasileirão 2027 (`dados/clubes.json` e os textos com "2026" em `src/`).
- Domínio próprio, medição de audiência e anúncios, se o dono quiser. Ao ligar algum deles, atualizar antes a página Privacidade em `src/paginas.mjs`.
- Newsletter e comentários precisam de um serviço externo e não foram simulados.
