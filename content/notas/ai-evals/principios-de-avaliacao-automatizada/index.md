---
title: "5. Princípios de avaliação automatizada"
description: "Quando vale automatizar a avaliação de um agente, como escolher entre checagem por código e juiz LLM, e o que uma prática madura de evals entrega."
maturidade: revisada   # em-aberto | revisada
atualizado: 2026-11-30
ordem: 50
# publicado: false <- descomente para tirar esta nota do ar
---

## O gargalo que este módulo ataca

A [análise de traces](../principios-de-analise-de-traces/) termina com uma taxonomia: trace codes que dizem o que torna uma saída boa ou ruim. O problema seguinte é de escala. Uma pessoa lê talvez cem traces por semana e extrai padrões deles mas é impossível ler manualmente os cem mil de produção para confirmar que cada saída passou como esperado. Além disso, segurar toda release até uma revisão humana extensa repetir o que já foi verificado nas releases anteriores é lento demais.

Diante do cenário acima adotamos avaliadores automáticos: mecanismo que converte a observação qualitativa da fase anterior em medição repetível contra metas declaradas. Eles encurtam o ciclo de entrega e servem de base para acompanhar a experiência real em produção. 

## Antes de automatizar: que tipo de falha é esta?

Nem todo trace code vira eval. É importante separarmos três tipos de falha pelo conserto que pedem, e só um deles é candidato a automação:

![Três perguntas em sequência, aplicadas a cada trace code. Primeira, o prompt cobria este caso? Se não, é lacuna de especificação: ninguém disse ao modelo o que fazer, o conserto é atualizar o prompt, e o exemplo é o redator de e-mails que nunca escreve o assunto. Segunda, o agente acerta alguma vez? Se não, é problema de arquitetura: integração, ferramenta ou modelo, o conserto é de engenharia, e o exemplo é a API do calendário que não está ligada. Terceira, acerta às vezes e erra em outras? Se sim, é lacuna de generalização: funciona, mas não sempre, o conserto é construir um eval, e o exemplo é o redator que só usa o contexto recente. Legenda: só a terceira coluna é candidata a automação; as outras duas se resolvem antes de medir, e um eval construído sobre elas mede a hipótese errada.](./que-tipo-de-falha-e-esta.svg)

A **lacuna de especificação** é a falha de um sistema cujas instruções não cobriam o cenário. Por exemplo, um agente redator de e-mails nunca inclui linha de assunto porque ninguém pediu. Isso não é problema de avaliação, é de prompt. Já a **lacuna de generalização** é a falha de um sistema que, mesmo com instruções claras, se comporta de forma inconsistente num conjunto variado de entradas: o mesmo redator inclui contexto das mensagens anteriores às vezes, só quando elas são recentes e obviamente relacionadas. No meio fica o **problema de arquitetura**, quando o agente nunca acerta porque falta uma integração, a ferramenta está mal definida ou o modelo não dá conta.

## O que a automação compra

| Ganho                | O que muda na prática                                                                                                           | Como o módulo ilustra                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Entregar mais rápido | Uma mudança de prompt é testada contra a barra de qualidade em minutos; a discussão sobre se ficou melhor acaba, porque se roda | Minutos de eval contra dias de revisão manual sobre centenas de casos |
| Pegar o drift        | O tráfego real sempre acha casos que o dataset inicial não tinha; a checagem automática avisa antes dos usuários                | Um alerta quando a taxa de acerto cai de um patamar para outro        |
| Criar alavanca       | O que é mensurável vira melhorável: dá para trocar prompt, modelo ou arquitetura sem reaprender tudo do zero                    | Uma métrica acompanhada semana a semana, subindo                      |

## Código primeiro, juiz LLM quando for subjetivo

Identificada uma lacuna de generalização, falta escolher o instrumento. A regra é: **avaliação baseada em código** sempre que possível, porque é rápida, barata, determinística e reproduzível. O **juiz LLM** entra só quando a métrica exige nuance subjetiva.

|              | Checagem por código                                                                            | Juiz LLM                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Velocidade   | Milissegundos                                                                                  | Segundos                                                                                                                      |
| Custo        | Computação local, de graça                                                                     | Uma chamada de API por avaliação                                                                                              |
| Determinismo | A mesma entrada dá sempre o mesmo resultado                                                    | A mesma entrada pode dar vereditos diferentes                                                                                 |
| Onde roda    | Pode rodar dentro da requisição e disparar um retry automático                                 | Fora do caminho crítico                                                                                                       |
| Depuração    | Fica claro por que passou ou falhou                                                            | Exige ler a justificativa do juiz                                                                                             |
| Serve para   | Formato, schema, presença de um campo, limite de latência, regra que cabe numa função ou regex | Utilidade para um tipo de usuário, consistência lógica, persuasão, aderência à marca, correção com nuance em vários critérios |

Há uma fronteira clara do que o código não alcança: ele não diz se uma resposta foi útil para aquele perfil de usuário, se uma explicação é coerente, se o tom combina com a marca. Quando o trace code depende de julgamento em vez de regra, o juiz LLM é a ferramenta. Mas a ordem é o ponto central: esgotar as checagens simples primeiro, e construir todo avaliador subjetivo em cima de uma base determinística.

![Três degraus de uma escada, de baixo para cima. Degrau 1, regras simples em código: tem de incluir X, não pode violar Y, regex, função Python, checagem de schema, limite de latência; milissegundos, custo zero, mesmo resultado sempre, roda na requisição e permite retry, fácil saber por que falhou. Degrau 2, checagens compostas, ainda determinísticas: várias regras sobre a mesma saída, comparação com o dataset de referência, contagens e formatos; sobe-se quando a regra simples não basta. Degrau 3, destacado, juiz LLM só para o que é subjetivo: utilidade para um tipo de usuário, consistência lógica, tom da marca, correção com nuance; sobe-se quando a resposta depende de julgamento. Legenda: custo e variabilidade crescem a cada degrau, e todo juiz LLM se apoia numa base de checagens determinísticas.](./escada-de-avaliadores.svg)

## Três armadilhas e a confiança falsa

Times que começam a automatizar caem em erros previsíveis:

1. **Automatizar um requisito que ninguém sabe julgar.** Se duas pessoas não concordam sobre o que é "passar", o eval não resolve a dúvida, só a codifica. É a mesma régua dos 90% de concordância da [análise de traces](../principios-de-analise-de-traces/): o código vem antes do eval.
2. **Pular para o avaliador complexo.** Se o requisito cabe em "tem de incluir X" ou "não pode violar Y", é por aí que se começa, não pelo juiz LLM.
3. **Automatizar tudo de uma vez.** Um eval bem escolhido, que muda de forma visível a velocidade ou a qualidade, vale mais do que dez em que ninguém confia inteiramente.

O risco que atravessa as três é a **confiança falsa**. Um eval que aprova saídas ruidosas ou incorretas é pior do que nenhum eval, porque silencia o problema. A automação tem de deixar as falhas mais barulhentas, não mais quietas.

## O que uma boa prática de avaliação entrega

Além de contar erros, a avaliação deveria estar movendo resultados de negócio. Três resultados concretos servem de teste.

### Entregar uma mudança grande em 24 a 48 horas

A meta é colocar em produção um modelo novo ou uma mudança grande de prompt em um ou dois dias, não em semanas. Isso é diferencial competitivo: os usuários esperam o modelo mais recente no dia do lançamento, e quem ainda está "avaliando" três semanas depois do concorrente perdeu a janela. Notion e Figma são os exemplos de quem opera nesse ritmo.

O que permite a velocidade é o que a seção anterior descreveu: testes de regressão automáticos no lugar de ciclos manuais de QA, confiança na barra de qualidade para decidir rápido, e comparação quantitativa ("78% contra 88% de sucesso na tarefa") no lugar de debate subjetivo. Para quem não consegue: ou faltou investir na infraestrutura de avaliação, ou há excesso de cautela com risco. Os dois têm solução.

### Alinhar o dataset ao feedback real

Avaliação no formato thumbs-up/down é um sinal enviesado. As pessoas aprovam quando a experiência foi agradável (resposta rápida, tom simpático) mesmo que o trabalho real tenha sido fraco, e reprovam por motivos alheios à saída (lentidão, interface confusa) mesmo quando a IA acertou. Portanto é preciso obter sinais qualitativos de várias fontes:

- os temas recorrentes nos tickets de suporte ("os usuários relatam dados errados nas exportações");
- os comentários sobre resultados específicos ("este resumo deixou passar o risco principal");
- revisão de especialistas de domínio ("a linguagem jurídica aqui é imprecisa");
- análise de replays de sessão (os usuários editam muito antes de aceitar).

Cada um desses sinais volta para o dataset offline: o ticket que revela um modo de falha novo vira uma consulta nova, com a saída corrigida, no conjunto de referência. É o mesmo retorno descrito no [ciclo de vida de evals](../ciclo-de-vida-de-evals/), e ele existe para evitar o **eval drift**: otimizar uma métrica que já não representa os problemas reais. O sintoma é a nota offline subindo enquanto os tickets de suporte também sobem.

### Jogar no ataque: entregar funcionalidades de fronteira

Evals não servem só para barrar releases ruins. Com limiares de qualidade explícitos por estágio (alfa, beta, disponibilidade geral), dá para lançar funcionalidades experimentais de forma deliberada. Um exemplo é a Braintrust: empresa que lançou a própria interface agêntica assim que os evals cruzaram 60% com o Opus 4.5, depois de medir os modelos anteriores à espera desse limiar, para chegar primeiro ao mercado.

O ganho é transformar a decisão de lançamento em uma pergunta objetiva. Sem evals, cada lançamento é uma discussão; com eles, a conversa vira "combinamos 70% para o beta, estamos em 68%, lançamos ou iteramos?". E dá para calibrar o risco pelo público: uma funcionalidade com 55% de sucesso pode ser inviável como experiência padrão e valiosa como ferramenta opcional para usuários avançados.

## Começar pequeno

Vibe checks primeiro, testes offline quando os padrões estabilizam, monitoramento online quando há tráfego real. Não é preciso montar tudo de uma vez. O aviso que vale guardar é contra esperar. Times adiam a avaliação até "terem dados suficientes", e a lógica é a inversa: **avaliar é como se descobre quais dados são necessários**. Um dataset pequeno e imperfeito vale mais do que lançar às cegas, e o [User Input Grid](../principios-de-analise-de-traces/) é o método sugerido para montar esse primeiro conjunto.

> Dica: a frase "ainda não temos dados para um eval" costuma esconder a frase "ainda não decidimos o que é uma saída boa". Vinte entradas do User Input Grid e uma regra em código resolvem a primeira; só a análise de traces resolve a segunda.
