---
title: "1. O ciclo de vida de evals"
description: "As três etapas de avaliação de um produto de IA: vibe checks no protótipo, evals offline na construção e monitoramento de usuários na otimização."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-25
ordem: 20
# publicado: false <- descomente para tirar esta nota do ar
---

## Visão geral

A avaliação precisa cobrir o ciclo inteiro de desenvolvimento, do primeiro protótipo à experiência em produção. O ponto de partida também muda: o primeiro passo deixa de ser o PRD e passa a ser prototipar prompts e coletar dados.

Cada fase do produto pede um método de avaliação próprio:

| Etapa | Fase do produto | Método | Como funciona | Objetivo |
| --- | --- | --- | --- | --- |
| 1 | Protótipo | Vibe checks | Revisão manual de algumas dezenas de entradas | Criar intuição e semear as saídas-ouro |
| 2 | Construção | Evals offline | Pontuação automatizada contra datasets guardados | Verificar mudanças antes de entregar |
| 3 | Otimização | Monitoramento de usuários | Acompanhamento em tempo real do desempenho em produção | Pegar regressões e novos casos de borda |

### Armadilha a evitar

A maioria dos times para nos vibe checks, ou constrói uma única avaliação offline de "correção geral" com um dataset pequeno (menos de 100 entradas). Isso não basta. Para experimentar rápido e ter resultados confiáveis é preciso ser bem mais sistemático. Evals sistemáticos permitem entregar muito mais rápido.

## Estudo de caso: agente de triagem de suporte

O exemplo que acompanha o módulo é um agente que roda em segundo plano e classifica automaticamente os tickets de suporte que chegam. O objetivo é eliminar as quatro horas por dia que as lideranças de suporte gastam etiquetando tickets à mão, para os especialistas verem antes os problemas de alta prioridade.

Para cada ticket, o agente define três coisas:

1. **Intenção:** Técnico, Cobrança ou Pedido de funcionalidade.
2. **Sentimento:** Positivo, Neutro, Frustrado ou Irritado.
3. **Urgência:** se o sentimento for Frustrado ou Irritado, sinaliza para intervenção humana com nível Alto ou Crítico.

Um ticket como "fui cobrado duas vezes e ninguém responde" sai como Cobrança, Irritado, urgência Alta com sinalização para um humano. O agente tem acesso a ferramentas: consulta de usuário, assinatura, busca no Jira e escrita no CRM.

O prompt é curto: um papel (analista de suporte ao cliente), as três tarefas acima e uma amostra de tickets já triados como exemplos.

### Protótipo antes do PRD

O primeiro passo tradicional para construir esse agente seria escrever um PRD. Em desenvolvimento com IA, a recomendação é começar pelo protótipo: um prompt bem simples, alguns exemplos e um conector que traz tickets de amostra para triagem.

## Etapa 1: vibe checks (protótipo)

Um vibe check é uma revisão manual com algumas dezenas de entradas variadas. Acontece antes de escrever o PRD, durante a exploração inicial do prompt. Tem dois objetivos: **criar intuição sobre o que o sistema consegue e não consegue fazer** e **semear o primeiro dataset com saídas-ouro**.

Vibe checks são informais, mas sistemáticos. Cobertura importa mais que rigor. As perguntas são: quais casos de uso o modelo trata bem, onde ele falha de forma consistente e que comportamentos surpreendentes aparecem.

### O fluxo

1. Gerar de 10 a 30 entradas de teste, cobrindo personas e casos de uso diferentes.
2. Rodar cada uma no protótipo.
3. Rotular cada saída: ✓ (eu entregaria assim), ~ (precisa de pequenos ajustes) ou ✗ (inaceitável).
4. Anotar por que cada uma passou ou falhou, e os primeiros achados.

Disso saem dois produtos. Os padrões de falha moldam os requisitos de qualidade do PRD. As melhores saídas viram o dataset de referência, usado em few-shot e em evals.

### No agente de triagem

Antes de escrever uma linha do PRD, o time passa um lote de tickets reais pelo protótipo e já descobre padrões como:

- entradas muito curtas ("Socorro!") fazem o agente alucinar a categoria, o que pede um modo neutro de "precisa de esclarecimento";
- a acurácia da categoria começa razoável, entre 50% e 70%;
- a análise de sentimento é fraca, não detecta sarcasmo;
- quando um ticket traz pedidos de mais de uma categoria, o agente às vezes descarta um dos rótulos.

Não são casos de borda que se antecipa em um documento de requisitos. Só aparecem observando o modelo trabalhar, e é por isso que o vibe check acaba moldando o PRD.

### Saídas-ouro

Como o vibe check vem antes de existir uma especificação formal, ele também revela candidatas a saídas-ouro: as respostas ideais que o agente deveria gerar em um conjunto variado de casos. Ao ver onde o agente tropeça, descobre-se o que deve entrar no dataset de referência do PRD, tanto para few-shot quanto para avaliação.

Exemplo de dataset de referência:

| Entrada do usuário | Intenção | Sentimento | Urgência |
| --- | --- | --- | --- |
| Cobrado duas vezes, ninguém responde | Cobrança | Irritado | Alta |
| Adoraria ter um modo escuro | Pedido de funcionalidade | Positivo | Baixa |
| Erro 502 ao exportar relatório desde cedo | Técnico | Frustrado | Alta |
| Como atualizo meu endereço de cobrança? | Cobrança | Neutro | Baixa |
| App quebrado, cancelo se não arrumarem hoje | Técnico | Irritado | Crítica |

Um bom dataset inclui também casos de borda: informação faltando, instruções contraditórias e intenção pouco clara. Por exemplo, um simples "Olá", ou "odeio este app, quero cancelar, mas consigo um desconto no plano Pro?". Entradas ambíguas assim são as mais difíceis para o agente resolver.

## Etapa 2: evals offline (construção)

Evals offline são a pontuação automatizada das saídas da IA contra um dataset guardado (daí o "offline"). Rodam antes de cada release, para verificar rápido se uma mudança de prompt ou uma funcionalidade nova teve o efeito pretendido antes de os usuários receberem a versão.

Nesse ponto já se definiu o que é "bom" e isso está capturado em exemplos. Os exemplos servem para automatizar a análise de traces: o entendimento do time vira uma checagem repetível, que escala para datasets maiores.

### O fluxo

1. Alguém da engenharia faz uma mudança: prompt novo, upgrade de modelo, integração de ferramenta.
2. O sistema roda a mudança automaticamente contra o dataset de referência.
3. O resultado é comparado com a linha de base (a versão anterior).
4. Se a qualidade melhora ou se mantém, a mudança é aprovada para deploy. Se regride, investiga-se e corrige-se antes de entregar.

### No agente de triagem

Um eval offline básico seria um dataset-ouro de 50 tickets históricos com rótulos verificados, usado como referência para toda mudança seguinte.

As métricas de base começam pela taxa de sucesso das tarefas centrais. Com os padrões achados no vibe check, cabem dois evals: um de **acurácia da categorização** e um de **precisão do sentimento** (no exemplo do curso, 92% nos 50 tickets e 85% ao sinalizar usuários frustrados).

Quando sai uma versão nova do modelo, o time roda os 50 tickets e sabe em horas se o upgrade ajuda ou atrapalha. A resposta vale para este produto e esta tarefa, não para um benchmark genérico. Times que investem nessa infraestrutura andam mais rápido.

### Regra prática

Se o time não consegue adotar com confiança um modelo novo no mesmo dia em que ele é lançado, o gargalo é a avaliação. O exemplo citado é o Notion: com evals sistemáticos, o time de IA passou de 3 para 30 problemas corrigidos por dia, e leva um modelo novo a produção em menos de 24 horas.

## Etapa 3: monitoramento de usuários (otimização)

O monitoramento online é o acompanhamento em tempo real do desempenho em produção, incluindo testes A/B. Roda de forma contínua depois do lançamento, para capturar regressões e novos casos de borda.

A avaliação offline só testa o que já se sabe procurar. Pontuar sessões reais de usuários revela o que não foi previsto. Na prática, amostra-se uma parte das sessões (de 1% a 10%) para pontuar, procurando:

- novos modos de falha que estão surgindo;
- mudanças no comportamento dos usuários;
- diferenças entre variantes de experimento.

A diferença entre a nota dos evals offline e a nota do monitoramento online é o **drift** da qualidade em produção.

### O ciclo de feedback

O que o monitoramento encontra volta para as etapas anteriores:

- acrescentar os novos casos de borda ao dataset;
- atualizar as rubricas dos evals;
- retreinar ou reescrever o prompt;
- rodar de novo os evals offline.

### No agente de triagem

Como o agente roda em segundo plano, o monitoramento seria amostrar alguns tickets etiquetados pela IA e passar por um avaliador que pergunta: "esta etiqueta está correta?". A linguagem dos tickets muda e surgem tipos novos de problema, então o que se audita offline e o que acontece online podem se afastar. Antes que isso vire um problema sistêmico, os exemplos novos do monitoramento entram no dataset de referência.

### Regra prática

Se as métricas offline dizem que a qualidade está melhorando, mas as reclamações dos usuários aumentam, está se medindo a coisa errada.

## Demo antes do memo: começar pelo vibe check

Com o ciclo inteiro em vista, fica claro o que se perde ao escrever um PRD sem prototipar e sem vibe checks. Os vibe checks em um protótipo simples identificam os exemplos de maior valor para o PRD e semeiam os datasets dos evals offline.

Em funcionalidades de IA, **o PRD deixa de ser o primeiro passo e vira o segundo ou o terceiro**. O primeiro é o protótipo de prompt e a coleta de dados. E o PRD passa a tratar das expectativas sobre o comportamento da IA, não de uma lista de funcionalidades a entregar.

## Resumo

- **Olhe os dados:** a avaliação cobre o ciclo inteiro do produto de IA, com vibe checks no protótipo, evals offline na construção e monitoramento de usuários na otimização.
- **Demo antes do memo:** o PRD de uma funcionalidade de IA vem depois do primeiro vibe check e trata das expectativas sobre a IA.
- **Vibe checks:** revisões manuais de um protótipo com um dataset pequeno e variado, para sentir os pontos fortes e fracos do agente antes do PRD formal. Informais, mas sistemáticos.
- **Avaliação offline:** pontuação automatizada das saídas contra um dataset guardado, antes de cada release, para verificar o efeito de mudanças de prompt ou de funcionalidades novas.
- **Monitoramento de usuários:** avaliação online e contínua da experiência em produção, para capturar desempenho, regressões e casos de borda. Costuma usar uma amostra de 1% a 10% das sessões.
