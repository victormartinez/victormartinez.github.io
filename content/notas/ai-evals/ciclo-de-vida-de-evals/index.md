---
title: "1. O ciclo de vida de evals"
description: "Três perguntas que um produto de IA faz em fases diferentes, e o método de avaliação que responde a cada uma: vibe checks, evals offline e monitoramento de usuários."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-30
ordem: 20
# publicado: false <- descomente para tirar esta nota do ar
---

## Três perguntas, três métodos

A ideia central deste módulo é que avaliação não é uma etapa, é uma prática que acompanha o produto do protótipo à produção, mudando de forma a cada fase. Cada fase faz uma pergunta diferente e, por isso, pede um método diferente:

| Etapa | Fase do produto | Método                    | Como funciona                                          | Objetivo                                |
| ----- | --------------- | ------------------------- | ------------------------------------------------------ | --------------------------------------- |
| 1     | Protótipo       | Vibe checks               | Revisão manual de algumas dezenas de entradas          | Criar intuição e semear as saídas-ouro  |
| 2     | Construção      | Evals offline             | Pontuação automatizada contra datasets guardados       | Verificar mudanças antes de entregar    |
| 3     | Otimização      | Monitoramento de usuários | Acompanhamento em tempo real do desempenho em produção | Pegar regressões e novos casos de borda |

Dois pontos de partida mudam em relação ao desenvolvimento tradicional. O primeiro passo deixa de ser o PRD e passa a ser prototipar prompts e coletar dados. E o erro mais comum, segundo o curso, não é pular a avaliação: é parar na primeira etapa, ou construir um único eval offline de "correção geral" sobre menos de 100 exemplos e achar que basta. A velocidade de experimentação com resultados confiáveis vem de ser sistemático nas três.

## O caso que acompanha o curso

Os exemplos do módulo giram em torno de um agente de triagem de tickets de suporte. Ele roda em segundo plano, classifica cada ticket que chega e existe para devolver às lideranças de suporte as quatro horas diárias que gastam etiquetando à mão, de modo que os casos graves cheguem antes aos especialistas.

Para cada ticket o agente decide três coisas:

1. **Intenção:** Técnico, Cobrança ou Pedido de funcionalidade.
2. **Sentimento:** Positivo, Neutro, Frustrado ou Irritado.
3. **Urgência:** quando o sentimento é Frustrado ou Irritado, marca para intervenção humana com nível Alto ou Crítico.

Um ticket como "fui cobrado duas vezes e ninguém responde" sai como Cobrança, Irritado, urgência Alta, com sinalização para uma pessoa. O agente consulta ferramentas (dados do usuário, assinatura, busca no Jira, escrita no CRM) e o prompt é curto: um papel de analista de suporte, as três tarefas e um punhado de tickets já triados como exemplos.

O detalhe que importa para o ciclo é a ordem dos acontecimentos: em vez de abrir pelo PRD, o time abre pelo protótipo, com um prompt simples e um conector que puxa tickets de amostra.

## Etapa 1: o vibe check, antes do PRD

Um vibe check é a leitura manual de algumas dezenas de entradas variadas, feita na exploração inicial do prompt. Serve a dois fins: construir intuição sobre o que o sistema consegue e não consegue, e colher as primeiras saídas-ouro. É informal no rigor, mas sistemático na cobertura: o que se quer saber é quais casos o modelo trata bem, onde falha sempre e que comportamentos inesperados aparecem.

O ritual tem quatro passos:

1. gerar de 10 a 30 entradas de teste que cubram personas e casos de uso diferentes;
2. rodar cada uma no protótipo;
3. marcar cada saída com um de três símbolos: ✓ (entregaria assim), ~ (precisa de ajuste pequeno) ou ✗ (inaceitável);
4. anotar o motivo de cada marca e os primeiros padrões.

Dele saem duas coisas que o PRD vai usar: os padrões de falha, que viram requisitos de qualidade, e as melhores saídas, que viram o dataset de referência para few-shot e para os evals.

### O que o agente de triagem revelou

Antes de qualquer linha de PRD, um lote de tickets reais passou pelo protótipo e mostrou:

- entradas muito curtas ("Socorro!") fazem o agente inventar uma categoria, o que pede um modo neutro de "precisa de esclarecimento";
- a acurácia de categoria começa entre 50% e 70%;
- a análise de sentimento não pega sarcasmo;
- tickets com pedidos de mais de uma categoria às vezes perdem um dos rótulos.

Nenhum desses casos apareceria numa sessão de levantamento de requisitos. Eles só se mostram quando se vê o modelo trabalhar, e é por isso que o vibe check acaba moldando o PRD, e não o contrário.

### As primeiras saídas-ouro

Como o vibe check antecede a especificação, ele é também o momento em que surgem as candidatas a saídas-ouro: as respostas ideais para um conjunto variado de casos. O dataset de referência do exemplo:

| Entrada do usuário                          | Intenção                 | Sentimento | Urgência |
| ------------------------------------------- | ------------------------ | ---------- | -------- |
| Cobrado duas vezes, ninguém responde        | Cobrança                 | Irritado   | Alta     |
| Adoraria ter um modo escuro                 | Pedido de funcionalidade | Positivo   | Baixa    |
| Erro 502 ao exportar relatório desde cedo   | Técnico                  | Frustrado  | Alta     |
| Como atualizo meu endereço de cobrança?     | Cobrança                 | Neutro     | Baixa    |
| App quebrado, cancelo se não arrumarem hoje | Técnico                  | Irritado   | Crítica  |

Um dataset útil inclui de propósito os casos difíceis: informação faltando, instruções contraditórias, intenção obscura. Um simples "Olá", ou um "odeio este app, quero cancelar, mas consigo desconto no plano Pro?", são os que mais custam ao agente resolver.

> Dica: o vibe check é barato e por isso é tentador tratá-lo como suficiente. O teste para saber se ele cumpriu o papel é perguntar se ele deixou dois artefatos para trás: uma lista de padrões de falha e uma tabela de saídas-ouro. Se deixou só a sensação de que "parece funcionar", foi uma demo, não um vibe check.

## Etapa 2: evals offline, a mudança passa ou não passa

Quando já se sabe o que é "bom" e isso está capturado em exemplos, o entendimento do time pode virar uma checagem repetível. Evals offline pontuam automaticamente as saídas do agente contra um dataset guardado (daí o "offline"), e rodam antes de cada release para dizer se uma mudança de prompt, de modelo ou de ferramenta fez o que se pretendia.

O ciclo é curto:

1. alguém altera o sistema (prompt novo, upgrade de modelo, integração de ferramenta);
2. a alteração roda contra o dataset de referência;
3. o resultado é comparado com a linha de base da versão anterior;
4. se a qualidade se manteve ou subiu, a mudança segue para deploy; se caiu, volta para investigação.

### No agente de triagem

O eval mínimo é um dataset-ouro de 50 tickets históricos com rótulos verificados, usado como referência para toda mudança seguinte. As primeiras métricas saem direto dos padrões que o vibe check achou: acurácia de categorização (92% nos 50 tickets, no exemplo do curso) e precisão de sentimento (85% ao identificar usuários frustrados). Quando sai uma versão nova do modelo, rodar os 50 tickets responde em horas se o upgrade ajuda ou atrapalha, e responde para este produto e esta tarefa, não para um benchmark genérico.

O curso oferece um teste de maturidade e um exemplo. O teste: se o time não consegue adotar com confiança um modelo novo no dia em que ele é lançado, o gargalo é a avaliação. O exemplo: o time de IA do Notion, com evals sistemáticos, passou de 3 para 30 problemas corrigidos por dia e leva um modelo novo a produção em menos de 24 horas.

## Etapa 3: monitoramento, o que você não sabia procurar

Um eval offline só testa o que já se sabe procurar. O que ninguém previu só aparece em sessões reais. Por isso a terceira etapa é contínua: amostrar de 1% a 10% das sessões de produção e pontuá-las, à procura de modos de falha novos, de mudanças no comportamento dos usuários e de diferenças entre variantes de experimento (inclusive testes A/B).

A distância entre a nota dos evals offline e a nota do monitoramento online tem nome: **drift**. Ela é o sinal de que o que se audita no laboratório e o que acontece em produção se afastaram.

### No agente de triagem

Como o agente trabalha sozinho, o monitoramento é amostrar tickets etiquetados pela IA e passá-los por um avaliador com uma pergunta só: "esta etiqueta está correta?". A linguagem dos tickets muda, tipos novos de problema surgem, e os exemplos novos entram no dataset de referência antes que o desvio vire problema sistêmico.

O alerta do curso para esta etapa é direto: se as métricas offline sobem e as reclamações dos usuários também, o time está medindo a coisa errada.

## O que liga as três etapas

As etapas não são sequenciais no sentido de que uma acaba quando a outra começa. O que cada uma encontra volta para as anteriores, e é esse retorno que faz do ciclo um ciclo:

| O que a etapa encontra              | Para onde volta                            |
| ----------------------------------- | ------------------------------------------ |
| Padrões de falha do vibe check      | Requisitos de qualidade do PRD             |
| Melhores saídas do vibe check       | Dataset de referência dos evals offline    |
| Regressão num eval offline          | Investigação antes do release              |
| Caso de borda novo no monitoramento | Dataset de referência e rubrica dos evals  |
| Drift entre offline e online        | Reescrita do prompt e nova rodada de evals |

Esse encadeamento é também o argumento do curso para inverter a ordem tradicional: **o PRD de uma funcionalidade de IA vem depois do primeiro vibe check**, e passa a tratar das expectativas sobre o comportamento da IA, não de uma lista de funcionalidades a entregar. A nota [PRDs AI-native](../prds-nativos-de-ia/) desenvolve esse formato.

## Em três ideias

- **Uma avaliação por fase.** Vibe check no protótipo, eval offline na construção, monitoramento na otimização. Parar na primeira é o erro mais comum.
- **Demo antes do memo.** O protótipo e o vibe check vêm antes do PRD, porque os casos que importam só aparecem vendo o modelo trabalhar.
- **O que produção ensina volta para o laboratório.** Casos novos do monitoramento entram no dataset, e a diferença entre a nota offline e a online é o drift a vigiar.
