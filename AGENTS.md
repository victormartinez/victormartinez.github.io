# AGENTS.md — vcrmartinez.com

Site pessoal de Victor Martinez (Gatsby 5 + React 18, GitHub Pages). Este
arquivo é para agentes de código; o `README.md` é a documentação para pessoas e
tem o detalhe dos fluxos. Aqui fica o que não dá para deduzir lendo o código:
comandos, convenções, armadilhas e o que nunca fazer.

**Tudo no repositório é em português do Brasil**: identificadores, comentários,
mensagens de commit, textos de UI e documentação. Siga o mesmo padrão.

## Mapa do repositório

| Caminho                        | O que é                                                                                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `content/notas/`               | Anotações de estudo. **Pasta = URL** sob `/notas-de-estudo/`; só o `index.md` de cada pasta vira página. Formato em `content/notas/README.md`. |
| `content/blog/`                | Textos do blog, `AAAA-MM-DD-slug/index.md` → `/textos/<slug>/`. Nasce rascunho.                                                                |
| `content/linkedin/`            | Posts do LinkedIn (texto puro). **Fora do git** (`.gitignore`) e fora do site.                                                                 |
| `content/_old/`                | Blog antigo, talks e archive. Nenhum plugin lê. Não mexer, não migrar sem pedido.                                                              |
| `_old-src/`                    | `src/` do site antigo (Gatsby 2). Fora do build. Não mexer.                                                                                    |
| `src/`                         | Site: `pages/`, `templates/`, `components/`, `utils/`, `config/site.js`, `styles/style.css`.                                                   |
| `gatsby-node.js`               | Slugs, `fields.colecao`, hierarquia das notas, tipos do GraphQL.                                                                               |
| `scripts/lib/`                 | Formato de nota, texto e post num lugar só (frontmatter, slug, criação).                                                                       |
| `scripts/editor-notas/`        | Editor local (`make editor`): servidor Node sem dependências + página estática.                                                                |
| `scripts/com-node.sh`          | Carrega o nvm e o Node do `.nvmrc` antes de rodar um comando.                                                                                  |
| `.github/workflows/deploy.yml` | Push na `main` → build → GitHub Pages. **Todo push na main vai ao ar.**                                                                        |

## Comandos

O `node` **não está no PATH** deste ambiente: ele vem do nvm. Use sempre o
`make` (cada alvo passa por `scripts/com-node.sh`) ou, para rodar um script
direto, `./scripts/com-node.sh node <script>`.

```bash
make                            # lista os alvos
make dev                        # gatsby develop em http://localhost:8000
make build                      # gera public/ — é a verificação principal
make servir                     # serve public/ em http://localhost:9000
make editor                     # editor de notas/textos/LinkedIn em http://localhost:8100
make nova-nota CAMINHO="tema/sub" TITULO="..."
make novo-texto TITULO="..."
make limpar                     # limpa .cache e public
./scripts/com-node.sh npx prettier --write <arquivos>   # formatar só o que mudou
```

Variáveis úteis do editor: `PORTA=8101` (outra porta), `NAO_ABRIR=1` (não abre o
navegador; use em testes e automação).

### Nunca rodar sem pedido explícito do dono

- `make publicar` — commita `content/` e faz push na `main`, ou seja, **publica**.
- `npm run deploy` — publica direto no branch `gh-pages`.
- `git push` na `main` — o workflow faz deploy de qualquer push.
- `npm run format` — reformata o repositório inteiro (`_old-src/`, `content/_old/`,
  conteúdo publicado) e polui o diff. Formate só os arquivos alterados.

## Conteúdo

- **Texto** (`content/blog/`) só vai ao ar com `publicado: true`. Rascunho é o padrão.
- **Nota** (`content/notas/`) nasce publicada; o estágio é o selo `maturidade`
  (`em-aberto` | `revisada`). `publicado: false` tira do ar.
- Nota precisa de `index.md` em **todas** as pastas acima dela; sem isso é órfã e
  o build a deixa de fora com um `warn`. `make nova-nota` e o editor criam os
  ancestrais sozinhos.
- Frontmatter é **plano** (chave: valor por linha), lido por um parser próprio em
  `scripts/lib/markdown.mjs`. Nada de YAML aninhado.
- Campo novo de frontmatter precisa ser declarado em `createSchemaCustomization`
  (`gatsby-node.js`), senão a query não o enxerga.
- Toda query `allMarkdownRemark` filtra por `fields.colecao` (`"blog"` ou
  `"notas"`). Sem o filtro, notas vazam para a home, `/textos/` e o RSS.
- Imagens ficam na pasta do próprio `index.md` e são referenciadas por caminho
  relativo (`![alt](figura.png)`).
- `site.textosNoAr` em `src/config/site.js` liga e desliga a seção Textos. Hoje
  está `false`.

## Editor (`scripts/editor-notas/`)

- Servidor em `servidor.mjs` com `node:http`, **sem dependência nova**; página em
  `pagina/` (HTML/CSS/JS puro, sem build). A prévia usa `remark-parse`,
  `remark-gfm` e `prismjs` que já estão em `node_modules` (transitivos do Gatsby).
- O que varia por coleção fica no registro `COLECOES` (id, validação,
  frontmatter, listagem, criação). Ler, salvar, conflito, imagem e prévia são
  comuns. Para uma coleção nova: módulo em `scripts/lib/`, entrada em `COLECOES`
  e a aba em `pagina/`.
- Formato de nota e de texto vive **só** em `scripts/lib/`. `nova-nota.mjs`,
  `novo-texto.mjs` e o editor usam as mesmas funções. Não duplicar.
- Invariantes de segurança que não podem regredir: escuta só em `127.0.0.1`;
  recusa `Host` fora de `localhost:<porta>` e `Origin` diferente em métodos de
  escrita; id validado por segmento (`[a-z0-9-]`) antes de qualquer acesso a
  disco; imagem só PNG/JPG/GIF/WebP/SVG.
- Salvar **não** publica. Conflito de escrita é por hash do conteúdo (409), não
  por mtime. Arquivo igual não é regravado (a data `atualizado` só anda quando o
  conteúdo muda).

## Convenções de código

- **CSS único e global** em `src/styles/style.css`, com classes. Sem CSS-in-JS,
  sem framework, sem `style=""` inline (exceto valores calculados das faces dos
  blocos Lego em `lego.js`).
- Sem dependência nova sem perguntar. O projeto prefere resolver com o que o
  Gatsby já traz.
- Comentários explicam **por quê**, não o quê. Decisões não óbvias ganham um
  comentário curto no lugar.
- Prettier: `arrowParens: avoid`, `semi: false`. Formate só os arquivos alterados
  e confira que o diff não ganhou mudança sem relação.
- Caracteres especiais sempre por escape ASCII: `/\p{M}/gu` para tirar acento
  (não `̀-ͯ`), `" "` em vez do caractere literal. O Prettier já
  converteu escapes em caracteres invisíveis uma vez.
- Datas do frontmatter são lidas como UTC em `src/utils/data.js` para não
  escorregar um dia; `hoje()` nos scripts usa a data local do autor.
- GNU Make 3.81 (o do macOS) não tem `.ONESHELL`: recipe com mais de um passo vai
  para um script em `scripts/`, não para linhas encadeadas no Makefile.

## Verificação

Não há testes automatizados. O que vale:

1. `make build` precisa terminar com exit 0. Avisos esperados: "non-page
   component" para `src/templates/texto.js` (não há texto publicado) e a query de
   `src/pages/textos.js` enquanto `textosNoAr` for `false`.
2. Conferir o `public/` gerado (páginas, `sitemap-0.xml`, `rss.xml`) quando a
   mudança toca conteúdo ou rotas.
3. UI: `make servir` ou `make dev` + Chrome headless (puppeteer-core no
   scratchpad, fora do repo). Em 390 px não pode haver rolagem horizontal.
4. Editor: `NAO_ABRIR=1 PORTA=8101 make editor` e `curl` na API, sem tocar o
   conteúdo real. Copie as notas reais para fora antes e compare com `diff -r`
   depois.
5. Conteúdo, imagens, `public/` e `.cache/` criados para teste são **removidos**
   antes de encerrar.

## Git

- Mensagens no formato `tipo(escopo): descrição` em pt-BR, no presente:
  `feat(home): …`, `fix(editor): …`, `content: …`, `docs: …`, `ci: …`,
  `refactor(scripts): …`, `chore: …`.
- Commit de conteúdo (`content: …`) leva só `content/`.
- Trabalho de código vai em branch ou worktree; a `main` publica no push.
- Numa worktree em `.claude/worktrees/`, `node_modules` não existe: crie um
  symlink para o do checkout principal (já está no `.git/info/exclude`).
