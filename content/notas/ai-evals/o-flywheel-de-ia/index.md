---
title: "2. O Flywheel de IA"
description: "Por que métricas de uso não bastam em produtos de IA e as cinco fases do ciclo de melhoria contínua da qualidade."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-25
ordem: 10
# publicado: false <- descomente para tirar esta nota do ar
---

## O problema: a lacuna de avaliação

O cenário é comum: a funcionalidade de IA foi bem na demos, um grupo de clientes gostou e ela foi aberta para mais pessoas. A partir daí: (i) o retorno fica confuso: alguns usuários adoram, outros reclamam ou não voltam; (ii) o time não sabe dizer se a IA faz um bom trabalho de forma consistente; (iii) a liderança pergunta como o progresso é acompanhado e não há resposta clara.

Antes, as métricas de uso do produto serviam de ciclo de feedback mas agora isso deixa de funcionar. Enquanto que o **Software tradicional** conduz o usuário por um único "caminho feliz" (visita → cadastro → ativação → conversão), medido por taxa de conversão, o **Produto de IA** gera, a cada interação, uma distribuição larga de resultados personalizados, que não saem iguais 100% das vezes. Métricas de uso não dizem se a IA deu a resposta certa, tomou uma decisão razoável, seguiu a política ou lidou bem com ambiguidade. Essa lacuna de avaliação é o desafio central do desenvolvimento de produtos de IA.

## Medir uso vs. medir trabalho

O desafio deixa de ser levar o usuário até o fim de um fluxo e passa a ser garantir que o trabalho feito pela IA no fim desse fluxo tem uma qualidade alta. As perguntas mudam:

- O sistema resolveu a intenção do usuário ou só respondeu?
- Fez os trade-offs certos sob incerteza?
- Seguiu as restrições que importam para este cliente, neste contexto?
- Quando falhou, falhou de um jeito aceitável?

Nada disso aparece em métricas de engajamento. Daí a necessidade de um sistema novo: **avaliação de IA (AI Evaluation)**.

## Avaliar modelos vs. avaliar aplicações

A avaliação acontece em duas camadas:

| | Camada de modelo | Camada de aplicação |
| --- | --- | --- |
| O que avalia | O que o LLM faz isolado: raciocínio, código, matemática, seguir instruções, segurança | Se a saída atende à expectativa do usuário em contexto real |
| Critérios | Benchmarks padronizados | Acurácia, utilidade, tom, segurança, latência, formato, intenção do usuário, custo |
| Dono | Provedores de modelo e times de pesquisa | Times de produto |
| Ritmo | Muda devagar | Acompanha a iteração do produto |

Aqui vamos focar na **camada de aplicação** a fim de medir e melhorar a experiência do produto. É nela que produtos de IA se diferenciam, e nenhum benchmark externo define o que é qualidade no seu domínio. Esse trabalho é de quem lidera o produto.

## O papel mudou

Quem constrói produto de IA não cuida mais só do problema a resolver. Passa a definir o que é uma saída "boa"; construir a rubrica que dá nota a ela; priorizar o roadmap de melhoria contra essa nota. Isso pede duas habilidades novas: intuição de como agentes funcionam e capacidade de medir a qualidade deles.

## O Flywheel de IA

Bons produtos de IA não nascem ótimos. Eles montam um sistema para melhorar a qualidade de forma consistente, combinando analytics, pesquisa com usuários e avaliação. Não há formato único, mas o ciclo tem cinco fases:

### 1. Agent Success Rate: a nova métrica norte

Uma métrica composta que mede a saída do agente. Ela combina:

- feedback do usuário (👍/👎);
- ações do usuário (baixar, aceitar);
- análise semântica da conversa (prompts repetidos, frustração).

Mesmo assim, uma parte grande das sessões fica com sucesso desconhecido, e conviver com essa incerteza faz parte. Quando o resultado é verificável, a métrica pode ser mais simples: % de tickets resolvidos no suporte, % de sugestões de código aceitas sem edição.

### 2. Análise de traces: a nova fonte da verdade

Um trace é o registro completo das entradas do usuário e das saídas do LLM em uma sessão. A prática é analisar uma amostra de traces para cada intenção principal de usuário que o agente deve atender. Codificar os traces mostra quais modos de erro importam e quais priorizar para subir o Agent Success Rate mais rápido.

### 3. Datasets de referência: golden outputs e edge cases

A análise de traces expõe a distância entre o que se imaginava que os usuários faziam e a diversidade real das interações. O **mapeamento de intenções** (termo que vem de analytics de busca) categoriza as entradas em linguagem natural pelo objetivo do usuário. Em um bot de suporte: troca, reembolso, pedido de informação, atualização de dados sensíveis como pagamento.

Com essas categorias se montam datasets de referência abrangentes, com saídas-ouro e casos de borda.

### 4. Evals offline: os testes unitários do agente

Evals são os testes unitários do agente, e são obrigatórios. É difícil torná-los realistas, sobretudo para agentes de longa duração, mas quanto mais perto se chega, mais rápido se entrega. Sem evals offline razoáveis não dá para testar pequenas mudanças de arquitetura e de prompt antes do release. Mantê-los realistas e atualizados é o que faz o time evoluir em engenharia de contexto.

### 5. Monitoramento online e feedback: registrar os sinais

O uso real é bagunçado e surpreende. Nada substitui monitorar e analisar semanticamente (com anonimização) as sessões de usuários para saber se o agente funciona em produção. Essa camada de observabilidade alimenta o Agent Success Rate e fecha o ciclo.

## Resumo

- Métricas de uso medem se o usuário chegou ao fim do fluxo. Em IA, o que importa é a qualidade do trabalho entregue ali.
- Avaliação de modelo é dos provedores. Avaliação de aplicação é do time de produto, e é o foco do curso.
- O flywheel: métrica norte → traces → datasets → evals offline → monitoramento online, de volta à métrica.
- Evals são centrais, e quem lidera o produto precisa "liderar da trincheira": revisar traces e escrever rubricas pessoalmente, sem delegar tudo a engenheiros de ML.
