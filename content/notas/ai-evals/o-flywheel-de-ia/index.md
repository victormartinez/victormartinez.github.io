---
title: "2. O Flywheel de IA"
description: "Por que o funil de uso não diz se um produto de IA funciona, quem é dono da avaliação de aplicação e como as cinco fases do flywheel se encaixam num ciclo."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-30
ordem: 10
# publicado: false <- descomente para tirar esta nota do ar
---

## O sintoma

O módulo abre com uma cena que quase todo time que lançou algo com IA reconhece. A demo convenceu, um grupo pequeno de clientes gostou, a funcionalidade foi aberta para todo mundo. Semanas depois, três coisas acontecem ao mesmo tempo: o feedback vira ruído (quem adora e quem desiste convivem nos mesmos números), ninguém consegue afirmar se a IA acerta de forma consistente, e a liderança pergunta como o progresso está sendo medido sem receber uma resposta direta.

O diagnóstico do curso é que o instrumento de medição ficou velho, não o time. O funil de uso, que sempre serviu de ciclo de feedback, mede uma coisa que produtos de IA não têm: um caminho único até o resultado.

## Por que o funil não enxerga

Em software tradicional, o produto conduz todo mundo pela mesma trilha (visita, cadastro, ativação, conversão) e a taxa de conversão diz quantos chegaram ao fim. Em um produto de IA, cada interação gera um resultado diferente, personalizado, e a mesma entrada pode sair de dois jeitos em dois dias. Chegar ao fim do fluxo deixa de significar que o trabalho foi bem feito.

|                          | Software tradicional                | Produto de IA                                                                                                         |
| ------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| O que o usuário percorre | Um caminho feliz, igual para todos  | Uma distribuição larga de saídas, uma por interação                                                                   |
| O que o funil mede       | Quantos chegaram ao fim             | Quantos chegaram ao fim                                                                                               |
| O que o funil não diz    | Pouco: chegar ao fim era o objetivo | Se a resposta estava certa, se a decisão foi razoável, se a política foi respeitada, se a ambiguidade foi bem tratada |

As perguntas que passam a importar são sobre o **trabalho** que a IA entregou no fim do fluxo, não sobre o fluxo: o sistema resolveu a intenção ou só respondeu? Fez os trade-offs certos sob incerteza? Respeitou as restrições deste cliente, neste contexto? Quando errou, errou de um jeito aceitável? Métricas de engajamento não respondem a nenhuma delas. O curso chama essa distância de lacuna de avaliação e a trata como o problema central de produto em IA.

## De quem é a avaliação

Há duas camadas de avaliação, e confundi-las é um erro frequente:

|              | Camada de modelo                                                                      | Camada de aplicação                                                                |
| ------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| O que avalia | O que o LLM faz isolado: raciocínio, código, matemática, seguir instruções, segurança | Se a saída atende à expectativa do usuário em contexto real                        |
| Critérios    | Benchmarks padronizados                                                               | Acurácia, utilidade, tom, segurança, latência, formato, intenção do usuário, custo |
| Dono         | Provedores de modelo e times de pesquisa                                              | Times de produto                                                                   |
| Ritmo        | Muda devagar                                                                          | Acompanha a iteração do produto                                                    |

O curso inteiro vive na camada de aplicação, e a razão é de estratégia, não de escopo: é nela que um produto de IA se diferencia de outro construído sobre o mesmo modelo, e nenhum benchmark externo sabe o que é qualidade no seu domínio. Isso puxa uma consequência para o papel de quem lidera produto. Além de escolher o problema, essa pessoa passa a definir o que é uma saída "boa", a escrever a rubrica que dá nota a ela e a priorizar o roadmap contra essa nota. São duas competências novas: intuição sobre como agentes se comportam e capacidade de medir a qualidade deles.

> Dica: o sinal de que um time ainda está medindo com o instrumento errado é a reunião de resultados em que todos os números de uso sobem e ninguém consegue dizer se o agente melhorou. Se a pergunta "a IA está fazendo um bom trabalho?" não tem uma métrica própria, a lacuna de avaliação está aberta.

## O flywheel em cinco fases

A proposta do curso é um sistema que melhora a qualidade de forma contínua, juntando analytics, pesquisa com usuários e avaliação. O formato varia de produto para produto, mas o ciclo tem cinco fases, e cada uma alimenta a seguinte.

### 1. Uma métrica norte para a saída do agente

O **Agent Success Rate** é uma métrica composta: junta o feedback explícito (polegar para cima ou para baixo), as ações do usuário que revelam aceitação (baixar, aceitar a sugestão) e uma análise semântica da conversa (prompts repetidos, sinais de frustração). Uma fatia grande das sessões fica sem veredito, e o curso pede para conviver com isso em vez de forçar um número. Quando o resultado é verificável, a métrica simplifica: porcentagem de tickets resolvidos, porcentagem de sugestões de código aceitas sem edição.

### 2. Traces como fonte da verdade

Um trace é o registro completo do que o usuário mandou e do que o LLM devolveu em uma sessão. A prática é amostrar traces para cada intenção principal que o agente atende e codificá-los, para descobrir quais modos de erro pesam e quais atacar primeiro para mover a métrica norte. A nota [Princípios de análise de traces](../principios-de-analise-de-traces/) detalha o método.

### 3. Datasets de referência

A leitura dos traces costuma revelar que os usuários fazem coisas bem mais variadas do que o time imaginava. O **mapeamento de intenções**, técnica emprestada do analytics de busca, organiza essa variedade: agrupa as entradas em linguagem natural pelo objetivo de quem escreveu. Num bot de suporte, por exemplo: troca, reembolso, pedido de informação, atualização de dados sensíveis como pagamento. Sobre essas categorias se montam os datasets de referência, com saídas-ouro e casos de borda.

### 4. Evals offline

São os testes unitários do agente, e o curso os trata como obrigatórios. O difícil é mantê-los realistas, sobretudo para agentes de longa duração, mas cada passo nessa direção acelera a entrega, porque permite testar mudanças pequenas de prompt e de arquitetura antes do release. Mantê-los atualizados é também o que faz o time ficar bom em engenharia de contexto.

### 5. Monitoramento online

O uso real é bagunçado e surpreende. Monitorar as sessões em produção e analisá-las semanticamente (com anonimização) é o que confirma se o agente funciona fora do laboratório. Essa camada de observabilidade realimenta o Agent Success Rate e fecha o ciclo.

### O ciclo visto como perguntas

Uma forma de guardar as cinco fases é pela pergunta que cada uma responde e pelo que ela entrega à próxima:

| Fase                   | Pergunta                                     | O que produz                                                |
| ---------------------- | -------------------------------------------- | ----------------------------------------------------------- |
| Métrica norte          | O agente está indo bem?                      | Um número para mover e sessões sem veredito para investigar |
| Análise de traces      | Onde e como ele falha?                       | Modos de erro codificados e priorizados                     |
| Datasets de referência | O que é uma resposta boa para cada intenção? | Saídas-ouro e casos de borda por intenção                   |
| Evals offline          | Esta mudança melhora ou piora?               | Um veredito antes do release                                |
| Monitoramento online   | O que mudou em produção?                     | Novos casos e sinais que voltam para a métrica              |

## Em três ideias

- **O funil mede chegada, não trabalho.** Em IA, o que importa é a qualidade do que foi entregue no fim do fluxo, e isso pede um sistema próprio de avaliação.
- **Avaliação de aplicação é de produto.** Benchmarks de modelo são dos provedores; o que é "bom" no seu domínio só o time de produto define.
- **Liderar da trincheira.** Revisar traces e escrever rubricas é trabalho de quem lidera o produto, não algo a delegar inteiro para engenharia de ML.
