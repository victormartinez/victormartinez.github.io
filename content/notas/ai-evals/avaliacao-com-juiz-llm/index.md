---
title: "7. Avaliação com juiz LLM"
description: "O que é um juiz LLM, quando ele entra no lugar do código, como desenhar um juiz estreito e binário, como ler os resultados e onde ele costuma falhar."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-12-01
ordem: 70
# publicado: false <- descomente para tirar esta nota do ar
---

## Um segundo modelo que julga o primeiro

Até aqui a suíte de evals era determinística: funções que olham a saída do agente e devolvem passou ou falhou sem chamar modelo nenhum (ver [Avaliação baseada em código](../avaliacao-baseada-em-codigo/)). O módulo 7 adiciona o degrau de cima da [escada de avaliadores](../principios-de-avaliacao-automatizada/): o **juiz LLM**, que é uma segunda chamada de modelo cuja única tarefa é avaliar o que a primeira produziu. Ele recebe o trace (a saída do agente, mais o contexto que o critério pedir) e devolve duas coisas: um veredito binário, Pass ou Fail, e um texto com a razão.

A troca que se faz ao adotá-lo é explícita. Ganha-se a capacidade de medir qualidade subjetiva, o que nenhuma regex alcança. Perde-se a reprodutibilidade perfeita: o mesmo juiz, rodado duas vezes sobre a mesma linha, pode divergir. E perde-se também o custo zero, porque cada avaliação é inferência. A conta do curso é direta: 50 tickets de referência vezes 3 juízes são 150 chamadas de modelo por experimento. Dá para pagar, mas muda a ordem das coisas: o juiz roda **depois** que os evals por código passaram, não no lugar deles nem a cada ajuste trivial de prompt, e só sobre as dimensões de qualidade que a [análise de traces](../principios-de-analise-de-traces/) apontou.

## O que só um juiz enxerga

Boa parte do que o usuário percebe como qualidade não tem forma de regra. Uma resposta de suporte pode estar factualmente certa e soar dispensadora a ponto de derrubar o CSAT; uma interface gerada pode estar correta e parecer "slop"; um resumo pode conter os pontos certos e ainda assim não responder ao que a pessoa precisava. O código previne a falha óbvia, mas fica mudo diante de perguntas como: o usuário aceitaria isso sem reescrever? Dá para agir com base nisso? O agente pediu permissão na medida certa, ou fez demais, ou de menos?

O módulo organiza essa zona cinzenta em quatro categorias que aparecem em produtos de todo tipo. Em todas, o código consegue checar um indício superficial e só o juiz consegue checar a substância:

| Categoria                       | Como a falha aparece                                                                                                                                     | O que o código ainda pega              | O que só o juiz pega                                                                               |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Tom e empatia                   | Resposta tecnicamente correta que ignora a frustração do cliente; precisa quando a situação pedia calor                                                  | Se a palavra "entendo" está presente   | Se o reconhecimento é específico à situação ou é enchimento genérico                               |
| Objetividade e acionabilidade   | O agente se protege ("sua conta pode ter sido afetada") em vez de dizer o que aconteceu e o que fazer ("foi cobrada duas vezes; é assim que corrigimos") | Se existe um próximo passo na resposta | Se o próximo passo é de fato executável pelo usuário                                               |
| Fundamentação factual e memória | Em sistemas com busca: afirmações que contradizem o contexto recuperado, confiança exagerada, omissão do que estava nos documentos                       | Se a resposta cita alguma fonte        | Se a resposta reflete a fonte; exige ler saída e fonte juntas (um juiz **com referência**, abaixo) |
| Completude semântica e contexto | Pedidos com várias partes respondidos pela metade; decisões do documento que ficaram de fora; contexto perdido depois de compactação ou truncamento      | Palavras-chave presentes               | Se a substância está lá                                                                            |

De um lado, o que continua sendo trabalho do código: campo faltando, JSON malformado, sequência errada de chamadas de ferramenta, latência acima do limite, rótulo fora do conjunto válido. Tudo determinístico, rápido e de graça. Do outro, as quatro categorias acima: subjetivas e dependentes de raciocínio. A régua prática do curso para decidir de que lado uma checagem cai cabe numa frase: se a condição de sucesso vira uma função Python de menos de dez linhas, é código; se um revisor humano precisaria segurar o pedido original na cabeça e compará-lo com a saída, ou pensar sobre tom, intenção e qualidade, é juiz.

> Dica: construir um juiz confiável é trabalho de fundação, sem glamour, e por isso a tentação é pular para avaliadores prontos "de prateleira". O módulo é seco sobre eles: raramente são acionáveis, porque não medem a fronteira de qualidade do seu produto.

## Anatomia: o que entra decide o que se mede

Todo juiz LLM tem as mesmas quatro partes: entradas, prompt, chamada e saída. A parte menos óbvia é a primeira. O juiz sempre recebe a saída do agente; pode receber também uma **referência**, que é o pedido original do usuário, uma resposta-gabarito ou o contexto recuperado. O que se passa define o que se consegue medir:

![Diagrama em duas partes. Em cima, "o que entra decide o que o juiz consegue medir": três linhas cumulativas. Só a saída do agente permite medir tom, formato e objetividade; somando o pedido original do usuário, mede-se relevância, se a resposta atende ao que foi pedido; somando uma referência, gabarito ou contexto recuperado, mede-se correção factual e fundamentação, marcada como "com referência". Embaixo, "a chamada em si": o prompt do juiz, com papel de auditor e não de assistente, um critério só, padrão pass/fail observável e exemplos de fronteira; seta para "raciocínio, depois veredito", com modelo de raciocínio quando houver; seta para a saída destacada, Pass ou Fail mais a razão, com a legenda de que a razão é a interface de depuração. Rodapé: não determinístico, a mesma chamada duas vezes pode divergir, e esse é o preço de medir o subjetivo.](./anatomia-de-um-juiz-llm.svg)

Sobre as outras três partes:

- **O prompt** posiciona o modelo como auditor, não como assistente; define um único critério; descreve o padrão de aprovação em comportamentos observáveis; e traz exemplos de fronteira que ensinam onde passa a linha. Prompt vago produz nota não confiável (a receita completa está mais adiante).
- **A chamada** deve raciocinar antes de decidir, com modelo de raciocínio sempre que houver um disponível. Esse raciocínio é a interface de depuração do juiz: quando ele discorda do revisor humano na linha 23 do dataset, ler o que ele escreveu diz se ele entendeu mal o critério, se caiu num caso que os exemplos não cobriam, ou se quem estava inconsistente era o humano.
- **A saída** é o veredito mais a razão, e a razão não é opcional. "Fail" sozinho não serve para nada em escala; "Fail: a resposta abre com o status da conta em vez de reconhecer a frustração; não há enquadramento empático antes da resolução" diz qual padrão falhou e em que parte do prompt do agente mexer.

## Com ou sem referência

A escolha das entradas divide os juízes em duas famílias, e a diferença prática é a evidência que cada uma exige para existir.

|                   | Juiz sem referência                                                                       | Juiz com referência                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| O que faz         | Avalia a saída pelos próprios méritos                                                     | Compara a saída com algo externo: o pedido original, um gabarito, trechos recuperados                              |
| Perguntas típicas | É direta? O tom é adequado? Tem um próximo passo concreto? Faz alguma afirmação sem base? | Reflete o que foi recuperado? O rótulo bate com o que um especialista daria? Cobre todos os pontos-chave?          |
| Pré-requisito     | Traces representativos; nenhum dataset rotulado                                           | Verdade de referência: saídas rotuladas por especialista ou acesso ao contexto recuperado no momento da inferência |
| Custo de montar   | Baixo; pode ser construído de imediato                                                    | Mais alto; em troca, mais preciso                                                                                  |

A guarda contra IDs inventados da [nota anterior](../avaliacao-baseada-em-codigo/) era um eval com referência, só que em código: comparava os tickets citados na saída com os tickets da entrada. O juiz com referência faz o mesmo movimento para propriedades que regex não alcança.

A recomendação de sequência é clara: quem está começando e ainda não tem dados rotulados parte dos juízes sem referência, usa o que eles produzem para montar o dataset, e só então adiciona juízes com referência, quando existir uma verdade de referência em que confiar.

## Três regras de desenho: binário, estreito, ensinável

O juiz nasce do diagnóstico do [módulo 5](../principios-de-avaliacao-automatizada/): uma lacuna de generalização cujo critério de qualidade é subjetivo. A partir daí, o que separa um juiz confiável de um "dê uma nota de 1 a 10 para esta saída" são três decisões de desenho.

| Regra               | O que evitar                                                                              | O que fazer                                                                                                                                                                                                                | Por quê                                                                                                                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decisão binária     | Escala Likert de 1 a 5 ou de 1 a 10                                                       | Um sim ou não por juiz; um critério complexo vira vários juízes binários                                                                                                                                                   | Binário força clareza (atende a barra ou não), é muito mais fácil de validar matematicamente contra avaliações humanas e mais difícil de ser jogado pela otimização de prompt                                                           |
| Escopo estreito     | Um juiz que avalia tom, acionabilidade e precisão na mesma chamada                        | Um juiz por trace code                                                                                                                                                                                                     | Tarefa focada é mais fácil de raciocinar de forma consistente; o módulo cita de 10% a 15% de ganho de precisão sobre juízes abrangentes; cada juiz é calibrado e validado sozinho e aponta exatamente qual dimensão mudou entre versões |
| Definição ensinável | Critérios difusos: "é de alta qualidade?", "é encantador?", "é perspicaz?", "é criativo?" | Critérios cuja fronteira entre passa e falha dá para **mostrar** com exemplos: "tem um próximo passo concreto?", "responde sem desviar?", "o tom serve a uma interação profissional?", "afirma algo sem base no contexto?" | Se não dá para escrever em linguagem simples como é uma aprovação e dar alguns exemplos nítidos, ainda não é hora de automatizar                                                                                                        |

Vale registrar por que a escala Likert, tão natural para quem vem de pesquisa com usuários, é descartada: alinhar o que cada número significa com especialistas do domínio é caro; anotadores fogem para o meio da escala para não tomar decisões difíceis; e a escala convida a critérios largos como "qualidade geral" em vez de modos de falha específicos.

## O prompt do juiz, parte por parte

Um prompt de juiz precisa de mais estrutura que um prompt de agente, justamente para reduzir ambiguidade. O módulo lista seis partes, nesta ordem de construção:

1. **Papel claro**: revisor ou auditor, não o assistente do prompt original.
2. **Uma pergunta de avaliação**: um atributo, um sim ou não, derivado do trace code.
3. **Padrão concreto**: comportamentos observáveis; palavra abstrata só se for operacionalizada na sequência.
4. **Exemplos de fronteira**: alguns que passam, alguns que falham, do mesmo domínio; os mais valiosos são os casos limítrofes em que pessoas razoáveis discordariam, porque é ali que o juiz deriva.
5. **Autorreflexão**: instruções como "pense passo a passo" e "confira o raciocínio" antes da nota final, que o módulo diz melhorarem bastante a consistência.
6. **Formato de saída estrito**: JSON ou YAML, com um rótulo previsível e uma justificativa curta, para alimentar dashboards e depuração.

O exemplo do curso é o juiz de tom do agente de triagem. A análise de traces tinha mostrado que, em tickets de cobrança de alta severidade, parte das respostas era correta mas chapada: sem reconhecer a frustração, sem urgência. Abaixo, o prompt reescrito em português, com um comentário por parte da lista. A parte 5 não está no exemplo original do módulo; entrou aqui para o prompt bater com a receita.

```text
# 1. papel
Você está auditando respostas de suporte quanto ao tom.

# 2. uma pergunta
Avalie somente se o agente reconhece a frustração do cliente
antes de apresentar a resolução.

# 3. padrão observável
- "Entendo" genérico, sozinho = Fail
- Pular direto para a resolução, sem reconhecimento = Fail
- Reconhecimento específico + resolução clara = Pass

# 4. exemplos de fronteira
PASS: "Ser cobrado duas vezes não deveria acontecer..."
FAIL: "Entendo. Por favor, redefina sua senha."
FAIL: "Obrigado pelo contato. Conta sinalizada."

# 5. autorreflexão
Pense passo a passo e confira o raciocínio antes de decidir.

# 6. saída estrita
Responda em JSON: {"verdict": "...", "reasoning": "..."}
```

Repare no segundo exemplo de falha: "entendo" está lá, e um código que procurasse a palavra daria a resposta como aprovada. É exatamente a diferença entre indício e substância da segunda seção.

## Ler o resultado antes de julgar o agente

A mecânica de rodar é a mesma dos evals por código: cada juiz contra cada linha do dataset de referência, registrando veredito e razão. O que muda é o custo, a interpretação e o significado de uma taxa baixa. Sobre o custo, a regra já apareceu: evals por código primeiro, sempre; juízes quando os de código estão verdes e a mudança em avaliação é substantiva.

Sobre a interpretação, o módulo trata a taxa de aprovação como **sinal, não veredito**, e descreve o que fazer quando ela se move. Em desenho, como uma sequência de leitura:

![Fluxo vertical em quatro passos. Ponto de partida: a taxa de aprovação caiu, por exemplo o juiz de empatia de 88% para 62%. Passo 1, destacado: leia dez razões de falha antes de qualquer conclusão. Losango: o problema é do juiz? Se sim, caixa à direita: conserte o prompt do juiz, não o agente; exemplo, "não é interação de suporte" em 40% das linhas é escopo errado. Se não, passo 2: onde as falhas se concentram? Anotação: 80% abrem com o status da conta, logo é uma cláusula do prompt do agente; 90% vêm de Feature Request, logo falta próximo passo só nas escalações. Passo 3: os juízes falham juntos? Anotação: empatia e acionabilidade na mesma linha indicam uma causa só, resposta curta demais, e um conserto só. Passo 4: compare com a baseline de produção, fixada antes de iterar. Anotação: 72% parece ruim, mas se produção fazia 68% é melhora; toda rodada se compara com a mesma baseline. Fim, destacado: conserto dirigido, não revisão geral. Rodapé: a taxa é sinal, não veredito, e o juiz roda depois que os evals por código passam, 50 linhas vezes 3 juízes são 150 chamadas por rodada.](./como-ler-o-resultado-de-um-juiz.svg)

Os quatro passos, com os números do curso:

1. **Leia as razões primeiro.** Se o juiz de empatia caiu de 88% para 62% depois de uma mudança de prompt, algo no prompt novo está suprimindo o reconhecimento. Antes de concluir que o agente piorou, leia dez casos que falharam e o que o juiz escreveu. Um padrão como "abre com o status da conta em vez de reconhecer" em 80% das falhas aponta para uma cláusula específica, não para uma queda geral de qualidade. E se o juiz devolve "não é uma interação de suporte" em 40% das linhas, o problema é o escopo do prompt do juiz, não o modelo: verifique a lógica do juiz antes de tirar conclusões sobre o agente.
2. **Olhe a distribuição, não só a taxa.** Se 90% das falhas de acionabilidade vêm de tickets classificados como Feature Request, o agente não está deixando de dar próximo passo em geral; está deixando de dar nas escalações de funcionalidade. Diagnóstico preciso, conserto pontual.
3. **Cruze os juízes.** Quando empatia e acionabilidade falham no mesmo ticket, quase sempre é um modo de falha só: o agente priorizou eficiência e deu uma resposta curta que não satisfez nenhum dos dois critérios. Conserta-se a causa, não cada juiz separadamente.
4. **Compare com a baseline de produção.** Uma versão nova com 72% no juiz de fundamentação factual assusta isolada; se produção estava em 68%, é melhora mensurável. A baseline se fixa na versão em produção antes de começar a iterar, e toda rodada é comparada com ela.

## Onde os juízes quebram

Mesmo juízes calibrados falham de maneiras previsíveis, e conhecer os modos de antemão permite desenhar em volta deles. O módulo lista cinco; a coluna de mitigação é a minha leitura do que o texto e o recap sugerem para cada um.

| Modo de falha                    | Como aparece                                                                                                                                               | O caso do curso                                                                                                                                                                                                                                               | Mitigação                                                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Fácil de jogar                   | Se a saída do agente também é otimizada contra o juiz, ela deriva para o que o juiz premia, não para o que o usuário prefere                               | Depois de iterar para passar no juiz de empatia, o agente abre toda resposta, até redefinição de senha de rotina, com "entendo perfeitamente o quanto isso deve ser frustrante"; a nota do juiz sobe, o CSAT não, e os usuários passam a apagar o boilerplate | Acompanhe edições e reclamações de usuários ao lado da nota do juiz; nota subindo com edições subindo é o sinal |
| Deriva quando o produto muda     | O juiz foi calibrado numa distribuição; quando chegam novos segmentos, domínios ou tipos de ticket, os exemplos de ontem não representam o tráfego de hoje | Juiz de empatia calibrado em 50 tickets de cobrança B2C passa a avaliar perguntas de integração técnica de contas de desenvolvedor, que querem precisão e não preâmbulo, e reprova respostas concisas e corretas                                              | Renove o conjunto de exemplos sempre que a distribuição de usuários mudar de forma relevante                    |
| Quebra em saídas novas           | Sem definição estável de "bom" para um tipo novo de saída, o juiz passa a premiar fluência e polimento                                                     | Funcionalidade de contato proativo com contas em risco de churn: não há conjunto de exemplos, e o juiz premia o que "soa acolhedor", quando o critério de sucesso era especificidade e relevância                                                             | Antes de julgar um tipo novo de saída, monte exemplos de fronteira para ele                                     |
| Falta de conhecimento de domínio | O juiz pega o erro de superfície e deixa passar o que exige especialização                                                                                 | Sem exemplo no módulo                                                                                                                                                                                                                                         | Mantenha o especialista no circuito de calibração                                                               |
| Estilo acima de substância       | Respostas verbosas que mencionam prazos, caminhos de escalação e etapas parecem acionáveis ao modelo mesmo quando desviam da pergunta                      | O juiz de acionabilidade aprende a premiar "será resolvido em 2 a 3 dias úteis" independentemente de a resposta tratar do problema; nota alta, cliente sem saber o que fazer                                                                                  | Leia as razões; padrão de aprovação em comportamento observável, não em presença de vocabulário                 |

O fecho do módulo junta as três coisas que um bom juiz precisa ter em volta: medir uma fronteira de qualidade específica que importa, ter os exemplos renovados conforme o produto evolui, e disparar investigação concreta quando falha.

## Em três ideias

1. Um juiz LLM é uma segunda chamada de modelo que devolve Pass ou Fail **e a razão**. Ele compra a medição do subjetivo ao preço do determinismo e do custo zero, e por isso roda depois dos evals por código, só nas dimensões que a análise de traces apontou.
2. Juiz confiável é estreito, binário e ensinável: um critério por juiz, sim ou não, com padrão observável e exemplos de fronteira. Quem não tem dados rotulados começa pelos juízes sem referência e usa o que eles produzem para montar o dataset.
3. A taxa de aprovação é sinal. Antes de concluir qualquer coisa sobre o agente, leem-se as razões, a distribuição das falhas, a correlação entre juízes e a comparação com a baseline. E o juiz em si quebra de formas conhecidas: é jogável, deriva com o produto, premia estilo; só a disciplina de uso em volta dele o mantém honesto.

O próximo módulo trata de construir e manter os datasets de referência que sustentam a suíte conforme o produto e a distribuição de usuários mudam.
