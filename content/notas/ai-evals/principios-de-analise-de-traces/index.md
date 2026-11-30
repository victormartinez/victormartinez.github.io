---
title: "4. Princípios de análise de traces"
description: "Como ler traces de agentes de forma repetível: montar entradas diversas com o User Input Grid, revisar saídas em formato livre e agrupar os padrões em trace codes binários."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-30
ordem: 40
# publicado: false <- descomente para tirar esta nota do ar
---

## Visão geral

Antes de automatizar qualquer avaliação, é preciso entender como o sistema se comporta de fato. O caminho é a **análise de traces**: é como o time sai de metas abstratas de qualidade e chega a insights concretos. É o equivalente, em IA, da pesquisa de UX. Em vez de entrevistas e gravações de sessão, estudam-se entradas e saídas reais para entender o que dá certo e o que falha.

Funcionalidade nova, comportamento inesperado e reclamação de usuário aparecem primeiro nos traces reais. A revisão é manual, para ver o que aconteceu, não o que se esperava que acontecesse. O módulo resume essa cadeia num esquema:

![Pipeline em quatro caixas ligadas por setas: traces reais (entradas e saídas reais de produção), revisão manual (observar o que aconteceu, não o que se esperava), nomear falhas (identificar e rotular modos de falha recorrentes) e exemplos de referência (saídas-ouro e casos de borda). Uma seta rotulada "alimenta" desce para uma caixa larga: avaliação automatizada que reflete a experiência real do usuário, com evals offline, juízes LLM e monitoramento online, ancorados em observação.](./analise-de-traces-e-a-base.svg)

> Dica: a maioria dos times tenta pular esta etapa e vai direto para dashboards, benchmarks ou pontuação automatizada. O resultado é previsível: métricas que parecem rigorosas, mas não refletem o que os usuários vivem.

O objetivo da lição é um jeito leve e repetível de fazer análise de traces sem transformá-la em exercício acadêmico. O fluxo tem três movimentos: reunir entradas diversas, revisar as saídas em formato livre e agrupar os padrões em **trace codes** estruturados.

## O que é um trace

Um trace é o registro completo de tudo o que aconteceu dentro de uma única requisição de IA. Ele captura todas as entradas do usuário, todas as saídas do modelo (inclusive os passos intermediários) e os metadados relevantes, como timestamps, contagem de tokens e versão do modelo.

![Esquema em duas partes. No alto, uma faixa diz que o trace é o registro completo de uma única requisição de IA, com todas as entradas, todas as saídas, inclusive passos intermediários, e os metadados. À esquerda, um trecho de JSON com trace_id, metadata (user_id "user_123", environment "production") e uma lista de spans: UserQueryInput, VectorStoreRetrieval e LLMGeneration com latency_ms 850. À direita, três caixas: entradas do usuário (consultas, uploads e instruções de usuários externos), saídas do modelo (respostas finais e todos os passos intermediários de raciocínio) e metadados (timestamps, contagem de tokens, versão do modelo, latência).](./o-que-e-um-trace.svg)

Um trace pode ter um turno só ou vários, em que cada turno é uma nova entrada externa para o LLM. A recomendação do curso é registrar toda a ida e volta entre usuário e IA de uma sessão como **um único trace**. Ao analisar, revisa-se a sequência inteira de trabalho que o sistema fez, não só a saída final.

### Exemplo 1: ferramenta de slides com IA

Alguém se cadastra numa ferramenta de apresentações como o Gamma e, na sequência, cria uma apresentação a partir de um template, envia um outline para gerar os slides, abre slides individuais e os edita, pede à IA para reescrever um slide e itera nessa reescrita em várias trocas.

Para o usuário, é um fluxo contínuo. Por baixo, podem surgir vários traces, conforme os agentes estão organizados: **cada tarefa feita por um agente distinto é o próprio trace**.

![Dois painéis lado a lado. Trace 1, geração de slides: outline do usuário leva a slides gerados; o trace contém o outline enviado mais o prompt de geração, o conteúdo dos slides gerado, os passos intermediários de raciocínio e tokens, latência e versão do modelo. Trace 2, reescrita de um slide: seleciona um slide leva a slide revisado; o trace contém as instruções de reescrita em vários turnos, a saída de cada iteração, a ida e volta colaborativa e tokens, latência e versão do modelo. Legenda: cada tarefa feita por um agente distinto produz o próprio trace.](./um-fluxo-varios-traces.svg)

A reescrita pode ser um grupo separado de traces porque é um trabalho colaborativo com outra parte do produto.

### Exemplo 2: agente de suporte

O segundo exemplo é um JSON simplificado de um trace de RAG (retrieval-augmented generation) num agente de atendimento, em que o usuário pergunta sobre a política de devolução. O trace tem três spans: a pergunta do usuário, a busca no vector store (dois documentos recuperados, com score) e a geração, com uso de tokens e latência.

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

## O fluxo de análise: de traces crus a trace codes

O processo sistemático para sair de traces crus e chegar a categorias estruturadas de avaliação tem três passos.

![Três colunas numeradas. 1, reunir entradas: design partners, tickets de suporte, entradas sintéticas; meta é cobertura, não perfeição. 2, revisar saídas: observar, não pontuar; anotar com generosidade; capturar acertos e falhas; de propósito em formato aberto. 3, agrupar em códigos: juntar padrões parecidos, nomear cada categoria, definir critério sim/não; depois de 30 a 50 traces os padrões emergem.](./de-traces-crus-a-avaliacao-estruturada.svg)

### Passo 1: reunir entradas

Começa-se com um conjunto pequeno, mas diverso, de entradas para passar pelo sistema. Elas podem vir de design partners ou usuários internos, de tickets de suporte ou casos de uso de exemplo, e de entradas sintéticas geradas com prompts.

Nesta fase perfeição não importa, cobertura importa. A ideia é enxergar a amplitude: personas, intenções, níveis de ambiguidade e casos de borda. Em produtos novos, entradas sintéticas costumam ser o jeito mais rápido de explorar o espaço de soluções. A meta não é realismo por si, é estressar o sistema em cenários plausíveis.

### Passo 2: revisar as saídas em formato livre

A revisão é manual e de propósito aberta. Ainda não se pontua nem se julga, só se observa. Em cada trace, anota-se com generosidade tudo o que surpreende e capturam-se tanto as falhas quanto os momentos em que o sistema impressiona.

Três tipos de sinal costumam emergir: **falhas duras** de desempenho, **problemas leves** de qualidade e **comportamento emergente que diferencia o produto**.

![Três colunas. Falhas duras, quebras de desempenho: fatos alucinados, restrições do usuário ignoradas, falha ao chamar ferramentas, partes do pedido ignoradas, contexto crítico truncado. Problemas leves, lacunas de qualidade: tom fora do lugar, correto mas inútil, sem pista do próximo passo, verboso ou raso. Diferenciais, sinais positivos a reforçar: faz as perguntas certas de esclarecimento, formato de saída consistentemente único; e o lembrete de não só corrigir falhas, mas reforçar o que é ótimo.](./tres-sinais-da-revisao-de-traces.svg)

> Dica: no começo, resista à vontade de formalizar. Os padrões aparecem pela repetição, não por estruturar demais os dez primeiros traces.

### Passo 3: agrupar em trace codes

Depois de 30 a 50 traces, a repetição se instala e a estrutura emerge. As anotações são agrupadas em **trace codes**: grupos de padrões parecidos de sucesso ou de falha, em que cada categoria representa um comportamento recorrente que vale acompanhar.

Um trace code forte tem:

1. um nome curto e concreto;
2. uma definição de uma frase;
3. critérios claros de sim ou não;
4. dois ou três exemplos representativos.

#### Exemplo 3: agente de pesquisa de mercado

Para um agente que pesquisa na web e responde perguntas sobre concorrência e informações de empresas, os trace codes poderiam ser:

| Trace code              | Definição                                                          |
| ----------------------- | ------------------------------------------------------------------ |
| Afirmações sem fonte    | Faz afirmações sem citar as fontes                                 |
| Generalização excessiva | Trata mercados de nicho como homogêneos                            |
| Ambiguidade ignorada    | Assume métricas como "tamanho de mercado" sem pedir esclarecimento |
| Síntese forte           | Liga vários sinais fracos numa visão coerente                      |

> Dica: manter os códigos binários (sim/não) força clareza. Se dois revisores não conseguem concordar se algo passa, o código ainda não está pronto para rotulagem automatizada.

Com o tempo, esses códigos viram a base de rubricas, datasets e automação.

## Um dataset diverso: o User Input Grid

Pedir a um LLM que "gere consultas de teste" produz entradas genéricas, que não expõem os casos de borda críticos. O **User Input Grid (UIG)**, mapeado para as intenções dos usuários, organiza essa complexidade probabilística numa grade estruturada de dimensões de consulta que espelha a diversidade de produção.

![Cinco passos empilhados, ligados por setas. 1, definir de 3 a 5 dimensões-chave: ICP, persona, intenção do usuário, riqueza de contexto, nível de ambiguidade. 2, gerar exemplos realistas: 2 a 3 exemplos concretos por dimensão, presos a restrições reais. 3, criar combinações: cruzar as dimensões numa grade e podar as combinações implausíveis até 15 a 20. 4, acrescentar restrições do mundo real: contexto faltando, termos ambíguos, requisitos conflitantes. 5, formular consultas em linguagem natural: usar um LLM para transformar as combinações em consultas realistas de usuário.](./metodologia-user-input-grid.svg)

### A metodologia em cinco passos

1. **Definir de 3 a 5 dimensões-chave.** São as variáveis que criam diversidade relevante no produto. As mais comuns: perfil de cliente ideal (ICP: enterprise, mid-market, SMB), persona (papel do usuário final: engenharia, gestão, executivo), intenção (a tarefa que a pessoa quer cumprir), riqueza de contexto (informação completa ou com lacunas) e nível de ambiguidade (instruções claras ou pedidos vagos).
2. **Gerar exemplos realistas.** Dois ou três exemplos concretos por dimensão, presos a restrições do mundo real. Para ICP: SaaS de capital aberto (dados financeiros públicos), B2B privado (pouca informação pública, é preciso inferir de notícias e rodadas) e saúde (restrições de HIPAA, terminologia especializada). Para intenções do agente de pesquisa de mercado: análise competitiva ("quem são nossos concorrentes diretos e como se posicionam?"), dimensionamento de mercado ("qual o TAM de SaaS vertical na manufatura?") e pesquisa de clientes ("que dores aparecem mais nos reviews do G2?").
3. **Criar combinações.** Cruzam-se as dimensões numa grade: 4 ICPs x 4 personas x 4 JTBDs dão 64 combinações. Removem-se as implausíveis (um executivo pesquisando detalhe técnico de baixo nível, por exemplo) e sobram de 15 a 20 cenários realistas. Uma combinação: ICP SaaS de capital aberto, persona gerente de product marketing, JTBD cenário competitivo, contexto "preciso de dados do Q4 de 2024".
4. **Acrescentar restrições do mundo real.** Complicações realistas: contexto faltando (não diz qual mercado ou região), termos ambíguos ("melhor" pode ser receita, crescimento ou satisfação), sensibilidade ao tempo ("recente" pode ser o último mês ou o último ano), requisitos conflitantes ("abrangente, mas conciso") e regras de negócio ("precisa cumprir as normas de privacidade de dados").
5. **Formular consultas em linguagem natural.** Um LLM transforma cada combinação em consultas naturais de usuário: entrega-se a combinação como entrada estruturada e pedem-se duas ou três variações.

O prompt do exemplo pede cinco consultas naturais para um agente de pesquisa de mercado, com ICP (SaaS de capital aberto), persona (gerente de product marketing), intenção (cenário competitivo), restrição (precisa de dados recentes) e ambiguidade (empresas "líderes"). Saem consultas como "quais empresas de SaaS dos EUA têm as maiores notas de satisfação nos relatórios do Gartner de 2025?" e "quais são as plataformas de CRM líderes em participação de mercado, e quais os seus diferenciais?". Repare que as entradas têm ambiguidade realista ("líder" é satisfação ou participação de mercado?) e contexto faltando (a segunda assume EUA sem dizer).

### Exemplo 4: analisador de contratos jurídicos

O User Input Grid de um agente de análise jurídica teria quatro dimensões:

| Dimensão         | Valores                                                             |
| ---------------- | ------------------------------------------------------------------- |
| Tipo de contrato | Trabalho, NDA, fornecedor                                           |
| Papel do usuário | Advogado interno, paralegal, executivo                              |
| Intenção         | Avaliação de risco, extração de cláusulas, checagem de conformidade |
| Contexto         | Contrato completo, parcial (faltando trechos), só verbal            |

Uma combinação de exemplo: contrato de trabalho + advogado interno + avaliação de risco + contrato completo. A consulta gerada a partir dela pede uma revisão do contrato de trabalho à procura de cláusulas de rescisão fora do padrão que possam expor a empresa a litígio na Califórnia, sinalizando o que foge do template padrão.

## Análise de traces é esporte de equipe

A análise de traces rende mais como esforço multifuncional. Ela transforma o "gosto de produto" subjetivo em padrões confiáveis e repetíveis com os quais o time inteiro se alinha. Cada papel enxerga modos de falha diferentes.

![Quatro caixas de papéis e um fluxo abaixo. PMs pegam violações da promessa do produto: lacunas na intenção do usuário, casos de uso faltando, sinais de scope creep. Engenharia acha fragilidade na execução e na arquitetura: falhas em chamadas de ferramentas, gargalos de latência, limites de contexto. Design levanta problemas de UX e de formatação: tom descasado, problemas de legibilidade, layout confuso. Especialistas de domínio (SMEs) pegam erros que os outros deixam passar: erros factuais, lacunas regulatórias, nuance do setor. O fluxo colaborativo vai de rotular sozinho, comparar rótulos, refinar definições e padronizar até mais de 90% de acordo, com 3 ou 4 pessoas rotulando os mesmos 20 traces de forma independente e depois alinhando.](./analise-de-traces-em-equipe.svg)

O fluxo colaborativo:

1. **Rotulagem independente:** três ou quatro pessoas rotulam, cada uma, os mesmos 20 traces.
2. **Reunião de comparação:** comparam-se os rótulos e discutem-se as discordâncias.
3. **Refinamento:** as definições das categorias são apertadas onde houve divergência.
4. **Padronização:** a rubrica é atualizada e as discordâncias são rotuladas de novo.
5. **Repetição:** até o time passar de 90% de concordância.

### Quando parar: a taxa de saturação

Quanto dado é "suficiente"? Não são milhares de traces. Para-se ao atingir a **saturação**: dez traces consecutivos de tipos diferentes foram revisados, nenhuma categoria nova surgiu e as existentes só se repetem. É o sinal para seguir em frente, porque revisões adicionais rendem cada vez menos e o trabalho passa da descoberta para a formalização.

A saturação é por dimensão. Pode-se saturar "tom" com 50 traces e precisar de 150 para entender os modos de falha de "precisão factual". Cada critério de qualidade tem a própria saturação acompanhada em separado.

### Jogar no ataque, não só na defesa

Análise de traces não serve só para pegar erros. Vale procurar ativamente os padrões positivos e dobrar a aposta na estratégia por trás deles: saídas que os usuários aceitam de imediato, momentos em que o agente antecipa a próxima pergunta e respostas que reduzem o trabalho seguinte. São sinais de gosto de produto. Capturá-los garante que não se elimina só o comportamento ruim, mas também se reforça o que é ótimo.

## Resumo

- **Análise de traces como pesquisa de UX:** é o equivalente de IA da pesquisa com usuários; leva de metas abstratas de qualidade a insights concretos pelo estudo manual de entradas e saídas reais.
- **Diversidade de entradas com o UIG:** a metodologia do User Input Grid estrutura a criação (ou coleta) de dados de teste ao definir dimensões-chave, como ICP e intenção do usuário, e gerar consultas realistas, restritas e ambíguas.
- **Colaboração e padronização:** o trabalho é multifuncional, e um trace code só está pronto para automação quando os revisores atingem alta concordância entre si (acima de 90%).
- **Saber quando parar:** a revisão manual termina na taxa de saturação, quando param de surgir categorias novas de falha ou de sucesso.
- **Jogar no ataque:** procurar também os padrões de sucesso e os diferenciais do produto, não só as falhas, para reforçar o comportamento que funciona.

### Definições

- **Trace:** o registro completo de tudo o que aconteceu numa única requisição de IA, com todas as entradas do usuário, as saídas do modelo (inclusive passos intermediários) e os metadados.
- **Trace codes:** nomes curtos e concretos para padrões recorrentes de sucesso ou de falha, agrupados a partir de anotações livres de revisão; são a base das rubricas e dos datasets automatizados.
- **User Input Grid (UIG):** metodologia estruturada para gerar um conjunto diverso e realista de consultas de usuário, definindo e combinando variáveis como perfil de cliente, persona e nível de ambiguidade.
- **Taxa de saturação:** o ponto em que a revisão manual de traces diversos para de render categorias novas, sinalizando que a fase de descoberta acabou.

O próximo módulo trata dos princípios que dizem quando automatizar a avaliação, qual método escolher e quais erros comuns tornam uma suíte de evals pouco confiável.
