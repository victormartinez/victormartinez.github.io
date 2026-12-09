---
title: "6. Avaliação baseada em código"
description: "O que é um eval por código, as quatro famílias de checagem determinística, os três evals do agente de triagem e como a suíte vira portão de release."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-30
ordem: 60
# publicado: false <- descomente para tirar esta nota do ar
---

## O piso da suíte de evals

A definição é propositalmente modesta. Um eval por código é **uma função Python** que recebe um trace (a string de saída, o log de chamadas de ferramenta, a resposta estruturada) e devolve `PASSED` ou `FAILED`. Sem chamada a modelo, sem distribuição de probabilidade: a mesma entrada produz o mesmo veredito todas as vezes, e esse determinismo é a razão de ser. Por ser barato e instantâneo, ele roda a cada mudança de prompt, a cada troca de modelo, a cada candidato a release, e pode rodar inclusive dentro da requisição em produção, para pegar falhas em tempo real. Como o resultado é reproduzível, as avaliações de versões diferentes são comparáveis entre si.

A imagem que o módulo usa, e que vale guardar, é a de **piso**: os evals por código garantem o mínimo (formato, presença, sequência, limites numéricos) e não dizem nada sobre o teto (se a resposta foi útil, coerente, empática). Para o teto existem o juiz LLM, a revisão humana e o feedback de usuários.

> Dica: se a condição de sucesso cabe numa função Python de menos de dez linhas, é código. Cada hora gasta escrevendo um juiz LLM para algo que uma regex resolve é uma hora tirada dos problemas que só o juiz alcança.

## Anatomia: entrada, checagem e razão

Todo eval por código tem três partes, e a terceira é a que os times mais negligenciam:

| Parte    | O que é                                                                                                                                                                                                 | O que o módulo destaca                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Entrada  | O trace completo: a string de saída, o JSON, a sequência de chamadas de ferramenta, ou uma combinação. Às vezes também a entrada original do usuário, para checar propriedades que dependem de contexto | Perguntas como "a saída cita o ID de ticket correto?" só se respondem comparando saída com entrada |
| Checagem | A lógica: uma condição, um casamento de padrão, uma validação de schema, uma contagem, uma comparação com limiar                                                                                        | Tudo o que se mede aqui se expressa em código, sem precisar entender linguagem                     |
| Saída    | Passou ou falhou, mais uma **razão** em texto                                                                                                                                                           | A razão não é opcional. Quando o trace 38 de 50 falha, é ela que diz por quê sem abrir o trace     |

## Quatro famílias de checagem determinística

Certos trace codes aparecem em quase todo produto e têm condição de sucesso que cabe em código. De forma geral, é possível categorizar as checagens em quatro famílias, cada uma com uma pergunta típica para o agente de triagem de tickets que acompanha o curso:

| Família                | O que pega                                                                                        | Como se checa                                                     | Risco se faltar                                                                | No agente de triagem                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Estrutura e formato    | Campo faltando, JSON malformado, schema inválido, texto acima do limite da interface              | Validação de schema, contagem de caracteres                       | Saída que passa num vibe check e quebra o pipeline que a consome               | O JSON traz categoria e prioridade? Os campos obrigatórios estão lá? O resumo tem menos de 500 caracteres?                                  |
| Presença e cobertura   | Saída que omite um elemento exigido: palavra-chave, identificador, citação, linguagem de política | Casamento de string e regex                                       | Pitch sem tamanho de mercado, resumo sem fonte, recomendação sem próximo passo | A resposta só cita IDs de ticket que estavam na entrada? Evita inventar IDs?                                                                |
| Chamadas de ferramenta | Ferramenta errada, parâmetro faltando, ordem incorreta                                            | Validação da sequência no log de chamadas, que é dado estruturado | Falha mecânica e silenciosa do agente em sistemas de vários passos             | Chamou a checagem de assinatura antes do passo de resolução? Passou o user_id certo? Evitou escalar tickets abaixo do limiar de severidade? |
| Limiares numéricos     | Latência, custo, contagem de tokens, score de confiança fora da faixa                             | Comparação simples contra um limite                               | Prompt novo que passa em toda checagem de qualidade e dobra a latência         | Latência de ponta a ponta abaixo de 2 segundos? Resposta dentro do limite de caracteres? Custo por ticket dentro do orçamento?              |

A família de chamadas de ferramenta é descrita como a mais subutilizada e uma das mais valiosas, justamente porque o log é estruturado e fácil de inspecionar. E a qualidade de busca em sistemas de RAG entra como caso especial de cobertura: se os documentos certos não foram recuperados, a geração nunca teve chance, e medir a recuperação diretamente costuma ser mais fácil do que julgar a resposta final.

Um exemplo de presença que o módulo mostra fora do agente de triagem: para saber se um agente conversacional faz perguntas abertas, basta varrer a resposta à procura de marcadores ("what", "how", "why", "tell me about", "walk me through") e passar se algum aparecer. Barato de rodar, trivial de depurar.

## Os três evals do agente de triagem

A [análise de traces](../principios-de-analise-de-traces/) do agente de triagem produziu um conjunto de padrões de erro. Três deles têm condição de sucesso determinística e viram os três primeiros evals da suíte. O código abaixo segue a lógica mostrada no módulo.

### Formato do rótulo de categoria

O prompt exige exatamente um de três rótulos: Technical, Billing ou Feature Request. A lacuna de generalização é que algumas respostas descrevem a categoria em vez de usar o rótulo canônico. "Parece uma questão de cobrança" passa numa leitura humana e quebra o roteador que espera a string exata.

```python
VALID = ("Technical", "Billing", "Feature Request")

def check_single_valid_category(output: str):
    found = [c for c in VALID if c in output]
    if len(found) == 0:
        return False, "Nenhum rótulo de categoria válido na saída"
    if len(found) > 1:
        return False, f"Mais de um rótulo encontrado: {found}"
    return True, f"Um único rótulo válido: {found[0]}"
```

Passa: "Category: Billing. Customer is disputing their March invoice." Falha: "This appears to be a billing-related issue." Quando esse eval falha em escala, ele aponta qual versão do prompt introduziu a paráfrase e se há tipos de entrada (tickets curtos, ambíguos, fora do inglês) que produzem saídas sem rótulo com mais frequência.

### Guarda contra alucinação de IDs

Ao resumir um ticket, o agente às vezes cita um ID que não estava na entrada. É alucinação, e não se detecta lendo só a saída: é preciso cruzar saída e entrada.

```python
import re

PADRAO_ID = r"TKT-\d{5}"

def check_no_invented_ids(entrada: str, saida: str):
    ids_saida = set(re.findall(PADRAO_ID, saida))
    if not ids_saida:
        return True, "Nenhum ID de ticket citado"
    ids_entrada = set(re.findall(PADRAO_ID, entrada))
    inventados = ids_saida - ids_entrada
    if inventados:
        return False, f"IDs inventados na saída: {inventados}"
    return True, "Todos os IDs citados estão na entrada"
```

Passa: a entrada menciona TKT-00421 e a saída cita TKT-00421. Falha: a saída cita TKT-00422. O valor diagnóstico está no agrupamento: a invenção de IDs se concentra em comportamentos específicos, em geral quando o modelo é pedido para resumir com referência a um contexto que não tem, e o eval mostra exatamente quais entradas disparam isso.

### SLA de latência

O requisito de produto é classificar em menos de 2 segundos. Depois de um prompt que acrescentou contexto de raciocínio, a latência média nos 50 tickets foi de 1,1 para 2,4 segundos. A mudança melhorou a qualidade e dobrou o tempo, e o eval barrou antes do release.

```python
def check_sla_latency(metadados: dict, limite_ms: int = 2000):
    latencia = metadados.get("latency_ms")
    if latencia is None:
        return False, "Latência não registrada no trace"
    if latencia > limite_ms:
        return False, f"SLA estourado: {latencia} ms"
    return True, f"Dentro do SLA: {latencia} ms"
```

A mesma forma serve para contagem de tokens, custo por requisição, score de confiança e limite de caracteres.

Juntos, os três cobrem formato, alucinação e desempenho, e rodam a cada mudança de prompt. Quando os três passam no dataset inteiro, a mudança é candidata a release; quando um falha, a razão diz onde investigar.

> Dica: suíte verde não é agente bom. Esses três evals verificam propriedades que o time escolheu medir. Não dizem se a resposta foi útil, coerente ou empática. Tratar o piso como teto é o erro que transforma uma suíte de evals em falsa segurança.

## Rodar sobre o dataset e ler o agregado

Escrever a função é a parte fácil. O valor aparece quando ela roda de forma sistemática sobre o conjunto de referência, e o módulo é explícito sobre a divisão de trabalho: quem lidera produto prioriza e enquadra os evals; a engenharia os roda em escala; os dois leem o resultado. A mecânica tem quatro passos:

1. um dataset de referência (os 50 tickets rotulados que saíram da análise de traces);
2. cada função de eval rodada sobre cada linha;
3. passou ou falhou e a razão registrados para cada combinação;
4. a leitura do agregado.

Três leituras saem do agregado:

| Leitura                 | O que mostra                                                                      | Exemplo do módulo                                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Taxa de aprovação       | A fração de linhas que passa, comparada com a linha de base da versão em produção | Um prompt que derruba o eval de categoria de 92% para 78% falhou, mesmo que cada saída pareça boa numa amostra                 |
| Distribuição das falhas | Se as falhas se concentram num tipo de entrada                                    | 80% das falhas do eval de alucinação vêm de tickets com menos de 20 caracteres: o problema é a entrada curta e subespecificada |
| Correlação entre evals  | Linhas em que mais de um eval falha ao mesmo tempo                                | Categoria e alucinação falhando no mesmo ticket apontam complexidade da entrada, não dois problemas independentes              |

Há uma regra de ordem quando a taxa de aprovação vem inesperadamente baixa: desconfie do eval antes do agente. Uma taxa de 0% quase sempre é bug na função. Ler cinco razões de falha costuma revelar o problema; se todas dizem "nenhum rótulo válido" em saídas que claramente têm rótulo, a comparação de strings está sensível a maiúsculas. Corrigido o eval, a taxa baixa vira o que deveria ser: um sinal de onde focar.

## A suíte como portão de release

O objetivo final é que os evals rodem sozinhos a cada mudança de prompt ou de modelo, antes de qualquer coisa ir ao ar. Para isso o módulo pede três coisas prontas antes da primeira iteração, e uma disciplina sobre a ordem em que as decisões são tomadas:

![Diagrama em duas partes. À esquerda, três pré-requisitos empilhados, que precisam existir antes da primeira iteração: um dataset de referência, como os 50 tickets rotulados da análise; uma linha de base por eval, como categoria em 92% e SLA em 98% em produção; e limiares escritos antes, como categoria acima de 90%. Eles alimentam um fluxo: uma mudança de prompt ou de modelo passa pela suíte, que roda cada eval em cada linha, segue para a comparação com a base e com o limiar e chega a um portão. Acima do limiar, libera; abaixo, bloqueia, e a razão diz onde olhar. Uma caixa avisa que taxa de acerto perto de 0% quase sempre é bug no eval, e que se deve ler cinco razões de falha antes de culpar o agente. Legendas: o limiar sobe com o tamanho da mudança, troca de modelo ou de recuperação pede barra mais alta e dataset maior, e um ajuste pequeno de prompt aceita margem menor; portão de release, não ferramenta de post-mortem.](./portao-de-release.svg)

O ponto de disciplina é o limiar. Ele é fixado **antes** de iterar, não depois. Decidir se 82% basta é fácil demais quando o número já está na tela e a vontade de lançar também. A prática é escrever de antemão ("o eval de categoria precisa ficar acima de 90% para a mudança seguir") e tratar isso como barreira dura. O limiar também varia com o que está sendo entregue: uma mudança de arquitetura, como um método novo de recuperação ou uma família nova de modelo, pede barra mais alta e dataset de referência maior; um ajuste pequeno de prompt aceita margem menor.

A suíte de evals é um portão de release, não uma ferramenta de post-mortem.
