---
title: "3. PRDs AI-native"
description: "O que um PRD precisa dizer quando o produto é probabilístico: a barra de qualidade em vez da lista de funcionalidades, os três artefatos que a definem e a decisão de quando o agente diz que não sabe."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-30
ordem: 30
# publicado: false <- descomente para tirar esta nota do ar
---

## O documento certo para um produto que não repete a resposta

Um PRD clássico é, no fundo, um backlog organizado: user stories que dizem à engenharia o que construir e em que ordem. Isso funciona quando o sistema é determinístico, porque "construído" e "funcionando" são a mesma coisa. Com IA, não são. Um agente que redige e-mails produz infinitas versões do mesmo rascunho, e a pergunta que o PRD tradicional não responde é qual delas é boa.

A proposta do módulo é trocar o objeto do documento: em vez de descrever um sistema a ser construído, o **PRD AI-native descreve a barra de qualidade que o sistema precisa atingir e o mecanismo para saber se atingiu**. Critérios de qualidade, saídas-ouro e rubrica entram antes da primeira linha de código.

## Por que a lista de funcionalidades perdeu importância

O argumento que sustenta a troca é empírico. Agentes construídos sobre modelos de fronteira já nascem com muita capacidade e pouca confiabilidade. O curso usa o Claude Code como exemplo: as ferramentas de programação existem desde o lançamento, em fevereiro de 2025, e das sete releases grandes desde então, cinco melhoraram o desempenho da capacidade original, e só duas trouxeram algo novo:

| Tipo       | Releases                                                                                                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Novidade   | Conectores de ferramentas via MCP; agentes em segundo plano                                                                                                                                       |
| Desempenho | Templates de tarefa (SKILL.md); Agent Skills para Office e PDF; dicas de prompt e suporte a regras; busca de ferramentas com carregamento sob demanda de contexto; modelo novo com 1M de contexto |

Se a maior parte do trabalho depois do lançamento é tornar o produto melhor no que ele já faz, o documento que orienta esse trabalho precisa falar de qualidade e de notas de desempenho, não de uma fila de features. Duas consequências:

- o PRD de IA se concentra em **definições de qualidade e metas de desempenho**;
- ele **não é o primeiro passo**. Só vale escrevê-lo depois dos vibe checks e dos testes de prompt que mostram o que é possível, como descreve [o ciclo de vida de evals](../ciclo-de-vida-de-evals/).

## O que muda, seção a seção

Vale ter a correspondência à mão, porque ela mostra que quase nada se perde: cada seção tradicional tem um sucessor com outra pergunta por trás.

| PRD tradicional                 | PRD nativo de IA               | O que muda                                                 |
| ------------------------------- | ------------------------------ | ---------------------------------------------------------- |
| Objetivos e métricas de sucesso | Rubrica de avaliação           | De DAU e conversão para acurácia e latência                |
| User stories e casos de uso     | Saídas-ouro                    | Mostram de forma concreta o que é "ótimo"                  |
| Requisitos funcionais           | Lógica de prompt e ferramentas | Instruções de sistema, ferramentas de API, regras de falha |
| Especificação de UX             | Substituída pelo protótipo     | O design fica implícito nas golden-outputs                 |
| Perguntas em aberto             | Estratégia de dataset          | As incógnitas viram datasets a coletar                     |
| (sem equivalente)               | Tratamento de _edge cases_     | O que fazer quando o modelo falha                          |

Três dessas peças carregam o peso do documento.

### Saídas-ouro: a qualidade mostrada, não descrita

Em vez de explicar o que é uma boa resposta, o PRD mostra. Para cada funcionalidade, exemplos concretos de saídas fortes, que fixam o padrão, e de saídas fracas, que marcam os limites e os modos de falha. Os exemplos que mais ensinam são os difíceis: entrada incompleta, instruções que se contradizem, contexto ambíguo. São esses casos que obrigam o time a decidir o que quer.

### Rubrica: a intuição posta em palavras

A rubrica converte o gosto do time em um padrão que todos leem igual. Nesta fase ela é deliberadamente qualitativa: diz o que importa e por quê, não como vai ser medido por máquina. Uma rubrica boa deixa claro o que acurácia significa naquele domínio, quais trade-offs são aceitáveis e quais falhas nunca passam. No PRD de exemplo, a rubrica já tem números: categorização acima de 92%, sentimento acima de 85%, latência abaixo de dois segundos, alucinação zero. A automação dessas medidas vem depois; a clareza vem antes.

### Estratégia de dataset: as incógnitas viram coleta

Os exemplos iniciais nunca cobrem o que os usuários reais vão fazer. Por isso o PRD traz um plano para capturar e rotular as variações que forem aparecendo, com o objetivo de descobrir quem são os usuários, em que eles diferem e onde o sistema tropeça. É a seção que substitui as "perguntas em aberto": cada dúvida vira um dado a coletar. O método para desenhar essa coleta é o User Input Grid, em [Princípios de análise de traces](../principios-de-analise-de-traces/).

> Dica: um PRD de IA sem exemplos de saídas-ouro é um PRD tradicional com outro título. O teste é abrir o documento e procurar o par entrada-saída mais difícil que ele traz. Se não há nenhum, o protótipo e o vibe check foram pulados, e é por aí que se corrige.

## O PRD do agente de triagem, por dentro

O módulo entrega um PRD completo, mas curto, para o agente de triagem de tickets de suporte que acompanha o curso. Ele foi escrito depois da prototipagem, vem com um dataset-ouro de 50 linhas e, já no cabeçalho, denuncia a diferença: além do responsável, traz o status (prototipagem) e o modelo padrão em uso.

![Diagrama "Anatomia de um PRD AI-native". À esquerda, o documento do PRD de triagem de tickets de suporte, de cima para baixo: cabeçalho com responsável, status "prototipagem" e modelo padrão; seção 1, problema e valor de negócio, em um parágrafo curto; seção 2, lógica de prompt e dataset, com o resumo da instrução de sistema e o dataset-ouro de 50 tickets em anexo; seção 3, especificação de ferramentas, em tabela com ferramenta, ação, entrada e para quê; seção 4, critérios de avaliação, em tabela com métrica, alvo e por que importa (categorização acima de 92%, sentimento acima de 85%, latência abaixo de 2 segundos, alucinação 0%); seção 5, tratamento de casos de borda, em lista; seção 6, protótipo e primeiros achados, em lista de achado e ação; seção 7, restrições técnicas, em lista com privacidade e custo. À direita, ao lado de cada seção, uma anotação com o formato dela e o que entra.](./anatomia-prd-ai-native.png)

As sete seções, com o que cada uma carrega no exemplo:

| Seção                            | O que entra                                                                     | No exemplo                                                                                                                                                                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Problema e valor de negócio   | A dor e a solução em poucas linhas                                              | As lideranças de suporte gastam cerca de 4 horas por dia etiquetando tickets, o que atrasa os casos prioritários. A solução é um agente em segundo plano que classifica em tempo real por intenção, sentimento e urgência                |
| 2. Lógica de prompt e dataset    | Resumo da instrução de sistema e o dataset-ouro anexado                         | Categorizar em Técnico, Cobrança ou Pedido de funcionalidade; atribuir sentimento; sinalizar para um humano se Frustrado ou Irritado, qualquer que seja a categoria. Anexo: 50 tickets históricos com rótulos "ouro", usados em few-shot |
| 3. Especificação de ferramentas  | As APIs que o agente consulta antes de decidir, com ação, parâmetro e propósito | Ver a tabela de ferramentas abaixo                                                                                                                                                                                                       |
| 4. Critérios de avaliação        | Métrica, alvo e por que importa                                                 | Ver a tabela de critérios abaixo                                                                                                                                                                                                         |
| 5. Tratamento de _edge cases_    | O que fazer quando o modelo não dá conta                                        | Ver a lista abaixo                                                                                                                                                                                                                       |
| 6. Protótipo e primeiros achados | Link para a demo interna e o que o vibe check mostrou                           | Ver a lista abaixo                                                                                                                                                                                                                       |
| 7. Restrições técnicas           | Privacidade e custo                                                             | Ver a lista abaixo                                                                                                                                                                                                                       |

### Ferramentas

| Ferramenta             | Ação                      | Entrada                 | Para quê                                                                      |
| ---------------------- | ------------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| Consulta de usuário    | Consulta ao banco interno | E-mail do usuário       | Saber se é cliente VIP ou Enterprise, para subir a prioridade                 |
| Checagem de assinatura | API de cobrança           | ID do cliente           | Confirmar plano pago ativo antes de encaminhar ao suporte técnico prioritário |
| Busca no Jira          | API do Jira               | Palavras-chave          | Ver se já existe incidente ativo ou bug conhecido que bate com a reclamação   |
| Escrita no CRM         | API do CRM                | ID do ticket e etiqueta | Gravar a classificação final e a nota de sentimento no registro               |

### Critérios de avaliação

| Métrica                   | Alvo  | Por que importa                                                    |
| ------------------------- | ----- | ------------------------------------------------------------------ |
| Acurácia da categorização | > 92% | Evitar mandar problemas de cobrança para o time de desenvolvimento |
| Precisão do sentimento    | > 85% | Evitar alarmes falsos sobre usuários frustrados                    |
| Latência                  | < 2 s | Precisa ser mais rápido que a triagem manual                       |
| Taxa de alucinação        | 0%    | Nunca inventar IDs de ticket ou nomes de usuário                   |

Repare no que ficou de fora: métricas genéricas de prateleira, como tom ou utilidade da resposta, não são critério principal neste fluxo. A rubrica é específica da tarefa.

### Casos de borda, achados e restrições

O tratamento de casos de borda define três mecanismos: um **fallback** (confiança abaixo de 0,7 não etiqueta e manda para fila humana), uma **auditoria de drift** (revisão manual semanal de 5% dos tickets etiquetados) e um **ciclo de feedback** (uma pergunta sim/não ao suporte em cada ticket: a etiqueta está correta?).

A seção de primeiros achados registra o que o vibe check mostrou, sempre no par achado e ação:

- entradas curtíssimas ("Socorro!") geram categoria inventada; ação: um modo de "precisa de esclarecimento";
- cerca de 20% dos tickets trazem dois problemas ("não consigo entrar e preciso atualizar meus dados de cobrança") e o modelo pega só o primeiro; ação: instruções de classificação com múltiplos rótulos;
- sarcasmo confunde o modelo; ação: cinco exemplos sarcásticos entraram no dataset-ouro para few-shot.

As restrições técnicas são duas: remover dados pessoais (e-mails, telefones) com um pré-processador de regex antes de chamar o LLM, e manter o custo de categorização abaixo de US$ 0,01 por ticket.

## A decisão que falta na maioria dos PRDs: quando dizer "não sei"

Quase todo PRD descreve o que o agente faz quando tudo dá certo. Raríssimos descrevem o que ele faz quando não tem base para responder. O módulo liga essa omissão diretamente às alucinações: muitas vezes o modelo não está quebrado, só nunca foi informado de que admitir incerteza era uma saída permitida.

O limiar do "não sei" é decisão de produto e varia com o custo do erro. Um assistente jurídico que inventa jurisprudência é um passivo; uma ferramenta de brainstorming que põe ressalva em tudo é inútil. O ponto certo depende de qual modo de falha assusta mais.

|                | Conservador                                                    | Permissivo                                                                     |
| -------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Custo da falha | Alto                                                           | Baixo                                                                          |
| Onde se aplica | Jurídico, médico, financeiro e produtos próximos de compliance | Pesquisa, brainstorming e ferramentas exploratórias                            |
| Comportamento  | Recusar quando a evidência é ambígua ou contraditória          | Sintetizar e acrescentar ressalvas; resguardar-se demais estraga a experiência |

No modo conservador, o agente recusa quando a informação não está nos documentos recuperados, quando as fontes se contradizem ou quando a evidência é ambígua, e uma resposta como "não tenho informação suficiente para responder isso com precisão" conta como sucesso. Os dois erros de calibragem são os quadrantes cruzados: risco alto com limiar baixo é a zona de alucinação; risco baixo com agente que recusa demais é experiência ruim.

### O que o PRD especifica e como se acompanha

No documento: o limiar de confiança por tipo de consulta, a frase exata da recusa (dizer que a pergunta está fora do que o agente tem de informação confiável é mais útil do que um "não sei" seco) e o que o agente oferece no lugar: um caminho alternativo, uma sugestão de reformulação ou um escalonamento.

Em produção, a taxa de "não sei" vira um indicador com três faixas:

| Taxa de recusa                              | Leitura                                                            |
| ------------------------------------------- | ------------------------------------------------------------------ |
| Acima de 30%                                | A recuperação está falhando e os usuários batem em becos sem saída |
| Entre 10% e 20%                             | Faixa-alvo para a maioria das aplicações corporativas              |
| Abaixo de 5% (base de conhecimento fechada) | O agente provavelmente está preenchendo lacunas com invenção       |

> Dica: a faixa de 10% a 20% é um ponto de partida, não uma meta universal. O que ela ensina é que recusa demais e recusa de menos são ambas falhas, e que a taxa precisa ser olhada junto com a análise dos traces em que a recusa aconteceu.

## O que isso faz com o papel de PM

A soma dessas mudanças desloca o tempo de quem lidera produto para o espaço da solução. Entender o problema continua sendo responsabilidade do PM, mas a parte pesada passa a ser definir e medir qualidade: testar variações de prompt, revisar traces pessoalmente em busca de padrões, escrever e iterar rubricas, rotular datasets para calibrar juízes automatizados. É trabalho voltado à solução, e é por ele que se constrói intuição sobre os modos de falha do agente.

O curso é direto sobre o custo de delegar isso inteiro para engenharia de ML: o time descobre que o "product taste" faz falta, e o desenvolvimento desacelera. Engenharia implementa a rubrica; definir o que é "ótimo" para quem usa é tarefa de produto.

## Em três ideias

- **O PRD define a barra, não a lista.** Critérios de qualidade, saídas-ouro e rubrica substituem user stories, porque a v1 já tem as funcionalidades e o que falta é confiabilidade.
- **Ele vem depois do protótipo.** Sem vibe check não há exemplos difíceis para mostrar, e sem exemplos o documento volta a ser tradicional.
- **"Não sei" é especificação.** O limiar de recusa, a frase e a alternativa oferecida são decisões de produto, e a taxa de recusa em produção diz se foram bem calibradas.
