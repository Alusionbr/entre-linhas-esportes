# Entre Linhas Esportes

Portal estático de notícias de futebol brasileiro. Sem dependências: só Node (qualquer versão recente, 18+).

```bash
node build.mjs          # gera dist/ e valida links internos e "undefined"
```

Variáveis opcionais: `BASE_PATH` (padrão `/entre-linhas-esportes`; use `BASE_PATH=""` na raiz de um domínio próprio) e `SITE_URL` (padrão `https://alusionbr.github.io/entre-linhas-esportes`). Para ver localmente: `BASE_PATH="" npx serve dist` ou qualquer servidor estático.

## Estrutura

- `content/artigos/*.md`: matérias. `img/`: imagens. `data/`: `vitrine.json`, `social.json`, `site.json`.
- `css/style.css`, `js/main.js`: copiados para `dist/`. O JS só liga o botão "Copiar link".
- `dist/` é gerado (ignorado pelo git); o deploy roda no GitHub Actions (`.github/workflows/pages.yml`) a cada push na `main`.

## Adicionar um artigo

Crie `content/artigos/meu-slug.md` (o nome do arquivo vira a URL):

```markdown
---
titulo: Título da matéria
secao: resultados        # resultados | polemicas | mercado-da-bola | historia
data: 2026-12-12
resumo: Uma frase para cards e SEO.
imagem: ent06            # prefixo das imagens
imagens: 3               # precisa existir img/ent06-cena1..3.webp e -card.webp
---
Parágrafo. **negrito**.

## Subtítulo
- item de lista

> citação
```

As cenas 2..n são distribuídas ao fim das seções `##`. O anúncio interno aparece após o 2º bloco de texto. Para trocar o destaque da home, edite `destaque` em `data/site.json` (slug do artigo); por padrão vale o mais recente.

## Editar a Vitrine (afiliados Shopee)

Edite `data/vitrine.json`. Cada item: `titulo`, `preco`, `link`, `imagem` (URL; vazio usa o `emoji`) e `exemplo`. Com `"exemplo": true` aparece o selo EXEMPLO; troque o `link` `"#"` pelo link de afiliado real e remova `exemplo`. Links reais saem com `rel="sponsored nofollow noopener"`. Os placeholders atuais não têm links nem preços reais.

## Redes e contato

`data/social.json`: só entradas com `"ativo": true` aparecem. Facebook está só como texto (falta URL); Instagram e TikTok estão ocultos. O e-mail de contato é `emailContato` em `data/site.json` (hoje `[TODO e-mail de contato]`).

## Plugar o AdSense (com domínio próprio)

1. Publique em domínio próprio e gere com `BASE_PATH=""` e `SITE_URL=https://seudominio.com.br` (ajuste também o workflow).
2. Gere o `ads.txt` na raiz de `dist/` acrescentando em `build.mjs`, perto do `robots.txt`, a linha `escreve('ads.txt', '...\n')` com o conteúdo fornecido pelo AdSense: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`.
3. Cole o script do AdSense no `<head>` do template, no lugar do comentário `ADSENSE` em `pagina()` no `build.mjs`.
4. Cole o código de cada bloco dentro dos contêineres `.ad-slot` (`header`, `artigo`, `sidebar`), também em `build.mjs` (função `adSlot`).
5. Atualize a Política de Privacidade, que hoje diz que anúncios "poderão" ser exibidos.

Os `.ad-slot` ficam ocultos por padrão. Para visualizar as posições, adicione `class="show-ads"` ao `<body>` (borda tracejada). Nenhum código ou ID do AdSense está incluído.

## Atualizar o artigo do Palmeiras com o placar

Edite `content/artigos/palmeiras-sundowns-doha-final-psg.md`: remova ou troque o bloco `> **Aviso:** ...`, acrescente o placar e os autores dos gols (por exemplo em uma nova seção `## Como foi o jogo`), ajuste `titulo`/`resumo` ao resultado e atualize `data` se quiser. Depois, commit e push na `main`.

## Imagens no repositório
As imagens ficam em `img-b64/*.b64` (base64) e o CI as decodifica para `img/` com `node scripts/decode-img.mjs` antes do build. Para build local: rode esse comando uma vez (ou use as .webp já presentes em `img/`). Para adicionar imagem nova: gere o .webp em `img/` e o .b64 correspondente (`base64 -w0 img/x.webp > img-b64/x.webp.b64`).
