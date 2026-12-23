# Entre Linhas Esportes

Site de esportes com matérias, resultados, agenda, páginas de clubes e o Raio-X da Série A. É um site estático: não precisa de servidor, banco de dados nem instalação de pacotes. Basta o Node 18 ou mais novo.

```bash
node build.mjs                        # gera o site em dist/ e confere todos os links internos
BASE_PATH="" node build.mjs && npx serve dist   # para ver no computador
```

Para entender as decisões e continuar o projeto, leia o [CONTINUIDADE.md](CONTINUIDADE.md).

## Publicar uma matéria

Crie `conteudo/materias/nome-da-materia.md`. O nome do arquivo vira o endereço.

```markdown
---
titulo: Título da matéria
esporte: futebol            # futebol, basquete, volei, tenis ou automobilismo
secao: resultados           # só no futebol: resultados, mercado-da-bola, polemicas ou historia
data: 2026-12-23
atualizado: 2026-12-24      # opcional
resumo: Uma frase que aparece nas listas e no Google.
imagem: estadio-noite       # opcional; sem imagem, entra o desenho da quadra do esporte
foco: 60% 50%               # opcional; parte da foto que não pode ser cortada
credito: Foto: Nome / Fonte, licença    # opcional; sem crédito aparece "Ilustração"
clubes: Palmeiras, Flamengo # opcional; nomes iguais aos de dados/clubes.json
fontes: Nome da fonte|https://endereco; Outra fonte|https://endereco
---
Texto com **negrito** e [link](https://exemplo.com).

## Subtítulo
- item de lista

![Legenda|Foto: crédito](nome-da-imagem)

> Pergunta final para o leitor, que ganha um botão para responder no Facebook.
```

Cada imagem tem três arquivos em `img/`: `nome.webp` (até 1600 px, proporção 3:2), `nome-p.webp` (640 x 427) e `nome-og.jpg` (1200 x 630, para compartilhamento).

A matéria grande da página inicial é o `destaque` em `dados/site.json`.

## Editar os dados

| Arquivo | O que guarda |
| --- | --- |
| `dados/jogos.json` | Resultados. `node scripts/atualizar-jogos.mjs` acrescenta os novos |
| `dados/clubes.json` | Clubes da Série A: cores, classificação e força de ataque e defesa |
| `dados/agenda.json` | Próximos jogos e provas. Os passados somem sozinhos |
| `dados/redes.json` | Redes sociais. Só aparece o que estiver com `"ativo": true` |
| `dados/vitrine.json` | Produtos de afiliado. A seção só aparece com links reais |
| `dados/site.json` | Nome, descrição, e-mail de contato e destaque |

## Incluir um esporte

1. Acrescente o esporte em `ESPORTES`, no arquivo `src/config.mjs`, com a cor do piso.
2. Desenhe as linhas da quadra em `src/quadras.mjs`.
3. Coloque `capa-nome-og.jpg` em `img/`.
4. Publique uma matéria. O esporte entra no menu, no rodapé e ganha uma capa na página inicial.

## Colocar no ar

A publicação é automática quando algo entra na `main`. Na primeira vez, abra Settings, Pages e escolha **GitHub Actions** em Source.

Com domínio próprio, crie em Settings, Secrets and variables, Actions, Variables: `BASE_PATH` com o valor `/` e `SITE_URL` com `https://seudominio.com.br`.

## Créditos

Todas as fotos têm autor e licença na página da matéria: NBA (Jon Seidman), vôlei (Ministério da Defesa) e tênis (Aaron Lai), do Flickr, CC BY 2.0; Audi de Bortoleto (Hraynor), do Wikimedia Commons, CC BY-SA 4.0. Todas foram recortadas.

Fotos do estádio Mané Garrincha: Portal da Copa, CC BY 3.0 BR, com o autor em cada legenda. Fonte Archivo, licença SIL OFL em `fontes/LICENCA-ARCHIVO.txt`.
