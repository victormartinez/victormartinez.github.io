---
title: "3. PRDs AI-native"
description: "Como escrever um PRD de produto de IA que define critérios de qualidade, saídas-ouro e rubrica de avaliação antes da primeira linha de código."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-25
ordem: 30
# publicado: false <- descomente para tirar esta nota do ar
---

## Visão geral

O PRD tradicional costuma ser uma lista de funcionalidades em forma de user stories. Seu papel é organizar um backlog de capacidades a construir e entregar ao longo do tempo. Isso diz à engenharia **o que construir, mas não o que é "bom"**. Uma IA gera infinitas variações de um rascunho de e-mail. Quais delas são ótimas? **Um PRD _AI-native_ define critérios de qualidade, golden outputs e uma rubrica de avaliação antes do time de engenharia escrever a primeira linha de código.**

### A v1 já nasce com as funcionalidades

Agentes construídos sobre modelos de fronteira tem muitas capacidades _out-of-box_, só que com baixa confiabilidade. Por exemplo, o Claude Code tem ferramentas de programação lançadas em fevereiro de 2025. Das 7 grandes releases desde então, 5 foram melhorias de desempenho da capacidade que já existia no lançamento (programação agêntica), e só 2 trouxeram algo de fato novo:

| Tipo | Releases |
| --- | --- |
| Novidade | Conectores de ferramentas via MCP; agentes em segundo plano |
| Desempenho | Templates de tarefa (SKILL.md); Agent Skills para Office e PDF; dicas de prompt e suporte a regras; busca de ferramentas com carregamento sob demanda de contexto; modelo novo com 1M de contexto |

A maior parte do trabalho depois do lançamento foi deixar o produto melhor, não acrescentar funcionalidades.

### O que muda no PRD

- Como a v1 de um produto agêntico já tem boa parte das funcionalidades, o PRD de IA se concentra em **definições de qualidade e notas de desempenho**.
- O PRD de IA não é o primeiro passo do ciclo. Só deve ser escrito depois dos vibe checks iniciais (prototipagem manual) e de testes de prompt que mostrem o que é possível.

## PRD tradicional vs. PRD AI-native

O PRD tradicional descreve um sistema que alguém vai construir. O PRD AI-native descreve a barra de qualidade que um sistema precisa atingir e o mecanismo para saber se ele atinge. O PRD define a barra de qualidade, não uma lista de funcionalidades.

| PRD tradicional | PRD nativo de IA | O que muda |
| --- | --- | --- |
| Objetivos e métricas de sucesso | Rubrica de avaliação | De DAU e conversão para acurácia e latência |
| User stories e casos de uso | Saídas-ouro | Mostram de forma concreta o que é "ótimo" |
| Requisitos funcionais | Lógica de prompt e ferramentas | Instruções de sistema, ferramentas de API, regras de falha |
| Especificação de UX | Substituída pelo protótipo | O design fica implícito nas golden-outputs |
| Perguntas em aberto | Estratégia de dataset | As incógnitas viram datasets a coletar |
| (sem equivalente) | Tratamento de _edge cases_ | O que fazer quando o modelo falha |

Três componentes novos merecem atenção: _golden outputs_, rubricas e dataset.

### Golden outputs

Ancoram o entendimento de qualidade. Cada funcionalidade deve trazer exemplos concretos de saídas fortes e fracas. As fortes mostram o que é "ótimo". As fracas esclarecem os limites e os modos de falha. Os exemplos devem incluir também casos complicados: entradas incompletas, instruções contraditórias e contexto ambíguo. É nessas situações que as decisões de qualidade mais pesam.

### Rubrica de avaliação

Traduz intuição em padrões compartilhados. Nesta fase a rubrica é propositalmente "de vibe": descreve o que importa e por quê, não como a medição será automatizada. Uma boa rubrica deixa claro o que acurácia significa no domínio, quais trade-offs são aceitáveis e quais falhas nunca são permitidas. A automação vem depois, a clareza vem primeiro.

No PRD de exemplo do agente de triagem a rubrica é explícita: acurácia de categorização acima de 92%, precisão de sentimento acima de 85%, latência abaixo de dois segundos e taxa de alucinação zero.

### Estratégia de curadoria do dataset

Começa como exploração. Os exemplos iniciais nunca bastam: conforme usuários reais interagem com o sistema, surgem variações que ninguém previu. A especificação deve trazer um plano para capturar e rotular esses casos, para entender quem são os usuários, como eles diferem e onde o sistema tropeça. Com o tempo, essa exploração produz um dataset que reflete a realidade e não as suposições.

Em vez de ser teórico, o PRD em que a engenharia começa a trabalhar deve ter exemplos de saídas-ouro vindos de um conjunto variado de entradas. Por isso é crítico que o PM consiga prototipar e fazer vibe checks antes de escrever o PRD formal.

## PRD de exemplo: triagem de tickets de suporte

Os três componentes vitais aparecem juntos em um PRD curto, mas completo, do agente de triagem. Ele é escrito depois da prototipagem e vem acompanhado de um dataset-ouro de 50 linhas. O cabeçalho já mostra a diferença para um PRD comum: além do responsável, traz o status (prototipagem) e o modelo padrão usado.

![Diagrama "Anatomia de um PRD AI-native". À esquerda, o documento do PRD de triagem de tickets de suporte, de cima para baixo: cabeçalho com responsável, status "prototipagem" e modelo padrão; seção 1, problema e valor de negócio, em um parágrafo curto; seção 2, lógica de prompt e dataset, com o resumo da instrução de sistema e o dataset-ouro de 50 tickets em anexo; seção 3, especificação de ferramentas, em tabela com ferramenta, ação, entrada e para quê; seção 4, critérios de avaliação, em tabela com métrica, alvo e por que importa (categorização acima de 92%, sentimento acima de 85%, latência abaixo de 2 segundos, alucinação 0%); seção 5, tratamento de casos de borda, em lista; seção 6, protótipo e primeiros achados, em lista de achado e ação; seção 7, restrições técnicas, em lista com privacidade e custo. À direita, ao lado de cada seção, uma anotação com o formato dela e o que entra.](./anatomia-prd-ai-native.png)

O PRD tem sete seções:

| Seção | O que entra | No exemplo |
| --- | --- | --- |
| 1. Problema e valor de negócio | A dor e a solução em poucas linhas | As lideranças de suporte gastam cerca de 4 horas por dia etiquetando tickets, o que atrasa os casos prioritários. A solução é um agente em segundo plano que classifica em tempo real por intenção, sentimento e urgência |
| 2. Lógica de prompt e dataset | Resumo da instrução de sistema e o dataset-ouro anexado | Categorizar em Técnico, Cobrança ou Pedido de funcionalidade; atribuir sentimento; sinalizar para um humano se Frustrado ou Irritado, qualquer que seja a categoria. Anexo: 50 tickets históricos com rótulos "ouro", usados em few-shot |
| 3. Especificação de ferramentas | As APIs que o agente consulta antes de decidir, com ação, parâmetro e propósito | Ver a tabela de ferramentas abaixo |
| 4. Critérios de avaliação | Métrica, alvo e por que importa | Ver a tabela de critérios abaixo |
| 5. Tratamento de _edge cases_ | O que fazer quando o modelo não dá conta | Ver a lista abaixo |
| 6. Protótipo e primeiros achados | Link para a demo interna e o que o vibe check mostrou | Ver a lista abaixo |
| 7. Restrições técnicas | Privacidade e custo | Ver a lista abaixo |

### Ferramentas

| Ferramenta | Ação | Entrada | Para quê |
| --- | --- | --- | --- |
| Consulta de usuário | Consulta ao banco interno | E-mail do usuário | Saber se é cliente VIP ou Enterprise, para subir a prioridade |
| Checagem de assinatura | API de cobrança | ID do cliente | Confirmar plano pago ativo antes de encaminhar ao suporte técnico prioritário |
| Busca no Jira | API do Jira | Palavras-chave | Ver se já existe incidente ativo ou bug conhecido que bate com a reclamação |
| Escrita no CRM | API do CRM | ID do ticket e etiqueta | Gravar a classificação final e a nota de sentimento no registro |

### Critérios de avaliação

| Métrica | Alvo | Por que importa |
| --- | --- | --- |
| Acurácia da categorização | > 92% | Evitar mandar problemas de cobrança para o time de desenvolvimento |
| Precisão do sentimento | > 85% | Evitar alarmes falsos sobre usuários frustrados |
| Latência | < 2 s | Precisa ser mais rápido que a triagem manual |
| Taxa de alucinação | 0% | Nunca inventar IDs de ticket ou nomes de usuário |

Evals genéricos de prateleira, como tom ou utilidade da resposta do LLM, não são métricas principais de sucesso neste fluxo.

### Edge cases

- **Fallback de baixa confiança:** se a confiança do modelo for menor que 0,7, não etiquetar automaticamente. O ticket vai para uma fila de revisão humana.
- **Monitoramento de drift:** auditoria manual semanal em 5% dos tickets etiquetados pela IA.
- **Ciclo de feedback:** uma pergunta para o time de suporte em cada ticket: "esta etiqueta está correta?" (sim ou não).

### Primeiros achados do protótipo

- Entradas muito curtas ("Socorro!") causam alucinação de categoria. Ação: criar um modo de "precisa de esclarecimento".
- Cerca de 20% dos tickets trazem dois problemas (por exemplo, "não consigo entrar e preciso atualizar meus dados de cobrança"). O modelo atual pega só o primeiro. Ação: instruções de classificação com múltiplos rótulos.
- O modelo teve dificuldade com sarcasmo. Ação: 5 exemplos de reclamação sarcástica entraram no dataset-ouro, para few-shot no prompt de sistema.

### Restrições técnicas

- **Privacidade:** remover todos os dados pessoais (e-mails, telefones) com um pré-processador de regex antes de enviar à API do LLM.
- **Custo por ticket:** manter a categorização abaixo de US$ 0,01 para preservar o ROI.

## Quando o agente deve dizer "não sei"

A maioria dos PRDs define o que o agente faz quando tudo corre bem. Poucos definem o que ele faz quando não sabe. Essa lacuna produz alucinações, e não porque o modelo está quebrado: ninguém disse a ele que admitir incerteza era uma opção.

O limiar do "não sei" é uma decisão de produto. Pertence ao PRD e muda conforme o domínio:

- um assistente de documentos jurídicos que inventa uma citação de jurisprudência é um passivo;
- uma ferramenta de brainstorming que se resguarda em toda sugestão é inútil;
- o limiar certo depende do modo de falha que mais assusta.

### Conservador ou permissivo

| | Conservador | Permissivo |
| --- | --- | --- |
| Custo da falha | Alto | Baixo |
| Onde se aplica | Jurídico, médico, financeiro e produtos próximos de compliance | Pesquisa, brainstorming e ferramentas exploratórias |
| Comportamento | Recusar quando a evidência é ambígua ou contraditória | Sintetizar e acrescentar ressalvas; resguardar-se demais estraga a experiência |

Na abordagem conservadora, o agente se recusa a responder quando:

- a informação relevante não está nos principais documentos recuperados;
- as fontes recuperadas se contradizem;
- a evidência é ambígua.

Nesse caso, "não tenho informação suficiente para responder isso com precisão" é um estado de sucesso, não uma falha.

Os dois erros de calibragem ficam nos outros quadrantes: risco alto com limiar baixo é a zona de perigo (risco de alucinação), e risco baixo com um agente que recusa demais é UX ruim.

### Como especificar no PRD

Definir o limiar de confiança por tipo de consulta e a linguagem exata que o agente usa ao recusar. "Sua pergunta está fora do que eu tenho de informação confiável" é mais útil que "não sei". Especificar também o que o agente oferece no lugar:

- um caminho alternativo;
- uma sugestão de como reformular a pergunta;
- um escalonamento.

### Como medir

Acompanhar a taxa de "não sei" em produção:

- **acima de 30%:** a recuperação está falhando e os usuários estão batendo em becos sem saída;
- **abaixo de 5%** em um sistema limitado a uma base de conhecimento: sinal de que o agente está preenchendo lacunas com invenção em vez de admitir;
- **de 10% a 20%:** a faixa-alvo para a maioria das aplicações corporativas.

## A virada para o espaço da solução e a análise de traces

O trabalho de produto em IA pede mais tempo **definindo e refinando a solução** do que o papel tradicional de PM pedia. Entender o problema continua sendo responsabilidade do PM, mas o trabalho pesado está em definir e medir qualidade. Prototipar e criar intuição sobre os modos de falha de um agente é trabalho voltado à solução.

Isso leva à **análise de traces**: revisar o registro completo de uma interação entre a entrada (do usuário) e as saídas geradas pelo LLM.

PMs de produtos de IA gastam bastante tempo testando variações de prompt, e também:

- revisando traces pessoalmente para identificar padrões;
- escrevendo e iterando rubricas de avaliação;
- rotulando datasets para calibrar juízes automatizados.

Times que deixam esse trabalho só com engenheiros de ML descobrem rápido que o "product taste" importa, e o desenvolvimento fica mais lento. Um engenheiro consegue implementar a rubrica, mas não consegue definir o que é "ótimo" para os usuários. Isso é trabalho do PM.

## Resumo

- **Foco em qualidade, não em funcionalidades:** o PRD tradicional lista funcionalidades e user stories e diz à engenharia o que construir. O PRD AI-native se concentra em definições de qualidade e notas de desempenho, e diz o que é "bom".
- **O ciclo de desenvolvimento muda:** o PRD de IA é escrito depois dos vibe checks iniciais e de testes de prompt que mostram o que é possível.
- **O papel do PM muda:** mais tempo definindo e refinando a solução, prototipando, revisando traces pessoalmente, escrevendo rubricas e rotulando datasets.
- **Desempenho é o principal tipo de release:** a maioria das releases de um produto AI-native melhora capacidades que já existem, porque a qualidade pede refino contínuo.

### Definições

- **PRD AI-native:** descreve a barra que um sistema probabilístico precisa atingir, com foco em definições de qualidade e notas de desempenho. É escrito depois da prototipagem inicial.
- **Saídas-ouro:** exemplos concretos de pares de entrada e saída, fortes e fracos, que ancoram o entendimento de qualidade do time e esclarecem os modos de falha.
- **Rubrica de avaliação:** padrões compartilhados que traduzem a intuição de produto em critérios mensuráveis, como acurácia, taxa de alucinação e latência. A clareza da rubrica vem antes da automação.
- **Estratégia de curadoria do dataset:** plano para capturar e rotular dados de interações reais, para descobrir variações continuamente e melhorar o agente.
- **Análise de traces:** revisão do registro completo de uma interação entre a entrada do usuário e as saídas geradas pelo LLM.
