---
name: study-notes
description: Transforma a aba do Google Chrome que o usuário está estudando (lição de curso, módulo, curso inteiro ou artigo) em notas de estudo do site, em content/notas/, decidindo se o conteúdo entra num tema existente ou abre um novo e se vira uma nota ou um tema com sub-notas. Recolhe os links da página numa seção ou nota de referências com TL;DR de cada um, escrito em segundo plano pelo agente tldr-writer, e recria como SVG próprio cada imagem com conteúdo (diagrama, gráfico, esquema), sem copiar a original. Funciona de forma incremental, a cada avanço no curso. Use quando o usuário pedir para anotar, documentar ou registrar o que está estudando, "anota essa aba", "próxima lição", "documenta esse curso".
argument-hint: "[tema/sub-tema sugerido]"
---

# Study notes: da aba do Chrome para `content/notas/`

Entrada: a aba que o usuário indicou no Chrome. Saída: notas no formato do site,
gravadas em disco. **Salvar não publica**: quem manda para o ar é o dono, com
`make publicar`. Argumento opcional: `$ARGUMENTS` (um caminho de nota sugerido,
que vale como preferência do dono na decisão de organização).

Leia antes, se ainda não estiverem no contexto: `content/notas/README.md`
(formato), `content/notas/ai-evals/ciclo-de-vida-de-evals/index.md` (modelo de
estilo e profundidade de uma nota), `content/notas/ai-evals/materiais/index.md`
(modelo de referências com TL;DR) e
`content/notas/desenvolvimento-agentico/workflows-com-claude-code/cenario-1-triagem.svg`
(modelo de imagem recriada).

## 1. Ler a aba

Carregue a skill `anthropic-skills:chrome-browser` e as ferramentas
`mcp__claude-in-chrome__*` em uma só chamada de ToolSearch. Chame
`tabs_context_mcp` e **trabalhe na aba que o usuário indicou**; se houver mais de
uma candidata, pergunte qual. Não navegue para outras lições por conta própria:
a unidade de trabalho é a aba. Leia a página como texto (`read_page` ou
`get_page_text`); role e expanda seções recolhidas quando o conteúdo estiver
fracionado na mesma página.

Anote, porque os passos seguintes dependem disso:

- título do curso ou artigo, autor ou plataforma, URL;
- a unidade atual (lição N de M, módulo, capítulo) e o sumário do curso, se
  estiver visível;
- se é um artigo avulso, uma lição, um módulo ou o curso inteiro;
- **todos os links do conteúdo**, com o texto âncora e a frase em que aparecem.
  Conteúdo é o corpo da lição ou do artigo. Fica de fora o que é da plataforma:
  menu, "próxima lição", login, compartilhar, rodapé, e links para outras
  lições do mesmo curso (elas são o curso, não referência). A URL do próprio
  curso ou da página inicial dele conta como fonte;
- **todas as imagens com conteúdo**: diagrama, gráfico, esquema, tabela em
  imagem, captura de tela com informação. Para cada uma, anote o que ela
  mostra, todos os rótulos e números legíveis, a legenda e o parágrafo em que
  aparece. Se o texto estiver pequeno, dê zoom ou abra a imagem na própria aba
  para ler. Foto, ilustração decorativa, logotipo e avatar ficam de fora.

Se a aba não for conteúdo de estudo (tela de login, lista de cursos, vídeo sem
transcrição, página vazia), diga isso e pare.

## 2. Ler a árvore de notas

```bash
./scripts/com-node.sh node .claude/skills/study-notes/scripts/arvore.mjs
```

A saída traz, por nota, título, `ordem`, estágio, descrição, quantos TL;DR estão
pendentes e as URLs citadas no corpo. Com ela responda: algum tema já cobre este
assunto? Alguma nota já cita esta URL ou este curso? Que lições deste curso já
foram anotadas? Quais dos links recolhidos já têm entrada?

## 3. Decidir a organização

Decida e **escreva a decisão em uma frase** antes de criar qualquer arquivo
("Entra como sub-nota de `ai-evals`, lição 4 do curso X, ordem 40; os 3 links
vão para `ai-evals/materiais`").

- **Tema existente ou novo.** O critério é o assunto, não o curso: um curso de
  Kubernetes entra em `kubernetes/` mesmo que a nota existente tenha vindo de um
  livro. Tema novo só quando nenhum tema cobre o assunto. Nome do tema é o
  assunto em pt-BR, não o nome do curso.
- **Uma nota ou um tema com sub-notas.** Artigo ou lição curta vira uma nota.
  Curso com várias lições vira um tema (o `index.md` é o roteiro) com uma
  sub-nota por lição ou por módulo. Se o curso é sobre um assunto que já tem
  tema, ele vira uma sub-árvore desse tema, não um tema novo.
- **Sequência.** Sub-notas de curso levam o número no título (`"3. PRDs
AI-native"`) e `ordem` em passos de 10, na ordem do curso. Número no título e
  `ordem` precisam concordar.
- **Onde ficam as referências.** Depende do que a página é:
  - **artigo avulso**, que vira uma nota só: uma seção `## Referências` no fim
    da própria nota;
  - **parte de algo maior** (lição, módulo, curso, série): a sub-nota
    `materiais` do tema (`"Materiais para aprofundar"`, `ordem: 90`), que
    acumula os links de todas as sessões. A fonte (o curso, o livro) entra em
    "Cursos e livros"; os links citados nas lições, nas seções por tipo
    ("Artigos", "Vídeos", "Ferramentas e benchmarks", "Documentação").
- **Dúvida real** entre duas organizações: pergunte com as duas opções e a sua
  recomendação. Fora disso, decida e siga. Se `$ARGUMENTS` trouxe um caminho,
  ele vence, a menos que crie uma nota órfã ou duplique um tema.

## 4. Não duplicar

Se a lição já tem nota, **atualize** essa nota. Se a aba cobre lições já
anotadas e lições novas, anote só as novas. Link que já tem entrada em
`materiais` ou na seção de referências não entra de novo; se a entrada antiga
estiver "Ainda sem TL;DR.", inclua a URL no lote do passo 7 para completar.
Chamar a skill duas vezes na mesma aba não pode criar uma segunda nota nem uma
segunda entrada.

## 5. Criar e escrever a nota

Crie a nota com o formato do repositório, nunca com frontmatter escrito à mão:

```bash
make nova-nota CAMINHO="tema/sub-tema" TITULO="3. Título da lição" DESCRICAO="Uma frase."
```

Ele cria os `index.md` dos ancestrais que faltarem (ajuste título e descrição
deles depois). Em seguida edite o `index.md` gerado: preencha o corpo abaixo do
frontmatter e, no frontmatter, só troque o valor de linhas existentes
(`ordem`, `atualizado`, `description`); não acrescente chaves nem mude a forma.

Estilo da nota, igual ao modelo de evals:

- português do Brasil, **síntese com palavras próprias**; termos técnicos
  consagrados ficam em inglês; títulos de obras e nomes de ferramentas, no
  original;
- `##` por ideia central (o índice lateral nasce delas a partir de 3), `###`
  para desdobramentos; tabela para comparação; lista numerada para processo;
  `> Dica:` para a armadilha ou o conselho prático;
- `description` de uma frase que resume a nota (vai para a listagem e o
  `<meta>`);
- nada que não esteja na página. Se ela só introduz o assunto, a nota diz isso.
  Mas nada que esteja na página do jeito que está: a nota é reescrita, não
  transcrita nem traduzida frase a frase (regras em "Sem plágio", abaixo);
- **links saem do corpo**: no texto, cite a obra pelo nome ("como propõe Hamel
  Husain em Your AI Product Needs Evals") e deixe o link para a seção ou nota de
  referências. Exceção: link para outra nota do site, por caminho relativo
  (`[O Flywheel de IA](../o-flywheel-de-ia/)`), fica no corpo;
- imagem da página entra na nota como **versão recriada** (passo 6), no ponto
  do texto em que a original aparece.

### Sem plágio: síntese, não cópia

A nota vai ao ar com o nome do dono, em cima de material de terceiros. Ela
precisa ser uma obra própria sobre o que foi estudado, não uma reprodução, e
isso tem de valer na construção, não só no resultado. Restrições que não podem
ser relaxadas:

- **Escreva a partir do que entendeu, não da página.** Primeiro anote, no
  passo 1, as ideias, os dados e os exemplos; depois feche a página mentalmente
  e escreva a nota a partir dessas anotações. Traduzir o texto da página
  parágrafo a parágrafo, mesmo trocando palavras, é cópia.
- **Estrutura própria.** A ordem das seções, os títulos de `##` e `###` e o
  recorte das ideias são decisões suas, pelo que faz sentido para estudo. Não
  espelhe a sequência de títulos e parágrafos da página. Agrupe o que a página
  espalha, resuma o que ela estica, destaque o que ela enterra.
- **Citação literal é exceção, curta e marcada.** Só quando a formulação
  original importa (uma definição canônica, um lema do autor): no máximo umas
  15 palavras, entre aspas, atribuída no próprio texto ("como diz o módulo",
  "nas palavras de Husain"). Poucas por nota. Fora das aspas, nenhuma frase da
  nota pode ser uma tradução direta de uma frase da página.
- **Dados são informação, prosa é autoria.** Nomes, números, listas de itens,
  rótulos de diagrama, exemplos de dataset e trechos de código de exemplo podem
  ser reproduzidos, porque são o conteúdo em si; o texto que os apresenta e
  explica é seu. Exemplos narrados (um caso, uma história de empresa) são
  recontados com as suas palavras, não copiados.
- **Acrescente leitura própria.** Toda nota tem algo que a página não tem:
  ligações com outras notas do site, uma `> Dica:` que sintetiza a lição
  prática, uma tabela que compara o que a página só descreve, um resumo final
  com as ideias centrais reorganizadas.
- **Atribuição sempre.** A fonte aparece no `index.md` do tema (nome do curso
  ou do autor) e em `materiais` ou na seção de referências, com link. Isso é
  crédito, não licença: material atribuído e copiado continua sendo cópia.
- **Tradução não é reescrita.** O original em inglês não torna a nota em pt-BR
  uma obra nova. Vale a mesma régua que valeria se a página fosse em português.

## 6. Imagens: recriar, nunca copiar

Toda imagem com conteúdo anotada no passo 1 ganha uma **versão própria**, feita
por você, salva na pasta da nota. A original nunca é baixada nem referenciada
por URL: é material de terceiros e tem outro visual. O que se preserva é a
informação (estrutura, rótulos, números, relações), não o desenho.

A régua é a mesma do texto: dado é informação, composição é autoria. Rótulos,
números e relações se preservam; a forma de mostrá-los é sua. Antes de abrir o
editor:

- **Desenhe a partir do inventário, não da imagem.** O passo 1 já anotou o que
  a imagem contém (elementos, relações, números, legenda). O SVG nasce dessa
  lista, com a original fora da vista, do mesmo jeito que o texto nasce das
  anotações e não da página.
- **Composição própria.** Orientação, agrupamento, ênfase, forma dos elementos
  e ordem (quando a ordem não é semântica) são decisões suas. Juntar dois
  diagramas em um, desdobrar um em dois, trocar cartões por uma linha do tempo
  ou por uma grade, mostrar o que o texto só descreve (uma contagem, uma
  redução, um ciclo). Não reproduza a estrutura visual da original: "três
  cartões com título, subtítulo e pílulas" na original não pode virar três
  cartões com título, subtítulo e pílulas na sua.
- **O teste de lado a lado.** Se a sua versão, posta ao lado da original, é a
  mesma imagem com outra paleta, redesenhe.
- **Rebaixe o que não precisa ser desenho.** Imagem que é só uma lista ou uma
  tabela em caixas vira lista ou tabela Markdown, não SVG. Se a informação já
  está no texto como lista, o SVG não entra: duplicar não acrescenta.
- **Exceção: quando o layout é a informação.** Matriz 2x2, linha do tempo,
  gráfico com eixos, fluxo em que a sequência é o conteúdo. A estrutura se
  mantém porque mudá-la mudaria o sentido; o resto (forma, orientação, ênfase,
  anotações) continua sendo seu.

Como fazer, no padrão das imagens que já existem em `content/notas/`:

- **Formato SVG escrito à mão**, um arquivo por imagem, nome slugificado e
  descritivo (`ciclo-de-vida-de-evals.svg`, `pass-k-vs-pass-elevado-k.svg`).
  Siga o modelo de `cenario-1-triagem.svg`: `viewBox` com cerca de 760 de
  largura e altura proporcional ao conteúdo; `role="img"` e `<title>` com
  `aria-labelledby`; bloco `<style>` com as variáveis `--ink`, `--muted`,
  `--line`, `--accent`, `--fill` e a redefinição delas em
  `@media (prefers-color-scheme: dark)`; texto em `ui-sans-serif` entre 11 e
  13 px; setas por `<marker>`; um só acento de cor, para o que importa.
- **Fidelidade à informação.** Diagrama e esquema reproduzem todas as caixas,
  setas e rótulos, traduzidos para pt-BR (termo consagrado fica em inglês).
  Gráfico reproduz os dados lidos da imagem, com eixos e legenda; se um valor
  não for legível, diga na nota que é aproximado. Tabela em imagem vira tabela
  Markdown, não SVG. Captura de tela vira esquema do que ela mostra, sem o
  cromo da interface.
- **Alt longo e descritivo**, como os das notas existentes: o que a imagem
  mostra, com os rótulos e os números, em frases, de modo que quem não vê a
  imagem leia a mesma informação. Nada de "diagrama do curso".
- **Posição**: `![alt](./nome.svg)` no ponto do texto em que a original
  aparece, com uma frase antes que a apresente, como em
  `workflows-com-claude-code/index.md`.
- O que não reduz a esquema (ilustração conceitual, fotografia) não ganha
  arquivo: a informação dela, se houver, vai para o texto. Se a imagem for
  central e você não conseguir recriá-la bem, deixe um `[CONFIRMAR: imagem …]`
  no lugar com a descrição, para o dono decidir.

Verifique cada SVG antes de seguir: `xmllint --noout <arquivo>` precisa passar,
e o `--check` do passo 9 confere que todo `![…](…)` aponta para um arquivo que
existe, tem alt e, se for SVG, tem `<title>` e `viewBox`.

## 7. Referências com TL;DR, em segundo plano

Assim que a lista de links novos estiver fechada, **antes** de escrever o corpo
da nota, dispare o agente `tldr-writer` (Agent tool, `subagent_type:
"tldr-writer"`, em segundo plano) com um lote só: todas as URLs novas, cada uma
com o texto âncora e a frase em que foi citada, mais o nome do curso ou artigo.
Ele devolve um bloco por URL com `tipo`, `status`, `secao` e a `entrada` pronta
no formato do modelo. Enquanto ele trabalha, você escreve a nota.

Grave as entradas em duas etapas, para nada se perder se a sessão acabar antes:

1. **Agora, com o que você já sabe.** Escreva cada link no lugar decidido no
   passo 3, na seção certa, como uma linha de lista com o título, o link e uma
   frase tirada do contexto, terminando em "Ainda sem TL;DR." (a mesma marca que
   `ai-evals/materiais` usa).
2. **Quando o agente responder.** Substitua a linha provisória pela `entrada`
   devolvida, na `secao` indicada; crie a seção se ainda não existir, mantendo a
   ordem "Cursos e livros", "Artigos", "Vídeos", "Documentação", "Ferramentas e
   benchmarks". Para `status: inacessivel`, mantenha a linha com "Ainda sem
   TL;DR." e diga isso na resposta final.

Nunca escreva um TL;DR de cabeça: ou vem do agente, que leu a página, ou fica a
marca de pendente. Links que já existiam com "Ainda sem TL;DR." entram no mesmo
lote.

## 8. Atualizar o tema

No `index.md` do tema: uma linha de roteiro por sub-nota (por onde começar, o
que cada uma cobre), a `atualizado` de hoje e, se for curso em andamento, uma
linha de progresso ("Lições 1 a 4 de 12 anotadas"). Garanta que a sub-nota
`materiais` existe e tem a fonte do curso em "Cursos e livros".

## 9. Verificar

```bash
./scripts/com-node.sh node .claude/skills/study-notes/scripts/arvore.mjs --check <slug-criado> <slug-do-tema> <slug-do-tema>/materiais
```

Erros (sem título, órfã, `ordem` repetida) precisam ser corrigidos. Avisos nas
notas passadas (sem descrição, sem seção `##`, corpo vazio) também, porque são
as notas que você acabou de escrever. TL;DR pendente aparece na saída e é
esperado só para link inacessível ou se o agente ainda não respondeu. Imagem
referenciada e ausente, sem alt ou SVG sem `<title>`/`viewBox` é erro. Rode
`make build` só quando criou ou moveu pastas; para uma lição nova dentro de tema
existente, o check basta.

**Revisão anti-cópia**, antes de dar a nota por pronta. Releia a nota inteira
com o texto da página ao lado (o `get_page_text` do passo 1 ou as suas
anotações) e, para cada parágrafo, pergunte: isto é a frase da página traduzida?
Os títulos são os da página? A ordem é a da página? Se a resposta for sim em
qualquer trecho fora de aspas, reescreva aquele trecho a partir da ideia, não do
texto. Quando o texto da página estiver disponível como string, procure também
sequências de oito ou mais palavras iguais entre a página e a nota (traduzindo
de volta termos que ficaram em inglês): cada ocorrência fora de aspas é um
trecho a reescrever. Para cada SVG, duas conferências: contra o inventário do
passo 1, que todo elemento, relação e número da original está na sua versão
(redesenhar não pode perder informação nem inventar hierarquia); e contra a
original, que a composição é outra. A nota só está pronta quando essa revisão
termina sem nenhum ajuste pendente.

## 10. Responder

Poucas linhas: o que foi anotado e onde (caminho em `content/notas/` e a URL
futura em `/notas-de-estudo/...`), a decisão de organização, quantas
referências entraram e quantas ficaram sem TL;DR (e por quê), quantas imagens
foram recriadas e quais ficaram só descritas no texto, o que ficou de fora
e o lembrete de que publicar é `make publicar MSG="..."`. Se o agente ainda não
respondeu quando for responder, diga que as entradas estão provisórias e
complete-as quando a notificação chegar.

## Limites

- Não publicar, não commitar, não rodar `make publicar`.
- Não tocar em notas de outros temas além dos ajustes de índice descritos.
- Não transcrever nem traduzir o curso: a nota é síntese de estudo com
  estrutura e palavras próprias, não cópia do material. Citação literal só
  curta, entre aspas e atribuída. Nada que possa ser lido como plágio.
- Não inventar TL;DR: só o agente, que leu a página, escreve um.
- Não baixar nem linkar imagem de terceiros: toda imagem na nota é recriada.
- Não decidir pelo dono o que é produto do site (ligar seção, mudar textos fora
  de `content/notas/`).
