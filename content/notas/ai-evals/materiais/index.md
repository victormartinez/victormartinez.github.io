---
title: "15. Materiais para aprofundar"
description: "Links de cursos, livros, artigos e benchmarks sobre avaliação de IA para ler e estudar."
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-11-30
ordem: 90
# publicado: false <- descomente para tirar esta nota do ar
---

## Cursos e livros

- [AI Evals](https://www.reforge.com/courses/ai-evals): curso da Reforge criado com a Calibre, por Justin Bauer (ex-CPO da Amplitude) e Sandhya Hegde (investidora em IA e ex-executiva da Amplitude). Promete um playbook prático para definir, medir e melhorar a qualidade de agentes de IA: PRDs de IA e roadmaps guiados por evals, golden datasets e rubricas, análise de traces, avaliadores por código e LLM-as-judge e avaliação de arquiteturas de agentes, voltado a PMs e líderes de produto, não a engenheiros de ML. Na versão on-demand são 17 módulos. É a fonte das notas numeradas deste tema.
- [AI Evals for Everyone](https://github.com/aishwaryanr/awesome-generative-ai-guide/blob/main/free_courses/ai_evals_for_everyone/README.md): curso gratuito no repositório awesome-generative-ai-guide.
- [Evals for AI Engineers: Systematically Measuring and Improving AI Applications](https://www.amazon.com.br/dp/B0HLTXNHPY): livro de Shreya Shankar e Hamel Husain.

## Artigos

### Demystifying evals for AI agents

[Artigo da Anthropic](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), de janeiro de 2026.

**TL;DR**

- **Tese:** evals automatizados permitem lançar agentes com confiança. Sem eles, o time só reage a reclamações e não separa regressão de ruído. Agentes são mais difíceis de testar que respostas únicas, porque os erros se acumulam ao longo de muitos turnos.
- **Vocabulário:** *task* é um teste com entrada e critério de sucesso; *trial* é uma tentativa dessa task; *grader* pontua um aspecto do desempenho; *transcript* (ou trace) é o registro completo; *outcome* é o estado final do ambiente, não o que o agente diz ter feito. O *evaluation harness* roda os evals, e o *agent harness* é o sistema que faz o modelo agir.
- **Tipos de grader:** por código, por LLM (LLM-as-judge) ou humano.
- **Como começar:** de 20 a 50 tarefas tiradas de falhas reais, escritas de modo que dois especialistas cheguem ao mesmo veredito.
- **Boas práticas:** testar também o que não deve acontecer, isolar cada trial, avaliar o resultado e não o caminho, dar crédito parcial, calibrar graders de LLM com humanos, ler os transcripts e ficar atento à saturação do eval.
- **Métricas:** *pass@k* quando basta um acerto em k tentativas; *pass^k* quando a consistência importa. Com 75% de sucesso por trial, a chance de acertar três seguidas é de cerca de 42%.

### Your AI Product Needs Evals

[Artigo de Hamel Husain](https://hamel.dev/blog/posts/evals/).

**TL;DR**

- **Tese:** produtos de IA fracassam quase sempre por falta de um sistema robusto de avaliação. Vibe checks ajudam, mas não bastam.
- **O ciclo que importa:** iterar rápido em três atividades: avaliar a qualidade, depurar (inspecionando traces) e mudar o sistema (prompt, fine-tuning, código).
- **Caso:** a Lucy, assistente da Rechat, estagnou até o time organizar o processo em torno de avaliação.
- **Nível 1, testes unitários:** asserções baratas, rodadas a cada mudança. A Rechat tem centenas. Os casos de teste podem ser gerados sinteticamente por um LLM.
- **Nível 2, avaliação humana e por modelo:** feita sobre traces registrados, com rótulos binários e medição da concordância entre o LLM juiz e os humanos. Com classes desbalanceadas, usar precisão e recall em vez de concordância simples.
- **Nível 3, teste A/B:** caro, para produtos maduros.
- **Outros pontos:** a taxa de aprovação é decisão de produto e não precisa ser 100%; ler os dados até não aprender mais nada novo; a mesma infraestrutura de evals serve para depuração e para curadoria de dados de fine-tuning.

### Building an AI Product Flywheel

[Artigo da Calibre Labs](https://blog.calibrelabs.ai/p/building-an-ai-product-flywheel). É a base da nota [O Flywheel de IA](../o-flywheel-de-ia/).

**TL;DR**

- **Tese:** a maioria dos agentes corporativos estagna depois do lançamento, porque roadmaps e revisões de produto tradicionais não funcionam bem para agentes. A saída é um ciclo contínuo que melhora o agente com dados reais.
- **Métrica norte:** o Agent Success Rate, um indicador composto de feedback, ações do usuário e análise semântica da conversa. Parte das sessões continua com sucesso desconhecido.
- **As cinco peças:** a métrica; a análise de traces, tratados como fonte da verdade; os datasets de referência, criados a partir do mapeamento de intenções e com saídas-ouro; os evals offline, vistos como testes unitários do agente; e o monitoramento de sessões reais, com feedback do suporte e entrevistas.
- **Por onde começar:** com base grande de usuários, pelo monitoramento. Com base concentrada, pela análise de traces, criando evals a partir de entrevistas.
- **Exemplo recorrente:** um bot de suporte com intenções como reembolso e troca.

### In software, the code documents the app. In AI, the traces do.

[Artigo da LangChain](https://www.langchain.com/blog/in-software-the-code-documents-the-app-in-ai-the-traces-do).

**TL;DR**

- **Tese:** em software tradicional, o código documenta o app. Em agentes, o código é só um andaime, e a lógica de decisão acontece no modelo, em tempo de execução. A fonte da verdade passa a ser o trace.
- **O que o trace registra:** os passos do agente, o raciocínio em cada etapa, as ferramentas chamadas, os resultados, o tempo e o custo.
- **Consequência:** o mesmo código gera saídas diferentes, então entender um comportamento exige comparar traces. Depuração, testes, otimização, monitoramento, colaboração e análise de produto passam a girar em torno deles.
- **Recomendações:** observabilidade estruturada e pesquisável; datasets criados a partir de traces reais; evals contínuos em produção para detectar degradação; monitorar a qualidade das decisões, não só o uptime; playgrounds que recarregam o estado exato antes de uma decisão ruim, como um breakpoint para o raciocínio.
- **Exemplo:** um agente que repete cinco vezes a mesma chamada de API falha, mesmo com o retry correto no código. O problema só aparece no trace.

### How to write a good spec for AI agents

[Artigo de Addy Osmani](https://addyosmani.com/blog/good-spec/), de janeiro de 2026. Recomendado no módulo de [PRDs AI-native](../prds-nativos-de-ia/).

**TL;DR**

- **Tese:** uma spec para agentes não é um documentão despejado de uma vez no modelo. Ela precisa ser enxuta e precisa o bastante para guiar a IA sem estourar o contexto, ser dividida em partes menores e evoluir junto com o projeto. O fluxo é planejar primeiro em modo somente leitura, depois executar e iterar.
- **As seis áreas:** a partir de uma análise do GitHub de mais de 2.500 arquivos de configuração de agentes, a spec deve cobrir comandos executáveis completos (com flags), como rodar os testes, a estrutura do projeto, o estilo de código (um trecho real vale mais que três parágrafos), o workflow de Git e os limites, isto é, o que o agente nunca deve tocar. A maioria dos arquivos de agente falha por ser vaga demais; "never commit secrets" é a restrição útil mais comum.
- **Limites em três níveis:** Always, Ask first e Never, numa seção de Boundaries ao lado de Objective, Tech Stack, Commands e Project Structure.
- **Spec-driven development:** o fluxo do GitHub Spec Kit em quatro fases: Specify (o quê e por quê, com jornadas e critérios de sucesso), Plan (stack, arquitetura e restrições), Tasks (tarefas pequenas e testáveis isoladamente) e Implement (uma tarefa por vez, com revisão em cada checkpoint).
- **Boas práticas:** manter a spec versionada no repositório como fonte da verdade (SPEC.md); ser específico na stack, com versões; usar resumos hierárquicos que deixam o detalhe fora do prompt até ser necessário; dividir por componente ou subagente, começando com 2 a 3 agentes; pedir autoverificação ao agente contra a spec; usar LLM-as-a-Judge para critérios subjetivos como estilo e padrões de arquitetura; registrar conhecimento de domínio e armadilhas conhecidas.
- **Antipadrões:** prompts vagos como "build me something cool"; despejar páginas de documentação sem resumo; pular a revisão humana, porque código que passa nos testes não é necessariamente correto, seguro ou sustentável; confundir vibe coding com engenharia de produção.
- **Consequência:** a spec vira um documento vivo, integrado a controle de versão e CI/CD, com ciclo de testar, coletar feedback, refinar e reexecutar, e a revisão humana como filtro final de qualidade.

### Why AI Agents Break: A Field Analysis of Production Failures

[Artigo da Arize, de Aryan Kargwal](https://arize.com/blog/common-ai-agent-failures/), de janeiro de 2026. Recomendado no módulo de [análise de traces](../principios-de-analise-de-traces/).

**TL;DR**

- **Tese:** agentes quebram em produção porque encontram condições que o treinamento não cobre. Eles geram saída fluente, mas trabalho operacional exige ação exata, e a variabilidade dos agentes rompe a repetibilidade do software tradicional.
- **Método:** a análise parte de traces de LLMs em produção; a Arize diz ter olhado milhões de caminhos de decisão e encontrado falhas que se repetem em padrões rastreáveis.
- **Modos de falha:** ruído na recuperação e sobrecarga de contexto; argumentos alucinados em chamadas de ferramenta; loops recursivos; falhas de guardrail em dados sensíveis; viés do pré-treinamento sobrepondo o contexto recuperado; mudanças não tratadas no schema de APIs externas; e deriva de instruções em sessões longas.
- **Exemplo:** schema drift. O Salesforce descontinua o campo `lead_score` e o agente passa a chutar parâmetros às cegas para tentar consertar a chamada.
- **Recomendações:** guardrails independentes que inspecionam a saída antes de ela chegar ao usuário, e mapeamento do caminho de decisão do agente com avaliações de trajetória (o artigo aponta as Trajectory Evaluations do Arize AX).

### The AI PM Craft: Evolving Product Leadership

Recomendado no módulo de [análise de traces](../principios-de-analise-de-traces/). O link da lição redireciona para a página do curso e nenhuma busca pelo título localizou o texto; pelo nome, parece um artigo da Reforge sobre como a prática de gestão de produto muda com IA. Ainda sem TL;DR.

## Vídeos

### Evals, error analysis, and better prompts: A systematic approach to improving your AI products

[Vídeo do podcast How I AI, de Claire Vo, publicado no Lenny's Newsletter](https://www.lennysnewsletter.com/p/evals-error-analysis-and-better-prompts), de outubro de 2025. Episódio com Hamel Husain, recomendado no módulo de [análise de traces](../principios-de-analise-de-traces/).

**TL;DR**

- **Tese:** times de produto precisam trocar o vibe check por um processo sistemático, baseado em dados, para achar e corrigir as falhas mais frequentes dos seus produtos de IA.
- **Error analysis:** o método central é olhar traces e conversas reais de usuários, não só cenários ideais de teste, e categorizar as falhas encontradas. As correções são priorizadas pela contagem de frequência de cada tipo de erro, não por intuição.
- **Boas práticas:** sistemas de anotação personalizados aceleram a revisão de conversas; rótulos binários (aprovado/reprovado) são mais úteis do que notas de qualidade arbitrárias; juízes LLM (LLM-as-a-Judge) precisam ser validados contra o julgamento humano.
- **Caso:** o trabalho com a Nurture Boss, assistente de IA para gestores de imóveis, é o exemplo conduzido ao longo do episódio.
- **Resultado esperado:** um sistema de qualidade que vai da revisão manual à avaliação automatizada. Entre as ferramentas citadas estão Braintrust, Phoenix e AI Studio; a página indica como leitura o paper "Who Validates the Validators?" e os artigos "Your AI Product Needs Evals" e "A Field Guide to Rapidly Improving AI Products", de Husain.

## Benchmarks e avaliação de modelos

- [GDPval](https://openai.com/pt-BR/index/gdpval/): avaliação da OpenAI que mede modelos em tarefas reais de 44 profissões, de nove setores da economia dos EUA. São cerca de 1.320 tarefas criadas por profissionais experientes (220 delas em um subconjunto aberto), com entregas como documentos, planilhas e slides. Especialistas comparam às cegas a resposta da IA com a humana. Serve para acompanhar a evolução dos modelos em trabalho de valor econômico.
- [METR](https://metr.org/): organização sem fins lucrativos que estuda agentes de IA avançados, avaliando capacidades e riscos. É conhecida pela medição do horizonte de tempo das tarefas que os modelos conseguem concluir, por estudos de produtividade de desenvolvedores e por avaliações de risco feitas com laboratórios como OpenAI e Anthropic.
- [Terminal-Bench](https://www.tbench.ai/): benchmark mantido por Stanford, Harbor e Laude Institute que mede a taxa de resolução de agentes de IA em tarefas executadas no terminal. O ranking mostra agente, custo e tokens usados, com intervalo de confiança. Serve para comparar agentes em trabalho de linha de comando.
