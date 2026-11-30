---
title: "4. Princípios de análise de traces"
description: "Um método de estudo para ler traces de agentes: quantos bastam, de onde tirá-los com o User Input Grid, como transformar a leitura em trace codes binários e como calibrar o time."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-30
ordem: 40
# publicado: false <- descomente para tirar esta nota do ar
---

## A pergunta que esta lição responde

As três notas anteriores deixaram uma dívida. [O Flywheel de IA](../o-flywheel-de-ia/) colocou a análise de traces como a fonte da verdade do ciclo; [o ciclo de vida de evals](../ciclo-de-vida-de-evals/) pediu vibe checks sobre algumas dezenas de entradas; e [o PRD AI-native](../prds-nativos-de-ia/) terminou com a virada para o espaço da solução. Nenhuma delas disse **como** se lê um trace. É isso que este módulo faz: dá um método de leitura, com começo (de onde vêm as entradas), meio (o que anotar) e fim (quando parar e o que sai disso).

A tese por trás do método é simples: qualquer avaliação automática herda a visão de quem a escreveu. Se a métrica nasce antes de alguém ter lido o que o agente produz, ela mede a hipótese do time, não a experiência de quem usa. Por isso a lição trata a leitura manual como fundação, e a automação como consequência:

![Linha do tempo com quatro marcos, agrupados sob o rótulo de trabalho manual: traces reais (entradas e saídas reais de produção), revisão manual (o que aconteceu, não o que se esperava), nomear falhas (modos de falha recorrentes, rotulados) e exemplos de referência (saídas-ouro e casos de borda). A linha desemboca numa caixa destacada, avaliação automatizada, com evals offline, juízes LLM e monitoramento online. Legenda: a automação só reflete a experiência real porque herda o que a leitura manual encontrou.](./analise-de-traces-e-a-base.svg)

O módulo compara o trabalho com pesquisa de UX, e a analogia ajuda a calibrar a postura: o pesquisador não entra na sessão para dar nota ao usuário, entra para entender. Aqui o objeto são os traces, e a disciplina é a mesma.

> Dica: o atalho mais comum é montar o dashboard antes de ler os traces. Ele parece rigor e economiza tempo na primeira semana, mas cobra depois, quando as reclamações sobem enquanto os números seguem bonitos. Se a sua primeira métrica nasceu antes de você ter lido umas dezenas de traces, ela mede o que você imaginou.

## Vocabulário: trace, span e turno

Um **trace** é tudo o que aconteceu em uma requisição à IA, do primeiro byte de entrada ao último de saída, com os passos do meio e os metadados em volta. Três grupos de coisas moram nele:

![Um trace desenhado como linha do tempo de uma requisição, do zero aos 850 milissegundos. Três barras em sequência: a entrada (span UserQueryInput, com a pergunta sobre política de devolução), o passo intermediário (span VectorStoreRetrieval, top_k 2, dois documentos com scores 0,92 e 0,88) e a saída final (span LLMGeneration, 142 mais 18 tokens, 160 no total). No alto, o trace_id, o user_id e o ambiente de produção. Embaixo, uma faixa de metadados: timestamps, contagem de tokens, versão do modelo e latência acompanham o trace inteiro e cada span.](./o-que-e-um-trace.svg)

Cada etapa interna (a pergunta chegou, a busca rodou, o modelo gerou) é um **span** dentro do trace. E uma conversa com várias trocas tem vários **turnos**, um por entrada nova do usuário. A escolha de granularidade que o módulo recomenda tem dois lados:

- **Uma sessão, um trace.** As idas e vindas de uma mesma conversa ficam juntas, porque é a sequência inteira que se avalia, não a última resposta.
- **Um agente, um trace.** Quando o produto encadeia agentes diferentes, cada tarefa feita por um agente distinto vira o próprio trace, mesmo que para o usuário tudo pareça um fluxo só.

O exemplo é um editor de apresentações com IA, no estilo do Gamma. A pessoa sobe um outline, recebe o deck, abre um slide e pede reescritas até ficar satisfeita. Para ela é uma tarefa. Para quem analisa são duas, com conteúdos diferentes:

![Uma linha do tempo com as cinco ações do usuário: cria do template, envia o outline, edita slides à mão, pede a reescrita de um slide e itera na reescrita. Abaixo, dois trechos destacados viram traces separados. Trace 1, geração: um disparo em que o outline vira deck; registra o outline com o prompt de geração, o conteúdo gerado, os passos intermediários e tokens, latência e versão. Trace 2, reescrita: vários turnos de um agente colaborativo; registra as instruções de cada turno, a saída de cada iteração, a ida e volta inteira e tokens, latência e versão. Legenda: cada tarefa feita por um agente distinto é o próprio trace, e juntá-los esconderia qual dos dois falha.](./um-fluxo-varios-traces.svg)

A separação importa porque a reescrita de um slide é um agente colaborativo, de muitos turnos, enquanto a geração é um disparo só. Misturar os dois num trace esconde qual deles está falhando.

O segundo exemplo é o JSON (simplificado) de um agente de suporte com RAG, respondendo a uma pergunta sobre política de devolução. Vale guardar como referência do que um trace carrega: a pergunta, o span de busca com os documentos recuperados e os scores, e o span de geração com tokens e latência.

```json
{
  "trace_id": "5b8aa5a2d2c872e8321cf37308d69df2",
  "metadata": { "user_id": "user_123", "environment": "production" },
  "spans": [
    {
      "name": "UserQueryInput",
      "inputs": { "text": "What is your return policy?" }
    },
    {
      "name": "VectorStoreRetrieval",
      "run_type": "retrieval",
      "metadata": { "top_k": 2 },
      "outputs": {
        "documents": [
          { "content": "Items can be returned within 30 days.", "score": 0.92 },
          {
            "content": "Must include original receipt for full refund.",
            "score": 0.88
          }
        ]
      }
    },
    {
      "usage": {
        "prompt_tokens": 142,
        "completion_tokens": 18,
        "total_tokens": 160
      },
      "latency_ms": 850
    }
  ]
}
```

## Quantos traces, de onde e até quando

Antes do método em si, três decisões de escopo que o módulo espalha por seções diferentes e que fazem mais sentido juntas.

### De onde vêm as entradas

Três fontes, em ordem crescente de esforço e decrescente de realismo: tickets de suporte e casos de uso reais; design partners e usuários internos; entradas sintéticas geradas por prompt. O critério de escolha nesta fase é **variedade**, não fidelidade. O que se quer é ver o agente diante de personas, intenções e graus de ambiguidade diferentes, e para isso um conjunto sintético bem desenhado serve melhor do que vinte tickets parecidos. A seção do User Input Grid, abaixo, é o método para desenhar esse conjunto.

### Quantos bastam

O módulo não dá um número único, dá um critério: **saturação**. Quando dez traces seguidos, de tipos variados, passam sem revelar nenhuma categoria nova e só repetem as que já existem, a fase de descoberta acabou para aquele critério. Continuar lendo rende pouco; o esforço migra para formalizar o que se achou.

O detalhe que muda a prática é que a saturação é medida **por dimensão de qualidade**, não pelo lote. O exemplo da lição: tom pode saturar com 50 traces, enquanto precisão factual pede 150. Então o contador é um por critério, e a leitura termina em momentos diferentes para cada um.

Juntando os números deste módulo com os das notas anteriores, dá para montar uma régua aproximada:

| Momento                               | Ordem de grandeza              | De onde vem                                            |
| ------------------------------------- | ------------------------------ | ------------------------------------------------------ |
| Vibe check do protótipo               | 10 a 30 entradas               | [O ciclo de vida de evals](../ciclo-de-vida-de-evals/) |
| Padrões começam a se repetir          | 30 a 50 traces                 | Este módulo                                            |
| Rodada de calibração do time          | 20 traces por rodada           | Este módulo                                            |
| Critério saturou                      | 10 seguidos sem categoria nova | Este módulo                                            |
| Dataset-ouro do primeiro eval offline | 50 casos rotulados             | [O ciclo de vida de evals](../ciclo-de-vida-de-evals/) |

### Até onde vai a análise

A análise termina quando os achados viram **trace codes** (a seção "Da leitura livre aos trace codes") e esses códigos têm concordância alta entre revisores. Daí em diante o trabalho é de automação, assunto dos módulos seguintes.

## Montar entradas que valem a pena: o User Input Grid

Pedir a um modelo "gere consultas de teste para o meu agente" dá um lote homogêneo e bem-comportado, exatamente o oposto do que se quer. O **User Input Grid (UIG)** é a resposta do módulo: em vez de pedir consultas, pede-se ao modelo que preencha uma grade cujas dimensões foram escolhidas por quem conhece o produto.

A receita tem cinco passos:

1. **Escolha de três a cinco dimensões** que de fato mudam o comportamento esperado. As sugeridas: perfil de cliente (ICP), persona de quem usa, intenção (a tarefa), quanto contexto a pessoa dá e quão ambíguo é o pedido.
2. **Dê dois ou três valores concretos a cada dimensão**, amarrados a restrições reais do domínio. Para ICP, por exemplo: empresa SaaS de capital aberto (há dados financeiros públicos), B2B privada (quase nada público, é preciso inferir) e saúde (HIPAA e vocabulário próprio).
3. **Cruze e pode.** O exemplo da lição cruza 4 ICPs, 4 personas e 4 tarefas, chega a 64 células e descarta as implausíveis (um executivo pedindo detalhe técnico de baixo nível), ficando com 15 a 20 cenários.
4. **Suje cada cenário com uma complicação real:** falta de contexto (não diz a região), termo ambíguo ("melhor" é receita, crescimento ou satisfação?), janela de tempo vaga ("recente"), exigências que se contradizem ("completo, mas curto") ou uma regra de negócio ("tem de respeitar a lei de privacidade").
5. **Peça ao modelo as frases.** Cada cenário, entregue de forma estruturada, vira duas ou três consultas em linguagem natural.

O desenho abaixo mostra o que acontece com duas das dimensões e com uma célula da grade:

![Uma grade de quatro ICPs por quatro personas, em que algumas células estão riscadas como implausíveis, por exemplo um executivo pedindo detalhe técnico. Multiplicada por quatro intenções, a grade dá 64 combinações, que depois da poda viram 15 a 20. Uma célula destacada vira um cenário: SaaS de capital aberto, gerente de product marketing, cenário competitivo, com a complicação de precisar de dados do Q4 de 2024 e de falar em empresas líderes. Desse cenário, o LLM escreve duas ou três consultas, como quais SaaS dos EUA lideram em satisfação nos relatórios do Gartner de 2025 e quais plataformas de CRM lideram em participação de mercado. A ambiguidade de lidera em quê e a lacuna dos EUA não ditos são de propósito. Legenda: o passo que o pedido de gerar consultas de teste pula é o da complicação, onde os casos de borda nascem.](./grade-do-user-input-grid.svg)

O segundo exemplo é um analisador de contratos jurídicos, com quatro dimensões:

| Dimensão         | Valores                                                             |
| ---------------- | ------------------------------------------------------------------- |
| Tipo de contrato | Trabalho, NDA, fornecedor                                           |
| Papel do usuário | Advogado interno, paralegal, executivo                              |
| Intenção         | Avaliação de risco, extração de cláusulas, checagem de conformidade |
| Contexto         | Contrato completo, parcial (faltando trechos), só verbal            |

Uma célula dessa grade (contrato de trabalho, advogado interno, avaliação de risco, contrato completo) vira um pedido para revisar cláusulas de rescisão fora do padrão que exponham a empresa a litígio na Califórnia, apontando o que foge do template.

> Dica: o UIG é a "estratégia de dataset" que [o PRD AI-native](../prds-nativos-de-ia/) pede sem detalhar. Se o PRD já listou intenções e personas, metade da grade está pronta; o que falta é a coluna das complicações, que é onde os casos de borda nascem.

## Da leitura livre aos trace codes

Com as entradas rodadas, vem a leitura. O módulo a divide em duas passagens com posturas opostas, e a ordem entre elas é a parte que mais vale guardar.

![Funil horizontal em três segmentos que se estreitam. O mais largo, entradas diversas: tickets, design partners e sintéticas, com a meta de cobertura, não perfeição. O do meio, anotações livres: acertos, falhas e surpresas, observando sem pontuar, com a repetição começando entre 30 e 50 traces. O mais estreito, destacado, trace codes: nome curto, definição de uma frase, critério sim/não e dois ou três exemplos, poucos e cada um pronto para virar eval. Legenda: a estrutura emerge no fim, e impô-la aos dez primeiros traces filtra o que ainda não se viu.](./de-traces-crus-a-avaliacao-estruturada.svg)

### Primeira passagem: olhar sem rubrica

Nos primeiros traces não se dá nota. Anota-se tudo o que chama a atenção, o que surpreende para mal e para bem, sem tentar encaixar em categorias. A razão é que uma taxonomia criada cedo demais vira um filtro: a pessoa passa a procurar o que já nomeou e deixa de ver o resto. Os padrões devem emergir da repetição, não de uma estrutura imposta aos dez primeiros casos.

O que costuma aparecer cai em três famílias, e a terceira é a que os times esquecem de registrar:

| Família         | O que é                     | Exemplos que a lição lista                                                                                                            |
| --------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Falhas duras    | Quebras de desempenho       | Fatos alucinados; restrições do usuário ignoradas; falha ao chamar ferramentas; partes do pedido ignoradas; contexto crítico truncado |
| Problemas leves | Lacunas de qualidade        | Tom fora do lugar; correto, mas inútil; sem pista do próximo passo; verboso ou raso                                                   |
| Diferenciais    | Sinais positivos a reforçar | Faz as perguntas certas de esclarecimento; formato de saída consistentemente único                                                    |

Os **diferenciais** merecem código próprio pelo mesmo motivo que as falhas: respostas que o usuário aceita de primeira, momentos em que o agente antecipa a pergunta seguinte, saídas que poupam trabalho depois. São esses casos que viram as saídas-ouro do dataset de referência (a fase 3 do [Flywheel](../o-flywheel-de-ia/)), e só entram lá se alguém os marcou durante a leitura.

### Segunda passagem: dar nome ao que se repete

Em torno de 30 a 50 traces as anotações começam a se repetir, e aí sim se agrupa. Cada grupo de padrões parecidos vira um **trace code**, e um código bom tem quatro partes:

1. um nome curto e concreto;
2. uma definição que cabe numa frase;
3. um critério de sim ou não;
4. dois ou três exemplos que o ilustram.

Para um agente de pesquisa de mercado, o módulo sugere códigos como estes:

| Trace code              | Definição                                                          |
| ----------------------- | ------------------------------------------------------------------ |
| Afirmações sem fonte    | Faz afirmações sem citar as fontes                                 |
| Generalização excessiva | Trata mercados de nicho como homogêneos                            |
| Ambiguidade ignorada    | Assume métricas como "tamanho de mercado" sem pedir esclarecimento |
| Síntese forte           | Liga vários sinais fracos numa visão coerente                      |

O critério binário não é preciosismo. Ele é o teste de que o código está pronto para ser automatizado: se duas pessoas olham o mesmo trace e discordam sobre se o código se aplica, nenhum juiz, humano ou LLM, vai aplicá-lo de forma consistente. A mesma régua aparece no artigo da Anthropic resumido em [Materiais](../materiais/), que pede tarefas escritas de modo que dois especialistas cheguem ao mesmo veredito.

> Dica: trace code é a semente de três coisas que vêm depois: a rubrica do eval, o dataset rotulado e o prompt do juiz. Vale gastar tempo na definição de uma frase, porque ela será copiada para esses três lugares.

## Calibrar o time: de gosto pessoal a padrão compartilhado

A lição insiste que a leitura não é tarefa de uma pessoa, e o argumento não é só de carga de trabalho. Cada função enxerga uma classe de problema que as outras não enxergam:

| Quem                            | O que tende a pegar                      | Exemplos                                                                     |
| ------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------- |
| PMs                             | Violações da promessa do produto         | Lacunas na intenção do usuário, casos de uso faltando, sinais de scope creep |
| Engenharia                      | Fragilidade na execução e na arquitetura | Falhas em chamadas de ferramentas, gargalos de latência, limites de contexto |
| Design                          | Problemas de UX e de formatação          | Tom descasado, problemas de legibilidade, layout confuso                     |
| Especialistas de domínio (SMEs) | Erros que os outros deixam passar        | Erros factuais, lacunas regulatórias, nuance do setor                        |

O mecanismo para transformar quatro leituras pessoais em um padrão é uma rodada de calibração, repetida até convergir:

1. três ou quatro pessoas rotulam, cada uma sozinha, o mesmo lote de 20 traces;
2. o grupo compara os rótulos e discute onde divergiu;
3. as definições dos códigos são apertadas exatamente nos pontos de divergência;
4. a rubrica é atualizada e os casos divergentes são rotulados de novo;
5. nova rodada, até a concordância passar de 90%.

Visto como ciclo, com a saída no lugar certo:

![Ciclo de calibração em cinco caixas: rotular sozinho (3 ou 4 pessoas, os mesmos 20 traces), comparar rótulos e discutir onde divergiu, refinar as definições só nos pontos de divergência, atualizar a rubrica e rotular de novo os divergentes, e medir a concordância entre revisores. Da medição saem dois caminhos: abaixo de 90%, uma seta tracejada volta ao início para nova rodada; acima de 90%, uma seta destacada leva à caixa final, o código está pronto para automação. Legenda: se não converge, o problema é a definição do código, não os revisores.](./rodada-de-calibracao.svg)

O número de 90% é o portão de saída da análise manual. Abaixo dele, o problema está na definição do código, não nos revisores, e automatizar só vai industrializar a ambiguidade. O curso volta a esse limiar quando trata do alinhamento entre juízes LLM e humanos, mais adiante.

## Em três ideias

- **Ler antes de medir.** A automação só reflete a experiência real se nasceu de traces lidos por gente; o resto mede hipóteses.
- **Diversidade é projetada, não pedida.** O User Input Grid troca "gere consultas" por uma grade de dimensões, valores, combinações e complicações, e é dela que saem os casos de borda.
- **O produto da leitura é um código binário com concordância alta.** Saturação diz quando parar de ler; o critério sim/não e os 90% de acordo dizem quando o que se leu está pronto para virar eval.
